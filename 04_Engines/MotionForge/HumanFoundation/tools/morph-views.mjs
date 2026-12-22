import {open} from './open.mjs'
import fs from 'node:fs'
const dest=process.argv[2]
fs.mkdirSync(dest,{recursive:true})
await open(async p=>{
 const names=['Dorsal hand','Palm','Hand profile','Open oblique','Cylinder','Fist','Standing','Dorsal foot','Medial','Lateral','Foot oblique','Heel lift']
 for(let i=Number(process.env.START||0);i<names.length;i++){
 const data=await p.evaluate(i=>{
 const {ink,canvas,evaluate,poses,studies,stop}=foundation;stop()
 const a=poses[i===11?1:i===8||i===9?38:0],side=i===8||i===9||i===11?'Right':'Left'
 const state=evaluate(a,a,0,i<6?{hands:{Left:i===4?'CylindricalGrip':i===5?'ClosedFist':'OpenHand'}}:{})
 const foot=state.nodes[side+'Ankle'].p
 const view=i<6?ink.handView(state,side,[180,0,90,-42,56,22][i],i===4?5:i===5?16:0):
 {ctr:foot.clone().set(i===6?0:foot.x,i===11?.097:.067,foot.z+.075),span:[.46,.345,.336,.336,.321,.36][i-6],yaw:[0,0,90,-90,31,-90][i-6],tilt:[55,61,1,1,52,1][i-6]}
 if(i>=4&&i<6)view.span=.204
 const c=canvas(540,540)
 return [0,1,2].map(k=>{
 ink.draw(c.getContext('2d'),state,k,view,540,540)
 return c.toDataURL().split(',')[1]})
 },i)
 data.forEach((b,k)=>fs.writeFileSync(dest+'/'+i+'-'+k+'.png',Buffer.from(b,'base64')))
 }
 fs.writeFileSync(dest+'/views.json',JSON.stringify(names))
},false,process.argv[3]||'HumanFoundationLab.html')
