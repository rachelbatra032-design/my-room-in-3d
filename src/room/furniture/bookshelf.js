import * as THREE from 'three'
import { ball, box, cyl, lathe, mesh, picture, span, tube } from '../primitives.js'
import { m } from '../materials.js'
import { addBooks, frame, stack, trophy } from './decor.js'
import { canvasTexture } from '../textures/canvas.js'
import { certificate, geishaPoster, pencilPortrait, plaque } from '../textures/art.js'

// The corner unit. Origin: the back-right corner of the room at floor level.
// The room extends to -x (along the back wall) and +z (along the right wall).
const PANEL = 1.5 // distance from the corner to the tall walnut side panel
const LONG = 0.6 // white shelves: reach along the back wall
const SHORT = 0.84 // ...and along the right wall
const DEEP = 0.28
const T = 0.04
const LEVELS = [1.96, 1.58, 1.2, 0.82, 0.44] // top surface of each white shelf

export function makeCornerBookshelf() {
  const g = new THREE.Group()

  // Walnut: tall side panel and the L-shaped top with small downlights
  const top = 2.32
  g.add(span(-PANEL, -PANEL + 0.05, 0, top, 0, 0.38, m.walnut, { grain: 'y' }))
  g.add(span(-PANEL + 0.05, 0, top - 0.06, top, 0, 0.36, m.walnut, { grain: 'x' }))
  g.add(span(-0.36, 0, top - 0.06, top, 0.36, SHORT, m.walnut, { grain: 'z' }))
  for (const [x, z] of [[-1.1, 0.2], [-0.6, 0.2], [-0.18, 0.6]]) g.add(cyl(0.022, 0.022, 0.004, m.chrome, x, top - 0.062, z))

  // Walnut trophy shelf
  g.add(span(-PANEL + 0.05, -LONG, 1.74, 1.79, 0, 0.24, m.walnut, { grain: 'x' }))

  // White zigzag: five L-shaped shelves joined by one end panel at a time,
  // alternating left and right like a snake.
  for (const y of LEVELS) {
    g.add(span(-LONG, 0, y - T, y, 0, DEEP, m.shelfWhite))
    g.add(span(-DEEP, 0, y - T, y, DEEP - 0.002, SHORT, m.shelfWhite))
  }
  for (let i = 0; i < 4; i++) {
    const y1 = LEVELS[i] - T
    const y0 = LEVELS[i + 1]
    if (i % 2 === 0) g.add(span(-LONG, -LONG + T, y0, y1, 0, DEEP, m.shelfWhite))
    else g.add(span(-DEEP, 0, y0, y1, SHORT - T, SHORT, m.shelfWhite))
  }
  // Plinth on the floor
  g.add(span(-LONG, 0, 0, 0.1, 0, DEEP, m.shelfWhite))
  g.add(span(-DEEP, 0, 0, 0.1, DEEP - 0.002, SHORT, m.shelfWhite))

  addWallArt(g, top)
  addAwards(g)
  addShelfThings(g)
  addSash(g)
  return g
}

function addWallArt(g, top) {
  // Poster leaning on top of the unit
  const poster = new THREE.Group()
  poster.position.set(-1.27, top + 0.003, 0.09)
  poster.rotation.x = -0.12
  poster.add(box(0.4, 0.55, 0.006, m.paper, 0, 0.275, -0.004, { r: 0 }), picture(0.4, 0.55, geishaPoster(), 0, 0.275, 0))
  g.add(poster)

  // Pencil portrait in a black frame
  const portrait = frame(0.38, 0.5, 0.022, m.black, 0.025)
  portrait.position.set(-1.11, 1.44, 0)
  portrait.add(box(0.35, 0.47, 0.004, m.paper, 0, 0, 0.004, { r: 0 }))
  portrait.add(picture(0.25, 0.345, pencilPortrait(), 0, 0, 0.0075))
  g.add(portrait)
}

function addAwards(g) {
  const put = (piece, x, y, z, turn = 0) => {
    piece.position.set(x, y, z)
    piece.rotation.y = turn
    g.add(piece)
  }
  const low = 1.79
  put(trophy('disc', 0.36), -1.36, low, 0.13)
  put(trophy('star', 0.31), -1.25, low, 0.15)
  put(trophy('disc', 0.27), -1.1, low, 0.09)
  put(trophy('disc', 0.24, m.silver), -1.13, low, 0.18)
  put(trophy('star', 0.23, m.silver), -1.02, low, 0.17)
  put(trophy('cup', 0.27), -0.98, low, 0.08)
  put(trophy('cup', 0.22), -0.88, low, 0.16)
  put(trophy('cup', 0.19), -0.78, low, 0.14)

  const high = LEVELS[0]
  const board = new THREE.Group()
  board.add(box(0.16, 0.22, 0.012, m.black, 0, 0.11, 0), picture(0.15, 0.21, plaque(), 0, 0.11, 0.007))
  board.rotation.x = -0.15
  board.position.set(-0.66 + 0.1, high, 0.1)
  g.add(board)
  put(trophy('cup', 0.17, m.silver), -0.42, high, 0.16, -0.3)
  const crystal = cyl(0.075, 0.075, 0.014, m.acrylic, -0.29, high + 0.11, 0.12, 32)
  crystal.rotation.set(Math.PI / 2, 0, 0.4)
  g.add(crystal, box(0.13, 0.17, 0.03, m.acrylic, -0.16, high + 0.085, 0.17))
  put(trophy('figure', 0.27), -0.16, high, 0.33, -0.8)
  put(trophy('figure', 0.23), -0.14, high, 0.45, -0.9)
  put(trophy('shield', 0.21), -0.13, high, 0.56, -1.1)
  put(trophy('disc', 0.22), -0.1, high, 0.64, -1.1)
  const award = frame(0.27, 0.2, 0.012, m.black, 0.016)
  award.add(picture(0.25, 0.18, certificate(), 0, 0, 0.004))
  put(award, -0.05, high + 0.1, 0.7, -Math.PI / 2)
}

