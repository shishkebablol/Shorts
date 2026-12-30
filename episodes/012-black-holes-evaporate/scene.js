// How black holes evaporate: one hole whose radius R and heat h drive every shot
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV,spr}=ctx;
ctx.stars(4500);
// faint nebula for depth
const neb=[];for(let i=0;i<16;i++){const c=[[.10,.03,.22],[.02,.09,.18],[.16,.03,.08]][i%3];
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:spr,color:new THREE.Color(...c),transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending}));
 const a=rnd()*6.283;s.position.set(Math.cos(a)*90,(rnd()-.5)*70,Math.sin(a)*90);s.scale.setScalar(45+rnd()*50);scene.add(s);neb.push(s)}
// heat ramp: deep red -> orange -> white -> blue white
const ramp=[[1.0,.10,.03],[1.25,.42,.07],[1.35,1.05,.7],[.65,1.05,1.9]].map(c=>new THREE.Color(...c));
const heat=h=>{const x=cl(h)*3,i=Math.min(2,Math.floor(x));return ramp[i].clone().lerp(ramp[i+1],x-i)};
const hole=new THREE.Group();scene.add(hole);
const ball=new THREE.Mesh(new THREE.SphereGeometry(1,96,96),new THREE.MeshBasicMaterial({color:0}));hole.add(ball);
const face=new THREE.Group();hole.add(face);
const ringM=new THREE.MeshBasicMaterial({color:0xffffff}),ring=new THREE.Mesh(new THREE.TorusGeometry(1.03,.018,10,180),ringM);face.add(ring);
const auraM=new THREE.SpriteMaterial({map:spr,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),aura=new THREE.Sprite(auraM);aura.scale.setScalar(4.6);hole.add(aura);
// accretion disk
const ND=14000,dR=[],dA=[],dY=[];const D=ctx.glowPoints(ND,.05),diskG=new THREE.Group();diskG.rotation.set(.2,0,-.16);diskG.add(D);scene.add(diskG);
for(let i=0;i<ND;i++){const u=Math.pow(rnd(),1.7);dR.push(1.3+u*2.7);dA.push(rnd()*6.283);dY.push((rnd()-.5)*.07*(1+u*2));const b=(.7+rnd()*.9)*(1.2-u*.7);D.userData.col.set([b*1.1,b*(.62-u*.42),b*(.3-u*.24)],i*3)}
// leaking heat: particles born on the horizon, drifting outward, fading
const NH=9000,H=ctx.glowPoints(NH,.06),hd=[];scene.add(H);
const dirs=n=>{const o=[];for(let i=0;i<n;i++){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u);o.push([Math.cos(a)*s,u,Math.sin(a)*s,rnd(),.5+rnd()])}return o};
hd.push(...dirs(NH));
const leak=(t,R,h,reach,speed,amt,inward=false)=>{H.visible=amt>0;if(!H.visible)return;const cd=camera.position.clone().sub(hole.position).normalize(),c=heat(h),pos=H.userData.pos,col=H.userData.col;
 for(let i=0;i<NH;i++){const d=hd[i];let f=(d[3]+t*speed*d[4])%1;const e=inward?1-f:f,r=R*(1.02+e*reach*(.5+d[4]*.5)),tw=e*.5,cs=Math.cos(tw),sn=Math.sin(tw);
  pos[i*3]=(d[0]*cs-d[2]*sn)*r;pos[i*3+1]=d[1]*r;pos[i*3+2]=(d[0]*sn+d[2]*cs)*r;
  const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],al=x*cd.x+y*cd.y+z*cd.z,front=al>0&&x*x+y*y+z*z-al*al<R*R*1.02?.15:1;
  const b=front*amt*(inward?Math.min(1,f*3):Math.pow(1-f,1.6))*(.4+d[4]*.5);col[i*3]=c.r*b;col[i*3+1]=c.g*b;col[i*3+2]=c.b*b}
 H.userData.g.attributes.position.needsUpdate=H.userData.g.attributes.color.needsUpdate=true};
