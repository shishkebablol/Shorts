// Why ice floats. Each shot has its own group; only the active ones are visible.
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV}=ctx;
ctx.bloom.strength=.5;ctx.bloom.threshold=.62;ctx.bloom.radius=.5;
const C=(r,g,b)=>new THREE.Color(r,g,b),G=()=>{const g=new THREE.Group();scene.add(g);return g};
const starF=ctx.stars(3000);
{const pm=new THREE.PMREMGenerator(ctx.renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.35}
const key=new THREE.DirectionalLight(0xe8f3ff,2);key.position.set(-4,7,6);scene.add(key);
const gGlass=G(),gGlass2=G(),gMol=G(),gHero=G(),gBeak=G(),gTube=G(),gSea=G(),gBerg=G(),gLake=G();
const groups=[gGlass,gGlass2,gMol,gHero,gBeak,gTube,gSea,gBerg,gLake];
const T={value:0};
const NOISE=`float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float N(vec3 p){vec3 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),u.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),u.x),u.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),u.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),u.x),u.y),u.z);}
 float F(vec3 p){return N(p)*.55+N(p*2.1)*.28+N(p*4.3)*.17;}`;
const VS=`varying vec3 P;varying vec3 n;varying vec3 v;void main(){P=position;n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
// ---- backdrop gradient ----
const bg=new THREE.Mesh(new THREE.SphereGeometry(200,32,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:C(0,0,0)},b:{value:C(0,0,0)},c:{value:C(0,0,0)}},
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform vec3 a,b,c;void main(){gl_FragColor=vec4(d.y>0.?mix(b,a,smoothstep(0.,.55,d.y)):mix(b,c,smoothstep(0.,.5,-d.y)),1.);}'}));bg.renderOrder=-10;scene.add(bg);
const sky=(a,b,c)=>{bg.material.uniforms.a.value.setRGB(...a);bg.material.uniforms.b.value.setRGB(...b);bg.material.uniforms.c.value.setRGB(...c)};
// ---- ice: veined translucent shader, drawn back faces then front faces ----
const iceM=(side,f=2.2,op=.42)=>new THREE.ShaderMaterial({transparent:true,side,depthWrite:side==THREE.FrontSide,uniforms:{f:{value:f},op:{value:op}},vertexShader:VS,
 fragmentShader:`varying vec3 P;varying vec3 n;varying vec3 v;uniform float f,op;${NOISE}
 void main(){vec3 nn=normalize(n)*(gl_FrontFacing?1.:-1.);float fr=pow(1.-abs(dot(nn,v)),2.2);float a=F(P*f+F(P*f*1.7)*1.4);float vein=pow(1.-abs(a*2.-1.),14.);float cloud=smoothstep(.45,.8,F(P*f*.8+7.));
 float sp=pow(max(dot(nn,normalize(v+vec3(-.4,.7,.5))),0.),50.);float up=nn.y*.5+.5;
 vec3 c=mix(vec3(.07,.27,.5),vec3(.42,.74,.98),up*.55+cloud*.3)+vec3(.55,.85,1.05)*(fr*.75+vein*.4)+vec3(1.3)*sp;gl_FragColor=vec4(c,clamp(op+fr*.5+vein*.35+cloud*.22+sp,0.,1.));}`});
const iB=iceM(THREE.BackSide),iF=iceM(THREE.FrontSide),cubeG=new RoundedBoxGeometry(1,1,1,5,.13);
{const p=cubeG.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=1+.035*Math.sin(x*5+y*4)+.03*Math.sin(z*6-y*3);p.setXYZ(i,x*k,y*k,z*k)}cubeG.computeVertexNormals()}
const ice=(par,s=1,geo=cubeG)=>{const g=new THREE.Group(),b=new THREE.Mesh(geo,iB),f=new THREE.Mesh(geo,iF);b.renderOrder=3;f.renderOrder=3.1;g.add(b,f);g.scale.setScalar(s);par.add(g);return g};
// ---- fresnel shells for glass and liquids ----
const shell=(col,base,rim,pw,side)=>new THREE.ShaderMaterial({transparent:true,side,depthWrite:false,uniforms:{c:{value:col},r:{value:rim},b:{value:base},p:{value:pw}},vertexShader:VS,
 fragmentShader:'varying vec3 P;varying vec3 n;varying vec3 v;uniform vec3 c,r;uniform float b,p;void main(){vec3 nn=normalize(n);float f=pow(1.-abs(dot(nn,v)),p);float s=pow(max(dot(nn,normalize(v+vec3(-.7,.3,.4))),0.),70.);gl_FragColor=vec4(mix(c,r,f)+s*.8,clamp(b+f*.8+s*.6,0.,1.));}'});
const surfs=[];
function surface(R,col,rim){const g=new THREE.RingGeometry(.001,R,72,36);g.rotateX(-Math.PI/2);const m=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,uniforms:{t:T,hit:{value:-9},amp:{value:0},c:{value:col},r:{value:rim},R:{value:R}},
 vertexShader:`uniform float t,hit,amp,R;varying vec3 n;varying vec3 v;varying float q;
  float H(vec2 p){float r=length(p),d=t-hit;return .025*sin(p.x*3.+t*2.6)+.02*sin(p.y*4.-t*3.1)+(d>0.?amp*sin(r*7.-d*13.)*exp(-d*1.6)*exp(-r*.35)*smoothstep(0.,.12,d):0.);}
  void main(){vec3 p=position;float e=.03;float y=H(p.xz);vec3 nn=normalize(vec3(y-H(p.xz+vec2(e,0.)),e,y-H(p.xz+vec2(0.,e))));q=length(p.xz)/R;p.y+=y;n=normalize(normalMatrix*nn);vec4 mv=modelViewMatrix*vec4(p,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:'uniform vec3 c,r;varying vec3 n;varying vec3 v;varying float q;void main(){vec3 nn=normalize(n);float f=pow(1.-abs(dot(nn,v)),2.);float s=pow(max(dot(nn,normalize(v+vec3(-.2,.9,-.2))),0.),24.);float e=smoothstep(.95,1.,q);gl_FragColor=vec4(mix(c,r,f*.6)+s*.5+e*r*.5,clamp(.3+f*.35+s*.4+e*.4,0.,1.));}'});
 const o=new THREE.Mesh(g,m);o.renderOrder=5;surfs.push(m);return o}
