import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {pathToFileURL} from 'node:url'
import {resolve,extname} from 'node:path'
const http=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname.slice(1)
 if(!/^(?:[a-zA-Z-]+\.html|mark\.svg|(?:src|textures|images)\/[a-zA-Z0-9_-]+\.(?:js|css|jpg))$/.test(path)){res.writeHead(404);res.end();return}
 try{
  const content=await readFile(path)
  res.setHeader('Content-Type',({'.jpg':'image/jpeg','.css':'text/css','.js':'text/javascript','.html':'text/html','.svg':'image/svg+xml'})[extname(path)])
  res.end(content)
 }catch{res.writeHead(404);res.end()}
})
await new Promise(done=>http.listen(0,'127.0.0.1',done))
const root='http://127.0.0.1:'+http.address().port+'/index.html'
await mkdir('captures',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
try {
 const page=await browser.newPage({viewport:{width:1310,height:810}, reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',err=>{console.log('Renderer error',String(err));errors.push(String(err))})
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){console.log('Browser log',m.text().slice(0,1024));if(/THREE|shader error|Unavailable finish/i.test(m.text())&&m.type()!=='warning'||m.text().includes('Unavailable finish'))errors.push(m.text().slice(0,320))}})
 page.setDefaultTimeout(30000)
 await page.goto(root,{waitUntil:'domcontentloaded'})
 await page.locator('h1').waitFor()
 await page.evaluate(()=>document.fonts.ready)
 assert.equal(await page.locator('.venue').count(),3)
 assert.equal(await page.locator('.gallery-grid button').count(),15)
 assert.equal(await page.locator('.venue-img img').count(),3)
 assert.equal(await page.locator('.hero-links [data-tour]').innerText(),'Tour the hotel')
 await page.screenshot({path:'captures/desktop.png',fullPage:true})
 await page.click('[data-auto]')
 assert.equal(await page.getAttribute('[data-auto]','aria-label'),'Pause slideshow')
 await page.click('[data-slide="1"]')
 assert.equal(await page.locator('.current').innerText(),'02')
 await page.evaluate(()=>{
  const make=createWalker
  window.createWalker=(host,camera,...rest)=>{
   window.observedCamera=camera
   const walker=make(host,camera,...rest)
   window.testWalker=walker
   return walker
  }
 })
 await page.click('.hero-links [data-tour]')
 await page.locator('.viewport canvas').waitFor()
 await page.waitForSelector('[data-guide][aria-pressed="true"]')
 assert.equal(await page.inputValue('#select-space'),'arrival')
 for(const stop of ['garden','grand','studio','room']){
  await page.evaluate(()=>window.testWalker.goTo(.99999))
  await page.waitForFunction(id=>document.querySelector('#select-space').value===id&&document.querySelector('[data-guide]').ariaPressed==='true',stop)
  console.log('Guided transition to',stop)
 }
 await page.click('[data-guide]')
 await page.click('[data-camera="reset"]')
 await page.waitForFunction(()=>window.observedCamera.position.z>3.82)
 const start=await page.evaluate(()=>observedCamera.position.z)
 await page.keyboard.down('w')
 await page.waitForFunction(z=>observedCamera.position.z<z-.045,start)
 await page.keyboard.up('w')
 const before=await page.evaluate(()=>observedCamera.position.z)
 await page.mouse.move(...await page.locator('.walk-stick').evaluate(el=>{const b=el.getBoundingClientRect();return [b.x+b.width*.5,b.y+b.height*.22]}))
 await page.mouse.down()
 await page.waitForFunction(z=>observedCamera.position.z<z-.043,before)
 await page.mouse.up()
 await page.waitForTimeout(250)
 const afterMovement=await page.evaluate(()=>observedCamera.position.z)
 await page.click('[data-mode="photo"]')
 await page.click('[data-mode="inside"]')
 await page.waitForTimeout(450)
 assert.equal(await page.evaluate(()=>observedCamera.position.z),afterMovement)
 console.log('Verified keyboard movement, the on-screen pad and photo comparison without losing the viewpoint')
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
 await page.click('[data-mode="model"]')
 await page.click('[data-camera="motion"]')
 assert.equal(await page.getAttribute('[data-camera="motion"]','aria-pressed'),'true')
 await page.click('[data-camera="fill"]')
 assert.ok(await page.isVisible('.immersive .viewport'))
 await page.click('[data-camera="fill"]')
 await page.click('.tour-bottom [data-inquire]')
 assert.equal(await page.locator('select[name=space]').inputValue(),'room')
 await page.fill('[name=guests]','2')
 await page.fill('[name=note]','A quiet room & late arrival')
 await page.click('form button')
 assert.match(await page.inputValue('textarea'),/A quiet room & late arrival/)
 await page.click('[data-edit]')
 assert.equal(await page.inputValue('[name=note]'),'A quiet room & late arrival')
 await page.click('form button')
 assert.match(await page.inputValue('textarea'),/2 guests/)
 await page.keyboard.press('Escape')
 await page.click('[data-view="list"]')
 assert.ok(await page.isVisible('.rows .more'))
 await page.click('.gallery-grid [data-image="2"]')
 await page.keyboard.press('ArrowLeft')
 await page.waitForSelector('.lightbox img[src="images/post1.jpg"]')
 await page.keyboard.press('Escape')
 await page.click('[data-filter="stay"]')
 assert.ok((await page.locator('.gallery-grid button:visible').count())>0)
 await page.locator('.gallery-grid button:visible').first().click()
 await page.keyboard.press('ArrowLeft')
 assert.ok(await page.isVisible('.lightbox figcaption'))
 await page.keyboard.press('Escape')
 await page.click('[data-filter="all"]')
 await page.setViewportSize({width:390,height:844})
 await page.evaluate(()=>scrollTo(0,0))
 await page.click('[data-language]')
 await page.click('[data-lang="sq"]')
 assert.equal(await page.locator('html').getAttribute('lang'),'sq')
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
 await page.screenshot({path:'captures/mobile.png',fullPage:true})
 await page.click('.hero-links [data-tour]')
 await page.locator('.viewport canvas').waitFor()
 await page.waitForTimeout(650)
 await page.screenshot({path:'captures/mobile-tour.png'})
 await page.goto(pathToFileURL(resolve('Global-Hotel.html')).href,{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>document.querySelector('.scene.shown')?.naturalWidth>0)
 await page.click('.hero-links [data-tour]')
 await page.locator('.viewport canvas').waitFor()
 await page.selectOption('#select-space','grand')
 await page.click('[data-layout="banquet"]')
 await page.click('[data-mode="inside"]')
 await page.waitForTimeout(550)
 await page.screenshot({path:'captures/portable-preview.png'})
 await page.goto(root,{waitUntil:'domcontentloaded'})
 await page.evaluate(()=>{window.getEngine=async()=>{throw Error('Offline test')}})
 await page.click('.hero-links [data-tour]')
 await page.locator('.viewport svg').waitFor()
 await page.selectOption('#select-space','garden')
 await page.click('[data-layout="ceremony"]')
 assert.equal(await page.locator('.viewport svg rect').count()>120,true)
 await page.click('.tour-bottom [data-inquire]')
 assert.equal(await page.inputValue('[name="layout"]'),'ceremony')
 await page.selectOption('[name="activity"]','0')
 await page.click('form button')
 assert.match(await page.inputValue('textarea'),/Ceremony|Ceremoni/)
 await page.keyboard.press('Escape')
 for(const width of [320,768,1024,1600]){
  await page.setViewportSize({width,height:800})
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
 }
 assert.deepEqual(errors,[])
 console.log('Passed the English and Albanian browser checks and 3D tour on desktop and mobile viewports.')
}finally{await browser.close();http.close()}
