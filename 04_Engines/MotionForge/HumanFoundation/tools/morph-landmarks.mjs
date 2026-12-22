import {poses,evaluate,rest,V} from '../MotionForge.mjs'
import {bundle} from './compile.mjs'
import {lift} from './morph-lift.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
fs.writeFileSync('proof/lift-test.mjs',await bundle('src/anatomy.js',true))
const {body}=await import('../proof/lift-test.mjs')
fs.unlinkSync('proof/lift-test.mjs')
const m=body(),bind=m.deform(rest).attributes.position.array.slice()
const out={units:'mm. Measure vertex residual to rigid transport about ankle with indicated bone. Ground clearance is after runtime pad compliance.',sides:{}}
for(const side of ['Left','Right']){
 const s=side==='Left'?1:-1,ref=rest.nodes[side+'Ankle'].p
 const sets={heel:[],medial:[],lateral:[],foot:[]}
 for(let i=0;i<bind.length;i+=3){
  const x=(bind[i]-ref.x)*s*1000,y=(bind[i+1]-ref.y)*1000,z=(bind[i+2]-ref.z)*1000
  if(Math.abs(x)>65||y>85)continue
  sets.foot.push(i)
  if(z< -32&&y< -38&&y> -65)sets.heel.push(i)
  if(x< -36&&Math.hypot(y-6,z-5)<9)sets.medial.push(i)
  if(x>36&&Math.hypot(y+1,z+11)<9)sets.lateral.push(i)
 }
 const report=out.sides[side]={samples:Object.fromEntries(Object.entries(sets).map(([k,v])=>[k,v.length])),frames:[]}
 for(const v of Object.values(sets))assert(v.length>5)
 for(let angle=0;angle<=35;angle++){
  const state=evaluate(lift(poses[1],side,angle)),p=m.deform(state).attributes.position.array
  assert.equal(state.blocked.length,0)
  const ankle=state.nodes[side+'Ankle'],frame={angle}
  for(const [key,bone] of [['heel','Heel'],['medial','Knee'],['lateral','Knee']]){
   const k=side+bone,n=state.nodes[k],q=n.q.clone().multiply(rest.nodes[k].q.clone().invert())
   let max=0
   for(const i of sets[key]){
    const goal=V().fromArray(bind,i).sub(rest.nodes[k].p).applyQuaternion(q).add(n.p)
    max=Math.max(max,goal.distanceTo(V().fromArray(p,i))*1000)
   }
   frame[key]=max
  }
  frame.floor=Math.min(...sets.foot.map(i=>p[i+1]*1000))
  frame.toeZ=state.nodes[side+'HalluxTip'].p.z*1000
  frame.heelY=state.nodes[side+'Heel'].p.y*1000
  frame.pivot=ankle.p.toArray().map(x=>x*1000)
  report.frames.push(frame)
 }
 const extent=k=>{const a=report.frames.map(r=>r[k]);return [Math.min(...a),Math.max(...a)]}
 report.range=Object.fromEntries(['heel','medial','lateral','floor','toeZ','heelY'].map(k=>[k,extent(k)]))
 console.log(side,report.samples,report.range)
}
fs.writeFileSync('proof/refinement/lift.json',JSON.stringify(out,(k,v)=>typeof v==='number'?+v.toFixed(6):v,2))
for(const {range:r} of Object.values(out.sides)){
 assert(r.heel[1]<.1&&r.medial[1]<1&&r.lateral[1]<1)
 assert(r.floor[0]>-1&&r.floor[1]<2.5)
 assert(r.toeZ[1]-r.toeZ[0]<.1&&r.heelY[1]-r.heelY[0]>60)
}
