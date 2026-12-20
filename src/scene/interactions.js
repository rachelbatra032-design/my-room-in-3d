import * as THREE from 'three'

// Hovering a laptop shows a pointer; clicking one turns the screen on or off.
export function setupLaptopToggle(camera, laptops, screens) {
  let screenOn = true

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()

  function setPointer(event) {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1
  }

  window.addEventListener('pointermove', (event) => {
    setPointer(event)
    raycaster.setFromCamera(pointer, camera)
    const hits = raycaster.intersectObject(laptops, true)
    document.body.style.cursor = hits.length ? 'pointer' : 'default'
  })

  window.addEventListener('click', (event) => {
    setPointer(event)
    raycaster.setFromCamera(pointer, camera)
    if (!raycaster.intersectObject(laptops, true).length) return
    screenOn = !screenOn
    for (const screen of screens) {
      screen.material.color.set(screenOn ? 0x8ec8c4 : 0x1a1f22)
      screen.material.emissive = new THREE.Color(screenOn ? 0x244844 : 0x000000)
    }
  })
}
