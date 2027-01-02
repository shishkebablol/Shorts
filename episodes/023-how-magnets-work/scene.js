// How magnets work. Red = north, blue = south everywhere, from the bar magnet down to each electron.
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV}=ctx;
ctx.stars(2500);ctx.bloom.strength=.5;ctx.bloom.threshold=.62;ctx.bloom.radius=.45;
const RED=0xff2338,BLUE=0x1f6bff;
// ---- lights ----
scene.add(new THREE.AmbientLight(0x8090c0,.9));
const key=new THREE.DirectionalLight(0xfff2e0,2.4);key.position.set(4,7,8);scene.add(key);
const rim=new THREE.DirectionalLight(0x7aa0ff,1.8);rim.position.set(-6,3,-5);scene.add(rim);
// ---- bar magnets ----
const letter=(ch)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.font='900 112px M, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#d8dcE6';g.fillText(ch,64,70);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,color:0xa8a8a8,transparent:true,depthWrite:false})};
const LN=letter('N'),LS=letter('S');
const mR=new THREE.MeshStandardMaterial({color:RED,roughness:.55,metalness:.1,emissive:RED,emissiveIntensity:.22});
const mB=new THREE.MeshStandardMaterial({color:BLUE,roughness:.55,metalness:.1,emissive:BLUE,emissiveIntensity:.25});
function bar(h,w=1.15){const g=new THREE.Group(); // total length 2h, north at +x
 for(const s of [1,-1]){const b=new THREE.Mesh(new THREE.BoxGeometry(h,w,w*.8),s>0?mR:mB);b.position.x=s*h/2;g.add(b);
  const z=Math.min(.85,h*.8);const l=new THREE.Mesh(new THREE.PlaneGeometry(z,z),s>0?LN:LS);l.position.set(s*h/2,0,w*.4+.01);g.add(l)}
 scene.add(g);return g}
// ---- field: two-pole lines traced once, particles stream north to south along them ----
const lines=[];for(let k=0;k<11;k++){const a0=.22+k*.235;let x=1+Math.cos(a0)*.1,y=Math.sin(a0)*.1;const L=[[x,y]];
 for(let i=0;i<1600;i++){const r1=Math.pow((x-1)**2+y*y,1.5),r2=Math.pow((x+1)**2+y*y,1.5);let bx=(x-1)/r1-(x+1)/r2,by=y/r1-y/r2;const m=Math.hypot(bx,by);x+=bx/m*.03;y+=by/m*.03;if(i%3==0)L.push([x,y]);if(Math.hypot(x+1,y)<.1)break;if(Math.hypot(x,y)>7)break}
 if(Math.hypot(x+1,y)<.2)lines.push(L)}
function field(n,size,strands=true){const g=new THREE.Group(),P=ctx.glowPoints(n,size);P.frustumCulled=false;g.add(P);const d=[];
 for(let i=0;i<n;i++){const k=Math.floor(rnd()*lines.length),a=Math.floor(rnd()*16)/16*6.283+.1;d.push([k,a,rnd(),.75+rnd()*.5,(rnd()-.5)*.03])}
 const sm=new THREE.LineBasicMaterial({color:0x8a7bff,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false});
 if(strands)for(let k=0;k<lines.length;k++)for(let j=0;j<8;j++){const a=j/8*6.283+.1;g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(lines[k].map(q=>V(q[0],q[1]*Math.cos(a),q[1]*Math.sin(a)))),sm))}
 const pos=P.userData.pos,col=P.userData.col;
 g.userData.update=(t,o=1,sp=.22)=>{g.visible=o>.01;if(!g.visible)return;P.material.opacity=o;sm.opacity=.2*o;
  for(let i=0;i<n;i++){const q=d[i],L=lines[q[0]],u=(q[2]+t*sp*q[3]*(60/(L.length+20)))%1,f=u*(L.length-1),i0=Math.floor(f),w=f-i0,A=L[i0],B=L[Math.min(i0+1,L.length-1)];
   const x=A[0]+(B[0]-A[0])*w,y=A[1]+(B[1]-A[1])*w+q[4];pos[i*3]=x;pos[i*3+1]=y*Math.cos(q[1]);pos[i*3+2]=y*Math.sin(q[1]);
   const b=.9;col[i*3]=b*(.22+1.0*Math.pow(1-u,1.6));col[i*3+1]=b*(.2+.35*Math.sin(u*3.14));col[i*3+2]=b*(.3+1.0*Math.pow(u,.8))}
  P.userData.g.attributes.position.needsUpdate=true;P.userData.g.attributes.color.needsUpdate=true};
 scene.add(g);return g}
