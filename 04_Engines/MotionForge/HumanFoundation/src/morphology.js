// Cross sections in mm along the canonical ankle's +Z axis.
// z, medial edge, lateral edge, platform, instep. Only the bind field changes.
// Based on the operator's foot reconstruction sheet at a
// common foot length. Preserve ankle and digit axes in the canonical frame.
const sections=[
 [-70,-2,2,30,36],[-68,-12,13,23,46],[-63,-20,21,12,60],
 [-54,-27,28,2,81],[-43,-31,32,0,99],[-26,-33,34,0,104],
 [-10,-34,34,.25,110],[10,-34,36,3,108],[29,-32,39,4,100],
 [48,-35,40,4,89],[70,-39,44,2.5,76],[92,-44,49,.7,64],
 [112,-49,52.8,0,56],[126,-51,54.3,0,49],[136,-51,54.1,.25,44],
 [144,-50,46,.9,40],[152,-47,21,3,35],[160,-41,-17,6,31],[165,-34,-32,14,18]
]
// Shape-preserving cubic interpolation avoids bulges around the ball and heel.
function slope(sections,i,k){
 const sec=j=>(sections[j+1][k]-sections[j][k])/(sections[j+1][0]-sections[j][0])
 if(!i)return sec(i)
 if(i===sections.length-1)return sec(i-1)
 const a=sec(i-1),b=sec(i)
 return a*b<=0?0:2*a*b/(a+b)
}
function profile(sections,z){
 const i=sections.findIndex(a=>a[0]>=z)-1
 const a=sections[i],b=sections[i+1],d=b[0]-a[0],t=(z-a[0])/d
 return a.map((v,k)=>v+(b[k]-v)*t*t*(3-2*t)+d*t*(1-t)*((1-t)*slope(sections,i,k)-t*slope(sections,i+1,k)))
}
// Each ray is lofted from its own cross sections at the base, joint,
// neck and distal pad. Millimetres in the shared bind frame, medial to
// lateral. [z, inside edge, outside edge, sole, crown, crown offset].
// The final station is the shoulder of a half-ellipsoid, not the tip.
const rays=[
 {cap:13.6,sections:[
  [119,-46,-12,3,43,-1],[141,-51,-15,-.4,40,-1],[158,-51,-16,.2,36,-2],
  [171,-50,-17,1.8,33.5,-1],[181,-49.8,-18,.45,30.8,.3],[195,-50,-17,-.55,28.6,.5]]},
 {cap:10.8,sections:[
  [119,-24,6,3,44,1],[144,-22,5,-.1,34,1],[158,-20,4,.6,31,.4],
  [168,-19,3,1.7,29,.2],[181,-18,2,.6,25,0],[195,-18.4,3,-.8,22.9,0]]},
 {cap:10.2,sections:[
  [115,-4,26,4,41,0],[141,-1,24,-.1,31,0],[153,0,23,.5,26,-.2],
  [163,1,22,1.4,25,-.2],[176,2,21.5,.4,20.8,0],[188,.8,22,-.8,19.7,0]]},
 {cap:9.3,sections:[
  [108,14,43,4,39,-1],[136,19,42,-.1,29,-1],[147,20,40,.5,24,-1],
  [156,21,39,1,23.5,-.6],[167,22,38,.5,19,-.3],[178,21,39,-.8,18.2,0]]},
 // Short oblique fifth. The outer wall continues directly from the ball.
 // Its basal joint is tall on the inside, then rolls inward into the pad.
 {cap:8.2,sections:[
  [86,29,39,15,32,-2],[104,29,46.5,7,34,-2],[117,30,50,1,32,-2],[127,32,52,-.1,28,-1.5],
  [137,36,54.5,.1,23.6,-.6],[145,38.6,54.8,.4,21.6,-.4],
  [154,39.8,54.2,.45,18.9,-.3],[165,39.6,53.4,-.85,16.9,0]]}
]
// The separators are sampled on the same grid as the skin. Close only the
// extraction allowance, keeping each point on its own side of the cleft.
const clefts=[[-18,171],[2,166],[22,160],[38,146]]
export function toeSection(x,z){
 const index=clefts.filter(([edge])=>x>edge).length
 const left=clefts[index-1],right=clefts[index]
 const center=[-33,-8,12,30,47][index]
 const split=x<center?left:right
 let shift=0
 if(split&&index!==4){
  const [edge,start]=split
  const blend=Math.min(1,Math.max(0,(z-start)/11))
  const ratio=Math.min(1,Math.abs((x-center)/(edge-center)))
  shift=Math.sign(x-center)*Math.min(1.4,Math.max(0,Math.abs(x-edge)-.43))*ratio*blend*blend*(3-2*blend)
 }
 // All five toes rotate subtly toward the central rays at their ends.
 const t=Math.min(1,Math.max(0,(z-[158,160,155,150,143][index])/46))
 const sweep=[.35,.35,0,-.2,-.28][index]*t*t
 return {index,shift:shift+sweep}
}
export function footField({side,ankle,toes,grid,lower,upper,join}){
 const [xs,ys,zs]=grid
 const start=lower(0,ankle.x-.066),end=upper(0,ankle.x+.066),top=upper(1,.14),bottom=lower(1,-.014)
 for(let k=lower(2,-.076);k<=upper(2,.221);k++){
  const z=zs[k]*1000
  if(z<=sections[0][0])continue
  const slice=z<165?profile(sections,z):null
  // Precompute once per Z slice. No ray evaluation in the animation loop.
  const pads=[]
  for(const {sections:rows,cap} of rays){
   const last=rows.at(-1)[0]
   // Sample beyond the distal end so the surface net interpolates the
   // closing ring against the actual end gradient instead of empty space.
   if(z<=rows[0][0]||z>last+cap+5)continue
   const [,lo,hi,sole,crown,skew]=profile(rows,Math.min(last,z))
   const end=Math.max(0,(z-last)/cap,(rows[0][0]+14-z)/11)
   const blend=Math.max(0,Math.min(1,(last-z-6)/27,(z-rows[0][0])/20))
   pads.push({cx:(hi+lo)/2,width:(hi-lo)/2,cy:(crown+sole)/2,height:(crown-sole)/2,
    skew,end,blend:.00032+.0065*blend*blend})
  }
  const segment=z<0?'Heel':z<85?'Midfoot':'Forefoot'
  // One shared sampled valley between each pair of adjacent toe pads.
  // Without a positive separator voxel the surface net can bridge a
  // sub-grid gap at the tip even when the analytic lobes are separate.
  const seams=clefts.map(([line,split])=>{
   const u=lower(0,ankle.x+side*line*.001)
   const nearest=Math.abs((xs[u]-ankle.x)*side*1000-line)<Math.abs((xs[u+1]-ankle.x)*side*1000-line)?u:u+1
   return {nearest,split,line}
  })
  for(let i=start;i<=end;i++){
   const x=(xs[i]-ankle.x)*side*1000
   if(slice){
    const [,med,lat,base,roof]=slice
    const u=(2*x-med-lat)/(lat-med)
    // Lift the medial arch while keeping the lateral bearing edge low.
    const arch=Math.exp(-(((z-43)/38)**2))
    const floor=base+arch*(2.8-7.2*u)
    const dorsal=roof-11*Math.exp(-(((z-86)/65)**2))*Math.max(0,u+.13)
    const h=(dorsal-floor)/2,w=(lat-med)/2
    if(h>.01&&Math.abs(u)<1.6)for(let j=bottom;j<=top;j++){
     const v=(ys[j]*1000-floor)/h-1
     let d=(Math.pow(Math.abs(u)**2.22+Math.abs(v)**2.22,1/2.22)-1)*Math.min(w,h)
     for(const {nearest,split} of seams)if(i===nearest)d=Math.max(d,Math.min(z-split,1.2))
     join(i,j,k,segment,d*.001,z<60?.019:.004)
    }
   }
   // Tilt the section toward the loaded side. A flattened plantar quadrant
   // and a rounder crown meet on the two side walls. Only the proximal
   // sections merge with the metatarsal fan.
   for(const {cx,width,cy,height,skew,end,blend} of pads){
    if(Math.abs(x-cx)>width+7)continue
    for(let j=bottom;j<=top&&ys[j]<.052;j++){
     const v=(ys[j]*1000-cy)/height
     const u=(x-cx-skew*v)/width
     const vertical=v<0?Math.pow(-v,2.38):v*v
     let d=(Math.sqrt(u*u+vertical+end*end)-1)*Math.min(width,height)
     for(const {nearest,split,line} of seams){
      if(z<split-4||Math.abs(x-line)>3)continue
      d=Math.max(d,Math.min(z-split,Math.max(i===nearest?.84:-5,.89-Math.abs(x-line))))
     }
     join(i,j,k,'Forefoot',d*.001,blend)
    }
   }
  }
 }
}

