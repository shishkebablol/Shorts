// Why sunsets are red: one shared sky() shader drives sky, sea and Mars; photon streams scatter with a real 1/wavelength^4 law.
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV}=ctx;
ctx.bloom.strength=.32;ctx.bloom.threshold=.8;
const stars=ctx.stars(3000);
const C=(r,g,b)=>new THREE.Color(r,g,b);
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn3(p);p=p*2.03+7.1;a*=.5;}return s;}`;
// ---------- LAND: sky dome + ocean / dunes ----------
const U={S:{value:V(0,.085,-1).normalize()},k:{value:1},mars:{value:0},tm:{value:0},rad:{value:.05}};
const SKY=NOISE+`uniform vec3 S;uniform float k,mars,tm,rad;
vec3 sky(vec3 d,float disc){float e=max(d.y,0.),a=max(dot(d,S),0.);
 vec3 day=mix(vec3(.16,.38,.72),vec3(.02,.11,.48),smoothstep(0.,.38,e));
 vec3 st=mix(vec3(.78,.15,.012),vec3(.46,.035,.06),smoothstep(0.,.17,e));st=mix(st,vec3(.045,.018,.12),smoothstep(.12,.38,e));st*=.45+.55*smoothstep(.75,1.,a);
 st+=vec3(.9,.20,.015)*pow(a,90.)*.30+vec3(1.,.34,.04)*pow(a,600.)*.35;
 vec3 ms=mix(vec3(.24,.13,.075),vec3(.085,.042,.03),smoothstep(0.,.36,e));ms+=vec3(.0,.13,.62)*pow(a,38.)*.8+vec3(.02,.28,1.)*pow(a,260.)*.75;
 vec3 c=mix(mix(day,st,k),ms,mars);
 vec2 q=d.xz/(d.y+.10);float n=fbm(vec2(q.x*.55,q.y*1.5)+vec2(tm*.06,0.));float m=smoothstep(.47,.72,n)*smoothstep(.015,.07,e)*(1.-mars);
 vec3 cc=mix(vec3(.6,.66,.75),mix(vec3(.95,.16,.03),vec3(.26,.03,.12),smoothstep(.04,.30,e)),k);c=mix(c,cc,m*.75);
 float an=acos(min(a,1.)),g=smoothstep(rad,rad*.93,an)*disc;
 vec3 sc=mix(mix(vec3(1.6,1.5,1.2),mix(vec3(1.5,.16,.015),vec3(1.7,.40,.035),smoothstep(-rad,rad,d.y-S.y)),k),vec3(.75,1.5,2.6),mars);
 return mix(c,sc,g);}`;
const land=new THREE.Group();scene.add(land);
const dome=new THREE.Mesh(new THREE.SphereGeometry(300,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:SKY+'varying vec3 d;void main(){gl_FragColor=vec4(sky(normalize(d),1.),1.);}'}));dome.renderOrder=-5;land.add(dome);
const sea=new THREE.Mesh(new THREE.PlaneGeometry(560,560).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:U,
 vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:SKY+`varying vec3 w;float hh(vec2 p){return vn(p*.9+vec2(0.,tm*.9))*.55+vn(p*2.3+vec2(tm*.7,-tm*.5))*.28+vn(p*5.1-vec2(tm*.9,tm))*.13;}
 void main(){vec3 v=w-cameraPosition;float ds=length(v);v/=ds;vec2 p=w.xz*vec2(.75,1.);float e=.06;float h=hh(p);
 float at=.62/(1.+ds*.018);vec3 n=normalize(vec3((h-hh(p+vec2(e,0.)))/e*at*.5,1.,(h-hh(p+vec2(0.,e)))/e*at*.5));
 vec3 r=reflect(v,n);r.y=abs(r.y)+.004;float f=.12+.88*pow(1.-max(dot(-v,n),0.),4.);
 vec3 deep=mix(vec3(.01,.10,.22),vec3(.035,.012,.05),k);vec3 c=deep+sky(normalize(r),.75)*f*.85;
 c=mix(c,sky(normalize(vec3(v.x,.004,v.z)),0.),smoothstep(60.,270.,ds)*.6);gl_FragColor=vec4(c,1.);}`}));land.add(sea);
// dunes
const duneH=(x,z)=>.45*Math.sin(x*.21+z*.13)+.35*Math.sin(z*.33+x*.07+1.3)+.12*Math.sin(x*.9-z*.5)+(z<-45?Math.max(0,(-45-z)*.035)*(1+Math.sin(x*.06+.8)+.5*Math.sin(x*.17)):0);
const dg=new THREE.PlaneGeometry(240,240,220,220).rotateX(-Math.PI/2);{const p=dg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,duneH(p.getX(i),p.getZ(i)));dg.computeVertexNormals()}
const dune=new THREE.Mesh(dg,new THREE.ShaderMaterial({uniforms:U,
 vertexShader:'varying vec3 w;varying vec3 n;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normal;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:SKY+`varying vec3 w;varying vec3 n;void main(){float ds=length(w-cameraPosition);float q=fbm(w.xz*1.6),rp=sin(w.z*7.+fbm(w.xz*.7)*9.)*.5+.5;
 vec3 nn=normalize(n+vec3(q-.5,0.,(rp-.5)*.35));float l=max(dot(nn,normalize(vec3(0.,.3,-1.))),0.);vec3 b=vec3(.50,.17,.06)*(.6+.7*q);
 vec3 c=b*(.24+l*vec3(.75,.9,1.25));gl_FragColor=vec4(mix(c,sky(normalize(vec3(w.x-cameraPosition.x,2.,w.z-cameraPosition.z)),0.)*.8,smoothstep(25.,130.,ds)),1.);}`}));land.add(dune);
const rocks=new THREE.Group();land.add(rocks);{const m=ctx.mat(0x5a2413,{roughness:.95});for(let i=0;i<46;i++){const x=(rnd()-.5)*26,z=4-rnd()*34,s=.06+Math.pow(rnd(),3)*.5;if(Math.abs(x)<1.6&&z>-5)continue;const o=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),m);o.position.set(x,duneH(x,z)+s*.2,z);o.rotation.set(rnd()*3,rnd()*3,0);o.scale.y=.7;rocks.add(o)}}
// person on a headland, boat
const sil=ctx.mat(0x1a1016,{roughness:.9});
const figG=(()=>{const P=[[0,.0],[.0,.8],[.165,.82],[.17,.95],[.15,1.06],[.185,1.24],[.2,1.34],[.17,1.42],[.075,1.47],[.058,1.5],[.058,1.56],[0,1.57]].slice(1);return new THREE.LatheGeometry(P.map(q=>new THREE.Vector2(...q)),28)})();
function person(m,s=1){const g=new THREE.Group(),A=(geo,x,y,z,rz=0,rx=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);g.add(o);return o};
 const limb=(a,b,r0,r1)=>{const d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,l,14),m);o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());g.add(o);for(const [q,r] of [[a,r0],[b,r1]])A(new THREE.SphereGeometry(r,14,10),...q)};
 A(figG,0,0,0).scale.z=.68;A(new THREE.SphereGeometry(.112,24,18),0,1.68,0).scale.set(.9,1.14,1);A(new THREE.SphereGeometry(.118,20,14),0,1.71,.02).scale.set(.98,1,1);
 for(const k of [-1,1]){limb([k*.085,.86,0],[k*.105,.47,.02],.095,.065);limb([k*.105,.47,.02],[k*.12,.07,0],.065,.042);limb([k*.12,.04,.03],[k*.14,.035,-.12],.045,.035);
  limb([k*.185,1.36,0],[k*.255,1.08,.02],.058,.044)}
 limb([.255,1.08,.02],[.25,.82,-.04],.044,.034);limb([-.255,1.08,.02],[-.25,.82,-.04],.044,.034);
 g.scale.setScalar(s);return g}
const cliff=new THREE.Group();land.add(cliff);{const g=new THREE.IcosahedronGeometry(1,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.13*Math.sin(x*5+y*3)*Math.cos(z*4.3+x)+.05*Math.sin(x*13+z*11)*Math.cos(y*12);p.setXYZ(i,x*k,Math.min(y*k,.62+.03*Math.sin(x*7)),z*k)}g.computeVertexNormals();
 const r=new THREE.Mesh(g,ctx.mat(0x140c12,{roughness:1}));r.scale.set(2.3,1.15,1.6);r.position.set(-.75,0,0);cliff.add(r)}
const pers=person(sil);pers.position.set(0,.7,0);cliff.add(pers);
const boat=new THREE.Group();land.add(boat);{const h=new THREE.Mesh(new THREE.CapsuleGeometry(.35,2,6,14),sil);h.rotation.z=Math.PI/2;h.scale.set(.7,1,.8);boat.add(h);
 const sl=(pts)=>{const s=new THREE.Shape();pts.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));boat.add(new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:0x1c0b12,side:THREE.DoubleSide})))};
 sl([[-.05,.45],[-.05,4],[-1.3,.45]]);sl([[.08,.45],[.08,3.5],[1.2,.45]])}
// ---------- lights ----------
const amb=new THREE.AmbientLight(0x8090b0,.5),back1=new THREE.DirectionalLight(0xff7a30,3),key=new THREE.DirectionalLight(0xffffff,2);scene.add(amb,back1,key);
// ---------- photons ----------
const SP=[[1,.07,.03,680],[1,.34,.03,610],[1,.80,.10,580],[.15,1,.25,530],[.06,.45,1,470],[.22,.16,1,440]];
// closed-form photon stream: straight comets that scatter after a 1/lambda^4 distributed distance
function stream(N,TR,size){const o=ctx.glowPoints(N*TR,size);o.frustumCulled=false;scene.add(o);const P=[];
 for(let i=0;i<N;i++){const a=rnd()*6.283,r=Math.sqrt(rnd());const u=rnd()*2-1,b=rnd()*6.283,s=Math.sqrt(1-u*u);P.push({c:i%6,f:rnd(),x:Math.cos(a)*r,y:Math.sin(a)*r,e:-Math.log(1-rnd()*.97),d:V(Math.cos(b)*s,u,Math.sin(b)*s),b:.7+rnd()*.5})}
 const q=V(0,0,0);
 o.userData.up=(t,o_,dir,ux,uy,w,L,sp,a0,mfp,fd,gap,gain=1,flat=1)=>{const {pos,col,g}=o.userData;
  for(let i=0;i<N;i++){const h=P[i],sc=SP[h.c],hit=a0+h.e*mfp*Math.pow(sc[3]/450,4),s0=((h.f+t*sp/(L+fd))%1)*(L+fd);
   for(let j=0;j<TR;j++){const s=s0-j*gap,k=i*TR+j,ss=Math.min(s,hit);let br=s<0||(hit>=L&&s>L)?0:1;
    q.copy(o_).addScaledVector(dir,ss).addScaledVector(ux,h.x*w).addScaledVector(uy,h.y*w);
    if(s>hit&&hit<L){const m=s-hit;q.x+=h.d.x*m;q.y+=h.d.y*m;q.z+=h.d.z*m*flat;br*=Math.max(0,1-m/fd)}
    br*=Math.pow(1-j/TR,1.2)*h.b*gain*cl(s/1.0+.2);pos[k*3]=q.x;pos[k*3+1]=q.y;pos[k*3+2]=q.z;col[k*3]=sc[0]*br;col[k*3+1]=sc[1]*br;col[k*3+2]=sc[2]*br}}
  g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true};return o}
const ray=stream(520,30,.2);
// blue loot: ripped out of the sunset in the hook
const NL=3600,loot=ctx.glowPoints(NL,.16),lv=[];loot.frustumCulled=false;scene.add(loot);
for(let i=0;i<NL;i++){const b=.35+rnd()*.8,w=rnd();lv.push([rnd(),rnd()*6.283,rnd(),rnd(),.5+rnd()]);loot.userData.col.set([.08*b+.12*w*b,.38*b,1.1*b],i*3)}
// ---------- molecules ----------
const mol=new THREE.Group();scene.add(mol);const ML=[];
{const a=new THREE.MeshStandardMaterial({color:0xcfd6ea,roughness:.22,metalness:.25,emissive:0x20243a}),b=new THREE.MeshStandardMaterial({color:0xff9a7a,roughness:.25,metalness:.2,emissive:0x3a1208}),g=new THREE.SphereGeometry(.3,28,20);
 for(let i=0;i<34;i++){const m=new THREE.Group(),mm=i%5==4?b:a;for(const k of [-1,1]){const s=new THREE.Mesh(g,mm);s.position.x=k*.2;m.add(s)}mol.add(m);ML.push({m,r:[rnd()*6,rnd()*6,rnd()*6],v:[rnd()-.5,rnd()-.5,rnd()-.5],u:[rnd(),rnd(),rnd()],hit:0})}}
// big wave packets for the macro shot
const NW=30,TW=150,wav=ctx.glowPoints(NW*TW,.19),WP=[];wav.frustumCulled=false;scene.add(wav);
for(let i=0;i<NW;i++){const b=rnd()*6.283;WP.push({blue:i%2,f:(i*.618)%1,j:Math.floor(i/2)%12,y:-2.5+5*((i*.381)%1),z:(rnd()-.5)*2,d:V(Math.cos(b)*.9,Math.sin(b),.45*(rnd()-.5)).normalize()})}
// ---------- prism ----------
const pr=new THREE.Group();scene.add(pr);
{const s=new THREE.Shape();s.moveTo(-1.15,-1);s.lineTo(1.15,-1);s.lineTo(0,1);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:1.1,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3});g.translate(0,0,-.55);
 pr.add(new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:0x9fc4ff,transparent:true,opacity:.24,roughness:.05,metalness:.1,clearcoat:1,side:THREE.DoubleSide,depthWrite:false,emissive:0x1b3560,emissiveIntensity:.6})));
 pr.add(new THREE.LineSegments(new THREE.EdgesGeometry(g,25),new THREE.LineBasicMaterial({color:C(.8,1.3,2),transparent:true,opacity:.7})))}
const bU={tm:{value:0},g:{value:0}};
const beamM=(frag)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:bU,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+'uniform float tm,g;varying vec2 u;'+frag});
{const q=(a,b,c,d,m)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([...a,...b,...c,...d]),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,1]),2));g.setIndex([0,1,2,0,2,3]);const o=new THREE.Mesh(g,m);o.frustumCulled=false;pr.add(o);return o};
 const wm=beamM('void main(){float e=sin(u.y*3.1416);gl_FragColor=vec4(vec3(.9,.87,.8)*pow(e,1.5)*(.65+.5*vn(vec2(u.x*16.-tm*9.,1.)))*step(u.x,g*3.),1.);}');
 q([-6,-2.35,0],[-.58,-.12,0],[-.52,.12,0],[-6.12,-2.05,0],wm);
 const hue='vec3 hu(float h){vec3 c=mix(vec3(.30,.06,1.),vec3(.03,.35,1.),smoothstep(0.,.2,h));c=mix(c,vec3(.05,1.,.25),smoothstep(.2,.42,h));c=mix(c,vec3(1.,.82,.06),smoothstep(.42,.6,h));c=mix(c,vec3(1.,.32,.02),smoothstep(.6,.78,h));return mix(c,vec3(1.,.03,.02),smoothstep(.78,.95,h));}';
 // fan is a triangle strip so the gradient stays undistorted
 const N=40,pos=[],uv=[],id=[];const P0=[-.55,0],S0=[[.5,-.06],[.44,.1]],E0=[[5.5,-4.1],[5.9,.15]];
 for(let i=0;i<=N;i++){const v=i/N,a=[S0[0][0]+(S0[1][0]-S0[0][0])*v,S0[0][1]+(S0[1][1]-S0[0][1])*v],b=[E0[0][0]+(E0[1][0]-E0[0][0])*v,E0[0][1]+(E0[1][1]-E0[0][1])*v];pos.push(P0[0],P0[1],0,a[0],a[1],0,b[0],b[1],0);uv.push(0,v,.1,v,1,v);if(i<N){const k=i*3;id.push(k,k+1,k+3,k+1,k+4,k+3,k+1,k+2,k+4,k+2,k+5,k+4)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(uv),2));g.setIndex(id);
 const f=new THREE.Mesh(g,beamM(hue+'void main(){float b=smoothstep(0.,.06,u.y)*smoothstep(1.,.94,u.y);float w=.7+.55*vn(vec2(u.x*13.-tm*7.,floor(u.y*22.)));gl_FragColor=vec4(hu(u.y)*b*w*.62*smoothstep(g*3.-.9,g*3.-1.1,u.x)*mix(.35,1.,smoothstep(0.,.14,u.x)),1.);}'));f.frustumCulled=false;pr.add(f)}
// ---------- planet cross-section (R=20, air exaggerated) ----------
const R=20,AT=2.6,pl=new THREE.Group();scene.add(pl);
const ground=new THREE.Mesh(new THREE.SphereGeometry(R,160,120),new THREE.ShaderMaterial({uniforms:{L:{value:V(0,1,.4)},lc:{value:C(1,1,1)}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+`uniform vec3 L,lc;varying vec3 p;void main(){vec3 n=normalize(p);float q=fbm3(p*.55),f=fbm3(p*2.6);vec3 c=mix(vec3(.02,.16,.42),mix(vec3(.05,.26,.06),vec3(.30,.27,.10),f),smoothstep(.40,.46,q));
 gl_FragColor=vec4(c*(.3+.9*max(dot(n,normalize(L)),0.))*lc*(.7+.6*f),1.);}`}));pl.add(ground);
const airU={w:{value:0},tm:{value:0}};
const air=new THREE.Mesh(new THREE.RingGeometry(R-.15,R+AT,240,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:airU,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+`uniform float w,tm;varying vec3 p;void main(){float h=clamp((length(p.xy)-20.)/${AT.toFixed(1)},0.,1.);float d=pow(1.-h,1.25);vec3 c=mix(vec3(.05,.30,.95),vec3(.95,.25,.05),w*smoothstep(-7.5,-.5,p.x)*smoothstep(4.,1.,p.x));
 float e=smoothstep(.97,1.,h)*smoothstep(1.,.985,h);gl_FragColor=vec4(c*(.75+.35*fbm(p.xy*1.4+tm*.2)),.12+d*.72)*step(h,.999)+vec4(.2,.6,1.,.4)*e;}`}));pl.add(air);
const obs=person(ctx.mat(0xf4f0e6,{emissive:0x55504a}),.52);obs.position.set(0,R-.02,.25);pl.add(obs);
{const tr=ctx.mat(0x1d6a2a,{roughness:.9}),tk=ctx.mat(0x6b4426);for(const [a,s] of [[.05,1],[.075,.75],[-.09,.9],[-.15,.7],[-.22,1],[-.31,.8],[-.36,1.05],[-.45,.8],[.12,1]]){const g=new THREE.Group();const c=new THREE.Mesh(new THREE.ConeGeometry(.2,.55,10),tr);c.position.y=.45;const c2=new THREE.Mesh(new THREE.ConeGeometry(.15,.42,10),tr);c2.position.y=.72;const k=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.25,8),tk);k.position.y=.1;g.add(c,c2,k);g.scale.setScalar(s*.75);g.position.set(Math.sin(a)*R,Math.cos(a)*R,-.35);g.rotation.z=-a;pl.add(g)}}
const sunB=new THREE.Group();pl.add(sunB);{sunB.add(new THREE.Mesh(new THREE.SphereGeometry(1,40,30),new THREE.MeshBasicMaterial({color:C(1.9,1.45,.65)})));const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ctx.spr,color:C(1,.55,.15),transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(5);sunB.add(s)}
// measuring bar showing the path length through air
const bar=new THREE.Group();pl.add(bar);const barM=ctx.glow(0xffe14d,1.3);const bS=new THREE.Mesh(new THREE.BoxGeometry(1,.07,.07),barM),b0=new THREE.Mesh(new THREE.BoxGeometry(.07,.45,.07),barM),b1=b0.clone();bar.add(bS,b0,b1);
const setBar=(x,y,rz,l)=>{bar.position.set(x,y,.5);bar.rotation.z=rz;bS.scale.x=Math.max(l,.01);bS.position.x=l/2;b1.position.x=l};
// ---------- globe ----------
const gl=new THREE.Group();scene.add(gl);const SD=V(-.8,.28,.52).normalize();
const gU={S:{value:SD},tm:{value:0}};
const gV='varying vec3 p;varying vec3 wn;varying vec3 vd;void main(){p=position;wn=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vd=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}';
const globe=new THREE.Mesh(new THREE.SphereGeometry(2.2,96,72),new THREE.ShaderMaterial({uniforms:gU,vertexShader:gV,
 fragmentShader:NOISE+`uniform vec3 S;uniform float tm;varying vec3 p,wn,vd;void main(){vec3 q=p*.85;float n=fbm3(q+fbm3(q*1.7)*.5),f=fbm3(p*5.);float ld=smoothstep(.60,.64,n);
 vec3 c=mix(mix(vec3(.01,.07,.26),vec3(.02,.22,.45),smoothstep(.48,.60,n)),mix(vec3(.05,.24,.07),vec3(.42,.33,.15),smoothstep(.35,.65,f)),ld);c=mix(c,vec3(.8,.87,.95),smoothstep(1.75,1.95,abs(p.y)+f*.25));
 float cl=smoothstep(.56,.78,fbm3(p*vec3(1.5,2.6,1.5)+vec3(tm*.05,3.,0.)));c=mix(c,vec3(.62),cl*.7);
 float m=dot(normalize(wn),S),l=smoothstep(-.06,.5,m);vec3 tc=mix(vec3(1.5,.32,.06),vec3(1.),smoothstep(0.,.34,m));
 vec3 o=c*(l*tc*1.25+.018);o+=vec3(1.,.16,.02)*exp(-pow((m-.03)/.07,2.))*.5;o+=vec3(1.,.65,.25)*ld*step(.72,vn3(p*26.))*smoothstep(0.,-.15,m)*.9;
 float fr=pow(1.-max(dot(normalize(wn),vd),0.),3.);o+=vec3(.10,.38,1.)*fr*smoothstep(0.,.4,m)*.9;gl_FragColor=vec4(o,1.);}`}));gl.add(globe);
gl.add(new THREE.Mesh(new THREE.SphereGeometry(2.42,80,60),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:gU,vertexShader:gV,
 fragmentShader:'uniform vec3 S;varying vec3 p,wn,vd;void main(){float f=pow(clamp(-dot(normalize(wn),vd)*2.4,0.,1.),2.2);float m=dot(normalize(wn),S);vec3 c=mix(vec3(1.,.22,.04),vec3(.12,.45,1.),smoothstep(-.02,.3,m));gl_FragColor=vec4(c*f*smoothstep(-.28,.12,m)*.75,1.);}'})));
const pin=c=>{const g=new THREE.Group(),m=ctx.glow(c,1.25);const a=new THREE.Mesh(new THREE.SphereGeometry(.15,24,18),m);a.position.y=.46;const b=new THREE.Mesh(new THREE.ConeGeometry(.1,.4,20),m);b.rotation.x=Math.PI;b.position.y=.2;const w=new THREE.Mesh(new THREE.SphereGeometry(.06,16,12),new THREE.MeshBasicMaterial({color:0xffffff}));w.position.set(0,.46,.12);const r=new THREE.Mesh(new THREE.TorusGeometry(.2,.014,8,40),m);r.rotation.x=Math.PI/2;r.position.y=.03;g.add(a,b,w,r);g.userData.r=r;gl.add(g);return g};
const pR=pin(0xff5a1e),pB=pin(0x2f8cff);
const sideV=V(.5,.3,.0);const dR=sideV.clone().addScaledVector(SD,-sideV.dot(SD)+.05).add(V(0,0,.95)).normalize();dR.addScaledVector(SD,.06-dR.dot(SD)).normalize();const dB=V(-.48,.12,.87).normalize();
for(const [g,d] of [[pR,dR],[pB,dB]]){g.position.copy(d).multiplyScalar(2.2);g.quaternion.setFromUnitVectors(V(0,1,0),d)}
const NA=1500,arc=ctx.glowPoints(NA,.06),AV=[];arc.frustumCulled=false;gl.add(arc);for(let i=0;i<NA;i++){AV.push([rnd(),rnd()-.5,rnd()-.5,rnd()]);const b=.5+rnd()*.8;arc.userData.col.set([.08*b,.4*b,1.2*b],i*3)}
// astronaut for Mars
const ast=ctx.astro();
const all=[land,cliff,boat,sea,dune,rocks,ray,loot,mol,wav,pr,pl,gl,ast,stars];
const show=(...g)=>all.forEach(o=>o.visible=g.includes(o));
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const setSun=(el,az=0)=>U.S.value.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));
const q0=V(0,0,0),q1=V(0,0,0);
return (t,shot,p)=>{
 U.tm.value=bU.tm.value=airU.tm.value=gU.tm.value=t;U.mars.value=0;U.k.value=1;U.rad.value=.052;setSun(.088);camera.fov=42;
 back1.color.set(0xff7a30);back1.position.set(1,2.2,-8);back1.intensity=3.2;key.position.set(3,5,8);key.intensity=0;amb.intensity=.35;
 dome.position.copy(camera.position);ray.material.size=.2;ray.material.opacity=1;cliff.position.set(-1.15,0,0);
 boat.position.set(3.4-t*.12,.15+Math.sin(t*1.5)*.06,-32);boat.rotation.z=Math.sin(t*1.2)*.04;
 if(shot=='hook'){show(land,sea,cliff,boat,loot);const q=eOut(cl(p/.5)),s=ease(cl((p-.1)/.5));U.k.value=s;setSun(.10);
  camera.position.copy(lerpV(V(1.5,7.5,44),V(.35,1.62,9.6),q)).add(V(0,0,-p*.9));const sh=(1-q)*.16+Math.exp(-Math.pow((p-.5)/.12,2))*.03;camera.position.x+=Math.sin(t*61)*sh;camera.position.y+=Math.cos(t*47)*sh;ctx.roll=(1-q)*.12;
  ctx.look=V(camera.position.x*.4,lerpV(V(0,2,0),V(0,1.75,0),q).y,-20);
  const pos=loot.userData.pos,a=cl((p-.05)/.95);for(let i=0;i<NL;i++){const v=lv[i],u=cl(a*1.5-v[0]*.5),e=eIn(u),an=v[1]+u*3.2*v[4],r=(1-e)*(1.2+v[2]*8)+.25+e*v[3]*.7;
   pos[i*3]=Math.cos(an)*r+.3;pos[i*3+1]=3.6+Math.sin(an)*r*.55+e*5.5;pos[i*3+2]=-9+v[3]*5+e*6}
  loot.userData.g.attributes.position.needsUpdate=true;loot.material.opacity=cl(p/.15)*.95}
 else if(shot=='tease'){show(land,sea,cliff,boat,mol);mol.visible=true;camera.position.set(.6-p*1.1,1.75,7.6-p*1.5);ctx.look=V(-.35,1.75,-4);key.intensity=1.3;
  ML.forEach((o,i)=>{const u=o.u;o.m.position.set((u[0]-.5)*4.6+Math.sin(t*.7+i)*.15,.9+u[1]*3+Math.sin(t*.9+i*2)*.14,4.2-u[2]*8+t*.25);o.m.rotation.set(o.r[0]+t*o.v[0]*3,o.r[1]+t*o.v[1]*3,o.r[2]);o.m.scale.setScalar((.30+.25*u[0])*back(cl((p-u[1]*.3)/.2)));o.m.visible=o.m.position.distanceTo(camera.position)>1.6&&p>u[1]*.3})}
 else if(shot=='white'){show(pr,stars);key.intensity=2;amb.intensity=.8;bU.g.value=cl(p/.5)*1.05;const a=-.6+p*.6;camera.position.set(Math.sin(a)*11.6+.2,1.6,Math.cos(a)*11.6-p*1.2);pr.position.set(-.75,.45,0);ctx.look=V(.1,-.35,0);pr.rotation.z=.04*Math.sin(t)}
 else if(shot=='scatter'){show(mol,wav,stars);key.intensity=1.3;back1.intensity=0;amb.intensity=.5;camera.position.set(-1.3+p*2.2,.4,11-p*1.6);ctx.look=V(0,-.75,0);ctx.roll=-.04+p*.08;
  const pos=wav.userData.pos,col=wav.userData.col;ML.forEach(o=>o.hit=0);
  for(let i=0;i<NW;i++){const w=WP[i],M=ML[w.j].base||(ML[w.j].base=V(-1.5+3.1*((w.j*.618)%1),-2.3+4.6*(w.j/11),(w.j%3-1)*.7)),s0=((w.f+t*.55)%1)*13;const hit=w.blue?M.x+5.6:99;
   if(w.blue){const k=s0-hit;if(k>-.1&&k<1.4)ML[w.j].hit=Math.max(ML[w.j].hit,1-Math.max(k,0)/1.4)}
   for(let j=0;j<TW;j++){const s=s0-j*.0165,k=(i*TW+j)*3,en=Math.sin(Math.PI*j/TW),wv=Math.sin(j*(w.blue?.25:.12)+t*6)*.2*en;let b=en*(w.blue?.95:.8);
    if(s<hit){q0.set(-5.6+s,(w.blue?M.y:w.y)+wv,w.blue?M.z+.1:w.z)}else{const m=s-hit;q0.copy(M).addScaledVector(w.d,m);q0.x+=-w.d.y*wv;q0.y+=w.d.x*wv;b*=Math.max(0,1-m/7)}
    if(s<0)b=0;pos[k]=q0.x;pos[k+1]=q0.y;pos[k+2]=q0.z;if(w.blue)col.set([.07*b,.36*b,1.3*b],k);else col.set([1.25*b,.1*b,.03*b],k)}}
  wav.userData.g.attributes.position.needsUpdate=wav.userData.g.attributes.color.needsUpdate=true;
  ML.forEach((o,i)=>{if(i<12){if(o.base)o.m.position.copy(o.base)}else{const u=o.u;o.m.position.set((u[0]-.5)*16,(u[1]-.5)*20,-9-u[2]*12)}o.m.visible=i<12||i%2==0;o.m.rotation.set(o.r[0]+t*o.v[0]*2,o.r[1]+t*o.v[1]*2,o.r[2]);o.m.scale.setScalar((i<12?.8:1)*(1+.35*o.hit*Math.sin(o.hit*9)))})}
 else if(shot=='noon'||shot=='thick'){show(pl,ray,stars);key.intensity=1.6;amb.intensity=.9;const noon=shot=='noon';key.position.set(noon?2:-8,noon?8:3,6);ground.material.uniforms.L.value.set(noon?0:-1,noon?1:.7,.5);ground.material.uniforms.lc.value.setRGB(1,noon?1:.72,noon?1:.5);airU.w.value=noon?0:1;
  if(noon){sunB.position.set(0,R+4.1,-.5);sunB.scale.setScalar(.55);ray.material.size=.13;ray.userData.up(t,V(0,R+3.9,.1),V(0,-1,0),X,Z,.5,3.9,2.2,1.4,1.5,3.2,.022,.62,.3);
   setBar(1.55,R,Math.PI/2,AT*eOut(cl((p-.12)/.2)));bar.visible=p>.12;
   const z=eOut(cl(p/.25));camera.position.set(-.5+p*1.0,R+1,17.5-z*3-p*.8);ctx.look=V(.1,R+.85,0)}
  else{const L=Math.sqrt((R+AT)**2-(R+.75)**2);sunB.position.set(-L-3.2,R+.75,-.5);sunB.scale.setScalar(.85);ray.material.size=.2;
   ray.userData.up(t,V(-L-3,R+.72,.1),X,Y,Z,.3,L+3,5.0,3.2,2.3,3.6,.04,.72,.3);
   const b=ease(cl((p-.08)/.62));bar.visible=p>.05;setBar(-L,R+AT+.25,0,L*b);
   const a=ease(cl(p/.66)),w=ease(cl((p-.6)/.4)),x=-L-.5+(L-.6)*a;camera.position.set(x+(-L*.5+.1-x)*w,R+1.3+w*.3,13+w*14.5);ctx.look=V(camera.position.x,R+1-w*.6,0);ctx.roll=.05*(1-w)}}
 else if(shot=='cta'){show(land,sea,boat);setSun(.155);U.rad.value=.06;boat.position.set(2.2-p*2.6,.15+Math.sin(t*1.5)*.06,-24);camera.position.set(-.5+p*1.0,2.3+Math.sin(t*.8)*.08,10);ctx.look=V(0,2.35,-20)}
 else if(shot=='filter'){show(land,sea,cliff,ray);const k=ease(cl((p-.05)/.6));U.k.value=.25+.75*k;setSun(.10);camera.position.set(1.0-p*1.1,1.75,10.2-p*1.9);ctx.look=V(-.1,1.85,-10);ray.material.size=.24;
  const o=V(0,5.3,-36),e=V(-.35,2.15,6.4),d=e.clone().sub(o),L=d.length();d.normalize();ray.userData.up(t,o,d,X,Y,.9,L,14,2,14-11*k,8,.07,1.0)}
 else if(shot=='where'){show(gl,stars);const a=.18-p*.5;camera.position.set(Math.sin(a)*(13.4-p*1.2),.9,Math.cos(a)*(13.4-p*1.2));ctx.look=V(0,-.6,0);key.position.copy(SD);
  const s=eOut(cl(p/.16));pR.scale.setScalar(Math.max(.01,back(s)*1.25));const sb=cl((p-.4)/.16);pB.scale.setScalar(Math.max(.01,back(sb)*1.25));pB.visible=sb>0;for(const g of [pR,pB])g.userData.r.scale.setScalar(1+(t*1.3%1)*.9);
  const pos=arc.userData.pos,hd=cl((p-.08)/.36)*1.05;for(let i=0;i<NA;i++){const v=AV[i],u=(v[0]+t*.55)%1,ok=u<hd,an=dR.angleTo(dB),s1=Math.sin((1-u)*an)/Math.sin(an),s2=Math.sin(u*an)/Math.sin(an),h=2.25+Math.sin(Math.PI*u)*.75,w=.09+.16*Math.sin(Math.PI*u)+.25*Math.max(0,u-.85);
   q0.copy(dR).multiplyScalar(s1).addScaledVector(dB,s2).normalize().multiplyScalar(ok?h:0);pos[i*3]=q0.x+v[1]*w;pos[i*3+1]=q0.y+v[2]*w;pos[i*3+2]=q0.z+(v[3]-.5)*w}
  arc.userData.g.attributes.position.needsUpdate=true}
 else if(shot=='mars'){show(land,dune,rocks,ast);U.mars.value=1;setSun(.10,.03);U.rad.value=.021;back1.color.set(0x7fb4ff);back1.intensity=3;key.intensity=.35;amb.intensity=.55;
  const q=eOut(cl(p/.3));ast.scale.setScalar(.85);ast.position.set(-.75,duneH(-.75,0)+.86+Math.abs(Math.sin(t*2))*.02,0);ast.rotation.set(0,Math.PI-.15,Math.sin(t*1.4)*.02);
  camera.position.set(1.4-p*1.1,1.75,13-q*4-p*1.0);ctx.look=V(-.1,.75,-10)}
 else{show(land,sea,cliff,boat);setSun(.10);const q=eIn(p),e=ease(p);camera.position.copy(lerpV(V(.1,1.7,8.8),V(.6,3.6,-24),q));ctx.look=camera.position.clone().add(lerpV(V(0,.02,-1),U.S.value,e).multiplyScalar(20));camera.fov=42-31*eIn(cl((p-.25)/.75));ctx.roll=q*.35}
 dome.position.copy(camera.position);sea.position.set(camera.position.x,0,camera.position.z);camera.updateProjectionMatrix();
};}
