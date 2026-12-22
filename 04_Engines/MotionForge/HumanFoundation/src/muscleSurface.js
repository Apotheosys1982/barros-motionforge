import {BufferAttribute,Vector3} from 'three'
import {groups} from './muscles.js'

// Bind once in rest space. Store only vertices inside each muscle belly.
// The same shape is used by all views. Red is an optional activation overlay.
export function bindSurface(geo,rest,positions,keys,ids,weights){
 const signal=new BufferAttribute(new Float32Array(positions.length/3*2),2)
 geo.setAttribute('muscle',signal)
 const v=new Vector3(),dir=new Vector3()
 const fields=groups.map(g=>{
  const origin=rest.nodes[g.base],inv=origin.q.clone().invert()
  const hip=g.index>=6
  const span=origin.p.distanceTo(rest.nodes[hip?g.end:g.joint].p),k=keys.indexOf(g.base)
  const pelvis=keys.indexOf('Pelvis'),sign=g.side==='Left'?1:-1
  const zone=[]
  for(let j=0;j<positions.length/3;j++){
   let influence=0
   for(let i=4*j;i<4*j+4;i++)if(ids[i]===k)influence+=weights[i]
   if(hip){
    if(sign*positions[3*j]<0)continue
    for(let i=4*j;i<4*j+4;i++)if(ids[i]===pelvis)influence+=weights[i]
   }
   if(influence<.01)continue
   v.fromArray(positions,3*j).sub(origin.p).applyQuaternion(inv)
   const u=-v.y/span,h=hip?.059:g.index>=4?.397:g.index===0?.56:.50
   const length=hip?.285:g.index===4?.35:g.index===0?.39:.46
   const r=(u-h)/length
   if(Math.abs(r)>=1)continue
   const direction=g.face*v.z/Math.max(.001,Math.hypot(v.z,v.x))
   const width=Math.max(0,Math.min(1,(direction+.05)*.98))
   const central=hip?Math.max(0,1-(v.x/.097)**2)**2:1
   const belly=(1-r*r)**1.7*width**1.35*influence*central
   if(belly>.0001)zone.push(j,belly,v.x/g.width)
  }
  return {g,zone:Float32Array.from(zone)}
 })
 let colored=false
 return state=>{
  if(!state.muscles&&!colored)return
  signal.array.fill(0)
  colored=!!state.muscles
  if(colored){
   const pos=geo.attributes.position.array
   for(const {g,zone} of fields){
    const m=state.muscles[g.id]
    const q=state.nodes[g.base].q.clone()
    if(g.index>=6)q.slerp(state.nodes.Pelvis.q,.65)
    for(let i=0;i<zone.length;i+=3){
     const j=zone[i],f=zone[i+1],x=zone[i+2]
     const amount=state.muscleShape===false?0:f*m.swell
     dir.set(x*.46,0,g.face).applyQuaternion(q)
     pos[j*3]+=amount*dir.x;pos[j*3+1]+=amount*dir.y;pos[j*3+2]+=amount*dir.z
     signal.array[j*2]+=f
     signal.array[j*2+1]+=f*m.activation
    }
   }
  }
  signal.needsUpdate=true
 }
}
