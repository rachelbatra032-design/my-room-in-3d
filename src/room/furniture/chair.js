import * as THREE from 'three'
import { box, cyl, mesh, tube } from '../primitives.js'
import { m } from '../materials.js'
import { canvasTexture } from '../textures/canvas.js'

const netting = () =>
  canvasTexture(256, 256, (c, w) => {
    c.strokeStyle = '#17171a'
    c.lineWidth = 3
    for (let i = 0; i < w; i += 9) {
      c.strokeRect(i, -5, 0.1, w + 10)
      c.strokeRect(-5, i, w + 10, 0.1)
    }
    c.lineWidth = 22
    c.strokeRect(0, 0, w, w)
  })

// Side profile of the moulded shell, front edge of the seat to the top of the back:
// [z, y, half width, how far the sides curl up]
const PROFILE = [
  [0.23, 0.455, 0.19, 0.0],
  [0.19, 0.465, 0.215, 0.03],
  [0.05, 0.435, 0.235, 0.09],
  [-0.09, 0.43, 0.235, 0.115],
  [-0.18, 0.47, 0.23, 0.115],
  [-0.225, 0.58, 0.225, 0.085],
  [-0.25, 0.72, 0.205, 0.045],
  [-0.28, 0.84, 0.165, 0.025],
  [-0.295, 0.885, 0.1, 0.01],
]

function shell(from, to, lift, shrink = 1) {
  const curve = (i, j) => new THREE.SplineCurve(PROFILE.map((p) => new THREE.Vector2(p[i], p[j])))
  const path = curve(0, 1)
  const sides = curve(2, 3)
  const geometry = new THREE.PlaneGeometry(1, 1, 20, 40)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const s = p.getX(i) * 2
    const t = from + (p.getY(i) + 0.5) * (to - from)
    const centre = path.getPoint(t)
    const tangent = path.getTangent(t)
    const { x: half, y: curl } = sides.getPoint(t)
    // The surface normal points up from the seat and forward from the back.
    const rise = curl * s * s + lift
    p.setXYZ(i, s * half * shrink, centre.y - tangent.x * rise, centre.x + tangent.y * rise)
  }
  geometry.computeVertexNormals()
  return geometry
}

export function makeChair() {
  const g = new THREE.Group()
  const white = m.white.clone()
  white.side = THREE.DoubleSide
  g.add(mesh(shell(0, 1, 0), white))

  // Black mesh lumbar support strapped to the back
  const net = new THREE.MeshStandardMaterial({ map: netting(), alphaTest: 0.5, roughness: 0.6, side: THREE.DoubleSide })
  g.add(mesh(shell(0.6, 0.93, 0.03, 0.86), net))

  // Striped seat pad with ties
  g.add(box(0.41, 0.045, 0.4, m.stripes, 0, 0.5, 0.03, { r: 0.022 }))
  for (const z of [0.21, 0.17]) g.add(box(0.012, 0.27, 0.006, m.stripes, 0.205, 0.38, z))

  // Gas lift and five-star base
  g.add(cyl(0.03, 0.03, 0.16, m.chrome, 0, 0.35, 0), cyl(0.02, 0.02, 0.2, m.chrome, 0, 0.25, 0))
  g.add(box(0.2, 0.02, 0.2, m.black, 0, 0.415, 0), cyl(0.045, 0.05, 0.06, m.chrome, 0, 0.16, 0))
  for (let i = 0; i < 5; i++) {
    const arm = new THREE.Group()
    arm.rotation.y = (i / 5) * Math.PI * 2 + 0.3
    arm.add(tube([[0.03, 0.165, 0], [0.13, 0.145, 0], [0.27, 0.085, 0]], 0.016, m.chrome, 12))
    for (const side of [-1, 1]) {
      const wheel = cyl(0.032, 0.032, 0.02, m.black, 0.275, 0.034, side * 0.014)
      wheel.rotation.x = Math.PI / 2
      arm.add(wheel)
      arm.add(mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 24), m.lime, 0.275, 0.034, side * 0.025))
    }
    arm.add(box(0.045, 0.03, 0.03, m.black, 0.27, 0.066, 0, { r: 0.01 }))
    g.add(arm)
  }
  return g
}
