// How a star is born: star rewinds into black fog, fog collapses, spins into a disk, fires jets, ignites
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,V,lerpV,spr}=ctx;
ctx.stars(3500);
const NOISE=`float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}`;
// glowing nebula backdrop (shader on a big inside-out sphere)
const neb=new THREE.Mesh(new THREE.SphereGeometry(110,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},k:{value:1}},
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float t,k;varying vec3 d;${NOISE}void main(){vec3 q=d*5.;float w=fbm(q+t*.03);float a=fbm(q*1.3+w*2.4+3.);float b=fbm(q*1.1-w*2.+11.);
 vec3 c=vec3(.03,.34,.5)*smoothstep(.38,.8,a)+vec3(.55,.09,.38)*smoothstep(.42,.82,b);c*=.55+.9*w;gl_FragColor=vec4(c*k,1.);}`}));neb.renderOrder=-5;scene.add(neb);
// star surface
const sU={t:{value:0},heat:{value:1},gain:{value:1}};
const star=new THREE.Mesh(new THREE.SphereGeometry(1,64,64),new THREE.ShaderMaterial({uniforms:sU,
 vertexShader:'varying vec3 p0;varying vec3 n;varying vec3 v;void main(){p0=position;n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
 fragmentShader:`uniform float t,heat,gain;varying vec3 p0;varying vec3 n;varying vec3 v;${NOISE}void main(){float f=fbm(p0*5.+vec3(0,t*.5,t*.25)+fbm(p0*3.-t*.3)*2.);f=smoothstep(.25,.75,f);
 vec3 cold=mix(vec3(.22,.015,.0),vec3(.95,.2,.03),f),hot=mix(vec3(.85,.3,.04),vec3(1.2,.72,.25),f);float r=1.-max(dot(n,v),0.);
 vec3 c=mix(cold,hot,heat)+mix(vec3(.6,.1,.0),vec3(1.,.5,.15),heat)*pow(r,2.5);gl_FragColor=vec4(c*gain,1.);}`}));scene.add(star);
const corona=new THREE.Sprite(new THREE.SpriteMaterial({map:spr,color:0xff8a30,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(corona);
const rays=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},a:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float t,a;varying vec2 u;${NOISE}void main(){float r=length(u);vec2 q=u/max(r,.001);float s=pow(n3(vec3(q*6.,t*.5)),2.)+.5*n3(vec3(q*17.,t));float f=s*pow(max(1.-r,0.),2.2);gl_FragColor=vec4(vec3(1.,.55,.2)*f*a,1.);}`}));scene.add(rays);
// everything that orbits lives in a tilted group
const sys=new THREE.Group();sys.rotation.set(.42,0,-.22);scene.add(sys);
const clumps=[];for(let i=0;i<16;i++){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u),r=1+rnd()*3.1;clumps.push([Math.cos(a)*s*r*.85,u*r*1.15,Math.sin(a)*s*r*.85,.5+rnd()*1.1])}
const g1=()=>(rnd()+rnd()+rnd()-1.5)*1.3;
const home=i=>{const c=clumps[i%16];return [c[0]+g1()*c[3],c[1]+g1()*c[3],c[2]+g1()*c[3]]};
const N=15000,G=ctx.glowPoints(N,.055);sys.add(G);const P=[];
for(let i=0;i<N;i++){const h=home(i);const rr=1.35+Math.pow(rnd(),1.5)*3.2;P.push({r:Math.hypot(h[0],h[2]),a:Math.atan2(h[2],h[0]),y:h[1],R:Math.hypot(...h),d:rr,dy:(rnd()-.5)*.1*rr,b:.35+rnd()*.75,s:rnd()})}
// black dust puffs (normal blending, they really block the light behind)
const NF=900,fg=new THREE.BufferGeometry(),fp=new Float32Array(NF*3),fh=[];for(let i=0;i<NF;i++)fh.push(home(i));
fg.setAttribute('position',new THREE.BufferAttribute(fp,3));
const fog=new THREE.Points(fg,new THREE.PointsMaterial({size:2.6,map:spr,color:0x060814,transparent:true,depthWrite:false,opacity:.8}));fog.renderOrder=1;G.renderOrder=2;sys.add(fog);
// jets
const NJ=3600,J=ctx.glowPoints(NJ,.1);sys.add(J);const jb=[];for(let i=0;i<NJ;i++)jb.push([rnd(),rnd()*6.283,Math.sqrt(rnd()),i%2?1:-1,.5+rnd()*.7]);
// gravity arrows
const AR=[];for(let i=0;i<6;i++)AR.push(ctx.arrow(new THREE.Color(.35,1.3,1.7)));
// light pulse crossing the cloud
const pulse=new THREE.Group();scene.add(pulse);pulse.add(new THREE.Mesh(new THREE.SphereGeometry(.09,16,16),ctx.glow(0xfff2b0,2)));
const NT=500,tr=ctx.glowPoints(NT,.1);scene.add(tr);
// fusion set: protons -> helium
const ball=(c,e)=>new THREE.MeshStandardMaterial({color:c,roughness:.35,emissive:e,emissiveIntensity:.55});
const mP=ball(0xff5a2a,0xa02000),mN=ball(0x3f8cff,0x0a2f90),bg=new THREE.SphereGeometry(.5,32,32);
const fus=new THREE.Group();scene.add(fus);
const quad=[V(1,1,1),V(-1,-1,1),V(-1,1,-1),V(1,-1,-1)].map(v=>v.multiplyScalar(.31));
const core=quad.map((q,i)=>{const m=new THREE.Mesh(bg,mP);fus.add(m);return m});
const jit=[];for(let i=0;i<46;i++){const m=new THREE.Mesh(bg,mP);const a=rnd()*6.283,r=2.2+rnd()*4.5;m.userData={h:V(Math.cos(a)*r*.75,(rnd()-.5)*9-.5,-1.5-rnd()*6),f:[3+rnd()*5,3+rnd()*5,rnd()*9]};m.scale.setScalar(.75);fus.add(m);jit.push(m)}
const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:spr,color:0xffd9a0,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending}));fus.add(fl);
const NB=1600,bst=ctx.glowPoints(NB,.09);fus.add(bst);const bd=[];for(let i=0;i<NB;i++){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u);bd.push([Math.cos(a)*s,u,Math.sin(a)*s,.35+rnd()*.65]);bst.userData.col.set([1,.6+rnd()*.3,.25],i*3)}
// shock ring
const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.018,8,160),new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,1,.6),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(ring);
scene.add(new THREE.AmbientLight(0x6070a0,.9));const key=new THREE.DirectionalLight(0xffe0c0,2.2);key.position.set(4,6,8);scene.add(key);
// gas: q = collapse 0..1, blow = outward push 0..1, heat = colour warmth, br = brightness
const cA=new THREE.Color();
function gas(t,q,blow,heat,br){const pos=G.userData.pos,col=G.userData.col;
 for(let i=0;i<N;i++){const o=P[i],k=ease(cl(q*1.7-o.R*.09-o.s*.15));
  let r=o.r+(o.d-o.r)*k,y=o.y+(o.dy-o.y)*k;const a=o.a+k*3.2+t*(.05+k*1.7/Math.pow(o.d,1.3));
  const e=1+blow*(1.5+o.s*3.5);r=r*e+blow*.6;y*=e;
  pos[i*3]=Math.cos(a)*r;pos[i*3+1]=y+(1-k)*Math.sin(t*.8+o.s*9)*.08;pos[i*3+2]=Math.sin(a)*r;
  const w=cl(heat*(1.35-Math.hypot(r,y)*.22)),b=o.b*br*(1-blow*.75);const m=i%3==0?1:0;
  col[i*3]=b*((m?.55:.1)*(1-w)+1.1*w);col[i*3+1]=b*((m?.14:.42)*(1-w)+.45*w);col[i*3+2]=b*((m?.5:.62)*(1-w)+.1*w)}
 G.userData.g.attributes.position.needsUpdate=true;G.userData.g.attributes.color.needsUpdate=true}