// ghost outline of the original size (dashes)
const ghost=new THREE.Group();for(let i=0;i<40;i++){const a=i/40*6.283,m=new THREE.Mesh(new THREE.BoxGeometry(.17,.035,.035),ctx.glow(0x59d8ff,1.3));m.position.set(Math.cos(a)*2,Math.sin(a)*2,0);m.rotation.z=a+Math.PI/2;ghost.add(m)}scene.add(ghost);
// digits: a 2 and sixty seven zeros
const digit=ch=>{const c=document.createElement('canvas');c.width=96;c.height=128;const g=c.getContext('2d');g.font='900 118px M';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(ch,48,68);return new THREE.CanvasTexture(c)};
const m2=new THREE.MeshBasicMaterial({map:digit('2'),color:new THREE.Color(.25,.8,1),transparent:true,depthWrite:false}),m0=new THREE.MeshBasicMaterial({map:digit('0'),color:new THREE.Color(.85,.4,.07),transparent:true,depthWrite:false});
const nums=new THREE.Group(),pg=new THREE.PlaneGeometry(.75,1);scene.add(nums);nums.scale.setScalar(.92);nums.position.y=.3;
for(let i=0;i<68;i++){const m=new THREE.Mesh(pg,i?m0:m2);m.userData.b=V((i%10-4.5)*.72,2.65-Math.floor(i/10)*.86,0);m.position.copy(m.userData.b);nums.add(m)}
// final explosion
const NB=12000,B=ctx.glowPoints(NB,.09),bd=dirs(NB);scene.add(B);
const shells=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.TorusGeometry(1,.012,8,160),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(m);return m});
const flash=new THREE.Sprite(new THREE.SpriteMaterial({map:spr,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending}));scene.add(flash);
const burst=(s)=>{B.visible=s>0;shells.forEach(m=>m.visible=s>0);flash.visible=s>0;if(s<=0)return;
 const g=1-Math.exp(-1.5*s),pos=B.userData.pos,col=B.userData.col,fade=1.9*Math.exp(-s*.22)*(.45+.55*cl(s/.8));
 for(let i=0;i<NB;i++){const d=bd[i],r=(.12+Math.cbrt(d[3])*d[4])*g*7+s*.25;pos[i*3]=d[0]*r;pos[i*3+1]=d[1]*r;pos[i*3+2]=d[2]*r;
  const k=cl(r/7),c=heat(1-k),b=fade*(.16+.5*k)*(.4+d[3]*.6);col[i*3]=c.r*b;col[i*3+1]=c.g*b;col[i*3+2]=c.b*b}
 B.userData.g.attributes.position.needsUpdate=B.userData.g.attributes.color.needsUpdate=true;
 shells.forEach((m,i)=>{m.scale.setScalar(.1+g*(7+i*3));m.rotation.set(i?1.25:.35,i*.4,0);m.material.color.set(i?0xff7a2a:0x7fd0ff).multiplyScalar(1.6*Math.exp(-s*1.1))});
 flash.scale.setScalar(7+3*Math.exp(-s*2.5));flash.material.color.setRGB(.8,.95,1.3).multiplyScalar(Math.exp(-s*3.2)+.16*Math.exp(-s*.35))};
