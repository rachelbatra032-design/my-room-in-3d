import { seeded } from '../random.js'
import { canvasTexture } from './canvas.js'

// Hand-drawn stand-ins for the art, photos and notes on the walls.
// People in photos are drawn as simple figures, because this site is public.

const HAND = '"Segoe Print", "Bradley Hand", "Comic Sans MS", "Chalkboard SE", cursive'
const BRUSH = '"Kaiti SC", "KaiTi", "Yu Mincho", "Hiragino Mincho ProN", "Noto Serif CJK SC", serif'

function text(c, lines, x, y, size, colour, { font = HAND, align = 'center', gap = 1.25, weight = '' } = {}) {
  c.fillStyle = colour
  c.textAlign = align
  c.textBaseline = 'middle'
  c.font = `${weight} ${size}px ${font}`
  ;[].concat(lines).forEach((line, i) => c.fillText(line, x, y + i * size * gap))
}

// Fake handwriting: wavy lines.
function scribble(c, x, y, w, h, colour, rows, r) {
  c.strokeStyle = colour
  c.lineWidth = Math.max(1, h / rows / 6)
  for (let i = 0; i < rows; i++) {
    const y0 = y + ((i + 0.5) / rows) * h
    const end = x + w * r.range(0.65, 1)
    c.beginPath()
    c.moveTo(x, y0)
    for (let px = x; px < end; px += 3) c.lineTo(px, y0 + Math.sin(px * 0.9 + i) * (h / rows) * 0.2 * r())
    c.stroke()
  }
}

function blob(c, x, y, rx, ry, colour, angle = 0) {
  c.fillStyle = colour
  c.beginPath()
  c.ellipse(x, y, rx, ry, angle, 0, 7)
  c.fill()
}

// A little faceless person: hair, face, shoulders.
function person(c, x, y, s, { skin = '#c99775', hair = '#231a18', top = '#30303a' } = {}) {
  blob(c, x, y + s * 0.25, s * 0.5, s * 0.72, hair)
  blob(c, x, y + s * 1.28, s * 0.72, s * 0.62, top)
  c.fillStyle = skin
  c.fillRect(x - s * 0.13, y + s * 0.3, s * 0.26, s * 0.45)
  blob(c, x, y + s * 0.08, s * 0.32, s * 0.42, skin)
  c.fillStyle = hair
  c.beginPath()
  c.ellipse(x, y - s * 0.12, s * 0.37, s * 0.32, 0, Math.PI, 0)
  c.fill()
}

function clip(c, x, y, w, h, paint) {
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.translate(x, y)
  paint(c, w, h)
  c.restore()
}

function friends(c, w, h, background, r, count = 2, tone = {}) {
  c.fillStyle = background
  c.fillRect(0, 0, w, h)
  const s = Math.min(h * 0.55, (w / count) * 0.85)
  for (let i = 0; i < count; i++) {
    person(c, (w * (i + 0.5)) / count + r.range(-0.05, 0.05) * w, h * r.range(0.36, 0.46), s, {
      top: r.pick(['#30303a', '#f0eeea', '#8b2f3c', '#3f5f8a']),
      ...tone,
    })
  }
}

export function butterflyShape(c, x, y, s, colour, angle = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  for (const side of [-1, 1]) {
    blob(c, side * s * 0.45, -s * 0.22, s * 0.48, s * 0.3, '#111', side * -0.6)
    blob(c, side * s * 0.32, s * 0.28, s * 0.32, s * 0.24, '#111', side * 0.7)
    blob(c, side * s * 0.43, -s * 0.2, s * 0.36, s * 0.19, colour, side * -0.6)
    blob(c, side * s * 0.31, s * 0.27, s * 0.21, s * 0.14, colour, side * 0.7)
  }
  blob(c, 0, 0, s * 0.06, s * 0.35, '#111')
  c.restore()
}

