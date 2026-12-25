import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

// `from` is where you stand, `to` is what you turn around.
// The last three match where the reference photos were taken.
export const views = {
  room: { from: [-0.45, 4.7, 7.2], to: [0.05, 0.9, -0.5], fov: 40 },
  desk: { from: [-0.71, 1.36, 0.5], to: [-1.09, 1.49, -1.05], fov: 70 },
  shelf: { from: [-1.09, 1.51, -0.02], to: [-0.03, 1.49, -1.22], fov: 70 },
  photos: { from: [-0.93, 1.5, 0.28], to: [-1.83, 1.54, -0.51], fov: 70 },
}

export function createCamera() {
  return new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 40)
}

// Drag to orbit, scroll to zoom. Limits stop you going through the floor or too far out.
export function createControls(camera, domElement) {
  const controls = new OrbitControls(camera, domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.minDistance = 0.5
  controls.maxDistance = 16
  controls.maxPolarAngle = Math.PI * 0.56
  return controls
}

// Glides the camera between views. Call update() once per frame; it returns true while moving.
export function createViewSwitcher(camera, controls) {
  let move = null

  function destination(name) {
    const view = views[name]
    const to = new THREE.Vector3(...view.to)
    const from = new THREE.Vector3(...view.from)
    // On narrow screens, step back so the whole room still fits.
    if (name === 'room') from.sub(to).multiplyScalar(Math.max(1, 1.45 / camera.aspect)).clampLength(0, 15.5).add(to)
    return { from, to, fov: view.fov }
  }

  function apply(from, to, fov) {
    camera.position.copy(from)
    controls.target.copy(to)
    camera.fov = fov
    camera.updateProjectionMatrix()
  }

  return {
    jump(name) {
      const end = destination(name)
      apply(end.from, end.to, end.fov)
      controls.update()
    },
    go(name) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return this.jump(name)
      controls.enabled = false
      move = {
        start: { from: camera.position.clone(), to: controls.target.clone(), fov: camera.fov },
        end: destination(name),
        began: performance.now(),
      }
    },
    update() {
      if (!move) return false
      const t = Math.min(1, (performance.now() - move.began) / 1400)
      const ease = t * t * (3 - 2 * t)
      const { start, end } = move
      apply(start.from.clone().lerp(end.from, ease), start.to.clone().lerp(end.to, ease), start.fov + (end.fov - start.fov) * ease)
      if (t === 1) {
        move = null
        controls.enabled = true
      }
      return true
    },
  }
}
