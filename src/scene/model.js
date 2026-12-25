import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { BACK, FRONT, H, LEFT, RIGHT } from '../room/dimensions.js'

// The light was baked by Blender (blender/bake.py), so the page needs no lamps at all.
const MAX_LIGHT = 4 // same number as in bake.py
const ATLASES = ['room', 'back', 'left', 'right', 'shell']
const PUBLIC = import.meta.env.BASE_URL

// Baked light already holds the soft bounce light; keep the room's reflections for shine only.
THREE.ShaderChunk.lights_fragment_maps = THREE.ShaderChunk.lights_fragment_maps.replace(
  'iblIrradiance += getIBLIrradiance( geometryNormal );',
  ''
)

export async function loadRoom(scene) {
  const textures = new THREE.TextureLoader()
  const [gltf, ...lights] = await Promise.all([
    new GLTFLoader().loadAsync(`${PUBLIC}room.glb`),
    ...ATLASES.map((name) => textures.loadAsync(`${PUBLIC}light-${name}.webp`)),
  ])
  for (const light of lights) {
    light.flipY = false
    light.colorSpace = THREE.SRGBColorSpace
    light.channel = 1
  }

  const room = gltf.scene
  const laptops = []
  const lit = new Map()
  room.traverse((object) => {
    if (object.name.startsWith('laptop')) laptops.push(object)
    if (!object.isMesh) return
    const atlas = ATLASES.indexOf(object.userData.atlas)
    if (atlas < 0) {
      object.material = glowing(object.material)
      return
    }
    // One material per light texture, shared between meshes.
    const key = `${object.material.uuid}|${atlas}`
    if (!lit.has(key)) {
      const material = object.material.clone()
      material.lightMap = lights[atlas]
      material.lightMapIntensity = MAX_LIGHT * Math.PI
      lit.set(key, material)
    }
    object.material = lit.get(key)
  })
  laptops.forEach(addSwitch)
  scene.add(room)

  // Hide whichever walls are between the camera and the room.
  const side = (name) => room.getObjectByName(name)
  function openTowards({ x, y, z }) {
    side('back').visible = z > BACK
    side('left').visible = x > LEFT
    side('right').visible = x < RIGHT
    side('front').visible = z < FRONT
    side('ceiling').visible = y < H
    side('closet').visible = x > LEFT && y < H
  }
  return { laptops, openTowards }
}

// Lamps, fairy lights, the window view and the sheer curtain shine on their own.
function glowing(source) {
  const sheer = source.name === 'sheer'
  const strength = { lamp: 1.6, fairy: 2.5, sheer: 1.15, garden: 1.3 }[source.name] ?? 1
  const material = new THREE.MeshBasicMaterial({
    name: source.name,
    map: source.map ?? source.emissiveMap ?? null,
    side: source.side,
    transparent: sheer,
    opacity: sheer ? 0.88 : 1,
  })
  if (!material.map) material.color.copy(source.emissive?.getHex() ? source.emissive : source.color)
  material.color.multiplyScalar(strength)
  return material
}

function addSwitch(laptop) {
  let screen
  laptop.traverse((object) => {
    if (object.material?.name.startsWith('screen')) screen = object
  })
  screen.material = screen.material.clone()
  screen.material.emissive.set(0xffffff) // the export drops the colour of a dark screen
  screen.material.emissiveIntensity = 0
  laptop.userData.toggle = () => {
    screen.material.emissiveIntensity = screen.material.emissiveIntensity ? 0 : 0.9
  }
}
