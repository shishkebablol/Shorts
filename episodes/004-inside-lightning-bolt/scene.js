// What happens inside a lightning bolt. Ground is y=0, cloud base is about y=10.
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,V,lerpV,spr}=ctx;
const G=()=>{const g=new THREE.Group();scene.add(g);return g};
const storm=G(),inside=G(),core=G(),sunG=G();
const C=(r,g,b)=>new THREE.Color(r,g,b);
// ---- lightning paths (index 0 = cloud end, last = ground end) ----
function jag(a,b,levels,amp){let pts=[a,b];for(let l=0;l<levels;l++){const o=[pts[0]];for(let i=1;i<pts.length;i++){const m=lerpV(pts[i-1],pts[i],.5);m.x+=(rnd()-.5)*amp;m.y+=(rnd()-.5)*amp*.3;m.z+=(rnd()-.5)*amp*.7;o.push(m,pts[i])}pts=o;amp*=.55}return pts}
class Poly extends THREE.Curve{constructor(p){super();this.p=p}
 getPoint(u){const f=cl(u)*(this.p.length-1),i=Math.min(this.p.length-2,Math.floor(f));return lerpV(this.p[i],this.p[i+1],f-i)}
 getPointAt(u){return this.getPoint(u)}}
const RAD=7;
function tube(pts,r,parent){const c=new Poly(pts),n=(pts.length-1)*2;
 const hotM=new THREE.MeshBasicMaterial({color:0xffffff}),haloM=new THREE.MeshBasicMaterial({color:0x5566ff,transparent:true,opacity:.2,depthWrite:false,blending:THREE.AdditiveBlending});
 const hot=new THREE.Mesh(new THREE.TubeGeometry(c,n,r,RAD),hotM),halo=new THREE.Mesh(new THREE.TubeGeometry(c,n,r*3.2,RAD),haloM);parent.add(hot,halo);
 return {pts,c,range(a,b){const s=Math.floor(cl(a)*n),e=Math.ceil(cl(b)*n);[hot,halo].forEach(m=>{m.visible=e>s;m.geometry.setDrawRange(s*RAD*6,(e-s)*RAD*6)})},
  look(col,k){hotM.color.copy(col).multiplyScalar(k);haloM.opacity=Math.min(.35,.12*k)}}}
const HIT=V(.35,2.25,0); // tip of the tree that gets struck
const main=tube(jag(V(-.6,10.6,0),HIT,6,2.4),.05,storm);
const branches=[.14,.24,.36,.47,.58,.68,.78].map((f,k)=>{const a=main.c.getPoint(f),s=k%2?1:-1,L=3.4-f*2.4;
 const b=tube(jag(a,V(a.x+s*(1+rnd())*L*.55,Math.max(1.1,a.y-L*(.7+rnd()*.4)),a.z+(rnd()-.5)*2),4,1),.022,storm);b.f=f;return b});
const far=[[-9,-16],[8,-20],[-2,-26]].map(([x,z])=>tube(jag(V(x,11,z),V(x+(rnd()-.5)*4,0,z),5,3.4),.05,storm));
const streamer=tube(main.pts.slice(46).reverse(),.035,storm),stream2=tube(jag(V(-2.6,1.75,.3),V(-2.4,2.7,.3),3,.35),.018,storm);
const WHITE=C(.62,.78,1.25),VIO=C(.62,.45,1),BLUE=C(.7,.82,1);
const setBolt=(a,b,col,k,br=1)=>{main.range(a,b);main.look(col,k);branches.forEach(x=>{const q=cl((b-x.f)/.22);x.range(0,a<=x.f?q*br:0);x.look(col,k*.6)})};
// ---- cloud ----
const puffs=[];for(let i=0;i<230;i++){const a=rnd()*6.283,R=Math.sqrt(rnd()),x=Math.cos(a)*R*15,z=Math.sin(a)*R*11-4,h=rnd();
 const m=new THREE.SpriteMaterial({map:spr,transparent:true,depthWrite:false,opacity:.55});const s=new THREE.Sprite(m);const y=10.4+h*4.5*(1-R*.4);s.position.set(x,y,z);const k=3+rnd()*3.6;s.scale.set(k*1.5,k,1);storm.add(s);
 puffs.push({s,m,x,h,b:.6+rnd()*.7,ph:rnd()*6.28,d:Math.hypot(x+.6,z)})}
