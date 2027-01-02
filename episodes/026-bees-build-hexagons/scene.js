// Why bees build hexagons
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV}=ctx;
ctx.stars(900);ctx.bloom.strength=.6;ctx.bloom.threshold=.42;{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(32,52,4,32,52,80);q.addColorStop(0,'#3d1a04');q.addColorStop(.5,'#1a0903');q.addColorStop(1,'#050206');g.fillStyle=q;g.fillRect(0,0,64,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;scene.background=t}
const C=(r,g,b)=>new THREE.Color(r,g,b),TAU=Math.PI*2;
const G=()=>{const g=new THREE.Group();scene.add(g);return g};
scene.add(new THREE.AmbientLight(0x554466,.7));
const key=new THREE.DirectionalLight(0xffe2b0,1.5);key.position.set(-4,6,8);scene.add(key);
const rim=new THREE.DirectionalLight(0x5f8cff,1.5);rim.position.set(6,2,-5);scene.add(rim);
const lamp=new THREE.PointLight(0xffa030,30,0,2);lamp.position.set(0,0,4);scene.add(lamp);
// ---- honeycomb cell: hexagonal outer edge (pointy top, circumradius 1) with a hole that morphs circle -> hexagon
const N=48,DEP=1.2,AP=Math.sqrt(3)/2;
const hexR=a=>{const k=((a%(Math.PI/3))+Math.PI/3)%(Math.PI/3)-Math.PI/6;return AP/Math.cos(k)}; // vertices at multiples of 60 deg
const ang=i=>i/N*TAU+Math.PI/6;const hr=i=>hexR(i/N*TAU);
function cellGeo(){const g=new THREE.BufferGeometry(),ix=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((N+1)*4*3),3));
 for(let i=0;i<N;i++){const a=i*4,b=a+4;ix.push(a,b,a+1,b,b+1,a+1, a+2,b+2,a+3,b+2,b+3,a+3)}g.setIndex(ix);return g}
function setCell(g,q){const p=g.attributes.position.array;for(let i=0;i<=N;i++){const a=ang(i),c=Math.cos(a),s=Math.sin(a),o=hr(i),r=.8*(1-q)+hr(i)*.9*q;
 p.set([c*o,s*o,0,c*r,s*r,0,c*r,s*r,0,c*r,s*r,-DEP],i*12)}g.attributes.position.needsUpdate=true;g.computeVertexNormals()}
const waxM=new THREE.MeshStandardMaterial({color:0xb8690f,roughness:.5,emissive:0x1a0800,side:THREE.DoubleSide});
const axial=R=>{const o=[];for(let q=-R;q<=R;q++)for(let r=-R;r<=R;r++)if(Math.abs(q+r)<=R)o.push([Math.sqrt(3)*(q+r/2),1.5*r]);return o};
function comb(R,fillP){const g=G(),geo=cellGeo();setCell(geo,1);const cs=axial(R);const im=new THREE.InstancedMesh(geo,waxM,cs.length);im.frustumCulled=false;
 const hs=new THREE.CylinderGeometry(.89,.89,.1,6);hs.rotateX(Math.PI/2);const hm=new THREE.InstancedMesh(hs,new THREE.MeshBasicMaterial({color:0xffffff}),cs.length);hm.frustumCulled=false;
 const m=new THREE.Matrix4();cs.forEach(([x,y],i)=>{im.setMatrixAt(i,m.makeTranslation(x,y,0));const f=rnd()<fillP;hm.setMatrixAt(i,m.makeTranslation(x,y,f?-.22:-DEP));
  const b=.6+rnd()*.5;hm.setColorAt(i,f?C(.62*b,.2*b,.008*b):C(.05*b,.017*b,.003))});g.add(im,hm);g.userData={geo,im,hm,cs};return g}
