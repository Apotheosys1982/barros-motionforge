export function ankleRoll(standing,side,angle){
 const s=side==='Left'?1:-1, t=angle/35
 const r=angle*Math.PI/180
 const target=[s*.144,.083,.141*(1-Math.cos(r))+.069*Math.sin(r),angle]
 const other=[-s*.144,.54,-.36,38]
 return {...standing,root:[0,.954-.035*t,.178*t],feet:s>0?[target,other]:[other,target]}
}

// Loaded variation for exercising the mesh through existing joint controls.
// The rigid-roll study above remains available independently. This is a
// diagnostic pose driver, never injected into the 49 production anchors.
export function loadedRoll(api,side,angle){
 const {evaluate,poses}=api
 const pose=ankleRoll(poses[0],side,angle)
 const f=evaluate(pose),edits={}
 for(const [name,r] of [['ThirdToe',.0091],['FourthToe',.0084],['FifthToe',.0079]]){
  const key=side+name+'MTP',a=f.nodes[key].p,b=f.nodes[side+name+'Tip'].p
  const excess=Math.max(0,b.y-r-.001)
  edits[key]=[Math.asin(Math.min(.31,excess/a.distanceTo(b)))*180/Math.PI,0,0]
 }
 const state=evaluate(pose,pose,0,{edits})
 if(state.blocked.length)throw Error('Contact study exceeds limits')
 return state
}
