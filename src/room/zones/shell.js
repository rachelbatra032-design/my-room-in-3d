import * as THREE from 'three'
import { BACK, D, FRONT, H, LEFT, RIGHT, W, WALL, backWindow, closetDoor, rightWindow } from '../dimensions.js'
import { box, cyl, mesh, span } from '../primitives.js'
import { m } from '../materials.js'

const OUT = 1.15 // how deep the closet goes behind the left wall
const plain = { r: 0 }

// Floor, walls with real openings, ceiling, closet.
// `sides` holds one group per wall, so a wall can be hidden when you look in from behind it.
export function addShell(room, sides) {
  room.add(span(LEFT - WALL, RIGHT + WALL, -0.12, 0, BACK - WALL, FRONT, m.floor, { ...plain, grain: 'x' }))
  room.add(span(LEFT, RIGHT, -0.12, 0, FRONT, FRONT + 0.006, m.wallCut, plain))
  addBack(sides.back)
  addRight(sides.right)
  addLeft(sides.left)
  addCloset(sides.closet)
  sides.front.add(span(LEFT - WALL, RIGHT + WALL, 0, H, FRONT + 0.007, FRONT + WALL, m.wall, plain))
  sides.front.add(span(LEFT, RIGHT, 0, 0.09, FRONT - 0.012, FRONT + 0.007, m.skirting, plain))
  addCeiling(sides.ceiling)
}

// A wall with a rectangular hole, cut from one piece so no seams show.
// Drawn in the x/y plane, thickness towards +z.
function wallWithHole(a, b, [h0, h1, y0, y1]) {
  const shape = new THREE.Shape([[a, 0], [b, 0], [b, H], [a, H]].map((p) => new THREE.Vector2(...p)))
  shape.holes.push(new THREE.Path([[h0, y0], [h0, y1], [h1, y1], [h1, y0]].map((p) => new THREE.Vector2(...p))))
  return mesh(new THREE.ExtrudeGeometry(shape, { depth: WALL, bevelEnabled: false }), m.wall)
}

// Darker cap, so the cut walls read like an architect's model from above.
const cap = (x0, x1, z0, z1) => span(x0, x1, H, H + 0.006, z0, z1, m.wallCut, plain)
const endCap = (x0, x1) => span(x0, x1, -0.12, H + 0.006, FRONT, FRONT + 0.006, m.wallCut, plain)

function addBack(g) {
  const { x0, x1, y0, y1 } = backWindow
  const z = [BACK - WALL, BACK]
  const wall = wallWithHole(LEFT - WALL, RIGHT + WALL, [x0, x1, y0, y1])
  wall.position.z = BACK - WALL
  g.add(wall)
  g.add(span(x0, x1, 0, y0 + 0.004, BACK - WALL + 0.01, BACK + 0.03, m.skirting, plain))
  g.add(span(LEFT + 0.47, RIGHT, H - 0.12, H, BACK, BACK + 0.012, m.band, plain))
  g.add(span(LEFT, x0, 0, 0.09, BACK, BACK + 0.012, m.skirting, plain))
  g.add(cap(LEFT - WALL, RIGHT + WALL, ...z))
  const frame = windowFrame(x1 - x0, y1 - y0)
  frame.position.set((x0 + x1) / 2, (y0 + y1) / 2, BACK - WALL / 2)
  g.add(frame)
}

function addRight(g) {
  const { z0, z1, y0, y1 } = rightWindow
  const x = [RIGHT, RIGHT + WALL]
  const wall = wallWithHole(-FRONT, -BACK, [-z1, -z0, y0, y1])
  wall.rotation.y = Math.PI / 2
  wall.position.x = RIGHT
  g.add(wall)
  g.add(span(RIGHT - 0.012, RIGHT, H - 0.12, H, BACK, FRONT, m.band, plain))
  g.add(span(RIGHT - 0.012, RIGHT, 0, 0.09, BACK + 0.84, FRONT, m.skirting, plain))
  g.add(cap(...x, BACK, FRONT), endCap(...x))
  const frame = windowFrame(z1 - z0, y1 - y0)
  frame.position.set(RIGHT + WALL / 2, (y0 + y1) / 2, (z0 + z1) / 2)
  frame.rotation.y = -Math.PI / 2
  g.add(frame)
}

