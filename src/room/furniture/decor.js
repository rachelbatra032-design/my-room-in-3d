import * as THREE from 'three'
import { ball, box, cyl, lathe, mesh, tube } from '../primitives.js'
import { color, m } from '../materials.js'
import { seeded } from '../random.js'

const SPINES = [0x7c2f33, 0x274b6d, 0xb4522f, 0x2f4a3a, 0xd9cfbb, 0x46385a, 0x1d1f26, 0xc79a3f, 0xe8e2d5, 0x8a5a3c, 0x3d6f7a, 0xa33a4d]

// A row of standing books filling `length`. `along` is the direction the row runs:
// 'x' (spines face +z) or 'z' (spines face -x).
export function addBooks(parent, x, y, z, length, { along = 'x', height = 0.22, depth = 0.17, seed = 1, colors = SPINES } = {}) {
  const r = seeded(seed)
  let used = 0
  while (used < length - 0.015) {
    const thick = Math.min(r.range(0.013, 0.036), length - used)
    const h = height * r.range(0.78, 1)
    const d = depth * r.range(0.82, 1)
    const middle = used + thick / 2
    const cover = color(r.pick(colors))
    const label = color(r.pick([0xe9dfc6, 0xd2b56a, 0xf4f2ec, 0x26262a]))
    const book = new THREE.Group()
    // The spine line is flush at the front; pages show on top.
    book.add(box(thick - 0.001, h, d, cover, 0, h / 2, -d / 2, { r: 0.002 }))
    book.add(box(Math.max(0.004, thick - 0.006), 0.002, d - 0.01, m.paper, 0, h, -d / 2 - 0.003, { r: 0 }))
    if (r() > 0.35) book.add(box(thick - 0.0008, h * r.range(0.08, 0.3), 0.001, label, 0, h * r.range(0.55, 0.8), 0.0004, { r: 0 }))
    if (along === 'x') book.position.set(x + middle, y, z)
    else {
      book.position.set(x, y, z + middle)
      book.rotation.y = -Math.PI / 2
    }
    parent.add(book)
    used += thick
  }
}

// A pile of flat things, slightly askew.
export function stack(parent, x, y, z, w, d, colors, thick = 0.02) {
  const r = seeded(Math.round((x + y * 7 + z * 13) * 1000))
  let top = y
  for (const c of colors) {
    const t = thick * r.range(0.7, 1.3)
    const sheet = box(w * r.range(0.86, 1), t - 0.001, d * r.range(0.86, 1), c, x + r.range(-0.01, 0.01), top + t / 2, z + r.range(-0.01, 0.01), { r: 0.002 })
    sheet.rotation.y = r.range(-0.09, 0.09)
    parent.add(sheet)
    top += t
  }
  return top
}

function star(size) {
  const s = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? size * 0.42 : size
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * radius, Math.sin(a) * radius)
  }
  return new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false }).translate(0, 0, -0.004)
}

// kind: 'cup', 'star', 'disc', 'figure' or 'shield'. About `h` metres tall.
export function trophy(kind, h = 0.24, metal = m.gold) {
  const g = new THREE.Group()
  const base = h * 0.2
  const w = 0.055
  g.add(box(w, base, w, m.blackGloss, 0, base / 2, 0))
  g.add(box(w * 0.75, base * 0.45, 0.002, kind === 'figure' ? m.gold : m.paper, 0, base / 2, w / 2 + 0.001, { r: 0 }))
  const body = new THREE.Group()
  body.position.y = base
  const s = h - base
  const stem = [[0.022, 0], [0.018, s * 0.04], [0.006, s * 0.12], [0.005, s * 0.45], [0.01, s * 0.5]]
  if (kind === 'cup') {
    body.add(lathe([...stem, [0.026, s * 0.6], [0.034, s * 0.8], [0.032, s], [0.029, s], [0.028, s * 0.78], [0, s * 0.6]], metal, 0, 0, 0, 20))
    for (const side of [-1, 1]) body.add(tube([[side * 0.03, s * 0.92, 0], [side * 0.055, s * 0.82, 0], [side * 0.025, s * 0.62, 0]], 0.003, metal, 10))
  } else if (kind === 'star') {
    for (const side of [-1, 1]) body.add(tube([[side * 0.012, 0, 0], [side * 0.03, s * 0.25, 0], [side * 0.008, s * 0.6, 0]], 0.005, metal, 14))
    body.add(mesh(star(0.05), metal, 0, s * 0.7, 0), ball(0.014, metal, 0, s * 0.95, 0))
  } else if (kind === 'disc') {
    body.add(tube([[0.015, 0, 0], [-0.022, s * 0.2, 0], [0.02, s * 0.45, 0], [0, s * 0.72, 0]], 0.0075, metal, 24))
    const disc = cyl(0.042, 0.042, 0.01, metal, 0, s * 0.82, 0, 28)
    disc.rotation.x = Math.PI / 2
    const face = cyl(0.028, 0.028, 0.012, m.silver, 0, s * 0.82, 0, 28)
    face.rotation.x = Math.PI / 2
    body.add(disc, face)
  } else if (kind === 'figure') {
    body.add(lathe([[0.02, 0], [0.012, s * 0.05], [0.005, s * 0.12], [0.012, s * 0.4], [0.009, s * 0.5], [0.014, s * 0.64], [0, s * 0.68]], metal, 0, 0, 0, 14))
    body.add(ball(0.012, metal, 0, s * 0.74, 0))
    body.add(tube([[-0.01, s * 0.62, 0], [-0.035, s * 0.72, 0], [-0.015, s * 0.98, 0]], 0.004, metal, 12))
    body.add(tube([[0.01, s * 0.62, 0], [0.04, s * 0.74, 0], [0.026, s * 0.95, 0]], 0.004, metal, 12), ball(0.012, metal, 0.026, s, 0))
  } else {
    const p = new THREE.Shape()
    p.moveTo(-0.03, 0)
    p.quadraticCurveTo(-0.055, s * 0.6, -0.042, s)
    p.quadraticCurveTo(0, s * 0.9, 0.042, s)
    p.quadraticCurveTo(0.055, s * 0.6, 0.03, 0)
    body.add(mesh(new THREE.ExtrudeGeometry(p, { depth: 0.012, bevelEnabled: false }), metal))
    const seal = cyl(0.022, 0.022, 0.004, m.silver, 0, s * 0.6, 0.013)
    seal.rotation.x = Math.PI / 2
    body.add(seal)
  }
  g.add(body)
  return g
}

// Picture frame facing +z, centred on the origin. `art` is a mesh to put inside.
export function frame(w, h, border, material, depth = 0.02) {
  const g = new THREE.Group()
  g.add(box(w, border, depth, material, 0, h / 2 - border / 2, depth / 2))
  g.add(box(w, border, depth, material, 0, -h / 2 + border / 2, depth / 2))
  g.add(box(border, h - border * 2, depth, material, -w / 2 + border / 2, 0, depth / 2))
  g.add(box(border, h - border * 2, depth, material, w / 2 - border / 2, 0, depth / 2))
  return g
}
