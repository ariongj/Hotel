// The shared gallery, entrance and five moving pairs of pocket doors.
function buildGallery(T,finishes,group,decor,openings){
 const brass=0xb49760,ink=0x202321,wood=0x513527,marble=0xe6d7c4,lamp=0xffdfab
 const batches=new Map(),matrix=new T.Matrix4()
 function box(x,y,z,w,h,d,color,finish){
  const key=finish||(color===brass?'brass':color===wood?'oak':color===lamp?'light':color===ink?'metal':'stucco')
  if(!batches.has(key))batches.set(key,[])
  const list=batches.get(key)
  matrix.makeScale(w,h,d).setPosition(x,y,z)
  list.push([matrix.clone(),new T.Color(color)])
 }
 const unit=new T.BoxGeometry()
 const plate=(parent,x,y,z,r,w,h,title,small='GLOBAL    /    HOTEL')=>{
  const c=document.createElement('canvas');c.width=1024;c.height=210
  const ctx=c.getContext('2d')
  ctx.fillStyle='#162c25';ctx.fillRect(0,0,1024,210)
  ctx.strokeStyle='#ba9a61';ctx.lineWidth=4;ctx.strokeRect(9,9,1006,192)
  ctx.fillStyle='#dfc397';ctx.textAlign='center';ctx.font='28px Arial';ctx.fillText(small,512,59,952)
  ctx.fillStyle='#fff9e9';ctx.font='78px Georgia, serif';ctx.fillText(title,512,152,952)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}))
  m.position.set(x,y,z);m.rotation.y=r;parent.add(m)
 }
 const end=doors.garden.z,front=doors.arrival.z,center=(end+front)/2,span=front-end
 // Travertine courses and a slim double brass inlay lead all the way to the garden.
 box(0,.284,center,5,.12,span,ink)
 for(let i=0;i<22;i++)for(let j=0;j<4;j++){
  box((j-1.5)*1.25,.35,end+(i+.5)*1.1,1.246,.02,1.096,marble,'marble')
 }
 box(0,3.62,center,5.2,.12,span,0xe8dac7)
 box(0,3.526,center,1.56,.09,span,wood)
 for(let i=-6;i<=6;i++)box(i*.112,3.463,center,.083,.073,span,wood)
 for(const side of [-1,1]){
  for(const x of [1.046,1.116])box(side*x,.363,center,.016,.005,span,brass)
  box(side*.79,3.493,center,.022,.029,span,lamp)
  box(side*2.31,3.5,center,.31,.17,span,wood)
  box(side*2.135,3.478,center,.043,.024,span,lamp)
  const segment=(a,b)=>{
   const z=(a+b)/2,len=b-a
   box(side*2.553,1.96,z,.106,3.2,len,0xd5c2ab)
   box(side*2.463,.462,z,.086,.204,len,wood)
   box(side*2.416,.555,z,.016,.019,len,brass)
   box(side*2.41,.419,z,.024,.021,len,lamp)
   for(let p=a+.26;p<b-.18;p+=1.14){
    box(side*2.494,1.965,p,.023,2.8,.017,0x7d6551)
   }
  }
  let cursor=end
  for(const door of Object.values(doors).filter(v=>v.x===side*2.5).sort((a,b)=>a.z-b.z)){
   segment(cursor,door.z-door.r)
   cursor=door.z+door.r
   box(side*2.555,.36+(3.2+door.h)/2,door.z,.109,3.2-door.h,door.r*2,wood)
  }
  segment(cursor,front)
  for(const z of [-31.7,-29,-23.45,-18.45,-13.25,-10.32]){
   box(side*2.43,1.974,z,.144,3,.49,wood)
   for(let i=-3;i<=3;i++)box(side*2.339,1.968,z+.066*i,.056,2.955,.038,0x745039,'oak')
   box(side*2.275,2.14,z,.068,.81,.111,brass)
   box(side*2.214,2.14,z,.062,.647,.077,lamp)
  }
  // The reverse elevation closes the back of the hotel around the bridge.
  box(side*6.16,3.325,end+.106,9.68,5.93,.212,0xa98864)
  box(side*1.88,1.96,front-.014,1.3,3.2,.191,wood)
  for(let i=0;i<6;i++){
   const x=side*(2.13+1.6*i)
   box(x,4.57,end-.01,1.38,2.23,.156,ink)
   box(x,4.57,end-.102,1.24,2.07,.039,i%3?0x72604b:0x413f3d,'lacquer')
   box(x,4.57,end-.14,.033,2.08,.045,brass)
   box(x,1.94,end-.02,1.47,2.92,.18,wood)
  }
  for(let i=0;i<8;i++){
   const z=-10.16-3*i
   box(side*1.53,3.536,z,.185,.051,.184,ink)
   box(side*1.53,3.508,z,.122,.012,.117,lamp)
  }
 }
 box(0,4.65,end+.105,2.65,3.34,.209,wood)
 box(0,3.31,front,2.5,.52,.211,wood)
 // Hanging wayfinding blades face the visitor coming in from the courtyard.
 for(const [z,title,meta] of [[-12,t.garden+'   ↑','GLOBAL    /    EVENTS'],[-14.1,t.studio+'   →','01    /    EVENTS'],[-19.1,'←   '+t.grand,'02    /    EVENTS'],[-24.1,t.room+'   →','03    /    HOTEL']]){
  for(const s of [-1,1])box(s*.728,3.303,z,.014,.31,.014,brass)
  box(0,2.997,z,1.94,.377,.043,wood)
  plate(decor,0,3,z+.023,0,1.937,.376,title,meta)
  plate(decor,0,3,z-.023,Math.PI,1.937,.376,t.arrival+'   ↑')
 }
 artwork(T,decor,box)
 for(const [kind,list] of batches){
  const mesh=new T.InstancedMesh(unit,finishes.material(kind,'lobby'),list.length)
  list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.receiveShadow=true;group.add(mesh)
 }
 const frame=new T.MeshStandardMaterial({color:ink,metalness:.47,roughness:.23})
 const gold=new T.MeshStandardMaterial({color:brass,metalness:.68,roughness:.23,envMapIntensity:2})
 const walnut=new T.MeshStandardMaterial({color:0x5a3421,roughness:.42})
 const smoked=new T.MeshStandardMaterial({color:0x374446,metalness:.62,roughness:.16,envMapIntensity:1.6})
 const moves={}
 for(const [id,door] of entryPairs){
  const {x,z,r,h,a}=door
  const root=new T.Group()
  root.position.set(x,.36,z);root.rotation.y=a;openings.add(root)
  // A door uses three batches. Only the sliding offsets change as we approach.
  const parts=new Map()
  function solid(side,px,py,pz,w,height,d,mat){
   if(!parts.has(mat))parts.set(mat,[])
   parts.get(mat).push({base:px,side,matrix:new T.Matrix4().makeScale(w,height,d).setPosition(px,py,pz)})
  }
  for(const side of [-1,1]){
   solid(0,side*(r+.041),h/2,0,.091,h,.281,frame)
   solid(0,side*(r+.004),h/2,0,.024,h,.286,gold)
   const leaf=side
   solid(leaf,0,h*.5,0,r,h,.049,frame)
   solid(leaf,0,h*.5,0,r-.098,h-.138,.055,id==='room'?walnut:smoked)
   for(const j of [-1,1]){
    solid(leaf,j*(r*.5-.068),h/2,0,.012,h-.168,.066,gold)
    solid(leaf,0,h*.5+j*(h*.5-.089),0,r-.124,.016,.065,gold)
    solid(leaf,-side*(r*.5-.146),1.198,j*.054,.037,.643,.055,gold)
   }
  }
  solid(0,0,h+.042,0,r*2+.17,.105,.276,frame)
  solid(0,0,.007,0,r*2,.016,.253,gold)
  const inside=id==='garden'?1:-1
  plate(root,0,h+.279,inside*.163,inside===1?0:Math.PI,Math.min(2*r,1.87),.296,t[id])
  if(id!=='arrival')plate(root,0,h+.279,-inside*.165,inside===1?Math.PI:0,Math.min(2*r,1.87),.296,t.lobby)
  const panels=[]
  for(const [mat,items] of parts){
   const mesh=new T.InstancedMesh(unit,mat,items.length)
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   items.forEach(({matrix},i)=>mesh.setMatrixAt(i,matrix))
   mesh.boundingSphere=new T.Sphere(new T.Vector3(0,h/2,0),Math.hypot(2*r+.15,h/2+.16))
   root.add(mesh)
   panels.push({mesh,items})
  }
  let lastSlide=-1
  const limits=new T.Box3()
  moves[id]=(px,pz,visible,frustum,current)=>{
   const across=a?pz-z:px-x,depth=a?px-x:pz-z
   const dist=Math.hypot(Math.max(0,Math.abs(across)-r+.12),depth)
   const u=Math.min(1,Math.max(0,(3.12-dist)/2.16))
   const slide=r*.5+(r+.04)*u*u*(3-2*u)
   root.visible=visible||current===id
   if(root.visible&&lastSlide!==slide){
    for(const {mesh,items} of panels){
     for(let i=0;i<items.length;i++)mesh.instanceMatrix.array[i*16+12]=items[i].base+items[i].side*slide
     mesh.instanceMatrix.needsUpdate=true
    }
    lastSlide=slide
   }
   if(!root.visible||u===0)return 0
   // Only the gap between the leaves can reveal another room. Keep a
   // small tolerance for the frame thickness when passing the threshold.
   const gap=Math.min(r,slide-r*.5)+.045
   const dx=a?.045:gap,dz=a?gap:.045
   limits.min.set(x-dx,.33,z-dz)
   limits.max.set(x+dx,.39+h,z+dz)
   return dist<.6||frustum.intersectsBox(limits)?gap:0
  }
 }
 return moves
}

