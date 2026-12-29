import {lazy,useState,useRef,useEffect,type PointerEvent} from 'react'
import {ArrowUpRight,ChevronDown,ChevronUp,CodeXml,Image,Film,RotateCcw,MousePointer2} from 'lucide-react'
import {apiTracks} from '../../data/content'
import {profile} from '../../data/profiles'
import type {ApiTrackId,FaceProps,ApiProviderEntry} from '../../types'
import {CopyText} from './Shared'
import {addOverpaintSegment,burstOverpaint,tick} from '../fx/OverpaintTrailCanvas'
import {sling} from '../fx/sling'
import StageBoundary from '../StageBoundary'
import './drum.css'

const Drum=lazy(()=>import('../three/TransparentDrumCanvas'))
const Badge=lazy(()=>import('../three/Badge'))
const tracks:ApiTrackId[]=['text','image','video']

function Breakout({entry,day,open}:{entry:ApiProviderEntry;day:boolean;open:()=>void}){
 const ref=useRef<HTMLButtonElement>(null)
 const action=useRef(open)
 action.current=open
 useEffect(()=>{
   const el=ref.current!
   const {x,y,width,height}=el.getBoundingClientRect()
   burstOverpaint(x+width/2,y+height/2)
   return sling(el,(dx,dy,vx,vy)=>{
     const angle=Math.max(-22,Math.min(22,(vx-vy*.22)/80)),strain=Math.min(.22,Math.hypot(vx,vy)/9500)
     el.style.transform='translate3d('+dx+'px,'+dy+'px,0) rotate('+angle+'deg) scale('+(1+strain)+','+(1-strain)+')'
   },()=>action.current())
 },[])
 return <button className="breakout" ref={ref} onClick={e=>{if(!e.detail)open()}}>
   <span className="pop-art">
     <StageBoundary fallback={<span>✳</span>}><Badge id={entry.id} day={day}/></StageBoundary>
     <strong>{entry.name[day?'zh':'en'].split(' (')[0]}</strong>
     <em>{day?'按住甩动  /  再点接入 ↗':'SLING ME  /  TAP TO SET UP ↗'}</em>
   </span>
 </button>
}

