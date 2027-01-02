// Why time slows near mass. Colour code throughout: gold = fast time (high up), cyan = slow time (near mass).
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,V,lerpV}=ctx;
ctx.stars(3500);ctx.bloom.strength=.5;ctx.bloom.threshold=.5;
const TAU=Math.PI*2,time={value:0};
const GOLD=new THREE.Color(1.15,.62,.1),CYAN=new THREE.Color(.08,.68,1.1);
const NOISE=`uniform float time;varying vec3 P;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
`;
const VS='varying vec3 P;varying vec3 N;varying vec3 W;varying vec3 G;void main(){P=position;N=normalize(normalMatrix*normal);vec4 w=modelMatrix*vec4(position,1.);G=w.xyz;vec4 m=viewMatrix*w;W=normalize(-m.xyz);gl_Position=projectionMatrix*m;}';
const sh=(fs,o={},u={})=>new THREE.ShaderMaterial({uniforms:{time,...u},vertexShader:VS,fragmentShader:'varying vec3 N;varying vec3 W;varying vec3 G;'+NOISE+fs,...o});
const mesh=(g,m,par,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);par.add(o);return o};
const set=()=>{const g=new THREE.Group();scene.add(g);return g};
scene.add(new THREE.AmbientLight(0x6078a8,.6));
const sun=new THREE.DirectionalLight(0xfff1dd,1.8);sun.position.set(-5,6,9);scene.add(sun);
const MIDC=new THREE.Color(.55,.16,.95),grad=k=>k<.5?CYAN.clone().lerp(MIDC,k*2):MIDC.clone().lerp(GOLD,k*2-1);
// ---- clock dial ----
const faceM=new THREE.MeshBasicMaterial({color:0x050a16,side:THREE.DoubleSide});
function clock(col,r=1){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:col.clone()}),w=new THREE.MeshBasicMaterial({color:new THREE.Color(.95,.95,1)});
 mesh(new THREE.TorusGeometry(r,r*.07,12,64),m,g);mesh(new THREE.CircleGeometry(r,48),faceM,g,0,0,-.02);
 for(let i=0;i<12;i++){const a=i/12*TAU,o=mesh(new THREE.BoxGeometry(r*.05,r*(i%3?.1:.2),.03),m,g,Math.sin(a)*r*.82,Math.cos(a)*r*.82,.02);o.rotation.z=-a}
 const hand=(l,wd,mm,z)=>{const q=new THREE.Group();mesh(new THREE.BoxGeometry(r*wd,r*l,.03),mm,q,0,r*l*.42,z);g.add(q);return q};
 const a=hand(.5,.09,w,.04),b=hand(.78,.06,m,.07);mesh(new THREE.SphereGeometry(r*.09,16,16),m,g,0,0,.07);
 g.userData.tick=x=>{b.rotation.z=-x;a.rotation.z=-x/12-.9};return g}
const addClock=(par,col,r,x,y,z)=>{const c=clock(col,r);c.position.set(x,y,z);par.add(c);return c};
// ---- text sprite ----
function label(txt,css,w=3){const c=document.createElement('canvas');c.width=1024;c.height=200;const g=c.getContext('2d');g.font='900 98px M';g.textAlign='center';g.textBaseline='middle';g.lineWidth=22;g.strokeStyle='#000';g.lineJoin='round';g.strokeText(txt,512,100);g.fillStyle=css;g.fillText(txt,512,100);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,color:0xdddddd}));s.scale.set(w,w*.195,1);s.renderOrder=20;return s}

// ==== set 1: person with a gold head and cyan feet, on a curved world ====
const S1=set();
const bodyM=sh(`void main(){float k=smoothstep(-1.7,1.7,G.y);vec3 c=mix(vec3(.05,.5,.95),vec3(1.05,.55,.08),k);
 float f=pow(1.-abs(dot(N,W)),1.7);float l=max(0.,dot(N,normalize(vec3(-.4,.5,.8))));float s=.5+.5*sin(G.y*34.-time*(1.5+k*9.));gl_FragColor=vec4(c*(.14+.34*l+f*1.15+s*.13),1.);}`);
