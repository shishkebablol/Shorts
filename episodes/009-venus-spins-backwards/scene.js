// Venus spins backwards: cyan arrows = the normal way (prograde), red arrows = the Venus way (retrograde)
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV,mat,glow}=ctx;
const st=ctx.stars(3500);
const amb=new THREE.AmbientLight(0x55608a,.55);scene.add(amb);
const sun=new THREE.DirectionalLight(0xfff0d8,2.1);scene.add(sun);
const rim=new THREE.DirectionalLight(0x4a78ff,1.1);rim.position.set(7,2,-6);scene.add(rim);
const mesh=(g,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
const RED=new THREE.Color(1.5,.07,.06),CYAN=new THREE.Color(.05,.85,1.35);
// ---- seamless 3D value noise, baked into planet textures
const P=new Float32Array(4096);for(let i=0;i<4096;i++)P[i]=rnd();
const h3=(x,y,z)=>P[(Math.imul(x,73)^Math.imul(y,1259)^Math.imul(z,2707))&4095];
const sm=t=>t*t*(3-2*t);
function noise(x,y,z){const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),u=sm(x-a),v=sm(y-b),w=sm(z-c);
 const L=(p,q,k)=>p+(q-p)*k,f=(j,k)=>L(h3(a,b+j,c+k),h3(a+1,b+j,c+k),u);return L(L(f(0,0),f(1,0),v),L(f(0,1),f(1,1),v),w)}
const fbm=(x,y,z,o=5)=>{let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*noise(x,y,z);n+=a;a*=.5;x=x*2.03+7;y=y*2.03+3;z=z*2.03+11}return s/n};
const ramp=(k,cs)=>{k=cl(k)*(cs.length-1);const i=Math.min(cs.length-2,k|0),f=k-i;return cs[i].map((c,j)=>c+(cs[i+1][j]-c)*f)};
function bake(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),d=g.createImageData(w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const th=j/h*Math.PI,ph=i/w*6.28318,s=Math.sin(th),q=fn(Math.cos(ph)*s,Math.cos(th),Math.sin(ph)*s),k=(j*w+i)*4;d.data[k]=q[0];d.data[k+1]=q[1];d.data[k+2]=q[2];d.data[k+3]=255}
 g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return t}
const con=(v,k)=>cl((v-.5)*k+.5);
const cloudT=bake(1024,512,(x,y,z)=>{const a=1.5*Math.abs(y),c=Math.cos(a),s=Math.sin(a),X=x*c-z*s,Z=x*s+z*c; // sideways V streaks
 const w=fbm(X*2,y*3,Z*2,3);return ramp(con(fbm(X*1.7+w*1.6,y*8+w*2.5,Z*1.7,5),2.7),[[112,54,20],[190,108,42],[226,164,84],[250,218,158]])});
const rockT=bake(1024,512,(x,y,z)=>{const n=con(fbm(x*2.6+5,y*2.6,z*2.6,6),2.3),r=1-Math.abs(fbm(x*4,y*4+9,z*4,4)*2-1);
 const c=ramp(n,[[42,14,8],[110,42,16],[176,82,30],[226,142,66]]),k=Math.pow(cl((r-.86)/.14),2);return [c[0]+k*50,c[1]+k*42,c[2]+k*18]});
const fres=(col,pw=2.5,k=1.5)=>new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,uniforms:{c:{value:new THREE.Color(...col)},k:{value:k}},
 vertexShader:'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
 fragmentShader:`uniform vec3 c;uniform float k;varying vec3 n;varying vec3 v;void main(){float f=pow(abs(dot(n,v)),${pw.toFixed(1)});gl_FragColor=vec4(c*f*k,f);}`});