function tumbler(par,R,Hh,lev,col,rim){ // glass from y=-Hh to y=top, liquid surface at y=lev
 const top=1.15,pr=[[0,-Hh-.32],[R*.86,-Hh-.32],[R*.95,-Hh-.2],[R*1.06,top],[R*1.02,top+.05],[R*.98,top]].map(a=>new THREE.Vector2(...a)),lg=new THREE.LatheGeometry(pr,72);
 const gb=new THREE.Mesh(lg,shell(C(.05,.09,.14),.06,C(.5,.7,.95),2.6,THREE.BackSide)),gf=new THREE.Mesh(lg,shell(C(.05,.09,.14),.04,C(.6,.8,1.05),2.8,THREE.FrontSide));gb.renderOrder=1;gf.renderOrder=6;par.add(gb,gf);
 const lp=[[0,-Hh],[R*.84,-Hh],[R*.92,-Hh+.12],[R*1.0,lev]].map(a=>new THREE.Vector2(...a)),wg=new THREE.LatheGeometry(lp,72);
 const wb=new THREE.Mesh(wg,shell(col,.62,rim,2,THREE.BackSide)),wf=new THREE.Mesh(wg,shell(col,.2,rim,2.6,THREE.FrontSide));wb.renderOrder=2;wf.renderOrder=4;par.add(wb,wf);
 const s=surface(R,col.clone().multiplyScalar(1.6),rim);s.position.y=lev;par.add(s);
 const rimT=new THREE.Mesh(new THREE.TorusGeometry(R*1.04,.025,8,96),ctx.glow(0xbfe0ff,.75));rimT.rotation.x=Math.PI/2;rimT.position.y=top+.03;par.add(rimT);return s}
const WC=C(.02,.13,.27),WR=C(.2,.6,.95);
const sf=tumbler(gGlass,2,4,0,WC.clone(),WR.clone());
const table=new THREE.Mesh(new THREE.CircleGeometry(30,64),new THREE.MeshStandardMaterial({color:0x090b12,roughness:.35,metalness:.5}));table.rotation.x=-Math.PI/2;table.position.y=-4.34;gGlass.add(table);
const c1=ice(gGlass,1.7),c2=ice(gGlass,1.25),c3=ice(gGlass,1.15);
const sg2=tumbler(gGlass2,2,4,0,WC.clone(),WR.clone());const d1=ice(gGlass2,1.45),d2=ice(gGlass2,1.25);
// warm bokeh behind the glass
const bok=ctx.glowPoints(70,2.6);gGlass.add(bok);for(let i=0;i<70;i++){bok.userData.pos.set([(rnd()-.5)*34,-3+rnd()*17,-14-rnd()*12],i*3);const b=.12+rnd()*.25,k=rnd()<.7?[1.2,.55,.18]:[.25,.6,1.2];bok.userData.col.set(k.map(x=>x*b),i*3)}bok.frustumCulled=false;
// splash droplets
const NS=1500,spl=ctx.glowPoints(NS,.075),sv=[];spl.frustumCulled=false;gGlass.add(spl);for(let i=0;i<NS;i++){const a=rnd()*6.283,s=rnd();sv.push([Math.cos(a),Math.sin(a),.6+s*2.2,2+rnd()*6.5,.3+rnd()*.7]);const b=.5+rnd()*.7;spl.userData.col.set([b*.55,b*.9,b*1.25],i*3)}
const splash=(d,x,y,z,k=1)=>{spl.visible=d>0&&d<1.3;if(!spl.visible)return;const p=spl.userData.pos;for(let i=0;i<NS;i++){const s=sv[i];p.set([x+s[0]*(s[4]*.8+s[2]*d*k),Math.max(-9,y+s[3]*k*d-7*d*d),z+s[1]*(s[4]*.8+s[2]*d*k)],i*3)}spl.userData.g.attributes.position.needsUpdate=true;spl.material.opacity=1-cl((d-.7)/.6)};
// bubbles
const NU=420,bub=ctx.glowPoints(NU,.07),bv=[];bub.frustumCulled=false;gGlass.add(bub);for(let i=0;i<NU;i++){bv.push([rnd()*6.283,Math.sqrt(rnd())*1.7,rnd(),.5+rnd()]);const b=.25+rnd()*.5;bub.userData.col.set([b*.6,b*.9,b*1.2],i*3)}
const bubbles=t=>{const p=bub.userData.pos;for(let i=0;i<NU;i++){const b=bv[i],q=(b[2]+t*.33*b[3])%1;p.set([Math.cos(b[0]+t*.4)*b[1],-3.9+q*3.85,Math.sin(b[0]+t*.4)*b[1]],i*3)}bub.userData.g.attributes.position.needsUpdate=true};
// ---- hero molecule ----
const oM=new THREE.MeshPhysicalMaterial({color:0xd01530,roughness:.35,clearcoat:.5,emissive:0x3a0008}),hM=new THREE.MeshPhysicalMaterial({color:0x9fb4d6,roughness:.35,clearcoat:.5,emissive:0x0a1426});
const HA=52.25*Math.PI/180;{const o=new THREE.Mesh(new THREE.SphereGeometry(1.15,64,64),oM);gHero.add(o);[-1,1].forEach(s=>{const h=new THREE.Mesh(new THREE.SphereGeometry(.72,48,48),hM);h.position.set(Math.sin(HA)*s*1.42,-Math.cos(HA)*1.42,0);gHero.add(h)})}
const auraM=new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,uniforms:{k:{value:1}},vertexShader:VS,fragmentShader:'varying vec3 P;varying vec3 n;varying vec3 v;uniform float k;void main(){float f=pow(abs(dot(normalize(n),v)),3.);gl_FragColor=vec4(vec3(.1,.4,.9)*f*k,f);}'});
const aura=new THREE.Mesh(new THREE.SphereGeometry(2.9,48,48),auraM);gHero.add(aura);
const hr=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.TorusGeometry(2.7+i*.35,.018,8,120),new THREE.MeshBasicMaterial({color:C(.25,.9,1.5),transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));gHero.add(m);return m});
// ---- ice Ih lattice (hexagon channel centred on the origin, looking down z) ----
const B=1.35,LZ=1.75,atoms=[],NLay=8,s3=Math.sqrt(3);
for(let l=0;l<NLay;l++)for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)for(const k of [1,-1]){const x=(i*s3+j*s3/2)*B,y=(j*1.5+k)*B;if(Math.hypot(x,y*.8)>5.6)continue;
 const up=(k>0)==(l%2==0)?1:-1,dirs=[V(0,k,0),V(s3/2,-k/2,0),V(-s3/2,-k/2,0)].map(d=>d.setZ(-up*.33).normalize());
 const role=(k>0)==(l%2==0),dn=role?[dirs[1],dirs[2]]:[dirs[0],V(0,0,up)];atoms.push({p:V(x,y,-l*LZ+up*.2*B),d:dn,dirs,k,j:V(rnd()-.5,rnd()-.5,rnd()-.5),ph:rnd()*6.28,ax:V(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),dl:rnd()*.35+Math.hypot(x,y)*.07})}
