"""Lights the room with Blender's Cycles, bakes the light into textures, and saves

  public/room.glb          the model the website shows
  public/light-*.webp      the baked light
  docs/preview.jpg         a still render

Usage: python blender/bake.py room-source.glb [--quick] [--stills-only]
Needs: pip install bpy pillow numpy scipy
"""

import ctypes
import math
import sys
from pathlib import Path

import bpy
import bmesh  # only exists once bpy is loaded
import numpy as np
from mathutils import Vector
from PIL import Image
from scipy import ndimage

SOURCE = sys.argv[1]
QUICK = "--quick" in sys.argv
ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
PUBLIC.mkdir(exist_ok=True)

# Which walls share a light texture, and its size in pixels.
ATLASES = {
    "room": (["room"], 3072),
    "back": (["back"], 1536),
    "left": (["left", "closet"], 1536),
    "right": (["right"], 1536),
    "shell": (["ceiling", "front"], 1024),
}
DENOISER = next(f for p in sys.path for f in Path(p).glob("bpy/lib/libOpenImageDenoise.*"))
SAMPLES = 16 if QUICK else 20
MAX_LIGHT = 4.0  # brightest value a light texture can hold; same number in src/scene/model.js
UNBAKED = {"garden", "sheer", "lamp", "fairy", "wallCut"}

W, D, H = 4.5, 5.4, 3.15
BACK = -D / 2


def at(x, y, z):
    """Website coordinates (y up) to Blender coordinates (z up)."""
    return Vector((x, -z, y))


def load():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=SOURCE, merge_vertices=True)
    # Drop the empty groups that were left over from building the furniture.
    while True:
        spare = [o for o in bpy.data.objects if o.type == "EMPTY" and not o.children]
        if not spare:
            break
        for o in spare:
            bpy.data.objects.remove(o)


def group_of(obj):
    names = {name for groups, _ in ATLASES.values() for name in groups}
    while obj:
        if obj.name in names:
            return obj.name
        obj = obj.parent


def drop_outsides():
    """Deletes the outer faces of the walls and floor, which are never seen."""
    for obj in [o for o in bpy.data.objects if o.type == "MESH" and material_name(o) in {"wall", "floor"}]:
        if group_of(obj) == "closet":
            continue
        mesh = bmesh.new()
        mesh.from_mesh(obj.data)
        to_world, turn = obj.matrix_world, obj.matrix_world.to_3x3()
        unseen = []
        for face in mesh.faces:
            c, n = to_world @ face.calc_center_median(), turn @ face.normal
            if (abs(c.x) > W / 2 + 0.1 and n.x * c.x > 0 and abs(n.x) > 0.9) or (abs(c.y) > D / 2 + 0.1 and n.y * c.y > 0 and abs(n.y) > 0.9) or (c.z < -0.1 and n.z < -0.9):
                unseen.append(face)
        bmesh.ops.delete(mesh, geom=unseen, context="FACES")
        mesh.to_mesh(obj.data)
        mesh.free()


def material_name(obj):
    return obj.material_slots[0].material.name.split(".")[0]


def area(name, position, target, size, watts, colour):
    data = bpy.data.lights.new(name, "AREA")
    data.shape = "RECTANGLE"
    data.size, data.size_y = size
    data.energy = watts
    data.color = colour
    obj = bpy.data.objects.new(name, data)
    obj.location = at(*position)
    obj.rotation_euler = (at(*target) - at(*position)).to_track_quat("-Z", "Y").to_euler()
    obj.visible_camera = False
    bpy.context.collection.objects.link(obj)


