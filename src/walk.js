// Metric world space. The connecting corridor is an interpretation, not a survey.
// Coordinates of each room's local origin and rotation around the Y axis.
const itinerary=['arrival','lobby','studio','grand','room','garden']
const property={
 arrival:{x:0,z:0,yaw:0,w:10,d:9,start:[0,8.2,0,.085]},
 lobby:{x:0,z:0,yaw:0,w:2.5,d:12.1,start:[0,-10.6,0,-.04]},
 studio:{x:8,z:-16,yaw:-Math.PI/2,w:4,d:5.5,start:[3.07,4.61,-.61,-.23]},
 grand:{x:-12.1,z:-21,yaw:Math.PI/2,w:8.8,d:9.6,start:[0,8.85,-.08,-.09]},
 room:{x:7,z:-26.66,yaw:-Math.PI/2,w:3.75,d:4.5,start:[.36,1.11,-.444,-.205]},
 garden:{x:0,z:-45,yaw:0,w:11,d:12,start:[0,11.42,0,-.19]}
}
// Each doorway has one definition for the opening, animated panels and collisions.
const doors={
 arrival:{x:0,z:-8.8,a:0,r:1.205,h:2.69},
 studio:{x:2.5,z:-16,a:Math.PI/2,r:1.02,h:2.36},
 grand:{x:-2.5,z:-21,a:-Math.PI/2,r:1.36,h:2.61},
 room:{x:2.5,z:-26,a:Math.PI/2,r:.82,h:2.35},
 garden:{x:0,z:-33,a:0,r:1.32,h:2.62}
}
function toWorld(id,x,z){
 const p=property[id],c=Math.cos(p.yaw),s=Math.sin(p.yaw)
 return [p.x+c*x+s*z,p.z-s*x+c*z]
}
function entrancePose(id,layout){
 const [x,z,a,b]=layout==='classroom'?[0,4.87,.16,-.18]:property[id].start
 return [...toWorld(id,x,z),a-property[id].yaw,b]
}
function zoneAt(x,z){
 if(z>=doors.arrival.z)return 'arrival'
 if(z<=doors.garden.z)return 'garden'
 if(x<-2.5)return 'grand'
 if(x>2.5)return z>-20.9?'studio':'room'
 return 'lobby'
}
function groundLevel(z){
 const v=Math.max(0,Math.min(1,(-z-5.18)/1.28))
 return .36*v*v*(3-2*v)
}
function constraints(id,layout,w,d){
 const blocks=[]
 const box=(x1,x2,z1,z2)=>blocks.push((x,z)=>x>x1-.246&&x<x2+.246&&z>z1-.246&&z<z2+.246)
 const circle=(x0,z0,r)=>blocks.push((x,z)=>(x-x0)**2+(z-z0)**2<(r+.246)**2)
 const garden=id==='garden'
 if(id==='arrival'){
  for(const s of [-1,1])for(let i=0;i<4;i++)circle(s*1.62,6.4-3.2*i,i%2?.1:.18)
  blocks.push((x,z)=>z< -4.16&&Math.abs(x)>2.85)
 }else if(id==='room'){
  for(const b of [[-2.5,-.31,-4.45,-1.48],[-3.26,.45,-4.5,-3.58],[.6,1.59,-4.5,-1],[1.48,2.09,-2.74,-2.19],[2.55,3.71,-2.4,-.11],[-3.75,-.45,.42,.49],[-3.5,-2.46,.68,2.57],[-3.5,-.44,3.59,4.5],[2.61,3.75,2.30,4.5]])box(...b)
 }else if(id==='studio'){
  for(const s of [-1,1]){
   if(layout==='classroom'){
    for(let j=0;j<4;j++){
     const z=-2.92+1.65*j
     box(s*1.69-1.18,s*1.69+1.18,z-.38,z+.93)
    }
    circle(s*3,-4.53,.79)
   }else box(s*1.78-.69,s*1.78+.69,-3.36,3.36)
  }
  if(layout!=='classroom')box(-1.1,1.1,2.58,3.94)
 }else{
  if(garden){
   blocks.push((x,z)=>Math.abs(x)>8.89||z< -10.94||(z>5.7&&Math.abs(x)>.78))
   box(-1.9,1.9,-9.02,-7.69)
  }else{
   for(const x of [-4.16,4.16])for(const z of [-6.1,-.1,6])box(x-.34,x+.34,z-.34,z+.34)
   if(layout==='theatre'){box(-2.59,2.59,-8.94,-6.23);for(const s of [-1,1])circle(s*(w-1),-d+.967,.8)}
  }
  for(const s of [-1,1]){
   if(layout==='banquet'){
    for(const x of (garden?[3.14,6.94]:[2.26,6.108]))for(const z of (garden?[-5.52,-.765,3.8]:[-4.59,.63,5.19]))circle(s*x,z,1.52)
   }else{
    for(let j=0;j<9;j++){
     const z=-5.25+1.122*j
     for(const [a,b] of (garden?[[1.58,6.14]]:[[.86,3.42],[4.72,6.6]]))box(s>0?a:-b,s>0?b:-a,z-.29,z+.29)
    }
   }
  }
 }
 return (x,z)=>{
  if(Math.abs(x)>w-.34||z< -d+.37||z>d)return false
  for(let i=0;i<blocks.length;i++)if(blocks[i](x,z))return false
  return true
 }
}

