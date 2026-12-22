import {open} from './open.mjs'
import {loadedRoll,ankleRoll} from './fifth-roll.mjs'
import fs from 'node:fs'
const dest=process.argv[2]||'proof/fifth'
fs.mkdirSync(dest,{recursive:true})
await open(async p=>{
 await p.addScriptTag({content:ankleRoll.toString()+';window.loadedRoll='+loadedRoll.toString()})
 const frames=[0,17.5,35,0]
 const sheets=await p.evaluate(frames=>{
  const {canvas,ink,evaluate,stop}=foundation
  stop()
  const states=frames.map(a=>window.loadedRoll(foundation,'Right',a))
  const labels=['Neutral','Half lift','Full lift','Return']
  const result={}
  const draw=(name,cols,views,w=520,h=400)=>{
   const c=canvas(cols*(w+2)-2,Math.ceil(views.length/cols)*(h+52)-2),g=c.getContext('2d')
   g.fillStyle='#ced0d3';g.fillRect(0,0,c.width,c.height)
   const projected=new Map()
   views.forEach(([i,k,yaw,tilt,span,y,z,caption],j)=>{
    const state=states[i],a=state.nodes.RightAnkle.p
    const view={ctr:a.clone().set(a.x,y,z+.21507633586),span,yaw,tilt}
    const panel=canvas(w,h)
    const map=JSON.stringify(ink.draw(panel.getContext('2d'),state,k,view,w,h))
    const key=[i,yaw,tilt,span,y,z].join()
    if(projected.has(key)&&map!==projected.get(key))throw Error('Different projection')
    projected.set(key,map)
    const u=(j%cols)*(w+2),v=Math.floor(j/cols)*(h+52)
    g.fillStyle='#fff';g.fillRect(u,v,w,h+50);g.drawImage(panel,u,v)
    g.fillStyle='#17191b';g.textAlign='center';g.font='500 23px Helvetica'
    g.fillText(caption||labels[i]+'   /   '+['Silhouette','Structural','Skeletal'][k],u+w/2,v+h+28)
   })
   result[name]=c.toDataURL().split(',')[1]
  }
  draw('Forefoot',2,[0,2].flatMap(i=>[1,2].map(k=>[i,k,i?-60:-39,i?8:38,i?.239:.203,i?.100:.064,i?-.133:-.123])),536,446)
  return result
 },frames)
 for(const [name,data] of Object.entries(sheets))fs.writeFileSync(dest+'/'+name+'.png',Buffer.from(data,'base64'))
})