function addShelfThings(g) {
  const [, s1, s2, s3, s4] = LEVELS
  const flat = (w, h, d, material, x, y, z, turn = 0, options) => {
    const item = box(w, h, d, material, x, y + h / 2, z, options)
    item.rotation.y = turn
    g.add(item)
  }

  // Shelf 1: picture book, brown box file, a long row of novels, rolled poster, blue book
  flat(0.13, 0.22, 0.02, 0x3f6fae, -0.48, s1, 0.24, 0.1)
  flat(0.13, 0.22, 0.17, 0x4f3322, -0.33, s1, 0.15)
  flat(0.132, 0.03, 0.172, 0xc48f2f, -0.33, s1 + 0.1, 0.15)
  addBooks(g, -0.17, s1, 0.24, 0.36, { along: 'z', height: 0.21, seed: 7, colors: [0x1f2430, 0x7c2f33, 0x2f4a3a, 0xc8bda6, 0x8f1f2c, 0x31303a] })
  addBooks(g, -0.17, s1, 0.6, 0.09, { along: 'z', height: 0.24, seed: 9, colors: [0x15312f, 0x1b2b44] })
  const roll = cyl(0.022, 0.022, 0.46, m.paper, -0.225, s1 + 0.022, 0.46)
  roll.rotation.x = Math.PI / 2
  g.add(roll)
  flat(0.016, 0.24, 0.15, 0x3fa7cf, -0.2, s1, 0.77, 0.12)
  flat(0.004, 0.1, 0.09, 0xe9dcb0, -0.211, s1 + 0.09, 0.77, 0.12)

  // Shelf 2: blue flask, bowl, folders, binders
  g.add(lathe([[0, 0], [0.045, 0], [0.045, 0.19], [0.036, 0.205], [0.036, 0.23], [0, 0.235]], m.navy, -0.5, s2, 0.17))
  g.add(lathe([[0, 0], [0.025, 0], [0.055, 0.05], [0.05, 0.08], [0.044, 0.08], [0.045, 0.05], [0, 0.01]], m.blackGloss, -0.56, s2, 0.23))
  const pile = stack(g, -0.27, s2, 0.17, 0.3, 0.22, [0xe9e5dc, 0x2a2c35, 0xd9d3c6, 0x202126, 0xe9e5dc, 0x37506a], 0.013)
  flat(0.29, 0.055, 0.2, 0x8a4f2b, -0.26, pile, 0.17, 0.08)
  flat(0.2, 0.03, 0.15, 0x2c6d84, -0.24, pile + 0.055, 0.17, -0.1)
  addBooks(g, -0.08, s2, 0.34, 0.14, { along: 'z', height: 0.27, depth: 0.2, seed: 3, colors: [0xefece4, 0xe2ddd0, 0xd8d6d2] })
  addBooks(g, -0.08, s2, 0.49, 0.28, { along: 'z', height: 0.28, depth: 0.2, seed: 4, colors: [0x16303d, 0x1d4a4d, 0x14202e] })

  // Shelf 3: magazines, a stack of notebooks, pink pouch
  addBooks(g, -0.55, s3, 0.23, 0.42, { height: 0.3, depth: 0.21, seed: 15, colors: [0xe4e0d8, 0x2f4d78, 0xc9c1b2, 0x7a2e2b, 0xa88f6d, 0x3a3f45, 0xe9e3d3] })
  addBooks(g, -0.08, s3, 0.29, 0.08, { along: 'z', height: 0.25, seed: 16, colors: [0xb9c46a, 0xdad4c0] })
  const notes = stack(g, -0.15, s3, 0.52, 0.22, 0.22, [0xe8e4da, 0xd9a93a, 0xefece5, 0xc8c2d6, 0xefece5, 0xb9a47c, 0x22242c, 0x1c2740], 0.018)
  flat(0.2, 0.03, 0.2, m.navy, -0.15, notes, 0.52, 0.12)
  flat(0.2, 0.03, 0.15, 0x24222a, -0.16, s3, 0.74)
  flat(0.13, 0.075, 0.13, m.magenta, -0.16, s3 + 0.03, 0.74, 0.1, { r: 0.02 })

  // Shelf 4: blue folders sticking out, shoe boxes, pink bag, dark bag, red folder
  const folders = stack(g, -0.45, s4, 0.2, 0.27, 0.36, [0xb4232c, 0xe6dfd0, 0x22252d, 0x2d3d55, 0x7b2830, 0x26415e, 0xe9e5dc, 0x1f2c3e], 0.022)
  flat(0.29, 0.016, 0.4, m.blue, -0.45, folders, 0.22, 0.12)
  flat(0.18, 0.11, 0.2, 0xcfcac2, -0.17, s4, 0.33)
  flat(0.17, 0.09, 0.19, 0xe6e2da, -0.17, s4 + 0.11, 0.33, 0.1)
  flat(0.2, 0.15, 0.25, m.cardboard, -0.16, s4, 0.59)
  flat(0.15, 0.13, 0.17, m.magenta, -0.2, s4 + 0.17, 0.43, 0.3, { r: 0.04 })
  flat(0.19, 0.16, 0.24, m.navy, -0.14, s4 + 0.15, 0.63, 0, { r: 0.05 })
  flat(0.2, 0.26, 0.03, m.redCloth, -0.16, s4, 0.765, 0, { r: 0.01 })

  // On the plinth: paper pile, tote bag, brushes, board, green dish
  stack(g, -0.45, 0.1, 0.15, 0.2, 0.22, [0xe8e4da, 0x9c2a36, 0xefece5, 0xd8cdb7, 0xefece5, 0x7b2830, 0xe8e4da, 0xefece5, 0xc7b79a, 0x9c2a36, 0xefece5, 0x5d5a58], 0.021)
  const tote = box(0.24, 0.15, 0.04, 0xd8cbb4, -0.42, 0.14, 0.31, { r: 0.018 })
  tote.rotation.set(-0.2, 0.15, 0.08)
  g.add(tote, tube([[-0.47, 0.09, 0.335], [-0.45, 0.02, 0.36], [-0.39, 0.02, 0.36], [-0.37, 0.09, 0.335]], 0.008, 0xc9baa0))
  const pots = [[-0.27, 0.13, 0.035], [-0.2, 0.24, 0.04], [-0.14, 0.34, 0.038]]
  pots.forEach(([x, z, r], i) => {
    g.add(cyl(r, r * 0.9, 0.09, i === 1 ? 0x7e7a76 : m.black, x, 0.145, z))
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4
      const pencil = cyl(0.0035, 0.0035, 0.2, [0x2b2b2e, 0xc77b30, 0x8a2f36, 0x3a5a7a][k % 4], x + Math.cos(a) * r * 0.5, 0.23, z + Math.sin(a) * r * 0.5, 6)
      pencil.rotation.set(Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2)
      g.add(pencil)
    }
  })
  g.add(box(0.05, 0.05, 0.05, 0xd9622b, -0.33, 0.125, 0.27))
  const lean = box(0.02, 0.3, 0.24, 0x7a4f34, -0.06, 0.25, 0.68)
  lean.rotation.z = 0.12
  g.add(lean)
  g.add(lathe([[0, 0], [0.05, 0], [0.12, 0.03], [0.125, 0.034], [0.05, 0.008], [0, 0.008]], 0xa9b81f, -0.17, 0.1, 0.7, 14))
  g.add(ball(0.028, 0x6d5b45, -0.2, 0.14, 0.68), ball(0.03, 0xa88b4e, -0.15, 0.14, 0.72))
}