function dark(t,q,blow,op){fog.visible=op>.01;if(!fog.visible)return;const s=(1-.8*ease(cl(q)))*(1+blow*2.5);
 for(let i=0;i<NF;i++){const h=fh[i],a=t*.05+q*2.4,c=Math.cos(a),n=Math.sin(a);fp[i*3]=(h[0]*c-h[2]*n)*s;fp[i*3+1]=h[1]*s*(1-.6*q);fp[i*3+2]=(h[0]*n+h[2]*c)*s}
 fg.attributes.position.needsUpdate=true;fog.material.opacity=op;fog.material.size=2.6*(1-.5*q)}
function sun(t,r,heat,cor){star.visible=corona.visible=r>.02;star.scale.setScalar(Math.max(r,.001));sU.t.value=t;sU.heat.value=heat;
 corona.scale.setScalar(r*(4.2+Math.sin(t*5)*.15));corona.material.opacity=cor;corona.material.color.setRGB(1,.28+.27*heat,.06+.16*heat);star.rotation.y=t*.15}
function jets(t,a){J.visible=a>0;if(!a)return;const pos=J.userData.pos,col=J.userData.col;for(let i=0;i<NJ;i++){const j=jb[i],L=9*a;const u=(j[0]+t*.9*j[4])%1,y=.5+u*L,w=(.07+u*.5)*j[2]*(1+.35*Math.sin(u*22-t*14));
  pos[i*3]=Math.cos(j[1]+t*3)*w;pos[i*3+1]=y*j[3];pos[i*3+2]=Math.sin(j[1]+t*3)*w;const b=(1-u)*.9+.12;col[i*3]=b*.3;col[i*3+1]=b*.75;col[i*3+2]=b*1.25}
 J.userData.g.attributes.position.needsUpdate=true;J.userData.g.attributes.color.needsUpdate=true}
