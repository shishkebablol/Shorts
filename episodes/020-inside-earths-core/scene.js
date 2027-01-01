// What is inside the Earth's core: cutaway Earth, liquid iron ocean, crushed inner core, magnetic shield
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,V,lerpV}=ctx;
ctx.stars(3500);
const R=3,RO=1.64,RI=.575,HW=1.05; // true-to-scale layer radii; HW = half-angle of the cut wedge
const U={time:{value:0}},CK={value:1},FK={value:1};
const NOISE=`float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 iron(vec3 p,float t){vec3 q=p*1.7+vec3(0,t*.25,0);float w=fbm(q+2.2*vec3(fbm(q+t*.2),fbm(q+5.2-t*.15),0.));
 vec3 c=mix(vec3(.30,.025,.0),vec3(1.0,.24,.015),smoothstep(.25,.55,w));return mix(c,vec3(1.5,.75,.16),smoothstep(.55,.78,w));}`;
const VS='varying vec3 P;varying vec3 N;varying vec3 W;void main(){P=position;N=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);W=normalize(-m.xyz);gl_Position=projectionMatrix*m;}';
const sh=(fs,o={})=>new THREE.ShaderMaterial({uniforms:{time:U.time,...(o.u||{})},vertexShader:VS,fragmentShader:'uniform float time;varying vec3 P;varying vec3 N;varying vec3 W;'+NOISE+fs,side:o.side||THREE.FrontSide,transparent:!!o.tr,depthWrite:!o.tr,blending:o.tr?THREE.AdditiveBlending:THREE.NormalBlending});
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const earthTex=tex(2048,1024,(g,w,h)=>{g.fillStyle='#0a2f78';g.fillRect(0,0,w,h);
 for(let k=0;k<13;k++){const cx=rnd()*w,cy=h*.22+rnd()*h*.56;for(let i=0;i<70;i++){g.fillStyle=rnd()<.7?'#2c6b35':'#85733f';const x=cx+(rnd()+rnd()-1)*230,y=cy+(rnd()+rnd()-1)*170,a=14+rnd()*32,b=10+rnd()*24,r=rnd()*3;for(const d of [-w,0,w]){g.beginPath();g.ellipse(x+d,y,a,b,r,0,7);g.fill()}}}
 g.filter='blur(3px)';g.drawImage(g.canvas,0,0);g.filter='none';
 g.fillStyle='#eef4ff';g.fillRect(0,0,w,h*.06);g.fillRect(0,h*.94,w,h*.06);
 for(let i=0;i<150;i++){g.globalAlpha=.15+rnd()*.3;g.fillStyle='#fff';g.beginPath();g.ellipse(rnd()*w,h*.1+rnd()*h*.8,14+rnd()*34,3+rnd()*7,0,0,7);g.fill()}});
