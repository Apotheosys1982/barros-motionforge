import {open} from './open.mjs'
import {ankleRoll} from './fifth-roll.mjs'
import fs from 'node:fs'
const out='proof/reconstruction/'
const target=JSON.parse(fs.readFileSync(out+'target.json'))
const panels=[
 ['dorsal',6,93,382,311,0,-4,49,'Dorsal'],
 ['medial',390,142,384,220,0,-90,0,'Medial profile'],
 ['lateral',777,142,385,220,0,-66,5,'Lateral profile'],
 ['neutral',6,454,382,287,0,-52,10,'Front lateral three-quarter'],
 ['half',390,454,384,287,17.5,-55,6,'Intermediate heel lift'],
 ['full',777,452,385,289,35,-60,2,'Full heel lift']
]
const key=process.argv[2]||'Foot'
const file=key==='Before'?'proof/preClearance/HumanFoundationLab.html':'HumanFoundationLab.html'
await open(async p=>{
 const base=await p.evaluate(()=>foundation.poses[0])
 const poses=panels.map(([id,,,,,deg])=>ankleRoll(base,id==='medial'?'Left':'Right',deg))
 const d=await p.evaluate(({poses,panels,target})=>{
  const {canvas,ink,evaluate,stop}=foundation
  stop()
  const c=canvas(2340,1644),g=c.getContext('2d')
  g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
  g.fillStyle='#161616';g.font='600 49px Helvetica';g.textAlign='center';g.fillText('MotionForge Studio  /  Foot reconstruction',1170,128)
  const cameras=[]
  panels.forEach(([id,x,y,w,h,angle,yaw,tilt,title],i)=>{
   const side=id==='medial'?'Left':'Right',state=evaluate(poses[i])
   ink.prepare(state)
   const a=state.nodes[side+'Ankle'].p,arr=ink.skin.geo.attributes.position.array
   const ry=yaw*Math.PI/180,rx=tilt*Math.PI/180
   const sy=Math.sin(ry),cy=Math.cos(ry),sx=Math.sin(rx),cx=Math.cos(rx)
   let left=1,right=-1,low=1
   for(let k=0;k<arr.length;k+=3){
    const X=arr[k]-a.x,Y=arr[k+1],Z=arr[k+2]
    if(Math.abs(X)>.074||Y>a.y+.075||Z<-.09||Z>.23)continue
    const u=X*cy-Z*sy,v=Y*cx-sx*(X*sy+Z*cy)
    left=Math.min(left,u);right=Math.max(right,u);low=Math.min(low,v)
   }
   const [l,r,b]=target[id].bounds
   const scale=(r-l-1)/(right-left)
   const U=left+(w/2-l-.5)/scale,V=low+(b-h/2-.5)/scale
   const ctr=a.clone().set(a.x+U*cy-V*sx*sy,V*cx,-U*sy-V*sx*cy)
   const view={ctr,yaw,tilt,span:h/scale}
   cameras.push({...view,id,scale})
   const tile=canvas(w*2,h*2)
   ink.draw(tile.getContext('2d'),state,1,view,w*2,h*2)
   g.drawImage(tile,2*x,2*y)
   g.fillStyle='#141414';g.font='500 40px Helvetica'
   g.fillText(title,(x+w/2)*2,i<3?846:1572)
  })
  g.strokeStyle='#888';g.lineWidth=2;g.strokeRect(10,184,2316,1430)
  for(const x of [389,775]){g.beginPath();g.moveTo(x*2,184);g.lineTo(x*2,1614);g.stroke()}
  g.beginPath();g.moveTo(10,890);g.lineTo(2326,890);g.stroke()
  const sm=canvas(1170,822);sm.getContext('2d').drawImage(c,0,0,1170,822)
  return {cameras,image:c.toDataURL().split(',')[1],small:sm.toDataURL().split(',')[1]}
 },{panels,poses,target})
 fs.writeFileSync(out+key+'.png',Buffer.from(d.image,'base64'))
 fs.writeFileSync(out+key+'-check.png',Buffer.from(d.small,'base64'))
 fs.writeFileSync(out+key+'-cameras.json',JSON.stringify(d.cameras,null,2))
},false,file)