// Pink poster on top of the bookshelf.
export const geishaPoster = () =>
  canvasTexture(512, 700, (c, w, h) => {
    const r = seeded(3)
    const g = c.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#e88f86')
    g.addColorStop(0.55, '#d9687c')
    g.addColorStop(1, '#e79a8b')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 14; i++) {
      const x = r() * w
      const y = r.range(60, h * 0.85)
      for (let j = 0; j < 5; j++) blob(c, x + j * 20 - 40, y + r.range(-9, 9), 22, 13, 'rgba(255,238,230,.85)')
    }
    c.strokeStyle = '#5a2430'
    for (const [x, y, dx] of [[w, 170, -1], [w, 330, -1], [0, 420, 1], [w, 90, -1]]) {
      let px = x
      let py = y
      c.lineWidth = 6
      for (let i = 0; i < 7; i++) {
        c.beginPath()
        c.moveTo(px, py)
        px += dx * r.range(14, 30)
        py += r.range(-24, 16)
        c.lineTo(px, py)
        c.stroke()
        c.lineWidth *= 0.78
        for (let j = 0; j < 3; j++) blob(c, px + r.range(-14, 14), py + r.range(-14, 14), 5, 4, '#b3244a')
      }
    }
    // Kimono, neck, face in profile, piled-up hair
    c.fillStyle = '#f3dcd2'
    c.beginPath()
    c.moveTo(130, h)
    c.bezierCurveTo(150, 520, 230, 440, 300, 420)
    c.bezierCurveTo(400, 440, 430, 560, 425, h)
    c.fill()
    c.fillStyle = '#b8334f'
    c.beginPath()
    c.moveTo(200, h)
    c.bezierCurveTo(260, 600, 330, 520, 405, 480)
    c.bezierCurveTo(435, 560, 430, 640, 425, h)
    c.fill()
    for (let i = 0; i < 16; i++) blob(c, r.range(290, 410), r.range(580, h), 9, 9, '#f2b8b0')
    c.fillStyle = '#eab79b'
    c.beginPath()
    c.moveTo(268, 330)
    c.lineTo(345, 330)
    c.lineTo(345, 450)
    c.lineTo(255, 455)
    c.fill()
    blob(c, 270, 285, 52, 72, '#eab79b', 0.15)
    blob(c, 335, 195, 88, 82, '#14121a')
    blob(c, 300, 130, 58, 46, '#14121a')
    blob(c, 352, 290, 34, 55, '#14121a')
    blob(c, 325, 135, 22, 20, '#f6e6e2')
    blob(c, 350, 152, 17, 16, '#e0566f')
    c.strokeStyle = '#3a1a22'
    c.lineWidth = 5
    c.beginPath()
    c.arc(248, 278, 16, 0.2, 2.6)
    c.stroke()
    blob(c, 234, 322, 11, 6, '#b3142f')
    c.lineWidth = 7
    c.beginPath()
    c.moveTo(120, 300)
    c.lineTo(205, 410)
    c.stroke()
    text(c, ['愛', '和', '幸', '福'], 48, 55, 68, '#1a1114', { font: BRUSH, gap: 1.2, weight: 'bold' })
    text(c, ['美', '德'], 470, 545, 54, '#1a1114', { font: BRUSH, gap: 1.2, weight: 'bold' })
  })

// Pencil portrait with red butterflies, in the black frame above the printer.
export const pencilPortrait = () =>
  canvasTexture(420, 580, (c, w, h) => {
    const r = seeded(14)
    c.fillStyle = '#cfc09a'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 260; i++) {
      c.strokeStyle = r.pick(['#8d7a4c', '#efe4c2', '#b59b5d'])
      c.lineWidth = 2.5
      c.beginPath()
      c.arc(r() * w, r() * h, r.range(5, 22), r() * 6, r() * 6 + 3)
      c.stroke()
    }
    blob(c, w / 2, 300, 118, 205, '#b9b7b6')
    c.fillStyle = '#e0b65f'
    c.beginPath()
    c.moveTo(40, h)
    c.quadraticCurveTo(70, 460, 170, 450)
    c.lineTo(250, 450)
    c.quadraticCurveTo(350, 460, 380, h)
    c.fill()
    c.fillStyle = '#e4e1de'
    c.fillRect(178, 390, 64, 90)
    blob(c, w / 2, 300, 74, 108, '#e9e6e3')
    c.fillStyle = '#a5a3a3'
    c.beginPath()
    c.ellipse(w / 2, 225, 92, 80, 0, Math.PI, 0)
    c.fill()
    c.fillRect(120, 220, 180, 40)
    c.strokeStyle = '#6a6868'
    c.lineWidth = 1.5
    for (let i = 0; i < 70; i++) {
      const x = 100 + r() * 220
      const inner = x > 140 && x < 280
      c.beginPath()
      c.moveTo(w / 2 + (x - w / 2) * 0.35, 135)
      c.quadraticCurveTo(x, 190, x, inner ? 258 : r.range(400, 490))
      c.stroke()
    }
    for (const x of [178, 242]) {
      blob(c, x, 292, 21, 9, '#c4434c')
      c.strokeStyle = '#2c2627'
      c.lineWidth = 3
      c.beginPath()
      c.arc(x, 284, 19, 0.4, 2.7)
      c.stroke()
    }
    blob(c, w / 2, 366, 16, 6, '#b98d8b')
    butterflyShape(c, 262, 95, 44, '#c9414c', 0.4)
    butterflyShape(c, 95, 120, 34, '#c9414c', -0.5)
    butterflyShape(c, 352, 180, 30, '#c9414c', 0.7)
    butterflyShape(c, 60, 300, 26, '#c9414c', -0.2)
  })

