// Neutron star collision: a gold ring, two city-sized stars, a kilonova and a nucleus that gets fat
export default function(ctx){
const {THREE,scene,camera,renderer,rnd,cl,ease,eOut,eIn,back,V,lerpV}=ctx;
ctx.stars(3500);ctx.bloom.strength=.6;ctx.bloom.radius=.5;ctx.bloom.threshold=.45;
const C=(r,g,b)=>new THREE.Color(r,g,b);
const amb=new THREE.AmbientLight(0x8090c0,.5);scene.add(amb);
const key=new THREE.DirectionalLight(0xfff0e0,1.6);key.position.set(-5,7,9);scene.add(key);
const rim=new THREE.DirectionalLight(0x5f8cff,2);rim.position.set(7,2,-5);scene.add(rim);
const pt=new THREE.PointLight(0x66aaff,0,0,2);scene.add(pt);
// env map so the gold actually reads as metal
const es=new THREE.Scene();es.background=C(.03,.03,.06);
[[0,7,2,9,1,4,C(7,6,5)],[-8,0,3,1,9,3,C(5,4,3)],[8,1,-1,1,7,4,C(1.2,2,5)],[2,-7,4,6,1,3,C(1.5,.8,.3)],[0,1,9,1.2,8,1,C(4,3.6,3)]].forEach(a=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a[3],a[4],a[5]),new THREE.MeshBasicMaterial({color:a[6]}));m.position.set(a[0],a[1],a[2]);es.add(m)});
const env=new THREE.PMREMGenerator(renderer).fromScene(es,.03).texture;
const gold=new THREE.MeshStandardMaterial({color:0xffb52e,metalness:1,roughness:.2,envMap:env,envMapIntensity:.6});
const mesh=(g,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
// ---- hand + ring ----
const H=new THREE.Group();scene.add(H);const skin=new THREE.MeshStandardMaterial({color:0xc98262,roughness:.6}),nailM=new THREE.MeshStandardMaterial({color:0xf3bfae,roughness:.25});
[[-1.38,3.0,.1,.39],[-.47,3.75,.03,.43],[.47,3.5,-.03,.42],[1.33,2.55,-.11,.36]].forEach(f=>{const g=new THREE.Group();g.position.set(f[0],0,0);g.rotation.z=f[2];H.add(g);const L=f[1],r=f[3];
 const pts=[[r*1.08,-1],[r*1.05,0],[r*.98,L*.3],[r*1.07,L*.45],[r*.94,L*.62],[r,L*.74],[r*.93,L*.9],[r*.74,L*1.01],[r*.4,L*1.07],[.001,L*1.09]];
 mesh(g,new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(q=>new THREE.Vector2(q[0],q[1]))).getPoints(50),36),skin);
 const n=mesh(g,new THREE.SphereGeometry(1,24,16),nailM,0,L*.93,r*.7);n.scale.set(r*.62,r*.85,r*.32);n.rotation.x=-.12;
 for(const k of[.43,.47])mesh(g,new THREE.TorusGeometry(r*.72,.016,6,24,Math.PI),new THREE.MeshStandardMaterial({color:0x8f5039}),0,L*k,r*.36).rotation.x=Math.PI/2});
const palm=mesh(H,new THREE.SphereGeometry(1,40,32),skin,0,-1.35,-.05);palm.scale.set(1.95,2,.68);
const th=mesh(H,new THREE.CapsuleGeometry(.43,1.7,12,24),skin,-2.1,-.95,.1);th.rotation.z=.72;
mesh(H,new THREE.CylinderGeometry(1.15,1.3,5,32),new THREE.MeshStandardMaterial({color:0x27306e,roughness:.85}),0,-5.3,-.05).scale.z=.75;
const RP=V(.5,.78,0);
const band=new THREE.Group();scene.add(band);
{const pr=[];const R=.485,w=.17,th2=.1;for(let i=0;i<=24;i++){const a=i/24*6.2832,c=Math.cos(a),s=Math.sin(a);pr.push(new THREE.Vector2(R+th2/2+Math.sign(c)*Math.pow(Math.abs(c),.6)*th2*.6,Math.sign(s)*Math.pow(Math.abs(s),.6)*w))}
 mesh(band,new THREE.LatheGeometry(pr,96),gold)}
