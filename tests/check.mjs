// Run with node tests/check.mjs in the project directory.
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'

const html=fs.readFileSync('index.html','utf8')
const src=Array.from(html.matchAll(/<script src="([^"]+)"/g),m=>fs.readFileSync(m[1],'utf8')).join('\n')
new vm.Script(src)
const context=vm.createContext({})
vm.runInContext(src.slice(0,src.indexOf('const $ =')),context)
const plan=(id,layout)=>vm.runInContext('drawPlan('+JSON.stringify(id)+','+JSON.stringify(layout)+',"test")',context)
const layouts=vm.runInContext('layouts',context)
for(const [id,values] of Object.entries(layouts)){
 const results=values.map(v=>plan(id,v))
 assert.ok(results.every(svg=>svg.includes('<svg')&&!svg.includes('NaN')))
 assert.equal(new Set(results).size,values.length)
}
const data=vm.runInContext('languages',context)
assert.deepEqual(Object.keys(data.en).sort(),Object.keys(data.sq).sort())
const photos=vm.runInContext("new Set([...gallery.map(photo=>photo[0]),...slides,...Object.values(highlights),'logo'])",context)
for(const key of photos){
 const jpg=fs.readFileSync('images/'+key+'.jpg')
 assert.equal(jpg.readUInt16BE(0),0xffd8)
 assert.ok(jpg.length>4500)
}
assert.equal(vm.runInContext('slides.every((key,i)=>gallery[i][0]===key&&spaces.includes(slideTours[i]))',context),true)
console.log('Source, translations, image headers, and floor plans checked.')

const bundle=fs.readFileSync('Global-Hotel.zip')
const file=fs.readFileSync('Global-Hotel.html')
assert.equal(bundle.readUInt32LE(0),0x04034b50)
assert.ok(bundle.subarray(30+bundle.readUInt16LE(26),bundle.readUInt32LE(bundle.length-6)).equals(file))

vm.runInContext(`const noop=()=>{}
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const listeners={}, Stub=class {}, clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const matchMedia=()=>({matches:true}),window={addEventListener:(k,f)=>listeners[k]=f,removeEventListener:k=>delete listeners[k]}
const T={Raycaster:Stub,Plane:Stub,Vector3:Stub,MathUtils:{clamp,lerp:(a,b,t)=>a+(b-a)*t}}
let x,z,yaw,visited=[],auto
const camera={position:{set(a,b,c){x=a;z=c}},rotation:{set(a,b){yaw=-b}}}
const w=createWalker({},camera,T,noop,{place(id){visited.push(id)},position:noop,route(id){auto=id}})
const settings=Object.fromEntries(itinerary.map(id=>[id,layouts[id][0]]))
const model={settings}
function hold(code,done){
 const e={code,target:{tagName:'BODY'},preventDefault:noop};listeners.keydown(e)
 try{
  for(let i=0;i<1600;i++){
   const a=x,b=z
   w.tick(1/60)
   check(Math.hypot(x-a,z-b)<.06,'Unexpected jump')
   if(done())return
  }
  throw Error(code+' blocked at '+x+','+z+','+yaw)
 }finally{listeners.keyup(e)}
}

// Check actual control response independently of the runner's GPU.
let distanceAt30
for(const hz of [30,60,120]){
 const dt=1/hz
 w.set('arrival','default',model,true);w.tick(0)
 const initial=z
 w.stick(.035,.025)
 check(!w.tick(dt)&&z===initial&&x===0,'Joystick drift')
 w.stick(0,1)
 w.tick(dt)
 const first=initial-z
 check(first>0&&first<dt*1.05,'Abrupt initial speed')
 for(let i=1;i<hz;i++)w.tick(dt)
 const released=z
 check(initial-released>2.28&&initial-released<2.30,'Incorrect walking speed')
 w.stick(0,0)
 for(let i=0;i<hz;i++)w.tick(dt)
 check(!w.tick(dt)&&released-z>.02&&released-z<.06,'Braking or settling failed')
 if(hz===30)distanceAt30=initial-z
 check(Math.abs(distanceAt30-(initial-z))<.0001,'Frame-dependent movement')
 const angle=yaw
 w.turn(130,15)
 for(let i=0;i<hz;i++)w.tick(dt)
 check(Math.abs(yaw-angle+130*.0048)<.00001,'Drag input lost')
 w.stick(0,1);w.tick(dt);listeners.blur()
 const stopped=z
 w.tick(dt)
 check(z===stopped,'Continued after focus loss')
}
visited=[]
w.set('arrival','default',model,true);w.tick(0)
hold('KeyW',()=>z<=-36&&Math.abs(x)<.5)
hold('KeyS',()=>z>=8.17&&Math.abs(x)<.5)
for(const [door,s] of [[-16,1],[-21,-1],[-26,1]]){
 hold('KeyW',()=>z<=door)
 hold(s>0?'KeyD':'KeyA',()=>x*s>=3.59)
 hold(s>0?'KeyA':'KeyD',()=>Math.abs(x)<.025)
}
hold('ArrowRight',()=>yaw>=Math.PI/2)
hold('KeyW',()=>x>=4&&Math.abs(z+26)<.25)
check(visited.join()==='lobby,garden,lobby,arrival,lobby,studio,lobby,grand,lobby,room,lobby,room','Missed a doorway '+visited)
// From the bridge the guide should pass the bathroom partition and finish
// looking at the bed, even when running on a slower device.
for(const hz of [24,60]){
 w.set('garden','banquet',model,true);w.tick(0)
 w.navigate('room')
 for(let i=0;auto&&i<hz*36;i++)w.tick(1/hz)
 const [bx,bz]=toWorld('room',-1.405,-3.12)
 check(!auto&&zoneAt(x,z)==='room'&&x>7,'Stopped before the partition')
 check(Math.cos(yaw-Math.atan2(bx-x,z-bz))>.96,'Guest room route missed the bed')
 w.navigate('garden');w.tick(1/hz)
 w.stick(.46,.61)
 check(!auto,'Touch input did not release the guided route')
 w.releaseKeys()
}
for(let c=0;c<8;c++){
 settings.garden=layouts.garden[c&1]
 settings.studio=layouts.studio[(c>>1)&1]
 settings.grand=layouts.grand[(c>>2)&1]
 const can=walkable(settings)
 check(!can(2.5,-18.3)&&!can(.95,-36)&&!can(2.45,-25)&&!can(-2.45,-24),'Walked through a closed wall or into pool')
 for(const id of itinerary){
  const [sx,sz]=entrancePose(id,settings[id])
  check(can(sx,sz),'Blocked spawn '+id)
  for(const target of itinerary){
   check(routeBetween(can,sx,sz,...destination(target,settings)).length,'No route '+id+' to '+target)
  }
 }
 w.set('arrival','default',model,true);w.tick(0);visited=[]
 w.navigate('all')
 for(let j=0;j<6000&&auto;j++){
  const a=x,b=z
  w.tick(1/60)
  check(can(x,z)&&Math.hypot(x-a,z-b)<.04,'Obstacle or jump at '+x+' '+z)
 }
 check(visited.join()==='lobby,studio,lobby,grand,lobby,room,lobby,garden','Missed stop '+visited)
 check(Math.abs(z+43.6)<.01,'Did not reach the garden')
}
w.destroy()`,context)
for(const map of ['oak','parquet','stucco','stone','marble','lawn'])assert.equal(fs.readFileSync('textures/'+map+'.jpg').readUInt16BE(0),0xffd8)
console.log('Verified continuous movement through the hotel and 288 routes in eight seating combinations.')
