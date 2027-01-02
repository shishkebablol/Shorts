// How a tsunami grows: a cutaway ocean whose surface, seafloor and energy pulse are all driven by one wave function.
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,V,lerpV}=ctx;
ctx.stars(3500);scene.background=new THREE.Color(0x01030c);scene.fog=new THREE.Fog(0x020a1c,30,85);
scene.add(new THREE.AmbientLight(0x4a6cb0,.9));
const moonL=new THREE.DirectionalLight(0xbfd8ff,2.2);moonL.position.set(-10,14,-16);scene.add(moonL);
const key=new THREE.DirectionalLight(0x6fa0ff,1.1);key.position.set(6,8,14);scene.add(key);
const moon=new THREE.Mesh(new THREE.SphereGeometry(1.7,32,32),new THREE.MeshBasicMaterial({color:new THREE.Color(.62,.68,.8),fog:false}));scene.add(moon);
// ---- grids: water top, seafloor top, and their cut faces ----
const NX=260,NZ=46,X0=-45,X1=45,B=-15;
const grid=(nx,nz)=>{const g=new THREE.BufferGeometry(),n=(nx+1)*(nz+1);for(const a of ['position','color'])g.setAttribute(a,new THREE.BufferAttribute(new Float32Array(n*3),3));
 const id=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;id.push(a,a+1,b,b,a+1,b+1)}g.setIndex(id);return g};
const mk=(g,m)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;scene.add(o);return o};
const top=mk(grid(NX,NZ),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.25,side:THREE.DoubleSide}));
const land=mk(grid(NX,NZ),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide}));
const face=mk(grid(NX,10),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
const rock=mk(grid(NX,6),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
const edge=mk(grid(NX,1),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
// ---- energy pulse and foam ----
const NE=5000,en=ctx.glowPoints(NE,.11);en.frustumCulled=false;scene.add(en);const ev=[];
for(let i=0;i<NE;i++)ev.push([(rnd()+rnd()+rnd()-1.5)/1.5,rnd(),rnd(),rnd()*6.283]);
const NF=5000,foam=ctx.glowPoints(NF,.13);foam.frustumCulled=false;scene.add(foam);const fv=[];
for(let i=0;i<NF;i++)fv.push([rnd(),rnd(),rnd(),rnd()]);
// ---- props ----
const box=(g,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o};
const boat=new THREE.Group();scene.add(boat);{
 const s=new THREE.Shape();s.moveTo(-1,.35);s.lineTo(1.25,.45);s.lineTo(.8,-.3);s.lineTo(-.8,-.3);s.closePath();
 const h=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.8,bevelEnabled:true,bevelSize:.06,bevelThickness:.06}),ctx.mat(0xe8432e,{emissive:0x5a1208}));h.position.z=-.4;boat.add(h);
 box(boat,.75,.55,.6,ctx.mat(0xffffff,{emissive:0x445566}),-.3,.68,0);box(boat,.5,.24,.63,ctx.glow(0xffc864,1.5),-.25,.72,0);
 box(boat,.05,.9,.05,ctx.mat(0xdddddd),-.3,1.35,0);const l=new THREE.Mesh(new THREE.SphereGeometry(.09,16,16),ctx.glow(0xff5040,3));l.position.set(-.3,1.85,0);boat.add(l)}
const jet=new THREE.Group();scene.add(jet);{const w=ctx.mat(0xf2f6ff,{emissive:0x56627a});
 const f=new THREE.Mesh(new THREE.CapsuleGeometry(.27,2.5,8,20),w);f.rotation.z=Math.PI/2;jet.add(f);
 const wing=(len,ch,x,y)=>{const s=new THREE.Shape();s.moveTo(ch/2,0);s.lineTo(-ch*.5,len);s.lineTo(-ch*.9,len);s.lineTo(-ch/2,0);s.lineTo(-ch*.9,-len);s.lineTo(-ch*.5,-len);s.closePath();
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}),w);m.rotation.x=-Math.PI/2;m.position.set(x,y,0);jet.add(m)};wing(1.9,.9,.1,-.08);wing(.7,.5,-1.25,.1);
 const s=new THREE.Shape();s.moveTo(.3,0);s.lineTo(-.25,.8);s.lineTo(-.5,.8);s.lineTo(-.35,0);const t=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}),ctx.mat(0xff7a2a,{emissive:0x7a2c08}));t.position.set(-1.1,.18,-.03);jet.add(t);
 for(let i=0;i<9;i++)box(jet,.11,.1,.02,ctx.glow(0xffd27a,1.8),-.85+i*.22,.07,.265)}
