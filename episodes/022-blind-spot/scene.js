// Blind spot: a hole torn in a bright landscape, a cutaway eye with real nerve wiring, a working blind spot test and an octopus
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV,mat,glow}=ctx;
const st=ctx.stars(1800);
scene.add(new THREE.AmbientLight(0x6070a0,.9));
const key=new THREE.DirectionalLight(0xfff0dd,1.7);key.position.set(-5,7,9);scene.add(key);
const rim=new THREE.DirectionalLight(0x5a7bff,1.4);rim.position.set(6,3,-6);scene.add(rim);
const grp=()=>{const g=new THREE.Group();scene.add(g);return g};
const mesh=(g,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const dot=new THREE.Object3D();
// ---- landscape: what "your vision" sees (sky, sun, layered hills, trees, flowers)
const L=grp();
mesh(L,new THREE.PlaneGeometry(90,60),new THREE.MeshBasicMaterial({map:canvasTex(64,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#101a5c');q.addColorStop(.35,'#4a2f9a');q.addColorStop(.52,'#c4487e');q.addColorStop(.62,'#e0803c');q.addColorStop(1,'#70304a');g.fillStyle=q;g.fillRect(0,0,w,h)})}),0,6,-24);
const sunO=mesh(L,new THREE.CircleGeometry(2.6,48),glow(0xffb347,.85),-5,4.2,-23);
[[0x6a3f94,-19,2.4,1.1],[0x3f2f7c,-14,1.2,1.5],[0x1f4a63,-9,-.3,1.1]].forEach(([c,z,y,a],k)=>{const s=new THREE.Shape();s.moveTo(-34,-14);
 for(let i=0;i<=68;i++){const x=i-34;s.lineTo(x,y+a*(Math.sin(x*.42+k*2)+.6*Math.sin(x*.95+k)+.3*Math.sin(x*2.3+k*4)))}s.lineTo(34,-14);mesh(L,new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:c}),0,0,z)});
mesh(L,new THREE.PlaneGeometry(70,24),mat(0x1f7a45,{emissive:0x07301a}),0,-3.2,-3).rotation.x=-Math.PI/2;
const leafM=[mat(0x1c9a4c,{emissive:0x063512}),mat(0x35b860,{emissive:0x0a401a})],bark=mat(0x8a5230,{emissive:0x2a1408}),crowns=[];
[[-4.4,-4,1.5],[4.6,-5,1.7],[-2.2,-7,1.2],[2.3,-7.5,1.1],[7.5,-7,1.6],[-7.5,-7,1.7]].forEach(([x,z,s])=>{const T=new THREE.Group();T.position.set(x,-3.2,z);T.scale.setScalar(s);L.add(T);mesh(T,new THREE.CylinderGeometry(.12,.2,1.4,10),bark,0,.7,0);const c=new THREE.Group();c.position.y=1.4;T.add(c);crowns.push(c);
 [[0,.7,0,.65],[-.5,.3,0,.5],[.5,.32,0,.5],[0,.25,.3,.5]].forEach((b,i)=>mesh(c,new THREE.IcosahedronGeometry(b[3],2),leafM[i%2],b[0],b[1],b[2]))});
const NF=900,fl=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.07,0),new THREE.MeshBasicMaterial(),NF);L.add(fl);const FC=[0xff4f8b,0xffd23f,0xddddee,0x6fd8ff].map(c=>new THREE.Color(c).multiplyScalar(.7));
for(let i=0;i<NF;i++){dot.position.set((rnd()-.5)*20,-3.05,-8+rnd()*12);dot.scale.setScalar(.6+rnd());dot.updateMatrix();fl.setMatrixAt(i,dot.matrix);fl.setColorAt(i,FC[i%4])}
const NB=5,birds=[...Array(NB)].map((_,i)=>{const b=new THREE.Group();L.add(b);const m=new THREE.MeshBasicMaterial({color:0x0a0820,side:THREE.DoubleSide});const w=[-1,1].map(s=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.1,0,0,.12,s*.55,.05,0],3));return mesh(b,g,m)});b.userData={w,i};return b});
// ---- the hole: unlit black disc, torn rim and sparks
const H=grp();const disc=mesh(H,new THREE.CircleGeometry(1,96),new THREE.MeshBasicMaterial({color:0x000000}));
const NR=5200,rp=ctx.glowPoints(NR,.075),rb=[];H.add(rp);
for(let i=0;i<NR;i++){const a=rnd()*6.283,r=.98+Math.pow(rnd(),3)*.5;rb.push([a,r,rnd()]);const k=(r-.98)/.5,b=(.75-k*.55)*(.5+rnd()*.5);rp.userData.col.set([b*(.4+.6*rnd()),b*.55,b*1.2],i*3)}
const setHole=(t,r,pos,sp=1)=>{H.position.copy(pos);H.scale.setScalar(Math.max(r,.001));for(let i=0;i<NR;i++){const [a,q,u]=rb[i],A=a+t*sp*(.35+.5*u),R=q+.035*Math.sin(A*7+t*4)+.02*Math.sin(A*17-t*6);rp.userData.pos.set([Math.cos(A)*R,Math.sin(A)*R,.02],i*3)}rp.userData.g.attributes.position.needsUpdate=true};
// ---- brain paint: hex tiles that fly in and cover the hole
const tiles=[];for(let r=-9;r<=9;r++)for(let q=-9;q<=9;q++){const x=(q+r/2)*.19,y=r*.165;if(x*x+y*y<1.12)tiles.push({x,y,d:rnd(),a:Math.atan2(y,x)+(rnd()-.5)*.8,s:rnd()*6})}
const TM=new THREE.InstancedMesh(new THREE.CircleGeometry(.113,6),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,transparent:true}),tiles.length);scene.add(TM);TM.frustumCulled=false;
tiles.forEach((o,i)=>{const c=new THREE.Color(o.y>.35?0x6a3a96:o.y>-.05?0xc8527c:o.y>-.45?0x4a3a86:0x24805a);c.offsetHSL((rnd()-.5)*.04,0,(rnd()-.5)*.1);TM.setColorAt(i,c)});
// ---- front-facing eyes
const irisTex=canvasTex(512,512,g=>{const gr=g.createRadialGradient(256,256,90,256,256,256);gr.addColorStop(0,'#ffd24a');gr.addColorStop(.3,'#35c48a');gr.addColorStop(.8,'#0d7a6a');gr.addColorStop(1,'#03241f');g.fillStyle=gr;g.fillRect(0,0,512,512);
 for(let i=0;i<420;i++){const a=rnd()*6.283,r0=100+rnd()*50,r1=170+rnd()*75;g.strokeStyle=rnd()<.6?'rgba(190,255,220,.35)':'rgba(0,40,30,.45)';g.lineWidth=1+rnd()*2.5;g.beginPath();g.moveTo(256+Math.cos(a)*r0,256+Math.sin(a)*r0);g.lineTo(256+Math.cos(a+.05)*r1,256+Math.sin(a+.05)*r1);g.stroke()}});
