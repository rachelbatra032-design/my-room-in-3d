import * as THREE from 'three'
import { BACK, LEFT, closetDoor } from '../dimensions.js'
import { ball, box, cyl, picture, span, tube } from '../primitives.js'
import { m } from '../materials.js'
import { seeded } from '../random.js'
import { frame } from '../furniture/decor.js'
import { makeButterfly, paperButterfly } from '../furniture/butterfly.js'
import { boardCards, expressArt, photoStrips, postcards, quoteArt, signText } from '../textures/art.js'

// Sliding closet door, air-con vent, frames, postcards, photo board, butterflies.
// Built facing the wall: x runs to the right (towards the desk) and is measured
// from the desk corner, so x = -2 is two metres from the corner.
export function addLeftWall(wall) {
  const g = new THREE.Group()
  g.rotation.y = Math.PI / 2
  g.position.set(LEFT, 0, BACK)
  wall.add(g)

  // Door slid most of the way open
  const edge = -(closetDoor.z1 - BACK)
  g.add(span(edge - 0.08, edge + 0.24, 0.01, closetDoor.y1 + 0.03, 0.004, 0.04, m.walnut, { grain: 'x' }))

  // Air-conditioning vent under the ceiling beam
  const vent = [-1.85, -0.02, 2.58, 2.76]
  g.add(span(...vent, 0, 0.006, m.dark, { r: 0 }))
  const rim = frame(1.83, 0.18, 0.014, m.white, 0.016)
  rim.position.set(-0.935, 2.67, 0)
  g.add(rim)
  for (let i = 0; i < 5; i++) {
    const slat = box(1.8, 0.006, 0.02, m.white, -0.935, 2.61 + i * 0.03, 0.008)
    slat.rotation.x = 0.5
    g.add(slat)
  }

  const gold = frame(0.36, 0.28, 0.014, m.gold, 0.02)
  gold.add(picture(0.335, 0.255, expressArt(), 0, 0, 0.004))
  gold.position.set(-2.38, 1.87, 0)
  const quote = frame(0.31, 0.36, 0.022, m.white, 0.03)
  quote.add(picture(0.27, 0.32, quoteArt(), 0, 0, 0.006))
  quote.position.set(-1.98, 2.06, 0)
  g.add(gold, quote)

  const card = (w, h, art, x, y, turn = 0) => {
    const p = picture(w, h, art(), x, y, 0.002)
    p.rotation.z = turn
    g.add(p)
  }
  card(0.12, 0.095, postcards.sunset, -2.115, 1.8, 0.02)
  card(0.09, 0.14, postcards.express, -2.095, 1.67)
  card(0.09, 0.2, postcards.brown, -1.975, 1.73)
  card(0.115, 0.095, postcards.letter, -1.845, 1.675)
  card(0.09, 0.065, postcards.sea, -2.51, 1.69)
  card(0.15, 0.1, postcards.sketch, -2.38, 1.675)
  card(0.14, 0.1, postcards.gingham, -2.225, 1.67)
  for (const [x, y] of [[-1.985, 1.7], [-1.95, 1.75], [-1.945, 1.665]]) g.add(box(0.055, 0.055, 0.002, 0xf0e27a, x, y, 0.005, { r: 0 }))

  addPhotoBoard(g)

  const flutter = (size, x, y, tilt) => {
    const b = makeButterfly(size)
    b.position.set(x, y, 0)
    b.rotation.z = tilt
    g.add(b)
  }
  flutter(0.36, -1.69, 1.8, -0.35)
  flutter(0.36, -2.95, 1.86, 0.25)

  const sign = new THREE.Group()
  sign.position.set(-1.63, 1.56, 0.045)
  sign.add(box(0.1, 0.11, 0.01, m.birch, 0, 0, 0), picture(0.095, 0.104, signText(), 0, 0, 0.0055), box(0.025, 0.03, 0.01, m.birch, 0, 0.066, 0))
  sign.add(tube([[0, 0.075, 0], [0.01, 0.1, 0], [0, 0.12, 0]], 0.003, m.black, 8))
  g.add(sign)
}

