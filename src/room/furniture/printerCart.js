import * as THREE from 'three'
import { box, cyl, lathe, mesh, span, tube } from '../primitives.js'
import { m } from '../materials.js'
import { stack } from './decor.js'

// Birch kitchen trolley with the printer on top. Origin: floor, centre of the cart.
export function makePrinterCart() {
  const g = new THREE.Group()
  const w = 0.56
  const d = 0.42
  const top = 0.9
  const leg = 0.045
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const wheeled = x > 0
      const y0 = wheeled ? 0.09 : 0
      g.add(span(x * (w / 2 - leg) - leg / 2, x * (w / 2 - leg) + leg / 2, y0, top, z * (d / 2 - leg) - leg / 2, z * (d / 2 - leg) + leg / 2, m.birch, { grain: 'y' }))
      if (wheeled) {
        const wheel = cyl(0.036, 0.036, 0.022, m.black, x * (w / 2 - leg), 0.036, z * (d / 2 - leg))
        wheel.rotation.z = Math.PI / 2
        g.add(wheel, box(0.03, 0.05, 0.035, m.steel, x * (w / 2 - leg), 0.075, z * (d / 2 - leg)))
      }
    }
  }
  for (const z of [-1, 1]) g.add(box(w - 0.1, 0.11, 0.02, m.birch, 0, top - 0.06, z * (d / 2 - leg)))
  for (const x of [-1, 1]) g.add(box(0.02, 0.11, d - 0.1, m.birch, x * (w / 2 - leg), top - 0.06, 0))
  g.add(box(w + 0.06, 0.03, d + 0.04, m.birch, 0.01, top + 0.015, 0))
  g.add(box(w - 0.02, 0.008, d + 0.05, m.bedding, -0.02, top + 0.034, 0))

  // Slatted shelves
  for (const y of [0.5, 0.2]) {
    for (const z of [-1, 1]) g.add(box(w - 0.09, 0.025, 0.02, m.birch, 0, y, z * (d / 2 - leg)))
    for (let i = 0; i < 9; i++) g.add(box(0.034, 0.012, d - 0.06, m.birch, -0.21 + i * 0.0525, y + 0.02, 0))
  }

  // Teal cushion, printer, paper
  g.add(box(0.5, 0.11, 0.36, m.tealCloth, -0.03, top + 0.093, 0, { r: 0.02 }))
  const y = top + 0.148
  g.add(box(0.44, 0.13, 0.3, m.black, -0.03, y + 0.065, 0, { r: 0.025 }))
  g.add(box(0.4, 0.014, 0.22, m.blackGloss, -0.03, y + 0.136, 0.03, { r: 0.006 }))
  g.add(box(0.24, 0.006, 0.006, 0x1fa8d0, 0.02, y + 0.03, 0.151, { r: 0 }))
  g.add(box(0.05, 0.09, 0.14, m.black, 0.205, y + 0.055, -0.02, { r: 0.015 }))
  g.add(box(0.03, 0.06, 0.002, 0x4ab3d8, -0.2, y + 0.075, 0.151, { r: 0 }))
  const tray = box(0.26, 0.15, 0.012, m.black, -0.07, y + 0.17, -0.12)
  const sheet = box(0.22, 0.2, 0.004, m.paper, -0.07, y + 0.22, -0.112, { r: 0 })
  tray.rotation.x = sheet.rotation.x = -0.3
  g.add(tray, sheet)

  // Middle shelf: mug, box of paints
  g.add(lathe([[0, 0], [0.036, 0], [0.04, 0.1], [0.036, 0.1], [0.033, 0.01], [0, 0.01]], m.porcelain, -0.13, 0.527, 0.09))
  for (let i = 0; i < 5; i++) {
    const brush = cyl(0.003, 0.003, 0.17, i % 2 ? m.black : m.twine, -0.13 + (i - 2) * 0.01, 0.62, 0.09, 6)
    brush.rotation.z = (i - 2) * -0.09
    g.add(brush)
  }
  g.add(mesh(new THREE.TorusGeometry(0.055, 0.007, 8, 24), m.white, -0.2, 0.58, 0.11))
  g.add(box(0.23, 0.1, 0.18, m.tint, 0.06, 0.58, 0.06, { r: 0.01 }))
  for (let i = 0; i < 6; i++) g.add(cyl(0.017, 0.017, 0.06, m.white, -0.02 + (i % 3) * 0.07, 0.565, 0.03 + Math.floor(i / 3) * 0.07, 12))
  stack(g, 0.06, 0.632, 0.05, 0.22, 0.17, [0xa82034, 0x7a3b3b, 0x2c2a31, 0xc23b4c], 0.014)

  // Bottom shelf: exercise books
  stack(g, 0.08, 0.227, 0.04, 0.24, 0.28, [0xf1efe9, 0xe6e4df, 0xf5f3ee, 0xdedbd5, 0xf1efe9, 0xe9e6e0, 0xf5f3ee, 0x8d2434, 0xe4e3e8, 0xf1efe9, 0xdcdbe2], 0.017)
  return g
}

export const printerCable = () =>
  tube([[0, 0, 0], [0.01, -0.05, 0.03], [-0.04, -0.14, 0.03], [-0.08, -0.24, 0.05], [-0.09, -0.32, 0.1]], 0.004, m.black)