const man=new THREE.Group();S1.add(man);
const limb=(x1,y1,x2,y2,r,z1=0,z2=0)=>{const a=V(x1,y1,z1),b=V(x2,y2,z2),d=b.clone().sub(a);const o=mesh(new THREE.CapsuleGeometry(r,d.length(),8,20),bodyM,man);o.position.copy(a.clone().add(b).multiplyScalar(.5));o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())};
mesh(new THREE.SphereGeometry(.29,40,40),bodyM,man,0,1.4,0).scale.set(.86,1.08,.94);
limb(0,1,0,1.12,.11);
{const t=mesh(new THREE.CapsuleGeometry(.33,.6,12,32),bodyM,man,0,.5,0);t.scale.set(1.06,1,.66)}
mesh(new THREE.SphereGeometry(.31,24,24),bodyM,man,0,.0,0).scale.set(1,.75,.72);
[1,-1].forEach(s=>{limb(s*.4,.8,s*.55,.2,.1);limb(s*.55,.2,s*.56,-.3,.08,0,.1);mesh(new THREE.SphereGeometry(.1,16,16),bodyM,man,s*.56,-.42,.12);
 limb(s*.17,-.1,s*.2,-.85,.15);limb(s*.2,-.85,s*.21,-1.5,.11);const f=mesh(new THREE.SphereGeometry(.15,20,20),bodyM,man,s*.22,-1.62,.1);f.scale.set(.85,.55,1.6)});
const world=mesh(new THREE.SphereGeometry(30,128,96),sh(`void main(){vec3 q=normalize(P);vec2 g=abs(fract(P.xz*.7)-.5);float l=smoothstep(.46,.5,max(g.x,g.y));float d=length(P.xz);
 float f=pow(1.-abs(dot(N,W)),3.);float r=.5+.5*sin(d*3.-time*4.);vec3 c=vec3(.01,.035,.09)+vec3(.04,.4,.75)*l*(.25+.55*r)*exp(-d*.13)+vec3(.05,.35,.9)*f*.6;gl_FragColor=vec4(c,1.);}`),S1,0,-31.72,0);
const cH=addClock(S1,GOLD,.62,1.5,1.35,.2),cF=addClock(S1,CYAN,.62,1.5,-1.2,.2);
const NR=1400,rise=ctx.glowPoints(NR,.05),rb=[];S1.add(rise);for(let i=0;i<NR;i++)rb.push([rnd()*TAU,.75+rnd()*2.4,rnd(),.5+rnd()]);
const gain=label('+0.0000005 s','#ffd34d',2.9);S1.add(gain);