export const certificate = () =>
  canvasTexture(420, 300, (c, w, h) => {
    const r = seeded(6)
    c.fillStyle = '#f4f1e8'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#b99a4a'
    c.lineWidth = 5
    c.strokeRect(14, 14, w - 28, h - 28)
    text(c, 'Certificate', w / 2, 62, 34, '#2c2620', { font: 'Georgia, serif' })
    scribble(c, 80, 100, 260, 130, '#6f675c', 5, r)
    blob(c, w - 62, h - 62, 24, 24, '#c9a13a')
    c.fillStyle = '#1b1b1b'
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(70, 0)
    c.lineTo(0, 70)
    c.fill()
  })

export const plaque = () =>
  canvasTexture(200, 280, (c, w, h) => {
    const r = seeded(9)
    c.fillStyle = '#121212'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 400; i++) blob(c, r.range(34, 166), r.range(28, 150), 3, 3, r.pick(['#b68d3c', '#e4c06e', '#5f4a22']))
    scribble(c, 45, 175, 110, 60, '#c9b27a', 3, r)
  })

// Sticky notes, polaroids and cards above the desk, as one see-through sheet (1.0 x 0.62 m).
export const deskCollage = () =>
  canvasTexture(1600, 992, (c) => {
    const r = seeded(12)
    const at = (x, y, w, h, angle, paint) => {
      c.save()
      c.translate(x + w / 2, y + h / 2)
      c.rotate(angle)
      c.translate(-w / 2, -h / 2)
      c.shadowColor = 'rgba(0,0,0,.25)'
      paint(w, h)
      c.restore()
    }
    const note = (x, y, w, h, colour) =>
      at(x, y, w, h, r.range(-0.04, 0.04), (nw, nh) => {
        c.fillStyle = colour
        c.fillRect(0, 0, nw, nh)
        scribble(c, 12, 12, nw - 24, nh - 24, '#3a3040', 5, r)
      })
    const polaroid = (x, y) =>
      at(x, y, 80, 122, r.range(-0.05, 0.05), (pw) => {
        c.fillStyle = '#f7f5f0'
        c.fillRect(0, 0, 80, 122)
        clip(c, 7, 8, pw - 14, 88, (k, kw, kh) => friends(k, kw, kh, '#26242b', r))
      })
    const pink = '#f0b4b6'
    const aqua = '#6cc3c6'
    const lemon = '#ece9a6'
    note(355, 65, 90, 140, pink)
    note(0, 262, 110, 125, aqua)
    note(110, 232, 118, 140, pink)
    note(310, 218, 122, 118, aqua)
    note(440, 230, 124, 120, pink)
    note(112, 344, 160, 112, lemon)
    note(272, 340, 118, 112, pink)
    note(470, 355, 122, 118, aqua)
    note(160, 462, 116, 120, pink)
    note(280, 462, 116, 120, aqua)
    note(396, 462, 124, 120, pink)
    polaroid(448, 92)
    polaroid(388, 324)
    polaroid(604, 370)
    polaroid(514, 468)

    // Birthday card
    at(530, 8, 310, 222, 0, (w, h) => {
      c.fillStyle = '#b7a68c'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 90; i++) {
        c.fillStyle = r.pick(['#c1434e', '#e8b7ac', '#5d7a4a', '#e6c76a', '#37424f'])
        const top = r() > 0.5
        c.fillRect(20 + r() * 262, top ? r.range(14, 48) : r.range(172, 200), 12, 16)
      }
      c.fillStyle = '#e8d9ad'
      c.fillRect(42, 56, w - 84, 112)
      text(c, ['Happy', 'Birthday'], w / 2, 88, 42, '#30261f')
    })
    // Dark cards
    at(690, 242, 150, 120, 0, (w, h) => {
      c.fillStyle = '#1b1b1d'
      c.fillRect(0, 0, w, h)
      text(c, 'ORGANISER', w / 2, 82, 23, '#e8e4da', { font: 'Georgia, serif' })
    })
    at(562, 230, 126, 132, 0, (w, h) => clip(c, 0, 0, w, h, () => friends(c, w, h, '#8d8c8b', r, 1, { skin: '#c9c7c4', hair: '#4b4a49' })))
    // "Escape the Ordinary" print
    at(850, 20, 190, 390, 0, (w, h) => {
      c.fillStyle = '#f2f0ea'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#1d1d20'
      c.fillRect(0, 0, w, 66)
      for (let i = 0; i < 16; i++) blob(c, r() * w, r() * 60, 12, 10, r.pick(['#c3485a', '#e58c93', '#4c6b41']))
      text(c, 'Escape', w / 2, 118, 52, '#111', { weight: 'bold' })
      butterflyShape(c, w / 2, 205, 62, '#dcd8ce', 0.3)
      text(c, ['the', 'Ordinary'], w / 2, 290, 43, '#111', { weight: 'bold' })
    })
    // Sepia sketches
    at(1050, 60, 150, 640, 0.01, (w, h) => {
      c.fillStyle = '#cdb595'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 5; i++) person(c, 45 + (i % 2) * 60, 210 + i * 85, 52, { skin: '#d9bd98', hair: '#7b5a41', top: '#a88462' })
    })
    at(900, 370, 170, 190, 0, (w, h) => {
      c.fillStyle = '#d8c3a4'
      c.fillRect(0, 0, w, h)
      person(c, 55, 90, 56, { skin: '#dcc3a2', hair: '#6d4b37', top: '#a98a6a' })
      person(c, 112, 100, 56, { skin: '#dcc3a2', hair: '#4e362a', top: '#8e6e54' })
    })
    at(1120, 8, 205, 152, 0, (w, h) => {
      c.fillStyle = '#eceae6'
      c.fillRect(0, 0, w, h)
      for (const x of [58, 145]) person(c, x, 64, 66, { skin: '#dddad6', hair: '#8f8c8a', top: '#bdbab7' })
    })
    note(1112, 172, 118, 108, '#ee6fa6')
    note(1230, 172, 98, 100, '#e3b7a4')
    note(775, 362, 118, 100, '#ee6fa6')
    // Certificates and stickers
    at(680, 385, 170, 200, -0.12, (w, h) => {
      c.fillStyle = '#e6a94c'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#f4f0e6'
      c.fillRect(12, 40, w - 24, h - 52)
      blob(c, 42, 44, 28, 28, '#b8692c')
      scribble(c, 40, 90, 110, 80, '#6f675c', 4, r)
    })
    blob(c, 866, 478, 34, 34, '#5f6d70')
    blob(c, 866, 478, 24, 24, '#cdd6d4')
    c.fillStyle = '#3c5da8'
    c.beginPath()
    for (let i = 0; i < 6; i++) c.lineTo(868 + Math.cos(i * 1.047) * 58, 566 + Math.sin(i * 1.047) * 58)
    c.fill()
    c.fillStyle = '#e4687a'
    c.beginPath()
    c.moveTo(868, 528)
    c.lineTo(902, 590)
    c.lineTo(834, 590)
    c.fill()
    // Event badge
    at(900, 575, 155, 215, 0.12, (w, h) => {
      c.fillStyle = '#8fa9b3'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#eef3f4'
      c.fillRect(10, 10, w - 20, h - 20)
      text(c, 'Citizen', w / 2, 95, 34, '#20313a', { font: 'Georgia, serif', weight: 'bold' })
      c.fillStyle = '#69b6d4'
      c.fillRect(26, 130, w - 52, 14)
      c.fillRect(26, 154, w - 72, 14)
    })
    // Green card and the blue/black lanyard pass
    at(1200, 285, 118, 160, 0.03, (w, h) => {
      c.fillStyle = '#4fae83'
      c.fillRect(0, 0, w, h)
      person(c, w / 2, 62, 42, { skin: '#dff3dc', hair: '#dff3dc', top: '#dff3dc' })
    })
    at(1335, 0, 165, 440, 0, (w, h) => {
      c.fillStyle = '#24599c'
      c.fillRect(0, 0, w, h / 2)
      scribble(c, 22, 40, 120, 100, '#c9dcf2', 6, r)
      c.fillStyle = '#141619'
      c.fillRect(0, h / 2, w, h / 2)
      text(c, 'P', w / 2, h * 0.7, 105, '#f1f1ef', { font: 'Arial, sans-serif', weight: 'bold italic' })
    })
  })

