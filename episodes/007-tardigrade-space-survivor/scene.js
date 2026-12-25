// Tardigrade episode: one deformable water bear (uncurled <-> dried "tun") moved between space, a micro world and moss.
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV}=ctx;
ctx.bloom.strength=.5;ctx.bloom.threshold=.6;
const starF=ctx.stars(3500);
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
// ---- tardigrade ----
const skinTex=tex(512,256,(g,w,h)=>{g.fillStyle='#d8d8d8';g.fillRect(0,0,w,h);for(let i=0;i<1500;i++){const b=rnd()<.5?90:255;g.fillStyle=`rgba(${b},${b},${b},.13)`;g.beginPath();g.arc(rnd()*w,rnd()*h,1+rnd()*5,0,7);g.fill()}});
const NS=72,NR=36;
const wet=new THREE.Color(.62,.24,.13),dryC=new THREE.Color(.5,.2,.05);
const prof=s=>{ // radius along the body, 0 = tail, 1 = snout
 const e=Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,s*1.02))),.5);return (.60*e*(1-.42*Math.pow(s,3)))+(s>.93?.05*(1-s)/.07:0)};
function bear(){
 const G=new THREE.Group(),pos=new Float32Array((NS+1)*(NR+1)*3),uv=new Float32Array((NS+1)*(NR+1)*2),idx=[];
 for(let i=0;i<=NS;i++)for(let j=0;j<=NR;j++){uv.set([i/NS*2,j/NR],(i*(NR+1)+j)*2);if(i<NS&&j<NR){const a=i*(NR+1)+j,b=a+NR+1;idx.push(a,a+1,b,b,a+1,b+1)}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(idx);
 const m=new THREE.MeshStandardMaterial({color:wet.clone(),map:skinTex,bumpMap:skinTex,bumpScale:2,roughness:.42,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.6); totalEmissiveRadiance+=vec3(.25,.55,.85)*fr*.55+diffuseColor.rgb*.06;')};
 const body=new THREE.Mesh(geo,m);body.frustumCulled=false;G.add(body);
 const clawM=mat(0xfff0c8,{emissive:0x55401c}),eyeM=mat(0x08060a,{roughness:.1}),mouthM=mat(0x5a2018);
 const legs=[];for(let k=0;k<4;k++)for(const sd of [-1,1]){const L=new THREE.Group();
  const up=new THREE.Mesh(new THREE.CapsuleGeometry(.155,.28,8,16),m);up.position.y=-.16;L.add(up);
  const ft=new THREE.Mesh(new THREE.SphereGeometry(.135,16,12),m);ft.position.y=-.4;L.add(ft);
  for(let c=0;c<4;c++){const cw=new THREE.Mesh(new THREE.ConeGeometry(.024,.19,8),clawM);cw.position.set((c-1.5)*.065,-.55,.02);cw.rotation.set(Math.PI+.25,0,(c-1.5)*-.22);L.add(cw)}
  L.userData={s:.2+k*.2,sd,k};G.add(L);legs.push(L)}
 const eyes=[-1,1].map(sd=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.05,16,12),eyeM);e.userData.sd=sd;G.add(e);return e});
 const mouth=new THREE.Mesh(new THREE.TorusGeometry(.12,.05,12,28),m),hole=new THREE.Mesh(new THREE.CircleGeometry(.11,24),mouthM);G.add(mouth);G.add(hole);
 const P={},spine=(s,c)=>{const len=2.7-1.05*c,th=.75*c+.18;const R=len/th,a=(s-.5)*th;P.x=R*Math.sin(a);P.y=R*(Math.cos(a)-1)+.25*c;P.tx=Math.cos(a);P.ty=-Math.sin(a);return P};
 // c: 0 awake, 1 curled dry ball; walk = leg phase
 G.userData.pose=(c,walk=0,amp=.4,wig=0)=>{
  for(let i=0;i<=NS;i++){const s=i/NS,q=spine(s,c);const seg=1+(.055+.03*c)*Math.sin(s*Math.PI*2*5.5)+(c*.022)*Math.sin(s*80);
   const r=(prof(s)*(1-c)+c*.68*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(2*s-1),2.4))))*seg;const wz=Math.sin(walk*.5+s*3)*.06*(1-c)+wig*Math.sin(s*4);
   for(let j=0;j<=NR;j++){const a=j/NR*6.2832,ca=Math.cos(a),sa=Math.sin(a),rr=r*(1+c*.03*Math.sin(a*9+s*20));
    const u=ca*rr*.96;pos.set([q.x-q.ty*u,q.y+q.tx*u,sa*rr+wz],(i*(NR+1)+j)*3)}}
  geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
  legs.forEach(L=>{const {s,sd,k}=L.userData,q=spine(s,c),r=prof(s)*(1-.12*c);const u=-r*.55;
   L.position.set(q.x-q.ty*u,q.y+q.tx*u,sd*r*.62);const ph=walk+k*1.6+(sd>0?Math.PI:0);
   L.rotation.set(-sd*(.5-.4*c),0,Math.atan2(q.ty,q.tx)+Math.sin(ph)*amp*(1-c)+(k==0?-.5:0)*(1-c));L.scale.setScalar(Math.max(.001,1-c*.97))});
  const h=spine(.86,c),hr=prof(.86)*(1-.12*c);eyes.forEach(e=>{const u=hr*.45;e.position.set(h.x-h.ty*u,h.y+h.tx*u,e.userData.sd*hr*.86);e.scale.setScalar(Math.max(.001,1-c))});
  const n=spine(.985,c);for(const o of [mouth,hole]){o.position.set(n.x+n.tx*(o==hole?.035:.0),n.y+n.ty*(o==hole?.035:.0),Math.sin(walk*.5+2.95)*.06*(1-c));o.rotation.set(0,Math.PI/2,0);o.rotation.order='ZYX';o.rotation.z=Math.atan2(n.ty,n.tx);o.scale.setScalar(Math.max(.001,1-c))}
  m.color.copy(wet).lerp(dryC,c);m.roughness=.42+.45*c};
 G.userData.m=m;scene.add(G);return G}