// ==== set 2: spacetime well ====
const S2=set(),well=r=>-3.6/Math.sqrt(r*r*.55+1);
{const pts=[],N=26,X=9,K=90;for(let a=-N;a<=N;a++)for(let k=0;k<K;k++)for(const sw of [0,1]){const u=a/N*X;for(const j of [k,k+1]){const v=(j/K*2-1)*X;const x=sw?u:v,z=sw?v:u;pts.push(x,well(Math.hypot(x,z)),z)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
 S2.add(new THREE.LineSegments(g,new THREE.ShaderMaterial({uniforms:{time},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float time;varying vec3 P;void main(){float r=length(P.xz);float k=smoothstep(.6,6.5,r);vec3 c=mix(vec3(.06,.65,1.15),vec3(1.,.5,.08),k);float w=pow(.5+.5*sin(r*2.6+time*3.),3.);gl_FragColor=vec4(c*(.3+.75*w)*smoothstep(9.,6.,r),1.);}'})))}
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;return t};
const earthTex=tex(2048,1024,(g,w,h)=>{g.fillStyle='#0f49b0';g.fillRect(0,0,w,h);
 for(let k=0;k<15;k++){const cx=rnd()*w,cy=h*.2+rnd()*h*.6;for(let i=0;i<70;i++){g.fillStyle=rnd()<.7?'#2f8a3d':'#a08c50';const x=cx+(rnd()+rnd()-1)*210,y=cy+(rnd()+rnd()-1)*160,a=14+rnd()*32,b=10+rnd()*24,r=rnd()*3;for(const d of [-w,0,w]){g.beginPath();g.ellipse(x+d,y,a,b,r,0,7);g.fill()}}}
 g.fillStyle='#eef4ff';g.fillRect(0,0,w,h*.07);g.fillRect(0,h*.93,w,h*.07);
 for(let i=0;i<150;i++){g.globalAlpha=.15+rnd()*.3;g.fillStyle='#fff';g.beginPath();g.ellipse(rnd()*w,h*.1+rnd()*h*.8,14+rnd()*34,3+rnd()*7,0,0,7);g.fill()}});
const earthM=new THREE.MeshStandardMaterial({map:earthTex,roughness:.75,emissive:0xffffff,emissiveMap:earthTex,emissiveIntensity:.22});
const atmoM=sh('void main(){float f=pow(clamp(abs(dot(N,W))*2.3,0.,1.),2.);gl_FragColor=vec4(vec3(.12,.4,1.)*f*.8,f);}',{transparent:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false});
const e2=mesh(new THREE.SphereGeometry(1.25,64,48),earthM,S2,0,-2.1,0);mesh(new THREE.SphereGeometry(1.34,48,48),atmoM,S2,0,-2.1,0);
const wc=[1.9,3.4,5.2].map((r,i)=>{const c=clock(grad(i/2),.5+.06*i);S2.add(c);c.userData.r=r;c.userData.rate=[.9,2.8,6.5][i];return c});

// ==== set 3: lab, two optical clocks ====
const S3=set();
const glass=new THREE.MeshStandardMaterial({color:0x88bbff,transparent:true,opacity:.13,roughness:.1,metalness:.2,depthWrite:false});
const steel=ctx.mat(0x8a94a8,{metalness:.7,roughness:.35}),darkM=ctx.mat(0x1b2233,{metalness:.5,roughness:.5});
function atomClock(col,x){const g=new THREE.Group();g.position.x=x;S3.add(g);
 mesh(new THREE.BoxGeometry(1.75,.2,1.3),steel,g,0,-1.05,0);mesh(new THREE.CylinderGeometry(.72,.72,1.5,40,1,true),glass,g,0,-.2,0);
 [.56,-.94].forEach(y=>{const t=mesh(new THREE.TorusGeometry(.73,.055,12,48),steel,g,0,y,0);t.rotation.x=Math.PI/2});
 const m=new THREE.MeshBasicMaterial({color:col});const beam=mesh(new THREE.CylinderGeometry(.03,.03,1.6,8),m,g,0,-.2,0);
 const n=900,pt=ctx.glowPoints(n,.05);g.add(pt);pt.position.y=-.2;const b=[];for(let i=0;i<n;i++){b.push([rnd()*TAU,Math.pow(rnd(),.7)*.42,(rnd()-.5)*.22,rnd()]);pt.userData.col.set([col.r*.55,col.g*.55,col.b*.55],i*3)}
 const c=clock(col,.62);c.position.set(0,1.3,.1);g.add(c);
 g.userData.up=(t,rate)=>{const a=t*rate;c.userData.tick(a);beam.scale.x=beam.scale.z=1+.5*Math.sin(a*6);const P=pt.userData.pos;for(let i=0;i<n;i++){const q=b[i],w=q[0]+a*(.6+q[3]);P.set([Math.cos(w)*q[1],q[2]*(1+.3*Math.sin(w*3)),Math.sin(w)*q[1]],i*3)}pt.userData.g.attributes.position.needsUpdate=true};return g}
const aL=atomClock(CYAN,-1.12),aR=atomClock(GOLD,1.12);
const jack=mesh(new THREE.BoxGeometry(1.1,1,.8),darkM,S3,1.12,-1.5,0);const jl=[-.45,.45].map(x=>mesh(new THREE.BoxGeometry(.05,1,.82),new THREE.MeshBasicMaterial({color:GOLD}),S3,1.12+x,-1.5,.02));
mesh(new THREE.BoxGeometry(9,.15,3),darkM,S3,0,-1.25,0);
mesh(new THREE.BoxGeometry(9,.03,.04),new THREE.MeshBasicMaterial({color:CYAN}),S3,0,-1.2,1.5);
{const back=new THREE.GridHelper(24,40,0x123a66,0x0b2342);back.rotation.x=Math.PI/2;back.position.z=-4;S3.add(back)}

// ==== set 4: cutaway Earth ====
const S4=set(),HW=.85,R=2.5;
mesh(new THREE.SphereGeometry(R,96,64,Math.PI/2+HW,TAU-2*HW),earthM,S4);mesh(new THREE.SphereGeometry(R*1.06,64,64),atmoM,S4);
[HW,-HW].forEach((a,i)=>{const f=mesh(new THREE.CircleGeometry(R*.998,96,-Math.PI/2,Math.PI),sh(`void main(){float r=length(P)/${R.toFixed(1)};float n=fbm(P*3.+${i*8+3}.+vec3(0,time*.15,0));vec3 c;
 if(r>.97)c=vec3(.3,.2,.12);else if(r>.55)c=mix(vec3(.5,.09,.015),vec3(.16,.035,.02),(r-.55)/.42)*(.5+n);
 else if(r>.2)c=mix(vec3(.4,.06,0.),vec3(.95,.4,.05),smoothstep(.25,.7,n))*.7;else c=vec3(1.,.75,.3)*.62;
 c+=vec3(.9,.4,.08)*exp(-abs(r-.55)*60.)*.4;gl_FragColor=vec4(c*.75,1.);}`,{side:THREE.DoubleSide}),S4);f.rotation.y=-Math.PI/2+a});
const core=mesh(new THREE.SphereGeometry(.5,40,40),sh('void main(){float n=fbm(P*6.+time*.4);gl_FragColor=vec4(mix(vec3(.85,.4,.06),vec3(1.1,.85,.4),n)*.85,1.);}'),S4);
const cC=addClock(S4,CYAN,.52,0,0,.8),cS=addClock(S4,GOLD,.6,1.75,1.45,2.1);
const yrs=label('2+ YEARS BEHIND','#6fe0ff',2.9);yrs.position.set(0,-1.0,1.3);S4.add(yrs);

// ==== set 5: neutron star ====
const S5=set(),ns=mesh(new THREE.SphereGeometry(1.15,64,64),sh(`void main(){float n=fbm(P*5.+time*.6);float f=pow(1.-abs(dot(N,W)),2.);gl_FragColor=vec4(mix(vec3(.12,.3,.85),vec3(.65,.9,1.15),smoothstep(.3,.75,n))*.48+vec3(.2,.45,1.)*f*.6,1.);}`),S5);
const mag=new THREE.Group();S5.add(mag);
for(let i=0;i<14;i++)for(const L of [2.1,3.1]){const pts=[];for(let k=0;k<=60;k++){const th=.35+(Math.PI-.7)*k/60,r=L*Math.sin(th)**2;if(r<1.1)continue;const a=i/14*TAU;pts.push(V(r*Math.sin(th)*Math.cos(a),r*Math.cos(th),r*Math.sin(th)*Math.sin(a)))}
 mag.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:new THREE.Color(.25,.25,.8),transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false})))}
[1,-1].forEach(s=>{const c=mesh(new THREE.ConeGeometry(.8,9,40,1,true),sh('void main(){float k=clamp((4.5-P.y)/9.,0.,1.);float f=pow(abs(dot(N,W)),1.5);gl_FragColor=vec4(vec3(.3,.6,1.2)*f*pow(1.-k,1.4)*.7,1.);}',{transparent:true,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}),mag,0,s*5.4,0);c.rotation.x=s>0?Math.PI:0});
const cN=addClock(S5,CYAN,.55,-.95,-.75,1.5),cO=addClock(S5,GOLD,.55,1.55,1.55,.8);

// ==== set 6: shaft of time dials, fast gold on top, slow cyan below ====
const S6=set(),ND=16,dials=[];
for(let i=0;i<ND;i++){const k=i/(ND-1),col=grad(k),g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:col.multiplyScalar(.8)});g.position.y=-5+Math.pow(k,.8)*15;
 mesh(new THREE.TorusGeometry(2,.035,10,90),m,g).rotation.x=Math.PI/2;
 for(let j=0;j<12;j++){const a=j/12*TAU,o=mesh(new THREE.BoxGeometry(j%3?.18:.4,.04,.05),m,g,Math.cos(a)*1.85,0,Math.sin(a)*1.85);o.rotation.y=-a}
 const hd=mesh(new THREE.BoxGeometry(.7,.05,.08),m,g,1.3,0,0);g.userData={rate:.25+k*k*5,k,hd};S6.add(g);dials.push(g)}
