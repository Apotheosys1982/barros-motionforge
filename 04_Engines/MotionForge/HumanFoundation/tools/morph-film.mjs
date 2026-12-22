// Retain the lab film harness and the same renderer for both synchronized panes.
import {lift} from './morph-lift.mjs'
import {open} from './open.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
await open(async p=>{
 const walk=await p.evaluate(()=>foundation.poses[1])
 for(const [clip,frames] of [['Hand',144],['Foot',120],['Body',216],['Lift',90]]){
 if(process.argv[2]&&process.argv[2]!==clip)continue
 const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','20','-i','pipe:0','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-preset','veryfast','-movflags','+faststart','proof/refinement/'+clip+'.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(proc,'close')
 try{
 for(let i=0;i<frames;i++){
 const data=await p.evaluate(({clip,i,frames,test})=>{
  const {canvas,ink,evaluate,poses,sample,studies,stop}=foundation
  stop()
  let view,state,label
  const pulse=(n,t)=>Math.sin(Math.PI*(t%n)/(n-1))**2
  if(clip==='Lift'){
   state=evaluate(test)
   label='Heel lift'
   view={ctr:state.nodes.RightAnkle.p.clone().set(-.11,.112,-.141),span:.365,yaw:-90,tilt:0}
  }else if(clip==='Hand'){
   const k=Math.floor(i/36),to=['ClosedFist','PinchGrip','CylindricalGrip','SnowboardEdgeGrip'][k]
   const mix=Math.min(1,pulse(36,i)*1.22)
   state=evaluate(poses[0],undefined,0,{hands:{Left:{from:'OpenHand',to,mix}}})
   label=to.replace(/([a-z])([A-Z])/g,'$1 $2')
   view=ink.handView(state,'Left',24+mix*[-2,18,32,34][k],(k===2?5:14)*mix,1)
  }else if(clip==='Foot'){
   const k=Math.floor(i/40),mix=pulse(40,i)
   label=['Toe extension','Unloaded toe flexion','Heel lift and push-off'][k]
   if(k===2)state=sample(studies.B,(3+mix*1.64)/9)
   else {
    const edits={}
    for(const name of ['Hallux','SecondToe','ThirdToe','FourthToe','FifthToe']){
     edits['Left'+name+'MTP']=[(k?20:-37)*mix,0,0]
     if(k)edits['Left'+name+(name==='Hallux'?'IP':'PIP')]=[17*mix,0,0]
    }
    state=evaluate(poses[k?14:0],undefined,0,{edits})
   }
   const a=state.nodes.LeftAnkle
   const ctr=a.p.clone().add(a.p.clone().set(0,0,.067).applyQuaternion(a.q))
   view={ctr,span:.385,yaw:[27,18,25][k],tilt:[37,1,24][k]}
  }else{
   const jump=i<96,t=jump?i/95:(i-96)/119
   state=sample(studies[jump?'B':'D'],t)
   label=jump?'Compression to landing':'Carve to board grab'
   view={ctr:state.nodes.Pelvis.p.clone().set(0,jump?1.21:1.16,0),span:jump?2.68:2.93,yaw:jump?49:22,tilt:3}
  }
  if(state.blocked.length)throw Error('Blocked '+label+state.blocked)
  const w=480,h=clip==='Body'?624:500,c=canvas(w*2,h+102),g=c.getContext('2d')
  g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
  for(let mode=1;mode<=2;mode++){
   const tile=canvas(w,h)
   const points=ink.draw(tile.getContext('2d'),state,mode,view,w,h)
   if(clip==='Body'&&Object.values(points).some(([x,y])=>x<4||x>w-4||y<4||y>h-4))throw Error('Frame edge '+i)
   g.drawImage(tile,(mode-1)*w,50)
  }
  g.fillStyle='#202328';g.font='bold 24px Helvetica';g.fillText('MotionForge    /    '+label,22,34)
  g.textAlign='right';g.font='20px Helvetica';g.fillText('Geometry    /    02',938,34)
  g.textAlign='center';g.fillText('Structural',240,h+82);g.fillText('Skeletal',720,h+82)
  g.fillRect(0,h+98,960*i/(frames-1),4)
  return c.toDataURL('image/jpeg',.96).split(',')[1]
 },{clip,i,frames,test:clip==='Lift'?lift(walk,'Right',35*Math.min(1,1.1*Math.sin(Math.PI*i/(frames-1))**2)):null})
 if(!proc.stdin.write(Buffer.from(data,'base64')))await once(proc.stdin,'drain')
 }
 }finally{proc.stdin.end()}
 if((await done)[0])throw Error('Encoding '+clip)
 console.log(clip,frames)
 }
})
