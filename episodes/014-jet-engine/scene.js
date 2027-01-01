// Jet engine: cutaway turbofan seen through a cabin window. Engine axis is x, air flows toward +x, cutaway opens toward +z/+y.
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,V,lerpV}=ctx;
const C=(r,g,b)=>new THREE.Color(r,g,b);
const starF=ctx.stars(2200);ctx.bloom.strength=.42;ctx.bloom.threshold=.8;ctx.bloom.radius=.45;
// dusk sky
const sky=new THREE.Mesh(new THREE.SphereGeometry(200,48,48),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;void main(){float y=d.y;vec3 top=vec3(.004,.008,.035),mid=vec3(.03,.035,.13),hor=vec3(.13,.042,.035),low=vec3(.012,.014,.045);vec3 c=y>0.?mix(mix(hor,mid,smoothstep(0.,.16,y)),top,smoothstep(.12,.6,y)):mix(hor,low,smoothstep(0.,.14,-y));gl_FragColor=vec4(c,1.);}'}));
scene.add(sky);
const NC=260,clouds=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({size:16,map:ctx.spr,color:C(.16,.15,.3),transparent:true,opacity:.28,depthWrite:false}));
const cP=new Float32Array(NC*3),cB=[];for(let i=0;i<NC;i++)cB.push([rnd()*160,-13-rnd()*7,-95+rnd()*120]);
clouds.geometry.setAttribute('position',new THREE.BufferAttribute(cP,3));clouds.frustumCulled=false;scene.add(clouds);
// ---- engine ----
const eng=new THREE.Group();scene.add(eng);
const OPEN=2.7,PH0=-Math.PI/6+OPEN/2,PHL=Math.PI*2-OPEN;
const shell=(pts,color,edge,o={})=>{const g=new THREE.Group();g.rotation.z=-Math.PI/2;
 const P=pts.map(a=>new THREE.Vector2(a[0],a[1]));const loop=[...P,P[0].clone()];
 g.add(new THREE.Mesh(new THREE.LatheGeometry(loop,72,PH0,PHL),new THREE.MeshStandardMaterial({color,roughness:.38,metalness:.35,side:THREE.DoubleSide,...o})));
 const sg=new THREE.ShapeGeometry(new THREE.Shape(P));
 for(const ph of [PH0,PH0+PHL]){const m=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({color:edge,side:THREE.DoubleSide}));m.rotation.y=ph-Math.PI/2;g.add(m)}
 eng.add(g);return g};
const nac=shell([[2.08,-3.75],[2.2,-3.82],[2.38,-3.6],[2.52,-2.7],[2.46,-1.2],[2.14,.7],[2.06,.7],[2.1,-1.2],[2.06,-3]],0x8d9ab4,C(.07,.42,.72));
const core=shell([[1.14,-2.35],[1.3,-1.4],[1.26,.3],[1.0,2.5],[.93,2.5],[1.08,1.5],[1.04,.2],[.86,-.5],[1.07,-2.3]],0x5f687c,C(.5,.13,.02));
// hub + tail cone (solid)
const hub=new THREE.Mesh(new THREE.LatheGeometry([[0,-2.9],[.62,-2.9],[.6,-2.2],[.66,-.55],[.34,-.3],[.34,.65],[.56,.9],[.6,1.8],[.45,2.5],[0,3.5]].map(a=>new THREE.Vector2(...a)),48),new THREE.MeshStandardMaterial({color:0x4d566b,roughness:.4,metalness:.4}));
hub.rotation.z=-Math.PI/2;eng.add(hub);
const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.37,.37,1,32,1,true),new THREE.MeshStandardMaterial({color:0x3a4152,roughness:.4,metalness:.4,emissive:C(1,.45,.08),emissiveIntensity:0}));shaft.rotation.z=Math.PI/2;shaft.position.x=.18;eng.add(shaft);
// twisted blade geometry: unit height along +y from 0 to 1
const bladeGeo=(ch,th,t0,t1,taper=.8)=>{const g=new THREE.BoxGeometry(ch,1,th,4,8,1);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.5,a=t0+(t1-t0)*y,k=1+(taper-1)*y;const x=p.getX(i)*k,z=p.getZ(i)*(1-.6*Math.abs(p.getX(i)/ch*2))+.09*ch*(1-Math.pow(p.getX(i)/ch*2,2));
  p.setXYZ(i,x*Math.cos(a)+z*Math.sin(a),y,-x*Math.sin(a)+z*Math.cos(a))}g.computeVertexNormals();return g};