// ---- neutron stars ----
const nsM=()=>new THREE.ShaderMaterial({uniforms:{t:{value:0},hot:{value:0}},vertexShader:'varying vec3 n,v,q;void main(){q=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
 fragmentShader:`uniform float t,hot;varying vec3 n,v,q;
 float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
 float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){vec3 p=normalize(q)*3.;float a=ns(p*1.3+t*.5)+.5*ns(p*3.-t*.8)+.25*ns(p*7.+t);a/=1.75;float f=pow(1.-max(dot(n,v),0.),2.);
 vec3 c=mix(vec3(.03,.1,.42),vec3(.3,.75,1.35),smoothstep(.32,.68,a));c+=vec3(.9,1.1,1.3)*smoothstep(.62,.8,a)*.8;c+=vec3(.25,.6,1.5)*f*1.3;c=mix(c,vec3(1.6,1.2,.7),hot*.6);gl_FragColor=vec4(c*.62,1.);}`});
const mk=()=>{const g=new THREE.Group();scene.add(g);const b=mesh(g,new THREE.SphereGeometry(1,64,48),nsM());g.userData.m=b.material;
 const at=mesh(g,new THREE.SphereGeometry(1.35,48,32),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.BackSide,vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 n,v;void main(){float f=pow(abs(dot(n,v)),2.5);gl_FragColor=vec4(vec3(.15,.45,1.2)*f*.8,f);}'}));return g};
const A=mk(),B=mk();
// ---- spacetime sheet ----
const gN=90,gS=30,gp=[];{const s=gS/gN*2;for(let i=0;i<=gN;i+=2)for(let j=0;j<gN;j++){const a=-gS+i*s,b=-gS+j*s;gp.push(a,0,b,a,0,b+s,b,0,a,b+s,0,a)}}
const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));
const sheet=new THREE.LineSegments(gg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{a:{value:V(0,0,0)},b:{value:V(0,0,0)},ph:{value:0},amp:{value:1},dep:{value:2},op:{value:1},k:{value:1.3}},
 vertexShader:`uniform vec3 a,b;uniform float ph,amp,dep,k;varying float w,r;void main(){vec3 p=position;r=length(p.xz);float an=atan(p.z,p.x);w=sin(2.*an+k*r-ph)*smoothstep(1.5,5.,r)*3./(2.+r*.35);
 p.y+=w*amp*.55-dep/(.5+distance(p.xz,a.xz))-dep/(.5+distance(p.xz,b.xz));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:'uniform float op,amp;varying float w,r;void main(){float c=clamp(w*amp,0.,1.);vec3 q=mix(vec3(.07,.16,.5),vec3(.75,.3,1.3),c);gl_FragColor=vec4(q,op*(1.-smoothstep(16.,30.,r)));}'}));sheet.frustumCulled=false;scene.add(sheet);
// ---- particles ----
const NP=15000,E=ctx.glowPoints(NP,.16);E.frustumCulled=false;scene.add(E);const ed=[];for(let i=0;i<NP;i++){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u);ed.push([Math.cos(a)*s,u,Math.sin(a)*s,Math.pow(rnd(),.6),rnd(),rnd()*6.283])}
const flush=()=>{E.userData.g.attributes.position.needsUpdate=true;E.userData.g.attributes.color.needsUpdate=true;E.visible=true};
const P=E.userData.pos,K=E.userData.col,put=(i,x,y,z,r,g,b)=>{const j=i*3;P[j]=x;P[j+1]=y;P[j+2]=z;K[j]=r;K[j+1]=g;K[j+2]=b};
const trail=(ang,R,len,br,wid)=>{for(let i=0;i<NP;i++){const e=ed[i],u=e[3]*e[4],s=i&1?Math.PI:0,a=ang+s-u*len,r=R*(1+u*.9)+e[0]*wid*(.3+u),b=br*(1-u)*(.3+e[4]*.6);put(i,Math.cos(a)*r,e[1]*wid*(.3+u),Math.sin(a)*r,b*.3,b*.65,b*1.4)}flush()};
// ---- city ----
const city=new THREE.Group();scene.add(city);{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,64,128);for(let y=3;y<126;y+=7)for(let x=3;x<62;x+=8)if(rnd()<.5){g.fillStyle=rnd()<.7?'#ffc46a':'#9fd0ff';g.globalAlpha=.4+rnd()*.6;g.fillRect(x,y,4,4)}
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const N=1500,im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),new THREE.MeshStandardMaterial({color:0x2a3558,roughness:.6,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.9}),N);const m=new THREE.Matrix4();
 for(let i=0;i<N;i++){const x=(i%50-24.5)*.42+(i%50>24?.25:-.25),z=((i/50|0)-14.5)*.5,d=Math.hypot(x*.7,z);const h=.15+rnd()*.35+Math.exp(-d*d/9)*rnd()*2;m.makeScale(.24+rnd()*.08,h,.28+rnd()*.08);m.setPosition(x,0,z);im.setMatrixAt(i,m)}city.add(im);
 mesh(city,new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({color:0x0a1022,roughness:.5})).rotation.x=-Math.PI/2}
// ---- shock rings, flash ----
const shock=[0,1,2].map(()=>{const r=new THREE.Mesh(new THREE.TorusGeometry(1,.02,8,128),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));r.rotation.x=Math.PI/2;scene.add(r);return r});
const core=new THREE.Sprite(new THREE.SpriteMaterial({map:ctx.spr,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(core);
// ---- nucleus ----
const NN=150,nuc=new THREE.Group();scene.add(nuc);const nb=[];{const pts=[];for(let i=0;i<NN;i++){const y=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-y*y),r=1.95*Math.cbrt(rnd());pts.push(V(Math.cos(a)*s*r,y*r,Math.sin(a)*s*r))}
 for(let it=0;it<60;it++)for(let i=0;i<NN;i++){pts[i].multiplyScalar(.985);for(let j=0;j<i;j++){const d=pts[i].clone().sub(pts[j]),l=d.length()||.01;if(l<.66){d.multiplyScalar((.66-l)/l/2);pts[i].add(d);pts[j].sub(d)}}}
 pts.sort((a,b)=>a.length()-b.length());const sg=new THREE.SphereGeometry(.37,20,14);
 pts.forEach((q,i)=>{const pro=rnd()<.42,m=new THREE.MeshStandardMaterial({color:pro?0xff3b45:0x3d7dff,roughness:.35,metalness:0,envMap:env,envMapIntensity:.35});const o=mesh(nuc,sg,m);const d=q.clone().normalize().add(V(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(.9)).normalize();nb.push({o,q,d,m,c0:m.color.clone(),at:i<36?-1:.04+(i-36)/(NN-36)*.58})})}
const gC=new THREE.Color(0xffb52e);
// ---- earth vs gold ----
const ec=document.createElement('canvas');ec.width=1024;ec.height=512;{const g=ec.getContext('2d');g.fillStyle='#1150ad';g.fillRect(0,0,1024,512);g.filter='blur(3px)';for(let k=0;k<11;k++){const cx=rnd()*1024,cy=130+rnd()*250;for(let i=0;i<34;i++){g.fillStyle=rnd()<.7?'#2f8a3e':'#9a8748';g.beginPath();g.ellipse(cx+(rnd()-.5)*150,cy+(rnd()-.5)*120,12+rnd()*30,10+rnd()*22,rnd()*3,0,7);g.fill()}}g.fillStyle='#f2f6ff';g.fillRect(0,0,1024,34);g.fillRect(0,478,1024,34);for(let i=0;i<120;i++){g.globalAlpha=.35;g.beginPath();g.ellipse(rnd()*1024,rnd()*512,20+rnd()*40,4+rnd()*6,0,0,7);g.fill()}}
const et=new THREE.CanvasTexture(ec);et.colorSpace=THREE.SRGBColorSpace;const earth=mesh(scene,new THREE.SphereGeometry(1,64,48),new THREE.MeshStandardMaterial({map:et,roughness:.7}));
const ng=new THREE.SphereGeometry(1,128,96);{const p=ng.attributes.position,v=V(0,0,0);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=Math.sin(v.x*5+1)*Math.sin(v.y*6+2)*Math.sin(v.z*5)+.5*Math.sin(v.x*11+v.y*9)*Math.sin(v.z*12+v.y*4);v.multiplyScalar(1+n*.055);p.setXYZ(i,v.x,v.y,v.z)}ng.computeVertexNormals()}
const nug=mesh(scene,ng,new THREE.MeshStandardMaterial({color:0xffa51c,metalness:.85,roughness:.42,envMap:env,envMapIntensity:.3}));
const warp=ctx.streaks(320);warp.material.color=C(1.3,.85,.3);
const all=[H,band,A,B,sheet,E,city,core,nuc,earth,nug,warp,...shock];
const two=(ang,R,s,t,hot=0)=>{A.visible=B.visible=true;A.position.set(Math.cos(ang)*R,0,Math.sin(ang)*R);B.position.copy(A.position).multiplyScalar(-1);for(const g of[A,B]){g.scale.setScalar(s);g.rotation.y=t*2;g.userData.m.uniforms.t.value=t;g.userData.m.uniforms.hot.value=hot}
 const u=sheet.material.uniforms;u.a.value.copy(A.position);u.b.value.copy(B.position)};
const SH=(amp,dep,ph,op=1,y=0)=>{sheet.visible=true;const u=sheet.material.uniforms;u.amp.value=amp;u.dep.value=dep;u.ph.value=ph;u.op.value=op;sheet.position.y=y};
const cam=(a,el,d,l)=>{camera.position.set(l.x+Math.sin(a)*Math.cos(el)*d,l.y+Math.sin(el)*d,l.z+Math.cos(a)*Math.cos(el)*d);ctx.look=l};
return (t,shot,p)=>{
 all.forEach(o=>o.visible=false);camera.fov=42;amb.intensity=.5;key.intensity=1.6;rim.intensity=2;pt.intensity=0;E.material.size=.16;E.position.set(0,0,0);band.rotation.set(0,0,0);band.scale.setScalar(1);H.position.set(0,0,0);H.rotation.set(0,0,0);skin.color.set(0xc98262);
 if(shot=='hook'){H.visible=band.visible=true;band.position.copy(RP);band.rotation.z=-.03;band.rotation.y=t*.4;
  const hit=.5,q=cl(p/hit),R=3*(1-eIn(q))+.55,ang=-.6+t*3.2+eIn(q)*7;
  if(p<hit){two(ang,R,.2,t);A.position.add(RP);B.position.add(RP);pt.position.copy(RP).add(V(0,.4,1.6));pt.color.set(0x66aaff);pt.intensity=3+4*q;E.material.size=.09;trail(ang,R,2.2,.9,.12);E.position.copy(RP)}
  else{const s=(p-hit)/(1-hit),e=eOut(s);pt.position.copy(RP).add(V(0,.3,1.9));pt.color.set(0xffb040);pt.intensity=3.5*(1-s*.5);E.material.size=.1;E.position.copy(RP);
   for(let i=0;i<NP;i++){const d=ed[i],r=.55+d[3]*e*4.2,a=Math.atan2(d[2],d[0])+e*1.2,c=Math.hypot(d[0],d[2]),b=(i<6000?1-s*.6:0)*(.25+d[4]*.75);put(i,Math.cos(a)*c*r,d[1]*r*.55,Math.sin(a)*c*r,b*1.3,b*.75,b*.2)}flush();
   shock.slice(0,2).forEach((o,i)=>{const z=cl(s*1.3-i*.2);o.visible=z>0&&z<1;o.position.copy(RP);o.scale.set(.6+eOut(z)*3,.6+eOut(z)*3,.5);o.material.color.setRGB(1.1,.6,.2);o.material.opacity=(1-z)*.7});
   core.visible=s<.22;core.position.copy(RP).add(V(0,0,.7));core.scale.setScalar(1.9*(1-s/.22));core.material.color.setRGB(1.2,1,.8)}
  const z=eOut(cl(p/.35));cam(-.55+p*.6,.22-p*.06,24-13.4*z-p*1,RP.clone().add(V(-.1,-.55,0)));const k=p>hit?Math.exp(-(p-hit)*9)*.16:0;camera.position.x+=Math.sin(t*71)*k;camera.position.y+=Math.cos(t*57)*k}
 else if(shot=='tease'){const a=t*3.4;two(a,2.4,1,t);SH(1.25,2.6,a*2,1,-1.1);trail(a,2.4,1.5,.5,.25);cam(.5+p*.45,.52-p*.08,25-p*5,V(0,-1.6,0));ctx.roll=Math.sin(t*2)*.03}
 else if(shot=='city'){city.visible=true;city.position.y=-3.4;const q=eOut(cl(p/.28));A.visible=true;A.position.set(0,9-9*q+.25+Math.sin(t*1.6)*.1,0);A.scale.setScalar(2.35);A.rotation.y=t*1.2;A.userData.m.uniforms.t.value=t;A.userData.m.uniforms.hot.value=0;
  pt.color.set(0x5fa8ff);pt.position.set(0,-1.2+(1-q)*6,2.9);pt.intensity=45*q;amb.intensity=.35;key.intensity=.3;cam(-.5+p*.8,.13+p*.12,19-p*3,V(0,-1.35,0))}
 else if(shot=='spiral'){const q=eIn(p),R=4.1-2.95*Math.pow(p,1.5),a=t*2.2+Math.pow(p,2.6)*34;two(a,R,1,t,q*.5);SH(.7+p*1,2.4,a*2,.9,-1.2);trail(a,R,1.4+p*2.4,.75+p*.4,.3);cam(.3+p*.6,.62+p*.22,23-p*8,V(0,-1.2,0));const k=q*.12;camera.position.x+=Math.sin(t*63)*k;camera.position.y+=Math.cos(t*51)*k}
 else if(shot=='cta'){const a=t*.7;two(a,3.1,.85,t);A.position.y+=3.2;B.position.y+=3.2;SH(.5,1.5,a*2,.6,1.2);cam(-.2+p*.35,.3,27-p*1.5,V(0,-.4,0))}
 else if(shot=='crash'){E.material.size=.24;const hit=.17;if(p<hit){const q=p/hit,a=t*16;two(a,2.1-1.35*q,1,t,q);SH(1.5,2.4,a*2,.9,-1.2);trail(a,1.4,3,1,.3);cam(.9,.55,13-q*2,V(0,-.8,0))}
  else{const s=(p-hit)/(1-hit),e=eOut(s)*.8+s*.35;
   for(let i=0;i<NP;i++){const d=ed[i];if(i<2600){const sg=i&1?1:-1,y=d[3]*(1+e*11),w=(.1+y*.1)*Math.sqrt(d[4]),b=.55*(1-s*.55);put(i,Math.cos(d[5]+t*4)*w,sg*y,Math.sin(d[5]+t*4)*w,b*.5,b*.75,b*1.5)}
    else{const eq=1-Math.abs(d[1]),r=(.45+d[3]*.75)*e*6.2*(1+.22*Math.sin(d[0]*7)*Math.sin(d[2]*6+d[1]*5)),b=(.18+d[4]*.6)*(.4+1.5*s),k=cl(eq*1.25-.1);put(i,d[0]*r*1.12,d[1]*r*.72,d[2]*r*1.12,b*(.35+k*1),b*(.5-.12*k),b*(1.3-1.15*k))}}flush();
   core.visible=true;core.position.set(0,0,0);core.scale.setScalar(9*Math.exp(-s*16)+1.3);core.material.color.setRGB(1,.85,.75);
   shock.forEach((o,i)=>{const z=cl(s*1.5-i*.16);o.visible=z>0&&z<1;o.position.set(0,0,0);o.scale.set(.5+eOut(z)*7,.5+eOut(z)*7,.6);o.material.color.setRGB(.7,.4,1.3);o.material.opacity=(1-z)*.6});
   SH(1.6*(1-s*.4),0,t*16,.45,-1.2);cam(.9+s*.5,.5-s*.1,15+eOut(s)*10,V(0,-1.3,0));const k=Math.exp(-s*6)*.5;camera.position.x+=Math.sin(t*73)*k;camera.position.y+=Math.cos(t*61)*k}}
 else if(shot=='forge'){nuc.visible=true;const g=ease(cl((p-.72)/.14));nuc.rotation.set(Math.sin(t)*.2,t*.9,0);const wob=p<.72?Math.sin(t*22)*.025:0,pop=1+Math.sin(cl((p-.72)/.2)*Math.PI)*.16;nuc.scale.set((1+wob)*pop,(1-wob)*pop,(1+wob)*pop);
  nb.forEach(n=>{const u=n.at<0?1:cl((p-n.at+.13)/.13);n.o.visible=u>0;n.o.position.copy(n.q).add(V(n.d.x*1.1,n.d.y*1.1,n.d.z*.35).multiplyScalar((1-u)*9));n.m.color.copy(n.c0).lerp(gC,g);n.m.metalness=g;n.m.roughness=.35-g*.13;n.m.envMapIntensity=.35+g*.25;n.m.emissive.setRGB(.05,.16,.5).multiplyScalar(u<1?1.6:0)});
  E.material.size=.1;const s=cl((p-.72)/.28);for(let i=0;i<NP;i++){const d=ed[i];if(s>0&&i<5000){const r=2+eOut(s)*d[3]*6,b=(1-s)*(.4+d[4]*.8);put(i,d[0]*r,d[1]*r,d[2]*r,b*1.3,b*.75,b*.2)}else if(i<9000){const r=3+((d[4]-t*.55)%1+1)%1*9,b=.35*cl((r-3)/3);put(i,d[0]*r,d[1]*r,d[2]*r,b*.25,b*.5,b*1.3)}else put(i,0,0,0,0,0,0)}flush();
  cam(-.3+p*.7,.12,15.5-p*2+g*.6,V(0,-.75,0))}
 else if(shot=='earths'){earth.visible=nug.visible=true;const q=back(cl((p-.16)/.5)),s=.12+1.75*Math.max(0,q);earth.scale.setScalar(.95);earth.position.set(-1.5,1.0,1.4);earth.rotation.set(.3,t*.6,0);nug.scale.setScalar(s);nug.position.set(.9,-.6,-.9);nug.rotation.set(.2,t*.7,0);
  E.material.size=.1;for(let i=0;i<NP;i++){const d=ed[i],u=(d[4]+t*.7)%1,r=s*.9+(1-u)*(1-u)*6,a=d[5]+u*2.5,c=Math.hypot(d[0],d[2]),b=p<.75&&i<4000?.5*Math.sin(u*3.14)*(1-cl((p-.6)/.15)):i<10000?.18*(1-u):0;put(i,.85+Math.cos(a)*c*r,-.45+d[1]*r,-.9+Math.sin(a)*c*r,b*1.3,b*.75,b*.2)}flush();
  cam(-.25+p*.45,.08,16.2-p*1,V(0,-1.1,0))}
 else{const q=ease(cl(p/.42)),z=eIn(cl((p-.3)/.55));H.visible=p<.8;band.visible=true;H.position.set(0,-q*1.2-z*5,0);H.rotation.y=-.15+p*.3;
  const top=V(.45,2.6,1.6);band.position.copy(lerpV(RP,V(.4,5.1,.4),eOut(cl(p/.25))));if(p>.2)band.position.lerp(V(0,1.2,1.5),ease(cl((p-.2)/.25)));band.rotation.x=ease(cl((p-.12)/.3))*Math.PI/2;band.rotation.y=.0;band.scale.setScalar(1+q*1.2);
  pt.color.set(0xffc060);pt.position.copy(band.position).add(V(0,0,2));pt.intensity=6;
  camera.position.copy(lerpV(V(-1.5+p*3,1.6,12.5),V(0,1.2,.6),z));ctx.look=lerpV(V(0,.4,0),V(0,1.2,-9),cl(z*1.5));
  E.material.size=.1;for(let i=0;i<NP;i++){const d=ed[i],a=d[5]+t*2.5,r=1.3+d[3]*(.6+z*2.5),b=i<3500?q*(.2+d[4]*.5)*(1-z*.6):0;put(i,Math.cos(a)*r,Math.sin(a)*r,d[1]*.5-z*d[4]*8,b*1.3,b*.75,b*.2)}flush();E.position.copy(band.position);
  if(p>.55){warp.visible=true;warp.position.copy(camera.position);warp.userData.update(t,35+70*p,2+6*p)}camera.fov=42+cl((p-.45)/.55)*45;ctx.roll=eIn(p)*.8}
 camera.updateProjectionMatrix();
};}
