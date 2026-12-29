import * as THREE from 'three'
import type { FaceId } from '../../types'
export type FaceTextureOptions = {
  index: number
  id: FaceId
  label: string
  badge: string
  accent: string
  dark: boolean
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

/**
 * Renders a crisp 512x512 optical glass etching texture for one cube face.
 */
export function createFaceTexture({
  index,
  id,
  label,
  badge,
  accent,
  dark
}: FaceTextureOptions): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  ctx.clearRect(0, 0, size, size)

  // Subtle etched inner glass tint
  const grad = ctx.createLinearGradient(0, 0, size, size)
  if (dark) {
    grad.addColorStop(0, 'rgba(255,255,255,0.09)')
    grad.addColorStop(0.5, 'rgba(15,21,32,0.12)')
    grad.addColorStop(1, accent + '24')
  } else {
    grad.addColorStop(0, 'rgba(255,255,255,0.12)')
    grad.addColorStop(0.55, 'rgba(255,255,255,0.04)')
    grad.addColorStop(1, accent + '20')
  }
  drawRoundedRect(ctx, 18, 18, size - 36, size - 36, 36)
  ctx.fillStyle = grad
  ctx.fill()
  ctx.lineWidth = 2.5
  ctx.strokeStyle = dark ? accent + '88' : accent + '99'
  ctx.stroke()

  // 4 corner alignment L-ticks
  ctx.strokeStyle = dark ? 'rgba(241,245,249,0.5)' : 'rgba(22,27,25,0.45)'
  ctx.lineWidth = 2
  const m = 42
  const len = 18
  const corners: Array<[number, number, number, number]> = [
    [m, m, 1, 1],
    [size - m, m, -1, 1],
    [m, size - m, 1, -1],
    [size - m, size - m, -1, -1]
  ]
  corners.forEach(([x, y, dx, dy]) => {
    ctx.beginPath()
    ctx.moveTo(x, y + dy * len)
    ctx.lineTo(x, y)
    ctx.lineTo(x + dx * len, y)
    ctx.stroke()
  })

  // Top-left monospace index
  ctx.font = '600 22px ui-monospace, SFMono-Regular, monospace'
  ctx.fillStyle = dark ? '#e2e8f0' : '#161b19'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(`0${index + 1} / ${id.toUpperCase()}`, 64, 58)

  // Center instrument glyph


  // Bottom title
  ctx.font = '700 42px system-ui, "Microsoft YaHei", sans-serif'
  ctx.fillStyle = dark ? '#f8fafc' : '#161b19'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'bottom'
  ctx.fillText(label, 58, 456)

  // Bottom-right status pill
  ctx.font = '600 18px ui-monospace, SFMono-Regular, monospace'
  const bw = ctx.measureText(badge).width + 28
  const bx = size - 56 - bw
  const by = 414
  drawRoundedRect(ctx, bx, by, bw, 38, 19)
  ctx.fillStyle = dark ? 'rgba(8,11,16,0.72)' : 'rgba(255,255,255,0.88)'
  ctx.fill()
  ctx.lineWidth = 1.8
  ctx.strokeStyle = accent + 'aa'
  ctx.stroke()
  ctx.fillStyle = accent
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(badge, bx + bw / 2, by + 20)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}
