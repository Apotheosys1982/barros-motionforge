import {open} from './open.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
await open(async p=>{
 const results=await p.evaluate(()=>{
  const f=foundation,out={}
  for(const [k,t] of [['curl',.45],['jump',.445],['land',.32]]){
   f.launch(k);f.show(t);f.render()
   const s=f.state,ink=f.ink
   const geo=ink.skin.geo,attr=geo.attributes.position
   ink.prepare({...s,muscleShape:false})
   const flat=attr.array.slice()
   ink.prepare(s)
   let peak=0,changed=0
   for(let i=0;i<flat.length;i+=3){
    const d=Math.hypot(...[0,1,2].map(j=>flat[i+j]-attr.array[i+j]))
    peak=Math.max(peak,d)
    if(d>.0001)changed++
   }
   const reference=attr.array.slice()
   for(const mode of [0,1,2,3]){
    f.pass(mode);f.render()
    if(f.state!==s||reference.some((v,j)=>v!==attr.array[j]))throw Error('Pass changed geometry')
   }
   out[k]={peakDisplacementMm:1000*peak,verticesOverPointOneMm:changed}
  }
  return out
 })
 console.log(results)
 for(const v of Object.values(results))assert(v.verticesOverPointOneMm>100&&v.peakDisplacementMm>1&&v.peakDisplacementMm<35)
 const save=async(kind,file)=>{
  const b=await p.evaluate(kind=>{
   const f=foundation
   return f.sheet(kind,f.state,f.poses[0],3,-55).toDataURL().split(',')[1]
  },kind)
  fs.writeFileSync('proof/muscle/'+file,Buffer.from(b,'base64'))
 }
 await save('passes','Passes.png')
 await save('views','Views.png')
 await p.selectOption('#pose','jump')
 await p.evaluate(()=>{foundation.show(1.12/2.5);foundation.render()})
 const y=()=>p.evaluate(()=>foundation.state.nodes.Pelvis.p.y)
 const active=await y()
 await p.click('#details');await p.click('#item-feedback')
 assert(active-(await y())>.001)
 await p.click('#compare');await p.click('#item-shape')
 await p.waitForFunction(()=>!document.getElementById('captions').hidden)
 await p.screenshot({path:'proof/muscle/Response.png'})
 fs.writeFileSync('proof/muscle/surface.json',JSON.stringify(results,null,2)+'\n')
})
