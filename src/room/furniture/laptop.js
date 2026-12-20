import * as THREE from 'three'
import { palette } from '../palette.js'
import { box } from '../primitives.js'

export function makeLaptop(x, y, z, open = true) {
  const group = new THREE.Group()
  group.position.set(x, y, z)
  group.add(box(0.52, 0.025, 0.34, palette.laptop, 0, 0, 0))
  if (open) {
    group.add(box(0.52, 0.32, 0.018, palette.laptop, 0, 0.16, -0.16))
    const screen = box(0.46, 0.26, 0.01, palette.screen, 0, 0.16, -0.148, {
      emissive: 0x244844,
      roughness: 0.35,
    })
    screen.name = 'screen'
    group.add(screen)
  } else {
    group.add(box(0.52, 0.02, 0.34, palette.laptop, 0, 0.02, 0))
  }
  return group
}
