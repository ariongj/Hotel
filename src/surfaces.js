// Physically scaled finishes. The same map is shared by all instance batches.
function createFinishes(T,renderer,redraw){
 const maps=new Map(),loader=new T.TextureLoader(),ready=[]
 const library={
  oak:[1.9,.4,.0035,2.45],parquet:[2,.36,.004,2.45],stone:[2.73,.43,.006,1.23],stucco:[2.65,.91,.005,.61],
  linen:[.62,.87,.0014,1.1],marble:[3.41,.25,.002,1.25],lawn:[3.8,.96,.018,1.57],onyx:[2.64,.23,.002,1.61]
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
  ctx.fillStyle='#363536';ctx.fillRect(0,0,1024,1024)
  let seed=11
  const rnd=()=>{seed=seed*48271%2147483647;return seed/2147483647}
  for(let j=0;j<100;j++){
   const y=rnd()*1024,k=rnd()*6
   for(const dy of [-1024,0,1024]){
    ctx.beginPath()
    for(let x=0;x<=1024;x+=3){
     const a=x*Math.PI/512
     ctx.lineTo(x,y+dy+28*Math.sin(a+k)+6*Math.sin(9*a+k)+2*Math.cos(a*23)+rnd()*2)
    }
    ctx.strokeStyle=j%7?'#bca58924':'#eee1cddd'
    ctx.lineWidth=j%10?rnd()*3:1.45+rnd()*1.85;ctx.stroke()
   }
  }
  return new T.CanvasTexture(c)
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
   tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8)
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
  if(kind==='light')return new T.MeshBasicMaterial({color:new T.Color(1.7,1.48,1.06)})
  if(kind==='brass')return new T.MeshStandardMaterial({metalness:.81,roughness:.25,envMapIntensity:1.95})
  if(kind==='glass')return new T.MeshStandardMaterial({transparent:true,depthWrite:false,opacity:.34,metalness:.61,roughness:.115,envMapIntensity:2.2})
  if(kind==='metal')return new T.MeshStandardMaterial({roughness:.29,metalness:.46})
  if(kind==='lacquer')return new T.MeshStandardMaterial({roughness:.14,metalness:.37,envMapIntensity:.95})
  const settings=library[kind], tex=settings?texture(kind):null
  const mat=new T.MeshStandardMaterial({roughness:settings?.[1]??.64,map:tex,bumpMap:tex,bumpScale:settings?.[2]??0})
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
      vBumpMapUv=vMapUv;
    #endif
   `)
   shader.fragmentShader=header+shader.fragmentShader.replace('#include <map_fragment>',`
    #ifdef USE_MAP
     vec3 surface=texture2D(map,vMapUv).rgb;
     float luminance=dot(surface,vec3(.33,.52,.15));
     diffuseColor.rgb*=clamp(vec3(1.)+finishParams.y*(mix(vec3(luminance),surface,finishParams.z)-finishParams.w),.28,2.55);
    #endif
   `).replace('#include <opaque_fragment>',`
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
     warmth=.85*exp(-.4*pow(abs(abs(p.x)-8.95),2.))*(.75+.25*cos((p.z+.86)*1.57));
     warmth+=.62*max(0.,1.-length(vec2(abs(p.x)-1.28,mod(p.z+1.05,2.22)-1.11)))*step(6.,p.z);
     outgoingLight*=.78+.2*heightFade;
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
     warmth=.66*exp(-.86*abs(p.x-2.5))*exp(-abs(p.z+3.2)*.44);
     outgoingLight*=.63+.24*heightFade;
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
      outgoingLight*=1.-.30*exp(-nearBed*3.8)*(1.-smoothstep(.1,.69,p.y));
      outgoingLight*=1.-.37*exp(-abs(p.x-.69)*2.9)*exp(-max(0.,p.z+1.)*3.4)*exp(-p.y*3.);
     #endif
    #endif
    #include <opaque_fragment>
   `)
  }
  return mat
 }
 return {env,material,loaded:()=>Promise.all(ready),destroy(){env.dispose();maps.forEach(m=>m.dispose())}}
}