const M0=bar(2),M1=bar(1),M2=bar(1),F0=field(7000,.06),F1=field(3500,.05),F2=field(3500,.05);
// ---- knife: blade in the y-z plane so it falls across the bar ----
const knife=new THREE.Group();scene.add(knife);
{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(3.4,0);s.quadraticCurveTo(4.7,.15,5,1.05);s.lineTo(0,1.15);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});
 const b=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xcfd9e6,metalness:.55,roughness:.25,emissive:0x33414f,emissiveIntensity:.8}));b.rotation.y=Math.PI/2;b.position.set(-.035,0,2.1);knife.add(b);
 const e=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,3.4),ctx.glow(0xbfeaff,2));e.position.set(0,-.02,.4);knife.add(e);
 const h=new THREE.Mesh(new THREE.CapsuleGeometry(.3,1.7,8,16),new THREE.MeshStandardMaterial({color:0x2b2430,roughness:.5}));h.rotation.x=Math.PI/2;h.position.set(0,.72,3.2);knife.add(h);
 for(const z of [2.7,3.5]){const r=new THREE.Mesh(new THREE.SphereGeometry(.08,12,12),ctx.glow(0xffc46b,1.1));r.position.set(-.28,.72,z);knife.add(r)}}
// ---- sparks ----
const NS=900,sp=ctx.glowPoints(NS,.075),sd=[];sp.frustumCulled=false;scene.add(sp);for(let i=0;i<NS;i++){const a=rnd()*6.283,u=rnd()*1.5-.5,v=1.5+rnd()*7;sd.push([Math.cos(a)*v,u*v,Math.sin(a)*v]);const b=.8+rnd();sp.userData.col.set([1.3*b,.75*b,.3*b],i*3)}
const sparks=(age,y=.5)=>{sp.visible=age>0&&age<.8;if(!sp.visible)return;const q=age*.9;for(let i=0;i<NS;i++){const d=sd[i];sp.userData.pos.set([d[0]*q,y+d[1]*q-3.5*q*q,d[2]*q],i*3)}sp.userData.g.attributes.position.needsUpdate=true;sp.material.opacity=1-age/.8};
// ---- electron lattice: each electron is a sphere with a red and blue compass needle ----
const NX=7,NY=7,NZ=1,N=NX*NY*NZ,SP=.95,lat=new THREE.Group();scene.add(lat);
const IM=(g,m)=>{const o=new THREE.InstancedMesh(g,m,N);o.frustumCulled=false;lat.add(o);return o};
const mCore=new THREE.MeshStandardMaterial({color:0xffc850,roughness:.35,emissive:0xff9020,emissiveIntensity:.25});
const iS=IM(new THREE.SphereGeometry(.17,20,20),mCore);
const gT=new THREE.ConeGeometry(.17,.34,16);gT.rotateZ(-Math.PI/2);gT.translate(.42,0,0);const gTs=new THREE.CylinderGeometry(.075,.075,.3,10);gTs.rotateZ(Math.PI/2);gTs.translate(.2,0,0);
const gB=new THREE.CylinderGeometry(.075,.075,.42,10);gB.rotateZ(Math.PI/2);gB.translate(-.27,0,0);
const iT=IM(gT,ctx.glow(RED,1.15)),iTs=IM(gTs,ctx.glow(RED,1.15)),iB=IM(gB,ctx.glow(0x2f7bff,1.3));
const site=[];for(let x=0;x<NX;x++)for(let y=0;y<NY;y++)for(let z=0;z<NZ;z++){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u);
 const q=new THREE.Quaternion().setFromUnitVectors(V(1,0,0),V(Math.cos(a)*s,Math.sin(a)*s,u*.6).normalize());
 site.push({p:V((x-3)*SP,(y-3)*SP,0),q,ph:rnd()*6.283,ax:V(rnd()-.5,rnd()-.5,rnd()-.5).normalize()})}