const big=comb(7,.55),small=comb(2,0);
// ---- bees (face +x)
const stripe=(()=>{const c=document.createElement('canvas');c.width=8;c.height=128;const g=c.getContext('2d');for(let i=0;i<7;i++){g.fillStyle=i%2?'#1c1008':'#ffb31a';g.fillRect(0,i*18.3,8,19)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
function bee(){const g=G(),dk=ctx.mat(0x1d120b,{roughness:.35}),fz=ctx.mat(0xc97a1c,{roughness:1,emissive:0x2a1200});
 const add=(geo,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o};const S=new THREE.SphereGeometry(1,32,24);
 const ab=add(S,new THREE.MeshStandardMaterial({map:stripe,roughness:.4,emissive:0x3a1c00}),-.72,-.1,0,.42,.72,.42);ab.rotation.z=Math.PI/2+.22;
 add(new THREE.ConeGeometry(.05,.22,8),dk,-1.48,-.28,0).rotation.z=Math.PI/2+.25;
 add(S,fz,.1,.05,0,.42,.42,.42);add(S,dk,.62,0,0,.27,.3,.32);
 const eye=ctx.mat(0x0a0a12,{roughness:.08,metalness:.6});add(S,eye,.7,.06,.21,.15,.2,.13);add(S,eye,.7,.06,-.21,.15,.2,.13);
 const sh=ctx.glow(0xffffff,1.2);add(S,sh,.8,.15,.28,.03,.03,.03);
 for(const z of[1,-1]){const a=add(new THREE.CapsuleGeometry(.022,.34,4,8),dk,.9,.32,z*.13);a.rotation.z=-.7;
  for(let k=0;k<3;k++){const l=add(new THREE.CapsuleGeometry(.03,.42,4,8),dk,.3-k*.22,-.42,z*.24);l.rotation.x=-z*.45;l.rotation.z=(k-1)*.3}}
 const wm=new THREE.MeshStandardMaterial({color:0xcfe6ff,transparent:true,opacity:.42,emissive:0x5577aa,emissiveIntensity:.5,side:THREE.DoubleSide,depthWrite:false});const W=[];
 for(const z of[1,-1]){const pv=new THREE.Group();pv.position.set(.05,.4,z*.12);g.add(pv);const w1=new THREE.Mesh(S,wm);w1.scale.set(.3,.012,.68);w1.position.set(-.18,0,z*.62);w1.rotation.y=-z*.35;
  const w2=new THREE.Mesh(S,wm);w2.scale.set(.2,.012,.45);w2.position.set(-.5,-.02,z*.4);w2.rotation.y=-z*.6;pv.add(w1,w2);W.push([pv,z])}
 g.userData.flap=t=>W.forEach(([w,z])=>w.rotation.x=-z*(.45+.6*Math.sin(t*95)));return g}
const bees=[0,1,2,3,4].map(bee);
const put=(b,x,y,z,ry,s,t,k=0)=>{b.visible=true;b.position.set(x+.08*Math.sin(t*2.3+k*2),y+.1*Math.sin(t*3.7+k),z);b.rotation.set(.1*Math.sin(t*3+k),ry,.08*Math.sin(t*2.9+k*3));b.scale.setScalar(s);b.userData.flap(t+k)};
// ---- pollen
const NP=1600,pol=ctx.glowPoints(NP,.07);scene.add(pol);const ps=[];for(let i=0;i<NP;i++){ps.push([(rnd()-.5)*16,(rnd()-.5)*18,rnd()*13-1,rnd()*6]);const b=.3+rnd()*.7;pol.userData.col.set([b,b*.6,b*.12],i*3)}
// ---- wax shot: seven honey drops -> one wax bar
const wax=G();const hm=new THREE.MeshStandardMaterial({color:0xf09a10,roughness:.08,metalness:.1,emissive:0xa85400,emissiveIntensity:.6});
const drops=[...Array(7)].map((_,i)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.48,40,32),hm);wax.add(o);return o});
const barS=new THREE.Shape();for(let i=0;i<6;i++){const a=i/6*TAU+Math.PI/6;barS[i?'lineTo':'moveTo'](Math.cos(a)*.62,Math.sin(a)*.62)}
const bar=new THREE.Mesh(new THREE.ExtrudeGeometry(barS,{depth:.4,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:4}),new THREE.MeshStandardMaterial({color:0xe8c878,roughness:.5,emissive:0x2a1a04}));bar.geometry.center();wax.add(bar);
// ---- outline polygons made from tubes
const poly=(pts,r,m)=>{const g=new THREE.Group();pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length],L=a.distanceTo(b);const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,10),m);c.position.copy(a).lerp(b,.5);c.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());g.add(c);const s=new THREE.Mesh(new THREE.SphereGeometry(r,10,10),m);s.position.copy(a);g.add(s)});return g};
const reg=(n,R,rot)=>[...Array(n)].map((_,i)=>V(Math.cos(i/n*TAU+rot)*R,Math.sin(i/n*TAU+rot)*R,0));
const gold=ctx.glow(0xff9a14,1.0),cyan=ctx.glow(0x2fb8ff,1.1),pink=ctx.glow(0xff3d78,1.1);
// circles with gaps
const circ=G();const ringM=new THREE.MeshStandardMaterial({color:0xc87812,roughness:.45,emissive:0x2a1000});const ringG=new THREE.TorusGeometry(.8,.065,12,64);const gapM=new THREE.MeshBasicMaterial({color:0xff2040});
{const gs=new THREE.Shape();const h=.866; // curved-triangle gap between three touching circles (radius .866)
 const ct=[V(0,1,0),V(-h,-.5,0),V(h,-.5,0)];const arc=(c,a0,a1)=>{for(let i=0;i<=10;i++){const a=a0+(a1-a0)*i/10;const x=c.x+Math.cos(a)*h*1.0,y=c.y+Math.sin(a)*h*1.0;pts.push([x,y])}};const pts=[];
 arc(ct[0],-Math.PI/3,-Math.PI*2/3);arc(ct[1],Math.PI/3,0);arc(ct[2],Math.PI,Math.PI*2/3);pts.forEach((q,i)=>gs[i?'lineTo':'moveTo'](q[0],q[1]));
 const gg=new THREE.ShapeGeometry(gs);axial(4).forEach(([x,y])=>{const o=new THREE.Mesh(ringG,ringM);o.position.set(x,y,0);o.scale.setScalar(.985);circ.add(o);
  for(const s of[1,-1]){const k=new THREE.Mesh(gg,gapM);k.position.set(x,y+s,-.02);k.rotation.z=s>0?0:Math.PI;circ.add(k)}})}
