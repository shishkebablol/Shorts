// How a virus hijacks a cell: pirate fleet, stadium scale, docking, cargo, factory, swarm
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV}=ctx;
ctx.bloom.strength=.6;ctx.bloom.threshold=.5;
const Y=V(0,1,0),C=(r,g,b)=>new THREE.Color(r,g,b);
const fib=(n)=>Array.from({length:n},(_,i)=>{const y=1-2*(i+.5)/n,a=i*2.39996,s=Math.sqrt(1-y*y);return V(Math.cos(a)*s,y,Math.sin(a)*s)});
const paint=(geo,c)=>{const g=geo.index?geo.toNonIndexed():geo;const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
const RED=C(.85,.06,.1),ORG=C(1,.42,.06);
const spikeGeo=(d,seg,det)=>{const q=new THREE.Quaternion().setFromUnitVectors(Y,d);
 const a=paint(new THREE.CylinderGeometry(.03,.045,.34,seg).translate(0,1.12,0),RED),b=paint(new THREE.IcosahedronGeometry(.105,det).translate(0,1.32,0),ORG);return [a.applyQuaternion(q),b.applyQuaternion(q)]};
// ---- lights and drifting plasma dust ----
scene.add(new THREE.AmbientLight(0x35507a,1.3));
const key=new THREE.DirectionalLight(0xfff0e0,2.6);key.position.set(-5,7,9);scene.add(key);
const rim=new THREE.DirectionalLight(0x3fb8ff,2.4);rim.position.set(6,-2,-8);scene.add(rim);
const ND=2600,dust=ctx.glowPoints(ND,.13);scene.add(dust);const db=[];
for(let i=0;i<ND;i++){db.push([(rnd()-.5)*60,(rnd()-.5)*60,(rnd()-.5)*60,rnd()*6.28]);const b=.15+rnd()*.35;dust.userData.col.set(rnd()<.75?[b*.2,b*.7,b]:[b,b*.3,b*.4],i*3)}
// ---- hero virus: two shell halves, gold RNA inside, pirate flag ----
const hero=new THREE.Group();scene.add(hero);const top=new THREE.Group(),bot=new THREE.Group();hero.add(top,bot);
const shellM=new THREE.MeshStandardMaterial({color:0xc4122a,roughness:.45,side:THREE.DoubleSide,transparent:true,emissive:0x2a0206});
const spM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,emissive:0x220500});
top.add(new THREE.Mesh(new THREE.SphereGeometry(1,48,24,0,6.2832,0,Math.PI/2),shellM));bot.add(new THREE.Mesh(new THREE.SphereGeometry(1,48,24,0,6.2832,Math.PI/2,Math.PI/2),shellM));
{const T=[],B=[];fib(54).forEach(d=>{if(d.y>.97)return;(d.y>0?T:B).push(...spikeGeo(d,8,2))});top.add(new THREE.Mesh(mergeGeometries(T),spM));bot.add(new THREE.Mesh(mergeGeometries(B),spM));
 const bumps=s=>mergeGeometries(fib(150).filter(d=>d.y*s>0.03).map(d=>paint(new THREE.IcosahedronGeometry(.07,1).translate(d.x*.99,d.y*.99,d.z*.99),C(.6,.03,.1))));top.add(new THREE.Mesh(bumps(1),spM));bot.add(new THREE.Mesh(bumps(-1),spM))}
const goldM=ctx.glow(0xffb028,1.25);
const yarn=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:120},(_,i)=>{const a=i*.42,b=i*.163;return V(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)).multiplyScalar(.62+.1*Math.sin(i))})),600,.035,6),goldM);hero.add(yarn);
const flag=new THREE.Group();top.add(flag);
const pole=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.5,8),ctx.mat(0xd8b070));pole.position.y=1.7;flag.add(pole);
const fc=document.createElement('canvas');fc.width=256;fc.height=170;{const g=fc.getContext('2d');g.fillStyle='#101018';g.fillRect(0,0,256,170);g.strokeStyle='#fff';g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(72,104);g.lineTo(184,150);g.moveTo(184,104);g.lineTo(72,150);g.stroke();
 g.fillStyle='#fff';g.beginPath();g.arc(128,62,42,0,7);g.fill();g.fillRect(104,86,48,32);g.fillStyle='#101018';g.beginPath();g.arc(112,64,11,0,7);g.arc(144,64,11,0,7);g.fill();g.fillRect(117,104,4,14);g.fillRect(126,104,4,14);g.fillRect(135,104,4,14)}
