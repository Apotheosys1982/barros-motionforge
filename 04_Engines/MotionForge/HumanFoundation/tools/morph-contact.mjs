import {poses,rest,studies,evaluate,V,rad,toes,handStudy} from '../MotionForge.mjs'
import {bundle} from './compile.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
fs.writeFileSync('proof/test.mjs',await bundle('src/anatomy.js',true))
const {body}=await import('../proof/test.mjs'),m=body()
const neutral=m.deform(rest).attributes.position.array.slice(),out={}
for(const side of ['Left','Right']){
 const sign=side==='Left'?1:-1,parts={}
 const sample=(name,condition)=>{parts[name]=[];for(let i=0;i<neutral.length;i+=3){
 const x=neutral[i]*sign-.144,y=neutral[i+1],z=neutral[i+2]
 if(y<.055&&Math.abs(x)<.062&&condition(x,z))parts[name].push(i)}}
 sample('Heel',(x,z)=>z<0)
 sample('Forefoot',(x,z)=>z>.092&&z<.138)
 for(const [toe,x,z,l] of toes)sample(toe,(u,d)=>Math.abs(u-x)<.006&&d>z+l[0])
 for(const a of [poses[0],poses[1],poses[38],studies.B[4],poses[13],poses[16],poses[19],poses[20],poses[26],poses[27],poses[28],poses[29]]){
 const f=evaluate(a),p=m.deform(f).attributes.position.array
 const normal=V(0,1,0).applyAxisAngle(V(1,0,0),rad*f.edge)
 const row=out[a.name+' '+side]={}
 for(const [part,ids] of Object.entries(parts)){
 let min=Infinity
 for(const i of ids){
 if(f.board&&Math.abs(p[i+2]*normal.y-(p[i+1]-f.air)*normal.z)>.155)continue
 min=Math.min(min,(p[i+1]-f.air)*normal.y+p[i+2]*normal.z)
 }
 row[part]=Number.isFinite(min)?+(1000*min).toFixed(3):null
 }
 console.log(a.name,side,...Object.values(row))
 }
}
fs.writeFileSync('proof/refinement/contacts.json',JSON.stringify({metric:'Minimum deformed vertex heights for bind-space pad subsets in mm. Null outside deck. Airborne and unloaded feet may be elevated.',out},null,2))
for(const side of ['Left','Right']){
 for(const v of Object.values(out['Neutral Standing '+side]))assert(v!==null&&Math.abs(v)<2.5)
 for(const row of Object.values(out))for(const v of Object.values(row))if(v!==null)assert(v> -1)
}
