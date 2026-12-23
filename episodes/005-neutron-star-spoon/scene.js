// A teaspoon of neutron star. Each shot has its own group at the origin; only the active one is visible.
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,V,lerpV}=ctx;
ctx.stars(4500);ctx.bloom.strength=.5;ctx.bloom.threshold=.6;ctx.bloom.radius=.45;
const G=()=>{const g=new THREE.Group();scene.add(g);return g};
const gScale=G(),gSpoon=G(),gDie=G(),gCity=G(),gAtom=G(),gStar=G(),gCrowd=G(),gBoom=G();
const groups=[gScale,gSpoon,gDie,gCity,gAtom,gStar,gCrowd,gBoom];
const C=(r,g,b)=>new THREE.Color(r,g,b);
// ---- animated plasma surface (neutron star, red giant, spoon filling) ----
const starMats=[];
function plasma(lo,hi,rim,freq=2.2,wob=0){const m=new THREE.ShaderMaterial({uniforms:{t:{value:0},lo:{value:lo},hi:{value:hi},rim:{value:rim},f:{value:freq},w:{value:wob},k:{value:1}},
 vertexShader:`varying vec3 P;varying vec3 n;varying vec3 v;uniform float t,w;void main(){P=position;vec3 q=position+normal*w*(sin(position.x*6.+t*17.)*sin(position.y*7.-t*13.)+sin(position.z*8.+t*21.)*.6);
  n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(q,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec3 P;varying vec3 n;varying vec3 v;uniform float t,f,k;uniform vec3 lo,hi,rim;
  float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
  float N(vec3 p){vec3 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),u.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),u.x),u.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),u.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),u.x),u.y),u.z);}
  float F(vec3 p){return N(p)*.55+N(p*2.1)*.28+N(p*4.3)*.17;}
  void main(){vec3 p=P*f;float a=F(p+F(p+t*.25)*1.6);float vein=pow(1.-abs(a*2.-1.),7.);float fr=pow(1.-max(dot(n,v),0.),2.6);
  gl_FragColor=vec4((mix(lo,hi,smoothstep(.3,.75,a)*.55+vein*.6)+rim*fr)*k,1.);}`});starMats.push(m);return m}
const blueM=(f,w=0)=>plasma(C(.07,.27,.8),C(.28,.65,1.15),C(.2,.5,1.3),f*1.9,w);
const steel=new THREE.MeshStandardMaterial({color:0xcfd6e4,roughness:.28,metalness:.45,side:THREE.DoubleSide});
const gold=new THREE.MeshStandardMaterial({color:0xe0a040,roughness:.35,metalness:.4,emissive:0x2a1500});
// ---- teaspoon: bowl centred at the origin, handle along +x ----
function spoon(wob=0){const g=new THREE.Group();const pr=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI/2;pr.push(new THREE.Vector2(Math.sin(a)*1,-Math.cos(a)*.5))}
 pr.push(new THREE.Vector2(1.05,.02),new THREE.Vector2(1.0,.05));const bowl=new THREE.Mesh(new THREE.LatheGeometry(pr,56),steel);bowl.scale.set(1.35,1,1);g.add(bowl);
 const c=new THREE.CatmullRomCurve3([V(1.3,.0,0),V(1.8,.2,0),V(2.8,.36,0),V(4,.4,0),V(4.9,.3,0)]);
 const h=new THREE.Mesh(new THREE.TubeGeometry(c,40,.13,12),steel);h.scale.set(1,1,1.25);g.add(h);const tip=new THREE.Mesh(new THREE.SphereGeometry(.34,24,16),steel);tip.scale.set(1.5,.32,1);tip.position.set(4.9,.3,0);g.add(tip);
 const fill=new THREE.Mesh(new THREE.SphereGeometry(.93,64,48),blueM(2.6,wob));fill.scale.set(1.33,.6,1);fill.position.y=.06;g.add(fill);g.userData={fill,bowl};return g}
