import * as THREE from 'three'
import { seeded } from '../random.js'
import { canvasTexture } from './canvas.js'

const tile = THREE.MirroredRepeatWrapping

function woodGrain(base, light, dark, seed, contrast) {
  return canvasTexture(1024, 512, (c, w, h) => {
    const r = seeded(seed)
    c.fillStyle = base
    c.fillRect(0, 0, w, h)
    // Broad soft bands first, then fine fibres, all running left to right.
    for (let i = 0; i < 60; i++) {
      c.globalAlpha = r.range(0.04, 0.14) * contrast
      c.fillStyle = r() > 0.5 ? light : dark
      c.fillRect(0, r() * h, w, r.range(6, 38))
    }
    for (let i = 0; i < 900; i++) {
      c.globalAlpha = r.range(0.05, 0.26) * contrast
      c.strokeStyle = r() > 0.45 ? dark : light
      c.lineWidth = r.range(0.5, 1.8)
      const y = r() * h
      const x = r.range(-200, w)
      const length = r.range(120, 800)
      const bend = r.range(-5, 5)
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(x + length * 0.3, y + bend, x + length * 0.7, y - bend, x + length, y)
      c.stroke()
    }
  }, tile)
}

export const walnut = () => woodGrain('#947c65', '#b29a81', '#5f4c3c', 11, 1)
export const birch = () => woodGrain('#cf9f63', '#e5bd84', '#a87440', 5, 0.7)

export function marble() {
  return canvasTexture(1024, 1024, (c, w, h) => {
    const r = seeded(21)
    c.fillStyle = '#c3b7a3'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 260; i++) {
      const x = r() * w
      const y = r() * h
      const radius = r.range(20, 130)
      const g = c.createRadialGradient(x, y, 0, x, y, radius)
      const tone = r.pick(['222,211,193', '176,161,138', '208,195,174'])
      g.addColorStop(0, `rgba(${tone},.22)`)
      g.addColorStop(1, `rgba(${tone},0)`)
      c.fillStyle = g
      c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    }
    for (let i = 0; i < 70; i++) {
      c.strokeStyle = r() > 0.5 ? 'rgba(160,136,104,.16)' : 'rgba(250,243,230,.25)'
      c.lineWidth = r.range(0.5, 1.6)
      let x = r() * w
      let y = r() * h
      c.beginPath()
      c.moveTo(x, y)
      for (let j = 0; j < 7; j++) c.lineTo((x += r.range(-30, 30)), (y += r.range(-30, 30)))
      c.stroke()
    }
    // Tile joints: barely there, like the real floor.
    c.strokeStyle = 'rgba(140,118,90,.35)'
    c.lineWidth = 1.5
    c.strokeRect(0, 0, w, h)
  }, tile)
}

// Woven curtain: red, blue and grey-lilac thread dashes in loose bands.
export function curtainFabric() {
  return canvasTexture(1024, 1024, (c, w, h) => {
    const r = seeded(8)
    c.fillStyle = '#cbc3c8'
    c.fillRect(0, 0, w, h)
    const reds = ['#a84a44', '#99403f', '#b5614f', '#84424a']
    const blues = ['#4a74a0', '#38608f', '#6189ae', '#4a6189']
    const pales = ['#e6e0df', '#d9d3d8', '#b9b3c2', '#f0ebe6']
    for (let i = 0; i < 1500; i++) {
      c.globalAlpha = 0.6
      c.fillStyle = r.pick(pales)
      c.fillRect(r.range(-80, w), r() * h, r.range(40, 220), r.range(1.5, 4))
    }
    for (let row = 0; row < 11; row++) {
      for (let patch = 0; patch < 5; patch++) {
        const colours = (row + patch) % 2 ? reds : blues
        const cx = ((patch + r.range(0.1, 0.9)) / 5) * w
        const cy = ((row + r.range(0.25, 0.75)) / 11) * h
        for (let i = 0; i < 46; i++) {
          c.globalAlpha = r.range(0.4, 0.85)
          c.fillStyle = r.pick(colours)
          const length = r.range(30, 170)
          const x = cx + (r() + r() - 1) * 130 - length / 2
          const y = cy + (r() + r() - 1) * 44
          for (const wrapX of [-w, 0, w]) c.fillRect(x + wrapX, y, length, r.range(1.5, 4.5))
        }
      }
    }
    // Weave
    c.globalAlpha = 0.07
    c.fillStyle = '#000'
    for (let x = 0; x < w; x += 4) c.fillRect(x, 0, 1.5, h)
  }, THREE.RepeatWrapping)
}

export function linen() {
  return canvasTexture(512, 512, (c, w, h) => {
    const r = seeded(4)
    c.fillStyle = '#f6f2e8'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 900; i++) {
      c.globalAlpha = r.range(0.04, 0.16)
      c.fillStyle = r() > 0.5 ? '#ffffff' : '#b9b09c'
      if (r() > 0.5) c.fillRect(r() * w, 0, r.range(0.5, 2), h)
      else c.fillRect(0, r() * h, w, r.range(0.5, 2))
    }
  }, THREE.RepeatWrapping)
}

export function stripes() {
  return canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = '#ece8df'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#1f3f5c'
    for (let i = 0; i < 13; i++) c.fillRect(0, (i * h) / 13, w, h / 26)
  }, THREE.RepeatWrapping)
}

export function cardboard() {
  return canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = '#b58d5e'
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'rgba(90,60,30,.12)'
    for (let x = 0; x < w; x += 6) c.fillRect(x, 0, 2, h)
  }, THREE.RepeatWrapping)
}

// Out-of-focus greenery and sky behind the sheer curtain.
export function garden() {
  return canvasTexture(256, 512, (c, w, h) => {
    const r = seeded(31)
    const sky = c.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#fbfdff')
    sky.addColorStop(0.45, '#eef4ec')
    sky.addColorStop(1, '#b9cc9c')
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    c.filter = 'blur(10px)'
    for (let i = 0; i < 70; i++) {
      c.globalAlpha = 0.45
      c.fillStyle = r.pick(['#8fae6a', '#a9c485', '#6f9455', '#d7e3bd'])
      c.beginPath()
      c.arc(r() * w, r.range(h * 0.35, h), r.range(10, 40), 0, 7)
      c.fill()
    }
  })
}

export function keyboard() {
  return canvasTexture(512, 340, (c, w, h) => {
    c.fillStyle = '#5a5b60'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#17171a'
    for (let row = 0; row < 6; row++) {
      for (let key = 0; key < 14; key++) c.fillRect(38 + key * 31.4, 22 + row * 28, 28, 24)
    }
    c.fillStyle = '#515257'
    c.fillRect(38 + 4 * 31.4, 22 + 5 * 28, 5 * 31.4, 24)
    c.fillStyle = '#17171a'
    c.fillRect(38 + 4 * 31.4, 22 + 5 * 28, 5 * 31.4 - 3, 24)
    c.fillStyle = '#626368'
    c.fillRect(w / 2 - 95, 205, 190, 118)
  })
}
