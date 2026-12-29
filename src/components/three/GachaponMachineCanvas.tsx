import {useEffect,useRef} from 'react'
import * as T from 'three'
import {studio,print} from './studio'
import {machine} from './machine'
import {chamber,capsule} from './chamber'
import {sling} from '../fx/sling'
import {burstOverpaint} from '../fx/OverpaintTrailCanvas'

type Phase='idle'|'cranking'|'dropping'|'dropped'|'opening'|'revealed'
type Rarity='celadon'|'slate'|'amber'|'gold'
interface Props{phase:Phase;remaining:number;streak:number;rarity:Rarity;lang:'en'|'zh';onCrank:()=>void;onCrack:()=>void}
const colors:Record<Rarity,string>={celadon:'#008157',slate:'#2659b5',amber:'#f56600',gold:'#f9b900'}
const DROP_AT=new T.Vector3(.48,-.96,1.26)
const CENTER=new T.Vector3(0,.35,2)

export default function GachaponMachineCanvas(p:Props){
  const ref=useRef<HTMLDivElement>(null)
  const cb=useRef({crank:p.onCrank,crack:p.onCrack})
  cb.current={crank:p.onCrank,crack:p.onCrack}
  const live=useRef(p)
  live.current=p

  useEffect(()=>{
    const host=ref.current
    if(!host)return
    const day=p.lang==='zh'
    const s=studio(host,day,36,7.15,.79,Math.PI/15)
    const parts=machine(s.scene,day)

    let lastPrint=''
    let lastPlaque:T.Mesh|null=null
    const paint=()=>{
      const c=live.current
      const label=c.streak>0?`DAY ${String(c.streak).padStart(2,'0')}`:'DAY 00'
      if(lastPrint===label)return
      if(lastPlaque){
        parts.plaque.remove(lastPlaque)
        lastPlaque.geometry.dispose()
        if(lastPlaque.material instanceof T.Material){
          const m=lastPlaque.material as T.MeshBasicMaterial
          if(m.map)m.map.dispose()
          m.dispose()
        }
        lastPlaque=null
      }
      lastPrint=label
      print(parts.plaque,label,.84,.11,0,0,.04,day?'#0f172a':'#e2e8f0')
      lastPlaque=parts.plaque.children[parts.plaque.children.length-1] as T.Mesh|null
    }
    paint()

    let lastRem=-1
    const setLeds=(rem:number)=>{
      if(rem===lastRem)return
      lastRem=rem
      const on=Math.max(0,Math.min(parts.leds.length,rem))
      parts.leds.forEach((m,i)=>{m.visible=i<on})
    }
    setLeds(p.remaining)

    const updateChamber=chamber(s.scene,day)
    const cap=capsule(s.scene,colors[p.rarity])
    const hero=cap.root
    hero.scale.setScalar(1)
    hero.visible=false
    const start=new T.Vector3(.48,-.55,.6)
    hero.position.copy(start)

    const colorLive=new T.Color(colors[p.rarity])
    const topMesh=cap.top.children[0] as T.Mesh
    const liveMat=topMesh.material as T.MeshPhysicalMaterial
    liveMat.color.copy(colorLive)
    liveMat.roughness=.14
    liveMat.clearcoat=1
    let lastRarity=p.rarity
    const setRarity=()=>{
      const r=live.current.rarity
      if(r===lastRarity)return
      lastRarity=r
      liveMat.color.set(colors[r])
    }

    const raycaster=new T.Raycaster()
    const pointer=new T.Vector2()
    const knobCenter=new T.Vector3()
    const proj=new T.Vector3()
    let drag=false,dragId=-1,lastAngle=0,spin=0,kick=false
    let burst=false,broke=false
    let phaseStart=performance.now(),lastPhase:Phase='idle'
    let tiltX=0,tiltY=0
    const now=()=>performance.now()

    const toNdc=(e:PointerEvent)=>{
      const r=s.dom.getBoundingClientRect()
      pointer.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1)
      return r
    }

    const knobCenterPx=()=>{
      knobCenter.setFromMatrixPosition(parts.knob.matrixWorld)
      proj.copy(knobCenter).project(s.camera)
      const r=s.dom.getBoundingClientRect()
      return {x:r.left+(proj.x*.5+.5)*r.width,y:r.top+(-proj.y*.5+.5)*r.height,r}
    }

    const angleAt=(e:PointerEvent,center:{x:number,y:number})=>Math.atan2(e.clientY-center.y,e.clientX-center.x)

    const triggerCrank=()=>{
      if(live.current.phase==='cranking'||live.current.phase==='dropping'||live.current.phase==='opening')return
      cb.current.crank()
    }

    const heroHit=(e:PointerEvent)=>{
      toNdc(e)
      raycaster.setFromCamera(pointer,s.camera)
      return raycaster.intersectObject(hero,true).length>0
    }

    const onDown=(e:PointerEvent)=>{
      if(!e.isPrimary||e.button!==0)return
      if(live.current.phase==='dropped'){
        if(!heroHit(e)){
          e.stopImmediatePropagation()
          return
        }
      }else if(live.current.phase!=='idle'&&live.current.phase!=='revealed'){
        e.stopImmediatePropagation()
        return
      }
      toNdc(e)
      raycaster.setFromCamera(pointer,s.camera)
      if(!raycaster.intersectObject(parts.knob,true).length)return
      drag=true
      dragId=e.pointerId
      spin=0
      const c=knobCenterPx()
      lastAngle=angleAt(e,c)
      s.dom.setPointerCapture(e.pointerId)
      s.dom.style.cursor='grabbing'
    }

    const onMove=(e:PointerEvent)=>{
      if(!drag||e.pointerId!==dragId)return
      const c=knobCenterPx()
      const a=angleAt(e,c)
      let d=a-lastAngle
      if(d>Math.PI)d-=Math.PI*2
      if(d<-Math.PI)d+=Math.PI*2
      spin+=d
      lastAngle=a
      parts.knob.rotation.z+=d
      if(Math.abs(spin)>Math.PI/2){
        spin=0
        drag=false
        s.dom.style.cursor='grab'
        triggerCrank()
      }
    }

    const onUp=(e:PointerEvent)=>{
      if(!drag||e.pointerId!==dragId)return
      drag=false
      s.dom.style.cursor='grab'
      if(e.type==='pointerup')triggerCrank()
    }

    const hover=(e:PointerEvent)=>{
      if(drag)return
      if(live.current.phase==='dropped'){
        s.dom.style.cursor=heroHit(e)?'grab':'default'
        return
      }
      toNdc(e)
      raycaster.setFromCamera(pointer,s.camera)
      s.dom.style.cursor=raycaster.intersectObject(parts.knob,true).length?'grab':'default'
    }

    s.dom.addEventListener('pointerdown',onDown)
    s.dom.addEventListener('pointermove',onMove)
    s.dom.addEventListener('pointerup',onUp)
    s.dom.addEventListener('pointercancel',onUp)
    s.dom.addEventListener('pointermove',hover)

    let offSling:(()=>void)|null=null
    const bindSling=()=>{
      if(offSling)return
      offSling=sling(s.dom,(x,y,vx,vy)=>{
        tiltX=Math.max(-.6,Math.min(.6,vx/2600))
        tiltY=Math.max(-.6,Math.min(.6,vy/2600))
        const stretch=Math.min(.25,Math.hypot(vx,vy)/6000)
        const h=s.dom.clientHeight||1
        hero.rotation.z=x*.008
        hero.position.set(DROP_AT.x+x*(4/h),DROP_AT.y-y*(4/h),DROP_AT.z)
        hero.scale.set(1+stretch,1-Math.min(.2,stretch*.8),1)
      },()=>{
        if(!broke&&live.current.phase==='dropped'){broke=true;cb.current.crack()}
      })
    }
    const unbindSling=()=>{if(offSling){offSling();offSling=null}}

    const reset=()=>{
      kick=false
      burst=false
      broke=false
      tiltX=tiltY=0
      spin=0
      unbindSling()
      hero.visible=false
      hero.position.copy(start)
      hero.scale.setScalar(1)
      hero.rotation.set(0,0,0)
      parts.flap.rotation.x=0
      parts.knob.rotation.z=0
      cap.top.position.set(0,0,0)
      cap.bottom.position.set(0,0,0)
      cap.top.rotation.y=0
      cap.bottom.rotation.y=0
    }

    s.run((_time,dt)=>{
      const ph=live.current.phase
      const entered=ph!==lastPhase
      if(entered){
        if(ph==='revealed'&&lastPhase==='opening'&&!burst){
          burst=true
          const r=s.dom.getBoundingClientRect()
          burstOverpaint(r.left+r.width/2,r.top+r.height/2)
        }
        lastPhase=ph
        phaseStart=now()
        if(ph==='cranking'){kick=true}
        else if(ph==='idle'||ph==='revealed'){reset()}
      }
      const t=now()-phaseStart
      setRarity()
      updateChamber(dt,kick,hero.visible)
      paint()
      setLeds(live.current.remaining)

      if(ph==='cranking'){
        const k=Math.min(1,t/650)
        parts.knob.rotation.z=k*Math.PI*2
      }
      if(ph==='dropping'){
        const k=Math.min(1,t/400),e=k*k
        hero.visible=true
        if(entered){
          hero.position.copy(start)
          hero.scale.setScalar(1)
          hero.rotation.set(0,0,0)
        }
        hero.position.lerpVectors(start,DROP_AT,e)
        hero.rotation.x=e*Math.PI*2
        parts.flap.rotation.x=-1.35*Math.sin(Math.PI*k)
        parts.knob.rotation.z=Math.PI*2
      }
      if(ph==='dropped'){
        hero.visible=true
        if(entered){
          hero.rotation.x=0
          hero.position.copy(DROP_AT)
          hero.scale.setScalar(1)
        }
        parts.flap.rotation.x=0
        parts.knob.rotation.z=Math.PI*2
        bindSling()
      }
      if(ph==='opening'){
        unbindSling()
        const k=Math.min(1,t/420)
        const e=k*k*(3-2*k)
        hero.visible=true
        if(entered){
          hero.position.copy(DROP_AT)
          hero.scale.setScalar(1)
          hero.rotation.set(0,0,0)
        }
        hero.position.lerpVectors(DROP_AT,CENTER,e)
        hero.scale.setScalar(1+e)
        hero.rotation.y=e*Math.PI*2
        const lift=e*.25
        cap.top.position.set(0,lift,0)
        cap.bottom.position.set(0,-lift,0)
        cap.top.rotation.y=e*T.MathUtils.degToRad(24)
        cap.bottom.rotation.y=-e*T.MathUtils.degToRad(24)
        parts.flap.rotation.x=0
        parts.knob.rotation.z=Math.PI*2
        if(!burst&&(t>=300||k>=1)){
          burst=true
          const r=s.dom.getBoundingClientRect()
          burstOverpaint(r.left+r.width/2,r.top+r.height/2)
        }
      }
      if(ph==='revealed'||ph==='idle'){
        unbindSling()
        hero.visible=false
        parts.flap.rotation.x=0
      }
      if(tiltX||tiltY){
        hero.rotation.x+=tiltX*.002
        hero.rotation.z+=tiltY*.002
        tiltX*=.9
        tiltY*=.9
      }
    })

    return ()=>{
      unbindSling()
      s.dom.removeEventListener('pointerdown',onDown)
      s.dom.removeEventListener('pointermove',onMove)
      s.dom.removeEventListener('pointermove',hover)
      s.dom.removeEventListener('pointerup',onUp)
      s.dom.removeEventListener('pointercancel',onUp)
      s.dom.style.cursor=''
      s.dispose()
    }
  },[p.lang])

  return <div ref={ref} className="gacha-host" style={{width:'100%',height:'100%'}}/>
}