const paintCloud=(t,fl)=>puffs.forEach(p=>{const pulse=Math.pow(Math.max(0,Math.sin(t*1.7+p.ph)),14)*.25,e=(fl*1.3/(1+p.d*p.d*.06)+pulse)*p.b;
 p.m.color.setRGB(.045*p.b+.02+e*.5,.05*p.b+.02+e*.46,.10*p.b+.04+e*.95);p.s.position.x=p.x+Math.sin(t*.25+p.ph)*.4});
// ---- ground, trees, houses ----
const ground=new THREE.Mesh(new THREE.CircleGeometry(60,64),new THREE.MeshStandardMaterial({color:0x1b2436,roughness:.42,metalness:.35}));ground.rotation.x=-Math.PI/2;storm.add(ground);
const leaf=ctx.mat(0x1f5a44,{roughness:.8}),bark=ctx.mat(0x4a3324),wall=ctx.mat(0x39435e),roof=ctx.mat(0x6b2f3c),win=ctx.glow(0xffb347,1.5);
const tree=(x,z,s)=>{const g=new THREE.Group();const tr=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,.5,8),bark);tr.position.y=.25;g.add(tr);
 [[.62,.9,.75],[.48,.8,1.25],[.32,.7,1.75]].forEach(([r,h,y])=>{const c=new THREE.Mesh(new THREE.ConeGeometry(r,h,10),leaf);c.position.y=y;g.add(c)});g.position.set(x,0,z);g.scale.setScalar(s);storm.add(g)};
tree(HIT.x,0,1.07);for(let i=0;i<34;i++){const a=rnd()*6.283,r=5+rnd()*13,x=Math.cos(a)*r,z=Math.sin(a)*r*.8-5,k=.6+rnd()*.6;if(z<-1.5||Math.abs(x)>4.5)tree(x,z,k)}
const house=(x,z,ry)=>{const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(1.5,.9,1.1),wall);b.position.y=.45;g.add(b);const r=new THREE.Mesh(new THREE.ConeGeometry(1.15,.7,4),roof);r.position.y=1.25;r.rotation.y=Math.PI/4;r.scale.z=.85;g.add(r);
 [-.4,.4].forEach(X=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(.28,.32),win);w.position.set(X,.48,.56);g.add(w)});g.position.set(x,0,z);g.rotation.y=ry;storm.add(g)};
