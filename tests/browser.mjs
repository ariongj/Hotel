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

 async function thumbnail(name){
  const data=(await page.screenshot({type:'jpeg',quality:89})).toString('base64')
  for(let i=0;i<data.length;i+=3000)console.log('VISUAL_CHECK_'+name+' '+data.slice(i,i+3000))
 }
 await page.goto(root,{waitUntil:'domcontentloaded'})
 await page.evaluate(()=>{
  const make=createWalker
  window.createWalker=(...args)=>window.testWalker=make(...args)
 })
 await page.click('.hero-links [data-tour]')
 await page.waitForSelector('.viewport canvas')
 await page.waitForSelector('[data-guide][aria-pressed="true"]')
 await page.click('[data-guide]')
 for(const id of ['arrival','garden','grand','studio','room']){
  await page.selectOption('#select-space',id)
  await page.waitForTimeout(1250)
  await thumbnail('walk'+id)
  for(const f of ({room:[.412,.95],garden:[.27],grand:[.18]}[id]||[])){
   await page.evaluate(f=>testWalker.goTo(f),f)
   await page.waitForTimeout(1100)
   await thumbnail(id+Math.round(f*100))
  }
  if(id==='garden'){
   await page.keyboard.down('w')
   await page.waitForTimeout(1300)
   await page.keyboard.up('w')
  }
 }
 await page.setViewportSize({width:390,height:844})
 await page.selectOption('#select-space','garden')
 await page.waitForTimeout(1100)
 await thumbnail('walkmobile')
 assert.deepEqual(errors,[])
}finally{await browser.close();http.close()}