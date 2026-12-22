import {poses,evaluate,rest,toes} from '../MotionForge.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {bundle} from './compile.mjs'
fs.writeFileSync('proof/cleft-test.mjs',await bundle('src/anatomy.js',true))
const {body}=await import('../proof/cleft-test.mjs')
fs.unlinkSync('proof/cleft-test.mjs')
const m=body(),b=m.deform(rest).attributes.position.array.slice(),idx=m.geo.index.array
const checks=[]
for(const side of ['Right','Left']){
 const s=side==='Left'?1:-1,a=rest.nodes[side+'Ankle'].p
 for(const [edge,start] of [[-18,168],[2,163],[22,157],[38,149]]){
  const pair=[-18,2,22,38].indexOf(edge)
  const groups=[[],[]],classes=new Int8Array(b.length/3)
  for(let i=0;i<b.length;i+=3){
   const x=s*(b[i]-a.x)*1000
   if(b[i+1]>.055||b[i+2]*1000<start+6||Math.abs(x)>65)continue
   // Classify by actual skin assignment. The tips sweep across fixed
   // X planes even in the bind posture.
   const joint=m.keys[m.ids[4*i/3]]
   const n=toes.findIndex(([name])=>joint.startsWith(side+name))
   assert(n>=0,joint)
   if(n!==pair&&n!==pair+1)continue
   classes[i/3]=n===pair?-1:1
   groups[n-pair].push(i)
  }
  assert(groups.every(g=>g.length>0))
  let bridges=0
  for(let j=0;j<idx.length;j+=3){
   const f=[classes[idx[j]],classes[idx[j+1]],classes[idx[j+2]]]
   if(f.includes(-1)&&f.includes(1))bridges++
  }
  const gaps=[]
  for(const angle of [0,-37,20]){
   const edits=Object.fromEntries(toes.map(([name])=>[side+name+'MTP',[angle,0,0]]))
   const f=evaluate(poses[angle===20?14:0],undefined,0,{edits})
   assert(!f.blocked.length)
   const p=m.deform(f).attributes.position.array,inv=f.nodes[side+'Ankle'].q.clone().invert()
   const x=i=>s*1000*a.clone().fromArray(p,i).sub(f.nodes[side+'Ankle'].p).applyQuaternion(inv).x
   gaps.push(Math.min(...groups[1].map(x))-Math.max(...groups[0].map(x)))
  }
  checks.push({side,edge,start,bridges,gaps})
 }
}
console.log(checks)
fs.writeFileSync('proof/refinement/clefts.json',JSON.stringify({metric:'Bind surface more than 6 mm past each toe web. Count spanning triangles and measure transverse separation in mm at 0, -37 and +20 degrees MTP.',checks},null,2))
assert(checks.every(x=>!x.bridges&&Math.min(...x.gaps)>0))