const ft=new THREE.CanvasTexture(fc);ft.colorSpace=THREE.SRGBColorSpace;
const fgeo=new THREE.PlaneGeometry(1.35,.9,20,6).translate(.69,2.02,0),fbase=fgeo.attributes.position.array.slice();
flag.add(new THREE.Mesh(fgeo,new THREE.MeshBasicMaterial({map:ft,side:THREE.DoubleSide,color:0xdddddd})));
// ---- virus swarm ----
const NV=420;const vg=mergeGeometries([paint(new THREE.IcosahedronGeometry(1,2),C(.7,.05,.12)),...fib(26).flatMap(d=>spikeGeo(d,5,0))]);
const swarm=new THREE.InstancedMesh(vg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,emissive:0x330508}),NV);swarm.frustumCulled=false;scene.add(swarm);
const ord=fib(NV);for(let i=NV-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}
const sd=ord.map(d=>({d,r:Math.cbrt(.08+.92*rnd()),s:.75+rnd()*.5,a:rnd()*6.28,k:rnd()}));const O=new THREE.Object3D();
const setV=(i,x,y,z,s,r)=>{O.position.set(x,y,z);O.rotation.set(r,r*1.3,0);O.scale.setScalar(Math.max(s,.0001));O.updateMatrix();swarm.setMatrixAt(i,O.matrix)};
// ---- cell ----
const fres=(c,base,pw)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{c:{value:c},b:{value:base},t:{value:0},o:{value:1},w:{value:pw}},
 vertexShader:'uniform float t;varying vec3 n,v;varying vec3 q;void main(){q=position;vec3 p=position+normal*.1*(sin(position.x*1.7+t*2.)+sin(position.y*2.1+t*1.6)+sin(position.z*1.9+t*1.3));n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(p,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
 fragmentShader:'uniform vec3 c;uniform float b,o,w;varying vec3 n,v;varying vec3 q;void main(){float f=pow(1.-abs(dot(normalize(n),v)),w);float s=.85+.15*sin(q.x*9.)*sin(q.y*9.)*sin(q.z*9.);gl_FragColor=vec4(c*(b+f*1.25)*s*o,1.);}'});
const makeCell=()=>{const g=new THREE.Group();scene.add(g);const m=fres(C(.08,.75,1),.07,2.2);g.add(new THREE.Mesh(new THREE.SphereGeometry(5,72,72),m));
 const nuc=new THREE.Mesh(new THREE.SphereGeometry(1.7,48,48),new THREE.MeshStandardMaterial({color:0x7a35e0,roughness:.5,emissive:0x2c0a66}));nuc.position.set(-.7,.5,-.6);g.add(nuc);
 const nl=new THREE.Mesh(new THREE.SphereGeometry(1.95,48,48),fres(C(.6,.3,1.3),.03,2));nl.position.copy(nuc.position);g.add(nl);
 fib(16).forEach(d=>{const r=3.2+rnd()*.7;const o=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.6,6,14),new THREE.MeshStandardMaterial({color:0x18a070,roughness:.5,emissive:0x04301f}));o.position.copy(d).multiplyScalar(r);o.rotation.set(rnd()*6,rnd()*6,0);g.add(o)});
 const rg=mergeGeometries([new THREE.CylinderGeometry(.03,.03,.3,5).translate(0,.15,0),new THREE.TorusGeometry(.11,.035,5,10,Math.PI).rotateZ(Math.PI).translate(0,.4,0)]);
 const R=new THREE.InstancedMesh(rg,new THREE.MeshStandardMaterial({color:0x6fe8ff,emissive:0x0c5566,roughness:.4}),220);fib(220).forEach((d,i)=>{O.position.copy(d).multiplyScalar(5);O.quaternion.setFromUnitVectors(Y,d);O.scale.setScalar(1);O.updateMatrix();R.setMatrixAt(i,O.matrix)});g.add(R);
 g.userData={m,nl,nuc};return g};
