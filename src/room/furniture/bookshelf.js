import * as THREE from 'three'
import { palette } from '../palette.js'
import { box } from '../primitives.js'
import { addBooks, trophy } from './decor.js'

export function makeCornerBookshelf() {
  const g = new THREE.Group()
  const white = palette.white
  const t = 0.05

  // Floor-standing L: long arm on the back wall, short arm coming into the room.
  g.add(box(1.32, 2.28, 0.03, white, 0.66, 1.2, 0.01))
  g.add(box(0.05, 2.28, 0.95, white, 0.03, 1.2, 0.48))
  g.add(box(0.05, 2.28, 0.36, white, 0.42, 1.2, 0.19))
  g.add(box(0.05, 2.28, 0.36, white, 1.28, 1.2, 0.19))

  g.add(box(1.32, t, 0.36, white, 0.66, 2.32, 0.19))
  g.add(box(0.44, t, 0.62, white, 0.22, 2.32, 0.66))

  g.add(box(0.86, t, 0.36, white, 0.85, 1.8, 0.19))
  addBooks(g, 0.54, 1.92, 0.2, 5)
  addBooks(g, 0.98, 1.92, 0.2, 4)

  g.add(box(0.86, 0.08, 0.36, white, 0.85, 1.16, 0.19))
  g.add(box(0.44, 0.08, 0.95, white, 0.22, 1.16, 0.48))
  g.add(box(0.28, 0.04, 0.2, palette.paper, 0.74, 1.23, 0.22))
  g.add(box(0.16, 0.08, 0.14, 0xe39aaa, 1.04, 1.25, 0.22))
  addBooks(g, 0.12, 1.3, 0.22, 4, 'z')

  g.add(box(0.86, t, 0.36, white, 0.85, 0.2, 0.19))
  g.add(box(0.44, t, 0.95, white, 0.22, 0.2, 0.48))
  addBooks(g, 0.56, 0.32, 0.2, 6)
  g.add(box(0.16, 0.12, 0.12, 0xe8e0d0, 1.12, 0.28, 0.2))

  trophy(g, 0.16, 2.37, 0.28)
  trophy(g, 0.28, 2.37, 0.28, 0xc0c0c0)
  trophy(g, 0.54, 2.37, 0.22)
  trophy(g, 0.68, 2.37, 0.22, 0xc0c0c0)
  trophy(g, 0.96, 2.37, 0.22)
  g.add(box(0.16, 0.12, 0.02, palette.paper, 1.18, 2.46, 0.04))

  g.add(box(0.1, 0.42, 0.03, palette.clothesRed, 0.44, 1.86, 0.4))
  return g
}