def light():
    scene = bpy.context.scene
    world = scene.world = bpy.data.worlds.new("World")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.008, 0.007, 0.006, 1)

    sun = bpy.data.lights.new("Sun", "SUN")
    sun.energy = 9
    sun.angle = math.radians(1.2)
    sun.color = (1, 0.9, 0.74)
    obj = bpy.data.objects.new("Sun", sun)
    obj.rotation_euler = (at(0, 0, BACK + 0.9) - at(1.1, 4.6, BACK - 2.6)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(obj)

    sky = (0.93, 0.97, 1.0)
    area("Window", (0.03, 1.3, BACK - 0.06), (0.03, 1.1, 2), (1.25, 2.35), 150, sky)
    area("Curtain glow", (W / 2 - 0.3, 1.35, BACK + 1.6), (-2, 1.1, BACK + 1.6), (1.4, 2.4), 22, (1, 0.93, 0.88))
    area("Ceiling bounce", (0.2, H - 0.45, 0), (0.2, 0, 0), (3.2, 4.4), 42, (1, 0.96, 0.9))

    # Daylight passes through the sheer curtain and the view outside.
    for o in bpy.data.objects:
        if o.type == "MESH" and material_name(o) in {"garden", "sheer"}:
            o.visible_shadow = o.visible_diffuse = o.visible_glossy = False


def setup():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = SAMPLES
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 5
    scene.cycles.sample_clamp_indirect = 3
    scene.cycles.caustics_reflective = scene.cycles.caustics_refractive = False


def select(objects):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]


class Denoiser:
    """The noise remover that ships inside Blender (Intel Open Image Denoise)."""

    def __init__(self):
        self.lib = ctypes.CDLL(str(DENOISER))
        for name in ("oidnNewDevice", "oidnNewFilter"):
            getattr(self.lib, name).restype = ctypes.c_void_p
        self.device = ctypes.c_void_p(self.lib.oidnNewDevice(ctypes.c_int(1)))
        self.lib.oidnCommitDevice(self.device)

    def clean(self, rgb):
        lib, pointer, size = self.lib, ctypes.c_void_p, ctypes.c_size_t
        height, width, _ = rgb.shape
        source = np.ascontiguousarray(rgb, dtype=np.float32)
        result = np.zeros_like(source)
        job = pointer(lib.oidnNewFilter(self.device, b"RT"))
        for name, data in ((b"color", source), (b"output", result)):
            lib.oidnSetSharedFilterImage(job, name, pointer(data.ctypes.data), ctypes.c_int(3), size(width), size(height), size(0), size(0), size(0))
        lib.oidnSetFilterBool(job, b"hdr", ctypes.c_bool(True))
        lib.oidnCommitFilter(job)
        lib.oidnExecuteFilter(job)
        message = ctypes.c_char_p()
        if lib.oidnGetDeviceError(self.device, ctypes.byref(message)):
            raise RuntimeError(message.value.decode())
        lib.oidnReleaseFilter(job)
        return result


def blur(patch, mask, radius):
    """Blurs only the pixels inside the mask."""
    weight = ndimage.gaussian_filter(mask.astype(np.float32), radius, mode="constant")
    total = ndimage.gaussian_filter(patch * mask[:, :, None], (radius, radius, 0), mode="constant")
    return total / np.maximum(weight, 1e-6)[:, :, None]


def clean_up(rgb):
    """Removes noise one surface at a time, so light never smears from one to the next,
    then grows every surface into the empty gaps around it."""
    denoiser = Denoiser()
    islands, _ = ndimage.label(rgb[:, :, 0] >= 0, structure=np.ones((3, 3)))
    result = np.zeros_like(rgb)
    for number, box in enumerate(ndimage.find_objects(islands), 1):
        mask = islands[box] == number
        patch = rgb[box]
        # Fill any holes with the smooth colour around them, not streaks of noise.
        near, far = blur(patch, mask, 3), blur(patch, mask, 40)
        smooth = near
        if mask.sum() > 150 and min(mask.shape) > 4:
            around = np.where(ndimage.gaussian_filter(mask.astype(np.float32), 3)[:, :, None] > 0.02, near, far)
            filled = np.where(mask[:, :, None], patch, around)
            pad = 64
            mirrored = np.pad(filled, ((pad, pad), (pad, pad), (0, 0)), mode="symmetric")
            smooth = denoiser.clean(mirrored)[pad:-pad, pad:-pad]
        result[box][mask] = smooth[mask]
    nearest = ndimage.distance_transform_edt(islands == 0, return_distances=False, return_indices=True)
    return result[tuple(nearest)]


