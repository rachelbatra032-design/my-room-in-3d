import * as THREE from 'three'
import { box, cyl, tube } from '../primitives.js'
import { m } from '../materials.js'

// Headboard at x = 0 against the wall, bed reaching out to -x. Centred on z = 0.
export function makeBed({ width = 1.6, length = 2.02 } = {}) {
  const g = new THREE.Group()
  g.add(box(0.06, 0.95, width + 0.1, m.walnut, -0.03, 0.475, 0, { grain: 'z' }))
  g.add(box(length, 0.26, width, m.walnut, -length / 2 - 0.06, 0.17, 0, { grain: 'x' }))
  g.add(box(length - 0.02, 0.24, width - 0.03, m.bedding, -length / 2 - 0.06, 0.41, 0, { r: 0.06 }))
  // Duvet, folded back at the pillow end
  g.add(box(length * 0.7, 0.09, width + 0.05, m.blanket, -length * 0.65 - 0.06, 0.515, 0, { r: 0.045 }))
  g.add(box(0.3, 0.11, width + 0.055, m.bedding, -length * 0.36, 0.52, 0, { r: 0.05 }))
  for (const side of [-1, 1]) {
    const pillow = box(0.42, 0.15, 0.66, m.bedding, -0.31, 0.62, side * 0.38, { r: 0.07 })
    pillow.rotation.z = -0.35
    const cushion = box(0.34, 0.12, 0.42, m.stripes, -0.5, 0.63, side * 0.36, { r: 0.055 })
    cushion.rotation.z = -0.6
    g.add(pillow, cushion)
  }
  // Folded clothes
  g.add(box(0.32, 0.05, 0.26, m.white, -1.35, 0.585, 0.2, { r: 0.02 }))
  g.add(box(0.26, 0.04, 0.22, m.redCloth, -1.34, 0.63, 0.2, { r: 0.018 }))
  return g
}

export function makeNightstand() {
  const g = new THREE.Group()
  g.add(box(0.42, 0.42, 0.42, m.cream, -0.21, 0.27, 0))
  g.add(box(0.44, 0.025, 0.44, m.walnutDark, -0.21, 0.49, 0))
  for (const y of [0.175, 0.37]) {
    g.add(box(0.012, 0.185, 0.41, m.cream, -0.424, y, 0), box(0.012, 0.012, 0.14, m.steel, -0.45, y + 0.05, 0))
  }
  return g
}

export function makeSuitcase() {
  const g = new THREE.Group()
  g.add(box(0.44, 0.62, 0.26, m.teal, 0, 0.37, 0, { r: 0.05 }))
  for (let i = 0; i < 5; i++) g.add(box(0.022, 0.5, 0.268, m.teal, -0.15 + i * 0.075, 0.37, 0, { r: 0.01 }))
  g.add(tube([[-0.09, 0.67, 0], [-0.08, 0.715, 0], [0.08, 0.715, 0], [0.09, 0.67, 0]], 0.01, m.black))
  for (const x of [-0.17, 0.17]) for (const z of [-0.09, 0.09]) {
    const wheel = cyl(0.027, 0.027, 0.02, m.black, x, 0.028, z)
    wheel.rotation.z = Math.PI / 2
    g.add(wheel, box(0.03, 0.03, 0.03, m.black, x, 0.055, z))
  }
  return g
}
