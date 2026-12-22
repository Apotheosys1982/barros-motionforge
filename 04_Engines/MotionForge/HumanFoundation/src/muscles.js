// Dimensionless animation drivers. Locations use the rig's metre coordinates.
// Each routed group spans a segment and crosses a hinge with a signed moment
// arm. Integrating that radius over angle avoids chords through a bent joint.
import {Vector3} from 'three'
import {poses} from './poses.js'
const sat=x=>Math.min(1,Math.max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
// Smooth the joins of the flight arc over the first and last 45 ms.
const airTime=(u,window)=>{
 const t=sat(u/window)
 return u*t*(2-t)
}
const ease=x=>sat(x)**2*(3-2*sat(x))
const sides=['Left','Right']
const specs=[
 // label, segment, hinge, distal, moment arm, rest offset, belly side, width
 ['Biceps','Shoulder','Elbow','Wrist',-.038,.042,1,.050],
 ['Triceps','Shoulder','Elbow','Wrist',.022,.021,-1,.052],
 ['Quadriceps','Hip','Knee','Ankle',.047,.055,1,.091],
 ['Hamstrings','Hip','Knee','Ankle',-.033,.05,-1,.083],
 ['Calf','Knee','Ankle','Heel',.046,.036,-1,.060],
 ['Shin','Knee','Ankle','Midfoot',-.029,.078,1,.038],
 ['Gluteals','Hip','Hip','Knee',.043,.196,-1,.083],
 ['HipFlexors','Hip','Hip','Knee',-.023,.188,1,.047]
]
export const groups=sides.flatMap(side=>specs.map(([name,base,joint,end,radius,offset,face,width],i)=>({
 id:side+name,name,side,base:side+base,joint:side+joint,end:side+end,radius,offset,face,width,
 opposite:side+specs[i^1][0],index:i
})))
function angle(n,g){
 const a=n[g.base],b=n[g.joint],c=n[g.end]
 if(g.index>=6){
  const axis=c.p.clone().sub(b.p).normalize().applyQuaternion(n.Pelvis.q.clone().invert())
  return Math.atan2(axis.z,-axis.y)
 }
 if(g.index>=4){
  const axis=new Vector3(0,0,1).applyQuaternion(b.q).applyQuaternion(a.q.clone().invert())
  return Math.asin(Math.max(-1,Math.min(1,axis.y)))
 }
 return b.p.clone().sub(a.p).angleTo(c.p.clone().sub(b.p))
}
export function createModel(rest){
 const routes=groups.map(g=>{
  const n=rest.nodes
  const length=n[g.base].p.distanceTo(n[g.joint].p)
  return {...g,zero:angle(n,g),restLength:length+g.offset}
 })
 function step(n,prior,dt,command={}){
  const result={}
  for(const g of routes){
   const {id,base,joint,end,face,index,restLength}=g
   const a=n[base],b=n[joint],c=n[end]
   const proximal=index>=6
   const origin=proximal?new Vector3((g.side==='Left'?1:-1)*.069,.061,face*.068).applyQuaternion(n.Pelvis.q).add(n.Pelvis.p)
     :new Vector3(0,0,face*.018).applyQuaternion(a.q).add(a.p)
   const insertion=b.p.clone().lerp(c.p,proximal?.24:index>=4?1:g.offset/b.p.distanceTo(c.p))
   const length=restLength+g.radius*(angle(n,g)-g.zero)
   const old=prior?.[id]
   const velocity=old?(length-old.length)/dt:0
   const rate=velocity/restLength, strain=length/restLength-1
   const effort=sat(command[id]??command[g.name]??0)
   const drive=sat(.035+effort+Math.max(0,-strain)*2.35+Math.max(0,-rate)*.33)
   const activation=old?mix(drive,old.activation,Math.exp(-dt/(drive>old.activation?.052:.15))):drive
   const tension=sat(activation*(1+Math.min(.24,.16*rate))+Math.max(0,strain)*.9)
   const stored=old?.elastic??0
   const elastic=sat(stored*Math.exp(-dt*(rate<-.015?8:1.4))+dt*5.8*tension*Math.max(rate,0))
   const recoil=rate<0?Math.max(0,stored-elastic):0
   // Constant-volume cylinder approximation, bounded for extreme flexion.
   const radial=Math.max(.90,Math.min(1.2,Math.sqrt(restLength/length)))
   const swell=g.width*((radial-1)*.62+.17*activation+.055*tension)
   const action=Math.abs(rate)<.004?'steady':rate>0?'lengthening':'shortening'
   result[id]={origin,insertion,normalizedLength:length/restLength,authored:effort,action,opposite:g.opposite,restLength,length,velocity,activation,tension,elastic,recoil,radial,swell}
  }
  return result
 }
 return {routes,step}
}

export const trials={
 curl:{name:'Biceps curl',duration:3.6,at:[0,.32,1.48,1.91,3.25,3.6],labels:['Ready','Contract','Hold','Extend','Relax'],focus:'RightBiceps'},
 jump:{name:'Countermovement jump',duration:2.5,at:[0,.09,.25,.56,.85,.94,1.21,1.31,1.83,2.1,2.5],labels:['Neutral','Prepare','Countermove','Load','Transition','Extend','Takeoff','Airborne','Absorb','Recover'],focus:'RightQuadriceps'},
 land:{name:'Landing recovery',duration:2.2,at:[0,.32,.69,.84,1.87,2.2],labels:['Descend','Absorb','Stabilize','Recover','Settle'],focus:'RightQuadriceps'}
}
// Parametric studies drive the existing IK rig. Flight is a prescribed arc.
function commands(key,t,boost){
 let depth=0,roll=0,height=0,arm=0,bend=9,load=0
 if(key==='curl'){
  const u=ease((t-.32)/1.16)-ease((t-1.91)/1.34)
  bend+=119*u;arm=8*u
 }else{
  const jump=key==='jump',hit=jump?1.83:.32
  if(jump&&t<1.31){
   const down=ease((t-.25)/.60)
   const u=sat((t-.94)/.37)
   const drive=ease(u+boost*u*(1-u))
   depth=down*(1-drive)
   roll=26*ease((drive-.68)/.32)
   // Start swinging before the deepest point. Account for torso lean
   // so trunk extension does not double the apparent shoulder speed.
   arm=-37*down+170*ease((t-.74)/.57)+30*drive
   load=(.42*down+.52*ease((t-.75)/.27))*(1-ease((t-1.24)/.12))
  }else if(t<hit){
   const u=jump?(t-1.31)/.52:t/.32
   const v=jump?ease(2*u-1):ease(u)
   height=jump?1.32*airTime(u,.087)*airTime(1-u,.087):.33*(1+u)*airTime(1-u,.14)
   roll=26+12*Math.sin(Math.PI*(jump?u:(u+1)/2))-19*v
   arm=163-105*ease(jump?(u-.21)/.79:u)
   load=.52*ease((t-hit+.12)/.12)+(jump?.94*(1-ease((t-1.24)/.12)):0)
  }else{
   const a=jump?.27:.37,b=jump?.27:.52,c=jump?.40:1.03
   const absorb=ease((t-hit)/a),recover=ease((t-hit-b)/c)
   depth=.86*absorb*(1-recover)
   roll=7*(1-ease((t-hit)/.095))
   arm=(58+26*absorb)*(1-recover)
   load=(.52+.47*ease((t-hit)/.1))*(1-recover)
  }
  bend+=depth*12
 }
 const pitch=roll*Math.PI/180
 const ankle=.083*Math.cos(pitch)+.143*Math.sin(pitch)
 const foot=s=>[s*.144,ankle+height,.143*(1-Math.cos(pitch))+.072*Math.sin(pitch),roll]
 const arms=[arm,key==='curl'?7:11,bend]
 const pre=key==='jump'?.17*ease((t-.09)/.16)*(1-ease((t-.35)/.28)):0
 const push=key==='jump'?ease((t-1.07)/.19)*(1-ease((t-1.29)/.1)):0
 const command=key==='curl'?{Biceps:.24*ease((t-.27)/.58)*(1-ease((t-1.78)/1.42))}:{
  Gluteals:pre+load*.84+depth*.12,Quadriceps:pre+load,Calf:pre*.6+load*.54+push*.51,Hamstrings:load*.18
 }
 return {command,pose:{...poses[0],id:'Dynamics.'+key,name:trials[key].name,profile:'HumanAthletic',
   root:[0,ankle+.871+height-.341*depth,-.172*depth+.002*roll],
   feet:[foot(1),foot(-1)],arms:[arms,arms],spine:[33*depth,5*depth,0,0,-24*depth],clav:.68*ease((arm-75)/83)}}
}
// Cache a fixed simulation clock independent of display FPS. Integrate at
// most one partial interval when scrubbing, including backwards.
export function studyTrack(key,evaluate,model,options={},feedback=true){
 const trial=trials[key],hz=60,dt=1/hz,frames=[]
 let boost=0
 const solve=(t,prev,delta,current=options)=>{
  const {command,pose}=commands(key,t,boost)
  const hand=key==='curl'?'CylindricalGrip':'RelaxedHand'
  const state=evaluate(pose,pose,0,{...current,hands:{Left:hand,Right:hand,...current.hands}})
  const muscles=model.step(state.nodes,prev,delta,command)
  return {state,muscles,pose}
 }
 for(let i=0;i<=Math.round(trial.duration*hz);i++){
  const {muscles}=solve(i*dt,frames.at(-1),dt)
  frames.push(muscles)
  if(key==='jump'&&i===56&&feedback){
   const drivers=groups.filter(g=>['Gluteals','Quadriceps','Calf'].includes(g.name))
   boost=Math.min(.65,drivers.reduce((v,g)=>{
    const m=muscles[g.id]
    return v+1.42*m.elastic+.19*m.activation
   },0)/drivers.length)
  }
 }
 function sample(x,current=options){
  const time=sat(x)*trial.duration,i=Math.floor(time*hz+1e-8)
  const fraction=time-i*dt
  const {state,muscles,pose}=solve(time,frames[i],Math.max(1e-8,fraction),current)
  const segment=trial.labels.findIndex((_,j)=>time<trial.at[j+1])
  return {...state,a:pose,b:pose,t:0,muscles:fraction<1e-8?frames[i]:muscles,
   dynamics:{key,time,boost,phase:trial.labels[segment<0?trial.labels.length-1:segment]}}
 }
 return {sample,frames,boost}
}
