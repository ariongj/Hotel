// Metre-based planning sketches. The dimensions are estimates, not capacity data.
function createModel(id, layout, T, RoundedBoxGeometry) {
 const garden=id==='garden', hall=id==='grand', room=id==='room', workshop=id==='studio'
 const w=garden?11:hall?8.8:room?2.9:4, d=garden?11:hall?9.6:room?3.5:5.5, h=garden?5.5:hall?4.15:3.1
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
  const a=Math.sin(r), b=Math.cos(r)
  put(x,.457,z,.51,.118,.48,garden?cream:gray,3,r)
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
   put(0,.73,0,1.6,.096,5.89,0xb5865b)
   for(let z=-2;z<2.1;z+=2)put(0,.35,z,1.21,.705,.135,0x553a27)
   for(const s of sides)for(let j=0;j<6;j++){
    const z=(j-2.5)*.891
    chair(s*1.13,z,s*Math.PI/2)
    put(s*.54,.787,z,.309,.012,.225,white)
    rod(s*.44,z+.208,.91,.075,.264,0x829e9e)
   }
   for(const z of [-1.65,0,1.65])flower(0,z,.78,.574)
  }
 }
 function hotelRoom(){
  put(0,.01,-.61,3.96,.028,3.98,0xc8b097)
  put(0,.3,-1.921,2.04,.57,2.36,cream,3)
  put(0,.54,-1.87,2.11,.287,2.41,white,3)
  put(0,.714,-1.07,2.122,.071,.574,green,3)
  for(let j=-3;j<=3;j++)put(.467*j,.85,-3.209,.463,1.642,.15,0xbda78f,3)
  put(0,2.259,-d+.16,1.64,.836,.044,gold)
  put(0,2.259,-d+.199,1.573,.77,.044,cream)
  for(const s of sides){
   put(s*.488,.79,-2.763,.91,.31,.588,white,3,0,0,-.35)
   put(s*.45,.8,-2.38,.8,.276,.469,cream,3,0,0,-.38)
   put(s*.26,.878,-2.11,.431,.424,.195,green,3,0,0,-.16)
   put(s*1.48,.26,-2.693,.604,.52,.61,oak,3)
   rod(s*1.48,-2.63,2.286,.016,1.637,gold)
   put(s*1.48,1.394,-2.63,.244,.305,.244,glow,2)
  }
  put(-1.77,.316,1.045,.935,.531,.935,green,3,.529)
  put(-1.986,.633,.688,.908,.933,.235,green,3,.529)
  rod(-.942,1.399,.253,.099,.506,gold)
  rod(-.942,1.399,.539,.686,.067,cream)
  flower(-.942,1.399,.57,.57)
  for(let i=0;i<3;i++){
   const z=.65+i*.685
   put(2.487,1.21,z,.616,2.42,.671,oak)
   put(2.17,1.22,z,.03,2.35,.634,0xab7852)
   rod(2.13,z-.226,1.2,.022,.527,gold)
  }
  for(const s of sides){
   put(s*1.47,.53,-2.69,.611,.025,.621,0xf1e1c4)
   put(s*1.47,.28,-2.38,.113,.033,.022,gold)
   put(s*1.062,.482,-1.07,.027,.472,.57,green,3)
   put(-1.77+s*.328,.468,1.045-s*.192,.156,.458,.895,green,3,.529)
  }
  plant(-2.117,2.542,.676)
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
   if(hall||s===1&&!room){
    const step=hall?.176:.112
    for(let z=-d+.18;z<d;z+=step)put(s*(w-.09),h/2,z,.142,h,step*.748,hall?0x8c786b:oak,hall?3:0,0,s)
    put(s*(w-.19),h-.126,0,.04,.041,2*d,glow,0,0,s)
   }else if(s===-1){
    for(let i=-2;i<=2;i++){
     put(-w+.078,h*.528,i*d/2.64,.07,2.4,d/3.27,iron,0,0,s)
     put(-w+.126,h*.528,i*d/2.64,.04,2.277,d/3.72,0xb3c5c4,0,0,s)
    }
   }
  }
  put(0,h+.02,0,2*w,.14,2*d,0xfff9ef,0,0,3)
  if(hall){
   for(let x=-w+1;x<w;x+=2.2)put(x,h-.065,0,.039,.038,d*1.75,glow,0,0,3)
   for(const s of sides)for(const z of [-3.28,3.28]){
    const x=s*2.68
    rod(x,z,h-.364,.022,.728,iron,3)
    rod(x,z,h-.719,.165,.11,gold,3)
    for(let i=0;i<6;i++){
     const a=i*Math.PI/3
     put(x+Math.sin(a)*.288,h-.74,z+Math.cos(a)*.288,.022,.022,.589,gold,0,a,3)
     put(x+Math.sin(a)*.571,h-.75,z+Math.cos(a)*.571,.216,.221,.216,glow,2,0,3)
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
  if(room)for(let x=-w+.1;x<w;x+=.09)put(x,h/2,-d+.075,.068,h,.084,oak,0,0,-2)
  if(hall){
   for(const s of sides)for(const z of [-6.1,-.1,6]){
    put(s*4.16,h/2,z,.618,h,.616,0xc8bdaf)
    put(s*4.16-.23,h/2,z+.315,.042,h,.016,glow)
   }
  }
  if(workshop)for(const s of sides){
   put(s*2.21,1.44,-d+.119,.721,2.83,.095,iron,0,0,-2)
   put(s*2.21,1.44,-d+.178,.626,2.74,.043,0xb4c7c2,0,0,-2)
   put(s*2.21,2.12,-d+.21,.638,1.42,.036,0x897660,0,0,-2)
  }
  if(workshop || hall && layout==='theatre'){
   const width=hall?4.65:2.73
   put(0,h*.585,-d+.102,width,width*.56,.09,iron,0,0,-2)
   put(0,h*.585,-d+.155,width-.125,width*.56-.125,.03,workshop?0x28302e:white,0,0,-2)
   for(const s of sides)plant(s*(w-1),-d+.967,.94)
  }
 }
 function gardenScene(){
  put(0,-.093,0,2*w,.186,2*d,0x718348)
  for(let j=-10;j<=10;j++)for(const s of sides)put(s*.563,.008,j,1.118,.016,.986,0xdacab0)
  put(0,2.784,-d,2*w,5.61,.475,cream,0,0,-2)
  for(let i=-5;i<=5;i++){
   put(i*1.897,1.37,-d+.247,1.81,2.75,.117,iron,0,0,-2)
   put(i*1.897,1.37,-d+.311,1.689,2.61,.054,0x948675,0,0,-2)
   put(i*1.897,2.33,-d+.353,1.69,.032,.038,iron,0,0,-2)
   put(i*1.897,1.36,-d+.353,.038,2.51,.038,iron,0,0,-2)
   if(i%2===0){
    put(i*1.897,4.248,-d+.28,.819,2.247,.09,0x48534f,0,0,-2)
    put(i*1.897,4.21,-d+.333,.689,1.964,.044,0xa08665,0,0,-2)
   }
   for(const s of sides)put(i*1.897+s*.893,4.22,-d+.24,.017,2.59,.028,0xb19e80,0,0,-2)
   put(i*1.897,2.73,-d+1.2,.186,.048,.186,glow,1,0,-2)
  }
  put(0,2.919,-d+.79,2*w,.29,1.821,iron,0,0,-2)
  put(0,5.55,-d+.37,2*w,.14,.463,iron,0,0,-2)
  put(0,2.76,-d+1.65,2*w,.033,.037,glow,0,0,-2)
  put(0,3.56,-d+1.45,2*w,.046,.062,0x424c48,0,0,-2)
  for(let j=-9;j<=9;j+=2)put(j,3.302,-d+1.45,.037,.616,.04,0x6a7977,0,0,-2)
  for(const s of sides){
   for(let z=-8;z<10;z+=3.2)plant(s*(w-1.14),z,1.27)
   for(let z=-9.9;z<10;z+=.61)put(s*10.69,.375,z,.64,.74+rand()*.085,.718,0x455e39,3)
   for(let z=-6;z<=10;z+=3.9){
    rod(s*1.3,z,.343,.101,.68,iron)
    rod(s*1.3,z,.694,.104,.075,glow)
    rod(s*1.3,z,.747,.111,.041,iron)
   }
  }
  for(const z of [-7.4,-.52,7]){
   for(const s of sides)rod(s*8.75,z,2.29,.089,4.58,iron)
   for(let i=-14;i<=14;i++){
    let x=i*.625, y=3.538+.0053*i*i
    put(x,y-.077,z,.116,.149,.116,glow,2)
    const c=new T.Mesh(new T.CylinderGeometry(.011,.011,.636,5),new T.MeshBasicMaterial({color:iron}))
    c.position.set(x,y,z)
    c.rotation.z=Math.atan(.0169*i)-Math.PI/2
    group.add(c)
   }
  }
  for(let i=0;i<=35;i++)put(1.75*Math.cos(i*Math.PI/35),1.26+1.75*Math.sin(i*Math.PI/35),-7.81,.296,.31,.296,i%5===0?green:white,2)
  for(const s of sides)rod(s*1.75,-7.81,.628,.09,1.256,gold)
 }
 if(garden)gardenScene()
 else shell()
 if(room)hotelRoom()
 else if(workshop)seminar()
 else if(layout==='theatre'){
  for(const s of sides)for(let i=0;i<7;i++)for(let j=0;j<9;j++){
   chair(s*((garden?1.83:1.125)+i*.676+(!garden&&i>=4?1.153:0)),-4.945+j*1.122)
  }
  if(hall)put(0,.175,-7.582,5.17,.352,2.693,0x705643)
 }else{
  for(const s of sides)for(const x of [s*(garden?3.14:2.26),s*(garden?6.94:6.108)])for(const z of [-4.59,.63,5.19])banquet(x,z)
 }
 for(const {side,shape,list,light} of batches.values()){
  const material=light?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.74})
  const mesh=new T.InstancedMesh(geo[shape],material,list.length)
  list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.castShadow=!side&&!light
  mesh.receiveShadow=true
  group.add(mesh)
  if(side)walls.push([mesh,side])
 }
 return {group,width:2*w,depth:2*d,height:h,updateCutaway(camera){
  const {x,y,z}=camera.position
  for(const [mesh,side] of walls){
   if(side===3)mesh.visible=y<h&&Math.abs(x)<w&&Math.abs(z)<d
   else mesh.visible=Math.abs(side)===1?side*x<w:side*z/2<d
  }
 }}
}
