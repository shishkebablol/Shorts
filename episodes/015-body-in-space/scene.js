// Body-in-space episode: one SDF-built x-ray human (skin shell + skeleton + fluid) posed by a shared deform() so everything stretches together.
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV}=ctx;
ctx.bloom.strength=.5;ctx.bloom.threshold=.6;
const starF=ctx.stars(3500);
const sm=(a,b,x)=>ease(cl((x-a)/(b-a))),mix=(a,b,k)=>a+(b-a)*k;
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
// ---- naive surface nets: implicit function -> indexed mesh ----
function nets(f,lo,hi,h){const n=[0,1,2].map(k=>Math.ceil((hi[k]-lo[k])/h)+1),[X,Y,Z]=n,D=new Float32Array(X*Y*Z),id=(x,y,z)=>x+X*(y+Y*z);
 for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++)D[id(x,y,z)]=f(lo[0]+x*h,lo[1]+y*h,lo[2]+z*h);
 const vi=new Int32Array(X*Y*Z).fill(-1),P=[],I=[],E=[];for(let a=0;a<8;a++)for(const b of [1,2,4])if(!(a&b))E.push([a,a|b]);
 for(let z=0;z<Z-1;z++)for(let y=0;y<Y-1;y++)for(let x=0;x<X-1;x++){const c=[];let m=0;for(let k=0;k<8;k++){c[k]=D[id(x+(k&1),y+(k>>1&1),z+(k>>2))];if(c[k]<0)m|=1<<k}if(!m||m==255)continue;
  let s=[0,0,0],q=0;for(const [a,b] of E){if((c[a]<0)==(c[b]<0))continue;const u=c[a]/(c[a]-c[b]);s[0]+=mix(a&1,b&1,u);s[1]+=mix(a>>1&1,b>>1&1,u);s[2]+=mix(a>>2,b>>2,u);q++}
  vi[id(x,y,z)]=P.length/3;P.push(lo[0]+(x+s[0]/q)*h,lo[1]+(y+s[1]/q)*h,lo[2]+(z+s[2]/q)*h)}
 const d=[1,X,X*Y];for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){const i=id(x,y,z);for(let k=0;k<3;k++){const A=D[i]<0,B=D[i+d[k]]<0;if(A==B)continue;const u=d[(k+1)%3],v=d[(k+2)%3];
  const a=vi[i-u-v],b=vi[i-v],c=vi[i],e=vi[i-u];if(A)I.push(a,b,c,a,c,e);else I.push(a,c,b,a,e,c)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setIndex(I);g.computeVertexNormals();return g}
const cap=(x,y,z,a,b,r0,r1)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],u=cl(((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/(dx*dx+dy*dy+dz*dz));return Math.hypot(x-a[0]-dx*u,y-a[1]-dy*u,z-a[2]-dz*u)-mix(r0,r1,u)};
const ell=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k=Math.hypot(a,b,d);return (k-1)*Math.min(...r)*(k>1?1:1)};
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
// ---- body (7 units tall, feet at y=0, facing +z) ----
const SH=[.8,5.5,0],EL=[1.2,4.45,.12],WR=[1.22,3.5,.62],HP=[.36,3.5,0],KN=[.43,1.95,.14],AN=[.46,.34,-.02];
const bodyF=(X,y,z)=>{const x=Math.abs(X);
 let t=smin(ell(x,y,z,[0,5.05,0],[.72,.85,.42]),ell(x,y,z,[0,4.2,.02],[.55,.8,.36]),.4);t=smin(t,ell(x,y,z,[0,3.6,-.03],[.63,.5,.42]),.35);
 t=smin(t,cap(x,y,z,[.1,5.6,0],SH,.24,.25),.25);t=smin(t,cap(x,y,z,[0,5.5,0],[0,6.15,.03],.2,.19),.2);
 let h=smin(ell(x,y,z,[0,6.58,0],[.38,.44,.45]),ell(x,y,z,[0,6.33,.12],[.27,.3,.3]),.15);h=smin(h,ell(x,y,z,[0,6.45,.46],[.06,.1,.09]),.08);h=smin(h,ell(x,y,z,[.385,6.47,-.02],[.05,.12,.09]),.05);t=smin(t,h,.14);
 let l=smin(cap(x,y,z,HP,KN,.35,.215),cap(x,y,z,KN,AN,.2,.115),.1);l=smin(l,ell(x,y,z,[.45,1.35,-.06],[.2,.5,.22]),.12);l=smin(l,cap(x,y,z,[.46,.14,-.1],[.5,.1,.5],.13,.1),.14);t=smin(t,l,.16);
 let a=smin(cap(x,y,z,SH,EL,.23,.155),cap(x,y,z,EL,WR,.155,.095),.08);a=smin(a,ell(x,y,z,[1.22,3.28,.76],[.08,.2,.14]),.1);a=smin(a,cap(x,y,z,[1.2,3.36,.8],[1.1,3.2,.95],.05,.04),.05);return smin(t,a,.1)};