// --- cutaway Earth ---
const E=new THREE.Group();scene.add(E);
earthTex.wrapS=THREE.RepeatWrapping;
const cityTex=tex(2048,1024,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let k=0;k<150;k++){const cx=rnd()*w,cy=h*.2+rnd()*h*.6,sp=10+rnd()*50;for(let i=0;i<45;i++){g.fillStyle=`rgba(255,${170+rnd()*60|0},90,${.3+rnd()*.7})`;const z=1+rnd()*1.8;g.fillRect(cx+(rnd()+rnd()-1)*sp,cy+(rnd()+rnd()-1)*sp,z,z)}}});cityTex.wrapS=THREE.RepeatWrapping;
const skin=new THREE.MeshStandardMaterial({map:earthTex,roughness:.7,emissiveMap:cityTex,emissive:new THREE.Color(1.6,1.1,.6),emissiveIntensity:0});
const fixUV=(g,a,l)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(a+u.getX(i)*l)/6.28318);return g};
const shell=new THREE.Mesh(fixUV(new THREE.SphereGeometry(R,96,64,Math.PI/2+HW,Math.PI*2-2*HW),Math.PI/2+HW,Math.PI*2-2*HW),skin);E.add(shell);
const wedge=new THREE.Group();E.add(wedge);
const faceMat=off=>sh(`uniform float fk;void main(){float r=length(P);float n=fbm(P*3.+${off}.+vec3(0,time*.12,0));vec3 c;
 if(r>2.93)c=vec3(.20,.13,.08);
 else if(r>${RO.toFixed(2)}){float k=(r-${RO.toFixed(2)})/1.29;c=mix(vec3(.42,.07,.012),vec3(.13,.022,.012),k)*(.55+n*1.0);
  c+=vec3(.35,.08,.01)*smoothstep(.55,.72,fbm(vec3(P.xy*2.2,time*.15+${off}.)))*(1.-k)*.7; c*=.75+.25*smoothstep(.0,.03,abs(r-2.62));}
 else c=iron(P*1.5+${off}.,time*1.6)*.8;
 c+=vec3(1.1,.5,.1)*exp(-abs(r-${RO.toFixed(2)})*26.)*.6;
 gl_FragColor=vec4(c*fk,1.);}`,{side:THREE.DoubleSide,u:{fk:FK}});const fms=[faceMat(3),faceMat(11)];
const fgeo=new THREE.CircleGeometry(R*.998,96,-Math.PI/2,Math.PI);
const faces=(g)=>[HW,-HW].map((a,i)=>{const f=new THREE.Mesh(fgeo,fms[i]);f.rotation.y=-Math.PI/2+a;g.add(f);return f});
const fShell=faces(E);faces(wedge);
wedge.add(new THREE.Mesh(fixUV(new THREE.SphereGeometry(R,48,64,Math.PI/2-HW,2*HW),Math.PI/2-HW,2*HW),skin));
const coreMat=sh(`uniform float k;void main(){float f=1.-abs(dot(N,W));float n=fbm(P*7.+3.);float g=ns(P*22.);vec3 c=mix(vec3(.62,.2,.025),vec3(1.5,.85,.25),smoothstep(.3,.65,n));c*=.7+.35*g;c*=1.-.45*f;c+=vec3(1.5,.55,.1)*pow(f,2.5);gl_FragColor=vec4(c*k,1.);}`,{u:{k:CK}});
const core=new THREE.Mesh(new THREE.SphereGeometry(RI,64,48),coreMat);scene.add(core);
const atmoMat=new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,vertexShader:VS,
 fragmentShader:'varying vec3 P;varying vec3 N;varying vec3 W;void main(){float f=pow(clamp(abs(dot(N,W))*2.3,0.,1.),2.);gl_FragColor=vec4(vec3(.12,.35,1.)*f*.75,f);}'});