function artwork(T,group,box){
 let seed=9157
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const brass=0xb49760,oak=0x513527
 const clay=new T.MeshStandardMaterial({color:0xb49c81,roughness:.86})
 const vase=new T.LatheGeometry([[0,0],[.045,0],[.071,.025],[.082,.091],[.079,.148],[.061,.186],[.035,.225],[.029,.266],[.032,.276],[.024,.276],[.021,.247],[0,.231]].map(p=>new T.Vector2(...p)),32)
 const twigs=[],tints=[]
 function strand(a,b,color){const c=new T.Color(color);twigs.push(...a,...b);tints.push(c.r,c.g,c.b,c.r,c.g,c.b)}
 for(const side of [-1,1]){
  const z=side<0?-15.6:-21,X=inset=>side*(2.5-inset)
  const trim=(inset,y,u,depth,h,width,color)=>box(X(inset),y,z+u,depth,h,width,color)
  trim(.022,1.96,0,.023,2.97,2.18,0x77614e)
  trim(.049,1.96,0,.018,2.79,2.015,0xd0bda2)
  for(const s of [-1,1]){
   trim(.052,1.96,s*1.051,.102,2.97,.078,oak)
   trim(.053,1.96+s*1.447,0,.102,.076,2.035,oak)
   trim(.064,1.96,s*1.008,.076,2.813,.012,brass)
   trim(.064,1.96+s*1.405,0,.076,.012,2.016,brass)
  }
  trim(.062,2.135,-.164,.046,1.745,1.275,0x37271f)
  trim(.087,2.135,-.164,.017,1.716,1.246,brass)
  trim(.098,2.135,-.164,.012,1.674,1.204,0xeee2ce)
  trim(.122,3.162,-.164,.162,.024,.05,brass)
  trim(.193,3.15,-.164,.045,.049,.738,brass)
  trim(.193,3.123,-.164,.033,.007,.706,0xffdfab)
  const c=document.createElement('canvas');c.width=576;c.height=816
  const a=c.getContext('2d')
  a.fillStyle=side<0?'#d7bd99':'#b2aba0';a.fillRect(0,0,576,816)
  a.fillStyle=side<0?'#ac5d37':'#e3c084';a.beginPath();a.arc(side<0?386:188,244,104,0,Math.PI*2);a.fill()
  const palette=side<0?['#bd8959','#8d735b','#63705b','#35493f','#1f3430']:['#918878','#726351','#8d513d','#574033','#2e3330']
  palette.forEach((col,i)=>{
   a.fillStyle=col;a.beginPath();a.moveTo(-2,820)
   for(let x=-2;x<582;x+=3)a.lineTo(x,372+i*87+side*Math.sin(i*2.56+x/180)*82+Math.sin(x*11/576+i)*17+random()*5)
   a.lineTo(582,820);a.fill()
  })
  const wash=a.createRadialGradient(288,0,10,288,24,706)
  wash.addColorStop(0,'#ffebbe63');wash.addColorStop(.64,'#ffdfb707');wash.addColorStop(1,'#21161229');a.fillStyle=wash;a.fillRect(0,0,576,816)
  const pixels=a.getImageData(0,0,576,816),data=pixels.data
  for(let i=0;i<data.length;i+=4){const v=(random()-.5)*22;data[i]+=v;data[i+1]+=v;data[i+2]+=v}
  a.putImageData(pixels,0,0)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const art=new T.Mesh(new T.PlaneGeometry(1.045,1.488),new T.MeshStandardMaterial({map,roughness:.94}))
  art.rotation.y=-side*Math.PI/2;art.position.set(X(.106),2.135,z-.164);group.add(art)
  trim(.142,1.043,0,.209,.071,1.917,oak);trim(.236,1.023,0,.023,.009,1.913,brass)
  const pot=new T.Mesh(vase,clay);pot.position.set(X(.153),1.079,z+.689);group.add(pot)
  for(let i=0;i<9;i++){
   const u=(i-4)/4,dx=(random()-.5)*.1,dz=u*.206,base=1.619+random()*.124-.115*Math.abs(u)
   const point=(k,f=0)=>[X(.153+dx*(.45+k*.53)+f*.016),base+k*.235,z+.689+dz*(.58+k*.42)+f*.039]
   strand([X(.153),1.326,z+.689],point(0),0x947545);strand(point(0),point(1),0xbba070)
   for(let j=0;j<83;j++){
    const k=random()*.88,f=(random()-.5)*2*Math.sin(Math.PI*(k+.09))
    strand(point(k),point(k+.09+random()*.08,f),[0xe2c99c,0xb39867,0xd6b581,0xf0dbb8][j%4])
   }
  }
 }
 const stems=new T.BufferGeometry()
 stems.setAttribute('position',new T.Float32BufferAttribute(twigs,3));stems.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 group.add(new T.LineSegments(stems,new T.LineBasicMaterial({vertexColors:true})))
}

