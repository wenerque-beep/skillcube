import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { FaceId } from '../types'

export type StudioContext = {
  renderer: THREE.WebGLRenderer
  envTarget: THREE.WebGLRenderTarget
  dispose: () => void
}

/**
 * Creates a transparent high-DPI WebGL renderer with an offline procedural RoomEnvironment.
 * Zero external HDRI/CDN dependencies.
 */
export function createStudioRenderer(container: HTMLElement, exposure = 1.1): StudioContext {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(container.clientWidth || 320, container.clientHeight || 320)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = exposure
  renderer.setClearColor(0x000000, 0)

  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const envTarget = pmrem.fromScene(room, 0.04)
  room.dispose()
  pmrem.dispose()

  container.innerHTML = ''
  container.appendChild(renderer.domElement)

  return {
    renderer,
    envTarget,
    dispose: () => {
      envTarget.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }
}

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

function drawInstrumentGlyph(
  ctx: CanvasRenderingContext2D,
  id: FaceId,
  accent: string,
  dark: boolean
) {
  ctx.save()
  ctx.strokeStyle = accent
  ctx.fillStyle = accent
  ctx.lineWidth = 4.5
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  const softFill = dark ? accent + '26' : accent + '1c'

  if (id === 'packs') {
    // Steam shelf + module flow nodes
    drawRoundedRect(ctx, 136, 152, 240, 74, 16)
    ctx.fillStyle = softFill
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(166, 189)
    ctx.lineTo(256, 189)
    ctx.stroke()
    ctx.fillStyle = accent
    ctx.beginPath()
    ctx.arc(294, 189, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(338, 189, 10, 0, Math.PI * 2)
    ctx.stroke()
    drawRoundedRect(ctx, 136, 246, 112, 104, 16)
    ctx.fillStyle = softFill
    ctx.fill()
    ctx.stroke()
    drawRoundedRect(ctx, 264, 246, 112, 104, 16)
    ctx.fill()
    ctx.stroke()
  } else if (id === 'kits') {
    // 3D software box with spine
    ctx.fillStyle = softFill
    ctx.beginPath()
    ctx.moveTo(192, 154)
    ctx.lineTo(334, 138)
    ctx.lineTo(334, 340)
    ctx.lineTo(192, 362)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(156, 170)
    ctx.lineTo(192, 154)
    ctx.lineTo(192, 362)
    ctx.lineTo(156, 350)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(264, 250, 32, 0, Math.PI * 2)
    ctx.stroke()
  } else if (id === 'apis') {
    // Cylindrical drum + ruler ticks + center viewfinder
    ctx.fillStyle = softFill
    ctx.beginPath()
    ctx.ellipse(256, 164, 96, 24, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(160, 164)
    ctx.lineTo(160, 332)
    ctx.ellipse(256, 332, 96, 24, 0, Math.PI, 0, true)
    ctx.lineTo(352, 164)
    ctx.stroke()
    drawRoundedRect(ctx, 168, 224, 176, 56, 12)
    ctx.fillStyle = dark ? '#080b1088' : '#ffffffaa'
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(196, 252)
    ctx.lineTo(298, 252)
    ctx.stroke()
    ctx.fillStyle = accent
    ctx.beginPath()
    ctx.arc(320, 252, 7, 0, Math.PI * 2)
    ctx.fill()
  } else if (id === 'digest') {
    // Twin-ring desk calendar
    drawRoundedRect(ctx, 152, 168, 208, 190, 20)
    ctx.fillStyle = softFill
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(152, 218)
    ctx.lineTo(360, 218)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(208, 168, 12, 0, Math.PI * 2)
    ctx.arc(304, 168, 12, 0, Math.PI * 2)
    ctx.stroke()
    ctx.font = '700 84px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = accent
    ctx.fillText('28', 256, 294)
  } else if (id === 'playbooks') {
    // Index folder drawer + CLI prompt
    ctx.fillStyle = softFill
    ctx.beginPath()
    ctx.moveTo(142, 198)
    ctx.lineTo(222, 198)
    ctx.lineTo(240, 166)
    ctx.lineTo(292, 166)
    ctx.lineTo(310, 198)
    ctx.lineTo(370, 198)
    ctx.lineTo(370, 344)
    ctx.lineTo(142, 344)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    drawRoundedRect(ctx, 174, 232, 164, 48, 10)
    ctx.fillStyle = dark ? '#080b10aa' : '#ffffffaa'
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(194, 248)
    ctx.lineTo(208, 256)
    ctx.lineTo(194, 264)
    ctx.moveTo(220, 264)
    ctx.lineTo(260, 264)
    ctx.stroke()
  } else {
    // Gallery mat frame + corner rivets
    drawRoundedRect(ctx, 146, 158, 220, 196, 18)
    ctx.fillStyle = softFill
    ctx.fill()
    ctx.stroke()
    drawRoundedRect(ctx, 182, 194, 148, 124, 10)
    ctx.stroke()
    const pts = [
      [164, 176],
      [348, 176],
      [164, 336],
      [348, 336]
    ]
    pts.forEach(([px, py]) => {
      ctx.beginPath()
      ctx.arc(px, py, 5, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.beginPath()
    ctx.moveTo(208, 290)
    ctx.lineTo(242, 246)
    ctx.lineTo(270, 276)
    ctx.lineTo(294, 252)
    ctx.lineTo(312, 290)
    ctx.stroke()
  }

  ctx.restore()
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
    grad.addColorStop(0, 'rgba(255,255,255,0.68)')
    grad.addColorStop(0.55, 'rgba(255,255,255,0.22)')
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
  drawInstrumentGlyph(ctx, id, accent, dark)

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
