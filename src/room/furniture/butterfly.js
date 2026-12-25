import * as THREE from 'three'
import { mesh, tube } from '../primitives.js'
import { m } from '../materials.js'
import { canvasTexture } from '../textures/canvas.js'
import { butterflyShape } from '../textures/art.js'

// Wing outlines for the right side, in units of the wing span; the left side is mirrored.
const UPPER = [[0.02, 0.02], [0.12, 0.3], [0.32, 0.52], [0.52, 0.62], [0.5, 0.42], [0.42, 0.24], [0.38, 0.1], [0.2, 0.0]]
const LOWER = [[0.02, -0.02], [0.2, -0.02], [0.34, -0.1], [0.33, -0.26], [0.22, -0.42], [0.14, -0.34], [0.06, -0.18]]

const enamel = canvasTexture(256, 256, (c, w) => {
  const g = c.createRadialGradient(0, w / 2, 8, 0, w / 2, 240)
  g.addColorStop(0, '#2a0f0c')
  g.addColorStop(0.2, '#a82c1c')
  g.addColorStop(0.36, '#cf6a26')
  g.addColorStop(0.55, '#c9b92e')
  g.addColorStop(1, '#9aa52a')
  c.fillStyle = g
  c.fillRect(0, 0, w, w)
})

function wing(points, side, size, holes) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x * side, y, 0)), true, 'centripetal')
  const shape = new THREE.Shape(curve.getPoints(60).map((p) => new THREE.Vector2(p.x * size, p.y * size)))
  for (const [x, y, rx, ry, angle] of holes) {
    const hole = new THREE.Path()
    hole.absellipse(x * side * size, y * size, rx * size, ry * size, 0, Math.PI * 2, false, angle * side)
    shape.holes.push(hole)
  }
  const g = new THREE.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false, curveSegments: 14 })
  const p = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    uv.setXY(i, Math.min(1, Math.hypot(p.getX(i), p.getY(i)) / size / 0.8), 0.5)
    p.setZ(i, p.getZ(i) + Math.abs(p.getX(i)) * 0.35) // wings lift off the wall
  }
  g.computeVertexNormals()
  return g
}

const metal = new THREE.MeshStandardMaterial({ map: enamel, roughness: 0.4, metalness: 0.25, side: THREE.DoubleSide })

// Painted cut-metal wall butterfly, about `size` metres across.
export function makeButterfly(size = 0.4) {
  const g = new THREE.Group()
  for (const side of [-1, 1]) {
    g.add(mesh(wing(UPPER, side, size, [[0.2, 0.2, 0.05, 0.11, -0.6], [0.31, 0.33, 0.045, 0.09, -0.7], [0.42, 0.45, 0.03, 0.07, -0.7], [0.31, 0.16, 0.06, 0.03, 0.5]]), metal, 0, 0, 0.012))
    g.add(mesh(wing(LOWER, side, size, [[0.16, -0.14, 0.035, 0.07, 0.5], [0.24, -0.2, 0.03, 0.06, 0.4], [0.21, -0.32, 0.025, 0.04, 0.2]]), metal, 0, 0, 0.012))
    g.add(tube([[0, size * 0.14, 0.03], [side * size * 0.06, size * 0.27, 0.04], [side * size * 0.13, size * 0.27, 0.04], [side * size * 0.11, size * 0.22, 0.04]], 0.003, m.black, 16))
  }
  const body = mesh(new THREE.SphereGeometry(1, 16, 12), 0x5b1a17, 0, -0.01, 0.028)
  body.scale.set(size * 0.035, size * 0.17, size * 0.035)
  g.add(body)
  return g
}

// Little paper butterflies on the photo board.
const paperCache = new Map()
export function paperButterfly(colour, size, x, y, z, angle) {
  if (!paperCache.has(colour)) {
    const map = canvasTexture(128, 128, (c) => butterflyShape(c, 64, 64, 62, colour))
    paperCache.set(colour, new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 }))
  }
  const geometry = new THREE.PlaneGeometry(size, size, 2, 1)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * 0.5)
  geometry.computeVertexNormals()
  const result = mesh(geometry, paperCache.get(colour), x, y, z)
  result.rotation.z = angle
  return result
}
