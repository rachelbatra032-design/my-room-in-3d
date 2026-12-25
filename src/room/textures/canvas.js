import * as THREE from 'three'

// Paints a texture in code: paint(ctx, width, height).
export function canvasTexture(width, height, paint, wrap = THREE.ClampToEdgeWrapping) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d'), width, height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.wrapS = texture.wrapT = wrap
  return texture
}