// Rest millimetres relative to the ankle. Positive x is lateral on either side.
// Shape and weight share the same landmark regions. The malleoli travel with
// the distal shin, the heel pad follows the hindfoot, and only the tissue
// between the two shares rotation. No changes to the sole or joint frames.
export function ankleSection(x,y,z){
 const bell=(a,b)=>Math.exp(-a*a-b*b)
 const ramp=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
 const lateral=x>0
 // Keep the medial summit inside the existing envelope. Carve back the
 // surrounding volume, primarily below and behind the summit.
 const medial=bell((y-6)/(y<6?17:24),(z-5+.13*(y-6))/17.6)
 const relief=lateral?bell((y+1)/23,(z+11)/21):medial
 const back=ramp((-z-18)/31)
 const neck=bell((y-11)/44,Math.max(0,z-7)/36)
 const achilles=back*bell((y-14)/42,0)
 const crest=ramp((Math.abs(x)-9)/19)*relief
 const recess=ramp((-x-9)/18)*(1-medial)*(
   2.35*bell((y+10)/14,(z-3)/20)+1.8*bell((y-3)/26,(z+15)/16))
 const dx=-x*(.096*neck+.155*achilles)+Math.sign(x)*crest*(lateral?6.9:8.4)+recess
 // Transition from the broad posterior pad into a recessed Achilles column.
 const dz=back*(9.3*bell((y-6)/48,0)+1.1*bell((y+19)/20,x/19))
 // Spread the shin-to-heel blend along the posterior column to avoid
 // folding the Achilles into the malleolus during plantar flexion.
 const transition=ramp((y+36+Math.min(0,-z*.24))/(65+back*22))
 const anchor=lateral?crest:ramp((-x-9)/19)*bell((y-6)/21,(z-5)/18)
 // Widen the rigid core on the shin side of each malleolus only.
 // Neutral positions are unchanged. The heel remains on its original frame.
 const core=ramp((Math.abs(x)-20)/13)*bell((y-(lateral?-1:6))/16,(z-(lateral?-11:5))/13)
 const capture=1-(1-ramp(anchor*1.12))*(1-ramp(core*1.65))
 const shin=transition+(1-transition)*capture
 return {dx,dz,shin}
}
