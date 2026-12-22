import {chromium} from '../../../WorldForge/node_modules/playwright-core/index.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const phone of [false,true]){
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1120,height:760},isMobile:phone,hasTouch:phone,offline:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-900))})
 await p.goto(pathToFileURL('HumanFoundationLab.html').href+'?study=curl')
 await p.waitForFunction(()=>window.foundation)
 for(const [key,x] of [['curl',.44],['jump',.34],['land',.32]]){
  await p.selectOption('#pose',key)
  const info=await p.evaluate(x=>{
   const f=foundation
   f.show(x); f.render()
   const g=f.ink.skin.geo.attributes
   const values=g.muscle.array
   const count=values.reduce((a,b,i)=>a+(i%2&&b>.10?1:0),0)
   return [count,f.state.dynamics.phase,document.body.scrollWidth,innerWidth]
  },x)
  console.log(key,info)
  await p.screenshot({path:'/tmp/mf-'+key+phone+'.png'})
  assert(info[0]>100&&info[2]<=info[3])
 }
 await p.click('#play');await p.waitForTimeout(170);await p.click('#play')
 assert(await p.evaluate(()=>foundation.t>.32))
 for(const mode of [0,1,2,3]){
  await p.click('[data-mode="'+mode+'"]')
  assert.equal(await p.getAttribute('[data-mode="'+mode+'"]','aria-pressed'),'true')
 }
 await p.click('#details'); await p.click('#item-studies');await p.click('#item-jump')
 await p.selectOption('#family','General')
 await p.click('[data-mode="2"]')
 assert.deepEqual(errors,[])
 await p.close()
 }
}finally{await browser.close()}