const e6=mesh(new THREE.SphereGeometry(4,64,48),earthM,S6,0,-10,0);mesh(new THREE.SphereGeometry(4.25,48,48),atmoM,S6,0,-10,0);
const A=ctx.astro();S6.add(A);
const warp=ctx.streaks(260),sets=[S1,S2,S3,S4,S5,S6];
return (t,shot,p)=>{
 time.value=t;const on=s=>sets.forEach(o=>o.visible=o===s);warp.visible=false;gain.visible=false;ctx.bloom.strength=(shot=='fall'||shot=='exit')?.32:.5;camera.fov=42;camera.up.set(0,1,0);
 const face=(...c)=>c.forEach(o=>o.quaternion.copy(camera.quaternion));
 if(['hook','tease','life'].includes(shot)){on(S1);cH.userData.tick(t*7);cF.userData.tick(t*1.1);man.rotation.y=Math.sin(t*.7)*.25;man.position.set(-.35,0,0);
  const P=rise.userData.pos,C=rise.userData.col;for(let i=0;i<NR;i++){const b=rb[i],k=(b[2]+t*.05*b[3])%1,a=b[0]+t*(.15+k*k*1.6),y=-1.7+k*4;P.set([Math.cos(a)*b[1],y,Math.sin(a)*b[1]],i*3);const f=.5*Math.sin(Math.PI*k);C.set([f*(.1+k),f*.6,f*(1.1-k)],i*3)}
  rise.userData.g.attributes.position.needsUpdate=true;rise.userData.g.attributes.color.needsUpdate=true}
 if(shot=='hook'){const q=eOut(cl(t/.7));camera.position.copy(lerpV(V(3,7,30),V(.4,.5,12.9),q));camera.position.z-=p*.7;const s=(1-q)*.2;camera.position.x+=Math.sin(t*61)*s;camera.position.y+=Math.cos(t*47)*s;ctx.look=V(.45,-.8,0);ctx.roll=(1-q)*.2;
  cH.scale.setScalar(.01+ctx.back(cl((t-.35)/.3)));cF.scale.setScalar(.01+ctx.back(cl((t-1.1)/.3)))}
 else if(shot=='tease'){cH.scale.setScalar(1);cF.scale.setScalar(1);const q=ease(p);camera.position.copy(lerpV(V(2.4,2.4,7.4),V(2.4,-.6,7.4),q));ctx.look=lerpV(V(.5,.7,0),V(.5,-2.1,0),q);ctx.roll=.07-.14*p}
 else if(shot=='life'){cH.scale.setScalar(1.15);cF.scale.setScalar(1);const a=-.35+p*.55;camera.position.set(Math.sin(a)*12.6,.9,Math.cos(a)*12.6-p*.8);ctx.look=V(.45,-.75,0);gain.visible=p>.3;const q=ctx.back(cl((p-.3)/.12));gain.position.set(1.45,.05,.9);gain.scale.set(2.5*q,.49*q,1)}
 else if(shot=='mass'||shot=='cta'){on(S2);e2.rotation.y=t*.4;
  if(shot=='mass'){const a=.2+p*.7,d=15-eOut(p)*3.5;camera.position.set(Math.sin(a)*d,5.2,Math.cos(a)*d);ctx.look=V(0,-2.4,0)}
  else{const a=2+p*.35;camera.position.set(Math.sin(a)*19,7,Math.cos(a)*19);ctx.look=V(0,-2.6,0)}
  wc.forEach((c,i)=>{const r=c.userData.r,a=(shot=='mass'?.2+p*.7:2+p*.35)+[-1.5,2.5,3.5][i]+p*.25;c.position.set(Math.sin(a)*r,well(r)+.85-i*.75,Math.cos(a)*r);c.userData.tick(t*c.userData.rate)})}
 else if(shot=='lab'){on(S3);const h=ease(cl((p-.12)/.35))*.65;aL.position.y=0;aR.position.y=h;jack.scale.y=Math.max(.01,h);jack.position.y=-1.17+h/2;jl.forEach(o=>{o.scale.y=Math.max(.01,h);o.position.y=-1.17+h/2});
  aL.userData.up(t,1.6);aR.userData.up(t,1.6+4.6*cl((p-.3)/.3)*.8);camera.position.set(-1.8+p*3,.9+p*.5,12.6-p*1.1);ctx.look=V(0,-.1,0)}
 else if(shot=='core'){on(S4);const q=ease(cl(p/.75));camera.position.copy(lerpV(V(4.5,3,19),V(-.8,.8,14),q));ctx.look=V(0,lerpV(V(0,-.9,0),V(0,-1,0),q).y,0);S4.rotation.y=Math.sin(t*.5)*.1;cC.userData.tick(t*.8);cS.userData.tick(t*6);yrs.visible=p>.45;const k=ctx.back(cl((p-.45)/.12));yrs.scale.set(3.9*k,.76*k,1)}
 else if(shot=='star'){on(S5);mag.rotation.set(0,t*2.2,.45);mag.rotation.z=.45;ns.rotation.y=t*2.2;const q=eOut(cl(p/.3));camera.position.copy(lerpV(V(-5,3,26),V(.8,1,11.4),q));camera.position.x-=p*1.2;ctx.look=V(.2,-.8,0);ctx.roll=(1-q)*.25;cN.userData.tick(t*.9);cO.userData.tick(t*7)}
 else{on(S6);dials.forEach(d=>d.rotation.y=-t*d.userData.rate);e6.rotation.y=t*.05;
  if(shot=='fall'){const y=8-p*p*9-p*2;A.visible=true;A.position.set(0,y,0);A.rotation.set(t*.9,t*.6,Math.PI*.15+t*.7);A.scale.setScalar(.95);camera.position.set(Math.sin(p*.9)*9,y+3.6,Math.cos(p*.9)*9);ctx.look=V(0,y-.9,0)}
  else{A.visible=false;const q=eIn(cl(p));camera.position.set(Math.sin(t*2)*.25*(1-q),12-q*15.5,.6*(1-q)+.02);ctx.look=V(0,-10,0);camera.up.set(0,0,-1);camera.fov=52+q*40;ctx.roll=p*1.2;
   camera.up.set(0,0,-1);camera.lookAt(ctx.look);warp.visible=p>.35;warp.position.copy(camera.position);warp.quaternion.copy(camera.quaternion);warp.userData.update(t,25+60*p,1+5*p)}}
 camera.updateProjectionMatrix();
 const qc=camera.quaternion.clone();camera.lookAt(ctx.look);const fq=camera.quaternion.clone();camera.quaternion.copy(qc);
 const inv=new THREE.Quaternion();[cH,cF,...wc,cC,cS,cN,cO].forEach(o=>{o.parent.getWorldQuaternion(inv);o.quaternion.copy(inv.invert()).multiply(fq)});
};}
