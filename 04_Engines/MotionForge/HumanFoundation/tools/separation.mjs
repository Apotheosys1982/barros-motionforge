import {bundle} from './compile.mjs'
import {poses,rest,evaluate} from '../MotionForge.mjs'
import {ankleRoll} from './fifth-roll.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {body}=await import('data:text/javascript;base64,'+Buffer.from(await bundle('src/anatomy.js',true)).toString('base64'))
const m=body(),mesh=f=>m.deform(f).attributes.position.array,b=mesh(rest).slice()
const result={metric:'Lower bound in mm from separating planes normal to the ankle lateral axis. Fourth and fifth toe surfaces beyond the shared web, including whole triangles in the free section.',sides:{}}
for(const side of ['Right','Left']){
 const sign=side==='Left'?1:-1,ankle=rest.nodes[side+'Ankle'].p
 const groups=[[],[]],labels=new Int8Array(m.count).fill(-1)
 for(let i=0;i<m.count;i++){
  const name=m.keys[m.ids[i*4]]
  if(b[3*i+2]<.154||b[3*i+1]>.05)continue
  const g=['FourthToe','FifthToe'].findIndex(t=>name.startsWith(side+t))
  if(g>=0){labels[i]=g;groups[g].push(3*i)}
 }
 const indices=m.geo.index.array
 for(let i=0;i<indices.length;i+=3){
  const a=[0,1,2].map(k=>labels[indices[i+k]])
  assert(!(a.includes(0)&&a.includes(1)),'bridged cleft')
 }
 const rows=result.sides[side]=[]
 function inspect(lift,extension,yaw=0){
  const opt=extension?{edits:{[side+'FifthToeMTP']:[-extension,sign*yaw,0],[side+'FifthToePIP']:[extension*.46,0,0]}}:{}
  const f=evaluate(ankleRoll(poses[0],side,lift),undefined,0,opt)
  assert.equal(f.blocked.length,0)
  const v=mesh(f),a=f.nodes[side+'Ankle'],inv=a.q.clone().invert(),pt=a.p.clone()
  const x=i=>sign*1000*pt.fromArray(v,i).sub(a.p).applyQuaternion(inv).x
  const gap=Math.min(...groups[1].map(x))-Math.max(...groups[0].map(x))
  rows.push({lift,extension,yaw,gap})
 }
 for(let i=0;i<=35;i++)inspect(i,0)
 for(let i=1;i<=32;i++)inspect(0,i)
 for(const i of [1,8,16,24,32])inspect(0,i,-3)
 console.log(side,groups.map(g=>g.length),rows[0],rows[35],rows[67],rows.reduce((a,r)=>a.gap<r.gap?a:r))
}
fs.writeFileSync('proof/'+(process.argv[2]||'reconstruction')+'/separation.json',JSON.stringify(result,null,2))
assert(Object.values(result.sides).flat().every(r=>r.gap>0))
