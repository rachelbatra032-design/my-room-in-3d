import * as THREE from 'three'
import { box, cyl, lathe, mesh, picture, span, tube } from '../primitives.js'
import { m } from '../materials.js'
import { cupboardCards, vinyl } from '../textures/art.js'

// All pieces here sit against the back wall: z = 0 is the wall, +z is into the room,
// and x = 0 is the left corner.

export const DESK = { width: 1.63, depth: 0.62, top: 0.77 }

export function makeDesk() {
  const g = new THREE.Group()
  g.add(span(0, DESK.width, DESK.top - 0.05, DESK.top, 0, DESK.depth, m.walnut))
  g.add(span(0, 0.05, DESK.top - 0.2, DESK.top - 0.05, 0, DESK.depth, m.walnut, { grain: 'z' }))
  return g
}

function handle(length, x, y, z) {
  const g = new THREE.Group()
  g.add(box(length, 0.014, 0.012, m.steel, x, y, z + 0.03))
  for (const side of [-1, 1]) g.add(box(0.014, 0.014, 0.034, m.steel, x + side * (length / 2 - 0.01), y, z + 0.015))
  return g
}

// Rolling drawer unit that pokes out past the desk.
export function makePedestal() {
  const g = new THREE.Group()
  const w = 0.81
  const front = 0.86
  const back = 0.38
  const split = 0.4
  g.add(span(0, w, 0.07, 0.56, back, front - 0.02, m.cream))
  g.add(span(-0.004, w + 0.004, 0.56, 0.59, back, front + 0.004, m.walnutDark))
  const door = (x0, x1, y0, y1) => g.add(span(x0 + 0.003, x1 - 0.003, y0 + 0.003, y1 - 0.003, front - 0.018, front, m.cream))
  door(0, split, 0.07, 0.555)
  door(split, w, 0.42, 0.555)
  door(split, w, 0.25, 0.42)
  door(split, w, 0.07, 0.25)
  g.add(span(0.01, w - 0.01, 0.08, 0.55, front - 0.03, front - 0.016, m.dark))
  g.add(handle(0.15, 0.2, 0.515, front))
  for (const y of [0.505, 0.375, 0.205]) g.add(handle(0.16, split + 0.205, y, front))
  for (const x of [0.07, w - 0.07]) {
    for (const z of [back + 0.06, front - 0.06]) {
      const wheel = cyl(0.03, 0.03, 0.025, m.black, x, 0.032, z)
      wheel.rotation.z = Math.PI / 2
      g.add(wheel, box(0.03, 0.03, 0.03, m.black, x, 0.06, z))
    }
  }
  return g
}

// Cream flap cupboards over an open walnut niche.
export function makeWallCabinet() {
  const g = new THREE.Group()
  const w = 1.58
  const d = 0.36
  const y0 = 1.49
  const y1 = 1.86
  const y2 = 2.17
  const t = 0.035
  g.add(span(0, w, y0, y0 + t, 0, d, m.walnut))
  g.add(span(0, w, y1 - t, y1, 0, d, m.walnut))
  g.add(span(0, t, y0 + t, y1 - t, 0, d, m.walnut, { grain: 'y' }))
  g.add(span(w - t, w, y0 + t, y1 - t, 0, d, m.walnut, { grain: 'y' }))
  g.add(span(t, w - t, y0 + t, y1 - t, 0, 0.012, m.walnut, { grain: 'y' }))
  g.add(span(0, w, y1, y2, 0, d - 0.02, m.cream))
  g.add(span(0.002, w - 0.002, y1 + 0.002, y2 - 0.002, d - 0.022, d - 0.018, m.dark))
  const half = w / 2
  g.add(span(0.002, half - 0.002, y1 + 0.003, y2, d - 0.018, d, m.cream))
  g.add(span(half + 0.002, w - 0.002, y1 + 0.003, y2, d - 0.018, d, m.cream))
  g.add(handle(0.16, half / 2, y1 + 0.05, d))
  g.add(handle(0.16, half * 1.5, y1 + 0.035, d))

  const record = mesh(new THREE.CircleGeometry(0.066, 40), new THREE.MeshStandardMaterial({ map: vinyl(), roughness: 0.35 }), half / 2, y1 + 0.08, d + 0.012)
  g.add(record)
  g.add(picture(half * 0.98, half * 0.98 * 0.375, cupboardCards(), half * 1.5, (y1 + y2) / 2 + 0.004, d + 0.003, { alphaTest: 0.5 }))
  g.add(box(0.21, 0.012, 0.09, m.silver, w - 0.2, y0 + t + 0.008, d - 0.08))
  return g
}

