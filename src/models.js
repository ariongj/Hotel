// Metre-based planning sketches. The dimensions are estimates, not capacity data.
function createModel(id, layout, T, RoundedBoxGeometry, Reflector, finishes, connected=false) {
 const arrival=id==='arrival'
 const garden=id==='garden', hall=id==='grand', room=id==='room', workshop=id==='studio'
 const w=arrival?10:garden?11:hall?8.8:room?3.75:4, d=arrival?9:garden?12:hall?9.6:room?4.5:5.5, h=arrival?8:garden?5.5:hall?4.15:3.1
 const cream=0xeadfcd, oak=0x9d6947, green=0x294032, gold=0xb99151, white=0xf8f4ed, iron=0x262824, gray=0xa8a19b, glow=0xffebbb, sides=[-1,1]
 const group=new T.Group(), batches=new Map(), walls=[],planters=[]
 const geo=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,20),new T.SphereGeometry(.5,room?10:8,room?7:5),new RoundedBoxGeometry(1,1,1,room?2:1,.155),new T.IcosahedronGeometry(.5,0),new T.OctahedronGeometry(.5),new T.CylinderGeometry(.49,.517,1,96,3,true)]
 // Thin stems and chair legs need fewer radial segments than tabletops.
 const stem=new T.CylinderGeometry(.5,.5,1,8)
 const skirt=geo[6].attributes.position
 for(let j=0;j<skirt.count;j++){
  const x=skirt.getX(j),z=skirt.getZ(j),y=skirt.getY(j),a=Math.atan2(x,z)
  const drape=(.51-y)*(.018*Math.cos(27*a)+.022*Math.sin(20*a)+.015*Math.cos(11*a))
  skirt.setXYZ(j,x*(1+drape),y,z*(1+drape))
 }
 geo[6].computeVertexNormals()
 if(room){
  // A plump cushion with pinched seams, plus the softly rumpled top layer of bedding.
  const pillow=new T.SphereGeometry(.5,48,32), p=pillow.attributes.position
  const power=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e)
  for(let i=0;i<p.count;i++){
   const a=p.getX(i)*2,b=p.getY(i)*2,c=p.getZ(i)*2
   const u=power(a,.55),v=power(b,.56)
   const crease=.019*Math.sin(17*v+2*u)+.013*Math.cos(21*u+4*v)
   const seam=Math.exp(-c*c*90)
   p.setXYZ(i,.5*u*(1+.095*v*v+crease+.025*seam),.5*v*(1+.068*u*u-crease+.042*seam),.5*power(c,.82)*(1+crease+.11*Math.sin(23*u+3*v)*v**4))
  }
  pillow.computeVertexNormals()
  const duvet=new RoundedBoxGeometry(1,1,1,11,.118), t=duvet.attributes.position
  for(let i=0;i<t.count;i++){
   const x=t.getX(i),z=t.getZ(i),y=t.getY(i)
   const ripple=.035*Math.sin(x*19+z*5)+.024*Math.sin(x*44-z*8)+.014*Math.cos(z*37+x*12)
   t.setXYZ(i,x+.004*Math.sin(z*38)*x,y+ripple*(.56+y),z+.006*Math.cos(x*27))
  }
  duvet.computeVertexNormals()
  geo.push(pillow,duvet)
 }
 let seed=247
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function finish(c,a,b,z,s,y,meshSide){
  if(c===glow)return 'light'
  if(c===gold||c===0xa9977b)return 'brass'
  if(c===iron||c===0x272d34||c===0x181719)return 'metal'
  if(c===0x828f9c||c===0xe7d8c1||c===0xd5cdc1)return 'glass'
  if(c===0x25282a||c===0x374354||c===0x485462||c===0x26312e||c===0x302d29||c===0x685f50)return 'lacquer'
  if(c===0x3b3b3d||c===0x363332)return 'onyx'
  if(c===0x758449)return 'lawn'
  if(s===7||s===8||c===0x981a1a||s===3||c===0x22211e||c===0x282626||c===0xede2d5||c===0x8c786b||c===0xe1c9b1||c===0xcfb7a2)return 'linen'
  if(c===0xe8d9c6)return 'marble'
  if(!hall&&!garden&&!arrival&&y<0&&a<.3)return 'parquet'
  if(c===0xdbd5c9||c===0xdbd6cb||c===0xdfdacf||c===0xc8bdaf||c===0x705643)return 'stone'
  if([0x60402b,0x50311f,0x4e3022,0x70462c,0x543524,0x936548,0x68452e,0x72503a,0x745035,0xc99458,0xc9996e,oak].includes(c))return 'oak'
  if(s===0&&(meshSide||b>2)&&Math.max(a,b,z)>1.52)return 'stucco'
  return 'matte'
 }
 const tmp=new T.Object3D()
 function put(x,y,z,a,b,c,color,shape=0,r=0,side=0,tilt=0){
  const light=color===glow,kind=finish(color,a,b,c,shape,y,side)
  if(shape===1&&a<.115)shape=9
  const key=[shape,side,kind].join()
  if(!batches.has(key))batches.set(key,{side,shape,kind,light,list:[]})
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
  if(arrival)planters.push([x,z,.27*size])
  if(!garden){
   rod(x,z,.217*size,.52*size,.434*size,0x9d7e64)
   rod(x,z,.453*size,.55*size,.046*size,0x745d49)
  }
  rod(x,z,.72*size,.125*size,1.45*size,oak)
  for(let i=0;i<12;i++){
   const a=i*2.4
   put(x+.214*size*Math.sin(a),size*1.272,z+.214*size*Math.cos(a),.035,.886*size,.035,0x4c3928,0,a,0,.62)
  }
  for(let i=0;i<42;i++){
   const angle=i*2.399, y=2*rand()-1, f=Math.sqrt(1-y*y)*.55
   const px=x+size*f*Math.cos(angle),py=size*(1.76+.62*y),pz=z+size*f*Math.sin(angle)
   put(px,py,pz,.286*size,.34*size,.328*size,[0x24351c,0x354e22,0x45502c,0x263d17][i%4],4,angle)
   for(let k=0;k<20;k++){
    // Keep the random sequence stable for the rest of the property.
    const u=rand()*6.283,v=rand()-.5,angle=rand()*2-1
    if(k<10)put(px+size*.218*Math.sin(u),py+v*size*.504,pz+size*.218*Math.cos(u),.093*size,.014,.197*size,[0x5f772e,0x465b2b,0x7b893b,0x343f1c,0x36542a][k%5],5,u,0,angle)
   }
  }
 }
 function flower(x,z,y=.78,s=1){
  rod(x,z,y+s*.108,.188*s,.216*s,gold)
  for(let j=0;j<72;j++){
   const a=j*2.39996,r=Math.sqrt(j/72)
   const xx=x+Math.cos(a)*.286*s*r,zz=z+Math.sin(a)*.25*s*r
   const yy=y+s*(.38-.167*r*r+.016*(j%3))
   if(j%4===0||j>63) put(xx,yy,zz,.087*s,.047*s,.211*s,j%3?green:0x738745,4,a,0,-.12)
   else{
    put(xx,yy,zz,.102*s,.091*s,.11*s,j%2?white:cream,4,a)
    for(let i=0;i<5;i++){
     const turn=i*1.257+a
     put(xx+.038*s*Math.sin(turn),yy+.032*s,zz+.038*s*Math.cos(turn),.071*s,.047*s,.06*s,i%3?white:0xe9decd,5,turn,0,-.56)
    }
   }
  }
 }
 function banquet(x,z){
  put(x,.38,z,1.84,.75,1.84,garden?0xede2d5:0x22211e,6)
  shade(x,z,1.31,1.31,.62)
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
   for(const s of sides){
    const dx=.679*sin+.188*cos*s,dz=.679*cos-.188*sin*s
    put(x+dx,.791,z+dz,.021,.009,.235,gold,0,a)
   }
   if(j%2){
    rod(x+.369*sin,z+.369*cos,.862,.072,.176,cream)
    put(x+.369*sin,.983,z+.369*cos,.021,.066,.021,glow,2)
   }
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
  put(-1.405,.49,-2.735,2.111,.275,2.47,white,3)
  put(-1.405,.627,-2.756,2.132,.109,2.419,0xfffdf9,8)
  put(-1.405,.714,-1.961,2.145,.079,.823,0x998577,8)
  for(let j=-4;j<=4;j++)put(-1.405+.29*j,.892,-4.291,.284,1.789,.242,0x847369,3)
  for(const s of sides){
   const x=-1.405+s*1.562
   put(-1.405+s*.513,.804,-3.868,.946,.384,.591,white,7,0,0,-.353)
   put(-1.405+s*.473,.867,-3.53,.926,.599,.326,white,7,0,0,-.39)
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
  put(3.094,.342,-1.254,1.062,.449,2.247,0xc3a585,3)
  put(3.517,.691,-1.254,.319,1.03,2.27,0xc5ab89,3)
  for(const s of sides)put(3.106,.571,-1.254+s*1.023,1.085,.775,.22,0xc3a585,3)
  put(-2.072,.025,2.431,3.155,.04,3.93,0x363332)
  put(-2.057,1.41,4.286,3.156,2.8,.079,0x3b3b3d,0,0,2)
  put(-2.38,1.652,4.21,1.367,.805,.084,iron,0,0,2)
  for(const s of sides){
   put(-2.38+s*.664,1.652,4.13,.02,.781,.007,glow,0,0,2)
   put(-2.38,1.652+s*.381,4.13,1.33,.02,.007,glow,0,0,2)
  }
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
   for(let i=0;i<32;i++)for(let j=0;j<6;j++)put((i-15.5)*w/16,-.011,(j-2.5)*d/3,w/16-.005,.022,d/3-.005,[0xd3b897,0xdcc5a3,0xd6b898,0xd5bea5][Math.floor(rand()*4)])
  }
  for(const s of sides){
   put(s*w,h/2,0,.13,h,2*d,cream,0,0,s)
   if(connected&&s===1){
    const {r,h:top}=doors[id],cx=room?.66:0
    for(const j of sides){
     const edge=cx+j*r
     put((edge+j*w)*.5,h/2,d,w-j*edge,h,.14,cream,0,0,2)
    }
    put(cx,(top+h)/2,d,2*r,h-top,.14,cream,0,0,2)
   }else put(0,h/2,s*d,w*2,h,.14,cream,0,0,s*2)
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
   put(s*(w-.079),.049,0,.028,.098,2*d-.13,0x756657,0,0,s)
   if(!connected||s<0)put(0,.049,s*(d-.082),2*w-.14,.098,.029,0x756657,0,0,s*2)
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
 function refineRoom(){
  const b=-1.405,black=0x181719,walnut=0x4e3022,trim=0x786458
  put(b,.236,-1.486,2.16,.457,.076,walnut)
  for(const s of sides){
   put(s*(w-.081),.059,0,.034,.118,2*d-.13,0x392e27,0,0,s)
   if(!connected||s<0)put(0,.059,s*(d-.085),2*w-.14,.118,.033,0x392e27,0,0,s*2)
   put(b,.754,-1.961+s*.356,1.98,.006,.009,trim)
   put(b+s*1.084,.301,-1.962,.012,.012,.738,trim)
   for(const j of sides)put(b+s*1.084,.487,-1.962+j*.354,.008,.36,.009,trim)
   const x=b+s*1.562
   put(x,.55,-3.891,.572,.034,.604,oak)
   put(x,.338,-3.583,.483,.24,.032,walnut)
   put(x,.441,-3.562,.399,.013,.016,black)
   put(x,.878,-4.401,.201,.135,.059,black,0,0,-2)
   for(const j of sides)put(x+j*.045,.878,-4.367,.056,.062,.013,0x393637,0,0,-2)
   put(x,1.346,-4.39,.078,.488,.088,black,0,0,-2)
   put(1.817,.699,-2.461+s*.241,.442,.045,.04,walnut)
   rod(1.605,-2.461+s*.241,.596,.034,.19,walnut)
  }
  const phone=b-1.562
  put(phone,.599,-3.916,.238,.073,.228,black,3,0,0,.14)
  put(phone-.078,.652,-3.913,.067,.054,.249,0x302e2d,3)
  for(let i=0;i<12;i++)put(phone+.037+(i%3-1)*.035,.644-.005*(i/3|0),-3.964+.034*(i/3|0),.026,.009,.019,gray)
  put(.907,1.442,-2.751,.077,.744,1.29,black)
  put(.949,1.442,-2.751,.009,.7,1.249,0x25282a)
  put(1.248,.821,-2.826,.184,.025,.051,black,3,.13)
  for(let i=0;i<6;i++)put(1.198+i*.02,.835,-2.82-i*.0026,.009,.004,.033,gray)
  put(-2.055,2.96,.454,3.17,.017,.022,glow,0,0,3)
  put(-1.938,1.157,.392,.025,.343,.029,black)
  for(const s of sides)put(-1.938,1.157+s*.139,.441,.028,.028,.1,black)
  put(-2.38,.981,4.177,1.899,.101,.042,black)
  put(-2.38,.949,3.891,.677,.022,.372,white,3)
  put(-2.38,.962,3.891,.597,.011,.301,0xd3d0cb,3)
  rod(-2.38,3.936,.969,.043,.006,iron)
  rod(-2.38,4.113,1.044,.039,.206,black)
  put(-2.38,1.128,4.028,.039,.042,.203,black)
  for(let i=0;i<3;i++){
   const x=-3.181+i*.094
   rod(x,4,1.002,.063,.122,0x4d3020)
   rod(x,4,1.004,.065,.043,cream)
   rod(x,4,1.076,.038,.027,black)
  }
  for(let i=0;i<2;i++)put(-1.766,.971+i*.048,3.895,.338,.061,.242,white,3,.035)
  for(let i=0;i<4;i++)for(let j=1;j<=3;j++)put(-2.87+i*.328,.573,3.71+j*.003,.043*j,.009,.043*j,j===2?white:0xe3dfda,1,0,0,Math.PI/2)
  put(-.971,.345,3.923,.444,.328,.593,white,3)
  put(-.971,.513,3.898,.456,.052,.571,white,3)
  put(-.971,.573,4.202,.418,.574,.097,white,3)
  put(-.971,1.008,4.221,.211,.172,.035,white,0,0,2)
  rod(-3.406,1.864,.732,.037,.241,iron)
  put(-3.318,.842,1.864,.207,.038,.036,iron)
  rod(-3.223,1.864,.815,.037,.065,iron)
  put(-3.645,1.413,2.431,.075,2.84,3.91,0x3b3b3d,0,0,-1)
  for(let j=0;j<5;j++)put(-3.601,1.407,.61+j*.784,.006,2.81,.008,0x716c6a,0,0,-1)
  put(3.02,.743,-1.631,.554,.51,.295,0xb4a08c,7,1.325,0,.22)
  put(3.02,.743,-.774,.551,.483,.305,0xcebaa3,7,1.70,0,-.24)
  for(let j=-1;j<=1;j++)put(3.037,.55,-1.25+j*.652,.935,.19,.647,0xd7b796,3)
  if(Reflector){
   const mirror=new Reflector(new T.PlaneGeometry(1.31,.744),{textureWidth:640,textureHeight:384,color:0xa6a3a0,multisample:0})
   mirror.position.set(-2.38,1.652,4.131);mirror.rotation.y=Math.PI;group.add(mirror);walls.push([mirror,3])
  }
 }
 function twilight(){
  const walk=o=>{group.add(o);walls.push([o,3])}
  const W=2048,H=1024,tau=Math.PI*2
  const c=document.createElement('canvas');c.width=W;c.height=H
  const a=c.getContext('2d')
  const fill=(g,stops)=>{for(const [p,col] of stops)g.addColorStop(p,col);a.fillStyle=g;a.fillRect(0,0,W,H)}
  const oval=(x,y,rx,ry,col)=>{a.fillStyle=col;a.beginPath();a.ellipse(x,y,rx,ry,0,0,tau);a.fill()}
  fill(a.createLinearGradient(0,0,0,H),[[0,'#07132c'],[.22,'#112948'],[.34,'#394b68'],[.412,'#836d82'],[.457,'#da8b6b'],[.49,'#ffdf92'],[.51,'#583d40'],[1,'#192622']])
  const sx=1680,sy=463
  fill(a.createRadialGradient(sx,sy,0,sx,sy,250),[[0,'#ffffd7'],[.09,'#ffde95e6'],[.35,'#ffac656f'],[1,'#ff9c6400']])
  for(let i=0;i<730;i++)oval(rand()*W,rand()*390,.25+rand()*.65,.6,'rgba(252,246,224,'+rand()*.67+')')
  for(let i=0;i<88;i++){
   const x=rand()*W,y=321+rand()*161,b=rand()*68+15
   for(let j=0;j<22;j++){
    const k=rand()-.5
    for(const dx of [0,x<W/2?W:-W])oval(x+dx+k*b*2,y+rand()*5+k*9,b*(.1+rand()*.41),1+rand()*3,j%4?'#383c5c12':'#ffdbc61a')
   }
  }
  oval(sx,sy,6.1,6,'#fffbde')
  for(let l=0;l<3;l++){
   a.fillStyle=['#736776','#434b56','#223639'][l]
   for(let x=0;x<W;x++){
    const t=tau*x/W,y=494+9*l+9*Math.sin(7*t+l)+5*Math.sin(19*t-l)+2*Math.sin(53*t)
    a.fillRect(x,y,1,H-y)
   }
  }
  for(let i=0;i<220;i++){
   const x=rand()*W,b=8+rand()*13,y=508-2*b-9*Math.cos(x*tau/141)
   for(const X of [x,x+(x<W/2?W:-W)]){
    a.fillStyle='#1a2a2b';a.fillRect(X-1.3,y,2.6,532-y)
    for(let j=0;j<52;j++){
     const r=b*Math.sqrt(rand()),t=rand()*tau
     oval(X+Math.cos(t)*r,y+Math.sin(t)*r*1.18,b*.2,b*.26,j%3?'#182a2a':'#203132')
    }
   }
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
  const sky=new T.Mesh(new T.SphereGeometry(connected?82:40,48,26),new T.MeshBasicMaterial({side:T.BackSide,map:tex,fog:false,toneMapped:false,depthWrite:false}))
  sky.position.y=1.6;sky.renderOrder=-2;walk(sky)
  const ground=new T.Mesh(new T.CircleGeometry(connected?72:39,64),new T.MeshBasicMaterial({color:0x111e19}))
  ground.rotation.x=-Math.PI/2;ground.position.y=-.21;walk(ground)
  if(!garden)return
  const lights=[]
  for(let i=-8;i<=8;i++)for(let j=0;j<33;j++){
   const x=i*.907,z=-10.65+j*.4715,n=1+Math.floor(rand()**2*5),drop=n*.112
   put(x,4.685-drop/2,z,.004,drop,.004,0x8a7a61,0,0,3)
   for(let k=1;k<=n;k++)lights.push(x,4.685-k*.112,z)
  }
  const pin=document.createElement('canvas');pin.width=pin.height=32
  const g=pin.getContext('2d'),hot=g.createRadialGradient(16,16,0,16,16,16)
  for(const [p,v] of [[0,1],[.16,1],[.27,.49],[.57,.109],[1,0]])hot.addColorStop(p,'rgba(255,255,255,'+v+')')
  g.fillStyle=hot;g.fillRect(0,0,32,32)
  const stars=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lights,3))
  walk(new T.Points(stars,new T.PointsMaterial({size:.174,map:new T.CanvasTexture(pin),color:0xffdf98,depthWrite:false,transparent:true,blending:T.AdditiveBlending,toneMapped:false})))
  for(const s of sides){
   const x=s*9.09
   for(let z=-8.853;z<5;z+=4){
    rod(x,z,2.967,.118,.461,gold,3)
    for(let j=0;j<12;j++){
     const t=tau*j/12,r=t+Math.PI/12
     const X=x+.37*Math.sin(t),Z=z+.37*Math.cos(t)
     put(x+.185*Math.sin(t),2.774,z+.185*Math.cos(t),.023,.024,.373,gold,0,t,3)
     for(const y of [2.711,3.106])put(x+.358*Math.sin(r),y,z+.358*Math.cos(r),.195,.034,.029,gold,0,r,3)
     rod(X,Z,2.683,.019,.1,gold,3)
     put(X,2.588,Z,.059,.144,.059,0xffdfaa,4,t,3)
    }
    put(x,2.664,z,.135,.248,.135,glow,2,0,3)
   }
   for(let i=0;i<38;i++){
    const x=s*(1.66+i*.266),y=.37+.16*rand()
    put(x,y*.48,12.46,.67,y+.39,.93,i%3?0x254434:0x3d5132,4,i,3)
    if(i%7===2)put(x,.73,12.36,.089,.098,.089,glow,2,0,3)
   }
   for(let i=0;i<68;i++){
    const x=s*(6.65+rand()*3.99),length=.09+rand()**2*.91
    put(x,4.22-length/2,5.059,.011,length,.011,0x4a5732,0,0,3)
    for(let j=0;j<5;j++)put(x+.072*(j%2?1:-1),4.22-length*(j+1)/5,5.067+(rand()-.5)*.18,.077,.029,.231,[0x475c36,0x34513c,0x737e4c][j%3],4,(j%2?1:-1)*(1+rand()),3,.4+rand()*.6)
   }
  }
 }
 function arrivalScene(){
  twilight()
  const pearl=0xd5d4cf,graphite=0x272d34,pane=0x828f9c,red=0x981a1a
  put(0,-.09,0,2*w,.16,2*d,0xa19b8e)
  for(let x=-10;x<10;x++)for(let z=-9;z<9;z++)put(x+.5,-.018,z+.5,.996,.04,.996,0xdbd5c9)
  put(0,.013,1.9,2.14,.022,14.2,red)
  for(let n=0;n<3;n++){
   put(0,.06+n*.12,-5.42-.4*n,6.6,.12,.401,pearl)
   put(0,.121+n*.12,-5.42-.4*n,2.14,.023,.407,red)
   put(0,.067+n*.12,-5.215-.4*n,2.14,.124,.02,red)
  }
  put(0,.18,-7.69,18,.36,2.57,pearl)
  put(0,.37,-7.67,2.14,.02,2.51,red)
  if(connected){
   for(const s of sides)put(s*5.467,4.18,-8.81,8.466,7.65,.21,graphite)
   put(0,5.52,-8.81,2.5,4.94,.21,graphite)
  }else put(0,4.18,-8.81,19.4,7.65,.21,graphite)
  put(0,4.073,-7.293,18.99,.471,2.93,graphite)
  put(0,3.869,-5.79,18.98,.022,.042,glow)
  for(let j=-6;j<=6;j++){
   const x=j*1.432
   put(x,4.85,-5.84,1.411,1.079,.032,pane)
   put(x,5.4,-5.84,1.435,.054,.053,iron)
   put(x+.713,4.85,-5.84,.02,1.112,.034,iron)
   if(!connected||Math.abs(j)>1)put(x,2.058,-8.599,1.412,3.38,.115,Math.abs(j)<3?0x413c30:pearl)
   put(x,6.038,-8.599,1.414,3.403,.13,j%3?pearl:graphite)
   if(j%3===0){
    for(const y of [2.07,6.023]){
     if(connected&&!j&&y<3)continue
     put(x,y,-8.48,1.065,3.158,.095,iron)
     put(x,y,-8.414,.94,3.026,.052,(j+y)>5?0x796b56:0x374354)
     put(x,y+.256,-8.361,.968,.038,.031,iron)
    }
   }
  }
  for(const s of sides){
   put(s*8.785,3.98,-6.557,2.215,7.96,3.923,pearl)
   put(s*8.83,3.98,-4.552,.993,7.96,.121,graphite)
   for(let i=0;i<4;i++)put(s*8.83,1+i*1.985,-4.461,.875,1.926,.086,0x485462)
   put(s*5.69,.029,1.86,7.93,.05,13.23,0x758449)
   for(let i=0;i<4;i++){
    const z=6.4-i*3.2
    put(s*1.62,.396,z,.087,.788,.087,iron)
    put(s*1.62,.798,z,.181,.056,.181,glow,2)
    put(s*1.62,.843,z,.204,.034,.204,iron)
    if(i%2===0)flower(s*1.62,z,.859,.58)
    plant(s*(2.73+.26*(i%2)),z+.11,.76+.41*rand())
    plant(s*(5.47+rand()*1.56),z-.6,1.08+.56*rand())
   }
   put(s*2.947,2.024,-8.14,.864,3.345,.503,graphite)
   for(let i=connected?1:0;i<2;i++){
    const x=s*(.63+1.25*i)
    put(x,1.996,-8.204,1.198,3.231,.051,0x948370)
    put(x,2.303,-8.17,1.196,2.35,.033,0xefd6ac)
    for(let j=0;j<16;j++)put(x+(j-7.5)*.075,2.305,-8.13,.038,2.291,.024,0xcdb68d)
    put(x,2.02,-7.64,1.204,3.24,.033,pane)
    put(x+s*.623,2.026,-7.63,.063,3.252,.081,iron)
   }
   if(!connected)put(s*.027,2.018,-7.613,.05,3.235,.077,iron)
   if(!connected)rod(s*.165,-7.518,1.619,.037,1.26,gold)
  }
  for(let j=-3;j<=3;j++){
   rod(j*2.296,-6.48,3.828,.221,.041,glow)
   rod(j*2.296,-6.48,3.86,.266,.057,iron)
  }
  put(0,3.47,-7.495,5.78,.663,.32,graphite)
  const label=document.createElement('canvas');label.width=1024;label.height=256
  const ink=label.getContext('2d');ink.fillStyle='#fff2d4';ink.font='172px Georgia';ink.textAlign='center'
  ink.fillText('Global',512,159);ink.font='31px Arial';ink.fillText('H   O   T   E   L',512,217)
  const logo=new T.Mesh(new T.PlaneGeometry(2.44,.61),new T.MeshBasicMaterial({map:new T.CanvasTexture(label),transparent:true,depthWrite:false}))
  logo.position.set(0,3.466,-7.322);group.add(logo)
 }
 function gardenScene(){
  twilight()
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
    textureWidth:768,textureHeight:512,clipBias:.003,color:0x747c7b,multisample:0
   })
   mirror.rotation.x=-Math.PI/2
   mirror.position.set(0,.042,9.012)
   mirror.material.transparent=true
   mirror.material.depthWrite=false
   mirror.material.fragmentShader=mirror.material.fragmentShader.replace('#include <tonemapping_fragment>','gl_FragColor.a = 0.68;\n#include <tonemapping_fragment>')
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
      put(s*9.031,4.015-.597*Math.sin(Math.PI*u),z+.222*k,3.25,.084,.257,k%2?0xcfb7a2:0xe1c9b1,0,0,5,-.439*Math.cos(u*Math.PI))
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
 if(arrival)arrivalScene()
 else if(garden)gardenScene()
 else shell()
 if(room){hotelRoom();refineRoom()}
 else if(arrival){/* the entry court stays open */}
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
 if(workshop&&layout==='boardroom')for(const s of sides)for(let j=0;j<16;j++)shade(s*1.47,-3+j*.4,.962,.63,.18)
 if(!garden&&!arrival)for(const s of sides){
  for(let x=-w;x<w;x+=.34)if(!connected||s<0||Math.abs(x-(room?.66:0))>doors[id].r)shade(x,s*d,.6,.55,.14)
  for(let z=-d;z<d;z+=.34)shade(s*w,z,.55,.6,.14)
 }
 const aoMap=new T.CanvasTexture(ao)
 aoMap.colorSpace=T.SRGBColorSpace
 aoMap.anisotropy=4
 const floorShade=new T.Mesh(new T.PlaneGeometry(w*2,d*2),new T.MeshBasicMaterial({map:aoMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 floorShade.rotation.x=-Math.PI/2
 floorShade.position.y=room?.046:garden?.004:arrival?.055:.003
 group.add(floorShade)
 const bulb=document.createElement('canvas')
 bulb.width=bulb.height=128
 const ctx=bulb.getContext('2d'),halo=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [stop,a] of [[0,.94],[.12,.68],[.26,.28],[.53,.077],[1,0]])halo.addColorStop(stop,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=halo
 ctx.fillRect(0,0,128,128)
 const haloMap=new T.CanvasTexture(bulb)
 for(const {side,shape,list,light,kind} of batches.values()){
  const material=finishes.material(kind,id)
  const mesh=new T.InstancedMesh(shape===9?stem:geo[shape],material,list.length)
  list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.castShadow=(!side||side===4||side===5)&&!light&&shape!==5&&kind!=='glass'&&kind!=='lawn'
  mesh.receiveShadow=true
  group.add(mesh)
  if(side)walls.push([mesh,side])
  if(light && (shape===2 || ((shape===1||shape===9)&&side!==5))){
   const pts=new T.BufferGeometry().setFromPoints(list.map(([m])=>new T.Vector3().setFromMatrixPosition(m)))
   const lamps=new T.Points(pts,new T.PointsMaterial({size:room?1.27:side===4?1.29:side===5?.52:arrival?1.62:.845,map:haloMap,color:0xffcf8a,opacity:.6,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}))
   group.add(lamps)
   if(side)walls.push([lamps,side])
  }
 }
 // Reuse the last projected reflection between updates during motion.
 // A stationary camera always gets a final exact reflection.
 let moving=false,time=0,last=-Infinity
 for(const m of group.children.filter(o=>o.isReflector)){
  const draw=m.onBeforeRender
  m.onBeforeRender=function(...args){
   if(moving&&time-last<43)return
   last=time
   draw.apply(this,args)
  }
 }
 return {group,planters,motion(active,now){moving=active;time=now},width:2*w,depth:2*d,height:h,updateCutaway(camera){
  const {x,y,z}=camera.position
  for(const [mesh,side] of walls){
   if(side===5){mesh.visible=y<h+1;continue}
   if(side===4){mesh.visible=y<Math.hypot(x,z)*1.7+h;continue}
   if(side===3)mesh.visible=y<h&&Math.abs(x)<w&&Math.abs(z)<d
   else mesh.visible=Math.abs(side)===1?side*x<w:side*z/2<d
  }
 }}
}
