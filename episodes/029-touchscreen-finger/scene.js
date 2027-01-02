// How a touchscreen knows your finger: a phone with a face, an electric field grid, and a sausage
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV}=ctx;
ctx.stars(1500);ctx.bloom.strength=.5;ctx.bloom.radius=.45;ctx.bloom.threshold=.5;
const C=(r,g,b)=>new THREE.Color(r,g,b);
scene.add(new THREE.AmbientLight(0x8090c0,.55));
const key=new THREE.DirectionalLight(0xfff0e0,1.5);key.position.set(-5,7,9);scene.add(key);
const rim=new THREE.DirectionalLight(0x5f7cff,1.8);rim.position.set(7,2,-4);scene.add(rim);
const scrL=new THREE.PointLight(0x33ccff,2.5,0,2);scrL.position.set(0,0,2);scene.add(scrL);
const rr=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
// ---- phone (screen faces +z at z=0) ----
const PW=3.5,PH=6.2,phone=new THREE.Group();scene.add(phone);
const shell=new THREE.Mesh(new THREE.ExtrudeGeometry(rr(PW+.24,PH+.24,.5),{depth:.3,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:4,curveSegments:16}),new THREE.MeshStandardMaterial({color:0x39415c,metalness:.6,roughness:.35}));shell.position.z=-.42;phone.add(shell);
const screen=new THREE.Mesh(new THREE.ShapeGeometry(rr(PW,PH,.4),16),new THREE.MeshBasicMaterial({color:0x061230}));screen.position.z=-.03;phone.add(screen);
const edge=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rr(PW+.1,PH+.1,.45).getSpacedPoints(120).slice(0,-1).map(q=>V(q.x,q.y,.02)),true),240,.022,6,true),ctx.glow(0x2aa8ff,1.5));phone.add(edge);
const glass=new THREE.Mesh(new THREE.ExtrudeGeometry(rr(PW,PH,.4),{depth:.06,bevelEnabled:false,curveSegments:16}),new THREE.MeshBasicMaterial({color:0x4f9fd0,transparent:true,opacity:.1,depthWrite:false}));phone.add(glass);
const gEdge=edge.clone();gEdge.material=ctx.glow(0xbfe9ff,.9);phone.add(gEdge);
// face
const face=new THREE.Group();phone.add(face);face.position.set(0,.9,.03);
const fm=new THREE.MeshBasicMaterial({color:C(.3,1.5,1.9)});
const eyes=[-1,1].map(s=>{const e=new THREE.Mesh(new THREE.ShapeGeometry(rr(.55,.9,.26),12),fm);e.position.x=s*.72;face.add(e);return e});
const flat=new THREE.Mesh(new THREE.ShapeGeometry(rr(.8,.12,.06)),fm);flat.position.y=-.95;face.add(flat);
const smile=new THREE.Mesh(new THREE.TorusGeometry(.5,.075,8,40,Math.PI),fm);smile.rotation.z=Math.PI;smile.position.y=-.72;face.add(smile);
const lids=[-1,1].map(s=>{const e=new THREE.Mesh(new THREE.ShapeGeometry(rr(.75,.1,.05)),fm);face.add(e);return e});
// mood: 'bored' | 'happy' | 'look' | 'sleep'
const setFace=(mood,dx=0,dy=0,t=0)=>{face.visible=true;const blink=(t%2.3)<.12?.12:1;const o={bored:.38,happy:1,look:.85,sleep:.1}[mood];
 eyes.forEach((e,i)=>{e.scale.y=o*(mood=='sleep'?1:blink);e.position.set((i?1:-1)*.72+dx,dy,0);lids[i].visible=mood=='bored';lids[i].position.set((i?1:-1)*.72+dx*.5,dy+.3,0)});
 flat.visible=mood!='happy';smile.visible=mood=='happy';flat.scale.x=mood=='look'?.5:1;
 fm.color.copy(mood=='happy'?C(.35,1.9,.7):mood=='sleep'?C(.25,.45,.8):C(.3,1.4,1.8))};
