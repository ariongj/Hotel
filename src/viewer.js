async function getEngine() {
 let timer
 const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('3D loading timeout')),14000)})
 try{return await Promise.race([import('./engine.js'),deadline])}
 finally{clearTimeout(timer)}
}

// Retain only exact, stationary entry views on the GPU, never read pixels
// back into JavaScript. A single draw can present a repeat visit while the
// walker's real camera and the sliding doors are already at the destination.
function createEntryFrames(T,renderer,handheld){
 const views=new Map(),previews=new Map(),scene=new T.Scene()
 // A first visit can use the wider capture made by tools/entry-frames.mjs.
 // If the image is unavailable or still loading, render the live scene.
 function preload(id,layout){
  const key=id+'/'+layout
  if(previews.has(key)||navigator.connection?.saveData)return
  const image=new Image()
  // The downloadable online demo reads its textures from GitHub Pages.
  image.crossOrigin='anonymous'
  image.decoding='async';image.fetchPriority='low'
  image.src=asset('images/thumb/walk-'+id+'-'+layout+'.webp')
  previews.set(key,image)
 }
 function prepare(id){
  for(const layout of layouts[id])preload(id,layout)
 }
 const screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{stored:{value:null},crop:{value:new T.Vector2(1,1)}},
  vertexShader:`varying vec2 coord;
   uniform vec2 crop;
   void main(){coord=(uv-.5)*crop+.5;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform sampler2D stored;
   varying vec2 coord;
   void main(){gl_FragColor=texture2D(stored,coord);}`,
  depthTest:false,depthWrite:false,toneMapped:false
 }))
 screen.frustumCulled=false
 scene.add(screen)
 function clear(){
  screen.material.uniforms.stored.value=null
  for(const texture of views.values())texture.dispose()
  views.clear()
 }
 return {
  clear,prepare,
  preload(settings){
   for(const id of itinerary)preload(id,settings[id])
  },
  has:key=>views.has(key),
  preview(key,camera){
   const image=previews.get(key)
   if(!image?.complete||!image.naturalWidth)return false
   // Crop in projection space, not by CSS aspect ratio. This also matches
   // the taller field of view used when the phone is upright.
   const v=Math.tan(camera.fov*Math.PI/360)/Math.tan(78*Math.PI/360)
   const u=v*camera.aspect*image.naturalHeight/image.naturalWidth
   if(u>1||v>1)return false
   const texture=new T.Texture(image)
   texture.generateMipmaps=false
   texture.minFilter=T.LinearFilter
   texture.needsUpdate=true
   scene.name='entry-preview'
   screen.material.uniforms.stored.value=texture
   screen.material.uniforms.crop.value.set(u,v)
   renderer.render(scene,camera)
   screen.material.uniforms.stored.value=null
   texture.dispose()
   return true
  },
  save(key){
   const {width,height}=renderer.domElement
   // Bound the cache by pixel count, including on high-DPI tablets.
   const limit=Math.floor((handheld?6000000:10000000)/(width*height))
   if(limit<2||views.has(key))return
   let texture
   if(views.size>=limit){
    const first=views.keys().next().value
    texture=views.get(first)
    views.delete(first)
   }else texture=new T.FramebufferTexture(width,height)
   renderer.copyFramebufferToTexture(texture)
   views.set(key,texture)
  },
  show(key,camera){
   const texture=views.get(key)
   views.delete(key);views.set(key,texture)
   scene.name='entrance-frame'
   screen.material.uniforms.crop.value.set(1,1)
   screen.material.uniforms.stored.value=texture
   renderer.render(scene,camera)
  },
  dispose(){clear();previews.clear();screen.material.dispose();screen.geometry.dispose()}
 }
}

