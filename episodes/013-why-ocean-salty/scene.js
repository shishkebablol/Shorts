// Why the ocean is salty. Each shot has its own group; gold = dissolved rock, white cubes = salt.
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,V,lerpV}=ctx;
ctx.bloom.strength=.55;ctx.bloom.threshold=.6;ctx.bloom.radius=.5;
const C=(r,g,b)=>new THREE.Color(r,g,b),G=()=>{const g=new THREE.Group();scene.add(g);return g};
const starF=ctx.stars(2500);
const gMt=G(),gSea=G(),gLat=G(),gRock=G(),gRiv=G(),gEv=G(),gCta=G(),gVent=G(),gCity=G(),gBal=G(),gWave=G();
const groups=[gMt,gSea,gLat,gRock,gRiv,gEv,gCta,gVent,gCity,gBal,gWave];
const T={value:0},O=new THREE.Object3D();
const NOISE=`float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float N(vec3 p){vec3 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),u.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),u.x),u.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),u.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),u.x),u.y),u.z);}
 float F(vec3 p){return N(p)*.55+N(p*2.1)*.28+N(p*4.3)*.17;}`;
const VS=`varying vec3 P;varying vec3 n;varying vec3 wn;varying vec3 v;varying float D;void main(){P=position;n=normalize(normalMatrix*normal);wn=normal;vec4 mv=modelViewMatrix*vec4(position,1.);D=-mv.z;v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
// JS value noise for terrain
const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,w=y-j;u=u*u*(3-2*u);w=w*w*(3-2*w);return (hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-w)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*w};
const ridge=(x,y)=>{let a=1,s=0,m=0;for(let k=0;k<5;k++){s+=a*(1-Math.abs(n2(x,y)*2-1));m+=a;a*=.5;x=x*2.03+7.1;y=y*2.03+3.7}return s/m};
// backdrop
const bg=new THREE.Mesh(new THREE.SphereGeometry(110,32,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:C(0,0,0)},b:{value:C(0,0,0)},c:{value:C(0,0,0)}},
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform vec3 a,b,c;void main(){gl_FragColor=vec4(d.y>0.?mix(b,a,smoothstep(0.,.45,d.y)):mix(b,c,smoothstep(0.,.4,-d.y)),1.);}'}));bg.renderOrder=-10;scene.add(bg);
const sky=(a,b,c)=>{const u=bg.material.uniforms;u.a.value.setRGB(...a);u.b.value.setRGB(...b);u.c.value.setRGB(...c)};
scene.add(new THREE.AmbientLight(0x31425f,1));const key=new THREE.DirectionalLight(0xffe2bd,2.4);key.position.set(-5,6,5);scene.add(key);
// rock shader: lit stone with gold veins and an optional dissolve front
const rockM=(sc,o={})=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:T,k:{value:0},g:{value:0},sc:{value:sc},snow:{value:o.snow??99},fogc:{value:o.fog||C(0,0,0)},fr:{value:o.fr||V(900,1000,0)},sun:{value:o.sun||C(1.5,1.05,.7)},base:{value:o.base||C(.17,.14,.13)}},vertexShader:VS,
 fragmentShader:`varying vec3 P;varying vec3 n;varying vec3 wn;varying vec3 v;varying float D;uniform float t,k,g,sc,snow;uniform vec3 fogc,fr,sun,base;${NOISE}
 void main(){float a=F(P*sc),b=F(P*sc*3.3+4.);float th=a*.75+(4.6-P.y)*.12;float d=th-k;if(k>0.&&d<0.)discard;
 vec3 w=normalize(wn+(b-.5)*.9);float l=max(dot(w,normalize(vec3(-.7,.65,.45))),0.),r=max(dot(w,normalize(vec3(.9,.25,-.1))),0.);
 vec3 c=mix(base*.6,base*1.7,b);c=mix(c,vec3(.75,.82,.95),smoothstep(snow,snow+.7,P.y+(b-.5)*1.6)*smoothstep(.25,.6,wn.y));
 c=c*(sun*l*1.5+vec3(.1,.22,.42)*r*1.6+vec3(.09,.11,.17));
 float vein=pow(1.-abs(F(P*sc*1.4+9.)*2.-1.),34.);c+=vec3(1.3,.5,.06)*vein*g*(.7+.3*sin(t*5.+P.x*3.));
 if(k>0.)c+=vec3(2.2,.95,.18)*smoothstep(.07,0.,d);
 gl_FragColor=vec4(mix(c,fogc,smoothstep(fr.x,fr.y,D)),1.);}`});
// ---- cutaway sea: surface at y=0, front face at z=4 ----
const WH=`float H(vec2 p){return amp*(.1*sin(p.x*1.1+t*1.5)+.07*sin(p.y*1.7-t*1.3+p.x*.6)+.035*sin(p.x*3.1-t*2.3+p.y*2.));}`;
const seaS=new THREE.Mesh(new THREE.PlaneGeometry(110,70,170,120).rotateX(-Math.PI/2).translate(0,0,-31),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:T,amp:{value:1},hz:{value:C(.1,.3,.48)},gl:{value:C(.6,.6,.6)},gx:{value:0}},
 vertexShader:`uniform float t,amp;varying vec3 n;varying vec3 v;varying vec3 w;${WH}void main(){vec3 p=position;float e=.05,y=H(p.xz);n=normalize(normalMatrix*vec3((y-H(p.xz+vec2(e,0.)))/e,1.,(y-H(p.xz+vec2(0.,e)))/e));p.y+=y;w=p;vec4 mv=modelViewMatrix*vec4(p,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec3 n;varying vec3 v;varying vec3 w;uniform vec3 hz,gl;uniform float gx,t;${NOISE}void main(){vec3 nn=normalize(n);float f=pow(1.-abs(dot(nn,v)),3.);float path=exp(-pow((w.x-gx)/(1.2+abs(w.z-4.)*.09),2.))*smoothstep(.5,.75,N(vec3(w.x*2.2,w.z*3.5+t*1.2,t*.8)));gl_FragColor=vec4(mix(vec3(.01,.07,.15),hz,f)+gl*path,.8);}`}));seaS.renderOrder=4;gSea.add(seaS);
const seaF=new THREE.Mesh(new THREE.PlaneGeometry(110,40,240,1).translate(0,-20,4),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:T,amp:{value:1},tint:{value:C(.02,.17,.33)}},
 vertexShader:`uniform float t,amp;varying vec3 w;${WH}void main(){vec3 p=position;if(p.y>-1.)p.y+=H(p.xz);w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform float t;uniform vec3 tint;varying vec3 w;${NOISE}void main(){float d=-w.y;float ray=smoothstep(.45,.8,N(vec3(w.x*.9+d*.35,t*.3,1.)))*exp(-d*.3);float e=smoothstep(.08,0.,d);vec3 c=tint*(1.5*exp(-d*.22)+.25)+vec3(.12,.4,.6)*ray*.6+vec3(.3,.55,.7)*e;gl_FragColor=vec4(c,clamp(.32+d*.05+ray*.15+e,0.,.9));}`}));seaF.renderOrder=6;gSea.add(seaF);
// ---- hook mountain ----
const mH=(x,z)=>{const r=Math.hypot(x,z*1.1);return Math.max(0,1-r/5.2)**1.25*(4.4+2.6*(ridge(x*.42+3,z*.42+1)-.6))+(ridge(x*.8,z*.8)-.6)*.9*cl(1.2-r/5.5)-.9*cl(r/4)};
const mM=rockM(1.05,{snow:3});{const g=new THREE.PlaneGeometry(11,7.8,220,150).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,mH(p.getX(i),p.getZ(i)));g.computeVertexNormals();gMt.add(new THREE.Mesh(g,mM))}
const NM=9000,mp=ctx.glowPoints(NM,.085),mv=[];mp.frustumCulled=false;mp.renderOrder=7;gMt.add(mp);for(let i=0;i<NM;i++){let x,z,y;do{x=(rnd()-.5)*8;z=(rnd()-.5)*6;y=mH(x,z)}while(y<.1);mv.push([x,y,z,rnd()*2.2+(4.6-y)*.12,rnd()*6.28,.6+rnd()]);const b=.35+rnd()*.8;mp.userData.col.set(rnd()<.75?[b*1.5,b*.75,b*.16]:[b,b,b*1.05],i*3)}
const mtn=tt=>{const p=mp.userData.pos;for(let i=0;i<NM;i++){const m=mv[i],d=tt-m[3];if(d<0){p.set([0,-99,0],i*3);continue}
 const f=Math.min(1,d*1.1),yd=m[1]-3.2*d*d,un=yd<0;const y=un?-Math.sqrt(-yd)*.95*m[5]:yd;p.set([m[0]+Math.sin(m[4])*d*.5+(un?.35*Math.sin(tt*2+m[4]):0),y,m[2]+f*1.2+Math.cos(m[4])*d*.4],i*3)}mp.userData.g.attributes.position.needsUpdate=true};
// ---- salt cubes (instanced) ----
const saltM=new THREE.MeshPhysicalMaterial({color:0xdfe9f5,roughness:.18,clearcoat:.8,emissive:0x8fb4e0,emissiveIntensity:.35,flatShading:true}),cubeG=new THREE.BoxGeometry(1,1,1);
const cubes=(par,n,fn)=>{const m=new THREE.InstancedMesh(cubeG,saltM,n);m.frustumCulled=false;par.add(m);const d=Array.from({length:n},(_,i)=>fn(i));return{m,d,upd(f){d.forEach((c,i)=>{f(c,O,i);O.updateMatrix();m.setMatrixAt(i,O.matrix)});m.instanceMatrix.needsUpdate=true}}};
const R3=()=>[rnd()*6.28,rnd()*6.28,rnd()*6.28];
// ---- NaCl lattice ----
const LN=6,LS=1.02,ats=[];for(let x=0;x<LN;x++)for(let y=0;y<LN;y++)for(let z=0;z<LN;z++)ats.push({p:V(x-(LN-1)/2,y-(LN-1)/2,z-(LN-1)/2).multiplyScalar(LS),c:(x+y+z)%2,j:V(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(5+rnd()*9)});
const clM=new THREE.MeshPhysicalMaterial({color:0x19b8a2,roughness:.25,clearcoat:.8,emissive:0x04584e,emissiveIntensity:.8}),naM=new THREE.MeshPhysicalMaterial({color:0xffa01e,roughness:.25,clearcoat:.8,emissive:0xb04a00,emissiveIntensity:.8});
const la=[0,1].map(c=>{const a=ats.filter(q=>q.c==c),m=new THREE.InstancedMesh(new THREE.SphereGeometry(c?.52:.36,28,20),c?clM:naM,a.length);m.frustumCulled=false;gLat.add(m);return{a,m}});
const drift=cubes(scene,150,()=>[(rnd()-.5)*22,(rnd()-.5)*24,-3-rnd()*22,.12+rnd()*.35,R3()]);
const mote=ctx.glowPoints(1200,.07);mote.frustumCulled=false;scene.add(mote);for(let i=0;i<1200;i++){mote.userData.pos.set([(rnd()-.5)*24,(rnd()-.5)*24,9-rnd()*30],i*3);const b=.2+rnd()*.6;mote.userData.col.set(rnd()<.5?[b*.3,b*.8,b*1.2]:[b*1.3,b*.7,b*.2],i*3)}
// light shafts for underwater shots
const shaft=new THREE.Mesh(new THREE.PlaneGeometry(60,40),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:T,k:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform float t,k;${NOISE}void main(){float x=(u.x-.5)*60./(1.6-u.y);float a=smoothstep(.45,.85,N(vec3(x*.35,t*.25,3.)))*pow(u.y,2.2);gl_FragColor=vec4(vec3(.1,.42,.6)*a*k,a);}`}));shaft.position.set(0,2,-24);scene.add(shaft);
// ---- rain on rock ----
const rkM=rockM(.8,{base:C(.15,.15,.17),sun:C(.75,.85,1.1)});const rkH=(x,z)=>-.5-(x*x*.09+z*z*.07)+1.5*(ridge(x*.35+5,z*.35+2)-.6)+.35*(ridge(x*1.3,z*1.3)-.6);
{const g=new THREE.PlaneGeometry(16,12,200,150).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,rkH(p.getX(i),p.getZ(i)));g.computeVertexNormals();gRock.add(new THREE.Mesh(g,rkM))}
const dropM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`varying vec3 n;varying vec3 v;void main(){vec4 q=vec4(position,1.);mat3 nm=normalMatrix;
 #ifdef USE_INSTANCING
 q=instanceMatrix*q;nm=normalMatrix*mat3(instanceMatrix);
 #endif
 n=normalize(nm*normal);vec4 mv=modelViewMatrix*q;v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:'varying vec3 n;varying vec3 v;void main(){vec3 k=normalize(n);float f=pow(1.-abs(dot(k,v)),1.8);float s=pow(max(dot(k,normalize(v+vec3(-.6,.6,.2))),0.),40.);gl_FragColor=vec4(vec3(.06,.28,.5)+vec3(.35,.8,1.1)*f+s*1.5,clamp(.35+f*.7+s,0.,1.));}'});
const dG=new THREE.SphereGeometry(1,20,16);const RN=190,rain=new THREE.InstancedMesh(dG,dropM,RN);rain.frustumCulled=false;gRock.add(rain);const rd=Array.from({length:RN},()=>[(rnd()-.5)*9,(rnd()-.5)*8,rnd(),.8+rnd()*.6]);
const dp=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI;dp.push(new THREE.Vector2(Math.sin(a)*(1-.45*Math.max(0,-Math.cos(a)*-1))*1,-Math.cos(a)*(Math.cos(a)<0?1.7:1)))}
const hero=new THREE.Mesh(new THREE.LatheGeometry(dp,40),dropM);gRock.add(hero);
const HS=36,PP=70,spl=ctx.glowPoints(HS*PP,.075),sv=[];spl.frustumCulled=false;gRock.add(spl);const hits=Array.from({length:HS},(_,i)=>[(rnd()-.5)*6,(rnd()-.5)*4.5,rnd(),.75+rnd()*.5]);
for(let i=0;i<HS*PP;i++){sv.push([rnd()*6.28,.25+rnd()*1.2,.6+rnd()*2.8]);const b=.4+rnd()*.7;spl.userData.col.set(rnd()<.6?[b*1.6,b*.75,b*.12]:[b*.4,b*.85,b*1.2],i*3)}
const NB=2200,burst=ctx.glowPoints(NB,.1),bv=[];burst.frustumCulled=false;gRock.add(burst);for(let i=0;i<NB;i++){bv.push([rnd()*6.28,.3+rnd()*2.6,1+rnd()*5.2]);const b=.5+rnd()*.8;burst.userData.col.set(rnd()<.65?[b*1.6,b*.75,b*.12]:[b*.4,b*.85,b*1.2],i*3)}
// ---- river valley running to the sea (+z is downstream) ----
const rx=z=>2.6*Math.sin(z*.2)+1.2*Math.sin(z*.11+1),SEAZ=26,ry=z=>.05+Math.max(0,SEAZ-z)*.075;
const RF=C(.42,.2,.12),rvM=rockM(.55,{fog:RF,fr:V(16,62,0),snow:6.4,base:C(.13,.15,.11)});
{const g=new THREE.PlaneGeometry(64,84,260,300).rotateX(-Math.PI/2).translate(0,0,-10),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.abs(x-rx(z)),s=cl((d-1.6)/10),fade=cl((SEAZ+3-z)/16);p.setY(i,ry(z)-.55+cl(d/1.1)**2*.75+s*s*(3-2*s)*(3+8.5*ridge(x*.13+2,z*.13))*fade+.45*(ridge(x*.7,z*.7)-.5)*cl(d-1)-cl((z-SEAZ)/4)*1.6)}g.computeVertexNormals();gRiv.add(new THREE.Mesh(g,rvM))}
{const L=300,ps=[],ix=[];for(let i=0;i<=L;i++){const z=-52+i/L*(SEAZ+56),w=1.05+cl((z-12)/14)*1.6;ps.push(rx(z)-w,ry(z),z,rx(z)+w,ry(z),z);if(i<L){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setIndex(ix);
 const wm=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:T,fogc:{value:RF}},vertexShader:'varying vec3 P;varying float D;void main(){P=position;vec4 mv=modelViewMatrix*vec4(position,1.);D=-mv.z;gl_Position=projectionMatrix*mv;}',fragmentShader:`varying vec3 P;varying float D;uniform float t;uniform vec3 fogc;${NOISE}void main(){float a=F(vec3(P.x*2.,P.z*1.1-t*5.,t*.5));vec3 c=mix(vec3(.01,.1,.2),vec3(.08,.4,.62),smoothstep(.35,.7,a))+vec3(1.,.6,.3)*smoothstep(.68,.8,a);gl_FragColor=vec4(mix(c,fogc,smoothstep(20.,70.,D)),1.);}`});
 gRiv.add(new THREE.Mesh(g,wm));const s=new THREE.Mesh(new THREE.PlaneGeometry(240,90).rotateX(-Math.PI/2).translate(0,.02,SEAZ+44),wm);gRiv.add(s)}
const sunD=(par,x,y,z,r)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,64),ctx.glow(0xffb45a,2.2));m.position.set(x,y,z);par.add(m);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:ctx.spr,color:C(.9,.38,.1),transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false}));h.scale.setScalar(r*6);h.position.set(x,y,z+.1);par.add(h);return m};
sunD(gRiv,0,7.5,88,5).rotation.y=Math.PI;
const NR=8000,rp=ctx.glowPoints(NR,.12),rv=[];rp.frustumCulled=false;gRiv.add(rp);for(let i=0;i<NR;i++){rv.push([rnd()*80,(rnd()-.5)*2,.7+rnd()*.7,rnd()*6.28]);const b=.35+rnd()*.7;rp.userData.col.set(rnd()<.8?[b*1.6,b*.75,b*.14]:[b,b,b],i*3)}
// ---- evaporation ----
sunD(gEv,0,5.4,-30,3.1);
const NV=7000,vp=ctx.glowPoints(NV,.13),vv=[];vp.frustumCulled=false;vp.renderOrder=8;gEv.add(vp);for(let i=0;i<NV;i++){vv.push([(rnd()-.5)*11,3.6-rnd()*9,rnd(),.6+rnd()*.7,rnd()*6.28]);const b=.12+rnd()*.3;vp.userData.col.set([b*.45,b*.95,b*1.35],i*3)}
const evC=cubes(gEv,230,()=>[(rnd()-.5)*9,-.5-rnd()*5.2,3.6-rnd()*4,.09+rnd()*.17,R3(),rnd()*6.28]);
// ---- cta: salt island that stays put ----
const isl=cubes(gCta,70,i=>{const a=rnd()*6.28,r=Math.sqrt(rnd())*2.1,s=.45+rnd()*.75*(1.2-r/2.4);return[Math.cos(a)*r,(1-r/2.3)*2.1*rnd()-.1,Math.sin(a)*r*.8,s,[rnd()*.5,rnd()*6.28,rnd()*.5]]});sunD(gCta,-3.2,3.4,-40,2.6);
const NC=1500,cv=ctx.glowPoints(NC,.09),cvv=[];cv.frustumCulled=false;gCta.add(cv);for(let i=0;i<NC;i++){cvv.push([(rnd()-.5)*16,2-rnd()*12,rnd(),.5+rnd()]);const b=.1+rnd()*.3;cv.userData.col.set([b*.6,b*.9,b*1.3],i*3)}
// ---- hydrothermal vents ----
const vnM=rockM(1.1,{base:C(.12,.1,.1),sun:C(.35,.6,.8)});
{const g=new THREE.PlaneGeometry(30,20,160,110).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,-3.4+1.6*(ridge(p.getX(i)*.3,p.getZ(i)*.3+8)-.5));g.computeVertexNormals();gVent.add(new THREE.Mesh(g,vnM))}
const chs=[[0,0,3.3,.85],[-2.3,-1.8,2.3,.65],[2.2,-1.3,1.8,.6]];chs.forEach(([x,z,H,r],k)=>{const pr=[];for(let i=0;i<=30;i++){const u=i/30;pr.push(new THREE.Vector2(r*(1.35-.9*u+.13*Math.sin(u*19+k)),u*H))}pr.push(new THREE.Vector2(r*.28,H-.12));const g=new THREE.LatheGeometry(pr,48),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),q=1+.28*(n2(a*2.2+9+k,p.getY(i)*2.4)-.5)*2*Math.abs(Math.sin(a/2));p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q)}g.computeVertexNormals();const m=new THREE.Mesh(g,vnM);m.position.set(x,-3.3,z);gVent.add(m);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(r*.4,.06,10,40),ctx.glow(0xff6a14,2.2));ring.rotation.x=Math.PI/2;ring.position.set(x,-3.3+H,z);gVent.add(ring);const l=new THREE.PointLight(0xff7722,9,6);l.position.set(x,-2.6+H,z);gVent.add(l)});
const NP=11000,pl=ctx.glowPoints(NP,.17),pv=[];pl.frustumCulled=false;gVent.add(pl);for(let i=0;i<NP;i++)pv.push([rnd()<.5?0:rnd()<.5?1:2,rnd(),rnd()*6.28,Math.sqrt(rnd()),.7+rnd()*.5,rnd()]);
{const N=70,tg=new THREE.CylinderGeometry(.045,.055,1,8).translate(0,.5,0),a=new THREE.InstancedMesh(tg,ctx.mat(0xcfc6b8),N),b=new THREE.InstancedMesh(new THREE.SphereGeometry(.085,10,8),new THREE.MeshStandardMaterial({color:0xff2a2a,emissive:0xaa0a0a}),N);for(let i=0;i<N;i++){const s=rnd()<.5?-1:1,x=s*(1.25+rnd()*1.3),z=.9+rnd()*1.3,h=.4+rnd()*.7,rz=(rnd()-.5)*.5;O.position.set(x,-3.2,z);O.rotation.set(0,0,rz);O.scale.set(.7,h*.7,.7);O.updateMatrix();a.setMatrixAt(i,O.matrix);O.position.set(x-Math.sin(rz)*h*.7,-3.2+Math.cos(rz)*h*.7,z);O.scale.set(.6,1.6,.6);O.updateMatrix();b.setMatrixAt(i,O.matrix)}gVent.add(a,b)}
// ---- city and rising salt ----
const winT=(c,r)=>{const cv=document.createElement('canvas');cv.width=c*8;cv.height=r*8;const g=cv.getContext('2d');g.fillStyle='#05070c';g.fillRect(0,0,c*8,r*8);for(let i=0;i<c;i++)for(let j=0;j<r;j++){if(rnd()<.3)continue;g.fillStyle=rnd()<.75?`rgba(255,${180+rnd()*50|0},110,${.5+rnd()*.5})`:'rgba(140,200,255,.8)';g.fillRect(i*8+1.5,j*8+2,5,4)}const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t};
const TH=7.6,tower=new THREE.Mesh(new THREE.BoxGeometry(1.7,TH,1.7).translate(0,TH/2,0),new THREE.MeshStandardMaterial({color:0x2a3a58,roughness:.4,emissive:0xffffff,emissiveIntensity:1.15,emissiveMap:winT(9,40)}));tower.position.z=1.2;gCity.add(tower);
{const c=new THREE.Mesh(new THREE.BoxGeometry(1.85,.1,1.85),ctx.glow(0x5fd0ff,1.4));c.position.set(0,TH,1.2);gCity.add(c);const ts=[winT(7,20),winT(6,26),winT(9,14)];for(let i=0;i<64;i++){const x=(rnd()-.5)*17,z=1.5-rnd()*13,h=1.2+rnd()*rnd()*5;if(Math.abs(x)<1.7&&z>-1.2)continue;const m=new THREE.Mesh(new THREE.BoxGeometry(.9+rnd()*.6,h,.9+rnd()*.6).translate(0,h/2,0),new THREE.MeshStandardMaterial({color:0x1b2740,roughness:.5,emissive:0xffffff,emissiveIntensity:.6,emissiveMap:ts[i%3]}));m.position.set(x,0,z);gCity.add(m)}
 const f=new THREE.Mesh(new THREE.PlaneGeometry(80,60).rotateX(-Math.PI/2),ctx.mat(0x0b0f18));f.position.z=-10;gCity.add(f)}
const sf=`float sp(vec2 q,float t){vec2 i=floor(q);float a=h(vec3(i,1.));vec2 f=fract(q)-.5;return step(.86,a)*smoothstep(.3,0.,length(f))*(.5+.5*sin(t*4.+a*90.));}`;
const sTop=new THREE.Mesh(new THREE.PlaneGeometry(40,26,200,120).rotateX(-Math.PI/2).translate(0,0,-9.5),new THREE.ShaderMaterial({uniforms:{t:T,lv:{value:0}},side:THREE.DoubleSide,vertexShader:`varying vec3 P;varying vec3 nn;${NOISE}float Q(vec2 p){return .55*F(vec3(p*.7,2.))+.12*N(vec3(p*3.,1.));}void main(){vec3 p=position;float y=Q(p.xz),e=.06;nn=normalize(vec3(y-Q(p.xz+vec2(e,0.)),e,y-Q(p.xz+vec2(0.,e))));p.y+=y-.3;P=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 P;varying vec3 nn;uniform float t;${NOISE}${sf}void main(){float l=max(dot(normalize(nn),normalize(vec3(-.6,.6,.3))),0.);vec3 c=mix(vec3(.12,.2,.36),vec3(.72,.78,.86),l)+sp(P.xz*7.,t)*1.2;gl_FragColor=vec4(mix(c,vec3(.03,.05,.1),smoothstep(-4.,-22.,P.z)),1.);}`}));gCity.add(sTop);
const sFr=new THREE.Mesh(new THREE.PlaneGeometry(40,1,200,1).translate(0,-.5,0),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:T,lv:{value:1}},vertexShader:`uniform float lv;varying vec3 P;${NOISE}float Q(vec2 p){return .55*F(vec3(p*.7,2.))+.12*N(vec3(p*3.,1.));}void main(){vec3 p=position;p.y=p.y>-.5?lv+Q(vec2(p.x,3.5))-.3:0.;p.z=3.5;P=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 P;uniform float t,lv;${NOISE}${sf}void main(){float a=F(P*vec3(1.4,3.,1.));float e=smoothstep(.35,0.,lv-P.y);gl_FragColor=vec4(mix(vec3(.2,.32,.5),vec3(.62,.72,.85),a)*.8+e*.25+sp(P.xy*8.,t)*1.1,.42+a*.2);}`}));sFr.renderOrder=5;gCity.add(sFr);
const NF=4500,fl=ctx.glowPoints(NF,.075),fv=[];fl.frustumCulled=false;fl.renderOrder=8;gCity.add(fl);for(let i=0;i<NF;i++){fv.push([(rnd()-.5)*12,rnd(),5-rnd()*10,.8+rnd()*.6]);const b=.4+rnd()*.7;fl.userData.col.set([b,b,b*1.1],i*3)}
const rul=new THREE.Group();gCity.add(rul);{const m=ctx.glow(0xffc23c,1.5);const b=new THREE.Mesh(new THREE.BoxGeometry(.05,TH,.05),m);b.position.y=TH/2;rul.add(b);for(let i=0;i<=40;i++){const k=new THREE.Mesh(new THREE.BoxGeometry(i%10?.16:.42,.035,.05),m);k.position.set(i%10?.08:.21,i*TH/40,0);rul.add(k)}rul.position.set(1.35,0,3.7)}
// ---- balance: river in, seafloor out ----
const FL=-3.3;{const g=new THREE.PlaneGeometry(40,14,200,60).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,FL+.25*Math.sin(p.getX(i)*.9)+.1*Math.sin(p.getX(i)*2.7+p.getZ(i)*2));g.computeVertexNormals();const m=new THREE.Mesh(g,ctx.mat(0x5b4a3c,{roughness:1}));m.position.z=-3;gBal.add(m)}
const strat=new THREE.Mesh(new THREE.PlaneGeometry(40,12,200,1).translate(0,-6,0),new THREE.ShaderMaterial({uniforms:{t:T,k:{value:0}},vertexShader:`varying vec2 q;void main(){vec3 p=position;float w=.25*sin(p.x*.9)+.1*sin(p.x*2.7+14.);q=vec2(p.x,-p.y);p.y+=w+${FL.toFixed(2)};gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec2 q;uniform float t,k;${NOISE}void main(){float d=q.y+.12*N(vec3(q.x*.7,q.y,1.));float b=fract(d*1.7-t*.12);float s=smoothstep(.62,.7,b)*smoothstep(.98,.9,b);float gr=step(.62,N(vec3(q.x*14.,d*14.-t*1.,2.)));vec3 c=mix(vec3(.1,.065,.05),vec3(.2,.13,.09),N(vec3(q.x*2.,d*9.,0.)));c+=s*(vec3(.75,.62,.42)*.45+gr*vec3(1.1,.85,.5)*k)*exp(-d*.25);gl_FragColor=vec4(c,1.);}`}));strat.position.z=4.05;strat.renderOrder=7;gBal.add(strat);
const cliff=new THREE.Mesh(new THREE.BoxGeometry(8,8,9,40,40,40),rockM(.8,{base:C(.2,.15,.1)}));{const p=cliff.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i);if(p.getX(i)>3.9)p.setX(i,4+.5*(ridge(y*.6,z*.6)-.5)-(y+4)*-.05-Math.max(0,-y)*.12)}cliff.geometry.computeVertexNormals()}cliff.position.set(-7.2,-3.45,-.4);gBal.add(cliff);
const NI=8000,ip=ctx.glowPoints(NI,.085),iv=[];ip.frustumCulled=false;ip.renderOrder=8;gBal.add(ip);for(let i=0;i<NI;i++){iv.push([rnd(),rnd(),rnd(),rnd()*6.28,.8+rnd()*.4]);const b=.3+rnd()*.8;ip.userData.col.set(rnd()<.6?[b*1.5,b*.75,b*.18]:[b,b,b*1.05],i*3)}
const bc=cubes(gBal,110,()=>[(rnd()-.5)*10,rnd(),3.7-rnd()*3,.09+rnd()*.15,R3(),.7+rnd()*.5]);
const aI=ctx.arrow(C(1.6,.85,.12)),aO=ctx.arrow(C(.35,1.2,1.7));[aI,aO].forEach(a=>{gBal.add(a);a.scale.setScalar(1.7);a.traverse(o=>{o.renderOrder=9;if(o.material){o.material.depthTest=false;o.material.transparent=true}})});
// ---- breaking wave ----
const wc=new THREE.CatmullRomCurve3([[-22,0],[-12,.5],[-7,1.7],[-3.5,3.5],[-1.2,4.7],[.6,5.1],[2,4.7],[2.8,3.8],[2.9,3.2],[2.3,3.7],[1.2,4],[0,3.5],[-.8,2.4],[-.7,1.2],[.3,.4],[2.5,.05],[8,0],[30,0]].map(a=>V(0,a[1],a[0]))),WP=wc.getPoints(150);
{const nx=130,g=new THREE.PlaneGeometry(1,1,nx,150),p=g.attributes.position;for(let j=0;j<=150;j++)for(let i=0;i<=nx;i++){const x=(i/nx-.5)*44,k=.62+.38*Math.exp(-x*x*.012)+.05*Math.sin(x*1.3),q=WP[j];p.setXYZ(j*(nx+1)+i,x,q.y*k,q.z-Math.abs(x)*.16+.2*Math.sin(x*.9))}g.computeVertexNormals();
 const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:T},vertexShader:VS,fragmentShader:`varying vec3 P;varying vec3 n;varying vec3 v;uniform float t;${NOISE}void main(){vec3 k=normalize(n);if(!gl_FrontFacing)k=-k;float s1=F(vec3(P.x*1.3,P.y*2.2-t*2.6,P.z*.6));k=normalize(k+(s1-.5)*.5);float f=pow(1.-abs(dot(k,v)),2.);float hh=clamp(P.y/5.,0.,1.);
 vec3 c=mix(vec3(.01,.08,.16),vec3(.03,.48,.55),hh*hh)+vec3(.15,.45,.6)*f*.7+vec3(1.,.75,.5)*pow(max(dot(k,normalize(vec3(-.3,.7,.5))),0.),24.)*.7;float foam=smoothstep(.52,.68,F(vec3(P.x*2.5,P.y*3.-t*3.,P.z*2.)))*(smoothstep(3.5,4.8,P.y)+.35*smoothstep(1.,0.,P.y));c=mix(c,vec3(.85,.93,1.),clamp(foam,0.,1.));
 float g=smoothstep(.8,.9,N(vec3(P.x*7.,P.y*9.-t*5.,P.z*7.)));c+=vec3(1.5,.75,.15)*g*hh;gl_FragColor=vec4(c,1.);}`});gWave.add(new THREE.Mesh(g,m))}
const NW=3500,wf=ctx.glowPoints(NW,.13),wv=[];wf.frustumCulled=false;gWave.add(wf);for(let i=0;i<NW;i++){wv.push([(rnd()-.5)*22,rnd(),(rnd()-.5)*2,rnd()*2.5,.6+rnd()]);const b=.25+rnd()*.6;wf.userData.col.set([b*.8,b*.95,b*1.1],i*3)}
const wsun=sunD(scene,3,9,-60,5);const wsunH=scene.children[scene.children.length-1];
const NX=6000,rush=ctx.glowPoints(NX,.11),xv=[];rush.frustumCulled=false;scene.add(rush);for(let i=0;i<NX;i++){const a=rnd()*6.28,r=.5+rnd()*6;xv.push([a,r,rnd()*40]);const b=.35+rnd()*.8;rush.userData.col.set(rnd()<.6?[b*1.6,b*.75,b*.14]:[b*.6,b*.95,b*1.2],i*3)}
const rushC=cubes(scene,120,()=>[rnd()*6.28,1+rnd()*5,rnd()*40,.1+rnd()*.3,R3()]);

const show=(...g)=>groups.forEach(o=>o.visible=g.includes(o));
const S={};ctx.seg.forEach(s=>S[s.shot]=s);const up=o=>{o.userData.g.attributes.position.needsUpdate=true};
const HIT=S.rain.start+2.35;
return (t,shot,p)=>{
 T.value=t;const s=S[shot],d=t-s.start;camera.fov=42;camera.up.set(0,1,0);
 const uw=['tease','vents'].includes(shot);shaft.visible=uw;mote.visible=uw;drift.m.visible=shot=='tease';wsun.visible=wsunH.visible=false;rush.visible=rushC.m.visible=false;starF.visible=['cta','bury','balance'].includes(shot);
 key.intensity=2.4;key.color.set(0xffe2bd);gSea.position.y=0;seaS.material.uniforms.gl.value.setRGB(.5,.55,.6);seaS.material.uniforms.gx.value=0;seaS.material.uniforms.hz.value.setRGB(.1,.3,.48);seaF.material.uniforms.tint.value.setRGB(.02,.17,.33);
 if(uw){mote.position.set(Math.sin(t*.4)*.5,t*.35%2,0)}
 if(shot=='hook'){show(gMt,gSea);sky([.006,.015,.05],[.2,.07,.045],[.01,.03,.06]);seaS.material.uniforms.gl.value.setRGB(.25,.2,.18);seaS.material.uniforms.hz.value.setRGB(.17,.15,.2);
  mM.uniforms.k.value=.16+.72*cl((t-.2)/2.8);mM.uniforms.g.value=.8;mtn(t*1.5+.5);
  const q=eOut(cl(t/.75)),sh=.14*Math.exp(-Math.abs(t-.6)*6);camera.position.copy(lerpV(V(5,8,40),V(.6,2.6,21.5),q)).add(V(-t*.4+Math.sin(t*70)*sh,-t*.25+Math.cos(t*57)*sh,-t*.75));ctx.look=V(0,.2,0);ctx.roll=(1-q)*.14}
 else if(shot=='tease'){show(gLat);sky([.01,.09,.16],[.006,.045,.1],[.002,.01,.03]);shaft.material.uniforms.k.value=1;const k=eOut(cl(d/.85));
  la.forEach(({a,m})=>{a.forEach((q,i)=>{O.position.copy(q.p).addScaledVector(q.j,1-k);O.rotation.set(0,0,0);O.scale.setScalar(1+.05*Math.sin(t*6+i));O.updateMatrix();m.setMatrixAt(i,O.matrix)});m.instanceMatrix.needsUpdate=true});
  gLat.rotation.set(.45+.1*Math.sin(t),.5+d*.75,0);gLat.position.set(0,1,0);gLat.scale.setScalar(.6);drift.upd((c,o)=>{o.position.set(c[0],((c[1]-t*.8+12)%24+24)%24-12,c[2]);o.rotation.set(c[4][0]+t*.6,c[4][1]+t*.4,0);o.scale.setScalar(c[3])});
  camera.position.set(.8*Math.sin(d),.6,22-6*eOut(cl(d/1))-d*.9);ctx.look=V(0,-.3,0);ctx.roll=.06*Math.sin(d*2)}
 else if(shot=='rain'){show(gRock);sky([.012,.02,.045],[.05,.08,.13],[.01,.015,.03]);key.color.set(0xbfd4ff);rkM.uniforms.g.value=.25+1.3*ease(cl((t-HIT)/.6));
  rd.forEach((r,i)=>{const q=(r[2]+t*1.1*r[3])%1,y0=rkH(r[0],r[1]);O.position.set(r[0],y0+9*(1-q),r[1]);O.rotation.set(0,0,0);O.scale.set(.035,.3,.035);O.updateMatrix();rain.setMatrixAt(i,O.matrix)});rain.instanceMatrix.needsUpdate=true;
  const sp=spl.userData.pos;for(let k=0;k<HS;k++){const H=hits[k],e=((t*H[3]*1.1+H[2])%1)*.75,y0=rkH(H[0],H[1]);for(let j=0;j<PP;j++){const v=sv[k*PP+j];sp.set([H[0]+Math.cos(v[0])*v[1]*e,y0+v[2]*e-5.5*e*e,H[1]+Math.sin(v[0])*v[1]*e],(k*PP+j)*3)}}up(spl);
  const hy=rkH(0,1.2),e=t-HIT;hero.visible=e<0;const fallY=e<0?hy+.55+4.6*Math.pow(cl(-e/1.5),1.3)+Math.max(0,-e-1.5)*1.5:0;hero.position.set(0,fallY,1.2);const w=.05*Math.sin(t*14);hero.scale.set(.48*(1+w),.48*(1-w),.48*(1+w));
  burst.visible=e>0;if(e>0){const bp=burst.userData.pos,g=e*1.0;for(let i=0;i<NB;i++){const v=bv[i];bp.set([Math.cos(v[0])*(.2+v[1]*g),Math.max(hy-1.2,hy+v[2]*g-4*g*g),1.2+Math.sin(v[0])*(.2+v[1]*g)],i*3)}up(burst);burst.material.opacity=1-cl((e-.9)/.5)}
  const sh=e>0?.16*Math.exp(-e*6):0;camera.position.copy(lerpV(V(-2.6,4.2,12.5),V(1.1,2.1,9.2),ease(p))).add(V(Math.sin(t*70)*sh,Math.cos(t*60)*sh,0));ctx.look=lerpV(V(0,.7,0),V(0,.1,.5),ease(p))}
 else if(shot=='river'){show(gRiv);sky([.015,.04,.11],[.42,.17,.08],[.2,.1,.07]);rvM.uniforms.g.value=.12;const rq=rp.userData.pos;for(let i=0;i<NR;i++){const r=rv[i],z=-52+(r[0]+t*9*r[2])%80,w=.95+cl((z-12)/14)*1.5;rq.set([rx(z)+r[1]*w,ry(z)+.1+.09*Math.sin(t*5+r[3]),z],i*3)}up(rp);
  const z=-34+d*13.5,a=9;camera.position.set(rx(z+1)*.95,ry(z)+5.2-p*1.2,z);ctx.look=V(rx(z+a+2)*.8,ry(z+a)+.75,z+a);ctx.roll=.16*Math.cos(z*.2)}
 else if(shot=='evap'){show(gSea,gEv);sky([.01,.03,.09],[.27,.1,.04],[.01,.03,.06]);seaS.material.uniforms.gl.value.setRGB(1,.45,.15);seaS.material.uniforms.hz.value.setRGB(.22,.15,.15);const k=ease(cl((d-1.7)/.7)),lift=ease(cl(d/.5));gSea.position.y=.5-1.1*ease(cl(d/2.6));const b=gSea.position.y;
  const q=vp.userData.pos;for(let i=0;i<NV;i++){const v=vv[i],u=(v[2]+t*.3*v[3])%1;q.set([v[0]*(1-.25*u)+.35*Math.sin(u*6+v[4]+t),b+.05+u*u*2+u*5.5,v[1]],i*3)}up(vp);vp.material.opacity=lift*(1-.55*k);
  saltM.emissiveIntensity=.3+.65*k;evC.upd((c,o)=>{o.position.set(c[0]*(1-.18*k)+.12*Math.sin(t+c[5]),b+c[1]*(1-.22*k)+.12*Math.sin(t*1.3+c[5]),c[2]);o.rotation.set(c[4][0]+t*.5,c[4][1]+t*.4,c[4][2]);o.scale.setScalar(c[3]*(1+.45*k))});
  camera.position.copy(lerpV(V(-1.2,2.6,19),V(.8,.3,14.8),ease(p)));ctx.look=lerpV(V(0,1,0),V(0,-1.6,0),ease(cl((d-.8)/1.6)))}
 else if(shot=='cta'){show(gSea,gCta);sky([.006,.015,.05],[.16,.07,.09],[.01,.02,.05]);seaS.material.uniforms.gl.value.setRGB(.7,.35,.2);seaS.material.uniforms.gx.value=-1.6;saltM.emissiveIntensity=.32;
  isl.upd((c,o)=>{o.position.set(c[0]*1.15,c[1]*1.15,c[2]);o.rotation.set(...c[4]);o.scale.setScalar(c[3])});gCta.position.y=.35+.06*Math.sin(t*1.3);const q=cv.userData.pos;for(let i=0;i<NC;i++){const v=cvv[i],u=(v[2]+t*.12*v[3])%1;q.set([v[0]+.3*Math.sin(t+i),u*8,v[1]],i*3)}up(cv);
  const a=-.14+p*.28;camera.position.set(Math.sin(a)*16,2.7,16.5-p*1.2);ctx.look=V(0,-1.2,0)}
 else if(shot=='vents'){show(gVent);sky([.004,.03,.06],[.004,.022,.05],[.002,.006,.015]);shaft.material.uniforms.k.value=.35;key.intensity=.5;vnM.uniforms.g.value=.7;const q=pl.userData.pos,c=pl.userData.col;
  for(let i=0;i<NP;i++){const v=pv[i],H=chs[v[0]],u=(v[1]+t*.42*v[4])%1,w=H[3]*(.26+u*1.75),y=H[2]-3.3+u*7.5*(H[2]/3.3*.5+.5);const sw=.5*u*Math.sin(u*5-t*2+v[0]*2);q.set([H[0]+sw+Math.cos(v[2]+u*4)*v[3]*w,y,H[1]+Math.sin(v[2]+u*4)*v[3]*w],i*3);
   const hot=Math.exp(-u*6),g=v[5]<.12?1.1:0,f=(1-u)*.16;c.set([hot*1.2+f*.7+g*.9*(1-u),hot*.42+f*.9+g*.45*(1-u),hot*.08+f*1.15+g*.1],i*3)}up(pl);pl.userData.g.attributes.color.needsUpdate=true;
  const sh=.02;camera.position.copy(lerpV(V(-3.6,-1.6,12.5),V(1.8,.9,9.6),ease(p))).add(V(Math.sin(t*41)*sh,Math.cos(t*37)*sh,0));ctx.look=lerpV(V(0,-1.1,0),V(0,-.55,0),ease(p))}
 else if(shot=='bury'){show(gCity);sky([.008,.015,.045],[.045,.055,.12],[.01,.015,.03]);key.color.set(0xcfe0ff);key.intensity=1.2;const k=ease(cl((d-.7)/(s.end-s.start-1.0))),lv=.05+k*(TH+.35);sTop.position.y=lv;sFr.material.uniforms.lv.value=lv;
  const q=fl.userData.pos;for(let i=0;i<NF;i++){const v=fv[i],u=(v[1]+t*.75*v[3])%1;q.set([v[0]+.15*Math.sin(t*2+i),lv+(1-u)*13,v[2]],i*3)}up(fl);
  camera.position.copy(lerpV(V(-5,1.2,15.5),V(3,9.4,18.5),ease(p)));ctx.look=lerpV(V(0,3.0,0),V(0,5.2,0),ease(p))}
 else if(shot=='balance'){show(gSea,gBal);sky([.012,.03,.08],[.09,.08,.13],[.01,.02,.04]);const k=ease(cl((d-1)/1));strat.material.uniforms.k.value=.2+k;saltM.emissiveIntensity=.55;
  const q=ip.userData.pos;for(let i=0;i<NI;i++){const v=iv[i],u=(v[0]+t*.26*v[4])%1;let x,y;const X=-2.6+v[1]*7;if(u<.3){const m=u/.3;x=-6+m*3.1;y=.65+.12*Math.sin(m*9+v[3])}else{const m=(u-.3)/.7;x=-2.9+(X+2.9)*eOut(m)+.15*Math.sin(t*2+v[3]);y=.6+(FL+.12-.6)*Math.pow(m,.8)+.15*Math.sin(m*8+v[3])}q.set([x,y,1.8+v[2]*2],i*3)}up(ip);
  bc.upd((c,o)=>{const u=(c[1]+t*.16*c[5])%1;o.position.set(c[0]*.8+.5,-.3+(FL+.35)*u,c[2]);o.rotation.set(c[4][0]+t*.6,c[4][1]+t*.5,c[4][2]);o.scale.setScalar(c[3]*cl((1-u)*8)*cl(u*8))});
  const pu=1+.1*Math.sin(t*6),gI=eOut(cl((d-.2)/.4)),gO=eOut(cl((d-1.0)/.4));aI.visible=gI>0;aO.visible=gO>0;ctx.setArrow(aI,V(-2.1,1.25,4.2),V(.75,-1,0),Math.max(.01,gI*.6*pu));ctx.setArrow(aO,V(1.6,-.25,4.2),V(0,-1,0),Math.max(.01,gO*.6*pu));
  camera.position.copy(lerpV(V(-2,1.8,17.5),V(.2,.6,16),ease(p)));ctx.look=lerpV(V(-.3,-1.2,0),V(0,-1.5,0),ease(p))}
 else { // exit: a wave breaks over the camera, then a rush through the salt it carries
  const hit=1.15,e=d-hit;
  if(e<0){show(gWave);sky([.03,.08,.18],[.6,.28,.14],[.02,.05,.09]);wsun.visible=wsunH.visible=true;const u=cl(d/hit);gWave.position.set(0,0,-15+u*u*7+u*13);
   const q=wf.userData.pos;for(let i=0;i<NW;i++){const v=wv[i],a=(v[1]+t*.9*v[4])%1;q.set([v[0],4.5*(.62+.38*Math.exp(-v[0]*v[0]*.012))+v[3]*a*1.4-a*a*3.2,1+v[2]+a*2.4-Math.abs(v[0])*.16],i*3)}up(wf);
   camera.position.set(.5*Math.sin(d*2),1.75-u*.35,11.5);ctx.look=V(0,1.2+u*1.3,0);ctx.roll=.05*Math.sin(d*5);camera.fov=52+u*u*14}
  else{show();const u=cl(e/(s.end-s.start-hit));sky([.01,.14,.2],[.008,.07,.13],[.004,.03,.06]);rush.visible=rushC.m.visible=true;saltM.emissiveIntensity=.5;camera.position.set(0,0,0);ctx.look=V(0,0,-5);const tr=e*9+e*e*9,q=rush.userData.pos;
   for(let i=0;i<NX;i++){const v=xv[i],z=-((v[2]-tr)%40+40)%40,a=v[0]+z*.05+e*.8;q.set([Math.cos(a)*v[1],Math.sin(a)*v[1],z],i*3)}up(rush);
   rushC.upd((c,o)=>{const z=-((c[2]-tr)%40+40)%40,a=c[0]+z*.05+e*.8;o.position.set(Math.cos(a)*c[1],Math.sin(a)*c[1],z);o.rotation.set(c[4][0]+t*2,c[4][1]+t*1.6,0);o.scale.setScalar(c[3])});
   const sh=.12*Math.exp(-e*4);camera.position.x+=Math.sin(t*71)*sh;camera.position.y+=Math.cos(t*63)*sh;camera.fov=58+u*30;ctx.roll=u*u*1.2}}
 camera.updateProjectionMatrix();bg.position.copy(camera.position);
};}
