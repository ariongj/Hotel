// Metre-based planning sketches. The dimensions are estimates, not capacity data.
function createModel(id, layout, T, RoundedBoxGeometry, Reflector) {
 const garden=id==='garden', hall=id==='grand', room=id==='room', workshop=id==='studio'
 const w=garden?11:hall?8.8:room?3.75:4, d=garden?12:hall?9.6:room?4.5:5.5, h=garden?5.5:hall?4.15:3.1
 const cream=0xeadfcd, oak=0x9d6947, green=0x294032, gold=0xb99151, white=0xf8f4ed, iron=0x262824, gray=0xa8a19b, glow=0xffebbb, sides=[-1,1]
 const group=new T.Group(), batches=new Map(), walls=[]
 const geo=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,20),new T.SphereGeometry(.5,10,7),new RoundedBoxGeometry(1,1,1,2,.155),new T.IcosahedronGeometry(.5,1)]
 let seed=247
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const tmp=new T.Object3D()
 function put(x,y,z,a,b,c,color,shape=0,r=0,side=0,tilt=0){
  const light=color===glow, key=[shape,side,light].join()
  if(!batches.has(key))batches.set(key,{side,shape,light,list:[]})
  tmp.position.set(x,y,z)
  tmp.scale.set(a,b,c)
  tmp.rotation.set(tilt,r,0,'YXZ')
  tmp.updateMatrix()
  batches.get(key).list.push([tmp.matrix.clone(),new T.Color(color)])
 }
 const rod=(x,z,y,dia,len,color,side=0)=>put(x,y,z,dia,len,dia,color,1,0,side)
 function chair(x,z,r=0){
  shade(x,z,.55,.54,.31)
  const a=Math.sin(r), b=Math.cos(r)
  const frame=workshop?gold:0x68452e
  if(garden||workshop){
   put(x,.463,z,.483,.1,.465,garden?cream:0x222232,3,r)
   for(const i of sides){
    for(const j of sides)rod(x+.196*(i*b+j*a),z+.196*(j*b-i*a),.216,.028,.432,frame)
    rod(x+a*.204+b*i*.197,z+b*.204-a*i*.197,.715,.028,.477,frame)
    if(garden)put(x+a*.206,.698,z+b*.206,.027,.53,.027,frame,0,r+Math.PI/2,0,i*.761)
   }
   if(workshop){
    put(x+a*.206,.771,z+b*.206,.403,.363,.059,gold,3,r)
    put(x+a*.206,.773,z+b*.206,.378,.32,.07,0x212435,3,r)
   }else put(x+a*.207,.941,z+b*.207,.475,.062,.05,frame,3,r)
   return
  }
  put(x,.457,z,.51,.118,.48,gray,3,r)
  put(x+a*.215,.715,z+b*.215,.504,.508,.095,garden?0xc09a70:0x938d87,3,r,0,.105)
  for(const i of sides)for(const j of sides)rod(x+.19*(i*b+j*a),z+.186*(j*b-i*a),.207,.027,.413,garden?oak:0x706d66)
  for(let i=-2;i<=2;i++)put(x+a*.271+i*b*.082,.717,z+b*.271-i*a*.082,.012,.37,.012,garden?0xd5b087:0x7f7b78,0,r,0,.105)
 }
 function plant(x,z,size=1){
  if(!garden){
   rod(x,z,.217*size,.52*size,.434*size,0x9d7e64)
   rod(x,z,.453*size,.55*size,.046*size,0x745d49)
  }
  rod(x,z,.72*size,.125*size,1.45*size,oak)
  for(let i=0;i<45;i++){
   const angle=i*2.399, y=2*rand()-1, f=Math.sqrt(1-y*y)*.55
   put(x+size*f*Math.cos(angle),size*(1.76+.53*y),z+size*f*Math.sin(angle),.58*size,.61*size,.59*size,[0x315338,0x506c3d,0x698448,0x425a2c][i%4],4,angle)
  }
 }
 function flower(x,z,y=.78,s=1){
  rod(x,z,y+s*.108,.188*s,.216*s,gold)
  for(let j=0;j<72;j++){
   const a=j*2.39996,r=Math.sqrt(j/72)
   const xx=x+Math.cos(a)*.286*s*r,zz=z+Math.sin(a)*.25*s*r
   const yy=y+s*(.38-.167*r*r+.016*(j%3))
   if(j%4===0||j>63) put(xx,yy,zz,.087*s,.047*s,.211*s,j%3?green:0x738745,4,a,0,-.12)
   else put(xx,yy,zz,.121*s,.129*s,.103*s,j%2?white:cream,4,a)
  }
 }
 function banquet(x,z){
  rod(x,z,.38,1.84,.75,garden?0xede2d5:0x22211e)
  rod(x,z,.75,1.87,.053,garden?white:0x282626)
  flower(x,z)
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4, sin=Math.sin(a),cos=Math.cos(a)
   chair(x+1.18*sin,z+1.18*cos,a)
   rod(x+.69*sin,z+.69*cos,.79,.324,.016,gold)
   rod(x+.69*sin,z+.69*cos,.801,.30,.018,white)
   put(x+.739*sin,.82,z+.739*cos,.105,.031,.283,cream,0,a)
   const gx=x+.57*sin+.13*cos,gz=z+.57*cos-.13*sin
   rod(gx,gz,.788,.069,.008,0xd5cdc1)
   rod(gx,gz,.842,.01,.11,0xcac4b8)
   put(gx,.918,gz,.074,.103,.074,0xe7d8c1,2)
   if(j%2)rod(x+.369*sin,z+.369*cos,.857,.088,.151,glow)
  }
 }
 function seminar(){
  if(layout==='classroom'){
   for(const s of sides)for(let i=0;i<4;i++){
    const x=s*1.69,z=i*1.65-2.92
    put(x,.725,z,2.36,.089,.732,0xc9996e)
    for(const j of sides)put(x+j*.876,.349,z,.079,.699,.47,iron)
    for(let j=-1;j<=1;j++){chair(x+j*.733,z+.679);put(x+j*.733,.78,z,.223,.013,.303,white)}
   }
  }else{
   // Three runs of oak tables leave the presentation end open.
   for(const s of sides){
    put(s*1.491,.757,0,.788,.073,6.72,0xc99458)
    for(const z of [-3.18,-1.1,1.1,3.18])for(const edge of sides)put(s*1.491+edge*.305,.364,z,.049,.736,.049,iron)
    for(let i=0;i<8;i++){
     const z=(i-3.5)*.809
     chair(s*2.206,z,s*Math.PI/2)
     put(s*1.576,.802,z,.304,.011,.477,0x766151)
    }
   }
   put(0,.757,2.971,2.19,.073,.778,0xc99458)
   for(const s of sides)for(const j of sides)put(s*.95,.364,2.97+j*.318,.049,.736,.049,iron)
   for(let i=-1;i<=1;i++){
    chair(i*.719,3.675);put(i*.719,.802,3.011,.464,.01,.323,0x766151)
   }
  }
 }
 function hotelRoom(){
  // Upholstered headboard, dark timber base and the writing desk facing the lounge.
  put(-1.405,.22,-2.772,2.12,.402,2.513,0x60402b)
  put(-1.405,.504,-2.735,2.111,.311,2.47,white,3)
  put(-1.405,.697,-1.961,2.145,.079,.823,0x998577,3)
  for(let j=-4;j<=4;j++)put(-1.405+.29*j,.892,-4.291,.284,1.789,.242,0x847369,3)
  for(const s of sides){
   const x=-1.405+s*1.562
   put(-1.405+s*.513,.804,-3.868,.946,.364,.591,white,3,0,0,-.353)
   put(-1.405+s*.473,.867,-3.53,.852,.586,.271,white,3,0,0,-.39)
   put(-1.405+s*1.061,.492,-1.962,.047,.427,.826,0x998577,3)
   put(x,.269,-3.891,.561,.536,.597,0x72503a,3)
   put(x,1.346,-4.319,.39,.39,.118,glow,2)
   put(x,1.346,-4.231,.065,.516,.056,iron)
   const lamp=new T.PointLight(0xffda9a,1.55,2.6,1.85)
   lamp.position.set(x,1.349,-4.18);group.add(lamp)
  }
  put(.698,h/2,-2.66,.175,h,3.309,0x50311f)
  for(let z=-4;z<-1.4;z+=.126)put(.814,h/2,z,.116,h,.063,0x70462c)
  put(1.177,.768,-2.552,.816,.079,2.778,0x936548)
  put(1.191,.369,-1.184,.788,.738,.069,0x745035)
  put(1.771,.501,-2.461,.554,.1,.52,0xaf8a73,3)
  put(2.03,.729,-2.461,.089,.561,.52,0x7a4f38,3)
  for(const s of sides)for(const j of sides)rod(1.771+s*.201,-2.461+j*.205,.239,.031,.48,iron)
  put(3.094,.342,-1.254,1.062,.634,2.247,0xc3a585,3)
  put(3.517,.691,-1.254,.319,1.03,2.27,0xc5ab89,3)
  for(const s of sides)put(3.106,.571,-1.254+s*1.023,1.085,.775,.22,0xc3a585,3)
  put(-2.072,.025,2.431,3.155,.04,3.93,0x363332)
  put(-2.057,1.41,4.286,3.156,2.8,.079,0x242425,0,0,2)
  put(-2.38,1.652,4.21,1.37,.813,.083,glow,0,0,2)
  put(-2.38,1.652,4.156,1.314,.749,.041,0x555356,0,0,2)
  put(-2.38,.861,3.906,1.899,.16,.601,iron)
  put(-2.38,.444,3.91,1.874,.068,.589,iron)
  for(let i=0;i<4;i++)put(-2.87+i*.328,.573,3.901,.18,.358,.18,white,1,0,0,Math.PI/2)
  put(-2.98,.311,1.623,1.02,.632,1.862,white,3)
  put(-2.98,.633,1.623,.842,.041,1.668,0xa69d93,3)
  for(let j=0;j<4;j++)put(2.925,.277,2.871+j*.35,.594,.542,.341,0x887669,3)
  put(3.44,1.444,3.37,.397,2.889,2.109,0x543524)
  const bathGlass=new T.Mesh(new T.BoxGeometry(3.18,2.89,.045),new T.MeshStandardMaterial({color:0x45403e,transparent:true,opacity:.29,roughness:.14,depthWrite:false}))
  bathGlass.position.set(-2.055,1.48,.454);group.add(bathGlass)
  for(const x of [-3.641,-2.05,-.475])put(x,1.48,.455,.045,2.914,.056,iron)
  for(const s of sides)put(-2.055,1.481+s*1.455,.454,3.201,.034,.056,iron)
  for(let x=.9;x<3.56;x+=.119)put(x,1.531,-4.25,.143,3.05,.19,0x8a7768,3,0,-2)
 }
 function shell(){
  put(0,-.113,0,2*w+.22,.202,2*d+.22,0xa2927e)
  if(hall){
   for(let i=0;i<14;i++)for(let j=0;j<16;j++)put((i-6.5)*w/7,-.012,(j-7.5)*d/8,w/7-.008,.024,d/8-.008,rand()>.35?0xdbd6cb:0xdfdacf)
  }else{
   for(let i=0;i<32;i++)for(let j=0;j<6;j++)put((i-15.5)*w/16,-.011,(j-2.5)*d/3,w/16-.005,.022,d/3-.005,[0xc99c73,0xd7b089,0xcba481,0xcda88a][Math.floor(rand()*4)])
  }
  for(const s of sides){
   put(s*w,h/2,0,.13,h,2*d,cream,0,0,s)
   put(0,h/2,s*d,w*2,h,.14,cream,0,0,s*2)
   if(hall){
    const step=hall?.176:.112
    for(let z=-d+.18;z<d;z+=step)put(s*(w-.09),h/2,z,.142,h,step*.748,hall?0x8c786b:oak,hall?3:0,0,s)
    put(s*(w-.19),h-.126,0,.04,.041,2*d,glow,0,0,s)
   }else if(s===-1&&!room&&layout==='classroom'){
    for(let i=-2;i<=2;i++){
     put(-w+.078,h*.528,i*d/2.64,.07,2.4,d/3.27,iron,0,0,s)
     put(-w+.126,h*.528,i*d/2.64,.04,2.277,d/3.72,0xb3c5c4,0,0,s)
    }
   }
  }
  put(0,h+.02,0,2*w,.14,2*d,0xfff9ef,0,0,3)
  if(hall){
   // Recessed light wells change from pink to green along the hall.
   for(let i=-2;i<=2;i++){
    const z=i*3.62
    put(0,h-.081,z,2*w-.5,.065,3.32,0xb7aea6,0,0,3)
    put(0,h-.121,z,2*w-.92,.032,2.95,0xe0d7d2,0,0,3)
    for(const s of sides){
     put(0,h-.121,z+s*1.53,2*w-.9,.041,.083,glow,0,0,3)
     put(s*(w-.45),h-.121,z,.084,.043,3.02,glow,0,0,3)
    }
   }
   for(const z of [-6.1,-.1,6]){
    put(0,h-.32,z,2*w,.571,.35,0xd9d2cf,0,0,3)
    const panel=new T.Mesh(new T.BoxGeometry(2*w-.31,.46,.36),new T.MeshBasicMaterial({color:z===-.1?0xe6d0fa:0xcddfbd}))
    panel.position.set(0,h-.333,z)
    group.add(panel);walls.push([panel,3])
   }
   for(const s of sides)for(const z of [-3.28,3.28]){
    const x=s*2.68
    rod(x,z,h-.364,.022,.728,iron,4)
    rod(x,z,h-.719,.165,.11,gold,4)
    for(let i=0;i<6;i++){
     const a=i*Math.PI/3
     put(x+Math.sin(a)*.288,h-.74,z+Math.cos(a)*.288,.022,.022,.589,gold,0,a,4)
     put(x+Math.sin(a)*.571,h-.75,z+Math.cos(a)*.571,.216,.221,.216,glow,2,0,4)
    }
   }
   for(const x of [-5.6,0,5.6]){
    if(layout==='theatre'&&x===0)continue
    for(const s of sides){
     put(x+s*2.28,h/2,-d+.114,.04,h-.91,.061,0xb5a38f,0,0,-2)
     put(x,h/2+s*(h-.91)/2,-d+.114,4.599,.041,.061,0xb5a38f,0,0,-2)
    }
    put(x,2.025,-d+.165,.755,.061,.755,glow,1,0,-2,Math.PI/2)
    put(x,2.025,-d+.196,.666,.052,.666,0x6f6559,1,0,-2,Math.PI/2)
   }
  }else{
   for(const z of [-d*.55,0,d*.55]){
    rod(0,z,h-.101,.646,.117,iron,3)
    rod(0,z,h-.16,.604,.021,glow,3)
    for(const s of sides){
     rod(s*w*.685,z,h-.136,.107,.173,iron,3)
     rod(s*w*.685,z,h-.226,.092,.01,glow,3)
    }
   }
  }

  if(hall){
   for(const s of sides)for(const z of [-6.1,-.1,6]){
    put(s*4.16,h/2,z,.618,h,.616,0xc8bdaf)
    put(s*4.16-.23,h/2,z+.315,.042,h,.016,glow)
   }
  }
  if(workshop)for(const s of sides){
   put((layout==='classroom'?s*2.21:s*.59-1.48),1.44,-d+.119,.721,2.83,.095,iron,0,0,-2)
   put((layout==='classroom'?s*2.21:s*.59-1.48),1.44,-d+.178,.626,2.74,.043,0xbed6d8,0,0,-2)
   for(let j=0;j<20;j++)put((layout==='classroom'?s*2.21:s*.59-1.48),.17+j*.13,-d+.22,.61,.016,.022,0x7e7769,0,0,-2)
   put((layout==='classroom'?s*2.21:s*.59-1.48),2.12,-d+.21,.638,1.42,.036,0x897660,0,0,-2)
  }
  if(workshop && layout==='classroom' || hall && layout==='theatre'){
   const width=hall?4.65:2.73
   put(0,h*.585,-d+.102,width,width*.56,.09,iron,0,0,-2)
   put(0,h*.585,-d+.155,width-.125,width*.56-.125,.03,workshop?0x28302e:white,0,0,-2)
   for(const s of sides)plant(s*(w-1),-d+.967,.94)
  }
 }
 function gardenScene(){
  // Pale courtyard framed by dark trusses. Water and a glossy central aisle sit at the near end.
  put(0,-.165,0,2*w,.21,2*d,0x645548)
  put(0,-.04,-3.01,2*w,.079,17.98,0xe8d9c6)
  put(0,-.038,9.025,2*w,.048,5.93,0x143436)
  const waterMat=new T.MeshStandardMaterial({color:0x174043,roughness:.16,metalness:.36})
  const pool=new T.Mesh(new T.PlaneGeometry(21.98,5.92,90,45),waterMat)
  const pts=pool.geometry.attributes.position
  for(let i=0;i<pts.count;i++)pts.setZ(i,.016*(rand()-.5))
  pool.geometry.computeVertexNormals()
  pool.rotation.x=-Math.PI/2;pool.position.set(0,.001,9.016);group.add(pool)
  put(0,.016,8.99,2.81,.047,6.018,0x101719)
  if(Reflector){
   const mirror=new Reflector(new T.PlaneGeometry(21.97,5.91),{
    textureWidth:640,textureHeight:512,clipBias:.003,color:0x747c7b,multisample:0
   })
   mirror.rotation.x=-Math.PI/2
   mirror.position.set(0,.042,9.012)
   mirror.material.transparent=true
   mirror.material.depthWrite=false
   mirror.material.fragmentShader=mirror.material.fragmentShader.replace('#include <tonemapping_fragment>','gl_FragColor.a = 0.55;\n#include <tonemapping_fragment>')
   group.add(mirror)
   walls.push([mirror,5])
  }
  for(const s of sides){
   put(s*1.4,.058,8.993,.048,.045,5.989,gold)
   for(const z of [6.67,8.95,11.298]){
    flower(s*1.272,z,.05,.689)
    for(let i=0;i<3;i++){
     const y=.59+.119*i
     rod(s*1.244,z+.377+i*.113,y*.5,.021,y,0xa9977b)
     rod(s*1.244,z+.377+i*.113,y+.094,.04,.189,glow)
    }
   }
   for(let z=-10.963;z<=5.1;z+=4){
    put(s*10.64,2.45,z,.223,4.9,.223,iron)
    put(s*10.89,2.047,z, .108,4.089,3.941,0x26312e,0,0,s)
    for(let j=0;j<4;j++)put(s*10.776,2.034,z-1.57+j,.071,4.061,.052,iron,0,0,s)
    if(z<5){
     // Gathered fabric over the two side aisles.
     for(let k=0;k<18;k++){
      const u=k/18
      put(s*9.031,4.015-.597*Math.sin(Math.PI*u),z+.222*k,3.25,.084,.257,k%2?0xcfb7a2:0xe1c9b1,0,0,5,-.432*Math.cos(u*Math.PI))
     }
     rod(s*9.09,z+2.111,3.27,.041,.827,gold)
     for(let i=0;i<12;i++){
      const a=i*.524
      put(s*9.09+.37*Math.cos(a),2.914,z+2.11+.37*Math.sin(a),.093,.382,.092,glow,1)
     }
    }
   }
   for(let z=-10.44;z<5.4;z+=2.63)plant(s*10.026,z,1.109)
  }
  for(const z of [-10.97,-2.972,5.02]){
   for(const y of [4.23,4.86])put(0,y,z,21.52,.077,.127,iron,0,0,5)
   for(let j=0;j<32;j++)put(-10.416+j*.672,4.546,z,.065,.919,.072,iron,0,Math.PI/2,5,(j%2?1:-1)*.817)
  }
  for(let i=-8;i<=8;i++){
   put(i*.907,4.686,-2.942,.017,.017,15.94,0x594734,0,0,5)
   for(let j=0;j<17;j++)put(i*.907,4.634,-10.65+j*.943,.061,.069,.061,glow,2,0,5)
  }
  put(0,3.681,-11.867,21.985,7.481,.25,0xb69c7c,0,0,-2)
  for(let i=-3;i<=3;i++){
   const x=i*3.06
   put(x,2.03,-11.687,2.646,3.992,.182,0x302d29,0,0,-2)
   put(x,5.46,-11.685,2.446,2.414,.179,0x685f50,0,0,-2)
   for(const s of sides){
    put(x+s*.593,5.472,-11.581,1.098,2.214,.045,0xcdac7f,0,0,-2)
    put(x+s*1.359,3.701,-11.537,.294,7.375,.539,0x9c7c57,0,0,-2)
   }
  }
  for(const s of sides){
   rod(1.699*s,-8.82,.72,.066,1.44,gold)
   for(let j=0;j<24;j++){
    const a=j*Math.PI/46
    put(s*1.7*Math.cos(a),1.44+1.691*Math.sin(a),-8.82,.29,.299,.34,j%4?white:green,4)
   }
  }
  put(0,.434,-8.33,3.527,.866,1.123,white,3)
  for(let j=-3;j<=3;j++)flower(j*.504,-8.042,.863,.87)
 }
 // Soft, local contact shadows anchor the legs without extra shadow lights.
 const ao=document.createElement('canvas')
 ao.width=ao.height=1024
 const ink=ao.getContext('2d')
 ink.setTransform(512/w,0,0,512/d,512,512)
 function shade(x,z,rx,rz=rx,strength=.35){
  ink.save()
  ink.translate(x,z)
  ink.scale(rx,rz)
  const g=ink.createRadialGradient(0,0,0,0,0,1)
  for(const [stop,opacity] of [[0,1],[.48,.72],[.77,.21],[1,0]])g.addColorStop(stop,'rgba(42,28,17,'+strength*opacity+')')
  ink.fillStyle=g
  ink.fillRect(-1,-1,2,2)
  ink.restore()
 }
 if(garden)gardenScene()
 else shell()
 if(room)hotelRoom()
 else if(workshop)seminar()
 else if(layout==='theatre'){
  for(const s of sides)for(let i=0;i<7;i++)for(let j=0;j<9;j++){
   chair(s*((garden?1.83:1.125)+i*.676+(!garden&&i>=4?1.153:0)),-5.25+j*1.122)
  }
  if(hall)put(0,.175,-7.582,5.17,.352,2.693,0x705643)
 }else{
  for(const s of sides)for(const x of [s*(garden?3.14:2.26),s*(garden?6.94:6.108)])for(const z of (garden?[-5.52,-.765,3.8]:[-4.59,.63,5.19]))banquet(x,z)
 }
 for(const {side,list} of batches.values())if(!side)for(const [m] of list){
  const e=m.elements,[x,y,z]=e.slice(12,15),sx=Math.hypot(...e.slice(0,3)),sy=Math.hypot(...e.slice(4,7)),sz=Math.hypot(...e.slice(8,11))
  if(y<.04||y-sy*.5>.08)continue
  shade(x,z,.11+sx*.94,.11+sz*.94,.49)
 }
 if(!garden)for(const s of sides){
  for(let x=-w;x<w;x+=.34)shade(x,s*d,.6,.55,.14)
  for(let z=-d;z<d;z+=.34)shade(s*w,z,.55,.6,.14)
 }
 const aoMap=new T.CanvasTexture(ao)
 aoMap.colorSpace=T.SRGBColorSpace
 aoMap.anisotropy=4
 const floorShade=new T.Mesh(new T.PlaneGeometry(w*2,d*2),new T.MeshBasicMaterial({map:aoMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 floorShade.rotation.x=-Math.PI/2
 floorShade.position.y=room?.026:garden?.004:.003
 group.add(floorShade)
 const bulb=document.createElement('canvas')
 bulb.width=bulb.height=128
 const ctx=bulb.getContext('2d'),halo=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [stop,a] of [[0,.94],[.12,.68],[.26,.28],[.53,.077],[1,0]])halo.addColorStop(stop,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=halo
 ctx.fillRect(0,0,128,128)
 const haloMap=new T.CanvasTexture(bulb)
 for(const {side,shape,list,light} of batches.values()){
  const material=light?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.74})
  const mesh=new T.InstancedMesh(geo[shape],material,list.length)
  list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.castShadow=!side&&!light
  mesh.receiveShadow=true
  group.add(mesh)
  if(side)walls.push([mesh,side])
  if(light && (shape===2 || (!side && shape===1))){
   const pts=new T.BufferGeometry().setFromPoints(list.map(([m])=>new T.Vector3().setFromMatrixPosition(m)))
   const lamps=new T.Points(pts,new T.PointsMaterial({size:room?1.47:side===4?1.28:.81,map:haloMap,color:0xffcf8a,opacity:.6,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}))
   group.add(lamps)
   if(side)walls.push([lamps,side])
  }
 }
 return {group,width:2*w,depth:2*d,height:h,updateCutaway(camera){
  const {x,y,z}=camera.position
  for(const [mesh,side] of walls){
   if(side===5){mesh.visible=y<h+1;continue}
   if(side===4){mesh.visible=y<Math.hypot(x,z)*1.7+h;continue}
   if(side===3)mesh.visible=y<h&&Math.abs(x)<w&&Math.abs(z)<d
   else mesh.visible=Math.abs(side)===1?side*x<w:side*z/2<d
  }
 }}
}