// ---- balance scale ----
const beam=new THREE.Group();beam.position.y=2.6;gScale.add(beam);const L=1.95;
const cyl=(r,h,m,p,x=0,y=0,z=0)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,20),m);o.position.set(x,y,z);p.add(o);return o};
cyl(.09,L*2,gold,beam).rotation.z=Math.PI/2;const hub=new THREE.Mesh(new THREE.SphereGeometry(.22,24,24),gold);beam.add(hub);
cyl(.1,5.2,gold,gScale,0,0,-.25);cyl(1.1,.2,gold,gScale,0,-2.6,-.25);cyl(.75,.2,gold,gScale,0,-2.42,-.25);
function pan(){const g=new THREE.Group();gScale.add(g);const pr=[];for(let i=0;i<=10;i++){const a=i/10;pr.push(new THREE.Vector2(a*1.2,-.28*(1-a*a)))}const d=new THREE.Mesh(new THREE.LatheGeometry(pr,48),new THREE.MeshStandardMaterial({color:0xd89a3a,roughness:.4,metalness:.35,side:THREE.DoubleSide,emissive:0x1c0e00}));d.position.y=-2.7;g.add(d);
 for(let i=0;i<3;i++){const a=i/3*6.283+.5,b=V(Math.cos(a)*1.18,-2.7,Math.sin(a)*1.18),s=cyl(.018,b.length(),gold,g);s.position.copy(b.clone().multiplyScalar(.5));s.quaternion.setFromUnitVectors(V(0,1,0),b.clone().normalize())}return g}
const panL=pan(),panR=pan();
const sp1=spoon();sp1.scale.setScalar(.62);sp1.rotation.set(.35,-.95,.5);gScale.add(sp1);
// mountain
const mg=new THREE.PlaneGeometry(2.5,2.5,90,90);mg.rotateX(-Math.PI/2);{const p=mg.attributes.position,col=new Float32Array(p.count*3),ph=[...Array(12)].map(()=>rnd()*6.28);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),a=Math.atan2(z,x);let e=Math.max(0,1-r/1.12);
  const ridge=1-Math.abs(Math.sin(a*2.5+ph[0]+r*2.5));let y=Math.pow(e,1.25)*(1.75+ridge*.35)+e*(.16*Math.sin(x*9+ph[1])*Math.sin(z*8+ph[2])+.09*Math.sin(x*19+ph[3])*Math.sin(z*21+ph[4])+.05*Math.sin(x*37+ph[5])*Math.sin(z*41+ph[6]));
  y+=Math.max(0,Math.exp(-((x-.55)**2+(z-.2)**2)*9)*.45);if(r>1.1){const s=1.1/r;p.setX(i,x*s);p.setZ(i,z*s);y=0}p.setY(i,y);
  const sn=cl((y-1.02-.18*Math.sin(a*7+ph[7]))/.12),gr=cl((.45-y)/.3);const c=C(.36,.33,.38).lerp(C(.16,.36,.2),gr).lerp(C(.95,.98,1.05),sn);col.set([c.r,c.g,c.b],i*3)}
 mg.setAttribute('color',new THREE.BufferAttribute(col,3));mg.computeVertexNormals()}
