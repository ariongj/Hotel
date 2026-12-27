import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

await mkdir('captures',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
try {
 const page=await browser.newPage({viewport:{width:1440,height:900}, reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',err=>errors.push(String(err)))
 page.on('console',msg=>{ if(msg.type()==='warning'||msg.type()==='error')console.log(msg.text().slice(0,240)) })
 page.setDefaultTimeout(20000)
 await page.goto(pathToFileURL(resolve('index.html')).href,{waitUntil:'domcontentloaded'})
 await page.locator('h1').waitFor()
 await page.evaluate(()=>document.fonts.ready)
 assert.equal(await page.locator('.venue').count(),3)
 assert.equal(await page.locator('.hero-links button').innerText(),'Explore in 3D')
 await page.screenshot({path:'captures/desktop.png',fullPage:true})
 await page.click('[data-slide="1"]')
 assert.equal(await page.locator('.current').innerText(),'02')
 await page.click('.hero-links button')
 await page.locator('.viewport canvas').waitFor()
 for(const [id,layouts] of Object.entries({garden:['banquet','ceremony'],grand:['theatre','banquet'],studio:['boardroom','classroom'],room:[]})){
  await page.selectOption('#select-space',id)
  for(const key of layouts){
   await page.click('[data-layout="'+key+'"]')
   assert.equal(await page.getAttribute('[data-layout="'+key+'"]','aria-pressed'),'true')
  }
  for(const mode of ['model','inside','plan','photo']){
   await page.click('[data-mode="'+mode+'"]')
   await page.waitForTimeout(450)
   assert.equal(await page.locator(mode==='photo'?'.tour-image':'.viewport canvas').isVisible(),true)
   if(['model','inside'].includes(mode))await page.screenshot({path:'captures/'+id+'-'+mode+'.png'})
  }
 }
 await page.click('.tour-bottom button')
 assert.equal(await page.locator('select[name=space]').inputValue(),'room')
 await page.fill('[name=guests]','2')
 await page.click('form button')
 assert.match(await page.inputValue('textarea'),/2 guests/)
 await page.keyboard.press('Escape')
 await page.click('[data-view="list"]')
 assert.ok(await page.isVisible('.rows .more'))
 await page.click('[data-image="2"]')
 await page.keyboard.press('ArrowLeft')
 await page.waitForSelector('.lightbox img[src="images/grand.png"]')
 await page.keyboard.press('Escape')
 await page.setViewportSize({width:390,height:844})
 await page.evaluate(()=>scrollTo(0,0))
 await page.click('[data-language]')
 await page.click('[data-lang="sq"]')
 assert.equal(await page.locator('html').getAttribute('lang'),'sq')
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
 await page.screenshot({path:'captures/mobile.png',fullPage:true})
 await page.click('.hero-links button')
 await page.locator('.viewport canvas').waitFor()
 await page.waitForTimeout(650)
 await page.screenshot({path:'captures/mobile-tour.png'})
 await page.goto(pathToFileURL(resolve('Global-Hotel.html')).href,{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>document.querySelector('.hotel')?.naturalWidth>0)
 await page.click('.hero-links button')
 await page.locator('.viewport canvas').waitFor()
 await page.selectOption('#select-space','grand')
 await page.click('[data-layout="banquet"]')
 await page.click('[data-mode="inside"]')
 await page.waitForTimeout(550)
 await page.screenshot({path:'captures/portable-preview.png'})
 await page.goto(pathToFileURL(resolve('index.html')).href,{waitUntil:'domcontentloaded'})
 await page.evaluate(()=>{window.getEngine=async()=>{throw Error('Offline test')}})
 await page.click('.hero-links button')
 await page.locator('.viewport svg').waitFor()
 await page.click('[data-layout="ceremony"]')
 assert.equal(await page.locator('.viewport svg rect').count()>120,true)
 assert.deepEqual(errors,[])
 console.log('Passed the English and Albanian browser checks and 3D tour on desktop and mobile viewports.')
}finally{await browser.close()}
