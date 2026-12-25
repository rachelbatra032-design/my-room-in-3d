import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js'
import { BACK, H, RIGHT, backWindow, rightWindow } from '../room/dimensions.js'

// Daylight: sun through the desk-wall window, a soft glow from both windows,
// and a gentle overhead light that gives the furniture soft shadows.
export function addLights(scene) {
  RectAreaLightUniformsLib.init()
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd6cfc4, 0.55))

  const sun = new THREE.DirectionalLight(0xfff0d4, 3.2)
  sun.position.set(1.1, 4.6, BACK - 2.6)
  sun.target.position.set(0, 0, BACK + 0.9)
  sun.castShadow = true
  sun.shadow.mapSize.set(4096, 4096)
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 7, bottom: -6, near: 0.1, far: 18 })
  sun.shadow.normalBias = 0.02
  sun.shadow.radius = 3
  scene.add(sun, sun.target)

  const back = windowGlow(backWindow.x1 - backWindow.x0, backWindow.y1 - backWindow.y0, 3.2)
  back.position.set((backWindow.x0 + backWindow.x1) / 2, 1.3, BACK + 0.2)
  back.lookAt(back.position.x, 1.2, 3)
  const right = windowGlow(rightWindow.z1 - rightWindow.z0, 2.3, 1.1)
  right.position.set(RIGHT - 0.2, 1.3, (rightWindow.z0 + rightWindow.z1) / 2)
  right.lookAt(-3, 1.2, right.position.z)
  scene.add(back, right)

  const overhead = new THREE.SpotLight(0xfffbf5, 22, 0, 1.25, 1, 2)
  overhead.position.set(-0.1, H - 0.35, 0.7)
  overhead.target.position.set(0, 0, -0.6)
  overhead.castShadow = true
  overhead.shadow.mapSize.set(2048, 2048)
  overhead.shadow.camera.near = 0.3
  overhead.shadow.normalBias = 0.02
  overhead.shadow.radius = 6
  scene.add(overhead, overhead.target)
}

function windowGlow(w, h, power) {
  return new THREE.RectAreaLight(0xfffcf6, power, w, h)
}

// Photographs the finished room from its centre and uses that for reflections,
// so chrome, trophies and the polished floor reflect this room and not a generic one.
export function addReflections(renderer, scene) {
  const pmrem = new THREE.PMREMGenerator(renderer)
  const studio = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = studio.texture
  scene.environmentIntensity = 0.45

  const target = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType })
  const camera = new THREE.CubeCamera(0.05, 20, target)
  camera.position.set(-0.2, 1.5, 0)
  scene.add(camera)
  camera.update(renderer, scene)
  scene.remove(camera)
  scene.environment = pmrem.fromCubemap(target.texture).texture
  scene.environmentIntensity = 0.7
  studio.dispose()
  target.dispose()
  pmrem.dispose()
}
