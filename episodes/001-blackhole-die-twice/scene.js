// Black hole episode. Scene modules get ctx from engine.html and return update(t, shot, p, segIndex).
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,V,lerpV,spr}=ctx;
ctx.stars();
const hole=new THREE.Group();scene.add(hole);
hole.add(new THREE.Mesh(new THREE.SphereGeometry(2,64,64),new THREE.MeshBasicMaterial({color:0,side:THREE.DoubleSide})));
const disk=new THREE.Group();disk.rotation.x=.16;disk.rotation.z=-.08;hole.add(disk);
const ND=22000,dR=new Float32Array(ND),dA=new Float32Array(ND),dY=new Float32Array(ND);
const D=ctx.glowPoints(ND,.045);disk.add(D);const dp=D.userData.pos,dc=D.userData.col;
for(let i=0;i<ND;i++){const u=rnd();const rr=2.55+Math.pow(u,1.8)*5.5;dR[i]=rr;dA[i]=rnd()*6.283;dY[i]=(rnd()-.5)*.12*(rr/4);
 const k=(rr-2.55)/5.5;const hot=new THREE.Color(1,.72,.38),mid=new THREE.Color(1,.38,.06),out=new THREE.Color(.55,.08,.02);
 const cc=k<.3?hot.lerp(mid,k/.3):mid.lerp(out,(k-.3)/.7);const br=(k<.12?1.5:.7)*(.55+rnd()*.6);dc.set([cc.r*br,cc.g*br,cc.b*br],i*3)}
const halo=new THREE.Group();hole.add(halo);
const NL=9000,lR=new Float32Array(NL),lA=new Float32Array(NL);const L=ctx.glowPoints(NL,.035);halo.add(L);const lp=L.userData.pos,lc=L.userData.col;
for(let i=0;i<NL;i++){lR[i]=2.18+Math.pow(rnd(),2)*1.1;lA[i]=rnd()*6.283;const k=(lR[i]-2.18)/1.1;const b=(.85-k*.65)*(.6+rnd()*.5);lc.set([b,b*.5,b*.16],i*3)}
halo.add(new THREE.Mesh(new THREE.TorusGeometry(2.06,.028,8,160),new THREE.MeshBasicMaterial({color:new THREE.Color(1.7,1.05,.55)})));
scene.add(new THREE.AmbientLight(0x223355,.5));scene.add(new THREE.PointLight(0xffa050,90,0,2));
const rim=new THREE.DirectionalLight(0x6fa8ff,1.6);rim.position.set(-4,5,10);scene.add(rim);
const A=ctx.astro(),B=ctx.astro();
const aF=ctx.arrow(new THREE.Color(.3,1.3,1.7)),aH=ctx.arrow(new THREE.Color(.3,1.3,1.7));
const warp=ctx.streaks(260);
const show=(...g)=>[A,B,aF,aH,warp].forEach(o=>o.visible=g.includes(o));
const put=(g,pos,rz,sy=1,sxz=1,ry=0)=>{g.position.copy(pos);g.rotation.set(0,ry,rz);g.scale.set(sxz,sy,sxz)};
const freezeQ=p=>1-Math.exp(-3*p);
return (t,shot,p)=>{
 for(let i=0;i<ND;i++){const a=dA[i]+t*2.2/Math.pow(dR[i],1.5);dp[i*3]=Math.cos(a)*dR[i];dp[i*3+1]=dY[i];dp[i*3+2]=Math.sin(a)*dR[i]}D.userData.g.attributes.position.needsUpdate=true;
 for(let i=0;i<NL;i++){const a=lA[i]+t*.5/lR[i];lp[i*3]=Math.cos(a)*lR[i];lp[i*3+1]=Math.sin(a)*lR[i]*.98;lp[i*3+2]=0}L.userData.g.attributes.position.needsUpdate=true;
 ctx.tint(A,0,1);ctx.tint(B,0,1);camera.fov=42;
 if(shot=='hook'){show();const q=eOut(cl(p/.35));camera.position.copy(lerpV(V(1.5,3,34),V(0,1.1,10.5),q)).add(V(0,0,-p*.8));
  const sh=(1-q)*.25;camera.position.x+=Math.sin(t*61)*sh;camera.position.y+=Math.cos(t*47)*sh;ctx.roll=(1-q)*.15}
 else if(shot=='twice'){show(A);const a=.5+p*.5;camera.position.set(Math.sin(a)*13,2.2+p,Math.cos(a)*13);put(A,V(4-p*.5,1.1,1.6),t*.6,.8,.8,t*.4);ctx.look=V(1,0,0)}
 else if(shot=='gradient'){show(A,aF,aH);put(A,V(5,0,0),-Math.PI/2+Math.sin(t*2)*.03);camera.position.set(8.6-p*.5,1.2,6.2-p*.5);ctx.look=V(4.1,0,0);
  const gF=eOut(cl((p-.15)/.4)),gH=eOut(cl((p-.35)/.4));ctx.setArrow(aF,V(4,0,.55),V(-1,0,0),.2+gF*1.6);ctx.setArrow(aH,V(5.9,0,.55),V(-1,0,0),.15+gH*.35);aF.visible=gF>0;aH.visible=gH>0}
 else if(shot=='stretch'){show(A);const q=ease(p);put(A,V(5-q*1.6,0,0),-Math.PI/2,1+q*4.2,1-q*.68);
  camera.position.copy(lerpV(V(6.6,.7,4),V(6.4,2.2,9.5),eOut(p)));ctx.look=V(3.2,0,0);ctx.roll=Math.sin(t*3)*.02}
 else if(shot=='cta'){show();const a=-.6+p*.5;camera.position.set(Math.sin(a)*19,5-p*1.5,Math.cos(a)*19);ctx.look=V(0,-1.5,0)}
 else if(shot=='outside'){show(B);put(B,lerpV(V(4.6,.8,3.2),V(2.45,.35,1.35),freezeQ(p)),t*.3,1,.9,t*.2);camera.position.set(-3.1+p*.3,1.2,27-p*.8);ctx.look=V(0,.2,0)}
 else if(shot=='frozen'){show(B);put(B,lerpV(V(4.6,.8,3.2),V(2.45,.35,1.35),freezeQ(1+p*.4)),t*.3*(1-p*.95)+.3,1,.9,.2);
  ctx.tint(B,ease(cl(p*1.6)),1-ease(cl((p-.45)/.55))*.7);camera.position.set(-2.3+p*.2,.9,21.5-p*1.2);ctx.look=V(1.4,.2,0)}
 else if(shot=='real'){show(A,B);put(A,V(-2.25,.2,1.4),Math.PI/2+.4,4.5,.32);ctx.tint(B,1,.3);put(B,V(2.45,.35,1.35),.3,1,.9,.2);
  camera.position.copy(lerpV(V(0,3.2,15),V(0,1.5,9),ease(p)));ctx.look=V(0,.3,0)}
 else { // exit: dive through the horizon into a warp tunnel, engine flashes white into the loop
  const q=eIn(cl(p/.45));show(warp);camera.position.copy(lerpV(V(0,1.5,9),V(0,.1,1.2),q));ctx.look=V(0,0,-5);
  camera.fov=42+cl((p-.35)/.65)*40;warp.visible=p>.4;warp.position.copy(camera.position);warp.userData.update(t,30+80*p,2+6*p);ctx.roll=p*.6}
 camera.updateProjectionMatrix();halo.quaternion.copy(camera.quaternion);
};}