function frontEye(){const g=grp(),ball=new THREE.Group();g.add(ball);mesh(ball,new THREE.SphereGeometry(2,64,64),mat(0xa9afc0,{roughness:.35}));
 mesh(ball,new THREE.CircleGeometry(1.25,64),new THREE.MeshBasicMaterial({map:irisTex}),0,0,1.99);const pu=mesh(ball,new THREE.CircleGeometry(.62,64),new THREE.MeshBasicMaterial({color:0x000006}),0,0,2.0);
 mesh(ball,new THREE.CircleGeometry(.13,24),new THREE.MeshBasicMaterial({color:0xffffff}),-.5,.56,2.03);
 const lidM=mat(0x7a3a5b,{roughness:.6,side:THREE.DoubleSide}),lids=[1,-1].map(s=>mesh(g,new THREE.SphereGeometry(2.14,48,24,0,6.2832,0,Math.PI/2),lidM));
 g.userData={ball,pu,open:o=>lids.forEach((l,k)=>{const s=k?-1:1;l.rotation.x=(s>0?0:Math.PI)-s*.72*o+s*.02})};return g}
const E1=frontEye(),E2=frontEye();
const blink=(t,per,off=0)=>{const k=((t+off)%per)/.22;return k<1?1-Math.sin(Math.PI*k):1};
// ---- cutaway eye (light enters from -x, open half faces the camera)
const R=1.9,C=grp(),shell=new THREE.Group();C.add(shell);const D=V(.82,-.06,-.57).normalize();
const half=(r,m)=>mesh(shell,new THREE.SphereGeometry(r,64,48,Math.PI,Math.PI),m);
half(R,mat(0x9aa2b8));half(R*.97,new THREE.MeshStandardMaterial({color:0x8a2418,emissive:0x2a0705,roughness:.8,side:THREE.BackSide}));
mesh(shell,new THREE.TorusGeometry(R*.985,.045,12,120),mat(0xd5d9e8,{emissive:0x33364a}));
const lens=mesh(C,new THREE.SphereGeometry(.55,40,40),new THREE.MeshStandardMaterial({color:0x66e0ff,emissive:0x1a90c0,transparent:true,opacity:.55,roughness:.1,depthWrite:false}),-R*.68,0,0);lens.scale.set(.42,1,1);
mesh(C,new THREE.TorusGeometry(.74,.11,16,60),mat(0x1fa87a,{emissive:0x0a4a34}),-R*.8,0,0).rotation.y=Math.PI/2;
// sensors: one glowing carpet, with a gap for humans and none for the octopus
const carpet=gap=>{const n=8000,g=ctx.glowPoints(n,.055),b=[];C.add(g);let i=0;while(i<n){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u),v=V(Math.cos(a)*s,u,Math.sin(a)*s);if(v.z>-.02||v.x<-.35||gap&&v.angleTo(D)<.2)continue;g.userData.pos.set([v.x*R*.95,v.y*R*.95,v.z*R*.95],i*3);b.push([v.angleTo(D),.25+rnd()*.5]);i++}
 g.userData.b=b;return g};