// ---- electrode grid ----
const grid=new THREE.Group();phone.add(grid);const NX=7,NY=12,dx=PW/(NX+.4),dy=PH/(NY+.4);
const gx=i=>(i-(NX-1)/2)*dx,gy=j=>(j-(NY-1)/2)*dy;
const mA=new THREE.MeshBasicMaterial({color:C(.1,.75,1.2)}),mB=new THREE.MeshBasicMaterial({color:C(1,.25,.75)});
for(let j=0;j<NY;j++){const m=new THREE.Mesh(new THREE.BoxGeometry(PW-.25,.035,.02),mA);m.position.set(0,gy(j),.03);grid.add(m)}
for(let i=0;i<NX;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.035,PH-.3,.02),mB);m.position.set(gx(i),0,.07);grid.add(m)}
// field arcs: particles hop from drive line to sense line; near a conductor they divert into it
const NF=8400,F=ctx.glowPoints(NF,.07);phone.add(F);const fl=[];
for(let n=0;n<NF;n++){const i=n%NX,j=(n/NX|0)%NY;fl.push([gx(i),gy(j),(rnd()<.5?-1:1)*(.12+rnd()*.13),(rnd()<.5?-1:1)*(.12+rnd()*.15),.25+rnd()*.45,rnd(),.5+rnd()*.5])}
const field=(t,tip,k,amp=1)=>{F.visible=true;const P=F.userData.pos,K=F.userData.col;for(let n=0;n<NF;n++){const a=fl[n],u=(a[5]+t*a[6])%1;
 let x=a[0]+a[2]*(1-u),y=a[1]+a[3]*u,z=.06+Math.sin(u*Math.PI)*a[4]*amp,r=.15+.75*u,g=.6-.35*u,b=1.1-.2*u,br=.5*Math.sin(u*Math.PI)+.12;
 if(k>0){const d=Math.hypot(a[0]-tip.x,a[1]-tip.y),w=k*Math.exp(-d*d/1.1);{const s=u*Math.sqrt(u);x+=(tip.x-x)*s*w;y+=(tip.y-y)*s*w;z+=(tip.z-z)*s*w;r+=(1.3-r)*w;g+=(.85-g)*w;b+=(.15-b)*w;br=br*(1-w)+w*(.8+1.4*u)}}
 P[n*3]=x;P[n*3+1]=y;P[n*3+2]=z;K[n*3]=r*br;K[n*3+1]=g*br;K[n*3+2]=b*br}
 F.userData.g.attributes.position.needsUpdate=true;F.userData.g.attributes.color.needsUpdate=true};
// ---- pointers: origin = centre of fingertip hemisphere, body along +y, nail on +z ----
const mesh=(g,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
const lathe=pts=>new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(q=>new THREE.Vector2(q[0],q[1]))).getPoints(60),40);
function hand(skin,f,sleeveC,knit){const g=new THREE.Group();scene.add(g);
 mesh(g,lathe([[.001,-.5*f],[.26*f,-.43*f],[.45*f,-.2*f],[.5*f,.1],[.48*f,.6],[.47*f,1.1],[.54*f,1.55],[.5*f,2],[.52*f,2.6],[.6*f,3.1],[.6*f,3.6]]),skin);
 const pm=mesh(g,new THREE.SphereGeometry(1,40,32),skin,-.55,4.5,-.25);pm.scale.set(1.35,1.5,.85);
 for(let i=0;i<3;i++){const c=mesh(g,new THREE.CapsuleGeometry(.42*f,.65,10,20),skin,-.85-i*.72,3.55+i*.14,-.45);c.rotation.x=1.2}
 const th=mesh(g,new THREE.CapsuleGeometry(.42*f,1.3,10,20),skin,.35,3.9,-.95);th.rotation.z=.7;
 const sl=new THREE.MeshStandardMaterial({color:sleeveC,roughness:.8});
 mesh(g,new THREE.CylinderGeometry(1.12,1.35,5,32),sl,-.6,8.1,-.25);mesh(g,new THREE.TorusGeometry(1.14,.12,10,40),sl,-.6,5.65,-.25).rotation.x=Math.PI/2;
 if(!knit){const nl=mesh(g,new THREE.SphereGeometry(1,28,20),new THREE.MeshStandardMaterial({color:0xffc9b8,roughness:.25}),0,.12,.36);nl.scale.set(.31,.42,.16);
  for(const y of[1.45,1.58,1.7]){const c=mesh(g,new THREE.TorusGeometry(.27,.014,6,24,Math.PI),new THREE.MeshStandardMaterial({color:0xa8604a}),0,y,.27);c.rotation.x=Math.PI/2+.1}}
 else for(let y=-.2;y<3.3;y+=.2){const r=f*(y<0?.45:.53);mesh(g,new THREE.TorusGeometry(r,.07,8,36),y%.8<.2?knit:skin,0,y,0).rotation.x=Math.PI/2}
 return g}