// Cards stuck on the right-hand cupboard door (0.8 x 0.3 m).
export const cupboardCards = () =>
  canvasTexture(1280, 480, (c) => {
    const r = seeded(40)
    const card = (x, y, w, h, angle, background, paint = () => {}) => {
      c.save()
      c.translate(x + w / 2, y + h / 2)
      c.rotate(angle)
      c.translate(-w / 2, -h / 2)
      clip(c, 0, 0, w, h, () => {
        c.fillStyle = background
        c.fillRect(0, 0, w, h)
        paint(w, h)
      })
      c.restore()
    }
    for (let i = 0; i < 14; i++) blob(c, 205 + Math.cos(i * 0.45) * 78, 165 + Math.sin(i * 0.45) * 88, 26, 26, '#e6d6bd')
    blob(c, 205, 165, 84, 92, '#e6d6bd')
    card(165, 125, 162, 160, 0, '#161417', (w) => {
      c.strokeStyle = '#eab0b4'
      c.lineWidth = 6
      c.beginPath()
      c.moveTo(28, 98)
      ;[[24, 54], [52, 80], [81, 40], [110, 80], [138, 54], [134, 98]].forEach((p) => c.lineTo(...p))
      c.closePath()
      c.stroke()
      c.fillStyle = '#a89a9c'
      c.fillRect(w / 2 - 28, 134, 56, 6)
    })
    card(338, 48, 160, 160, 0, '#151417', () => {
      blob(c, 62, 84, 28, 42, '#f2efec', -0.2)
      blob(c, 102, 84, 28, 42, '#f2efec', 0.2)
      blob(c, 112, 54, 13, 12, '#c9303d')
    })
    card(515, 0, 245, 240, 0, '#e9a3c8', (w, h) => {
      for (let i = 0; i < 40; i++) blob(c, r() * w, r() * h, 12, 12, r.pick(['#7fa2dc', '#f7dbe8', '#c65a96']))
      blob(c, w / 2, 110, 92, 96, '#17151a')
      blob(c, w / 2, 142, 68, 52, '#f6dccf')
      c.fillStyle = '#17151a'
      c.fillRect(w / 2 - 72, 60, 144, 62)
      c.strokeStyle = '#30222a'
      c.lineWidth = 4
      for (const x of [w / 2 - 30, w / 2 + 30]) {
        c.beginPath()
        c.arc(x, 140, 12, 0.2, 2.9)
        c.stroke()
      }
      blob(c, w / 2, 220, 62, 34, '#a98ad2')
    })
    card(790, 0, 185, 262, 0.18, '#c9687c', (w) => {
      for (let i = 0; i < 4; i++) person(c, 45 + (i % 2) * 90, 60 + Math.floor(i / 2) * 105, 74, { hair: r.pick(['#d9a0a8', '#1d181c', '#8b3a4a']), top: '#2a2026' }, w)
    })
    card(1035, 16, 160, 198, 0, '#1a1b20', (w) => {
      person(c, w / 2, 70, 78, { hair: '#0c0d10', skin: '#a58d86', top: '#33363f' })
    })
    card(352, 238, 218, 180, 0, '#8c1d4f', (w) => text(c, 'I LOVE YOU', w / 2, 84, 31, '#f0c9cf', { font: 'Georgia, serif' }))
    card(585, 270, 262, 140, 0, '#8d4b3e', (w) => {
      person(c, 95, 52, 72, { hair: '#5d2b26', skin: '#eab596', top: '#e4c2a9' })
      person(c, 172, 58, 72, { hair: '#e0a486', skin: '#f0c8ae', top: '#c97c67' }, w)
    })
    card(868, 228, 356, 230, -0.03, '#131217', () => {
      c.strokeStyle = '#e2869b'
      c.lineWidth = 5
      c.lineCap = 'round'
      for (const [ox, dir] of [[26, 1], [330, -1]]) {
        c.beginPath()
        c.moveTo(ox, 205)
        c.quadraticCurveTo(ox + dir * 10, 110, ox + dir * 52, 82)
        for (let f = 0; f < 4; f++) {
          c.quadraticCurveTo(ox + dir * (58 + f * 20), 34 + f * 7, ox + dir * (70 + f * 20), 58 + f * 9)
          c.lineTo(ox + dir * (64 + f * 20), 104 + f * 4)
        }
        c.lineTo(ox + dir * 152, 128)
        c.quadraticCurveTo(ox + dir * 122, 160, ox + dir * 92, 205)
        c.stroke()
      }
    })
    card(88, 318, 248, 150, -0.02, '#a98f56', () => {
      for (let i = 0; i < 24; i++) blob(c, r() * 248, r() * 150, 24, 13, r.pick(['#8ba055', '#d2c07f', '#6c4b30', '#c4b06a']))
      text(c, 'R', 205, 98, 62, '#1b1712', { font: 'Georgia, serif', weight: 'bold' })
    })
  })

