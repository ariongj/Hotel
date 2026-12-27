// Physically scaled finishes. The same map is shared by all instance batches.
function createFinishes(T,renderer,redraw){
 const maps=new Map(),loader=new T.TextureLoader(),ready=[]
 const library={
  oak:[1.85,.43,.0035,1.52],parquet:[3.9,.43,.006,.58],stone:[3.25,.48,.006,.46],stucco:[3.4,.91,.004,.28],
  linen:[.52,.87,.0013,.51],marble:[3.75,.25,.002,.73],lawn:[3.8,.96,.018,1.2],onyx:[2.64,.23,.002,1.22]
 }
 function canvas(n){const c=document.createElement('canvas');c.width=c.height=n;return c}
 function cloth(){
  const c=canvas(512),ctx=c.getContext('2d'),bits=ctx.createImageData(512,512)
  let seed=5711
  for(let i=0;i<512*512;i++){
   const x=i%512,y=i>>9
   seed=seed*16807%2147483647
   const v=154+26*Math.sin(y*1.571)+20*Math.cos(x*1.571)+(seed/2147483647-.5)*58+Math.sin(.049*y)*6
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
    ctx.strokeStyle=j%10?'#bca58916':'#eee1cd91'
    ctx.lineWidth=j%10?rnd()*3:.9+rnd()*2;ctx.stroke()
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
    tex=loader.load('textures/'+key+'.jpg',()=>{done();redraw()},undefined,()=>{done();console.warn('Unavailable finish',key)})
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
  const zone=id==='arrival'?0:id==='garden'?1:id==='grand'?2:id==='studio'?3:4
  mat.customProgramCacheKey=()=>kind+'-'+zone
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 vSite;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    vSite=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    #ifdef USE_MAP
      vec3 n=abs(mat3(instanceMatrix)*normal);
      vec2 coord=n.y>n.z&&n.y>n.x?vSite.xz:(n.x>n.z?vSite.zy:vSite.xy);
      vMapUv=coord / ${(settings?.[0]||1).toFixed(3)};
      vBumpMapUv=vMapUv;
    #endif
   `)
   shader.fragmentShader='varying vec3 vSite;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #ifdef USE_MAP
     vec3 surface=texture2D(map,vMapUv).rgb;
     float luminance=dot(surface,vec3(.33,.52,.15));
     diffuseColor.rgb*=clamp(vec3(1.)+${(settings?.[3]||0).toFixed(2)}*(mix(vec3(luminance),surface,${kind==='lawn'?'0.95':'0.3'})-${kind==='oak'||kind==='onyx'?'0.24':kind==='lawn'?'0.38':'0.61'}),.28,2.55);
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
     warmth=.2*(.5+.5*cos(p.x*1.52))*(.5+.5*cos(p.z*1.27));
     outgoingLight*=.81+.16*heightFade;
     outgoingLight+=diffuseColor.rgb*vec3(.15,.025,.23)*smoothstep(2.8,4.2,p.y)*exp(-abs(p.z));
    #elif ${zone} == 3
     float shaft=p.x+1.46-(p.z+5.25)*.41;
     float windowLight=exp(-shaft*shaft*.22)*exp(-.16*abs(p.z+5.2));
     outgoingLight*=.57+.20*heightFade;
     outgoingLight+=diffuseColor.rgb*windowLight*vec3(1.01,1.16,1.44)*(.9+.1*sin(p.z*19.));
    #else
     warmth=.66*exp(-.86*abs(p.x-2.5))*exp(-abs(p.z+3.2)*.44);
     outgoingLight*=.74+.19*heightFade;
    #endif
    outgoingLight+=warmth*diffuseColor.rgb*vec3(.9,.55,.19);
    #include <opaque_fragment>
   `)
  }
  return mat
 }
 return {env,material,loaded:()=>Promise.all(ready),destroy(){env.dispose();maps.forEach(m=>m.dispose())}}
}