const senH=carpet(true),senO=carpet(false);
const lit=(g,t)=>{const c=g.userData.col;g.userData.b.forEach(([a,b],i)=>{const w=Math.pow(.5+.5*Math.sin(a*5+t*5),6);c.set([b*.12+w*.1,b*.75+w*.35,b*.95+w*.4],i*3)});g.userData.g.attributes.color.needsUpdate=true};
// nerve wires: great-circle arcs to the exit point, in front of the sensors (human) or behind them (octopus)
const wires=(rad,n)=>{const g=new THREE.Group();C.add(g);const m=new THREE.MeshBasicMaterial({color:new THREE.Color(1.0,.5,.1)}),cv=[];
 const X=V(0,1,0).cross(D).normalize(),Y=D.clone().cross(X);for(let i=0;i<n;i++){const a=i/n*6.283+rnd()*.15,ax=X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Y,Math.sin(a));const pts=[];for(let k=0;k<=16;k++){const th=1.25*(1-k/16)+(rad<1?.17:.03),w=ax.clone().applyAxisAngle(D,.25*Math.sin(k*.4+i));const v=D.clone().multiplyScalar(Math.cos(th)).addScaledVector(w,Math.sin(th));if(v.z<.0)pts.push(v.multiplyScalar(R*rad))}
  if(pts.length<4)continue;if(rad>1)pts.push(D.clone().multiplyScalar(R*1.12));const c=new THREE.CatmullRomCurve3(pts);cv.push(c);mesh(g,new THREE.TubeGeometry(c,24,.014,6),m)}
 const np=cv.length*5,pp=ctx.glowPoints(np,.16);g.add(pp);for(let i=0;i<np;i++)pp.userData.col.set([1.5,.9,.3],i*3);
 g.userData.run=t=>{cv.forEach((c,i)=>{for(let j=0;j<5;j++){const v=c.getPoint((t*.55+j/5+i*.137)%1);pp.userData.pos.set([v.x,v.y,v.z],(i*5+j)*3)}});pp.userData.g.attributes.position.needsUpdate=true};return g};
