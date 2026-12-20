import * as THREE from 'three'
import { palette } from '../palette.js'
import { box } from '../primitives.js'

export function makePrinterCart() {
  const g = new THREE.Group()
  g.add(box(0.52, 0.04, 0.4, palette.wood, 0, 0.92, 0))
  g.add(box(0.52, 0.04, 0.4, palette.wood, 0, 0.52, 0))
  g.add(box(0.04, 0.9, 0.04, palette.wood, -0.22, 0.47, -0.16))
  g.add(box(0.04, 0.9, 0.04, palette.wood, 0.22, 0.47, -0.16))
  g.add(box(0.04, 0.9, 0.04, palette.wood, -0.22, 0.47, 0.16))
  g.add(box(0.04, 0.9, 0.04, palette.wood, 0.22, 0.47, 0.16))
  g.add(box(0.44, 0.025, 0.32, 0x2f6f72, 0, 0.95, 0))
  g.add(box(0.36, 0.14, 0.26, 0x1b1b1b, 0, 1.04, 0))
  g.add(box(0.4, 0.04, 0.08, 0x2a2a2a, 0, 1.13, -0.02))
  g.add(box(0.28, 0.03, 0.22, palette.paper, 0, 0.56, 0))
  return g
}
