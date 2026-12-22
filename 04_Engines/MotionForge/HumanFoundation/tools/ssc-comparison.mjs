import {open} from './open.mjs'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const dir='proof/muscle/'
await open(async page=>{
 await page.evaluate(()=>{
  const f=foundation
  f.launch('jump')
  const sheet=f.canvas(1080,960),g=sheet.getContext('2d'),cell=f.canvas(540,664)
  const view={...f.view,ctr:f.view.ctr.clone().set(0,1.25,.04),span:2.76,tilt:0}
  window.pair=(x,yaw,mode,label)=>{
   f.show(x)
   const s=f.state,b=f.control(x),q=s.muscles.RightQuadriceps
   view.yaw=yaw
   g.fillStyle='#fff';g.fillRect(0,0,1080,960)
   const text=(msg,x,y,size=22,weight=500,color='#222')=>{
    g.font=weight+' '+size+'px Helvetica,Arial';g.fillStyle=color;g.fillText(msg,x,y)
   }
   text('MotionForge    /    Countermovement jump',27,44,30,700)
   text(label,750,43,21)
   g.fillStyle='#ddd';g.fillRect(26,65,1028,2)
   for(const [i,state] of [b,s].entries()){
    const offset=540*i
    text(i?'Musculotendon':'Study B',offset+26,108,26,700)
    text(i?s.dynamics.phase:(b.t<.5?b.a:b.b).name,offset+260,108,21)
    f.ink.draw(cell.getContext('2d'),state,mode,view,540,664,'',true)
    g.drawImage(cell,offset,120)
    const count=state.support.samples.filter(item=>item.active).length
    text(count+' active contact samples',offset+26,815)
   }
   g.fillStyle='#dadcdf';g.fillRect(540,81,1,754);g.fillRect(26,845,1028,5)
   g.fillStyle='#222';g.fillRect(26,845,1028*x,5)
   text('Uniform intervals',26,895,24,600)
   text('Matched progress   '+Math.round(x*100)+'%',26,929,21)
   text('Right quadriceps    '+Math.round(q.activation*100)+'% activation',566,895,23,600)
   text(q.action+'    /    stored '+q.elastic.toFixed(2)+'    /    '+s.dynamics.time.toFixed(2)+' s',566,929,21)
   return sheet.toDataURL('image/jpeg',.94).split(',')[1]
  }
 })
 for(const [name,yaw,mode,label] of [['Front',0,1,'Front    /    Structural'],['Lateral',-90,2,'Lateral    /    Skeletal'],['Oblique',-46,3,'Three-quarter    /    Muscular']]){
  const movie=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','15','-vcodec','mjpeg','-i','-','-vcodec','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',dir+name+'.mp4'],{stdio:['pipe','inherit','inherit']})
  const finished=once(movie,'exit')
  for(let j=0;j<=60;j++){
   const img=Buffer.from(await page.evaluate(args=>pair(...args),[j/60,yaw,mode,label]),'base64')
   if(!movie.stdin.write(img))await once(movie.stdin,'drain')
   if(j===27)fs.writeFileSync(dir+name+'.jpg',img)
  }
  movie.stdin.end()
  if((await finished)[0])throw Error('Video encode failed')
  console.log(name)
 }
})
