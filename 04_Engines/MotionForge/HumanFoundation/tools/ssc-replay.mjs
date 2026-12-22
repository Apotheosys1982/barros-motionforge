import {open} from './open.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
await open(async p=>{
 await p.selectOption('#family','Dynamics')
 await p.selectOption('#pose','jump')
 const pose=()=>p.evaluate(()=>{
  const f=foundation;f.show(.447);f.render()
  return JSON.parse(JSON.stringify(f.definition()))
 })
 const a=await pose()
 await p.click('#play');await p.waitForFunction(()=>foundation.t>.49);await p.click('#play')
 assert.deepEqual(await pose(),a)
 await p.selectOption('#speed','-1');await p.click('#play');await p.waitForFunction(()=>foundation.t<.4);await p.click('#play')
 assert.deepEqual(await pose(),a)
 await p.click('#export')
 const [download]=await Promise.all([p.waitForEvent('download'),p.click('#item-pose')])
 assert.deepEqual(JSON.parse(fs.readFileSync(await download.path())),a)
 await p.click('#compare');await p.click('#item-control')
 await p.click('#compare');await p.click('#item-off')
 assert.deepEqual(await pose(),a)
 await p.click('#restart');assert.deepEqual(await pose(),a)
 console.log('Forward, reverse, export, comparison, restart and seek return identical definitions')
})