// ---- Venus: cloudy skin and bare rock skin share one tiltable group
const Vn=new THREE.Group();scene.add(Vn);
const skin=mesh(Vn,new THREE.SphereGeometry(2,96,96),new THREE.MeshStandardMaterial({map:cloudT,roughness:.8,bumpMap:cloudT,bumpScale:1.2}));
const rock=mesh(Vn,new THREE.SphereGeometry(1.96,96,96),new THREE.MeshStandardMaterial({map:rockT,roughness:.9,bumpMap:rockT,bumpScale:4}));
const air=mesh(scene,new THREE.SphereGeometry(2.3,64,64),fres([1.3,.62,.2],2.6,2.2));
const axis=mesh(Vn,new THREE.CylinderGeometry(.028,.028,5.6,12),glow(0xffffff,.7));
const cap=mesh(Vn,new THREE.ConeGeometry(.14,.34,20),glow(0xffffff,.7),0,2.9,0);
// ---- spin rings: three chasing arrows around a planet
class Arc extends THREE.Curve{constructor(r,a0,a1){super();Object.assign(this,{r,a0,a1})}getPoint(u){const a=this.a0+(this.a1-this.a0)*u;return V(Math.sin(a)*this.r,0,Math.cos(a)*this.r)}}
function ring(par,r,col,dir,w=.05){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:col,transparent:true});par.add(g);
 for(let i=0;i<3;i++){const a=i*2.0944;g.add(new THREE.Mesh(new THREE.TubeGeometry(new Arc(r,a,a+1.45),40,w,10),m));
  const c=mesh(g,new THREE.ConeGeometry(w*3.2,w*8,20),m,Math.sin(a+1.5)*r,0,Math.cos(a+1.5)*r);c.quaternion.setFromUnitVectors(V(0,1,0),V(Math.cos(a+1.5),0,-Math.sin(a+1.5)))}
 g.scale.x=dir;g.userData={m,dir,set:(t,q=1,sp=1.3)=>{g.visible=q>.01;g.rotation.y=dir*t*sp;g.scale.set(dir*q,q,q);m.opacity=cl(q)}};return g}
const rR=ring(Vn,2.75,RED,-1,.065),rC=ring(Vn,2.75,CYAN,1,.065);
// ---- text plates
function plate(txt,w,h,fg='#fff',bg=null,px=110){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.strokeStyle=fg;g.lineWidth=14;g.strokeRect(14,14,c.width-28,c.height-28)}
 g.font=`900 ${px}px M`;g.textAlign='center';g.textBaseline='middle';if(!bg){g.lineWidth=18;g.strokeStyle='#000';g.strokeText(txt,256,c.height/2)}g.fillStyle=fg;g.fillText(txt,256,c.height/2+4);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:!bg,side:THREE.DoubleSide}))}
// ---- family portrait: four normal spinners around Venus
const Fam=new THREE.Group();scene.add(Fam);const fam=[
 [-2.05,1.55,.62,(x,y,z)=>{const n=fbm(x*2.2,y*2.2,z*2.2+4,5),c=fbm(x*3,y*6,z*3,4);return c>.6?[235,240,250]:n>.53?[52,132,62]:[16,66,160]}],
 [2.05,1.55,.5,(x,y,z)=>ramp(con(fbm(x*2.5,y*2.5+8,z*2.5,5),2.2),[[110,36,16],[190,74,34],[226,130,76]])],
 [-2.05,-1.6,.82,(x,y,z)=>ramp(con(noise(3,y*8+fbm(x*3,y*8,z*3,3)*1.4,5),1.5),[[150,86,50],[214,168,120],[240,220,190],[176,104,64]])],
 [2.05,-1.6,.62,(x,y,z)=>ramp(con(fbm(x*1.5,y*6,z*1.5,4),2),[[22,50,150],[44,96,214],[110,170,250]])]].map(([x,y,r,f])=>{const g=new THREE.Group();g.position.set(x,y,0);g.rotation.z=-.15;Fam.add(g);
  const b=mesh(g,new THREE.SphereGeometry(r,48,48),new THREE.MeshStandardMaterial({map:bake(384,192,f),roughness:.8}));const rg=ring(g,r*1.42,CYAN,1,.035);return{b,rg}});