const m4=new THREE.Matrix4(),m5=new THREE.Matrix4();
const rotor=(x,n,r0,r1,geo,mt)=>{const g=new THREE.Group();g.position.x=x;const im=new THREE.InstancedMesh(geo,mt,n);im.frustumCulled=false;
 for(let k=0;k<n;k++){m4.makeRotationX(k/n*6.28318).multiply(m5.makeTranslation(0,r0,0)).multiply(m5.makeScale(1,r1-r0,1));im.setMatrixAt(k,m4)}g.add(im);eng.add(g);return g};
const fanMat=new THREE.MeshStandardMaterial({color:0xaebfd8,roughness:.3,metalness:.45,side:THREE.DoubleSide});
const fan=rotor(-2.95,20,.55,2.02,bladeGeo(.72,.06,.35,1.05,1.15),fanMat);
const nose=new THREE.Mesh(new THREE.LatheGeometry([[0,-1],[.16,-.9],[.36,-.6],[.52,-.25],[.62,.05]].map(a=>new THREE.Vector2(...a)),48),new THREE.MeshStandardMaterial({color:0x1b2233,roughness:.35,metalness:.3,side:THREE.DoubleSide}));nose.rotation.z=-Math.PI/2;fan.add(nose);
const sp=[];for(let i=0;i<=40;i++){const u=i/40,x=-.93+u*.7,r=.1+.44*Math.pow(u,.75),a=u*6.6;sp.push(V(x,Math.cos(a)*r,Math.sin(a)*r))}
fan.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp),80,.035,8),new THREE.MeshBasicMaterial({color:C(.95,.98,1.05)})));
const comp=[],compMats=[];for(let i=0;i<8;i++){const q=i/7,x=-2.1+i*.215;const mt=new THREE.MeshStandardMaterial({color:C(.35+.3*q,.6-.15*q,.95-.1*q),roughness:.35,metalness:.3,emissive:C(.05+.3*q,.1+.04*q,.3),emissiveIntensity:.25,side:THREE.DoubleSide});compMats.push(mt);
 comp.push(rotor(x,26+i*2,.6,1.03-.16*q,bladeGeo(.15,.025,.5,.9),mt))}
const turb=[],turbMats=[];for(let i=0;i<4;i++){const mt=new THREE.MeshStandardMaterial({color:0xb07a55,roughness:.4,metalness:.3,emissive:C(.7,.15,.02),emissiveIntensity:.55-.1*i,side:THREE.DoubleSide});turbMats.push(mt);turb.push(rotor(.95+i*.27,30,.55,1.03-.02*i,bladeGeo(.19,.035,-.5,-.9),mt))}
// fuel injectors
const inj=new THREE.Group();eng.add(inj);for(let k=0;k<14;k++){const a=k/14*6.283;const o=new THREE.Mesh(new THREE.CylinderGeometry(.03,.055,.2,10),ctx.glow(0xffd28a,1.1));o.rotation.z=Math.PI/2;o.position.set(-.36,Math.cos(a)*.7,Math.sin(a)*.7);inj.add(o)}
// outlet guide struts between core and nacelle (only in the closed part)
for(let k=0;k<7;k++){const ph=PH0+.15+k/6*(PHL-.3);const o=new THREE.Mesh(new THREE.BoxGeometry(.35,.95,.05),new THREE.MeshStandardMaterial({color:0x7d8aa5,roughness:.5,metalness:.3}));const y=-Math.sin(ph),z=Math.cos(ph);o.position.set(-1.5,y*1.7,z*1.7);o.rotation.x=Math.atan2(z,y);eng.add(o)}
// wing + pylon
const wing=new THREE.Group();scene.add(wing);
{const s=new THREE.Shape();s.moveTo(-3.2,10.5);s.lineTo(4.6,10.5);s.lineTo(8.5,-26);s.lineTo(5.4,-26);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:.35,bevelEnabled:true,bevelSize:.25,bevelThickness:.15,bevelSegments:4});const w=new THREE.Mesh(g,ctx.mat(0xaab4c8,{metalness:.25,roughness:.45}));w.rotation.x=Math.PI/2;w.position.y=3.75;wing.add(w);
 const py=new THREE.Shape();py.moveTo(-2.4,2.3);py.lineTo(1.2,2);py.lineTo(4.6,3.5);py.lineTo(.4,3.5);const pm=new THREE.Mesh(new THREE.ExtrudeGeometry(py,{depth:.3,bevelEnabled:false}),ctx.mat(0x8f99ad));pm.position.z=-.5;wing.add(pm)}
