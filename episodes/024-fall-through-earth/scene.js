// Falling through the Earth: cutaway planet with a pole-to-pole shaft, tunnel interior, and the ice at the far end
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,V,lerpV}=ctx;
ctx.stars(3500);ctx.bloom.strength=.5;ctx.bloom.threshold=.5;
const R=3,RO=1.64,RI=.575,HW=.85,TAU=Math.PI*2;
const time={value:0};
const NOISE=`uniform float time;varying vec3 P;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
`;
const VS='varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const sh=(fs,u={},side=THREE.DoubleSide)=>new THREE.ShaderMaterial({uniforms:{time,...u},vertexShader:VS,fragmentShader:NOISE+fs,side});
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;return t};
scene.add(new THREE.AmbientLight(0x6078a8,.55));
const sun=new THREE.DirectionalLight(0xfff1dd,1.5);sun.position.set(-6,5,8);scene.add(sun);

// ---------- set 1: cutaway Earth, shaft along the axis ----------
const cut=new THREE.Group();scene.add(cut);
const earthTex=tex(2048,1024,(g,w,h)=>{g.fillStyle='#0d3f9a';g.fillRect(0,0,w,h);
 for(let k=0;k<15;k++){const cx=rnd()*w,cy=h*.2+rnd()*h*.6;for(let i=0;i<70;i++){g.fillStyle=rnd()<.7?'#2f7d3a':'#94804a';const x=cx+(rnd()+rnd()-1)*210,y=cy+(rnd()+rnd()-1)*160,a=14+rnd()*32,b=10+rnd()*24,r=rnd()*3;for(const d of [-w,0,w]){g.beginPath();g.ellipse(x+d,y,a,b,r,0,7);g.fill()}}}
 g.fillStyle='#eef4ff';g.fillRect(0,0,w,h*.09);g.fillRect(0,h*.91,w,h*.09);
 for(let i=0;i<150;i++){g.globalAlpha=.15+rnd()*.3;g.fillStyle='#fff';g.beginPath();g.ellipse(rnd()*w,h*.1+rnd()*h*.8,14+rnd()*34,3+rnd()*7,0,0,7);g.fill()}});
const sg=new THREE.SphereGeometry(R,96,64,Math.PI/2+HW,TAU-2*HW);
cut.add(new THREE.Mesh(sg,new THREE.MeshStandardMaterial({map:earthTex,roughness:.75})));
const fgeo=new THREE.CircleGeometry(R*.998,96,-Math.PI/2,Math.PI);
[HW,-HW].forEach((a,i)=>{const f=new THREE.Mesh(fgeo,sh(`void main(){float r=length(P);float n=fbm(P*3.+${i*8+3}.+vec3(0,time*.12,0));vec3 c;
 if(r>2.9)c=vec3(.34,.24,.15);
 else if(r>${RO}){float k=(r-${RO})/1.26;c=mix(vec3(.55,.10,.015),vec3(.17,.035,.02),k)*(.5+n);c*=.7+.3*smoothstep(0.,.03,abs(r-2.55));}
 else if(r>${RI}){float w=fbm(P*3.+2.*vec3(fbm(P*2.+time*.25),fbm(P*2.+5.-time*.2),0.));c=mix(vec3(.45,.06,.0),vec3(1.,.42,.05),smoothstep(.25,.7,w))*.85;}
 else c=mix(vec3(1.,.62,.16),vec3(1.15,.85,.4),ns(P*9.+time*.3))*(.85+.15*(1.-r/${RI}));
 c+=vec3(.9,.4,.08)*exp(-abs(r-${RO})*26.)*.5;
 float lum=r<${RI}?.62:(r<${RO}?.42:.5);gl_FragColor=vec4(c*lum,1.);}`));f.rotation.y=-Math.PI/2+a;cut.add(f)});
