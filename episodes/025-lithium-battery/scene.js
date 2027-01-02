// How a lithium battery works. Cyan = lithium ions, yellow = electrons, blue grey sheets = graphite, magenta = metal oxide.
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV}=ctx;
const starF=ctx.stars(2200);ctx.bloom.strength=.5;ctx.bloom.threshold=.6;ctx.bloom.radius=.45;
scene.add(new THREE.AmbientLight(0x8090c0,.9));
const key=new THREE.DirectionalLight(0xfff0dd,2.3);key.position.set(4,7,8);scene.add(key);
const rim=new THREE.DirectionalLight(0x6fa0ff,2);rim.position.set(-6,3,-5);scene.add(rim);
// ---- phone (5.2 tall) with swappable screens ----
const rr=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
const screen=(lvl,col,txt,bg)=>{const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,1024);gr.addColorStop(0,bg[0]);gr.addColorStop(1,bg[1]);g.fillStyle=gr;g.fillRect(0,0,512,1024);
 if(lvl!==null){g.lineWidth=18;g.strokeStyle='#8d97a8';g.beginPath();g.roundRect(136,250,240,440,44);g.stroke();g.fillStyle='#8d97a8';g.beginPath();g.roundRect(206,205,100,34,12);g.fill();
  const h=392*lvl;g.fillStyle=col;g.beginPath();g.roundRect(160,274+392-h,192,h,Math.min(24,h/2));g.fill();
  g.font='900 116px M, sans-serif';g.textAlign='center';g.fillStyle=col;g.fillText(txt,256,850)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const SC={full:screen(1,'#27c46b','100%',['#0b1f3a','#123a5a']),low:screen(.07,'#ff3045','1%',['#26070d','#12040a']),off:screen(null,'','',['#020306','#05070c'])};
function phone(){const g=new THREE.Group();
 const body=new THREE.Mesh(new THREE.ExtrudeGeometry(rr(2.6,5.2,.38),{depth:.24,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:4}),new THREE.MeshStandardMaterial({color:0x8fa3c4,metalness:.65,roughness:.28,emissive:0x1a2438,emissiveIntensity:.8}));body.position.z=-.3;g.add(body);
 const sg=new THREE.ShapeGeometry(rr(2.42,5.02,.3),12),p=sg.attributes.position,uv=sg.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/2.42+.5,p.getY(i)/5.02+.5);
 const m=new THREE.MeshBasicMaterial({map:SC.full,color:0xd0d0d0});const s=new THREE.Mesh(sg,m);s.position.z=.015;g.add(s);
 const cam=new THREE.Mesh(new THREE.CapsuleGeometry(.06,.34,6,12),new THREE.MeshBasicMaterial({color:0}));cam.rotation.z=Math.PI/2;cam.position.set(0,2.24,.02);cam.scale.z=.2;g.add(cam);
 g.userData.m=m;scene.add(g);return g}
