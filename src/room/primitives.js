import * as THREE from 'three'

// Small helpers so every piece of furniture is built from the same blocks.

export function mat(color, extras = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.84,
    metalness: 0.03,
    ...extras,
  })
}

export function box(w, h, d, color, x, y, z, extras = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, extras))
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

export function cyl(rTop, rBot, h, color, x, y, z, rx = 0) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 12), mat(color))
  mesh.position.set(x, y, z)
  mesh.rotation.x = rx
  mesh.castShadow = true
  return mesh
}
