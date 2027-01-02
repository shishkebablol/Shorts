// Why airplanes fly. Everything flies toward -x, so air streams toward +x. The airfoil shots use a real Joukowski potential flow,
// so the top air really does reach the tail before the bottom air.
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV}=ctx;
const C=(r,g,b)=>new THREE.Color(r,g,b),DS=THREE.DoubleSide;
const starF=ctx.stars(1800);ctx.bloom.strength=.5;ctx.bloom.threshold=.75;ctx.bloom.radius=.45;
// ---- twilight sky + lights ----
const skyU={dim:{value:1}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(220,48,48),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:skyU,
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float dim;varying vec3 d;void main(){float y=d.y;vec3 top=vec3(.006,.014,.06),mid=vec3(.03,.06,.2),hor=vec3(.42,.15,.07),low=vec3(.02,.03,.09);vec3 c=y>0.?mix(mix(hor,mid,smoothstep(0.,.2,y)),top,smoothstep(.15,.7,y)):mix(hor,low,smoothstep(0.,.12,-y));gl_FragColor=vec4(mix(vec3(.004,.009,.03),c,dim),1.);}'}));
scene.add(sky);
scene.add(new THREE.HemisphereLight(0x6f92e0,0x2a2340,1.1));
const sun=new THREE.DirectionalLight(0xffc489,2.6);sun.position.set(-8,5,7);scene.add(sun);
const rim=new THREE.DirectionalLight(0x6fa8ff,1.4);rim.position.set(6,4,-8);scene.add(rim);
// ---- cloud deck (the jet's downwash carves a trough in it) ----
const NC=2400,CL=130,cloud=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({size:7,map:ctx.spr,vertexColors:true,transparent:true,opacity:.3,depthWrite:false}));
const cP=new Float32Array(NC*3),cC=new Float32Array(NC*3),cB=[];
for(let i=0;i<NC;i++){const u=rnd(),z=(rnd()-.5)*(i%2?50:130),b=.45+u*.55;cB.push([rnd()*CL,-7.5+u*2.4-rnd(),z]);cC.set([.5*b,.38*b,.5*b],i*3)}
cloud.geometry.setAttribute('position',new THREE.BufferAttribute(cP,3));cloud.geometry.setAttribute('color',new THREE.BufferAttribute(cC,3));cloud.frustumCulled=false;scene.add(cloud);
const clouds=(t,speed,trough)=>{for(let i=0;i<NC;i++){const b=cB[i],x=((b[0]+t*speed)%CL)-CL*.55;let y=b[1],z=b[2];
  if(trough&&x>0){const k=Math.min(1,x/14)*trough,g=Math.exp(-z*z/14);y-=k*5*g;z+=k*Math.sign(z)*2.6*Math.exp(-z*z/40);y+=k*1.5*Math.exp(-Math.pow(Math.abs(z)-6,2)/5)}
  cP[i*3]=x;cP[i*3+1]=y;cP[i*3+2]=z}cloud.geometry.attributes.position.needsUpdate=true};
// ---- lofted wing surface between two sections {x,y,z,c}; span along z, or along y when vert ----
const loft=(a,b,th=.11,vert=false,camber=.03)=>{const N=18,M=8,pos=[],idx=[];
 for(let j=0;j<=M;j++){const q=j/M,L=k=>a[k]+(b[k]-a[k])*q,c=L('c');for(let i=0;i<=2*N;i++){const s=i<=N?1:-1,u=i<=N?1-i/N:(i-N)/N,xx=u*u;
   const y=s*th*c*5*(.2969*Math.sqrt(xx)-.126*xx-.3516*xx*xx+.2843*xx*xx*xx-.1036*xx*xx*xx*xx)+(vert?0:camber*c*4*xx*(1-xx));
   vert?pos.push(L('x')+xx*c,L('y'),L('z')+y):pos.push(L('x')+xx*c,L('y')+y,L('z'))}}
 const R=2*N+1;for(let j=0;j<M;j++)for(let i=0;i<R-1;i++){const p=j*R+i;idx.push(p,p+1,p+R,p+1,p+R+1,p+R)}
 for(let i=1;i<N;i++){const p=M*R+i,o=M*R+2*N-i;idx.push(p,p+1,o,p+1,o-1,o)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g};
const lathe=(pts,m,seg=48)=>{const o=new THREE.Mesh(new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(...a)),seg),m);o.geometry.rotateZ(-Math.PI/2);return o}; // profile [radius, x]
const white=ctx.mat(0xdfe5f0,{roughness:.38,metalness:.15,side:DS}),grey=ctx.mat(0x8f9bb3,{roughness:.4,metalness:.35,side:DS}),red=ctx.mat(0xd81f3c,{roughness:.4,side:DS}),darkM=ctx.mat(0x11151f,{roughness:.4,side:DS});
const fans=[];
const engine=(r=.3)=>{const g=new THREE.Group();g.add(lathe([[.8,.0],[.92,-.1],[1,.05],[1.03,.8],[.9,1.9],[.72,2.4],[.66,2.4],[.78,1.5],[.8,.0]].map(a=>[a[0]*r,a[1]*r]),white,32));
 const f=new THREE.Group();f.position.x=.25*r;const disc=new THREE.Mesh(new THREE.CircleGeometry(.8*r,24),darkM);disc.rotation.y=-Math.PI/2;f.add(disc);
 for(let k=0;k<12;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(.05*r,.72*r,.15*r),grey);b.geometry.translate(0,.4*r,0);b.rotation.x=k/12*6.283;b.position.x=-.06*r;f.add(b)}
 g.add(f);fans.push(f);g.add(lathe([[0,1.4],[.5,1.5],[.42,2.6],[.15,3.1],[0,3.2]].map(a=>[a[0]*r,a[1]*r]),grey,24));return g};
