// Metre-based planning sketches. The dimensions are estimates, not capacity data.
function createModel(id, layout, T, RoundedBoxGeometry, Reflector, finishes, connected=false) {
 const arrival=id==='arrival'
 const compact=finishes.handheld
 const garden=id==='garden', hall=id==='grand', room=id==='room', workshop=id==='studio'
 const w=arrival?10:garden?11:hall?8.8:room?3.75:4, d=arrival?9:garden?12:hall?9.6:room?4.5:5.5, h=arrival?8:garden?5.5:hall?4.15:3.1
 const cream=0xeadfcd, oak=0x9d6947, green=0x294032, gold=0xb99151, white=0xf8f4ed, iron=0x262824, gray=0xa8a19b, glow=0xffebbb, sides=[-1,1]
 const group=new T.Group(), batches=new Map(), walls=[],planters=[]
 const geo=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,20),new T.SphereGeometry(.5,room?10:8,room?7:5),new RoundedBoxGeometry(1,1,1,room?2:1,.155),new T.IcosahedronGeometry(.5,0),new T.OctahedronGeometry(.5),new T.CylinderGeometry(.49,.517,1,96,3,true)]
 // Thin stems and chair legs need fewer radial segments than tabletops.
 const stem=new T.CylinderGeometry(.5,.5,1,garden?6:8,1,garden)
 const skirt=geo[6].attributes.position
 for(let j=0;j<skirt.count;j++){
  const x=skirt.getX(j),z=skirt.getZ(j),y=skirt.getY(j),a=Math.atan2(x,z)
  const drape=(.51-y)*(.018*Math.cos(27*a)+.022*Math.sin(20*a)+.015*Math.cos(11*a))
  skirt.setXYZ(j,x*(1+drape),y,z*(1+drape))
 }
 geo[6].computeVertexNormals()
 if(room){
  // Cloth surfaces use indexed grids. All folds are static and share instanced materials.
  const {sin,cos,abs,min,max,PI}=Math
  function fabric(cols,rows,position){
   const g=new T.PlaneGeometry(1,1,cols,rows),p=g.attributes.position
   for(let i=0;i<p.count;i++)p.setXYZ(i,...position(p.getX(i)*2,p.getY(i)*2))
   g.computeVertexNormals()
   return g
  }
  // Both faces meet along the pinched edge of the pillowcase.
  geo[7]=fabric(compact?40:64,compact?20:28,(s,t)=>{
   const angle=(s+1)*PI,u=cos(angle),v=sin(PI*.5*t)
   const puff=abs(sin(angle)*cos(PI*.5*t))
   const crease=.074*sin(23*u+5*v)*v**4+.084*cos(18*v-3*u)*u**6+.015*sin(27*u+19*v)*u*u
   const edge=.026*Math.exp(-puff*30)
   return [.482*u*(1+.044*v*v+edge),.477*v*(1+.075*u*u+.022*sin(6*u)+edge),.503*Math.sign(-sin(angle))*puff**.72*(1+crease)+.038*sin(4*u+3*v)*v*v]
  })
  // A quarter-round edge joins each horizontal sheet to its hanging hem.
  function drape(q,edge,radius){
   const len=max(0,abs(q)-edge),a=min(len/radius,PI/2)
   return [Math.sign(q)*(min(abs(q),edge)+radius*sin(a)),radius*(1-cos(a))+len-radius*a]
  }
  function folds(x,z){
   return .006*sin(x*8+z*3)+.004*cos(z*17-x*4)+.004*sin(29*x+4*z)*x*x
  }
  geo[8]=fabric(compact?56:72,compact?56:72,(u,v)=>{
   const [x,dx]=drape(1.256*u,.966,.082),[z,dz]=drape(-1.416*v,1.17,.072)
   const drop=max(dx,dz),corner=min(dx,dz)
   return [x*(1-.23*corner)+dx*.047*sin(z*34),folds(x,z)-drop-.03*corner,z*(1-.18*corner)+dz*.029*cos(33*x)]
  })
  geo[10]=fabric(compact?72:92,compact?18:26,(u,v)=>{
   const [x,drop]=drape(1.476*u,.959,.116)
   const z=-v*.34+.005*sin(6*x)+.011*x
   const seam=.004*Math.exp(-((abs(v)-.93)**2)*1800)-.009*abs(v)**20
   return [x+drop*(.03*sin(14*z+3*x)+.034*x),folds(x,z+.744)-drop*(1+.067*v)+seam+.002*sin(34*z+2*x),z]
  })
  geo[11]=new RoundedBoxGeometry(.201,1.558,.167,compact?2:3,.072)
  geo[12]=fabric(compact?96:112,compact?8:14,(u,v)=>{
   const a=u*PI*7+.28*sin(10*u+v)+.15*v
   return [u*.5,v*.5+.002*cos(a),.073*sin(a)+.014*sin(2*a)+.012*cos(u*8+v)]
  })
  geo[13]=new T.LatheGeometry([[0,.01],[.397,.01],[.42,.025],[.437,.083],[.493,.536],[.5,.556],[.496,.575],[.476,.583],[.449,.57],[.436,.54],[.379,.132],[.34,.089],[.296,.084],[0,.084]].map(p=>new T.Vector2(...p)),48)
 }
 if(garden){
  // The silhouette of every rose comes from one curled and scalloped ribbon.
  const bloom=new T.PlaneGeometry(1,1,26,1),p=bloom.attributes.position
  const blush=[]
  for(let i=0;i<p.count;i++){
   const u=p.getX(i)+.5,v=p.getY(i)+.5,a=14.93*u,f=Math.cos(a*4.4)
   const r=(.09+.41*u)*(.46+.54*v)*(1+.085*f)
   p.setXYZ(i,r*Math.cos(a),v*(.79-.25*u+.08*f)-.3,r*Math.sin(a))
   const b=.59+v*.41
   blush.push(b,b*.995,b*.978)
  }
  bloom.setAttribute('color',new T.Float32BufferAttribute(blush,3))
  bloom.computeVertexNormals()
  geo[20]=bloom
  const turn=(profile,n)=>new T.LatheGeometry(profile.map(point=>new T.Vector2(...point)),n)
  geo[21]=turn([[0,0],[.022,.005],[.038,.027],[.041,.057],[.032,.102]],10)
  geo[22]=turn([[.147,.014],[.123,.009],[.106,.001],[0,0]],22)
  geo[23]=new T.BoxGeometry(.485,.068,.033,8,1,1)
  const rail=geo[23].attributes.position
  for(let i=0;i<rail.count;i++){
   const x=rail.getX(i)
   rail.setXYZ(i,x,rail.getY(i)-x*x*.14,rail.getZ(i)-x*x*.74)
  }
  geo[23].computeVertexNormals()
  // A folded linen napkin just over the edge of each charger.
  geo[24]=new T.PlaneGeometry(.107,.32,6,4)
  const napkin=geo[24].attributes.position
  for(let i=0;i<napkin.count;i++){
   const x=napkin.getX(i),z=-napkin.getY(i)
   napkin.setXYZ(i,x,.004*Math.cos(113*x+2*z)+.012*Math.abs(z/.16),z)
  }
  geo[24].computeVertexNormals()
  // A tapered, creased leaf replaces the faceted octahedra on the olive trees.
  geo[26]=new T.PlaneGeometry(1,1)
  geo[25]=new T.BufferGeometry()
  geo[25].setAttribute('position',new T.Float32BufferAttribute([0,0,-.5,-.486,-.064,-.09,0,.1,-.04,.486,-.064,-.09,0,-.11,.5],3))
  geo[25].setIndex([0,1,2,0,2,3,1,4,2,2,4,3]);geo[25].computeVertexNormals()
 }
 let seed=247
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function finish(c,a,b,z,s,y,meshSide){
  if(c===glow)return 'light'
  if(s===20)return 'petal'
  if(s===25)return 'foliage'
  if(s===26)return 'sprig'
  if(c===0xb9b8b5)return 'crystal'
  if(c===0xe9f4ff)return 'cool'
  if(s===22)return 'china'
  if(room&&s>=10&&s<=12)return 'linen'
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
  if(garden&&shape===2&&light)shape=4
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
   }else put(x+a*.244,.941,z+b*.244,1,1,1,frame,23,r)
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
   if(garden){
    // Four crossed olive sprays per twig. Multiple leaf silhouettes share
    // a single alpha-tested atlas and stay legible right up to the pavilion.
    for(let k=0;k<4;k++){
     const u=k*1.571+angle+rand()*.31,r=.091*size
     put(px+r*Math.sin(u),py+size*(rand()-.48)*.38,pz+r*Math.cos(u),.689*size,.76*size,.64*size,[0x9eb882,0xc9cf8e,0x749267,0x97b96b][k],26,u,0,(rand()-.67)*1.78)
    }
    continue
   }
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
  if(garden){
   for(let j=0;j<39;j++){
    const a=j*2.39996,r=Math.sqrt(j/39),sin=Math.sin(a),cos=Math.cos(a)
    const xx=x+.26*s*r*sin,zz=z+.253*s*r*cos
    const yy=y+s*(.384-.19*r*r+.011*(j%4))
    const size=s*(.138-.012*(j%3))
    if(j>20)put(xx+.051*s*sin,yy-.058*s,zz+.051*s*cos,.108*s,.14*s,.247*s,j%3?green:0x737e51,25,a,0,.3*Math.cos(j))
    if(j%2===0||j<6){
     put(xx,yy,zz,size,size,size,[0xfff9ef,0xfff4e5,0xf8e8d8,0xfffdf5][j%4],20,a,0,r*1.13)
    }else{
     put(xx,yy,zz,size*.77,size*.81,size*.74,j%5?cream:white,4,a)
     for(let k=0;k<3;k++){
      const b=k*2.09+a
      put(xx+.042*s*Math.cos(b),yy+.053*s,zz+.042*s*Math.sin(b),.054*s,.052*s,.053*s,white,4,b)
     }
    }
   }
   return
  }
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
  rod(x,z,.75,1.87,.053,garden?0xede2d5:0x282626)
  flower(x,z)
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4, sin=Math.sin(a),cos=Math.cos(a)
   chair(x+1.18*sin,z+1.18*cos,a)
   if(garden){
    const X=(r,t=0)=>x+r*sin+t*cos,Z=(r,t=0)=>z+r*cos-t*sin
    rod(X(.692),Z(.692),.789,.337,.016,gold)
    put(X(.692),.798,Z(.692),1,1,1,white,22)
    put(X(.725),.819,Z(.725),1,1,1,0xede2d5,24,a)
    put(X(.692),.826,Z(.692),.115,.006,.022,gold,0,a)
    const gx=X(.548,-.146),gz=Z(.548,-.146)
    rod(gx,gz,.782,.066,.008,0xd5cdc1)
    rod(gx,gz,.835,.009,.102,0xb9b8b5)
    put(gx,.882,gz,1,1,1,0xe7d8c1,21)
    for(const side of sides){
     put(X(.747,.194*side),.787,Z(.747,.194*side),.014,.01,.124,gold,0,a)
     put(X(.636,.194*side),.787,Z(.636,.194*side),side<0?.022:.019,.006,side<0?.108:.069,gold,0,a)
    }
    for(let k=-1;k<=1;k++)put(X(.586,.194+.008*k),.787,Z(.586,.194+.008*k),.004,.004,.039,gold,0,a)
    if(j%2){
     rod(X(.38),Z(.38),.846,.061,.136,0xffefd2)
     put(X(.38),.939,Z(.38),.02,.048,.021,glow,2)
    }
    continue
   }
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
  const b=-1.405,walnut=0x4e3022
  put(b,.219,-2.795,2.09,.403,2.565,0x60402b)
  put(b,.515,-2.745,2.051,.251,2.433,white,3)
  put(b,.675,-2.745,1,1,1,0xfffdfa,8)
  put(b,.695,-2.001,1,1,1,0x978376,10)
  put(b,1.112,-4.358,2.64,1.564,.129,0x483932)
  for(let i=-6;i<=6;i++)put(b+.202*i,1.117,-4.251,1,1,1,i%3?0x766157:0x78655c,11)
  for(const s of sides){
   const x=b+s*1.562
   put(b+s*.476,.958,-3.961,.95,.637,.234,0xfbf8f3,7,-s*.069,0,-.21)
   put(b+s*.46,.889+s*.012,-3.637,.915,.525,.297,0xfffdfa,7,s*.085,0,-.49+s*.049)
   put(x,.399,-3.891,.558,.291,.589,walnut)
   for(const i of sides)for(const j of sides)rod(x+i*.228,-3.891+j*.236,.132,.032,.261,walnut)
   put(x,1.346,-4.319,.328,.353,.189,glow,2)
   put(x,1.346,-4.201,.048,.429,.051,iron)
   const lamp=new T.PointLight(0xffda9a,1.55,2.6,1.85)
   lamp.position.set(x,1.349,-4.18);group.add(lamp)
  }
  // Veneered divider and cantilevered desk, with a narrow stationery drawer.
  put(.698,h/2,-2.66,.175,h,3.309,0x50311f)
  for(let j=0;j<51;j++)put(.818,h/2,-4.254+j*.064,.1,h,.044,j%3?0x60402b:0x70462c)
  put(1.215,.785,-2.552,.745,.046,2.778,0x745035)
  put(1.218,.382,-1.184,.733,.764,.065,0x50311f)
  put(1.196,.705,-2.236,.708,.121,1.947,walnut)
  for(const j of sides)put(1.552,.702,-2.236+j*.486,.027,.097,.951,0x60402b)
  put(1.771,.467,-2.461,.521,.126,.501,0x9e806b,3)
  put(2.019,.783,-2.461,.504,.492,.119,0x85654e,3,Math.PI/2,0,.123)
  for(const s of sides)for(const j of sides)rod(1.771+s*.201,-2.461+j*.205,.213,.035,.427,walnut)
  // Upholstery lifted off the floor by a recessed base and black feet.
  put(3.095,.202,-1.254,.953,.173,2.09,0xb49c86,3)
  put(3.567,.553,-1.254,.2,.862,2.259,0xbba38c,3)
  for(const s of sides){
   put(3.106,.405,-1.254+s*1.037,1.073,.596,.184,0xc3aa91,3)
   for(const j of sides)rod(3.105+j*.466,-1.254+s*.984,.064,.038,.128,iron)
  }
  put(-2.072,.025,2.431,3.155,.04,3.93,0x363332)
  put(-2.057,1.542,4.286,3.156,3.034,.079,0x3b3b3d,0,0,2)
  put(-2.38,1.652,4.21,1.367,.805,.084,iron,0,0,2)
  for(const s of sides){
   put(-2.38+s*.664,1.652,4.13,.02,.781,.007,0xe9f4ff,0,0,2)
   put(-2.38,1.652+s*.381,4.13,1.33,.02,.007,0xe9f4ff,0,0,2)
  }
  put(-2.38,1.652,4.156,1.314,.749,.041,0x555356,0,0,2)
  put(-2.38,.861,3.906,1.899,.16,.601,0x3b3b3d)
  put(-2.38,.444,3.91,1.874,.068,.589,0x3b3b3d)
  for(let i=0;i<6;i++){
   const x=-3.062+i*.225+Math.floor(i/2)*.111
   put(x,.567,3.901,.175,.372,.175,white,1,0,0,Math.PI/2)
   for(let j=1;j<=3;j++)put(x,.567,3.703+j*.003,.043*j,.009,.043*j,j%2?0xe3dfda:white,1,0,0,Math.PI/2)
  }
  put(-2.98,.036,1.623,1.02,1,1.862,white,13)
  rod(-2.98,2.026,.125,.081,.011,iron)
  // Four deep channels form the ottoman against the timber wardrobe.
  put(2.953,.056,3.401,.522,.107,1.549,walnut)
  for(let j=0;j<4;j++)put(2.952,.286,2.781+j*.412,.63,.503,.411,0x947f71,3)
  put(3.488,1.511,3.37,.391,3.021,2.109,0x50311f)
  for(let j=0;j<3;j++)put(3.264,1.519,2.674+j*.698,.064,2.953,.686,0x60402b)
  put(3.216,1.402,3.735,.043,.729,.021,iron)
  const bathGlass=new T.Mesh(new T.PlaneGeometry(3.126,2.945),new T.MeshStandardMaterial({color:0x555352,transparent:true,opacity:.23,roughness:.09,metalness:.48,envMapIntensity:1.8,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}))
  bathGlass.position.set(-2.055,1.507,.454);group.add(bathGlass)
  for(const x of [-3.641,-2.05,-.475])put(x,1.522,.455,.024,2.979,.027,iron)
  for(const s of sides)put(-2.055,1.522+s*1.48,.454,3.201,.028,.034,iron)
  // A narrow strip of daylight between gathered floor-length drapes.
  put(1.728,1.36,-4.371,.592,2.719,.068,iron,0,0,-2)
  const pane=new T.PlaneGeometry(.493,2.612,1,5)
  const sky=[0x9ac9ea,0xe3f1ff,0xfcf5df,0xd0dacf,0x97a3a2,0xc5c5bc]
  pane.setAttribute('color',new T.Float32BufferAttribute(sky.flatMap(c=>{
   const rgb=new T.Color(c).toArray()
   return [...rgb,...rgb]
  }),3))
  const daylight=new T.Mesh(pane,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
  daylight.position.set(1.728,1.363,-4.327)
  group.add(daylight);walls.push([daylight,-2])
  put(1.728,1.363,-4.316,.488,2.609,.009,0x828f9c,0,0,-2)
  put(1.728,1.063,-4.32,.49,.024,.018,0x758185,0,0,-2)
  put(1.513,1.109,-4.286,.017,.17,.058,iron,0,0,-2)
  put(2.229,3.006,-4.264,2.862,.06,.129,walnut,0,0,-2)
  for(const [x,width] of [[1.135,.694],[2.373,.821],[3.208,.874]])put(x,1.54,-4.232,width,2.965,1,0x8b776a,12,0,-2)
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
  }else if(room){
   // Recessed ceiling above the bed, reading spots and flush bath lights.
   put(-1.521,h-.092,-2.048,3.88,.086,4.41,0xf6f2eb,0,0,3)
   for(const s of sides){
    put(-1.521+s*1.967,h-.073,-2.048,.024,.012,4.425,glow,0,0,3)
    put(-1.521,h-.073,-2.048+s*2.229,3.945,.012,.024,glow,0,0,3)
   }
   for(const z of [-d*.55,0,d*.55]){
    for(const x of [-w*.685,0,w*.685]){
     if(z>0&&x<=0){
      put(x<0?x:-1.268,h-.084,z,.322,.07,.322,iron,0,0,3)
      put(x<0?x:-1.268,h-.12,z,.298,.015,.298,glow,0,0,3)
     }else{
      rod(x,z,h-.144,.097,.186,iron,3)
      rod(x,z,h-.237,.077,.008,glow,3)
     }
    }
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
  const b=-1.405,black=0x181719,walnut=0x4e3022
  put(b,.236,-1.486,2.16,.457,.076,walnut)
  for(const s of sides){
   put(s*(w-.081),.059,0,.034,.118,2*d-.13,0x392e27,0,0,s)
   if(!connected||s<0)put(0,.059,s*(d-.085),2*w-.14,.118,.033,0x392e27,0,0,s*2)
   put(b+s*1.051,.27,-2.834,.042,.363,2.645,walnut)
   const x=b+s*1.562
   put(x,.55,-3.891,.572,.034,.604,0x936548)
   put(x,.391,-3.587,.503,.237,.034,0x60402b)
   put(x,.494,-3.565,.378,.013,.016,black)
   put(x,.878,-4.401,.201,.135,.059,black,0,0,-2)
   for(const j of sides)put(x+j*.045,.878,-4.367,.056,.062,.013,0x393637,0,0,-2)
   put(x,1.346,-4.39,.052,.429,.088,black,0,0,-2)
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
  for(let j=0;j<=3;j++)put(-3.29+j*.795,1.551,4.243,.005,3.005,.006,0x575552,0,0,2)
  for(const y of [.168,.911,1.654,2.397]){
   put(-2.057,y,4.242,3.147,.004,.007,0x575552,0,0,2)
   put(-3.6,y,2.431,.007,.004,3.903,0x575552,0,0,-1)
  }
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
  put(-.971,.188,4.091,.304,.218,.303,white,1)
  put(-.971,.33,4.037,.366,.292,.403,white,3)
  put(-.971,.347,3.91,.43,.298,.554,white,1)
  put(-.971,.496,3.892,.437,.038,.582,white,1)
  put(-.971,.51,3.892,.307,.023,.352,0x7d7770,1)
  put(-.971,.675,4.126,.421,.052,.474,white,1,0,0,Math.PI/2)
  put(-.971,1.008,4.221,.211,.172,.035,white,0,0,2)
  put(-.971,1.008,4.199,.083,.015,.083,0xcccbc7,1,0,2,Math.PI/2)
  rod(-3.406,1.864,.732,.037,.241,iron)
  put(-3.318,.842,1.864,.207,.038,.036,iron)
  rod(-3.223,1.864,.815,.037,.065,iron)
  put(-3.645,1.543,2.431,.075,3.025,3.91,0x3b3b3d,0,0,-1)
  for(let j=0;j<5;j++)put(-3.601,1.546,.61+j*.784,.006,3.004,.008,0x575552,0,0,-1)
  for(let j=-1;j<=1;j++){
   const z=-1.254+j*.621
   put(3.037,.36,z,.935,.191,.619,0xceb59b,3)
   put(3.331,.708,z,.617,.573,.255,0xcbb199,3,-Math.PI/2,0,-.151)
   put(3.321,1.017,z,.611,.252,.242,0xd0b597,3,-Math.PI/2,0,-.131)
  }
  if(Reflector){
   const mirror=new Reflector(new T.PlaneGeometry(1.31,.744),{textureWidth:finishes.handheld?448:640,textureHeight:finishes.handheld?512:384,color:0xa6a3a0,multisample:0})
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
    // A scalloped brass cage with pendant crystals and two tiers of lights.
    rod(x,z,3.476,.023,1.116,gold,3)
    rod(x,z,2.91,.107,.484,gold,3)
    for(let j=0;j<16;j++){
     const t=tau*j/16,dx=Math.sin(t),dz=Math.cos(t),r=t+Math.PI/16
     const X=x+.363*dx,Z=z+.363*dz
     put(x+.356*Math.sin(r),2.886,z+.356*Math.cos(r),.145,.033,.028,gold,0,r,3)
     put(x+.184*dx,2.777,z+.184*dz,.017,.019,.43,gold,0,t,3,-.526)
     put(X,2.856,Z,.036,.223,.036,gold,1,0,3)
     put(X,2.993,Z,.063,.117,.063,glow,2,0,3)
     put(X,2.711,Z,.056,.151,.056,j%2?0xf9d598:0xe7d8c1,5,t,3)
     for(let k=1;k<=4;k++){
      const u=k/5
      put(x+.363*dx*u,2.594+.262*u*u,z+.363*dz*u,.057,.087,.052,k===2&&j%2?glow:0xfad5a1,5,t,3)
     }
     if(j%2===0){
      put(x+.114*dx,3.041,z+.114*dz,.014,.013,.297,gold,0,t,3,.81)
      put(x+.222*dx,3.167,z+.222*dz,.069,.121,.069,glow,2,0,3)
     }
    }
    put(x,2.553,z,.103,.182,.103,glow,2,0,3)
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
  // One projected view drives two different surfaces. The black glass stays
  // optically flat. Only the water scatters reflections with the wave slopes.
  if(Reflector){
   const shader={
    name:'CourtyardPool',
    uniforms:{textureMatrix:{value:null},tDiffuse:{value:null},color:{value:null},ripple:{value:null}},
    vertexShader:`
     uniform mat4 textureMatrix;
     varying vec4 vProject;
     varying vec2 vPool;
     void main(){
      vPool=position.xy;
      vProject=textureMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
    fragmentShader:`
     uniform sampler2D tDiffuse,ripple;
     varying vec4 vProject;
     varying vec2 vPool;
     void main(){
      vec2 uv=vProject.xy/vProject.w;
      float side=abs(vPool.x);
      float water=step(1.4,side);
      vec2 n=texture2D(ripple,vPool*.43).rg-.5;
      n+=.49*(texture2D(ripple,vPool.yx*vec2(1.36,.83)).gr-.5);
      uv+=n*water*vec2(.077,.139)/max(1.,abs(vProject.w)*.37);
      vec3 reflection=texture2D(tDiffuse,clamp(uv,.001,.999)).rgb;
      vec3 glass=reflection*vec3(.58,.60,.605)+vec3(.004,.007,.008);
      float fresnel=smoothstep(1.5,8.,vProject.w);
      vec3 pool=reflection*vec3(.38,.49,.53)*(.56+.53*fresnel+.62*n.y);
      pool+=vec3(.004,.029,.034)*(.72+n.x);
      // Submerged lights by the coping, distorted by the same wave field.
      vec2 d=vec2(mod(side-.31,2.72)-1.36,vPool.y-2.76)+n*.39;
      pool+=vec3(.35,.64,.76)*(.39*exp(-dot(d,d)*6.)+1.2*exp(-dot(d,d)*127.));
      gl_FragColor=vec4(mix(glass,pool,water),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
     }`
   }
   const mirror=new Reflector(new T.PlaneGeometry(21.97,5.91),{
    textureWidth:finishes.handheld?512:896,textureHeight:finishes.handheld?352:576,clipBias:.003,multisample:0,shader
   })
   mirror.material.uniforms.ripple.value=finishes.ripples()
   mirror.rotation.x=-Math.PI/2
   mirror.position.set(0,.042,9.012)
   group.add(mirror)
   walls.push([mirror,5])
  }else{
   put(0,.001,9.016,21.98,.01,5.92,0x174043)
  }
  put(0,.016,8.99,2.81,.047,6.018,0x101719)
  for(let j=0;j<=5;j++)put(0,.044,6.045+1.18*j,2.78,.003,.009,0x302d29)
  put(0,-.015,6.014,21.976,.094,.093,0xdbd6cb)
  for(const s of sides){
   put(s*1.4,.058,8.993,.048,.045,5.989,gold)
   put(s*1.382,.082,8.993,.007,.005,5.989,0xffd695)
   for(const z of [6.55,8.84,11.105]){
    flower(s*1.246,z,.05,.75)
    // Three crystal candlesticks and slim tapers at each floral cluster.
    for(let i=-1;i<=1;i++){
     const h=.52+(i+1)*.149,x=s*(1.214+i*.087),Z=z+.478+i*.116
     rod(x,Z,.067,.138,.038,0xb9b8b5)
     rod(x,Z,.09,.099,.014,gold)
     rod(x,Z,.064+h*.5,.035,h,0xb9b8b5)
     for(const y of [.22,h-.097]){
      put(x,y,Z,.086,.19,.086,0xb9b8b5,5)
      rod(x,Z,y,.052,.019,0xd5cdc1)
     }
     rod(x,Z,h+.026,.105,.024,0xb9b8b5)
     rod(x,Z,h+.064,.079,.071,0xb9b8b5)
     rod(x,Z,h+.099,.041,.01,gold)
     rod(x,Z,h+.238,.031,.294,0xffe7b7)
     put(x,h+.415,Z,.019,.061,.02,glow,2)
    }
   }
   put(s*10.87,.051,8.986,.28,.155,6.041,0xdbd6cb,0,0,s)
   put(s*10.864,.301,8.501,.21,.42,7.103,0x374354,0,0,s)
   put(s*10.853,.535,8.501,.22,.038,7.103,gold,0,0,s)
   for(let z=5.046;z<=12.01;z+=1.739)put(s*10.802,2.04,z,.078,4.095,.077,iron,0,0,s)
   put(s*10.811,4.064,8.519,.12,.096,7.03,iron,0,0,s)
   put(s*10.831,3.006,8.519,.066,.057,7.03,iron,0,0,s)
   for(let z=-10.44;z<5.4;z+=2.63)plant(s*10.026,z,1.109)
  }
  // Shared pleated cloth. The two long edges are taut, with a soft drop between.
  const wave=new T.PlaneGeometry(1,1,12,36),pleats=wave.attributes.position
  for(let i=0;i<pleats.count;i++){
   const x=pleats.getX(i),z=pleats.getY(i),droop=Math.cos(x*Math.PI)
   const f=55*z+1.38*droop+.81*Math.sin(13*z+3*x)
   pleats.setXYZ(i,x,-.571*droop+(.041+.033*droop)*Math.cos(f)+.014*Math.sin(f*2),z*(1-.068*droop))
  }
  wave.computeVertexNormals()
  geo[12]=wave
  // A tinted, distant treeline shared by the two runs of steel-framed glazing.
  const vista=document.createElement('canvas')
  vista.width=1024;vista.height=256
  const ctx=vista.getContext('2d'),sunset=ctx.createLinearGradient(0,0,0,256)
  for(const [u,c] of [[0,'#62536a'],[.18,'#dd9166'],[.35,'#ffce87'],[.58,'#635446'],[1,'#1a2427']])sunset.addColorStop(u,c)
  ctx.fillStyle=sunset;ctx.fillRect(0,0,1024,256)
  for(let i=0;i<69;i++){
   const x=i*15,y=175-76*rand(),r=20+15*rand()
   ctx.fillStyle=i%3?'#29302af5':'#403a35e6'
   ctx.fillRect(x-2,y,4,256-y)
   for(let j=0;j<117;j++){
    const a=j*2.4,rad=r*Math.sqrt(rand())
    ctx.beginPath()
    ctx.arc(x+rad*Math.sin(a),y+rad*1.5*Math.cos(a),2+rand()*8,0,Math.PI*2);ctx.fill()
   }
  }
  for(let i=0;i<135;i++){
   ctx.fillStyle=i%3?'#574c3c88':'#ffc976c4'
   ctx.fillRect(rand()*1024,168+rand()*66,1+rand()*2,2)
  }
  const paneMap=new T.CanvasTexture(vista)
  paneMap.colorSpace=T.SRGBColorSpace
  const pane=new T.PlaneGeometry(23.02,4.13)
  const tint=new T.MeshBasicMaterial({map:paneMap,color:0xe0c7ba,toneMapped:false})
  for(const s of sides){
   const glass=new T.Mesh(pane,tint)
   glass.rotation.y=-s*Math.PI/2;glass.position.set(s*10.927,2.07,.51)
   group.add(glass);walls.push([glass,s])
   put(s*10.859,2.066,.51,.018,4.038,22.98,0x828f9c,0,0,s)
   for(const y of [.075,2.979,4.034])put(s*10.76,y,-2.96,.131,.087,16.026,iron,0,0,s)
   for(let z=-10.963;z<=5.1;z+=4){
    put(s*10.64,2.091,z,.214,4.182,.214,iron,0,0,s)
    put(s*7.35,2.09,z,.123,4.182,.124,iron,0,0,s)
    if(z>5)break
    put(s*10.747,2,z+2,.103,3.991,.064,iron,0,0,s)
    put(s*9.06,4.144,z,3.58,.142,.102,iron,0,0,5)
    for(const dz of [.993,2.994])put(s*9.059,4.086,z+dz,3.378,1,1.743,0xe1c9b1,12,0,5)
   }
   for(const y of [4.19,4.851])put(s*7.35,y,-2.96,.119,.094,16.096,iron,0,0,5)
   put(s*10.64,4.113,-2.96,.245,.196,16.112,iron,0,0,5)
   for(let j=0;j<20;j++){
    put(s*7.35,4.52,-10.96+j*.8,.052,.639,.054,iron,0,0,5)
    put(s*7.35,4.52,-10.56+j*.8,.053,1.016,.061,iron,0,0,5,(j%2?1:-1)*.879)
   }
  }
  for(const z of [-10.963,5.037]){
   for(const y of [4.19,4.851])put(0,y,z,14.8,.091,.112,iron,0,0,5)
   for(let j=0;j<18;j++){
    put(-7.35+j*14.7/18,4.52,z,.055,.661,.064,iron,0,0,5)
    put(-7.35+(j+.5)*14.7/18,4.52,z,.058,1.027,.058,iron,0,Math.PI/2,5,(j%2?1:-1)*.891)
   }
  }
  for(let i=-8;i<=8;i++){
   put(i*.907,4.686,-2.942,.009,.009,15.94,0x594734,0,0,5)
   for(let j=0;j<17;j++)put(i*.907,4.634,-10.65+j*.943,.047,.059,.047,glow,2,0,5)
  }
  // Stone piers, glazed balcony and inset curtained windows facing the court.
  put(0,4.319,-11.896,21.985,8.662,.192,0xc9b59a,0,0,-2)
  for(const y of [3.425,6.335,8.632])put(0,y,-11.447,21.984,.095,.845,iron,0,0,-2)
  for(let i=-3;i<=3;i++){
   const x=i*3.06
   put(x,1.713,-11.701,2.904,3.39,.172,0x302d29,0,0,-2)
   for(let j=-9;j<=9;j++){
    const dx=.139*j
    if(Math.abs(i)!==3)put(x+dx,1.706,-11.543,.161,3.31,.142,i===0?0xcfb7a2:0x8c786b,9,0,-2)
    put(x+dx*.8,4.878,-11.69,.124,1.886,.107,0xe1c9b1,9,0,-2)
   }
   put(x,4.88,-11.568,2.214,1.95,.023,0x828f9c,0,0,-2)
   put(x,7.419,-11.701,2.416,2.019,.122,0x374354,0,0,-2)
   for(const s of sides){
    put(x+s*.556,7.368,-11.616,1.045,1.804,.033,(i+s)%3?0xba956e:0x655748,0,0,-2)
    put(x+s*1.143,4.88,-11.601,.062,2,.175,iron,0,0,-2)
    put(x+s*1.398,5.998,-11.449,.271,5.268,.66,0x998069,0,0,-2)
   }
   put(x,4.89,-11.529,.038,1.936,.052,iron,0,0,-2)
   put(x,7.019,-11.194,2.527,1.26,.037,0x828f9c,0,0,-2)
   put(x,7.671,-11.194,2.602,.041,.083,iron,0,0,-2)
   put(x,8.32,-11.442,2.535,.387,.617,0xb39f81,0,0,-2)
  }
  // Offset gold hoops with asymmetrical clusters of ivory blooms.
  geo[13]=new T.TorusGeometry(1,.015,6,38,Math.PI)
  for(const s of sides){
   const x=s*.834,r=.952,y=1.544+s*.135,z=-9.089+.148*s
   put(x,y,z,r,r,r,gold,13)
   for(const edge of sides){
    rod(x+edge*r,z,y*.5,.032,y,gold)
    put(x+edge*r,.019,z,.06,.038,.566,gold)
   }
   for(let j=0;j<53;j++){
    const t=1.564-s*(.642+.02*(j-26))+.14*rand()
    const radius=r+.18*(rand()-.5)
    const X=x+radius*Math.cos(t),Y=y+radius*Math.sin(t),Z=z+rand()*.176
    const size=.061+rand()*.078
    put(X,Y,Z-.115,.084,.225,.051,j%2?green:0x7b8848,4,t,0,j*.91)
    put(X,Y,Z,size,size*.93,size,j%3?white:cream,20,j*.84,0,1.14)
    if(j>39)put(X,Y-.124,Z,.042,.236,.055,0x728055,4,t,0,.23)
   }
  }
  // Gather the table linen toward the two ends.
  const linen=new T.PlaneGeometry(1,1,36,24),p=linen.attributes.position
  for(let i=0;i<p.count;i++){
   const u=p.getX(i)+.5,v=.5-p.getY(i),fold=Math.sin(Math.PI*u)
   const ripple=Math.sin(27*v+fold*4+u)
   const billow=.068*fold+.046*ripple+.025*Math.sin(u*82)*(1-fold)
   p.setXYZ(i,u-.5,-v*(.56+.26*u)-.254*fold*Math.sin(1.92*v),.025+Math.max(-.027,billow)*Math.min(1,14*v))
  }
  linen.computeVertexNormals();geo[14]=linen
  put(0,.825,-8.22,3.615,.087,.942,oak)
  put(-.121,.887,-7.737,2.975,1,1,0xede2d5,14)
  put(-.121,.878,-8.224,2.975,.022,1.026,0xede2d5)
  for(const s of sides){
   for(const edge of sides)put(s*1.668,.395,-8.223+edge*.357,.106,.79,.106,oak)
   flower(s*1.311,-7.845,.881,.971)
   flower(s*1.589,-7.57,.004,1.07)
   flower(s*1.309,-7.357,.004,.74)
   chair(s*.528,-8.878,Math.PI)
  }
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
  mesh.castShadow=shape<20&&(!side||side===4||side===5)&&!light&&shape!==5&&kind!=='glass'&&kind!=='lawn'
  mesh.receiveShadow=true
  group.add(mesh)
  if(side)walls.push([mesh,side])
  if(light && (shape===2 || (garden&&shape===4) || ((shape===1||shape===9)&&side!==5))){
   const pts=new T.BufferGeometry().setFromPoints(list.map(([m])=>new T.Vector3().setFromMatrixPosition(m)))
   const lamps=new T.Points(pts,new T.PointsMaterial({size:room?1.27:side===4?1.29:side===5?.52:arrival?1.62:.845,map:haloMap,color:0xffcf8a,opacity:.6,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}))
   group.add(lamps)
   if(side)walls.push([lamps,side])
  }
 }
 // Reuse the last projected reflection between updates during motion.
 // A stationary camera always gets a final exact reflection.
 let moving=false,time=0,last=-Infinity
 const glints=group.children.filter(o=>o.isPoints).map(o=>[o.material,o.material.size])
 for(const m of group.children.filter(o=>o.isReflector)){
  const draw=m.onBeforeRender,target=m.getRenderTarget()
  const pixels=target.width*target.height
  m.onBeforeRender=function(renderer,scene,camera,...args){
   if(moving&&time-last<(finishes.handheld?62:43))return
   last=time
   // Match the camera aspect without spending more pixels in portrait.
   // Three sizes point sprites using the main canvas, even in a smaller target.
   const aspect=Math.min(3,Math.max(.33,camera.aspect))
   target.setSize(Math.round(Math.sqrt(pixels*aspect)),Math.round(Math.sqrt(pixels/aspect)))
   for(const [mat,size] of glints)mat.size=size*target.height/renderer.domElement.height
   try{draw.call(this,renderer,scene,camera,...args)}
   finally{for(const [mat,size] of glints)mat.size=size}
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
