import * as THREE from 'three'

// Soft room light plus one sun that casts shadows.
// The window glow lives in room/zones/backWall.js.
export function addLights(scene) {
  scene.add(new THREE.AmbientLight(0xfff6ea, 0.62))
  const sun = new THREE.DirectionalLight(0xfff3dd, 1.2)
  sun.position.set(3.5, 8.5, 4)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  scene.add(sun)
}
