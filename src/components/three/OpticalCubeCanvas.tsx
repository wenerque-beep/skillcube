import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import {studio,metal,glass,light,group as makeGroup,box,ring,cyl,mesh,tau} from './studio'
import {addOverpaintSegment,tick as clickSound} from '../fx/OverpaintTrailCanvas'
import { apiTracks, creatorPlatforms, faces, packs, playbooks, studio as studioData } from '../../data/content'
import {createFaceTexture} from './etching'
import type { FaceId, Lang } from '../../types'
import '../cube.css'

type Angles = [number, number]
const pose: Record<FaceId, Angles> = {
  packs: [0, 0],
  kits: [0, -Math.PI / 2],
  apis: [0, Math.PI],
  digest: [0, Math.PI / 2],
  playbooks: [Math.PI / 2, 0],
  studio: [-Math.PI / 2, 0]
}
const home: Angles = [0.46, -0.64]
const clamp = (x: number, max: number) => Math.min(max, Math.max(-max, x))
const nearestAngle = (cur: number, target: number) =>
  target + Math.PI * 2 * Math.round((cur - target) / (Math.PI * 2))

const faceTransforms: Array<{ pos: [number, number, number]; rot: [number, number, number] }> = [
  { pos: [0, 0, 1.158], rot: [0, 0, 0] }, // packs (front)
  { pos: [1.158, 0, 0], rot: [0, Math.PI / 2, 0] }, // kits (right)
  { pos: [0, 0, -1.158], rot: [0, Math.PI, 0] }, // apis (back)
  { pos: [-1.158, 0, 0], rot: [0, -Math.PI / 2, 0] }, // digest (left)
  { pos: [0, 1.158, 0], rot: [-Math.PI / 2, 0, 0] }, // playbooks (top)
  { pos: [0, -1.158, 0], rot: [Math.PI / 2, 0, 0] } // studio (bottom)
]

function getMeasures(lang: Lang) {
  const totalApis =
    apiTracks[lang].text.length + apiTracks[lang].image.length + apiTracks[lang].video.length
  return lang === 'zh'
    ? [
        `${packs.items.length} 可用 · ${packs.roadmap.length} 规划`,
        '2 原创盒',
        `3 轨 ${totalApis} 家`,
        '每日 1 期',
        `${creatorPlatforms.length} 平台自检`,
        `${studioData.samples.length} 件样板`
      ]
    : [
        `${packs.items.length} LIVE`,
        '2 KITS',
        `3 TRACKS · ${totalApis}`,
        'DAILY',
        `${playbooks.length} GUIDES`,
        `${studioData.samples.length} SAMPLES`
      ]
}

function getFacingFace(rx: number, ry: number): FaceId {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'XYZ'))
  const dirs: Array<[FaceId, THREE.Vector3]> = [
    ['packs', new THREE.Vector3(0, 0, 1)],
    ['kits', new THREE.Vector3(1, 0, 0)],
    ['apis', new THREE.Vector3(0, 0, -1)],
    ['digest', new THREE.Vector3(-1, 0, 0)],
    ['playbooks', new THREE.Vector3(0, 1, 0)],
    ['studio', new THREE.Vector3(0, -1, 0)]
  ]
  let best: FaceId = 'packs'
  let maxZ = -Infinity
  for (const [id, v] of dirs) {
    v.applyQuaternion(q)
    if (v.z > maxZ) {
      maxZ = v.z
      best = id
    }
  }
  return best
}

type Props = {
  lang: Lang
  target: FaceId | null
  reset: number
  reduced: boolean
  onSelect: (id: FaceId) => void
  onFace: (id: FaceId) => void
  interact: () => void
}