const bodyG=nets(bodyF,[-1.7,-.15,-.75],[1.7,7.25,1.2],.05);const rest=bodyG.attributes.position.array.slice(),NB=rest.length/3;
// pose parameters: s torso stretch, leg thickness, puff face, run phase/amount, sq global squash
const Q={s:0,leg:1,puff:0,run:0,ph:0,sq:0,arm:0};const o3=[0,0,0];
function deform(x,y,z){const sd=x<0?-1:1,ax=Math.abs(x);
 const wa=sm(.66,.9,ax)*sm(2.6,2.9,y)*(1-sm(5.7,5.95,y)),wl=(1-sm(3.2,3.75,y))*(1-wa);
 if(wl>0){if(Q.leg!=1){const k=1-(1-Q.leg)*wl*sm(.25,.9,y),cx=sd*mix(.44,.38,cl(y/3.5)),cz=y>1.95?mix(.14,0,cl((y-1.95)/1.55)):mix(-.02,.14,cl(y/1.95));x=cx+(x-cx)*k;z=cz+(z-cz)*k}
  const ph=Q.ph+(sd>0?0:Math.PI),hip=(-.12+.62*Math.sin(ph))*Q.run+Q.arm*.12*sd,kn=(.55+.55*Math.cos(ph))*Q.run+Math.abs(Q.arm)*.25;
  const wk=1-sm(1.75,2.15,y);if(wk>0&&kn){const a=kn*wk,dy=y-1.95,dz=z-.14,c=Math.cos(a),s=Math.sin(a);y=1.95+dy*c+dz*s;z=.14+dz*c-Math.abs(dy)*s*1}
  if(hip){const a=hip*wl,dy=y-3.5,c=Math.cos(a),s=Math.sin(a);const ny=3.5+dy*c+z*s;z=z*c-dy*s;y=ny}}
 if(wa>0){const ph=Q.ph+(sd>0?Math.PI:0),a=(.55*Math.sin(ph)-.1)*Q.run*wa-Q.arm*.25*wa,el=Q.run*.9*(1-sm(4.25,4.65,y))*wa;
  if(el){const dy=y-4.45,dz=z-.12,c=Math.cos(el),s=Math.sin(el);y=4.45+dy*c+dz*s;z=.12+dz*c-dy*s}
  if(a){const dy=y-5.5,c=Math.cos(a),s=Math.sin(a);const ny=5.5+dy*c+z*s;z=z*c-dy*s;y=ny}
  if(Q.arm){const b=sd*Q.arm*.55*wa,dx=x-sd*.8,dy=y-5.5,c=Math.cos(b),s=Math.sin(b);x=sd*.8+dx*c-dy*s;y=5.5+dy*c+dx*s}}
 if(Q.puff){const w=sm(5.95,6.3,y)*(1-wa);x*=1+Q.puff*.2*w;z*=1+Q.puff*.14*w;const w2=sm(4.6,5.4,y)*(1-w)*(1-wa);x*=1+Q.puff*.05*w2;z*=1+Q.puff*.1*w2}
 if(Q.s)y+=Q.s*Math.max(wa,sm(3.55,5.9,y)*.35+.65*cl((y-3.6)/2.3));
 if(Q.sq){y*=1-Q.sq;const k=1+Q.sq*.7;x*=k;z*=k}
 o3[0]=x;o3[1]=y;o3[2]=z;return o3}
const man=new THREE.Group();scene.add(man);
const pre=new THREE.Mesh(bodyG,new THREE.MeshBasicMaterial({colorWrite:false,transparent:true}));pre.renderOrder=3;man.add(pre);
const skinU={c:{value:new THREE.Color(.16,.55,1)},c2:{value:new THREE.Color(1,.22,.12)},red:{value:0},op:{value:1},fill:{value:.2},tm:{value:0}};
const skin=new THREE.Mesh(bodyG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthFunc:THREE.LessEqualDepth,uniforms:skinU,
 vertexShader:'varying vec3 n;varying vec3 v;varying float y;varying vec3 wn;void main(){n=normalize(normalMatrix*normal);wn=normal;y=position.y;vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
 fragmentShader:`uniform vec3 c,c2;uniform float red,op,fill,tm;varying vec3 n;varying vec3 v;varying float y;varying vec3 wn;void main(){float f=pow(1.-abs(dot(normalize(n),v)),1.9);
  float l=.5+.5*dot(normalize(n),normalize(vec3(.5,.7,.6)));float scan=.5+.5*sin(y*7.-tm*3.);vec3 k=mix(c,c2,red*smoothstep(4.6,6.3,y));gl_FragColor=vec4(k*(f*1.55+l*.5+scan*.06),op*clamp(f*1.05+fill*(.5+l),0.,1.));}`}));skin.renderOrder=4;man.add(skin);