const beacon=new THREE.Mesh(new THREE.SphereGeometry(.14,16,16),ctx.glow(0xff2030,2.5));beacon.position.set(7,3.6,-24);wing.add(beacon);
// cabin window
const WZ=14,cabin=new THREE.Group();cabin.position.z=WZ;scene.add(cabin);
const oval=(sh,a,b)=>{for(let i=0;i<=64;i++){const u=i/64*6.28318,c=Math.cos(u),s=Math.sin(u);const x=a*Math.sign(c)*Math.pow(Math.abs(c),.72),y=b*Math.sign(s)*Math.pow(Math.abs(s),.72);i?sh.lineTo(x,y):sh.moveTo(x,y)}};
{const s=new THREE.Shape();s.moveTo(-8,-10);s.lineTo(8,-10);s.lineTo(8,10);s.lineTo(-8,10);s.closePath();const h=new THREE.Path();oval(h,1.0,1.42);s.holes.push(h);
 cabin.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.25,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:5}),ctx.mat(0x6b7388,{roughness:.8})));
 const r=new THREE.Shape();oval(r,1.28,1.72);const rh=new THREE.Path();oval(rh,1.0,1.42);r.holes.push(rh);const rm=new THREE.Mesh(new THREE.ExtrudeGeometry(r,{depth:.14,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:5}),ctx.mat(0x8f96a8,{roughness:.6}));rm.position.z=.34;cabin.add(rm)}
const cabL=new THREE.PointLight(0xffc890,7,0,2);cabL.position.set(1.5,3.2,WZ+3.5);scene.add(cabL);
// ---- airflow ----
const lin=(T,x)=>{if(x<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(x<T[i][0]){const q=(x-T[i-1][0])/(T[i][0]-T[i-1][0]);return T[i-1][1]+(T[i][1]-T[i-1][1])*q}return T[T.length-1][1]};
const X0=-9,XL=19;
const NB=7000,byp=ctx.glowPoints(NB,.075),bB=[];byp.frustumCulled=false;scene.add(byp);for(let i=0;i<NB;i++)bB.push([rnd()*XL,rnd()*6.283,Math.sqrt(rnd()),.5+rnd()*.8]);
const bIn=[[-9,0],[-4,0],[-3.3,.45],[-2.4,1.22],[-1,1.36],[1,1.3],[3,1.15],[10,1.0]],bOut=[[-9,3.3],[-5,2.5],[-3.7,2.0],[.7,2.03],[3,2.1],[10,2.5]];
const NK=8000,hot=ctx.glowPoints(NK,.06),hB=[];hot.frustumCulled=false;scene.add(hot);for(let i=0;i<NK;i++)hB.push([rnd(),rnd()*6.283,rnd(),.55+rnd()*.7]);
const hIn=[[-2.4,.64],[-.55,.68],[-.3,.38],[.6,.38],[.9,.6],[1.8,.62],[2.5,.47],[3.5,.05],[10,0]],hOut=[[-2.4,1.03],[-.55,.84],[.1,.98],[1.5,1.03],[2.5,.9],[4,.95],[10,1.5]];
const cool=C(.12,.5,.95),sq=C(.55,.35,1.1),fire=C(1.25,.5,.1),ex=C(.75,.2,.05),tmpC=new THREE.Color();
const NF=5000,fl=ctx.glowPoints(NF,.15),fB=[];fl.frustumCulled=false;eng.add(fl);for(let i=0;i<NF;i++)fB.push([rnd(),rnd()*6.283,rnd(),rnd(),.6+rnd()*.9]);
// ---- hot blade close-up set ----
const bl=new THREE.Group();scene.add(bl);
const bigMat=new THREE.MeshStandardMaterial({color:0x8d93a3,roughness:.35,metalness:.45,emissive:C(.9,.2,.03),emissiveIntensity:.25});
const BH=4.1,BY=-2.1;
// airfoil surface point: u along chord (-1 leading, 1 trailing), side +1/-1, h 0..1 up the span
const foil=(u,side,h)=>{const ch=1.35*(1-.22*h),c=cl((u+1)/2),th=.95*(1-.35*h)*(Math.sqrt(c)*.6*(1-c)+.03*(1-c)),x=u*ch,z=side*th+.42*(1-u*u),a=-.35+.75*h;return V(x*Math.cos(a)+z*Math.sin(a),BY+h*BH,-x*Math.sin(a)+z*Math.cos(a))};
{const nu=48,nh=24,pv=[],ix=[];for(let j=0;j<=nh;j++)for(let i=0;i<nu;i++){const q=i/nu*2,u=q<1?-Math.cos(q*Math.PI):Math.cos((q-1)*Math.PI),v=foil(u,q<1?1:-1,j/nh);pv.push(v.x,v.y,v.z)}
 for(let j=0;j<nh;j++)for(let i=0;i<nu;i++){const a=j*nu+i,b=j*nu+(i+1)%nu;ix.push(a,b,a+nu,b,b+nu,a+nu)}
 for(let i=1;i<nu-1;i++)ix.push(nh*nu,nh*nu+i,nh*nu+i+1);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pv),3));g.setIndex(ix);g.computeVertexNormals();bigMat.side=THREE.DoubleSide;bl.add(new THREE.Mesh(g,bigMat))}