export const vinyl = () =>
  canvasTexture(256, 256, (c, w) => {
    blob(c, w / 2, w / 2, 128, 128, '#131215')
    c.strokeStyle = 'rgba(255,255,255,.12)'
    for (let i = 45; i < 125; i += 7) {
      c.beginPath()
      c.arc(w / 2, w / 2, i, 0, 7)
      c.stroke()
    }
    blob(c, w / 2, w / 2, 36, 36, '#b9202c')
    blob(c, w / 2, w / 2, 8, 8, '#eee')
  })

// "It's what I do!" collage in the gold frame.
export const expressArt = () =>
  canvasTexture(640, 470, (c, w, h) => {
    const r = seeded(15)
    c.fillStyle = '#191a1d'
    c.fillRect(0, 0, w, h)
    clip(c, 62, 52, w - 124, h - 104, (k, pw, ph) => {
      k.fillStyle = '#efede8'
      k.fillRect(0, 0, pw, ph)
      for (let i = 0; i < 26; i++) {
        k.save()
        k.translate(r() * pw, r() * ph)
        k.rotate(r.range(-0.8, 0.8))
        scribble(k, -70, -30, 140, 60, '#8a8784', 7, r)
        k.restore()
      }
      for (let i = 0; i < 26; i++) blob(k, r.range(0, 60), r.range(40, ph), r.range(3, 14), r.range(3, 14), 'rgba(50,28,30,.75)')
      k.fillStyle = '#93b548'
      k.fillRect(200, ph - 78, 260, 46)
      text(k, ['I EXPRESS', 'MYSELF', 'THROUGH', 'ART'], 212, 108, 29, '#7c2434', { weight: 'bold', gap: 1.05 })
      text(k, "IT'S WHAT", 160, 242, 40, '#7c2434', { weight: 'bold' })
      text(k, 'I DO!', 140, 302, 54, '#2f5a3b', { weight: 'bold' })
      k.save()
      k.translate(312, 62)
      k.rotate(0.03)
      k.fillStyle = '#141416'
      k.fillRect(-12, -12, 200, 250)
      clip(k, 0, 0, 176, 226, () => {
        k.fillStyle = '#a99cc6'
        k.fillRect(0, 0, 176, 226)
        blob(k, 88, 96, 74, 80, '#2a2030')
        blob(k, 88, 124, 50, 58, '#c08f86')
        blob(k, 88, 236, 80, 52, '#e8dde6')
        k.fillStyle = '#2a2030'
        k.beginPath()
        k.ellipse(88, 98, 56, 40, 0, Math.PI, 0)
        k.fill()
        k.strokeStyle = '#6d3b3b'
        k.lineWidth = 4
        k.beginPath()
        k.arc(88, 142, 20, 0.4, 2.7)
        k.stroke()
        blob(k, 68, 120, 5, 6, '#2a2030')
        blob(k, 108, 120, 5, 6, '#2a2030')
      })
      k.restore()
    })
  })

