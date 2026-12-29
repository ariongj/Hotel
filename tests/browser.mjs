import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {pathToFileURL} from 'node:url'
import {resolve,extname} from 'node:path'
const http=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname.slice(1)
 if(!/^(?:[a-zA-Z-]+\.html|mark\.svg|(?:src|textures|fonts|images|images\/thumb)\/[a-zA-Z0-9_-]+\.(?:js|css|jpg|woff2|webp))$/.test(path)){res.writeHead(404);res.end();return}
 try{
  const content=await readFile(path)
  res.setHeader('Content-Type',({'.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg','.css':'text/css','.js':'text/javascript','.html':'text/html','.svg':'image/svg+xml'})[extname(path)])
  res.end(content)
 }catch{res.writeHead(404);res.end()}
})
await new Promise(done=>http.listen(0,'127.0.0.1',done))
const root='http://127.0.0.1:'+http.address().port+'/index.html'
await mkdir('captures',{recursive:true})
const browser=await chromium.launch({...(process.env.HOTEL_BROWSER?{executablePath:process.env.HOTEL_BROWSER}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
try {
 const page=await browser.newPage({viewport:{width:1310,height:810}, reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',err=>{console.log('Renderer error',String(err));errors.push(String(err))})
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){console.log('Browser log',m.text().slice(0,1024));if(/THREE|shader error|Unavailable finish/i.test(m.text())&&m.type()!=='warning'||m.text().includes('Unavailable finish'))errors.push(m.text().slice(0,320))}})
 page.setDefaultTimeout(60000)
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
   const tick=walker.tick
   walker.tick=dt=>{
    const before=camera.position.z
    const moving=tick(dt)
    window.walking=moving
    if(window.captureFirstStep&&camera.position.z!==before){
     window.firstStep=before-camera.position.z
     window.captureFirstStep=false
    }
    return moving
   }
   return walker
  }
 })
 await page.click('.hero-links [data-tour]')
 await page.locator('.viewport canvas').waitFor()
 await page.waitForSelector('[data-map]')
 await page.waitForSelector('.wait',{state:'hidden'})
 assert.equal(await page.inputValue('#select-space'),'arrival')
 await page.evaluate(()=>window.walkCanvas=document.querySelector('.viewport canvas'))
 await page.waitForTimeout(600)
 const start=await page.evaluate(()=>observedCamera.position.z)
 assert.equal(start,8.2)
 await page.evaluate(()=>window.captureFirstStep=true)
 await page.keyboard.down('w')
 await page.waitForFunction(z=>observedCamera.position.z<z-.045,start)
 await page.keyboard.up('w')
 const firstStep=await page.evaluate(()=>window.firstStep)
 assert.ok(firstStep>0&&firstStep<=.042,'Unexpected first step after idle '+firstStep)
 console.log('Verified first step after idle', firstStep)
 await page.waitForFunction(()=>window.walking===false)
 const before=await page.evaluate(()=>observedCamera.position.z)
 await page.mouse.move(...await page.locator('.walk-stick').evaluate(el=>{const b=el.getBoundingClientRect();return [b.x+b.width*.5,b.y+b.height*.22]}))
 await page.mouse.down()
 await page.waitForFunction(z=>observedCamera.position.z<z-.043,before)
 await page.mouse.up()
 await page.waitForFunction(()=>window.walking===false)
 const afterMovement=await page.evaluate(()=>observedCamera.position.z)
 await page.click('[data-mode="photo"]')
 await page.click('[data-mode="inside"]')
 await page.waitForTimeout(450)
 assert.equal(await page.evaluate(()=>observedCamera.position.z),afterMovement)
 console.log('Verified keyboard movement, the on-screen pad and photo comparison without losing the viewpoint')
 await page.click('[data-camera="reset"]')
 assert.equal(await page.evaluate(()=>observedCamera.position.z),start)
 // Advance the real controller in small increments even on software-rendered CI.
 await page.keyboard.down('w')
 for(const [name,limit] of [['lobby',-11],['garden',-35]]){
  const info=await page.evaluate(z=>{
   const camera=window.observedCamera
   for(let i=0;i<1100&&camera.position.z>z;i++){
    const before=camera.position.z
    testWalker.tick(1/60)
    if(Math.abs(camera.position.z-before)>.045)throw Error('Camera discontinuity '+before+' to '+camera.position.z+' on step '+i)
   }
   return [document.querySelector('#select-space').value,walkCanvas===document.querySelector('.viewport canvas')]
  },limit)
  assert.deepEqual(info,[name,true])
  await page.screenshot({path:'captures/walk-'+name+'.png'})
 }
 await page.keyboard.up('w')
 await page.click('[data-map]')
 await page.click('[data-walk="room"]')
 await page.waitForSelector('[data-end]')
 await page.evaluate(()=>{
  for(let i=0;i<950&&!document.querySelector('[data-end]').hidden;i++)testWalker.tick(1/60)
 })
 assert.equal(await page.inputValue('#select-space'),'room')
 await page.click('[data-map]')
 await page.click('[data-walk="all"]')
 await page.waitForSelector('[data-end]')
 await page.keyboard.press('s')
 assert.ok(await page.isHidden('[data-end]'))
 console.log('Walked through the front and garden doors, followed the map to the guest room and took manual control')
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
 await page.click('[data-map]')
 assert.ok(await page.isVisible('[data-walk="garden"]'))
 await page.screenshot({path:'captures/mobile-tour.png'})
 // Test the export against this checkout, including images which are not yet on Pages.
 await page.route('https://ariongj.github.io/Hotel/**',async route=>{
  const url=new URL(route.request().url())
  const local=new URL(url.pathname.slice('/Hotel/'.length),root)
  const response=await route.fetch({url:local.href})
  await route.fulfill({response,headers:{...response.headers(),'access-control-allow-origin':'*'}})
 })
 await page.goto(process.env.HOTEL_BROWSER?new URL('Global-Hotel.html',root).href:pathToFileURL(resolve('Global-Hotel.html')).href,{waitUntil:'domcontentloaded'})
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
 await page.close()
 process.env.HOTEL_URL=root
 await import('./mobile.mjs')
}finally{await browser.close();http.close()}