const winT=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,64,128);for(let y=0;y<8;y++)for(let x=0;x<4;x++)if(rnd()<.7){g.fillStyle=rnd()<.8?'#ffc060':'#ffe6b0';g.fillRect(6+x*14,6+y*15,8,9)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
const floorY=(x,coast)=>{if(!coast)return -5;if(S.sand&&x<5.5)return .6+(x-5.5)*.17;const q=cl((x+9)/14.5);return -5+ease(q)*5.6+Math.max(0,x-5.5)*.1};
const S={};const town=new THREE.Group();scene.add(town);
for(let i=0;i<44;i++){const x=7+rnd()*9,z=-15+i*.62+rnd()*.2,h=.9+rnd()*1.7,w=.75+rnd()*.35;
 const m=new THREE.MeshStandardMaterial({color:[0x5d6f96,0x84708e,0x4c7183][i%3],roughness:.8,emissiveMap:winT,emissive:0xffffff,emissiveIntensity:.42});
 const o=box(town,w,h,w,m,x,floorY(x,1)+h/2,z);o.userData.z=z;
 const r=new THREE.Mesh(new THREE.ConeGeometry(w*.78,.4,4),ctx.mat(0xa33a2c));r.rotation.y=Math.PI/4;r.position.set(x,floorY(x,1)+h+.2,z);r.userData.z=z;town.add(r)}
const man=new THREE.Group();scene.add(man);const limbs=[];{const o=ctx.mat(0xffd02e,{emissive:0x8a6200}),k=ctx.mat(0x2c6cff,{emissive:0x0c2a80}),sk=ctx.mat(0xffc79a,{emissive:0x6a4028});
 const cap=(r,l,m,x,y,z)=>{const g=new THREE.Group(),c=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,6,12),m);c.position.y=-l/2;g.add(c);g.position.set(x,y,z);man.add(g);return g};
 cap(.17,.38,o,0,1.28,0);const hd=new THREE.Mesh(new THREE.SphereGeometry(.19,20,20),sk);hd.position.y=1.62;man.add(hd);
 limbs.push(cap(.075,.55,k,0,.72,.1),cap(.075,.55,k,0,.72,-.1),cap(.055,.45,sk,0,1.28,.24),cap(.055,.45,sk,0,1.28,-.24))}
const fish=[];for(let i=0;i<7;i++){const g=new THREE.Group(),m=ctx.mat(0xb8dcff,{emissive:0x2a5a88,metalness:.5});const b=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),m);b.scale.set(1.5,.7,.4);g.add(b);const c=new THREE.Mesh(new THREE.ConeGeometry(.12,.2,4),m);c.rotation.z=-Math.PI/2;c.position.x=-.32;g.add(c);scene.add(g);fish.push(g)}
const wind=new THREE.Group();scene.add(wind);const wl=[];for(let i=0;i<46;i++){const o=new THREE.Mesh(new THREE.BoxGeometry(1.5+rnd()*2,.018,.018),ctx.glow(0x9fd0ff,.9));wind.add(o);wl.push([rnd()*30,.9+rnd()*6.5,-4+rnd()*6,o])}
const fault=new THREE.Mesh(new THREE.BoxGeometry(.1,4,.1),ctx.glow(0xff6a1a,3));scene.add(fault);
// ---- state and per-frame surface update ----
let T=0;
const prof=x=>{const a=w=>{const d=x-w.x;return w.A*Math.exp(-Math.pow(d/(d>0?w.wf:w.wb),2))};return S.w.reduce((s,w)=>s+a(w),0)};
const fl=(x,z)=>floorY(x,S.coast)+(S.lift&&x>0?S.lift:0)+(x<5&&!S.sand?.13*Math.sin((x+S.scroll)*1.7)+.08*Math.sin((x+S.scroll)*4.1+z):.02*Math.sin(x*3+z*2));
const sf=(x,z)=>{const r=S.rip*(Math.sin(x*1.3+S.scroll*1.3+T*1.6+z*.5)*.5+Math.sin(x*.7-T*1.1+z*1.4)*.45+Math.sin((x+S.scroll)*2.9+z*2.3+T*2.3)*.25);
 const bend=S.wob?S.wob*Math.sin(z*.35+1)*Math.exp(-Math.pow((x-S.w[0].x)/3,2)):0;return S.sea+prof(x)+r+bend};
