import * as T from 'three'
import {box, cyl, enamel, glass, group, lacquer, light, mesh, metal, print, ring, tau, texture} from './studio'

type ColorLike = string | number
type Opts = { color?: ColorLike; metalness?: number; roughness?: number; clearcoat?: number; clearcoatRoughness?: number; envMapIntensity?: number; transmission?: number; ior?: number; thickness?: number; transparent?: boolean; opacity?: number; depthWrite?: boolean; toneMapped?: boolean; emissive?: ColorLike; emissiveIntensity?: number; side?: T.Side; map?: T.Texture | null }

const hex = (value: ColorLike): string => {
  if (typeof value === 'number') return '#' + value.toString(16).padStart(6, '0')
  return value.startsWith('#') ? value : '#' + value
}
const std = (color?: ColorLike, o: Opts = {}) => new T.MeshStandardMaterial({color: color === undefined ? undefined : hex(color), metalness: o.metalness ?? 0.2, roughness: o.roughness ?? 0.4, ...o})
const phys = (color?: ColorLike, o: Opts = {}) => new T.MeshPhysicalMaterial({color: color === undefined ? undefined : hex(color), metalness: o.metalness ?? 0.4, roughness: o.roughness ?? 0.25, clearcoat: o.clearcoat ?? 0.8, clearcoatRoughness: o.clearcoatRoughness ?? 0.08, transmission: o.transmission ?? 0, ior: o.ior ?? 1.5, thickness: o.thickness ?? 0.2, envMapIntensity: o.envMapIntensity ?? 1, transparent: o.transparent ?? false, opacity: o.opacity ?? 1, depthWrite: o.depthWrite ?? true, ...o})

const horizontalRing = (parent: T.Object3D, material: T.Material, radius: number, tube: number, x = 0, y = 0, z = 0) => {
  const row = ring(parent, material, radius, tube, x, y, z)
  row.rotation.x = Math.PI / 2
  return row
}