const CI=site.findIndex(s=>s.p.length()<.01);site[CI].q.setFromUnitVectors(V(1,0,0),V(.45,.85,.2).normalize());
const Mx=new THREE.Matrix4(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),ID=new THREE.Quaternion(),ONE=V(1,1,1),PP=V(0,0,0);
// al(site) gives 0..1 alignment; jit = thermal jiggle
const setLat=(t,al,jit=0,wob=.25)=>{site.forEach((s,i)=>{Q.copy(s.q).slerp(ID,al(s));const a=al(s);
  Q2.setFromAxisAngle(s.ax,Math.sin(t*3+s.ph)*wob*(1-a*.8)+Math.sin(t*17+s.ph*3)*jit*.9);Q.premultiply(Q2);
  PP.copy(s.p).add(V(Math.sin(t*31+s.ph),Math.cos(t*27+s.ph*2),Math.sin(t*23+s.ph*5)).multiplyScalar(jit*.13));
  Mx.compose(PP,Q,ONE);for(const o of [iS,iT,iTs,iB])o.setMatrixAt(i,Mx)});for(const o of [iS,iT,iTs,iB])o.instanceMatrix.needsUpdate=true};
// ghost shell so the lattice reads as the inside of a bar magnet
const ghost=new THREE.Group();scene.add(ghost);const gm=[RED,BLUE].map(c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.14,depthWrite:false,blending:THREE.AdditiveBlending}));
const ge=[RED,BLUE].map(c=>new THREE.LineBasicMaterial({color:new THREE.Color(c).multiplyScalar(1.6),transparent:true}));
[1,-1].forEach((s,i)=>{const g=new THREE.BoxGeometry(3.5,6.9,1.5);const b=new THREE.Mesh(g,gm[i]);b.position.x=s*1.75;ghost.add(b);const e=new THREE.LineSegments(new THREE.EdgesGeometry(g),ge[i]);e.position.x=s*1.75;ghost.add(e)});
// embers for the heat shot
const NE=2200,em=ctx.glowPoints(NE,.17),ed=[];em.frustumCulled=false;scene.add(em);for(let i=0;i<NE;i++){ed.push([(rnd()-.5)*8,rnd()*11,(rnd()-.5)*5,1.5+rnd()*3,rnd()*6]);const b=.5+rnd()*.8;em.userData.col.set([1.4*b,.5*b,.08*b],i*3)}
// ---- fridge with a horseshoe magnet and a note ----
const fr=new THREE.Group();scene.add(fr);
{const rb=(w,h,d,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:4})};
 const sk=new THREE.MeshStandardMaterial({color:0x1c8f8a,roughness:.35,metalness:.15});
 const a=new THREE.Mesh(rb(5,2.3,2.4,.3),sk);a.position.set(0,3.65,-2.5);fr.add(a);const b=new THREE.Mesh(rb(5,7,2.4,.3),sk);b.position.set(0,-1.2,-2.5);fr.add(b);
 const hm=new THREE.MeshStandardMaterial({color:0xe8eef5,metalness:.6,roughness:.2,emissive:0x445566,emissiveIntensity:.5});
 for(const [y,l] of [[3.5,1],[.4,2.2]]){const h=new THREE.Mesh(new THREE.CapsuleGeometry(.11,l,6,12),hm);h.position.set(-2,y,.25);fr.add(h)}}
const note=new THREE.Mesh(new THREE.PlaneGeometry(1.9,2.1),new THREE.MeshStandardMaterial({color:0xd9c46a,side:THREE.DoubleSide,roughness:.9}));scene.add(note);
const shoe=new THREE.Group();scene.add(shoe);
{const R=.72,r=.27,t=new THREE.Mesh(new THREE.TorusGeometry(R,r,16,48,Math.PI/2),mR);shoe.add(t);const t2=new THREE.Mesh(new THREE.TorusGeometry(R,r,16,48,Math.PI/2),mB);t2.rotation.z=Math.PI/2;shoe.add(t2);
 const st=new THREE.MeshStandardMaterial({color:0xe6edf5,metalness:.5,roughness:.25,emissive:0x556070,emissiveIntensity:.5});
 for(const s of [1,-1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.7,20),s>0?mR:mB);l.position.set(s*R,-.35,0);shoe.add(l);const c=new THREE.Mesh(new THREE.CylinderGeometry(r*1.02,r*1.02,.32,20),st);c.position.set(s*R,-.85,0);shoe.add(c)}}