const skin=new THREE.MeshStandardMaterial({color:0xd98c68,roughness:.6,emissive:0x000000});
const H=hand(skin,1,0x2b3a8f);
const G=hand(new THREE.MeshStandardMaterial({color:0xb3202c,roughness:.95}),1.3,0x23304a,new THREE.MeshStandardMaterial({color:0xe9e2d6,roughness:.95}));
const S=new THREE.Group();scene.add(S);
{const m=new THREE.MeshStandardMaterial({color:0xb8432a,roughness:.28,metalness:.05}),dk=new THREE.MeshStandardMaterial({color:0x5a1a0e,roughness:.6});
 const cv=new THREE.CatmullRomCurve3([V(0,0,0),V(.16,1.1,0),V(.22,2.1,0),V(.1,3.2,0),V(-.2,4.2,0)]);
 mesh(S,new THREE.TubeGeometry(cv,60,.52,28),m);mesh(S,new THREE.SphereGeometry(.52,32,24),m);mesh(S,new THREE.SphereGeometry(.52,32,24),m,-.2,4.2,0);
 mesh(S,new THREE.ConeGeometry(.16,.35,12),dk,-.25,4.85,0).rotation.z=Math.PI;
 for(let i=0;i<5;i++){const u=.14+i*.17,q=cv.getPoint(u);const b=mesh(S,new THREE.TorusGeometry(.525,.04,8,30,2.4),dk,q.x,q.y,q.z);b.rotation.set(Math.PI/2+.35,0,-2.77)}
 const fk=new THREE.MeshStandardMaterial({color:0xccd4e6,metalness:.8,roughness:.25});
 const fg=new THREE.Group();fg.position.set(.05,3.3,0);fg.rotation.z=-1.05;S.add(fg);for(const z of[-.24,0,.24])mesh(fg,new THREE.CylinderGeometry(.045,.045,1.7,10),fk,0,.9,z);mesh(fg,new THREE.BoxGeometry(.12,.16,.62),fk,0,1.75,0);mesh(fg,new THREE.CylinderGeometry(.08,.11,4,14),fk,0,3.75,0)}
const Mx=new THREE.Matrix4(),UP=V(0,1,0);
const pose=(g,at,dir,up=UP)=>{const y=dir.clone().normalize(),z=up.clone().addScaledVector(y,-up.dot(y)).normalize(),x=y.clone().cross(z);Mx.makeBasis(x,y,z);g.quaternion.setFromRotationMatrix(Mx);g.position.copy(at);g.visible=true};
const DIR=V(.62,-.3,.85);
// tap rings
const rings=[0,1,2].map(()=>{const r=new THREE.Mesh(new THREE.TorusGeometry(1,.03,8,64),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));phone.add(r);return r});
const ring=(k,x,y,q,col,R=1.7)=>{const r=rings[k];r.visible=q>0&&q<1;r.position.set(x,y,.1);r.scale.setScalar(.2+eOut(cl(q))*R);r.material.color.copy(col);r.material.opacity=1-cl(q)};
// human made of salty water
const NB=13000,B=ctx.glowPoints(NB,.1);scene.add(B);const bl=[];
{const caps=[[0,2.35,0,2.5,.42,1.5],[0,.1,0,1.35,.55,4],[-.28,-2.8,-.25,-.3,.27,2],[.28,-2.8,.25,-.3,.27,2],[-.65,1.3,-1.25,-.3,.19,1.2],[.65,1.3,1.75,1.75,.19,1.1],[-.5,1.35,.5,1.35,.27,.8]];const tot=caps.reduce((a,c)=>a+c[5],0);
 for(let n=0;n<NB;n++){let w=rnd()*tot,c=caps[0];for(const q of caps){if(w<q[5]){c=q;break}w-=q[5]}const u=rnd(),a=rnd()*6.283,cz=rnd()*2-1,s=Math.sqrt(1-cz*cz),r=c[4]*Math.pow(rnd(),.28);
  bl.push([c[0]+(c[2]-c[0])*u+Math.cos(a)*s*r,c[1]+(c[3]-c[1])*u+cz*r,Math.sin(a)*s*r,rnd()*6.283,rnd()<.13])}}
