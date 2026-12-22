import {bundle} from './compile.mjs'
import {toes,poses,rest,evaluate} from '../MotionForge.mjs'
import {ankleRoll} from './fifth-roll.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {body}=await import('data:text/javascript;base64,'+Buffer.from(await bundle('src/anatomy.js',true)).toString('base64'))
const m=body(),mesh=s=>m.deform(s).attributes.position.array,b=mesh(rest).slice()
const out={}
for(const side of ['Left','Right']){
 const groups=toes.map(([name,x,z,l])=>{
  const g=[]
  for(let i=0;i<m.count;i++)if(m.keys[m.ids[4*i]].startsWith(side+name)&&b[3*i+2]>z+.6*l.reduce((a,b)=>a+b))g.push(i*3+1)
  assert(g.length);return g
 })
 const frames=out[side]=[]
 let zero
 for(const angle of [0,5,10,17.5,25,30,35,30,25,17.5,10,5,0]){
  const s=evaluate(ankleRoll(poses[0],side,angle)),v=mesh(s)
  if(!zero)zero=v.slice()
  if(angle===0)assert.deepEqual(v,zero)
  const pads=groups.map(g=>Math.min(...g.map(i=>v[i]*1000)))
  const bend=toes.map(([name])=>s.nodes[side+name+'MTP'].q.angleTo(s.nodes[side+name+(name==='Hallux'?'IP':'PIP')].q)*180/Math.PI)
  if(angle===35){assert.equal(new Set(bend.map(x=>x.toFixed(2))).size,5);console.log(side,pads,bend)}
  assert(pads.every(v=>v>=-.3&&v<2.5))
  frames.push({angle,padsMm:pads,bendDeg:bend})
 }
}
fs.writeFileSync('proof/roll/contacts.json',JSON.stringify(out,(k,v)=>typeof v==='number'?+v.toFixed(5):v,2))