export const quoteArt = () =>
  canvasTexture(520, 600, (c, w, h) => {
    c.fillStyle = '#d5d2c5'
    c.fillRect(0, 0, w, h)
    const line = (words, y, size, colour) => text(c, words, w / 2, y, size, colour)
    line('“OUT OF ALL THE', 95, 45, '#a9762a')
    line('prettiest girls,', 172, 52, '#a9762a')
    line('HOW IS IT POSSIBLE', 256, 40, '#5a4631')
    line('THAT WE GOT', 340, 44, '#4a3b2c')
    line('the best ones?”', 430, 58, '#2d2620')
  })

export const signText = () =>
  canvasTexture(220, 240, (c, w, h) => {
    c.fillStyle = '#a27c57'
    c.fillRect(0, 0, w, h)
    const r = seeded(2)
    for (let i = 0; i < 60; i++) {
      c.fillStyle = 'rgba(90,60,35,.16)'
      c.fillRect(0, r() * h, w, 2)
    }
    text(c, ['“The', 'Chosen', 'Ones”'], w / 2, 58, 46, '#2f2118')
  })

// Row of postcards between the frames and the photo board.
export const postcards = {
  sunset: () =>
    canvasTexture(256, 210, (c, w, h) => {
      const g = c.createRadialGradient(170, 70, 8, 170, 70, 190)
      g.addColorStop(0, '#ffe793')
      g.addColorStop(0.4, '#f5b050')
      g.addColorStop(1, '#e98a75')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#2e5a50'
      c.beginPath()
      c.moveTo(0, 142)
      c.quadraticCurveTo(130, 118, w, 150)
      c.lineTo(w, h)
      c.lineTo(0, h)
      c.fill()
      c.fillStyle = '#c33b32'
      c.beginPath()
      c.moveTo(38, 130)
      c.lineTo(38, 72)
      c.lineTo(62, 130)
      c.fill()
    }),
  express: () =>
    canvasTexture(170, 290, (c, w, h) => {
      c.fillStyle = '#e8e5bd'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#2d7c93'
      c.lineWidth = 5
      c.strokeRect(9, 9, w - 18, h - 18)
      text(c, ['PLATFORM', '9¾'], w / 2, 45, 23, '#235f74', { font: 'Georgia, serif' })
      c.fillStyle = '#7fb6bd'
      c.fillRect(20, 110, w - 40, 90)
      c.fillStyle = '#2d7c93'
      c.fillRect(20, 222, w - 40, 48)
    }),
  sketch: () =>
    canvasTexture(330, 230, (c, w, h) => {
      const r = seeded(18)
      c.fillStyle = '#f3f1ea'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 60; i++) blob(c, r() * w, r.range(90, 215), r.range(6, 26), r.range(5, 20), r.pick(['#8dbb4e', '#f0cf4c', '#5aa0b8', '#e18aa6', '#476f3a']))
      blob(c, 80, 185, 52, 18, '#6fb4d4')
    }),
  gingham: () =>
    canvasTexture(300, 220, (c, w, h) => {
      c.fillStyle = '#5f6d47'
      c.fillRect(0, 0, w, h)
      c.translate(40, 10)
      c.rotate(0.14)
      c.fillStyle = '#efdcd4'
      c.fillRect(0, 0, 230, 175)
      c.fillStyle = 'rgba(212,120,112,.5)'
      for (let i = 0; i < 9; i++) {
        c.fillRect(i * 26, 0, 12, 175)
        if (i < 7) c.fillRect(0, i * 26, 230, 12)
      }
    }),
  sea: () =>
    canvasTexture(210, 145, (c, w, h) => {
      c.fillStyle = '#7fa9c9'
      c.fillRect(0, 0, 108, h)
      c.fillStyle = '#4f7fa8'
      c.fillRect(0, 70, 108, h)
      c.fillStyle = '#f1efea'
      c.fillRect(108, 0, w, h)
      scribble(c, 118, 12, 80, 120, '#b0483f', 7, seeded(1))
    }),
  letter: () =>
    canvasTexture(280, 230, (c, w, h) => {
      c.fillStyle = '#f7f5f1'
      c.fillRect(0, 0, w, h)
      text(c, 'A small token', 185, 40, 20, '#222')
      scribble(c, 110, 62, 150, 140, '#555', 8, seeded(5))
      for (const [x, y] of [[36, 110], [72, 122]]) {
        blob(c, x, y, 18, 18, '#8a5535')
        blob(c, x, y + 40, 20, 26, '#b8443c')
      }
    }),
  brown: () =>
    canvasTexture(180, 400, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, '#a97b55')
      g.addColorStop(1, '#7c5335')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    }),
}

