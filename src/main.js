import { createRenderer, createScene, createView } from './scene/renderer.js'
import { createCamera, createControls, createViewSwitcher, views } from './scene/camera.js'
import { addLights, addReflections } from './scene/lights.js'
import { setupLaptopToggle, setupViewButtons } from './scene/interactions.js'
import { createRoom } from './room/index.js'
import './styles/main.css'

const canvas = document.querySelector('#scene')
const renderer = createRenderer(canvas)
const scene = createScene()
const camera = createCamera()
const controls = createControls(camera, renderer.domElement)
const switcher = createViewSwitcher(camera, controls)

const { laptops, openTowards } = createRoom(scene)
addLights(scene)

// Nothing in the room moves, so shadows and reflections are drawn once,
// while every wall is still in place.
addReflections(renderer, scene)
renderer.shadowMap.autoUpdate = false

const view = createView(renderer, scene, camera)

// Only redraw when something changed, to save battery.
let stale = true
const redraw = () => (stale = true)
controls.addEventListener('change', redraw)
setupLaptopToggle(canvas, camera, laptops, redraw)
setupViewButtons(switcher)

// A link like .../#desk opens straight on that view.
const startAt = window.location.hash.slice(1)
switcher.jump(Object.hasOwn(views, startAt) ? startAt : 'room')

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
  view.resize()
  redraw()
})

renderer.setAnimationLoop(() => {
  if (switcher.update()) redraw()
  controls.update()
  if (!stale) return
  stale = false
  openTowards(camera.position)
  view.render()
})
