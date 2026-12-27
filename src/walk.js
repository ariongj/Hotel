// Keyframes are [seconds, x, z, heading, pitch]. Positive z is the entrance.
const itinerary=['arrival','garden','grand','studio','room']
const walkingPaths={
 arrival:[[0,-.2,8.2,.12,.096],[3,0,5,0,.085],[7,0,.4,-.16,.03],[11,0,-4.05,0,.025],[13,0,-5.65,.09,.035]],
 garden:[[0,0,11.42,-.06,-.16],[4,0,7.38,.12,-.095],[7,0,4.42,.46,-.11],[11,0,.43,.12,.13],[15,0,-3.45,-.4,-.06],[18,0,-6.18,0,-.09],[22,0,-6.52,2.84,.03],[24,0,-6.52,3.14,.01]],
 grand:[[0,0,8.85,-.08,-.09],[4,0,5.19,-.56,-.18],[8,0,1.85,-.16,.085],[12,0,-1.55,.43,-.17],[15,0,-4.38,.12,-.06],[19,0,-5.44,-2.64,-.07],[21,0,-5.46,-3.1,-.04]],
 studio:[[0,3.07,4.61,-.61,-.23],[4,3.09,1.03,-.89,-.21],[8,3.1,-2.46,-1.57,-.23],[10,3.1,-4.16,-2.14,-.16],[13,0,-4.16,-3.14,-.21],[18,0,1.24,-3.38,-.27]],
 classroom:[[0,0,4.87,.16,-.18],[5,0,.44,-.23,-.15],[10,0,-3.69,-.19,.02],[14,0,-3.84,-3.02,-.12]],
 room:[[0,.66,3.83,-.11,-.14],[3,.64,1.84,-.21,-.13],[6,.73,-.44,-.38,-.15],[9,-1.39,-.52,0,-.31],[12,-1.43,-.52,-.19,-.27],[15,.79,-.47,1.32,-.26],[17,.82,1.65,2.6,-.2],[20,-.66,2.94,4.02,-.18],[23,-1.48,1.93,3.63,-.08]]
}
function constraints(id,layout,w,d){
 const blocks=[]
 const box=(x1,x2,z1,z2)=>blocks.push((x,z)=>x>x1-.246&&x<x2+.246&&z>z1-.246&&z<z2+.246)
 const circle=(x0,z0,r)=>blocks.push((x,z)=>(x-x0)**2+(z-z0)**2<(r+.246)**2)
 const garden=id==='garden'
 if(id==='arrival'){
  blocks.push((x,z)=>Math.abs(x)>1.24||z< -6.45)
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
   blocks.push((x,z)=>Math.abs(x)>8.86||z< -10.94||(z>5.7&&Math.abs(x)>.74))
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
 return (x,z)=>Math.abs(x)<=w-.4&&Math.abs(z)<=d-.41&&!blocks.some(hit=>hit(x,z))
}
function walkPose(path,time){
 let n=1
 while(n<path.length-1&&path[n][0]<time)n++
 const a=path[n-1],b=path[n],u=Math.min(1,Math.max(0,(time-a[0])/(b[0]-a[0])))
 const smooth=u*u*(3-2*u)
 return a.slice(1).map((v,i)=>v+(b[i+1]-v)*(i>1?smooth:u))
}
function createWalker(host,camera,T,request,events){
 const keys=new Set(), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const ray=new T.Raycaster(),point=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),0)
 let path,allowed,duration,x,z,yaw,pitch,elapsed=0,running=false,active=false
 let forward=0,side=0,dest=null,pace=0,bob=0
 const releaseKeys=()=>{keys.clear();forward=side=0;dest=null}
 const pose=()=>{[x,z,yaw,pitch]=walkPose(path,elapsed)}
 function play(enable){
  if(enable&&elapsed>=duration){elapsed=0;pose()}
  running=enable&&active
  releaseKeys()
  events.state(running,elapsed/duration)
  request()
 }
 function manual(){
  if(running)play(false)
  dest=null
  events.manual()
 }
 function set(id,layout,model,inside){
  active=inside
  allowed=constraints(id,layout,model.width/2,model.depth/2)
  path=walkingPaths[layout==='classroom'?'classroom':id]
  duration=path.at(-1)[0]
  elapsed=bob=pace=0
  pose()
  play(false)
 }
 function tick(dt){
  const oldX=x,oldZ=z
  if(running){
   elapsed=Math.min(duration,elapsed+dt)
   pose()
   events.progress(elapsed/duration)
   if(elapsed>=duration){play(false);events.done()}
  }else{
   const k=code=>Number(keys.has(code))
   yaw+=(k('ArrowRight')-k('ArrowLeft'))*dt*1.28
   const u=forward+k('KeyW')-k('KeyS')+k('ArrowUp')-k('ArrowDown'),v=side+k('KeyD')-k('KeyA')
   let dx=u*Math.sin(yaw)+v*Math.cos(yaw),dz=-u*Math.cos(yaw)+v*Math.sin(yaw)
   if(dest){dx=dest.x-x;dz=dest.z-z}
   const len=Math.hypot(dx,dz)
   if(len>.01){
    const f=Math.min(1,dt*1.84/(dest?len:Math.max(1,len)))
    const steps=Math.ceil(f*len/.07)||1
    for(let n=0;n<steps;n++){
     const nx=x+dx*f/steps,nz=z+dz*f/steps
     if(allowed(nx,z))x=nx
     if(allowed(x,nz))z=nz
    }
    if(dest&&Math.hypot(x-oldX,z-oldZ)<.0001)dest=null
   }else dest=null
  }
  const moved=Math.hypot(x-oldX,z-oldZ)
  pace+=moved*8.4
  bob=reduced?0:T.MathUtils.lerp(bob,moved>.00002?.014:0,Math.min(1,dt*12))
  camera.position.set(x,1.575+bob*Math.sin(pace)+(path===walkingPaths.arrival?T.MathUtils.smoothstep(-z,5.2,6.4)*.36:0),z)
  camera.rotation.set(pitch,-yaw,0,'YXZ')
  return running||keys.size>0||!!dest||!!forward||!!side||bob>.0003
 }
 function keydown(e){
  if(!active||e.ctrlKey||e.metaKey||e.altKey||!['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))return
  if(e.target.tagName==='SELECT'&&e.code.startsWith('Arrow'))return
  e.preventDefault()
  manual();keys.add(e.code);request()
 }
 const keyup=e=>keys.delete(e.code)
 window.addEventListener('keydown',keydown)
 window.addEventListener('keyup',keyup)
 window.addEventListener('blur',releaseKeys)
 return {set,tick,play,releaseKeys,
  pause(){active=false;play(false)},
  activate(){active=true},
  goTo(fraction){elapsed=duration*fraction;pose();request()},
  turn(dx,dy){manual();yaw-=dx*.0048;pitch=T.MathUtils.clamp(pitch+dy*.0045,-1.23,1.19);request()},
  stick(s,u){manual();side=s;forward=u;request()},
  tap(e){
   const r=host.getBoundingClientRect()
   ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera)
   if(!ray.ray.intersectPlane(plane,point))return
   manual()
   const dx=point.x-x,dz=point.z-z,len=Math.hypot(dx,dz)||1
   dest={x:x+dx*Math.min(1,4/len),z:z+dz*Math.min(1,4/len)}
   request()
  },
  destroy(){
   window.removeEventListener('keydown',keydown)
   window.removeEventListener('keyup',keyup)
   window.removeEventListener('blur',releaseKeys)
  }}
}
