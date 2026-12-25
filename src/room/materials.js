import * as THREE from 'three'
import { birch, cardboard, curtainFabric, garden, keyboard, linen, marble, stripes, walnut } from './textures/surfaces.js'

// Every colour and surface in the room, in one list.
const std = (color, extras = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...extras })

// Materials whose texture has a real-world size: `metres` is the size of one repeat.
function textured(map, metres, extras = {}) {
  const material = std(0xffffff, { map, ...extras })
  material.userData.metres = metres
  return material
}

const curtainMap = curtainFabric()

export const m = {
  // Room shell
  wall: std(0xe3dac9, { roughness: 0.95 }),
  wallCut: std(0x8d857a, { roughness: 1 }),
  band: std(0xa8957c, { roughness: 0.95 }),
  ceiling: std(0xf3f2ee, { roughness: 1, shadowSide: THREE.DoubleSide }),
  floor: textured(marble(), [2.4, 2.4], { color: 0xe4dfd8, roughness: 0.2 }),
  skirting: std(0xd8d0c3, { roughness: 0.35 }),
  dark: std(0x2a241f, { roughness: 1 }),

  // Wood and lacquer
  walnut: textured(walnut(), [1.3, 0.65], { color: 0xcdbfb4, roughness: 0.55 }),
  walnutDark: textured(walnut(), [1.3, 0.65], { color: 0x75665e, roughness: 0.35 }),
  birch: textured(birch(), [1.0, 0.5], { roughness: 0.5 }),
  oak: textured(birch(), [1.0, 0.5], { color: 0xb9ab7c, roughness: 0.55 }),
  rod: std(0x56291c, { roughness: 0.4 }),
  cream: std(0xefebe0, { roughness: 0.35 }),
  shelfWhite: std(0xeee9df, { roughness: 0.45 }),

  // The unlit closet
  dimWalnut: textured(walnut(), [1.3, 0.65], { color: 0x6b625b, envMapIntensity: 0.3 }),
  dimCream: std(0x9a958a, { envMapIntensity: 0.3 }),
  dimWall: std(0x6b655c, { roughness: 1, envMapIntensity: 0.3 }),

  // Metal, plastic, glass
  chrome: std(0xd5d8dc, { roughness: 0.18, metalness: 1 }),
  steel: std(0xa5a5a4, { roughness: 0.4, metalness: 0.8 }),
  gold: std(0xe0ac3e, { roughness: 0.25, metalness: 0.95 }),
  silver: std(0xd6d6d6, { roughness: 0.25, metalness: 0.95 }),
  black: std(0x17171a, { roughness: 0.45 }),
  blackGloss: std(0x0c0c0f, { roughness: 0.12 }),
  spaceGrey: std(0x55565b, { roughness: 0.4, metalness: 0.6 }),
  white: std(0xf4f3ef, { roughness: 0.3 }),
  porcelain: std(0xfaf9f6, { roughness: 0.12 }),
  acrylic: std(0xffffff, { roughness: 0.1, transparent: true, opacity: 0.35 }),
  tint: std(0xaed6e4, { roughness: 0.2, transparent: true, opacity: 0.55 }),
  keyboard: std(0xffffff, { map: keyboard(), roughness: 0.6 }),
  lime: std(0x32c455, { roughness: 0.5 }),

  // Cloth and paper
  curtain: std(0xd2ccce, { map: curtainMap, roughness: 1, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: curtainMap, emissiveIntensity: 0.02 }),
  curtainGlow: std(0xd2ccce, { map: curtainMap, roughness: 1, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: curtainMap, emissiveIntensity: 0.12 }),
  sheer: std(0xffffff, { map: linen(), roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.8, emissive: 0xfffaf0, emissiveIntensity: 0.38 }),
  stripes: std(0xffffff, { map: stripes(), roughness: 1 }),
  tealCloth: std(0x175057, { roughness: 1 }),
  redCloth: std(0xb80f2c, { roughness: 0.75, side: THREE.DoubleSide }),
  bedding: std(0xefe9dd, { roughness: 1 }),
  blanket: std(0xcfc4b1, { roughness: 1 }),
  paper: std(0xf5f2ea, { roughness: 0.95 }),
  cardboard: std(0xffffff, { map: cardboard(), roughness: 1 }),
  twine: std(0x8d7253, { roughness: 1 }),
  magenta: std(0xc81e72, { roughness: 0.6 }),
  navy: std(0x1b2a49, { roughness: 0.7 }),
  blue: std(0x2c5b93, { roughness: 0.6 }),
  teal: std(0x128c96, { roughness: 0.45 }),
  leaf: std(0x3f7a35, { roughness: 0.45, side: THREE.DoubleSide }),
  stem: std(0x6f8f4a, { roughness: 0.7 }),

  // Things that glow
  garden: new THREE.MeshBasicMaterial({ map: garden() }),
  lamp: std(0xffffff, { emissive: 0xfff3df, emissiveIntensity: 1.6 }),
  fairy: std(0xfff1c4, { emissive: 0xffd98a, emissiveIntensity: 2.5 }),
}

// Plain one-off colours (books, boxes...), shared so they can be merged.
const plain = new Map()
export function color(hex) {
  if (!plain.has(hex)) plain.set(hex, std(hex))
  return plain.get(hex)
}
