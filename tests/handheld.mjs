// Run from the site root. Set HOTEL_BROWSER to the Chromium executable if needed.
// mkdir -p ../baseline
// git archive fc8d39fc9ecda63ce868d7e133ebebad3a8027e7 | tar -x -C ../baseline
// node tests/handheld.mjs ../baseline baseline
// node tests/handheld.mjs
// Compare captures/handheld-{baseline,current}.json on the same idle machine.
// Times reflect synchronized SwiftShader work, not a physical phone's frame rate.
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {extname,resolve} from 'node:path'
import {chromium} from 'playwright-core'

const [folder='.',label='current']=process.argv.slice(2)
assert.match(label,/^[\w-]+$/)
const root=resolve(folder)
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2'}
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname.slice(1)
 if(!/^(?:index\.html|mark\.svg|(?:src|textures|fonts|images|images\/thumb)\/[\w-]+\.(?:js|css|jpg|woff2|webp))$/.test(path)){
  res.writeHead(404).end();return
 }
 try{
  const data=await readFile(resolve(root,path))
  res.writeHead(200,{'Content-Type':types[extname(path)]}).end(data)
 }catch{res.writeHead(404).end()}
})
const poses=[
 ['room','room',[.66,3.83,-.11,-.14]],
 ['mirror','room',[-2.38,2.93,Math.PI,-.135]],
 ['garden','garden',[0,-1,0,-.12]],
 ['pool','garden',[0,11.42,-.06,-.16]]
]
await mkdir('captures',{recursive:true})
const browser=await chromium.launch({
 ...(process.env.HOTEL_BROWSER?{executablePath:process.env.HOTEL_BROWSER}:{channel:'chrome'}),
 headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']
})
try{
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 page.setDefaultTimeout(90000)
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html',{waitUntil:'domcontentloaded'})
 await page.evaluate(()=>{
  const engine=getEngine,make=createWalker
  window.createWalker=(...args)=>{
   window.cam=args[1]
   return window.walker=make(...args)
  }
  window.getEngine=async()=>{
   const e=await engine()
   class Meter extends e.THREE.WebGLRenderer {
    constructor(options){
     super(options)
     window.meter=this
     this.info.autoReset=false
     const draw=this.render.bind(this)
     this.render=(...args)=>{window.passes++;return draw(...args)}
    }
   }
   return {...e,THREE:{...e.THREE,WebGLRenderer:Meter}}
  }
  tour('room')
 })
 await page.waitForSelector('.viewport canvas')
 await page.waitForSelector('.wait',{state:'hidden'})
 const report={browser:browser.version(),label,poses:{}}
 for(const [name,id,pose] of poses){
  const {samples,jpeg}=await page.evaluate(async({id,pose})=>{
   const gl=meter.getContext(),pixel=new Uint8Array(4)
   const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
   // Step actual viewer callbacks at fixed 60 Hz simulation time. This keeps
   // both camera input and the mirror refresh cadence independent of host speed.
   const raf=window.requestAnimationFrame,queue=[],samples=[]
   window.requestAnimationFrame=fn=>queue.push(fn)
   let clock=performance.now()
   function step(){
    if(!queue.length)throw Error('Viewer did not request another frame')
    clock+=1000/60
    for(const fn of queue.splice(0))fn(clock)
   }
   try{
    property[id].start=pose
    const select=document.querySelector('#select-space')
    if(select.value===id)document.querySelector('[data-camera="reset"]').click()
    else{select.value=id;select.dispatchEvent(new Event('change'))}
    // A texture or quality refresh may already have requested a native frame.
    if(!queue.length)await new Promise(raf)
    if(queue.length)step()
    sync()
    walker.stick(0,1)
    step();sync() // discard resolution switch and first use of motion shaders
    for(let i=0;i<5;i++){
     meter.info.reset();window.passes=0
     const start=performance.now()
     step();sync()
     const ms=performance.now()-start
     const {calls,triangles}=meter.info.render
     samples.push({ms:+ms.toFixed(1),calls,triangles,passes,size:[gl.drawingBufferWidth,gl.drawingBufferHeight],x:cam.position.x,z:cam.position.z})
    }
    if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL readback failed')
    return {samples,jpeg:meter.domElement.toDataURL('image/jpeg',.9).split(',')[1]}
   }finally{
    walker.releaseKeys()
    window.requestAnimationFrame=raf
    for(const fn of queue)raf(fn)
   }
  },{id,pose})
  assert.ok(samples.every(s=>s.calls>0&&s.triangles>0&&s.ms>0))
  assert.ok(Math.hypot(samples.at(-1).x-samples[0].x,samples.at(-1).z-samples[0].z)>.03,'Camera did not advance')
  const median=k=>samples.map(s=>s[k]).sort((a,b)=>a-b)[2]
  const sum=k=>samples.reduce((n,s)=>n+s[k],0)
  const stats={medianMs:median('ms'),medianCalls:median('calls'),medianTriangles:median('triangles'),size:samples[0].size,totalCalls:sum('calls'),totalTriangles:sum('triangles'),passes:sum('passes')}
  console.log(label,name,JSON.stringify(stats))
  report.poses[name]={stats,samples}
  await writeFile('captures/handheld-'+label+'-'+name+'.jpg',Buffer.from(jpeg,'base64'))
 }
 assert.deepEqual(errors,[])
 await writeFile('captures/handheld-'+label+'.json',JSON.stringify(report,null,2)+'\n')
}finally{server.close();await browser.close()}