const warp=ctx.streaks(280);
const setHole=(R,h,a=1)=>{hole.visible=R>0;if(R<=0)return;hole.scale.setScalar(R);const c=heat(h);ringM.color.copy(c).multiplyScalar(.45+a*.4);auraM.color.copy(c).multiplyScalar(.05+a*.13)};
const seg=n=>ctx.seg.find(s=>s.shot==n);
const boomAt=(()=>{const s=seg('boom');return s.start+(s.end-s.start)*.42})();
return (t,shot,p)=>{
 camera.fov=42;ghost.visible=nums.visible=warp.visible=false;diskG.visible=false;burst(0);
 neb.forEach((s,i)=>s.material.rotation=t*.05*(i%2?1:-1));
 let sh=0;ctx.bloom.strength={time:.16,boom:.6,tease:.6,hotter:.55}[shot]??.55;
 if(shot=='hook'){const q=eOut(cl(p/.45)),die=ease(cl((p-.45)/.5)),R=2-die*.55+Math.sin(t*38)*.025*die;setHole(R,.35+die*.35,1);
  diskG.visible=true;diskG.scale.setScalar(2+die*.9);D.material.opacity=1-die*.6;
  leak(t+3,R,.35+die*.4,2.2,.5,die*1.1);
  camera.position.copy(lerpV(V(3,4,46),V(0,3,17),q)).add(V(0,0,-p*1.5));sh=(1-q)*.3+die*.06;ctx.roll=(1-q)*.2;ctx.look=V(0,-1.2,0)}
 else if(shot=='tease'){const beat=Math.pow(Math.abs(Math.sin(t*5.5)),6),R=.55-.2*p+beat*.05;setHole(R,.75+beat*.25,1.1+beat*.8);leak(t,R,.85,4+beat,.9,.7+beat*.5);
  camera.position.copy(lerpV(V(-2.5,1,10),V(0,.3,4.6),ease(p)));ctx.look=V(0,-.5+p*.2,0);sh=p*.035;ctx.roll=-.08+p*.08}
 else if(shot=='leak'){setHole(2,.12,.55);leak(t,2,.22,.9,.28,1.35);H.material.size=.05;
  const a=.5-p*.35;camera.position.set(Math.sin(a)*7.4+.8,1.8-p*.6,Math.cos(a)*7.4);ctx.look=V(1.3-p*.5,.35,0);ctx.roll=.22-p*.1}
 else if(shot=='shrink'){const q=ease(cl((p-.12)/.8)),R=2-q*1.15;setHole(R,.15+q*.25,.8);leak(t,R,.15+q*.3,2.4,.45,1.1);ghost.visible=true;ghost.rotation.z=t*.12;
  camera.position.set(-.8+p*1.6,.6,14.2-p*2);ctx.look=V(0,-1.05,0);ghost.quaternion.copy(camera.quaternion);ghost.rotateZ(t*.12)}
 else if(shot=='hotter'){const q=ease(p),R=.85-q*.6;setHole(R,.35+q*.65,1+q*.7);leak(t,R,.4+q*.6,3+q*5,.6+q*.5,1+q*.2);
  camera.position.copy(lerpV(V(1.2,.8,8),V(0,.2,3.4),q));ctx.look=V(0,-.55+q*.28,0);sh=q*.03;ctx.roll=Math.sin(t*2)*.03}
 else if(shot=='cta'){const a=-.4+p*.4;setHole(1.5,.3,.8);diskG.visible=true;diskG.scale.setScalar(1.5);D.material.opacity=.7;leak(t,1.5,.55,3,.3,.8);
  camera.position.set(Math.sin(a)*19,3.4-p,Math.cos(a)*19);ctx.look=V(0,-2.6,0)}
 else if(shot=='time'){setHole(3.6,.1,.5);hole.position.set(0,0,-8);H.visible=false;nums.visible=true;
  nums.children.forEach((m,i)=>{const k=i?cl((p-.22-(i/67)*.6)/.035):cl((p-.1)/.06);m.visible=k>0;m.scale.setScalar(Math.max(.01,back(k))*(1+.05*Math.sin(t*4+i*.6)));m.position.copy(m.userData.b);m.position.z=(1-k)*2+Math.sin(t*1.5+i*.35)*.12});
  camera.position.set(Math.sin(t*.7)*.9,.4,21-p*1.2);ctx.look=V(0,-1.0,0)}
 else if(shot=='grow'){const q=ease(p),R=1.1+q*.9;setHole(R,.2,.8);leak(t,R,.36,4.5,.5,1.1,true);
  camera.position.set(3-p*5,1.8,13.5-p*.8);ctx.look=V(0,-1.05,0);ctx.roll=.06-p*.12}
 else if(shot=='boom'){const s=t-boomAt;if(s<0){const k=cl(p/.42),R=.42*(1-eIn(k))+.03;setHole(R,1,1.6);leak(t,R,1,5+k*8,1.4,1.2);sh=.02+k*.06;camera.position.copy(lerpV(V(0,.6,7),V(0,.2,4.2),k));ctx.look=V(0,-.45,0)}
  else{setHole(0);H.visible=false;burst(s+.02);sh=.45*Math.exp(-s*2.5);camera.position.copy(lerpV(V(0,.2,4.2),V(0,1.4,17),eOut(cl(s/1.3))));ctx.look=V(0,-.9,0)}}
 else { // through the embers, then dive at a fresh black hole: the loop lands back on the hook
  const q=eIn(cl((p-.35)/.65)),g=ease(cl(p/.4));H.visible=false;burst(t-boomAt+.02);B.material.size=.18;B.material.opacity=1;
  setHole(2,.35,1);hole.position.set(0,0,-26);diskG.visible=true;diskG.position.set(0,0,-26);diskG.scale.setScalar(2);D.material.opacity=g;
  const z=17-p*7-q*32.5;camera.position.set(Math.sin(p*2.5)*1.5*(1-q),1.4*(1-q)+.2,z);ctx.look=V(0,-1.6*(1-q),-26);
  camera.fov=42+q*38;warp.visible=p>.55;if(warp.visible){warp.position.copy(camera.position);warp.material.opacity=cl((p-.55)/.25)*.7;warp.userData.update(t,30+50*p,1+4*p)}ctx.roll=q*.7}

 if(shot!='exit'){diskG.position.set(0,0,0);if(shot!='time')hole.position.set(0,0,0);B.material.size=.09+.09*cl((t-boomAt)/1.2)}
 if(shot!='leak')H.material.size=.06;
 if(diskG.visible){const pos=D.userData.pos;for(let i=0;i<ND;i++){const a=dA[i]+t*1.7/Math.pow(dR[i],1.5);pos[i*3]=Math.cos(a)*dR[i];pos[i*3+1]=dY[i];pos[i*3+2]=Math.sin(a)*dR[i]}D.userData.g.attributes.position.needsUpdate=true}
 camera.position.x+=Math.sin(t*67)*sh;camera.position.y+=Math.cos(t*51)*sh;
 camera.updateProjectionMatrix();face.quaternion.copy(camera.quaternion);
 // face the camera (position only) so the ring hugs the silhouette
 face.lookAt(camera.position);
};}
