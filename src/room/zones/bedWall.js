import * as THREE from 'three'
import { palette } from '../palette.js'
import { box, cyl } from '../primitives.js'

// Right wall: bed, photo frames, fairy lights, suitcase.
export function addBedWall(room) {
  room.add(box(2.35, 0.12, 0.08, palette.wood, 2.55, 0.95, -2.55))
  room.add(box(2.2, 0.42, 1.7, palette.white, 2.55, 0.32, -1.75))
  room.add(box(2.1, 0.1, 1.6, palette.stripe, 2.55, 0.56, -1.7))
  room.add(box(0.42, 0.16, 0.38, palette.stripe, 2.05, 0.7, -2.35))
  room.add(box(0.42, 0.16, 0.38, palette.stripe, 3.05, 0.7, -2.35))
  room.add(box(0.38, 0.1, 0.18, 0xd8cbb8, 2.05, 0.68, -2.05))
  room.add(box(0.38, 0.1, 0.18, 0xd8cbb8, 3.05, 0.68, -2.05))
  room.add(box(0.48, 0.38, 0.42, palette.white, 1.55, 0.28, -2.45))
  room.add(box(0.48, 0.38, 0.42, palette.white, 3.55, 0.28, -2.45))

  const suitcase = new THREE.Group()
  suitcase.position.set(1.85, 0.32, -1.15)
  suitcase.add(box(0.62, 0.38, 0.42, palette.teal, 0, 0, 0))
  suitcase.add(box(0.18, 0.04, 0.22, palette.teal, 0, 0.22, 0.12))
  suitcase.add(cyl(0.03, 0.03, 0.08, 0x1a1a1a, -0.22, -0.16, 0.16))
  suitcase.add(cyl(0.03, 0.03, 0.08, 0x1a1a1a, 0.22, -0.16, 0.16))
  room.add(suitcase)

  room.add(box(0.38, 0.08, 0.32, palette.clothesWhite, 2.55, 0.64, -1.35))
  room.add(box(0.22, 0.06, 0.18, palette.clothesRed, 2.62, 0.7, -1.32))

  const frames = [
    [3.68, 2.55, -2.5, 0.22, 0.16],
    [3.68, 2.35, -2.15, 0.18, 0.22],
    [3.68, 2.6, -1.85, 0.16, 0.2],
    [3.68, 2.15, -1.7, 0.2, 0.14],
    [3.68, 2.45, -1.45, 0.14, 0.18],
    [3.68, 2.05, -2.35, 0.12, 0.16],
  ]
  for (const [x, y, z, w, h] of frames) {
    room.add(box(0.03, h, w, palette.frame, x, y, z))
    room.add(box(0.01, h - 0.04, w - 0.04, palette.paper, x - 0.02, y, z))
  }
  for (let i = 0; i < 10; i++) {
    room.add(box(0.02, 0.02, 0.02, 0xf2e6b0, 3.68, 2.05, -2.6 + i * 0.14))
  }
  room.add(box(0.08, 0.28, 0.42, palette.wood, 3.62, 1.7, -0.15))
  room.add(box(0.06, 0.08, 0.06, 0x2a2a2a, 3.55, 1.86, -0.05))
}
