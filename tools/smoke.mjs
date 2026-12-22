import {chromium} from '../04_Engines/WorldForge/node_modules/playwright-core/index.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const live=process.argv[2]
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const phone of [false,true]){
 const errors=[]
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1120,height:700},isMobile:phone,hasTouch:phone,offline:!live})
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(live||pathToFileURL('04_Engines/MotionForge/HumanFoundation/HumanFoundationLab.html').href)
 await p.waitForFunction(()=>window.foundation)
 assert.deepEqual(await p.evaluate(()=>[foundation.poses.length,Object.keys(foundation.state.nodes).length,document.querySelector('#passes [aria-pressed=true]').innerText]),[49,113,'Skeletal'])
 for(const mode of [0,1,2,3]){
  const sel='[data-mode="'+mode+'"]'
  await (phone?p.tap(sel):p.click(sel))
  assert.equal(await p.getAttribute(sel,'aria-pressed'),'true')
 }
 await p.selectOption('#family','Dynamics')
 await p.selectOption('#pose','jump')
 assert.deepEqual(await p.evaluate(()=>[foundation.state.dynamics.key,Object.keys(foundation.state.muscles).length]),['jump',16])
 if(live)assert.equal(await p.getAttribute('meta[name="twitter:card"]','content'),'summary_large_image')
 assert.deepEqual(errors,[])
 console.log(phone?'touch emulation':'desktop',live?'online':'offline','49 poses, 113 landmarks, Skeletal startup, four passes and jump OK')
 await p.close()
 }
}finally{await browser.close()}
