import * as THREE from 'three'
import { palette } from '../palette.js'
import { box } from '../primitives.js'
import { makeLeftWindow, makeRightWindow } from '../furniture/windows.js'
import { makeCornerBookshelf } from '../furniture/bookshelf.js'
import { makePrinterCart } from '../furniture/printerCart.js'

// Back wall: left window, tall wood column, L bookshelf, printer, right window.
export function addBackWall(room) {
  room.add(makeLeftWindow(-1.72, -3.44))
  room.add(makeRightWindow(1.92, -3.44))

  const windowLightL = new THREE.RectAreaLight(0xfff4e0, 8, 1.2, 2.2)
  windowLightL.position.set(-1.72, 1.55, -3.4)
  windowLightL.lookAt(-1.72, 1.3, 0)
  room.add(windowLightL)
  const windowLightR = new THREE.RectAreaLight(0xfff4e0, 5, 1.1, 2.1)
  windowLightR.position.set(1.92, 1.6, -3.4)
  windowLightR.lookAt(1.92, 1.3, 0)
  room.add(windowLightR)

  room.add(box(0.42, 2.5, 0.4, 0xd2c4ae, -0.18, 1.3, -3.24))
  room.add(box(0.18, 0.22, 0.02, palette.paper, -0.18, 2.66, -3.02))
  room.add(box(0.22, 0.26, 0.02, palette.frame, -0.04, 1.96, -3.02))
  room.add(box(0.18, 0.22, 0.01, palette.paper, -0.04, 1.96, -3.0))
  room.add(box(0.55, 0.05, 0.4, palette.white, -0.12, 2.56, -3.22))

  const shelves = makeCornerBookshelf()
  shelves.position.set(-0.02, 0.08, -3.46)
  room.add(shelves)

  const printer = makePrinterCart()
  printer.position.set(-0.16, 0, -2.78)
  room.add(printer)
}