// camera on a sphere around the origin; subject sits above the captions
const cam=(a,el,d,drop=.07)=>{camera.position.set(Math.sin(a)*Math.cos(el)*d,Math.sin(el)*d,Math.cos(a)*Math.cos(el)*d);ctx.look=V(0,-drop*d,0)};
return (t,shot,p)=>{
 camera.fov=42;neb.material.uniforms.t.value=t;neb.material.uniforms.k.value={hook:.9,tease:1,cloud:.9,collapse:.5,spin:.28,cta:.3,jets:.28,ignite:.35,exit:.35}[shot]??.5;sys.visible=true;fus.visible=pulse.visible=tr.visible=ring.visible=rays.visible=false;AR.forEach(a=>a.visible=false);star.visible=corona.visible=false;J.visible=fog.visible=false;sU.gain.value=1;G.visible=true;
 const rayOn=a=>{rays.visible=a>0;rays.material.uniforms.t.value=t;rays.material.uniforms.a.value=a};
 if(shot=='hook'){ // blazing star rewinds into black fog
  const k=cl((p-.2)/.22),q=1-eOut(cl((p-.3)/.55)),sh=p>.25&&p<.6?.14*(1-(p-.25)/.35):0;
  sun(t,1.75*(1-eIn(k)),1-k*.8,.16*(1-k));sU.gain.value=.5;rayOn(.55*(1-k));rays.scale.setScalar(13);
  gas(t,0,0,q,p<.28?0:1.1);G.scale.setScalar(.15+.85*(1-q));G.visible=p>.28;dark(t,0,0,.85*(1-q));fog.scale.setScalar(.15+.85*(1-q));
  cam(-.15+p*.3,.12,p<.3?19-eOut(p/.3)*6:13+eOut(cl((p-.3)/.7))*3);camera.position.x+=Math.sin(t*63)*sh;camera.position.y+=Math.cos(t*49)*sh}
 else{G.scale.setScalar(1);fog.scale.setScalar(1)}
 if(shot=='tease'){gas(t,0,0,0,1);dark(t,0,0,.62);cam(.5+p*.5,.05,15-p*3.5)}
 else if(shot=='cloud'){gas(t,0,0,0,1);dark(t,0,0,.62);cam(-.35+p*.25,.15,17+p*3);
  pulse.visible=tr.visible=true;const X=u=>V(-4.4+u*8.8,1.2-u*1.7+Math.sin(u*5)*.25,4.2);const u0=.05+p*.75;pulse.position.copy(X(u0));pulse.scale.setScalar(1+.2*Math.sin(t*20));
  for(let i=0;i<NT;i++){const f=i/NT,v=X(Math.max(0,u0-f*.4));tr.userData.pos.set([v.x,v.y,v.z],i*3);const b=Math.pow(1-f,2)*.55;tr.userData.col.set([b,b*.8,b*.4],i*3)}tr.userData.g.attributes.position.needsUpdate=tr.userData.g.attributes.color.needsUpdate=true}
 else if(shot=='collapse'){const q=eIn(p)*.5+p*.12;gas(t,q,0,p*.9,.9);dark(t,q,0,.8*(1-p*.5));sun(t,.5*ease(cl((p-.3)/.6)),0,.5*p);cam(.1+p*.5,.25,17-ease(p)*3.5);
  AR.forEach((a,i)=>{const g=i/6*6.283+.5,d=V(Math.cos(g)*.72,Math.sin(g),0),on=eOut(cl((p-.12-i*.03)/.25)),off=cl((1-p)/.12);a.visible=on>0&&off>0;const beat=(t*1.3+i*.13)%1;ctx.setArrow(a,d.clone().multiplyScalar(4.5-beat*.9-p*.9).add(V(0,0,1)),d.clone().negate(),.8*on*off+.01)})}
 else if(shot=='spin'){const q=.62+.38*eOut(p);gas(t*1.5,q,0,.9+p*.3,.75);dark(t,q,0,.25*(1-p));sun(t,.35+p*.45,p*.25,.5);const a=.6+p*1.1;cam(a,.3+p*.25,15-p*3.5);ctx.roll=.05*Math.sin(t)}
 else if(shot=='cta'){gas(t*.8,1,0,1.1,.5);sun(t,.7,.2,.35);cam(1.7+p*.35,.34,21-p*1.5,.01);}
 else if(shot=='jets'){const a=eOut(cl((p-.12)/.3));gas(t*1.5,1,0,1.1,.7);const pu=.8+.05*Math.sin(t*22);sun(t,pu,.35,.5);jets(t,Math.max(a,.0001));const sh=.1*(1-cl((p-.12)/.4))*(p>.12?1:0);
  cam(.2+p*.35,.1,12+a*6,.05);camera.position.x+=Math.sin(t*67)*sh;camera.position.y+=Math.cos(t*51)*sh;ctx.roll=-.1*p}
 else if(shot=='fusion'){ // dive into the core: protons jostle, four slam into helium
  sys.visible=false;neb.material.uniforms.k.value=.0;fus.visible=true;const hit=.5,q=cl(p/hit),done=p>hit,x=cl((p-hit)/(1-hit));
  const dir=[V(-2.3,2.6,1),V(2.3,1.9,1),V(-2.1,-2.2,1),V(2.2,-2.5,1)];
  core.forEach((m,i)=>{const s=1-eIn(q);const pos=quad[i].clone().addScaledVector(dir[i],s*.68);if(!done)pos.add(V(Math.sin(t*19+i*2)*.1*s,Math.cos(t*17+i)*.1*s,0));if(done){pos.applyAxisAngle(V(.3,1,.2).normalize(),t*3);pos.multiplyScalar(1+.35*Math.exp(-x*9)*Math.cos(x*40))}m.position.copy(pos);m.material=done&&i%2?mN:mP;m.scale.setScalar(1.15)});
  jit.forEach(m=>{const d=m.userData,push=done?1+.35*eOut(x):1;m.position.set(d.h.x*push+Math.sin(t*d.f[0]*2.2+d.f[2])*.35,d.h.y*push+Math.cos(t*d.f[1]*2.2)*.35,d.h.z)});
  fl.material.opacity=done?Math.exp(-x*6)*.95:.25*q;fl.scale.setScalar(done?4+x*9:2.5);bst.visible=done;
  if(done){for(let i=0;i<NB;i++){const b=bd[i],r=eOut(x)*9*b[3]+.5;bst.userData.pos.set([b[0]*r,b[1]*r,b[2]*r],i*3)}bst.userData.g.attributes.position.needsUpdate=true;bst.material.opacity=1-x;ring.visible=true;ring.scale.setScalar(.6+eOut(x)*7);ring.material.opacity=(1-x)*.9;ring.position.set(0,0,0);ring.rotation.set(.3,.2,0)}
  const sh=done?.22*Math.exp(-x*7):0;camera.position.set(Math.sin(t*61)*sh+.6-p,.3+Math.cos(t*47)*sh,10.5-eOut(p)*2.3);ctx.look=V(0,-.65,0)}
 else if(shot=='ignite'){const k=eOut(cl(p/.3));gas(t,1,ease(cl((p-.03)/.75)),1.2,.75);sun(t,.8+k*.95+Math.sin(t*3)*.02,cl(.35+k),.5-k*.34);sU.gain.value=1-k*.5;rayOn(k*.55);rays.scale.setScalar(13);
  jets(t,Math.max(0,1-k));ring.visible=p<.5;ring.position.set(0,0,0);ring.rotation.copy(sys.rotation);ring.rotation.x+=Math.PI/2;ring.scale.setScalar(1+eOut(cl(p/.5))*9);ring.material.opacity=1-cl(p/.5);
  const sh=.2*Math.exp(-p*9);cam(-.35+p*.35,.12,13.5+k*3-p*2);camera.position.x+=Math.sin(t*61)*sh;camera.position.y+=Math.cos(t*47)*sh}
 else if(shot=='exit'){const q=eIn(p);gas(t,1,1,1.2,.5);sun(t,1.75,1,.16);sU.gain.value=.5;rayOn(.55);rays.scale.setScalar(13);cam(p*.2,.12,14.4-q*11.6,.07*(1-q));camera.fov=42+q*26;ctx.roll=q*.5}
 rays.quaternion.copy(camera.quaternion);camera.updateProjectionMatrix();
};}
