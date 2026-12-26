// Your eyes see upside down: front-facing eyes, a cutaway eyeball with real ray crossing, a point-cloud brain and flip goggles
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV,mat,glow}=ctx;
const st=ctx.stars(2500);scene.add(camera);
scene.add(new THREE.AmbientLight(0x6070a0,.9));
const key=new THREE.DirectionalLight(0xfff0dd,1.7);key.position.set(-5,7,9);scene.add(key);
const rim=new THREE.DirectionalLight(0x5a7bff,1.4);rim.position.set(6,3,-6);scene.add(rim);
const mesh=(g,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
const stick=(g,m,r=.05)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,10),m);g.add(o);o.userData.set=(a,b)=>{const d=b.clone().sub(a);o.position.copy(a).addScaledVector(d,.5);o.scale.y=d.length();o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())};return o};
// ---- the little world (tree, house, sun), centred on y=0, about 3 tall
const leafM=[new THREE.MeshStandardMaterial({color:0x1c8a3c,emissive:0x052a10,roughness:.7}),new THREE.MeshStandardMaterial({color:0x2fa850,emissive:0x083816,roughness:.7})];
const barkM=mat(0x8a5230,{emissive:0x2a1408}),wallM=mat(0xc9b79c,{emissive:0x2a2218}),roofM=mat(0xd8322f,{emissive:0x4a0a0a}),grassM=mat(0x1f7a45,{emissive:0x07301a}),winM=glow(0xffc040,1.5),sunM=glow(0xffc53a,1.5);
const leaves=[];
function tree(g,x,z=0,s=1){const T=new THREE.Group();T.position.set(x,-1.4,z);T.scale.setScalar(s);g.add(T);
 mesh(T,new THREE.CylinderGeometry(.11,.19,1.3,12),barkM,0,.65,0);const c=new THREE.Group();c.position.y=1.3;T.add(c);
 [[0,.75,0,.62],[-.5,.3,.05,.5],[.5,.32,0,.5],[0,.25,.3,.5],[-.25,.95,.1,.42],[.32,.85,.15,.4]].forEach((b,i)=>mesh(c,new THREE.IcosahedronGeometry(b[3],2),leafM[i%2],b[0],b[1],b[2]));leaves.push(c);return T}
function world(){const g=new THREE.Group();scene.add(g);mesh(g,new THREE.CylinderGeometry(1.75,1.55,.2,48),grassM,0,-1.5,0);
 tree(g,-.55,0,1.15);const h=new THREE.Group();h.position.set(.85,-1.4,.1);g.add(h);
 mesh(h,new THREE.BoxGeometry(.95,.75,.8),wallM,0,.38,0);const r=mesh(h,new THREE.ConeGeometry(.82,.6,4),roofM,0,1.05,0);r.rotation.y=Math.PI/4;
 mesh(h,new THREE.BoxGeometry(.2,.24,.04),winM,-.24,.45,.41);mesh(h,new THREE.BoxGeometry(.2,.24,.04),winM,.24,.45,.41);
 mesh(g,new THREE.SphereGeometry(.24,24,24),sunM,1.05,1.25,0);return g}
