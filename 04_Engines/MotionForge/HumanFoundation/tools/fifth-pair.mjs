import {ankleRoll,loadedRoll} from './fifth-roll.mjs'
import {open} from './open.mjs'

import fs from 'node:fs'
const dir=process.argv[2]||'proof/fifth'
fs.mkdirSync(dir,{recursive:true})
const cameras=[[-28.9,17.5,.17,.051,.085],[-72,1.8,.233,.102,.085]]
await open(async p=>{
 const frames=[0,35]
 await p.addScriptTag({content:ankleRoll.toString()+';'+loadedRoll.toString()+';window.loadedRoll=loadedRoll'})
 const data=await p.evaluate(({frames,cameras})=>{
  const {canvas,ink,stop}=foundation
  stop()
  const states=frames.map(a=>window.loadedRoll(foundation,'Right',a))
  const out=[],maps=[]
  for(const k of [1,2,0]){
   const c=canvas(1168,584),g=c.getContext('2d')
   g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
   g.fillStyle='#17191c';g.font='500 29px Helvetica';g.fillText('MotionForge',973,34)
   for(let i=0;i<2;i++){
    const [yaw,tilt,span,y,z]=cameras[i],s=states[i],ctr=s.nodes.RightAnkle.p.clone().set(-.144,y,z)
    const tile=canvas(1104,952),x=i?590:10
    const map=JSON.stringify(ink.draw(tile.getContext('2d'),s,k,{ctr,yaw,tilt,span},1104,952))
    if(maps[i]&&maps[i]!==map)throw Error('Projection')
    maps[i]=map
    g.imageSmoothingQuality='high';g.drawImage(tile,x,58,552,476)
    g.strokeStyle='#909399';g.strokeRect(x-1.5,56.5,555,479)
    g.textAlign='center';g.font='500 24px Helvetica';g.fillText(i?'Heel lift':'Lateral forefoot',x+276,570)
   }
   out.push(c.toDataURL().split(',')[1])
  }
  return out
 },{frames,cameras})
 data.forEach((b,k)=>fs.writeFileSync(dir+'/'+['Pair','Bones','Shape'][k]+'.png',Buffer.from(b,'base64')))
})