export function machine(scene: T.Scene, day: boolean) {
  const steel = metal(hybrid(day ? 0xcfd5db : 0x9fb2c2))
  const darkSteel = metal(0x3a424b)
  const trim = metal(day ? 0xd7b56b : 0x6fe6ff)
  const brightSteel = metal(day ? 0xf4f7fa : 0xd9e8f2)
  const bodyMat = enamel(day ? 0x1f8a6b : 0x14263d)
  const panelMat = enamel(day ? 0x2aa283 : 0x1b3a5c)
  const inset = lacquer(day ? 0x0f3f33 : 0x0a1624)
  const rubber = std(0x0b0e11, {roughness: 0.9, metalness: 0.05})
  const ventMat = std(0x0c1417, {roughness: 0.65, metalness: 0.35})
  const cream = std(day ? 0xf6f2e8 : 0xcbd5e1, {roughness: 0.55, metalness: 0.25})

  const root = group(scene)

  const housing = group(root, 0, -0.82, 0)
  box(housing, bodyMat, 2.2, 1.42, 1.5, 0, 0, 0, 0.09)
  box(housing, panelMat, 1.92, 1.02, 0.06, 0, 0.05, 0.755, 0.05)

  box(housing, darkSteel, 2.32, 0.14, 1.6, 0, -0.68, 0, 0.04)
  for (const x of [-1, 1]) for (const z of [-0.7, 0.7]) {
    const bolt = mesh(housing, new T.CylinderGeometry(0.055, 0.055, 0.06, 24), steel, x, -0.585, z)
    bolt.rotation.x = Math.PI / 2
  }

  for (const y of [-0.42, 0.62]) {
    box(housing, trim, 1.98, 0.035, 0.045, 0, y, 0.77, 0.015)
    box(housing, steel, 2.14, 0.02, 0.04, 0, y + (y > 0 ? 0.06 : -0.06), 0.78, 0.01)
  }

  for (let i = 0; i < 7; i++) box(housing, ventMat, 0.09, 0.34, 0.02, -0.62 + i * 0.18, -0.28, 0.79, 0.01)
  for (const x of [-0.92, 0.92]) {
    const pin = cyl(housing, steel, 0.055, 0.05, x, 0.58, 0.79)
    pin.rotation.x = Math.PI / 2
  }

  const glassGroup = group(root, 0, 0.66, 0)
  const sphereMat = glass()
  sphereMat.transparent = true
  sphereMat.opacity = 0.32
  sphereMat.depthWrite = false
  mesh(glassGroup, new T.SphereGeometry(1.05, 64, 48), sphereMat)

  const lining = mesh(glassGroup, new T.SphereGeometry(1.046, 48, 32, 0, tau, Math.PI / 2, Math.PI / 2), new T.MeshBasicMaterial({color: day ? '#7ab5a4' : '#102839', side: T.BackSide, toneMapped: false}))
  lining.renderOrder = -1

  cyl(glassGroup, steel, 0.72, 0.12, 0, -1.0, 0)
  horizontalRing(glassGroup, trim, 0.72, 0.035, 0, -0.94, 0)
  cyl(glassGroup, darkSteel, 0.82, 0.1, 0, -1.1, 0)
  for (const s of [-1, 1]) {
    const arc = mesh(glassGroup, new T.TorusGeometry(1.06, 0.008, 6, 60, Math.PI * 0.55), light(hybrid(day ? 0xffffff : 0x90f5ff)), 0, 0, 0)
    arc.rotation.set(0.5, s * 0.7, s * 0.9)
  }

  const collar = group(glassGroup, 0, -1.06, 0)
  cyl(collar, darkSteel, 0.86, 0.08, 0, 0.06, 0)
  horizontalRing(collar, steel, 0.86, 0.022, 0, 0.1, 0)

  box(root, darkSteel, 1.9, 0.58, 0.06, 0, -0.52, 0.775, 0.03)

  const knobBar = group(root, -0.5, -0.65, 0.88)
  const bar = box(knobBar, steel, 0.56, 0.10, 0.08, 0, 0, 0.16, 0.012)
  box(knobBar, inset, 0.84, 0.022, 0.022, 0, 0, 0.076, 0.006)
  box(knobBar, cream, 0.5, 0.012, 0.01, 0, 0.036, 0.045, 0.005)
  cyl(knobBar, steel, 0.26, 0.1, 0, 0, 0).rotation.x = Math.PI / 2
  cyl(knobBar, trim, 0.21, 0.06, 0, 0, 0.05).rotation.x = Math.PI / 2
  cyl(knobBar, metal(0x18202a), 0.16, 0.08, 0, 0, 0.08).rotation.x = Math.PI / 2
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * tau
    const t = mesh(knobBar, new T.BoxGeometry(0.02, 0.06, 0.02), steel, Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.06)
    t.rotation.z = a
  }

  box(root, rubber, 0.56, 0.34, 0.06, 0.48, -0.52, 0.79, 0.01)
  const flap = group(root, 0.48, -0.45, 0.85)
  cyl(flap, steel, 0.035, 0.62, 0, 0, 0).rotation.z = Math.PI / 2
  const flapMat = phys(day ? 0x9fe8d2 : 0x4fd1e0, {transmission: 0.82, ior: 1.45, thickness: 0.12, roughness: 0.15, clearcoat: 1, metalness: 0, transparent: true, opacity: 0.72})
  box(flap, flapMat, 0.52, 0.34, 0.035, 0, -0.2, 0, 0.03)
  box(flap, steel, 0.52, 0.05, 0.05, 0, -0.39, 0.01, 0.015)

  const tray = group(root, 0, -1.22, 1.05)
  box(tray, darkSteel, 0.82, 0.06, 0.72, 0.48, 0.02, 0.2, 0.03)
  for (const x of [0.07, 0.89]) box(tray, darkSteel, 0.06, 0.26, 0.72, x, 0.15, 0.2, 0.03)
  box(tray, steel, 0.82, 0.05, 0.06, 0.48, 0.03, 0.57, 0.02)
  box(tray, trim, 0.8, 0.02, 0.02, 0.48, 0.09, 0.56, 0.01)

  const serial = print(tray, '03', 0.26, 0.12, 0.18, 0.055, 0.462, hybrid(day ? 0x3a5c50 : 0x8fb8c8))
  serial.rotation.x = -Math.PI / 2
  const arrow = mesh(tray, new T.ConeGeometry(0.045, 0.11, 3), brightSteel, 0.78, 0.058, 0.47)
  arrow.rotation.set(-Math.PI / 2, 0, 0)
  for (const x of [0.07, 0.89]) for (const z of [0.2]) {
    const screw = mesh(tray, new T.CylinderGeometry(0.018, 0.018, 0.015, 12), brightSteel, x, 0.285, z)
    screw.rotation.x = Math.PI / 2
  }

  const leds: T.Mesh[] = []
  const lampColors: ColorLike[] = day ? ['#ffe08a', '#7dffb0', '#ff7a7a'] : ['#ffe9a8', '#67f7ff', '#ff8a9c']
  for (let i = 0; i < 3; i++) {
    const x = -0.32 + i * 0.32
    const m = mesh(root, new T.SphereGeometry(0.07, 20, 16), light(hex(lampColors[i])), x, -0.28, 0.82)
    horizontalRing(root, steel, 0.085, 0.018, x, -0.28, 0.815)
    leds.push(m)
  }

  const plaque = group(root, -0.55, -1.08, 0.84)
  plaque.scale.setScalar(0.62)
  const plaqueMat = phys(day ? 0xe7f7ef : 0xbfe9f7, {transmission: 0.9, ior: 1.45, thickness: 0.05, roughness: 0.08, clearcoat: 1, metalness: 0, transparent: true, opacity: 0.35, depthWrite: false})
  box(plaque, plaqueMat, 1.1, 0.2, 0.02, 0, 0, 0, 0.01)
  box(plaque, steel, 1.16, 0.03, 0.012, 0, 0.1, 0.01, 0.006)
  box(plaque, steel, 1.16, 0.03, 0.012, 0, -0.1, 0.01, 0.006)

  const topCap = group(glassGroup, 0, 0.9, 0)
  cyl(topCap, steel, 0.54, 0.12, 0, 0.0, 0)
  horizontalRing(topCap, trim, 0.54, 0.03, 0, 0.06, 0)
  cyl(topCap, darkSteel, 0.6, 0.1, 0, 0.1, 0)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * tau
    const fastener = mesh(topCap, new T.CylinderGeometry(0.026, 0.026, 0.035, 16), brightSteel, Math.cos(a) * 0.5, 0.085, Math.sin(a) * 0.5)
    fastener.rotation.x = Math.PI / 2
  }
  const valve = group(topCap, 0, 0.17, 0)
  cyl(valve, darkSteel, 0.2, 0.08, 0, 0, 0)
  cyl(valve, brightSteel, 0.11, 0.14, 0, 0.1, 0)
  horizontalRing(valve, steel, 0.15, 0.022, 0, 0.06, 0)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * tau
    const rib = box(valve, darkSteel, 0.05, 0.11, 0.035, Math.cos(a) * 0.12, 0.13, Math.sin(a) * 0.12, 0.008)
    rib.rotation.y = -a
  }
  const wheel = horizontalRing(valve, trim, 0.17, 0.026, 0, 0.22, 0)
  wheel.name = 'valveWheel'

  void texture

  return {knob: knobBar, knobBar, bar, flap, leds, plaque, topCap, glassGroup, root}
}

function hybrid(v: number): string { return '#' + v.toString(16).padStart(6, '0') }
