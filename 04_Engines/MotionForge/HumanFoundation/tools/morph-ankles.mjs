// Four orthographic inspections using only the shipped application and rig.
import {open} from './open.mjs'
import fs from 'node:fs'
const out=process.argv[2]||'proof/refinement'
fs.mkdirSync(out,{recursive:true})
await open(async p=>{
 const sheets=await p.evaluate(()=>{
  const {poses,evaluate,ink,canvas,stop}=foundation
  stop()
  const labels=['Medial','Lateral','Heel lift','Rear three-quarter']
  const modes=[0,1,2].map(()=>canvas(1082,1050))
  for(let i=0;i<4;i++){
   // Additional lift test on a copy of Walking. Use the rig's sole solver.
   const walk=poses[1]
   const state=evaluate(i===2?{...walk,feet:[walk.feet[0],[-.11,.11,-.15,35]]}:poses[38])
   const a=state.nodes.RightAnkle.p
   const view={ctr:a.clone().set(a.x,i===2?.119:.089,a.z+[.065,.065,.04,.043][i]),span:.324,yaw:[90,-90,-90,-132][i],tilt:[0,0,0,12][i]}
   let map
   modes.forEach((c,k)=>{
    const g=c.getContext('2d'),panel=canvas(540,468)
    if(!i){g.fillStyle='#cdd0d3';g.fillRect(0,0,c.width,c.height)}
    const points=JSON.stringify(ink.draw(panel.getContext('2d'),state,k,view,540,468))
    if(k&&map!==points)throw Error('Joint projection changed')
    map=points
    const x=(i%2)*542,y=i<2?0:526
    g.fillStyle='#fff';g.fillRect(x,y,540,524)
    g.drawImage(panel,x,y)
    g.font='500 26px Helvetica';g.textAlign='center';g.fillStyle='#202326'
    g.fillText(labels[i],x+270,y+498)
   })
  }
  return modes.map(c=>c.toDataURL().split(',')[1])
 })
 sheets.forEach((b,k)=>fs.writeFileSync(out+'/Ankle-'+['Silhouette','Structural','Skeletal'][k]+'.png',Buffer.from(b,'base64')))
})