const airliner=()=>{const g=new THREE.Group();
 const P=[[0,-5],[.13,-4.94],[.26,-4.78],[.38,-4.5],[.47,-4.1],[.52,-3.5],[.52,2],[.47,3],[.34,4],[.17,5],[.05,5.4],[0,5.42]];
 const prof=[];const cv=new THREE.CatmullRomCurve3(P.map(a=>V(a[0],a[1],0)),false,'centripetal');for(let i=0;i<=90;i++){const q=cv.getPoint(i/90);prof.push([Math.max(0,q.x),q.y])}
 const f=lathe(prof,white,56);const fp=f.geometry.attributes.position,col=new Float32Array(fp.count*3);
 for(let i=0;i<fp.count;i++){const x=fp.getX(i);let y=fp.getY(i);const bl=y<-.17;col.set(bl?[.16,.3,.62]:[1,1,1],i*3);if(x>2)y+=.035*Math.pow(x-2,2);if(x<-3.6)y-=.05*Math.pow(-3.6-x,2);fp.setY(i,y)}
 f.geometry.setAttribute('color',new THREE.BufferAttribute(col,3));f.material=white.clone();f.material.vertexColors=true;f.geometry.computeVertexNormals();g.add(f);
 const wm=new THREE.InstancedMesh(new THREE.BoxGeometry(.06,.085,.03),ctx.glow(0xffd9a0,1.25),88);const m=new THREE.Matrix4();for(let i=0;i<88;i++){const s=i%2?1:-1;m.makeRotationX(-s*.16);m.setPosition(-3.5+(i>>1)*.145,.1,s*.512);wm.setMatrixAt(i,m)}g.add(wm);
 for(let k=-2;k<=2;k++){const a=k*.42,o=new THREE.Mesh(new THREE.BoxGeometry(.05,.1,.14),darkM);o.position.set(-4.52+.05*Math.abs(k),.2,Math.sin(a)*.38);o.rotation.set(0,-a*1.1,.75);g.add(o)}
 for(const s of [1,-1]){
  g.add(new THREE.Mesh(loft({x:-1.5,y:-.22,z:s*.3,c:2.5},{x:.55,y:.05,z:s*2.4,c:1.25}),grey));g.add(new THREE.Mesh(loft({x:.55,y:.05,z:s*2.4,c:1.25},{x:2.75,y:.5,z:s*5.2,c:.5}),grey));
  g.add(new THREE.Mesh(loft({x:2.75,y:.5,z:s*5.2,c:.5},{x:3.2,y:1.0,z:s*5.36,c:.22}),red));
  for(const [x,z,y] of [[-.95,1.75,-.5],[.7,3.25,-.28]]){const e=engine(.27);e.position.set(x,y,s*z);g.add(e);const py=new THREE.Mesh(new THREE.BoxGeometry(.75,.24,.05),grey);py.position.set(x+.55,y+.3,s*z);g.add(py)}
  g.add(new THREE.Mesh(loft({x:3.8,y:.3,z:s*.15,c:1.1},{x:4.9,y:.5,z:s*1.9,c:.45},.09,false,0),grey));
  const nav=new THREE.Mesh(new THREE.SphereGeometry(.06,12,12),ctx.glow(s>0?0xff2030:0x20ff60,2.2));nav.position.set(2.8,.52,s*5.24);g.add(nav)}
 g.add(new THREE.Mesh(loft({x:3.3,y:.4,z:0,c:1.7},{x:4.9,y:2.35,z:0,c:.75},.09,true),red));
 scene.add(g);return g};
