// Fold a sheet of paper 42 times and it passes the Moon
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV}=ctx;
ctx.stars(3500);
const CY=0x3fd8ff,HOT=0xff6a2a;
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
const G={};const grp=n=>{const g=new THREE.Group();scene.add(g);return G[n]=g};
const box=(g,m,w,h,d,x=0,y=0,z=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o};
// ---- textures ----
const ruled=tex(420,594,(g,w,h)=>{g.fillStyle='#c9cede';g.fillRect(0,0,w,h);g.strokeStyle='#5f86c9';g.lineWidth=3;for(let y=90;y<h-20;y+=27){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.strokeStyle='#e0446a';g.lineWidth=4;g.beginPath();g.moveTo(62,0);g.lineTo(62,h);g.stroke()});
const stripes=tex(8,256,(g,w,h)=>{for(let i=0;i<16;i++){g.fillStyle='#ccd3e4';g.fillRect(0,i*16,w,11);g.fillStyle='#4a5a80';g.fillRect(0,i*16+11,w,5)}});
const earthTex=tex(1024,512,(g,w,h)=>{g.fillStyle='#0d3b8a';g.fillRect(0,0,w,h);g.filter='blur(5px)';
 for(let k=0;k<11;k++){const cx=rnd()*w,cy=h*.2+rnd()*h*.6;for(let i=0;i<40;i++){g.fillStyle=rnd()<.7?'#2f7d3a':'#8a7a45';g.beginPath();g.ellipse(cx+(rnd()-.5)*170,cy+(rnd()-.5)*110,12+rnd()*32,10+rnd()*22,rnd()*3,0,7);g.fill()}}
 for(let i=0;i<150;i++){g.fillStyle=`rgba(230,240,255,${.15+rnd()*.3})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,15+rnd()*40,4+rnd()*8,0,0,7);g.fill()}});
const moonTex=tex(1024,512,(g,w,h)=>{g.fillStyle='#8d8d92';g.fillRect(0,0,w,h);g.fillStyle='rgba(50,50,58,.4)';for(let i=0;i<14;i++){g.beginPath();g.ellipse(rnd()*w,h*.2+rnd()*h*.6,30+rnd()*70,25+rnd()*45,0,0,7);g.fill()}
 for(let i=0;i<380;i++){const x=rnd()*w,y=rnd()*h,r=2+Math.pow(rnd(),3)*24;g.fillStyle='rgba(45,45,52,.35)';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='rgba(205,205,210,.35)';g.lineWidth=1.5;g.beginPath();g.arc(x,y,r,2,5);g.stroke()}});
const moonMat=new THREE.MeshStandardMaterial({map:moonTex,roughness:1}),earthMat=new THREE.MeshStandardMaterial({map:earthTex,roughness:.8});
const atmo=(g,r,k=1.1)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r*k,64,64),new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,
 vertexShader:'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
 fragmentShader:'varying vec3 n;varying vec3 v;void main(){float f=pow(abs(dot(n,v))*1.9,2.);gl_FragColor=vec4(vec3(.15,.45,1.2)*f,min(f,1.));}'}));g.add(o);return o};
// a unit paper block (base at y=0) with layer stripes on the sides and glowing edges
const eg=new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1)),edgeM=new THREE.LineBasicMaterial({color:new THREE.Color(CY).multiplyScalar(1.3)});
function block(g){const s=stripes.clone(),side=new THREE.MeshStandardMaterial({map:s,roughness:.8,emissive:0x16202e}),top=new THREE.MeshStandardMaterial({color:0xaab2c8,roughness:.8,emissive:0x10151f});
 const o=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),[side,side,top,top,side,side]);o.add(new THREE.LineSegments(eg,edgeM));o.userData.s=s;g.add(o);return o}
const setCol=(o,w,h)=>{o.scale.set(w,h,w);o.position.y=h/2;o.userData.s.repeat.y=Math.max(.2,h*2.5/16)};
// stepwise doubling: returns a fold count that snaps to each integer
const step=k=>Math.floor(k)+eOut(cl((k-Math.floor(k))/.55));
// ---- hook: fluttering sheet in front of the Moon ----
const gh=grp('hook');const hm=new THREE.Mesh(new THREE.SphereGeometry(4.4,64,64),moonMat);hm.position.set(1.6,2.6,-16);gh.add(hm);
const sheet=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.97,24,34),new THREE.MeshStandardMaterial({map:ruled,side:THREE.DoubleSide,roughness:.9}));gh.add(sheet);
const sp0=sheet.geometry.attributes.position.array.slice();
const NS=1500,sd=ctx.glowPoints(NS,.06);gh.add(sd);for(let i=0;i<NS;i++){sd.userData.pos.set([(rnd()-.5)*9,(rnd()-.5)*12,-6+rnd()*9],i*3);const b=.15+rnd()*.5;sd.userData.col.set([b*.3,b*.8,b*1.2],i*3)}
// ---- folding stack (tease, double) ----
const gf=grp('fold');const inner=new THREE.Group();gf.add(inner);const fa=block(inner),piv=new THREE.Group();inner.add(piv);const fb=block(piv);
function fold(k,W,D,th){const n=Math.floor(k),q=ease(cl((k-n)/.75));const w=W/Math.pow(2,Math.ceil(n/2)),d=D/Math.pow(2,Math.floor(n/2)),T=th*Math.pow(2,n),ax=n%2==0;
 const sx=ax?w/2:w,sz=ax?d:d/2;for(const o of [fa,fb]){o.scale.set(sx,T,sz);o.userData.s.repeat.y=Math.pow(2,n)/16}
 fa.position.set(ax?-w/4:0,T/2,ax?0:-d/4);piv.position.set(0,T,0);fb.position.set(ax?w/4:0,-T/2,ax?0:d/4);
 piv.rotation.set(ax?0:-Math.PI*q,0,ax?Math.PI*q:0);inner.position.set(ax?w/4*q:0,0,ax?0:d/4*q)}
const grid=new THREE.GridHelper(60,60,0x2f8fd0,0x1b5688);grid.position.y=-.02;gf.add(grid);
const note=new THREE.Group();gf.add(note);box(note,ctx.mat(0xb01f45),1.5,.03,2.1,0,.375,0);box(note,ctx.mat(0xb01f45),1.5,.03,2.1,0,.015,0);{const pg=block(note);pg.scale.set(1.42,.33,2.02);pg.position.set(.02,.195,0);pg.userData.s.repeat.y=2;pg.children[0].visible=false}
for(let i=0;i<13;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.22,.018,8,24),ctx.mat(0xd0d8e8,{metalness:.7,roughness:.3}));r.position.set(-.74,.2,-.93+i*.155);note.add(r)}
// ---- tower ----
const gt=grp('tower');const winT=tex(64,128,(g,w,h)=>{g.fillStyle='#05070d';g.fillRect(0,0,w,h);for(let y=2;y<h;y+=8)for(let x=2;x<w;x+=8)if(rnd()<.42){g.fillStyle=rnd()<.75?'#ffb45a':'#7fc4ff';g.globalAlpha=.35+rnd()*.65;g.fillRect(x,y,4,4)}});
const bm=new THREE.MeshStandardMaterial({color:0x1b2740,emissiveMap:winT,emissive:0xffffff,emissiveIntensity:.75});
const NB=420,city=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),bm,NB);{const m=new THREE.Matrix4();for(let i=0;i<NB;i++){let x,z;do{x=(rnd()-.5)*44;z=-26+rnd()*36}while(Math.abs(x)<3.4&&z>-2.5);const h=.4+Math.pow(rnd(),3)*2.4,w=.5+rnd()*.7;m.makeScale(w,h,w);m.setPosition(x,h/2,z);city.setMatrixAt(i,m)}}gt.add(city);
{const f=new THREE.Mesh(new THREE.PlaneGeometry(200,200),ctx.mat(0x060a14));f.rotation.x=-Math.PI/2;gt.add(f)}
const tw=new THREE.Group();tw.position.x=-1.25;gt.add(tw);{const tm=new THREE.MeshStandardMaterial({color:0x5d7698,metalness:.4,roughness:.35,emissiveMap:winT,emissive:0xffd9a0,emissiveIntensity:.8});let y=0;[[.85,1.5],[.7,1.4],[.55,1.3],[.42,1.2],[.3,1],[.18,.8]].forEach(([r,h],i)=>{for(let k=0;k<3;k++){const a=k*2.094+.5,hh=h*(1-k*.12);const o=new THREE.Mesh(new THREE.CylinderGeometry(r*.55,r*.6,hh,16),tm);o.position.set(Math.cos(a)*r*.42,y+hh/2,Math.sin(a)*r*.42);tw.add(o)}const c=new THREE.Mesh(new THREE.CylinderGeometry(r*.5,r*.55,h,16),tm);c.position.y=y+h/2;tw.add(c);y+=h*.96});
 const s=new THREE.Mesh(new THREE.CylinderGeometry(.015,.06,8.28-y,8),tm);s.position.y=(8.28+y)/2;tw.add(s);const l=new THREE.Mesh(new THREE.SphereGeometry(.07,12,12),ctx.glow(0xff3344,2.5));l.position.y=8.28;tw.add(l)}
const tc=new THREE.Group();tc.position.x=1.25;gt.add(tc);const tcol=block(tc);
// ---- edge of space (space, cta) ----
const gs=grp('space');const be=new THREE.Mesh(new THREE.SphereGeometry(10,128,96),earthMat);be.position.y=-10;gs.add(be);const ba=atmo(gs,10,1.09);ba.position.y=-10;
const sc=new THREE.Group();gs.add(sc);const scol=block(sc);
const tipL=new THREE.Mesh(new THREE.SphereGeometry(.12,16,16),ctx.glow(CY,2));gs.add(tipL);
const papers=[];for(let i=0;i<26;i++){const o=new THREE.Mesh(new THREE.PlaneGeometry(.8,1.13),sheet.material);o.userData={x:(rnd()-.5)*18,y:rnd()*20,z:-6+rnd()*12,a:rnd()*6,s:.4+rnd()*.8};papers.push(o);gs.add(o)}
// ---- Earth to Moon ----
const gm=grp('moon');const E=V(-1.2,-2,0),M=V(1.15,3.1,0);
const me=new THREE.Mesh(new THREE.SphereGeometry(1.25,64,64),earthMat);me.position.copy(E);gm.add(me);const ma=atmo(gm,1.25,1.14);ma.position.copy(E);
const mm=new THREE.Mesh(new THREE.SphereGeometry(.62,64,64),moonMat);mm.position.copy(M);gm.add(mm);
const dir=V(M.x-.95,M.y,0).sub(E).normalize(),dist=M.distanceTo(E)-1.25;
const mc=new THREE.Group();mc.position.copy(E).addScaledVector(dir,1.23);mc.quaternion.setFromUnitVectors(V(0,1,0),dir);gm.add(mc);const mcol=block(mc);
const NT=900,trail=ctx.glowPoints(NT,.07),tv=[];gm.add(trail);for(let i=0;i<NT;i++){tv.push([rnd()*6.283,rnd(),.1+rnd()*.5]);const b=.3+rnd()*.6;trail.userData.col.set([b*.3,b*.85,b*1.2],i*3)}
// ---- why it gets stuck: cross-section of nested bends ----
const gb=grp('stuck');const NLay=14,lay=[];const C=Math.PI*1.62+.5;
for(let i=0;i<NLay;i++){const r=.12+i*.115,leg=(C-Math.PI*r)/2,g=new THREE.Group();gb.add(g);const pm=ctx.mat(0xb4bdd2,{roughness:.8});box(g,pm,leg,.05,1.7,-leg/2,r,0);box(g,pm,leg,.05,1.7,-leg/2,-r,0);
 const am=new THREE.MeshStandardMaterial({color:0xa07868,emissive:new THREE.Color(HOT),emissiveIntensity:0});const a=new THREE.Mesh(new THREE.TorusGeometry(r,.028,8,48,Math.PI),am);a.rotation.z=-Math.PI/2;a.scale.z=30;g.add(a);lay.push({g,am})}
// ---- toilet paper record ----
const gr=grp('record');const strT=tex(128,128,(g,w,h)=>{g.fillStyle='#b9c0d0';g.fillRect(0,0,w,h);g.strokeStyle='#5a6784';g.lineWidth=5;g.setLineDash([9,7]);g.beginPath();g.moveTo(0,4);g.lineTo(w,4);g.stroke()});
const spiral=tex(256,256,(g,w,h)=>{g.fillStyle='#b9c0d0';g.fillRect(0,0,w,h);g.strokeStyle='#5f6c8a';g.lineWidth=2.5;g.beginPath();for(let a=0;a<6.283*13;a+=.1){const r=40+a*1.07;g.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r)}g.stroke();g.fillStyle='#7a5636';g.beginPath();g.arc(128,128,44,0,7);g.fill();g.fillStyle='#0a0a10';g.beginPath();g.arc(128,128,34,0,7);g.fill()});
const roll=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1.7,64),[new THREE.MeshStandardMaterial({map:(()=>{const s=strT.clone();s.rotation=Math.PI/2;s.repeat.set(1,5);return s})(),roughness:.9}),new THREE.MeshStandardMaterial({map:spiral}),new THREE.MeshStandardMaterial({map:spiral})]);
const rg=new THREE.Group();rg.rotation.z=Math.PI/2;rg.add(roll);gr.add(rg);
const strip=new THREE.Mesh(new THREE.PlaneGeometry(1.7,120),new THREE.MeshStandardMaterial({map:strT,roughness:.9,emissive:0x0c121c}));strT.repeat.set(1,86);strip.rotation.x=-Math.PI/2;gr.add(strip);
const grid2=new THREE.GridHelper(160,80,0x1a5a88,0x0c2a48);gr.add(grid2);
const posts=[];for(let i=0;i<30;i++){const o=new THREE.Mesh(new THREE.BoxGeometry(.08,.9,.08),ctx.glow(i%2?CY:HOT,1.4));o.userData.i=i;posts.push(o);gr.add(o)}
// ---- lights ----
scene.add(new THREE.AmbientLight(0x5570a0,.55));
const sun=new THREE.DirectionalLight(0xfff0dd,1.7);sun.position.set(-6,7,8);scene.add(sun);
const rim=new THREE.DirectionalLight(0x3f9cff,1);rim.position.set(7,2,-5);scene.add(rim);
const warp=ctx.streaks(260);
const show=n=>{for(const k in G)G[k].visible=k==n;warp.visible=false};
const flutter=(t,a)=>{const p=sheet.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=sp0[i*3],y=sp0[i*3+1];p.array[i*3+2]=a*(Math.sin(y*2.1+t*5)*.6+Math.sin(x*2.4+y*.8+t*3.4)*.5)}p.needsUpdate=true;sheet.geometry.computeVertexNormals()};
const lookAt=(x,y,z,d)=>{ctx.look=V(x,y-.066*d,z)}; // keeps the subject centred in the clear middle band
return (t,shot,p)=>{
 camera.fov=42;mm.rotation.y=t*.1;hm.rotation.y=t*.06;me.rotation.y=t*.25;
 if(shot=='hook'){show('hook');flutter(t,.16);const q=eOut(cl(p/.4));sheet.position.set(0,Math.sin(t*2)*.08,0);sheet.rotation.set(-.12+Math.sin(t*1.7)*.12,-.35+(1-q)*4+Math.sin(t*1.3)*.15,.14);
  const d=9.6+(1-q)*22-p*.9;camera.position.set((1-q)*3,-.4,d);lookAt(0,.1,0,d);const sh=(1-q)*.2;camera.position.x+=Math.sin(t*61)*sh;camera.position.y+=Math.cos(t*47)*sh;ctx.roll=(1-q)*.3}
 else if(shot=='tease'){show('fold');note.visible=false;fold(Math.min(p*5.2,4.99),3.1,4.3,.016);const a=.5+p*.7,d=9.5-ease(p)*4.2;camera.position.set(Math.sin(a)*d*.72,d*.66,Math.cos(a)*d*.72);lookAt(0,.2,0,d)}
 else if(shot=='double'){show('fold');fold(Math.min(3+p*6.2,7),3.2,4.4,.003);const n=back(cl((p-.62)/.14));note.visible=p>.62;note.scale.setScalar(Math.max(n,.01));note.position.set(-.55,0,-1.75);note.rotation.y=.35;
  inner.position.x+=.1;const w=ease(cl((p-.52)/.25)),d=5.2-1.7*ease(cl(p/.5))+w*3.6,a=.55-p*.35;camera.position.set(Math.sin(a)*d*.9,d*.42,Math.cos(a)*d*.9);lookAt(-.15*w,.2,-.8*w,d)}
 else if(shot=='tower'){show('tower');const k=step(17+cl(p/.72)*5.999+(p>=.72?.001:0));setCol(tcol,.75,8.39*Math.pow(2,k-23));const q=ease(cl(p/.8)),a=.35-p*.3,d=15+q*16;camera.position.set(Math.sin(a)*d,1.6+q*4.4,Math.cos(a)*d);lookAt(0,1.8+q*2.3,0,d)}
 else if(shot=='space'){show('space');papers.forEach(o=>o.visible=false);const k=step(26+cl(p/.6)*3.999+(p>=.6?.001:0)),h=4.6*Math.pow(2,k-30);setCol(scol,.42,h);tipL.position.y=h;be.rotation.y=.6+t*.03;
  const q=ease(p);camera.position.set(3-q*2,1.2+q*2,11+q*4);lookAt(0,1+q*1.2,0,12+q*4)}
 else if(shot=='cta'){show('space');setCol(scol,.42,4.6);tipL.position.y=4.6;be.rotation.y=.6+t*.03;const a=-.25+p*.4;
  papers.forEach(o=>{const u=o.userData;o.visible=true;o.position.set(u.x+Math.sin(t*.8+u.a)*.8,((u.y-t*u.s)%20+20)%20-3,u.z);o.rotation.set(t*u.s+u.a,t*.7+u.a,u.a)});
  camera.position.set(Math.sin(a)*27,5,Math.cos(a)*27);ctx.look=V(0,-.5,0)}
 else if(shot=='moon'){show('moon');const k=step(37+cl(p/.5)*4.999+(p>=.5?.001:0)),h=dist*1.144*Math.pow(2,k-42)*1.12;setCol(mcol,.2,h);
  for(let i=0;i<NT;i++){const v=tv[i],a=v[0]+t*2,y=v[1]*h,r=.12+v[2]*.5;const q=V(Math.cos(a)*r,y,Math.sin(a)*r).applyQuaternion(mc.quaternion).add(mc.position);trail.userData.pos.set([q.x,q.y,q.z],i*3)}trail.userData.g.attributes.position.needsUpdate=true;
  const hit=cl((p-.4)/.1)*(1-cl((p-.5)/.2)),d=21.5-p*1.5,a=-.3+p*.45;camera.position.set(Math.sin(a)*d,.6,Math.cos(a)*d);lookAt(0,1.7,0,d);camera.position.x+=Math.sin(t*70)*.12*hit;camera.position.y+=Math.cos(t*53)*.12*hit}
 else if(shot=='stuck'){show('stuck');const n=2+cl(p/.75)*(NLay-2);lay.forEach((l,i)=>{const q=back(cl(n-i));l.g.visible=n>i;l.g.scale.set(1,1,Math.max(.01,q));l.am.emissiveIntensity=cl((p-.4)/.2)*(.1+.22*i/NLay)*(.8+.2*Math.sin(t*9-i*.6))});
  const d=8.5+ease(cl(p/.8))*5,a=.55-p*.5;camera.position.set(Math.sin(a)*d-.5,1.3,Math.cos(a)*d);lookAt(-.45,0,0,d)}
 else if(shot=='record'){show('record');const s=t*9;rg.position.set(0,1,0);roll.rotation.y=-s;strip.position.set(0,.02,-60);strT.offset.y=(s*.717)%1;grid2.position.z=-(s%2);
  posts.forEach(o=>{const i=o.userData.i,z=6-(((i>>1)*5+s)%75);o.position.set(i%2?2.1:-2.1,.45,z)});
  const q=eOut(cl(p/.35)),d=8.5+(1-q)*5+p;camera.position.set(3.6-p*1.4,2.6+p*1.2,d);lookAt(0,1,-1,d);ctx.roll=Math.sin(t*4)*.012}
 else {show('moon');setCol(mcol,.2,dist*1.28); // exit: ride the paper from Earth into the Moon
  const q=eIn(cl(p/.92)),a=V(-1.9,-.6,7.5),b=V(M.x-.1,M.y-.05,1.15);camera.position.copy(lerpV(a,b,q));ctx.look=lerpV(V(-.1,.3,0),M,ease(cl(p/.6)));camera.fov=42+38*eIn(p);ctx.roll=p*p*.5;
  for(let i=0;i<NT;i++){const v=tv[i],an=v[0]+t*2,y=((v[1]+t*.4)%1)*dist*1.28,r=.12+v[2]*.5;const w=V(Math.cos(an)*r,y,Math.sin(an)*r).applyQuaternion(mc.quaternion).add(mc.position);trail.userData.pos.set([w.x,w.y,w.z],i*3)}trail.userData.g.attributes.position.needsUpdate=true}
 camera.updateProjectionMatrix();
};}
