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
 await page.evaluate(()=>{
  const make=createWalker
  window.createWalker=(host,camera,...args)=>{
   window.observedCamera=camera
   return window.testWalker=make(host,camera,...args)
  }
 })
 await page.click('.hero-links [data-tour]')
 await page.waitForSelector('.viewport canvas',{timeout:60000})
 await page.waitForSelector('.wait',{state:'hidden'})
 await page.waitForTimeout(1000)
 async function shot(label){
  await page.waitForTimeout(750)
  const data=(await page.screenshot({type:'jpeg',quality:80,timeout:60000})).toString('base64')
  for(let i=0;i<data.length;i+=3000)console.log('VISUAL_CHECK_'+label+' '+data.slice(i,i+3000))
 }
 async function move(code,steps,turn=0){
  await page.evaluate(([code,steps,turn])=>{
   if(turn)testWalker.turn(turn,0)
   window.dispatchEvent(new KeyboardEvent('keydown',{code}))
   for(let i=0;i<steps;i++)testWalker.tick(1/60)
   window.dispatchEvent(new KeyboardEvent('keyup',{code}))
   console.log('Crossing',observedCamera.position.x,observedCamera.position.z)
  },[code,steps,turn])
 }
 await shot('freearrival')
 await move('KeyW',389)
 await shot('frontdoor')
 await move('KeyW',85)
 await shot('freelobby')
 await move('KeyW',119)
 await move('KeyW',37,-327)
 await shot('sideopen')
 await move('KeyW',41)
 await shot('sidein')
 await page.selectOption('#select-space','lobby')
 await move('KeyW',507)
 await shot('toGarden')
 await move('KeyW',72)
 await shot('freegarden')
 await page.selectOption('#select-space','room')
 await shot('freeroom')
 await page.setViewportSize({width:390,height:844})
 await page.click('[data-map]')
 await shot('mapmobile')
 assert.deepEqual(errors,[])
}finally{await browser.close();http.close()}