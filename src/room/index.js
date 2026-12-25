import * as THREE from 'three'
import { BACK, FRONT, H, LEFT, RIGHT } from './dimensions.js'
import { mergeByMaterial } from './primitives.js'
import { addShell } from './zones/shell.js'
import { addBackWall } from './zones/backWall.js'
import { addLeftWall } from './zones/leftWall.js'
import { addRightWall } from './zones/rightWall.js'

// Builds the whole room and adds it to the scene.
export function createRoom(scene) {
  const room = new THREE.Group()
  room.name = 'room'
  const sides = {}
  for (const name of ['back', 'left', 'right', 'front', 'ceiling', 'closet']) {
    sides[name] = new THREE.Group()
    sides[name].name = name
  }

  addShell(room, sides)
  const laptops = addBackWall(room, sides.back)
  addLeftWall(sides.left)
  addRightWall(room, sides.right)

  mergeByMaterial(room)
  for (const side of Object.values(sides)) room.add(mergeByMaterial(side))
  scene.add(room)

  // Hide whichever walls are between the camera and the room.
  function openTowards({ x, y, z }) {
    sides.back.visible = z > BACK
    sides.left.visible = x > LEFT
    sides.right.visible = x < RIGHT
    sides.front.visible = z < FRONT
    sides.ceiling.visible = y < H
    sides.closet.visible = x > LEFT && y < H
  }

  return { laptops, openTowards }
}