const jet=airliner();
const strobe=new THREE.Mesh(new THREE.SphereGeometry(.07,12,12),ctx.glow(0xffffff,2));strobe.position.set(-.5,.58,0);jet.add(strobe);
// ---- downwash sheet behind the jet (rolls up at the tips) ----
const NW=7000,wash=ctx.glowPoints(NW,.1),wB=[];wash.frustumCulled=false;scene.add(wash);for(let i=0;i<NW;i++)wB.push([rnd(),(rnd()*2-1),rnd(),.5+rnd()*.7]);
const doWash=(t,k=1)=>{const P=wash.userData.pos,Q=wash.userData.col;for(let i=0;i<NW;i++){const b=wB[i],u=(b[0]+t*.55)%1,s=b[1],as=Math.abs(s),d=u*13;
  let x=.3+as*2.6+d,y=.1+.45*as*as-d*.34*(1-.55*as*as)-b[2]*.35*u,z=s*5.1;const c=as>.7?(as-.7)/.3:0;
  if(c){const a=d*1.1,r=c*.85*Math.min(1,d/3);y+=Math.sin(a)*r;z-=Math.sign(s)*(1-Math.cos(a))*r}
  P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;const f=k*b[3]*Math.min(1,u*12)*Math.pow(1-u,1.2);Q[i*3]=.1*f;Q[i*3+1]=.55*f;Q[i*3+2]=.95*f}
 wash.userData.g.attributes.position.needsUpdate=true;wash.userData.g.attributes.color.needsUpdate=true};
// ---- Joukowski flow ----
const AL=.2,mx=-.11,my=.13,R=Math.hypot(1-mx,my),BE=Math.asin(my/R),G2=2*R*Math.sin(AL+BE),S=.74;
const ca=Math.cos(AL),sa=Math.sin(AL);
const toD=(x,y)=>{const r=x*x+y*y,zx=x+x/r,zy=y-y/r;return [(zx*ca+zy*sa)*S,(-zx*sa+zy*ca)*S]}; // circle plane -> display
const vel=(x,y)=>{const a=x-mx,b=y-my,r=a*a+b*b,ix=a/r,iy=-b/r; // 1/z'
 const qx=ix*ix-iy*iy,qy=2*ix*iy,ex=ca*R*R,ey=sa*R*R;const wx=ca-(ex*qx-ey*qy)-G2*iy,wy=-sa-(ex*qy+ey*qx)+G2*ix;
 const r2=x*x+y*y,jx=x/r2,jy=-y/r2,dx=1-(jx*jx-jy*jy),dy=-2*jx*jy,n=Math.max(.05,dx*dx+dy*dy);return [wx/n,-wy/n]}; // conj(W)/|z'|^2
const inv=(X,Y)=>{const zx=(X*ca-Y*sa)/S,zy=(X*sa+Y*ca)/S; // far upstream root
 const ax=zx*zx/4-zy*zy/4-1,ay=zx*zy/2,m=Math.hypot(ax,ay);let sx=Math.sqrt((m+ax)/2),sy=Math.sqrt(Math.max(0,(m-ax)/2))*(ay<0?-1:1);if(sx*zx+sy*zy<0){sx=-sx;sy=-sy}return [zx/2+sx,zy/2+sy]};
const DT=.025,KEEP=2,STEPS=640,X0=-4.2;
const trace=(Y)=>{let [x,y]=inv(X0,Y);const o=[];for(let i=0;i<STEPS;i++){if(i%KEEP==0)o.push(toD(x,y));const a=vel(x,y),b=vel(x+a[0]*DT/2,y+a[1]*DT/2),c=vel(x+b[0]*DT/2,y+b[1]*DT/2),d=vel(x+c[0]*DT,y+c[1]*DT);
  x+=DT*(a[0]+2*b[0]+2*c[0]+d[0])/6;y+=DT*(a[1]+2*b[1]+2*c[1]+d[1])/6;const u=x-mx,w=y-my,r=Math.hypot(u,w);if(r<R*1.004){x=mx+u/r*R*1.004;y=my+w/r*R*1.004}}return o};