const mount=new THREE.Mesh(mg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true,color:0x8a8a8a}));gScale.add(mount);
// ---- close-up spoon ----
const sp2=spoon(.012);gSpoon.add(sp2);
const NS=2600,sparks=ctx.glowPoints(NS,.055),sv=[];gSpoon.add(sparks);
for(let i=0;i<NS;i++){sv.push([rnd()*6.283,Math.sqrt(rnd()),.5+rnd()*1.5,rnd()]);const b=.35+rnd()*.7;sparks.userData.col.set([b*.35,b*.75,b*1.3],i*3)}
const runSparks=(t,cx,cy,amp)=>{const p=sparks.userData.pos;for(let i=0;i<NS;i++){const s=sv[i],q=(t*s[2]*.45+s[3])%1,r=s[1]*(1-q*.5),a=s[0]+q*2.5;p.set([cx+Math.cos(a)*r*1.25,cy+.5+q*1.7*amp,Math.sin(a)*r],i*3)}sparks.userData.g.attributes.position.needsUpdate=true};
const crust=new THREE.Mesh(new THREE.SphereGeometry(14,128,96),blueM(.55));crust.position.y=-15.2;gSpoon.add(crust);
// ---- dying star ----
const giant=new THREE.Mesh(new THREE.SphereGeometry(1,96,96),plasma(C(.3,.02,.004),C(.95,.26,.03),C(.8,.14,.02),3.2));gDie.add(giant);
const remnant=new THREE.Mesh(new THREE.SphereGeometry(.42,64,64),blueM(4));gDie.add(remnant);
const ND=11000,deb=ctx.glowPoints(ND,.08),dv=[];gDie.add(deb);
for(let i=0;i<ND;i++){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u);const lump=.75+.35*Math.sin(a*4+u*5)*Math.sin(u*9);dv.push([Math.cos(a)*s,u,Math.sin(a)*s,rnd(),lump]);
 const c=rnd(),b=.3+rnd()*.45;const k=c<.5?[1.2,.4,.1]:c<.8?[1,.15,.45]:[.3,.6,1.3];deb.userData.col.set(k.map(x=>x*b),i*3)}
const ringM=new THREE.MeshBasicMaterial({color:C(.7,.9,1.5),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.007,8,160),ringM);ring.rotation.x=1.25;gDie.add(ring);
// ---- city ----
const wc=document.createElement('canvas');wc.width=64;wc.height=128;{const g=wc.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,64,128);for(let y=4;y<124;y+=8)for(let x=4;x<60;x+=9)if(rnd()<.5){g.fillStyle=rnd()<.7?'#ffb960':'#9fd0ff';g.globalAlpha=.4+rnd()*.6;g.fillRect(x,y,5,4)}}
const wt=new THREE.CanvasTexture(wc);wt.colorSpace=THREE.SRGBColorSpace;
const NB=1100,bld=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0x33405e,roughness:.5,emissiveMap:wt,emissive:0xffffff,emissiveIntensity:.8}),NB);gCity.add(bld);
{const o=new THREE.Object3D();let k=0;for(let i=-16.5;i<=16.5&&k<NB;i++)for(let j=-16;j<=16&&k<NB;j++){const x=i*.5,z=j*.5,r=Math.hypot(x,z);const h=.12+rnd()*.35+Math.exp(-r*r/9)*(.3+rnd()*1.7);o.position.set(x+(rnd()-.5)*.08,h/2,z);o.scale.set(.26+rnd()*.12,h,.26+rnd()*.12);o.updateMatrix();bld.setMatrixAt(k++,o.matrix)}bld.count=k}
const cg=new THREE.Mesh(new THREE.CircleGeometry(40,48),new THREE.MeshStandardMaterial({color:0x0d1322,roughness:.6}));cg.rotation.x=-Math.PI/2;gCity.add(cg);
const cityStar=new THREE.Mesh(new THREE.SphereGeometry(2.3,96,96),blueM(1.1));gCity.add(cityStar);const cityL=new THREE.PointLight(0x5aa8ff,30,0,1.7);gCity.add(cityL);
// ---- atoms ----
const NA=27,nuc=[],orbM=new THREE.MeshBasicMaterial({color:C(.2,.65,1.1),transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false}),nucM=new THREE.MeshStandardMaterial({color:0xff6a3c,roughness:.35,emissive:0xff3a10,emissiveIntensity:.5}),elM=ctx.glow(0x66d0ff,1.6);
{const ng=new THREE.SphereGeometry(.3,24,24),og=new THREE.TorusGeometry(.62,.013,6,56),eg=new THREE.SphereGeometry(.045,10,10);for(let i=0;i<NA;i++){const p=V(i%3-1,Math.floor(i/3)%3-1,Math.floor(i/9)-1),m=Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z));
 const ball=p.clone().multiplyScalar(p.length()?m/p.length():0);const n=new THREE.Mesh(ng,nucM);gAtom.add(n);const os=[0,1].map(k=>{const o=new THREE.Group();o.add(new THREE.Mesh(og,orbM));const e=new THREE.Mesh(eg,elM);o.add(e);o.rotation.set(rnd()*3,rnd()*3,0);gAtom.add(o);return{o,e,s:(4+rnd()*3)*(k?1:-1),h:rnd()*6}});nuc.push({p,ball,n,os})}}