function mat(c,o){return ctx.mat(c,o)}
const A=bear(),B=bear(),C=bear();
// ---- space ----
const space=new THREE.Group();scene.add(space);
const earthTex=tex(1024,512,(g,w,h)=>{g.fillStyle='#0c3f96';g.fillRect(0,0,w,h);g.filter='blur(4px)';
 for(let k=0;k<11;k++){const cx=rnd()*w,cy=h*.2+rnd()*h*.6;for(let i=0;i<40;i++){g.fillStyle=rnd()<.7?'#2f7d3a':'#94804a';g.beginPath();g.ellipse(cx+(rnd()-.5)*170,cy+(rnd()-.5)*110,8+rnd()*34,6+rnd()*22,rnd()*3,0,7);g.fill()}}
 for(let i=0;i<260;i++){g.fillStyle=`rgba(255,255,255,${.15+rnd()*.4})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,10+rnd()*45,2+rnd()*7,(rnd()-.5)*.5,0,7);g.fill()}});
const earth=new THREE.Mesh(new THREE.SphereGeometry(16,96,96),new THREE.MeshStandardMaterial({map:earthTex,roughness:.8}));space.add(earth);
const atmo=new THREE.Mesh(new THREE.SphereGeometry(17,96,96),new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,
 vertexShader:'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
 fragmentShader:'varying vec3 n;varying vec3 v;void main(){float f=pow(abs(dot(n,v)),1.6);gl_FragColor=vec4(vec3(.25,.55,1.3)*f*1.9,f);}'}));space.add(atmo);
earth.position.set(-7,-17,-22);atmo.position.copy(earth.position);
// open satellite tray carrying dried tuns
const sat=new THREE.Group();space.add(sat);
const steel=mat(0x4a5464,{metalness:.3,roughness:.6}),gold=mat(0x9a6212,{metalness:.3,roughness:.6});
const dish=new THREE.Mesh(new THREE.CylinderGeometry(2.1,1.8,.5,48),gold);dish.position.y=-.75;sat.add(dish);
const rim=new THREE.Mesh(new THREE.TorusGeometry(2.1,.09,12,64),steel);rim.rotation.x=Math.PI/2;rim.position.y=-.5;sat.add(rim);
const lid=new THREE.Group();const lidM=new THREE.Mesh(new THREE.CylinderGeometry(2.1,2.1,.14,48),steel);lidM.position.x=-2.1;lid.add(lidM);lid.position.set(-2.1,-.42,0);sat.add(lid);
for(const sd of [-1,1]){const pn=new THREE.Mesh(new THREE.BoxGeometry(.1,1.5,2.6),mat(0x1a3f9c,{metalness:.5,roughness:.25,emissive:0x0a1c55}));pn.position.set(0,-.9,sd*3.6);pn.rotation.z=Math.PI/2;sat.add(pn);
 const rod=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.1,8),steel);rod.rotation.x=Math.PI/2;rod.position.set(0,-.9,sd*2);sat.add(rod)}
// ---- micro world ----
const micro=new THREE.Group();scene.add(micro);
const NM=1400,mote=ctx.glowPoints(NM,.11),mb=[];micro.add(mote);for(let i=0;i<NM;i++){mb.push([(rnd()-.5)*26,(rnd()-.5)*26,-14+rnd()*17,rnd()*6]);const b=.12+rnd()*.4;mote.userData.col.set([b*.25,b*.8,b],i*3)}
const floorM=mat(0x12363a,{roughness:.9});const fg=new THREE.PlaneGeometry(50,40,90,70);fg.rotateX(-Math.PI/2);{const p=fg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,Math.sin(x*1.3)*.12+Math.cos(z*1.7+x)*.12+(rnd()-.5)*.09)}fg.computeVertexNormals()}
const floor=new THREE.Mesh(fg,floorM);floor.position.y=-1.18;micro.add(floor);
const sg=new THREE.IcosahedronGeometry(1.25,5);{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),k=1+.13*Math.sin(v.x*2.7+1)*Math.cos(v.y*2.3)+.07*Math.sin(v.z*5+v.x*3)+.02*Math.sin(v.y*17+v.z*13);p.setXYZ(i,v.x*k,v.y*k*.9,v.z*k)}sg.computeVertexNormals()}
const sand=new THREE.Mesh(sg,mat(0xe0a64a,{roughness:.3,emissive:0x3a2204}));sand.position.set(.1,.0,-2.3);micro.add(sand);
// water leaving / returning
const NW=2600,wat=ctx.glowPoints(NW,.085),wb=[];scene.add(wat);for(let i=0;i<NW;i++){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u);wb.push([Math.cos(a)*s,u,Math.sin(a)*s,rnd(),.5+rnd()]);const b=.4+rnd()*.6;wat.userData.col.set([b*.12,b*.6,b*1.2],i*3)}
const waterM=new THREE.MeshPhysicalMaterial({color:0x49b8ff,transparent:true,opacity:.34,roughness:.05,emissive:0x0a3d77,depthWrite:false});
const drop=new THREE.Mesh(new THREE.SphereGeometry(1,48,48),waterM);scene.add(drop);
// heartbeat line
const NE=240,eg=new THREE.BufferGeometry(),ep=new Float32Array(NE*3);eg.setAttribute('position',new THREE.BufferAttribute(ep,3));
const ekg=new THREE.Group();const EN=170,beads=new THREE.InstancedMesh(new THREE.SphereGeometry(.035,8,8),ctx.glow(0x20d880,.85),EN*4);beads.frustumCulled=false;ekg.add(beads);scene.add(ekg);const M4=new THREE.Matrix4();
const beat=x=>{const f=((x%1)+1)%1;return f<.08?Math.sin(f/.08*Math.PI)*.25:f<.14?0:f<.18?-(f-.14)*6:f<.24?-.24+(f-.18)*28:f<.30?1.44-(f-.24)*33:f<.34?-.54+(f-.30)*13:0};
// ---- moss + home ----
const moss=new THREE.Group();scene.add(moss);
{const lm=[0x2f8f2f,0x4fb53a,0x1f6f2c].map(c=>mat(c,{roughness:.6,side:THREE.DoubleSide,emissive:new THREE.Color(c).multiplyScalar(.09)}));const N=130,lf=new THREE.SphereGeometry(.5,8,6);lf.scale(.2,1,.07);lf.translate(0,.45,0);
 const im=lm.map(m=>{const o=new THREE.InstancedMesh(lf,m,N*12);o.count=0;o.frustumCulled=false;moss.add(o);return o});const sm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.05,.08,1,6),lm[2],N);sm.frustumCulled=false;moss.add(sm);const o=new THREE.Object3D();
 for(let i=0;i<N;i++){const x=(rnd()-.5)*22,z=-9+rnd()*13;let h=.8+rnd()*1.8;if(z>-1.6)h=.35+rnd()*.35;o.position.set(x,-1.4+h/2,z);o.rotation.set(0,0,0);o.scale.set(1,h,1);o.updateMatrix();sm.setMatrixAt(i,o.matrix);
  for(let k=0;k<12;k++){const f=k/11;o.position.set(x,-1.4+h*(.15+.85*f),z);o.rotation.set(0,k*2.4,-(1.15-.85*f),'YXZ');o.scale.setScalar(.75+rnd()*.4);o.updateMatrix();const t=im[(i+k)%3];t.setMatrixAt(t.count++,o.matrix)}}
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(90,60),mat(0x0d2a12,{roughness:1}));gr.rotation.x=-Math.PI/2;gr.position.y=-1.4;moss.add(gr);
 const H=new THREE.Group(),wall=mat(0x4a3f66,{emissive:0x120d22});const w=new THREE.Mesh(new THREE.BoxGeometry(11,7,5),wall);w.position.y=3.5;H.add(w);
 const sh=new THREE.Shape();sh.moveTo(-6.4,0);sh.lineTo(6.4,0);sh.lineTo(0,4.6);const rf=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:6,bevelEnabled:false}),mat(0x7a2c35,{emissive:0x1c0609}));rf.position.set(0,7,-3);H.add(rf);
 for(const x of [-3.2,3.2]){const wi=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.3),ctx.glow(0xffb54a,1.15));wi.position.set(x,4.3,2.52);H.add(wi);for(const v of [0,1]){const br=new THREE.Mesh(new THREE.BoxGeometry(v?2.1:.13,v?.13:2.3,.1),wall);br.position.set(x,4.3,2.56);H.add(br)}}
 const dr=new THREE.Mesh(new THREE.PlaneGeometry(1.7,3.4),mat(0xb06a32,{emissive:0x3a1c06}));dr.position.set(0,1.7,2.52);H.add(dr);H.position.set(0,-1.4,-24);moss.add(H)}
// ---- lights ----
scene.add(new THREE.AmbientLight(0x5a6c9a,.75));
const key=new THREE.DirectionalLight(0xfff0dc,2.1);key.position.set(5,7,8);scene.add(key);
const back1=new THREE.DirectionalLight(0x4aa8ff,2);back1.position.set(-6,4,-7);scene.add(back1);
const warp=ctx.streaks(300);
const BG={space:new THREE.Color(0x000004),micro:new THREE.Color(0x02141c),moss:new THREE.Color(0x060a20)};
const env=e=>{space.visible=e=='space';micro.visible=e=='micro';moss.visible=e=='moss';starF.visible=e!='micro';scene.background.copy(BG[e]);scene.fog=e=='micro'?new THREE.Fog(0x02141c,9,24):null};
const place=(g,pos,rx,ry,rz,s=1)=>{g.visible=true;g.position.copy(pos);g.rotation.set(rx,ry,rz);g.scale.setScalar(s)};
return (t,shot,p)=>{
 [A,B,C,wat,drop,ekg,warp,sat].forEach(o=>o.visible=false);camera.fov=42;sand.visible=shot=='size';earth.rotation.y=t*.05;
 for(let i=0;i<NM;i++){const b=mb[i];mote.userData.pos.set([b[0]+Math.sin(t*.5+b[3])*.4,b[1]+Math.sin(t*.4+b[3]*2)*.4,b[2]],i*3)}mote.userData.g.attributes.position.needsUpdate=true;
 if(shot=='hook'){env('space');const q=eOut(cl(p/.38));A.userData.pose(0,t*5,.45);place(A,V(0,.2,0),.25+Math.sin(t*1.3)*.15,-.65+t*.16,.2+t*.1);
  camera.position.copy(lerpV(V(3,5,30),V(0,.5,7.6),q));camera.position.z-=p*.7;ctx.look=V(0,-.15,0);const sh=(1-q)*.2;camera.position.x+=Math.sin(t*61)*sh;camera.position.y+=Math.cos(t*47)*sh;ctx.roll=(1-q)*.25}
 else if(shot=='tease'){env('space');A.userData.pose(0,t*4,.35);place(A,V(0,0,0),0,-1.05+p*.22,.05,1);camera.position.set(1.3-p*.8,.6,5.6-p*1.1);ctx.look=V(.35,-.3,0);ctx.roll=-.08+p*.1}
 else if(shot=='size'){env('micro');A.userData.pose(0,t*7,.5);place(A,V(-1.1+p*1.1,-.12,.4),0,-.42,0,.95);const a=-.35+p*.6;camera.position.set(Math.sin(a)*8.6,1.5-p*.3,Math.cos(a)*8.6);ctx.look=V(0,-.3,-.4)}
 else if(shot=='dry'){env('micro');const c=ease(cl((p-.12)/.5));A.userData.pose(c,t*5,.35*(1-c));place(A,V(0,-.1-c*.2,0),0,-.45+p*.5,0,1.1);
  wat.visible=true;for(let i=0;i<NW;i++){const b=wb[i],f=cl((p-.15-b[3]*.5)/.35),r=.45+eOut(f)*2.6*b[4];const on=f>0&&f<1?1:99;wat.userData.pos.set([b[0]*r*1.4*on,b[1]*r+f*1.4+(on>1?99:0),b[2]*r],i*3)}wat.userData.g.attributes.position.needsUpdate=true;wat.material.opacity=1;
  camera.position.copy(lerpV(V(1.2,1.4,8),V(-.6,.7,5.4),ease(p)));ctx.look=V(0,-.3,0)}
 else if(shot=='pause'){env('micro');A.userData.pose(1);const live=1-ease(cl(p/.6));place(A,V(0,-.25,0),0,.05+p*.35,0,1.15+.05*live*Math.sin(t*14));
  ekg.visible=true;for(let i=0;i<EN*4;i++){const x=(i/(EN*4)-.5)*7.4;const age=(x+3.7)/7.4;const am=1-ease(cl((p*1.7-(1-age)*.0-.45)/.8));const y=beat(x*.42-t*1.1)*1.15*am;M4.makeTranslation(x,y+1.35,-1.6);beads.setMatrixAt(i,M4)}beads.instanceMatrix.needsUpdate=true;
  camera.position.set(0,.55,7.6-p*1.5);ctx.look=V(0,-.05,0);ctx.roll=.03-p*.05}
 else if(shot=='cta'){env('micro');A.userData.pose(0,t*9,.55);place(A,V(Math.sin(t*1.3)*.25,1.0+Math.abs(Math.sin(t*3.2))*.18,0),.1,-.5+Math.sin(t*.8)*.25,-.22,.78);camera.position.set(Math.sin(t*.25)*1.2,.4,10.4-p*.6);ctx.look=V(0,-.35,0);floor.visible=true}
 else if(shot=='orbit'){env('space');sat.visible=true;const q=eOut(cl(p/.45));lid.rotation.z=-(.05+1.95*ease(cl((p-.05)/.4)));
  [[A,-.75,.35],[B,.75,.45],[C,.05,-.85]].forEach(([g,x,z],i)=>{g.userData.pose(1);place(g,V(x,-.02+Math.sin(t*1.5+i)*.03,z),0,i*2+t*.15,0,.72)});
  const a=.75-p*.45;const R=15-q*5.2;camera.position.set(Math.sin(a)*R,4.4-p*.6,Math.cos(a)*R);ctx.look=V(0,-.35,0);ctx.roll=.08-p*.12}
 else if(shot=='water'){env('micro');const hit=.36,f=cl(p/hit),w=cl((p-hit)/.12),c=1-ease(cl((p-.5)/.32));A.userData.pose(c,t*8,.5*(1-c));place(A,V(0,-.2+(1-c)*.1,0),0,-.1-.45*(1-c),0,1.1);
  drop.visible=true;if(p<hit){drop.position.set(0,7-6.6*eIn(f),0);drop.scale.set(.75,1,.75)}else{drop.position.set(0,-.2,0);drop.scale.set(1+eOut(w)*1.05,1+eOut(w)*.45,1+eOut(w)*.6);drop.scale.multiplyScalar(1+.03*Math.sin(t*16)*(1-p))}
  if(p>hit){const e=cl((p-hit)/.4);wat.visible=e<1;for(let i=0;i<NW;i++){const b=wb[i],r=1+eOut(e)*3.4*b[4];wat.userData.pos.set([b[0]*r,Math.abs(b[1])*r*.9-e*e*2.2-.2,b[2]*r],i*3)}wat.userData.g.attributes.position.needsUpdate=true;wat.material.opacity=1-e}
  const sk=p>hit?.14*Math.exp(-(p-hit)*18):0;camera.position.set(-1+p*1.6+Math.sin(t*70)*sk,1.1+Math.cos(t*55)*sk,8.2-p*1.5);ctx.look=V(0,-.15,0)}
 else if(shot=='moss'){env('moss');A.userData.pose(0,t*6,.5);place(A,V(-.5+p*.7,-.35+p*1.0,1),0,-.5,0,.9);
  const q=ease(p);camera.position.copy(lerpV(V(.9,.3,4.9),V(0,1.9,10),q));ctx.look=lerpV(V(.1,-.75,1),V(0,-.6,-6),q)}
 else {env('moss');const q=eIn(cl(p/.75)),u=ease(cl(p/.6));A.userData.pose(0,t*7,.5);place(A,V(.2,.65,1),0,-.5,0,.9);
  camera.position.copy(lerpV(V(0,1.9,10),V(0,34,-6),q));ctx.look=camera.position.clone().add(lerpV(V(0,-2.5,-16),V(0,17,-9),u));camera.fov=42+cl((p-.3)/.7)*42;ctx.roll=p*p*.5;
  if(p>.35){warp.visible=true;warp.position.copy(camera.position);camera.lookAt(ctx.look);warp.quaternion.copy(camera.quaternion);warp.userData.update(t,30+70*p,2+6*p)}}
 back1.intensity=shot=='moss'||shot=='exit'?3:2;camera.updateProjectionMatrix();
};}