const NA=atoms.length,oI=new THREE.InstancedMesh(new THREE.SphereGeometry(.36,24,18),oM,NA),hI=new THREE.InstancedMesh(new THREE.SphereGeometry(.21,18,14),hM,NA*2);
const bondM=new THREE.MeshBasicMaterial({color:C(.2,.85,1.35),transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}),bI=new THREE.InstancedMesh(new THREE.CylinderGeometry(.045,.045,1,8),bondM,NA*3);
[oI,hI,bI].forEach(m=>{m.frustumCulled=false;gMol.add(m)});
const O3=new THREE.Object3D(),q1=new THREE.Quaternion(),q0=new THREE.Quaternion(),tmp=V(0,0,0);
function lattice(t,lock){let nb=0;for(let i=0;i<NA;i++){const a=atoms[i],k=ease(cl((lock-a.dl)/.55)),m=1-k;q1.setFromAxisAngle(a.ax,(t*1.7+a.ph)*1).slerp(q0,k);
  tmp.copy(a.p).multiplyScalar(1-.07*m);tmp.x+=m*(a.j.x*1.7+.22*Math.sin(t*3+a.ph));tmp.y+=m*(a.j.y*1.7+.22*Math.cos(t*2.6+a.ph*2));tmp.z+=m*a.j.z*1.6;tmp.x+=k*.025*Math.sin(t*9+a.ph);tmp.y+=k*.025*Math.cos(t*8+a.ph);
  O3.scale.setScalar(1);O3.quaternion.copy(q1);O3.position.copy(tmp);O3.updateMatrix();oI.setMatrixAt(i,O3.matrix);
  a.d.forEach((d,h)=>{const w=d.clone().applyQuaternion(q1).multiplyScalar(.42).add(tmp);O3.position.copy(w);O3.updateMatrix();hI.setMatrixAt(i*2+h,O3.matrix)});
  if(a.k>0)a.dirs.forEach(d=>{const s=Math.max(.001,k);O3.position.copy(tmp).addScaledVector(d,B*.53*s);O3.quaternion.setFromUnitVectors(V(0,1,0),d);O3.scale.set(s,B*1.05*s,s);O3.updateMatrix();bI.setMatrixAt(nb++,O3.matrix)})}
 bI.count=nb;[oI,hI,bI].forEach(m=>m.instanceMatrix.needsUpdate=true)}