const PH=phone(),ph=phone();ph.scale.setScalar(.4);
// ---- 3D bolt that shatters in the hook ----
const bs=new THREE.Shape();[[.25,1.1],[-.62,-.12],[-.08,-.12],[-.25,-1.1],[.62,.2],[.08,.2]].forEach((q,i)=>i?bs.lineTo(q[0],q[1]):bs.moveTo(q[0],q[1]));
const bolt=new THREE.Mesh(new THREE.ExtrudeGeometry(bs,{depth:.25,bevelEnabled:true,bevelSize:.05,bevelThickness:.05}),new THREE.MeshStandardMaterial({color:0xffcf2a,emissive:0xffa800,emissiveIntensity:.75,roughness:.35}));scene.add(bolt);
const NS=2600,sh=ctx.glowPoints(NS,.11),sd=[];sh.frustumCulled=false;scene.add(sh);
for(let i=0;i<NS;i++){let x,y;do{x=(rnd()-.5)*1.3;y=(rnd()-.5)*2.2}while(Math.abs(x-y*.25)>.38);const a=rnd()*6.283,v=.5+rnd()*3.4;sd.push([x,y,Math.cos(a)*v+x*2,Math.sin(a)*v+y*1.2,rnd()*4]);const b=.6+rnd()*.8;sh.userData.col.set([1.2*b,.72*b,.12*b],i*3)}
// ---- cell ----
const cell=new THREE.Group();scene.add(cell);
const SY=[-1.1,-.55,0,.55,1.1],GY=[-.825,-.275,.275,.825],LZ=[-.78,-.26,.26,.78];
// graphite: honeycomb sheets, x from -3.5 to -1.1
{const a=.17,at=[],bd=[];for(let i=-20;i<20;i++)for(let j=-12;j<12;j++)for(const o of [0,1]){const x=i*Math.sqrt(3)*a+(j&1?Math.sqrt(3)*a/2:0),z=j*1.5*a+(o?a:0);const inn=(x,z)=>x>-1.22&&x<1.22&&z>-1.12&&z<1.12;if(!inn(x,z))continue;at.push([x-2.3,z]);
  const nb=o?[[0,a],[Math.sqrt(3)*a/2,-a/2],[-Math.sqrt(3)*a/2,-a/2]]:[];for(const n of nb)if(inn(x+n[0],z+n[1]))bd.push([x-2.3,z,x-2.3+n[0],z+n[1]])}
 const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.052,10,8),new THREE.MeshStandardMaterial({color:0x8296b8,roughness:.4,metalness:.3,emissive:0x1c2c4c}),at.length*5),M=new THREE.Matrix4();let k=0;const L=[];
 for(const y of SY){for(const q of at){M.makeTranslation(q[0],y,q[1]);im.setMatrixAt(k++,M)}for(const b of bd)L.push(b[0],y,b[1],b[2],y,b[3])}
 im.frustumCulled=false;cell.add(im);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L,3));cell.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x6f8fd0})));
 for(const y of SY){const pl=new THREE.Mesh(new THREE.BoxGeometry(2.5,.025,2.3),new THREE.MeshStandardMaterial({color:0x39508a,transparent:true,opacity:.38,depthWrite:false}));pl.position.set(-2.3,y,0);cell.add(pl)}}
// metal oxide: layers of octahedra, x from 1.1 to 3.5
{const n=7*6*5,im=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.235),new THREE.MeshStandardMaterial({color:0xd0368f,roughness:.4,metalness:.1,emissive:0x5a0c3c,emissiveIntensity:.8,flatShading:true}),n),M=new THREE.Matrix4(),Q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.PI/4,0)),S=V(1,.62,1);let k=0;
 for(const y of SY)for(let i=0;i<7;i++)for(let j=0;j<6;j++){M.compose(V(1.24+i*.353,y,-.9+j*.36),Q,S);im.setMatrixAt(k++,M)}im.frustumCulled=false;cell.add(im)}
// porous separator: one hole per ion lane
{const s=new THREE.Shape();s.moveTo(-1.25,-1.4);s.lineTo(1.25,-1.4);s.lineTo(1.25,1.4);s.lineTo(-1.25,1.4);s.closePath();for(const y of GY)for(const z of LZ){const h=new THREE.Path();h.absarc(-z,y,.19,0,6.2832,true);s.holes.push(h)}
 const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false,curveSegments:20}),new THREE.MeshStandardMaterial({color:0xe6edf8,roughness:.6,transparent:true,opacity:.82,emissive:0x2a3348}));m.rotation.y=-Math.PI/2;m.position.x=.06;m.scale.x=-1;m.material.side=THREE.DoubleSide;cell.add(m)}