const W=world(),I=world();
// ---- front-facing eye
const irisTex=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');const gr=g.createRadialGradient(256,256,90,256,256,256);
 gr.addColorStop(0,'#ffb648');gr.addColorStop(.3,'#1fb6c9');gr.addColorStop(.8,'#0d5fae');gr.addColorStop(1,'#03142e');g.fillStyle=gr;g.fillRect(0,0,512,512);
 for(let i=0;i<420;i++){const a=rnd()*6.283,r0=100+rnd()*50,r1=170+rnd()*75;g.strokeStyle=rnd()<.6?'rgba(170,245,255,.35)':'rgba(0,20,60,.45)';g.lineWidth=1+rnd()*2.5;g.beginPath();g.moveTo(256+Math.cos(a)*r0,256+Math.sin(a)*r0);g.lineTo(256+Math.cos(a+.05)*r1,256+Math.sin(a+.05)*r1);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
function frontEye(){const g=new THREE.Group(),ball=new THREE.Group();scene.add(g);g.add(ball);
 mesh(ball,new THREE.SphereGeometry(2,64,64),mat(0xa9afc0,{roughness:.35}));
 mesh(ball,new THREE.CircleGeometry(1.25,64),new THREE.MeshBasicMaterial({map:irisTex}),0,0,1.99);
 mesh(ball,new THREE.CircleGeometry(.68,64),new THREE.MeshBasicMaterial({color:0x000006}),0,0,2.0);
 const rg=mesh(ball,new THREE.TorusGeometry(.69,.02,8,80),glow(0xffb648,1.5),0,0,2.01);
 const hl=mesh(ball,new THREE.CircleGeometry(.13,24),new THREE.MeshBasicMaterial({color:0xffffff}),-.62,.66,2.03);
 const lidM=mat(0x4b2a6b,{roughness:.6,side:THREE.DoubleSide}),lids=[1,-1].map(s=>{const l=mesh(g,new THREE.SphereGeometry(2.14,48,24,0,6.2832,0,Math.PI/2),lidM);l.userData.s=s;return l});
 g.userData={ball,hl,rg,open:o=>lids.forEach(l=>{const s=l.userData.s;l.rotation.x=s>0?Math.PI/2*(1-o)-.62*o:Math.PI+(-Math.PI/2*(1-o)+.62*o)})};return g}
const E1=frontEye(),E2=frontEye();
// lids: a hemisphere tilted back opens the eye, tilted forward closes it
[E1,E2].forEach(E=>{E.userData.open=o=>{E.children.filter(c=>c.userData.s).forEach(l=>{const s=l.userData.s;l.rotation.x=(s>0?0:Math.PI)-s*.72*o+s*.02})}});
const blink=(t,per=2.3,off=0)=>{const k=((t+off)%per)/.22;return k<1?1-Math.sin(Math.PI*k):1};
// ---- cutaway eye (light enters from -x, open side faces the camera)
const R=1.7,C=new THREE.Group();scene.add(C);
const half=(r,m)=>mesh(C,new THREE.SphereGeometry(r,64,48,Math.PI,Math.PI),m);
half(R,mat(0x9aa2b8,{side:THREE.FrontSide}));half(R*.955,new THREE.MeshStandardMaterial({color:0xb0341f,emissive:0x3a0a08,roughness:.75,side:THREE.BackSide}));
mesh(C,new THREE.TorusGeometry(R*.978,.045,12,120),mat(0xd5d9e8,{emissive:0x33364a}));
const lensM=new THREE.MeshStandardMaterial({color:0x66e0ff,emissive:0x1a90c0,transparent:true,opacity:.55,roughness:.1,depthWrite:false});
const lens=mesh(C,new THREE.SphereGeometry(.55,40,40),lensM,-R*.66,0,0);lens.scale.set(.42,1,1);
const ir=mesh(C,new THREE.TorusGeometry(.72,.11,16,60),mat(0x1f8fd8,{emissive:0x0a3a70}),-R*.8,0,0);ir.rotation.y=Math.PI/2;
const cornea=mesh(C,new THREE.SphereGeometry(.95,40,24,0,6.283,0,1.15),new THREE.MeshStandardMaterial({color:0x9fdcff,emissive:0x123a55,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}),-R*.66,0,0);cornea.rotation.z=Math.PI/2;
const nerve=mesh(C,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(R*.95,-.3,-.2),V(2.4,-.4,-.3),V(3.2,.1,-.4),V(4.2,.5,-.4)]),40,.2,14),mat(0xe0a040,{emissive:0x4a2a06}));
// ---- light rays: tree top (gold) and ground (cyan), three rays each through the lens
const CX=1.45,WX=-2.75,rays=new THREE.Group();scene.add(rays);
const srcs=[{c:0xffc23a,a:V(-3.15,1.1,.3)},{c:0x35d8ff,a:V(-2.9,-1.35,.4)}],LX=CX-R*.66,segsR=[];
srcs.forEach(s=>{const k=(CX+R*.62-LX)/(LX-s.a.x);const b=V(CX+R*.62,-s.a.y*k,-s.a.z*k);
 [-.4,0,.4].forEach(o=>{const m=V(LX,o,0),mt=new THREE.MeshBasicMaterial({color:new THREE.Color(s.c).multiplyScalar(1.1),transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false});
  segsR.push({a:s.a,m,b,s1:stick(rays,mt,.02),s2:stick(rays,mt,.02),c:new THREE.Color(s.c)})})});
