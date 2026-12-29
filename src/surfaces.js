// Physically scaled finishes. The same map is shared by all instance batches.
function createFinishes(T,renderer,redraw,handheld=false){
 const maps=new Map(),loader=new T.TextureLoader(),ready=[]
 const library={
  oak:[1.9,.4,.0035,2.45],parquet:[2,.36,.004,2.45],stone:[2.73,.43,.006,1.23],stucco:[2.65,.91,.005,.61],
  linen:[.51,.89,.001,.88],marble:[3.41,.25,.002,1.25],lawn:[3.8,.96,.018,1.57],onyx:[2.64,.32,.001,2.71]
 }
 function canvas(n){const c=document.createElement('canvas');c.width=c.height=n;return c}
 function cloth(){
  const c=canvas(512),ctx=c.getContext('2d'),bits=ctx.createImageData(512,512)
  let seed=5711
  for(let i=0;i<512*512;i++){
   const x=i%512,y=i>>9
   seed=seed*16807%2147483647
   const v=154+14*Math.sin(y*1.571)+11*Math.cos(x*1.571)+(seed/2147483647-.5)*58+Math.sin(.049*y)*6+7*Math.sin(x*.036+Math.cos(y*.049))+3*Math.cos(y*.061+x*.044)
   bits.data.set([v,v,v,255],4*i)
  }
  ctx.putImageData(bits,0,0)
  return new T.CanvasTexture(c)
 }
 function onyx(){
  const c=canvas(1024),ctx=c.getContext('2d')
  ctx.fillStyle='#474645';ctx.fillRect(0,0,1024,1024)
  let seed=11
  const rnd=()=>{seed=seed*48271%2147483647;return seed/2147483647}
  // Mineral clouds and broken, near-horizontal seams repeat across each slab.
  for(let i=0;i<610;i++){
   const x=rnd()*1024,y=rnd()*1024,r=16+rnd()*142
   ctx.save();ctx.translate(x,y);ctx.scale(1,.23)
   const fog=ctx.createRadialGradient(0,0,1,0,0,r)
   fog.addColorStop(0,i%3?'#110e0d54':'#b0aaa326')
   fog.addColorStop(1,'#52484000')
   ctx.fillStyle=fog;ctx.fillRect(-r,-r,r*2,r*2)
   ctx.restore()
  }
  for(let j=0;j<53;j++){
   const y=rnd()*1024,k=rnd()*6
   for(const dy of [-1024,0,1024]){
    ctx.beginPath()
    for(let x=0;x<=1024;x+=3){
     const a=x*Math.PI/512
     ctx.lineTo(x,y+dy+(9+2*k)*Math.sin(a+k)+3*Math.sin(5*a+k)+1.7*Math.cos(a*16+k)+Math.sin(a*33)+rnd()*1.3)
    }
    ctx.strokeStyle=j%6?'#c7c0b74e':'#fff7e9e6'
    ctx.lineWidth=j%6?.55+rnd()*1.2:1.05+rnd()*2.55;ctx.stroke()
   }
  }
  return new T.CanvasTexture(c)
 }
 // Periodic slopes for the pool. Bake once, then filter the small map in
 // world space so the highlights stay on the water as the eye moves.
 function ripples(){
  if(maps.has('ripples'))return maps.get('ripples')
  const n=256,slopes=new Float32Array(n*n*2),data=new Uint8Array(n*n*4)
  for(let i=0;i<31;i++){
   const angle=i*2.39996,r=3+i*1.61
   const kx=Math.round(Math.cos(angle)*r*.55),ky=Math.round(Math.sin(angle)*r)
   const strength=28/(1+r*.038),tau=2*Math.PI/n
   const wave=Float32Array.from({length:n},(_,j)=>strength*Math.sin(tau*j+angle*i))
   for(let j=0;j<n*n;j++){
    const v=wave[(kx*(j&255)+ky*(j>>8))&255]
    slopes[j*2]+=kx/r*v
    slopes[j*2+1]+=ky/r*v
   }
  }
  for(let i=0;i<n*n;i++){
   data[i*4]=Math.max(0,Math.min(255,128+slopes[i*2]))
   data[i*4+1]=Math.max(0,Math.min(255,128+slopes[i*2+1]))
   data[i*4+3]=255
  }
  const t=new T.DataTexture(data,n,n)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
  maps.set('ripples',t)
  return t
 }
 function olive(){
  const c=canvas(256),ctx=c.getContext('2d')
  let seed=596
  const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  function sprig(x,y,angle,len,depth){
   ctx.save()
   ctx.translate(x,y);ctx.rotate(angle)
   ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(6,-len*.54,0,-len)
   ctx.strokeStyle='#6c5841';ctx.lineWidth=depth+1;ctx.stroke()
   if(depth>0)for(let j=0;j<5;j++)sprig(2,-len*(.33+j*.141),(j%2?-1:1)*(.39+rnd()*.61),len*(.39+rnd()*.26),depth-1)
   else for(let j=0;j<7;j++){
    ctx.save()
    ctx.translate(2,-len*(.29+.127*j))
    ctx.rotate((rnd()*.6+.52)*(j%2?-1:1))
    const h=18+rnd()*21,w=h*(.16+rnd()*.12)
    ctx.fillStyle=['#607644','#758538','#59734b','#8c9356','#8a995f','#455d32'][j%6]
    ctx.beginPath();ctx.moveTo(0,0)
    ctx.bezierCurveTo(-w,-h*.2,-w*.7,-h*.55,0,-h)
    ctx.bezierCurveTo(w*.88,-h*.53,w,-h*.25,0,0);ctx.fill()
    ctx.restore()
   }
   ctx.restore()
  }
  sprig(128,246,-.071,112,2)
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace;tex.userData.shared=true
  maps.set('olive',tex)
  return tex
 }
 function texture(key){
  if(!maps.has(key)){
   let tex
   if(key==='linen')tex=cloth()
   else if(key==='onyx')tex=onyx()
   else {
    let done
    ready.push(new Promise(resolve=>{done=resolve}))
    tex=loader.load(asset('textures/'+key+'.jpg'),()=>{done();redraw()},undefined,()=>{done();console.warn('Unavailable finish',key)})
   }
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),handheld?2:8)
   tex.userData.shared=true
   maps.set(key,tex)
  }
  return maps.get(key)
 }
 // A studio environment with window and strip-light highlights on brass and glass.
 const sky=canvas(512);sky.height=256
 const ctx=sky.getContext('2d'),g=ctx.createLinearGradient(0,0,0,256)
 ;[[0,'#b0becd'],[.42,'#716968'],[.57,'#423830'],[1,'#968268']].forEach(([n,c])=>g.addColorStop(n,c))
 ctx.fillStyle=g;ctx.fillRect(0,0,512,256)
 for(const x of [8,110,201,266,421]){ctx.fillStyle='#fff0d8';ctx.fillRect(x,61,21,80);ctx.fillRect(x+24,61,14,80)}
 ctx.fillStyle='#ffe8c3';ctx.fillRect(70,47,310,9)
 const env=new T.CanvasTexture(sky);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
 function material(kind,id){
  if(kind==='sprig')return new T.MeshLambertMaterial({map:maps.get('olive')||olive(),alphaTest:.29,side:T.DoubleSide})
  if(kind==='crystal')return new T.MeshStandardMaterial({metalness:.79,envMapIntensity:2.32,roughness:.1})
  if(kind==='cool')return new T.MeshBasicMaterial({color:new T.Color(1.26,1.47,1.76)})
  if(kind==='petal')return new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  if(kind==='foliage')return new T.MeshLambertMaterial({side:T.DoubleSide})
  if(kind==='china')return new T.MeshStandardMaterial({roughness:.17,envMapIntensity:1.31})
  if(kind==='light')return new T.MeshBasicMaterial({color:new T.Color(1.7,1.48,1.06)})
  if(kind==='brass')return new T.MeshStandardMaterial({metalness:.81,roughness:.25,envMapIntensity:1.95})
  if(kind==='glass')return new T.MeshStandardMaterial({transparent:true,depthWrite:false,opacity:.37,metalness:.55,roughness:.082,envMapIntensity:2.6})
  if(kind==='metal')return new T.MeshStandardMaterial({roughness:.29,metalness:.46})
  if(kind==='lacquer')return new T.MeshStandardMaterial({roughness:.14,metalness:.37,envMapIntensity:.95})
  const settings=library[kind], tex=settings?texture(kind):null
  // The phone path retains texture detail, local light falloff and shadows
  // without calculating specular reflections for every matte surface.
  const diffuse=handheld&&kind!=='onyx'
  const mat=diffuse
   ?new T.MeshLambertMaterial({map:tex})
   :new T.MeshStandardMaterial({roughness:settings?.[1]??.64,map:tex,bumpMap:handheld?null:tex,bumpScale:settings?.[2]??0})
  const zone=id==='arrival'?0:id==='garden'?1:id==='grand'?2:id==='studio'?3:id==='lobby'?5:4
  // Finish parameters vary per material, not per compiled GPU program.
  mat.customProgramCacheKey=()=> 'finish-'+zone
  mat.onBeforeCompile=shader=>{
   const base=({oak:.24,onyx:.24,lawn:.38,parquet:.45,stucco:.71})[kind]??.61
   shader.uniforms.finishParams={value:new T.Vector4(settings?.[0]||1,settings?.[3]||0,kind==='lawn'?.95:.3,base)}
   shader.uniforms.projectionType={value:({parquet:1,oak:2,linen:3})[kind]||0}
   const header='varying vec3 vSite; uniform vec4 finishParams;\n'
   shader.vertexShader=header+'uniform int projectionType;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    vSite=(instanceMatrix*vec4(position,1.)).xyz;
    #ifdef USE_MAP
      vec3 n=abs(mat3(instanceMatrix)* (normal/max(vec3(.00001),vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)))));
      vec2 coord=n.y>n.z&&n.y>n.x?vSite.xz:(n.x>n.z?vSite.zy:vSite.xy);
      if(projectionType==1)coord=vSite.zx;
      if(projectionType==2&&n.y>n.x&&n.y>n.z&&length(instanceMatrix[2].xyz)>length(instanceMatrix[0].xyz))coord=vSite.zx;
      if(projectionType==3)coord=uv*vec2(.92,.65);
      vMapUv=coord/finishParams.x;
      #ifdef USE_BUMPMAP
       vBumpMapUv=vMapUv;
      #endif
    #endif
   `)
   shader.fragmentShader=header+shader.fragmentShader.replace('#include <map_fragment>',`
    #ifdef USE_MAP
     vec3 surface=texture2D(map,vMapUv).rgb;
     float luminance=dot(surface,vec3(.33,.52,.15));
     diffuseColor.rgb*=clamp(vec3(1.)+finishParams.y*(mix(vec3(luminance),surface,finishParams.z)-finishParams.w),.28,2.55);
    #endif
   `).replace('#include <opaque_fragment>',`
    #ifdef LAMBERT
     outgoingLight+=diffuseColor.rgb*vec3(.071,.059,.042);
    #endif
    vec3 p=vSite;
    float heightFade=smoothstep(.0,1.15,p.y);
    float warmth=0.;
    #if ${zone} == 0
     vec2 lightOffset=vec2(abs(p.x)-1.62,mod(p.z+1.6,3.2)-1.6);
     warmth=.75*exp(-1.46*dot(lightOffset,lightOffset));
     float wash=mod(p.x+1.35,2.7)-1.35;
     warmth+=smoothstep(4.,6.25,-p.z)*pow(max(0.,1.-abs(wash)*.67),3.)*.9;
     outgoingLight*=.51+.36*heightFade;
    #elif ${zone} == 1
     // Cooler open sky and pools of warm chandelier light under the awnings.
     float side=abs(p.x);
     float covered=smoothstep(6.9,8.5,side);
     float edge=1.-.32*smoothstep(9.25,11.,side);
     float top=smoothstep(3.4,5.7,p.y);
     outgoingLight*=mix(vec3(.48,.53,.61),vec3(.29,.27,.25),covered)*edge;
     outgoingLight*=.82+.31*heightFade;
     outgoingLight+=diffuseColor.rgb*vec3(.53,.307,.11)*top*smoothstep(8.,10.,-p.z);
     vec3 lamp=vec3(side-9.09,p.y-2.91,mod(p.z+2.853,4.)-2.);
     warmth=2.05*exp(-dot(lamp,lamp)*.57)+.47*exp(-.41*dot(lamp.xz,lamp.xz));
     vec2 candle=vec2(side-1.24,mod(p.z-5.91,2.29)-1.145);
     warmth+=.93*exp(-3.3*dot(candle,candle))*step(6.,p.z);
     vec2 stage=vec2(p.x,p.z+8.);
     warmth+=.45*exp(-.17*dot(stage,stage));
     float tableDist=length(vec2(min(abs(side-3.14),abs(side-6.94)),mod(p.z+3.1,4.65)-2.325));
     warmth+=.43*max(0.,1.-tableDist)*smoothstep(.52,.87,p.y)*(1.-smoothstep(1.1,1.8,p.y))*step(p.z,5.);
    #elif ${zone} == 2
     warmth=.105*(.5+.5*cos(p.x*1.52))*(.5+.5*cos(p.z*1.27));
     outgoingLight*=vec3(.76,.86,.96)*(.72+.14*heightFade);
     outgoingLight+=diffuseColor.rgb*vec3(.15,.025,.23)*smoothstep(2.8,4.2,p.y)*exp(-abs(p.z));
    #elif ${zone} == 3
     float shaft=p.x+1.46-(p.z+5.25)*.41;
     float windowLight=exp(-shaft*shaft*.22)*exp(-.16*abs(p.z+5.2));
     outgoingLight*=.51+.16*heightFade;
     outgoingLight+=diffuseColor.rgb*windowLight*vec3(.83,.97,1.22);
    #elif ${zone} == 5
     vec2 cell=vec2(abs(p.x)-1.53,mod(p.z+1.66,3.)-1.5);
     float bounce=exp(-dot(cell,cell)*.64);
     float seam=abs(2.44-abs(p.x));
     float edge=max(0.,min(p.y-.36,3.56-p.y));
     outgoingLight*=.48+.22*smoothstep(0.,1.2,edge+seam);
     warmth=.16+bounce*.6+.65*exp(-5.*seam-3.*edge);
     outgoingLight+=diffuseColor.rgb*vec3(.62,.43,.24)*exp(-abs(p.x)*2.1)*exp(-abs(3.56-p.y)*3.);
    #else
     // Indirect daylight from the gap in the curtains and a softer, wider
     // wash in the sleeping area. The two bedside lamps still light in 3D.
     float depth=max(0.,p.z+4.35);
     float ray=(p.x-1.73-.045*depth)/(.31+.18*depth);
     float beam=exp(-ray*ray)*exp(-depth*.245);
     float soft=exp(-abs(p.x-1.73)*.83-depth*.25);
     beam*=1.-.74*smoothstep(2.,3.,p.y);
     vec2 spill=vec2((p.x+1.44)*.77,(p.z+2.86)*.61);
     float bedLight=exp(-dot(spill,spill)*.7);
     outgoingLight*=vec3(.31,.343,.384)*(.82+.33*heightFade);
     outgoingLight+=diffuseColor.rgb*vec3(.79,.96,1.19)*(beam*1.32+soft*.57+bedLight*.56);
     float bath=smoothstep(.32,.62,p.z)*(1.-smoothstep(-.6,-.36,p.x));
     float strip=exp(-abs(p.z-.46)*3.6)*smoothstep(2.23,3.,p.y);
     vec2 frame=abs(p.xy-vec2(-2.38,1.65))-vec2(.66,.383);
     float wallLight=exp(-length(max(frame,0.))*8.-abs(p.z-4.22)*5.);
     outgoingLight+=vec3(.126,.181,.232)*wallLight;
     outgoingLight+=diffuseColor.rgb*bath*(vec3(.22,.27,.35)+vec3(1.,.83,.65)*strip);
     warmth=.16*soft+.081*exp(-abs(p.x-2.36));
    #endif
    outgoingLight+=warmth*diffuseColor.rgb*vec3(.9,.55,.19);
    #if ${zone} >= 2 && ${zone} <= 4
     // Diffuse falloff at wall junctions and pools of light below the actual fixtures.
     const vec3 roomSize=vec3(${zone===2?'8.8,4.15,9.6':zone===3?'4.,3.1,5.5':'3.75,3.1,4.5'});
     vec3 edge=max(vec3(0.),vec3(roomSize.x-abs(p.x)-.07,min(roomSize.y-p.y-.05,p.y),roomSize.z-abs(p.z)-.07));
     float corner=max(min(edge.x,edge.y),min(edge.z,max(edge.x,edge.y)));
     outgoingLight*=1.-.49*exp(-corner*3.4)-.12*exp(-corner*16.);
     #if ${zone} >= 3
      vec2 lightGrid=vec2(min(abs(p.x),abs(abs(p.x)-roomSize.x*.685)),min(abs(p.z),abs(abs(p.z)-roomSize.z*.55)));
      float drop=max(.0,roomSize.y-p.y);
      float spot=exp(-dot(lightGrid,lightGrid)/(.19+.18*drop*drop));
      outgoingLight+=diffuseColor.rgb*vec3(.42,.317,.218)*spot;
     #endif
     #if ${zone} == 4
      vec3 bed=abs(p-vec3(-1.405,.41,-2.76))-vec3(1.09,.31,1.25);
      float nearBed=length(max(bed,vec3(0.)));
      outgoingLight*=1.-.47*exp(-nearBed*3.8)*(1.-smoothstep(.1,.69,p.y));
      outgoingLight*=1.-.37*exp(-abs(p.x-.69)*2.9)*exp(-max(0.,p.z+1.)*3.4)*exp(-p.y*3.);
      float channel=abs(fract((p.x+1.405)/.202)-.5);
      float headboard=step(abs(p.x+1.405),1.316)*step(p.y,1.91)*step(p.z,-4.143);
      outgoingLight*=1.-.46*exp(-channel*13.)*headboard;
      vec2 pillow=vec2(max(abs(p.x+1.405)-.87,0.),max(abs(p.z+3.78)-.21,0.));
      outgoingLight*=1.-.46*exp(-dot(pillow,pillow)*45.)*exp(-abs(p.y-.673)*12.);
      // Gentle contact shading over the meeting edges of the four pillowcases.
      float linen=step(abs(p.x+1.405),.998)*step(p.z,-3.31)*step(-4.138,p.z)*step(.69,p.y);
      outgoingLight*=1.-linen*(.34*exp(-abs(p.x+1.405)*22.)+.32*exp(-abs(p.y-.72)*12.));
      vec2 sofa=max(abs(p.xz-vec2(3.12,-1.25))-vec2(.45,1.03),0.);
      outgoingLight*=1.-.63*exp(-length(sofa)*5.-p.y*6.);
      vec2 vanity=max(abs(p.xz-vec2(-2.38,3.92))-vec2(.96,.3),0.);
      outgoingLight*=1.-.42*exp(-length(vanity)*6.-abs(p.y-.485)*7.);
      vec2 seam=abs(p.xz-vec2(-1.405,-2.0))-vec2(1.03,.349);
      outgoingLight*=1.-.34*exp(-length(max(seam,0.))*55.-abs(p.y-.67)*48.)*step(p.y,.683);
     #endif
    #endif
    #include <opaque_fragment>
   `)
  }
  return mat
 }
 return {env,material,ripples,handheld,loaded:()=>Promise.all(ready),destroy(){env.dispose();maps.forEach(m=>m.dispose())}}
}
