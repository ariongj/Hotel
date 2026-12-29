// Capture the real, stationary walk camera at each entrance. Regenerate after
// changing the models, lighting or entry poses. Serve the site locally first.
import {chromium} from 'playwright-core'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser=await chromium.launch({
 ...(process.env.HOTEL_BROWSER?{executablePath:process.env.HOTEL_BROWSER}:{channel:'chrome'}),
 headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']
})
try{
 const page=await browser.newPage({viewport:{width:1248,height:576},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto(process.env.HOTEL_URL||'http://127.0.0.1:4178/',{waitUntil:'domcontentloaded'})
 const poses=await page.evaluate(async()=>{
  const {THREE:T,RoundedBoxGeometry,Reflector}=await getEngine()
  const host=document.createElement('div')
  host.style='position:fixed;inset:0;width:1248px;height:576px'
  document.body.replaceChildren(host)
  // One wide render includes the vertical field of view of both portrait
  // and landscape cameras. At runtime only the matching sub-frustum is used.
  class Camera extends T.PerspectiveCamera{
   updateProjectionMatrix(){
    if(this.far===180)this.fov=78
    super.updateProjectionMatrix()
   }
  }
  class Renderer extends T.WebGLRenderer{
   constructor(options){
    super(options)
    const draw=this.render.bind(this)
    this.render=(scene,camera)=>{
     draw(scene,camera)
     if(camera.far!==180||this.getRenderTarget()||this.domElement.width!==1560||!window.capture)return
     window.capture(this.domElement.toDataURL('image/webp',.84))
     window.capture=null
    }
   }
  }
  const noop=()=>{}
  const view=createViewer(host,'Walk',{...T,PerspectiveCamera:Camera,WebGLRenderer:Renderer},RoundedBoxGeometry,Reflector,{place:noop,position:noop,route:noop})
  window.captureEntry=async (id,layout)=>{
   view.set(id,layout,'inside')
   await view.loaded()
   const result=new Promise(resolve=>{window.capture=resolve})
   view.action('reset')
   return result
  }
  return itinerary.flatMap(id=>layouts[id].map(layout=>[id,layout]))
 })
 for(const [id,layout] of poses){
  const data=await page.evaluate(([id,layout])=>captureEntry(id,layout),[id,layout])
  assert.match(data,/^data:image\/webp;base64,/)
  const bytes=Buffer.from(data.split(',')[1],'base64')
  assert.deepEqual(errors,[])
  await writeFile('images/thumb/walk-'+id+'-'+layout+'.webp',bytes)
  console.log(id,layout,bytes.length)
 }
}finally{await browser.close()}
