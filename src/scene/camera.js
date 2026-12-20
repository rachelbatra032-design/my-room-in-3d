import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

// Starts inside the room, looking at the back corner, so the bed wall is in view.
export function createCamera() {
  const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 60)
  camera.position.set(3.4, 4.2, 5.4)
  return camera
}

// Drag to orbit, scroll to zoom. Limits stop you going through the floor or too far out.
export function createControls(camera, domElement) {
  const controls = new OrbitControls(camera, domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.06
  controls.minDistance = 4.5
  controls.maxDistance = 18
  controls.maxPolarAngle = Math.PI / 2.08
  controls.target.set(0.35, 1.2, -2.1)
  return controls
}