// Red satin sash draped over the end of the trophy shelf.
function addSash(g) {
  const satin = canvasTexture(128, 640, (c, w, h) => {
    c.fillStyle = '#b80f2c'
    c.fillRect(0, 0, w, h)
    c.translate(w / 2 + 6, h * 0.62)
    c.rotate(-Math.PI / 2)
    c.fillStyle = '#f6e9e6'
    c.font = 'italic 76px "Brush Script MT", "Snell Roundhand", "Segoe Script", cursive'
    c.textAlign = 'left'
    c.textBaseline = 'middle'
    c.fillText('Choice', 0, 0)
  })
  const geometry = new THREE.PlaneGeometry(0.15, 0.92, 10, 30)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const v = 0.5 - p.getY(i) / 0.92
    const x = p.getX(i) * (0.66 + 0.5 * v) + v * v * 0.07
    p.setXYZ(i, x, p.getY(i), Math.sin(p.getX(i) * 60 + v * 2) * 0.008 * (1 - v * 0.5) + v * 0.015)
  }
  geometry.computeVertexNormals()
  g.add(mesh(geometry, new THREE.MeshStandardMaterial({ map: satin, roughness: 0.55, side: THREE.DoubleSide }), -0.665, 1.53, 0.3))
  g.add(box(0.095, 0.01, 0.09, m.redCloth, -0.665, 1.985, 0.262))
}
