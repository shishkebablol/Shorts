// How a microwave heats food: oven world + molecule world
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,V,lerpV}=ctx;
const C=(r,g,b)=>new THREE.Color(r,g,b);
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.userData={g,c};return t};
const oven=new THREE.Group(),mol=new THREE.Group(),cut=new THREE.Group();scene.add(oven,mol,cut);
const box=(w,h,d,m,x,y,z,g=oven)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o};
// ---- oven ----
const shell=ctx.mat(0x8f1f2b,{metalness:.35,roughness:.35}),inner=ctx.mat(0x3b3733,{roughness:.8,side:THREE.DoubleSide}),trim=ctx.mat(0x1a1c22,{metalness:.5,roughness:.3});
const roof=new THREE.Group();oven.add(roof);box(6.4,.16,4,shell,0,1.88,0,roof);
box(6.4,.16,4,shell,0,-1.88,0);box(.16,3.6,4,shell,-3.12,0,0);box(.16,3.6,4,shell,3.12,0,0);box(6.2,3.6,.1,inner,0,0,-1.95);
box(4.55,.06,3.8,inner,-.77,-1.74,0);box(.1,3.6,3.8,inner,1.55,0,0);box(.05,3.6,3.8,inner,-3,0,0);
const front=new THREE.Group();oven.add(front);
box(4.75,.45,.16,trim,-.75,1.6,2,front);box(4.75,.45,.16,trim,-.75,-1.6,2,front);box(.4,3.6,.16,trim,-2.95,0,2,front);box(.3,3.6,.16,trim,1.5,0,2,front);
box(1.5,3.6,.16,ctx.mat(0x2a2d36,{metalness:.3}),2.4,0,2,front);
const handle=new THREE.Mesh(new THREE.CapsuleGeometry(.07,2.3,6,12),ctx.mat(0xcccccc,{metalness:.8,roughness:.25}));handle.position.set(1.5,0,2.25);front.add(handle);
const clock=tex(256,128,()=>{});const clockM=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.55),new THREE.MeshBasicMaterial({map:clock}));clockM.position.set(2.4,1.2,2.09);front.add(clockM);let clk='';
const setClock=s=>{if(s==clk)return;clk=s;const g=clock.userData.g;g.fillStyle='#02110a';g.fillRect(0,0,256,128);g.fillStyle='#4dffa0';g.font='900 86px monospace';g.textAlign='center';g.fillText(s,128,94);clock.needsUpdate=true};
for(let r=0;r<4;r++)for(let k=0;k<3;k++)box(.27,.22,.06,ctx.mat(r==3&&k==2?0x22aa55:0x666c7a),2.04+k*.36,.5-r*.36,2.1,front);
for(let i=0;i<9;i++)box(.07,.07,.02,ctx.glow(0xffb060,.5),-.9+(i-4)*.42,1.6,2.1,front).visible=false;
const plate=new THREE.Group();plate.position.set(-.75,-1.5,0);oven.add(plate);
const dish=new THREE.Mesh(new THREE.CylinderGeometry(1.75,1.55,.1,64),new THREE.MeshStandardMaterial({color:0x35607a,roughness:.4,metalness:.1,transparent:true,opacity:.5}));plate.add(dish);
const rimT=new THREE.Mesh(new THREE.TorusGeometry(1.74,.035,8,80),ctx.glow(0x6fb5d8,.7));rimT.rotation.x=Math.PI/2;rimT.position.y=.06;plate.add(rimT);
const counter=box(40,.2,20,ctx.mat(0x14161f,{roughness:.35,metalness:.4}),0,-2.15,0);
const lamp=new THREE.PointLight(0xffa95c,7,9,1.8);lamp.position.set(-.7,1.5,.8);oven.add(lamp);
// tortilla
const tort=tex(512,256,(g,w,h)=>{g.fillStyle='#d9ae70';g.fillRect(0,0,w,h);g.filter='blur(4px)';for(let i=0;i<130;i++){g.fillStyle=`rgba(${rnd()<.5?'110,55,15':'240,210,150'},${.2+rnd()*.45})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,4+rnd()*16,3+rnd()*9,rnd()*3,0,7);g.fill()}});
const burM=new THREE.MeshStandardMaterial({map:tort,roughness:.75,transparent:true});
const bur=new THREE.Mesh(new THREE.CapsuleGeometry(.52,1.5,16,48),burM);bur.rotation.z=Math.PI/2;bur.position.y=.58;plate.add(bur);
const core=new THREE.Mesh(new THREE.CapsuleGeometry(.24,1.0,10,24),ctx.glow(0x3aa0ff,1.5));core.rotation.z=Math.PI/2;core.position.y=.58;plate.add(core);
// steam
const NS=260,steam=ctx.glowPoints(NS,.3);oven.add(steam);const sv=[];for(let i=0;i<NS;i++){sv.push([(rnd()-.5)*1.8,rnd(),(rnd()-.5)*.7,rnd()*6.3]);steam.userData.col.set([.035,.03,.028],i*3)}
// wave beams inside the oven
const NB=2400,beams=ctx.glowPoints(NB,.07);oven.add(beams);
// standing wave floor
const GX=110,GZ=92,field=ctx.glowPoints(GX*GZ,.06);oven.add(field);
// kitchen bokeh
const bok=ctx.glowPoints(90,1.6);scene.add(bok);for(let i=0;i<90;i++){bok.userData.pos.set([(rnd()-.5)*44,-1+rnd()*18,-16-rnd()*14],i*3);const w=rnd();bok.userData.col.set(w<.6?[.32,.15,.05]:[.05,.14,.3],i*3)}
// ---- molecules ----
const NM=162,OG=new THREE.SphereGeometry(.4,28,28),HG=new THREE.SphereGeometry(.25,20,20);
const Om=new THREE.InstancedMesh(OG,new THREE.MeshStandardMaterial({roughness:.3}),NM),Hm=new THREE.InstancedMesh(HG,new THREE.MeshStandardMaterial({roughness:.35}),NM*2);
Om.frustumCulled=Hm.frustumCulled=false;mol.add(Om,Hm);
const liq=[],ice=[];for(let z=0;z<3;z++)for(let y=0;y<9;y++)for(let x=0;x<6;x++)liq.push({x:(x-2.5)*1.5+(rnd()-.5)*.5,y:(y-4)*1.4+(rnd()-.5)*.5,z:-z*1.7+(rnd()-.5)*.5,l:rnd()*.9,a:(rnd()-.5)*.9,ph:rnd()*6.3,tx:(rnd()-.5)*.9});
// honeycomb lattice for ice
{const a=1.15;for(let z=0;z<2;z++)for(let r=-5;r<6;r++)for(let q=-4;q<5;q++){for(const s of[0,1]){const x=q*a*1.732+(r&1)*a*.866,y=r*a*1.5+s*a;ice.push({x,y:y-.5,z:-z*1.9,s})}}
 ice.sort((A,B)=>(A.z-B.z)*-10+Math.hypot(A.x,A.y)-Math.hypot(B.x,B.y))}
const iceSel=ice.filter(o=>o.z==0).slice(0,90).concat(ice.filter(o=>o.z!=0).slice(0,72));
const bp=[];for(const a of iceSel)for(const b of iceSel)if(a!==b&&a.z==b.z&&a.x<=b.x&&Math.hypot(a.x-b.x,a.y-b.y)<1.25)bp.push(a.x,a.y,a.z,b.x,b.y,b.z);
const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));
const bonds=new THREE.LineSegments(bg,new THREE.LineBasicMaterial({color:C(.35,.9,1.5)}));mol.add(bonds);
const M4=new THREE.Matrix4(),Qt=new THREE.Quaternion(),Eu=new THREE.Euler(),one=V(1,1,1),v=V(),cA=C(.62,.03,.05),cH=C(.42,.5,.6),hot=C(1.9,.4,.02),iceO=C(.05,.22,.6),cc=C(0,0,0);
const HA=.912; // half of 104.5 degrees
const setMol=(i,x,y,z,ang,tx,s,heat,iced)=>{Eu.set(tx,0,ang);Qt.setFromEuler(Eu);one.setScalar(s);M4.compose(v.set(x,y,z),Qt,one);Om.setMatrixAt(i,M4);cc.copy(iced?iceO:cA).lerp(hot,heat);Om.setColorAt(i,cc);
 for(const k of[0,1]){const h=V(Math.sin(HA)*(k?1:-1)*.47*s,Math.cos(HA)*.47*s,0).applyQuaternion(Qt);M4.compose(h.add(v.set(x,y,z)),Qt,one);Hm.setMatrixAt(i*2+k,M4);cc.copy(cH).lerp(hot,heat*.7);Hm.setColorAt(i*2+k,cc)}};
const flush=()=>{for(const m of[Om,Hm]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}};
const sign=(s,col)=>{const t=tex(128,128,g=>{g.fillStyle=col;g.beginPath();g.arc(64,64,54,0,7);g.fill();g.fillStyle='#fff';g.fillRect(30,55,68,18);if(s=='+')g.fillRect(55,30,18,68)});const o=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,color:0x999999}));o.scale.setScalar(.42);o.renderOrder=5;mol.add(o);return o};
const sg=[sign('-','#3a55ff'),sign('+','#c83c00'),sign('+','#c83c00')];
const arrows=[];for(let i=0;i<4;i++)arrows.push(ctx.arrow(C(.04,.42,.62)));
// travelling wave ribbons
const NR=3600,rib=ctx.glowPoints(NR,.085);mol.add(rib);
const NK=900,sparks=ctx.glowPoints(NK,.11);mol.add(sparks);const kv=[];for(let i=0;i<NK;i++){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u);kv.push([Math.cos(a)*s,u,Math.sin(a)*s,.5+rnd()*.9])}
// ---- cut burrito ----
const face=tex(1024,1024,(g,w)=>{const c=w/2;g.fillStyle='#c99a58';g.fillRect(0,0,w,w);
 const gr=g.createRadialGradient(c,c,0,c,c,c*.93);gr.addColorStop(0,'#bfe6ff');gr.addColorStop(.28,'#5aa9ea');gr.addColorStop(.42,'#2b4a78');gr.addColorStop(.55,'#5a2412');gr.addColorStop(.75,'#d2460c');gr.addColorStop(1,'#ffa21f');g.fillStyle=gr;g.beginPath();g.arc(c,c,c*.93,0,7);g.fill();
 for(let i=0;i<420;i++){const a=rnd()*6.283,r=Math.sqrt(rnd())*.88,x=c+Math.cos(a)*r*c,y=c+Math.sin(a)*r*c;const cold=r<.42;const col=cold?['#e4f6ff','#86c4f2','#3f78bd']:['#4a150a','#ffcf6a','#8e1e08','#ff7a1c'];
  g.save();g.translate(x,y);g.rotate(rnd()*6.3);g.fillStyle=col[rnd()*col.length|0];g.globalAlpha=.75;g.beginPath();g.ellipse(0,0,12+rnd()*20,7+rnd()*9,0,0,7);g.fill();g.restore()}
 g.strokeStyle='#e7c48b';g.lineWidth=22;g.beginPath();g.arc(c,c,c*.955,0,7);g.stroke()});
const body=new THREE.Mesh(new THREE.CylinderGeometry(1.9,1.9,5,72,1,true),new THREE.MeshStandardMaterial({map:tort,roughness:.75}));body.rotation.x=Math.PI/2;body.position.z=-2.5;cut.add(body);
const disc=new THREE.Mesh(new THREE.CircleGeometry(1.9,72),new THREE.MeshBasicMaterial({map:face,color:C(.36,.36,.36)}));cut.add(disc);
const cry=[];for(let i=0;i<46;i++){const o=new THREE.Mesh(new THREE.OctahedronGeometry(.06+rnd()*.1,0),new THREE.MeshStandardMaterial({color:0x4f9fd0,emissive:0x0c3a66,emissiveIntensity:.8,roughness:.1}));const a=rnd()*6.28,r=Math.sqrt(rnd())*.72;o.position.set(Math.cos(a)*r,Math.sin(a)*r,.04);o.scale.y=1.6;o.rotation.set(rnd()*3,rnd()*3,rnd()*3);cut.add(o);cry.push(o)}
const NL=900,lava=ctx.glowPoints(NL,.1);cut.add(lava);const lv=[];for(let i=0;i<NL;i++){lv.push([rnd()*6.283,1.25+rnd()*.7,rnd(),.5+rnd()])}
// lights
scene.add(new THREE.AmbientLight(0x556080,.9));
const key=new THREE.DirectionalLight(0xffe6c8,1.9);key.position.set(-5,7,9);scene.add(key);
const rim=new THREE.DirectionalLight(0x4f8cff,1.5);rim.position.set(6,3,-4);scene.add(rim);
const CX=-.75;
const E=(t,w)=>Math.tanh(3*Math.sin(t*w))/Math.tanh(3);
return (t,shot,p)=>{
 const inOven=['hook','tease','cta','spots'].includes(shot),inMol=['water','flip','crash','ice'].includes(shot);
 oven.visible=inOven;mol.visible=inMol;cut.visible=shot=='exit';bok.visible=inOven||shot=='exit';arrows.forEach(a=>a.visible=false);
 camera.fov=42;field.visible=roof.visible=front.visible=false;beams.visible=steam.visible=false;core.visible=false;burM.opacity=1;burM.depthWrite=true;
 if(inOven){
  roof.visible=front.visible=shot!='spots';counter.visible=true;
  const left=Math.max(0,Math.ceil(42-t));setClock('0:'+String(left).padStart(2,'0'));
  plate.rotation.y=t*.9;lamp.intensity=(shot=='spots'?2.5:7)+Math.sin(t*9)*.4;
  beams.visible=shot!='spots';if(beams.visible){const bpz=beams.userData.pos,bc=beams.userData.col;for(let i=0;i<NB;i++){const k=i%4,u=(i/NB),x=1.5-u*4.45;const env=.9*(.35+.65*Math.sin(u*Math.PI));
    bpz[i*3]=x;bpz[i*3+1]=(k-1.5)*.62+.25+Math.sin(x*5+t*13+k)*.17*env;bpz[i*3+2]=-.9+k*.5;const b=.28+.28*Math.sin(x*5+t*13+k+1);bc[i*3]=b*.3;bc[i*3+1]=b*.9;bc[i*3+2]=b*1.4}
   beams.userData.g.attributes.position.needsUpdate=beams.userData.g.attributes.color.needsUpdate=true}
  steam.visible=true;{const sp=steam.userData.pos;for(let i=0;i<NS;i++){const s=sv[i],q=(s[1]+t*.28)%1;sp.set([CX+s[0]*(1+q*.3)+Math.sin(t*2+s[3])*.12*q,-.55+q*1.9,s[2]],i*3)}steam.userData.g.attributes.position.needsUpdate=true}
  if(shot=='hook'){const q=eOut(cl(p/.45));camera.position.copy(lerpV(V(5,3.2,30),V(CX+.2,.5,8.6),q)).add(V(0,0,-p*1.1));ctx.look=lerpV(V(0,-1.2,0),V(CX,-1.25,0),q);
   const sh=(1-q)*.25;camera.position.x+=Math.sin(t*61)*sh;camera.position.y+=Math.cos(t*47)*sh;ctx.roll=(1-q)*.15}
  else if(shot=='tease'){const q=ease(cl(p/.5));front.visible=false;beams.visible=false;core.visible=true;burM.opacity=1-.72*q;burM.depthWrite=false;core.material.color.setRGB(.03,.28,.95).multiplyScalar(.6+.25*Math.sin(t*7));
   const a=-.5+p*.75;camera.position.set(CX+Math.sin(a)*(7.2-p*1.3),.9,Math.cos(a)*(7.2-p*1.3));ctx.look=V(CX,-1.35,0);plate.rotation.y=.1+p*.5}
  else if(shot=='cta'){const a=-.28+p*.5;camera.position.set(Math.sin(a)*21,3.2-p*.8,Math.cos(a)*21);ctx.look=V(0,-.9,0);ctx.look.y=-1.9}
  else{ // standing wave, roof off
   field.visible=true;steam.visible=false;const fp=field.userData.pos,fc=field.userData.col;
   for(let i=0;i<GX;i++)for(let j=0;j<GZ;j++){const n=i*GZ+j,x=-2.95+i/(GX-1)*4.4,z=-1.85+j/(GZ-1)*3.7;const s=Math.sin((x+2.95)/4.4*Math.PI*4)*Math.sin((z+1.85)/3.7*Math.PI*3),h=s*s;
    fp[n*3]=x;fp[n*3+1]=-.15+s*Math.sin(t*9)*.42;fp[n*3+2]=z;const b=.35+h*.75;fc[n*3]=b*(.1+1.5*h);fc[n*3+1]=b*(.35+.15*h);fc[n*3+2]=b*(1.1*(1-h))}
   field.userData.g.attributes.position.needsUpdate=field.userData.g.attributes.color.needsUpdate=true;
   plate.rotation.y=.4+p*1.1+Math.pow(Math.max(0,p-.6),2)*26;const q=ease(p);camera.position.copy(lerpV(V(CX-2.5,9.5,9),V(CX+1.4,7,7.6),q));ctx.look=V(CX,-1.9,.3)}
  }
 if(inMol){
  const w=shot=='flip'?7:shot=='crash'?11:7;rib.visible=shot=='flip'||shot=='crash';sparks.visible=shot=='crash';bonds.visible=shot=='ice';sg.forEach(s=>s.visible=shot=='water');
  const heat=shot=='crash'?ease(cl((p-.3)/.6)):0;
  for(let i=0;i<NM;i++){
   if(shot=='ice'){const o=iceSel[i],e=E(t,w);setMol(i,o.x+Math.sin(t*23+i)*.015,o.y+Math.cos(t*19+i)*.015,o.z,(o.s?0:Math.PI)+(i%3)*2.094+e*.07,0,.82,0,true)}
   else{const o=liq[i];if(shot=='water'){const c=i==0;if(c)(setMol(0,0,0,2,Math.sin(t*1.6)*.35,0,1.9,0),Hm.setColorAt(0,cc.setRGB(.2,.25,.32)),Hm.setColorAt(1,cc));else setMol(i,o.x*1.5,o.y*1.4+Math.sin(t+o.ph)*.2,o.z*1.5-7,o.ph+t*.5,o.tx,1,0)}
    else{const ft=t-o.l*.14,ang=-Math.PI/2*E(ft,w)+o.a*(.5+heat);const j=shot=='crash'?.06+heat*.2:.03;
     setMol(i,o.x+Math.sin(t*(17+o.l*9)+o.ph)*j,o.y+Math.cos(t*(15+o.l*8)+o.ph*2)*j,o.z+Math.sin(t*13+o.ph)*j,ang,o.tx*(1+Math.sin(t*9+o.ph)*heat),1,heat*(.45+.55*o.l))}}
  }flush();
  if(shot=='water'){const a=Math.sin(t*1.6)*.35;sg[0].position.set(Math.sin(a)*.2,-Math.cos(a)*.2,2.9);[-1,1].forEach((k,n)=>{const b=a-k*HA;sg[n+1].position.set(-Math.sin(b)*.95,Math.cos(b)*.95,2.6)});sg.forEach((s,n)=>s.scale.setScalar(.55*ctx.back(cl((p-.22-n*.16)/.1))));
   camera.position.set(-1.3+p*2,.2,14-eOut(cl(p/.4))*2.4);ctx.look=V(0,-.55,2)}
  if(rib.visible){const rp=rib.userData.pos,rc=rib.userData.col,fa=shot=='crash'?1-.7*heat:1;for(let i=0;i<NR;i++){const k=i%3,u=i/NR,x=-7+u*14;const a=x*1.3-t*w+k*.5;rp.set([x,(k-1)*2.6+Math.sin(a)*.8,1+k*.2],i*3);const b=(.35+.3*Math.sin(a*2))*fa;rc.set([b*.2,b*.9,b*1.4],i*3)}
   rib.userData.g.attributes.position.needsUpdate=rib.userData.g.attributes.color.needsUpdate=true}
  if(shot=='flip'||shot=='ice'){const e=E(t,w);arrows.forEach((a,i)=>{a.visible=i<2;if(i<2)ctx.setArrow(a,V(-Math.sign(e||1)*1.3*Math.abs(e),i?-2.75:2.0,2.6),V(Math.sign(e||1),0,0),.1+2.3*Math.abs(e))})}
  if(shot=='flip'){camera.position.set(2.2-p*3.2,.6,15-eOut(cl(p/.35))*4.5-p*.5);ctx.look=V(0,-.7,0);ctx.roll=Math.sin(t*2)*.03}
  if(shot=='crash'){const sp=sparks.userData.pos,sc=sparks.userData.col;for(let i=0;i<NK;i++){const gk=i/15|0,ph=(t*2.4+gk*.377)%1,cyc=Math.floor(t*2.4+gk*.377),o=liq[(gk*37+cyc*53)%NM],k=kv[i],r=eOut(ph)*k[3]*.9;sp.set([o.x+.7+k[0]*r,o.y+k[1]*r,o.z+k[2]*r+.4],i*3);const b=(1-ph)*(.25+heat*.9);sc.set([b*1.5,b*.7,b*.15],i*3)}
   sparks.userData.g.attributes.position.needsUpdate=sparks.userData.g.attributes.color.needsUpdate=true;
   const sh=.03+heat*.07;camera.position.set(-1+p*1.6+Math.sin(t*53)*sh,.3+Math.cos(t*47)*sh,9.8-ease(p)*2.3);ctx.look=V(0,-.8,0);ctx.roll=-.06+p*.12}
  if(shot=='ice'){const a=.35-p*.6;const d=12.5-p*2;camera.position.set(Math.sin(a)*d,.4,Math.cos(a)*d);ctx.look=V(0,-.8,0)}
 }
 if(shot=='exit'){
  const lp=lava.userData.pos,lc=lava.userData.col;for(let i=0;i<NL;i++){const l=lv[i],q=(l[2]+t*.55*l[3])%1;const r=l[1]+q*.25;lp.set([Math.cos(l[0])*r,Math.sin(l[0])*r+q*.55,.05+q*.7],i*3);const b=(1-q)*.3;lc.set([b*1.5,b*.5,b*.08],i*3)}lava.userData.g.attributes.position.needsUpdate=lava.userData.g.attributes.color.needsUpdate=true;
  cry.forEach((o,i)=>{o.material.emissiveIntensity=.6+.6*Math.sin(t*5+i*1.7)});
  const q=eIn(cl((p-.3)/.7)),a=-.6+.6*ease(cl(p/.7));camera.position.copy(lerpV(V(Math.sin(a)*9.5,.9*(1-p),Math.cos(a)*9.5-p),V(0,0,.55),q));ctx.look=lerpV(V(0,-.9,0),V(0,0,-.5),cl(q*2.5));camera.fov=42+q*34;ctx.roll=q*1.1}
 camera.updateProjectionMatrix();
};}