// ---- skeleton ----
const boneM=new THREE.MeshStandardMaterial({color:0xe9dcc0,roughness:.55,emissive:0x5a4a30,emissiveIntensity:.55}),discM=new THREE.MeshStandardMaterial({color:0x1fb6ff,emissive:0x0a7bd0,emissiveIntensity:1.1,roughness:.4}),dark=new THREE.MeshBasicMaterial({color:0x07080d});
const sk=new THREE.Group();man.add(sk);const J=[];
const jb=(a,b,r,kn=1.5)=>{const g=new THREE.Group(),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,14),boneM);g.add(m);const e=[0,1].map(k=>{const s=new THREE.Mesh(new THREE.SphereGeometry(r*kn,16,12),boneM);g.add(s);return s});sk.add(g);J.push({a,b,m,e})};
for(const s of [-1,1]){const P=(p,dx=0)=>[s*(p[0]+dx),p[1],p[2]];jb(P(HP,.02),P(KN),.085,1.7);jb(P([.43,1.84,.13]),P(AN),.07,1.5);jb(P([.52,1.8,.08]),P([.55,.36,-.06]),.03,1.3);jb(P(SH),P(EL),.065,1.6);jb(P([1.18,4.36,.15]),P([1.17,3.56,.58]),.04,1.4);jb(P([1.24,4.36,.13]),P([1.27,3.56,.6]),.035,1.4);
 jb(P([.08,5.66,.24]),P([.76,5.62,.02]),.04,1.3);jb(P([.47,.16,-.12]),P([.5,.1,.42]),.055,1.3);jb(P([1.22,3.42,.68]),P([1.22,3.16,.84]),.045,1.3);
 const pel=new THREE.Mesh(new THREE.TorusGeometry(.25,.09,12,28),boneM);pel.scale.set(.95,1.15,.8);pel.rotation.y=s*.55;pel.userData={p:[s*.27,3.68,-.05]};sk.add(pel);J.push({r:pel})}
const skull=new THREE.Group();{const S=(g,m,x,y,z,a=1,b=1,c=1)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(a,b,c);skull.add(o)};const sp=new THREE.SphereGeometry(.31,32,24);
 S(sp,boneM,0,.05,-.04,1,1.08,1.2);S(sp,boneM,0,-.2,.14,.66,.6,.62);for(const s of [-1,1]){S(new THREE.SphereGeometry(.088,16,12),dark,s*.125,-.01,.275,1,1,.7);S(new THREE.SphereGeometry(.07,12,8),boneM,s*.22,-.12,.18)}S(new THREE.ConeGeometry(.045,.1,3),dark,0,-.13,.325);
 for(let i=0;i<7;i++)S(new THREE.BoxGeometry(.035,.075,.03),dark,(i-3)*.045,-.26,.325-Math.abs(i-3)*.012,.25);S(new THREE.BoxGeometry(.3,.012,.03),dark,0,-.26,.325)}
skull.userData={p:[0,6.56,0]};sk.add(skull);J.push({r:skull,hd:1});
const NV=22,vert=[],discs=[],spZ=y=>-.12-.1*Math.sin((y-3.7)*1.9);
{const body=new THREE.CylinderGeometry(1,1,1,20),sp=new THREE.CapsuleGeometry(.5,1,4,8);for(let i=0;i<NV;i++){const k=i/(NV-1),y=mix(3.78,6.16,Math.pow(k,.94)),r=mix(.155,.075,k),g=new THREE.Group();const b=new THREE.Mesh(body,boneM);b.scale.set(r,.07,r*.85);g.add(b);
  const ps=new THREE.Mesh(sp,boneM);ps.scale.set(r*.38,r*.75,r*.38);ps.position.set(0,-.03,-r*1.45);ps.rotation.x=1.0;g.add(ps);for(const s of [-1,1]){const w=new THREE.Mesh(sp,boneM);w.scale.set(r*.3,r*.55,r*.3);w.position.set(s*r*1.2,0,-r*.6);w.rotation.z=Math.PI/2+s*.25;g.add(w)}
  g.userData={y,r};sk.add(g);vert.push(g);if(i){const d=new THREE.Mesh(body,discM);d.userData={r:r*.98};sk.add(d);discs.push(d)}}}
