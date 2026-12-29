#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path');
const{chromium}=require('playwright-core');
const BASE='http://127.0.0.1:4181',TARGET='/apis/?lang=en',VIEW={width:1440,height:960};
const OUT=path.join(__dirname,'..','docs','acceptance','v2-1','en');
const SHOTS={sling:path.join(OUT,'en-sling.jpg'),burst:path.join(OUT,'en-burst.jpg'),knob:path.join(OUT,'en-knob.jpg')};
const STUDIO={fov:36,distance:7.15,minAspect:0.79,tilt:Math.PI/15};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const assert=(c,m)=>{if(!c)throw new Error(`[gestures-v2] ${m}`)};
(async()=>{
 const THREE=await import('three');
 const KNOB=new THREE.Vector3(-0.5,-0.65,1.03),DROP=new THREE.Vector3(0.48,-0.96,1.26);
 function project(point,rect){const aspect=rect.width/rect.height||1;const cam=new THREE.PerspectiveCamera(STUDIO.fov,aspect,0.1,60);const d=STUDIO.distance*Math.max(1,STUDIO.minAspect/aspect);cam.position.set(0,d*Math.sin(STUDIO.tilt),d*Math.cos(STUDIO.tilt));cam.lookAt(0,0,0);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);const n=point.clone().project(cam);return{x:rect.left+(n.x*.5+.5)*rect.width,y:rect.top+(-n.y*.5+.5)*rect.height};}
 async function rectOf(page,sel){const r=await page.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return{left:b.left,top:b.top,width:b.width,height:b.height}},sel);assert(r&&r.width>0&&r.height>0,`bad rect ${sel}`);return r;}
 async function live(page,sel,timeout=15000){const l=page.locator(sel).first();await l.waitFor({state:'attached',timeout});await page.waitForFunction(s=>{const e=document.querySelector(s);return e&&e.dataset.live==='true'},sel,{timeout});const dead=await page.evaluate(()=>Array.from(document.querySelectorAll('canvas[data-live]')).filter(c=>c.dataset.live!=='true').length);assert(dead===0,`${dead} canvas not live`);return l;}
 async function stats(page){return page.evaluate(()=>{const s=window.stats||{ink:0,burst:0};return{ink:s.ink,burst:s.burst}});}
 async function phase(page){return page.evaluate(()=>{const d=document.querySelector('dialog[data-phase]');return d?d.dataset.phase:null});}
 async function waitPhase(page,want,timeout=5000){await page.waitForFunction(v=>{const d=document.querySelector('dialog[data-phase]');return d&&d.dataset.phase===v},want,{timeout});}
 async function tap(page,x,y){await page.mouse.move(x,y);await page.mouse.down();await sleep(40);await page.mouse.up();}
 fs.mkdirSync(OUT,{recursive:true});
 const vite=await(await import('vite')).preview({preview:{host:'127.0.0.1',port:4181,strictPort:true}});
 let browser,context,page;
 try{
  browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-dev-shm-usage','--enable-webgl']});
  context=await browser.newContext({viewport:VIEW,locale:'en-US',deviceScaleFactor:1});
  page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto(BASE+TARGET,{waitUntil:'domcontentloaded',timeout:20000});
  await page.evaluate(()=>{window.stats={ink:0,burst:0};window.addEventListener('ink',e=>{window.stats.ink++;if(e.detail&&e.detail.burst)window.stats.burst++})});
  await live(page,'.drum-host canvas[data-live=true]');
  const fps=await page.evaluate(async()=>{const t0=performance.now();let n=0;await new Promise(res=>{const f=()=>{n++;if(performance.now()-t0<2000)requestAnimationFrame(f);else res()};requestAnimationFrame(f)});const ms=performance.now()-t0;return{frames:n,ms,fps:n/(ms/1000)}});
  console.log(`FPS ${fps.fps.toFixed(1)} (${fps.frames} frames / ${fps.ms.toFixed(0)}ms)`);
  await page.locator('.pop-trigger').first().click();
  await live(page,'.brand-3d canvas[data-live=true]');
  const br=page.locator('.breakout').first();await br.waitFor({state:'visible'});const bb=await br.boundingBox();assert(bb,'no breakout box');const cx=bb.x+bb.width/2,cy=bb.y+bb.height/2;
  const s0=await stats(page);
  await page.mouse.move(cx,cy);await page.mouse.down();await sleep(250);
  await page.evaluate(()=>{const st=window.__slingFps={frames:0,ms:0,t0:performance.now(),run:true};const f=()=>{if(!st.run)return;st.frames++;if(performance.now()-st.t0<5000)requestAnimationFrame(f);else st.run=false};requestAnimationFrame(f)});
  for(let i=1;i<=24;i++){await page.mouse.move(cx+210*i/24,cy-40*i/24);await sleep(16)}
  for(let i=1;i<=24;i++){await page.mouse.move(cx+210+10*i/24,cy-40-60*i/24);await sleep(16)}
  const slingFps=await page.evaluate(()=>{const st=window.__slingFps;st.run=false;st.ms=performance.now()-st.t0;return{frames:st.frames,ms:st.ms,fps:st.frames/(st.ms/1000)}});
  assert(slingFps.frames>0&&slingFps.ms>0,`sling fps sample invalid ${slingFps.frames}/${slingFps.ms}`);
  console.log(`SLING_FPS ${slingFps.fps.toFixed(1)} (${slingFps.frames} frames / ${slingFps.ms.toFixed(0)}ms)`);
  await page.screenshot({path:SHOTS.sling,type:'jpeg',quality:90});
  await page.mouse.up();await sleep(400);
  const s1=await stats(page);assert(s1.ink>s0.ink,`sling ink ${s0.ink}->${s1.ink}`);
  await page.locator('.capsule__trigger').first().click();
  await live(page,'.gacha-host canvas[data-live=true]');
  const dialog=page.locator('dialog[data-phase]').first();await dialog.waitFor({state:'visible'});
  const gr=await rectOf(page,'.gacha-host canvas[data-live=true]');
  const knob=project(KNOB,gr),drop=project(DROP,gr);
  assert(Number.isFinite(knob.x)&&Number.isFinite(knob.y),'invalid knob point');
  assert(Number.isFinite(drop.x)&&Number.isFinite(drop.y),'invalid drop point');
  await page.screenshot({path:SHOTS.knob,type:'jpeg',quality:90});
  await tap(page,knob.x,knob.y);await waitPhase(page,'dropped');
  const s2=await stats(page);
  await page.mouse.move(drop.x,drop.y);await page.mouse.down();await sleep(60);await page.mouse.move(drop.x+48,drop.y-26,{steps:6});await sleep(60);await page.mouse.up();
  await sleep(1200);
  assert((await phase(page))==='dropped','ball not dropped after drag/release');
  await tap(page,drop.x,drop.y);await waitPhase(page,'opening');
  const s3=await stats(page);assert(s3.ink>s2.ink,`crack ink ${s2.ink}->${s3.ink}`);
  await sleep(315);
  await page.screenshot({path:SHOTS.burst,type:'jpeg',quality:90});
  await waitPhase(page,'revealed');
  const s5=await stats(page);assert(s5.burst>s3.burst,`burst ink ${s3.burst}->${s5.burst}`);
  assert(errors.length===0,`page errors: ${errors.join(' | ')}`);
  console.log(JSON.stringify({ok:true,stats:{sling:s1,crack:s3,burst:s5},fps,slingFps,shots:SHOTS}));
 }finally{
  await page?.close().catch(()=>{});await context?.close().catch(()=>{});await browser?.close().catch(()=>{});
  if(vite&&(vite.close||vite.httpServer))await(vite.close?vite.close():vite.httpServer.close());
 }
})().catch(e=>{console.error(`[gestures-v2] FAILED: ${e&&e.stack?e.stack:e}`);process.exitCode=1});
