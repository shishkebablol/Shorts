// Saturn floats in water: a cosmic bathtub, a balance, a sink-or-float tank, then a gravitational collapse
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV}=ctx;
ctx.stars(3500);
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
// ---- Saturn ----
const pal=['#8f6f45','#c79a5c','#e0bd80','#b98549','#d8b070','#a87a45','#e6c893','#c08f55'];
const bandTex=tex(512,512,(g,w,h)=>{let y=0;while(y<h){const d=8+rnd()*30;g.fillStyle=pal[rnd()*8|0];g.fillRect(0,y,w,d+1);y+=d}
 g.globalAlpha=.22;for(let i=0;i<260;i++){g.fillStyle=rnd()<.5?'#fff0cc':'#6b4520';g.beginPath();g.ellipse(rnd()*w,rnd()*h,20+rnd()*60,1+rnd()*3,0,0,7);g.fill()}g.globalAlpha=1;
 g.filter='blur(3px)';g.drawImage(g.canvas,0,0)});
const ringTex=tex(512,4,(g,w,h)=>{for(let x=0;x<w;x++){const u=x/w;let a=u<.18?.25:u<.62?.95:u<.69?.04:u<.96?.7:.15;a*=.7+rnd()*.3;const b=150+rnd()*70|0;g.fillStyle=`rgba(${b},${b*.84|0},${b*.6|0},${a})`;g.fillRect(x,0,1,h)}});
function ringMesh(r0,r1){const g=new THREE.RingGeometry(r0,r1,160,1),p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++)uv.setXY(i,(Math.hypot(p.getX(i),p.getY(i))-r0)/(r1-r0),.5);
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:ringTex,transparent:true,side:THREE.DoubleSide,depthWrite:false,roughness:.9,emissive:0xffffff,emissiveMap:ringTex,emissiveIntensity:.18}));m.rotation.x=-Math.PI/2;return m}
const sat=new THREE.Group();scene.add(sat);
const body=new THREE.Mesh(new THREE.SphereGeometry(1.5,96,64),new THREE.MeshStandardMaterial({map:bandTex,roughness:.8,transparent:true}));body.scale.y=.91;sat.add(body);
const rings=ringMesh(1.85,3.4);sat.add(rings);
const NR=6000,rp=ctx.glowPoints(NR,.035),rA=[],rR=[];sat.add(rp);
for(let i=0;i<NR;i++){rA.push(rnd()*6.283);rR.push(1.9+rnd()*1.5);const b=.25+rnd()*.5;rp.userData.col.set([b,b*.8,b*.5],i*3)}
// ---- bathtub, water, duck ----
const tub=new THREE.Group();scene.add(tub);
const prof=[[0,-3.1],[2.6,-3.1],[3.5,-2.5],[4,-1],[4.25,.45],[4.55,.55],[4.55,.75],[4.2,.8],[3.95,.6],[3.7,-1],[3.2,-2.3],[2.4,-2.75],[0,-2.75]].map(a=>new THREE.Vector2(...a));
const shell=new THREE.Mesh(new THREE.LatheGeometry(prof,96),new THREE.MeshStandardMaterial({color:0xa9bccb,roughness:.25,metalness:.15,side:THREE.DoubleSide}));shell.scale.z=.85;tub.add(shell);
const brass=new THREE.MeshStandardMaterial({color:0xd99a3a,metalness:.7,roughness:.3,emissive:0x3a2000});
for(const [x,z] of [[-2.4,1.7],[2.4,1.7],[-2.4,-1.7],[2.4,-1.7]]){const f=new THREE.Mesh(new THREE.SphereGeometry(.42,24,24),brass);f.position.set(x,-3.35,z);f.scale.y=1.3;tub.add(f)}
const wg=new THREE.CircleGeometry(1,64,0,6.2832);
const wg2=new THREE.RingGeometry(.001,3.98,72,26);const wBase=wg2.attributes.position.array.slice();
const water=new THREE.Mesh(wg2,new THREE.MeshStandardMaterial({color:0x1583d8,transparent:true,opacity:.72,roughness:.15,metalness:.2,emissive:0x04386e,side:THREE.DoubleSide}));water.rotation.x=-Math.PI/2;water.scale.y=.85;water.position.y=.25;tub.add(water);
const waves=(t,a)=>{const p=wg2.attributes.position.array;for(let i=0;i<p.length;i+=3){const x=wBase[i],y=wBase[i+1],r=Math.hypot(x,y);p[i+2]=a*(.6*Math.sin(r*4-t*7)+.3*Math.sin(x*3+t*3)+.3*Math.sin(y*4-t*2.3))}wg2.attributes.position.needsUpdate=true;wg2.computeVertexNormals()};
const duck=new THREE.Group();tub.add(duck);{const y=ctx.mat(0xffb400,{emissive:0x4a2a00}),o=ctx.mat(0xff5a10,{emissive:0x401000}),k=ctx.mat(0x050505);
 const add=(r,m,x,yy,z,sx=1,sy=1,sz=1)=>{const q=new THREE.Mesh(new THREE.SphereGeometry(r,32,24),m);q.position.set(x,yy,z);q.scale.set(sx,sy,sz);duck.add(q)};
 add(.42,y,0,0,0,1.25,.8,1);add(.28,y,.3,.48,0);add(.13,o,.6,.45,0,1.3,.5,1);add(.16,y,-.5,.2,0,1.3,.9,1);add(.05,k,.5,.57,.17);add(.05,k,.5,.57,-.17)}