// Photo-booth strips pinned along the top of the board (0.5 x 0.17 m).
export const photoStrips = () =>
  canvasTexture(1500, 460, (c, w, h) => {
    const r = seeded(77)
    const strips = [
      ['#4b3a78', '#b9a4e6', 4], ['#141416', '#3a3238', 4], ['#7c1420', '#c31f33', 4], ['#e9c5c9', '#86b5d2', 4],
      ['#f3f0ea', '#e7ccb4', 4], ['#fbfaf7', '#cfcdca', 4], ['#fbfaf7', '#3b393b', 3], ['#e6d3ee', '#cbb9dd', 4],
      ['#fbfaf7', '#d9d6d2', 4], ['#fbfaf7', '#bfbcb8', 4],
    ]
    strips.forEach(([edge, inside, frames], i) => {
      const x = i * 124
      c.fillStyle = edge
      c.fillRect(x, 0, 118, h)
      const fh = (h - 40) / frames
      for (let f = 0; f < frames; f++) clip(c, x + 9, 8 + f * fh, 100, fh - 8, (k, fw, ih) => friends(k, fw, ih, inside, r))
    })
    c.fillStyle = '#f8f6f1'
    c.fillRect(1245, 20, 250, 400)
    for (let f = 0; f < 4; f++) {
      clip(c, 1255 + (f % 2) * 118, 30 + Math.floor(f / 2) * 160, 112, 150, (k, fw, ih) => friends(k, fw, ih, f < 2 ? '#8fa53f' : '#a8c443', r))
    }
    text(c, 'best friends', 1370, 385, 30, '#2d5fa8')
  })

