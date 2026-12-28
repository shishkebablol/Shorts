// Nuclear reactor = kettle. Cyan = neutrons and Cherenkov light, orange = split atoms and heat, red enamel = the kettle.
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV,mat,glow}=ctx;
const st=ctx.stars(2500);
const env=new THREE.PMREMGenerator(ctx.renderer).fromScene(new RoomEnvironment(),.04).texture;
const pm=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.3,metalness:.4,envMap:env,envMapIntensity:.13,...o});
const amb=new THREE.AmbientLight(0x55608a,.6);scene.add(amb);
const key=new THREE.DirectionalLight(0xfff0dd,2);key.position.set(-6,7,9);scene.add(key);
const rim=new THREE.DirectionalLight(0x3aa0ff,1.4);rim.position.set(7,3,-6);scene.add(rim);
const grp=()=>{const g=new THREE.Group();scene.add(g);return g};
const mesh=(g,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
const add=(c,op=1)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const D=new THREE.Object3D(),C=(r,g,b)=>new THREE.Color(r,g,b);
const place=(im,i,p,s=1,q=null)=>{D.position.copy(p);if(q)D.quaternion.copy(q);else D.quaternion.identity();typeof s=='number'?D.scale.setScalar(s):D.scale.copy(s);D.updateMatrix();im.setMatrixAt(i,D.matrix)};
const sprite=(g,c,s)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:ctx.spr,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.setScalar(s);g.add(m);return m};
// particle emitter: every particle loops through life u, fn(u,seed) gives its position, colour fades in and out
function emitter(par,n,size,col,fn){const o=ctx.glowPoints(n,size);o.frustumCulled=false;par.add(o);const s=[];for(let i=0;i<n;i++)s.push([rnd(),rnd(),rnd(),rnd()]);const a=[0,0,0];
 o.userData.run=(t,sp,k=1)=>{const {pos,col:cc,g}=o.userData;for(let i=0;i<n;i++){const q=s[i],u=(q[0]+t*sp*(.7+.6*q[3]))%1;fn(a,u,q,t);pos.set(a,i*3);const b=k*Math.min(1,u*6)*(1-u);cc[i*3]=col[0]*b;cc[i*3+1]=col[1]*b;cc[i*3+2]=col[2]*b}g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true};return o}
// ---- the power plant with one giant kettle
const PL=grp(),K=new THREE.Group();PL.add(K);
const enamel=pm(0xc4141c,{metalness:.15,roughness:.22}),steel=pm(0xb8c2d0,{metalness:.85,roughness:.25}),black=pm(0x15171c,{metalness:.2});
const prof=[[0,0],[1.75,0],[2.05,.12],[2.22,.5],[2.2,1.05],[1.98,1.75],[1.6,2.35],[1.2,2.7],[1.12,2.78]].map(q=>new THREE.Vector2(...q));
mesh(K,new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(60),96),enamel);
mesh(K,new THREE.TorusGeometry(1.16,.07,12,80),steel,0,2.76,0).rotation.x=Math.PI/2;
const lid=mesh(K,new THREE.SphereGeometry(1.13,64,24,0,6.2832,0,Math.PI/2),enamel,0,2.76,0);lid.scale.y=.38;
const knob=mesh(K,new THREE.SphereGeometry(.24,32,24),black,0,3.38,0);
mesh(K,new THREE.TorusGeometry(2.0,.09,12,96),steel,0,.08,0).rotation.x=Math.PI/2;
const hot=mesh(K,new THREE.TorusGeometry(2.05,.07,12,96),new THREE.MeshBasicMaterial({color:C(.1,1,1.5)}),0,-.1,0);hot.rotation.x=Math.PI/2;
const spC=new THREE.CatmullRomCurve3([V(1.75,.8,0),V(2.5,1.05,0),V(2.85,1.75,0),V(3.35,2.35,0)]);
{const g=new THREE.TubeGeometry(spC,50,1,28),p=g.attributes.position;for(let i=0;i<=50;i++){const c=spC.getPointAt(i/50),r=.5-.26*i/50;for(let j=0;j<=28;j++){const k=i*29+j;p.setXYZ(k,c.x+(p.getX(k)-c.x)*r,c.y+(p.getY(k)-c.y)*r,c.z+(p.getZ(k)-c.z)*r)}}g.computeVertexNormals();const m=enamel.clone();m.side=THREE.DoubleSide;mesh(K,g,m)}
const TIP=V(3.35,2.35,0),TD=spC.getTangentAt(1);{const r=mesh(K,new THREE.TorusGeometry(.25,.05,12,40),steel);r.position.copy(TIP);r.quaternion.setFromUnitVectors(V(0,0,1),TD)}
mesh(K,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-1.55,2.35,0),V(-1.75,3.5,0),V(-1.0,4.35,0),V(0,4.55,0),V(1.0,4.35,0),V(1.75,3.5,0),V(1.55,2.35,0)]),80,.13,16),black);
const badge=new THREE.Group();K.add(badge);badge.position.set(0,1.18,2.22);badge.rotation.x=-.16;
mesh(badge,new THREE.CylinderGeometry(.82,.82,.12,64),pm(0xffc400,{metalness:.05,emissive:0x2a1c00})).rotation.x=Math.PI/2;
const blk=new THREE.MeshBasicMaterial({color:0x0a0a0a});mesh(badge,new THREE.CircleGeometry(.14,32),blk,0,0,.075);
for(let i=0;i<3;i++)mesh(badge,new THREE.RingGeometry(.22,.68,32,1,i*2.0944+Math.PI/2-.5236,1.0472),blk,0,0,.075);
const towers=[[-4.6,-7,1],[4.9,-8.5,1.1]].map(([x,z,s])=>{const pr=[];for(let i=0;i<=30;i++){const y=i/30,q=(y-.72)/.72;pr.push(new THREE.Vector2(.95*Math.sqrt(1+1.7*q*q),y*4.6))}
 const m=mesh(PL,new THREE.LatheGeometry(pr,64),pm(0x5a6476,{metalness:0,roughness:.85,side:THREE.DoubleSide}),x,-.2,z);m.scale.setScalar(s);const l=sprite(PL,C(1.5,.15,.1),.7);l.position.set(x,4.6*s-.1,z+1.1*s);return{x,z,s,l}});
