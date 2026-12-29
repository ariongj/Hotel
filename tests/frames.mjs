import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {resolve,extname} from 'node:path'
const http=createServer(async(req,res)=>{
 const route=new URL(req.url,'http://localhost').pathname.slice(1)
 const path=route.replace(/^previous\//,'')
 if(!/^(?:[a-zA-Z-]+\.html|mark\.svg|(?:src|textures|fonts|images|images\/thumb)\/[a-zA-Z0-9_-]+\.(?:js|css|jpg|woff2|webp))$/.test(path)){res.writeHead(404);res.end();return}
 try{
  const content=await readFile(route)
  res.setHeader('Content-Type',({'.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg','.css':'text/css','.js':'text/javascript','.html':'text/html','.svg':'image/svg+xml'})[extname(path)])
  res.end(content)
 }catch{res.writeHead(404);res.end()}
})
await new Promise(done=>http.listen(0,'127.0.0.1',done))
const root='http://127.0.0.1:'+http.address().port+'/'
await mkdir('captures',{recursive:true})
const browser=await chromium.launch({...(process.env.HOTEL_BROWSER?{executablePath:process.env.HOTEL_BROWSER}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})

try {
 for(const [version,path] of [['previous','previous/'],['current','']]){
  const page=await browser.newPage({viewport:{width:1080,height:740},reducedMotion:'reduce'})
  page.setDefaultTimeout(90000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,500))})
  await page.goto(root+path+'index.html',{waitUntil:'domcontentloaded'})
  await page.evaluate(()=>{
   const make=createWalker,engine=getEngine
   window.createWalker=(...args)=>{
    const walker=make(...args),step=walker.tick
    window.walker=walker
    walker.tick=dt=>step(dt===0?0:1/60)
    return walker
   }
   window.getEngine=async()=>{
    const e=await engine(),Base=e.THREE.WebGLRenderer
    // Count all passes including the pool reflection and synchronise the GPU
    // before recording a duration. The instrumentation runs only in this test.
    class Meter extends Base {
     constructor(options){
      super(options)
      const draw=this.render.bind(this),gl=this.getContext(),pixel=new Uint8Array(4)
      this.info.autoReset=false
      let inFrame=false
      this.render=(scene,camera)=>{
       if(inFrame||!window.trace)return draw(scene,camera)
       inFrame=true
       this.info.reset()
       const begin=performance.now()
       draw(scene,camera)
       gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
       const stats=this.info.render
       window.trace.push([Math.round(performance.now()-begin),stats.calls,stats.triangles,gl.drawingBufferWidth,gl.drawingBufferHeight])
       inFrame=false
       if(window.trace.length===6)window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
      }
     }
    }
    return {...e,THREE:{...e.THREE,WebGLRenderer:Meter}}
   }
  })
  await page.click('.hero-links [data-tour]')
  await page.waitForSelector('.viewport canvas')
  await page.waitForSelector('.wait',{state:'hidden'})
  for(const id of ['arrival','lobby','garden','grand']){
   await page.selectOption('#select-space',id)
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
   const samples=await page.evaluate(async()=>{
    window.trace=[]
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
    while(window.trace.length<6)await new Promise(requestAnimationFrame)
    const data=window.trace.slice(1,6)
    window.walker.releaseKeys()
    window.trace=null
    return data
   })
   const median=i=>samples.map(s=>s[i]).sort((a,b)=>a-b)[2]
   console.log('PROFILE',version,id,JSON.stringify({ms:median(0),calls:median(1),triangles:median(2),size:[median(3),median(4)]}))
   assert.ok(median(1)>0)
   await page.waitForTimeout(350)
   if(version==='current'){
    const shot=await page.screenshot({type:'jpeg',quality:80,path:'captures/'+id+'.jpg'})
    const b64=shot.toString('base64')
    for(let i=0;i<b64.length;i+=3000)console.log('VISUAL_CHECK_fast'+id+' '+b64.slice(i,i+3000))
   }
  }
  assert.deepEqual(errors,[])
  await page.close()
 }
}finally{await browser.close();http.close()}