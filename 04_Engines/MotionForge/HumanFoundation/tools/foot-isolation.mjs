import assert from 'node:assert/strict'
import fs from 'node:fs'
import {bundle} from './compile.mjs'
import {poses,evaluate,toes} from '../MotionForge.mjs'
import {ankleRoll} from './fifth-roll.mjs'

const {body}=await import('data:text/javascript;base64,'+Buffer.from(await bundle('src/anatomy.js',true)).toString('base64'))
const skin=body()
const results={}
for(const side of ['Right','Left']){
 const p=ankleRoll(poses[0],side,0)
 const start=evaluate(p),base=skin.deform(start).attributes.position.array.slice()
 const frames=results[side]=[]
 for(const degree of [8,16,24,32,24,16,8,0]){
  const edits={[side+'FifthToeMTP']:[-degree,0,0],[side+'FifthToePIP']:[degree*.46,0,0]}
  const f=evaluate(p,undefined,0,{edits})
  assert(!f.blocked.length)
  const v=skin.deform(f).attributes.position.array
  for(const [name,n] of Object.entries(f.nodes)){
   if(!name.startsWith(side+'FifthToe'))assert.deepEqual(n,start.nodes[name],name)
  }
  if(!degree)assert.deepEqual(v,base)
  const mm=toes.map(([name])=>{
   let max=-1
   for(let i=0;i<skin.count;i++){
    const key=skin.keys[skin.ids[4*i]]
    if(key!==side+name+(name==='Hallux'?'IP':'DIP'))continue
    const j=3*i
    max=Math.max(max,1000*Math.hypot(v[j]-base[j],v[j+1]-base[j+1],v[j+2]-base[j+2]))
   }
   return max
  })
  assert(mm.slice(0,4).every(d=>d>=0&&d<.01))
  if(degree>0)assert(mm[4]>1)
  frames.push({degree,maxDistalSurfaceDeltaMm:mm})
 }
}
fs.writeFileSync('proof/reconstruction/independent.json',JSON.stringify(results,null,2))
console.log(results.Right[3])