const wH=wires(.91,26),wO=wires(1.07,44);
const nerve=new THREE.Group();C.add(nerve);for(let i=0;i<9;i++){const a=i/9*6.283,o=i?V(0,Math.cos(a)*.14,Math.sin(a)*.14):V(0,0,0);mesh(nerve,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([D.clone().multiplyScalar(R*.99).add(o),D.clone().multiplyScalar(R*1.35).add(o),V(3.4,-.5,-1.7).add(o),V(5.5,-.3,-1.9).add(o)]),30,.085,10),mat(0xe0a040,{emissive:0x4a2a06}))}
const spot=new THREE.Group();C.add(spot);spot.position.copy(D).multiplyScalar(R*.885);spot.quaternion.setFromUnitVectors(V(0,0,1),D.clone().negate());mesh(spot,new THREE.CircleGeometry(.33,48),new THREE.MeshBasicMaterial({color:0}));
const ring=mesh(spot,new THREE.TorusGeometry(.35,.022,10,64),glow(0xff2d6a,.9));
// ---- arm holding a lemon
const A=grp(),skin=mat(0xd99a72,{emissive:0x2a160c});
const limb=(g,a,b,r,m=skin)=>{const d=b.clone().sub(a),o=mesh(g,new THREE.CapsuleGeometry(r,d.length(),8,16),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o};
limb(A,V(1.3,-5.2,4),V(.3,-1.55,.3),.42,mat(0x2f6bff,{emissive:0x0a1f5a}));limb(A,V(.34,-1.7,.5),V(.1,-1.05,.05),.3);mesh(A,new THREE.SphereGeometry(.52,24,24),skin,.02,-.85,-.05).scale.set(1.05,.7,.8);
[[-.5,-.72,-.62,-.05],[-.25,-.6,-.4,.12],[.3,-.6,.42,.12],[.52,-.72,.64,-.05]].forEach(([x,y,x2,y2])=>{limb(A,V(x,y,.25),V(x2,y2,.38),.12)});
const lemon=new THREE.Group();A.add(lemon);const lemM=mat(0xffd21f,{emissive:0x4a3500,roughness:.45});{const g=new THREE.SphereGeometry(.56,48,32),P=g.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i)/.56,k=Math.pow(Math.abs(y),9);P.setY(i,P.getY(i)*(1.12+.25*k));P.setX(i,P.getX(i)*(1+.012*Math.sin(i*7.3)))}g.computeVertexNormals();mesh(lemon,g,lemM)}
lemon.rotation.z=1.25;
// ---- blind spot test card: fixed cross and dot
const T=grp();const crossM=glow(0xffffff,.8);mesh(T,new THREE.BoxGeometry(.62,.15,.05),crossM,-1.55,0,0);mesh(T,new THREE.BoxGeometry(.15,.62,.05),crossM,-1.55,0,0);
const dotM=mesh(T,new THREE.CircleGeometry(.3,48),new THREE.MeshBasicMaterial({color:0xff3b4e}),1.55,0,0);
const NG=1500,gp=ctx.glowPoints(NG,.09),gb=[];T.add(gp);for(let i=0;i<NG;i++){gb.push([(rnd()-.5)*14,(rnd()-.5)*22,rnd()*6]);gp.userData.col.set([.05,.09,.24],i*3)}
// ---- octopus
const O=grp(),ocM=mat(0xe0523a,{emissive:0x4a0f14,roughness:.4}),ocL=mat(0xffa27a,{emissive:0x4a1c10});
const mantle=mesh(O,new THREE.SphereGeometry(1.1,48,48),ocM,0,1.25,-.25);mesh(O,new THREE.SphereGeometry(.82,40,40),ocM,0,.25,.05);
const spotsO=[];for(let i=0;i<26;i++){const u=.1+rnd()*.85,a=rnd()*6.283,s=Math.sqrt(1-u*u);const o=mesh(mantle,new THREE.SphereGeometry(.06+rnd()*.07,10,10),ocL,Math.cos(a)*s*1.06,u*1.06,Math.sin(a)*s*1.06);spotsO.push(o)}
const ocEyes=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s*.56,.55,.6);O.add(g);mesh(g,new THREE.SphereGeometry(.34,32,32),mat(0xc9963a,{emissive:0x2a1a04}));const pu=mesh(g,new THREE.SphereGeometry(.2,24,24),new THREE.MeshBasicMaterial({color:0x050208}),0,0,.24);pu.scale.set(1.15,.38,.8);mesh(g,new THREE.SphereGeometry(.045,10,10),glow(0xffffff,1.2),-.1,.13,.34);g.userData.pu=pu;return g});
const NS=30,arms=new THREE.InstancedMesh(new THREE.SphereGeometry(1,16,12),ocM,8*NS),suck=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),ocL,8*NS);O.add(arms,suck);arms.frustumCulled=suck.frustumCulled=false;
const swim=t=>{for(let a=0;a<8;a++){const th=a/8*6.283+.39;let p=V(Math.cos(th)*.5,-.15,Math.sin(th)*.5);for(let k=0;k<NS;k++){const u=k/NS,bend=-1.0+1.5*u+.75*u*Math.sin(t*2.4-k*.22+a*1.3),sw=th+.55*u*Math.sin(t*1.7-k*.15+a*2);
  p=p.clone().add(V(Math.cos(sw)*Math.cos(bend),Math.sin(bend),Math.sin(sw)*Math.cos(bend)).multiplyScalar(.1));const r=.26*(1-u)+.035;dot.rotation.set(0,0,0);dot.position.copy(p);dot.scale.setScalar(r);dot.updateMatrix();arms.setMatrixAt(a*NS+k,dot.matrix);
  dot.position.copy(p).add(V(-Math.cos(sw)*Math.sin(-bend)*r*.2,-r*.72,r*.55));dot.scale.setScalar(r*.42);dot.updateMatrix();suck.setMatrixAt(a*NS+k,dot.matrix)}}arms.instanceMatrix.needsUpdate=suck.instanceMatrix.needsUpdate=true;
 mantle.scale.set(1+.05*Math.sin(t*3),1.2-.06*Math.sin(t*3),1)};