def bake(atlas, groups, size):
    if QUICK:
        size //= 4
    parts = [o for o in bpy.data.objects if o.type == "MESH" and group_of(o) in groups and material_name(o) not in UNBAKED]
    image = bpy.data.images.new(f"light-{atlas}", size, size, float_buffer=True)
    image.pixels.foreach_set(np.full(size * size * 4, -1, dtype=np.float32))  # -1 marks unused pixels
    for o in parts:
        o["atlas"] = atlas
        layers = o.data.uv_layers
        while len(layers) > 1:
            layers.remove(layers[-1])
        layers.active = layers.new(name="light")
    select(parts)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=4 / size, margin_method="ADD", scale_to_bounds=False)
    # Pack again by outline, or small pieces end up inside the walls' window holes.
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(shape_method="CONVEX", margin_method="ADD", margin=4 / size, rotate=True)
    bpy.ops.object.mode_set(mode="OBJECT")

    targets = []
    for material in {slot.material for o in parts for slot in o.material_slots}:
        nodes = material.node_tree.nodes
        node = nodes.new("ShaderNodeTexImage")
        node.image = image
        nodes.active = node
        targets.append((nodes, node))
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, margin=0, use_clear=False)
    for nodes, node in targets:
        nodes.remove(node)

    pixels = np.empty(size * size * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    rgb = pixels.reshape(size, size, 4)[::-1, :, :3]
    print(f"{atlas}: median light {np.median(rgb[rgb[:, :, 0] >= 0]):.2f}")
    linear = np.clip(clean_up(rgb) / MAX_LIGHT, 0, 1)
    srgb = np.where(linear < 0.0031308, linear * 12.92, 1.055 * linear ** (1 / 2.4) - 0.055)
    Image.fromarray((srgb * 255 + 0.5).astype(np.uint8)).save(PUBLIC / f"light-{atlas}.webp", quality=90, method=6)
    for o in parts:
        o.data.uv_layers.active = o.data.uv_layers[0]


def export():
    bpy.ops.export_scene.gltf(
        filepath=str(PUBLIC / "room.glb"),
        export_format="GLB",
        export_image_format="WEBP",
        export_image_quality=85,
        export_extras=True,
        export_cameras=False,
        export_lights=False,
        export_animations=False,
    )


def still(path, position, target, fov, size, hidden=()):
    scene = bpy.context.scene
    data = bpy.data.cameras.new("Camera")
    data.sensor_fit = "VERTICAL"
    data.angle_y = math.radians(fov)
    data.clip_start = 0.05
    camera = bpy.data.objects.new("Camera", data)
    camera.location = at(*position)
    camera.rotation_euler = (at(*target) - at(*position)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(camera)
    scene.camera = camera
    for o in bpy.data.objects:
        if o.type == "MESH":
            o.visible_camera = group_of(o) not in hidden
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.resolution_percentage = 50 if QUICK else 100
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = 0.45
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 90
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


load()
drop_outsides()
light()
setup()
if "--stills-only" not in sys.argv:
    for atlas, (groups, size) in ATLASES.items():
        bake(atlas, groups, size)
    export()
OUT = Path(sys.argv[sys.argv.index("--stills") + 1]) if "--stills" in sys.argv else None
still(ROOT / "docs/preview.jpg", (-0.45, 4.7, 7.2), (0.05, 0.9, -0.5), 40, (1280, 800), ("ceiling", "front", "closet"))
if OUT:
    still(OUT / "desk.jpg", (-0.71, 1.36, 0.5), (-1.09, 1.49, -1.05), 70, (900, 1200))
    still(OUT / "shelf.jpg", (-1.09, 1.51, -0.02), (-0.03, 1.49, -1.22), 70, (900, 1200))
