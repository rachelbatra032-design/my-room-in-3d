import * as THREE from 'three'

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1
  return renderer
}

export function createScene() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x14110f)
  return scene
}

// Photographs the room from its centre, so chrome, trophies and the polished floor reflect it.
export function addReflections(renderer, scene) {
  const target = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType })
  const camera = new THREE.CubeCamera(0.05, 20, target)
  camera.position.set(-0.2, 1.5, 0)
  scene.add(camera)
  camera.update(renderer, scene)
  scene.remove(camera)
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromCubemap(target.texture).texture
  target.dispose()
  pmrem.dispose()
}
