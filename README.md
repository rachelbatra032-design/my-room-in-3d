<div align="center">

# My Room in 3D

### My actual bedroom, rebuilt in the browser with Three.js.

[**Walk around it →**](https://rachelbatra032-design.github.io/my-room-in-3d/)

![Three.js](https://img.shields.io/badge/Three.js-r180-111?logo=threedotjs) ![Vite](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white) ![GitHub Pages](https://img.shields.io/badge/hosted%20on-GitHub%20Pages-222?logo=github)

![A 3D model of a bedroom: a desk, a curtained window and a zigzag corner bookshelf along the back wall, a photo board on the left and a bed on the right](docs/preview.jpg)

</div>

## What's in the room

The size and layout are worked out from photos of the real room:

- **Back wall:** desk with two laptops, wall cabinet and sticky-note collage; the curtained window; then the printer cart and the zigzag corner bookshelf with its trophies
- **Left wall:** photo board, frames, metal butterflies, and the sliding door to the closet
- **Right wall:** the second curtained window, then the bed

Everything, including the textures, is made in code. There are no imported models or image files.
The people in the photos on the walls are drawn as simple figures, because this site is public.

## Things to try

| Do this | What happens |
| --- | --- |
| **Drag** | Look around the room |
| **Scroll** | Zoom in or out |
| **Use the buttons** | Jump to the desk, the bookshelf or the photo wall, from where the real photos were taken |
| **Click a laptop** | Turn its screen on or off |

You can link straight to a view by adding `#desk`, `#shelf` or `#photos` to the address.

## Run it yourself

You'll need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev       # open the link it prints
```

To build the site:

```bash
npm run build     # static files go to dist/
npm run preview   # check the build before pushing
```

## How it's organised

```text
src/
  main.js                 starts everything: renderer, camera, lights, room, clicks
  scene/
    renderer.js           WebGL renderer and soft contact shadows
    camera.js             the four views and orbit/zoom limits
    lights.js             sun, window glow, overhead light, reflections
    interactions.js       laptop clicks and view buttons
  room/
    index.js              puts the room together, hides walls that block the view
    dimensions.js         room size, windows and door, in metres
    materials.js          every colour and surface, in one list
    primitives.js         box(), cyl(), tube()... which everything is made from
    random.js             seeded random numbers, so the room never changes
    textures/             wood, marble, fabric, and the art on the walls
    zones/
      shell.js            floor, walls, ceiling, closet
      backWall.js         desk, window, printer cart, bookshelf
      leftWall.js         photo board, frames, butterflies, sliding door
      rightWall.js        window, bed, frames, suitcase
    furniture/            one file per piece: bookshelf, chair, desk, curtains...
  styles/main.css         full-screen canvas, buttons and hint text
docs/preview.jpg          screenshot used above
```

**To change a colour,** edit `room/materials.js`.
**To move or add furniture,** find its wall in `room/zones/`.
**To make a new piece,** add a file to `room/furniture/` and place it from a zone.

## Deploying

Every push to `main` runs [the Pages workflow](.github/workflows/pages.yml). It builds the site and publishes `dist/` to GitHub Pages, so there's nothing to deploy by hand.

## What's next

- More things to click: lamps, curtains, books
- A day/night switch for the window light

## Credits

Inspired by [Bruno Simon's *my-room-in-3d*](https://github.com/brunosimon/my-room-in-3d). The room, layout and code here are my own.

[MIT License](LICENSE)