const atmo=new THREE.Mesh(new THREE.SphereGeometry(R*1.07,64,64),atmoMat);scene.add(atmo);
// sparks rising off the hot core
const NE=1400,emb=ctx.glowPoints(NE,.05),eb=[];scene.add(emb);
for(let i=0;i<NE;i++){const a=(rnd()-.5)*2*HW*.95,y=(rnd()-.5)*1.8;eb.push([a,y,rnd(),.3+rnd()*.5]);const b=.4+rnd()*.9;emb.userData.col.set([b*1.3,b*.5,b*.1],i*3)}
// --- drill shot: markers on the right cut face ---
const label=(txt,col,w)=>{const c=document.createElement('canvas');c.width=768;c.height=128;const g=c.getContext('2d');g.font='900 84px M';g.textAlign='center';g.textBaseline='middle';g.lineWidth=18;g.lineJoin='round';g.strokeStyle='#000';g.strokeText(txt,384,64);g.fillStyle=col;g.fillText(txt,384,64);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:0xb0b0b0,transparent:true,depthTest:false}));s.scale.set(w,w/6,1);s.renderOrder=20;scene.add(s);return s};
const l12=label('12 KM','#6ff0ff',.75),l29=label('2,900 KM','#ffffff',2.1);
const cy=new THREE.Color(.1,.6,.85);
const line=ctx.arrow(cy);const hole=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.03,8),new THREE.MeshBasicMaterial({color:cy}));scene.add(hole);
const ring=new THREE.Mesh(new THREE.TorusGeometry(.07,.008,8,40),new THREE.MeshBasicMaterial({color:cy}));scene.add(ring);
const fd=V(Math.sin(HW),0,Math.cos(HW)),fn=V(-Math.cos(HW),0,Math.sin(HW)); // right face: outward direction and normal
const onFace=(r,a,off)=>fd.clone().multiplyScalar(r*Math.cos(a)).add(V(0,r*Math.sin(a),0)).addScaledVector(fn,off);
// --- liquid iron sphere vs Mars ---
const iron=new THREE.Mesh(new THREE.SphereGeometry(RO,96,64),sh(`void main(){float f=1.-abs(dot(N,W));gl_FragColor=vec4(iron(P,time*1.5)*(1.-.3*f)+vec3(1.2,.35,.04)*pow(f,3.),1.);}`));scene.add(iron);
const marsTex=tex(512,256,(g,w,h)=>{g.fillStyle='#b5532b';g.fillRect(0,0,w,h);g.filter='blur(3px)';for(let i=0;i<120;i++){g.globalAlpha=.3;g.fillStyle=rnd()<.5?'#6f2c17':'#d98a55';g.beginPath();g.ellipse(rnd()*w,h*.1+rnd()*h*.8,8+rnd()*36,4+rnd()*12,rnd(),0,7);g.fill()}g.globalAlpha=1;g.fillStyle='#f4e6dc';g.fillRect(0,0,w,h*.05);g.fillRect(0,h*.96,w,h*.04)});
const mars=new THREE.Mesh(new THREE.SphereGeometry(1.597,64,48),new THREE.MeshStandardMaterial({map:marsTex,roughness:.9}));scene.add(mars);
const lM=label('MARS','#ffb08a',3.2),lO=label('OUTER CORE','#ffe14d',3.3);
// --- pressure arrows + inrushing particles ---
const PA=[];for(let i=0;i<10;i++){const a=i/10*6.283+.3;PA.push([ctx.arrow(new THREE.Color(.1,.5,.95)),V(Math.cos(a),Math.sin(a),.12)])}
const NS=5000,sw=ctx.glowPoints(NS,.035),sb=[];scene.add(sw);
for(let i=0;i<NS;i++){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u);sb.push([Math.cos(a)*s,u,Math.sin(a)*s,rnd()]);const b=.3+rnd()*.7;sw.userData.col.set([b*1.2,b*.42,b*.06],i*3)}
// --- magnetic field lines + solar wind (potential flow around a sphere) ---
const field=new THREE.Group();scene.add(field);const fm=[];
for(let k=0;k<12;k++)for(const L of [4.6,6.4,8.2]){const pts=[],t0=Math.asin(Math.sqrt(R/L));for(let j=0;j<=60;j++){const th=t0+(Math.PI-2*t0)*j/60,r=L*Math.sin(th)**2*.999;pts.push(V(r*Math.sin(th),r*Math.cos(th),0))}
 const m=new THREE.MeshBasicMaterial({color:new THREE.Color(.1,.65,1.1),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});fm.push([m,k,L]);
 const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.022,5),m);o.rotation.y=k/12*6.283;field.add(o)}
