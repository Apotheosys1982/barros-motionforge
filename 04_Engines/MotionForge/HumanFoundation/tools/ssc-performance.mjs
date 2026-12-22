// Two short samples on the same host. The two motion paths differ.
import {open} from './open.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
const cpu=execFileSync('sysctl',['-n','machdep.cpu.brand_string'],{encoding:'utf8'}).trim()
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'studio-'))
const base=path.join(tmp,'control.html')
fs.writeFileSync(base,execFileSync('git',['show','v0.2.1:04_Engines/MotionForge/HumanFoundation/HumanFoundationLab.html']))
const results={cpu,bytes:os.totalmem(),started:new Date(),samples:[]}
try{
 for(const enhanced of [false,true]){
  await open(async(p,errors,version)=>{
   const data=await p.evaluate(async enhanced=>{
    const f=foundation
    const canvas=document.querySelector('#draw')
    canvas.style.cssText='width:1120px;height:700px'
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    if(enhanced)f.launch('jump');else f.studyAt('B')
    f.pass(1);f.render()
    const gl=f.ink.gl.getContext()
    const view={yaw:-46,tilt:0,span:2.76,ctr:f.state.nodes.Pelvis.p.clone().set(0,1.25,.04)}
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
    await frame()
    Object.assign(f.view,view)
    f.render()
    const time=await frame(),intervals=[],heap=[]
    let t=time
    do{
     f.show(((t-time)/2500)%1)
     f.render()
     if(gl.drawingBufferWidth!==1120||gl.drawingBufferHeight!==700)throw Error('Drawing buffer changed')
     const next=await frame()
     intervals.push(next-t);t=next
     if(intervals.length%15===1)heap.push(performance.memory?.usedJSHeapSize)
    }while(t-time<2500)
    const sorted=intervals.slice().sort((x,y)=>x-y),ext=gl.getExtension('WEBGL_debug_renderer_info')
    return {renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),resolution:[gl.drawingBufferWidth,gl.drawingBufferHeight],pass:'Structural',frames:intervals.length,elapsedMs:t-time,fps:intervals.length*1000/(t-time),p95Ms:sorted[Math.ceil(.95*sorted.length)-1],worstMs:sorted.at(-1),peakSampledHeapBytes:Math.max(...heap),intervals}
   },enhanced)
   results.samples.push({version,study:enhanced?'v0.3.0 jump':'v0.2.1 Study B',...data})
   console.log(version,data.fps,data.p95Ms,data.worstMs,data.renderer)
  },false,enhanced?'HumanFoundationLab.html':base)
 }
 fs.writeFileSync('proof/muscle/performance.json',JSON.stringify(results,null,2)+'\n')
}finally{fs.rmSync(tmp,{recursive:true})}
