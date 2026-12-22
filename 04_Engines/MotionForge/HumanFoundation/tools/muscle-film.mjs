import {open} from './open.mjs'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const fps=24,dir='proof/muscle/'
await open(async page=>{
 await page.evaluate(()=>{
 const f=foundation,W=960,H=1080
 const panel=f.canvas(W,H),g=panel.getContext('2d'),cell=f.canvas(W/2,782)
 window.capture=(key,t)=>{
  f.show(t)
  const s=f.state,d=s.dynamics,trial=f.trials[key],m=s.muscles[trial.focus],curl=key==='curl'
  const view={...f.view,ctr:f.view.ctr.clone(),yaw:curl?-81:-60,tilt:0,span:curl?1.25:2.85}
  if(!curl)view.ctr.z=.095
  if(curl)view.ctr.set(0,1.19,.126)
  g.fillStyle='#fff';g.fillRect(0,0,W,H)
  const label=(text,x,y,size,color='#1b1d20',weight=500)=>{
    g.font=weight+' '+size+'px Helvetica,Arial';g.fillStyle=color;g.fillText(text,x,y)
  }
  label('MotionForge    /    Muscle studies',30,43,24,'#545963')
  label('Studio v0.3.0',728,43,21,'#545963')
  label(trial.name,29,101,40,'#191b1d',700)
  label(d.phase,705,101,30,'#292a2b',600)
  for(let j=0;j<2;j++){
    f.ink.draw(cell.getContext('2d'),s,j?3:2,view,cell.width,cell.height)
    g.drawImage(cell,j*cell.width,130)
  }
  label('Skeletal',190,934,24);label('Muscular',668,934,24)
  g.fillStyle='#e2e5e8';g.fillRect(480,141,1,727);g.fillRect(30,962,900,4)
  g.fillStyle='#292a2b';g.fillRect(30,962,900*t,4)
  label(curl?'Right biceps':'Right quadriceps',30,1024,25,'#191b1d',600)
  label('Animation estimates',30,1053,18,'#656971')
  for(const [i,[title,val]] of [['Activation',Math.round(100*m.activation)+'%'],['Length',Math.round(m.length*1000)+' mm'],['Velocity',Math.round(m.velocity*1000)+' mm/s'],['Stored',m.elastic.toFixed(2)]].entries()){
   label(title,305+i*164,1008,19,'#656971')
   label(val,305+i*164,1048,27,i?'#191b1d':'#292a2b',600)
  }
  return panel.toDataURL('image/jpeg',.95).split(',')[1]
 }
 })
 const movie=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','-','-vcodec','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',dir+'MotionForge-v03.mp4'],{stdio:['pipe','inherit','inherit']})
 for(const [key,mid] of [['curl',.45],['jump',.445],['land',.32]]){
  const seconds=await page.evaluate(k=>{foundation.launch(k);return foundation.trials[k].duration},key)
  const total=Math.round(fps*seconds)
  for(let j=0;j<=total;j++){
   const img=Buffer.from(await page.evaluate(([key,t])=>capture(key,t),[key,j/total]),'base64')
   if(!movie.stdin.write(img))await once(movie.stdin,'drain')
   if(j===Math.round(mid*total))fs.writeFileSync(dir+key+'.jpg',img)
  }
  console.log(key,total+1)
 }
 movie.stdin.end()
 if((await once(movie,'exit'))[0])throw Error('Video encode failed')
})