const NPH=20,ph=ctx.glowPoints(segsR.length*NPH,.2);rays.add(ph);segsR.forEach((r,i)=>{for(let j=0;j<NPH;j++)ph.userData.col.set([r.c.r*1.6,r.c.g*1.6,r.c.b*1.6],(i*NPH+j)*3)});
const setRays=(q,t)=>{segsR.forEach((r,i)=>{const q1=cl(q/.55),q2=cl((q-.55)/.45);r.s1.visible=q1>.01;r.s2.visible=q2>.01;if(q1>.01)r.s1.userData.set(r.a,lerpV(r.a,r.m,q1));if(q2>.01)r.s2.userData.set(r.m,lerpV(r.m,r.b,q2));
  for(let j=0;j<NPH;j++){const u=((j/NPH+t*.55)%1)*q,v=u<.55?lerpV(r.a,r.m,u/.55):lerpV(r.m,r.b,(u-.55)/.45);ph.userData.pos.set([v.x,v.y,v.z],(i*NPH+j)*3)}});ph.userData.g.attributes.position.needsUpdate=true};
// ---- brain: folded point cloud over a dark core
const B=new THREE.Group();scene.add(B);const NB=9000,bp=ctx.glowPoints(NB,.06);B.add(bp);const bb=[];
const fold=(x,y,z,s)=>Math.min(1,1.5*Math.abs(Math.sin(6*x+2.4*Math.sin(4.2*y+s)+2.2*Math.sin(3.6*z))*.6+Math.sin(6.5*z+2.6*Math.sin(3.8*x-y*3)+s)*.6));
const coreM=mat(0x7a3050,{emissive:0x1c0714}),brM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,emissive:0x1a0612});
[-1,1].forEach(s=>{const g=new THREE.SphereGeometry(1,200,140),P=g.attributes.position,cc=[];for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=Math.sqrt(fold(x,y,z,s)),r=.9+.13*k;P.setXYZ(i,x*.78*r,y*.9*r,z*1.23*r);cc.push(.16+.55*k,.03+.2*k,.09+.27*k)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));g.computeVertexNormals();mesh(B,g,brM,s*.5,0,0)});
mesh(B,new THREE.SphereGeometry(.5,24,24),coreM,0,-.72,-.72).scale.set(1.2,.7,.8);mesh(B,new THREE.CapsuleGeometry(.17,.7,8,16),mat(0xb0607a,{emissive:0x30101c}),0,-1.15,-.35);
for(let i=0;i<NB;i++){const s=i%2?1:-1,u=rnd()*2-1,a=rnd()*6.283,q=Math.sqrt(1-u*u),x=Math.cos(a)*q,y=u,z=Math.sin(a)*q;
 const f=fold(x,y,z,s),r=.915+.13*Math.sqrt(f);
 bp.userData.pos.set([s*.5+x*.78*r,y*.9*r,z*1.23*r],i*3);const b=.02+.3*Math.pow(f,3);bb.push([b,z,y])}
