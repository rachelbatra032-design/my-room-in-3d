<div align="center">

# My Room in 3D

### My actual bedroom, rebuilt in the browser with Three.js.

[**Walk around it →**](https://rachelbatra032-design.github.io/my-room-in-3d/)

![Three.js](https://img.shields.io/badge/Three.js-r180-111?logo=threedotjs) ![Vite](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white) ![GitHub Pages](https://img.shields.io/badge/hosted%20on-GitHub%20Pages-222?logo=github)

![A low-poly 3D model of a bedroom with a desk, an L-shaped bookshelf, two curtained windows and a bed](docs/preview.jpg)

</div>

## What's in the room

I built it from four reference photos, one wall at a time:

- **Desk wall:** desk, laptops, chair, wardrobe and a photo board
- **Window corner:** two curtained windows with soft light coming through, an L-shaped bookshelf full of books and trophies, and a printer cart
- **Bed wall:** bed, photo frames, fairy lights and a teal suitcase

Everything is made from simple boxes and cylinders. There are no imported 3D models yet.

## Things to try

| Do this | What happens |
| --- | --- |
| **Drag** | Look around the room |
| **Scroll** | Zoom in or out |
| **Click a laptop** | Turn its screen on or off |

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
    renderer.js           WebGL renderer and background
    camera.js             starting view and orbit/zoom limits
    lights.js             room light and the sun that casts shadows
    interactions.js       laptop hover and click
  room/
    index.js              floor, walls, and puts each wall's furniture in place
    palette.js            every colour in the room, in one list
    primitives.js         box() and cyl(), which everything else is made from
    zones/
      backWall.js         windows, bookshelf, printer, window light
      deskWall.js         desk, laptops, chair, wardrobe, photo board
      bedWall.js          bed, frames, fairy lights, suitcase
    furniture/            one file per piece: bookshelf, chair, laptop, windows...
  styles/main.css         full-screen canvas and the hint text
docs/preview.jpg          screenshot used above
```

**To change a colour,** edit `room/palette.js`.
**To move or add furniture,** find its wall in `room/zones/`.
**To make a new piece,** add a file to `room/furniture/` and place it from a zone.

## Deploying

Every push to `main` runs [the Pages workflow](.github/workflows/pages.yml). It builds the site and publishes `dist/` to GitHub Pages, so there's nothing to deploy by hand.

## What's next

- Swap the boxes for a proper Blender model with baked lighting
- More things to click: lamps, curtains, books
- A day/night switch for the window light

## Credits

Inspired by [Bruno Simon's *my-room-in-3d*](https://github.com/brunosimon/my-room-in-3d). The room, layout and code here are my own.

[MIT License](LICENSE)