const NS=5000,spl=ctx.glowPoints(NS,.075),sv=[];scene.add(spl);
for(let i=0;i<NS;i++){const a=rnd()*6.283,o=1.3+rnd()*1.3;sv.push([Math.cos(a),Math.sin(a),o,1+rnd()*3.2,3+rnd()*6.5]);const b=.3+rnd()*.6;spl.userData.col.set([b*.35,b*.8,b*1.3],i*3)}
// ---- earths ----
const earthTex=tex(256,128,(g,w,h)=>{g.fillStyle='#1550b8';g.fillRect(0,0,w,h);for(let k=0;k<45;k++){g.fillStyle=rnd()<.75?'#37a04a':'#a89250';g.beginPath();g.ellipse(rnd()*w,h*.2+rnd()*h*.6,6+rnd()*18,4+rnd()*12,rnd()*3,0,7);g.fill()}g.fillStyle='#dfe8f5';g.fillRect(0,0,w,9);g.fillRect(0,h-9,w,9)});
const eMat=new THREE.MeshStandardMaterial({map:earthTex,roughness:.7,emissive:0x0a1c3a});
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),S1=V(1,1,1),hide=V(1e-4,1e-4,1e-4);
const inst=(n,r)=>{const m=new THREE.InstancedMesh(new THREE.SphereGeometry(r,16,12),eMat,n);m.frustumCulled=false;const rot=[];for(let i=0;i<n;i++)rot.push(new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd()*3,rnd()*6,rnd()*3)));m.userData.rot=rot;return m};
// balance: 95 earths piled on the right pan
const bal=new THREE.Group();scene.add(bal);const beam=new THREE.Group();bal.add(beam);beam.position.y=2.6;
const bx=(g,m,x,y,z,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
bx(new THREE.CylinderGeometry(.09,.14,6,20),brass,0,-.4,-.6,bal);bx(new THREE.CylinderGeometry(1.2,1.4,.3,40),brass,0,-3.5,-.6,bal);bx(new THREE.BoxGeometry(5,.16,.16),brass,0,0,-.6,beam);bx(new THREE.SphereGeometry(.24,24,24),brass,0,0,-.6,beam);
const pan=()=>{const g=new THREE.Group();bal.add(g);bx(new THREE.CylinderGeometry(1.35,1.05,.16,48),brass,0,-3.4,0,g);for(let k=0;k<3;k++){const a=k*2.094+.5,o=bx(new THREE.CylinderGeometry(.018,.018,3.45,6),brass,Math.cos(a)*.62,-1.68,Math.sin(a)*.62,g);o.quaternion.setFromUnitVectors(V(0,1,0),V(-Math.cos(a)*1.25,3.4,-Math.sin(a)*1.25).normalize())}return g};
const pL=pan(),pR=pan();const pile=inst(95,.2);pR.add(pile);const pp=[];
{let y=0,R=5;const layers=[];for(let l=0;pp.length<95;l++){const rad=1.1-l*.17;for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){const px=(x+(l%2)*.5)*.37,pz=(z+(l%2)*.5)*.37;if(Math.hypot(px,pz)<rad&&pp.length<95)pp.push([px,-3.1+l*.3,pz])}if(l>12)break}while(pp.length<95)pp.push([(rnd()-.5)*.8,-3+rnd()*1.5,(rnd()-.5)*.8])}
// volume: 764 earths pouring into a see-through Saturn
const NV=764,vol=inst(NV,.155);scene.add(vol);const vp=[];
{const s=.265;for(let x=-7;x<=7;x++)for(let y=-7;y<=7;y++)for(let z=-7;z<=7;z++){const q=[x*s+(y&1)*s/2,y*s,z*s+(y&1)*s/2],r=Math.hypot(...q);vp.push([r,...q])}vp.sort((a,b)=>a[0]-b[0]);vp.length=NV;vp.sort((a,b)=>a[2]-b[2])}
const vR=Math.max(...vp.map(v=>v[0]))+.17;
// ---- sink-or-float tank ----
const tank=new THREE.Group();scene.add(tank);
const tw=new THREE.Mesh(new THREE.BoxGeometry(5.4,4.6,2.6),new THREE.MeshStandardMaterial({color:0x1277d0,transparent:true,opacity:.34,emissive:0x05386c,roughness:.1,depthWrite:false}));tw.position.y=-1.3;tank.add(tw);
const eg=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(5.5,5.6,2.7)),new THREE.LineBasicMaterial({color:new THREE.Color(.5,1.2,1.7)}));eg.position.y=-.85;tank.add(eg);
const sg=new THREE.PlaneGeometry(5.4,2.6,50,20),sB=sg.attributes.position.array.slice();const surf=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({color:0x2c9cf0,transparent:true,opacity:.55,emissive:0x0a4a86,roughness:.1,side:THREE.DoubleSide}));surf.rotation.x=-Math.PI/2;surf.position.y=1;tank.add(surf);
const label=(s,c)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(512,128,(g,w,h)=>{g.font='900 84px M';g.textAlign='center';g.textBaseline='middle';g.lineWidth=18;g.strokeStyle='#000';g.strokeText(s,w/2,h/2);g.fillStyle=c;g.fillText(s,w/2,h/2)}),depthTest:false,transparent:true,color:0xa0a0a0}));o.scale.set(2.4,.6,1);o.renderOrder=5;tank.add(o);return o};
const cS=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.5,1.5),new THREE.MeshStandardMaterial({map:bandTex,roughness:.7,emissive:0x2a1a08}));tank.add(cS);
const cE=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.5,1.5),eMat);tank.add(cE);const lS=label('SATURN','#ffcf70'),lE=label('EARTH','#7fd0ff');
const NB=260,bub=ctx.glowPoints(NB,.12),bb=[];tank.add(bub);for(let i=0;i<NB;i++){bb.push([(rnd()-.5)*1.5,rnd(),(rnd()-.5)*1.5,1+rnd()*2]);bub.userData.col.set([.3,.7,1],i*3)}
// ---- gas Saturn + balloons; also reused for the shredding ----
const NG=16000,gas=ctx.glowPoints(NG,.1),gv=[];scene.add(gas);
for(let i=0;i<NG;i++){const ring=i>11000;if(ring){gv.push([1.9+rnd()*1.5,rnd()*6.283,(rnd()-.5)*.04,rnd()])}else{const u=rnd()*2-1,r=1.5*Math.cbrt(.35+.65*rnd());gv.push([r*Math.sqrt(1-u*u),rnd()*6.283,r*u*.91,rnd()])}
 const c=new THREE.Color(pal[Math.abs(Math.floor(gv[i][2]*9))%8]),b=ring?.5:.8+rnd()*.4;gas.userData.col.set([c.r*b,c.g*b,c.b*b],i*3)}