function createViewer(host, label, THREE, RoundedBoxGeometry, Reflector, events) {
 const handheld=matchMedia('(pointer: coarse), (max-width: 700px)').matches
 const renderer = new THREE.WebGLRenderer({ antialias:!handheld, alpha:true, powerPreference:'high-performance' })
 renderer.toneMapping=THREE.NeutralToneMapping
 renderer.toneMappingExposure=1.16
 renderer.shadowMap.enabled = true
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.type = THREE.PCFSoftShadowMap
 // The first frame of a jump has its own pixel budget. Switches supersede
 // queued detail work, and only the last destination gets a sharp redraw.
 const entries=createEntryFrames(THREE,renderer,handheld)
 let width=0,height=0,detailRatio=1,motionRatio=1,jumpRatio=1,scale=1
 let inputChanged=false,qualityTimer=0,samples=0,elapsedMs=0,continuing=false
 let jump=false,refine=false,entry=false,loaded=false
 const entryPosition=new THREE.Vector3(),entryRotation=new THREE.Quaternion()
 function resolution(ratio){
  if(!width||!height)return
  if(renderer.getPixelRatio()!==ratio||canvas.width!==Math.floor(width*ratio)||canvas.height!==Math.floor(height*ratio)){
   renderer.setDrawingBufferSize(width,height,ratio)
  }
 }
 function cancelDetail(){
  if(qualityTimer)clearTimeout(qualityTimer)
  qualityTimer=0;refine=false
 }
 function quality(moving,delta,fast){
  if(!moving){
   if(fast)resolution(jumpRatio)
   else if(refine)resolution(detailRatio)
   refine=false
   if(!qualityTimer&&renderer.getPixelRatio()!==detailRatio){
    qualityTimer=setTimeout(()=>{
     qualityTimer=0
     if(!disposed&&host.clientWidth){refine=true;request()}
    },fast?220:175)
   }
   return
  }
  cancelDetail()
  if(continuing&&delta>0){
   elapsedMs+=Math.min(delta,100)
   if(++samples===12){
    const average=elapsedMs/samples
    if(average>29)scale=Math.max(.7,scale-.15)
    else if(average<18)scale=Math.min(1,scale+.075)
    elapsedMs=samples=0
   }
  }
  resolution(motionRatio*scale)
 }
 const canvas=renderer.domElement
 canvas.tabIndex=0
 canvas.setAttribute('aria-label',label)
 host.append(canvas)
 const scene = new THREE.Scene()
 const camera = new THREE.PerspectiveCamera(36,1,.028,240)
 const settings=Object.fromEntries(itinerary.map(key=>[key,layouts[key][0]]))
 const walker=createWalker(host,camera,THREE,request,{...events,
  place(id,layout){uid=id+'/'+layout;events.place(id,layout)}
 })
 const finishes=createFinishes(THREE,renderer,request,handheld)
 scene.environment=finishes.env;scene.environmentIntensity=.47
 const hemi=new THREE.HemisphereLight(0xfff7ed,0xb9aa99,1.58)
 const lights=[0,1,2,3].map(()=>new THREE.PointLight(0xffc78a,0,8,1.8))
 const light=(i,x,y,z,p,r,color=0xffc587)=>{
  const bulb=lights[i];bulb.position.set(x,y,z);bulb.intensity=p;bulb.distance=r;bulb.color.setHex(color)
 }
 function illuminate(id){
  const outside=id==='arrival'||id==='garden',hall=id==='grand'
  sun.position.set(outside?-24:id==='studio'?-5:-10,outside?11:id==='studio'?12:22,outside?12:id==='studio'?-18:-6)
  sun.intensity=outside?1.94:hall?1.36:1.64
  sun.color.setHex(outside?0xffc790:0xffefd8)
  hemi.color.setHex(outside?0x9bb5e6:0xf9f3ec)
  hemi.intensity=outside?1.2:hall?1.35:1.04
  rim.intensity=outside?.32:.28
  lights.forEach(l=>{l.intensity=0})
  if(id==='garden'){
   light(0,0,2.54,-8.05,4.5,7)
   light(1,0,1.25,7.21,.96,4)
   for(let i=0;i<2;i++)light(2+i,i?8.98:-8.98,2.72,-.85,6.9,9)
  }else if(id==='arrival'){
   light(0,0,3.4,-7,13,8)
   for(let i=0;i<3;i++)light(i+1,0,1.24,3.2-i*3.2,1.77,4.82)
  }else if(hall){
   for(let i=0;i<4;i++)light(i,i%2?2.68:-2.68,3.14,i<2?-3.28:3.28,3.7,6.6,0xffefe2)
  }else if(id==='room'){
   light(0,-2.03,2.44,3.18,3.01,4.8,0xe4edff)
   light(1,2.55,2.25,-3.63,3.56,6,0xffedd6)
   light(2,.37,2.83,2.57,2.16,5)
  }else{
   light(0,-1.46,1.61,-4.92,3.15,7.43,0xd1e2ff)
   light(1,.4,2.73,.19,3.83,6.4)
  }
 }
 const sun = new THREE.DirectionalLight(0xfff2df,2.25)
 sun.position.set(-13,23,10)
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 sun.shadow.bias=-.00024
 sun.shadow.normalBias=.019
 const rim = new THREE.DirectionalLight(0xe7efff,.65)
 rim.position.set(3,6,-6)
 scene.add(sun,sun.target,rim,hemi,...lights)
 function hotelLighting(){
  sun.position.set(-32,33,-8)
  sun.target.position.set(0,0,-24)
  sun.intensity=1.62;sun.color.setHex(0xffe5c8)
  hemi.color.setHex(0xdde6f8);hemi.intensity=1.3;rim.intensity=.29
  light(0,0,3.72,-7.01,14,8)
  light(1,0,2.85,-33.65,4.1,6.3)
  light(2,12.74,1.97,-17.46,3.71,7.3,0xd1e2ff)
  light(3,3.81,2.81,-28.71,3.55,5,0xe4edff)
 }
 const shadow = new THREE.Mesh(new THREE.PlaneGeometry(180,180),new THREE.ShadowMaterial({opacity:.12}))
 shadow.rotation.x=-Math.PI/2
 shadow.position.y=-.225
 shadow.receiveShadow=true
 scene.add(shadow)
 const clamp=THREE.MathUtils.clamp
 let prev=0,down=null,walking=false,model, uid='', mode, theta, elevation, zoom, frame=0, disposed=false, rotating=false, lastFrame=0
 const target = new THREE.Vector3()
 // The sun and all casters are static. A camera above the property lets Three
 // update one shared shadow map without shading an extra full view of the rooms.
 const bakeCamera=new THREE.PerspectiveCamera(30,1,.1,2)
 bakeCamera.position.y=500
 let bake=false
 // Queue shader linking and shared texture uploads in small idle tasks.
 // Nothing here draws a hidden scene or takes a frame away from live input.
 const warmZones=['garden','room','studio','grand','arrival']
 const warmTextures=[],seenTextures=new Set()
 let idleTask=0
 function prepareNext(){
  if(disposed||!loaded||!model?.connected||host.hidden||frame||continuing||points.size||
     idleTask||document.hidden||!(warmTextures.length||warmZones.length))return
  const prepare=()=>{
   idleTask=0
   if(disposed||!model?.connected||host.hidden||frame||continuing||points.size||document.hidden)return
   if(warmTextures.length){
    renderer.initTexture(warmTextures.shift())
   }else{
    const id=warmZones.shift()
    const area=hotel.group.getObjectByName(id)
    if(id!==uid.split('/')[0]&&area){
     // compile() queues the programs without polling for completion or
     // retaining disposed materials when a layout changes during a switch.
     renderer.compile(area,camera,scene)
     for(const mesh of area.children){
      const map=mesh.material?.map
      if(map?.userData.shared&&map.image?.width&&!seenTextures.has(map)){
       seenTextures.add(map);warmTextures.push(map)
      }
     }
    }
   }
   prepareNext()
  }
  idleTask=window.requestIdleCallback?requestIdleCallback(prepare):setTimeout(prepare,85)
 }
 function render(time){
  frame=0
  if(!model||disposed||mode===null||!width||!height||host.hidden){continuing=false;return}
  // An idle interval is not elapsed walking time.
  const delta=continuing?Math.max(0,time-prev):1000/60
  const dt=Math.min(.066,delta/1000)
  prev=time
  if(rotating){
   const now=performance.now()
   theta+=Math.min(40,now-lastFrame)*.00019
   lastFrame=now
  }
  const {width:w,depth:d,height:h}=model
  walking=false
  if(mode==='inside'){
   camera.fov=clamp((camera.aspect<1?78:64)/zoom,32,95)
   camera.far=180
   walking=walker.tick(dt)
  } else {
   const plan=mode==='plan'
   camera.fov=plan?9:32
   target.set(0,plan?0:h*.28,0)
   const radius=Math.hypot(w,d)
   const fit=plan?Math.max(w/camera.aspect,d)*1.43:Math.max(radius/camera.aspect,radius*.91+h*.22)*1.18
   const r=fit/(2*Math.tan(camera.fov*Math.PI/360)*zoom)
   const horiz=Math.cos(elevation)*r
   camera.position.set(Math.sin(theta)*horiz,Math.sin(elevation)*r,Math.cos(theta)*horiz).add(target)
   camera.far=r+radius*4
  }
  if(mode!=='inside')camera.lookAt(target)
  camera.updateProjectionMatrix()
  const moving=rotating||walking||inputChanged||!!points.size
  inputChanged=false
  const fast=jump&&!moving
  jump=false
  if(entry&&(moving||!camera.position.equals(entryPosition)||!camera.quaternion.equals(entryRotation)))entry=false
  // Rendering a stored entrance must not trigger a pending shadow bake.
  if(entry&&entries.has(uid)){
   cancelDetail()
   resolution(detailRatio)
   entries.show(uid,camera)
  }else{
   quality(moving,delta,fast)
   // No animation or input lock. Any gesture discards this one frame and
   // renders directly from the new position on the next animation tick.
   if(!(fast&&entry&&entries.preview(uid,camera))){
    if(bake&&model.connected){
     model.showCasters()
     renderer.shadowMap.needsUpdate=true
     renderer.render(scene,bakeCamera)
     bake=false
    }
    model.updateCutaway?.(camera)
    model.motion?.(moving,time)
    renderer.render(scene,camera)
    if(entry&&loaded&&renderer.getPixelRatio()===detailRatio)entries.save(uid)
   }
  }
  continuing=rotating||walking
  if(continuing||(moving&&!points.size))request()
  else if(!moving&&!fast)prepareNext()
 }
 function request(){
  if(!disposed&&!frame)frame=requestAnimationFrame(render)
 }
 function resize(){
  const w=host.clientWidth,h=host.clientHeight
  if(w&&h){
   if(w!==width||h!==height){
    width=w;height=h
    const native=devicePixelRatio||1
    detailRatio=Math.min(Math.max(1.25,native),2,Math.sqrt(3400000/(w*h)))
    motionRatio=Math.min(native,handheld?1.25:1.5,Math.sqrt((handheld?660000:1250000)/(w*h)))
    jumpRatio=Math.min(motionRatio,handheld?.9:1,Math.sqrt((handheld?240000:580000)/(w*h)))
    entries.clear()
    cancelDetail()
    resolution(jump?jumpRatio:detailRatio)
    camera.aspect=w/h
   }
   request()
  }
 }
 canvas.addEventListener('webglcontextrestored',()=>{
  entries.clear()
  bake=!!model?.connected
  renderer.shadowMap.needsUpdate=true
  request()
 })
 const ro=new ResizeObserver(resize)
 ro.observe(host)
 function reset(){
  rotating=false
  theta=mode==='model'?-.56:mode==='inside'&&uid.startsWith('room/')?-.21:mode==='inside'&&uid==='studio/boardroom'?-.56:0
  elevation=mode==='inside'?(uid==='studio/boardroom'?-.2:-.083):mode==='plan'?Math.PI/2-.0001:.62
  zoom=1
  const [id,layout]=uid.split('/')
  walker.set(id,layout,model,mode==='inside')
  entry=mode==='inside'
  if(entry){
   walker.tick(0)
   entryPosition.copy(camera.position);entryRotation.copy(camera.quaternion)
  }
  inputChanged=false
  continuing=false
  if(!model.connected)renderer.shadowMap.needsUpdate=true
  request()
 }
 let hotel
 function releaseGroup(model){
  if(!model)return
  scene.remove(model.group)
  const used=new Set()
  model.group.traverse(o=>{
   if(o.geometry)used.add(o.geometry)
   if(o.isReflector){o.dispose();return}
   if(o.isInstancedMesh)o.dispose()
   for(const m of [o.material].flat()){
    if(!m)continue
    used.add(m)
    for(const v of Object.values(m))if(v?.isTexture&&!v.userData.shared)used.add(v)
   }
  })
  used.forEach(it=>it.dispose())
 }
 // Keep a few recent orbit/plan models ready as well. An indoor layout
 // edit replaces one venue, preserving the corridor, lamps and other rooms.
 const models=new Map()
 function standalone(id,layout){
  const key=id+'/'+layout
  let item=models.get(key)
  if(item)models.delete(key)
  else{
   if(models.size>=(handheld?2:3)){
    const oldest=models.keys().next().value
    releaseGroup(models.get(oldest))
    models.delete(oldest)
   }
   item=createModel(id,layout==='ceremony'?'theatre':layout,THREE,RoundedBoxGeometry,Reflector,finishes)
  }
  models.set(key,item)
  return item
 }
 function set(id,layout,next){
  const key=id+'/'+layout,changed=uid!==key,inside=next==='inside'
  const seating=settings[id]!==layout
  const sameWorld=inside&&model?.connected
  const reselect=changed||inside!==!!model?.connected
  if(reselect||mode!==next){
   jump=!!model
   cancelDetail()
   if(seating){
    settings[id]=layout
    entries.clear()
    if(hotel)releaseGroup(hotel.replaceArea(id))
   }
   if(reselect&&!sameWorld){
    if(model)scene.remove(model.group)
    if(inside){
     if(!hotel){
      hotel=createProperty(THREE,RoundedBoxGeometry,Reflector,finishes,settings)
      finishes.loaded().then(()=>{
       if(disposed)return
       loaded=true
       entries.preload(settings)
       prepareNext()
      })
     }
     model=hotel
     hotelLighting()
    }else{
     sun.target.position.set(0,0,0)
     illuminate(id)
     model=standalone(id,layout)
    }
    scene.add(model.group)
    const dim=inside?35:Math.max(model.width,model.depth)*.78
    Object.assign(sun.shadow.camera,{left:-dim,right:dim,top:dim,bottom:-dim,near:.5,far:inside?100:65})
    sun.shadow.camera.updateProjectionMatrix()
   }
   if(!sameWorld||seating){
    bake=inside
    renderer.shadowMap.needsUpdate=!inside
   }
   uid=key
   if(inside&&layouts[id].length>1)entries.prepare(id)
   mode=next
   reset()
  }else if(inside)walker.activate()
  canvas.style.cursor=mode==='plan'?'default':'grab'
  if(!width||!height)resize()
  else request()
 }
 function rotate(dx,dy){
  inputChanged=true
  rotating=false
  if(mode==='inside'){walker.turn(dx,dy);return}
  if(mode==='plan')return
  theta-=dx*.007
  elevation=mode==='inside'?clamp(elevation+dy*.006,-1.16,1.23):clamp(elevation+dy*.006,.1,1.54)
  request()
 }
 function magnify(f){
  inputChanged=true
  zoom=clamp(zoom*f,.72,mode==='inside'?2.3:2.6)
  request()
 }
 const points=new Map()
 const distance=()=>{
  const [a,b]=[...points.values()]
  return b?Math.hypot(a.x-b.x,a.y-b.y):0
 }
 canvas.onpointerdown=e=>{
  rotating=false
  canvas.focus({preventScroll:true})
  down=points.size?null:[e.clientX,e.clientY]
  canvas.setPointerCapture(e.pointerId)
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  canvas.style.cursor='grabbing'
 }
 canvas.onpointermove=e=>{
  const last=points.get(e.pointerId)
  if(!last)return
  if(down&&mode==='inside'&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<=4)return
  down=null
  const prev=distance()
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(points.size===1)rotate(e.clientX-last.x,e.clientY-last.y)
  else if(prev>0)magnify(distance()/prev)
 }
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
  if(down&&e.type==='pointerup'&&mode==='inside')walker.tap(e)
  down=null
  points.delete(e.pointerId)
  request()
  canvas.style.cursor=mode==='plan'?'default':'grab'
 }
 canvas.addEventListener('wheel',e=>{
  e.preventDefault()
  magnify(Math.exp(-clamp(e.deltaY,-120,120)*.002))
 },{passive:false})
 function action(fn){
  if(fn==='spin'&&mode!=='plan'){
   rotating=!rotating; lastFrame=performance.now(); request()
  }
  if(fn==='reset')reset()
  if(fn==='zoomIn')magnify(1.17)
  if(fn==='zoomOut')magnify(1/1.17)
 }
 canvas.onkeydown=e=>{
  const actions={ArrowLeft:()=>rotate(24,0),ArrowRight:()=>rotate(-24,0),ArrowUp:()=>rotate(0,20),ArrowDown:()=>rotate(0,-20),'+':()=>action('zoomIn'),'=':()=>action('zoomIn'),'-':()=>action('zoomOut'),'0':reset}
  if(mode==='inside'&&e.key.startsWith('Arrow'))return
  if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]()}
 }
 return {set,action,walker,loaded:finishes.loaded,hide(keepPosition=false){walker.pause();if(!keepPosition)mode=null;rotating=false},isSpinning:()=>rotating,destroy(){
  disposed=true
  if(idleTask){
   if(window.cancelIdleCallback)cancelIdleCallback(idleTask)
   else clearTimeout(idleTask)
  }
  cancelDetail()
  walker.destroy();finishes.destroy()
  ro.disconnect();cancelAnimationFrame(frame)
  entries.dispose()
  releaseGroup(hotel)
  for(const item of models.values())releaseGroup(item)
  models.clear()
  shadow.geometry.dispose();shadow.material.dispose();sun.shadow.dispose()
  renderer.dispose();renderer.forceContextLoss();canvas.remove()
 }}
}