const C=(a,i,r,g,b)=>{a[i]=r;a[i+1]=g;a[i+2]=b};
function build(){const zF=S.zF,zB=S.zB,cut=S.cut;
 const tp=top.geometry.attributes.position.array,tc=top.geometry.attributes.color.array,lp=land.geometry.attributes.position.array,lc=land.geometry.attributes.color.array;
 const fp=face.geometry.attributes.position.array,fc=face.geometry.attributes.color.array,rp=rock.geometry.attributes.position.array,rc=rock.geometry.attributes.color.array,ep=edge.geometry.attributes.position.array,ec=edge.geometry.attributes.color.array;
 for(let j=0;j<=NZ;j++){const q=j/NZ,z=zF+(zB-zF)*(cut?Math.pow(q,1.7):q);for(let i=0;i<=NX;i++){const k=(j*(NX+1)+i)*3,x=X0+(X1-X0)*i/NX,f=fl(x,z);let y=sf(x,z);const wet=y>f;if(!wet)y=f-.12;
  tp[k]=x;tp[k+1]=y;tp[k+2]=z;const h=cl((prof(x))/5),sh=cl(1-(y-f)/.5)*(wet?1:0)*S.coast;C(tc,k,.01+h*.06+sh*.5,.095+h*.40+sh*.6,.17+h*.42+sh*.55);
  lp[k]=x;lp[k+1]=f;lp[k+2]=z;if(S.coast){const g=cl((x-6.2)/1.2);const w=S.sand&&x<4.5?.55+.12*Math.sin(x*2.1+Math.sin(z)):1;C(lc,k,(.62*(1-g)+.10*g)*w,(.46*(1-g)+.15*g)*w,(.27*(1-g)+.09*g)*w)}else C(lc,k,.2,.15,.17)}}
 const z=zF;for(let i=0;i<=NX;i++){const x=X0+(X1-X0)*i/NX,f=fl(x,z),y=Math.max(f,sf(x,z)),h=cl(prof(x)/4);
  for(let j=0;j<=10;j++){const k=(j*(NX+1)+i)*3,v=j/10;fp[k]=x;fp[k+1]=f+(y-f)*v;fp[k+2]=z;const b=.25+.75*v*v;C(fc,k,.005+.02*h*b,.035*b+.12*b*v+.1*h*b,.11*b+.22*b*v+.16*h*b)}
  for(let j=0;j<=6;j++){const k=(j*(NX+1)+i)*3,v=j/6,yy=B+(f-B)*v;rp[k]=x;rp[k+1]=yy;rp[k+2]=z+.01;const s=(j%2?.55:1)*(.5+.5*v);C(rc,k,.17*s,.085*s,.075*s)}
  const on=y>f+.03?1:0;for(let j=0;j<2;j++){const k=(j*(NX+1)+i)*3;ep[k]=x;ep[k+1]=y+(j?.045:-.03);ep[k+2]=z+.03;C(ec,k,.25*on+.3*h,.95*on,1.5*on)}}
 for(const o of [top,land,face,rock,edge]){o.geometry.attributes.position.needsUpdate=true;o.geometry.attributes.color.needsUpdate=true}
 top.geometry.computeVertexNormals();land.geometry.computeVertexNormals();face.visible=rock.visible=edge.visible=cut}