function Experience({lang,track}:FaceProps & {track:ApiTrackId}){
 const items=apiTracks[lang][track], n=items.length, day=lang==='zh'
 const [turn,setTurn]=useState(0), [phase,setPhase]=useState(0),[dragging,drag]=useState(false)
 const [mode,setMode]=useState<'env'|'curl'>('env')
 const index=((Math.round(turn)%n)+n)%n, entry=items[index]
 const cfg=profile(entry,track,lang)
 const host=useRef<HTMLDivElement>(null),panel=useRef<HTMLElement>(null)
 const grip=useRef<{x:number;y:number;base:number;prev:number;last:number;speed:number}|null>(null)
 function step(d:number){tick();setTurn(t=>Math.round(t)+d);setPhase(0)}
 function configure(){tick(980);setPhase(2)}
 useEffect(()=>{if(phase===2){
   panel.current?.focus({preventScroll:true})
   if(innerWidth<860)panel.current?.scrollIntoView({block:'start',behavior:'smooth'})
 }},[phase])
 useEffect(()=>{
   const node=host.current!
   let last=0
   const wheel=(e:WheelEvent)=>{
     e.preventDefault();e.stopPropagation()
     if(Math.abs(e.deltaY)<3||performance.now()-last<175)return
     last=performance.now();step(Math.sign(e.deltaY))
     addOverpaintSegment(e.clientX,e.clientY,e.clientX+24,e.clientY-Math.sign(e.deltaY)*90,1.2)
   }
   node.addEventListener('wheel',wheel,{passive:false})
   return ()=>node.removeEventListener('wheel',wheel)
 },[])
 const end=(e:PointerEvent)=>{
   const g=grip.current
   if(!g)return
   grip.current=null;drag(false)
   if(e.type==='pointerup' && Math.hypot(g.y-e.clientY,g.x-e.clientX)<6){setTurn(Math.round(g.base));tick(910);setPhase(1);return}
   const v=performance.now()-g.last<85?g.speed:0
   setTurn(t=>Math.round(t+Math.max(-2,Math.min(2,v*.8))));tick()
 }
 return <div className="console-layout" data-phase={phase}>
   <div className="rotor-bay">
     <div className="scale-header"><span>AXIS / X &nbsp; +{String(index+1).padStart(2,'0')}</span><i/> <span>{day?'转动选型':'SCROLL TO TUNE'}</span></div>
     <div className="rotor">
       <div className="drum-handle" role="button" tabIndex={0} ref={host} aria-label={entry.name[lang]}
         onKeyDown={e=>{
           if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();step(e.key==='ArrowUp'?-1:1)}
           if(e.key==='Enter'||e.key===' '){e.preventDefault();setPhase(1)}
         }}
         onPointerDown={e=>{
           if(e.button||!e.isPrimary)return
           e.currentTarget.setPointerCapture(e.pointerId)
           grip.current={x:e.clientX,y:e.clientY,base:turn,prev:e.clientY,last:performance.now(),speed:0}
         }}
         onPointerMove={e=>{
           const g=grip.current
           if(!g||!e.isPrimary||Math.abs(g.y-e.clientY)<5)return
           const time=performance.now()
           g.speed=(g.prev-e.clientY)/Math.max(5,time-g.last)
           if(Math.abs(g.speed)>.35)addOverpaintSegment(e.clientX-e.movementX,g.prev,e.clientX,e.clientY,Math.abs(g.speed))
           drag(true);setTurn(g.base+(g.y-e.clientY)/(innerWidth<768?58:108));g.last=time;g.prev=e.clientY
         }} onPointerUp={end} onPointerCancel={end}>
         <StageBoundary fallback={<strong className="safe-name">{entry.name[lang]}</strong>}>
           <Drum lang={lang} items={items} turn={turn} dragging={dragging}/>
         </StageBoundary>
       </div>
       {phase===1&&<Breakout entry={entry} day={day} open={configure}/>}
     </div>
     <div className="rotor-buttons">
       <button aria-label={day?'上一项':'Previous'} onClick={()=>step(-1)}><ChevronUp/></button>
       <button className="pop-trigger" onClick={()=>{if(phase===1)configure();else {setPhase(phase===2?0:1);tick()}}}>
         {phase===2?<RotateCcw size={17}/>:<MousePointer2 size={17}/>}
         {day?['点按弹出','查看配置','返回选型'][phase]:['Eject model','Open setup','Back to dial'][phase]}
       </button>
       <button aria-label={day?'下一项':'Next'} onClick={()=>step(1)}><ChevronDown/></button>
     </div>
     <div className="meter">{items.map((e,i)=><button key={e.id} aria-label={e.name[lang]} aria-pressed={i===index} onClick={()=>step(i-index)}/>)}</div>
   </div>
   <aside className="instrument" ref={panel} tabIndex={-1}>
    <div className="id-strip"><span>SC—03 &nbsp; / &nbsp; {phase===2?'BUILD':'SIGNAL'}</span><span className="barcode"/></div>
    <h3>{entry.name[lang]}</h3>
    <p>{cfg.verdict}</p>
    {phase!==2?<><dl>{[[day?'门槛':'QUOTA',cfg.quota],[day?'接入':'ACCESS',cfg.access],[day?'协议':'WIRE',cfg.protocol]].map(([key,val])=><div key={key}><dt>{key}</dt><dd>{val}</dd></div>)}</dl>
      <button className="engage" onClick={configure}><CodeXml size={20}/>{day?'接入配置':'Configure API'} <ArrowUpRight/></button></>:
      <div className="code-slab">
       <div><button aria-pressed={mode==='env'} onClick={()=>setMode('env')}>.env</button><button aria-pressed={mode==='curl'} onClick={()=>setMode('curl')}>curl</button><CopyText text={cfg[mode]} lang={lang}/></div>
       <pre>{cfg[mode]}</pre>
       <small>{day?'只在本地填入密钥。执行请求可能计费。':'Set credentials locally. Running a request may incur charges.'}</small>
      </div>}
    <a href={cfg.officialUrl} target="_blank" rel="noopener noreferrer">{day?'官方入口':'Provider console'} <ArrowUpRight size={16}/></a>
   </aside>
 </div>
}
export default function Apis({lang}:FaceProps){
 const [track,setTrack]=useState(0)
 const labels=lang==='zh'?['文本与编程','生图视觉','视频生成']:['Text & code','Image','Video']
 return <div className="api-rig">
   <div className="rig-head">
     <h2 id="title">{lang==='zh'?'模型':'API'} <em>{lang==='zh'?'滚筒':'ROTOR'}</em></h2>
     <div className="channels" role="group" aria-label="API">
       {[CodeXml,Image,Film].map((Icon,i)=><button key={i} aria-pressed={track===i} onClick={()=>{tick();setTrack(i)}}><Icon size={17}/>{labels[i]}</button>)}
     </div>
   </div>
   <Experience key={lang+track} lang={lang} track={tracks[track]}/>
 </div>
}
