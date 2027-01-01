// How GPS needs Einstein: satellites, clocks, gravity well, phone map
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV}=ctx;
ctx.stars(4000);ctx.bloom.strength=.5;ctx.bloom.threshold=.45;
const G=()=>{const g=new THREE.Group();scene.add(g);return g};
const mesh=(p,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o};
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.userData={g,w,h};return t};
const CY=new THREE.Color(.08,.72,1.15),OR=new THREE.Color(1.25,.45,.05),GR=new THREE.Color(.3,1.6,.6);
// ---- lights
scene.add(new THREE.AmbientLight(0x33446a,.9));
const sun=new THREE.DirectionalLight(0xfff0dd,2.4);sun.position.set(-6,5,8);scene.add(sun);
const rim=new THREE.DirectionalLight(0x4f9dff,1.5);rim.position.set(7,2,-5);scene.add(rim);
// ---- earth
const earthTex=tex(1024,512,(g,w,h)=>{g.fillStyle='#0b3f95';g.fillRect(0,0,w,h);g.filter='blur(4px)';
 for(let k=0;k<10;k++){const cx=w*(.13+.74*rnd()),cy=h*.25+rnd()*h*.5;for(let i=0;i<40;i++){g.fillStyle=rnd()<.7?'#2f7d3a':'#8a7a45';g.beginPath();g.ellipse(cx+(rnd()-.5)*170,cy+(rnd()-.5)*110,14+rnd()*34,9+rnd()*24,rnd()*3,0,7);g.fill()}}
 g.fillStyle='#dfe9f7';g.fillRect(0,0,w,h*.06);g.fillRect(0,h*.94,w,h*.06)});
const cloudTex=tex(1024,512,(g,w,h)=>{g.filter='blur(5px)';for(let i=0;i<170;i++){g.fillStyle=`rgba(255,255,255,${.15+rnd()*.25})`;g.beginPath();g.ellipse(rnd()*w,h*.1+rnd()*h*.8,10+rnd()*36,4+rnd()*12,rnd()*.6,0,7);g.fill()}});
const E=G();
const globe=mesh(E,new THREE.SphereGeometry(2,80,80),new THREE.MeshStandardMaterial({map:earthTex,roughness:.8}));
const clouds=mesh(E,new THREE.SphereGeometry(2.03,64,64),new THREE.MeshStandardMaterial({map:cloudTex,transparent:true,depthWrite:false}));
mesh(E,new THREE.SphereGeometry(2.22,64,64),new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,
 vertexShader:'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
 fragmentShader:'varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(n,v)),2.5);gl_FragColor=vec4(vec3(.3,.65,1.4)*f*1.5,f);}'}));
// ---- clock face (facing +z), ud.set(turns)
function clock(col,r=1){const g=G();
 mesh(g,new THREE.CylinderGeometry(r,r,.12,64),new THREE.MeshStandardMaterial({color:0x0b1426,roughness:.4}),0,0,-.07).rotation.x=Math.PI/2;
 const m=new THREE.MeshBasicMaterial({color:col.clone()});
 mesh(g,new THREE.TorusGeometry(r,.06*r,12,80),m);
 for(let i=0;i<12;i++){const a=i/12*6.2832,L=i%3?.1:.2;const k=mesh(g,new THREE.BoxGeometry(.045*r,L*r,.03),m,Math.sin(a)*r*(.9-L/2),Math.cos(a)*r*(.9-L/2),.02);k.rotation.z=-a}
 const hand=(l,w,mm)=>{const p=new THREE.Group();g.add(p);mesh(p,new THREE.BoxGeometry(w*r,l*r,.04),mm,0,l*r/2-.05*r,.07);return p};
 const white=new THREE.MeshBasicMaterial({color:0xdfe6f2});
 const h1=hand(.48,.085,white),h2=hand(.74,.055,m);mesh(g,new THREE.SphereGeometry(.07*r,16,16),white,0,0,.08);
 g.userData={set:n=>{h2.rotation.z=-n*6.2832;h1.rotation.z=-n*6.2832/12-1},m};return g}
