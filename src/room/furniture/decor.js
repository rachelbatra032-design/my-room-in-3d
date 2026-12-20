import { box, cyl } from '../primitives.js'

export function addBooks(parent, x, y, z, count = 5, along = 'x') {
  const colors = [0x6b4f3a, 0x355c7d, 0xb85c38, 0x2f4a3a, 0xc4a574, 0x4a3f55]
  for (let i = 0; i < count; i++) {
    const h = 0.16 + (i % 3) * 0.025
    const px = along === 'x' ? x + i * 0.08 : x
    const pz = along === 'z' ? z + i * 0.08 : z
    parent.add(box(along === 'x' ? 0.065 : 0.13, h, along === 'x' ? 0.13 : 0.065, colors[i % colors.length], px, y, pz))
  }
}

export function trophy(parent, x, y, z, color = 0xd4af37) {
  parent.add(cyl(0.012, 0.012, 0.16, color, x, y + 0.08, z))
  parent.add(box(0.05, 0.02, 0.05, color, x, y + 0.17, z))
  parent.add(box(0.04, 0.015, 0.04, 0x5a4632, x, y, z))
}