// ---- sunrise on the surface
const Sf=new THREE.Group();scene.add(Sf);
{const g=new THREE.PlaneGeometry(90,90,220,220);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),n=fbm(x*.35+40,2,z*.35+40,5),d=cl((-z-8)/25);p.setY(i,(n-.5)*(1.1+d*7));const k=con(fbm(x*1.1+9,7,z*1.1+30,4),2);const q=ramp(k,[[.08,.025,.012],[.3,.11,.04],[.5,.22,.09]]);c.push(...q)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();mesh(Sf,g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}))}
const sky=mesh(Sf,new THREE.SphereGeometry(100,32,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{q:{value:0},s:{value:V(0,0,-1)}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float q;uniform vec3 s;varying vec3 d;void main(){float h=clamp(d.y*1.7,0.,1.);vec3 c=mix(vec3(.62,.2,.035),vec3(.07,.018,.02),pow(h,.6));float a=max(dot(d,normalize(s)),0.);c*=.35+.65*q;c+=vec3(1.,.5,.12)*pow(a,26.)*.45*q;float b=sin(d.y*46.+sin(d.x*7.)*1.6)*.5+.5;c*=.86+.14*b;gl_FragColor=vec4(c,1.);}'}));
const orb=mesh(Sf,new THREE.SphereGeometry(4.2,40,40),glow(0xffb040,1.25),2.2,-6,-60);
const sfL=new THREE.PointLight(0xff9a3c,0,0,1);Sf.add(sfL);
const sign=new THREE.Group();Sf.add(sign);sign.position.set(-.55,-.1,-1.2);mesh(sign,new THREE.CylinderGeometry(.045,.055,2.2,10),mat(0x3a3f4a),0,.8,-.05);
{const b=plate('WEST',1.5,.56,'#d8d8d8','#a81228',140);b.position.set(0,1.72,.02);sign.add(b);const c=mesh(sign,new THREE.ConeGeometry(.36,.36,3),new THREE.MeshBasicMaterial({color:0xa81228}),.9,1.72,0);c.rotation.z=-Math.PI/2;c.scale.z=.1}
// ---- jogger race on a mini Venus
const J=new THREE.Group();scene.add(J);const JR=9;
{const g=new THREE.SphereGeometry(JR,160,120),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),n=fbm(v.x*.9+20,v.y*.9+20,v.z*.9+20,4),k=Math.min(1,Math.abs(v.z)/2);v.multiplyScalar(1+(n-.5)*(.015+.06*k));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();
 mesh(J,g,new THREE.MeshStandardMaterial({map:rockT,roughness:.95,bumpMap:rockT,bumpScale:5}))}
for(let i=0;i<70;i++){const a=rnd()*6.283,z=(rnd()-.5)*4.5-.6,r=.05+rnd()*.16,m=mesh(J,new THREE.DodecahedronGeometry(r,0),mat(0x6a3416));const q=Math.sqrt(JR*JR-z*z);m.position.set(Math.sin(a)*q,Math.cos(a)*q,z);m.rotation.set(rnd()*3,rnd()*3,0)}
const flag=new THREE.Group();J.add(flag);mesh(flag,new THREE.CylinderGeometry(.04,.04,2.7,10),mat(0xdddddd),0,1.2,0);
{const b=plate('VENUS',1.35,.5,'#d8d8d8','#a81228',130);b.position.set(0,2.45,.05);flag.add(b);const c=mesh(flag,new THREE.ConeGeometry(.32,.32,3),new THREE.MeshBasicMaterial({color:0xa81228}),.82,2.45,.03);c.rotation.z=-Math.PI/2;c.scale.z=.1}
const A=ctx.astro(),lim=[4,5,6,7].map(i=>A.children[i]);
const ND=260,puff=ctx.glowPoints(ND,.16);scene.add(puff);const pr=[];for(let i=0;i<ND;i++){pr.push([rnd(),rnd()-.5,rnd(),rnd()]);puff.userData.col.set([.5,.24,.09],i*3)}
// ---- orbit clock: one lap of the Sun versus one spin
const O=new THREE.Group();scene.add(O);const OR=2.35;
const S0=mesh(O,new THREE.SphereGeometry(.5,40,40),glow(0xffb23c,1.6));mesh(O,new THREE.SphereGeometry(.95,40,40),fres([1.2,.5,.1],3,1.2));
const NC=2600,cor=ctx.glowPoints(NC,.07);O.add(cor);const cr=[];for(let i=0;i<NC;i++){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u);cr.push([Math.cos(a)*s,u,Math.sin(a)*s,rnd()]);cor.userData.col.set([.7,.3,.07],i*3)}
mesh(O,new THREE.TorusGeometry(OR,.012,8,160),new THREE.MeshBasicMaterial({color:0x33415f})).rotation.x=Math.PI/2;
const tube=(par,r,a0,a1,w,col)=>{const g=new THREE.TubeGeometry(new Arc(r,a0,a1),200,w,8),m=mesh(par,g,new THREE.MeshBasicMaterial({color:col}));m.userData.set=q=>{m.visible=q>.005;g.setDrawRange(0,Math.floor(200*cl(q))*48)};return m};
const lap=tube(O,OR,0,6.2832,.045,CYAN);
const ov=new THREE.Group();O.add(ov);const ob=mesh(ov,new THREE.SphereGeometry(.52,48,48),new THREE.MeshStandardMaterial({map:cloudT,roughness:.8,emissive:0x2a1406}));
mesh(ov,new THREE.TorusGeometry(.82,.012,8,90),new THREE.MeshBasicMaterial({color:0x5a2530})).rotation.x=Math.PI/2;
const dial=tube(ov,.82,0,-6.2832,.05,RED),needle=new THREE.Group();ov.add(needle);mesh(needle,new THREE.BoxGeometry(.07,.07,.9),glow(0xffffff,1.4),0,.12,.42);
const tY=plate('1 YEAR',1.5,.45,'#4fe3ff',null,120),tS=plate('1 SPIN',1.5,.45,'#ff5a50',null,120);O.add(tY,tS);tS.material.color.setScalar(1.2);
// ---- impactor + debris
const imp=mesh(scene,new THREE.IcosahedronGeometry(.62,5),new THREE.MeshStandardMaterial({map:rockT,roughness:.9,color:0xaaaaaa,emissive:0x501804}));
{const p=imp.geometry.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i));v.multiplyScalar(.8+.45*fbm(v.x*3+9,v.y*3+9,v.z*3+9,3));p.setXYZ(i,v.x,v.y,v.z)}imp.geometry.computeVertexNormals()}
const HD=V(1.35,.85,1.2).normalize(),HP=HD.clone().multiplyScalar(2),NB=7000,deb=ctx.glowPoints(NB,.075);scene.add(deb);const dv=[];
for(let i=0;i<NB;i++){const v=V(rnd()*2-1,rnd()*2-1,rnd()*2-1).normalize().multiplyScalar(.85).add(HD.clone().multiplyScalar(.75)).multiplyScalar(.5+Math.pow(rnd(),2)*4.2);dv.push(v);const k=rnd();deb.userData.col.set([1.2,.35+.5*k,.08+.3*k*k],i*3)}
const shock=mesh(scene,new THREE.TorusGeometry(1,.035,10,90),new THREE.MeshBasicMaterial({color:new THREE.Color(1.1,.45,.12),transparent:true,depthWrite:false}));shock.quaternion.setFromUnitVectors(V(0,0,1),HD);
const scar=mesh(Vn,new THREE.SphereGeometry(.62,32,32),glow(0xff7a20,1.5));scar.scale.set(1,1,.16);
// ---- cloud wind: short arcs wrapped around the planet, all moving the Venus way
const NW=2600,wp=new Float32Array(NW*18),wc=new Float32Array(NW*18),wd=[];for(let i=0;i<NW;i++){const y=(rnd()+rnd()-1)*.98,k=rnd(),b=.25+.55*rnd();wd.push([y,2.06+rnd()*.3,rnd()*6.283,.75+rnd()*.5]);for(let j=0;j<6;j++){const f=b*(1-Math.ceil(j/2)/3.3);wc.set([f*1.1,f*(.5+.3*k),f*(.14+.3*k)],(i*6+j)*3)}}
const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.BufferAttribute(wp,3));wg.setAttribute('color',new THREE.BufferAttribute(wc,3));
const wind=new THREE.LineSegments(wg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));wind.frustumCulled=false;scene.add(wind);
const setWind=(t,sp,len)=>{for(let i=0;i<NW;i++){const [y,r,a0,s]=wd[i],q=Math.sqrt(1-y*y)*r,a=a0-t*sp*s;for(let j=0;j<6;j++){const e=a+Math.ceil(j/2)*len/3;wp[(i*6+j)*3]=Math.sin(e)*q;wp[(i*6+j)*3+1]=y*r;wp[(i*6+j)*3+2]=Math.cos(e)*q}}wg.attributes.position.needsUpdate=true};
const warp=ctx.streaks(320);warp.material.color.setRGB(1.3,.7,.3);
const all=[Vn,air,Fam,Sf,J,A,puff,O,imp,deb,shock,wind,warp];
const show=(...g)=>all.forEach(o=>o.visible=g.includes(o));
const aim=(s,d,k=1)=>{ctx.look=V(s.x,s.y-.066*d*k,s.z)}; // lifts the subject into the middle band above the captions
const HIT=.4;
return (t,shot,p,i)=>{
 const T=ctx.seg[i],lt=t-T.start;
 camera.fov=42;ctx.bloom.strength={sunrise:p<.41?.5:.16,slow:.24,tease:.45,impact:.6,day:.6,hook:.6,cta:.6,wind:.65}[shot]||.75;st.visible=true;st.rotation.set(0,t*.012,0);amb.intensity=.55;sun.intensity=2.1;sun.position.set(-6,4,9);rim.intensity=1.1;
 Vn.position.set(0,0,0);Vn.rotation.set(0,0,.05);Vn.scale.setScalar(1);air.position.set(0,0,0);air.scale.setScalar(1);air.material.uniforms.k.value=2.2;
 skin.visible=true;rock.visible=false;axis.visible=cap.visible=scar.visible=false;skin.rotation.y=-t*.75;rR.userData.set(t);rC.userData.set(t,0);
 if(shot=='hook'){show(Vn,air);const q=eOut(cl(p/.42));camera.position.copy(lerpV(V(9,9,46),V(0,3.6,14.4),q)).add(V(p*.8,0,-p*1.1));aim(V(0,0,0),14);
  const sh=(1-q)*.3;camera.position.x+=Math.sin(t*63)*sh;camera.position.y+=Math.cos(t*49)*sh;ctx.roll=(1-q)*.3;skin.rotation.y=-t*1.5;rR.userData.set(t,back(cl((p-.12)/.25)),2)}
 else if(shot=='tease'){show(Vn,air);axis.visible=cap.visible=true;const q=ease(cl((p-.2)/.6));Vn.rotation.set(0,0,.05+Math.PI*q); // turning it upside down turns its normal spin into the Venus spin
  skin.rotation.y=t*.9;rR.userData.set(t,0);rC.userData.set(t);rC.userData.m.color.copy(CYAN).lerp(RED,ease(cl((q-.35)/.4)));
  camera.position.set(-3+p*5,3.2,17.2-p*1.6);aim(V(0,0,0),16.5)}
 else if(shot=='sunrise'){
  if(p<.41){const u=p/.41;show(Vn,Fam);Vn.scale.setScalar(.52);rR.userData.set(t,1,1.6);fam.forEach((f,k)=>{f.b.rotation.y=t*1.4+k;f.rg.userData.set(t+k*.4,back(cl((u-.05-k*.07)/.25)),1.6)});
   camera.position.set(.6-u*1.2,4.6,16.8-u*1.7);aim(V(0,0,0),15.5)}
  else{const u=(p-.41)/.59;show(Sf,A);st.visible=false;const q=eOut(cl(u*1.15)),y=-5.5+q*12.5;orb.position.set(5,y,-60);sky.material.uniforms.s.value.set(5,y,-60);sky.material.uniforms.q.value=.35+.65*q;
   sfL.position.set(3.5,1.2+q*3,-9);sfL.intensity=16*q;amb.intensity=.75;sun.intensity=.45;sun.position.set(-4,5,9);rim.intensity=.2;
   A.position.set(1.05,.98,-1.3);A.rotation.set(0,Math.PI-.15,0);A.scale.setScalar(.95);lim.forEach(l=>l.rotation.x=0);lim[0].rotation.x=0;ctx.tint(A,0,1);
   camera.position.set(.5-u*.5,1.75,7.2-u*1.5);ctx.look=V(.15,.95,-3)}}
 else if(shot=='slow'){show(J,A,puff);sun.position.set(-5,8,9);const top=JR;J.position.set(0,-JR,0);
  const fa=.02+p*.045,as=lerpV(V(-.235,0,0),V(.2,0,0),p).x;J.rotation.z=-fa;flag.position.set(0,JR-.05,-.55);
  const f=t*10.5,bob=Math.abs(Math.sin(f))*.13;A.scale.setScalar(.92);const r=JR+.98*.92+bob;A.position.set(Math.sin(as)*r,Math.cos(as)*r-JR,.45);A.rotation.set(0,Math.PI/2-.35,0);A.rotateX(.2);ctx.tint(A,0,1);
  lim[0].rotation.x=Math.sin(f)*.95;lim[1].rotation.x=-Math.sin(f)*.95;lim[2].rotation.x=-Math.sin(f)*.85;lim[3].rotation.x=Math.sin(f)*.85;
  for(let k=0;k<ND;k++){const q=pr[k],u=(q[0]+t*1.5)%1,a=as-.03-u*.17;puff.userData.pos.set([Math.sin(a)*(JR+.08+u*q[2]*.6),Math.cos(a)*(JR+.08+u*q[2]*.6)-JR,.45+q[1]*.6],k*3)}puff.userData.g.attributes.position.needsUpdate=true;
  camera.position.set(-1.2+p*1.7,2,13.6-p*1.5);aim(V(-.1+p*.25,1.15,0),13);ctx.roll=.03-.06*p}
 else if(shot=='day'){show(O);amb.intensity=.9;const q=cl((p-.04)/.8),a=q*6.2832/.926,lapQ=cl(q/.926); // 225 day lap, 243 day spin
  ov.position.set(Math.sin(a)*OR,0,Math.cos(a)*OR);lap.userData.set(lapQ);dial.userData.set(q);needle.rotation.y=-q*6.2832;ob.rotation.y=-q*6.2832;
  for(let k=0;k<NC;k++){const c=cr[k],u=(c[3]+t*.35)%1,r=.5+u*.42;cor.userData.pos.set([c[0]*r,c[1]*r,c[2]*r],k*3)}cor.userData.g.attributes.position.needsUpdate=true;S0.scale.setScalar(1+.03*Math.sin(t*7));
  camera.position.set(-1.2+p*1.6,11.4-p*.8,11.6-p*.8);aim(V(0,0,0),15.5);
  const y1=back(cl((lapQ>=1?q-.926:0)/.05)),y2=back(cl((p-.845)/.07));tY.visible=lapQ>=1;tS.visible=p>.845;
  [tY,tS].forEach((m,k)=>{m.quaternion.copy(camera.quaternion);m.position.set(k?-.35:0,.3,k?1.25:-1.3);m.material.depthTest=false;m.renderOrder=20;m.scale.setScalar(Math.max(.001,(k?y2:y1)*1.45))})}
 else if(shot=='cta'){show(Vn,air);Vn.position.set(0,1.1,0);air.position.copy(Vn.position);Vn.rotation.z=.12;skin.rotation.y=-t*.3;rR.userData.set(t,1,.6);sun.position.set(-9,3,5);
  const a=-.25+p*.45;camera.position.set(Math.sin(a)*22,4.4,Math.cos(a)*22);ctx.look=V(0,-.7,0)}
 else if(shot=='impact'){show(Vn,air,imp,deb,shock);skin.visible=false;rock.visible=true;air.material.uniforms.k.value=1.1;const h=p-HIT;
  const u=cl(p/HIT);imp.visible=h<0;imp.position.copy(lerpV(HD.clone().multiplyScalar(13).add(V(1,2.5,-2)),HP,Math.pow(u,1.5)));imp.rotation.set(t*3,t*2,0);
  const after=cl(h/(1-HIT));rock.rotation.y=h<0?t*1.6:(T.start+HIT*(T.end-T.start))*1.6-(1-Math.exp(-3*0))-after*2.6;
  rC.userData.set(t,h<0?1:1-cl(after/.12),1.8);rC.userData.m.color.copy(CYAN);rR.userData.set(t,back(cl((after-.25)/.3)),1.8);
  deb.visible=h>=0;shock.visible=h>=0&&after<.75;const e=1-Math.exp(-2.4*after);if(h>=0){for(let k=0;k<NB;k++){const v=dv[k];deb.userData.pos.set([HP.x+v.x*e*1.5,HP.y+v.y*e*1.5,HP.z+v.z*e*1.5],k*3)}deb.userData.g.attributes.position.needsUpdate=true;deb.material.opacity=1-Math.pow(after,1.6)*.85;
   shock.position.copy(HP).addScaledVector(HD,.1);shock.scale.setScalar(.3+e*4.6);shock.material.opacity=1-after/.75;
   scar.visible=true;const ya=-after*2.6,d=HD.clone().applyAxisAngle(V(0,1,0),ya);scar.position.copy(d).multiplyScalar(1.93);scar.quaternion.setFromUnitVectors(V(0,0,1),d);scar.material.color.setRGB(1.5,.55*(1-after*.5),.12)}
  const k=Math.exp(-6*after)*(h>=0?1:0);Vn.position.copy(HD).multiplyScalar(-.45*k);air.position.copy(Vn.position);
  camera.position.set(1.5-p*2,3,17-eOut(u)*1.6+(h>=0?e*.9:0));camera.position.x+=Math.sin(t*71)*.35*k;camera.position.y+=Math.cos(t*57)*.35*k;aim(V(0,0,0),16)}
 else if(shot=='air'){show(Vn,air,wind);skin.visible=false;rock.visible=true;air.scale.setScalar(1.12);air.material.uniforms.k.value=2.6;setWind(t,1.5,.26);
  const z=.68,w=p<z?1-p/z:-(p-z)/(1-z)*.75;const ang=p<z?p-p*p/(2*z):z/2-(p-z)*(p-z)/(2*(1-z))*.75;rock.rotation.y=ang*9; // spin eases to zero, then reverses
  rC.userData.set(ang*6/1.3,cl(w*2.2+.0),1.3);rC.userData.m.color.copy(CYAN);rR.userData.set(-ang*6/1.3,w<0?back(cl(-w*3.2)):0,1.3);
  const a=-.45+p*.8;camera.position.set(Math.sin(a)*16,3.6-p*.6,Math.cos(a)*16-p*1.2);aim(V(0,0,0),15.5)}
 else if(shot=='wind'){show(Vn,air,wind);skin.visible=false;rock.visible=true;rock.rotation.y=-t*.05;rR.userData.set(t,0);setWind(t,3.4,.55);air.scale.setScalar(1.08);air.material.uniforms.k.value=2.4;
  const q=ease(p);camera.position.copy(lerpV(V(4.4,1.6,8.6),V(-2.6,.9,7.6),q));ctx.look=V(.0,-.42,0);ctx.roll=-.22+q*.3;camera.fov=46}
 else{const q=eIn(cl(p/.72));show(Vn,air,wind,warp);setWind(t,2.6,.4);skin.rotation.y=-t*(1+p);rR.userData.set(t,1-cl((p-.4)/.2),2);
  camera.position.copy(lerpV(V(1,3.4,15),V(0,.05,2.5),q));ctx.look=V(0,-1*(1-q),0);ctx.roll=-p*p*1.6;camera.fov=42+cl((p-.4)/.6)*45;
  warp.visible=p>.55;warp.position.copy(camera.position);warp.quaternion.copy(camera.quaternion);warp.userData.update(t,40+60*p,2+5*p)}
 camera.updateProjectionMatrix();
};}