// current collectors
const plate=(x,c,e)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.14,2.9,2.5),new THREE.MeshStandardMaterial({color:c,metalness:.6,roughness:.3,emissive:e}));m.position.set(x,0,0);cell.add(m)};
plate(-3.65,0xd98245,0x4a2208);plate(3.65,0xc3cedd,0x2a3442);
// ions
const NI=80,ion=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,20,16),new THREE.MeshStandardMaterial({color:0x1596c8,emissive:0x0a7fb0,emissiveIntensity:.55,roughness:.4}),NI);ion.frustumCulled=false;cell.add(ion);
ion.material.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(.75,.03,.01),clamp((vColor.r-1.)/4.,0.,1.));')};
const id=[];for(const y of GY)for(const z of LZ)for(let i=0;i<5;i++)id.push({y,z,i,ph:rnd()*6.283,d:rnd(),stuck:false});
[3,16,27,38,44,52,59,66,71,77].forEach(k=>id[k].stuck=true);
const M=new THREE.Matrix4(),Qi=new THREE.Quaternion(),C=new THREE.Color(),cIon=new THREE.Color(1,1,1),cDead=new THREE.Color(9,.12,.02);
// u: 0 in graphite, 1 in oxide; dead: 0..1 for stuck ions
const setIons=(t,u,dead=0,jit=.02)=>{id.forEach((d,k)=>{let q=ease(cl(u(d,k))),x=-3.3+d.i*.48+q*(1.3+3.3-(0));x=(1-q)*(-3.28+d.i*.48)+q*(1.3+d.i*.48);
  let y=d.y,z=d.z,s=1;if(d.stuck&&dead>0){const px=-1.0+(d.d-.5)*.18;x=x+(px-x)*ease(cl(dead*3));C.copy(cIon).lerp(cDead,cl(dead*2.2-.4));s=1.1}else C.copy(cIon);
  x+=Math.sin(t*9+d.ph)*jit;y+=Math.cos(t*11+d.ph*2)*jit;z+=Math.sin(t*10+d.ph*3)*jit;M.compose(V(x,y,z),Qi,V(s,s,s));ion.setMatrixAt(k,M);ion.setColorAt(k,C)});ion.instanceMatrix.needsUpdate=true;ion.instanceColor.needsUpdate=true};
// trapped crust on the graphite face
const NC=1800,crust=ctx.glowPoints(NC,.075);crust.material.blending=THREE.NormalBlending;cell.add(crust);for(let i=0;i<NC;i++){crust.userData.pos.set([-1.0+(rnd()-.5)*.22,(rnd()-.5)*2.5,(rnd()-.5)*2.3],i*3);const b=.3+rnd()*.5;crust.userData.col.set([b*1.1,b*.5,b*.22],i*3)}
// ---- wire over the top, through the phone ----
const PY=3.15;
const curve=new THREE.CatmullRomCurve3([V(-3.65,1.4,0),V(-3.65,2.3,0),V(-3.2,PY,0),V(-2,PY+.12,0),V(0,PY+.05,-.12),V(2,PY+.12,0),V(3.2,PY,0),V(3.65,2.3,0),V(3.65,1.4,0)],false,'catmullrom',.4);
const wire=new THREE.Mesh(new THREE.TubeGeometry(curve,160,.085,12),new THREE.MeshStandardMaterial({color:0xc87438,metalness:.6,roughness:.35,emissive:0x3a1a06}));scene.add(wire);
const NE=46,el=new THREE.InstancedMesh(new THREE.SphereGeometry(.12,16,12),ctx.glow(0xffb800,1.05),NE);el.frustumCulled=false;scene.add(el);
const tr=ctx.glowPoints(3200,.1);tr.frustumCulled=false;scene.add(tr);const td=[];for(let i=0;i<3200;i++){td.push([rnd(),rnd()*6.283,.1+rnd()*.16]);const b=.12+rnd()*.22;tr.userData.col.set([b,b*.7,b*.1],i*3)}
const flow=(t,dir,amt=1)=>{for(let k=0;k<NE;k++){const u=(((k/NE+t*.2*dir)%1)+1)%1;const p=curve.getPointAt(u);p.z+=.13;const s=amt*(.9+.15*Math.sin(t*12+k));M.compose(p,Qi,V(s,s,s));el.setMatrixAt(k,M)}el.instanceMatrix.needsUpdate=true;
 for(let i=0;i<3200;i++){const d=td[i],u=(((d[0]+t*.2*dir)%1)+1)%1,p=curve.getPointAt(u);tr.userData.pos.set([p.x+Math.cos(d[1]+t*3)*d[2],p.y+Math.sin(d[1]+t*3)*d[2],p.z+d[2]*Math.cos(d[1])],i*3)}tr.userData.g.attributes.position.needsUpdate=true;tr.material.opacity=amt};