// ---- pulsar ----
const pulsar=new THREE.Group();gStar.add(pulsar);const pStar=new THREE.Mesh(new THREE.SphereGeometry(1.5,96,96),blueM(1.7));pulsar.add(pStar);
const lineM=new THREE.MeshBasicMaterial({color:C(.25,.4,1.1),transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false});
[2.1,2.9,4].forEach((R,j)=>{for(let i=0;i<8;i++){const pts=[];for(let k=0;k<=40;k++){const th=.05+k/40*(Math.PI-.1),r=R*Math.sin(th)**2;pts.push(V(r*Math.sin(th),r*Math.cos(th)*1.25,0))}const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.014,6),lineM);m.rotation.y=i/8*6.283+j*.3;pulsar.add(m)}});
const NJ=7000,jet=ctx.glowPoints(NJ,.1),jv=[];pulsar.add(jet);for(let i=0;i<NJ;i++){jv.push([rnd()*6.283,Math.sqrt(rnd()),rnd(),rnd()<.5?-1:1]);const b=.25+rnd()*.45;jet.userData.col.set([b*.45,b*.7,b*1.3],i*3)}
const runJet=t=>{const p=jet.userData.pos;for(let i=0;i<NJ;i++){const j=jv[i],q=(j[2]+t*.6)%1,h=1.3+q*12,r=j[1]*(.1+q*.75);p.set([Math.cos(j[0]+t*3)*r,h*j[3],Math.sin(j[0]+t*3)*r],i*3)}jet.userData.g.attributes.position.needsUpdate=true};
// ---- crowd into a sugar cube ----
const NC=1000,body=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.1,.24,4,10),new THREE.MeshStandardMaterial({roughness:.6}),NC),head=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,12,10),new THREE.MeshStandardMaterial({roughness:.6}),NC),cr=[];gCrowd.add(body,head);
body.frustumCulled=head.frustumCulled=false;const shirts=[0xff4d6d,0xffc145,0x3ec6ff,0x57d98a,0xb084ff,0xf4f4f4],skins=[0x6b4226,0x9c6b45,0xc68f65,0xe8bd98];
for(let i=0;i<NC;i++){const r=1.3+Math.sqrt(rnd())*5.2,a=rnd()*6.283;cr.push([a,r,cl((r-1.3)/5.2)*.5+rnd()*.12,rnd()*6]);body.setColorAt(i,new THREE.Color(shirts[Math.floor(rnd()*6)]));head.setColorAt(i,new THREE.Color(skins[Math.floor(rnd()*4)]))}
const cube=new THREE.Group();gCrowd.add(cube);const cb=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.1,1.1),new THREE.MeshStandardMaterial({color:0xaab0c0,roughness:.9,emissive:0x3355aa,emissiveIntensity:.12}));cube.add(cb);
{const gr=new THREE.InstancedMesh(new THREE.BoxGeometry(.05,.05,.05),new THREE.MeshStandardMaterial({color:0xc4cad8,roughness:.5}),1500),o=new THREE.Object3D();for(let i=0;i<1500;i++){const f=i%6,s=f%2?1:-1,q=[(rnd()-.5)*1.1,(rnd()-.5)*1.1,(rnd()-.5)*1.1];q[f>>1]=s*.55;o.position.set(...q);o.rotation.set(rnd()*3,rnd()*3,0);o.scale.setScalar(.6+rnd());o.updateMatrix();gr.setMatrixAt(i,o.matrix)}cube.add(gr)}
const floor=new THREE.Mesh(new THREE.CircleGeometry(9,64),new THREE.MeshStandardMaterial({color:0x18233f,roughness:.7}));floor.rotation.x=-Math.PI/2;gCrowd.add(floor);const cubeL=new THREE.PointLight(0x8fb8ff,5,0,2);cubeL.position.y=2.6;gCrowd.add(cubeL);
// ---- explosion ----
const sp3=spoon();gBoom.add(sp3);sp3.userData.fill.visible=false;const NX=14000,ex=ctx.glowPoints(NX,.2),xv=[];gBoom.add(ex);
for(let i=0;i<NX;i++){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u),j=.6+.4*Math.sin(a*5+u*4)*Math.cos(u*7);xv.push([Math.cos(a)*s,u,Math.sin(a)*s,(.15+.85*Math.pow(rnd(),.6))*j]);const h=xv[i][3],b=.5+rnd()*.7,c=h>.6?[.3,.6,1.4]:h>.35?[1.1,.4,.9]:[1.4,.7,.2];ex.userData.col.set(c.map(x=>x*b),i*3)}
const rings=[0,1].map(k=>{const m=ringM.clone();const r=new THREE.Mesh(new THREE.TorusGeometry(1,.006,8,160),m);r.rotation.set(1.2+k*.5,k*.6,0);gBoom.add(r);return r});
const glowS=new THREE.Sprite(new THREE.SpriteMaterial({map:ctx.spr,color:0x9cc8ff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));gBoom.add(glowS);
const coreB=new THREE.Mesh(new THREE.SphereGeometry(1,48,48),blueM(2));gBoom.add(coreB);
// ---- lights ----
scene.add(new THREE.AmbientLight(0x4a5a8a,1.1));const key=new THREE.DirectionalLight(0xfff0dd,1.8);key.position.set(-5,7,8);scene.add(key);const rimL=new THREE.DirectionalLight(0x4f8cff,2);rimL.position.set(6,3,-7);scene.add(rimL);
const blueL=new THREE.PointLight(0x4aa0ff,6,0,2);scene.add(blueL);
const warp=ctx.streaks(260);
const show=g=>groups.forEach(x=>x.visible=x===g);
// frame a subject slightly above centre so captions stay clear
const aim=(s,k=.066)=>{const d=camera.position.distanceTo(s);ctx.look=s.clone().add(V(0,-k*d,0))};
const o=new THREE.Object3D();
return (t,shot,p,si)=>{
 const lt=t-ctx.seg[si].start;starMats.forEach(m=>{m.uniforms.t.value=t;m.uniforms.k.value=1});camera.fov=42;warp.visible=false;blueL.intensity=0;sp2.userData.fill.material.uniforms.w.value=.012;key.intensity=1.8;
 if(shot=='hook'){show(gScale);
  const drop=cl(lt/.32),hit=Math.max(0,lt-.32),tilt=drop<1?-.2:Math.exp(-hit*2.2)*Math.cos(hit*8)*.34*(1-Math.exp(-hit*14))-.2*Math.exp(-hit*14);
  beam.rotation.z=tilt;const e=s=>V(s*L*Math.cos(tilt),2.6+s*L*Math.sin(tilt),0);panL.position.copy(e(-1));panR.position.copy(e(1));panL.rotation.z=panR.rotation.z=Math.sin(lt*6)*.03*Math.exp(-lt);
  sp1.position.copy(panL.position).add(V(0,-2.45+(1-eIn(drop))*5,0));mount.position.copy(panR.position).add(V(0,-2.86,0));mount.rotation.y=t*.35;
  blueL.position.copy(sp1.position).add(V(0,1,.8));blueL.intensity=2.5;
  const q=eOut(cl(p/.4)),sh=.22*Math.exp(-hit*6)*(drop>=1);camera.position.copy(lerpV(V(4,5,26),V(.5,1.9,17),q)).add(V(Math.sin(t*63)*sh,Math.cos(t*49)*sh,-p*1.1));aim(V(0,.35,0));ctx.roll=(1-q)*.12}
 else if(shot=='tease'){show(gSpoon);crust.visible=false;const a=.35+p*.75;sp2.position.set(0,0,0);sp2.rotation.set(.12,.75,.22+Math.sin(t*2)*.03);runSparks(t,0,0,1);
  camera.position.set(Math.sin(a)*(9.6-p*2),3.6-p*.8,Math.cos(a)*(9.6-p*2));aim(V(.5,.3,.3));blueL.position.set(0,1.6,1);blueL.intensity=3}
 else if(shot=='collapse'){show(gDie);const k=cl((p-.42)/.2),q=k*k*k,after=cl((p-.62)/.38);const R=2.6*(1-q)+.3*q+Math.sin(t*9)*.03*(1-q);
  giant.visible=k<1;giant.scale.setScalar(R);giant.rotation.y=t*.25;remnant.visible=k>=1;remnant.rotation.y=t*3;
  const d=deb.userData.pos;for(let i=0;i<ND;i++){const v=dv[i];let r;if(k<1)r=R*(1.02+v[3]*v[3]*.55*(1-q))+Math.sin(t*3+v[3]*30)*.04;else r=.3+eOut(after)*(1.2+v[3]*4.6)*v[4];d.set([v[0]*r,v[1]*r,v[2]*r],i*3)}deb.userData.g.attributes.position.needsUpdate=true;deb.material.opacity=k<1?.55:1-after*.35;
  ring.visible=after>0;ring.scale.setScalar(.4+eOut(after)*6);ringM.opacity=1-after;
  const sh=after>0?.2*Math.exp(-after*6):0;camera.position.copy(lerpV(V(1.5,1.5,16.5),V(-1,.8,11.5),k<1?ease(p/.62)*.8:.8-eOut(after)*.55)).add(V(Math.sin(t*67)*sh,Math.cos(t*51)*sh,0));aim(V(0,0,0))}
 else if(shot=='city'){show(gCity);const y=7.5-eOut(cl(p/.45))*3.2+Math.sin(t*2)*.06;cityStar.position.set(0,y,0);cityStar.rotation.y=t*.9;cityL.position.set(0,y-3,0);key.intensity=.7;
  const a=-.4+p*.55;camera.position.set(Math.sin(a)*(19-p*2.5),6.2-p*1.6,Math.cos(a)*(19-p*2.5));aim(V(0,3.5,0),.08)}
 else if(shot=='atoms'){show(gAtom);const q=ease(cl((p-.5)/.32)),S=1.85*(1-q)+.5*q;
  nucM.color.setRGB(1,.3,.12).lerp(C(.2,.55,1),q);nucM.emissive.setRGB(1,.15,.03).lerp(C(.05,.25,.9),q);orbM.opacity=.6*(1-q);const ns=.34*(1-q)+.98*q;
  nuc.forEach((x,i)=>{const w=lerpV(x.p,x.ball,q).multiplyScalar(S);const j=q>.95?.012:0;w.x+=Math.sin(t*40+i)*j;w.y+=Math.cos(t*37+i*2)*j;x.n.position.copy(w);x.n.scale.setScalar(ns);x.os.forEach(k=>{k.o.visible=q<.98;k.o.position.copy(w);k.o.scale.setScalar(1.25*(1-q)+.02);const a=k.h+t*k.s;k.e.position.set(Math.cos(a)*.62,Math.sin(a)*.62,0)})});
  gAtom.rotation.set(.25,t*.35,0);camera.position.set(0,.6,5.5+7.5*ease(cl(p/.4))-q*6.6);aim(V(0,0,0))}
 else if(shot=='cta'){show(gStar);pulsar.rotation.set(.35,t*.8,.5);runJet(t);const a=p*.5;camera.position.set(Math.sin(a)*21,2.5,Math.cos(a)*21);ctx.look=V(0,-2.2,0)}
 else if(shot=='cube'){show(gCrowd);
  for(let i=0;i<NC;i++){const c=cr[i],q=ease(cl((p-.08-c[2]*.95)/.26)),r=c[1]*(1-q),a=c[0]+q*4,s=1-.85*q,hop=Math.abs(Math.sin(t*7+c[3]))*.06*(1-q),y=.24+hop+q*1.35+Math.sin(q*Math.PI)*1.3;
   o.position.set(Math.cos(a)*r,y,Math.sin(a)*r);o.rotation.set(q*5,a,q*3);o.scale.setScalar(q>=1?0:s*1.15);o.updateMatrix();body.setMatrixAt(i,o.matrix);o.translateY(.33*s);o.updateMatrix();head.setMatrixAt(i,o.matrix)}
  body.instanceMatrix.needsUpdate=head.instanceMatrix.needsUpdate=true;
  cube.position.set(0,1.6,0);cube.rotation.set(.35,t*.8,.1);cube.scale.setScalar(.35+.75*ease(cl(p/.8))+Math.sin(t*26)*.012*(1-p));
  const a=-.3+p*.6,R=13-ease(p)*5.6;camera.position.set(Math.sin(a)*R,6.2-p*2.8,Math.cos(a)*R);aim(V(0,1.35,0))}
 else if(shot=='scoop'){show(gSpoon);crust.visible=true;crust.rotation.y=t*.04;const q=ease(cl(p/.5)),y=-1.15+q*2.5,un=cl((p-.5)/.5);
  sp2.position.set(-.2+Math.sin(t*55)*.03*un,y+Math.cos(t*47)*.03*un,0);sp2.rotation.set(.12,.6,.42*(1-q)+.12);sp2.userData.fill.material.uniforms.w.value=.012+un*.075;sp2.userData.fill.material.uniforms.k.value=1+un*.5;runSparks(t*(1+un*.3),sp2.position.x,y,1+un);
  camera.position.copy(lerpV(V(2.5,2.6,12),V(1.2,3.1,8.4),ease(p)));aim(V(.5,.2+q*1.1,0));blueL.position.set(0,y+1.6,1);blueL.intensity=3}
 else if(shot=='boom'){show(gBoom);const q=eOut(cl(p/.75)),slow=q+p*.25;
  const d=ex.userData.pos;for(let i=0;i<NX;i++){const v=xv[i],r=.3+v[3]*slow*5;d.set([v[0]*r,v[1]*r,v[2]*r],i*3)}ex.userData.g.attributes.position.needsUpdate=true;ex.material.opacity=1-p*.3;
  coreB.scale.setScalar(.95*(1-ease(cl(p/.7)))+.25+Math.sin(t*30)*.03);coreB.material.uniforms.k.value=1.8;glowS.scale.setScalar(3+9*Math.exp(-lt*1.6)+Math.sin(t*23)*.2);glowS.material.opacity=.35+.5*Math.exp(-lt*1.8);
  rings.forEach((r,k)=>{const u=cl((p-k*.12)/.6);r.scale.setScalar(.3+eOut(u)*5);r.material.opacity=1-u;r.visible=u>0&&u<1});
  sp3.position.set(1+q*1.1,.3+q*1.5,1+q*1.2);sp3.rotation.set(t*3.2,t*2.1,.6+t*2.6);sp3.scale.setScalar(.45);
  const sh=.45*Math.exp(-lt*2.6);camera.position.set(Math.sin(t*71)*sh+p*1.5,1+Math.cos(t*57)*sh,9+eOut(p)*4.5);aim(V(0,0,0));ctx.roll=Math.sin(t*43)*sh*.08;blueL.position.set(0,0,2);blueL.intensity=20*(1-p)}
 else{show(gStar);pulsar.rotation.set(.35,t*1.4,.5);runJet(t);const q=p*p;camera.position.copy(lerpV(V(3,2.4,15),V(0,.1,1.75),q));aim(V(0,0,0),.066*(1-q));camera.fov=42+q*45;ctx.roll=q*.9;
  warp.visible=p>.45;warp.position.copy(camera.position);warp.quaternion.copy(camera.quaternion);warp.userData.update(t,30+60*p,1+5*p)}
 camera.updateProjectionMatrix();
};}
