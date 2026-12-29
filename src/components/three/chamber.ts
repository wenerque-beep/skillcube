import * as THREE from 'three'
import {lacquer, group} from './studio'

const hex = (v: string | number) => typeof v === 'number' ? '#' + v.toString(16).padStart(6, '0') : (v.startsWith('#') ? v : '#' + v)
// Saturated, darker upper colors; index 7 is cobalt blue (no white top).
const COLORS = ['#00764c', '#df270c', '#ff7800', '#7fc000', '#0083bf', '#d5004f', '#0047ab', '#df270c', '#00764c', '#d5004f']
const BASE_R = 0.26

interface Body { obj: THREE.Object3D; pos: THREE.Vector3; vel: THREE.Vector3; spin: THREE.Vector3; r: number; hidden: boolean }

export function capsule(parent: THREE.Object3D, color: string | number) {
  const c = hex(color)
  const root = group(parent)
  const top = group(root)
  const bottom = group(root)
  const r = BASE_R, h = 0
  const cap = (mat: THREE.Material, y: number, phi: number) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 20, 0, Math.PI * 2, phi, Math.PI / 2), mat)
    m.position.y = y; m.castShadow = true; return m
  }
  top.add(cap(lacquer(c), h, 0))
  bottom.add(cap(lacquer('#f5f5f5'), h, Math.PI / 2))
  // Seam always visible: tube radius 0.012 at r + 0.003.
  const seam = new THREE.Mesh(new THREE.TorusGeometry(r + 0.003, 0.012, 10, 48), lacquer('#1a1a1a'))
  seam.rotation.x = Math.PI / 2; seam.position.y = h; root.add(seam)
  return {root, top, bottom, r}
}

export function chamber(scene: THREE.Scene, day: boolean) {
  void day
  const center = new THREE.Vector3(0, 0.66, 0)
  const R = 1.05
  const rad = 0.29
  const bodies: Body[] = []
  const holder = new THREE.Group()
  scene.add(holder)

  const hiddenTargets: THREE.Object3D[] = []
  for (let i = 0; i < 10; i++) {
    const c = capsule(holder, COLORS[i])
    const a = (i / 10) * Math.PI * 2
    const b = (i * 1.7) % Math.PI
    const local = new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.cos(a) * 0.7, Math.sin(b) * 0.55)
      .multiplyScalar(0.55)
      .setLength(Math.min(0.55, R - rad - 0.01))
    c.root.rotation.z = Math.PI / 2
    c.root.position.copy(center).add(local)
    // Inside sphere fill uses rad = 0.29; scale the body to match.
    c.root.scale.setScalar(rad / BASE_R)
    const body: Body = {obj: c.root, pos: local.clone(), vel: new THREE.Vector3(), spin: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(2), r: rad, hidden: false}
    bodies.push(body)
    if (i === 7) hiddenTargets.push(c.root)
  }

  let kicked = false
  let released = false
  const g = -9.8
  const sub = 1 / 240
  const tmp = new THREE.Vector3()
  const tmp2 = new THREE.Vector3()

  const visible = (b: Body) => !b.hidden && b.obj.visible

  return (dt: number, kick: boolean, rel: boolean) => {
    if (kick && !kicked) {
      kicked = true
      for (const b of bodies) {
        if (!visible(b)) continue
        const up = 3.2 + Math.random() * 2.6
        b.vel.set((Math.random() - 0.5) * 1.6, up, (Math.random() - 0.5) * 1.6)
      }
    }
    if (!kick) kicked = false
    if (rel && !released) {
      released = true
      for (const o of hiddenTargets) o.visible = false
      for (const b of bodies) if (!b.obj.visible) { b.hidden = true; b.vel.set(0, 0, 0) }
    }
    if (!rel && released) {
      released = false
      // Restore visibility AND hidden flags; reset home y safely at center.
      for (const o of hiddenTargets) o.visible = true
      for (const b of bodies) {
        b.hidden = false
        b.obj.visible = true
        if (b.obj.position.y < center.y) b.obj.position.y = center.y
      }
    }

    const steps = Math.max(1, Math.min(8, Math.round(dt / sub || 1)))
    const h = dt / steps
    for (let s = 0; s < steps; s++) {
      for (const b of bodies) {
        if (!visible(b)) continue
        b.vel.y += g * h
        b.vel.multiplyScalar(1 - 0.4 * h)
        b.pos.addScaledVector(b.vel, h)
        const max = R - b.r
        tmp.copy(b.pos)
        if (tmp.length() > max) {
          tmp.normalize()
          b.pos.copy(tmp).multiplyScalar(max)
          const vn = b.vel.dot(tmp)
          if (vn > 0) b.vel.addScaledVector(tmp, -1.35 * vn)
          b.vel.multiplyScalar(0.86)
        }
      }
      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i]
        if (!visible(a)) continue
        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j]
          if (!visible(b)) continue
          tmp.copy(b.pos).sub(a.pos)
          const dist = tmp.length()
          const min = a.r + b.r
          if (dist < min && dist > 1e-5) {
            tmp.divideScalar(dist)
            const pen = (min - dist) * 0.5
            a.pos.addScaledVector(tmp, -pen)
            b.pos.addScaledVector(tmp, pen)
            tmp2.copy(b.vel).sub(a.vel)
            const vn = tmp2.dot(tmp)
            if (vn < 0) {
              const imp = -1.6 * vn
              a.vel.addScaledVector(tmp, -imp * 0.5)
              b.vel.addScaledVector(tmp, imp * 0.5)
            }
          }
        }
      }
      for (const b of bodies) {
        if (!visible(b)) continue
        b.obj.position.copy(center).add(b.pos)
        b.obj.rotation.x += b.spin.x * h
        b.obj.rotation.y += b.spin.y * h
        b.obj.rotation.z += b.spin.z * h
        if (b.pos.length() > R - b.r) b.pos.setLength(R - b.r)
      }
    }
  }
}