const at=(P,f)=>{f=cl(f,0,P.length-1.001);const i=f|0,q=f-i;return [P[i][0]+(P[i+1][0]-P[i][0])*q,P[i][1]+(P[i+1][1]-P[i][1])*q]};
const TE=toD(1,0),LEx=toD(mx-R,my)[0];
const crossing=(P,X)=>{for(let i=1;i<P.length;i++)if(P[i][0]>=X)return i-1+(X-P[i-1][0])/(P[i][0]-P[i-1][0]);return P.length-1};
const midY=(toD(mx,my+R)[1]+toD(mx,my-R)[1])/2;
let lo=-3,hi=3;for(let i=0;i<22;i++){const m=(lo+hi)/2,P=trace(m);at(P,crossing(P,0))[1]>midY?hi=m:lo=m}
const topP=trace(hi+.1),botP=trace(lo-.1);
const NLn=110,lines=[];for(let i=0;i<NLn;i++)lines.push(trace(-3.1+6.2*i/(NLn-1)));
const nearL=Math.max(0,Math.round(((lo+hi)/2+3.1)/6.2*(NLn-1))-13),NA=9000,air=ctx.glowPoints(NA,.075),aB=[];air.frustumCulled=false;
const tun=new THREE.Group();scene.add(tun);tun.add(air);for(let i=0;i<NA;i++)aB.push([rnd()*NLn|0,rnd(),(rnd()-.5)*1.1,.4+rnd()*.8]);
const PL=topP.length;
const doAir=(t,bright,dw,warm)=>{const P=air.userData.pos,Q=air.userData.col;for(let i=0;i<NA;i++){const b=aB[i],[x,y0]=at(lines[i%4?nearL+(b[0]*.24|0):b[0]],((b[1]+t*.2)%1)*(PL-1));
  const k=Math.max(0,x-TE[0]+.15),y=y0-dw*k*k/(k+.6)*Math.exp(-y0*y0/7);P[i*3]=x;P[i*3+1]=y;P[i*3+2]=b[2];
  const f=bright*b[3]*cl((x+4.2)/.8)*cl((4.6-x)/1),h=warm*cl(k*2.5)*Math.exp(-y0*y0/3.5);Q[i*3]=f*(.08+1.1*h);Q[i*3+1]=f*(.42-.02*h);Q[i*3+2]=f*(.85-.75*h)}
 air.userData.g.attributes.position.needsUpdate=true;air.userData.g.attributes.color.needsUpdate=true};
const foil=new THREE.Group();tun.add(foil);
{const sh=new THREE.Shape(),pts=[];for(let i=0;i<=120;i++){const a=-BE+i/120*6.28318;const [x,y]=toD(mx+R*Math.cos(a),my+R*Math.sin(a));pts.push(V(x,y,.62));i?sh.lineTo(x,y):sh.moveTo(x,y)}
 const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:1.2,bevelEnabled:false}),[ctx.mat(0x6c80ad,{roughness:.5,metalness:.2}),ctx.mat(0xb9c4da,{roughness:.3,metalness:.4})]);m.position.z=-.6;foil.add(m);
 foil.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0,-1),true),240,.016,8,true),new THREE.MeshBasicMaterial({color:C(.42,.62,.85)})));
 for(const [a,r] of [[-.75,.12],[-.25,.15],[.25,.11]]){const o=new THREE.Mesh(new THREE.TorusGeometry(r,.018,8,40),new THREE.MeshBasicMaterial({color:C(.3,.45,.8)}));o.position.set(a,midY+.02-a*.2,.61);foil.add(o)}}
const bcol=[C(.1,.75,1.15),C(1.2,.42,.05)],balls=[0,1].map(i=>{const g=new THREE.Mesh(new THREE.SphereGeometry(.13,24,24),new THREE.MeshBasicMaterial({color:bcol[i]}));tun.add(g);return g});
const NT=1600,tr=ctx.glowPoints(NT,.1);tr.frustumCulled=false;tun.add(tr);const tB=[];for(let i=0;i<NT;i++)tB.push([rnd(),rnd()-.5,rnd()-.5,rnd()]);
const doBalls=(ft,fb)=>{[[topP,ft],[botP,fb]].forEach(([P,f],k)=>{const [x,y]=at(P,f);balls[k].position.set(x,y,.72);for(let i=k;i<NT;i+=2){const b=tB[i],u=b[0]*b[0],q=at(P,Math.max(0,f-u*55)),w=.16*(1-u*.5);
  tr.userData.pos.set([q[0]+b[1]*w,q[1]+b[2]*w,.7+(b[3]-.5)*.1],i*3);const e=(1-u)*.5;tr.userData.col.set([bcol[k].r*e,bcol[k].g*e,bcol[k].b*e],i*3)}});
 tr.userData.g.attributes.position.needsUpdate=true;tr.userData.g.attributes.color.needsUpdate=true};