function addPhotoBoard(parent) {
  const g = new THREE.Group()
  g.position.set(-2.14, 1.375, 0)
  parent.add(g)
  const w = 0.86
  const h = 0.47
  g.add(frame(w, h, 0.02, m.oak, 0.03), frame(w - 0.04, h - 0.04, 0.03, m.bedding, 0.018), frame(w - 0.1, h - 0.1, 0.01, m.oak, 0.024))

  g.add(picture(0.5, 0.153, photoStrips(), -0.115, 0.095, 0.022))

  // Strings and pegs
  const r = seeded(90)
  for (const y of [0.12, 0.085, 0.02, -0.03, -0.075, -0.11, -0.16]) {
    const sag = y > 0.05 ? 0 : 0.012
    const start = y > 0.05 ? 0.14 : -0.38
    g.add(tube([[start, y - sag, 0.02], [(start + 0.38) / 2, y - sag, 0.023], [0.38, y + 0.012, 0.02]], 0.0017, m.twine))
    for (let x = start + 0.05; x < 0.36; x += r.range(0.055, 0.12)) {
      const peg = box(0.007, 0.028, 0.007, m.birch, x, y - 0.004, 0.028)
      peg.rotation.z = r.range(-0.25, 0.25)
      g.add(peg)
    }
  }

  let lift = 0.03
  const hang = (width, height, art, x, y, turn = 0) => {
    lift += 0.0015
    const p = picture(width, height, art, x, y, lift)
    p.rotation.z = turn
    g.add(p, box(0.012, 0.014, 0.008, m.steel, x, y + height / 2, lift + 0.003))
  }
  hang(0.115, 0.16, boardCards.grad(), -0.315, -0.095, -0.02)
  hang(0.12, 0.05, boardCards.photo('#a23a62', 5, 5, '#a8205a'), -0.02, -0.03, -0.02)
  hang(0.065, 0.08, boardCards.photo('#6c5a8c', 1, 6), 0.085, -0.05, 0.03)
  hang(0.13, 0.1, boardCards.birthday(), 0.185, -0.085, 0.02)
  hang(0.08, 0.13, boardCards.headOf(), 0.34, -0.035, -0.04)
  hang(0.1, 0.105, boardCards.photo('#7d9a6a', 2, 7), -0.325, -0.225, 0.01)
  hang(0.115, 0.09, boardCards.photo('#b9d3c6', 2, 8), -0.19, -0.2, 0.03)
  hang(0.095, 0.135, boardCards.sandals(), -0.075, -0.225, 0.08)
  hang(0.125, 0.105, boardCards.group(), 0.2, -0.19, 0.03)
  hang(0.12, 0.145, boardCards.fairies(), 0.065, -0.155, 0.05)
  hang(0.095, 0.1, boardCards.kindy(), 0.32, -0.15, 0.25)
  for (const [x, y] of [[0.36, 0.07], [0.26, -0.15]]) g.add(ball(0.014, 0xe5678c, x, y, 0.045), ball(0.009, 0xf4a3b9, x, y, 0.055))

  // Red ribbon
  g.add(tube([[0.3, -0.12, 0.045], [0.302, -0.25, 0.045], [0.31, -0.42, 0.03]], 0.0022, m.redCloth), tube([[0.3, -0.12, 0.045], [0.312, -0.28, 0.045], [0.325, -0.48, 0.03]], 0.0022, m.redCloth))
  for (const side of [-1, 1]) g.add(tube([[0.3, -0.12, 0.045], [0.3 + side * 0.035, -0.09, 0.05], [0.3 + side * 0.04, -0.125, 0.05], [0.3, -0.12, 0.045]], 0.0022, m.redCloth))

  const paper = [
    ['#c77fc4', 0.045, -0.41, 0.215, 0.3], ['#2f9a58', 0.075, -0.22, 0.222, -0.2], ['#d9a02c', 0.045, -0.04, 0.217, 0], ['#7d86b8', 0.042, 0.13, 0.222, 0.5],
    ['#2fa57d', 0.04, 0.27, 0.225, 0.2], ['#b56ab8', 0.04, 0.4, 0.215, -0.3], ['#e39a2c', 0.045, 0.41, 0.15, 0.2], ['#39a27b', 0.045, -0.41, 0.1, -0.2],
    ['#e08a28', 0.05, -0.41, -0.05, 0.2], ['#a92a33', 0.085, -0.42, -0.195, 0.7], ['#6f7fae', 0.04, 0.41, 0.06, -0.2],
  ]
  for (const [colour, size, x, y, angle] of paper) g.add(paperButterfly(colour, size, x, y, 0.034, angle))
}