const ribs=[];for(let i=0;i<9;i++)for(const s of [-1,1]){const y=5.52-i*.155,w=[.36,.46,.53,.57,.59,.59,.57,.53,.47][i],len=i>6?.72:1;const pts=[];for(let k=0;k<=14;k++){const a=k/14*Math.PI*.93*len;pts.push(V(s*Math.sin(a)*w,-.3*k/14*len,-.17-.08+(1-Math.cos(a))*.275))}
 const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.03,8),boneM);m.userData={p:[0,y,0]};sk.add(m);J.push({r:m});ribs.push(m)}
{const st=new THREE.Mesh(new THREE.CapsuleGeometry(.07,.65,6,12),boneM);st.scale.z=.5;st.rotation.x=-.08;st.userData={p:[0,5.08,.31]};sk.add(st);J.push({r:st});ribs.push(st)}
const UP=V(0,1,0),tA=V(0,0,0),tB=V(0,0,0),tD=V(0,0,0);
// ---- fluid inside the body ----
const NF=4200,fl=ctx.glowPoints(NF,.085),fb=[];fl.renderOrder=2;man.add(fl);
while(fb.length<NF){const x=(rnd()-.5)*3,y=rnd()*7.1,z=-.6+rnd()*1.6;if(bodyF(x,y,z)<-.06){let u;do{u=[(rnd()-.5)*1.3,rnd()<.6?6.1+rnd()*.9:4.7+rnd()*1.1,(rnd()-.5)*.8]}while(bodyF(...u)>-.06);fb.push({a:[x,y,z],u,r:rnd(),m:y<3.4&&rnd()<.88})}}
function pose(o={}){Object.assign(Q,{s:0,leg:1,puff:0,run:0,ph:0,sq:0,arm:0,red:0,skin:1,fill:.2,fl:0,rise:0},o);const t=o.t||0;
 const P=bodyG.attributes.position;for(let i=0;i<NB;i++){const d=deform(rest[i*3],rest[i*3+1],rest[i*3+2]);P.array[i*3]=d[0];P.array[i*3+1]=d[1];P.array[i*3+2]=d[2]}P.needsUpdate=true;bodyG.computeVertexNormals();
 for(const j of J){if(j.r){const d=deform(...j.r.userData.p);j.r.position.set(...d);continue}tA.set(...deform(...j.a));tB.set(...deform(...j.b));tD.subVectors(tB,tA);const L=tD.length();j.m.position.addVectors(tA,tB).multiplyScalar(.5);j.m.scale.y=L;j.m.quaternion.setFromUnitVectors(UP,tD.normalize());j.e[0].position.copy(tA);j.e[1].position.copy(tB)}
 const ys=vert.map(g=>{const d=deform(0,g.userData.y,spZ(g.userData.y));g.position.set(...d);return d[1]});discs.forEach((d,i)=>{const a=vert[i].position,b=vert[i+1].position;d.position.addVectors(a,b).multiplyScalar(.5);const r=d.userData.r;d.scale.set(r,Math.max(.02,b.y-a.y-.07*(1-Q.sq)),r*.85)});
 skinU.red.value=Q.red;skinU.op.value=Q.skin;skinU.fill.value=Q.fill;skinU.tm.value=t;pre.visible=Q.skin>.5;
 fl.visible=Q.fl>0;if(fl.visible){fl.material.opacity=Q.fl;const A=fl.userData.pos;for(let i=0;i<NF;i++){const b=fb[i];let x=b.a[0]+Math.sin(t*2+i)*.03,y=b.a[1]+Math.sin(t*1.7+i*2)*.04,z=b.a[2];
   if(b.m&&Q.rise>0){const k=cl(Q.rise*1.7-b.r*.7);const s=x<0?-1:1,w=[[x,y,z],[s*.36,3.45,0],[x*.5,4.6,0],b.u],q=ease(k)*3,i0=Math.min(2,Math.floor(q)),f=q-i0;x=mix(w[i0][0],w[i0+1][0],f);y=mix(w[i0][1],w[i0+1][1],f);z=mix(w[i0][2],w[i0+1][2],f)}
   const d=deform(x,y,z);A[i*3]=d[0];A[i*3+1]=d[1];A[i*3+2]=d[2]}fl.userData.g.attributes.position.needsUpdate=true}}