const fT=[crossing(topP,LEx-1.2),crossing(topP,TE[0]),0],fB=[crossing(botP,LEx-1.2),crossing(botP,TE[0])];
const gate=new THREE.Group();tun.add(gate);{for(let i=0;i<14;i++)for(let j=0;j<2;j++){const o=new THREE.Mesh(new THREE.BoxGeometry(.11,.11,.04),new THREE.MeshBasicMaterial({color:(i+j)%2?C(.55,.55,.55):C(.04,.04,.05)}));o.position.set(TE[0]+.14+j*.11,TE[1]-.71+i*.11,.55);gate.add(o)}}
const aDn=ctx.arrow(C(1.1,.33,.03)),aUp=ctx.arrow(C(.08,.8,1.1));
// ---- chalkboard with a slammed red cross ----
const board=new THREE.Group();scene.add(board);
{const cv=document.createElement('canvas');cv.width=1024;cv.height=1024;const g=cv.getContext('2d');g.fillStyle='#12352b';g.fillRect(0,0,1024,1024);
 for(let i=0;i<60;i++){g.fillStyle=`rgba(200,230,215,${rnd()*.035})`;g.beginPath();g.ellipse(rnd()*1024,rnd()*1024,80+rnd()*200,20+rnd()*60,rnd()*3,0,7);g.fill()}
 const chalk=(pts,c,w)=>{g.strokeStyle=c;g.lineCap=g.lineJoin='round';for(let k=0;k<3;k++){g.globalAlpha=.55;g.lineWidth=w*(1-k*.25);g.beginPath();pts.forEach((p,i)=>{const x=p[0]+(rnd()-.5)*4,y=p[1]+(rnd()-.5)*4;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}g.globalAlpha=1};
 const W='#e6efe6',foilP=[];for(let i=0;i<=60;i++){const a=-BE+i/60*6.28318,x=mx+R*Math.cos(a),y=my+R*Math.sin(a),r=x*x+y*y;foilP.push([512+(x+x/r)*160,540-(y-y/r)*185])}chalk(foilP,W,11);
 const ar=(f,c)=>{const P=[];for(let i=0;i<=30;i++)P.push(f(i/30));chalk(P,c,10);const e=P[30],d=P[27],a=Math.atan2(e[1]-d[1],e[0]-d[0]);chalk([[e[0]-45*Math.cos(a-.5),e[1]-45*Math.sin(a-.5)],e,[e[0]-45*Math.cos(a+.5),e[1]-45*Math.sin(a+.5)]],c,10)};
 ar(u=>[130+u*770,455-175*Math.sin(Math.PI*Math.pow(u,.8))],'#8fd8ff');ar(u=>[130+u*770,620+40*Math.sin(Math.PI*u)],'#ffc07a');
 g.font='900 64px M';g.textAlign='center';g.fillStyle='rgba(143,216,255,.9)';g.fillText('FASTER?',512,215);g.fillStyle='rgba(255,192,122,.9)';g.fillText('SLOWER?',512,765);
 const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;board.add(new THREE.Mesh(new THREE.PlaneGeometry(6,6),new THREE.MeshStandardMaterial({map:tx,roughness:.95,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:.55})));
 const wood=ctx.mat(0x7a4a26,{roughness:.7});for(const [w,h,x,y] of [[6.5,.25,0,3.1],[6.5,.25,0,-3.1],[.25,6.3,3.12,0],[.25,6.3,-3.12,0]]){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,.3),wood);o.position.set(x,y,.05);board.add(o)}}
const cross=new THREE.Group();board.add(cross);for(const s of [1,-1]){const o=new THREE.Mesh(new THREE.BoxGeometry(5,.42,.3),new THREE.MeshBasicMaterial({color:C(1.5,.07,.13)}));o.rotation.z=s*.78;cross.add(o)}
const ND=500,dust=ctx.glowPoints(ND,.09);dust.frustumCulled=false;board.add(dust);const dB=[];for(let i=0;i<ND;i++){const a=rnd()*6.283;dB.push([Math.cos(a),Math.sin(a),rnd()*3+.3,rnd()]);dust.userData.col.set([.5,.5,.48],i*3)}
// ---- hand in the wind: wrist at +z, fingers toward -z... built flat, palm down, thumb on the windward (-x) edge ----
const hand=new THREE.Group();scene.add(hand);
{const skin=ctx.mat(0xd99570,{roughness:.55}),bone=(x0,y0,z0,x1,y1,z1,r)=>{const a=V(x0,y0,z0),b=V(x1,y1,z1),o=new THREE.Mesh(new THREE.CapsuleGeometry(r,a.distanceTo(b),8,20),skin);o.position.copy(lerpV(a,b,.5));o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());hand.add(o)};
 const palm=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),skin);palm.scale.set(.63,.23,.78);palm.position.z=.05;hand.add(palm);
 const F=[[-.42,.95,.145],[-.14,1.1,.15],[.14,1.02,.145],[.4,.78,.125]];for(const [x,l,r] of F){const x1=x*1.25,x2=x*1.4;bone(x,.03,-.45,x1,.05,-.62-l*.5,r);bone(x1,.05,-.62-l*.5,x2,-.02,-.6-l,r*.9)}
 bone(-.42,-.03,.35,-.82,.0,-.1,.17);bone(-.82,0,-.1,-.95,.02,-.5,.14);bone(0,0,.6,0,0,1.5,.3);
 const sl=new THREE.Mesh(new THREE.CylinderGeometry(.44,.52,3.2,32),ctx.mat(0x2457d6,{roughness:.8}));sl.rotation.x=Math.PI/2;sl.position.z=2.75;hand.add(sl);const cuff=new THREE.Mesh(new THREE.TorusGeometry(.43,.07,12,40),ctx.mat(0x6b96ff,{roughness:.7}));cuff.position.z=1.16;hand.add(cuff)}
