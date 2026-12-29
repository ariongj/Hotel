// Run against a local HTTP server, or pass the Pages root as HOTEL_URL.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'

const target=process.env.HOTEL_URL || 'http://127.0.0.1:4178/'
const launch=process.env.HOTEL_BROWSER?{executablePath:process.env.HOTEL_BROWSER}:{channel:'chrome'}
const browser=await chromium.launch(launch)
await mkdir('captures',{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
 p.setDefaultTimeout(12000)
 await p.goto(target,{waitUntil:'domcontentloaded'})
 await p.waitForSelector('.hero')
 await p.evaluate(()=>document.fonts.ready)
 const snap=name=>p.screenshot({path:'captures/'+name+'.jpg',quality:89})
 const tap=selector=>p.locator(selector).tap()
 const noOverflow=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),p.viewportSize().width)
 const to=selector=>p.evaluate(q=>document.querySelector(q).scrollIntoView({behavior:'instant'}),selector)
 const close=async()=>{
  await tap('[data-close]')
  await p.waitForFunction(()=>!document.querySelector('dialog').open&&!history.state?.hotelOverlay)
 }
 const client=await p.context().newCDPSession(p)
 const swipe=async y=>{
  for(const [type,x] of [['touchStart',295],['touchMove',225],['touchMove',90],['touchEnd',0]]){
   await client.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
  }
 }
 await snap('phone-home')
 await swipe(261)
 await p.waitForFunction(()=>document.querySelector('.current').innerText==='02')
 await tap('[data-slide="-1"]')
 await tap('.hero-links [data-inquire]')
 assert.equal(await p.inputValue('select[name=space]'),'event')
 assert.ok(await p.locator('[name=layout]').isHidden())
 await p.selectOption('[name=activity]','3')
 await p.fill('[name=guests]','16')
 await tap('.inquiry form [type=submit]')
 const draft=await p.inputValue('.inquiry-review textarea')
 assert.match(draft,/recommend an event space.*Workshop/)
 assert.match(draft,/16 guests/)
 assert.match(await p.getAttribute('[data-sms]','href'),/^sms:/)
 await tap('[data-edit]')
 assert.equal(await p.inputValue('[name=activity]'),'3')
 await close()
 await tap('[data-menu]')
 await tap('.mobile [href="#spaces"]')
 await p.waitForSelector('.mobile-dock')
 await snap('phone-spaces')
 assert.equal(await p.getAttribute('.mobile-dock a','href'),'tel:+38344817817')
 for(const id of ['garden','grand','studio']){
  await tap('.venue-actions [data-inquire="'+id+'"]')
  assert.equal(await p.inputValue('select[name=space]'),id)
  await noOverflow()
  if(id==='garden'){
   await snap('phone-enquiry')
   await p.goBack()
   await p.waitForSelector('dialog',{state:'hidden'})
   assert.ok(p.url().includes('#spaces'))
  }else await close()
 }
 await to('#spaces')
 await tap('[data-view="list"]')
 await snap('phone-list')
 await tap('[data-view="grid"]')
 await tap('.mobile-dock [data-inquire]')
 assert.equal(await p.inputValue('select[name=space]'),'')
 await close()
 await to('#gallery')
 await tap('[data-filter="stay"]')
 await tap('[data-more]')
 assert.equal(await p.locator('.gallery-grid button:visible').count(),6)
 await tap('.gallery-grid button:visible >> nth=0')
 await snap('phone-photo')
 await swipe(258)
 await p.waitForFunction(()=>document.querySelector('.photo-controls span').textContent.startsWith('02'))
 await close()
 await tap('[data-filter="all"]')
 await tap('[data-more]')
 assert.equal(await p.locator('.gallery-grid button:visible').count(),15)
 await tap('[data-more]')
 await tap('.questions details:first-child summary')
 assert.ok(await p.locator('.questions details:first-child p').isVisible())
 await to('#contact')
 await snap('phone-contact')
 for(const language of ['sq','en']){
  await to('#home')
  await tap('[data-language]')
  await tap('[data-lang="'+language+'"]')
  for(const [width,height] of [[320,568],[360,640],[375,667],[390,844],[430,932],[550,900],[844,390],[768,1024],[1024,768],[1280,750],[1440,900]]){
   await p.setViewportSize({width,height})
   await noOverflow()
   assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.hero-links button')].every(el=>el.scrollWidth<=el.offsetWidth+1)))
   if(language==='sq'&&width===320)await snap('small-home')
  }
 }
 assert.deepEqual(errors,[])
 console.log('Phone navigation, swipe, Back, FAQs, venue enquiries and 11 sizes in both languages passed.')
}finally{await browser.close()}
