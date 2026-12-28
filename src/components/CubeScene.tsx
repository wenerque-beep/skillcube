import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react'
import { faces } from '../data/content'
import type { FaceId, Lang } from '../types'
import FaceArt from './FaceArt'

type Angles = [number, number]
const pose: Record<FaceId, Angles> = {
  skills: [0,0], kits: [0,90], apis: [0,180], digest: [0,-90], playbooks: [90,0], studio: [-90,0]
}
const home: Angles = [-22,-33]
const rotation = ([x,y]: Angles) => 'rotateX(' + x + 'deg) rotateY(' + y + 'deg)'
const clamp = (x: number, max: number) => Math.min(max, Math.max(-max, x))
const nearest = (a: number,b: number) => b + 360 * Math.round((a-b)/360)

function facing([pitch,yaw]: Angles): FaceId {
  const x = pitch*Math.PI/180, y = yaw*Math.PI/180
  const front = Math.cos(x)*Math.cos(y), right = -Math.cos(x)*Math.sin(y)
  const scores = [front,right,-front,-right,-Math.sin(x),Math.sin(x)]
  return faces[scores.indexOf(Math.max(...scores))].id
}
type Drag = {
  pointer: number; id?: FaceId; origin: Angles; x: number; y: number
  last: number; vx: number; vy: number; moved: boolean
}
type Props = {
  lang: Lang; target: FaceId | null; reset: number; reduced: boolean
  onSelect: (id: FaceId) => void; onFace: (id: FaceId) => void; interact: () => void
}

export default function CubeScene({lang,target,reset,reduced,onSelect,onFace,interact}: Props) {
  const cube = useRef<HTMLDivElement>(null)
  const angles = useRef<Angles>(home)
  const frame = useRef(0)
  const drag = useRef<Drag | null>(null)
  const lastReset = useRef(reset)
  const previous = useRef<FaceId | null>(null)

  function render(next: Angles) {
    angles.current = next
    if (cube.current) cube.current.style.transform = rotation(next)
    onFace(facing(next))
  }

  useEffect(() => {
    cancelAnimationFrame(frame.current)
    drag.current = null
    const viewport = cube.current?.closest<HTMLElement>('.viewport')
    if (viewport) delete viewport.dataset.drag
    const resetRequested = lastReset.current !== reset
    lastReset.current = reset
    const closed = previous.current
    previous.current = target
    if (!target && !resetRequested && !closed) return
    const [x,y] = angles.current
    const [a,b] = target ? pose[target].map(n => -n)
      : closed && !resetRequested ? [clamp(-pose[closed][0] || home[0], 62), -pose[closed][1] + home[1]]
      : home
    const end = nearest(y,b)
    if (reduced) { render([a,end]); return }
    const start = performance.now()
    function animate(now: number) {
      const t = Math.min(1, Math.max(0,(now-start)/550))
      const p = 1 - (1-t)**4
      render([x+(a-x)*p, y+(end-y)*p])
      if (t < 1) frame.current = requestAnimationFrame(animate)
    }
    frame.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame.current)
  }, [target,reset,reduced])

  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !e.isPrimary || target) return
    cancelAnimationFrame(frame.current)
    interact()
    const id = (e.target as Element).closest<HTMLElement>('[data-face]')?.dataset.face as FaceId | undefined
    drag.current = { id, pointer:e.pointerId, origin:angles.current, x:e.clientX, y:e.clientY,
      last:e.timeStamp, vx:0, vy:0, moved:false }
    e.currentTarget.setPointerCapture(e.pointerId)
    e.currentTarget.dataset.drag = 'true'
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d || d.pointer !== e.pointerId) return
    const dx = e.clientX-d.x, dy = e.clientY-d.y
    if (!d.moved && Math.hypot(dx,dy) < 6) return
    d.moved = true
    const speed = 125 / (cube.current?.clientWidth || 260)
    const x = clamp(d.origin[0]-dy*speed,90), y = d.origin[1]+dx*speed
    const dt = Math.max(8,e.timeStamp-d.last)
    d.vx = clamp((x-angles.current[0])/dt,.42)
    d.vy = clamp((y-angles.current[1])/dt,.42)
    d.last = e.timeStamp
    render([x,y])
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    delete e.currentTarget.dataset.drag
    const d = drag.current
    if (!d || d.pointer !== e.pointerId) return
    if (e.type === 'pointerup' && !d.moved) move(e)
    drag.current = null
    if (e.type !== 'pointerup') return
    if (!d.moved) { if (d.id) onSelect(d.id); return }
    if (reduced || e.timeStamp-d.last > 75) return
    const [x,y] = angles.current
    const {vx,vy} = d
    const start = performance.now()
    function coast(now: number) {
      const elapsed = Math.max(0,now-start)
      const distance = 135*(1-Math.exp(-elapsed/135))
      render([clamp(x+vx*distance,90), y+vy*distance])
      if (elapsed < 720 && !drag.current) frame.current = requestAnimationFrame(coast)
    }
    frame.current = requestAnimationFrame(coast)
  }

  return <div className="stage" aria-hidden="true">
    <div className="aura"/>
    <div className="floor"/>
    <div className="orbit"><i/><i/><i/></div>
    <div className="viewport" onPointerDown={down} onPointerMove={move}
      onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
      <div className="float">
        <div className="cube" ref={cube} style={{ transform:rotation(home) }}>
          {faces.map((face,i) =>
            <div data-face={face.id} key={face.id} className="plane"
              style={{'--accent':face.accent,transform:rotation(pose[face.id])+' translateZ(calc(var(--side) / 2))'} as CSSProperties}>
              <div className="index">0{i+1}</div><ArrowUpRight className="open-arrow"/>
              <FaceArt face={face} />
              <strong>{face.short[lang]}</strong>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
}