const root=new THREE.Mesh(new THREE.BoxGeometry(3.6,.45,2.2),ctx.mat(0x565f74,{metalness:.4}));root.position.y=-2.3;bl.add(root);
const HOLES=[];for(let c=0;c<3;c++)for(let r=0;r<10;r++){const h=.08+r*.092+(c%2)*.04,u=[-.88,-.5,-.05][c];if(h>.95)continue;HOLES.push([u,h]);
 const o=new THREE.Mesh(new THREE.SphereGeometry(.05,12,12),ctx.glow(0x59d8ff,1.3));o.position.copy(foil(u,1,h));bl.add(o)}
const NJ=6000,jk=ctx.glowPoints(NJ,.07),jB=[];jk.frustumCulled=false;bl.add(jk);for(let i=0;i<NJ;i++)jB.push([i%HOLES.length,rnd(),rnd()-.5,rnd()]);
const NG=5000,gas=ctx.glowPoints(NG,.17),gB=[];gas.frustumCulled=false;bl.add(gas);for(let i=0;i<NG;i++)gB.push([rnd(),(rnd()-.5)*8,rnd()<.5?.95+rnd()*1.5:-.9-rnd()*3,.6+rnd()*.8]);
// lights + arrows
scene.add(new THREE.AmbientLight(0x3a4568,.7));
const key=new THREE.DirectionalLight(0xfff0dc,1.25);key.position.set(-6,7,10);scene.add(key);
const rim=new THREE.DirectionalLight(0x4f8cff,1.2);rim.position.set(6,-3,-6);scene.add(rim);
const fireL=new THREE.PointLight(0xff7a20,14,0,2);fireL.position.set(.15,.5,1.1);scene.add(fireL);
const aw=[0,1].map(()=>{const a=ctx.arrow(C(.2,.95,1.35));return a}),ah=ctx.arrow(C(1.4,.5,.1));
const upd=o=>{o.userData.g.attributes.position.needsUpdate=true;o.userData.g.attributes.color.needsUpdate=true};
return (t,shot,p)=>{
 const jac=shot=='jacket',win=shot=='hook'||shot=='exit';
 eng.visible=byp.visible=hot.visible=!jac;bl.visible=jac;wing.visible=win||shot=='cta';cabin.visible=cabL.visible=win;
 aw.forEach(a=>a.visible=false);ah.visible=false;starF.visible=true;
 // per-shot emphasis: bypass brightness, core brightness, fire level
 let kb=.5,kh=.6,kf=.8;
 if(shot=='suck'){kb=1.25;kh=.3;kf=.25}else if(shot=='squeeze'){kb=.22;kh=1.1;kf=.3}
 else if(shot=='bang'){kb=.1;kh=.5;kf=p<.14?.06:1+.7*Math.exp(-(p-.14)*12)}
 else if(shot=='blow'){kb=.15;kh=1.15;kf=.8}else if(shot=='secret'){kb=.4+.9*ease(cl((p-.3)/.25));kh=.55;kf=.45}else if(win){kb=.16;kh=.6;kf=1}
 // rotation (kept below the blade-pass aliasing limit at 30 fps)
 fan.rotation.x=t*(shot=='suck'?3.6:3);comp.forEach((c,i)=>c.rotation.x=t*2.6+i*.13);turb.forEach((c,i)=>c.rotation.x=t*2.4+i*.2);
 const fk=.9+.1*Math.sin(t*37)*Math.sin(t*23);fireL.intensity=3.6*kf*fk;fireL.position.set(.15,.5,1.1);
 compMats.forEach((m,i)=>m.emissiveIntensity=shot=='squeeze'?.1+.9*ease(cl((p*1.5-i/7*.9)/.3)):.25);
 turbMats.forEach((m,i)=>m.emissiveIntensity=(shot=='blow'?.9:.5)-.1*i);
 shaft.scale.y=.95;shaft.material.emissiveIntensity=shot=='blow'?.9+.6*Math.sin(t*14):.08;
 // clouds
 for(let i=0;i<NC;i++){const b=cB[i];cP[i*3]=(b[0]+t*9)%160-80;cP[i*3+1]=b[1];cP[i*3+2]=b[2]}clouds.geometry.attributes.position.needsUpdate=true;
 if(!jac){
  let P=byp.userData.pos,Q=byp.userData.col;
  for(let i=0;i<NB;i++){const b=bB[i],x=X0+(b[0]+t*6.5*b[3])%XL,a=b[1]+(x>-3?.18*(x+3):0),r0=lin(bIn,x),r1=lin(bOut,x),r=r0+(r1-r0)*b[2];P[i*3]=x;P[i*3+1]=Math.cos(a)*r;P[i*3+2]=Math.sin(a)*r;
   const f=kb*.75*cl((x-X0)/2)*cl((X0+XL-x)/5)*(.35+.5*b[3]);Q[i*3]=cool.r*f;Q[i*3+1]=cool.g*f;Q[i*3+2]=cool.b*f}upd(byp);
  P=hot.userData.pos;Q=hot.userData.col;
  for(let i=0;i<NK;i++){const b=hB[i],u=(b[0]+t*.32*b[3])%1,x=-2.4+Math.pow(u,1.25)*11.4,a=b[1]+t*.4,r0=lin(hIn,x),r1=lin(hOut,x),r=r0+(r1-r0)*b[2];P[i*3]=x;P[i*3+1]=Math.cos(a)*r;P[i*3+2]=Math.sin(a)*r;
   if(x<-.4)tmpC.copy(cool).lerp(sq,cl((x+2.4)/2));else if(x<.3)tmpC.copy(sq).lerp(fire,cl((x+.4)/.5));else tmpC.copy(fire).lerp(ex,cl((x-1)/5));
   const f=kh*(.13+.17*b[3])*cl((9-x)/6)*(x>-.3?Math.min(1,.15+kf):1);Q[i*3]=tmpC.r*f;Q[i*3+1]=tmpC.g*f;Q[i*3+2]=tmpC.b*f}upd(hot);
  P=fl.userData.pos;Q=fl.userData.col;
  for(let i=0;i<NF;i++){const b=fB[i],u=(b[0]+t*1.7*b[4])%1,x=-.25+u*1.1,a=b[1]+Math.sin(t*6+b[3]*20)*.06,w=.1+.9*Math.pow(u,.5),r=.7+(b[2]-.5)*.52*w+.03*Math.sin(t*19+b[3]*40);P[i*3]=x;P[i*3+1]=Math.cos(a)*r;P[i*3+2]=Math.sin(a)*r;
   const f=kf*fk*(1-u*.7)*(.15+.17*b[4]);Q[i*3]=1.3*f;Q[i*3+1]=(.62-.42*u)*f;Q[i*3+2]=(.16-.14*u)*f}upd(fl);
 }else{
  let P=jk.userData.pos,Q=jk.userData.col;
  for(let i=0;i<NJ;i++){const b=jB[i],h=HOLES[b[0]],u=(b[1]+t*.75)%1,w=h[0]+u*1.5,v=foil(Math.min(1,w),1,cl(h[1]+b[2]*(.01+.09*u)));P[i*3]=v.x+Math.max(0,w-1)*1.3;P[i*3+1]=v.y;P[i*3+2]=v.z+.04+.1*b[3]*Math.min(1,u*3)-Math.max(0,w-1)*.5;const f=(1-u*.8)*1.1*ease(cl(p/.35));Q[i*3]=.12*f;Q[i*3+1]=.75*f;Q[i*3+2]=1.25*f}upd(jk);
  P=gas.userData.pos;Q=gas.userData.col;
  for(let i=0;i<NG;i++){const b=gB[i],x=-6+((b[0]+t*.55*b[3])%1)*12;P[i*3]=x;P[i*3+1]=b[1]+Math.sin(x*.8+b[1])*.15;P[i*3+2]=b[2]+(b[2]>0?.5:-.3)*Math.exp(-x*x*.4);const f=.24*b[3]*cl((6-Math.abs(x))/2);Q[i*3]=1.2*f;Q[i*3+1]=.36*f;Q[i*3+2]=.06*f}upd(gas);
  fireL.position.set(-4,1.5,4);fireL.intensity=26-20*ease(cl((p-.1)/.5));bigMat.emissiveIntensity=.95-.9*ease(cl((p-.1)/.5));
 }
 camera.fov=42;const SEAT=V(.15,.1,20.5),E0=V(-1.2,1.1,11.5);
 if(shot=='hook'){const q=ease(cl((p-.1)/.6));camera.position.copy(lerpV(SEAT,V(-.9,1.3,9.5-p*.8),q));ctx.look=lerpV(V(0,.1,0),V(.1,-.5,0),q);ctx.roll=.03*Math.sin(t*2.1);
  const sh=.025*(1-q);camera.position.x+=Math.sin(t*41)*sh;camera.position.y+=Math.cos(t*33)*sh}
 else if(shot=='tease'){const a=-1.25+p*.75;camera.position.set(Math.sin(a)*13.5,2.6-p*.6,Math.cos(a)*13.5);ctx.look=V(-.5,-.9,0)}
 else if(shot=='suck'){const q=eOut(cl(p/.5));camera.position.copy(lerpV(V(-17,1.6,3.5),V(-10.3+p*.8,.7,2.2),q));ctx.look=V(-3,-.75,0);ctx.roll=-.1+p*.12}
 else if(shot=='squeeze'){camera.position.set(-3.1+p*1.9,1.7,5.4-p*.9);ctx.look=V(-1.75+p*.7,-.15,.3);ctx.roll=.06}
 else if(shot=='bang'){const q=eOut(cl(p/.3));const sh=p>.14?.1*Math.exp(-(p-.14)*9):0;camera.position.set(1.3-p*.5+Math.sin(t*67)*sh,1.6+Math.cos(t*51)*sh,6.6-1.7*q-p*.4);ctx.look=V(.3,-.15,.3);ctx.roll=-.05}
 else if(shot=='cta'){const a=-.55+p*.35;camera.position.set(Math.sin(a)*25,-1.5+p*.8,Math.cos(a)*25);ctx.look=V(0,-3.1,0)}
 else if(shot=='jacket'){const a=-.65+p*.8;camera.position.set(Math.sin(a)*14,1.6,Math.cos(a)*14-p);ctx.look=V(.1,-1.1,0)}
 else if(shot=='blow'){const a=1.15-p*.55;camera.position.set(1+Math.sin(a)*11,2.4-p*.5,Math.cos(a)*11);ctx.look=V(1.2-p*1.2,-.8,0)}
 else if(shot=='secret'){const a=.62-p*.3;camera.position.set(1+Math.sin(a)*15.5,3.2,Math.cos(a)*15.5);ctx.look=V(.9,-1.2,0);
  const g=eOut(cl((p-.28)/.3)),h=eOut(cl((p-.12)/.2)),pu=1+.06*Math.sin(t*9);
  aw.forEach((w,i)=>{w.visible=g>0;w.scale.setScalar(2.6);ctx.setArrow(w,V(1,i?-1.72:1.72,.3),V(1,0,0),.05+g*.85*pu)});
  ah.visible=h>0;ah.scale.setScalar(1.5);ctx.setArrow(ah,V(3.3,0,.3),V(1,0,0),.03+h*.35)}
 else{const q=ease(cl(p/.92));camera.position.copy(lerpV(E0,SEAT,q));ctx.look=lerpV(V(0,-.5,0),V(0,.1,0),q);ctx.roll=.25*Math.sin(Math.PI*q)*(1-q)}
 beacon.visible=(t%1.1)<.5;
 camera.updateProjectionMatrix();
};}
