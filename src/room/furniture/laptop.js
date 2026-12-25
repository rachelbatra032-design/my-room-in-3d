import * as THREE from 'three'
import { box } from '../primitives.js'
import { m } from '../materials.js'
import { canvasTexture } from '../textures/canvas.js'

const wallpaper = canvasTexture(512, 320, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, '#24365e')
  g.addColorStop(0.5, '#b3688c')
  g.addColorStop(1, '#f2b98a')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  c.fillStyle = 'rgba(255,255,255,.85)'
  c.font = '64px Arial, sans-serif'
  c.textAlign = 'center'
  c.fillText('10:24', w / 2, h / 2)
})

// An open laptop. Its screen can be switched with laptop.userData.toggle().
export function makeLaptop({ width = 0.345, depth = 0.24, tilt = 0.18, body = m.spaceGrey } = {}) {
  const g = new THREE.Group()
  g.userData.keep = true
  g.add(box(width, 0.014, depth, body, 0, 0.008, 0, { r: 0.005 }))
  const keys = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.97, depth * 0.95).rotateX(-Math.PI / 2), m.keyboard)
  keys.position.y = 0.0156
  keys.receiveShadow = true
  g.add(keys)

  const lid = new THREE.Group()
  lid.position.set(0, 0.014, -depth / 2 + 0.004)
  lid.rotation.x = -tilt
  lid.add(box(width, depth, 0.006, body, 0, depth / 2, 0, { r: 0 }))
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.975, depth * 0.95),
    new THREE.MeshStandardMaterial({ color: 0x07080a, roughness: 0.15, emissive: 0xffffff, emissiveMap: wallpaper, emissiveIntensity: 0 })
  )
  screen.position.set(0, depth / 2, 0.0036)
  lid.add(screen)
  g.add(lid)

  g.userData.toggle = () => {
    screen.material.emissiveIntensity = screen.material.emissiveIntensity ? 0 : 0.9
  }
  return g
}