const cA=clock(OR),cB=clock(CY);
// ---- satellite
const panelTex=tex(256,128,(g,w,h)=>{g.fillStyle='#0d2a78';g.fillRect(0,0,w,h);g.strokeStyle='#7fb0ff';g.lineWidth=3;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,h);g.stroke()}for(let i=0;i<=4;i++){g.beginPath();g.moveTo(0,i*32);g.lineTo(w,i*32);g.stroke()}});
function sat(hi){const g=G();const gold=new THREE.MeshStandardMaterial({color:0xd99a2b,metalness:.55,roughness:.35,emissive:0x3a2200}),
 pan=new THREE.MeshStandardMaterial({map:panelTex,roughness:.35,metalness:.3,emissive:0x0a1f55}),grey=new THREE.MeshStandardMaterial({color:0xb8c0cc,metalness:.5,roughness:.4});
 mesh(g,new THREE.BoxGeometry(.9,1,.8),gold);
 for(const s of[-1,1]){mesh(g,new THREE.BoxGeometry(.4,.06,.06),grey,s*.62,0,0);mesh(g,new THREE.BoxGeometry(1.7,.85,.04),pan,s*1.65,0,0)}
 if(hi)for(let i=0;i<7;i++){const a=i/6*6.2832,q=i==6?0:.27;mesh(g,new THREE.CylinderGeometry(.06,.09,.35,12),grey,Math.cos(a)*q,-.66,Math.sin(a)*q)}
 return g}
const S=sat(true);
// constellation, 24 sats in 6 planes
const con=G(),cs=[];
for(let k=0;k<6;k++){const pl=new THREE.Group();pl.rotation.set(.96,0,0);const w=new THREE.Group();w.rotation.y=k*Math.PI/3;w.add(pl);con.add(w);
 const ring=mesh(pl,new THREE.TorusGeometry(4.6,.008,6,140),new THREE.MeshBasicMaterial({color:new THREE.Color(.12,.35,.6),transparent:true,opacity:.7}));ring.rotation.x=Math.PI/2;
 for(let j=0;j<4;j++){const s=sat(false);s.scale.setScalar(.13);pl.add(s);const d=mesh(s,new THREE.SphereGeometry(.5,12,12),ctx.glow(0x66ddff,1.7),0,-.9,0);cs.push({s,a:j*Math.PI/2+k*.55,d})}}
// radio pulse rings
const pulses=[];for(let i=0;i<5;i++){const o=mesh(scene,new THREE.TorusGeometry(1,.02,8,90),new THREE.MeshBasicMaterial({color:CY,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));pulses.push(o)}
// ---- four fixed sats + beams for "measure"
const mq=G(),mSat=[V(-2,2.3,1.5),V(-.75,3.5,0),V(.85,3.3,.5),V(2.05,2.1,1.4)].map((p,i)=>{const s=sat(false);scene.remove(s);mq.add(s);s.position.copy(p);s.scale.setScalar(.3);s.rotation.z=-p.x*.25;return p});
const YOU=V(0,.12,2.1);const beamP=ctx.glowPoints(1600,.1);mq.add(beamP);for(let i=0;i<1600;i++){const c=i%4%2?CY:GR;beamP.userData.col.set([c.r*.7,c.g*.7,c.b*.7],i*3)}
const pin=new THREE.Group();mq.add(pin);pin.position.copy(YOU);mesh(pin,new THREE.SphereGeometry(.15,24,24),ctx.glow(0x2f8bff,1.7));
const pinR=mesh(pin,new THREE.TorusGeometry(.3,.025,8,48),new THREE.MeshBasicMaterial({color:CY,transparent:true}));
// ---- phone with live map
const mapTex=tex(512,1024,()=>{});const PH=G();
{const s=new THREE.Shape(),w=1.1,h=2.2,r=.22;s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);
 const geo=new THREE.ExtrudeGeometry(s,{depth:.16,bevelSize:.04,bevelThickness:.04,bevelSegments:4});mesh(PH,geo,new THREE.MeshStandardMaterial({color:0x39404e,metalness:.7,roughness:.3}),0,0,-.16);
 mesh(PH,new THREE.PlaneGeometry(2.02,4.1),new THREE.MeshBasicMaterial({map:mapTex,color:0xffffff}),0,0,.06)}