// glowing empty gaps
const hexS=new THREE.Shape();for(let i=0;i<6;i++){const a=i/6*6.283+Math.PI/6;hexS[i?'lineTo':'moveTo'](Math.cos(a)*B*.62,Math.sin(a)*B*.62)}
const gapM=new THREE.MeshBasicMaterial({color:C(1.1,.75,.12),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),gaps=[];
for(let l=0;l<NLay;l+=2)for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){if(l&&!(i||j))continue;const m=new THREE.Mesh(new THREE.ShapeGeometry(hexS),gapM);m.position.set((i*s3+j*s3/2)*B,j*1.5*B,-l*LZ);gMol.add(m);gaps.push(m)}
const mote=ctx.glowPoints(900,.05);mote.frustumCulled=false;scene.add(mote);for(let i=0;i<900;i++){mote.userData.pos.set([(rnd()-.5)*22,(rnd()-.5)*22,8-rnd()*34],i*3);const b=.2+rnd()*.5;mote.userData.col.set([b*.3,b*.7,b*1.2],i*3)}
// ---- amber beaker with sinking solid ----
const sfA=tumbler(gBeak,2.1,4.3,0,C(.26,.09,.012),C(1.0,.5,.1));{const tb=table.clone();tb.position.y=-4.64;gBeak.add(tb)}
const waxM=new THREE.MeshPhysicalMaterial({color:0xffb84a,roughness:.4,clearcoat:.7,emissive:0x7a3000,emissiveIntensity:.6,flatShading:true});
const wax=[[7.0,-.75,.2,.62,0],[7.55,.8,-.1,.68,0],[8.1,-.1,.75,.6,0],[8.62,.05,-.1,.74,1]].map(a=>{const m=new THREE.Mesh(new THREE.DodecahedronGeometry(a[3],0),waxM);m.renderOrder=2.5;gBeak.add(m);return{m,a}});
const silt=ctx.glowPoints(600,.06),slv=[];silt.frustumCulled=false;gBeak.add(silt);for(let i=0;i<600;i++){slv.push([rnd()*6.283,Math.sqrt(rnd())*1.75,rnd(),.3+rnd()]);const b=.2+rnd()*.45;silt.userData.col.set([b*1.2,b*.65,b*.2],i*3)}
// ---- expansion tube: 8 units of water freeze into 8.72 units of ice ----
const TH=8;{const lg=new THREE.CylinderGeometry(1.32,1.32,13,64,1,true);const a=new THREE.Mesh(lg,shell(C(.05,.09,.14),.05,C(.5,.7,.95),2.6,THREE.BackSide)),b=new THREE.Mesh(lg,shell(C(.05,.09,.14),.03,C(.6,.8,1.05),2.8,THREE.FrontSide));a.position.y=b.position.y=-1.5-4;a.renderOrder=1;b.renderOrder=6;gTube.add(a,b)}
const colG=new THREE.CylinderGeometry(1.25,1.25,1,64,1);colG.translate(0,.5,0);
const tw=new THREE.Mesh(colG,shell(C(.03,.2,.4),.75,C(.25,.65,1),2,THREE.FrontSide));tw.renderOrder=2;gTube.add(tw);
const tiG=new THREE.CylinderGeometry(1.25,1.25,1,64,40);tiG.translate(0,.5,0);const tiM=iceM(THREE.FrontSide,1,.75);tiM.fragmentShader=tiM.fragmentShader.replace('void main(){','void main(){vec3 P=vec3(P.x,P.y*8.7,P.z)*1.5;').replace('vec4(c,','vec4(min(c,vec3(1.))*.72,');const ti=new THREE.Mesh(tiG,tiM);ti.renderOrder=3;gTube.add(ti);
const mark=new THREE.Mesh(new THREE.TorusGeometry(1.42,.035,10,96),ctx.glow(0xffd23c,1.5));mark.rotation.x=Math.PI/2;gTube.add(mark);
const exA=ctx.arrow(C(1.5,1.1,.2));gTube.add(exA);exA.scale.setScalar(1.5);
const frost=ctx.glowPoints(900,.07),fv=[];frost.frustumCulled=false;gTube.add(frost);for(let i=0;i<900;i++){fv.push([rnd()*6.283,1.25+rnd()*.35,rnd(),rnd()]);const b=.4+rnd()*.7;frost.userData.col.set([b*.6,b*.95,b*1.25],i*3)}
// ---- cutaway water: surface at y=0 plus a front face at z=4 ----
const seaS=new THREE.Mesh(new THREE.PlaneGeometry(90,44,150,90).rotateX(-Math.PI/2).translate(0,0,-18),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:T,amp:{value:1}},
 vertexShader:`uniform float t,amp;varying vec3 n;varying vec3 v;varying vec3 w;float H(vec2 p){return amp*(.09*sin(p.x*1.1+t*1.3)+.06*sin(p.y*1.7-t*1.1+p.x*.6)+.035*sin(p.x*3.1-t*2.3+p.y*2.));}
 void main(){vec3 p=position;float e=.05,y=H(p.xz);n=normalize(normalMatrix*vec3((y-H(p.xz+vec2(e,0.)))/e,1.,(y-H(p.xz+vec2(0.,e)))/e));p.y+=y;w=p;vec4 mv=modelViewMatrix*vec4(p,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:'varying vec3 n;varying vec3 v;varying vec3 w;void main(){vec3 nn=normalize(n);float f=pow(1.-abs(dot(nn,v)),3.);float s=pow(max(dot(nn,normalize(v+vec3(.2,.9,-1.2))),0.),40.);gl_FragColor=vec4(mix(vec3(.01,.08,.17),vec3(.1,.3,.48),f)+s*.6,.72);}'}));seaS.renderOrder=4;gSea.add(seaS);
const seaF=new THREE.Mesh(new THREE.PlaneGeometry(90,40,200,1).translate(0,-20,4),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:T,amp:{value:1},tint:{value:C(.02,.17,.33)}},
 vertexShader:`uniform float t,amp;varying vec3 w;float H(vec2 p){return amp*(.09*sin(p.x*1.1+t*1.3)+.06*sin(p.y*1.7-t*1.1+p.x*.6)+.035*sin(p.x*3.1-t*2.3+p.y*2.));}void main(){vec3 p=position;if(p.y>-1.)p.y+=H(p.xz);w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform float t;uniform vec3 tint;varying vec3 w;${NOISE}void main(){float d=-w.y;float ray=smoothstep(.5,.8,N(vec3(w.x*.9+d*.35,t*.25,1.)))*exp(-d*.35);float e=smoothstep(.07,0.,d);vec3 c=tint*(1.5*exp(-d*.22)+.25)+vec3(.12,.4,.6)*ray*.6+vec3(.5,.85,1.)*e;gl_FragColor=vec4(c,clamp(.4+d*.05+ray*.15+e,0.,.93));}`}));seaF.renderOrder=6;gSea.add(seaF);
// ---- iceberg: about a tenth of it above the water ----
{const g=new THREE.IcosahedronGeometry(1,9),p=g.attributes.position,col=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const r=1+.16*Math.sin(x*3.1+1)*Math.sin(y*3.7)+.1*Math.sin(z*6+x*4)+.06*Math.sin(y*11+z*7)+.04*Math.sin(x*17+y*13);
  const nar=y>0?1-.5*y:1-.35*y*y;x*=r*2.5*nar;z*=r*2.1*nar;y=y>0?y*r*2.15+Math.max(0,.5-Math.abs(x-.5))*y*1.1:y*r*3.6;y-=.55;p.setXYZ(i,x,y,z);const c=y>0?C(.6,.7,.8):C(.3,.72,.88);col.set([c.r,c.g,c.b],i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();gBerg.add(new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({vertexColors:true,flatShading:true,roughness:.35,clearcoat:.5,emissive:0x0a2a44,emissiveIntensity:.7})))}
const aur=new THREE.Mesh(new THREE.PlaneGeometry(130,34),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:T},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform float t;${NOISE}void main(){float x=u.x*14.;float b=.25+.2*N(vec3(x*.5,t*.12,2.))+.08*sin(x*.7+t*.3);float d=u.y-b;float c=step(0.,d)*exp(-d*4.5)*smoothstep(0.,.05,d)*(.35+.65*N(vec3(x*5.,t*.5,0.)));gl_FragColor=vec4(mix(vec3(.08,.75,.45),vec3(.35,.2,.8),clamp(d*2.2,0.,1.))*c*.6*smoothstep(0.,.15,u.x)*smoothstep(1.,.85,u.x),c);}`}));aur.position.set(0,17,-60);scene.add(aur);
// ---- winter lake ----
const BED=-4.6;{const g=new THREE.PlaneGeometry(40,16,120,40).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,.22*Math.sin(p.getX(i)*1.3+1)+.14*Math.sin(p.getX(i)*3.1+p.getZ(i)*2)+.1*Math.sin(p.getZ(i)*4));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x5a4a3a,roughness:1,flatShading:true}));m.position.set(0,BED,-3);gLake.add(m);
 for(let i=0;i<26;i++){const r=new THREE.Mesh(new THREE.IcosahedronGeometry(.15+rnd()*.35,1),new THREE.MeshStandardMaterial({color:0x55606c,roughness:.9,flatShading:true}));r.position.set((rnd()-.5)*12,BED+.15,3-rnd()*6);r.scale.y=.65;gLake.add(r)}
 const earthF=new THREE.Mesh(new THREE.PlaneGeometry(60,20),new THREE.MeshBasicMaterial({color:0x0d0a09}));earthF.position.set(0,BED-10.1,4.02);earthF.renderOrder=7;gLake.add(earthF);
 const snowM=new THREE.MeshStandardMaterial({color:0x6f82a0,roughness:.9}),bank=new THREE.Mesh(new THREE.SphereGeometry(1,64,24),snowM);bank.scale.set(34,1.5,6);bank.position.set(0,-.2,-16);gLake.add(bank);
 const tg=new THREE.ConeGeometry(1,1,9),tm=new THREE.MeshStandardMaterial({color:0x16382f,roughness:1,flatShading:true});for(let i=0;i<34;i++){const x=(rnd()-.5)*30,z=-14-rnd()*4,h=2+rnd()*2.2,t=new THREE.Group();for(let k=0;k<3;k++){const c=new THREE.Mesh(tg,tm);c.scale.set((.95-k*.24)*h*.3,h*.42,(.95-k*.24)*h*.3);c.position.y=h*(.25+k*.24);t.add(c);const s=new THREE.Mesh(tg,snowM);s.scale.set((.95-k*.24)*h*.17,h*.24,(.95-k*.24)*h*.17);s.position.y=h*(.345+k*.24);t.add(s)}t.position.set(x,.9,z);gLake.add(t)}}
