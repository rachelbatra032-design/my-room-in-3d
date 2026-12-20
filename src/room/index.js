import * as THREE from 'three'
import { palette } from './palette.js'
import { box } from './primitives.js'
import { addBackWall } from './zones/backWall.js'
import { addDeskWall } from './zones/deskWall.js'
import { addBedWall } from './zones/bedWall.js'

// Builds the whole room and adds it to the scene.
export function createRoom(scene) {
  const room = new THREE.Group()
  room.name = 'room'

  // Floor and three walls (the front is left open so you can see in).
  room.add(box(7.6, 0.1, 7.2, palette.floor, 0, 0.05, 0.1))
  room.add(box(7.6, 3.25, 0.1, palette.wall, 0, 1.72, -3.5))
  room.add(box(0.1, 3.25, 7.2, palette.wall, -3.75, 1.72, 0.1))
  room.add(box(0.1, 3.25, 5.2, palette.wall, 3.75, 1.72, -0.9))

  addBackWall(room)
  const { laptops, screens } = addDeskWall(room)
  addBedWall(room)

  scene.add(room)
  return { room, laptops, screens }
}