// three tilings, each a patch about 3 units wide, stacked vertically
const tiles=[G(),G(),G()];
{const s=1.3,h=s*AP;for(let r=0;r<2;r++)for(let i=-2;i<=2;i++){const up=(i+r)%2==0;const y0=(r-1)*h;const pts=up?[V(-s/2,y0,0),V(s/2,y0,0),V(0,y0+h,0)]:[V(-s/2,y0+h,0),V(s/2,y0+h,0),V(0,y0,0)];const o=poly(pts,.045,pink);o.position.x=i*s/2;tiles[0].add(o)}
 for(let i=-1.5;i<2;i++)for(let j=-.5;j<1;j++){const o=poly(reg(4,1*Math.SQRT1_2,Math.PI/4),.045,cyan);o.position.set(i,j,0);tiles[1].add(o)}
 const R=.62,w=R*Math.sqrt(3);[[-1.5,0],[-.5,0],[.5,0],[1.5,0],[-1,1],[0,1],[1,1]].forEach(([x,y])=>{const o=poly(reg(6,R,Math.PI/6),.045,gold);o.position.set(x*w,(y-.5)*R*1.5,0);tiles[2].add(o)})}
// equal-area shapes and their unrolled walls
const win=G();const area=1.0;const shp=[[3,pink,4.559],[4,cyan,4],[6,gold,3.722]].map(([n,m,P],i)=>{const R=Math.sqrt(2*area/(n*Math.sin(TAU/n)));const o=poly(reg(n,R,n==4?Math.PI/4:Math.PI/2),.055,m);
 const b=new THREE.Mesh(new THREE.BoxGeometry(1,.3,.3),m);win.add(o,b);return{o,b,P,y:1.75-i*1.6}});
