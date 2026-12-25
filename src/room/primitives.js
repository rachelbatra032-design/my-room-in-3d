import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { color } from './materials.js'

// Small helpers so every piece of furniture is built from the same blocks.
// Colours can be a material from materials.js or a plain hex number.

const asMaterial = (c) => (typeof c === 'number' ? color(c) : c)

export function mesh(geometry, material, x = 0, y = 0, z = 0) {
  const result = new THREE.Mesh(geometry, asMaterial(material))
  result.position.set(x, y, z)
  result.castShadow = true
  result.receiveShadow = true
  return result
}

// Maps a texture at real-world scale, with the grain running along one axis.
function mapInMetres(geometry, [along, across], grain) {
  const p = geometry.attributes.position
  const n = geometry.attributes.normal
  const uv = geometry.attributes.uv
  const v = new THREE.Vector3()
  const others = { x: ['y', 'z'], y: ['x', 'z'], z: ['x', 'y'] }
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(n, i)
    const ax = Math.abs(v.x)
    const ay = Math.abs(v.y)
    const az = Math.abs(v.z)
    const facing = ax > ay && ax > az ? 'x' : ay > az ? 'y' : 'z'
    v.fromBufferAttribute(p, i)
    let u = grain
    let w = others[grain].find((axis) => axis !== facing)
    if (facing === grain) [u, w] = others[grain]
    uv.setXY(i, v[u] / along + 0.37, v[w] / across + 0.21)
  }
}

export function box(w, h, d, material, x = 0, y = 0, z = 0, { r = 0.004, grain } = {}) {
  const least = Math.min(w, h, d)
  const geometry =
    r > 0 && least > 0.012
      ? new RoundedBoxGeometry(w, h, d, r > 0.012 ? 4 : 1, Math.min(r, least * 0.45))
      : new THREE.BoxGeometry(w, h, d)
  const surface = asMaterial(material)
  if (surface.userData.metres) {
    grain ??= w >= h && w >= d ? 'x' : h >= d ? 'y' : 'z'
    mapInMetres(geometry, surface.userData.metres, grain)
  }
  return mesh(geometry, surface, x, y, z)
}

// Like box(), but you give the two opposite corners.
export function span(x0, x1, y0, y1, z0, z1, material, options) {
  return box(x1 - x0, y1 - y0, z1 - z0, material, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, options)
}

export function cyl(rTop, rBottom, h, material, x = 0, y = 0, z = 0, segments = 20) {
  return mesh(new THREE.CylinderGeometry(rTop, rBottom, h, segments), material, x, y, z)
}

export function ball(r, material, x = 0, y = 0, z = 0) {
  return mesh(new THREE.SphereGeometry(r, 18, 12), material, x, y, z)
}

// A bent wire or pipe through the given [x, y, z] points.
export function tube(points, r, material, segments = 24) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  return mesh(new THREE.TubeGeometry(curve, segments, r, 7), material)
}

// A round object from its outline: [[radius, height], ...] from bottom to top.
export function lathe(outline, material, x = 0, y = 0, z = 0, segments = 28) {
  const points = outline.map(([r, h]) => new THREE.Vector2(r, h))
  return mesh(new THREE.LatheGeometry(points, segments), material, x, y, z)
}

// A flat picture facing +z.
export function picture(w, h, texture, x = 0, y = 0, z = 0, extras = {}) {
  const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.8, ...extras })
  const result = mesh(new THREE.PlaneGeometry(w, h), material, x, y, z)
  result.castShadow = false
  return result
}

// Joins all meshes that share a material, so hundreds of parts draw as a few.
// Anything under an object with userData.keep stays separate.
export function mergeByMaterial(group) {
  group.updateMatrixWorld(true)
  const inverse = group.matrixWorld.clone().invert()
  const buckets = new Map()
  const collect = (object) => {
    if (object.userData.keep) return
    if (object.isMesh) {
      const key = `${object.material.uuid}|${object.castShadow}|${object.receiveShadow}`
      if (!buckets.has(key)) buckets.set(key, [])
      buckets.get(key).push(object)
    }
    object.children.forEach(collect)
  }
  group.children.forEach(collect)

  for (const parts of buckets.values()) {
    const geometries = parts.map((part) => {
      const g = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone()
      for (const name of Object.keys(g.attributes)) {
        if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
      }
      g.clearGroups()
      return g.applyMatrix4(inverse.clone().multiply(part.matrixWorld))
    })
    const merged = new THREE.Mesh(mergeGeometries(geometries), parts[0].material)
    merged.castShadow = parts[0].castShadow
    merged.receiveShadow = parts[0].receiveShadow
    parts.forEach((part) => part.removeFromParent())
    group.add(merged)
  }
  return group
}