mesh(PL,new THREE.CylinderGeometry(3.1,3.3,.3,80),pm(0x1c222e,{roughness:.8}),0,-.4,0);
mesh(PL,new THREE.CircleGeometry(70,64),new THREE.MeshBasicMaterial({color:0x020409}),0,-.55,0).rotation.x=-Math.PI/2;
{const n=2600,o=ctx.glowPoints(n,.13);PL.add(o);for(let i=0;i<n;i++){const a=rnd()*6.283,r=5+Math.pow(rnd(),1.5)*45;let x=Math.cos(a)*r,z=Math.sin(a)*r;if(rnd()<.8){rnd()<.5?x=Math.round(x/2.5)*2.5:z=Math.round(z/2.5)*2.5}o.userData.pos.set([x,-.45,z],i*3);const b=.3+rnd()*.6;o.userData.col.set(rnd()<.8?[b*1.1,b*.6,b*.2]:[b*.3,b*.7,b],i*3)}
 for(let i=0;i<90;i++){const a=rnd()*6.283,r=5.5+rnd()*18,h=.2+rnd()*.7;mesh(PL,new THREE.BoxGeometry(.35+rnd()*.3,h,.35+rnd()*.3),mat(0x1b2436),Math.cos(a)*r,-.55+h/2,Math.sin(a)*r)}}
const core=sprite(K,C(.15,.9,1.4),.9);core.position.copy(spC.getPointAt(.72));core.visible=false;
const puffK=emitter(PL,900,.75,[.13,.16,.2],(a,u,q)=>{const L=u*4.2,w=.08+u*.95,an=q[1]*6.283,r=Math.sqrt(q[2])*w;a[0]=TIP.x+TD.x*L*.8*(1-u*.4)+Math.cos(an)*r;a[1]=TIP.y+TD.y*L*.8+u*u*2.2+Math.sin(an)*r;a[2]=Math.sin(an*2)*r});
const puffT=emitter(PL,1000,2.2,[.05,.06,.08],(a,u,q)=>{const w=towers[q[1]<.5?0:1],an=q[2]*6.283,r=(.7+u*1.8)*Math.sqrt(q[3]);a[0]=w.x+Math.cos(an)*r+u*1.4;a[1]=4.4*w.s+u*7;a[2]=w.z+Math.sin(an)*r});
const kL=new THREE.PointLight(0x30c8ff,7,0,2);kL.position.set(0,.2,3.8);PL.add(kL);
// ---- reactor core in its pool
const CO=grp(),rods=[];for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++)if(Math.hypot(i,j)<7.4&&!(i%3==0&&j%3==0))rods.push([i*.4,j*.4]);
const ctl=[];for(let i=-6;i<=6;i+=3)for(let j=-6;j<=6;j+=3)if(Math.hypot(i,j)<7.4)ctl.push([i*.4,j*.4]);
const RI=new THREE.InstancedMesh(new THREE.CylinderGeometry(.115,.115,4,14),pm(0x5d7a96,{metalness:.7}),rods.length);CO.add(RI);rods.forEach((q,i)=>place(RI,i,V(q[0],0,q[1])));
const RC=new THREE.InstancedMesh(new THREE.CylinderGeometry(.125,.125,.1,14),new THREE.MeshBasicMaterial({color:C(.05,.3,.62)}),rods.length);CO.add(RC);rods.forEach((q,i)=>place(RC,i,V(q[0],2.05,q[1])));
const RK=new THREE.InstancedMesh(new THREE.CylinderGeometry(.13,.13,4,14),pm(0x2a2d33),ctl.length);CO.add(RK);
[-1.5,.1,1.7].forEach(y=>{const m=mesh(CO,new THREE.TorusGeometry(3.12,.07,10,90),steel,0,y,0);m.rotation.x=Math.PI/2});
const GN=new THREE.InstancedMesh(new THREE.PlaneGeometry(.2,4.1),add(C(.015,.13,.36),.5),rods.length);CO.add(GN);
const halo=sprite(CO,C(.015,.12,.36),11),halo2=sprite(CO,C(.02,.18,.42),6);
{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#0b2b4a';g.fillRect(0,0,512,512);g.strokeStyle='#04101f';g.lineWidth=5;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,512);g.moveTo(0,i*64);g.lineTo(512,i*64);g.stroke()}
 const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.wrapS=T.wrapT=THREE.RepeatWrapping;T.repeat.set(8,3);
 mesh(CO,new THREE.CylinderGeometry(7.5,7.5,18,64,1,true),new THREE.MeshStandardMaterial({map:T,side:THREE.BackSide,roughness:.5}),0,4,0);const T2=T.clone();T2.repeat.set(4,4);mesh(CO,new THREE.CircleGeometry(7.5,64),new THREE.MeshStandardMaterial({map:T2,roughness:.5}),0,-3,0).rotation.x=-Math.PI/2}
