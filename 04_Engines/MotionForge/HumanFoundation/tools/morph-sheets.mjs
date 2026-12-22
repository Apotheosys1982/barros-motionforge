import {open} from './open.mjs'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [before,after,reference]=process.argv.slice(2)
const out='proof/refinement/'
const bytes=read(reference)
assert.equal(createHash('sha256').update(bytes).digest('hex'),read(out+'authority.sha256','utf8').trim().split('\n').at(-1).split(' ')[0])
const names=JSON.parse(read(before+'/views.json'))
await open(async p=>{
 for(const [file,start] of [['Hands',0],['Feet',6]]){
  const tiles=[]
  for(let index=start;index<start+6;index++)for(let mode=0;mode<3;mode++)
   for(const dir of [before,after])tiles.push('data:image/png;base64,'+read(dir+'/'+index+'-'+mode+'.png').toString('base64'))
  const result=await p.evaluate(async({tiles,names,file,ref})=>{
   const load=async src=>{const im=new Image();im.src=src;await im.decode();return im}
   const imgs=await Promise.all(tiles.map(load)),sheet=await load(ref)
   const page=(w,h)=>{const c=foundation.canvas(w,h),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.imageSmoothingQuality='high';return g}
   const text=(g,s,x,y,n,bold=true,align='left')=>{g.font=(bold?'bold ':'')+n+'px Helvetica';g.textAlign=align;g.fillStyle='#222428';g.fillText(s,x,y)}
   const rule=(g,y)=>{g.fillStyle='#c5c6c9';g.fillRect(22,y,g.canvas.width-44,2)}
   const png=g=>g.canvas.toDataURL().split(',')[1]
   const g=page(1440,3070)
   text(g,'MotionForge Studio    /    '+file,28,56,36)
   text(g,'MF-HUMAN-REFINEMENT-002     •     ITERATION 02',1410,54,22,false,'right')
   rule(g,83)
   ;['A    Original  1.2.1','B    Operator standard','C    Studio candidate'].forEach((x,i)=>text(g,x,i*480+240,134,27,true,'center'))
   // The reference is the operator's original 4 × 3 arrangement.
   // Discard the outer black margins and dividers. Preserve aspect ratio.
   for(let r=0;r<6;r++){
    const panel=(file==='Hands'?0:6)+r
    const x=[2,294,586,879][panel%4],y=[28,321,613][Math.floor(panel/4)]
    const top=158+r*485
    rule(g,top)
    for(let j of [0,1])g.drawImage(imgs[r*6+2+j],j*480*2+27,top+8,426,426)
    g.drawImage(sheet,x,y,287,287,507,top+8,426,426)
    text(g,names[r],720,top+464,24,false,'center')
   }
   const h=page(1980,2380)
   text(h,'MotionForge Studio    /    '+file+'    /    Matched cameras',24,52,36)
   ;['Silhouette','Structural','Skeletal'].forEach((m,i)=>text(h,m,330+i*660,101,27,true,'center'))
   for(let i=0;i<6;i++){
    const t=116+375*i
    rule(h,t)
    imgs.slice(i*6,i*6+6).forEach((im,j)=>h.drawImage(im,j*330,t+6,330,330))
    text(h,names[i],26,t+360,25)
    text(h,'Each pair     /     Original 1.2.1    →    Candidate',1952,t+360,22,false,'right')
   }
   return [png(g),png(h)]
  },{tiles,names:names.slice(start,start+6),file,ref:'data:image/jpeg;base64,'+bytes.toString('base64')})
  result.forEach((b,i)=>write(out+file+(i?'-passes':'')+'.png',Buffer.from(b,'base64')))
 }
})