// signal surface for 'locate'
const SX=46,SY=80,NS=SX*SY,Sf=ctx.glowPoints(NS,.1);phone.add(Sf);
const cross=[new THREE.Mesh(new THREE.BoxGeometry(PW,.03,.03),ctx.glow(0xffd83a,1.5)),new THREE.Mesh(new THREE.BoxGeometry(.03,PH,.03),ctx.glow(0xffd83a,1.5))];cross.forEach(o=>phone.add(o));
const lock=new THREE.Mesh(new THREE.TorusGeometry(.62,.05,8,4),ctx.glow(0xffd83a,1.6));phone.add(lock);
const scan=new THREE.Mesh(new THREE.BoxGeometry(PW-.1,.07,.03),ctx.glow(0x36ffd0,1.6));phone.add(scan);
const warp=ctx.streaks(300);
const press=(t,f)=>Math.pow(Math.abs(Math.sin(t*Math.PI*f)),.7);
const cam=(a,el,d,l)=>{camera.position.set(l.x+Math.sin(a)*Math.cos(el)*d,l.y+Math.sin(el)*d,l.z+Math.cos(a)*Math.cos(el)*d);ctx.look=l};
return (t,shot,p)=>{
 [H,G,S,B,Sf,F,grid,lock,scan,warp,face,...rings,...cross].forEach(o=>o.visible=false);
 phone.visible=true;S.scale.setScalar(1);phone.rotation.set(0,0,0);phone.position.set(0,0,0);glass.position.z=0;gEdge.position.z=.05;gEdge.visible=false;skin.emissive.setRGB(0,0,0);camera.fov=42;rim.intensity=1.8;scrL.position.set(-.6,.4,2.4);scrL.intensity=2;scrL.color.set(0x33ccff);screen.material.color.set(0x0a2460);
 if(shot=='hook'){const f=2.6,h=press(t+.19,f),tp=V(.45,-.75,.52);setFace('bored',.1,-.05,t+1);
  pose(H,tp.clone().addScaledVector(DIR,h*1.1),DIR);const ph=((t+.19)*f)%1;ring(0,.45,-.75,ph*1.3,C(1.6,.35,.3),2);
  const hit=Math.exp(-ph*7);phone.position.z=-hit*.25;phone.rotation.x=hit*.04;
  const q=eOut(cl(p/.3));cam(-.75+p*.25,.12,26-14*q-p*1,V(.25,-.75,.4));camera.position.x+=Math.sin(t*67)*hit*.12;camera.position.y+=Math.cos(t*59)*hit*.12}
 else if(shot=='tease'){const sw=Math.sin(t*3.4);scan.visible=true;scan.position.set(0,sw*2.9,.08);setFace('look',Math.sin(t*2.4)*.22+(p>.55?.15:0),sw*.1,t);
  const q=back(cl((p-.4)/.15));pose(S,V(5.5-q*5.7,-1.75+Math.sin(t*5)*.08,1.7),V(.85,.62,.1),V(0,0,1));S.scale.setScalar(.72);if(p>.42)setFace('look',.28,-.22,t);
  cam(-.35+p*.5,.1,14-p*1.5,V(.2,-.8,0))}
 else if(shot=='grid'){const q=ease(cl((p-.05)/.35));glass.position.z=q*2.2;gEdge.visible=true;gEdge.position.z=.05+q*2.2;grid.visible=true;field(t,V(0,0,0),0,.4+q*.9);F.material.opacity=q;
  mA.color.setRGB(.1,.75,1.2).multiplyScalar(.75+.3*Math.sin(t*9));mB.color.setRGB(1,.25,.75).multiplyScalar(.75+.3*Math.cos(t*9));
  cam(-.95+p*.45,.28,14.5-p*3.5,V(0,-.7,.7))}
 else if(shot=='body'){phone.visible=false;B.visible=true;const P=B.userData.pos,K=B.userData.col,wv=3.4-((p*1.9)%1)*7;
  for(let n=0;n<NB;n++){const a=bl[n],w=.05;P[n*3]=a[0]+Math.sin(t*2+a[3])*w;P[n*3+1]=a[1]+Math.cos(t*1.7+a[3]*2)*w;P[n*3+2]=a[2]+Math.sin(t*2.3+a[3]*3)*w;
   const e=Math.exp(-Math.pow((a[1]-wv)*2.2,2));if(a[4]){const b=1.5+.5*Math.sin(t*6+a[3])+e;K[n*3]=b;K[n*3+1]=b*.55;K[n*3+2]=b*.12}else{K[n*3]=.02+e*.5;K[n*3+1]=.2+e*.6;K[n*3+2]=.62+e*.5}}
  B.userData.g.attributes.position.needsUpdate=true;B.userData.g.attributes.color.needsUpdate=true;
  cam(-.6+p*1.1,.05,17-p*2.5,V(.2,.15,0))}
 else if(shot=='cta'){setFace(p>.53?'happy':'look',Math.sin(t)*.06,0,t);face.position.y=1.75;phone.rotation.z=Math.sin(t*1.1)*.05;phone.position.y=Math.sin(t*1.6)*.12;ring(0,0,.3,(p-.53)*3,C(.4,1.6,.7),3);
  cam(-.3+p*.5,.06,17-p*.8,V(0,-1,0))}
 else if(shot=='steal'){grid.visible=true;const q=eOut(cl(p/.28)),tp=V(.1,0,.72).addScaledVector(DIR,(1-q)*3.2),k=ease(cl((p-.12)/.3));field(t*1.3,V(tp.x-.1,tp.y+.05,tp.z-.2),k,1.1);F.material.opacity=1;rim.intensity=.5;scrL.position.set(-1.6,.6,1.6);scrL.intensity=3;scrL.color.set(0xffb040);for(const z of[0,1]){const u=(p*3+z*.5)%1;ring(z,tp.x,tp.y,.5,C(1.6,.9,.2));rings[z].scale.setScalar(.35+(1-u)*1.1);rings[z].material.opacity=k*Math.sin(u*Math.PI)*.8}
  mA.color.setRGB(.04,.3,.5);mB.color.setRGB(.42,.1,.3);skin.emissive.setRGB(.28,.1,.0).multiplyScalar(k*(.55+.25*Math.sin(t*10)));pose(H,tp,DIR);
  cam(-.85+p*.35,.2,9-p*1.6,V(.3,-.55,.5))}
 else if(shot=='locate'){const m=ease(cl(p/.45)),x=-.9+1.5*m+.12*Math.sin(t*3)*(1-m),y=-1.2+1.9*m+.3*Math.sin(m*5);Sf.visible=true;
  const P=Sf.userData.pos,K=Sf.userData.col;for(let n=0;n<NS;n++){const i=n%SX,j=n/SX|0,X=(i/(SX-1)-.5)*(PW-.2),Y=(j/(SY-1)-.5)*(PH-.2),d=Math.exp(-((X-x)**2+(Y-y)**2)/.32);
   P[n*3]=X;P[n*3+1]=Y;P[n*3+2]=1.5+.05*Math.sin(X*4+t*5)*Math.cos(Y*3-t*4)-d*1.4;K[n*3]=.08+d*1.6;K[n*3+1]=.6-d*.1;K[n*3+2]=1-d*.6}
  Sf.userData.g.attributes.position.needsUpdate=true;Sf.userData.g.attributes.color.needsUpdate=true;
  const lk=cl((p-.42)/.12);cross.forEach(o=>o.visible=true);cross[0].position.set(0,y,1.55);cross[1].position.set(x,0,1.55);lock.visible=lk>0;lock.position.set(x,y,1.6);lock.rotation.z=Math.PI/4+(1-eOut(lk))*2;lock.scale.setScalar((1+(1-eOut(lk))*3)*(1+.07*Math.sin(t*14)));
  cam(-.7+p*.5,.42-p*.12,14-p*3,V(0,-.75,.7))}
 else if(shot=='swap'){const cut=.345,sg=p>=cut,f=2.3;
  if(!sg){const h=press(t,f);setFace('sleep',0,0,t);screen.material.color.set(0x030814);scrL.intensity=1;pose(G,V(.35,-.8,.68).addScaledVector(DIR,h*.9),DIR);cam(-.7+p*.3,.12,13.2-p*1.5,V(.25,-.8,.4))}
  else{const r=(p-cut)/(1-cut),h=press(t,f)*cl((1-r)*4),ph=(t*f)%1;setFace('happy',.05,0,t);screen.material.color.set(0x06301f);scrL.color.set(0x44ff99);
   const D=V(.75,-.25,.6);pose(S,V(.3,-.85,.55).addScaledVector(D,h*.8),D);ring(0,.3,-.85,ph*1.2,C(.5,1.7,.7),2.4);ring(1,.3,-.85,ph*1.2-.25,C(.3,1.2,1.5),2.4);
   cam(-.5+r*.4,.14,11.2+r*1.6,V(.35,-.8,.3));phone.rotation.z=Math.sin(t*9)*.03}}
 else{const q=eIn(cl(p/.6));grid.visible=q>.25;setFace('bored',0,0,t+1);if(q>.3)face.visible=false;field(t,V(0,0,0),0,1);F.material.opacity=cl(q*2);
  camera.position.copy(lerpV(V(-3,1,12),V(.25,.25,-.6),q));ctx.look=lerpV(V(0,-.8,0),V(.25,.25,-9),ease(cl(p/.5)));phone.visible=p<.6;
  if(p>.42){warp.visible=true;warp.position.copy(camera.position);warp.userData.update(t,35+70*p,2+6*p)}camera.fov=42+cl((p-.3)/.7)*45;ctx.roll=eIn(p)*.9}
 if(shot!='cta')face.position.y=.9;
 camera.updateProjectionMatrix();
};}
