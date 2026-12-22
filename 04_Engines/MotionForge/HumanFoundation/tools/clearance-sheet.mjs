import {open} from './open.mjs'
import {ankleRoll} from './fifth-roll.mjs'
import fs from 'node:fs'
await open(async p=>{
 const pose=ankleRoll(await p.evaluate(()=>foundation.poses[0]),'Right',0)
 const data=await p.evaluate(pose=>{
  const {canvas,ink,evaluate,stop}=foundation
  stop()
  const width=620,height=345,step=406
  const c=canvas(width*2+2,step*3),g=c.getContext('2d')
  g.fillStyle='#d7d7d7';g.fillRect(0,0,c.width,c.height)
  for(const [i,[name,yaw,tilt,span,y,z]] of [
   ['Front',0,7,.080,.026,.162],
   ['Above',0,82,.082,.012,.178],
   ['Three-quarter',-32,37,.118,.013,.153]
  ].entries()){
   for(const [j,d] of [0,32].entries()){
    const s=evaluate(pose,undefined,0,{edits:{RightFifthToeMTP:[-d,0,0],RightFifthToePIP:[d*.46,0,0]}})
    if(s.blocked.length)throw Error('Movement blocked')
    const ctr=s.nodes.RightAnkle.p.clone().set(-.144,y,z)
    const view={ctr,span,tilt,yaw},x=j*(width+2),top=i*step
    let map
    for(const mode of [1,0,2]){
     const panel=canvas(width,height)
     const projection=JSON.stringify(ink.draw(panel.getContext('2d'),s,mode,view,width,height))
     if(map&&map!==projection)throw Error('Mismatch between passes')
     map=projection
     if(mode!==1)continue
     g.fillStyle='#fff';g.fillRect(x,top,width,step-2);g.drawImage(panel,x,top)
     g.fillStyle='#141414';g.font='500 25px Helvetica';g.textAlign='center'
     g.fillText(name+'    /    '+(d?'Fifth toe raised':'At rest'),x+width/2,top+height+32)
    }
   }
  }
  return c.toDataURL().split(',')[1]
 },pose)
 fs.writeFileSync('proof/reconstruction/Clearance.png',Buffer.from(data,'base64'))
})
