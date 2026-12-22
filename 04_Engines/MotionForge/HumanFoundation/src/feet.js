// Foot frame follows the ankle. +Z points forward. Medial is -side * X.
import {Vector3 as V, Quaternion as Q} from 'three'
export const toes=[
 ['Hallux',-.036,.141,[.031,.023],.013],
 ['SecondToe',-.010,.144,[.024,.015,.012],.010],
 ['ThirdToe',.0115,.141,[.022,.014,.011],.0091],
 ['FourthToe',.031,.136,[.020,.012,.010],.0084],
 ['FifthToe',.0485,.127,[.0175,.011,.009],.0079]
]
export const joints=n=>n==='Hallux'?['MTP','IP','Tip']:['MTP','PIP','DIP','Tip']
export const footKey=k=>/(Hallux|Toe|Heel|Midfoot|Forefoot)/.test(k)
export const autoBone=k=>/Scapula|Ribs|LowerLumbar|UpperThorax|UpperCervical|Heel|Tip$/.test(k)
export const footLimits=k=>autoBone(k)?[0,0,0]:k.endsWith('MTP')?[66,3,0]:/IP$/.test(k)?[55,0,0]:k.endsWith('Midfoot')?[12,6,10]:k.endsWith('Forefoot')?[15,6,9]:[55,0,0]
const rad=Math.PI/180
// Height of the lowest anatomical sole sample above a horizontal ankle plane.
export function sole(q,flex){
 let low=Infinity
 for(const [x,y,z,h] of [[0,-.035,-.015,.048],[0,-.058,.12,.025],[.042,-.057,.12,.021],[-.042,-.057,.12,.021]]){
  low=Math.min(low,new V(x,y,z).applyQuaternion(q).y-h)
 }
 for(const [,x,z,lengths,r] of toes){
  const root=new V(x,-.082+r,z).applyQuaternion(q)
  const dir=new V(0,0,1).applyAxisAngle(new V(1,0,0),flex*rad).applyQuaternion(q)
  low=Math.min(low,root.y-r,root.y+dir.y*lengths.reduce((a,b)=>a+b,0)-r*.91)
 }
 return -low
}
// Each planted ray has its own target height and interphalangeal bend.
// Solve the two projected components of the entire bent digit about its MTP.
// All distances are metres. Tuning values are animation approximations.
const ease=v=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t)}
const padTargets=[.00045,.00015,.00045,.00065,.00020]
function loadRay(n,p,base,l,r,load){
 const lift=new V(0,1,0).applyQuaternion(base).y
 const forward=new V(0,0,1).applyQuaternion(base).y
 const weight=load*ease((lift-.65)/.31)*ease((.023+r-p.y)/.009)
 if(!weight)return [0,0,0]
 const curl=[2.2,3.6,4.1,5.2,6.2][n]*weight
 const distal=l.length===3?-.55*curl:0
 let y=0,z=0
 for(let i=0;i<l.length;i++){
  const a=(i===0?0:i===1?curl:curl+distal)*rad
  y-=l[i]*Math.sin(a);z+=l[i]*Math.cos(a)
 }
 const A=lift*y+forward*z,B=lift*z-forward*y
 const goal=A+weight*(r+padTargets[n]-p.y-A)
 const angle=(Math.asin(Math.max(-1,Math.min(1,A/Math.hypot(A,B))))-
              Math.asin(Math.max(-1,Math.min(1,goal/Math.hypot(A,B)))))/rad
 return [Math.max(-6,Math.min(17,angle)),curl,distal]
}
export function appendFoot(s,side,add,footQ,ankle,at,rot,flex,load=0){
 const heel=add('Heel','Ankle',at(ankle,footQ,0,-.034,-.022),footQ)
 const mid=add('Midfoot','Ankle',at(ankle,footQ,0,-.032,.044),footQ)
 const front=add('Forefoot','Midfoot',at(mid,footQ,0,-.024,.074),footQ)
 // Preserve C03's virtual Toe pivot as a separate collective flexor.
 add('Toe','Ankle',at(ankle,footQ,0,-.044,.159),footQ)
 for(const [n,[name,x,z,lengths,r]] of toes.entries()){
  let p=at(front,footQ,s*x,-.026+r,z-.118),parent='Forefoot'
  const q=footQ.clone().multiply(rot(flex))
  const angles=loadRay(n,p,q,lengths,r,load)
  for(const [j,stage] of joints(name).entries()){
   if(angles[j])q.multiply(rot(angles[j]))
   const id=name+stage
   add(id,parent,p,q);parent=id
   if(j<lengths.length)p=at(p,q,0,0,lengths[j])
  }
 }
}
