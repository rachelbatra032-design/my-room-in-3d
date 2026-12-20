import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js'
import { createRenderer, createScene } from './scene/renderer.js'
import { createCamera, createControls } from './scene/camera.js'
import { addLights } from './scene/lights.js'
import { setupLaptopToggle } from './scene/interactions.js'
import { createRoom } from './room/index.js'
import './styles/main.css'

// Needed once before any RectAreaLight (the window glow) will render.
RectAreaLightUniformsLib.init()

const canvas = document.querySelector('#scene')
const renderer = createRenderer(canvas)
const scene = createScene()
const camera = createCamera()
const controls = createControls(camera, renderer.domElement)

addLights(scene)
const { laptops, screens } = createRoom(scene)
setupLaptopToggle(camera, laptops, screens)

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

renderer.setAnimationLoop(() => {
  controls.update()
  renderer.render(scene, camera)
})