// Cards clipped to the strings of the board.
export const boardCards = {
  grad: () =>
    canvasTexture(240, 340, (c, w, h) => {
      c.fillStyle = '#1f9c94'
      c.fillRect(0, 0, w, h)
      blob(c, w / 2, 165, 44, 48, '#c8323c')
      c.fillStyle = '#c8323c'
      c.fillRect(w / 2 - 44, 165, 88, 48)
      text(c, 'grad', w / 2, 178, 36, '#fff', { font: 'Arial, sans-serif', weight: 'bold' })
      for (const [x, y] of [[50, 70], [180, 90], [60, 265], [190, 285]]) blob(c, x, y, 3, 3, '#dff')
    }),
  sandals: () =>
    canvasTexture(230, 330, (c, w, h) => {
      c.fillStyle = '#eae1cd'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#d9bd8d'
      c.fillRect(26, 55, w - 52, 205)
      blob(c, 80, 155, 28, 72, '#2a5b8c', 0.2)
      blob(c, 152, 155, 28, 72, '#7c4358', -0.1)
      scribble(c, 28, 275, 170, 42, '#4a3d33', 2, seeded(3))
    }),
  fairies: () =>
    canvasTexture(270, 330, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#5fa8d8')
      g.addColorStop(1, '#a9c3e6')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      blob(c, w / 2, 125, 38, 30, '#59a8a0')
      c.fillStyle = '#8a7a5c'
      c.fillRect(w / 2 - 3, 150, 6, 110)
      blob(c, 62, 95, 12, 40, '#efe6f4', 0.4)
      blob(c, 205, 150, 12, 44, '#efe6f4', -0.4)
      blob(c, 58, 50, 11, 11, '#dc6d7c')
      blob(c, 210, 98, 11, 11, '#b7604f')
    }),
  birthday: () =>
    canvasTexture(300, 260, (c, w, h) => {
      c.fillStyle = '#dc8d1f'
      c.fillRect(0, 0, w, h)
      text(c, ['Happy', 'b’day!'], w / 2, 95, 56, '#8f4d0c')
    }),
  headOf: () =>
    canvasTexture(200, 330, (c, w, h) => {
      c.fillStyle = '#26282d'
      c.fillRect(0, 0, w, h)
      text(c, 'HEAD OF', w / 2, 80, 32, '#e9e9e9', { font: 'Arial, sans-serif' })
      scribble(c, 44, 150, 120, 90, '#a5a8ae', 3, seeded(3))
    }),
  kindy: () =>
    canvasTexture(240, 260, (c, w, h) => {
      c.fillStyle = '#d9b98c'
      c.fillRect(0, 0, w, h)
      text(c, ['Kindness', 'is', 'contagious'], w / 2, 70, 42, '#2b211a', { weight: 'bold', gap: 1.4 })
    }),
  photo: (background, count, seed, edge = '#f8f6f1') =>
    canvasTexture(300, 260, (c, w, h) => {
      c.fillStyle = edge
      c.fillRect(0, 0, w, h)
      clip(c, 14, 14, w - 28, h - 52, (k, pw, ph) => friends(k, pw, ph, background, seeded(seed), count))
    }),
  group: () =>
    canvasTexture(420, 330, (c, w, h) => {
      const r = seeded(50)
      c.fillStyle = '#5b6f62'
      c.fillRect(0, 0, w, h)
      for (let row = 0; row < 4; row++) for (let i = 0; i < 11; i++) person(c, 22 + i * 38, 60 + row * 62, 40, { top: r() > 0.9 ? '#e78a9b' : '#e8ecef' })
    }),
}