const atmo=new THREE.Mesh(new THREE.SphereGeometry(R*1.07,64,64),new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,
 vertexShader:'varying vec3 N;varying vec3 W;void main(){N=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);W=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
 fragmentShader:'varying vec3 N;varying vec3 W;void main(){float f=pow(clamp(abs(dot(N,W))*2.3,0.,1.),2.);gl_FragColor=vec4(vec3(.12,.4,1.)*f*.8,f);}'}));cut.add(atmo);
// shaft: dark core with bright cyan walls
const SL=R*2+.1,shaft=new THREE.Group();cut.add(shaft);shaft.position.z=.26;
const tubeGeo=new THREE.PlaneGeometry(.3,SL);
shaft.add(new THREE.Mesh(tubeGeo,new THREE.MeshBasicMaterial({color:0x04182c})));
const cy=new THREE.Color(.05,.55,.8);
[-.16,.16].forEach(x=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.025,SL,.03),new THREE.MeshBasicMaterial({color:cy}));m.position.x=x;shaft.add(m)});
const caps=[1,-1].map(s=>{const m=new THREE.Mesh(new THREE.TorusGeometry(.2,.035,10,40),new THREE.MeshBasicMaterial({color:cy}));m.rotation.x=Math.PI/2;m.position.set(0,s*(R+.03),.1);cut.add(m);return m});
const drill=new THREE.Mesh(new THREE.SphereGeometry(.17,24,24),ctx.glow(0xffffff,2));cut.add(drill);
// air being pumped out of the top
const NA=1500,air=ctx.glowPoints(NA,.07),ab=[];cut.add(air);
for(let i=0;i<NA;i++){ab.push([rnd(),rnd()-.5,rnd()-.5,.5+rnd()]);air.userData.col.set([.35,.75,1],i*3)}
// fall trail
const NT=900,trail=ctx.glowPoints(NT,.1),tb=[];cut.add(trail);for(let i=0;i<NT;i++)tb.push([rnd(),(rnd()-.5)*.2,(rnd()-.5)*.1]);
const setTrail=(yf,ph)=>{const {pos,col,g}=trail.userData;for(let i=0;i<NT;i++){const b=tb[i],lag=b[0]*.75,y=yf(ph-lag);pos.set([b[1]*(1-b[0]*.6),y,.3+b[2]],i*3);const k=Math.pow(1-b[0],1.6)*.75;col.set([k*.5,k*1.1,k*1.3],i*3)}g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true};
const A=ctx.astro(),PULL=new THREE.Color(1.5,.95,.12);
const arrows=[0,1,2,3,4,5,6,7].map(()=>ctx.arrow(new THREE.Color(.08,.75,1.05)));
arrows.forEach(a=>a.children.forEach(m=>{m.material.depthTest=false;m.renderOrder=5}));
const pull=ctx.arrow(PULL);

// ---------- set 2: inside the tunnel (falling along -z) ----------
const tun=new THREE.Group();scene.add(tun);
const TS={value:0},TD={value:0};
const wall=new THREE.Mesh(new THREE.CylinderGeometry(2,2,90,64,1,true),sh(`uniform float s;uniform float d;void main(){
 float a=atan(P.x,P.z);vec3 q=vec3(cos(a)*2.,sin(a)*2.,(P.y+s)*.35);float n=fbm(q*1.6),m=fbm(q*3.5+9.);
 vec3 rock=mix(vec3(.07,.055,.05),vec3(.34,.25,.19),n*n*1.6);
 vec3 mant=mix(vec3(.13,.02,.01),vec3(.85,.19,.02),smoothstep(.4,.72,n))*(.6+m);
 vec3 iron=mix(vec3(.55,.10,.0),vec3(1.1,.55,.1),smoothstep(.3,.7,n));
 vec3 c=mix(rock,mant,smoothstep(.1,.45,d));c=mix(c,iron,smoothstep(.55,.95,d));
 float dist=clamp(length((modelMatrix2*vec4(P,1.)).xyz-cameraPosition)/42.,0.,1.);
 vec3 far=mix(vec3(.01,.015,.03),vec3(1.,.5,.12),smoothstep(.1,.8,d));
 gl_FragColor=vec4(mix(c*.34,far*.45,dist*dist),1.);}`.replace('uniform float s;','uniform mat4 modelMatrix2;uniform float s;'),{s:TS,d:TD,modelMatrix2:{value:new THREE.Matrix4()}},THREE.BackSide));