const NW=900,bub=ctx.glowPoints(NW,.13),bbs=[];scene.add(bub);for(let i=0;i<NW;i++){bbs.push([(rnd()-.5)*14,rnd()*16,(rnd()-.5)*12-1,.4+rnd()]);const b=.15+rnd()*.5;bub.userData.col.set([b*.2,b*.7,b],i*3)}
const sea=mesh(scene,new THREE.PlaneGeometry(60,60),new THREE.MeshBasicMaterial({map:canvasTex(64,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#0b5c86');q.addColorStop(.5,'#06304f');q.addColorStop(1,'#020a1c');g.fillStyle=q;g.fillRect(0,0,w,h)})}),0,0,-14);
const warp=ctx.streaks(260);
const all=[L,H,TM,E1,E2,C,A,T,O,bub,sea,warp];const show=(...g)=>all.forEach(o=>o.visible=g.includes(o));
const eyeMode=oct=>{shell.visible=senH.visible=wH.visible=spot.visible=!oct;senO.visible=wO.visible=oct};
const HP=V(0,.55,0);
return (t,shot,p)=>{
 camera.fov=42;ctx.bloom.strength={hook:.28,size:.25,fill:.28,exit:.3,test:.12,octopus:.3,tease:.5,nerve:.45,wiring:.6}[shot]??.8;st.rotation.y=t*.01;st.visible=!['hook','size','fill','exit','octopus','test'].includes(shot);
 crowns.forEach((c,i)=>c.rotation.z=Math.sin(t*2+i)*.06);
 birds.forEach((b,i)=>{b.position.set(((t*1.1+i*1.7)%16)-8,4.2+Math.sin(i*2.1)*.8+Math.sin(t+i)*.15,-7);b.userData.w.forEach((w,k)=>w.rotation.z=(k?1:-1)*Math.sin(t*9+i)*.6)});
 lens.scale.set(.42,1+Math.sin(t*3)*.03,1);
 [E1,E2].forEach(E=>{E.scale.setScalar(1);E.position.set(0,0,0);E.userData.ball.rotation.set(0,0,0);E.userData.pu.scale.setScalar(1)});
 if(shot=='hook'){show(L,H);const q=eOut(cl(p/.35)),h=back(cl((t-.1)/.35));setHole(t,1.45*Math.max(.01,h)+.05*Math.sin(t*6),HP,1.6);
  const sh=(1-q)*.3+.03;camera.position.copy(lerpV(V(1.5,1.6,20),V(0,.3,10.2),q)).add(V(Math.sin(t*61)*sh*.5,Math.cos(t*47)*sh*.5,-1.6*p));ctx.look=V(0,.1,0);ctx.roll=(1-q)*.2}
 else if(shot=='tease'){show(E1);E1.userData.open(blink(t,1.5,.2));E1.userData.ball.rotation.set(Math.sin(t*2.3)*.1,Math.sin(t*3.1)*.28*(1-p),0);E1.userData.pu.scale.setScalar(1+.25*Math.sin(t*2));
  camera.position.copy(lerpV(V(-2,.6,14),V(0,-.1,8.4),eOut(p)));ctx.look=V(0,-.35,0);ctx.roll=.1*(1-p)}
 else if(shot=='nerve'){show(C);eyeMode(false);C.position.set(-.1,0,0);lit(senH,t);wH.userData.run(t);ring.scale.setScalar(1+.1*Math.sin(t*8));
  const q=ease(cl((p-.15)/.6));camera.position.copy(lerpV(V(-2.5,1.9,13),V(-1.5,.5,5.6),q));ctx.look=lerpV(V(.3,-.5,0),V(1.35,-.5,-1),q);ctx.roll=-.05+p*.1}
 else if(shot=='size'){show(L,A,H);const q=eOut(cl(p/.3));A.position.set(.1*Math.sin(t*1.5),.45-(1-q)*3+.05*Math.sin(t*2.2),0);lemon.rotation.y=t*.8;
  const c=ease(cl((p-.45)/.25));lemon.visible=c<.97;setHole(t,.98,lerpV(V(4.4,1.6,1.0),V(A.position.x,A.position.y+.02,.9),c));H.visible=p>.4;camera.position.set(-.5+p*.8,.5,9.6-p*1.3);ctx.look=V(.05,-.05,0)}
 else if(shot=='cta'){show(E1,E2);const k=ease(cl((p-.2)/.2));[[E1,-1],[E2,1]].forEach(([E,s])=>{E.scale.setScalar(.62);E.position.set(s*1.42,2+Math.sin(t*1.6)*.06,0);E.userData.ball.rotation.set(.12+.36*k,Math.sin(t*2)*.3*(1-k)-s*.14*k,0);E.userData.open(blink(t,1.7,.5))});
  camera.position.set(Math.sin(t*.4)*1.2,.4,16.5-p*.8);ctx.look=V(0,-.55,0)}
 else if(shot=='test'){show(T);T.position.set(0,.6,0);camera.position.set(0,0,10);ctx.look=V(0,0,0);const q=back(cl(p/.07));T.children.slice(0,3).forEach(o=>o.scale.setScalar(q));
  for(let i=0;i<NG;i++){const [x,y,s]=gb[i];gp.userData.pos.set([x+Math.sin(t*.8+s)*.25,((y+t*.5+11)%22+22)%22-11,-2],i*3)}gp.userData.g.attributes.position.needsUpdate=true}
 else if(shot=='fill'){show(L,H,TM);const S=1.45,a=cl((p-.84)/.12);setHole(t,S*(1-a*.999),HP,1);H.visible=a<.9;TM.position.copy(HP);TM.position.z=.06;TM.scale.setScalar(S);TM.material.opacity=1-a;
  tiles.forEach((o,i)=>{const q=ease(cl((p-.22-o.d*.38)/.2)),far=2.6,cx=Math.cos(o.a+(1-q)*1.4),sy=Math.sin(o.a+(1-q)*1.4);dot.position.set(cx*far*(1-q)+o.x*q,sy*far*(1-q)+o.y*q,(1-q)*1.2+.001*i/tiles.length);dot.rotation.set((1-q)*o.s,(1-q)*o.s,Math.PI/6);dot.scale.setScalar(q<.001?0:Math.min(1,q*3));dot.updateMatrix();TM.setMatrixAt(i,dot.matrix)});TM.instanceMatrix.needsUpdate=true;
  const b=-.28+p*.5;camera.position.set(Math.sin(b)*10,.6,Math.cos(b)*10-p);ctx.look=V(0,.1,0)}
 else if(shot=='octopus'||shot=='wiring'){bubbles(t);
  if(shot=='octopus'){show(O,bub,sea);swim(t);O.position.set(0,.35+Math.sin(t*2)*.12,0);O.rotation.set(0,Math.sin(t*1.2)*.25,Math.sin(t*1.5)*.06);ocEyes.forEach(e=>{e.userData.pu.position.x=Math.sin(t*2.4)*.07});
   const q=eOut(cl(p/.5));camera.position.copy(lerpV(V(3,-1,15),V(0,.5,11),q)).add(V(0,0,-p));ctx.look=V(0,.1,0);ctx.roll=(1-q)*.15}
  else{show(C,bub);eyeMode(true);C.position.set(-.1,.2,0);lit(senO,t);wO.userData.run(t);const a=-.45+p*1.5;camera.position.set(Math.sin(a)*10,1.3,Math.cos(a)*10);ctx.look=V(.35,-.35,-.4)}}
 else{ // exit: the landscape hole swallows the camera
  show(L,H,warp);const q=eIn(cl(p/.85));setHole(t,1.45+.6*p,HP,2+2*p);camera.position.copy(lerpV(V(0,.3,10),V(HP.x,HP.y,.5),q));ctx.look=lerpV(V(0,.1,0),V(HP.x,HP.y,-1),ease(p));ctx.roll=p*p*.9;camera.fov=42+38*q;
  warp.visible=p>.6;warp.position.copy(camera.position);warp.userData.update(t,30+60*p,1+5*p)}
 camera.updateProjectionMatrix();
};
function bubbles(t){for(let i=0;i<NW;i++){const b=bbs[i];bub.userData.pos.set([b[0]+Math.sin(t*1.5+i)*.15,(b[1]+t*b[3])%16-8,b[2]],i*3)}bub.userData.g.attributes.position.needsUpdate=true}
}