function leaf(length, width) {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(-width, -length * 0.1, -width * 0.9, length * 0.55, 0, length)
  s.bezierCurveTo(width * 0.9, length * 0.55, width, -length * 0.1, 0, 0)
  const g = new THREE.ShapeGeometry(s, 10)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * 0.45 - (p.getY(i) / length) ** 2 * length * 0.25)
  g.computeVertexNormals()
  return g
}

// White bulb vase with a pothos cutting. `stem` is a list of points, `leaves` are
// [point index, size, tilt].
export function makeVase(stem, leaves) {
  const g = new THREE.Group()
  g.add(lathe([[0, 0], [0.032, 0], [0.05, 0.02], [0.056, 0.05], [0.048, 0.08], [0.028, 0.11], [0.017, 0.145], [0.014, 0.19], [0.017, 0.195], [0.017, 0.205], [0.013, 0.21], [0.01, 0.2]], m.porcelain))
  g.add(tube([[0, 0.15, 0], ...stem], 0.0028, m.stem))
  for (const [index, size, tilt] of leaves) {
    const blade = mesh(leaf(size, size * 0.55), m.leaf, ...stem[index])
    blade.rotation.set(0.25, tilt * 0.2, tilt)
    g.add(blade)
  }
  return g
}

export function makeDeskLamp() {
  const g = new THREE.Group()
  g.add(cyl(0.075, 0.08, 0.025, m.black, 0, 0.0125, 0, 32))
  g.add(tube([[0, 0.02, 0], [0.005, 0.18, 0], [0, 0.33, 0], [-0.05, 0.43, 0.01], [-0.14, 0.47, 0.03]], 0.007, m.black, 40))
  const head = cyl(0.058, 0.062, 0.018, m.black, -0.17, 0.472, 0.04, 32)
  head.rotation.z = 0.18
  g.add(head)
  const bulb = cyl(0.048, 0.048, 0.004, m.lamp, -0.169, 0.461, 0.04, 32)
  bulb.rotation.z = 0.18
  g.add(bulb)
  g.add(mesh(new THREE.SphereGeometry(0.02, 14, 10), 0xc98a90, 0.004, 0.24, 0))
  // Coiled cable
  g.add(mesh(new THREE.TorusGeometry(0.06, 0.004, 6, 30).rotateX(Math.PI / 2), m.black, 0.015, 0.03, 0.02))
  g.add(mesh(new THREE.TorusGeometry(0.05, 0.004, 6, 30).rotateX(1.4), m.black, -0.02, 0.036, 0.03))
  return g
}

export function makeRouter() {
  const g = new THREE.Group()
  g.add(box(0.26, 0.008, 0.2, m.acrylic, 0.13, 0, 0))
  g.add(box(0.2, 0.026, 0.14, m.black, 0.14, 0.022, 0, { r: 0.01 }))
  for (const [x, z, lean] of [[0.05, 0.075, 0.1], [0.05, -0.075, 0.06], [0.23, 0.03, 0.02], [0.09, -0.08, 0.02]]) {
    const antenna = box(0.012, x > 0.2 ? 0.05 : 0.36, 0.009, m.black, x, x > 0.2 ? 0.05 : 0.2, z)
    antenna.rotation.z = lean
    g.add(antenna)
  }
  return g
}

export function makeSocket(modules = 2, withCharger = false) {
  const g = new THREE.Group()
  const w = 0.07 + modules * 0.055
  g.add(box(w, 0.09, 0.012, m.steel, 0, 0, 0.006))
  for (let i = 0; i < modules; i++) g.add(box(0.05, 0.05, 0.004, m.black, (i - (modules - 1) / 2) * 0.056, 0, 0.013))
  if (withCharger) g.add(box(0.034, 0.1, 0.04, m.white, 0.03, 0.008, 0.035, { r: 0.008 }))
  return g
}