// quantum haze: two ripples of particles orbiting the horseshoe
const NQ=5000,qz=ctx.glowPoints(NQ,.05),qd=[];qz.frustumCulled=false;scene.add(qz);for(let i=0;i<NQ;i++){qd.push([rnd()*6.283,1.45+rnd()*1.5,rnd()*6.283,.5+rnd()]);const c=rnd()<.5,b=.5+rnd()*.5;qz.userData.col.set(c?[1.1*b,.25*b,.5*b]:[.25*b,.6*b,1.3*b],i*3)}
const warp=ctx.streaks(240);
const all=[M0,M1,M2,F0,F1,F2,knife,sp,lat,ghost,em,fr,note,shoe,qz,warp];
const show=(...g)=>all.forEach(o=>o.visible=g.includes(o));
const cam=(a,e,d)=>V(Math.sin(a)*Math.cos(e)*d,Math.sin(e)*d,Math.cos(a)*Math.cos(e)*d);
return (t,shot,p)=>{
 const seg=ctx.seg.find(s=>s.shot==shot),T=t-seg.start,D=seg.end-seg.start;camera.fov=42;
 for(const g of [M0,M1,M2,F0,F1,F2,knife,lat,ghost]){g.rotation.set(0,0,0);g.position.set(0,0,0);g.scale.setScalar(1)}
 F0.scale.setScalar(1.75);mCore.color.set(0xffc850);mCore.emissive.set(0xff9020);
 if(shot=='hook'){show(M0,F0,knife);const hit=.95,q=eOut(cl(T/.55));
  F0.userData.update(t,1);knife.position.y=T<hit?4.6-eIn(cl((T-.35)/(hit-.35)))*4.05:.55+.55*eOut(cl((T-hit)/.25))+Math.sin(T*22)*.03;
  sparks(T-hit,.55);const sh=T>hit?Math.max(0,1-(T-hit)/.45)*.22:0;
  camera.position.copy(cam(.62-p*.1,.32,40-q*26.5-p*1.2));camera.position.x+=Math.sin(t*71)*sh;camera.position.y+=Math.cos(t*57)*sh;ctx.look=V(0,-.55,0);ctx.roll=.14*(1-q)+.06}
 else if(shot=='snap'){const cut=.38,s=eOut(cl((T-cut)/.5));show(M1,M2,F1,F2);if(T<cut){show(M0,F0);F0.userData.update(t,1)}
  else{const gap=1.05+s*.55;M1.position.set(gap*.55,gap*1.02-.9,0);M2.position.set(-gap*.55,-gap*1.02+.9,0);
   M1.rotation.z=-s*.16+Math.sin(t*1.6)*.05;M2.rotation.z=-s*.16+Math.sin(t*1.6+2)*.05;
   M1.position.y+=.15;M2.position.y-=.3;const pop=1+.25*Math.exp(-7*(T-cut));M1.scale.setScalar(pop);M2.scale.setScalar(pop);
   [[F1,M1],[F2,M2]].forEach(([f,m])=>{f.position.copy(m.position);f.rotation.copy(m.rotation);f.scale.setScalar(.88);f.userData.update(t,ease(cl((T-cut)/.6))*.9)})}
  sparks(T-cut,0);const dv=eIn(cl((p-.72)/.28));const c=cam(-.35+p*.5,.14,12.2-p*1.4);ctx.look=lerpV(V(0,-.85,0),M1.position,dv);camera.position.copy(lerpV(c,V(M1.position.x+.5,M1.position.y,2.2),dv))}
 else if(shot=='electron'){show(lat,F1);setLat(t,()=>0,0,.18);F1.scale.setScalar(.42);F1.quaternion.copy(site[CI].q);F1.userData.update(t,ease(cl(T/.7)),.3);
  const q=eOut(cl(T/.9));camera.position.copy(cam(-.5+p*.9,.12,9-q*5.9+p*.4));ctx.look=V(0,-.2,0)}
 else if(shot=='random'){show(lat);setLat(t,()=>0,0,.55);const q=eOut(cl(p/.6));lat.rotation.y=Math.sin(t*.5)*.2;camera.position.copy(cam(.4-p*.6,.1,3.6+q*15));ctx.look=V(0,-1.6*q,0)}
 else if(shot=='cta'){show(M1,M2,F0);const pull=.5+.5*Math.sin(t*2.2);M1.rotation.z=Math.PI/2+Math.sin(t*.9)*.05;M2.rotation.z=Math.PI/2-Math.sin(t*.9)*.05;
  M1.scale.setScalar(.85);M2.scale.setScalar(.85);M1.position.set(0,2.0-pull*.25,0);M2.position.set(0,-2.35+pull*.25,0);F0.rotation.z=Math.PI/2;F0.position.y=-.35;F0.scale.setScalar(2.9);F0.userData.update(t,.6,.15);
  camera.position.copy(cam(-.4+p*.5,.06,18));ctx.look=V(0,-1.15,0)}
 else if(shot=='align'){show(lat,ghost,F0);const w=-5+ease(cl(p/.62))*10.5;setLat(t,s=>ease(cl((w-s.p.x)/1.6)));
  const on=ease(cl((p-.5)/.25));ge.forEach(m=>m.opacity=.35+.65*on);gm.forEach(m=>m.opacity=.04+.12*on);F0.scale.setScalar(3.1);F0.userData.update(t,on*.9,.3);
  camera.position.copy(cam(-.45+p*.75,.16,19.5+on*2.5-p));ctx.look=V(0,-1.6,0)}
 else if(shot=='heat'){const h=ease(cl(p/.55)),br=ease(cl((p-.25)/.3));show(lat,ghost,em,F0);setLat(t,()=>1-br,h*.8);
  ge.forEach(m=>m.opacity=1-br*.9);gm.forEach(m=>m.opacity=.14*(1-br));mCore.color.set(0xffc850).lerp(new THREE.Color(1,.25,.05),h);mCore.emissive.set(0xff9020).lerp(new THREE.Color(1.5,.25,0),h);
  F0.scale.setScalar(3.1);F0.userData.update(t,(1-br)*.9,.3);
  for(let i=0;i<NE;i++){const e=ed[i];em.userData.pos.set([e[0]+Math.sin(t*2+e[4])*.3,(e[1]+t*e[3])%11-6,e[2]],i*3)}em.userData.g.attributes.position.needsUpdate=true;em.material.opacity=h;
  camera.position.copy(cam(.3-p*.25,.1,20.5-eOut(p)*3)).add(V(Math.sin(t*43),Math.cos(t*37),0).multiplyScalar(h*.04));ctx.look=V(0,-1.55,0)}
 else if(shot=='fridge'){show(fr,note,shoe,qz);const hit=.5,q=eIn(cl(T/hit)),end=V(.35,1.05,.25);shoe.position.copy(lerpV(V(3.2,3.4,7),end,q));shoe.rotation.set((1-q)*1.5,(1-q)*2,-.12+(1-q)*2);
  const fall=eIn(cl((p-.72)/.28)); // no quantum physics: the magnet lets go
  shoe.position.y-=fall*6;shoe.position.z+=fall*1;shoe.rotation.z-=fall*1.6;note.position.set(.35+Math.sin(fall*6)*.5,.1-fall*2.6,.16+fall*.5);note.rotation.set(-fall*.5,0,.05+Math.sin(fall*5)*.4);
  const o=ease(cl((T-hit)/.5))*(1-cl((p-.62)/.12));qz.visible=o>.01;qz.material.opacity=o;
  for(let i=0;i<NQ;i++){const d=qd[i],a=d[0]+t*d[3]*1.6,r=d[1]+Math.sin(a*6+t*5)*.13;qz.userData.pos.set([end.x+Math.cos(a)*r,end.y-.1+Math.sin(a)*r,.55+Math.sin(d[2]+t*2)*.3],i*3)}qz.userData.g.attributes.position.needsUpdate=true;
  const sh=T>hit?Math.max(0,1-(T-hit)/.3)*.1:0;camera.position.set(3.4-p*3,1.6+Math.sin(t*60)*sh,13.5-eOut(p)*2);ctx.look=V(.1,.1,0)}
 else{ // exit: ride the knife down into the magnet
  show(M0,F0,knife);F0.userData.update(t,1,.4);const q=eIn(cl((p-.15)/.85));knife.position.y=4.2-ease(cl(p/.5))*1.1-q*2.5;
  camera.position.copy(lerpV(cam(.95,.42,15),V(.9,2.1,2.2),q));ctx.look=lerpV(V(0,.5,0),V(0,.3,0),q);camera.fov=42+34*q;ctx.roll=.06+q*.45;
  if(p>.6){warp.visible=true;warp.position.copy(camera.position);warp.quaternion.copy(camera.quaternion);warp.userData.update(t,60,1+3*q)}}
 if(shot!='hook'&&shot!='snap')sp.visible=false;
 camera.updateProjectionMatrix();
};}