const cell=makeCell(),cell2=makeCell();
// ---- stadium of glowing fans ----
const stad=new THREE.Group();scene.add(stad);
const NF=15000,fans=ctx.glowPoints(NF,.62);stad.add(fans);const fb=[];
const seat=(row,a)=>{const k=row/34;return V(Math.cos(a)*(13+k*11),.6+k*7.5,Math.sin(a)*(9+k*9))};
for(let i=0;i<NF;i++){const q=seat(Math.floor(rnd()*35),rnd()*6.2832);fb.push([q.x,q.y,q.z,rnd()*6.28]);const b=.35+rnd()*.5;fans.userData.col.set(rnd()<.6?[b*.15,b*.7,b*1.1]:[b*.5,b*.6,b*.9],i*3)}
{const f=new THREE.Mesh(new THREE.CircleGeometry(1,64).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x0c6a3a,emissive:0x04331a}));f.scale.set(12.4,1,8.4);stad.add(f);
 const lm=ctx.glow(0x9fffd0,.55);const ring=new THREE.Mesh(new THREE.TorusGeometry(2,.07,6,48).rotateX(Math.PI/2),lm);ring.position.y=.05;stad.add(ring);const ln=new THREE.Mesh(new THREE.BoxGeometry(.14,.05,16),lm);ln.position.y=.05;stad.add(ln);
 for(let k=0;k<4;k++){const a=.785+k*1.571,q=seat(37,a);const po=new THREE.Mesh(new THREE.CylinderGeometry(.14,.2,6,8),ctx.mat(0x556677));po.position.set(q.x,q.y+2,q.z);stad.add(po);const la=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.1,.3),ctx.glow(0xdff2ff,1.5));la.position.set(q.x,q.y+5.3,q.z);la.lookAt(0,q.y,0);stad.add(la)}}