// roman temple front
const rom=G();const marble=ctx.mat(0xd8cfc0,{roughness:.8});
for(const x of[-2.0,2.0]){const n=14;const sh=new THREE.Mesh(new THREE.CylinderGeometry(.3,.36,4,24),marble);sh.position.set(x,0,0);rom.add(sh);for(let i=0;i<n;i++){const a=i/n*TAU,f=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,3.9,6),marble);f.position.set(x+Math.cos(a)*.32,0,Math.sin(a)*.32);rom.add(f)}
 for(const y of[-2.05,2.05]){const c=new THREE.Mesh(new THREE.BoxGeometry(.95,.2,.95),marble);c.position.set(x,y,0);rom.add(c)}}
{const b=new THREE.Mesh(new THREE.BoxGeometry(5.3,.35,1),marble);b.position.y=2.32;rom.add(b);const st=new THREE.Mesh(new THREE.BoxGeometry(6,.3,2),marble);st.position.y=-2.3;rom.add(st);
 const s=new THREE.Shape();s.moveTo(-2.7,0);s.lineTo(2.7,0);s.lineTo(0,1);const r=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.9,bevelEnabled:false}),marble);r.position.set(0,2.5,-.45);rom.add(r)}
const hexes=axial(1).map(([x,y])=>{const o=poly(reg(6,.56,Math.PI/6),.045,gold);o.position.set(x*.58,y*.58,0);rom.add(o);return o});
// hexagonal tunnel for the exit
const tun=G();const rings=[...Array(44)].map((_,i)=>{const o=poly(reg(6,1.9,Math.PI/6),.035,i%4==0?cyan:gold);tun.add(o);return o});
const all=[big,small,wax,circ,win,rom,tun,...tiles,...bees];
return (t,shot,p)=>{
 all.forEach(o=>o.visible=false);camera.fov=42;lamp.position.set(Math.sin(t*1.4)*3,Math.cos(t*1.1)*2,4);lamp.intensity=7;
 const pp=pol.userData.pos;for(let i=0;i<NP;i++){const q=ps[i];pp.set([q[0]+Math.sin(t*.7+q[3])*.5,((q[1]+t*.5+9)%18)-9,q[2]+Math.cos(t*.6+q[3])*.4],i*3)}pol.userData.g.attributes.position.needsUpdate=true;
 big.position.set(0,0,0);big.rotation.set(0,0,0);pol.visible=shot!='exit';
 if(shot=='hook'){big.visible=true;const q=eOut(cl(p/.4));camera.position.copy(lerpV(V(4,5,26),V(.5,.3,8.6),q)).add(V(0,0,-p*.7));const s=(1-q)*.2;camera.position.x+=Math.sin(t*61)*s;camera.position.y+=Math.cos(t*47)*s;ctx.roll=(1-q)*.3;
  ctx.look=V(.1,-.5,0);put(bees[0],.15-(1-q)*3,.35,2.6,-.55,1.05,t);put(bees[1],-1.6,2.4,1,.3,.5,t,2);put(bees[2],1.5,2.0,.7,2.6,.45,t,4)}
 else if(shot=='tease'){big.visible=true;big.rotation.y=-.35+p*.3;camera.position.set(-3+p*2.4,-2+p*1.2,11.5-p*1.8);ctx.look=V(0,-.3,0);ctx.roll=-.12+p*.1;
  bees.forEach((b,i)=>{const a=t*1.3+i*1.256;put(b,Math.cos(a)*1.5,.4+Math.sin(a)*1.7,1.8+.5*Math.sin(a*2),-a-Math.PI/2>0?0:Math.cos(a+1.57)>0?-.3:Math.PI+.3,.55,t,i)})}
 else if(shot=='wax'){wax.visible=true;const q=ease(cl((p-.5)/.28)),b=back(cl((p-.72)/.14));camera.position.set(-.8+p*1.6,.9,12.6-p*1.8);ctx.look=V(0,-.35,0);
  drops.forEach((o,i)=>{const a=i/6*TAU+t*.5,pop=back(cl((p-.02-i*.045)/.1)),r=(i<6?1.35:0)*(1-q);o.visible=pop>0&&q<1;o.position.set(Math.cos(a)*r,.5+Math.sin(a)*r,i<6?0:.3);const w=.05*Math.sin(t*6+i);o.scale.set(pop*(1+w)*(1-q*.4),pop*(1-w)*(1-q*.4),pop*(1-q*.4))});
  bar.visible=b>0;bar.position.set(0,.5,0);bar.scale.setScalar(Math.max(.001,b*1.6));bar.rotation.set(.25,t*1.5,0)}
 else if(shot=='circles'){circ.visible=true;const q=cl((p-.58)/.12);gapM.color.setRGB(.06+q*(.85+.25*Math.sin(t*12)),.01,.02+.05*q);camera.position.copy(lerpV(V(-1.5,1.5,15),V(.6,-.4,8.6),ease(p)));ctx.look=V(.2,-.4,0);ctx.roll=.1-p*.2}
 else if(shot=='tiles'){tiles.forEach((g,i)=>{const q=back(cl((p-[.06,.14,.22][i])/.12));g.visible=q>0;const on=cl((p-[.5,.66,.84][i])/.06),pul=on*(1-cl((p-[.64,.8,1.1][i])/.06));g.position.set(0,[1.72,.05,-1.65][i]+.3,pul*.8);g.scale.setScalar(Math.max(.001,q*(.76+.1*pul)));g.rotation.set(-.12,Math.sin(t*1.5+i)*.22,0)});
  camera.position.set(1-p*2,.3,19-p*1.2);ctx.look=V(0,-.75,0)}
 else if(shot=='cta'){big.visible=true;big.rotation.x=-.5;camera.position.set(Math.sin(t*.25)*2.5,-2.5,17-p*1.2);ctx.look=V(0,-1,0);lamp.intensity=4;for(let i=0;i<3;i++){const a=t*.8+i*2.1;put(bees[i],Math.cos(a)*2.2,3.1+Math.sin(a*1.7)*.5,2,Math.sin(a)>0?Math.PI+.3:-.3,.6,t,i)}}
 else if(shot=='winner'){win.visible=true;shp.forEach(({o,b,P,y},i)=>{const q=back(cl((p-i*.05)/.1)),L=P*.5*eOut(cl((p-.12-i*.1)/.25)),w=i==2?cl((p-.5)/.1):0;o.position.set(-1.35,y,0);o.scale.setScalar(Math.max(.001,q*(.85+w*.12*(1+.4*Math.sin(t*9)))));o.rotation.y=Math.sin(t*1.6+i)*.25;
   b.scale.set(Math.max(.001,L),1+w*.35,1);b.position.set(-.45+L/2,y,0)});camera.position.set(-.8+p*1.5,.3,16-p*1.2);ctx.look=V(.05,-.8,0);if(p>.6)put(bees[0],2.1-eOut(cl((p-.6)/.25))*.75,-.75,.9,Math.PI+.4,.5,t)}
 else if(shot=='round'){small.visible=true;setCell(small.userData.geo,ease(cl((p-.45)/.42)));small.rotation.set(-.3+p*.15,.5-p*.75,0);lamp.position.set(-1.5,1,5);lamp.intensity=8+14*cl((p-.4)/.2);camera.position.set(0,.4,27-p*4);ctx.look=V(0,-1.6,0);put(bees[0],2.3,1.4-p*.6,2.2,Math.PI+.5,.9,t)}
 else if(shot=='proof'){rom.visible=true;rom.rotation.y=.35-p*.5;hexes.forEach((o,i)=>{const q=back(cl((p-.15-i*.06)/.12));o.visible=q>0;const f=cl((p-.6)/.1);o.scale.setScalar(Math.max(.001,q*(1+f*.06*Math.sin(t*9-i))));o.rotation.z=(1-q)*2;o.position.z=f*.2*Math.sin(t*4+i)});
  camera.position.set(0,-.6+p*.8,21-p*3);ctx.look=V(0,-1.1,0);put(bees[1],-1+p*2,1.45,1.3,-.3,.42,t)}
 else {const q=eIn(cl(p/.4));if(p<.4){big.visible=true;camera.position.copy(lerpV(V(0,.5,9),V(0,0,.3),q));ctx.look=V(0,0,-5)}
  else{tun.visible=true;camera.position.set(0,0,0);ctx.look=V(0,0,-5);const k=(p-.4)/.6;rings.forEach((o,i)=>{const z=((i*1.6-(t*14+k*k*18))%70.4+70.4)%70.4;o.position.set(0,0,-z+1);o.rotation.z=z*.05+t*.6});camera.fov=50+40*k}ctx.roll=p*.7}
 camera.updateProjectionMatrix();
};}