// A self-contained plan also works offline and on devices without WebGL.
function drawPlan(id, layout, title) {
 const items=[]
 const rect=(x,y,w,h,color,r=1)=>items.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>')
 const dot=(x,y,r,color)=>items.push('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>')
 const dark='#364737', wood='#bb916b', pale='#fffcf2'
 const lawn=id==='garden'
 rect(0,0,360,400,lawn?'#94a16e':'#ae9e8c')
 rect(6,6,348,388,lawn?'#dacbbb':'#eee4d6')
 if(lawn){
  rect(6,319,348,75,'#264845')
  rect(158,319,44,75,'#161e1e')
  for(let y=36;y<315;y+=54)for(const x of [17,343])dot(x,y,12,'#47603f')
 }
 if(id==='lobby'){
  rect(10,10,340,380,pale)
  rect(144,130,70,161,wood)
  rect(148,130,62,161,'#dfc8a5')
  for(const [x,y,w,h] of [[107,286,144,99],[95,14,165,123],[24,149,122,117],[212,153,78,49],[212,216,96,48]])rect(x,y,w,h,dark,5)
  rect(174,69,10,276,'#e6bd7e')
  for(const [x,y,w] of [[178,170,76],[178,233,87],[85,205,94]])rect(x,y,w,9,'#e6bd7e')
  dot(179,272,8,wood)
 }else if(id==='arrival'){
  rect(7,8,346,384,'#6a8046')
  rect(7,8,346,59,dark)
  rect(110,43,140,37,wood)
  rect(145,56,70,338,'#cbbfae')
  rect(160,56,40,338,'#922e28')
  for(const x of [98,265])for(let k=0;k<4;k++)dot(x,114+k*73,26,'#425539')
 }else if(id==='room'){
  rect(63,20,102,117,pale,5)
  rect(62,101,104,35,'#a29081')
  for(const x of [67,115])rect(x,25,44,25,'#e4dace',5)
  for(const x of [25,171])rect(x,17,28,27,wood)
  rect(208,12,10,144,'#604027')
  rect(218,23,35,118,wood)
  rect(255,77,24,26,dark,5)
  rect(294,93,51,103,'#cbb197',7)
  rect(7,218,152,175,'#3f3a37')
  rect(12,231,47,89,pale,14)
  rect(33,355,88,29,'#262322')
  rect(46,362,65,15,pale,3)
  for(let j=0;j<4;j++)rect(309,312+j*16,33,15,'#866d5a',4)
 }else{
  rect(109,18,142,18,dark)
  if(layout==='boardroom'){
   for(const x of [92,232])rect(x,65,36,249,wood)
   rect(128,280,104,34,wood)
   for(let i=0;i<8;i++)for(const x of [64,274])rect(x,66+i*31,22,22,dark,5)
   for(const x of [138,169,200])rect(x,320,22,22,dark,5)
  }else if(layout==='classroom'){
   for(let i=0;i<4;i++)for(const x of [34,214]){
    rect(x,72+i*74,112,24,wood)
    for(let k=0;k<3;k++)rect(x+6+k*36,100+i*74,22,20,dark,4)
   }
  }else if(layout==='banquet'){
   for(const x of [61,128,232,299])for(const y of (lawn?[88,174,261]:[100,206,312])){
    dot(x,y,19,lawn?pale:dark)
    dot(x,y,6,'#ceb78f')
    for(let i=0;i<8;i++)dot(x+26*Math.sin(i*Math.PI/4),y+26*Math.cos(i*Math.PI/4),5,lawn?'#876a49':'#877a70')
   }
  }else{
   for(const s of [-1,1])for(let k=0;k<7;k++)for(let j=0;j<9;j++)rect(174+s*(30+18*k),(lawn?64+27*j:79+31*j),12,13,dark,2)
  }
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+title+'" viewBox="0 0 360 400">'+items.join('')+'</svg>'
}