const blk=[];for(let y=0;y<13;y++)for(let x=0;x<6;x++)blk.push([x*92-16,y*92-40,rnd()]);
function drawMap(t,jit){const{g,w,h}=mapTex.userData;g.fillStyle='#5a7099';g.fillRect(0,0,w,h);
 for(const[x,y,r]of blk){g.fillStyle=r<.18?'#1f5b3d':r<.3?'#234a86':'#22355c';g.fillRect(x+7,y+7,78,78)}
 g.strokeStyle='#d9a441';g.lineWidth=16;g.beginPath();g.moveTo(-10,820);g.lineTo(170,700);g.lineTo(350,330);g.lineTo(530,210);g.stroke();
 const dx=256+jit*Math.sin(t*9)*70,dy=512+jit*Math.cos(t*7)*90,pu=(t*1.2)%1;
 g.fillStyle=`rgba(60,150,255,${.55*(1-pu)})`;g.beginPath();g.arc(dx,dy,36+pu*110,0,7);g.fill();
 g.fillStyle='#e8f0ff';g.beginPath();g.arc(dx,dy,36,0,7);g.fill();g.fillStyle='#1877ff';g.beginPath();g.arc(dx,dy,27,0,7);g.fill();mapTex.needsUpdate=true}
// ---- gravity well
const well=G();const WN=44,wy=r=>-3.4/Math.sqrt(r*r*.55+1);{const pts=[],cols=[];const pt=(x,z)=>{const r=Math.hypot(x,z);pts.push(x,wy(r),z);const k=cl(1-r/8);cols.push(.12+.5*k*k,.5+.3*k,1.1+.5*k)};
 for(let i=0;i<=WN;i++)for(let j=0;j<WN;j++){const a=(i/WN-.5)*18,b=(j/WN-.5)*18,c=((j+1)/WN-.5)*18;pt(a,b);pt(a,c);pt(b,a);pt(c,a)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));well.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.75})))}
// ---- night city for "error"
const city=G();{const n=900,im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0x40557f,roughness:.6}),n),m=new THREE.Matrix4();
 for(let i=0;i<n;i++){const x=(i%15-7)*.95+(rnd()-.5)*.2,z=-Math.floor(i/15)*.95+4;const h=Math.abs(x)<.8?.03:.25+rnd()*rnd()*1.7;m.makeScale(.62,h,.62);m.setPosition(x,h/2,z);im.setMatrixAt(i,m)}city.add(im);
 mesh(city,new THREE.PlaneGeometry(60,80),new THREE.MeshStandardMaterial({color:0x0a1020}),0,0,-25).rotation.x=-Math.PI/2;
 const w=ctx.glowPoints(5000,.06);city.add(w);for(let i=0;i<5000;i++){const s=rnd()<.5?-1:1;w.userData.pos.set([s*(1.1+rnd()*5.8),.05+rnd()*rnd()*1.3,4.3-rnd()*56],i*3);const b=.3+rnd()*.6;w.userData.col.set([b,b*.65,b*.25],i*3)}}
