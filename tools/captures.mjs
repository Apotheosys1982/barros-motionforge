import fs from 'node:fs'
import {open} from '../04_Engines/MotionForge/HumanFoundation/tools/open.mjs'
await open(async page=>{
 const files=await page.evaluate(()=>{
  const {ink,poses,canvas,evaluate}=foundation
  const out={}
  const mark=new Path2D(document.querySelector('header svg path').getAttribute('d'))
  for(const size of [32,180,192,512]){
   const c=canvas(size,size),g=c.getContext('2d')
   g.scale(size/64,size/64);g.fillStyle='#16181b';g.fillRect(0,0,64,64)
   g.translate(11,17);g.fillStyle='white';g.fill(mark)
   out['icon-'+size+'.png']=c.toDataURL()
  }
  const c=canvas(1200,630),g=c.getContext('2d')
  const label=(t,x,y,font,col='#17191d')=>{g.fillStyle=col;g.font=font+' Arial';g.fillText(t,x,y)}
  g.fillStyle='white';g.fillRect(0,0,1200,630)
  g.save();g.translate(52,46);g.fillStyle='#17191d';g.fill(mark);g.restore()
  label('BARROS   /   SPATIAL',110,69,'bold 21px')
  label('HUMAN FOUNDATION LAB',855,69,'bold 21px','#565b62')
  label('MotionForge Studio',48,158,'bold 88px')
  g.fillStyle='#c3c6ca';g.fillRect(52,192,1096,2)
  const frame=evaluate(poses[2]),tile=canvas(368,350)
  for(const [i,s] of ['Silhouette','Structural','Skeletal'].entries()){
   const v=ink.fit(frame,60,2,368/350)
   ink.draw(tile.getContext('2d'),frame,i,v,368,350)
   g.drawImage(tile,48+368*i,207)
   label('0'+(i+1)+'   /   '+s,142+368*i,591,'600 24px')
  }
  out['motionforge.png']=c.toDataURL()
  const thumb=canvas(600,400)
  ink.draw(thumb.getContext('2d'),frame,2,ink.fit(frame,60,2,1.5),600,400)
  out['thumbnail.png']=thumb.toDataURL()
  return out
 })
 for(const [n,data] of Object.entries(files))fs.writeFileSync((n==='thumbnail.png'?'docs/':'public/')+n,Buffer.from(data.split(',')[1],'base64'))
},false,'04_Engines/MotionForge/HumanFoundation/HumanFoundationLab.html')