function energy(){en.visible=S.en>0;if(!en.visible)return;const {pos,col}=en.userData,nw=S.w.length;
 for(let i=0;i<NE;i++){const e=ev[i],w=S.w[i%nw],sg=e[0]>0?w.wf:w.wb;const x=w.x+e[0]*sg*1.25+Math.sin(T*3+e[3])*.1;const f=fl(x,S.zF),y=sf(x,S.zF);const v=(e[1]+T*.12)%1;
  const ok=y-f>.08;pos[i*3]=x;pos[i*3+1]=ok?f+(y-f)*(.03+.94*v)+Math.cos(T*3+e[3])*.03:-50;pos[i*3+2]=S.zF+.06+e[2]*.15;
  const fr=S.brake&&e[0]>.05?S.brake:0,b=S.en*(1-Math.abs(e[0])*.75)*(.45+.35*Math.sin(T*6+e[3]));C(col,i*3,b*1.1,b*(.5-.42*fr),b*(.1+.05*fr))}
 en.userData.g.attributes.position.needsUpdate=en.userData.g.attributes.color.needsUpdate=true}
function spray(){foam.visible=S.foam>0;if(!foam.visible)return;const {pos,col}=foam.userData,w=S.w[0];
 for(let i=0;i<NF;i++){const e=fv[i],life=(e[0]+T*(.5+e[3]*.5))%1,z=S.zF+(S.zB-S.zF)*(S.cut?e[1]*e[1]:e[1]);const x=w.x+(e[2]-.35)*w.wf*1.1+life*1.1;
  pos[i*3]=x;pos[i*3+1]=Math.max(sf(x,z),fl(x,z))+Math.sin(life*Math.PI)*(.15+.6*e[3]*S.foam);pos[i*3+2]=z;const b=(1-life)*.55*S.foam;C(col,i*3,b*.8,b*.95,b*1.1)}
 foam.userData.g.attributes.position.needsUpdate=foam.userData.g.attributes.color.needsUpdate=true}
