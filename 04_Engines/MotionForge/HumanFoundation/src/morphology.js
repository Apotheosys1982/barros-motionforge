// Cross sections in mm along the canonical ankle's +Z axis.
// z, medial edge, lateral edge, platform, instep. Only the bind field changes.
// Matched to the operator's Iteration 02 side and dorsal outlines at a
// common foot length. Preserve ankle and digit axes in the canonical frame.
const sections=[
 [-74,-1,1,35,38],[-72,-11,13,26,48],[-66,-21,22,13,63],
 [-56,-28,30,3.5,84],[-44,-32,34,.1,103],[-27,-33,35,0,107],
 [-10,-34,34,.25,110],[10,-34,36,3.6,108],[29,-32,38,6.4,101],
 [48,-33,40,6,92],[70,-37,44,3.8,79],[92,-44,48,1,66],
 [115,-49,52.6,0,52],[130,-50,52.6,0,44],[140,-49,51,1,38],
 [147,-48,38,2,35],[153,-44,13,7,32],[160,-39,-22,14,26],[163,-34,-32,18,21]
]
// Shape-preserving cubic interpolation avoids bulges around the ball and heel.
function slope(i,k){
 const sec=j=>(sections[j+1][k]-sections[j][k])/(sections[j+1][0]-sections[j][0])
 if(!i)return sec(i)
 if(i===sections.length-1)return sec(i-1)
 const a=sec(i-1),b=sec(i)
 return a*b<=0?0:2*a*b/(a+b)
}
function profile(z){
 const i=sections.findIndex(a=>a[0]>=z)-1
 const a=sections[i],b=sections[i+1],d=b[0]-a[0],t=(z-a[0])/d
 return a.map((v,k)=>v+(b[k]-v)*t*t*(3-2*t)+d*t*(1-t)*((1-t)*slope(i,k)-t*slope(i+1,k)))
}
const toeCurve=name=>({Hallux:.0042,SecondToe:.0026,ThirdToe:.0011,FourthToe:-.0005})[name]
// Seam positions are shared between field extraction and the skin weights.
// A compact grid can retain the separation, then the bind mesh restores
// the narrower interdigital space and staggered pad silhouettes.
const clefts=[[-18,168],[2,163],[22,157],[38,149]]
export function toeSection(x,z){
 const index=clefts.filter(([edge])=>x>edge).length
 const left=clefts[index-1],right=clefts[index]
 const center=[-33,-8,12,30,46][index]
 const split=x<center?left:right
 let shift=0
 if(split){
  const [edge,start]=split
  const blend=Math.min(1,Math.max(0,(z-start)/11))
  const ratio=Math.min(1,Math.abs((x-center)/(edge-center)))
  shift=Math.sign(x-center)*Math.min(.97,Math.max(0,Math.abs(x-edge)-.48))*ratio*blend*blend*(3-2*blend)
 }
 // All five toes rotate subtly toward the central rays at their ends.
 const t=Math.min(1,Math.max(0,(z-[158,160,155,150,143][index])/46))
 const sweep=[1.1,.8,.05,-.8,-1.6][index]*t*t
 return {index,shift:shift+sweep}
}
export function footField({side,ankle,toes,grid,lower,upper,join}){
 const [xs,ys,zs]=grid
 const start=lower(0,ankle.x-.066),end=upper(0,ankle.x+.066),top=upper(1,.14),bottom=lower(1,-.014)
 for(let k=lower(2,-.076);k<=upper(2,.221);k++){
  const z=zs[k]*1000
  if(z<=-74)continue
  const slice=z<163?profile(z):null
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
    const floor=base+arch*(5-12*u)
    const dorsal=roof-10*Math.exp(-(((z-83)/61)**2))*Math.max(0,u+.18)
    const h=(dorsal-floor)/2,w=(lat-med)/2
    if(h>.01&&Math.abs(u)<1.6)for(let j=bottom;j<=top;j++){
     const v=(ys[j]*1000-floor)/h-1
     let d=(Math.pow(Math.abs(u)**2.22+Math.abs(v)**2.22,1/2.22)-1)*Math.min(w,h)
     for(const {nearest,split} of seams)if(i===nearest)d=Math.max(d,Math.min(z-split,1.2))
     join(i,j,k,segment,d*.001,z<60?.019:.004)
    }
   }
   // Five independent distal volumes. The toe pad sits below the curved
   // shaft. The upper profile slopes across the toes toward the lateral edge.
   for(let n=0;n<toes.length;n++){
    const [name,offset,root,lengths,radius]=toes[n]
    const along=z-root*1000,r=radius*1000
    const length=lengths.reduce((a,b)=>a+b)*1000
    if(along< -18||along>length+r+6)continue
    const t=Math.max(0,Math.min(1,along/length))
    const rootBlend=Math.max(0,1-1.86*t)
    const pad=Math.exp(-(((t-.95)/.29)**2))
    // A small lateral eminence at the fifth metatarsal, then an inward
    // curve into the distal pad. Keep the chain inside the toe envelope.
    const little=name==='FifthToe'
    const pip=Math.exp(-(((along-lengths[0]*1000)/6.7)**2))
    const joint=Math.exp(-(((along-2)/12)**2))
    const bend=little ? .07*joint-4.05*t**1.65:
      toeCurve(name)*1000*t*t-[1.2,0,-.4,-.6][n]*Math.sin(Math.PI*t)
    const dx=x-offset*1000-bend
    if(Math.abs(dx)>1.8*r)continue
    const width=little?6.65+.65*joint+1.06*pip+.78*pad:
      [15.1,11,9.9,8.7][n]*(.97+.15*rootBlend+.065*pad+.032*pip-.066*t)
    const end=length+[-3,-1,-.6,-1.15,-2.6][n]
    const cap=Math.max(0,along-end,-along-7)
    const topY=little?20-7.8*t+2.2*pip+1.6*pad+3.85*joint:
      [36,32,29,26][n]-[14,12,11,10][n]*t**1.55+2.15*pad+.78*pip
    const baseY=.05+1.05*Math.sin(Math.PI*t)**2
    const cy=(topY+baseY)*.5,half=(topY-baseY)*.5
    for(let j=bottom;j<=top&&ys[j]<.046;j++){
     const v=(ys[j]*1000-cy)/half
     const u=dx/width
     let d=(Math.hypot(u,v,cap/(r*(little ? .93 : 1.24)))-1)*r
     for(const {nearest,split,line} of seams){
      if(z<split-3||Math.abs(x-line)>3)continue
      const channel=Math.min(z-split,Math.max(i===nearest?.67:-5,.91-Math.abs(x-line)))
      d=Math.max(d,channel)
     }
     join(i,j,k,'Forefoot',d*.001,.00025+.006*rootBlend+(little ? .004*joint : 0))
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
 const medial=bell((y-6)/(y<6?15.2:22),(z-5+.13*(y-6))/14.6)
 const relief=lateral?bell((y+1)/20,(z+11)/17):medial
 const back=ramp((-z-18)/31)
 const neck=bell((y-11)/44,Math.max(0,z-7)/36)
 const achilles=back*bell((y-14)/42,0)
 const crest=ramp((Math.abs(x)-9)/19)*relief
 const recess=ramp((-x-9)/18)*(1-medial)*(
   2.35*bell((y+10)/14,(z-3)/20)+1.8*bell((y-3)/26,(z+15)/16))
 const dx=-x*(.133*neck+.185*achilles)+Math.sign(x)*crest*(lateral?9.0:11.2)+recess
 const dz=back*(9.9*bell((y-11)/41,0)+1.8*bell((y+44)/23,0))
 const transition=ramp((y+36+Math.min(0,-z*.24))/65)
 const anchor=lateral?crest:ramp((-x-9)/19)*bell((y-6)/21,(z-5)/18)
 const shin=transition+(1-transition)*ramp(anchor*1.24)
 return {dx,dz,shin}
}
