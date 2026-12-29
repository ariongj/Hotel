// From the site root, use the same idle machine and HOTEL_BROWSER for both runs.
// mkdir -p ../scratch/switch-before
// git archive 3840e57 | tar -x -C ../scratch/switch-before
// node tests/switch.mjs ../scratch/switch-before before
// node tests/switch.mjs
// Latency is measured from the selector change through WebGL readback on
// SwiftShader. This excludes opening the native menu and display compositing.
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {resolve,extname} from 'node:path'
import {chromium} from 'playwright-core'

const [root='.',label='current']=process.argv.slice(2)
assert.match(label,/^[\w-]+$/)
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
const browser=await chromium.launch({
 ...(process.env.HOTEL_BROWSER?{executablePath:process.env.HOTEL_BROWSER}:{channel:'chrome'}),
 headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']
})
try{
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 const viewport={width:390,height:844}
 const page=await browser.newPage({viewport,deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 page.setDefaultTimeout(60000)
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.on('console',msg=>{
  if(/shader error|error validating shader|webglprogram:|shader compilation failed/i.test(msg.text())){
   console.error(msg.text())
   errors.push(msg.text())
  }
 })
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html',{waitUntil:'domcontentloaded'})
 await page.evaluate(()=>{
  const engine=getEngine,make=createWalker
  let eye
  window.createWalker=(host,camera,...rest)=>{
   eye=camera
   return window.switchWalker=make(host,camera,...rest)
  }
  window.getEngine=async()=>{
   const e=await engine()
   class Meter extends e.THREE.WebGLRenderer{
    constructor(options){
     super(options)
     const draw=this.render.bind(this),gl=this.getContext(),pixel=new Uint8Array(4)
     let current,passes=0,start=0
     this.info.autoReset=false
     const reset=()=>{this.info.reset();passes=0}
     window.addEventListener('change',event=>{
      if(event.target.id!=='select-space')return
      start=performance.now()
      current=window.selection={id:event.target.value,frames:[]}
      reset()
     },true)
     this.render=(scene,camera)=>{
      if(!current||current.sharp)return draw(scene,camera)
      // Include nested reflections in counts but time the complete frame once.
      passes++
      draw(scene,camera)
      if(camera!==eye||this.getRenderTarget())return
      const {x,z}=camera.position
      const cached=scene.name==='entrance-frame',preview=scene.name==='entry-preview'
      if(zoneAt(x,z)!==current.id||(!preview&&!cached&&!scene.getObjectByName(current.id)?.visible))return
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
      gl.readPixels(w>>1,h>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      const ms=+(performance.now()-start).toFixed(1)
      if(!pixel[3])throw Error('Empty destination frame')
      const {calls,triangles}=this.info.render
      const pose=[...camera.position.toArray(),...camera.quaternion.toArray(),...camera.projectionMatrix.elements]
      const frame={ms,calls,triangles,passes,size:[w,h],cached,preview,pose}
      current.frames.push(frame)
      const canvas=this.domElement
      current.sharp=w===canvas.clientWidth*devicePixelRatio&&h===canvas.clientHeight*devicePixelRatio
      // Check the image after recording time. The center alone could be the
      // same wall color in two spaces, so sample all nine screen regions.
      if(current.sharp||cached||preview){
       frame.rgb=[]
       for(const u of [1,3,5])for(const v of [1,3,5]){
        gl.readPixels(Math.floor(w*u/6),Math.floor(h*v/6),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        frame.rgb.push(pixel[0],pixel[1],pixel[2])
       }
      }
      if(gl.getError()!==gl.NO_ERROR)throw Error('Invalid destination frame')
      reset()
     }
    }
   }
   return {...e,THREE:{...e.THREE,WebGLRenderer:Meter}}
  }
  tour('lobby')
 })
 await page.waitForSelector('.viewport canvas')
 await page.waitForSelector('.wait',{state:'hidden'})
 // Drain initial texture uploads before measuring any user interaction.
 await page.evaluate(async()=>{
  await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))
  const gl=document.querySelector('.viewport canvas').getContext('webgl2')
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 })
 const report={browser:browser.version(),label,viewport,dpr:2,switches:[]}
 for(const cycle of [1,2])for(const id of ['room','garden','studio']){
  await page.selectOption('#select-space',id)
  await page.waitForFunction(id=>window.selection?.id===id&&selection.sharp,id)
  const {frames}=await page.evaluate(()=>window.selection)
  assert.equal(await page.inputValue('#select-space'),id)
  assert.equal(await page.locator('.details h2').innerText(),await page.locator('#select-space option:checked').textContent())
  assert.ok(frames.every(f=>f.calls>0&&f.triangles>0&&f.passes>0&&f.ms>0))
  const first=frames[0],sharp=frames.at(-1)
  const summary=({pose,rgb,...data})=>data
  console.log(label,cycle,id,JSON.stringify({first:summary(first),sharp:summary(sharp)}))
  const reference=report.switches.find(s=>s.id===id)?.frames.at(-1)
  for(const frame of frames){
   assert.deepEqual(frame.pose,reference?.pose??sharp.pose,'Camera changed for '+id)
   if(frame.preview){
    assert.ok(!sharp.preview&&!sharp.cached,'Preview did not resolve to a live render')
    const mean=frame.rgb.reduce((sum,value,i)=>sum+Math.abs(value-sharp.rgb[i]),0)/frame.rgb.length
    console.log('Opening',id,'mean sample channel difference',mean.toFixed(1))
    assert.ok(mean<24,'Opening view differs from the live camera for '+id)
   }
   if(!frame.cached)continue
   assert.ok(reference,'No original rendering for '+id)
   assert.deepEqual(frame.size,reference.size,'Cached image resolution changed for '+id)
   const difference=Math.max(...frame.rgb.map((value,i)=>Math.abs(value-reference.rgb[i])))
   console.log('Cached',id,'maximum sample channel difference',difference)
   assert.ok(difference<=1,'Cached image differs from original for '+id)
  }
  report.switches.push({cycle,id,frames})
 }
 // Several choices in one update must land at the last requested space.
 // Start moving on the first paint, before the detail timer can fire.
 const rapid=await page.evaluate(async()=>{
  const select=document.querySelector('#select-space')
  for(const id of ['garden','room','studio','grand']){
   select.value=id
   select.dispatchEvent(new Event('change'))
  }
  const tick=()=>new Promise(done=>requestAnimationFrame(done))
  await tick()
  const entry=window.selection.frames[0]
  window.switchWalker.stick(0,1)
  await tick()
  window.switchWalker.releaseKeys()
  return {id:window.selection.id,entry,live:window.selection.frames[1]}
 })
 assert.equal(rapid.id,'grand')
 assert.ok(rapid.live&&!rapid.live.preview&&!rapid.live.cached,'Movement did not take over the scene')
 assert.notDeepEqual(rapid.entry.pose.slice(0,3),rapid.live.pose.slice(0,3),'Camera stayed at the entry')
 await page.waitForFunction(()=>window.selection?.sharp)
 const settled=await page.evaluate(()=>window.selection.frames.at(-1))
 assert.deepEqual(settled.pose,rapid.live.pose,'Detail refresh jumped back to the entrance')
 console.log('Verified rapid switching, immediate joystick input and sharp recovery')
 assert.deepEqual(errors,[])
 await mkdir('captures',{recursive:true})
 await writeFile('captures/switch-'+label+'.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close();server.close()}