const NH=5000,wind=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
const hP=new Float32Array(NH*6),hC=new Float32Array(NH*6),hB=[];for(let i=0;i<NH;i++)hB.push([rnd()*9,(rnd()-.5)*5,(rnd()-.5)*3.2-.2,.4+rnd()*.7]);
wind.geometry.setAttribute('position',new THREE.BufferAttribute(hP,3));wind.geometry.setAttribute('color',new THREE.BufferAttribute(hC,3));wind.frustumCulled=false;scene.add(wind);
const bend=(x,y,z,hy,tilt)=>{const r=y-hy,w=Math.exp(-r*r*.9)*Math.exp(-Math.pow((z+.3)/1.5,4));const k=x+.7;let o=0;if(k>0)o=-tilt*1.25*k*w;if(Math.abs(r)<.5&&k>-.9)o+=(r>0?1:-1)*.28*Math.exp(-r*r*6)*cl((k+.9)*1.2)*cl((3.2-k)*.6);return y+o};
const doWind=(t,hy,tilt)=>{for(let i=0;i<NH;i++){const b=hB[i],x=((b[0]+t*9)%9)-4.5,l=.3;for(let e=0;e<2;e++){const X=x-e*l;hP.set([X,bend(X,b[1],b[2],hy,tilt),b[2]],i*6+e*3);const h=cl(X+.7)*Math.exp(-Math.pow(b[1]-hy,2)*.9)*cl(tilt*2),f=b[3]*.42*(1-e*.8)*cl((4.5-Math.abs(X))*1.2);hC.set([f*(.12+1.5*h),f*(.6+.05*h),f*(1.1-.9*h)],i*6+e*3)}}
 wind.geometry.attributes.position.needsUpdate=true;wind.geometry.attributes.color.needsUpdate=true};
// ---- stunt plane ----
const stunt=new THREE.Group();scene.add(stunt);const prop=new THREE.Group();
{const yel=ctx.mat(0xffc21f,{roughness:.35,side:DS});stunt.add(lathe([[0,-1.75],[.3,-1.74],[.36,-1.5],[.4,-.8],[.38,0],[.26,1],[.12,2.1],[0,2.25]],red,40));
 for(const s of [1,-1]){stunt.add(new THREE.Mesh(loft({x:-.85,y:0,z:s*.2,c:1.15},{x:-.6,y:0,z:s*1.5,c:.9},.15,false,0),red));stunt.add(new THREE.Mesh(loft({x:-.6,y:0,z:s*1.5,c:.9},{x:-.42,y:0,z:s*2.5,c:.66},.15,false,0),yel));
  stunt.add(new THREE.Mesh(loft({x:1.45,y:.05,z:s*.05,c:.7},{x:1.65,y:.05,z:s*.95,c:.42},.1,false,0),yel));
  const wl=new THREE.Mesh(new THREE.TorusGeometry(.13,.07,12,24),darkM);wl.position.set(-1,-.68,s*.5);stunt.add(wl);const lg=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.55,10),yel);lg.position.set(-.95,-.45,s*.36);lg.rotation.x=-s*.6;stunt.add(lg)}
 stunt.add(new THREE.Mesh(loft({x:1.4,y:.05,z:0,c:.85},{x:1.85,y:1.0,z:0,c:.45},.1,true),yel));
 const can=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.MeshStandardMaterial({color:0x88c8ff,transparent:true,opacity:.28,roughness:.1,metalness:.2,depthWrite:false}));can.scale.set(.68,.36,.27);can.position.set(.05,.36,0);stunt.add(can);
 const hel=new THREE.Mesh(new THREE.SphereGeometry(.155,24,24),ctx.mat(0xf4f6ff));hel.position.set(.1,.48,0);stunt.add(hel);const vis=new THREE.Mesh(new THREE.SphereGeometry(.13,24,24),darkM);vis.position.set(.03,.48,0);stunt.add(vis);
 const sp=new THREE.Mesh(new THREE.ConeGeometry(.16,.36,24),yel);sp.rotation.z=Math.PI/2;sp.position.x=-1.9;stunt.add(sp);prop.position.x=-1.84;stunt.add(prop);
 for(let k=0;k<3;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(.03,.85,.11),darkM);b.geometry.translate(0,.45,0);b.rotation.x=k*2.094;prop.add(b)}
 const d=new THREE.Mesh(new THREE.CircleGeometry(.88,40),new THREE.MeshBasicMaterial({color:C(.5,.55,.65),transparent:true,opacity:.16,side:DS,depthWrite:false}));d.rotation.y=Math.PI/2;prop.add(d)}
