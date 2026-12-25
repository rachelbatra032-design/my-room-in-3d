# My Room in 3D

My actual bedroom, rebuilt in 3D. **[Walk around it →](https://rachelbatra032-design.github.io/my-room-in-3d/)**

![Blender render of my bedroom](docs/preview.jpg)

Drag to look around, scroll to zoom, click a laptop to turn it on.

Made with Three.js, lit and rendered in Blender.

## Run it

```bash
npm install
npm run dev
```

After changing anything in `src/room/`, re-bake the light: run `npm run dev`, open `/blender/export.html`, download the file, then:

```bash
pip install bpy pillow numpy scipy
python blender/bake.py room-source.glb
```

Inspired by [Bruno Simon's my-room-in-3d](https://github.com/brunosimon/my-room-in-3d). [MIT License](LICENSE)