// A single scene graph stays mounted. Cull rooms only behind closed, opaque doors.
function createProperty(T,RoundedBoxGeometry,Reflector,finishes,settings){
 const group=new T.Group(),areas={},planters=[]
 const gallery=new T.Group(),decor=new T.Group(),openings=new T.Group()
 group.add(gallery,decor,openings)
 const moves=buildGallery(T,finishes,gallery,decor,openings)
 const frustum=new T.Frustum(),viewProjection=new T.Matrix4()
 function mount(id){
  const p=property[id]
  const room=createModel(id,settings[id]==='ceremony'?'theatre':settings[id],T,RoundedBoxGeometry,Reflector,finishes,true)
  if(id==='arrival')planters.push(...room.planters)
  room.group.position.set(p.x,id==='arrival'?0:.36,p.z)
  room.group.rotation.y=p.yaw
  room.group.name=id
  group.add(room.group)
  // Keep lamp count constant while walking to avoid recompiling shaders at doors.
  for(const light of room.group.children.filter(o=>o.isLight))group.attach(light)
  room.group.updateMatrixWorld(true)
  const batches=[],mirrors=[]
  for(const mesh of room.group.children){
   // Fixed furnishings have tighter world-space bounds than Three's default
   // spheres. Point sprites extend past their vertices, so leave those alone.
   if(mesh.isMesh){
    const entries=mesh.isReflector?mirrors:batches
    entries.push([mesh,new T.Box3().setFromObject(mesh).expandByScalar(.005)])
   }
   mesh.matrixAutoUpdate=false
   mesh.matrixWorldAutoUpdate=false
  }
  areas[id]={room,batches,mirrors}
 }
 for(const [id] of entryPairs)mount(id)

 // Intersect a room's fixed bounds with the horizontal wedge seen through
 // its open door. Use the wider end of the wedge for each side of the box.
 function throughDoor(id,door,gap,x,z,items){
  const side=door.a!==0,along=side?'z':'x',depth=side?'x':'z'
  const sign=side?Math.sign(door.x):id==='arrival'?1:-1
  const distance=sign*(door[depth]-(side?x:z))
  const across=(side?z:x)-door[along]
  const lo=(-gap-across)/Math.max(distance,.1),hi=(gap-across)/Math.max(distance,.1)
  for(const [mesh,b] of items){
   mesh.visible=frustum.intersectsBox(b)
   if(!mesh.visible||distance<.3)continue
   const near=sign*((sign>0?b.min:b.max)[depth]-door[depth])
   if(near<0)continue
   const far=sign*((sign>0?b.max:b.min)[depth]-door[depth])
   mesh.visible=b.max[along]>=door[along]-gap+lo*(lo<0?far:near)
             && b.min[along]<=door[along]+gap+hi*(hi>0?far:near)
  }
 }
 return {group,settings,planters,connected:true,width:34,depth:66,height:8,
  replaceArea(id){
   if(id!=='garden'&&id!=='studio'&&id!=='grand')return
   const previous=areas[id].room
   mount(id)
   group.remove(previous.group)
   return previous
  },
  motion(active,time){
   areas.garden.room.motion(active,time)
   areas.room.room.motion(active,time)
  },
  showCasters(){
   for(const {room,batches} of Object.values(areas)){
    room.group.visible=true
    for(const [mesh] of batches)mesh.visible=true
   }
  },
  updateCutaway(camera){
   const {x,z}=camera.position,current=zoneAt(x,z)
   camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   const lobby=current==='lobby'||!!moves[current](x,z,true,frustum,current)
   gallery.visible=lobby||current==='garden'||current==='arrival'
   decor.visible=lobby
   for(const [id,door] of entryPairs){
    const {room,batches,mirrors}=areas[id]
    const gap=id===current?0:moves[id](x,z,lobby,frustum,current)
    room.group.visible=id===current||gap>0
    if(!room.group.visible)continue
    // A mirror sees beyond the primary camera. Keep the full room available
    // to its secondary pass, including fixtures behind the visitor.
    let reflecting=false
    for(const [plane,bounds] of mirrors){
     plane.visible=frustum.intersectsBox(bounds)
     reflecting=reflecting||plane.visible
    }
    if(gap&&!reflecting)throughDoor(id,door,gap,x,z,batches)
    else for(const [mesh,bounds] of batches)mesh.visible=reflecting||frustum.intersectsBox(bounds)
   }
  }
 }
}
