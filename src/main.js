import { addReflections, createRenderer, createScene } from './scene/renderer.js'
import { createCamera, createControls, createViewSwitcher, views } from './scene/camera.js'
import { setupLaptopToggle, setupViewButtons } from './scene/interactions.js'
import { loadRoom } from './scene/model.js'
import './styles/main.css'

const canvas = document.querySelector('#scene')
const message = document.querySelector('.loading')
const renderer = createRenderer(canvas)
const scene = createScene()
const camera = createCamera()
const controls = createControls(camera, renderer.domElement)
const switcher = createViewSwitcher(camera, controls)

// Only redraw when something changed, to save battery.
let stale = true
const redraw = () => (stale = true)
controls.addEventListener('change', redraw)

// A link like .../#desk opens straight on that view.
const startAt = window.location.hash.slice(1)
switcher.jump(Object.hasOwn(views, startAt) ? startAt : 'room')

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
  redraw()
})

loadRoom(scene)
  .then(({ laptops, openTowards }) => {
    addReflections(renderer, scene)
    setupLaptopToggle(canvas, camera, laptops, redraw)
    setupViewButtons(switcher)
    message.remove()
    renderer.setAnimationLoop(() => {
      if (switcher.update()) redraw()
      controls.update()
      if (!stale) return
      stale = false
      openTowards(camera.position)
      renderer.render(scene, camera)
    })
  })
  .catch((error) => {
    console.error(error)
    message.textContent = 'The room could not load. Refresh the page to try again.'
  })