const fanP=seat(12,Math.PI/2);fanP.y+=.3;
const beacon=new THREE.Mesh(new THREE.TorusGeometry(1,.09,8,48),ctx.glow(0xff3030,1.5));scene.add(beacon);
// ---- membrane patch ----
const mem=new THREE.Group();scene.add(mem);const G=100,SZ=18,mg=new THREE.PlaneGeometry(SZ,SZ,90,90).rotateX(-Math.PI/2);
mem.add(new THREE.Mesh(mg,new THREE.MeshStandardMaterial({color:0x0b5c86,roughness:.55,emissive:0x031a2c,side:THREE.DoubleSide})));
const lip=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.1,1),new THREE.MeshStandardMaterial({color:0x35b6e0,roughness:.35,emissive:0x05283a}),G*G);lip.frustumCulled=false;mem.add(lip);
const recG=mergeGeometries([new THREE.CylinderGeometry(.05,.07,.5,8).translate(0,.25,0),new THREE.TorusGeometry(.19,.06,8,16,Math.PI).rotateZ(Math.PI).translate(0,.69,0)]);
const recs=new THREE.InstancedMesh(recG,new THREE.MeshStandardMaterial({color:0x5dffb0,roughness:.35,emissive:0x11804a}),70);recs.frustumCulled=false;mem.add(recs);
const rp=Array.from({length:70},(_,i)=>{const a=i*2.39996,r=.5+Math.sqrt(i)*.95;return [Math.cos(a)*r,Math.sin(a)*r,rnd()*6]});
const mh=(x,z,D,t)=>-D*Math.exp(-Math.pow((x*x+z*z)/2.3,1.5))+.09*Math.sin(x*1.3+t*2)+.09*Math.sin(z*1.5+t*1.7);
// ---- inside the cell ----
const ins=new THREE.Group();scene.add(ins);
const back0=new THREE.Mesh(new THREE.SphereGeometry(26,40,40),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 q;void main(){q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 q;void main(){vec3 d=normalize(q);float s=.5+.5*sin(d.x*9.+sin(d.y*7.)*2.)*sin(d.z*8.+d.y*5.);gl_FragColor=vec4(mix(vec3(.004,.02,.05),vec3(.01,.07,.11),s),1.);}'}));ins.add(back0);
const bigN=new THREE.Mesh(new THREE.SphereGeometry(5,48,48),new THREE.MeshStandardMaterial({color:0x5b25b8,roughness:.6,emissive:0x1b0648}));bigN.position.set(-7,6,-14);ins.add(bigN);
const mito=[];for(let i=0;i<14;i++){const o=new THREE.Mesh(new THREE.CapsuleGeometry(.6,1.7,8,18),new THREE.MeshStandardMaterial({color:0x14805c,roughness:.5,emissive:0x03251a}));o.position.set((rnd()-.5)*20,(rnd()-.5)*20,-7-rnd()*9);o.rotation.set(rnd()*6,rnd()*6,0);ins.add(o);mito.push(o)}
// RNA strand with coloured bases, revealed by drawRange
const curve=new THREE.CatmullRomCurve3(Array.from({length:40},(_,i)=>{const x=-9+i*18/39;return V(x,Math.sin(i*.55)*.32,Math.cos(i*.5)*.3)}));
const TS=400,strand=new THREE.Mesh(new THREE.TubeGeometry(curve,TS,.075,8),goldM);ins.add(strand);
const NB=150,bases=new THREE.InstancedMesh(new THREE.BoxGeometry(.06,.34,.06).translate(0,.2,0),new THREE.MeshBasicMaterial(),NB);ins.add(bases);
const bc=[C(1.2,.25,.3),C(.2,1,1.2),C(.4,1.2,.4),C(1.1,.6,1.2)];for(let i=0;i<NB;i++){O.position.copy(curve.getPointAt(i/(NB-1)));O.rotation.set(0,0,0);O.scale.setScalar(1);O.updateMatrix();bases.setMatrixAt(i,O.matrix);bases.setColorAt(i,bc[Math.floor(rnd()*4)])}
const ribo=[0,1,2].map(()=>{const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:0x4a8cff,roughness:.5,emissive:0x0a1e55}),m2=new THREE.MeshStandardMaterial({color:0x8fc0ff,roughness:.5,emissive:0x10264d});
 const a=new THREE.Mesh(new THREE.SphereGeometry(.72,32,24),m);a.scale.set(1.15,.85,1);a.position.y=.55;const b=new THREE.Mesh(new THREE.SphereGeometry(.55,32,24),m2);b.scale.set(1.2,.6,1);b.position.y=-.38;g.add(a,b);ins.add(g);return g});
