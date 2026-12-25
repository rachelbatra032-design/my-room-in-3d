import * as THREE from 'three'
import { RIGHT, rightWindow } from '../dimensions.js'
import { ball, picture, tube } from '../primitives.js'
import { m } from '../materials.js'
import { curtain, rod } from '../furniture/curtains.js'
import { frame } from '../furniture/decor.js'
import { makeBed, makeNightstand, makeSuitcase } from '../furniture/bed.js'
import { boardCards, postcards } from '../textures/art.js'

const BED = 1.08 // z of the middle of the bed

// Second window with its curtains drawn, then the bed.
export function addRightWall(room, wall) {
  const g = new THREE.Group()
  g.rotation.y = -Math.PI / 2 // x now runs along the wall towards the front
  g.position.x = RIGHT
  wall.add(g)

  const mid = (rightWindow.z0 + rightWindow.z1) / 2
  for (const [side, seed] of [[-1, 6], [1, 9]]) {
    const panel = curtain({ width: 0.76, top: 2.6, folds: 8, flare: 1.03, seed, material: m.curtainGlow })
    panel.position.set(mid + side * 0.375, 0, 0.12)
    g.add(panel)
  }
  const pole = rod(1.62, 2.61, 0.12)
  pole.position.x = mid
  g.add(pole)

  // Photo frames and fairy lights over the bed
  const art = [
    [-0.55, 1.78, 0.24, 0.18, postcards.sketch()], [-0.2, 1.86, 0.18, 0.24, postcards.express()], [0.12, 1.76, 0.24, 0.19, postcards.sunset()],
    [0.46, 1.86, 0.22, 0.22, boardCards.photo('#b9c9d6', 2, 21)], [-0.38, 1.5, 0.2, 0.16, boardCards.photo('#d8c3a4', 3, 22)], [0.3, 1.5, 0.22, 0.16, postcards.gingham()],
  ]
  for (const [x, y, w, h, texture] of art) {
    const f = frame(w, h, 0.014, m.black, 0.018)
    f.add(picture(w - 0.024, h - 0.024, texture, 0, 0, 0.004))
    f.position.set(BED + x, y, 0)
    g.add(f)
  }
  const wire = []
  for (let i = 0; i <= 24; i++) {
    const t = i / 24
    const point = [BED - 0.85 + t * 1.7, 2.12 - Math.abs(Math.sin(t * Math.PI * 3)) * 0.09, 0.012]
    wire.push(point)
    if (i % 2 === 0) g.add(ball(0.009, m.fairy, point[0], point[1] - 0.012, 0.014))
  }
  g.add(tube(wire, 0.0018, m.stem, 96))

  const bed = makeBed()
  bed.position.set(RIGHT - 0.015, 0, BED)
  room.add(bed)
  for (const z of [BED - 1.08, BED + 1.08]) {
    const stand = makeNightstand()
    stand.position.set(RIGHT - 0.015, 0, z)
    room.add(stand)
  }
  const suitcase = makeSuitcase()
  suitcase.position.set(RIGHT - 1.75, 0, BED + 1.12)
  suitcase.rotation.y = 0.2
  room.add(suitcase)
}
