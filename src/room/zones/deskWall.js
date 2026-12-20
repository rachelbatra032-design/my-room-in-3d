import * as THREE from 'three'
import { palette } from '../palette.js'
import { box, cyl } from '../primitives.js'
import { makeLaptop } from '../furniture/laptop.js'
import { makeChair } from '../furniture/chair.js'

// Left wall: photo board, wardrobe, desk with laptops and chair.
// Returns the laptops so main.js can make them clickable.
export function addDeskWall(room) {
  room.add(box(0.04, 0.55, 1.15, palette.wood, -3.66, 1.85, 1.85))
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      room.add(
        box(
          0.01,
          0.08,
          0.06,
          col % 2 ? 0xe8dcc4 : 0xd9c4a8,
          -3.63,
          2.05 - row * 0.16,
          1.45 + col * 0.14
        )
      )
    }
  }
  room.add(box(0.32, 0.22, 0.38, palette.frame, -3.64, 2.55, 1.35))
  room.add(box(0.28, 0.18, 0.34, palette.paper, -3.62, 2.55, 1.35))
  room.add(box(0.28, 0.32, 0.28, palette.white, -3.64, 2.62, 2.15))
  room.add(box(0.02, 0.28, 0.32, 0xc45c2d, -3.62, 2.38, 2.55))

  room.add(box(0.38, 2.55, 0.95, palette.wood, -3.5, 1.35, 0.55))

  room.add(box(0.72, 0.06, 1.85, palette.wood, -3.22, 0.82, -1.15))
  room.add(box(0.55, 0.72, 0.55, palette.white, -3.28, 0.42, -2.0))
  room.add(box(0.52, 0.2, 0.5, palette.white, -3.27, 0.22, -2.0))
  room.add(box(0.52, 0.2, 0.5, palette.white, -3.27, 0.44, -2.0))
  room.add(box(0.52, 0.2, 0.5, palette.white, -3.27, 0.66, -2.0))

  room.add(box(0.42, 0.32, 1.85, palette.white, -3.48, 2.95, -1.15))
  room.add(box(0.38, 0.32, 0.88, palette.wood, -3.46, 2.62, -1.15))
  room.add(cyl(0.03, 0.03, 0.16, palette.white, -3.48, 3.2, -1.7))
  room.add(cyl(0.03, 0.03, 0.16, palette.white, -3.48, 3.2, -1.15))
  room.add(cyl(0.03, 0.03, 0.16, palette.white, -3.48, 3.2, -0.6))
  room.add(box(0.04, 0.1, 0.04, palette.plant, -3.48, 3.34, -1.7))
  room.add(box(0.04, 0.1, 0.04, palette.plant, -3.48, 3.34, -1.15))
  room.add(box(0.04, 0.1, 0.04, palette.plant, -3.48, 3.34, -0.6))

  room.add(box(0.18, 0.04, 0.28, 0x2b2b2b, -3.55, 1.15, -0.35))
  room.add(box(0.02, 0.16, 0.02, 0x111111, -3.48, 1.24, -0.28))
  room.add(box(0.02, 0.16, 0.02, 0x111111, -3.48, 1.24, -0.42))

  const laptops = new THREE.Group()
  laptops.name = 'laptops'
  const openLaptop = makeLaptop(-3.05, 0.88, -0.85, true)
  const closedLaptop = makeLaptop(-3.0, 0.86, -1.55, false)
  laptops.add(openLaptop, closedLaptop)
  room.add(laptops)

  const chair = makeChair()
  chair.position.set(-2.45, 0, -1.05)
  chair.rotation.y = 0.15
  room.add(chair)

  room.add(box(0.02, 0.28, 0.02, 0x111111, -2.55, 1.12, -1.85))
  room.add(box(0.12, 0.02, 0.08, 0x111111, -2.5, 1.26, -1.85))

  return {
    laptops,
    screens: openLaptop.children.filter((child) => child.name === 'screen'),
  }
}