function walkable(settings,planters=[]){
 const can={}
 for(const [id,p] of Object.entries(property)){
  if(id!=='lobby')can[id]=constraints(id,settings[id],p.w,p.d)
 }
 return (x,z)=>{
  if(z>8.68||z< -56.4||Math.abs(x)>22)return false
  // Short, obstacle-free reveals extend through both wall surfaces.
  for(let i=0;i<doorBounds.length;i++){
   const door=doorBounds[i]
   if(Math.abs(x-door.x)<door.dx&&Math.abs(z-door.z)<door.dz)return true
  }
  const id=zoneAt(x,z)
  if(id==='lobby')return Math.abs(x)<1.88&&z< -9.15&&z> -32.65
  if(id==='arrival')return z> -8.43&&(z>=-6.42||Math.abs(x)<.95)&&can.arrival(x,z)&&!planters.some(([a,b,r])=>(x-a)**2+(z-b)**2<(r+.275)**2)
  if(id==='garden')return z< -33.36&&can.garden(x,z+45)
  if(Math.abs(x)<2.85)return false
  const p=property[id]
  return can[id](id==='grand'?p.z-z:z-p.z,id==='grand'?x-p.x:p.x-x)
 }
}
const entryPairs=Object.entries(doors)
const doorBounds=Object.values(doors).map(({x,z,a,r})=>({
 x,z,dx:a ? .72 : r-.255,dz:a ? r-.255 : .72
}))
const clearanceStep=.065
function passageClear(can,x,z,tx,tz,n=Math.ceil(Math.hypot(tx-x,tz-z)/clearanceStep)||1){
 const dx=tx-x,dz=tz-z
 for(let j=1;j<=n;j++)if(!can(x+dx*j/n,z+dz*j/n))return false
 return true
}
// Search only on a destination request. Straighten the route with the same collision
// checks used by keyboard and touch, so wayfinding never cuts through the furniture.
function routeBetween(can,x,z,tx,tz){
 if(!can(tx,tz))return []
 const from=zoneAt(x,z),to=zoneAt(tx,tz)
 if(from===to)return localRoute(can,x,z,tx,tz)
 // Lead the walker through the middle of each doorway before turning.
 const anchors=id=>{
  if(id==='lobby')return []
  const {x,z,a}=doors[id]
  if(a)return [[Math.sign(x)*3.43,z],[Math.sign(x)*.52,z]]
  const dir=id==='arrival'?1:-1
  return [[0,z+dir*.91],[0,z-dir*1.92]]
 }
 const result=[]
 for(const [u,v] of [...anchors(from),...anchors(to).reverse(),[tx,tz]]){
  if(Math.hypot(u-x,v-z)<.012)continue
  const leg=localRoute(can,x,z,u,v)
  if(!leg.length)return []
  result.push(...leg)
  x=u;z=v
 }
 return result
}
// A 20 cm navigation grid fits in 16-bit cell indices. Allocate scratch
// storage on the first detour, then reuse it across synchronous searches.
const routeStride=180,routeCells=routeStride*345
const routeSteps=[-1,1,-routeStride,routeStride]
let routeScratch
function localRoute(can,x,z,tx,tz){
 if(!can(tx,tz))return []
 if(passageClear(can,x,z,tx,tz))return [[tx,tz]]
 const stride=routeStride,scale=5,edgeSamples=Math.ceil(1/scale/clearanceStep)
 const index=(a,b)=>Math.round((b+58)*scale)*stride+Math.round((a+23)*scale)
 const cellX=i=>i%stride/scale-23
 const cellZ=i=>Math.floor(i/stride)/scale-58
 const start=index(x,z),end=index(tx,tz),blocked=65535
 if(!routeScratch)routeScratch={prev:new Uint16Array(routeCells),queue:new Uint16Array(routeCells)}
 const {prev,queue}=routeScratch
 prev.fill(0)
 let read=0,write=1
 queue[0]=start;prev[start]=blocked
 while(read<write&&!prev[end]){
  const i=queue[read++]
  const a=i===start?x:cellX(i),b=i===start?z:cellZ(i)
  for(let k=0;k<routeSteps.length;k++){
   const j=i+routeSteps[k]
   if(prev[j])continue
   const u=cellX(j),v=cellZ(j)
   if(!can(u,v)){prev[j]=blocked;continue}
   // Only the first edge can start between grid points.
   if(!passageClear(can,a,b,u,v,i===start?undefined:edgeSamples))continue
   prev[j]=i;queue[write++]=j
  }
 }
 if(!prev[end]||prev[end]===blocked)return []
 const points=[[tx,tz]]
 for(let i=end;i!==start;i=prev[i])points.push([cellX(i),cellZ(i)])
 const path=[]
 for(let n=points.length-1;n>=0;){
  let k=0
  while(k<=n&&!passageClear(can,x,z,...points[k]))k++
  if(k>n)return []
  ;[x,z]=points[k]
  path.push([x,z]);n=k-1
 }
 return path
}
function destination(id,settings){
 if(id==='arrival')return [0,4.3]
 if(id==='garden')return [0,-43.6]
 if(id==='lobby')return [0,-18.45]
 if(id==='grand')return [-10,-21]
 if(id==='studio')return settings.studio==='classroom'?[7,-16]:[7,-12.97]
 return toWorld('room',-.68,-.093)
}

