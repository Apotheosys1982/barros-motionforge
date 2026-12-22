import {rest,evaluate,groups,createModel,studyTrack,trials} from '../MotionForge.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const model=createModel(rest),result={}
for(const [key,trial] of Object.entries(trials)){
 const {sample,frames,boost}=studyTrack(key,evaluate,model)
 const focus=frames.map(f=>f[trial.focus])
 const min=field=>Math.min(...focus.map(m=>m[field]))
 const max=field=>Math.max(...focus.map(m=>m[field]))
 assert(min('velocity')<-.02&&max('velocity')>.02)
 let maxBoneError=0,peakStep=0,last
 for(let i=0;i<frames.length;i++){
  const {nodes,muscles}=sample(i/(frames.length-1))
  for(const g of groups){
   const m=muscles[g.id]
   assert(m.length>0&&m.activation>=0&&m.activation<=1&&m.elastic>=0&&m.elastic<=1)
   assert.equal(m.length,frames[i][g.id].length)
   assert(m.origin.toArray().concat(m.insertion.toArray(),m.velocity,m.tension,m.radial,m.swell).every(Number.isFinite))
   assert.equal(muscles[m.opposite].opposite,g.id)
  }
  for(const [name,n] of Object.entries(nodes)){
   if(last)peakStep=Math.max(peakStep,last[name].p.distanceTo(n.p))
   if(!n.parent)continue
   const delta=n.p.distanceTo(nodes[n.parent].p)-rest.nodes[name].p.distanceTo(rest.nodes[n.parent].p)
   maxBoneError=Math.max(maxBoneError,Math.abs(delta))
  }
  last=nodes
 }
 assert(maxBoneError<1e-7)
 const traces={}
 for(const fps of [15,24,30,60]){
  for(const dir of [1,-1]){
   for(let i=0;i<=fps;i++){
    const x=(dir===1?i:fps-i)/fps,s=sample(x)
    if(Math.abs(x*3-Math.round(x*3))<1e-8){
     const point=JSON.stringify([s.nodes,s.muscles,s.dynamics])
     traces[x]??=point
     assert.equal(traces[x],point)
    }
   }
  }
 }
 const before=sample(.4132);sample(.88);assert.deepEqual(before.muscles,sample(.4132).muscles)
 result[key]={focus:trial.focus,frames:frames.length,maxBoneError,peakStep,boost,velocity:[min('velocity'),max('velocity')],peakActivation:max('activation'),peakElastic:max('elastic')}
 if(key==='jump'){
  for(const side of ['Left','Right'])for(const id of ['Gluteals','Quadriceps','Calf']){
   const series=frames.map(frame=>frame[side+id])
   assert(series[12].authored>0)
   assert(series[51].normalizedLength>series[0].normalizedLength)
   assert(series.slice(56,79).some(x=>x.recoil>0))
   assert(series.every(x=>x.elastic>=0&&x.elastic<=1&&x.recoil>=0&&x.recoil<=1))
  }
  const base=studyTrack(key,evaluate,model,{},false)
  const t=1.12/trial.duration
  const diff=sample(t).nodes.Pelvis.p.y-base.sample(t).nodes.Pelvis.p.y
  assert(diff>.001&&boost>0)
  assert(sample(.85/2.5).muscles.RightQuadriceps.elastic>sample(1.3/2.5).muscles.RightQuadriceps.elastic)
  for(const sec of [.85,1.31,1.57,1.83,2.5])assert(sample(sec/2.5).nodes.Pelvis.p.distanceTo(base.sample(sec/2.5).nodes.Pelvis.p)<1e-8)
  result.jump.pelvisAdvanceM=diff
 }
}
console.log(result)
fs.writeFileSync('proof/muscle/measurements.json',JSON.stringify(result,null,2)+'\n')