const chain=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.11,1),new THREE.MeshStandardMaterial({color:0xff6a20,emissive:0x661c00,roughness:.4}),60);chain.frustumCulled=false;ins.add(chain);
const warp=ctx.streaks(220);
const all=[hero,swarm,cell,cell2,stad,beacon,mem,ins,warp,dust];const show=(...g)=>all.forEach(o=>o.visible=g.includes(o));
const fleet=(t,dir,n,near)=>{for(let i=0;i<NV;i++){const s=sd[i];if(i>=n){setV(i,0,0,0,0,0);continue}near(i,s)}};
return (t,shot,p)=>{
 {const q=dust.userData.pos;for(let i=0;i<ND;i++){const b=db[i];q.set([b[0]+Math.sin(t*.5+b[3]),b[1]+Math.cos(t*.4+b[3]),b[2]+Math.sin(t*.3+b[3]*2)],i*3)}dust.userData.g.attributes.position.needsUpdate=true}
 {const a=fgeo.attributes.position;for(let i=0;i<a.count;i++){const x=fbase[i*3];a.setZ(i,Math.sin(x*4.5-t*9)*.14*x)}a.needsUpdate=true}
 [cell,cell2].forEach(c=>{c.userData.m.uniforms.t.value=t;c.userData.nl.material.uniforms.t.value=t;c.userData.m.uniforms.o.value=1;c.scale.setScalar(1);c.position.set(0,0,0);c.rotation.set(0,t*.12,0)});
 top.position.set(0,0,0);top.rotation.set(0,0,0);bot.position.set(0,0,0);bot.rotation.set(0,0,0);yarn.visible=true;yarn.rotation.set(t*.5,t*.7,0);yarn.scale.setScalar(1);flag.visible=true;shellM.opacity=1;shellM.depthWrite=true;hero.scale.setScalar(1);hero.rotation.set(0,0,0);camera.fov=42;
 if(shot=='hook'){show(hero,swarm,cell,dust);hero.scale.setScalar(.82);const q=eOut(cl(p/.45));
  cell.position.set(1.2,-1.2,-15+p*2.5);hero.position.set(-.35+Math.sin(t*2)*.1,-.2+Math.sin(t*3)*.1,0);hero.rotation.set(.12,-.25+Math.sin(t*1.5)*.15,-.1+Math.sin(t*2.4)*.08);
  fleet(t,0,26,(i,s)=>{const a=s.a+i;const R=2.6+s.k*4.5;setV(i,Math.cos(a)*R*.8,Math.sin(a)*R+.3,-3-s.r*7-p*1.5,.28+s.k*.25,t+s.a)});
  camera.position.copy(lerpV(V(2.5,4,26),V(.3,.5,9.2),q)).add(V(0,0,-p*.9));const sh=(1-q)*.2;camera.position.x+=Math.sin(t*61)*sh;camera.position.y+=Math.cos(t*47)*sh;ctx.roll=(1-q)*.2;ctx.look=V(0,-.15,0)}
 else if(shot=='tease'){show(hero,dust);flag.visible=false;const a=-.7+p*1.5;shellM.opacity=1-.72*ease(cl((p-.1)/.3));shellM.depthWrite=p<.12;yarn.scale.setScalar(1+.06*Math.sin(t*6));
  hero.position.set(0,0,0);camera.position.set(Math.sin(a)*8,1.6-p*.8,Math.cos(a)*8);ctx.look=V(0,-.35,0)}
 else if(shot=='scale'){show(stad,hero,beacon);const q=fans.userData.pos;for(let i=0;i<NF;i++){const b=fb[i];q[i*3]=b[0];q[i*3+1]=b[1]+Math.max(0,Math.sin(Math.atan2(b[2],b[0])*2-t*4))*.4;q[i*3+2]=b[2]}fans.userData.g.attributes.position.needsUpdate=true;
  const z=ease(cl((p-.12)/.75));hero.position.copy(fanP);hero.scale.setScalar(.3);hero.rotation.y=t*.7;
  beacon.position.copy(fanP);beacon.quaternion.copy(camera.quaternion);beacon.scale.setScalar((.6+z*1.1)*(1+.12*Math.sin(t*9)));beacon.visible=p>.3;
  camera.position.copy(lerpV(fanP.clone().add(V(.4,1,4)),V(4,58,42),z));ctx.look=lerpV(fanP.clone().add(V(0,-.1,0)),V(0,-1,5),z)}
 else if(shot=='dock'){show(hero,mem,dust);flag.visible=false;const land=eOut(cl(p/.3)),sink=ease(cl((p-.55)/.42));const D=.25*land+3.1*sink;const y=4.2-land*2.75-sink*2.9;
  hero.position.set(0,y+Math.sin(t*5)*.03,0);hero.rotation.y=.4+t*.15;
  const a=mg.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,mh(a.getX(i),a.getZ(i),D,t)-.08);a.needsUpdate=true;mg.computeVertexNormals();
  let k=0;for(let i=0;i<G;i++)for(let j=0;j<G;j++){const x=(i+.5+(j%2)*.5)/G*SZ-SZ/2,z=(j+.5)/G*SZ-SZ/2;O.position.set(x,mh(x,z,D,t),z);O.rotation.set(0,0,0);O.scale.setScalar(1);O.updateMatrix();lip.setMatrixAt(k++,O.matrix)}lip.instanceMatrix.needsUpdate=true;
  rp.forEach((r,i)=>{const pull=1-.25*land*Math.exp(-(r[0]*r[0]+r[1]*r[1])/4);const x=r[0]*pull,z=r[1]*pull;O.position.set(x,mh(x,z,D,t),z);O.rotation.set(Math.sin(t*2+r[2])*.15,r[2],Math.cos(t*2+r[2])*.15);O.scale.setScalar(1);O.updateMatrix();recs.setMatrixAt(i,O.matrix)});recs.instanceMatrix.needsUpdate=true;
  camera.position.copy(lerpV(V(-2.5,2.1,9),V(1.8,6.2,9.4),ease(p)));ctx.look=V(0,lerpV(V(0,1.3,0),V(0,-.5,0),ease(p)).y,0)}
 else if(shot=='cta'){show(cell,swarm,dust);cell.position.y=1.5;const a=-.3+p*.5;fleet(t,0,34,(i,s)=>{const b=s.a+i*1.7+t*.12,R=6.6+s.k*3.2;const el=(s.r-.6)*2.2;setV(i,Math.cos(b)*Math.cos(el)*R,1.5+Math.sin(el)*R,Math.sin(b)*Math.cos(el)*R,.24+s.k*.14,t*.5+s.a)});
  camera.position.set(Math.sin(a)*32,4,Math.cos(a)*32);ctx.look=V(0,-.8,0)}
 else if(shot=='cargo'){show(hero,ins,dust);ribo.forEach(r=>r.visible=false);chain.visible=false;const o=back(cl((p-.12)/.25)),u=ease(cl((p-.25)/.6));
  flag.visible=false;hero.position.set(0,1,0);hero.scale.setScalar(.95);top.position.set(-.5*o,.45*o,-.3*o);top.rotation.z=.6*o;bot.position.set(.2*o,-.5*o,0);bot.rotation.z=-.12*o;yarn.scale.setScalar(1-.75*u);yarn.visible=u<.97;
  strand.visible=bases.visible=true;strand.scale.setScalar(1);ins.position.set(0,0,0);const n=Math.floor(TS*u);strand.geometry.setDrawRange(Math.floor((TS-n)/2)*48,n*48);strand.position.set(0,1-u*1.5,1.3);bases.position.copy(strand.position);bases.count=NB;
  for(let i=0;i<NB;i++){const k=i/(NB-1);O.position.copy(curve.getPointAt(k));O.rotation.set(t*1.5+i*.3,0,0);O.scale.setScalar(Math.abs(k-.5)<u/2?1:.0001);O.updateMatrix();bases.setMatrixAt(i,O.matrix)}bases.instanceMatrix.needsUpdate=true;
  camera.position.copy(lerpV(V(-1.5,1.6,9),V(1.2,.8,12.5),ease(p)));ctx.look=V(0,lerpV(V(0,.6,0),V(0,-.2,0),p).y,0)}
 else if(shot=='factory'){show(ins,swarm,dust);ribo.forEach(r=>r.visible=true);chain.visible=true;strand.geometry.setDrawRange(0,Infinity);strand.visible=bases.visible=true;strand.position.set(0,1.5,0);bases.position.copy(strand.position);
  for(let i=0;i<NB;i++){O.position.copy(curve.getPointAt(i/(NB-1)));O.rotation.set(t*1.5+i*.3,0,0);O.scale.setScalar(1);O.updateMatrix();bases.setMatrixAt(i,O.matrix)}bases.instanceMatrix.needsUpdate=true;
  const rx=[0,1,2].map(i=>((i*2.1+t*1.1)%6.3)-3.15);ribo.forEach((r,i)=>{const q=curve.getPointAt(cl((rx[i]+9)/18));r.position.set(rx[i],1.5+q.y,q.z);r.scale.setScalar(.8*(1+.07*Math.sin(t*14+i)));r.rotation.z=Math.sin(t*7+i)*.1});
  for(let i=0;i<60;i++){const b=i%3,j=Math.floor(i/3);O.position.set(rx[b]+Math.sin(j*.7+t*4)*.16,1.1-j*.1,.25+Math.cos(j*.7+t*4)*.16);O.scale.setScalar(1-j*.025);O.rotation.set(0,0,0);O.updateMatrix();chain.setMatrixAt(i,O.matrix)}chain.instanceMatrix.needsUpdate=true;
  // finished viruses drop off a conveyor toward the camera
  fleet(t,0,24,(i,s)=>{const c=(t*.55+i/24)%1,col=i%3-1;setV(i,col*1.5+(s.k-.5)*.5,-1.2-c*1.5+Math.sin(t*3+i)*.08,-.5+c*6,.36*back(cl(c/.18)),t+s.a)});
  camera.position.set(-.9+p*1.8,1.6,10.8-p*1.3);ctx.look=V(0,-.35,0);ctx.roll=Math.sin(t*1.5)*.02}
 else if(shot=='work'){show(cell,swarm,dust);const n=Math.floor(8+ease(p)*260);cell.scale.setScalar(1+.07*ease(p)+.012*Math.sin(t*12)*p);
  fleet(t,0,NV,(i,s)=>{const g=back(cl((n-i)/14));const R=4.35*s.r,w=t*.25;const x=s.d.x*Math.cos(w)-s.d.z*Math.sin(w),z=s.d.x*Math.sin(w)+s.d.z*Math.cos(w);setV(i,x*R,s.d.y*R,z*R,n>i?.3*s.s*g:0,t*.6+s.a)});
  const a=.5-p*.9;camera.position.set(Math.sin(a)*(27-p*5),2.5,Math.cos(a)*(27-p*5));ctx.look=V(0,-1.2,0)}
 else if(shot=='burst'){show(cell,swarm,dust);const q=cl((p-.16)/.84),e=eOut(q);cell.scale.setScalar(1.07+.1*ease(cl(p/.16))+e*.5);cell.userData.m.uniforms.o.value=1-.85*e;
  fleet(t,0,NV,(i,s)=>{const R=4.35*s.r+e*(5+s.k*17);setV(i,s.d.x*R,s.d.y*R,s.d.z*R,.3*s.s*(1+e*.3),t*2+s.a)});
  const sh=q>0?.3*Math.exp(-q*5):0;camera.position.set(Math.sin(t*67)*sh,2+Math.cos(t*53)*sh,22+e*4);ctx.look=V(0,-1.2,0);ctx.roll=-e*.08}
 else {show(hero,swarm,cell2,warp,dust);const q=eIn(cl((p-.35)/.65)); // ride with the fleet into the next cell
  cell2.position.set(.6,-.4,-34+ease(p)*17+q*12);hero.position.set(-.3+Math.sin(t*2)*.15,-.5+Math.sin(t*3)*.12,-q*3);hero.rotation.set(-.15,-.3+Math.sin(t*1.5)*.15,Math.sin(t*2.4)*.1);
  fleet(t,0,90,(i,s)=>{const a=s.a+i;const R=2+s.k*6;setV(i,Math.cos(a)*R,Math.sin(a)*R,8-((s.r*30+t*9)%30),.22+s.k*.25,t*2+s.a)});
  camera.position.copy(lerpV(V(1.2,1.5,11),V(0,.3,2.5),q));ctx.look=V(0,-.4,-4*q);camera.fov=42+30*q;ctx.roll=Math.sin(p*3)*.12+q*.3;
  warp.visible=p>.45;warp.position.copy(camera.position);warp.userData.update(t,35+50*q,1+4*q)}
 swarm.instanceMatrix.needsUpdate=true;camera.updateProjectionMatrix();
};}