const putBoat=(x,z,rz=0)=>{boat.visible=true;const y=sf(x,z);boat.position.set(x,y+.12,z);boat.rotation.set(Math.sin(T*1.3)*.03,0,Math.atan((sf(x+.6,z)-sf(x-.6,z))/1.2)*.7+rz)};
return (t,shot,p)=>{T=t;
 Object.assign(S,{w:[{x:-99,A:0,wf:3,wb:3}],coast:0,lift:0,sea:0,rip:.1,scroll:0,zF:3,zB:-60,cut:true,en:0,foam:0,brake:0,wob:0,sand:false});
 boat.visible=jet.visible=town.visible=man.visible=wind.visible=fault.visible=false;fish.forEach(f=>f.visible=false);camera.fov=42;moon.position.set(6,17,-70);
 let after=null;
 if(shot=='hook'){S.w=[{x:-10+p*20,A:.42,wf:2.8,wb:2.8}];S.en=1;after=()=>putBoat(0,1.6);
  const q=eOut(cl(p/.28));camera.position.copy(lerpV(V(3,9,44),V(1.2,3.2,18.5),q)).add(V(-p*1.2,0,-p*1.5));ctx.look=V(0,-.9,0);ctx.roll=(1-q)*.16}
 else if(shot=='tease'){S.coast=1;S.cut=false;S.zF=26;S.zB=-26;S.w=[{x:-9+p*9.5,A:4.4+1.9*p,wf:1.9,wb:6}];S.foam=1;S.wob=.5;town.visible=true;
  camera.position.set(22.5-p*2,5.2,1.2-p*.8);ctx.look=V(0,2.1,-.4);ctx.roll=Math.sin(t*19)*.006*p;moon.position.set(-70,26,-9)}
 else if(shot=='quake'){const q=eOut(cl((p-.3)/.1)),s=cl((p-.3)/.7);S.lift=1.35*q;S.rip=.07;const A=1.5*q*(1-.55*s);S.w=[{x:1.4-s*5.5,A,wf:1.9,wb:1.9},{x:1.4+s*5.5,A,wf:1.9,wb:1.9}];S.en=q;
  fault.visible=true;fault.position.set(0,-6.1+.5*q,3.08);fault.rotation.z=-.08;fault.scale.x=1+q*1.4*(1-s*.7);
  const sh=q*(1-cl((p-.3)/.45))*.28;camera.position.set(1.5-p*2+Math.sin(t*71)*sh,1.6+Math.cos(t*59)*sh,21.5-eOut(p)*2);ctx.look=V(0,-2,0)}
 else if(shot=='jet'){S.scroll=t*16;S.rip=.07;S.w=[{x:Math.sin(t*.9)*.3,A:.5,wf:2.3,wb:2.3}];S.en=1.05;jet.visible=wind.visible=true;jet.position.set(.1+Math.sin(t*1.1)*.3,2.15+Math.sin(t*1.7)*.1,1);jet.rotation.set(.28+Math.sin(t*1.3)*.06,.16,0);
  for(const w of wl)w[3].position.set(15-((w[0]+t*26)%30),w[1],w[2]-2);camera.position.set(3.4-p*3.4,2.6-p*.7,18+p*1.2);ctx.look=V(.1,-.5,0);ctx.roll=-.03+p*.05}
 else if(shot=='cta'){S.cut=false;S.zF=26;S.rip=.2;after=()=>{putBoat(0,0);boat.rotation.y=.5};const a=-.35+p*.35;camera.position.set(Math.sin(a)*19,4.4,Math.cos(a)*19);ctx.look=V(0,-1.7,0);moon.position.set(-9,6,-70)}
 else if(shot=='brakes'){S.coast=1;S.w=[{x:-6.5+eOut(p)*5.2,A:.5+.8*p,wf:2.8-1.6*p,wb:3.6-.4*p}];S.en=1.05;S.brake=ease(cl((p-.15)/.35));town.visible=true;
  camera.position.set(-4.2+eOut(p)*3.6,2.2,19.5-p*1.5);ctx.look=V(-3.6+eOut(p)*3.2,-1.5,0)}
 else if(shot=='pile'){const q=ease(p);S.coast=1;S.w=[{x:-1.3+q*1.9,A:1.3+q*3.5,wf:1.2+q*.15,wb:3.2-q*.5}];S.en=1;S.brake=1-q*.6;S.foam=cl(p*1.6-.3);town.visible=true;
  camera.position.copy(lerpV(V(1,1.6,17),V(5.6,1.4,20.5),q));ctx.look=lerpV(V(-.2,-1,0),V(1,1.2,0),q);ctx.roll=-.05*q}
 else if(shot=='drain'){S.coast=1;S.cut=false;S.zF=24;S.zB=-24;S.sand=true;S.rip=.05;const d=ease(cl(p/.35));S.sea=.35-d*2.75;const c=ease(cl((p-.45)/.55));S.w=[{x:-22+c*9,A:c*6.5,wf:2.2,wb:5}];S.foam=c;
  man.visible=true;const run=cl((p-.5)/.5);const mx=3.2+run*3.2;man.position.set(mx,floorY(mx,1)+.02,-.3);man.rotation.y=p<.5?Math.PI:0;const a=run>0?Math.sin(t*15)*.95:Math.sin(t*2)*.06;man.rotation.z=run>0?-.16:0;limbs.forEach((l,i)=>l.rotation.z=a*(i%3?-1:1));
  fish.forEach((f,i)=>{const x=-3.5+((i*2.37)%6),z=-3.2+i*.95;f.visible=d>.6;f.position.set(x,floorY(x,1)+.16+Math.abs(Math.sin(t*9+i*2))*.22,z);f.rotation.set(0,i*1.3,Math.sin(t*13+i)*.5)});
  camera.position.copy(lerpV(V(12.5,6.4,3.4),V(15.5,4.6,1.8),ease(p)));ctx.look=lerpV(V(1,-1,-.3),V(1,.3,-.3),ease(p));moon.position.set(-70,24,-10)}
 else{const q=eIn(p);S.cut=false;S.zF=26;S.rip=.2;S.scroll=0;after=()=>{putBoat(0,-20);boat.rotation.y=.4};
  camera.position.copy(lerpV(V(0,7.5,26),V(0,1.5,-13.5),ease(p)*.45+q*.55));ctx.look=lerpV(V(0,1,-20),V(0,.5,-20),p);camera.fov=42+30*Math.sin(Math.PI*cl(p))*.8;ctx.roll=Math.sin(p*Math.PI)*.16;moon.position.set(2,20,-75)}
 if(S.coast&&!S.cut){key.position.set(16,7,5);key.intensity=2.4}else{key.position.set(6,8,14);key.intensity=1.1}
 if(S.cut)moon.position.set(5,24,-70);
 town.children.forEach(o=>o.visible=!S.cut||o.userData.z<2.3);
 build();energy();spray();if(after)after();camera.updateProjectionMatrix();
};}