const cL=[V(0,2.6,0),V(4,0,4),V(-4,0,4),V(0,0,-4.5)].map(p=>{const l=new THREE.PointLight(0x1e8cff,30,0,2);l.position.copy(p);CO.add(l);return l});
const bub=emitter(CO,2200,.075,[.35,.9,1.3],(a,u,q,t)=>{const an=q[1]*6.283,r=Math.sqrt(q[2])*3;a[0]=Math.cos(an)*r+Math.sin(t*3+q[3]*20)*.08;a[1]=-2+u*8.5;a[2]=Math.sin(an)*r+Math.cos(t*2.6+q[3]*30)*.08});
const coreTick=(t,k=1)=>{const f=k*(1+.07*Math.sin(t*9)+.05*Math.sin(t*23));cL.forEach(l=>l.intensity=8*f);halo.material.opacity=halo2.material.opacity=Math.min(1,.7*f);halo.position.y=halo2.position.y=.6;
 rods.forEach((q,i)=>{D.position.set(q[0]+.2,0,q[1]);D.rotation.set(0,Math.atan2(camera.position.x,camera.position.z),0);D.scale.set(1,1,1);D.updateMatrix();GN.setMatrixAt(i,D.matrix)});GN.instanceMatrix.needsUpdate=true;bub.userData.run(t,.38,f)};