wall.rotation.x=Math.PI/2;wall.updateMatrix();wall.material.uniforms.modelMatrix2.value.copy(wall.matrix);tun.add(wall);
const rings=[];for(let i=0;i<14;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(1.95,.035,8,72),new THREE.MeshBasicMaterial({color:cy}));tun.add(r);rings.push(r)}
const NS=500,sp=new Float32Array(NS*6),sb=[];for(let i=0;i<NS;i++){const a=rnd()*TAU,r=.9+rnd()*1;sb.push([Math.cos(a)*r,Math.sin(a)*r,rnd()*50])}
const sGeo=new THREE.BufferGeometry();sGeo.setAttribute('position',new THREE.BufferAttribute(sp,3));
const sMat=new THREE.LineBasicMaterial({color:new THREE.Color(.6,.85,1),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
const lines=new THREE.LineSegments(sGeo,sMat);lines.frustumCulled=false;tun.add(lines);
// s = distance fallen, v = 0..1 speed, d = depth 0..1
const setTun=(s,v,d)=>{TS.value=-s;TD.value=d;rings.forEach((r,i)=>{r.position.z=((i*5+s)%70)-55});
 for(let i=0;i<NS;i++){const b=sb[i],z=((b[2]+s*1.3)%50)-42,L=.1+v*4;sp.set([b[0],b[1],z,b[0],b[1],z-L],i*6)}sGeo.attributes.position.needsUpdate=true;sMat.opacity=.1+v*.5};
const tl=new THREE.PointLight(0xffa860,0,0,1.5);scene.add(tl);

// ---------- set 3: polar ice with the hole ----------
const ice=new THREE.Group();scene.add(ice);
const HR=1.15,gGeo=new THREE.RingGeometry(HR,60,90,60);{const p=gGeo.attributes.position;for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getY(i));if(r>HR+.1)p.setZ(i,(rnd()-.4)*.12*Math.min(3,r*.2)+(r>14?rnd()*1.4:0))}gGeo.computeVertexNormals()}
const ground=new THREE.Mesh(gGeo,new THREE.MeshStandardMaterial({color:0x3f6496,roughness:.85,flatShading:true}));ground.rotation.x=-Math.PI/2;ice.add(ground);
const well=new THREE.Mesh(new THREE.CylinderGeometry(HR,HR*.96,16,64,1,true),sh(`void main(){float k=(8.-P.y)/16.;float n=fbm(vec3(P.x*2.,P.y*.8,P.z*2.));vec3 c=mix(vec3(.10,.30,.5),vec3(.28,.12,.08),smoothstep(.05,.3,k));c=mix(c,vec3(1.1,.45,.08),smoothstep(.3,1.,k));gl_FragColor=vec4(c*(.5+n*.8)*.35,1.);}`,{},THREE.BackSide));well.position.y=-8;ice.add(well);
const wb=new THREE.Mesh(new THREE.CircleGeometry(HR,48),ctx.glow(0xff8a20,.6));wb.rotation.x=-Math.PI/2;wb.position.y=-15.9;ice.add(wb);
const rim=new THREE.Mesh(new THREE.TorusGeometry(HR,.05,10,80),new THREE.MeshBasicMaterial({color:cy}));rim.rotation.x=Math.PI/2;rim.position.y=.03;ice.add(rim);
const hl=new THREE.PointLight(0xff9a40,4,0,2);hl.position.set(0,-.8,0);ice.add(hl);
for(let i=0;i<34;i++){const a=rnd()*TAU,r=7+rnd()*16,s=.4+rnd()*1.3;const m=new THREE.Mesh(new THREE.IcosahedronGeometry(s,0),new THREE.MeshStandardMaterial({color:0x7fb0e0,roughness:.35,flatShading:true}));m.position.set(Math.cos(a)*r,0,Math.sin(a)*r);m.scale.y=.6+rnd();m.rotation.y=rnd()*6;if(m.position.z<4)ice.add(m)}
const peng=(x,z)=>{const g=new THREE.Group(),bk=ctx.mat(0x20283a),wh=ctx.mat(0xe8eef8),or=ctx.mat(0xff9a20);const add=(geo,m,px,py,pz,sx=1,sy=1,sz=1,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);o.scale.set(sx,sy,sz);o.rotation.z=rz;g.add(o);return o};
 const S=new THREE.SphereGeometry(1,24,20);add(S,bk,0,.5,0,.32,.5,.3);add(S,wh,0,.46,.08,.25,.42,.25);add(S,bk,0,1.08,0,.22,.22,.22);add(S,wh,-.08,1.1,.14,.08,.09,.08);add(S,wh,.08,1.1,.14,.08,.09,.08);add(S,bk,-.08,1.11,.215,.03,.035,.02);add(S,bk,.08,1.11,.215,.03,.035,.02);
 const k=add(new THREE.ConeGeometry(.06,.2,12),or,0,1.02,.27);k.rotation.x=Math.PI/2;
 g.userData.w=[-1,1].map(s=>add(S,bk,s*.33,.6,0,.07,.32,.16,s*.35));add(S,or,-.12,.03,.14,.12,.04,.17);add(S,or,.12,.03,.14,.12,.04,.17);g.position.set(x,0,z);g.rotation.y=Math.atan2(-x,-z+2.5);ice.add(g);return g};