const NW=1400,snow=ctx.glowPoints(NW,.11),swv=[];snow.frustumCulled=false;gLake.add(snow);for(let i=0;i<NW;i++){swv.push([(rnd()-.5)*22,rnd()*9,3.5-rnd()*16,.6+rnd()]);const b=.4+rnd()*.5;snow.userData.col.set([b*.85,b*.95,b*1.1],i*3)}
function fish(col){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:col,roughness:.4,emissive:col,emissiveIntensity:.35}),b=new THREE.Mesh(new THREE.SphereGeometry(.34,24,16),m);b.scale.set(1.45,.8,.45);g.add(b);
 const tl=new THREE.Group();tl.position.x=-.42;const c=new THREE.Mesh(new THREE.ConeGeometry(.27,.42,4),m);c.rotation.z=-Math.PI/2;c.scale.z=.2;c.position.x=-.16;tl.add(c);g.add(tl);const f=new THREE.Mesh(new THREE.ConeGeometry(.15,.3,4),m);f.position.set(-.05,.3,0);f.scale.z=.25;f.rotation.z=.5;g.add(f);
 [-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.SphereGeometry(.075,12,12),new THREE.MeshBasicMaterial({color:0xffffff}));w.position.set(.3,.07,s*.12);const e=new THREE.Mesh(new THREE.SphereGeometry(.042,10,10),new THREE.MeshBasicMaterial({color:0}));e.position.set(.32,.07,s*.175);g.add(w,e)});g.userData.tl=tl;gLake.add(g);return g}
