import {useEffect,useRef} from 'react'
import * as T from 'three'
import gsap from 'gsap'
import {studio,mesh,group,light,metal,glass,enamel,cyl,ring,box,texture,tau} from './studio'
import {engrave} from './foil'
import type {ApiProviderEntry,Lang} from '../../types'

const FONT_SPECS=['900 120px Orbitron','400 120px Anton','400 120px Bungee','400 120px "Black Ops One"','400 120px "ZCOOL QingKe HuangYou"']

function strip(entry:ApiProviderEntry,day:boolean,number:number,slots:number){
  const map=texture(1440,480,c=>{
    c.scale(1.2,1.2)
    engrave(c,entry,day,number,slots)
  })
  map.anisotropy=8
  return {map,material:new T.MeshBasicMaterial({map,toneMapped:false})}
}
function bentPanel(arc:number){
  const shape=new T.PlaneGeometry(3.15,1,1,30)
  const p=shape.attributes.position
  for(let i=0;i<p.count;i++){
    const a=p.getY(i)*arc
    p.setXYZ(i,p.getX(i),1.24*Math.sin(a),1.24*Math.cos(a))
  }
  shape.computeVertexNormals();return shape
}
function glintTexture(){
  return texture(512,96,c=>{
    c.clearRect(0,0,512,96)
    const g=c.createLinearGradient(0,0,512,0)
    g.addColorStop(0,'rgba(255,255,255,0)')
    g.addColorStop(.32,'rgba(190,230,255,.06)')
    g.addColorStop(.47,'rgba(255,255,255,.5)')
    g.addColorStop(.5,'rgba(255,255,255,.85)')
    g.addColorStop(.53,'rgba(255,255,255,.5)')
    g.addColorStop(.68,'rgba(190,230,255,.06)')
    g.addColorStop(1,'rgba(255,255,255,0)')
    c.fillStyle=g;c.fillRect(0,0,512,96)
    const v=c.createLinearGradient(0,0,0,96)
    v.addColorStop(0,'rgba(0,0,0,1)')
    v.addColorStop(.5,'rgba(0,0,0,0)')
    v.addColorStop(1,'rgba(0,0,0,1)')
    c.globalCompositeOperation='destination-out'
    c.fillStyle=v;c.fillRect(0,0,512,96)
  })
}
function scanTexture(){
  return texture(256,8,c=>{
    const g=c.createLinearGradient(0,0,256,0)
    g.addColorStop(0,'rgba(255,255,255,0)')
    g.addColorStop(.5,'rgba(200,240,255,.35)')
    g.addColorStop(1,'rgba(255,255,255,0)')
    c.fillStyle=g;c.fillRect(0,0,256,8)
  })
}
type Props={lang:Lang;items:ApiProviderEntry[];turn:number;dragging:boolean}
export default function TransparentDrumCanvas({lang,items,turn,dragging}:Props){
  const ref=useRef<HTMLDivElement>(null)
  const rotor=useRef<T.Group|null>(null)
  const slots=items.length<6?items.length*2:items.length
  useEffect(()=>{
    const day=lang==='zh', s=studio(ref.current!,day,34,5.85,1.72)
    const body=group(s.scene), spin=group(body)
    rotor.current=spin
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    const silver=metal('#c2cbcf'),alloy=metal(day?'#8f9e99':'#525e6c'), carbon=enamel('#141c26')
    const brightSilver=new T.MeshPhysicalMaterial({color:'#758695',metalness:1,roughness:.34,clearcoat:.4,clearcoatRoughness:.18,anisotropy:.85,anisotropyRotation:Math.PI/2,envMapIntensity:.84})
    const gunmetal=new T.MeshPhysicalMaterial({color:'#1b2027',metalness:.95,roughness:.42,clearcoat:.15,anisotropy:.6,envMapIntensity:1.05})
    const copper=new T.MeshPhysicalMaterial({color:'#b0683a',metalness:1,roughness:.26,clearcoat:.3,anisotropy:.5,envMapIntensity:1.5})
    const ink=light(day?'#e0452c':'#a3e635'),teal=light(day?'#166956':'#22d3ee')
    const ringMat=light(day?'#e0452c':'#fb923c')
    const axis=(node:T.Object3D)=>{node.rotation.z=Math.PI/2}
    const core=cyl(spin,carbon,1.22,3.38)
    axis(core);core.castShadow=true
    const shape=bentPanel(tau/slots*.975)
    const overShape=bentPanel(tau/slots*.975)
    overShape.scale(1,1.324/1.24,1.324/1.24)
    const labels=items.map((e,i)=>strip(e,day,i,slots))
    const overprints:T.MeshBasicMaterial[]=[]
    for(let i=0;i<slots;i++){
      const idx=i%items.length
      const o=labels[idx].material.clone() as T.MeshBasicMaterial
      o.transparent=true;o.depthWrite=false;o.opacity=.94
      overprints.push(o)
    }
    const overPanels:T.Mesh[]=[]
    for(let i=0;i<slots;i++){
      const idx=i%items.length
      const panel=mesh(spin,shape,labels[idx].material)
      panel.rotation.x=-i*tau/slots
      const over=mesh(spin,overShape,overprints[i])
      over.rotation.x=-i*tau/slots
      overPanels.push(over)
    }
    const shield=mesh(body,new T.CylinderGeometry(1.32,1.32,3.43,128,1,true),glass())
    axis(shield)
    const glint=glintTexture()
    const scan=scanTexture()
    const glintMat=new T.MeshBasicMaterial({map:glint,transparent:true,opacity:.3,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide})
    const scanMat=new T.MeshBasicMaterial({map:scan,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide})
    const glintPanel=mesh(body,new T.CylinderGeometry(1.335,1.335,3.1,96,1,true),glintMat)
    axis(glintPanel)
    const scanPanel=mesh(body,new T.CylinderGeometry(1.34,1.34,.34,96,1,true),scanMat)
    axis(scanPanel)
    for(const sign of [-1,1]){
      const end=group(body,sign*1.86,0,0)
      end.rotation.z=-Math.PI/2
      mesh(end,new T.CylinderGeometry(1.36,1.36,.14,128),gunmetal,0,0,0)
      mesh(end,new T.CylinderGeometry(1.24,1.24,.03,128),gunmetal,0,sign*.09,0)
      mesh(end,new T.CylinderGeometry(1.3,1.3,.05,128),brightSilver,0,sign*.125,0)
      mesh(end,new T.CylinderGeometry(1.276,1.276,.022,128),ringMat,0,sign*.155,0)
      mesh(end,new T.CylinderGeometry(1.28,1.28,.055,128),copper,0,sign*.19,0)
      mesh(end,new T.CylinderGeometry(1.2,1.2,.02,128),ringMat,0,sign*.225,0)
      mesh(end,new T.CylinderGeometry(1.16,1.16,.09,128),gunmetal,0,sign*.27,0)
      mesh(body,new T.CylinderGeometry(1.33,1.33,.17,128),silver,sign*1.725,0,0).rotation.z=Math.PI/2
      for(const x of [1.62,1.72,2.12,2.24]){
        const r=ring(body,silver,x>2?1.31:1.32,.014,sign*x)
        r.rotation.y=Math.PI/2
      }
      mesh(body,new T.CylinderGeometry(1.298,1.298,.106,96),gunmetal,sign*2.17,0,0).rotation.z=Math.PI/2
      box(body,carbon,.37,.25,.13,sign*1.95,0,1.395)
      for(const d of [-1,1])box(body,ringMat,.135,.031,.03,sign*1.92,.038*d,1.477,.01).rotation.z=d*sign*.55
      for(const d of [-1,1]){
        box(body,teal,.24,.018,.02,sign*1.45,d*.476,1.29)
        box(body,teal,.018,.13,.02,sign*1.56,d*.417,1.29)
      }
    }
    const ribCount=96
    const ticks=new T.InstancedMesh(new T.BoxGeometry(.064,.017,.015),silver,ribCount*2)
    const ticksMajor=new T.InstancedMesh(new T.BoxGeometry(.14,.017,.015),ink,24*2)
    const ribs=new T.InstancedMesh(new T.BoxGeometry(.096,.038,.026),alloy,ribCount*2)
    ticks.instanceMatrix.setUsage(T.DynamicDrawUsage)
    ticksMajor.instanceMatrix.setUsage(T.DynamicDrawUsage)
    ribs.instanceMatrix.setUsage(T.DynamicDrawUsage)
    const m=new T.Matrix4(),q=new T.Quaternion(),pos=new T.Vector3(),scale=new T.Vector3(1,1,1),e=new T.Euler()
    let ti=0,tm=0,ri=0
    for(const sign of [-1,1]){
      for(let i=0;i<ribCount;i++){
        const a=tau*i/ribCount
        e.set(-a,0,0);q.setFromEuler(e)
        pos.set(sign*1.87,1.39*Math.sin(a),1.39*Math.cos(a))
        m.compose(pos,q,scale)
        if(i%6===0){ticksMajor.setMatrixAt(tm++,m)}else{ticks.setMatrixAt(ti++,m)}
        pos.set(sign*2.17,1.306*Math.sin(a),1.306*Math.cos(a))
        m.compose(pos,q,scale)
        ribs.setMatrixAt(ri++,m)
      }
    }
    ticks.count=ti;ticksMajor.count=tm;ribs.count=ri
    ticks.instanceMatrix.needsUpdate=true;ticksMajor.instanceMatrix.needsUpdate=true;ribs.instanceMatrix.needsUpdate=true
    spin.add(ticks,ticksMajor,ribs)
    let alive=true
    const rerender=()=>{
      for(let i=0;i<labels.length;i++){
        const canvas=labels[i].map.image as HTMLCanvasElement
        const c=canvas.getContext('2d')!
        c.setTransform(1.2,0,0,1.2,0,0)
        c.clearRect(0,0,1200,400)
        engrave(c,items[i],day,i,slots)
        labels[i].map.needsUpdate=true
      }
      for(const o of overprints){if(o.map)o.map.needsUpdate=true}
      glint.needsUpdate=true;scan.needsUpdate=true
    }
    if('fonts' in document){
      const specs=day?FONT_SPECS:FONT_SPECS.slice(0,4)
      Promise.all(specs.map(f=>document.fonts.load(f,items.map(e=>e.name[day?'zh':'en']).join(''))))
        .then(()=>{if(!alive||s.signal.aborted)return;rerender()})
        .catch(()=>{})
    }
    s.run((time)=>{
      if(s.signal.aborted)return
      body.rotation.y=reduced?0:Math.sin(time*.00045)*.045
      const base=spin.rotation.x
      for(let i=0;i<overPanels.length;i++){
        const angle=base+overPanels[i].rotation.x
        const fade=Math.max(0,Math.cos(angle))
        const falloff=fade*fade
        overprints[i].opacity=.94*(.4+.6*falloff)
      }
      if(!reduced){
        const g=((time*.00016)%1+1)%1
        glintPanel.rotation.y=(g-.5)*Math.PI*1.6
        glintMat.opacity=.22+.12*Math.sin(time*.0009)
        scanPanel.position.x=((time*.0002)%1-.5)*3.0
        scanMat.opacity=.1+.06*Math.abs(Math.sin(time*.0012))
      }
    })
    return ()=>{alive=false;gsap.killTweensOf(spin.rotation);s.dispose()}
  },[lang,items,slots])
  useEffect(()=>{
    if(!rotor.current)return
    const rotation=rotor.current.rotation
    gsap.to(rotation,{x:turn*tau/slots,duration:dragging||matchMedia('(prefers-reduced-motion: reduce)').matches?0:.28,ease:'back.out(1.15)',overwrite:true})
  },[turn,dragging,slots])
  return <div className="drum-host" ref={ref}/>
}
