import {addOverpaintSegment, tick} from './OverpaintTrailCanvas'

// Used for real meshes as well as the typography attached to them.
export function sling(el:HTMLElement, move:(x:number,y:number,vx:number,vy:number)=>void, tap:()=>void){
  let frame=0, timer=0, held=false, down=false, moved=false
  let x=0,y=0,vx=0,vy=0,startX=0,startY=0,t=0
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const abort=new AbortController(), opts={signal:abort.signal}
  function spring(now:number){
    const dt=Math.min(.026,(now-t)/1000);t=now
    vx+=(-210*x-18*vx)*dt;vy+=(-210*y-18*vy)*dt
    x+=vx*dt;y+=vy*dt
    move(x,y,vx,vy)
    if(!reduced&&Math.hypot(x,y,vx,vy)>.8)frame=requestAnimationFrame(spring)
    else {x=y=vx=vy=0;move(0,0,0,0)}
  }
  el.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    cancelAnimationFrame(frame)
    down=true;held=moved=false;startX=e.clientX-x;startY=e.clientY-y;t=performance.now()
    el.setPointerCapture(e.pointerId)
    timer=window.setTimeout(()=>{held=true;tick(460);el.dataset.grip='on'},180)
  },opts)
  el.addEventListener('pointermove',e=>{
    if(!down||!e.isPrimary)return
    const dx=e.clientX-startX-x,dy=e.clientY-startY-y
    if(!held&&Math.hypot(dx,dy)<7)return
    moved=held=true
    const now=performance.now(),dt=Math.max(.008,(now-t)/1000);t=now
    vx=Math.max(-2400,Math.min(2400,dx/dt));vy=Math.max(-2400,Math.min(2400,dy/dt))
    x+=dx;y+=dy;move(x,y,vx,vy)
    addOverpaintSegment(e.clientX-dx,e.clientY-dy,e.clientX,e.clientY,Math.hypot(vx,vy)/1000)
  },opts)
  const release=(e:PointerEvent)=>{
    if(!down||!e.isPrimary)return
    down=false;clearTimeout(timer);delete el.dataset.grip
    if(!moved&&!held&&e.type==='pointerup')tap()
    if(performance.now()-t>65)vx=vy=0
    t=performance.now();frame=requestAnimationFrame(spring)
  }
  el.addEventListener('pointerup',release,opts);el.addEventListener('pointercancel',release,opts)
  return ()=>{abort.abort();clearTimeout(timer);cancelAnimationFrame(frame)}
}
