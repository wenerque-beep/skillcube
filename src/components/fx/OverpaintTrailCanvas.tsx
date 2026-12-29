import {useEffect,useRef} from 'react'

type Stroke = {x:number;y:number;a:number;b:number;speed:number;burst?:boolean}
const send=(detail:Stroke)=>window.dispatchEvent(new CustomEvent('ink',{detail}))
export function addOverpaintSegment(a:number,b:number,x:number,y:number,speed:number){send({x,y,a,b,speed})}
export function burstOverpaint(x:number,y:number){send({x,y,a:x,b:y,speed:2,burst:true})}

let context: AudioContext | undefined
let silent=false
try {silent=localStorage.getItem('sc.muted')==='1'}catch{/* session only */}
export function mute(value=silent){silent=value;try{localStorage.setItem('sc.muted',value?'1':'0')}catch{/* optional */}return value}
export function tick(pitch=650,delay=0){
  if(silent || !window.AudioContext)return
  try{
    const c=context??=new AudioContext()
    if(c.state==='suspended')void c.resume()
    const osc=c.createOscillator(),env=c.createGain(),t=c.currentTime+delay
    osc.type='triangle'
    osc.frequency.setValueAtTime(pitch,t)
    osc.frequency.exponentialRampToValueAtTime(90,t+.044)
    env.gain.setValueAtTime(.075,t)
    env.gain.exponentialRampToValueAtTime(.0001,t+.056)
    osc.connect(env).connect(c.destination)
    osc.start(t);osc.stop(t+.06)
  }catch{/* audio is optional */}
}

export default function OverpaintTrailCanvas({modal=false}:{modal?:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const el=canvas.current!, c=el.getContext('2d')
    if(!c)return
    const dots:{x:number;y:number;vx:number;vy:number;r:number;ink:string;life:number}[]=[]
    let frame=0,linger=0,previous=0
    function resize(){
      const d=Math.min(1.5,devicePixelRatio)
      el.width=innerWidth*d;el.height=innerHeight*d
      c!.setTransform(d,0,0,d,0,0)
    }
    resize()
    const rand=Math.random
    function draw(t:number){
      const dt=Math.min(2.5,(t-previous)/16.67||1);previous=t
      c!.globalCompositeOperation='destination-out'
      c!.globalAlpha=1-.86**dt
      c!.fillRect(0,0,innerWidth,innerHeight)
      c!.globalCompositeOperation='source-over'
      for(let i=dots.length-1;i>=0;i--){
        const d=dots[i]
        d.x+=dt*d.vx;d.y+=dt*d.vy;d.vy+=.24*dt;d.life-=dt
        if(d.life<=0){dots.splice(i,1);continue}
        c!.globalAlpha=Math.min(1,d.life/10);c!.fillStyle=d.ink
        c!.beginPath();c!.ellipse(d.x,d.y,d.r,d.r*.6,Math.atan2(d.vy,d.vx),0,7);c!.fill()
      }
      c!.globalAlpha=1
      if(dots.length||t<linger) frame=requestAnimationFrame(draw)
      else {c!.clearRect(0,0,innerWidth,innerHeight);frame=0}
    }
    function paint(e:Event){
      if(modal!==!!document.querySelector('dialog[open]')||matchMedia('(prefers-reduced-motion: reduce)').matches)return
      const {a,b,x,y,speed,burst}=(e as CustomEvent<Stroke>).detail
      const colors=document.documentElement.lang==='en'?['#22d3ee','#a3e635','#f43f5e']:['#e0452c','#166956','#df8b26']
      const w=Math.min(64,9+speed*14),len=Math.hypot(y-b,x-a)||1
      const nx=(y-b)/len,ny=(a-x)/len
      function brush(ax:number,ay:number,bx:number,by:number,width:number,color:string){
        c!.strokeStyle=color;c!.lineWidth=width;c!.beginPath();c!.moveTo(ax,ay);c!.lineTo(bx,by);c!.stroke()
      }
      if(!burst){
        c!.globalAlpha=.46
        for(const j of [-1,1])brush(a+j*11,b+j*6,x+j*11,y+j*6,w,j<0?'#fff':colors[2])
        c!.globalAlpha=.95
        brush(a,b,x,y,w*.74,colors[0])
        for(let i=0;i<16;i++){
          const k=(rand()-.5)*w*1.45
          brush(a+nx*k,b+ny*k,x+nx*k+rand()*6,y+ny*k,1+rand()*4,colors[i%5===0?1:0])
        }
      }
      for(let i=0;i<(burst?148:5);i++){
        const angle=rand()*6.28,v=burst?5+rand()*35:rand()*6
        const vx=Math.cos(angle)*v,vy=Math.sin(angle)*v
        if(burst&&i%5===0)brush(x+vx,y+vy,x+vx*9,y+vy*9,rand()*12+1,colors[i%3])
        dots.push({x,y,vx,vy,r:rand()*(burst?8:4)+1,ink:colors[i%3],life:burst?32:13})
      }
      if(dots.length>480)dots.splice(0,dots.length-480)
      linger=performance.now()+1050
      if(!frame){previous=performance.now();frame=requestAnimationFrame(draw)}
    }
    window.addEventListener('resize',resize);window.addEventListener('ink',paint)
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize);window.removeEventListener('ink',paint)}
  },[modal])
  return <canvas ref={canvas} className="overpaint" aria-hidden="true"/>
}
