import * as THREE from 'three'

// Hovering a laptop shows a pointer; clicking one turns its screen on or off.
export function setupLaptopToggle(canvas, camera, laptops, onChange) {
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  let pressed = null

  function laptopAt(event) {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1
    raycaster.setFromCamera(pointer, camera)
    return laptops.find((laptop) => raycaster.intersectObject(laptop, true).length)
  }

  canvas.addEventListener('pointermove', (event) => {
    if (event.buttons) return
    canvas.style.cursor = laptopAt(event) ? 'pointer' : 'grab'
  })
  canvas.addEventListener('pointerdown', (event) => {
    pressed = [event.clientX, event.clientY]
  })
  canvas.addEventListener('click', (event) => {
    // Ignore the click that ends a drag.
    if (pressed && Math.hypot(event.clientX - pressed[0], event.clientY - pressed[1]) > 5) return
    const laptop = laptopAt(event)
    if (!laptop) return
    laptop.userData.toggle()
    onChange()
  })
}

export function setupViewButtons(switcher) {
  const buttons = document.querySelectorAll('[data-view]')
  for (const button of buttons) {
    button.addEventListener('click', () => switcher.go(button.dataset.view))
  }
}
