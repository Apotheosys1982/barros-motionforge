import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {open} from './open.mjs'
import {ankleRoll} from './fifth-roll.mjs'

const out='proof/reconstruction/'
const previous='proof/preClearance/HumanFoundationLab.html'
const panels=[
 ['Dorsal',0,0,0,65,.259,.037,.088],
 ['Medial',0,0,90,1,.238,.098,.066],
 ['Lateral',0,0,-90,2,.238,.098,.066],
 ['Front three-quarter',0,0,-48,19,.238,.084,.075],
 ['Intermediate lift',17.5,0,-54,10,.249,.105,.063],
 ['Full lift',35,0,-54,10,.249,.105,.063],
 ['Fifth toe at rest',0,0,-32,37,.141,.016,.147],
 ['Fifth toe extended',0,32,-32,37,.141,.016,.147]
]
async function setup(p){
 await p.evaluate(()=>{
  const {stop,canvas,evaluate,ink}=foundation
  stop()
  window.capture=(pose,spec,w,h,modes)=>{
   const [,angle,flex,yaw,tilt,span,y,z]=spec
   const state=evaluate(pose,undefined,0,{edits:flex?{RightFifthToeMTP:[-flex,0,0],RightFifthToePIP:[flex*.46,0,0]}:{}})
   if(state.blocked.length)throw Error(state.blocked.join())
   const ctr=state.nodes.RightAnkle.p.clone()
   const view={ctr:ctr.set(ctr.x,y,z),yaw,tilt,span}
   const c=canvas(w*modes.length,h),g=c.getContext('2d')
   let projection
   for(const [j,k] of modes.entries()){
    const tile=canvas(w,h)
    const map=JSON.stringify(ink.draw(tile.getContext('2d'),state,k,view,w,h))
    if(j&&projection!==map)throw Error('Projection mismatch')
    projection=map
    g.drawImage(tile,j*w,0)
   }
   return {image:c.toDataURL().split(',')[1],projection}
  }
 })
 return await p.evaluate(()=>foundation.poses[0])
}
const get=(p,pose,spec,w,h,modes)=>p.evaluate(args=>window.capture(...args),[ankleRoll(pose,'Right',spec[1]),spec,w,h,modes])
async function capture(file,name){
 await open(async p=>{
  const pose=await setup(p),tiles=[]
  for(const spec of panels){
   const tile=await get(p,pose,spec,600,432,[1])
   tiles.push(tile)
  }
  fs.writeFileSync(out+name+'.json',JSON.stringify(tiles))
 },false,file)
}
async function compare(){
 const files=['previous','candidate'].map(f=>JSON.parse(fs.readFileSync(out+f+'.json')))
 for(let i=0;i<panels.length;i++)if(i!==7&&files[0][i].projection!==files[1][i].projection)throw Error('Skeleton or camera changed')
 await open(async p=>{
 const data=await p.evaluate(async ({files,labels})=>{
  const c=foundation.canvas(2400,2180),g=c.getContext('2d')
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)
  function text(str,x,y,font){g.fillStyle='#191b1f';g.font=font+'px Helvetica';g.fillText(str,x,y)}
  text('MotionForge Studio    /    Foot reconstruction',34,59,'600 41')
  text('Structural    ·    Right foot    ·    Matched cameras',1650,55,'28')
  for(let i=0;i<labels.length;i++){
   const x=(i%2)*1200,y=88+Math.floor(i/2)*522
   g.fillStyle='#f0f1f2';g.fillRect(x,y,1200,56)
   text(labels[i],x+25,y+39,'600 29')
   for(let j=0;j<2;j++){
    const im=new Image();im.src='data:image/png;base64,'+files[j][i].image;await im.decode()
    const u=x+j*600
    g.drawImage(im,u,y+56)
    g.textAlign='center';text(j?'Reconstructed':'Previous',u+300,y+508,j?'600 24':'24');g.textAlign='left'
    g.fillStyle='#c9cbd0';g.fillRect(u,y+(j?56:0),2,522)
   }
  }
  return c.toDataURL().split(',')[1]
 },{files,labels:panels.map(v=>v[0])})
 fs.writeFileSync(out+'Comparison.png',Buffer.from(data,'base64'))
 })
}
const cmd=process.argv[2]
if(cmd==='previous')await capture(previous,'previous')
if(cmd==='sheet'){await capture('HumanFoundationLab.html','candidate');await compare()}

async function film(){
 await open(async p=>{
  const pose=await setup(p)
  const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','pipe:0','-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-preset','veryfast','-movflags','+faststart',out+'Articulation.mp4'],{stdio:['pipe','ignore','inherit']})
  const done=once(proc,'close')
  const ease=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(x,0)))
  try{
   for(let i=0;i<192;i++){
    const t=i/24,angle=35*(ease((t-.25)/1.55)-ease((t-2.25)/1.55))
    const zoom=ease((t-3.9)/1.1)
    const flex=32*(ease((t-5.1)/.95)-ease((t-6.5)/1.12))
    const spec=panels[5].map((v,j)=>j>2?v+(panels[7][j]-v)*zoom:v)
    spec[1]=angle;spec[2]=flex
    const frame=await p.evaluate(async ([target,spec])=>{
     const {canvas}=foundation,w=720,h=520,c=canvas(1440,600),g=c.getContext('2d')
     const data=window.capture(target,spec,w,h,[1,2])
     const im=new Image();im.src='data:image/png;base64,'+data.image;await im.decode()
     g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0)
     g.fillStyle='#dadbdd';g.fillRect(w,0,2,h);g.fillRect(0,h,2*w,2)
     g.fillStyle='#191b1e';g.font='500 28px Helvetica';g.textAlign='center'
     g.fillText('Structural',180,570);g.fillText('Skeletal',1260,570)
     const label=spec[1]>0?'Heel lift   /   '+spec[1].toFixed(1)+'°':spec[2]>0?'Fifth toe   /   '+spec[2].toFixed(1)+'°':'Neutral'
     g.font='600 28px Helvetica';g.fillText(label,w,570)
     return c.toDataURL().split(',')[1]
    },[ankleRoll(pose,'Right',angle),spec])
    if(!proc.stdin.write(Buffer.from(frame,'base64')))await once(proc.stdin,'drain')
   }
  }finally{proc.stdin.end()}
  if((await done)[0])throw Error('Encode failed')
 })
}
if(cmd==='film')await film()
