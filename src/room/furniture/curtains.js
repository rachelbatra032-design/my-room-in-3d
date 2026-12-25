import * as THREE from 'three'
import { ball, cyl, mesh } from '../primitives.js'
import { m } from '../materials.js'
import { seeded } from '../random.js'

// A pleated curtain panel hanging from y = top to y = bottom, facing +z, centred on x = 0.
// `flare` widens the bottom; `shift` drags the bottom sideways.
export function curtain({ width, top, bottom = 0.02, folds = 7, depth = 0.038, flare = 1.1, shift = 0, seed = 1, material = m.curtain }) {
  const r = seeded(seed)
  const across = folds * 12
  const down = 40
  const height = top - bottom
  const geometry = new THREE.PlaneGeometry(1, 1, across, down)
  const p = geometry.attributes.position
  const uv = geometry.attributes.uv
  const size = Array.from({ length: folds + 2 }, () => r.range(0.7, 1.25))
  const drift = Array.from({ length: folds + 2 }, () => r.range(-0.5, 0.5))
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5
    const v = 0.5 - p.getY(i) // 0 at the top, 1 at the hem
    const f = u * folds
    const k = Math.floor(f)
    const t = f - k
    const big = size[k] * (1 - t) + size[k + 1] * t
    const lean = drift[k] * (1 - t) + drift[k + 1] * t
    const phase = f * Math.PI * 2 + lean * v * 1.6
    // Pinched heading for the first ~10 cm, then the folds open up.
    const heading = THREE.MathUtils.smoothstep(v * height, 0.02, 0.22)
    const open = 0.35 + 0.65 * heading + 0.25 * v
    const wide = width * (1 + (flare - 1) * v * v)
    const x = (u - 0.5) * wide + Math.sin(phase * 2) * (width / folds) * 0.09 * open + shift * v * v
    const z = Math.sin(phase) * depth * big * open + Math.sin(phase * 2 + 1) * depth * 0.15 * v
    p.setXYZ(i, x, top - v * height, z)
    // Gathered cloth: more fabric than the width it covers.
    uv.setXY(i, u * width * 1.6 + seed * 0.13, (1 - v) * height)
  }
  geometry.computeVertexNormals()
  return mesh(geometry, material)
}

export function rod(length, y, z) {
  const g = new THREE.Group()
  const pole = cyl(0.016, 0.016, length, m.rod, 0, y, z)
  pole.rotation.z = Math.PI / 2
  g.add(pole)
  for (const side of [-1, 1]) {
    g.add(ball(0.034, m.rod, side * (length / 2 + 0.045), y, z))
    g.add(ball(0.024, m.rod, side * (length / 2 + 0.005), y, z))
  }
  for (let x = -length / 2 + 0.06; x < length / 2; x += 0.11) {
    const ring = mesh(new THREE.TorusGeometry(0.023, 0.004, 6, 16), m.rod, x, y - 0.004, z)
    ring.rotation.y = Math.PI / 2
    g.add(ring)
  }
  return g
}