const setCtl=y=>{ctl.forEach((q,i)=>place(RK,i,V(q[0],y,q[1])));RK.instanceMatrix.needsUpdate=true};
// ---- one uranium nucleus, packed from protons and neutrons
const NU=grp(),NN=150,np=[];for(let i=0;i<NN;i++)np.push(V(rnd()*2-1,rnd()*2-1,rnd()*2-1).multiplyScalar(1.6));
for(let k=0;k<160;k++)for(let i=0;i<NN;i++){np[i].multiplyScalar(.985);for(let j=0;j<i;j++){const d=np[i].clone().sub(np[j]),l=d.length()||.01;if(l<.5){d.multiplyScalar((.5-l)/l*.5);np[i].add(d);np[j].sub(d)}}}
const ord=np.map((p,i)=>i).sort((a,b)=>np[a].x-np[b].x),side=[];ord.forEach((id,r)=>side[id]=r<NN*.44?-1:1);
const NI=new THREE.InstancedMesh(new THREE.SphereGeometry(.285,24,18),pm(0xffffff,{metalness:.05,roughness:.3}),NN);NU.add(NI);for(let i=0;i<NN;i++)NI.setColorAt(i,rnd()<.39?C(.85,.05,.015):C(.05,.13,.42));
const neu=(g,s=.3)=>{const o=new THREE.Group();g.add(o);mesh(o,new THREE.SphereGeometry(s,24,18),new THREE.MeshBasicMaterial({color:C(.35,1.5,1.9)}));sprite(o,C(.05,.5,.8),s*6);return o};
const n0=neu(NU),n3=[neu(NU),neu(NU),neu(NU)],nd=[V(.25,1,.35),V(-.75,.75,.3),V(.65,-.9,.5)];
const trail=ctx.glowPoints(500,.16);NU.add(trail);const tr=[];for(let i=0;i<500;i++){tr.push([rnd(),rnd()-.5,rnd()-.5]);const b=1-tr[i][0];trail.userData.col.set([.05*b,.5*b,.8*b],i*3)}
const sparks=ctx.glowPoints(4500,.09);NU.add(sparks);const sv=[];for(let i=0;i<4500;i++){const v=V(rnd()*2-1,rnd()*2-1,rnd()*2-1).normalize();v.x*=.55;sv.push(v.multiplyScalar(1+Math.pow(rnd(),2)*6));const k=rnd();sparks.userData.col.set([1.2,.4+.5*k,.08+.3*k],i*3)}
const burst=sprite(NU,C(1.4,.75,.3),1),nring=mesh(NU,new THREE.TorusGeometry(1,.02,8,100),add(C(1.2,.5,.15)));
// ---- chain reaction: a lattice of nuclei, each split feeds the next generation
const CH=grp(),nod=[];for(let y=-8;y<=8;y++)for(let x=-5;x<=5;x++)nod.push({p:V(x*1.95+(y&1)*.97+(rnd()-.5)*.5,y*1.7+(rnd()-.5)*.5,(rnd()-.5)*2.4),g:-1});
nod.sort((a,b)=>a.p.length()-b.p.length());nod[0].g=0;nod[0].from=V(-3,.6,1.5);{let cur=[nod[0]],g=0;while(cur.length){g++;const nx=[];for(const a of cur){const fr=nod.filter(b=>b.g<0).sort((b,c)=>b.p.distanceTo(a.p)-c.p.distanceTo(a.p)).slice(0,g<3?3:2);fr.forEach(b=>{b.g=g;b.from=a.p;nx.push(b)})}cur=nx}}
const GM=Math.max(...nod.map(n=>n.g)),hitT=g=>.03+.86*(1-Math.pow(1-g/(GM+.5),1.35)); // generations arrive faster than the narration
nod.forEach(n=>{n.h=hitT(n.g)+(n.g?(rnd()-.5)*.025:0);n.d=V(rnd()*2-1,rnd()*2-1,rnd()-.5).normalize();n.s=.4+rnd()*.06});
const lump=new THREE.SphereGeometry(1,28,20);{const p=lump.attributes.position,c=[];for(let i=0;i<26;i++)c.push(V(rnd()*2-1,rnd()*2-1,rnd()*2-1).normalize());for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)).normalize();let m=-1;c.forEach(q=>m=Math.max(m,q.dot(v)));v.multiplyScalar(.72+.32*Math.pow(cl((m-.7)/.3),.6));p.setXYZ(i,v.x,v.y,v.z)}lump.computeVertexNormals()}
const CI=new THREE.InstancedMesh(lump,pm(0xffffff,{metalness:.1,roughness:.45}),nod.length*2);CI.frustumCulled=false;CH.add(CI);
const cN=ctx.glowPoints(nod.length*6,.4),cF=ctx.glowPoints(nod.length,3.2),cS=ctx.glowPoints(nod.length*14,.13);[cN,cF,cS].forEach(o=>{o.frustumCulled=false;CH.add(o)});const cs=[];for(let i=0;i<nod.length*14;i++)cs.push(V(rnd()*2-1,rnd()*2-1,rnd()*2-1).normalize().multiplyScalar(.5+rnd()*1.6));
// ---- fuel pellet on a fingertip, then weighed against coal
const FI=grp(),skin=mat(0xc98663,{roughness:.6}),pel=()=>{const g=new THREE.Group();mesh(g,new THREE.CylinderGeometry(.5,.5,1.0,48),pm(0x3b4038,{metalness:.35,roughness:.4,emissive:0x0c3310}));[-.5,.5].forEach(y=>mesh(g,new THREE.TorusGeometry(.47,.035,10,48),new THREE.MeshBasicMaterial({color:C(.35,1.4,.3)}),0,y,0).rotation.x=Math.PI/2);sprite(g,C(.03,.16,.03),3);return g};
{const f=new THREE.Group();FI.add(f);const a=mesh(f,new THREE.CapsuleGeometry(.95,3.6,16,40),skin,0,-2.75,0);a.scale.z=.88;const n=mesh(f,new THREE.SphereGeometry(.62,40,30),mat(0xf0bda6,{roughness:.25}),0,-.95,.52);n.scale.set(1,1.3,.52);
 [-2.5,-2.68,-2.86].forEach((y,i)=>{const m=mesh(f,new THREE.TorusGeometry(.9,.03,8,60,2.2),mat(0x8f5238),0,y,0);m.rotation.set(Math.PI/2,0,-2.67+Math.PI);m.scale.y=.9});
 for(let i=0;i<3;i++){const c=mesh(f,new THREE.CapsuleGeometry(.85,1.1,12,30),skin,1.7+i*1.55,-5-i*.15,.5);c.rotation.x=.5}mesh(f,new THREE.SphereGeometry(3,40,30),skin,2.2,-8,-.6)}
