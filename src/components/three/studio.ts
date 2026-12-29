import * as T from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export const tau=Math.PI*2
export const metal=(color:T.ColorRepresentation)=>new T.MeshPhysicalMaterial({color,metalness:.86,roughness:.28,clearcoat:.35,envMapIntensity:1.3})
export const lacquer=(color:T.ColorRepresentation)=>new T.MeshPhysicalMaterial({color,roughness:.14,clearcoat:1})
export const enamel=(color:T.ColorRepresentation)=>new T.MeshStandardMaterial({color,metalness:.32,roughness:.38})
export const glass=()=>new T.MeshPhysicalMaterial({transmission:.92,ior:1.48,thickness:.65,roughness:.06,metalness:0,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:.34})
export const light=(color:T.ColorRepresentation)=>new T.MeshBasicMaterial({color,toneMapped:false})
export function mesh(parent:T.Object3D,geo:T.BufferGeometry,mat:T.Material,x=0,y=0,z=0){
  const o=new T.Mesh(geo,mat)
  o.position.set(x,y,z);parent.add(o);return o
}
export function group(parent:T.Object3D,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
export const box=(p:T.Object3D,m:T.Material,w:number,h:number,d:number,x=0,y=0,z=0,r=.03)=>
  mesh(p,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z)
export const cyl=(p:T.Object3D,m:T.Material,r:number,h:number,x=0,y=0,z=0)=>
  mesh(p,new T.CylinderGeometry(r,r,h,80),m,x,y,z)
export const ring=(p:T.Object3D,m:T.Material,r:number,t:number,x=0,y=0,z=0)=>
  mesh(p,new T.TorusGeometry(r,t,10,88),m,x,y,z)
export function texture(w:number,h:number,paint:(ctx:CanvasRenderingContext2D)=>void){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h;paint(canvas.getContext('2d')!)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
export function print(p:T.Object3D,label:string,w:number,h:number,x:number,y:number,z:number,color:string){
  const map=texture(512,96,c=>{c.fillStyle=color;c.font='bold 76px monospace';c.textAlign='center';c.fillText(label,256,73,508)})
  return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,toneMapped:false,depthWrite:false}),x,y,z)
}
export function studio(host:HTMLElement,day:boolean,fov:number,distance:number,minAspect=1,tilt=0){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=day?1.1:1.26
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.transmissionResolutionScale=1
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(fov,1,.1,60)
  const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
  const env=pmrem.fromScene(room,.04);scene.environment=env.texture
  room.dispose();pmrem.dispose()
  scene.environmentIntensity=.63
  const key=new T.DirectionalLight(day?0xfff9ee:0xe0f2fe,day?2.5:2.9)
  const fill=new T.DirectionalLight(day?0xe5f3ee:0x818cf8,day?1.15:.95)
  const rim=new T.DirectionalLight(day?0xffffff:0x22d3ee,day?1.9:2.6)
  key.position.set(4.5,6.2,5.5);fill.position.set(-5,2,4);rim.position.set(0,4,-5.5)
  key.castShadow=true;key.shadow.bias=-.0004;key.shadow.mapSize.set(1024,1024)
  scene.add(key,fill,rim)
  const ground=mesh(scene,new T.PlaneGeometry(13,10),new T.ShadowMaterial({opacity:day?.16:.42}),0,-1.65)
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true
  const dom=renderer.domElement
  host.appendChild(dom)
  const resize=()=>{
    const w=host.clientWidth||1,h=host.clientHeight||1
    camera.aspect=w/h
    const d=distance*Math.max(1,minAspect/camera.aspect)
    camera.position.set(0,d*Math.sin(tilt),d*Math.cos(tilt));camera.lookAt(0,0,0)
    camera.updateProjectionMatrix();renderer.setSize(w,h,false)
  }
  resize()
  const observer=new ResizeObserver(resize);observer.observe(host)
  const abort=new AbortController()
  const lost=()=>host.dispatchEvent(new Event('stagefailed',{bubbles:true}))
  dom.addEventListener('webglcontextlost',lost,{signal:abort.signal})
  let frame=0,last=0
  function run(update:(time:number,dt:number)=>void){
    const loop=(time:number)=>{
      frame=requestAnimationFrame(loop)
      if(document.hidden||(!host.closest('dialog')&&document.querySelector('dialog[open]')))return
      const dt=Math.min(.05,(time-last)/1000);last=time
      update(time,dt)
      renderer.render(scene,camera)
      if(!dom.dataset.live)dom.dataset.live='true'
    }
    frame=requestAnimationFrame(loop)
  }
  function dispose(){
    cancelAnimationFrame(frame);abort.abort();observer.disconnect()
    const materials=new Set<T.Material>()
    scene.traverse(obj=>{
      if(obj instanceof T.InstancedMesh)obj.dispose()
      if(obj instanceof T.Mesh || obj instanceof T.Line || obj instanceof T.InstancedMesh){
        obj.geometry.dispose()
        for(const m of [obj.material].flat())materials.add(m)
      }
    })
    materials.forEach(m=>{if('map' in m&&m.map instanceof T.Texture)m.map.dispose();m.dispose()})
    key.shadow.dispose();env.dispose();renderer.dispose();dom.remove()
  }
  return {scene,camera,renderer,run,dispose,dom,signal:abort.signal}
}
