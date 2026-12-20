import * as THREE from 'three'
import { palette } from '../palette.js'
import { box, cyl } from '../primitives.js'

export function makeChair() {
  const chair = new THREE.Group()
  chair.add(box(0.42, 0.05, 0.42, palette.white, 0, 0.5, 0))
  chair.add(box(0.42, 0.38, 0.05, palette.white, 0, 0.72, -0.18))
  chair.add(box(0.36, 0.03, 0.36, palette.stripe, 0, 0.54, 0.02))
  chair.add(cyl(0.03, 0.03, 0.42, 0xc5c8cc, 0, 0.27, 0))
  chair.add(cyl(0.1, 0.1, 0.04, 0xc5c8cc, 0, 0.08, 0))
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    chair.add(cyl(0.035, 0.035, 0.05, 0x2d2d2d, Math.cos(a) * 0.2, 0.04, Math.sin(a) * 0.2))
  }
  return chair
}
