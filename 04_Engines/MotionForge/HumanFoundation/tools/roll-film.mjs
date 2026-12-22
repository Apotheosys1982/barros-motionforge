import {open} from './open.mjs'
import {ankleRoll,loadedRoll} from './fifth-roll.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'

const dir='proof/roll'
fs.mkdirSync(dir,{recursive:true})
await open(async p=>{
 await p.addScriptTag({content:ankleRoll.toString()+';window.loadedRoll='+loadedRoll.toString()})
 await p.evaluate(()=>{
  const {canvas,ink,stop}=foundation
  stop()
  const w=536,h=446,c=canvas(2*w+2,2*h+102),g=c.getContext('2d')
  g.fillStyle='#ced0d3';g.fillRect(0,0,c.width,c.height)
  function row(angle,top){
   const state=window.loadedRoll(foundation,'Right',angle)
   const ctr=state.nodes.RightAnkle.p.clone()
   const view=top?{ctr:ctr.set(ctr.x,.05,.09207633586),span:.208,yaw:-39,tilt:38}
                 :{ctr:ctr.set(ctr.x,.102,.072),span:.268,yaw:-60,tilt:8}
   let projection
   for(const k of [1,2]){
    const tile=canvas(w,h)
    const map=JSON.stringify(ink.draw(tile.getContext('2d'),state,k,view,w,h))
    if(k===2&&projection!==map)throw Error('Unmatched projection')
    projection=map
    const x=(k-1)*(w+2),y=top?0:h+52
    g.fillStyle='#fff';g.fillRect(x,y,w,h+50);g.drawImage(tile,x,y)
    g.fillStyle='#17191b';g.textAlign='center';g.font='500 23px Helvetica'
    const label=top?'Neutral':angle===35?'Full lift':'Lift  '+angle.toFixed(1)+'°'
    g.fillText(label+'   /   '+(k===1?'Structural':'Skeletal'),x+w/2,y+h+29)
   }
  }
  row(0,true)
  window.drawRoll=a=>{row(a,false);return c.toDataURL().split(',')[1]}
 })
 const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','20','-i','pipe:0','-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-preset','veryfast','-movflags','+faststart',dir+'/Lift.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(proc,'close')
 try{
  for(let i=0;i<=80;i++){
   const data=Buffer.from(await p.evaluate(a=>window.drawRoll(a),35*Math.sin(Math.PI*i/80)**2),'base64')
   if(i===40)fs.writeFileSync(dir+'/Review.png',data)
   for(let j=0;j<(i===40?10:1);j++)if(!proc.stdin.write(data))await once(proc.stdin,'drain')
  }
 }finally{proc.stdin.end()}
 if((await done)[0])throw Error('Video encoding failed')
})
