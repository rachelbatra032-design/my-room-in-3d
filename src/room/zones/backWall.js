import * as THREE from 'three'
import { BACK, LEFT, RIGHT, backWindow } from '../dimensions.js'
import { box, picture, tube } from '../primitives.js'
import { m } from '../materials.js'
import { deskCollage } from '../textures/art.js'
import { curtain, rod } from '../furniture/curtains.js'
import { DESK, makeDesk, makeDeskLamp, makePedestal, makeRouter, makeSocket, makeVase, makeWallCabinet } from '../furniture/desk.js'
import { makeLaptop } from '../furniture/laptop.js'
import { makeChair } from '../furniture/chair.js'
import { makeCornerBookshelf } from '../furniture/bookshelf.js'
import { makePrinterCart, printerCable } from '../furniture/printerCart.js'

// One long wall, left to right: desk, curtained window, printer cart, corner bookshelf.
// `wall` is hidden when you look from behind it; `room` always shows.
export function addBackWall(room, wall) {
  const laptops = addDeskArea(room, wall)
  addWindow(wall)

  const shelf = makeCornerBookshelf()
  shelf.position.set(RIGHT, 0, BACK)
  room.add(shelf)

  const cart = makePrinterCart()
  cart.position.set(RIGHT - 1.1, 0, BACK + 0.29)
  room.add(cart)
  const socket = makeSocket(2)
  socket.position.set(RIGHT - 0.79, 1.36, BACK)
  const cable = printerCable()
  cable.position.set(RIGHT - 0.8, 1.36, BACK + 0.03)
  wall.add(socket, cable)

  // Folded black iron stand between the cart and the shelves
  const stand = new THREE.Group()
  stand.position.set(RIGHT - 0.7, 0, BACK + 0.22)
  stand.rotation.z = -0.04
  for (const z of [-0.14, 0.14]) stand.add(box(0.012, 0.66, 0.012, m.black, 0, 0.33, z))
  for (let i = 0; i < 8; i++) stand.add(box(0.008, 0.008, 0.28, m.black, 0, 0.05 + i * 0.085, 0))
  room.add(stand)

  return laptops
}

function addWindow(wall) {
  const { x0, x1 } = backWindow
  const mid = (x0 + x1) / 2
  const hang = (options, x, z) => {
    const panel = curtain(options)
    panel.position.set(x, 0, BACK + z)
    wall.add(panel)
    return panel
  }
  // Sheers, on their own track close to the glass; they let the sun through.
  const sheer = hang({ width: x1 - x0 + 0.04, top: 2.46, bottom: 0.12, folds: 15, depth: 0.018, flare: 1, seed: 5, material: m.sheer }, mid, 0.05)
  sheer.castShadow = false
  wall.add(box(x1 - x0 + 0.1, 0.05, 0.05, m.white, mid, 2.5, BACK + 0.045))

  hang({ width: 0.56, top: 2.6, folds: 6, flare: 1.32, shift: 0.07, seed: 2 }, -0.42, 0.14)
  hang({ width: 0.42, top: 2.6, folds: 5, flare: 1.12, shift: -0.02, seed: 3 }, 0.53, 0.14)
  const pole = rod(1.48, 2.61, BACK + 0.14)
  pole.position.x = -0.04
  wall.add(pole)
}

function addDeskArea(room, wall) {
  const desk = new THREE.Group()
  desk.position.set(LEFT, 0, BACK)
  room.add(desk)
  desk.add(makeDesk(), makeWallCabinet())
  const pedestal = makePedestal()
  pedestal.position.x = 1.13
  desk.add(pedestal)

  const put = (item, x, y, z, turn = 0) => {
    item.position.set(x, y, z)
    item.rotation.y = turn
    desk.add(item)
    return item
  }

  // Vases on the cabinet
  put(makeVase([[0.004, 0.23, 0], [-0.03, 0.235, 0.01], [-0.06, 0.2, 0.02], [0.03, 0.2, 0.02]], [[1, 0.06, 2.6], [2, 0.065, 3.0], [0, 0.05, -2.4]]), 0.24, 2.17, 0.2)
  put(makeVase([[0, 0.23, 0], [-0.015, 0.265, 0], [-0.03, 0.29, 0]], [[2, 0.045, 0.6]]), 0.58, 2.17, 0.2)
  put(makeVase([[0, 0.24, 0], [-0.005, 0.3, 0], [-0.04, 0.35, 0], [-0.08, 0.36, 0]], [[3, 0.085, 2.7], [1, 0.075, 1.8], [2, 0.05, 0.4]]), 0.97, 2.17, 0.2)
  put(makeVase([[-0.02, 0.24, 0], [-0.04, 0.3, 0], [-0.05, 0.36, 0], [-0.08, 0.4, 0]], [[3, 0.05, 1.3], [1, 0.06, -1.3], [1, 0.045, 1.2], [2, 0.04, -0.8]]), 1.34, 2.17, 0.2)

  // On the desk
  const top = DESK.top
  const laptops = [
    put(makeLaptop({ width: 0.36, depth: 0.25, tilt: 0.12 }), 0.43, top, 0.3, 0.04),
    put(makeLaptop({ width: 0.31, depth: 0.22, tilt: 0.42, body: m.black }), 1.08, top, 0.31, -0.5),
  ]
  put(box(0.17, 0.008, 0.23, m.paper), 0.61, top + 0.005, 0.47, 0.25)
  put(box(0.17, 0.01, 0.23, m.paper), 0.78, top + 0.006, 0.44, 0.12)
  put(box(0.15, 0.009, 0.075, 0x6d1f33), 0.78, top + 0.005, 0.2, 0.1)
  put(box(0.26, 0.014, 0.19, m.black), 1.36, top + 0.008, 0.38, 0.02)
  put(box(0.16, 0.002, 0.1, m.paper, 0, 0, 0, { r: 0 }), 0.12, top + 0.003, 0.18, -0.3)
  put(makeDeskLamp(), 1.5, top, 0.16)
  ;[0xe8517f, 0xd9e23a, 0x2f3f66].forEach((c, i) => {
    const marker = put(box(0.02, 0.018, 0.1, c), 1.5 + i * 0.026, top + 0.01, 0.34, 0.2)
    marker.scale.y = 1
  })
  desk.add(tube([[1.52, top + 0.005, 0.44], [1.57, top + 0.005, 0.42], [1.58, top + 0.005, 0.48], [1.52, top + 0.005, 0.49], [1.54, top + 0.008, 0.44]], 0.004, m.white))
  put(makeRouter(), 0, 1.03, 0.2)
  desk.add(tube([[0.05, 1.02, 0.2], [0.04, 0.95, 0.18], [0.1, 0.87, 0.1], [0.12, top + 0.01, 0.08]], 0.004, m.black))
  desk.add(tube([[0.35, 0.72, 0.4], [0.4, 0.6, 0.4], [0.5, 0.62, 0.38], [0.55, 0.72, 0.36]], 0.004, m.black))

  // On the wall behind it
  const collage = picture(1.0, 0.62, deskCollage(), LEFT + 0.8, 1.175, BACK + 0.003, { alphaTest: 0.5 })
  wall.add(collage)
  const sockets = [[0.66, 0.98, 2, true], [1.24, 0.98, 1, false]]
  for (const [x, y, modules, charger] of sockets) {
    const socket = makeSocket(modules, charger)
    socket.position.set(LEFT + x, y, BACK)
    wall.add(socket)
  }

  const chair = makeChair()
  chair.position.set(LEFT + 0.5, 0, BACK + 0.98)
  chair.rotation.y = Math.PI * 0.62
  room.add(chair)
  return laptops
}