for(let i=0;i<NF;i++){const b=.35+rnd()*.5;fl.userData.col.set([b*1.5,b*.25,b*.2],i*3)}
// ---- Earth + space ----
const earthTex=tex(1024,512,(g,w,h)=>{g.fillStyle='#0c3f96';g.fillRect(0,0,w,h);g.filter='blur(4px)';
 for(let k=0;k<11;k++){const cx=rnd()*w,cy=h*.2+rnd()*h*.6;for(let i=0;i<40;i++){g.fillStyle=rnd()<.7?'#2f7d3a':'#94804a';g.beginPath();g.ellipse(cx+(rnd()-.5)*170,cy+(rnd()-.5)*110,8+rnd()*34,6+rnd()*22,rnd()*3,0,7);g.fill()}}
 for(let i=0;i<260;i++){g.fillStyle=`rgba(255,255,255,${.15+rnd()*.4})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,10+rnd()*45,2+rnd()*7,(rnd()-.5)*.5,0,7);g.fill()}});
const space=new THREE.Group();scene.add(space);const earth=new THREE.Mesh(new THREE.SphereGeometry(16,96,96),new THREE.MeshStandardMaterial({map:earthTex,roughness:.8}));space.add(earth);
const atmo=new THREE.Mesh(new THREE.SphereGeometry(17,96,96),new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,
 vertexShader:'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
 fragmentShader:'varying vec3 n;varying vec3 v;void main(){float f=pow(abs(dot(n,v)),1.6);gl_FragColor=vec4(vec3(.25,.55,1.3)*f*1.9,f);}'}));space.add(atmo);
const earthAt=(x,y,z,s=1)=>{space.visible=true;earth.position.set(x,y,z);atmo.position.copy(earth.position);earth.scale.setScalar(s);atmo.scale.setScalar(s)};
// ---- height ruler ----
const ruler=new THREE.Group();scene.add(ruler);{const m=ctx.glow(0x35e0ff,.8);const bar=new THREE.Mesh(new THREE.BoxGeometry(.05,8.4,.05),m);bar.position.y=4.2;ruler.add(bar);for(let i=0;i<=42;i++){const w=i%5?.22:.5,o=new THREE.Mesh(new THREE.BoxGeometry(w,.04,.04),m);o.position.set(w/2,i*.2,0);ruler.add(o)}}
const mark=new THREE.Mesh(new THREE.BoxGeometry(3.1,.07,.07),ctx.glow(0xffc928,1.5)),mark0=new THREE.Mesh(new THREE.BoxGeometry(3.1,.035,.035),ctx.glow(0xffffff,.45));scene.add(mark,mark0);
const arU=ctx.arrow(new THREE.Color(1.5,1.05,.15)),arD=ctx.arrow(new THREE.Color(1.5,1.05,.15)),arE=ctx.arrow(new THREE.Color(1.5,1.05,.15));
// ---- station (cta) ----
const st=new THREE.Group();scene.add(st);{const wh=ctx.mat(0xb9c2d0,{metalness:.25}),gr=ctx.mat(0x5b6675),pn=ctx.mat(0x1c3fa8,{emissive:0x0b1e66,metalness:.4,roughness:.3}),gd=ctx.mat(0xb07818,{emissive:0x2a1a02});
 const C=(r,l,m,x,y,z,ax='x')=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,28),m);if(ax=='x')o.rotation.z=Math.PI/2;if(ax=='z')o.rotation.x=Math.PI/2;o.position.set(x,y,z);st.add(o);return o};
 C(.55,3.4,wh,0,0,0);C(.6,.15,gr,-.9,0,0);C(.6,.15,gr,.9,0,0);C(.5,2.2,wh,0,0,1.2,'z');C(.38,1.1,gd,0,.8,0,'y');C(.12,10.5,gr,0,1.45,0);
 for(const s of [-1,1])for(const q of [0,1]){const x=s*(3.1+q*1.7);for(const z of [-1,1]){const o=new THREE.Mesh(new THREE.BoxGeometry(1.35,.05,3.4),pn);o.position.set(x,1.45,z*2.1);st.add(o);for(let k=0;k<6;k++){const l=new THREE.Mesh(new THREE.BoxGeometry(1.37,.07,.04),gd);l.position.set(x,1.45,z*(.55+k*.62));st.add(l)}}}
 for(let i=0;i<5;i++){const w=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),ctx.glow(0xffd27a,1.5));w.position.set(-1.3+i*.65,.1,.53);st.add(w)}}
const as=ctx.astro();
// ---- heart ----
const hF=(x,y,z)=>{const a=x*x+2*z*z+y*y-1;return a*a*a-x*x*y*y*y-.11*z*z*y*y*y};
const hG=nets(hF,[-1.45,-1.3,-1],[1.45,1.5,1],.05),hR=hG.attributes.position.array.slice();
const heart=new THREE.Group();scene.add(heart);const hM=new THREE.MeshStandardMaterial({color:0xd01828,roughness:.3,emissive:0x4a0208});hM.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.2); totalEmissiveRadiance+=vec3(1.,.25,.2)*fr*.8;')};
heart.add(new THREE.Mesh(hG,hM));{const T=(pts,r,c)=>{const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),40,r,16),ctx.mat(c,{roughness:.35,emissive:new THREE.Color(c).multiplyScalar(.18)}));heart.add(o)};
 T([[.05,.5,0],[.05,1.25,-.05],[.35,1.75,-.1],[.8,1.55,-.2],[.9,.9,-.45]],.2,0xe0303a);T([[-.45,.6,-.05],[-.55,1.3,-.1],[-.55,2.1,-.1]],.16,0x2f62d8);T([[.3,.6,.2],[.0,1.2,.3],[-.5,1.35,.1],[-1.0,1.3,-.1]],.14,0x3a74ea);T([[.28,1.6,-.1],[.3,2.2,-.1]],.08,0xe0303a);T([[.55,1.65,-.15],[.65,2.2,-.15]],.07,0xe0303a)}
const ghost=new THREE.Mesh(new THREE.BufferGeometry().copy(hG),new THREE.MeshBasicMaterial({color:0xff6a70,wireframe:true,transparent:true,opacity:.1,depthWrite:false}));scene.add(ghost);
const NC=2200,cells=ctx.glowPoints(NC,.13),cb=[];scene.add(cells);for(let i=0;i<NC;i++){cb.push([rnd()*6.283,2+rnd()*6,(rnd()-.5)*12,.3+rnd()]);const b=.25+rnd()*.5;cells.userData.col.set(rnd()<.8?[b*1.3,b*.15,b*.15]:[b*.2,b*.5,b*1.3],i*3)}
// ---- eroding femur ----
const fF=(x,y,z)=>{let d=cap(x,y,z,[0,-2.5,0],[0,2.1,0],.42,.4);d=smin(d,ell(x,y,z,[-.42,-2.95,.05],[.55,.55,.6]),.5);d=smin(d,ell(x,y,z,[.42,-2.95,.05],[.55,.55,.6]),.5);d=smin(d,cap(x,y,z,[0,2.1,0],[.75,2.75,0],.36,.33),.4);d=smin(d,ell(x,y,z,[1.0,2.95,0],[.58,.58,.58]),.15);return smin(d,ell(x,y,z,[-.3,2.45,0],[.38,.5,.4]),.35)};
const fG=nets(fF,[-1.3,-3.8,-1],[1.8,3.8,1],.07);const er={value:0};
const fM=new THREE.MeshStandardMaterial({color:0xeadcbc,roughness:.6,emissive:0x2e2414,side:THREE.DoubleSide});fM.onBeforeCompile=s=>{s.uniforms.er=er;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvp=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vp;uniform float er;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float q=ns(vp*4.2+3.)*.7+ns(vp*9.)*.3;float e=q-er;if(e<0.)discard;totalEmissiveRadiance+=vec3(1.6,.55,.1)*smoothstep(.05,0.,e)*step(.05,er);if(!gl_FrontFacing){diffuseColor.rgb*=vec3(.5,.22,.1);totalEmissiveRadiance+=vec3(.16,.04,.0);}`)};
const femur=new THREE.Mesh(fG,fM);scene.add(femur);
const ND=3000,dust=ctx.glowPoints(ND,.075),db=[];scene.add(dust);{const a=fG.attributes.position,n=fG.attributes.normal;for(let i=0;i<ND;i++){const k=Math.floor(rnd()*a.count);db.push([a.getX(k),a.getY(k),a.getZ(k),n.getX(k),n.getY(k),n.getZ(k),rnd(),.5+rnd()]);const b=.5+rnd()*.6;dust.userData.col.set([b*1.3,b*.75,b*.3],i*3)}}
// ---- treadmill module ----
const gym=new THREE.Group();scene.add(gym);const slats=[],straps=[];{const wall=ctx.mat(0x252d3d,{roughness:.8}),fr=ctx.mat(0x6d7a8c,{metalness:.3}),or=ctx.mat(0xff7a1a,{emissive:0x6a2400});
 for(let i=0;i<9;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(6.2,.28,12,48),i%2?fr:wall);r.position.set(0,3.5,3-i*2.6);gym.add(r);const li=new THREE.Mesh(new THREE.TorusGeometry(5.9,.05,8,64),ctx.glow(i%2?0x2a8cff:0x35e0ff,.75));li.position.set(0,3.5,2-i*2.6);gym.add(li)}
 const tube=new THREE.Mesh(new THREE.CylinderGeometry(6.5,6.5,26,48,1,true),new THREE.MeshStandardMaterial({color:0x1a2233,side:THREE.BackSide,roughness:.9}));tube.rotation.x=Math.PI/2;tube.position.set(0,3.5,-9);gym.add(tube);
 const hat=new THREE.Mesh(new THREE.CircleGeometry(6.4,48),new THREE.MeshBasicMaterial({color:0x0a1830}));hat.position.set(0,3.5,-20);gym.add(hat);
 const b=new THREE.Mesh(new THREE.BoxGeometry(2.7,.3,5),ctx.mat(0x12151c));b.position.y=-.3;gym.add(b);for(const s of [-1,1]){const r=new THREE.Mesh(new THREE.BoxGeometry(.22,.42,5.3),fr);r.position.set(s*1.5,-.24,0);gym.add(r);const e=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,5.2),ctx.glow(0x35e0ff,1.1));e.position.set(s*1.5,0,0);gym.add(e);
  for(const z of [-.5,.5]){const q=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,1,8),or);gym.add(q);straps.push({q,s,z})}}
 const belt=new THREE.Mesh(new THREE.TorusGeometry(.6,.085,10,40),or);belt.rotation.x=Math.PI/2;belt.scale.set(1.06,.76,1);belt.userData.belt=1;gym.add(belt);gym.userData.belt=belt;
 for(let i=0;i<10;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(2.5,.03,.1),ctx.glow(0x6b7c99,.8));gym.add(l);slats.push(l)}}