const fs=[0xff7a1a,0xffa62b,0xff5a36,0xffc23c,0xff7a1a,0xff8f3a].map((c,i)=>({g:fish(c),x:rnd()*7,y:[-.7,-1.5,-2.2,-2.9,-3.5,-1.1][i],z:[2.4,1.2,2.8,1.8,2.2,.4][i],s:(.7+rnd()*.5)*(i%2?1:-1),r:.9+rnd()*.35}));
// rising bottom ice and floating sheet
const bigI=iceM(THREE.FrontSide,.9,.8);bigI.fragmentShader=bigI.fragmentShader.replace('vec4(c,','vec4(min(c,vec3(1.))*.68,');
const riseG=new THREE.BoxGeometry(24,1,9,1,1,1);riseG.translate(0,-.5,0);const rise=new THREE.Group();gLake.add(rise);
{const bx=new THREE.Mesh(new THREE.BoxGeometry(24,6,8.4).translate(0,-3,0),bigI);bx.renderOrder=3.2;rise.add(bx);for(let i=0;i<70;i++){const h=.35+rnd()*.75,s=new THREE.Mesh(new THREE.ConeGeometry(.12+rnd()*.2,h,5),bigI);s.position.set((rnd()-.5)*13,h*.42,4-rnd()*5);s.rotation.set((rnd()-.5)*.5,rnd()*6,(rnd()-.5)*.7);s.renderOrder=3.3;rise.add(s)}}rise.position.z=-.3;
const sheet=new THREE.Group();gLake.add(sheet);{const bx=new THREE.Mesh(new THREE.BoxGeometry(60,1,18).translate(0,-.5,-5),bigI);bx.renderOrder=6.5;sheet.add(bx);sheet.userData.b=bx;const sg=new THREE.PlaneGeometry(60,18,160,40).rotateX(-Math.PI/2),p=sg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,.12+.09*Math.sin(p.getX(i)*1.4)+.06*Math.sin(p.getX(i)*3.3+p.getZ(i)*2));sg.computeVertexNormals();const s=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({color:0x8da2c0,roughness:.95,side:THREE.DoubleSide}));s.position.z=-5;s.renderOrder=6.6;sheet.add(s)}
const slabs=[0,1,2,3,4].map(i=>{const s=ice(gLake,1);s.scale.set(1.3+rnd()*.7,.35,1.1);s.userData={x:-2.6+i*1.3,z:3.1-rnd()*1.2,d:rnd()*.5,r:rnd()*2-1};return s});
const warm=new THREE.PointLight(0xffa860,0,4.6,1.4);warm.position.set(0,BED+1.2,3);gLake.add(warm);
const school=(t,lo,hi,sp)=>fs.forEach((f,i)=>{const W=8,x=((f.x+t*f.s*sp)%W+W)%W-W/2,k=(-f.y-.7)/2.8;const y=hi+(lo-hi)*k+.12*Math.sin(t*1.5+i*2);f.g.position.set(x,y,f.z);f.g.scale.setScalar(f.r);f.g.rotation.set(0,(f.s>0?0:Math.PI)+Math.sin(t*5*sp+i)*.12,Math.cos(t*1.5+i*2)*.08);f.g.userData.tl.rotation.y=Math.sin(t*11*Math.min(sp,1.6)+i)*.6});
const fog=new THREE.Fog(0x061c3c,8,20);scene.fog=fog;bg.material.fog=false;starF.material.fog=false;bok.material.fog=false;snow.material.fog=false;
const show=(...g)=>groups.forEach(o=>o.visible=g.includes(o));
// timings below are absolute seconds from timing.json
return (t,shot,p)=>{
 T.value=t;fog.near=400;fog.far=900;scene.environmentIntensity=.35;camera.fov=42;camera.up.set(0,1,0);mote.visible=shot=='tease'||shot=='grid'||shot=='gap';mote.position.set(Math.sin(t*.4)*.5,t*.25%2,0);aur.visible=starF.visible=['cta','lake','fish'].includes(shot);key.color.set(0xe8f3ff);key.intensity=shot=='lake'||shot=='fish'?.8:shot=='cta'?1.1:2;gGlass.rotation.set(0,0,0);gGlass.position.set(0,0,0);c2.visible=c3.visible=shot=='exit';surfs.forEach(m=>{m.uniforms.hit.value=-9});
 if(shot=='hook'){show(gGlass);sky([.012,.016,.035],[.05,.03,.045],[.008,.008,.016]);bubbles(t);
  const HT=.46;let y;if(t<HT)y=2.9-3*Math.pow(t/HT,1.7);else{const d=t-HT;y=-.55+.45*Math.exp(-d*9)-2.6*Math.sin(Math.min(d*2.35,Math.PI)) *Math.exp(-d*.35)+(d>1.33?.3*Math.sin((d-1.33)*6)*Math.exp(-(d-1.33)*1.7):0)}
  c1.position.set(.1*Math.sin(t*1.3),y,.1);c1.rotation.set(.35+t*.9*Math.exp(-t*.5),.6+t*.5,.25+Math.sin(t*2.2)*.18);
  sf.material.uniforms.hit.value=HT;sf.material.uniforms.amp.value=.2;splash(t-HT,0,.05,.1);
  const q=eOut(cl(t/.6)),sh=t>HT?.16*Math.exp(-(t-HT)*5):0;camera.position.copy(lerpV(V(4,5.5,19),V(1.4,1.7,10.6),q)).add(V(-t*.35+Math.sin(t*70)*sh,-t*.15+Math.cos(t*57)*sh,-t*.45));ctx.look=V(0,-1.45,0);ctx.roll=(1-q)*.12}
 else if(shot=='tease'){show(gHero,gMol);fog.near=13;fog.far=30;key.intensity=1.3;scene.environmentIntensity=.2;sky([.004,.018,.05],[.01,.04,.09],[.003,.01,.03]);lattice(t,-1);gMol.position.set(0,0,-13);gMol.scale.setScalar(1.7);gapM.opacity=0;
  const q=eOut(cl(p/.45));gHero.position.set(0,.4,0);gHero.rotation.set(.12*Math.sin(t*1.4),-.9+1.5*p+(1-q)*4,.1*Math.sin(t*1.1));aura.scale.setScalar(1+.05*Math.sin(t*5));auraM.uniforms.k.value=.7;hr.forEach((r,i)=>{r.rotation.set(1.2+i*.5+t*.5,t*(.7+i*.3),0);r.scale.setScalar(eOut(cl((p-.15-i*.06)/.3))+.001)});
  camera.position.copy(lerpV(V(0,1,-3.5+34),V(0,.6,12.5-p*1.2),q));fog.near=camera.position.z+3;fog.far=camera.position.z+24;ctx.look=V(0,-.4,0);ctx.roll=(1-q)*.8}
 else if(shot=='sink'){show(gBeak);sky([.03,.012,.006],[.07,.03,.012],[.012,.006,.004]);sfA.material.uniforms.hit.value=t>8.72?8.72:t>8.2?8.2:t>7.65?7.65:7.1;sfA.material.uniforms.amp.value=.1;
  wax.forEach(({m,a},i)=>{const fall=a[4]?.62:.95,rest=[-3.72,-3.66,-3.74,-2.72][i];const d=t-a[0];m.visible=d>-.25;let y;if(d<.1)y=.1+Math.max(0,(.1-d))*9;else{const k=cl((d-.1)/fall);y=.1+(rest-.1)*(k*.35+k*k*.65);const e=d-.1-fall;if(e>0)y+=.16*Math.abs(Math.sin(e*9))*Math.exp(-e*5)}const k2=cl((d-.1)/fall);m.position.set(a[1]+.12*Math.sin(d*5)*(1-k2),y,a[2]);m.rotation.set(1.2+k2*2.6,k2*1.8+i,k2*1.4)});
  const sp=silt.userData.pos;for(let i=0;i<600;i++){const s=slv[i],q=(s[2]+t*.14*s[3])%1,kick=t>9.34?.5*Math.exp(-(t-9.34)*3):0;sp.set([Math.cos(s[0]+t*.5)*s[1],-.1-q*4.1+kick*s[3],Math.sin(s[0]+t*.5)*s[1]],i*3)}silt.userData.g.attributes.position.needsUpdate=true;
  const sh=t>9.34?.12*Math.exp(-(t-9.34)*6):0;camera.position.copy(lerpV(V(-3.4,2.6,13),V(1.2,-.8,11.3),ease(p))).add(V(Math.sin(t*70)*sh,Math.cos(t*60)*sh,0));ctx.look=lerpV(V(0,-1.9,0),V(0,-2.95,0),ease(p))}
 else if(shot=='grid'){show(gMol);fog.near=9.5;fog.far=17.5;key.intensity=1.3;scene.environmentIntensity=.2;sky([.004,.018,.05],[.008,.035,.08],[.003,.01,.03]);gMol.position.set(0,.8,0);gMol.scale.setScalar(1);lattice(t,(t-10.6)/1.7);bondM.opacity=.55+.35*Math.max(0,Math.sin((t-12.3)*7))*Math.exp(-(t-12.3)*.8)*(t>12.3?1:0);gapM.opacity=0;
  const q=ease(cl((t-10.2)/2.6));camera.position.copy(lerpV(V(8.5,4,9.5),V(.35,.8,12.6),q)).add(V(0,0,-1.6*cl((t-12.6)/1.5)));ctx.look=V(0,lerpV(V(0,-.4,0),V(0,0,0),q).y,lerpV(V(0,0,-3),V(0,0,0),q).z);ctx.roll=(1-q)*-.15}
 else if(shot=='gap'&&t<15.62){show(gMol);fog.near=2;fog.far=13;key.intensity=1.2;scene.environmentIntensity=.2;sky([.004,.018,.05],[.01,.045,.09],[.003,.01,.03]);gMol.position.set(0,0,0);gMol.scale.setScalar(1);lattice(t,9);bondM.opacity=.4;const u=cl((t-14.05)/1.57);gapM.opacity=.04+.16*ease(cl((t-14.5)/.5))*(.75+.25*Math.sin(t*14));
  camera.position.set(.5*Math.sin(t*1.5)*(1-u),.35*(1-u),9.2-7.4*u*u-1.2*u);ctx.look=V(0,-.35*(1-u),-14);ctx.roll=u*.5;camera.fov=46+u*16}
 else if(shot=='gap'){show(gTube);sky([.008,.02,.045],[.02,.045,.085],[.004,.01,.025]);const d=t-15.62,k=ease(cl((d-.15)/1.0)),h=TH*(1+.09*k);tw.scale.y=TH;ti.scale.y=h;tw.position.y=ti.position.y=-TH;tw.visible=k<.98;ti.visible=k>0;tiM.uniforms.op.value=.8*k;ti.material.opacity=k;ti.scale.x=ti.scale.z=1.002;
  mark.position.y=0;mark.scale.setScalar(1+.04*Math.sin(t*9));exA.position.set(.55,.03,1.55);exA.quaternion.identity();{const L=Math.max(.02,.72*k/1.5-.15);exA.userData.sh.scale.y=L;exA.userData.sh.position.y=L/2;exA.userData.hd.position.y=L+.15;exA.visible=k>.35}
  const fp=frost.userData.pos;for(let i=0;i<900;i++){const f=fv[i],q=(f[3]+t*.5)%1;fp.set([Math.cos(f[0]+t*.6)*(f[1]+q*.25),-4+f[2]*4.6+q*.4,Math.sin(f[0]+t*.6)*(f[1]+q*.25)],i*3)}frost.userData.g.attributes.position.needsUpdate=true;frost.material.opacity=.7*k;
  camera.position.set(-1.6+d*.9,1.35,8.8-d*.75);ctx.look=V(.15,-.35,0)}
 else if(shot=='cta'){show(gSea,gBerg);sky([.004,.01,.03],[.02,.06,.11],[.004,.02,.045]);seaS.material.uniforms.amp.value=seaF.material.uniforms.amp.value=1;seaF.material.uniforms.tint.value.setRGB(.02,.17,.33);
  gBerg.position.set(0,.1*Math.sin(t*1.4),-1);gBerg.rotation.set(0,.5+t*.09,.035*Math.sin(t*1.1));const a=-.1+p*.2;camera.position.set(Math.sin(a)*17,1.6,17.5-p*1.4);ctx.look=V(0,-1.75,0)}
 else if(shot=='lake'||shot=='fish'){show(gLake,gSea);sky([.012,.018,.05],[.1,.1,.17],[.004,.015,.03]);
  const sp=snow.userData.pos;for(let i=0;i<NW;i++){const s=swv[i];sp.set([s[0]+Math.sin(t*.8+i)*.4,.35+((s[1]-t*s[3]*1.3)%9+9)%9,s[2]],i*3)}snow.userData.g.attributes.position.needsUpdate=true;
  if(shot=='lake'){sheet.visible=false;rise.visible=t>24;const k=ease(cl((t-24.1)/1.55));const lev=BED-.7+k*3.75;rise.position.y=lev;seaS.material.uniforms.amp.value=seaF.material.uniforms.amp.value=1;seaF.material.uniforms.tint.value.setRGB(.02,.16+.02*(1-k),.32);warm.intensity=0;
   slabs.forEach(s=>{const u=s.userData,d=cl((t-23.45-u.d)/1.05);s.visible=t<25.3;s.position.set(u.x+.2*Math.sin(t*2+u.x),.02+(BED+.3)*d*d,u.z);s.rotation.set(u.r*d*.8,u.r,u.r*d*.7+Math.sin(t*2+u.x)*.05)});
   school(t,Math.max(-3.8,Math.min(-1.05,lev+.9)),-.6,.8+1.5*k);
   camera.position.copy(lerpV(V(-1.5,2.4,20),V(.6,.7,16.2),eOut(p)));ctx.look=lerpV(V(0,-1.4,0),V(0,-2.5,0),eOut(p))}
  else{slabs.forEach(s=>s.visible=false);rise.visible=false;sheet.visible=true;const k=eOut(cl((t-25.9)/1.4));sheet.position.y=.28;sheet.userData.b.scale.y=.12+.85*k;seaS.material.uniforms.amp.value=seaF.material.uniforms.amp.value=0;seaF.material.uniforms.tint.value.setRGB(.03,.2,.34);warm.intensity=16;school(t,-3.7,-1.5,.75);
   camera.position.copy(lerpV(V(1.4,3.4,17.5),V(-.5,-.9,13.2),ease(p)));ctx.look=lerpV(V(0,-.7,0),V(0,-2.75,0),ease(p))}}
 else { // exit: two glasses clink, then the camera dives into the drink and loops into the hook
  show(gGlass,gGlass2);sky([.012,.016,.035],[.05,.03,.045],[.008,.008,.016]);bubbles(t);const CT=31.07,d=t-CT,s=d<0?1-eIn(cl((t-30.1)/.97)):0,rb=d>0?eOut(cl(d/.9)):0,wob=d>0?.09*Math.sin(d*17)*Math.exp(-d*3):0;
  gGlass.position.x=-2.13-1.2*s-.1*rb+2.23*ease(cl((d-.5)/1));gGlass.rotation.z=-.1*s+wob*.6;gGlass2.position.set(2.13+3.2*s+.25*rb+2.23*ease(cl((d-.5)/1))+rb*.6,s*.5,0);gGlass2.rotation.z=.16*s-wob*.6;
  [[c1,-.45,.55,1.6,0],[c2,.95,-.35,1.25,2],[c3,-.35,-1.05,1.15,4]].forEach(([c,x,z,sc,ph])=>{c.position.set(x+wob*2,-.38*sc+.07*Math.sin(t*2.6+ph)+Math.abs(wob)*1.5,z);c.rotation.set(.2+.1*Math.sin(t*1.7+ph),ph+t*.3,.2+wob*2)});
  [[d1,-.5,.4,1.45,1],[d2,.75,-.4,1.25,3]].forEach(([c,x,z,sc,ph])=>{c.position.set(x-wob*2,-.38*sc+.07*Math.sin(t*2.4+ph)+Math.abs(wob)*1.5,z);c.rotation.set(.2,ph+t*.3,-.2+wob*2)});
  [sf,sg2].forEach(m=>{m.material.uniforms.hit.value=CT;m.material.uniforms.amp.value=.12});splash(d,-gGlass.position.x,1.1,0,.75);
  const q=eIn(cl((t-31.7)/2.0)),q2=ease(cl((t-31.4)/1.6)),sh=d>0?.13*Math.exp(-d*6):0;const gx=gGlass.position.x;
  camera.position.copy(lerpV(lerpV(V(0,2.6,19.5),V(gx*.3,5.2,10.5),q2),V(gx+.25,.75,1.3),q)).add(V(Math.sin(t*75)*sh,Math.cos(t*61)*sh,0));ctx.look=lerpV(V(0,-2.1,0),V(gx-.1,-.7,0),Math.max(q2*.7,q));camera.fov=42+26*q;ctx.roll=q*.5}
 camera.updateProjectionMatrix();
};}