house(-2.6,.3,.25);house(3,-1.6,-.3);house(-4.4,-4,.1);
// ---- rain ----
const NR=1500,rb=[],rp=new Float32Array(NR*6),rg=new THREE.BufferGeometry();for(let i=0;i<NR;i++)rb.push([(rnd()-.5)*26,rnd()*11,(rnd()-.5)*24,9+rnd()*5]);
rg.setAttribute('position',new THREE.BufferAttribute(rp,3));const rainM=new THREE.LineBasicMaterial({color:0x7f9cff,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false});const rain=new THREE.LineSegments(rg,rainM);rain.frustumCulled=false;storm.add(rain);
// ---- lights ----
scene.add(new THREE.AmbientLight(0x31406e,1.1));const moonL=new THREE.DirectionalLight(0x7f9cff,.9);moonL.position.set(-6,9,10);scene.add(moonL);
const L1=new THREE.PointLight(0xa9b6ff,0,0,1.6),L2=new THREE.PointLight(0xa9b6ff,0,0,1.6);L1.position.set(.3,3.2,2);L2.position.set(-.3,8,3);storm.add(L1,L2);
// ---- upward racing sparks ----
const NS=2200,sp=ctx.glowPoints(NS,.11),sb=[];storm.add(sp);for(let i=0;i<NS;i++)sb.push([rnd(),rnd()*6.283,Math.pow(rnd(),2)*.4]);
const sparks=(front,k)=>{sp.visible=k>0;if(!k)return;const {pos,col,g}=sp.userData;for(let i=0;i<NS;i++){const b=sb[i],u=front+b[0]*b[0]*.45;const q=main.c.getPoint(u),r=b[2]*(.3+b[0]);pos.set([q.x+Math.cos(b[1])*r,q.y,q.z+Math.sin(b[1])*r],i*3);const e=u>1?0:k*(1-b[0])*.8;col.set([e*.8,e*.75,e*1.2],i*3)}g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true};
// ---- shock wave shells ----
const NW=12000,wv=ctx.glowPoints(NW,.085),wb=[];storm.add(wv);for(let i=0;i<NW;i++)wb.push([rnd(),rnd()*6.283,i%3,(rnd()-.5)*.3]);
const rings=[0,1,2,3].map(k=>{const m=new THREE.Mesh(new THREE.TorusGeometry(1,.012,8,120),new THREE.MeshBasicMaterial({color:C(.7,1,1.8),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=Math.PI/2;storm.add(m);return m});
// ---- inside the cloud: ice crystals rise, soft hail falls ----
const NI=170,NH=60,o3=new THREE.Object3D();
const ice=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.13),new THREE.MeshStandardMaterial({color:0x8fe3ff,emissive:0x1477aa,roughness:.15,metalness:.2}),NI);
const hail=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.34,1),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0x59606e,roughness:.95,flatShading:true}),NH);ice.frustumCulled=hail.frustumCulled=false;inside.add(ice,hail);
const ib=[],hb=[];for(let i=0;i<NI;i++)ib.push([(rnd()-.5)*7,rnd()*12,(rnd()-.5)*5,1.6+rnd()*1.6,rnd()*6]);for(let i=0;i<NH;i++)hb.push([(rnd()-.5)*7,rnd()*12,(rnd()-.5)*5,1.8+rnd()*1.2,.6+rnd()*.7]);
const NC=900,cs=ctx.glowPoints(NC,.13);inside.add(cs);const cb=[];for(let i=0;i<NC;i++){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u);cb.push([Math.cos(a)*s,u,Math.sin(a)*s,.5+rnd()*.9])}
const sign=(plus)=>{const g=new THREE.Group(),m=ctx.glow(plus?0xff7a2e:0x3aa0ff,1.7);const a=new THREE.Mesh(new THREE.BoxGeometry(.42,.11,.11),m);g.add(a);if(plus){const b=new THREE.Mesh(new THREE.BoxGeometry(.11,.42,.11),m);g.add(b)}inside.add(g);return g};
const signs=[];for(let i=0;i<22;i++){const pl=i<11,k=i%11;const g=sign(pl);signs.push({g,pl,x:-2.1+(k%4)*1.4+(k>7?.2:0),y:(pl?3:-1.2)+Math.floor(k/4)*.62*(pl?1:-1),d:rnd()*.35})}
const fog=[];for(let i=0;i<40;i++){const m=new THREE.SpriteMaterial({map:spr,transparent:true,opacity:.35,depthWrite:false,color:C(.05,.07,.16)});const s=new THREE.Sprite(m);s.position.set((rnd()-.5)*14,(rnd()-.5)*14,-4-rnd()*5);s.scale.setScalar(5+rnd()*4);inside.add(s);fog.push(s)}
// ---- plasma core with a thumb for scale ----
const colPts=jag(V(0,-7,0),V(0,7,0),6,.5);const plasma=tube(colPts,.3,core);
const NP=7000,pl=ctx.glowPoints(NP,.07),pb=[];core.add(pl);for(let i=0;i<NP;i++)pb.push([rnd(),rnd()*6.283,.32+Math.pow(rnd(),2.5)*1.3,1+rnd()*2]);
const hand=new THREE.Group();core.add(hand);const skin=ctx.mat(0xe0a07a,{roughness:.6});const cap=(r,l,x,y,z,rx,rz)=>{const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,10,20),skin);m.position.set(x,y,z);m.rotation.set(rx,0,rz);hand.add(m);return m};
cap(.33,.75,0,.85,0,0,.06);cap(.36,.55,.08,.05,0,0,-.25);
for(let k=0;k<4;k++)cap(.27,.75,.42,-.38-k*.5,.32,0,Math.PI/2);
const palm=new THREE.Mesh(new THREE.SphereGeometry(1,32,32),skin);palm.scale.set(.82,1.12,.5);palm.position.set(.55,-1.1,-.12);hand.add(palm);cap(.5,2,1.9,-1.25,-.15,0,Math.PI/2);
const nail=new THREE.Mesh(new THREE.SphereGeometry(.22,24,24),ctx.mat(0xffd9c4,{roughness:.25}));nail.scale.set(.95,1.3,.35);nail.position.set(-.03,1.27,.27);hand.add(nail);
const cL=new THREE.PointLight(0xa9b6ff,30,0,1.8);cL.position.set(0,.5,1.4);core.add(cL);
// ---- the Sun, for the hook comparison ----
const sc=document.createElement('canvas');sc.width=512;sc.height=256;{const g=sc.getContext('2d');g.fillStyle='#e8640c';g.fillRect(0,0,512,256);for(let i=0;i<1500;i++){g.fillStyle=rnd()<.5?'rgba(255,190,60,.28)':'rgba(140,30,0,.25)';g.beginPath();g.arc(rnd()*512,rnd()*256,2+rnd()*9,0,7);g.fill()}}
const st=new THREE.CanvasTexture(sc);st.colorSpace=THREE.SRGBColorSpace;const sun=new THREE.Mesh(new THREE.SphereGeometry(1.15,64,64),new THREE.MeshBasicMaterial({map:st}));sun.position.set(-.85,.35,0);sunG.add(sun);
const sunBolt=tube(jag(V(1.3,6,0),V(1.2,-6,0),6,.8),.085,sunG);
const warp=ctx.streaks(320);
const only=g=>[storm,inside,core,sunG].forEach(o=>o.visible=o==g);
const flick=t=>.9+.1*Math.sin(t*83)*Math.sin(t*37);
return (t,shot,p)=>{
 only(storm);warp.visible=false;ctx.bloom.strength={hook:.6,cloud:.7,return:.6,channel:.38,thunder:.65,exit:.6}[shot]||.85;camera.fov=42;sparks(0,0);wv.visible=false;rings.forEach(r=>r.visible=false);streamer.range(0,0);stream2.range(0,0);far.forEach(f=>f.range(0,0));setBolt(0,0,WHITE,0);
 const F=flick(t);let fl=0,hit=0;rainM.opacity=.22;
 if(shot=='hook'){
  if(p<.6){const q=eOut(cl(p/.35));setBolt(0,1,WHITE,3.2*F);fl=F;hit=F;const sh=(1-q)*.35;camera.position.copy(lerpV(V(3,3,34),V(.8,3.2,13.5),q));camera.position.z-=p*1.5;camera.position.x+=Math.sin(t*71)*sh;camera.position.y+=Math.cos(t*53)*sh;ctx.look=V(0,3,0);ctx.roll=(1-q)*.1}
  else {const q=(p-.6)/.4;only(sunG);sun.rotation.y=t*.4;sunBolt.range(0,1);sunBolt.look(WHITE,3.4*F);camera.position.set(.3-q*.5,-.3,11.2-eOut(q)*1.6);ctx.look=V(0,-.75,0)}}
 else if(shot=='tease'){const f=1-((p*2.2)%1);setBolt(0,1,VIO,.75);fl=.3;hit=.35;sparks(f,1.6);camera.position.set(-2.6+p*1.6,1.1+p*.5,8.6);ctx.look=V(0,1.9+p*2,0);ctx.roll=-.06+p*.05}
 else if(shot=='cloud'){only(inside);const T=t*1.0;
  for(let i=0;i<NI;i++){const b=ib[i];o3.position.set(b[0]+Math.sin(T+b[4])*.3,(b[1]+T*b[3])%12-6,b[2]);o3.rotation.set(T*2+b[4],T*1.5,b[4]);o3.scale.set(1,1.7,1);o3.updateMatrix();ice.setMatrixAt(i,o3.matrix)}ice.instanceMatrix.needsUpdate=true;
  const hp=[];for(let i=0;i<NH;i++){const b=hb[i];const y=6-(b[1]+T*b[3])%12;hp.push([b[0],y,b[2]]);o3.position.set(b[0],y,b[2]);o3.rotation.set(T+i,T*.7,i);o3.scale.setScalar(b[4]);o3.updateMatrix();hail.setMatrixAt(i,o3.matrix)}hail.instanceMatrix.needsUpdate=true;
  const {pos,col,g}=cs.userData;for(let i=0;i<NC;i++){const h=Math.floor(i/15),c=hp[h],b=cb[i],q=(T*2.2+h*.37)%1,r=.25+q*b[3];pos.set([c[0]+b[0]*r,c[1]-.2+b[1]*r,c[2]+b[2]*r],i*3);const e=(1-q)*1.1;col.set([e,e*.85,e*.4],i*3)}g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;
  signs.forEach(s=>{const q=ctx.back(cl((p-.45-s.d)/.12));s.g.visible=p>.45+s.d;s.g.scale.setScalar(Math.max(.01,q));s.g.position.set(s.x+Math.sin(t*2+s.x)*.06,s.y+Math.sin(t*3+s.x*2)*.08,2.6)});
  const q=eOut(cl(p/.4));camera.position.set(-1+p*2,.3,lerpV(V(0,0,6.5),V(0,0,12.5),q).z);ctx.look=V(0,-.6,0);ctx.roll=.05-p*.08}
 else if(shot=='leader'){const n=9,x=cl(p/.93)*n,k=Math.floor(x),u=Math.min(.7,(k+eOut(cl((x-k)/.3)))/n*.7),snap=1-cl((x-k)/.45);setBolt(0,u,VIO,.9+snap*1.7);fl=.12+snap*.15;
  const tip=main.c.getPoint(u);L1.position.set(tip.x,tip.y,1.5);const y=10.2-ease(p)*4;camera.position.set(1.8-p*2.4,y,9.2);ctx.look=V(tip.x*.4,y-1.6,0);hit=.12+snap*.1}
 else if(shot=='meet'){setBolt(0,.7,VIO,1.1+.5*F);const q=ease(cl((p-.12)/.72));streamer.range(0,q*.8);streamer.look(BLUE,1.8+F);stream2.range(0,q*.9);stream2.look(BLUE,1.5);L1.position.set(.4,2.6,1.2);hit=.1+q*.16;fl=.12;
  camera.position.copy(lerpV(V(2.6,.9,10.2),V(1.3,1.7,8.8),ease(p)));ctx.look=V(0,2.75,0)}
 else if(shot=='cta'){[[.12,0],[.45,1],[.78,2]].forEach(([a,k])=>{const q=(p-a)/.11;if(q>0&&q<1){far[k].range(0,1);far[k].look(BLUE,1.5*(1-q)*(.7+.3*Math.sin(t*90)))}});fl=.1;
  const a=-.25+p*.4;camera.position.set(Math.sin(a)*23,4.6,Math.cos(a)*23);ctx.look=V(0,4.8,0)}
 else if(shot=='return'){const f=1-ease(cl((p-.16)/.6));
  if(p<.16){setBolt(0,1,VIO,1.4);streamer.range(0,1);streamer.look(WHITE,2);hit=.4*cl(p/.1)}
  else {setBolt(0,1,VIO,.8);if(f<1){main.range(0,1);main.look(WHITE,1+2.4*(1-f)*F)}branches.forEach(b=>{if(b.f>f)b.look(WHITE,2*F)});sparks(f,2.2);const tip=main.c.getPoint(f);L1.position.set(tip.x,tip.y,1.6);hit=.75*F;fl=(1-f)*F}
  const q=ease(cl((p-.12)/.7));camera.position.copy(lerpV(V(1.6,1.3,7),V(-1.4,5.2,12.5),q));ctx.look=lerpV(V(.2,1.6,0),V(0,4.6,0),q);const sh=.09*cl(1-Math.abs(p-.2)/.12);camera.position.x+=Math.sin(t*73)*sh;camera.position.y+=Math.cos(t*59)*sh}
 else if(shot=='channel'){only(core);plasma.range(0,1);plasma.look(C(.55,.72,1.25),1.7*F);const {pos,col,g}=pl.userData;for(let i=0;i<NP;i++){const b=pb[i],y=((b[0]*14+t*b[3]*5)%14)-7,a=b[1]+t*b[3]*1.5;pos.set([Math.cos(a)*b[2],y,Math.sin(a)*b[2]],i*3);const e=.13/(b[2]*2.6);col.set([e*.7,e*.65,e*1.5],i*3)}g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;
  cL.intensity=7*F;const q=eOut(cl(p/.4));hand.position.set(3.6-q*2.25,-.55+Math.sin(t*2)*.05,.5);hand.rotation.y=-.15+Math.sin(t*1.3)*.08;camera.position.set(.2+p*.8,.3,10.6-p*1.4);ctx.look=V(.65,-.85,0)}
 else if(shot=='thunder'){const boom=.05;setBolt(0,1,WHITE,2.6*F*(1-p*.5));fl=.8*F*(1-p*.6);hit=fl;wv.visible=true;const {pos,col,g}=wv.userData;
  for(let i=0;i<NW;i++){const b=wb[i],q=cl((p-boom-b[2]*.2)/.55),r=.12+eOut(q)*6.5+b[3],u=main.c.getPoint(b[0]);pos.set([u.x+Math.cos(b[1])*r,u.y,u.z+Math.sin(b[1])*r],i*3);const e=q<=0?0:(1-q)*.75;col.set([e*.55,e*.8,e*1.3],i*3)}g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;
  rings.forEach((r,k)=>{const q=cl((p-boom-k*.17)/.5);r.visible=q>0&&q<1;r.scale.set(.2+eOut(q)*7,.2+eOut(q)*7,1);r.position.set(0,4.6,0);r.material.opacity=1-q});
  const sh=.22*Math.exp(-p*5);camera.position.copy(lerpV(V(1.5,6,9),V(-2,9,19),eOut(p)));camera.position.x+=Math.sin(t*67)*sh;camera.position.y+=Math.cos(t*51)*sh;ctx.look=V(0,3.7,0);ctx.roll=Math.sin(t*40)*sh*.1}
 else {const q=eIn(cl(p/.62));setBolt(0,1,WHITE,2.2*F);fl=.6*F;hit=.6*F;const m=main.c.getPoint(.5);camera.position.copy(lerpV(V(-2.4,8.2,17),V(m.x,m.y,.8),q));ctx.look=lerpV(V(0,4,0),V(m.x,m.y,-5),ease(cl(p/.5)));ctx.roll=q*.6;camera.fov=42+cl((p-.4)/.6)*42;
  if(p>.55){if(p>.6)setBolt(0,0,WHITE,0);warp.visible=true;warp.position.copy(camera.position);warp.userData.update(t,40+60*p,3+5*p)}}
 if(storm.visible){for(let i=0;i<NR;i++){const b=rb[i];const y=11-((b[1]+t*b[3])%11),x=b[0]+(11-y)*.12;rp.set([x,y,b[2],x-.05,y+.42,b[2]],i*6)}rg.attributes.position.needsUpdate=true;paintCloud(t,fl);
  if(!['leader','meet','return'].includes(shot))L1.position.set(.3,3.2,2);L1.intensity=hit*38;L2.intensity=fl*30}
 camera.updateProjectionMatrix();
};}