const NS=3000,smoke=ctx.glowPoints(NS,.34),sB=[];smoke.frustumCulled=false;scene.add(smoke);for(let i=0;i<NS;i++)sB.push([rnd(),rnd()-.5,rnd()-.5,.6+rnd()*.6]);
const doSmoke=(t,pa,path)=>{for(let i=0;i<NS;i++){const b=sB[i],u=(b[0]+t*.9)%1,d=u*1.1,q=path(pa-d*.35),w=.12+u*.9;smoke.userData.pos.set([q.x+2+d*13+b[1]*w,q.y-u*1.1+b[2]*w,q.z+(b[3]-.9)*w],i*3);const f=.16*b[3]*(1-u)*cl(u*10);smoke.userData.col.set([f,f*.85,f*.95],i*3)}
 smoke.userData.g.attributes.position.needsUpdate=true;smoke.userData.g.attributes.color.needsUpdate=true};
// ---- cabin window + big wing for the exit ----
const cabin=new THREE.Group();scene.add(cabin);
const oval=(sh,a,b)=>{for(let i=0;i<=64;i++){const u=i/64*6.28318,c=Math.cos(u),s=Math.sin(u),x=a*Math.sign(c)*Math.pow(Math.abs(c),.72),y=b*Math.sign(s)*Math.pow(Math.abs(s),.72);i?sh.lineTo(x,y):sh.moveTo(x,y)}};
{const s=new THREE.Shape();s.moveTo(-8,-10);s.lineTo(8,-10);s.lineTo(8,10);s.lineTo(-8,10);s.closePath();const h=new THREE.Path();oval(h,1,1.42);s.holes.push(h);
 cabin.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.25,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:5}),ctx.mat(0x8a90a3,{roughness:.8})));
 const r=new THREE.Shape();oval(r,1.28,1.72);const rh=new THREE.Path();oval(rh,1,1.42);r.holes.push(rh);const rm=new THREE.Mesh(new THREE.ExtrudeGeometry(r,{depth:.14,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:5}),ctx.mat(0xb4bac9,{roughness:.6}));rm.position.z=.34;cabin.add(rm);
 const bw=new THREE.Group();bw.add(new THREE.Mesh(loft({x:-4.5,y:-2.6,z:-1,c:9},{x:3.5,y:-.9,z:-26,c:3.4}),grey));bw.add(new THREE.Mesh(loft({x:3.5,y:-.9,z:-26,c:3.4},{x:5,y:1.6,z:-27,c:1.4}),red));
 const e=engine(1.5);e.position.set(-4.6,-3.9,-10);bw.add(e);const n=new THREE.Mesh(new THREE.SphereGeometry(.16,12,12),ctx.glow(0x20ff60,2));n.position.set(5,1.5,-27);bw.add(n);bw.position.y=-1.3;cabin.add(bw)}