// free electrons bouncing off the separator (wall shot)
const NB=14,eb=new THREE.InstancedMesh(new THREE.SphereGeometry(.1,16,12),ctx.glow(0xffd21f,1.35),NB);eb.frustumCulled=false;cell.add(eb);const bd=[];for(let i=0;i<NB;i++)bd.push([(Math.floor(rnd()*5)-2)*.55,(Math.floor(rnd()*3)-1)*.52,rnd(),.9+rnd()*.5]);
const ring=[];for(let i=0;i<NB;i++){const r=new THREE.Mesh(new THREE.RingGeometry(.8,1,32),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,.35,.2),transparent:true,side:THREE.DoubleSide,depthWrite:false}));r.rotation.y=Math.PI/2;cell.add(r);ring.push(r)}
const bounce=(t)=>{for(let i=0;i<NB;i++){const b=bd[i],c=(t*b[3]+b[2])%1,x=c<.5?-.95+(.77)*Math.pow(c/.5,1.6):-.18-.77*eOut((c-.5)/.5);M.compose(V(x,b[0],b[1]),Qi,V(1,1,1));eb.setMatrixAt(i,M);
  const q=cl((c-.5)/.3);ring[i].visible=c>.5&&q<1;ring[i].position.set(-.1,b[0],b[1]);ring[i].scale.setScalar(.08+q*.3);ring[i].material.opacity=1-q}eb.instanceMatrix.needsUpdate=true};
// ---- rocking chair rails ----
const rails=new THREE.Group();cell.add(rails);{const wd=new THREE.MeshStandardMaterial({color:0xb8743a,roughness:.55,emissive:0x2c1404});
 for(const z of [-1.05,1.05]){const r=new THREE.Mesh(new THREE.TorusGeometry(9,.13,12,80,.98),wd);r.rotation.z=-Math.PI/2-.49;r.position.set(0,6.75,z);rails.add(r);for(const x of [-2.7,2.7]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.62,12),wd);l.position.set(x,-1.62,z);rails.add(l)}}
 const b=new THREE.Mesh(new THREE.BoxGeometry(7.5,.12,2.6),wd);b.position.y=-1.48;rails.add(b)}