const beam=ctx.glowPoints(3000,.14);city.add(beam);const bo=[];for(let i=0;i<3000;i++){const k=rnd();bo.push([(rnd()-.5)*.22*(1-k),(rnd()-.5)*.22*(1-k),k*k*6]);const b=(1-k)*.8+.1;beam.userData.col.set([b*.3,b*.9,b*1.3],i*3)}
const head=mesh(city,new THREE.SphereGeometry(.16,24,24),ctx.glow(0x9fe8ff,1.6));
const marks=[];for(let i=0;i<=11;i++){const o=mesh(city,new THREE.TorusGeometry(.75,.035,8,48),new THREE.MeshBasicMaterial({color:CY}),0,.75,3-i*3.1);marks.push(o)}
// ---- workshop readout for "fix"
const ro=tex(1024,200,()=>{});const roM=mesh(scene,new THREE.PlaneGeometry(3.5,.68),new THREE.MeshBasicMaterial({map:ro,transparent:true}));
function readout(s){const{g,w,h}=ro.userData;g.clearRect(0,0,w,h);g.fillStyle='#07121f';g.fillRect(0,0,w,h);g.strokeStyle='#3fb9e8';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);g.fillStyle='#ffb545';g.font='900 76px M, monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(s,w/2,h/2+4);ro.needsUpdate=true}
function gear(r,n){const s=new THREE.Shape();for(let i=0;i<n*4;i++){const a=i/(n*4)*6.2832,q=(i%4<2)?r:r*.82;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}const h=new THREE.Path();h.absarc(0,0,r*.35,0,6.2832);s.holes.push(h);const g=G();mesh(g,new THREE.ExtrudeGeometry(s,{depth:.18,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:0xc98a2e,metalness:.6,roughness:.35,emissive:0x2a1600}));return g}
const g1=gear(.95,14),g2=gear(.62,9),g3=gear(.75,11);
const warp=ctx.streaks(300);
const all=[E,cA,cB,S,con,mq,PH,well,city,roM,g1,g2,g3,warp,...pulses];
const show=(...g)=>all.forEach(o=>o.visible=g.includes(o));
const put=(o,x,y,z,s=1,rx=0,ry=0,rz=0)=>{o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.set(rx,ry,rz)};
const col=(c,a)=>c.userData.m.color.copy(a);
const face=o=>o.quaternion.copy(camera.quaternion);
const ringOut=(t,c,rmax,ax)=>pulses.forEach((o,i)=>{const q=(t*.55+i/5)%1;o.visible=true;o.position.copy(c);o.scale.setScalar(.5+q*rmax);o.material.opacity=(1-q)*.8;ax?o.quaternion.copy(camera.quaternion):o.rotation.set(Math.PI/2,0,0)});
beam.frustumCulled=beamP.frustumCulled=warp.frustumCulled=false;
return (t,shot,p)=>{
 globe.rotation.y=t*.12+2;clouds.rotation.y=t*.16;camera.fov=42;put(E,0,0,0);col(cA,OR);col(cB,CY);
 for(const c of cs){const a=c.a+t*.35;c.s.position.set(Math.cos(a)*4.6,0,Math.sin(a)*4.6);c.s.rotation.set(0,-a,0)}
 if(shot=='hook'){show(E,S,cA,...pulses);put(E,0,-3.9,0,1.5);const q=eOut(cl(p/.35));
  put(S,0,1.75,0,.72,.15,Math.sin(t)*.25,.08);put(cA,0,.6,.9,.8);cA.userData.set(t*1.6);ringOut(t,V(0,.6,.5),3.2,true);
  camera.position.copy(lerpV(V(3,9,30),V(0,.6,11.5),q)).add(V(0,0,-p*1.2));const sh=(1-q)*.25;camera.position.x+=Math.sin(t*61)*sh;ctx.look=V(0,.25,0);ctx.roll=(1-q)*.3}
 else if(shot=='tease'){show(PH,cA);drawMap(t,ease(cl((p-.25)/.3)));put(PH,0,.15,0,1,-.12,-.55+p*.75,.06*Math.sin(t*2));put(cA,1.35-p*.3,1.5,-1.9,1.6);cA.userData.set(t*1.3);
  camera.position.set(.4-p*.4,.3,9.3-p*1.5);ctx.look=V(0,-.45,0)}
 else if(shot=='clocks'){show(E,S,cA,...pulses);put(E,-1.5,-6.6,-5,2.2);put(S,0,1.65,0,.75,.18,-.5+p*.6,.1);put(cA,0,.5,1.1,.75);cA.userData.set(t*.9);
  ringOut(t,V(0,.3,0),4.5,false);camera.position.set(-2.4+p*3.2,2.2-p*.8,10.6-p*1.4);ctx.look=V(0,-.1,0)}
 else if(shot=='measure'){show(E,mq);put(E,0,-1.1,0);const pos=beamP.userData.pos;for(let i=0;i<1600;i++){const s=mSat[i%4],u=((i/1600)*1+t*.0)%1,f=u;const wv=.5+.5*Math.sin(f*34-t*13);const e=lerpV(s,YOU,f);if(wv<.55)e.y=-999;pos.set([e.x,e.y,e.z],i*3)}beamP.userData.g.attributes.position.needsUpdate=true;
  const pu=(t*1.3)%1;pinR.scale.setScalar(.6+pu*1.8);pinR.material.opacity=1-pu;pinR.quaternion.copy(camera.quaternion);
  const a=-.28+p*.5;camera.position.set(Math.sin(a)*15,2.6-p*.6,Math.cos(a)*15-p);ctx.look=V(0,.95,0)}
 else if(shot=='speed'){show(E,S,cB,warp);put(E,-2.5,-5.6,-7,2.2);put(S,0,1.75+Math.sin(t*3)*.08,0,.75,.15,.35,-.12);put(cB,0,.5,1,.8);cB.userData.set(t*.22);
  warp.position.set(22,0,-2);warp.rotation.set(0,Math.PI/2,0);warp.scale.setScalar(1);warp.userData.update(t,55,2.5);
  camera.position.set(2.2-p*2.6,.6,11.2-eOut(p)*2);ctx.look=V(0,-.1,0);ctx.roll=.07-.1*p}
 else if(shot=='cta'){show(E,con);const a=.2+p*.5;camera.position.set(Math.sin(a)*21,5-p,Math.cos(a)*21);ctx.look=V(0,-1,0)}
 else if(shot=='gravity'){show(E,well,cA,cB,S);put(well,0,0,0);put(E,0,-2.25,0,.55);put(S,1.7,1.35,-.3,.45,.1,.4,.1);put(cA,1.7,.45,.3,.75);cA.userData.set(t*1.5);put(cB,-.95,-1.5,1.2,.55);cB.userData.set(t*.18);
  const a=-.35+p*.45;camera.position.set(Math.sin(a)*14,6.2-p*1.4,Math.cos(a)*14-p*1);ctx.look=V(.3,-1.75,0);face(cA);face(cB)}
 else if(shot=='net'){show(cA,cB,E);put(E,.8,-6,-4,2.1);const s=1+.04*Math.sin(t*12);put(cA,-1.02,1.1,0,.9*s);put(cB,1.05,.75,0,.8);cA.userData.set(.1+p*2.6);cB.userData.set(.1+p*.55);
  camera.position.set(-1.6+p*2.4,.9,11.4-eOut(p)*1.5);ctx.look=V(0,0,0)}
 else if(shot=='error'){show(city);const q=eIn(cl((p-.05)/.95))*.35+p*.65,z=3-q*34;head.position.set(0,.75,z);
  const pos=beam.userData.pos;for(let i=0;i<3000;i++){const o=bo[i];pos.set([o[0],.75+o[1],Math.min(4.5,z+o[2])],i*3)}beam.userData.g.attributes.position.needsUpdate=true;
  marks.forEach((m,i)=>{m.visible=3-i*3.1<z+1.5;const hit=z<3-i*3.1;m.material.color.copy(hit?OR:CY).multiplyScalar(hit?.9:.45);m.scale.setScalar(hit?1.1:.9)});
  camera.position.set(1.0-p*.7,3.3-p*.5,z+8.6);ctx.look=V(0,.6,z-1.5);ctx.roll=.04*Math.sin(t*2)}
 else if(shot=='fix'){show(cB,g1,g2,g3,roM);const k=ease(cl((p-.15)/.5)),r=t*.9*(1-k*.45);put(g1,-1.3,1.75,-.8,1,0,0,r);put(g2,1.35,2,-.8,1,0,0,-r*1.5);put(g3,1.4,.55,-.8,1,0,0,r*1.25);
  put(cB,0,1.15,0,.95);col(cB,OR.clone().lerp(CY,k).multiplyScalar(1-.35*Math.sin(k*3.14)));cB.userData.set(t*.8*(1-k*.1));put(roM,0,-.25,.9);
  readout(k<1?(10.23-4.57e-9*k).toFixed(11)+' MHz':'10.22999999543 MHz');
  camera.position.set(1.5-p*2.2,.9,11-eOut(p)*1.6);ctx.look=V(0,-.1,0)}
 else{ // exit: dive into the blue dot, then warp up to orbit
  const q=eIn(cl(p/.62));show(PH,warp);drawMap(t,0);put(PH,0,0,0,1,0,(1-ease(cl(p/.4)))*.4,0);PH.visible=p<.64;
  camera.position.copy(lerpV(V(0,.2,9),V(0,0,.35),q));ctx.look=V(0,-.3*(1-q),-3);
  warp.visible=p>=.5;warp.scale.setScalar(1);warp.rotation.set(0,0,0);warp.position.copy(camera.position);warp.userData.update(t,40+80*p,2+6*p);camera.fov=42+cl((p-.5)/.5)*40;ctx.roll=p*p*.8}
 camera.updateProjectionMatrix();
};}