function windowFrame(w, h) {
  const g = new THREE.Group()
  for (const x of [-w / 2 + 0.025, 0, w / 2 - 0.025]) g.add(box(0.05, h, 0.05, m.white, x, 0, 0))
  for (const y of [-h / 2 + 0.03, h / 2 - 0.03]) g.add(box(w, 0.06, 0.05, m.white, 0, y, 0))
  const view = mesh(new THREE.PlaneGeometry(w, h), m.garden, 0, 0, -0.06)
  view.castShadow = view.receiveShadow = false // sunlight comes through here
  g.add(view)
  return g
}

function addLeft(g) {
  const { z0, z1, y1 } = closetDoor
  const x = [LEFT - WALL, LEFT]
  const wall = wallWithHole(-FRONT, -BACK, [-z1, -z0, 0.001, y1])
  wall.rotation.y = Math.PI / 2
  wall.position.x = LEFT - WALL
  g.add(wall)
  g.add(span(...x, -0.01, 0.006, z0, z1, m.wall, plain)) // threshold
  g.add(span(LEFT, LEFT + 0.012, 0, 0.09, BACK, z0, m.skirting, plain))
  g.add(span(LEFT, LEFT + 0.012, 0, 0.09, z1 + 0.09, FRONT, m.skirting, plain))
  // Dropped beam along the closet wall that hides the air conditioning
  g.add(span(LEFT, LEFT + 0.47, 2.78, H - 0.001, BACK, FRONT, m.ceiling, plain))
  g.add(cap(LEFT, LEFT + 0.47, BACK, FRONT), span(LEFT, LEFT + 0.47, 2.78, H + 0.006, FRONT, FRONT + 0.006, m.wallCut, plain))
  g.add(cap(...x, BACK, FRONT), endCap(...x))
}

// Dim closet behind the doorway. Its wardrobe (walnut, cream, walnut) is on the
// far end, so you see it through the door when you face the desk.
function addCloset(g) {
  const x0 = LEFT - OUT
  const x1 = LEFT - WALL
  const z0 = BACK + 0.12
  const z1 = closetDoor.z1 + 0.6
  g.add(span(x0, x1, -0.12, 0, z0, z1, m.wall, plain))
  g.add(span(x0, x1, 2.6, 2.7, z0, z1, m.dark, plain))
  g.add(span(x0 - 0.05, x0, 0, 2.7, z0, z1, m.wall, plain))
  g.add(span(x0, x1, 0, 2.7, z1, z1 + 0.05, m.wall, plain))
  g.add(span(x0, x1, 0, 2.7, z0 - 0.06, z0 - 0.02, m.dark, plain))
  const doors = 3
  const w = (x1 - x0) / doors
  for (let i = 0; i < doors; i++) {
    const a = x0 + i * w + 0.003
    const b = a + w - 0.006
    g.add(span(a, b, 0.06, 0.62, z0 - 0.02, z0, m.walnut, { grain: 'x' }))
    g.add(span(a, b, 0.625, 1.85, z0 - 0.02, z0, m.cream))
    g.add(span(a, b, 1.855, 2.45, z0 - 0.02, z0, m.walnut, { grain: 'x' }))
    g.add(box(0.014, 0.34, 0.014, m.steel, i % 2 ? a + 0.04 : b - 0.04, 1.2, z0 + 0.03))
  }
}

function addCeiling(g) {
  const panel = mesh(new THREE.PlaneGeometry(W, D).rotateX(Math.PI / 2), m.ceiling, 0, H, 0)
  g.add(panel)
  for (const [x, z] of [[1.2, -1.4], [-0.9, -1.4], [1.2, 1.4], [-0.9, 1.4]]) {
    g.add(box(0.2, 0.012, 0.2, m.white, x, H - 0.005, z), box(0.12, 0.004, 0.12, m.lamp, x, H - 0.013, z, plain))
  }
  // Ceiling fan
  g.add(cyl(0.015, 0.015, 0.25, m.white, 0.15, H - 0.125, 0.2), cyl(0.1, 0.08, 0.09, m.white, 0.15, H - 0.29, 0.2, 28))
  for (let i = 0; i < 3; i++) {
    const arm = new THREE.Group()
    arm.position.set(0.15, H - 0.29, 0.2)
    arm.rotation.y = (i / 3) * Math.PI * 2 + 0.5
    const blade = box(0.52, 0.008, 0.12, m.white, 0.36, 0, 0)
    blade.rotation.x = 0.16
    arm.add(blade)
    g.add(arm)
  }
}
