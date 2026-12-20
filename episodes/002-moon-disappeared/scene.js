// What if the Moon vanished tonight
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,V,lerpV}=ctx;
ctx.stars(4000);
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const blobs=(g,w,h,n,col,rmin,rmax,a=1)=>{for(let i=0;i<n;i++){const x=rnd()*w,y=h*.12+rnd()*h*.76,r=rmin+rnd()*(rmax-rmin);g.globalAlpha=a*(.5+rnd()*.5);g.fillStyle=col;g.beginPath();g.ellipse(x,y,r*1.6,r,rnd()*3,0,7);g.fill();if(x<rmax*2){g.beginPath();g.ellipse(x+w,y,r*1.6,r,0,0,7);g.fill()}}g.globalAlpha=1};
const earthTex=tex(1024,512,(g,w,h)=>{g.fillStyle='#0d3b8a';g.fillRect(0,0,w,h);g.filter='blur(6px)';
 for(let k=0;k<9;k++){const cx=rnd()*w,cy=h*.25+rnd()*h*.5;for(let i=0;i<40;i++){g.fillStyle=rnd()<.7?'#2f7d3a':'#8a7a45';g.beginPath();g.ellipse(cx+(rnd()-.5)*180,cy+(rnd()-.5)*110,20+rnd()*40,12+rnd()*30,rnd()*3,0,7);g.fill()}}
 g.fillStyle='#eef4ff';g.fillRect(0,0,w,h*.07);g.fillRect(0,h*.93,w,h*.07)});
const cloudTex=tex(1024,512,(g,w,h)=>{g.filter='blur(5px)';blobs(g,w,h,170,'#ffffff',5,20,.4)});
const lightsTex=tex(1024,512,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=`rgba(255,${190+rnd()*50|0},120,${.4+rnd()*.6})`;g.fillRect(rnd()*w,h*.25+rnd()*h*.45,1.5,1.5)}});
const moonTex=tex(512,256,(g,w,h)=>{g.fillStyle='#9a9a9a';g.fillRect(0,0,w,h);for(let i=0;i<160;i++){const x=rnd()*w,y=rnd()*h,r=2+rnd()*14;g.fillStyle=`rgba(${rnd()<.5?60:200},${rnd()<.5?60:200},${rnd()<.5?60:200},.18)`;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 g.fillStyle='rgba(50,50,55,.45)';for(let i=0;i<7;i++){g.beginPath();g.ellipse(rnd()*w,h*.3+rnd()*h*.4,20+rnd()*40,15+rnd()*25,0,0,7);g.fill()}});
// earth system (tilted group so we can wobble the axis)
const tiltG=new THREE.Group();scene.add(tiltG);
const earth=new THREE.Mesh(new THREE.SphereGeometry(2,96,96),new THREE.MeshStandardMaterial({map:earthTex,roughness:.75,emissiveMap:lightsTex,emissive:new THREE.Color(1.4,1.1,.7),emissiveIntensity:0}));tiltG.add(earth);
const clouds=new THREE.Mesh(new THREE.SphereGeometry(2.03,64,64),new THREE.MeshStandardMaterial({map:cloudTex,transparent:true,depthWrite:false}));tiltG.add(clouds);
const atmo=new THREE.Mesh(new THREE.SphereGeometry(2.25,64,64),new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,uniforms:{c:{value:new THREE.Color(.3,.6,1.4)}},
 vertexShader:'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
 fragmentShader:'uniform vec3 c;varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(n,v)),2.5);gl_FragColor=vec4(c*f*1.6,f);}'}));scene.add(atmo);