const pulse=(t,back=1)=>{const c=bp.userData.col;for(let i=0;i<NB;i++){const [b,z,y]=bb[i];const w=Math.pow(.5+.5*Math.sin(z*3.2-t*5+y),8);c[i*3]=b*(1+w*.3);c[i*3+1]=b*(.36+w*1.1);c[i*3+2]=b*(.62+w*1.5)}bp.userData.g.attributes.color.needsUpdate=true};
const up=ctx.arrow(new THREE.Color(.35,1.5,.6));
// ---- goggle frame fixed to the camera
const G=new THREE.Group();camera.add(G);G.position.z=-1;{const s=new THREE.Shape();s.moveTo(-1,-1);s.lineTo(1,-1);s.lineTo(1,1);s.lineTo(-1,1);s.closePath();
 const pts=[];for(let i=0;i<80;i++){const a=i/80*6.2832,c=Math.cos(a),n=Math.sin(a);pts.push(new THREE.Vector2(Math.sign(c)*Math.pow(Math.abs(c),.6)*.192,.075+Math.sign(n)*Math.pow(Math.abs(n),.6)*.17))}
 s.holes.push(new THREE.Path(pts));mesh(G,new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:0x07040e}));
 const cv=new THREE.CatmullRomCurve3(pts.map(q=>V(q.x,q.y,.005)),true);mesh(G,new THREE.TubeGeometry(cv,160,.006,8,true),glow(0xff7a20,.55))}
// ---- scrolling street: used by the goggles view and the bike ride
const S=new THREE.Group();scene.add(S);mesh(S,new THREE.BoxGeometry(60,.1,9),mat(0x1c5c3a,{emissive:0x05200f}),0,-1.46,-2);mesh(S,new THREE.BoxGeometry(60,.04,1.9),mat(0x2a2c44,{emissive:0x0a0b18}),0,-1.39,.4);
const dashes=[];for(let i=0;i<16;i++)dashes.push(mesh(S,new THREE.BoxGeometry(.8,.02,.09),glow(0xffd36a,1.1),i*1.8,-1.36,.4));
const props=[];for(let i=0;i<9;i++)props.push(tree(S,i*2.6,-2.2-(i%3)*1.1,.95+rnd()*.5));
for(let i=0;i<3;i++){const h=new THREE.Group();S.add(h);h.position.set(0,-1.4,-1.5);h.scale.setScalar(1.5);h.userData.x=i*7.8+3.9;mesh(h,new THREE.BoxGeometry(.95,.75,.8),wallM,0,.38,0);const f=mesh(h,new THREE.ConeGeometry(.82,.6,4),roofM,0,1.05,0);f.rotation.y=Math.PI/4;[-.24,.24].forEach(x=>mesh(h,new THREE.BoxGeometry(.2,.24,.04),winM,x,.45,.41));props.push(h)}
const sunS=mesh(S,new THREE.SphereGeometry(.55,32,32),sunM,1.6,3.3,-7);
const scroll=d=>{dashes.forEach((o,i)=>o.position.x=((i*1.8-d)%28.8+28.8)%28.8-14.4);props.forEach((o,i)=>o.position.x=(((o.userData.x??i*2.6)-d)%23.4+23.4)%23.4-11.7)};
// ---- cyclist with goggles
const K=new THREE.Group();scene.add(K);const tyre=mat(0xe8ecff,{emissive:0x3a3f66}),frM=mat(0xff3b5c,{emissive:0x5a0a18}),skin=mat(0xe0a37c,{emissive:0x2a160c}),shirt=mat(0x2f9bff,{emissive:0x0a2f66}),pants=mat(0x5a4bd0,{emissive:0x17104a});
const wheels=[-.8,.8].map(x=>{const w=new THREE.Group();w.position.set(x,-.82,0);K.add(w);mesh(w,new THREE.TorusGeometry(.52,.05,10,48),tyre);for(let i=0;i<4;i++){const s=mesh(w,new THREE.CylinderGeometry(.012,.012,1.02,6),tyre);s.rotation.z=i*Math.PI/4}return w});
[[V(-.8,-.82,0),V(-.1,-.82,0)],[V(-.8,-.82,0),V(-.3,-.12,0)],[V(-.1,-.82,0),V(-.3,-.05,0)],[V(-.1,-.82,0),V(.55,-.15,0)],[V(-.3,-.12,0),V(.55,-.15,0)],[V(.8,-.82,0),V(.5,.18,0)],[V(.5,.18,-.25),V(.5,.18,.25)]].forEach(l=>stick(K,frM,.045).userData.set(...l));
mesh(K,new THREE.BoxGeometry(.4,.08,.22),pants,-.3,.0,0);stick(K,shirt,.22).userData.set(V(-.25,.15,0),V(.0,.85,0));mesh(K,new THREE.SphereGeometry(.22,20,20),shirt,0,.85,0);
const head=new THREE.Group();head.position.set(.1,1.32,0);K.add(head);mesh(head,new THREE.SphereGeometry(.31,32,32),skin);mesh(head,new THREE.SphereGeometry(.335,32,20,0,6.283,0,1.25),frM,0,.03,0);
mesh(head,new THREE.BoxGeometry(.24,.22,.5),mat(0x6a6f88),.26,.02,0);mesh(head,new THREE.BoxGeometry(.03,.16,.42),glow(0xff7a20,.9),.39,.02,0);mesh(head,new THREE.TorusGeometry(.315,.035,8,40),mat(0x15101f)).rotation.x=Math.PI/2;
[-1,1].forEach(s=>stick(K,skin,.06).userData.set(V(.02,.75,s*.22),V(.5,.22,s*.22)));
const legs=[-1,1].map(s=>({s,u:stick(K,pants,.1),l:stick(K,pants,.075),f:mesh(K,new THREE.BoxGeometry(.24,.08,.12),tyre),k:mesh(K,new THREE.SphereGeometry(.1,12,12),pants)}));
const ride=d=>{wheels.forEach(w=>w.rotation.z=-d/.52);legs.forEach(L=>{const a=-d*1.3+(L.s>0?0:Math.PI),h=V(-.26,.05,L.s*.14),f=V(-.1+Math.cos(a)*.2,-.8+Math.sin(a)*.2,L.s*.14);
 const m=h.clone().add(f).multiplyScalar(.5),dv=f.clone().sub(h),len=dv.length(),bend=Math.sqrt(Math.max(.01,.56*.56-len*len/4));const kn=m.add(V(-dv.y,dv.x,0).normalize().multiplyScalar(bend));
 L.u.userData.set(h,kn);L.l.userData.set(kn,f);L.k.position.copy(kn);L.f.position.copy(f).add(V(.05,-.04,0))})};