field.rotation.z=-.19;
const NW=7000,wind=ctx.glowPoints(NW,.34),wb=[];scene.add(wind);const RM=8.6;
for(let i=0;i<NW;i++){wb.push([Math.sqrt(rnd())*13,rnd()*6.283,rnd()]);const b=.5+rnd()*.7;wind.userData.col.set([b*1.4,b*.6,b*.12],i*3)}
// --- crystals growing on the inner core ---
const NC=900,cg=new THREE.ConeGeometry(.032,.2,6);cg.translate(0,.06,0);
const cry=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({color:0xc98a4a,metalness:.35,roughness:.25,emissive:0xff8a30,emissiveIntensity:.12,flatShading:true}),NC);scene.add(cry);cry.frustumCulled=false;
const cb=[];for(let i=0;i<NC;i++){const u=1-2*(i+.5)/NC,a=i*2.39996,s=Math.sqrt(1-u*u);const d=V(Math.cos(a)*s+(rnd()-.5)*.06,u+(rnd()-.5)*.06,Math.sin(a)*s).normalize();cb.push([d,new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().add(V(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(.5)).normalize()),rnd(),.6+rnd()*.9])}
const dm=new THREE.Object3D();
// --- lights, sun, warp ---
const amb=new THREE.AmbientLight(0x5570a0,.7);scene.add(amb);
const sun=new THREE.DirectionalLight(0xfff1dd,2.6);scene.add(sun);
const key=new THREE.DirectionalLight(0x8fd0ff,1.4);key.position.set(-3,4,6);scene.add(key);
const sunBall=new THREE.Mesh(new THREE.SphereGeometry(1.5,48,48),ctx.glow(0xffc060,2.4));scene.add(sunBall);
const sunGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:ctx.spr,color:new THREE.Color(1.1,.5,.14),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sunGlow.scale.set(15,15,1);scene.add(sunGlow);
const warp=ctx.streaks(300);warp.material.color.setRGB(1.3,.6,.15);
const all=[E,wedge,core,atmo,emb,l12,l29,line,hole,ring,iron,mars,lM,lO,sw,field,wind,cry,sunBall,sunGlow,warp,...PA.map(a=>a[0])];
const show=(...g)=>all.forEach(o=>o.visible=g.includes(o));
const shake=(k,t)=>{camera.position.x+=Math.sin(t*67)*k;camera.position.y+=Math.cos(t*51)*k};
const swirl=(t,r0,r1,inward,rate)=>{const p=sw.userData.pos;for(let i=0;i<NS;i++){const b=sb[i];const q=(b[3]+t*rate)%1,r=inward?r1-(r1-r0)*q:r0+(r1-r0)*b[3],a=t*(inward?.25:.9/r);const c=Math.cos(a),s=Math.sin(a);p[i*3]=(b[0]*c-b[2]*s)*r;p[i*3+1]=b[1]*r;p[i*3+2]=(b[0]*s+b[2]*c)*r}sw.userData.g.attributes.position.needsUpdate=true};
return (t,shot,p)=>{
 U.time.value=t;camera.fov=42;ctx.bloom.strength=({tease:.45,drill:.4,ocean:.6,inner:.45,freeze:.4,exit:.6})[shot]??.8;CK.value=({tease:.6,drill:.55,inner:.62,freeze:.5})[shot]??.8;FK.value=({tease:.55,drill:.75})[shot]??.9;skin.emissiveIntensity=0;amb.intensity=.7;key.intensity=1.4;
 core.scale.setScalar(1+.012*Math.sin(t*7));core.rotation.set(0,t*.35,0);core.position.set(0,0,0);
 sun.position.set(-6,4,7);sun.intensity=2.6;E.rotation.set(0,0,0);atmo.scale.setScalar(1);wedge.position.set(0,0,0);wedge.rotation.set(0,0,0);wedge.scale.setScalar(1);
 if(emb){const q=emb.userData.pos;for(let i=0;i<NE;i++){const b=eb[i],k=(b[2]+t*b[3]*.35)%1,r=.6+k*2.6;q[i*3]=Math.sin(b[0]+Math.sin(t+i)*.04)*r;q[i*3+1]=b[1]*r*.6;q[i*3+2]=Math.cos(b[0])*r}emb.userData.g.attributes.position.needsUpdate=true}
 if(shot=='hook'){const o=eOut(cl((p-.1)/.4));show(E,core,atmo,emb,...(o<.97?[wedge]:[]));
  wedge.position.set(o*3.5,o*4.5,o*13);wedge.rotation.set(-o*1.4,o*1.2,o*.8);
  const q=eOut(cl(p/.42));camera.position.copy(lerpV(V(-5,5,38),V(.6,2.1,15),q)).add(V(0,0,-eIn(p)*4.5));ctx.look=V(0,-.85+.35*p,0);ctx.roll=(1-q)*.2;
  shake(p>.08?.16*Math.exp(-(p-.08)*9):0,t)}
 else if(shot=='tease'){show(E,core,emb);const a=-.45+p*.8;camera.position.set(Math.sin(a)*4.3,.75-p*.4,Math.cos(a)*4.3+.2-p*.7);ctx.look=V(0,-.3,0);ctx.roll=.06-p*.1}
 else if(shot=='drill'){const q=ease(cl((p-.4)/.5)),a0=.95;show(E,core,l12,hole,ring,...(q>.02?[line]:[]),...(q>.8?[l29]:[]));
  // dive along the cut face from the surface to the core boundary
  const top=onFace(R,a0,.03),dir=onFace(1,a0,0).multiplyScalar(-1),len=q*(R-RO-.15);
  hole.position.copy(onFace(R-.012,a0,.04));hole.quaternion.setFromUnitVectors(V(0,1,0),dir.clone().multiplyScalar(-1));
  ring.position.copy(hole.position);ring.quaternion.setFromUnitVectors(V(0,0,1),fn);ring.scale.setScalar(1+.25*Math.sin(t*9));
  ctx.setArrow(line,top,dir,Math.max(.01,len));line.userData.sh.scale.x=line.userData.sh.scale.z=.25+.25*q;line.userData.hd.scale.setScalar(.25+.45*q);line.userData.hd.position.y=Math.max(.01,len)+.15*(.25+.45*q);
  l12.position.copy(onFace(R,a0,.05)).addScaledVector(fd,.23).add(V(0,.07,0));l12.material.opacity=1-cl((q-.15)/.25);
  const mid=onFace(R-len*.62,a0,0);l29.position.copy(onFace(RO+.42,a0-.33,.35).add(V(0,.5,0)));
  camera.position.copy(mid).addScaledVector(fn,lerp(1.9,5.2,q)).add(V(0,.15,0)).addScaledVector(fd,-.2*p);ctx.look=mid.clone().add(V(0,-lerp(.22,.2,q),0))}
 else if(shot=='ocean'){show(iron,mars,lO,...(p>.55?[lM]:[]));const q=eOut(cl((p-.5)/.28));
  iron.position.set(-1.68*q,0,0);iron.rotation.y=t*.25;mars.position.set(1.72+(1-q)*9,0,0);mars.rotation.y=t*.4;
  lO.position.set(-1.68*q,2.15,0);lM.position.set(1.72,2.15,0);lM.material.opacity=cl((p-.6)/.12);
  camera.position.copy(lerpV(V(1.2,1.2,6.3),V(0,.5,15.9),ease(cl(p/.6)))).add(V(p*.5,0,0));ctx.look=V(0,-.3-.6*q,0)}
 else if(shot=='inner'){show(core,sw,...PA.map(a=>a[0]));swirl(t,.62,3.2,true,.55);const hit=ease(cl((p-.25)/.4));
  core.scale.setScalar(1.55-.3*hit+.01*Math.sin(t*30)*hit);
  PA.forEach(([a,d],i)=>{const r=2.0-.75*hit+.07*Math.sin(t*10+i);ctx.setArrow(a,d.clone().multiplyScalar(r),d.clone().multiplyScalar(-1),.28);a.visible=p>.12});
  const a=-.3+p*.5;camera.position.set(Math.sin(a)*8.2,.6,Math.cos(a)*8.2-p*.9);ctx.look=V(0,-.5,0);shake(.02*hit,t)}
 else if(shot=='cta'){show(E,core,atmo,emb);const a=-.45+p*.55;camera.position.set(Math.sin(a)*19.5,3.4-p,Math.cos(a)*19.5);ctx.look=V(0,-1.1,0)}
 else if(shot=='shield'){show(E,core,wedge,atmo,field,wind);E.rotation.y=t*.3;core.visible=false;field.rotation.y=t*.15;
  fm.forEach(([m,k,L])=>{const b=.35+.45*Math.pow(.5+.5*Math.sin(t*5-L*1.1+k*.5),2);m.color.setRGB(.1*b,.65*b,1.15*b)});
  const w=wind.userData.pos;for(let i=0;i<NW;i++){const b=wb[i],x=-22+((b[2]+t*.32)%1)*44;let lo=b[0],hi=b[0]+RM+1;for(let j=0;j<11;j++){const m=(lo+hi)/2,r=Math.hypot(x,m);(r<RM||m*m*(1-(RM/r)**3)<b[0]*b[0])?lo=m:hi=m}
   w[i*3]=x;w[i*3+1]=Math.cos(b[1])*hi;w[i*3+2]=Math.sin(b[1])*hi}wind.userData.g.attributes.position.needsUpdate=true;
  sun.position.set(-10,2,4);const a=-.25+p*.5;camera.position.set(Math.sin(a)*(40-p*5),7-p*3,Math.cos(a)*(40-p*5));ctx.look=V(0,-2.6,0)}
 else if(shot=='freeze'){show(core,cry,sw);sun.intensity=1.5;key.intensity=1;swirl(t,.7,2.6,true,.22);const gr=ease(cl(p/.85)),s=1+.45*gr;core.scale.setScalar(s);
  const ry=t*.35;for(let i=0;i<NC;i++){const b=cb[i],g=cl((gr*1.5-b[2]*.6)/.5);dm.position.copy(b[0]).multiplyScalar(RI*s*.985);dm.quaternion.copy(b[1]);dm.scale.set(.5+g*.9,.02+g*b[3],.5+g*.9);dm.updateMatrix();cry.setMatrixAt(i,dm.matrix)}cry.instanceMatrix.needsUpdate=true;cry.rotation.y=ry;
  const a=.5-p*.7;camera.position.copy(lerpV(V(Math.sin(a)*3.1,.9,Math.cos(a)*3.1),V(Math.sin(a)*6.4,.5,Math.cos(a)*6.4),eOut(p)));ctx.look=V(0,-.15-.3*p,0)}
 else { // exit: sunrise over the limb, then plunge through the surface into the core
  const q=eIn(cl((p-.45)/.4)),rise=ease(cl(p/.55));show(E,wedge,atmo,sunBall,sunGlow,warp);E.rotation.set(-.9,2.2+t*.05,0);amb.intensity=.25;key.intensity=.12;skin.emissiveIntensity=2;
  sunBall.position.set(1.2,-1+rise*5.6,-26);sunGlow.position.copy(sunBall.position).add(V(0,0,.5));sun.position.set(2,3.2,-7);sun.intensity=3;
  const d=p>.85;if(d){show(core,warp)}
  camera.position.copy(d?V(0,0,lerp(7,1.1,eIn((p-.85)/.15))):lerpV(V(0,3.1,7.4),V(0,1.7,2.9),q));
  ctx.look=d?V(0,0,0):lerpV(V(0,2.1,0),V(0,.6,0),ease(cl((p-.4)/.3)));camera.fov=42+q*30;ctx.roll=q*.35;
  warp.visible=d;if(d){warp.position.copy(camera.position);warp.userData.update(t,60,5)}}
 camera.updateProjectionMatrix();
};
function lerp(a,b,k){return a+(b-a)*k}
}