const ocean=new THREE.Mesh(new THREE.SphereGeometry(2.06,64,64),new THREE.MeshStandardMaterial({color:0x3fa9ff,transparent:true,opacity:.16,emissive:0x05224a,roughness:.2}));scene.add(ocean);
const axis=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,6.4,12),ctx.glow(0x66ccff,2.2));tiltG.add(axis);
const moon=new THREE.Mesh(new THREE.SphereGeometry(.75,64,64),new THREE.MeshStandardMaterial({map:moonTex,roughness:.95}));scene.add(moon);
const MP=V(1.3,3.7,-1);
// moon dissolve particles
const NP=6000,dust=ctx.glowPoints(NP,.05),dv=[];scene.add(dust);
for(let i=0;i<NP;i++){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u),r=.55*Math.cbrt(rnd());dv.push([Math.cos(a)*s,u,Math.sin(a)*s,r,.6+rnd()*2.4]);const b=.6+rnd()*.6;dust.userData.col.set([b,b*.95,b*.9],i*3)}
scene.add(new THREE.AmbientLight(0x1a2240,.35));
const sun=new THREE.DirectionalLight(0xfff1dd,2.3);sun.position.set(-8,3,6);scene.add(sun);
const moonLight=new THREE.PointLight(0x99aaff,12,0,2);moonLight.position.copy(MP);scene.add(moonLight);
const seasonTint=new THREE.Color();
return (t,shot,p)=>{
 const T0=ctx.seg.find(s=>s.shot=='hook');const goneAt=1.6; // moon dissolves at 1.6s
 const spin=t*.35;earth.rotation.y=spin;clouds.rotation.y=spin*1.15;
 tiltG.rotation.set(0,0,.41);earth.material.emissiveIntensity=0;earth.material.color.set(0xffffff);
 // moon + dust
 const d=cl((t-goneAt)/1.4);moon.visible=t<goneAt;moon.position.copy(MP);moon.rotation.y=t*.2;moonLight.intensity=moon.visible?12:0;
 dust.visible=t>=goneAt&&d<1;if(dust.visible){const pos=dust.userData.pos;for(let i=0;i<NP;i++){const v=dv[i],r=v[3]+eOut(d)*v[4];pos.set([MP.x+v[0]*r,MP.y+v[1]*r,MP.z+v[2]*r],i*3)}
  dust.userData.g.attributes.position.needsUpdate=true;dust.material.opacity=1-d}
 // tidal bulge: stretched ocean shell pointing at moon position
 const bulge=t<goneAt?.12:(shot=='tides'?.12-.08*ease(cl((p-.35)/.4)):.04);
 ocean.scale.set(1+bulge,1-bulge*.4,1-bulge*.4);ocean.lookAt(MP);ocean.rotateY(Math.PI/2);ocean.rotation.z+=Math.sin(t*2)*.01;
 axis.visible=['tilt','wobble','seasons'].includes(shot);
 if(shot=='hook'){const q=eOut(cl(p/.4));camera.position.copy(lerpV(V(2,6,42),V(1.2,1.2,16),q));ctx.look=V(.5,.5,0);
  const sh=t>goneAt&&t<goneAt+.5?.12*(1-(t-goneAt)/.5):0;camera.position.x+=Math.sin(t*70)*sh;camera.position.y+=Math.cos(t*53)*sh}
 else if(shot=='tease'){camera.position.set(-1.5+p*1.5,.8,11.5-p);ctx.look=V(0,-.8,0);ctx.roll=-.05}
 else if(shot=='tides'){const a=.3+p*.5;camera.position.set(Math.sin(a)*13,4,Math.cos(a)*13);ctx.look=V(0,-1,0)}
 else if(shot=='dark'){sun.intensity=2.3*(1-ease(cl(p/.3)))+.25;earth.material.emissiveIntensity=ease(cl(p/.3));
  camera.position.set(9-p*.8,1.4,-5+p*.5);ctx.look=V(0,-.8,0)}
 else if(shot=='cta'){camera.position.set(Math.sin(t*.15)*18,3,Math.cos(t*.15)*18);ctx.look=V(0,-2.4,0)}
 else if(shot=='tilt'){const q=eOut(cl(p/.5));camera.position.copy(lerpV(V(0,1,20),V(0,.6,14.5),q));ctx.look=V(0,-1,0)}
 else if(shot=='wobble'){const amp=.41+.5*ease(p);tiltG.rotation.set(Math.sin(t*3.2)*amp*.6,0,Math.cos(t*3.2)*amp);camera.position.set(1.5,1.5,14.5);ctx.look=V(0,-1,0)}
 else if(shot=='seasons'){const amp=.9;tiltG.rotation.set(Math.sin(t*3.2)*amp*.6,0,Math.cos(t*3.2)*amp);
  const w=.5+.5*Math.sin(p*Math.PI*2.5);seasonTint.setRGB(1,1,1).lerp(w>.5?new THREE.Color(1.4,.55,.25):new THREE.Color(.85,1.05,1.5),Math.abs(w-.5)*2);earth.material.color.copy(seasonTint);
  camera.position.set(-2+p*1.5,.8,14.5-p);ctx.look=V(0,-1,0)}
 else {const q=eIn(p);camera.position.copy(lerpV(V(0,1,14),V(MP.x,MP.y,MP.z+2),q));ctx.look=lerpV(V(0,0,0),MP,ease(p));camera.fov=42+30*q;ctx.roll=q*.3}
 if(shot!='dark'){sun.intensity=2.3}
 camera.updateProjectionMatrix();
};}
