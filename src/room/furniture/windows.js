import * as THREE from 'three'
import { palette } from '../palette.js'
import { box } from '../primitives.js'

export function makeLeftWindow(x, z) {
  const g = new THREE.Group()
  g.add(box(1.35, 2.35, 0.03, palette.sky, x, 1.55, z))
  const sheer = box(1.05, 2.3, 0.02, palette.sheer, x - 0.08, 1.52, z + 0.03, {
    transparent: true,
    opacity: 0.55,
    roughness: 0.95,
  })
  sheer.castShadow = false
  g.add(sheer)
  g.add(box(0.62, 2.45, 0.07, palette.curtain, x + 0.42, 1.5, z + 0.06))
  g.add(box(1.5, 0.035, 0.035, palette.woodDark, x, 2.78, z + 0.02))
  return g
}

export function makeRightWindow(x, z) {
  const g = new THREE.Group()
  g.add(box(1.15, 2.2, 0.03, palette.sky, x, 1.6, z))
  g.add(box(0.58, 2.4, 0.07, palette.curtain, x - 0.28, 1.52, z + 0.05))
  g.add(box(0.58, 2.4, 0.07, palette.curtainRust, x + 0.3, 1.52, z + 0.05))
  g.add(box(1.35, 0.035, 0.035, palette.woodDark, x, 2.76, z + 0.02))
  return g
}