const pA=pel();FI.add(pA);
const BA=grp(),beam=new THREE.Group();BA.add(beam);mesh(BA,new THREE.ConeGeometry(.55,3.6,40),steel,0,-1.6,0);mesh(BA,new THREE.CylinderGeometry(1.5,1.7,.25,60),steel,0,-3.4,0);mesh(BA,new THREE.SphereGeometry(.28,30,20),pm(0xffc400),0,.25,.1);mesh(beam,new THREE.BoxGeometry(5.2,.16,.24),pm(0xffc400,{metalness:.6}));
const pans=[-1,1].map(s=>{const g=new THREE.Group();BA.add(g);mesh(g,new THREE.CylinderGeometry(1.15,.85,.18,60),steel,0,-1.75,0);for(let i=0;i<3;i++){const a=i*2.094+.5,A=V(0,0,0),B=V(Math.cos(a)*1.1,-1.7,Math.sin(a)*1.1),d=B.clone().sub(A),m=mesh(g,new THREE.CylinderGeometry(.02,.02,d.length(),6),steel);m.position.copy(A.lerp(B,.5));m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}g.userData.s=s;return g});
const pB=pel();pB.scale.setScalar(.42);pB.position.y=-1.44;pans[0].add(pB);
const NC=130,coal=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.2,0),pm(0x23242a,{metalness:.35,roughness:.35,flatShading:true,envMapIntensity:.45}),NC);coal.frustumCulled=false;pans[1].add(coal);
const cp=[];for(let i=0;i<NC;i++){const h=Math.pow(i/NC,1.3),a=rnd()*6.283,r=Math.sqrt(rnd())*1.05*(1-h*.92);cp.push([V(Math.cos(a)*r,-1.55+h*1.35,Math.sin(a)*r),i/NC,new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd()*6,rnd()*6,0)),.8+rnd()*.6])}
// ---- boiler vessel and turbine
const BO=grp();mesh(BO,new THREE.CapsuleGeometry(2,3.4,20,60),new THREE.MeshPhysicalMaterial({color:0x9fd4ff,transparent:true,opacity:.13,roughness:.05,envMap:env,envMapIntensity:.2,depthWrite:false}));
[-1.75,1.75].forEach(y=>mesh(BO,new THREE.TorusGeometry(2.03,.08,12,90),steel,0,y,0).rotation.x=Math.PI/2);mesh(BO,new THREE.CylinderGeometry(.5,.5,2.4,40,1,true),steel,0,4.75,0);
const wat=mesh(BO,new THREE.CylinderGeometry(1.92,1.92,2.1,60),new THREE.MeshStandardMaterial({color:0x0f6fd0,transparent:true,opacity:.42,emissive:0x04264d,depthWrite:false}),0,-.75,0);
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(Math.hypot(i,j)<3.3)mesh(BO,new THREE.CylinderGeometry(.09,.09,1.9,10),new THREE.MeshBasicMaterial({color:C(.95,.22+.04*((i+j)&1),.03)}),i*.38,-1.5,j*.38);
const bL=new THREE.PointLight(0xff7a20,12,0,2);bL.position.set(0,-1,2.6);BO.add(bL);
const boil=emitter(BO,1600,.13,[.8,.9,1.1],(a,u,q,t)=>{const an=q[1]*6.283,r=Math.sqrt(q[2])*1.7;a[0]=Math.cos(an)*r+Math.sin(t*6+q[3]*20)*.06;a[1]=-1.9+u*2.4;a[2]=Math.sin(an)*r});
const vap=emitter(BO,1300,.8,[.08,.1,.125],(a,u,q)=>{const an=q[1]*6.283,y=.3+u*6.2,w=y<2.4?1.6:Math.max(.35,1.6-(y-2.4)*1.1),r=Math.sqrt(q[2])*w;a[0]=Math.cos(an+u*2)*r;a[1]=y;a[2]=Math.sin(an+u*2)*r});
const TU=grp(),wheels=[];[[0,2.15,26],[-1.3,1.75,22],[-2.5,1.4,18]].forEach(([z,R,n],k)=>{const g=new THREE.Group();g.position.z=z;TU.add(g);mesh(g,new THREE.CylinderGeometry(.62*R/2.15,.62*R/2.15,.5,50),steel).rotation.x=Math.PI/2;
 const bl=new THREE.InstancedMesh(new THREE.BoxGeometry(.3,R-.55,.045),pm(k?0x4a566a:0x76849a,{metalness:.85,roughness:.3,envMapIntensity:.22}),n);g.add(bl);for(let i=0;i<n;i++){const a=i/n*6.2832,q=new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-a).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),.75));place(bl,i,V(Math.sin(a)*(R+.55)/2,Math.cos(a)*(R+.55)/2,0),1,q)}
 mesh(g,new THREE.TorusGeometry(R+.06,.05,10,100),new THREE.MeshBasicMaterial({color:k?C(.5,.2,.05):C(1.3,.5,.1)}));wheels.push(g)});