const balls=[];[0xff2d55,0x22b8ff,0xffc21a,0x9b5cff,0x3ddc84,0xff7a1a].forEach((c,i)=>{const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:c,roughness:.2,emissive:c,emissiveIntensity:.18});
 const b=new THREE.Mesh(new THREE.SphereGeometry(.5,32,24),m);b.scale.y=1.2;g.add(b);const k=new THREE.Mesh(new THREE.ConeGeometry(.1,.16,12),m);k.position.y=-.65;g.add(k);const s=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1.5,6),ctx.glow(0xffffff,.5));s.position.y=-1.45;g.add(s);scene.add(g);balls.push(g)});
// collapsed water ball
const NW=9000,wb=ctx.glowPoints(NW,.07),wv=[];scene.add(wb);for(let i=0;i<NW;i++){const a=rnd()*6.283,r=Math.sqrt(rnd())*3.8,u=rnd()*2-1,b=rnd()*6.283,q=Math.sqrt(1-u*u),R=1.15*Math.cbrt(rnd());wv.push([r,a,-rnd()*2.4,Math.cos(b)*q*R,u*R,Math.sin(b)*q*R,rnd()*.35]);const k=.25+rnd()*.5;wb.userData.col.set([k*.15,k*.6,k*1.3],i*3)}
const core=new THREE.Mesh(new THREE.SphereGeometry(1,48,48),new THREE.MeshStandardMaterial({color:0x1583d8,emissive:0x0a4aa0,roughness:.2}));scene.add(core);
const warp=ctx.streaks(260);
scene.add(new THREE.AmbientLight(0x42527a,.9));
const sun=new THREE.DirectionalLight(0xfff0d8,2.3);sun.position.set(-6,8,9);scene.add(sun);
const rim=new THREE.DirectionalLight(0x4f8cff,1.5);rim.position.set(7,2,-6);scene.add(rim);
const red=new THREE.PointLight(0xff2010,0,0,2);red.position.set(4,3,5);scene.add(red);
const all=[sat,tub,spl,bal,vol,tank,gas,wb,core,warp,...balls];
const show=(...g)=>all.forEach(o=>o.visible=g.includes(o));
const seg=n=>ctx.seg.find(s=>s.shot==n);
const HIT=.55;
return (t,shot,p)=>{
 const loc=t-seg(shot).start;
 for(let i=0;i<NR;i++){const a=rA[i]+t*1.6/Math.pow(rR[i],1.5);rp.userData.pos.set([Math.cos(a)*rR[i],0,Math.sin(a)*rR[i]],i*3)}rp.userData.g.attributes.position.needsUpdate=true;
 body.rotation.y=t*.5;sat.scale.setScalar(1);sat.rotation.set(.1,0,.32);sat.position.set(0,0,0);body.material.opacity=1;body.material.depthWrite=true;red.intensity=0;camera.fov=42;
 tub.scale.setScalar(1);tub.rotation.set(0,0,0);tub.position.set(0,0,0);duck.visible=true;
 const bob=()=>{sat.scale.setScalar(.92);sat.position.set(0,.55+Math.sin(t*2.6)*.16,0);sat.rotation.set(.12+Math.sin(t*1.9)*.06,0,.24+Math.sin(t*2.2)*.07);
  duck.position.set(2.75,.5+Math.sin(t*3.1+1)*.12,2.05);duck.rotation.set(0,-.5+Math.sin(t)*.3,Math.sin(t*2.7)*.13)};
 if(shot=='hook'){show(sat,tub,spl);bob();const q=cl(loc/HIT),s=loc-HIT;
  if(s<0)sat.position.y=7.5-(7.5-.5)*q*q;else sat.position.y=.55-Math.exp(-2.2*s)*Math.cos(s*7-1.57)*1.1+Math.sin(t*2.6)*.1;
  waves(t,.05+(s>0?.3*Math.exp(-1.3*s):0));spl.visible=s>0&&s<1.9;
  if(spl.visible){for(let i=0;i<NS;i++){const v=sv[i],r=v[2]+v[3]*s;spl.userData.pos.set([v[0]*r,.3+v[4]*s-4.6*s*s,v[1]*r*.85],i*3)}spl.userData.g.attributes.position.needsUpdate=true;spl.material.opacity=cl((1.9-s)/.7)}
  const c=eOut(cl(loc/.9));camera.position.copy(lerpV(V(0,15,42),V(1.5,8.5,22.5),c)).add(V(-p*1.5,-p*.6,-p*1));const sh=s>0?.35*Math.exp(-5*s):0;camera.position.x+=Math.sin(t*67)*sh;camera.position.y+=Math.cos(t*51)*sh;ctx.look=V(0,-1.9,0);ctx.roll=(1-c)*-.2}
 else if(shot=='tease'){show(sat,tub);bob();waves(t,.05+.12*p);red.intensity=160*ease(p)*(.7+.3*Math.sin(t*9));const a=.55-p*.9;camera.position.set(Math.sin(a)*(21.5-p*3),5-p*.8,Math.cos(a)*(21.5-p*3));ctx.look=V(0,-1.3,0);ctx.roll=Math.sin(t*9)*.012*p}
 else if(shot=='mass'){show(sat,bal);const drop=cl(p/.62),tip=.2*(1-ease(cl((p-.2)/.5)))+Math.sin(t*5)*.03*(1-p);beam.rotation.z=tip;
  const cx=2.5*Math.cos(tip),sy=2.5*Math.sin(tip);pL.position.set(-cx,2.6-sy,-.6);pR.position.set(cx,2.6+sy,-.6);
  sat.scale.setScalar(.5);sat.position.set(-cx,-.05-sy,-.6);sat.rotation.set(.2,0,.25);
  for(let i=0;i<95;i++){const q=cl((drop*1.15-i/95)/.15);const v=pp[i];M4.compose(V(v[0],v[1]+(1-q*q)*6,v[2]),pile.userData.rot[i],q>0?S1:hide);pile.setMatrixAt(i,M4)}pile.instanceMatrix.needsUpdate=true;
  camera.position.copy(lerpV(V(-2.5,2.5,23),V(1.2,1.6,19),ease(p)));ctx.look=V(0,-1.6,0)}
 else if(shot=='volume'){show(sat,vol);const sc=vR/1.5;sat.scale.setScalar(sc);sat.rotation.set(.16,0,.2);body.material.opacity=.3;body.material.depthWrite=false;
  for(let i=0;i<NV;i++){const v=vp[i],q=cl((p*1.45-i/NV)/.16),e=eOut(q);const w=(1-e)*7;M4.compose(V(v[1]+Math.sin(i)*w*.35,v[2]*.93+w,v[3]+Math.cos(i*1.7)*w*.35),vol.userData.rot[i],q>0?S1:hide);vol.setMatrixAt(i,M4)}vol.instanceMatrix.needsUpdate=true;
  const a=-.5+p*.9;camera.position.set(Math.sin(a)*(19-p*2.5),4,Math.cos(a)*(19-p*2.5));ctx.look=V(0,-1.2,0)}
 else if(shot=='cta'){show(sat);const a=.6-p*.5;sat.rotation.set(.3,0,.35);camera.position.set(Math.sin(a)*25,5-p*2,Math.cos(a)*25);ctx.look=V(0,-3.6,0)}
 else if(shot=='density'){show(tank);const P=sg.attributes.position.array,k=Math.max(0,loc-.45),am=.04+.2*Math.exp(-1.5*k)*(k>0);
  for(let i=0;i<P.length;i+=3)P[i+2]=am*Math.sin(sB[i]*4-t*6)+am*.5*Math.sin(sB[i+1]*5+t*4);sg.attributes.position.needsUpdate=true;sg.computeVertexNormals();
  const f=cl(loc/.45);cS.position.set(-1.35,loc<.45?5-3.6*f*f:.73-Math.exp(-1.6*k)*Math.sin(k*5)*1+Math.sin(t*2.5)*.05,0);cS.rotation.set(0,.35+Math.sin(t)*.1,Math.sin(t*2.2)*.06);
  const DE=seg('density').end-seg('density').start,e0=DE*.58,ke=Math.max(0,loc-e0),fy=ke<.35?4.6-3.4*Math.pow(ke/.35,2):Math.max(-2.8,1.2-(ke-.35)*4.2);
  cE.position.set(1.35,ke>0?fy:4.6+Math.sin(t*3)*.08-.9,0);if(ke>0&&ke<.35)cE.position.y=3.7-2.5*Math.pow(ke/.35,2);cE.visible=lE.visible=ke>0;cE.rotation.set(Math.min(ke,1)*.3*(fy>-2.8),-.35,0);
  lS.position.copy(cS.position).add(V(0,1.35,.9));lE.position.copy(cE.position).add(V(0,1.35,.9));
  bub.visible=ke>.35;if(bub.visible){for(let i=0;i<NB;i++){const b=bb[i],y=-2.9+((b[1]*3.9+ke*b[3])%3.9);bub.userData.pos.set([1.35+b[0]+Math.sin(t*6+i)*.05,y,b[2]],i*3)}bub.userData.g.attributes.position.needsUpdate=true}
  const a=-.45+p*.75;camera.position.set(Math.sin(a)*(24-p*2),4.6,Math.cos(a)*(24-p*2));ctx.look=V(0,-2,0)}
 else if(shot=='gas'){show(gas,...balls);gas.position.set(0,0,0);gas.rotation.set(.25,0,.3);const puff=1+.35*ease(p);
  for(let i=0;i<NG;i++){const v=gv[i],a=v[1]+t*(1.2/Math.pow(Math.max(v[0],.5),.8)),k=i>11000?1:1+(puff-1)*v[3]*1.3;gas.userData.pos.set([Math.cos(a)*v[0]*k,v[2]*k+Math.sin(t*3+i)*.02,Math.sin(a)*v[0]*k],i*3)}gas.userData.g.attributes.position.needsUpdate=true;gas.material.opacity=.9;
  balls.forEach((b,i)=>{const x=[-2.5,2.4,-1.3,1.5,-2.9,2.9][i];b.position.set(x+Math.sin(t*1.3+i)*.2,-7.5+Math.max(0,p*1.12+.08-i*.05)*12,[2.5,2,3.2,3,0,1][i]);b.rotation.z=Math.sin(t*2+i)*.12});
  camera.position.copy(lerpV(V(3,1.5,13),V(-1.5,2.8,17.5),eOut(p)));ctx.look=V(0,-1.5,0)}
 else if(shot=='collapse'){const a=cl((p-.28)/.3),b=cl((p-.6)/.4),imp=eIn(a);bob();waves(t,.06+.25*a);
  const on=a<.97;show(...(on?[sat,tub]:[]),...(a>.3?[wb]:[]),...(a>=.97?[core,gas]:[]));
  tub.scale.set(1-imp*.85,1-imp*.7,1-imp*.85);tub.rotation.set(Math.sin(t*31)*.03*a,imp*2.5,Math.sin(t*37)*.04*a);duck.visible=a<.6;red.intensity=120*a;
  sat.scale.set(.92*(1-imp*.5),.92*(1+imp*.35),.92*(1-imp*.5));
  if(wb.visible){const c=ease(cl((p-.38)/.26));for(let i=0;i<NW;i++){const v=wv[i],g=cl((c-v[6])/.65),an=v[1]+g*3,r=v[0]*(1-g);wb.userData.pos.set([Math.cos(an)*r+v[3]*g,v[2]*(1-g)+v[4]*g+Math.sin(g*3.14)*1.2,Math.sin(an)*r+v[5]*g],i*3)}wb.userData.g.attributes.position.needsUpdate=true;wb.material.opacity=.8}
  core.scale.setScalar(1.05+.06*Math.sin(t*14)*(1-b));
  if(gas.visible){gas.rotation.set(.3,0,.25);for(let i=0;i<NG;i++){const v=gv[i],s=.25+v[3]*.75,r=1.25+v[0]*.3+b*(v[0]*s*1.25),an=v[1]*.35+(i%2)*3.14+t*1.5-r*1.5;gas.userData.pos.set([Math.cos(an)*r,v[2]*(.5+b*.2),Math.sin(an)*r],i*3)}gas.userData.g.attributes.position.needsUpdate=true;gas.material.opacity=.85}
  const sh=.16*a*(1-b);camera.position.copy(lerpV(V(-3,7,23),V(2,5.5,17),ease(p)));camera.position.x+=Math.sin(t*71)*sh;camera.position.y+=Math.cos(t*57)*sh;ctx.look=V(0,-1.5,0);ctx.roll=.1*Math.sin(p*3)}
 else {const q=eIn(cl(p/.75));show(sat,warp);sat.rotation.set(.35,0,.3);camera.position.copy(lerpV(V(-2,4.5,17),V(2.1,.9,1.6),q));ctx.look=lerpV(V(0,-1.2,0),V(1.6,-.2,-3),q);camera.fov=42+38*q;ctx.roll=q*.9;
  warp.visible=p>.45;warp.position.copy(camera.position);warp.quaternion.copy(camera.quaternion);warp.userData.update(t,30+70*p,1+6*p)}
 camera.updateProjectionMatrix();
};}