const cabL=new THREE.PointLight(0xffc890,9,0,2);cabL.position.set(1.5,2.5,3.6);cabin.add(cabL);
const warp=ctx.streaks(260);
const ALL=[jet,wash,cloud,tun,aDn,aUp,board,hand,wind,stunt,smoke,cabin,warp,starF];
const show=(...g)=>ALL.forEach(o=>o.visible=g.includes(o));
const flip=p=>V(Math.sin(p*3)*.25,.15+.35*Math.sin(p*3.1),0);
return (t,shot,p)=>{
 fans.forEach(f=>f.rotation.x=t*23);strobe.visible=(t%1)<.14;camera.fov=42;skyU.dim.value=1;sun.position.set(-8,5,7);sun.intensity=2.6;
 jet.position.set(0,Math.sin(t*1.3)*.08,0);jet.rotation.set(Math.sin(t*.9)*.03,0,-.05);
 aDn.visible=aUp.visible=false;
 if(shot=='hook'){show(jet,cloud,starF,wash);clouds(t,16);doWash(t,.7);const q=eOut(cl(p/.38));
  camera.position.copy(lerpV(V(-60,7,26),V(-18,1.4,8),q)).add(V(p*1.6,-p*.9,-p*1.5));const sh=(1-q)*.3+.02;camera.position.x+=Math.sin(t*61)*sh;camera.position.y+=Math.cos(t*47)*sh;ctx.look=V(-.6,-1.1,0);ctx.roll=.3-.12*p+(1-q)*.3}
 else if(shot=='tease'){show(board);skyU.dim.value=0;const q=eOut(cl((p-.55)/.13)),hit=cl((p-.66)/.2);cross.visible=p>.55;cross.scale.setScalar(4-3*q);cross.position.z=.35+(1-q)*4;cross.rotation.z=(1-q)*.8;
  board.rotation.set(0,.28-.3*p,0);dust.visible=p>.66;for(let i=0;i<ND;i++){const b=dB[i],r=.6+b[2]*eOut(cl((p-.66)/.34));dust.userData.pos.set([b[0]*r,b[1]*r-hit*.4,.5+b[3]],i*3)}dust.userData.g.attributes.position.needsUpdate=true;dust.material.opacity=1-cl((p-.66)/.34);
  const sh=p>.66?(1-hit)*.14:0;camera.position.set(.5-p*.5+Math.sin(t*70)*sh,-.3+Math.cos(t*57)*sh,16.3-p*1.6);ctx.look=V(0,-1.15,0)}
 else if(shot=='myth'||shot=='race'){show(tun);skyU.dim.value=0;gate.visible=shot=='race';foil.position.y=0;balls.forEach(b=>b.visible=true);tr.visible=true;
  doAir(t,shot=='myth'?.4:.65,.1,0);
  if(shot=='myth'){const u=cl((p-.1)/.78),e=u+.0;doBalls(fT[0]+(fT[1]-fT[0])*e,fB[0]+(fB[1]-fB[0])*e);const a=-.35+p*.3;camera.position.set(Math.sin(a)*11.2,1.1-p*.4,Math.cos(a)*11.2-p*.8);ctx.look=V(0,-.75,0)}
  else{const k=(fT[1]-fT[0])/.52;doBalls(fT[0]+Math.max(0,p-.08)*k,fB[0]+Math.max(0,p-.08)*k*(fB[0]?1:1));const q=ease(cl((p-.25)/.5));camera.position.copy(lerpV(V(-.4,.3,9.6),V(.95,.25,7.9),q));ctx.look=lerpV(V(-.1,-.7,0),V(.75,-.65,0),q);ctx.roll=-.04+.06*p}}
 else if(shot=='cta'){show(jet,cloud,starF,wash);clouds(t,9);doWash(t,.45);const a=-2.2+p*.25;jet.rotation.x=.12;camera.position.set(Math.cos(a)*-31,5.5,Math.sin(a)*-31+0);ctx.look=V(1,-4.6,0)}
 else if(shot=='down'){show(tun,aDn,aUp);skyU.dim.value=0;gate.visible=false;balls.forEach(b=>b.visible=false);tr.visible=false;tun.position.x=-.5;doAir(t,1.25,.95,1);
  const u=ease(cl((p-.55)/.35));tun.position.y=u*.25;const g1=back(cl((p-.22)/.16)),g2=back(cl((p-.58)/.16));
  aDn.visible=p>.22;aUp.visible=p>.58;aDn.scale.setScalar(1.5);aUp.scale.setScalar(1.6);ctx.setArrow(aDn,V(.95,-.55,.9),V(.1,-1,0),.05+.33*g1+.05*Math.sin(t*8));ctx.setArrow(aUp,V(-.95,.12+u*.25,.95),V(0,1,0),.05+.4*g2+.04*Math.sin(t*9));
  const a=.5-p*.55;camera.position.set(Math.sin(a)*11,.9,Math.cos(a)*12-p*.6);ctx.look=V(.05,-.75,0)}
 else if(shot=='tons'){show(jet,cloud,wash,starF);clouds(t,14,1);doWash(t,1.15);const a=.62-p*.32,d=21-p*2;camera.position.set(Math.cos(a)*d+3,7.5+p*2,Math.sin(a)*d);ctx.look=V(3.2,-1.1,0);ctx.roll=.06-.1*p}
 else if(shot=='hand'){show(hand,wind);skyU.dim.value=.35;const q=ease(cl((p-.2)/.25)),j=back(cl((p-.34)/.3));const tilt=.42*q,hy=-.75+1.25*j+Math.sin(t*17)*.025;hand.position.set(0,hy,0);hand.rotation.set(0,0,-tilt+Math.sin(t*21)*.015);doWind(t,hy,tilt);
  const a=-.5+p*.22;camera.position.set(Math.sin(a)*9.6,3.9-p*1.2,-Math.cos(a)*9.6);ctx.look=V(0,-.9,.3);sun.position.set(-6,6,-7)}
 else if(shot=='flip'){show(stunt,smoke,cloud,starF);clouds(t,22);const r=ease(cl(p/.34));const q=flip(p);stunt.position.copy(q);stunt.rotation.set(Math.PI*r+Math.sin(t*2.2)*.06,0,-.16);prop.rotation.x=t*37;doSmoke(t,p,flip);
  const a=.75-p*.45;camera.position.set(-Math.sin(a)*10.4,1.4-p*1.5,Math.cos(a)*10.4);ctx.look=V(.1,-.55,0);ctx.roll=-.12+.2*p}
 else {show(cabin,cloud,starF,warp);clouds(t,20);const q=eIn(cl((p-.25)/.75));camera.position.copy(lerpV(V(.5-.5*cl(p*2),.25,7-1.2*ease(cl(p*2.5))),V(0,.15,-9),q));ctx.look=V(.1,-.35-.2*q,camera.position.z-6);cabL.intensity=9;
  camera.fov=42+38*q;warp.visible=p>.7;warp.position.copy(camera.position);warp.userData.update(t,30+80*p,2+6*p);ctx.roll=q*.45}
 if(shot!='down')tun.position.set(0,0,0);
 if(shot=='flip'||shot=='exit'||shot=='hook'||shot=='cta'||shot=='tons'){sky.position.copy(camera.position)}
 camera.updateProjectionMatrix();
};}