// charger plug sparks for the rock shot reuse the wire flow in reverse
const warp=ctx.streaks(260);
const all=[PH,ph,bolt,sh,cell,wire,el,tr,warp];
const show=(...g)=>all.forEach(o=>o.visible=g.includes(o));
// camera helper: keeps the target about 110px above centre, in the clear band
const aim=(pos,tg)=>{const o=pos.distanceTo(tg)*.066;camera.position.copy(pos);camera.position.y-=o;ctx.look=tg.clone();ctx.look.y-=o};
return (t,shot,p,i)=>{
 const s0=ctx.seg[i].start,lt=t-s0;camera.fov=42;starF.rotation.y=t*.01;
 cell.rotation.set(0,0,0);cell.position.set(0,0,0);rails.visible=crust.visible=eb.visible=false;ring.forEach(r=>r.visible=false);
 ph.position.set(0,PY+.15,.15);ph.rotation.set(0,0,0);ph.userData.m.map=SC.full;ph.userData.m.color.setScalar(.8);PH.position.set(0,0,0);PH.userData.m.map=SC.full;PH.userData.m.color.setScalar(.8);
 if(shot=='hook'){const hit=1.0,q=eOut(cl(p/.35));show(PH,t<hit?bolt:sh);
  PH.rotation.set(.05,-.55+.5*q+Math.sin(t*2)*.05,.06*(1-q));
  bolt.position.set(0,.35,1+.15*Math.sin(t*5));bolt.rotation.y=(1-q)*3+Math.sin(t*3)*.3;bolt.scale.setScalar(.95+.5*eIn(cl(t/hit)));
  const a=t-hit;if(a>0){const e=eOut(cl(a/1.5));for(let k=0;k<NS;k++){const d=sd[k];sh.userData.pos.set([d[0]*1.4+d[2]*e*.9,.35+d[1]*1.4+d[3]*e*.9-a*a*.5,1+d[4]*e],k*3)}sh.userData.g.attributes.position.needsUpdate=true;sh.material.opacity=1-ease(cl(a/1.7))}
  const k=a>0?Math.exp(-a*5)*.22:(1-q)*.12;aim(lerpV(V(3,2,26),V(.5,.4,15.5),q).add(V(Math.sin(t*67)*k,Math.cos(t*53)*k,-p*1.2)),V(0,0,0));ctx.roll=(1-q)*.2}
 else if(shot=='tease'){show(cell);setIons(t,d=>.0,cl((p-.5)/.5)*.6,.05);aim(lerpV(V(3.4,1.9,6.4),V(.9,.75,4.3),eOut(p)),lerpV(V(-2.2,0,0),V(-1.5,0,0),p));ctx.roll=-.06+.08*p}
 else if(shot=='garage'){show(cell);setIons(t,d=>1-cl((p*1.5-(d.i*.1)-d.d*.35)/.5),0,.02);const a=-.55+p*.5;aim(V(-.9+Math.sin(a)*12.5,2.6,Math.cos(a)*12.5),V(-.9+.3*(1-p),0,0))}
 else if(shot=='wall'){show(cell);eb.visible=true;setIons(t,d=>cl((p*1.35-(4-d.i)*.09-d.d*.3)/.6),0,.03);bounce(t);const a=-.75+p*.3;aim(V(Math.sin(a)*(8-p),1.3,Math.cos(a)*(8-p)),V(-.1,0,0))}
 else if(shot=='cta'){show(cell,ph,wire);setIons(t,d=>.5+.5*Math.sin(t*1.1+d.d*1.2),0,.02);const a=-.3+p*.35;camera.position.set(Math.sin(a)*22,2.2,Math.cos(a)*22);ctx.look=V(0,-1,0)}
 else if(shot=='wire'){show(cell,ph,wire,el,tr);setIons(t,d=>cl((p*1.3-(4-d.i)*.08-d.d*.25)/.7),0,.02);flow(t,1,cl(lt/.3));
  const on=ease(cl((p-.3)/.15));ph.userData.m.map=on>.05?SC.full:SC.off;ph.userData.m.color.setScalar(.8*Math.max(.15,on)*(1+.12*Math.sin(t*9)*on));ph.scale.setScalar(.4*(1+.12*Math.sin(Math.PI*cl((p-.3)/.15))));
  const tg=p<.4?lerpV(V(-2.6,1.9,0),V(-.3,2.9,0),ease(p/.4)):lerpV(V(-.3,2.9,0),V(0,1.35,0),ease(cl((p-.4)/.35)));const ds=p<.4?9-1*p:lerpV(V(8.6,0,0),V(21,0,0),ease(cl((p-.4)/.35))).x-p*.5;
  aim(tg.clone().add(V(-.25*ds*(1-p),.1*ds,ds)),tg)}
 else if(shot=='rock'){show(cell);rails.visible=true;const w=lt*3.1,r=Math.sin(w)*.2;cell.rotation.z=-r;cell.position.set(r*2.5,0,0);setIons(t,d=>.5+.5*Math.sin(w-.5-d.d*.5)*1.25,0,.02);
  const a=.35-p*.5;aim(V(Math.sin(a)*21.5,2.4,Math.cos(a)*21.5),V(0,-.4,0))}
 else if(shot=='stuck'){show(cell);crust.visible=true;crust.material.opacity=.25+.7*p;setIons(t,d=>.5+.5*Math.sin(lt*3.4+d.d*.9-1.5)*1.2,.35+p,.02);const a=-.1+p*.3;aim(V(-1+Math.sin(a)*(8.6-1.6*p),1.3,Math.cos(a)*(8.6-1.6*p)),V(-1,0,0))}
 else if(shot=='old'){show(PH);const fl=p>.55?(Math.sin(t*38)>.1?1:.25)*(1-cl((p-.72)/.2)):1;PH.userData.m.map=p>.92?SC.off:SC.low;PH.userData.m.color.setScalar(.95*Math.max(.04,fl));
  PH.rotation.set(-.05,.45-p*.4,Math.sin(t*2)*.03);aim(lerpV(V(1,1,18.5),V(0,.2,15.2),eOut(p)),V(0,0,0))}
 else {const q=eIn(cl(p/.6));show(PH,warp);PH.userData.m.map=SC.off;PH.visible=p<.6;PH.rotation.set(-.05*(1-q),.05*(1-q),0);const e=lerpV(V(0,-.9,15.2),V(0,0,.25),q);camera.position.copy(e);ctx.look=V(0,-.9*(1-q),-5*q);
  warp.visible=p>.5;if(warp.visible){warp.position.set(0,0,e.z);warp.userData.update(t,30+70*p,2+6*p)}camera.fov=42+cl((p-.4)/.6)*42;ctx.roll=q*.5}
 camera.updateProjectionMatrix();
};}