export default function OpticalCubeCanvas({
  lang,
  target,
  reset,
  reduced,
  onSelect,
  onFace,
  interact
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const onSelectRef = useRef(onSelect)
  const onFaceRef = useRef(onFace)
  const interactRef = useRef(interact)
  onSelectRef.current = onSelect
  onFaceRef.current = onFace
  interactRef.current = interact

  const stateRef = useRef({
    rx: home[0],
    ry: home[1],
    vx: 0,
    vy: 0,
    targetRx: null as number | null,
    targetRy: null as number | null,
    pendingSelect: null as FaceId | null,
    hoveredId: null as FaceId | null,
    dragging: false,
    moved: false,
    pointerX: 0,
    pointerY: 0,
    lastInteract: performance.now(),
    reduced
  })
  stateRef.current.reduced = reduced

  const lastResetRef = useRef(reset)

  useEffect(() => {
    const container = hostRef.current
    if (!container) return

    const day=lang==='zh'
    const stg=studio(container,day,35,6.45,1)
    const {camera,scene,dom}=stg
    const group=makeGroup(scene)
    const alloy=metal(day?'#98a9a1':'#394254')
    const panel=metal(day?'#e5e3d7':'#1a2639')
    const lens=glass()
    const shades=day?['#166956','#e0452c','#17719a','#a23e35','#925304','#17664f']:['#22d3ee','#a3e635','#ff982b','#f43f5e','#ab96ff','#ffe87c']
    const measures=getMeasures(lang)
    const faceMeshes=faces.map((face,i)=>{
      const m=new THREE.MeshBasicMaterial({map:createFaceTexture({index:i,id:face.id,label:face.label[lang],badge:measures[i],accent:shades[i],dark:!day}),transparent:true,depthWrite:false,toneMapped:false})
      const surface=mesh(group,new THREE.PlaneGeometry(2.17,2.17),m)
      const tf=faceTransforms[i]
      surface.position.set(...tf.pos);surface.rotation.set(...tf.rot)
      surface.userData={faceId:face.id,basePos:surface.position.clone()}
      const ink=light(shades[i])
      box(surface,lens,2.19,2.19,.17,0,0,-.1,.083).castShadow=true
      box(surface,panel,2,2,.09,0,0,-.5,.04)
      const tray=makeGroup(surface,0,0,-.34)
      for(const a of [-1,1])for(const b of [-1,1]){
        const bolt=cyl(tray,alloy,.048,.08,a*.82,b*.82);bolt.rotation.x=Math.PI/2
        box(tray,ink,.055,.012,.01,a*.82,b*.82,.046)
      }
      for(let n=0;n<16;n++)box(tray,n%4?alloy:ink,.023,n%4?.046:.09,.02,-.72+n*.095,-.55,0)
      if(i===0){
        for(let n=-1;n<=1;n++){
          box(tray,alloy,1.12,.23,.23,0,n*.29,0)
          box(tray,ink,.62,.043,.03,-.13,n*.29,.12)
          ring(tray,ink,.048,.018,.38,n*.29,.12)
        }
      }else if(i===1){
        for(let n=0;n<3;n++)for(let j=0;j<3;j++)box(tray,n===j?ink:alloy,.29,.29,.26,(n-1)*.34,(j-1)*.34,0,.05)
      }else if(i===2){
        for(let j=0;j<3;j++){cyl(tray,j===1?ink:alloy,.45,.24,0,(j-1)*.31,-.22)}
      }else if(i===3){
        box(tray,alloy,1,.8,.11)
        for(let n=-1;n<=1;n++)ring(tray,ink,.12,.03,n*.32,.4,.07).rotation.y=1
        for(let j=0;j<8;j++)box(tray,ink,.12,.12,.02,(j%4-1.5)*.2,Math.floor(j/4)*.22-.18,.07)
      }else if(i===4){
        box(tray,alloy,1.2,.78,.19)
        box(tray,ink,.65,.08,.03,-.1,.05,.1)
        box(tray,ink,.15,.25,.04,.35,.05,.1)
        for(let n=0;n<4;n++)box(tray,ink,.17,.1,.12,n*.27-.4,.4,0)
      }else{
        for(let j=0;j<12;j++){const rotor=makeGroup(tray);rotor.rotation.z=j*tau/12;box(rotor,ink,.07,.19,.15,0,.46,0)}
        ring(tray,alloy,.28,.09)
      }
      return surface
    })
    const tag=container.parentElement!.querySelector('output')!
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()

    function pickFace(clientX: number, clientY: number): FaceId | null {
      const rect = dom.getBoundingClientRect()
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(ndc, camera)
      const hits = raycaster.intersectObjects(faceMeshes, false)
      return (hits[0]?.object.userData.faceId as FaceId | undefined) ?? null
    }


    dom.style.cursor = 'grab'

    const onDown = (e: globalThis.PointerEvent) => {
      if (e.button !== 0 || !e.isPrimary) return
      const st = stateRef.current
      st.dragging = true
      st.moved = false
      st.pointerX = e.clientX
      st.pointerY = e.clientY
      st.vx = 0
      st.vy = 0
      st.targetRx = null
      st.targetRy = null
      st.pendingSelect = null
      st.lastInteract = performance.now()
      dom.setPointerCapture(e.pointerId)
      dom.style.cursor = 'grabbing'
    }

    const onMove = (e: globalThis.PointerEvent) => {
      const st = stateRef.current
      if (!st.dragging) {
        st.hoveredId = pickFace(e.clientX, e.clientY)
        dom.style.cursor = st.hoveredId ? 'pointer' : 'grab'
        return
      }
      const dx = e.clientX - st.pointerX
      const dy = e.clientY - st.pointerY
      if (!st.moved && Math.hypot(dx, dy) > 5) {
        st.moved = true
        interactRef.current()
      }
      if(Math.hypot(dx,dy)>8&&!st.reduced)addOverpaintSegment(st.pointerX,st.pointerY,e.clientX,e.clientY,Math.hypot(dx,dy)/12)
      st.pointerX = e.clientX
      st.pointerY = e.clientY
      const sens = 0.0082
      st.ry += dx * sens
      st.rx = clamp(st.rx + dy * sens, Math.PI / 2)
      st.vy = dx * sens
      st.vx = dy * sens
      st.lastInteract = performance.now()
    }

    const onUp = (e: globalThis.PointerEvent) => {
      const st = stateRef.current
      if (!st.dragging) return
      st.dragging = false
      dom.style.cursor = 'grab'
      if (!st.moved && e.type==="pointerup") {
        const hit = pickFace(e.clientX, e.clientY)
        if (hit) {
          const [tx, ty] = pose[hit]
          st.targetRx = tx
          st.targetRy = nearestAngle(st.ry, ty)
          clickSound();st.pendingSelect = hit
        }
      }
      st.lastInteract = performance.now()
    }

    const onWheel = (e: globalThis.WheelEvent) => {
      e.preventDefault()
      const st = stateRef.current
      st.targetRx = null
      st.targetRy = null
      st.pendingSelect = null
      st.ry += (e.deltaX || e.deltaY * 0.6) * 0.0035
      st.rx = clamp(st.rx + e.deltaY * 0.0018, Math.PI / 2)
      st.lastInteract = performance.now()
      interactRef.current()
    }

    dom.addEventListener('pointerdown', onDown)
    dom.addEventListener('pointermove', onMove)
    dom.addEventListener('pointerup', onUp)
    dom.addEventListener('pointercancel', onUp)
    dom.addEventListener('wheel', onWheel, { passive: false })

    dom.addEventListener('pointerleave',()=>{stateRef.current.hoveredId=null},{signal:stg.signal})
    let lastFace: FaceId = 'packs'
    stg.run((now,dt)=>{
      const st = stateRef.current

      if (st.targetRx !== null && st.targetRy !== null) {
        const k = st.reduced ? 1 : 1-Math.exp(-11*dt)
        st.rx += (st.targetRx - st.rx) * k
        st.ry += (st.targetRy - st.ry) * k
        if (Math.hypot(st.targetRx - st.rx, st.targetRy - st.ry) < 0.008) {
          st.rx = st.targetRx
          st.ry = st.targetRy
          st.targetRx = null
          st.targetRy = null
          if (st.pendingSelect) {
            const id = st.pendingSelect
            st.pendingSelect = null
            onSelectRef.current(id)
          }
        }
      } else if (!st.dragging) {
        if (!st.reduced && (Math.abs(st.vx) > 0.0005 || Math.abs(st.vy) > 0.0005)) {
          st.ry += st.vy
          st.rx = clamp(st.rx + st.vx, Math.PI / 2)
          st.vx *= 0.92
          st.vy *= 0.92
        } else if (!st.reduced && now - st.lastInteract > 1800) {
          if(!st.hoveredId&&!target)st.ry += dt*.075
        }
      }

      // Hover face gentle outward extrusion
      faceMeshes.forEach(mesh => {
        const base = mesh.userData.basePos as THREE.Vector3
        const mult = mesh.userData.faceId === st.hoveredId && !st.dragging ? 1 + .16/1.158 : 1.0
        const tx = base.x * mult
        const ty = base.y * mult
        const tz = base.z * mult
        mesh.position.x += (tx - mesh.position.x) * 0.18
        mesh.position.y += (ty - mesh.position.y) * 0.18
        mesh.position.z += (tz - mesh.position.z) * 0.18
      })

      // Idle breathing float + inner core counter-rotation
      const floatY = st.reduced ? 0 : Math.sin(now * 0.0016) * 0.08
      group.position.y = floatY
      group.rotation.set(st.rx, st.ry, 0)
      const label=faces.find(f=>f.id===st.hoveredId)
      tag.hidden=!label||st.dragging
      if(label)tag.textContent=label.label[lang]+' ↗'
      const currentFace = getFacingFace(st.rx, st.ry)
      if (currentFace !== lastFace) {
        lastFace = currentFace
        onFaceRef.current(currentFace)
      }

    })
    return stg.dispose
  }, [lang])
  // Sync external arrow/reset target requests
  useEffect(() => {
    const isReset = lastResetRef.current !== reset
    lastResetRef.current = reset
    const st = stateRef.current
    if (isReset) {
      st.targetRx = home[0]
      st.targetRy = nearestAngle(st.ry, home[1])
      st.pendingSelect = null
    } else if (target) {
      const [tx, ty] = pose[target]
      st.targetRx = tx
      st.targetRy = nearestAngle(st.ry, ty)
      st.pendingSelect = null
    }
  }, [target, reset])

  return (
    <div className="stage" aria-hidden="true">
      <div className="viewport viewport-webgl" ref={hostRef} /><output hidden/>
    </div>
  )
}
