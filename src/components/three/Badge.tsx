import {useEffect,useRef} from 'react'
import * as T from 'three'
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js'
import {getBrandIcon} from '../../lib/brandIcons'
import {foil} from './foil'
import {studio,group,mesh,metal,lacquer} from './studio'

export default function Badge({id,day}:{id:string;day:boolean}){
  const host=useRef<HTMLDivElement>(null)

  useEffect(()=>{
    const el=host.current
    if(!el)return

    // Abort/cleanup: everything registered here is released on unmount or id/day change.
    const s=studio(el,day,34,6.7,1,0)
    const signal=s.signal
    let disposed=false

    const palette=foil(id,day)
    const motionQuery=window.matchMedia('(prefers-reduced-motion: reduce)')
    let reduced=motionQuery.matches
    const onMotionChange=()=>{reduced=motionQuery.matches}
    motionQuery.addEventListener('change',onMotionChange,{signal})

    // ---- brand mark geometry (existing extrusion pipeline) ----
    const logo=group(s.scene)
    const svg='<svg xmlns="http://www.w3.org/2000/svg"><path d="'+getBrandIcon(id).path+'"/></svg>'
    const shapes=new SVGLoader().parse(svg).paths.flatMap(p=>SVGLoader.createShapes(p))

    const extrudeOpts:T.ExtrudeGeometryOptions={
      depth:2,
      bevelEnabled:true,
      bevelSegments:5,
      bevelSize:.15,
      bevelThickness:.24,
      curveSegments:24,
    }
    const geom=new T.ExtrudeGeometry(shapes,extrudeOpts)
    geom.center()
    geom.computeVertexNormals()
    geom.computeBoundingSphere()

    // Material array: [cap (front/back face 0), sidewall (face 1)].
    const sideMetal=metal(day?'#cfd3da':'#8e97a4')
    const capMat=new T.MeshPhysicalMaterial({
      color:palette.accent,
      metalness:.42,
      roughness:.3,
      clearcoat:1,
      clearcoatRoughness:.08,
      envMapIntensity:1.35,
      emissive:new T.Color(palette.accent),
      emissiveIntensity:.06,
    })

    const model:T.Mesh = new T.Mesh(geom,[capMat,sideMetal])
    logo.add(model)
    model.castShadow=true
    model.receiveShadow=false
    const radiusScale=1.62/Math.max(1,geom.boundingSphere!.radius)
    model.scale.setScalar(radiusScale)
    model.rotation.x=Math.PI

    // ---- deep contrasting back layer (gives the mark its own solid silhouette) ----
    const backMat=lacquer(day?'#0b1220':'#05070d')
    backMat.roughness=.4
    backMat.clearcoat=.6
    const back=model.clone()
    back.material=backMat
    back.scale.multiplyScalar(.985)
    back.position.z=-.085
    back.castShadow=true
    logo.add(back)

    // ---- controlled chromatic offset (subtle, additive foil fringe) ----
    const chromaGroup=group(logo)
    const chromaOffsets=[-.028,.028]
    const chromaColors=[palette.accent,palette.shine]
    for(let i=0;i<2;i++){
      const c=capMat.clone() as T.MeshPhysicalMaterial
      c.color=new T.Color(chromaColors[i])
      c.emissive=new T.Color(chromaColors[i])
      c.emissiveIntensity=.22
      c.transparent=true
      c.opacity=.34
      c.depthWrite=false
      const ghost=model.clone()
      ghost.material=c
      ghost.position.x=chromaOffsets[i]*radiusScale*0.6
      ghost.scale.multiplyScalar(1.004)
      ghost.castShadow=false
      chromaGroup.add(ghost)
    }

    // ---- machined, partially interrupted orbital arcs + satellite studs ----
    const orbit=group(logo)
    orbit.rotation.x=.38
    orbit.rotation.z=.12
    const arcMat=metal(day?'#dadfe6':'#9aa7b5')
    arcMat.roughness=.2
    arcMat.envMapIntensity=1.7

    const arcRadius=1.66
    const arcTube=.026
    const gaps=[[.06*Math.PI,.24*Math.PI],[1.02*Math.PI,1.28*Math.PI]]
    const segments=6
    const arcs:Array<T.Mesh> = []
    for(let i=0;i<segments;i++){
      const a0=(i/segments)*Math.PI*2
      const a1=((i+1)/segments)*Math.PI*2
      // Skip interrupted spans so the ring reads as machined, not a flat plate.
      if(gaps.some(([g0,g1])=>a0<g1&&a1>g0))continue
      const crv=new T.TorusGeometry(arcRadius,arcTube,8,40,Math.PI*2/segments*.92)
      // orient each partial torus to its slot
      const m=mesh(orbit,crv,arcMat)
      m.rotation.z=a0+Math.PI*.02
      m.position.z=-.32
      m.castShadow=true
      arcs.push(m)
    }

    // small satellite studs echoing the rotary scale
    const studMat=metal(day?'#f1eee4':'#d7dbe2')
    studMat.roughness=.15
    studMat.envMapIntensity=1.9
    const studGeo=new T.SphereGeometry(.052,16,12)
    const studs:Array<T.Mesh> = []
    const studAngles=[Math.PI*.42,Math.PI*.68,Math.PI*1.44,Math.PI*1.62,Math.PI*.9,Math.PI*2.0]
    for(const a of studAngles){
      const st=mesh(orbit,studGeo,studMat,Math.cos(a)*arcRadius,Math.sin(a)*arcRadius,-.32)
      st.castShadow=true
      studs.push(st)
    }

    // ---- pointer tilt ----
    const pointer={x:0,y:0,tx:0,ty:0}
    const onPointer=(e:PointerEvent)=>{
      const r=el.getBoundingClientRect()
      if(!r.width||!r.height)return
      pointer.tx=((e.clientX-r.left)/r.width-.5)*2
      pointer.ty=((e.clientY-r.top)/r.height-.5)*2
    }
    const onLeave=()=>{pointer.tx=0;pointer.ty=0}
    window.addEventListener('pointermove',onPointer,{signal,passive:true})
    el.addEventListener('pointerleave',onLeave,{signal})

    // ---- animation loop ----
    s.run((time,dt)=>{
      if(disposed)return
      const t=time*.001
      const ease=Math.min(1,dt*4.5)
      pointer.x+=(pointer.tx-pointer.x)*ease
      pointer.y+=(pointer.ty-pointer.y)*ease

      const breath=reduced?0:Math.sin(t*.9)*.035
      logo.position.y=breath
      logo.position.x=reduced?0:Math.sin(t*.6)*.012

      const baseX=-.22
      const baseY=.2
      const baseZ=-.18
      const tiltX=reduced?0:pointer.y*.28
      const tiltY=baseY+(reduced?0:pointer.x*.34)
      const tiltZ=reduced?0:pointer.x*.06
      logo.rotation.x=baseX+tiltX
      logo.rotation.y=tiltY
      logo.rotation.z=baseZ+tiltZ

      // orbital drift + breathing highlight studs
      orbit.rotation.z=(reduced?.12:.12+Math.sin(t*.35)*.09)
      orbit.rotation.x=.38+(reduced?0:Math.sin(t*.27)*.05)
      for(let i=0;i<studs.length;i++){
        const st=studs[i]
        const pulse=reduced?1:1+Math.sin(t*2+i)*.12
        st.scale.setScalar(pulse)
      }

      // enamel shimmer
      capMat.emissiveIntensity=(reduced?.05:.05+Math.sin(t*1.6)*.03)
    })

    return ()=>{
      disposed=true
      try{motionQuery.removeEventListener('change',onMotionChange)}catch{}
      window.removeEventListener('pointermove',onPointer)
      el.removeEventListener('pointerleave',onLeave)
      s.dispose()
    }
  },[id,day])

  return <div ref={host} className="brand-3d"/>
}