const pg=[peng(-2.05,-.5),peng(2.1,-.3),peng(-1.2,-1.9),peng(1.45,-1.75)];
// aurora curtain
const au=new THREE.Mesh(new THREE.PlaneGeometry(110,26,120,1),new THREE.ShaderMaterial({uniforms:{time},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
 vertexShader:'uniform float time;varying vec2 u;void main(){u=uv;vec3 p=position;p.z+=sin(p.x*.15+time*.6)*5.;p.y+=sin(p.x*.09-time*.4)*2.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
 fragmentShader:'uniform float time;varying vec2 u;void main(){float r=.55+.45*sin(u.x*70.+time*1.3+sin(u.x*23.)*3.);float v=smoothstep(0.,.12,u.y)*pow(1.-u.y,1.7);vec3 c=mix(vec3(.05,.95,.5),vec3(.4,.15,.95),u.y*1.3);gl_FragColor=vec4(c*v*r*.55,1.);}'}));au.position.set(0,17,-45);ice.add(au);

const sets={cut,tun,ice};
const show=(s,...on)=>{for(const k in sets)sets[k].visible=k==s;[drill,air,trail].forEach(o=>o.visible=on.includes(o));A.visible=on.includes(A);pull.visible=on.includes(pull);arrows.forEach(a=>a.visible=on.includes(arrows))};
const put=(pos,s,rx=0,ry=0,rz=0)=>{A.position.copy(pos);A.scale.setScalar(s);A.rotation.set(rx,ry,rz)};
const fallY=ph=>R*1.02*Math.cos(Math.max(0,ph)); // simple harmonic fall: 0 top, PI bottom
return (t,shot,p)=>{
 time.value=t;camera.fov=42;ctx.tint(A,0,1);shaft.scale.y=1;shaft.position.y=0;tl.intensity=0;cut.rotation.set(0,0,0);caps.forEach(c=>{c.visible=true;c.scale.setScalar(1+.12*Math.sin(t*6))});
 sun.position.set(-6,5,8);sun.intensity=1.5;
 if(shot=='hook'){show('cut',A,trail);const q=eOut(cl(p/.32)),ph=.15+ease(cl((p-.04)/.9))*(Math.PI-.25);
  put(V(0,fallY(ph),.55),.6,0,t*2,t*3);setTrail(fallY,ph);
  camera.position.copy(lerpV(V(9,10,52),V(1.6,1.6,16.2),q)).add(V(-p*1.8,-p*1.2,0));const k=(1-q)*.3;camera.position.x+=Math.sin(t*61)*k;ctx.roll=(1-q)*.35;ctx.look=V(0,-1.3,0)}
 else if(shot=='tease'){show('ice',A);const q=eIn(cl((p-.3)/.7));
  put(V(0,1.15-q*9.5,.0),.72,-.3-p*1.2,0,Math.sin(t*5)*.25);hl.intensity=4;pg.forEach(g=>g.visible=false);
  camera.position.copy(lerpV(V(2.6,4.6,7.4),V(.3,7.6,2.6),ease(p)));ctx.look=V(0,-.1-p*1.6,0)}
 else if(shot=='rules'){const d=ease(cl(p/.3));const a1=cl((p-.34)/.3),hot=cl((p-.66)/.12);
  show('cut',p<.33?drill:null,p>=.32&&p<.72?air:null);shaft.scale.y=Math.max(.001,d);shaft.position.y=(1-d)*SL/2;caps[1].visible=d>.98;
  drill.position.set(Math.sin(t*80)*.02,R-d*SL,.3);drill.scale.setScalar(1+.35*Math.sin(t*50));
  const {pos,g}=air.userData;for(let i=0;i<NA;i++){const b=ab[i],s=-R+((b[0]+a1*b[3]*1.7)*SL);const over=Math.max(0,s-R);pos.set(s>R+2.6?[0,99,0]:[b[1]*(.24+over*.9),s,.25+b[2]*(.1+over*.9)],i*3)}g.attributes.position.needsUpdate=true;air.material.opacity=cl((p-.32)/.04)*cl((.72-p)/.06);
  const an=-.45+p*.8,D=16.2-hot*ease(hot)*6.2;camera.position.set(Math.sin(an)*D,1.8-p*1.2,Math.cos(an)*D);ctx.look=V(0,-1.3+hot*.35,0);ctx.roll=hot*.06*Math.sin(t*9)}
 else if(shot=='speed'){show('tun',A);const s=6*p+95*p*p*p,v=p;setTun(s,v,p*.95);
  const k=.02+p*.07;put(V(Math.sin(t*1.7)*.18,.55+Math.cos(t*2.1)*.12,-5.4+p*.9),.92,-1.15+Math.sin(t*3)*.12,Math.sin(t*2)*.15,Math.sin(t*1.3)*.35);
  camera.position.set(Math.sin(t*67)*k,Math.cos(t*53)*k,0);ctx.look=V(0,-.35,-6);camera.fov=46+p*26;ctx.roll=Math.sin(t*1.1)*.28;tl.position.set(0,0,-9);tl.intensity=3+p*5}
 else if(shot=='center'){show('cut',A,arrows);const q=eOut(cl(p/.25));put(V(0,0,.75),.62,Math.sin(t)*.25,t*.6,t*.45);
  arrows.forEach((a,i)=>{const an=i/8*TAU,g=eOut(cl((p-.34-(i%4)*.02)/.14)),dir=V(Math.cos(an),Math.sin(an),0);const L=(.34+.06*Math.sin(t*7))*g;a.visible=g>0.01;ctx.setArrow(a,V(0,0,.75).addScaledVector(dir,.62),dir,L);a.scale.setScalar(1)});
  camera.position.copy(lerpV(V(0,.2,15),V(Math.sin(t*.5)*.5,.1,7.6),q)).add(V(0,0,-p*.5));ctx.look=V(0,-.45,0)}
 else if(shot=='cta'){show('cut',A,trail);const ph=t*1.5;put(V(0,fallY(ph%TAU),.55),.55,0,t,t*2);setTrail(x=>R*1.02*Math.cos(x),ph);
  const a=-.35+p*.5;camera.position.set(Math.sin(a)*23,2.5,Math.cos(a)*23);ctx.look=V(0,-.6,0)}
 else if(shot=='brakes'){const B=.45;const s=p<B?p*160:72+60*(1-Math.pow(1-(p-B)/(1-B),2.4));const br=cl((p-B)/(1-B)),v=p<B?1:Math.pow(1-br,1.4);
  show('tun',A,br>0?pull:null);setTun(s,v,.95-.8*ease(br));const k=v*.07;
  // look back at the traveller coming toward us, head first
  if(p<B){put(V(0,.6,-7.5+eIn(p/B)*6.2),.95,-1.2,0,t*1.5);camera.position.set(Math.sin(t*67)*k,Math.cos(t*53)*k,0);ctx.look=V(0,-.3,-6);camera.fov=70}
  else{put(V(0,.3,-4.9),.95,-.55,Math.sin(t*3)*.2,Math.sin(t*2)*.15);camera.position.set(Math.sin(t*67)*k,.1+Math.cos(t*53)*k,0);ctx.look=V(0,-.35,-6);camera.fov=64-br*14;ctx.setArrow(pull,V(.95,1.5,-4.6),V(0,-1,.0),.35+1.15*eOut(cl(br/.35)))}
  ctx.roll=Math.sin(t*1.3)*.25*v;tl.position.set(0,1,-2);tl.intensity=4+3*v}
 else if(shot=='far'){show('ice',A);pg.forEach((g,i)=>{g.visible=true;const w=Math.sin(t*16+i)*.5*cl((p-.2)/.1);g.userData.w[0].rotation.z=-.35-.5-w;g.userData.w[1].rotation.z=.35+.5+w;g.position.y=Math.abs(Math.sin(t*7+i*1.7))*.16*cl((p-.15)/.1)});
  const u=(p-.47)/.47,y=1.95-Math.sign(u)*u*Math.abs(u)*6.2*1;put(V(0,y,0),.8,0,.25*Math.sin(t*2),Math.PI*ease(cl((p-.38)/.45)));
  hl.intensity=4;camera.position.copy(lerpV(V(-1.2,1.7,10.6),V(1.1,2.3,8.6),ease(p)));ctx.look=V(0,.55,0)}
 else if(shot=='yoyo'){show('cut',A,trail);const ph=p*TAU*1.5+.2;put(V(0,R*1.02*Math.cos(ph),.55),.66,0,t*2,ph);setTrail(x=>R*1.02*Math.cos(x),ph);
  const a=.5-p;camera.position.set(Math.sin(a)*15.6,1.2+Math.sin(p*3)*.8,Math.cos(a)*15.6);ctx.look=V(0,-1.3,0);ctx.roll=Math.cos(ph)*.06}
 else {pg.forEach(g=>{g.visible=true;g.position.y=0});const q=cl(p/.5);
  if(p<.5){show('ice',A);put(V(0,1.3-eIn(q)*12,0),.7,-.4-q,0,q*2);hl.intensity=4;camera.position.copy(lerpV(V(0,6.2,6.2),V(0,2.2,.5),eIn(q)));ctx.look=V(0,-1-q*2,0);ctx.roll=q*.4}
  else{const r=(p-.5)/.5;show('tun');setTun(20+r*r*130,.4+r*.6,r);camera.position.set(0,0,0);ctx.look=V(0,0,-5);camera.fov=55+r*50;ctx.roll=.4+r*1.4}}
 camera.updateProjectionMatrix();
};}