mesh(TU,new THREE.ConeGeometry(.6,1.1,50),steel,0,0,.75).rotation.x=Math.PI/2;mesh(TU,new THREE.CylinderGeometry(.22,.22,6,24),steel,0,0,-2.6).rotation.x=Math.PI/2;
for(let i=0;i<3;i++){const m=mesh(TU,new THREE.TorusGeometry(2.75-i*.28,.12,14,100),pm(0x2c3a52,{metalness:.7}),0,0,.35-i*1.5)}
const jet=emitter(TU,2400,.42,[.06,.075,.1],(a,u,q,t)=>{const z=6-u*12,an=q[1]*6.283-Math.max(0,.4-z)*.5,r=(.75+Math.sqrt(q[2])*1.5)*(z>0?1:1+z*.07);a[0]=Math.cos(an)*r;a[1]=Math.sin(an)*r;a[2]=z});
// ---- Cherenkov: an electron outruns its own light, so the wavefronts pile into a cone
const CK=grp(),el=neu(CK,.17),NR=16,rg=[];for(let i=0;i<NR;i++)rg.push(mesh(CK,new THREE.TorusGeometry(1,.011,8,110),add(C(.1,.55,1.3))));
const NW=.75,SIN=NW,cone=new THREE.Group();CK.add(cone);{const L=6,R=L*Math.tan(Math.asin(SIN));const m=mesh(cone,new THREE.ConeGeometry(R,L,90,1,true),new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,vertexShader:'varying float h;varying vec3 n;varying vec3 v;void main(){h=uv.y;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',fragmentShader:'varying float h;varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(n,v)),2.)*.9+.1;gl_FragColor=vec4(vec3(.06,.4,1.2)*f*pow(h,1.6)*.38,1.);}'}),0,-L/2,0)}
const mol=ctx.glowPoints(1400,.09);CK.add(mol);const mo=[];for(let i=0;i<1400;i++){mo.push([(rnd()-.5)*9,rnd()*14,(rnd()-.5)*9]);const b=.25+rnd()*.5;mol.userData.col.set([.1*b,.45*b,.9*b],i*3)}
const warp=ctx.streaks(320);warp.material.color.setRGB(.5,.9,1.2);
const all=[PL,CO,NU,CH,FI,BA,BO,TU,CK,warp];
const show=(...g)=>all.forEach(o=>o.visible=g.includes(o));
const aim=(s,d,k=1)=>{ctx.look=V(s.x,s.y-.066*d*k,s.z)};
const plant=(t,k=1)=>{puffK.userData.run(t,.55,k);puffT.userData.run(t,.13,1);const w=Math.max(0,Math.sin(t*21));lid.position.y=2.76+w*.05;lid.rotation.z=Math.sin(t*33)*.012;knob.position.y=3.38+w*.05;hot.material.color.setRGB(.1,.9+.2*Math.sin(t*8),1.5);towers.forEach((w,i)=>w.l.material.opacity=.4+.6*cl(Math.sin(t*4+i*2)*3))};
return (t,shot,p,i)=>{
 camera.fov=42;ctx.bloom.strength={hook:.5,tease:.6,cta:.5,split:.6,chain:.65,pellet:.5,steam:.5,blue:.65}[shot]||.55;
 st.visible=true;core.visible=false;amb.intensity=.35;key.intensity=1.25;rim.intensity=1;
 if(shot=='hook'){show(PL);plant(t);const q=eOut(cl(p/.4));camera.position.copy(lerpV(V(-9,16,46),V(-1.2,3.6,17.2),q)).add(V(p*1.6,0,-p*1.6));aim(V(.5,2.2,0),16.5);const s=(1-q)*.3;camera.position.x+=Math.sin(t*63)*s;camera.position.y+=Math.cos(t*49)*s;ctx.roll=(1-q)*.2}
 else if(shot=='tease'){show(CO);amb.intensity=.25;key.intensity=.25;setCtl(2.6+p*1.3);const q=ease(p),a=-.5+p*1.3,r=5.2-q*.9;camera.position.set(Math.sin(a)*r,15-q*7.4,Math.cos(a)*r);aim(V(0,1.2,0),13-q*6);camera.fov=46;coreTick(t,.7+.4*p)}
 else if(shot=='split'){show(NU);const h=.25,rp=.75,u=cl(p/h),w=cl((p-h)/(rp-h)),e=p>rp?1-Math.exp(-3.2*(p-rp)/(1-rp)):0;
  const f=p-h>0?Math.sin((p-h)*62)*Math.exp(-(p-h)*3)*.1:0,str=1+f+ease(w)*.55,sq=1/Math.sqrt(str);
  for(let k=0;k<NN;k++){const b=np[k],s=side[k],j=w*.035;const neck=1-.55*ease(w)*Math.exp(-b.x*b.x*2.2);place(NI,k,V(b.x*str+s*e*1.25+Math.sin(t*50+k)*j,(b.y*sq)*(p>rp?1:neck)+Math.cos(t*47+k*2)*j,b.z*sq*(p>rp?1:neck)))}NI.instanceMatrix.needsUpdate=true;
  NU.rotation.set(0,-.15+p*.35,.12);n0.visible=trail.visible=p<h+.01;const nx=lerpV(V(-7,.4,1.4),V(-1.6,0,.6),u);n0.position.copy(nx);for(let k=0;k<500;k++){const q=tr[k];trail.userData.pos.set([nx.x-q[0]*3.2,nx.y+q[0]*.17+q[1]*.22*(1-q[0]),nx.z+q[0]*.65+q[2]*.22],k*3)}trail.userData.g.attributes.position.needsUpdate=true;
  const a=cl((p-rp)/(1-rp));n3.forEach((n,k)=>{n.visible=p>rp;n.position.copy(nd[k]).multiplyScalar(e*3.6)});sparks.visible=burst.visible=nring.visible=p>rp||(p>h&&p<h+.07);
  if(p>rp){for(let k=0;k<4500;k++){const v=sv[k];sparks.userData.pos.set([v.x*e,v.y*e,v.z*e],k*3)}sparks.userData.g.attributes.position.needsUpdate=true;sparks.material.opacity=1-a*.7;burst.position.set(0,0,0);burst.scale.setScalar(5+e*7);burst.material.opacity=Math.exp(-4*a);nring.scale.setScalar(.4+e*6);nring.material.opacity=1-a}
  else{sparks.visible=false;nring.visible=false;burst.position.set(-1.5,0,.8);burst.scale.setScalar(4);burst.material.opacity=cl(1-(p-h)/.07)}
  const sh=(p>h?Math.exp(-(p-h)*26)*.12:0)+(p>rp?Math.exp(-(p-rp)*20)*.35:0);camera.position.set(-1.2+p*1.6+Math.sin(t*71)*sh,.8+Math.cos(t*57)*sh,14.2-ease(cl(p/rp))*2.6+e*3.4);aim(V(0,0,0),13)}
 else if(shot=='chain'){show(CH);let sN=0;const N=cN.userData,F=cF.userData,S=cS.userData;
  nod.forEach((n,k)=>{const a=p-n.h,on=a>0,e=on?1-Math.exp(-14*a):0,j=on?0:.02*Math.sin(t*9+k);
   place(CI,k*2,n.p.clone().addScaledVector(n.d,e*.42+j),n.s*(on?.76:1));place(CI,k*2+1,n.p.clone().addScaledVector(n.d,-e*.42),on?n.s*.7:.0001);const hc=on?Math.exp(-5*a):0;const c=on?C(.8+hc,.14+hc*.4,.02+hc*.1):C(.05,.15,.45);CI.setColorAt(k*2,c);CI.setColorAt(k*2+1,c);
   const fb=on?Math.exp(-13*a)*.45:0;F.pos.set([n.p.x,n.p.y,n.p.z],k*3);F.col.set([1.1*fb,.55*fb,.18*fb],k*3);
   const h0=n.g?Math.max(0,n.h-.085):0,u=(p-h0)/(n.h-h0);for(let q=0;q<6;q++){const uu=cl(u-q*.05),v=lerpV(n.from,n.p,uu),b=u>0&&u<1?(1-q/6)*.9:0;N.pos.set([v.x,v.y,v.z],(k*6+q)*3);N.col.set([.3*b,1.2*b,1.5*b],(k*6+q)*3)}
   for(let q=0;q<14;q++){const id=k*14+q,v=cs[id],b=on?Math.exp(-6*a):0;S.pos.set([n.p.x+v.x*e,n.p.y+v.y*e,n.p.z+v.z*e],id*3);S.col.set([1.2*b,.6*b,.15*b],id*3)}});
  CI.instanceMatrix.needsUpdate=true;CI.instanceColor.needsUpdate=true;[N,F,S].forEach(o=>{o.g.attributes.position.needsUpdate=true;o.g.attributes.color.needsUpdate=true});
  const q=ease(cl(p/.75)),a=-.35+p*.6,r=10+q*13+p*1.5;camera.position.set(Math.sin(a)*r,1+q*1.5,Math.cos(a)*r);aim(V(0,0,0),r*(1-q*.6));ctx.roll=-.08+p*.14}
 else if(shot=='pellet'){const c=.42;if(p<c){show(FI);const u=p/c,q=eOut(cl(u/.35));pA.position.set(0,.72+(1-q)*3.2+Math.sin(cl((u-.2)/.3)*Math.PI)*.06,0);pA.rotation.set(0,t*1.2,(1-q)*2);FI.rotation.y=-.35+u*.4;
   camera.position.set(-1.2+u*1.6,1.9,11.4-u*2.6);aim(V(0,.05,0),10)}
  else{show(BA);const u=(p-c)/(1-c),lv=ease(cl((u-.12)/.55)),tl=.3*(1-lv)+Math.sin(u*22)*.03*Math.exp(-3*u)+(lv>=1?Math.sin((u-.67)*30)*.05*Math.exp(-(u-.67)*10):0);beam.rotation.z=tl;
   pans.forEach(g=>{const s=g.userData.s;g.position.set(Math.cos(tl)*2.45*s,Math.sin(tl)*2.45*s,0);g.rotation.z=Math.sin(t*5)*.015});
   cp.forEach((q,k)=>{const f=cl((u-.02-q[1]*.55)/.12),v=q[0].clone();v.y+=(1-f*f)*8;place(coal,k,v,f>0?q[3]:.0001,q[2])});coal.instanceMatrix.needsUpdate=true;pB.rotation.y=t;
   camera.position.set(1.6-u*2,1.4,19.4-u*1.8);aim(V(0,-.7,0),18.5)}}
 else if(shot=='cta'){show(PL);plant(t,.8);const a=-.3+p*.4;camera.position.set(Math.sin(a)*27,6.5-p,Math.cos(a)*27);ctx.look=V(.4,-2.6,0)}
 else if(shot=='steam'){const c=.49;if(p<c){show(BO);const u=p/c;boil.userData.run(t,1.1);vap.userData.run(t,.5,.35+.65*u);wat.scale.y=1+.02*Math.sin(t*14);bL.intensity=12+3*Math.sin(t*17);camera.position.set(-2.4+u*2.4,.6+u*2,14.6-u*1.4);aim(V(0,-.2+u*1.5,0),14)}
  else{show(TU);const u=(p-c)/(1-c),th=2*u*u+9*u*u*u+u*.6;wheels.forEach((g,k)=>g.rotation.z=-th*(1+k*.1)*1.4);jet.userData.run(t,.9,.55+.45*u);TU.rotation.y=.5-u*.25;camera.position.set(1.5-u*1.4,1.1,14.2-u*2.6);aim(V(0,0,-.4),13);ctx.roll=.06-u*.1}}
 else if(shot=='blue'){const c=.34;if(p<c){show(CO);amb.intensity=.2;key.intensity=.2;setCtl(3.9);const u=p/c,a=.7+u*.6;camera.position.set(Math.sin(a)*6.6,4.6-u*1.6,Math.cos(a)*6.6);camera.fov=54;ctx.look=V(0,.1,0);coreTick(t,1.1)}
  else{show(CK);const u=(p-c)/(1-c),s=2.6*u*(ctx.seg[i].end-ctx.seg[i].start)*(1-c);CK.rotation.set(0,0,-.22);camera.position.set(-1.6+u*2.6,.4,13.6-u*2.8);aim(V(0,.35,0),12.5);camera.lookAt(ctx.look);el.position.set(0,1.1,0);cone.position.set(0,1.1,0);
   for(let k=0;k<NR;k++){const gap=.42,d=((s%gap)+k*gap),o=rg[k];o.position.set(0,1.1-d,0);o.scale.setScalar(Math.max(.001,d*NW));o.visible=d<s+.5;o.material.opacity=cl(1-d/6.2)*.9;o.quaternion.copy(CK.quaternion).invert().multiply(camera.quaternion)}
   for(let k=0;k<1400;k++){const q=mo[k];mol.userData.pos.set([q[0],((q[1]-s*1.7)%14+14)%14-8,q[2]],k*3)}mol.userData.g.attributes.position.needsUpdate=true;
   camera.position.set(-1.6+u*2.6,.4,13.6-u*2.8);aim(V(0,.35,0),12.5);ctx.roll=.05-u*.1}}
 else{show(PL,warp);const q=Math.pow(cl(p/.85),1.8),r=ease(cl(p/.4));plant(t,1-.85*q);const E1=TIP.clone().addScaledVector(TD,.3),M=TIP.clone().addScaledVector(TD,7).add(V(0,0,3));camera.position.copy(lerpV(lerpV(V(5.5,6.5,14),M,q),lerpV(M,E1,q),q));ctx.look=lerpV(V(.6,1.2,0),TIP.clone().addScaledVector(TD,-1*q),r);camera.fov=42+cl((p-.4)/.6)*42;ctx.roll=p*p*1.1;
  core.visible=true;warp.visible=p>.55;warp.position.copy(camera.position);warp.quaternion.copy(camera.quaternion);warp.userData.update(t,40+50*p,2+5*p)}
 camera.updateProjectionMatrix();
};}