function createWalker(host,camera,T,request,events){
 const quick=new Set(),keys=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const ray=new T.Raycaster(),point=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),0)
 let active=false,x,z,yaw,pitch,place,can,settings,forward=0,side=0,pace=0,bob=0
 let collisionSettings,collisionPlanters
 let path=[],auto=false,steer=true,travel=''
 let vx=0,vz=0,spin=0,dragX=0,dragY=0,routeSpeed=0
 // Integrate exponential easing over the actual frame interval. One second
 // of input should cover the same distance at 30, 60 or 120 frames per second.
 const ease=(dt,tau)=>-Math.expm1(-dt/tau)
 const settle=v=>Math.abs(v)<.001?0:v
 const stop=()=>{
  path.length=0
  if(travel){travel='';events.route('')}
  auto=false;routeSpeed=0
 }
 function releaseKeys(){
  quick.clear();keys.clear()
  forward=side=vx=vz=spin=dragX=dragY=0
  stop()
 }
 function set(id,layout,model,inside){
  active=inside
  releaseKeys()
  if(!inside)return
  settings=model.settings
  // Switching to another space in the same hotel leaves the obstacles intact.
  if(!can||collisionPlanters!==model.planters||itinerary.some(key=>collisionSettings[key]!==settings[key])){
   collisionPlanters=model.planters
   collisionSettings={...settings}
   can=walkable(settings,collisionPlanters)
  }
  place=id
  ;[x,z,yaw,pitch]=entrancePose(id,layout)
  bob=pace=0
  request()
 }
 function navigate(id){
  if(!active)return
  releaseKeys()
  let a=x,b=z
  const targets=id==='all'?['studio','grand','room','garden']:[id]
  for(const v of targets){
   const [tx,tz]=destination(v,settings)
   const nodes=routeBetween(can,a,b,tx,tz)
   if(!nodes.length){stop();return}
   if(v==='room')nodes[nodes.length-1].lookAt=toWorld('room',-1.405,-3.12)
   path.push(...nodes)
   a=tx;b=tz
  }
  auto=true;steer=true;travel=id;events.route(id);request()
 }
 const pressed=code=>Number(keys.has(code)||quick.has(code))
 function tick(dt){
  const oldX=x,oldZ=z,oldYaw=yaw
  const turnRate=(pressed('ArrowRight')-pressed('ArrowLeft'))*1.48
  const tau=turnRate ? .052 : .014
  const change=(turnRate-spin)*ease(dt,tau)
  yaw+=turnRate*dt-change*tau
  spin=settle(spin+change)
  // Retain sub-frame drag input, including the last pointer event at release.
  const fraction=reduced?1:ease(dt,.018)
  const lookX=Math.abs(dragX)<.0002?dragX:dragX*fraction
  const lookY=Math.abs(dragY)<.0002?dragY:dragY*fraction
  yaw+=lookX
  pitch=T.MathUtils.clamp(pitch+lookY,-1.23,1.19)
  dragX-=lookX;dragY-=lookY
  if(path.length){
   const [tx,tz]=path[0],dx=tx-x,dz=tz-z,r=Math.hypot(dx,dz)
   let speed=auto?1.92:2.45
   if(auto&&steer&&r>.035){
    // Look toward the bed during the last steps past the glass partition.
    // A manual drag always takes priority over the guide.
    const subject=path[0].lookAt
    const angle=subject?Math.atan2(subject[0]-x,z-subject[1]):Math.atan2(dx,-dz)
    const diff=angle-yaw, turn=Math.atan2(Math.sin(diff),Math.cos(diff))
    yaw+=T.MathUtils.clamp(turn*ease(dt,.127),-dt*2.32,dt*2.32)
    const view=subject?-.222:z< -33?-.095-.14*T.MathUtils.clamp((z+39)/4,0,1):-.095
    pitch+=(view-pitch)*ease(dt,.28)
    speed*=.22+.78*Math.max(0,Math.cos(turn))
   }
   if(path.length===1)speed=Math.min(speed,Math.sqrt(13*r))
   routeSpeed+=(speed-routeSpeed)*ease(dt,.09)
   const f=Math.min(1,routeSpeed*dt/Math.max(.00001,r))
   x+=dx*f;z+=dz*f
   if(f===1){path.shift();if(!path.length)stop()}
  }else{
   const u=forward+pressed('KeyW')-pressed('KeyS')+pressed('ArrowUp')-pressed('ArrowDown'),v=side+pressed('KeyD')-pressed('KeyA')
   const f=(pressed('ShiftLeft')||pressed('ShiftRight')?3.8:2.45)/Math.max(1,Math.hypot(u,v))
   const targetX=v*f,targetZ=u*f
   // Brake faster than we accelerate, especially when lining up with a door.
   const tx=targetX ? .066 : .023,tz=targetZ ? .066 : .023
   const ax=(targetX-vx)*ease(dt,tx),az=(targetZ-vz)*ease(dt,tz)
   const strafe=targetX*dt-ax*tx,advance=targetZ*dt-az*tz
   vx=settle(vx+ax);vz=settle(vz+az)
   const dx=advance*Math.sin(yaw)+strafe*Math.cos(yaw)
   const dz=-advance*Math.cos(yaw)+strafe*Math.sin(yaw)
   const steps=Math.ceil(Math.hypot(dx,dz)/.056)
   for(let n=0;n<steps;n++){
    if(dx&&can(x+dx/steps,z))x+=dx/steps
    if(dz&&can(x,z+dz/steps))z+=dz/steps
   }
  }
  if(quick.size)quick.clear()
  const moved=Math.hypot(x-oldX,z-oldZ)
  pace+=moved*8.4
  bob=reduced?0:T.MathUtils.lerp(bob,Math.min(.007,moved*.0033/Math.max(dt,.001)),ease(dt,.081))
  camera.position.set(x,1.575+groundLevel(z)+bob*Math.sin(pace),z)
  camera.rotation.set(pitch,-yaw,0,'YXZ')
  const next=zoneAt(x,z)
  if(next!==place){place=next;events.place(place,settings[place])}
  if(dt===0||x!==oldX||z!==oldZ||yaw!==oldYaw)events.position(x,z,yaw)
  return keys.size>0||path.length>0||!!forward||!!side||!!vx||!!vz||!!spin||!!dragX||!!dragY||bob>.0003
 }
 function keydown(e){
  if(!active||e.ctrlKey||e.metaKey||e.altKey||!['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'].includes(e.code))return
  if(e.target.tagName==='SELECT'&&e.code.startsWith('Arrow'))return
  e.preventDefault()
  if(keys.has(e.code))return
  stop();keys.add(e.code);quick.add(e.code);request()
 }
 const keyup=e=>keys.delete(e.code)
 window.addEventListener('keydown',keydown)
 window.addEventListener('keyup',keyup)
 window.addEventListener('blur',releaseKeys)
 return {set,tick,navigate,stop,releaseKeys,
  pause(){active=false;releaseKeys()},
  activate(){active=true},
  turn(dx,dy){
   steer=false
   dragX-=dx*.0048;dragY+=dy*.0045;request()
  },
  stick(s,u){
   const r=Math.hypot(s,u)
   const gain=r>.085?Math.min(1,(r-.085)/.915)/r:0
   if(gain)stop()
   side=s*gain;forward=u*gain;request()
  },
  tap(e){
   const r=host.getBoundingClientRect()
   ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera)
   plane.constant=-groundLevel(z)
   if(!ray.ray.intersectPlane(plane,point))return
   const dx=point.x-x,dz=point.z-z,len=Math.hypot(dx,dz)||1
   if(len>22)return
   stop()
   let dist=Math.min(14,len)
   while(dist>.09&&!can(x+dx*dist/len,z+dz*dist/len))dist-=.08
   if(dist>.09){
    path=routeBetween(can,x,z,x+dx*dist/len,z+dz*dist/len)
    if(path.length)vx=vz=spin=0
   }
   request()
  },
  destroy(){
   window.removeEventListener('keydown',keydown)
   window.removeEventListener('keyup',keyup)
   window.removeEventListener('blur',releaseKeys)
  }}
}
