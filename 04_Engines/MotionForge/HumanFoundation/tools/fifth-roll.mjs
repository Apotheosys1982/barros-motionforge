export function ankleRoll(standing,side,angle){
 const s=side==='Left'?1:-1, t=angle/35
 const r=angle*Math.PI/180
 const target=[s*.144,.083,.141*(1-Math.cos(r))+.069*Math.sin(r),angle]
 const other=[-s*.144,.54,-.36,38]
 return {...standing,root:[0,.954+.071*t-.036*t*t,.12*t],feet:s>0?[target,other]:[other,target]}
}

// Use the same contact solver as Studio. No extra joint edits for capture.
export function loadedRoll(api,side,angle){
 return api.evaluate(ankleRoll(api.poses[0],side,angle))
}
