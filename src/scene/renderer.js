import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.82
  return renderer
}

export function createScene() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x2b2622)
  return scene
}

// Adds soft contact shadows in corners and under furniture.
// Phones skip it and draw the scene directly.
export function createView(renderer, scene, camera) {
  if (window.matchMedia('(pointer: coarse)').matches) {
    return { render: () => renderer.render(scene, camera), resize() {} }
  }
  const size = renderer.getDrawingBufferSize(new THREE.Vector2())
  const target = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 })
  const composer = new EffectComposer(renderer, target)
  composer.setPixelRatio(renderer.getPixelRatio())
  composer.setSize(window.innerWidth, window.innerHeight)
  composer.addPass(new RenderPass(scene, camera))
  const shade = new GTAOPass(scene, camera, size.x, size.y)
  shade.updateGtaoMaterial({ radius: 0.22, distanceExponent: 1.6, thickness: 0.05, scale: 0.9, samples: 16 })
  shade.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 10, rings: 2, samples: 24 })
  // Cut-out paper and sheer cloth would shade as solid rectangles, so leave them out.
  const hide = shade._overrideVisibility
  shade._overrideVisibility = function () {
    hide.call(this)
    scene.traverse((object) => {
      if (!object.isMesh || !object.visible) return
      if (object.material.alphaTest > 0 || object.material.transparent) {
        object.visible = false
        this._visibilityCache.push(object)
      }
    })
  }
  composer.addPass(shade)
  composer.addPass(new OutputPass())
  return {
    render: () => composer.render(),
    resize: () => composer.setSize(window.innerWidth, window.innerHeight),
  }
}