// ---- ground ----
const land=new THREE.Group();scene.add(land);{const g=new THREE.PlaneGeometry(160,160,120,120);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);p.setY(i,-.05+sm(14,45,r)*(Math.sin(x*.17)*Math.cos(z*.13)+.6)*4)}g.computeVertexNormals();land.add(new THREE.Mesh(g,ctx.mat(0x1f5a35,{roughness:.95})));
 const gl=new THREE.Mesh(new THREE.SphereGeometry(140,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,transparent:true,vertexShader:'varying float y;void main(){y=position.y/140.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;void main(){float k=exp(-max(y,0.)*5.);gl_FragColor=vec4(mix(vec3(.02,.05,.2),vec3(.95,.42,.2),k*k)*.65,k);}'}));gl.renderOrder=-1;land.add(gl)}
const rings=[0,1,2].map(()=>{const r=new THREE.Mesh(new THREE.TorusGeometry(1,.035,8,80),new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,1,.4),transparent:true}));r.rotation.x=Math.PI/2;scene.add(r);return r});
const NP=1500,puff=ctx.glowPoints(NP,.11),pb=[];scene.add(puff);for(let i=0;i<NP;i++){pb.push([rnd()*6.283,.4+rnd(),rnd()]);const b=.015+rnd()*.03;puff.userData.col.set([b*1.2,b*.9,b*.55],i*3)}
// ---- lights ----
const amb=new THREE.AmbientLight(0x5a6c9a,.8);scene.add(amb);const key=new THREE.DirectionalLight(0xfff0dc,2.1);key.position.set(5,7,8);scene.add(key);const rim=new THREE.DirectionalLight(0x4aa8ff,2.2);rim.position.set(-6,4,-7);scene.add(rim);
const warp=ctx.streaks(320);
const ALL=[man,space,ruler,mark,mark0,arU,arD,arE,st,as,heart,ghost,cells,femur,dust,gym,land,puff,warp,...rings];
return (t,shot,p)=>{
 ALL.forEach(o=>o.visible=false);starF.visible=true;camera.fov=42;man.position.set(0,0,0);man.rotation.set(0,0,0);man.scale.setScalar(1);earth.rotation.y=t*.05;discM.emissiveIntensity=1.1;
 if(shot=='hook'){man.visible=ruler.visible=mark.visible=mark0.visible=true;const q=eOut(cl(p/.34)),g=back(cl((p-.34)/.4));const s=.95*g;pose({t,s,fill:.16,arm:.5+.25*Math.sin(t*1.5)});
  earthAt(7,-15,-30,1.15);man.rotation.y=-.3+p*.35;ruler.position.set(-2.35,0,0);mark0.position.set(-.8,7.05,0);mark.position.set(-.8,7.05+s,0);
  camera.position.copy(lerpV(V(5,-6,62),V(.3,3.6,23),q));camera.position.z-=p*1;const sh=(1-q)*.3;camera.position.x+=Math.sin(t*61)*sh;camera.position.y+=Math.cos(t*47)*sh;ctx.look=V(-.35,3.35,0);ctx.roll=(1-q)*.3}
 else if(shot=='tease'){man.visible=true;const q=ease(cl(p/.45));pose({t,s:.9,skin:1-q*.72,fill:.16*(1-q),arm:.5});earthAt(-16,-9,-32,1.1);const a=-.9+p*1.0;man.rotation.y=.1;camera.position.set(Math.sin(a)*mix(10,6.4,ease(p)),6.9,Math.cos(a)*mix(10,6.4,ease(p)));ctx.look=V(0,mix(6.3,6.75,p),0);ctx.roll=.08-p*.12}
 else if(shot=='spine'){man.visible=arU.visible=arD.visible=true;const g=ease(cl((p-.12)/.55));pose({t,s:-.25+1.35*g,skin:.16,fill:0,arm:.3});ribs.forEach(r=>r.visible=false);discM.emissiveIntensity=.7+1.1*g+.3*Math.sin(t*5);earthAt(20,-12,-34,1.1);
  const a=2.35+p*.6;camera.position.set(Math.sin(a)*(7.6-p*.8),5.9,Math.cos(a)*(7.6-p*.8));ctx.look=V(0,5.3,-.1);const off=V(Math.cos(a),0,-Math.sin(a)).multiplyScalar(.72);const k=.12+g*.42;ctx.setArrow(arU,V(off.x,5.95,off.z),V(0,1,0),k);ctx.setArrow(arD,V(off.x,5.85,off.z),V(0,-1,0),k)}
 else if(shot=='fluid'){man.visible=true;const g=cl((p-.05)/.5),e=ease(cl((p-.15)/.45));pose({t,s:.7,puff:1.25*e,leg:1-.52*e,red:.9*e,fill:.1,fl:1,rise:g,arm:.45+.1*Math.sin(t*1.4)});earthAt(-14,-16,-32,1.1);man.rotation.y=.35-p*.6;
  const q=ease(cl((p-.2)/.35))*(1-ease(cl((p-.66)/.2)));camera.position.copy(lerpV(V(0,3.4,22.5),V(.6,6.4,10.5),q));ctx.look=lerpV(V(0,3.0,0),V(0,6.0,0),q);ctx.roll=-.04+p*.08}
 else if(shot=='cta'){st.visible=as.visible=true;earthAt(0,-25,-16,1.25);st.position.set(0,4.3+Math.sin(t*.7)*.15,0);st.rotation.set(.5,-.45+p*.35,.1);st.scale.setScalar(.92);as.position.set(-4.3+p*.6,1.7+Math.sin(t)*.15,2);as.rotation.set(t*.25,.3,t*.35);as.scale.setScalar(1.1);camera.position.set(Math.sin(t*.2)*1.5,2.5,28.5-p*1.5);ctx.look=V(0,.4,0)}
 else if(shot=='heart'){heart.visible=ghost.visible=cells.visible=true;const g=ease(cl((p-.2)/.5)),bt=t*1.25%1,b=Math.exp(-bt*7)+.5*Math.exp(-Math.abs(bt-.25)*16);const A=hG.attributes.position.array;
  for(let i=0;i<A.length;i+=3){const x=hR[i],y=hR[i+1],z=hR[i+2],l=Math.hypot(x,y,z)||1,R=.98;A[i]=mix(x,x/l*R,g*.85);A[i+1]=mix(y,y/l*R,g*.85);A[i+2]=mix(z,z/l*R,g*.85)}hG.attributes.position.needsUpdate=true;hG.computeVertexNormals();
  heart.scale.setScalar((1.12-.2*g)*(1+.07*b));heart.rotation.y=-.35+p*.7;ghost.rotation.y=heart.rotation.y;ghost.scale.setScalar(1.16);ghost.material.opacity=.13*g;
  for(let i=0;i<NC;i++){const c=cb[i],a=c[0]+t*.5*c[3],y=((c[2]+t*1.6*c[3]+6)%12+12)%12-6;cells.userData.pos.set([Math.cos(a)*c[1],y,Math.sin(a)*c[1]-2],i*3)}cells.userData.g.attributes.position.needsUpdate=true;
  camera.position.copy(lerpV(V(1.4,.8,10),V(-.5,.3,8),eOut(p)));ctx.look=V(0,-.3,0);ctx.roll=.05-p*.1}
 else if(shot=='bones'){femur.visible=dust.visible=true;const g=ease(cl((p-.1)/.75));er.value=.1+.37*g;femur.rotation.set(0,-.5+p*1.3,0);femur.position.set(0,0,0);dust.rotation.copy(femur.rotation);earthAt(16,-14,-34,1);
  for(let i=0;i<ND;i++){const d=db[i],f=(t*.35*d[7]+d[6])%1,r=f*1.9*g*d[7];dust.userData.pos.set([d[0]+d[3]*r,d[1]+d[4]*r+f*g*.5,d[2]+d[5]*r],i*3)}dust.userData.g.attributes.position.needsUpdate=true;dust.material.opacity=g*.8;
  camera.position.copy(lerpV(V(-2,2.5,15.5),V(1,1.4,9.2),eOut(p)));ctx.look=V(.1,.05,0);ctx.roll=-.32+p*.14}
 else if(shot=='run'){man.visible=gym.visible=true;const ph=t*9;const bob=Math.abs(Math.sin(ph))*.14;pose({t,s:.5,run:1,ph,leg:.85,fill:.22});man.position.y=.05+bob;starF.visible=false;
  slats.forEach((l,i)=>{l.position.set(0,-.13,((i*.5-t*5)%5+5)%5-2.5)});const by=3.85+bob;gym.userData.belt.position.set(0,by,0);straps.forEach(({q,s,z})=>{tA.set(s*.58,by,z*.5);tB.set(s*1.5,-.05,z*2.2);tD.subVectors(tB,tA);q.scale.y=tD.length();q.position.addVectors(tA,tB).multiplyScalar(.5);q.quaternion.setFromUnitVectors(UP,tD.normalize())});
  const a=1.05-p*.75,R=17.5-p*2.5;camera.position.set(Math.sin(a)*Math.min(R,5.6),4.3,Math.cos(a)*R*.55+12.5-p*2);ctx.look=V(0,3.5,0);ctx.roll=.45-ease(p)*.4}
 else if(shot=='home'){man.visible=land.visible=ruler.visible=mark.visible=mark0.visible=true;const hit=.3,f=cl(p/hit),w=p>hit?(p-hit)/(1-hit):0;const wob=p>hit?Math.exp(-w*7)*Math.cos(w*26):0;const s=p<hit?.95:.95*Math.max(0,1-ease(cl(w/.25)));
  pose({t,s,sq:p>hit?.2*wob*(w<.5?1:0):-.05*f,arm:p<hit?1:.9*Math.exp(-w*5),fill:.24});man.position.y=p<hit?9*(1-f*f):0;man.rotation.y=.25-p*.3;ruler.position.set(-2.35,0,0);mark0.position.set(-.8,8,0);mark.position.set(-.8,7.05+s,0);
  if(p>hit){rings.forEach((r,i)=>{const k=cl(w*2.2-i*.18);r.visible=k>0&&k<1;r.position.y=.08;r.scale.setScalar(.5+eOut(k)*8);r.material.opacity=1-k});puff.visible=w<.6;puff.material.opacity=1-cl(w/.6);for(let i=0;i<NP;i++){const b=pb[i],r=.5+eOut(cl(w/.6))*5*b[1];puff.userData.pos.set([Math.cos(b[0])*r,b[2]*1.2*Math.sin(cl(w/.6)*Math.PI),Math.sin(b[0])*r],i*3)}puff.userData.g.attributes.position.needsUpdate=true}
  if(w>.2){[arU,arE].forEach((a,i)=>{a.visible=true;const k=(t*1.6)%1;ctx.setArrow(a,V(i?1.9:2.5,6.6-k*.9-(i?.8:0),0),V(0,-1,0),.9)})}
  const shk=p>hit?.3*Math.exp(-w*12):0;camera.position.set(.5+Math.sin(t*70)*shk,2.6+Math.cos(t*57)*shk,20.5-p*2);ctx.look=V(0,3.1,0)}
 else {const q=eIn(cl(p/.85)),y=q*75;man.visible=true;land.visible=q<.9;pose({t,s:1.1*ease(cl(p/.4)),sq:p<.16?.12*Math.sin(p/.16*Math.PI):0,arm:-.35*ease(p),fill:.24});man.position.y=y;man.rotation.y=t*.9;
  const c=ease(cl(p/.7));camera.position.set(.5*(1-c),2.6+y-c*6,18.5-c*9.5);ctx.look=V(0,3.1+y+c*.6,0);camera.fov=42+c*30;ctx.roll=p*p*.35;
  warp.visible=p>.15;warp.position.set(0,y+34,0);warp.rotation.set(-Math.PI/2,0,0);warp.userData.update(t,20+70*p,1+7*p);warp.scale.set(1.3,1.3,1)}
 if(shot!='spine')ribs.forEach(r=>r.visible=true);
 camera.updateProjectionMatrix();
};}