const warp=ctx.streaks(260);
const all=[W,I,E1,E2,C,rays,B,up,G,S,K,warp];const show=(...g)=>all.forEach(o=>o.visible=g.includes(o));
const place=(g,pos,s,rz=0,ry=0)=>{g.position.copy(pos);g.scale.setScalar(s);g.rotation.set(0,ry,rz)};
const YAW=-.55; // the world and its image both turn a little toward the camera
const IMG=V(CX+R*.4,.0,.1);
return (t,shot,p)=>{
 leaves.forEach((l,i)=>l.rotation.z=Math.sin(t*2+i)*.05);camera.fov=42;C.position.set(CX,0,0);C.rotation.set(0,0,0);C.scale.setScalar(1);nerve.visible=true;lens.scale.set(.42,1+Math.sin(t*3)*.03,1);st.rotation.y=t*.01;
 [E1,E2].forEach(E=>{E.userData.ball.rotation.set(0,0,0);E.userData.open(1);E.position.set(0,0,0);E.scale.setScalar(1)});
 if(shot=='hook'){show(E1,I);const q=eOut(cl(p/.35));
  E1.userData.open(eOut(cl(p/.12)));place(I,V(0,.02,2.12),.33,Math.PI+Math.sin(t*2.5)*.06,Math.sin(t*1.5)*.25);I.scale.z=.12;
  camera.position.copy(lerpV(V(1.5,1.2,17),V(0,-.35,7.6),q)).add(V(0,0,-1.5*p));ctx.look=V(0,-.35*q,1);ctx.roll=(1-q)*.35;const sh=(1-q)*.12;camera.position.x+=Math.sin(t*61)*sh}
 else if(shot=='tease'){show(B);pulse(t);B.position.set(0,.2,0);B.scale.setScalar(1.25);B.rotation.set(.12,.9+p*.7,0);camera.position.copy(lerpV(V(0,.6,13),V(0,.2,9.4),eOut(p)));ctx.look=V(0,-.35,0);ctx.roll=.05*(1-p)}
 else if(shot=='lens'){show(W,C,rays,I);place(W,V(WX,0,0),.92,0,.35);const q=cl((p-.08)/.6);setRays(ease(q),t);
  const a=-.38+p*.16;camera.position.set(Math.sin(a)*18.2,2.2,Math.cos(a)*18.2);ctx.look=V(-.35,-.9,0);
  const r=eOut(cl((p-.68)/.2));I.visible=r>.02;place(I,IMG,.42*Math.max(r,.01),Math.PI,YAW);I.scale.z*=.15;nerve.visible=false}
 else if(shot=='retina'){show(C,I,rays);setRays(1,t);place(I,IMG,.5+.02*Math.sin(t*5),Math.PI,YAW);I.scale.z*=.2;
  const q=eOut(cl(p/.6));camera.position.copy(lerpV(V(-3.4,1.4,11.5),V(-1.3,.7,7.2),q)).add(V(p*.5,0,0));ctx.look=lerpV(V(1.4,-.5,0),V(1.95,-.42,0),q);ctx.roll=-.04+p*.08}
 else if(shot=='cta'){show(E1,E2);[[E1,-1],[E2,1]].forEach(([E,s])=>{E.scale.setScalar(.62);E.position.set(s*1.42,2.0+Math.sin(t*1.6)*.06,0);const tap=ease(cl((p-.2)/.2));
   E.userData.ball.rotation.set(.12+.38*tap,-s*.05+Math.sin(t*1.3)*.22*(1-tap)+.12*tap,0);E.userData.open(blink(t,1.9,.4)*.95)});
  camera.position.set(Math.sin(t*.4)*1.2,.4,16.5-p*.8);ctx.look=V(0,-.55,0)}
 else if(shot=='goggles'){show(S,G);const d=t*1.1;scroll(d);const amp=.7+.3*Math.sin(t*1.7);
  // a dolly through an upside-down street, stumbling
  camera.fov=62;G.scale.setScalar(Math.tan(31*Math.PI/180)/Math.tan(21*Math.PI/180));camera.position.set(Math.sin(t*2.1)*.35,.5+Math.abs(Math.sin(t*3.4))*.22,8.6-p*2.2);ctx.look=V(Math.sin(t*1.4)*.9,.95+Math.sin(t*2.6)*.2,-2);ctx.roll=Math.PI+Math.sin(t*2.3)*.16*amp}
 else if(shot=='bike'){show(S,K);const d=t*4.2;scroll(d);ride(d);K.position.set(-.5+p*.6,0,.4);K.rotation.set(0,0,0);K.rotation.x=Math.sin(t*4)*.09*(1-p);
  const a=.55-p*.5;camera.position.set(Math.sin(a)*10,1.1,Math.cos(a)*10);ctx.look=V(.05,-.45,0);ctx.roll=Math.sin(t*3)*.03*(1-p)}
 else if(shot=='twist'){show(B,I,up);pulse(t);B.position.set(0,1.0,-.6);B.scale.setScalar(.82);B.rotation.set(.1,.7+t*.35,0);
  place(I,V(-.95,-1.05,.8),.44,Math.PI+Math.sin(t*2)*.05,Math.sin(t)*.3);const q=back(cl((p-.5)/.14));up.visible=p>.5;ctx.setArrow(up,V(1.05,-1.7,.8),V(0,1,0),Math.max(.05,1*q));up.scale.set(2,1,2);
  camera.position.copy(lerpV(V(1.2,.4,13.5),V(-.4,.1,11.2),ease(p)));ctx.look=V(0,-.75,0)}
 else{ // exit: normal upright street world, then roll over while diving into the pupil
  show(E1,W,warp);const q=eIn(cl(p/.8));place(W,V(0,.02,2.12),.33,0,Math.sin(t*1.5)*.25);W.scale.z=.12;
  camera.position.copy(lerpV(V(0,-.35,8.2),V(0,.02,2.6),q));ctx.look=V(0,-.35*(1-q),0);ctx.roll=Math.PI*ease(cl((p-.1)/.75));camera.fov=42+34*q;
  warp.visible=p>.55;warp.position.copy(camera.position);warp.userData.update(t,30+60*p,1+5*p)}
 camera.updateProjectionMatrix();
};}
