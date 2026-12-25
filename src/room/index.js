import * as THREE from 'three'
import { mergeByMaterial } from './primitives.js'
import { addShell } from './zones/shell.js'
import { addBackWall } from './zones/backWall.js'
import { addLeftWall } from './zones/leftWall.js'
import { addRightWall } from './zones/rightWall.js'

// Builds the unlit model of the room. blender/export.html sends it to Blender.
export function createRoom(scene) {
  const room = new THREE.Group()
  room.name = 'room'
  const sides = {}
  for (const name of ['back', 'left', 'right', 'front', 'ceiling', 'closet']) {
    sides[name] = new THREE.Group()
    sides[name].name = name
  }

  addShell(room, sides)
  addBackWall(room, sides.back)
  addLeftWall(sides.left)
  addRightWall(room, sides.right)

  mergeByMaterial(room)
  for (const side of Object.values(sides)) room.add(mergeByMaterial(side))
  scene.add(room)
}
