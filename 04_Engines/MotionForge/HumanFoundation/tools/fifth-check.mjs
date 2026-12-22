import {bundle} from './compile.mjs'
import {poses,rest,evaluate} from '../MotionForge.mjs'
import {loadedRoll} from './fifth-roll.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const base='104dc01200f744a92db945e7b1c843ea50689da9'
const read=f=>execFileSync('git',['show',base+':./'+f],{maxBuffer:8e6})
for(const f of [...fs.readdirSync('src').filter(f=>!['anatomy.js','app.js','style.css','runtime.js'].includes(f)).map(f=>'src/'+f),'MotionForge.mjs','Postures.json'])
 assert.deepEqual(read(f),fs.readFileSync(f),f)
async function load(file){
 const code=await bundle(file,true)
 return (await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).body()
}
const file='src/.rc3-'+process.pid+'.js'
fs.writeFileSync(file,read('src/anatomy.js'),{flag:'wx'})
let a
try{ a=await load(file) }finally{fs.unlinkSync(file)}
const b=await load('src/anatomy.js')
for(const k of ['count','keys','ids','wt','region'])assert.deepEqual(a[k],b[k],k)
assert.deepEqual(a.geo.index.array,b.geo.index.array)
assert.equal(poses.length,49)
const mesh=(m,s)=>m.deform(s).attributes.position.array
const bind=mesh(a,rest).slice(),allowed=new Uint8Array(a.count),changed=new Set()
for(let i=0;i<a.count;i++){
 const j=3*i,side=bind[j]>0?'Left':'Right',x=Math.abs(bind[j])-Math.abs(rest.nodes[side+'Ankle'].p.x)
 const key=a.keys[a.ids[i*4]]
 allowed[i]=Number(x>.038&&x<.061&&bind[j+1]<.039&&bind[j+2]>.104&&bind[j+2]<.175&&/Forefoot|FifthToe/.test(key))
}
const results=[]
function compare(state,label){
 const u=mesh(a,state),v=mesh(b,state)
 let max=0,n=0
 for(let i=0,j=0;i<a.count;i++,j+=3){
  if(u[j]===v[j]&&u[j+1]===v[j+1]&&u[j+2]===v[j+2])continue
  assert(allowed[i],label+' '+i+' '+a.keys[a.ids[4*i]]+' '+bind.slice(j,j+3))
  const d=Math.hypot(u[j]-v[j],u[j+1]-v[j+1],u[j+2]-v[j+2])
  assert(Number.isFinite(d))
  changed.add(i);n++;max=Math.max(max,d*1000)
 }
 assert(n>0)
 results.push({label,n,maxMm:max})
}
for(const p of poses)compare(evaluate(p),p.name)
for(const side of ['Left','Right'])for(const d of [0,8,17.5,23,29,35,17.5,0])compare(loadedRoll({poses,evaluate},side,d),side+' '+d)
const summary={base,vertices:a.count,changed:changed.size,unchanged:a.count-changed.size,outsideFifthAndRoot:0,anchors:poses.length,liftChecks:results.length-poses.length,indicesAndWeightsEqual:true}
console.log(summary)
fs.writeFileSync('proof/fifth/scope.json',JSON.stringify({...summary,results},null,2)+'\n')
