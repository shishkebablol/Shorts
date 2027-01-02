// Pruney fingers: a smooth-blended hand rising from a bath, x-ray nerves, a skin cutaway, constricting vessels and live-buckling skin
export default function(ctx){
const {THREE,scene,camera,rnd,cl,ease,eOut,eIn,back,V,lerpV,mat,glow}=ctx;
const amb=new THREE.AmbientLight(0x6a86b8,.75);scene.add(amb);
const key=new THREE.DirectionalLight(0xffe6c8,2.1);key.position.set(-7,5,5);scene.add(key);
const rim=new THREE.DirectionalLight(0x35c8ff,2.2);rim.position.set(7,3,-4);scene.add(rim);
const grp=()=>{const g=new THREE.Group();scene.add(g);return g};
const mesh=(g,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const dot=new THREE.Object3D();
const curve=pts=>new THREE.CatmullRomCurve3(pts);
// ---- skin material: u = (angle around finger, distance from tip in radii); wrinkles are displaced + bump-shaded live
const WR=`
float wrD(vec2 u){float e=.55*sin(u.y*1.6+.7)+.32*sin(u.y*3.7+u.x*1.9+2.);float q=(u.x*5.2+e*1.35)/3.14159;float n=floor(q+.5);
 float g=(1.-pow(abs(sin(q*3.14159)),.85))*mix(.6,1.,.5+.5*sin(u.y*2.1+n*2.4));
 float r=(1.-pow(abs(sin(u.y*2.1+.9*sin(u.x*2.1+1.)+.4)),.5))*.3;return g+r*(1.-g);}
float wrM(vec2 u){return smoothstep(1.75,1.05,abs(u.x))*smoothstep(3.1,1.8,u.y)*smoothstep(.02,.45,u.y);}
float prn(vec2 u){vec2 c=vec2(u.x*.9,(u.y-1.15)*.8);return sin(length(c)*46.+sin(atan(c.y,c.x)*2.)*2.)*wrM(u);}
float sq2(float x){return x*x;}
float crs(vec2 u){float s=.14*sin(u.x*2.);return (exp(-sq2((u.y-2.95+s)*9.))+.6*exp(-sq2((u.y-3.2+s)*10.))+exp(-sq2((u.y-5.3-s)*9.)))*smoothstep(1.7,1.,abs(u.x));}
`;
function skin(r,disp,print){const un={uF:{value:[0,0,0,0,0]},uDim:{value:1}};
 const m=new THREE.MeshStandardMaterial({color:0xd98e6c,roughness:.42,emissive:0x2a0c08});m.userData.un=un;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,un);
  s.vertexShader='attribute vec2 aU;attribute float aF;uniform float uF[5];varying vec2 vU;varying float vW;\n'+WR+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vU=aU;vW=aF<-.5?0.:uF[int(aF+.5)];${disp?`transformed-=objectNormal*(wrD(aU)-.25)*wrM(aU)*vW*${(.17*r).toFixed(3)};`:''}`);
  s.fragmentShader='varying vec2 vU;varying float vW;\n'+WR+`float hh(vec2 u){return (-wrD(u)*wrM(u)*vW*.2+prn(u)*${print.toFixed(4)}-crs(u)*.05)*${r.toFixed(3)};}\n`+s.fragmentShader
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  if(vU.y<20.){vec3 P=-vViewPosition;vec3 sx=dFdx(P),sy=dFdy(P);float h0=hh(vU);vec2 d=vec2(hh(vU+dFdx(vU))-h0,hh(vU+dFdy(vU))-h0);
  vec3 R1=cross(sy,normal),R2=cross(normal,sx);float D=dot(sx,R1);vec3 G=sign(D)*(d.x*R1+d.y*R2);normal=normalize(abs(D)*normal-G);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
  if(vU.y<20.){float k=wrD(vU)*wrM(vU)*vW;diffuseColor.rgb*=mix(vec3(1.),vec3(.4,.22,.24),clamp(k,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.12,1.12,1.15),vW*wrM(vU)*.5);diffuseColor.rgb*=1.-crs(vU)*.35;}`)};
 return m}
const xray=(c,i)=>new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,uniforms:{c:{value:new THREE.Color(c)},i:{value:i}},
 vertexShader:'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
 fragmentShader:'uniform vec3 c;uniform float i;varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(normalize(n),v)),2.);gl_FragColor=vec4(c*(f*i+.05),1.);}'});
// ---- hand: signed-distance blend meshed with surface nets. fingers: thumb,index,middle,ring,pinky
const FG=[[[.75,-.75,.1],[1.72,.15,.2],[2.12,1.15,.2],.33],[[.84,.9,0],[1.0,2,.03],[1.12,3,.06],.29],[[.28,1,0],[.32,2.2,.03],[.34,3.4,.06],.3],[[-.28,1,0],[-.36,2.1,.03],[-.44,3.15,.06],.285],[[-.82,.8,0],[-1.02,1.65,.03],[-1.2,2.45,.06],.245]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cap=(p,a,b,r,zs=1)=>{const pa=sub(p,a),ba=sub(b,a),h=cl(dt(pa,ba)/dt(ba,ba));return Math.hypot(pa[0]-ba[0]*h,pa[1]-ba[1]*h,(pa[2]-ba[2]*h)*zs)-r};
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const sdf=p=>{const qx=Math.abs(p[0])-(.72+.07*p[1]),qy=Math.abs(p[1])-.72,qz=Math.abs(p[2])-.02;
 let d=Math.hypot(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0)-.36;
 d=smin(d,cap(p,[0,-.9,0],[0,-6,0],.62,1.25),.7);d=smin(d,cap(p,[.5,-.7,.2],[1,-.15,.22],.38),.35);d=smin(d,cap(p,[-.72,-.7,.14],[-.75,.3,.1],.3),.3);
 let f=9;for(const [a,b,c,r] of FG)f=smin(f,Math.min(cap(p,a,b,r*1.04),cap(p,b,c,r)),.07);return smin(d,f,.22)};
const handGeo=(()=>{const h=.065,o=[-1.95,-6,-.95],N=[72,154,30],[nx,ny,nz]=N,id=(i,j,k)=>i+nx*(j+ny*k),F=new Float32Array(nx*ny*nz),I=new Int32Array(nx*ny*nz).fill(-1);
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[id(i,j,k)]=sdf([o[0]+i*h,o[1]+j*h,o[2]+k*h]);
 const pos=[],ix=[];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let c=0,x=0,y=0,z=0;
  for(let a=0;a<3;a++)for(let b=0;b<2;b++)for(let d=0;d<2;d++){const q=[0,0,0];q[(a+1)%3]=b;q[(a+2)%3]=d;const e=q.slice();e[a]=1;const f0=F[id(i+q[0],j+q[1],k+q[2])],f1=F[id(i+e[0],j+e[1],k+e[2])];
   if(f0<0!=f1<0){const s=f0/(f0-f1);q[a]=s;x+=q[0];y+=q[1];z+=q[2];c++}}
  if(c){I[id(i,j,k)]=pos.length/3;pos.push(o[0]+(i+x/c)*h,o[1]+(j+y/c)*h,o[2]+(k+z/c)*h)}}
 const st=[1,nx,nx*ny];for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const n=id(i,j,k);for(let a=0;a<3;a++){const f0=F[n],f1=F[n+st[a]];if(f0<0==f1<0)continue;
  const u=st[(a+1)%3],v=st[(a+2)%3],A=I[n],B=I[n-u],C=I[n-u-v],D=I[n-v];if(A<0||B<0||C<0||D<0)continue;f0<0?ix.push(A,B,C,A,C,D):ix.push(A,C,B,A,D,C)}}
 const n=pos.length/3,nor=new Float32Array(n*3),U=new Float32Array(n*2),W=new Float32Array(n),e=.02;
 for(let i=0;i<n;i++){const p=[pos[i*3],pos[i*3+1],pos[i*3+2]];const g=[0,1,2].map(a=>{const q=p.slice(),r=p.slice();q[a]+=e;r[a]-=e;return sdf(q)-sdf(r)}),l=Math.hypot(...g)||1;nor.set(g.map(v=>v/l),i*3);
  let best=9,bi=0;FG.forEach(([a,b,c,r],f)=>{const d=Math.min(cap(p,a,b,r),cap(p,b,c,r));if(d<best){best=d;bi=f}});
  const [,b,c,r]=FG[bi],ax=V(...c).sub(V(...b)).normalize(),rel=V(...p).sub(V(...c)),al=rel.dot(ax),lat=rel.clone().addScaledVector(ax,-al),sd=V(ax.y,-ax.x,0);
  U.set([Math.atan2(lat.dot(sd),lat.z+1e-5),(r-al)/r],i*2);W[i]=best<.1?bi:-1;if(best>=.1)U[i*2+1]=6+best*3}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('aU',new THREE.BufferAttribute(U,2));g.setAttribute('aF',new THREE.BufferAttribute(W,1));g.setIndex(ix);return g})();
const Hd=grp(),handM=skin(.29,true,.0022),handO=mesh(Hd,handGeo,handM),handX=mesh(Hd,handGeo,xray(0x2f8cff,1.5));
const setW=a=>{handM.userData.un.uF.value=a};
// nerves (index one is split so it can be cut)
const ner=[],NM=()=>glow(0xffc23a,1.25);const nervG=new THREE.Group();Hd.add(nervG);
FG.forEach(([a,b,c,r],f)=>{const x=(f-2)*-.1,cv=curve([V(x,-5.5,.05),V(x*1.3,-2.2,.05),V(a[0]*.65,a[1]*.3-.5,.08),V(...a).lerp(V(...b),.25),V(...b),V(...c)]);const parts=[];
 const half=(u0,u1)=>{const s=curve([...Array(24)].map((_,i)=>cv.getPointAt(u0+(u1-u0)*i/23)));return mesh(nervG,new THREE.TubeGeometry(s,60,.045,8),NM())};
 if(f==1)parts.push(half(0,.64),half(.69,1));else parts.push(half(0,1));
 for(let s=-1;s<=1;s+=2)for(let k=0;k<3;k++){const q=cv.getPointAt(.8+k*.07);const t=curve([q,q.clone().add(V(s*r*.4,.1,.08)),q.clone().add(V(s*r*.75,.28,.1))]);parts.push(mesh(nervG,new THREE.TubeGeometry(t,10,.018,6),NM()))}
 ner.push({cv,parts})});
const NPU=600,pu=ctx.glowPoints(NPU,.15);Hd.add(pu);pu.material.depthTest=false;pu.renderOrder=5;
const pulses=(t,dir,cut,amt)=>{pu.visible=amt>0;for(let i=0;i<NPU;i++){const f=i%5,w=(i/5|0),pk=w%4,s=(t*.9*dir+pk/4+f*.07+(w/NPU)*.28+100)%1;const q=ner[f].cv.getPointAt(s);let b=amt*(.25+.5*(w*5/NPU));if(f==1&&cut&&s>.64)b=0;
 pu.userData.pos.set([q.x,q.y,q.z+.02],i*3);pu.userData.col.set([b,b*.75,b*.25],i*3)}pu.userData.g.attributes.position.needsUpdate=pu.userData.g.attributes.color.needsUpdate=true};
const NS=500,spk=ctx.glowPoints(NS,.1),sd=[];Hd.add(spk);spk.material.depthTest=false;for(let i=0;i<NS;i++){const u=rnd()*2-1,a=rnd()*6.283,s=Math.sqrt(1-u*u);sd.push([Math.cos(a)*s,u,Math.sin(a)*s,rnd(),.3+rnd()]);spk.userData.col.set([1,.6+rnd()*.3,.25],i*3)}
const cutP=ner[1].cv.getPointAt(.665);
// ---- bath: tiled wall, water, bubbles
const B=grp();
mesh(B,new THREE.PlaneGeometry(44,44),new THREE.MeshStandardMaterial({roughness:.35,color:0x9fb4d8,map:canvasTex(1024,1024,(g,w,h)=>{g.fillStyle='#04101f';g.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const l=13+rnd()*7;g.fillStyle=`hsl(${205+rnd()*14},62%,${l}%)`;g.fillRect(x*64+3,y*64+3,58,58);g.fillStyle='rgba(150,210,255,.10)';g.fillRect(x*64+3,y*64+3,58,5)}})}),0,6,-11);
const wg=new THREE.PlaneGeometry(40,26,130,90);wg.rotateX(-Math.PI/2);const wat=mesh(B,wg,new THREE.MeshStandardMaterial({color:0x0c6f9c,emissive:0x02283c,roughness:.3,metalness:.1,transparent:true,opacity:.9}),0,-2.1,0),wb=wg.attributes.position.array.slice();
const waves=t=>{const a=wg.attributes.position;for(let i=0;i<a.count;i++){const x=wb[i*3],z=wb[i*3+2],r=Math.hypot(x,z);a.array[i*3+1]=.1*Math.sin(x*1.3+t*1.7)+.08*Math.sin(z*1.9-t*1.3+x*.6)+.16*Math.sin(r*4-t*5)*Math.exp(-r*.35)}a.needsUpdate=true;wg.computeVertexNormals()};
const NFo=420,foam=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshStandardMaterial({color:0x6d8bb0,roughness:.5,emissive:0x0a1a2c}),NFo);B.add(foam);foam.frustumCulled=false;const fo=[];for(let i=0;i<NFo;i++){const c=i%7,a=c*.9+2.2,R=6+c%3*1.3;const s=.12+rnd()*.3;fo.push([Math.cos(a)*R+(rnd()-.5)*3.4,Math.sin(a)*R*.7-1.5+(rnd()-.5)*2,s,rnd()*6])}
const bubM=xray(0x8fdcff,1.1),bubs=[...Array(26)].map((_,i)=>{const o=mesh(B,new THREE.SphereGeometry(.1+rnd()*.28,24,16),bubM);o.userData.b=[(rnd()-.5)*9,rnd()*9,-4+rnd()*5,.4+rnd()*.5];return o});
const bath=(t)=>{waves(t);fo.forEach((f,i)=>{dot.position.set(f[0]+Math.sin(t*.4+f[3])*.1,-2.05+.08*Math.sin(t*1.6+f[0]*1.3),f[1]);dot.scale.setScalar(f[2]);dot.updateMatrix();foam.setMatrixAt(i,dot.matrix)});foam.instanceMatrix.needsUpdate=true;
 bubs.forEach((o,i)=>{const b=o.userData.b;o.position.set(b[0]+Math.sin(t+i)*.3,(b[1]+t*b[3])%9-2,b[2])})};
// drips falling off the hand
const ND=260,dr=ctx.glowPoints(ND,.09);scene.add(dr);const dd=[];for(let i=0;i<ND;i++){const f=FG[i%5];dd.push([f[2][0]+(rnd()-.5)*.5-.2*(f[2][0]-f[0][0])*rnd(),f[2][1]-rnd()*2,.25+rnd()*.15,rnd()]);const b=.3+rnd()*.5;dr.userData.col.set([b*.4,b*.85,b*1.2],i*3)}
const drips=t=>{dd.forEach((d,i)=>{const q=(t*.8+d[3])%1;dr.userData.pos.set([d[0],d[1]-q*q*6,d[2]],i*3)});dr.userData.g.attributes.position.needsUpdate=true};
// ---- rubber duck
const K=grp(),yel=mat(0xe89a06,{roughness:.45,emissive:0x1a0e00}),org=mat(0xff6a1a,{roughness:.3,emissive:0x3a0c00}),blk=mat(0x0a0a12,{roughness:.1});
mesh(K,new THREE.SphereGeometry(1,40,30),yel).scale.set(1.25,.8,.95);mesh(K,new THREE.SphereGeometry(.68,40,30),yel,.62,1.02,0);const tail=mesh(K,new THREE.ConeGeometry(.35,.8,20),yel,-1.15,.45,0);tail.rotation.z=.9;
for(const s of [-1,1]){const w=mesh(K,new THREE.SphereGeometry(.55,24,18),yel,-.2,.15,s*.8);w.scale.set(1.1,.6,.35);mesh(K,new THREE.SphereGeometry(.1,16,12),blk,1.1,1.2,s*.33);mesh(K,new THREE.SphereGeometry(.035,8,8),glow(0xffffff,1),1.18,1.24,s*.34)}
const bk=mesh(K,new THREE.SphereGeometry(.3,24,16),org,1.32,.95,0);bk.scale.set(1.1,.4,1);
// ---- hero fingertip (tip at y=0, pad faces +z)
const heroGeo=(()=>{const A=260,R=420,L=8,p=[],n=[],u=[],f=[],ix=[];for(let j=0;j<=R;j++){const v=j/R,s=v<.3?1-Math.cos(v/.3*Math.PI/2):1+(v-.3)/.7*(L-1);const r=(s<1?Math.pow(Math.max(0,1-(1-s)*(1-s)),.5):1)*(1-.05*Math.exp(-Math.pow((s-3.05)*1.6,2))+.02*Math.max(0,s-3));
  for(let i=0;i<=A;i++){const a=i/A*6.28318-Math.PI,pad=1+.13*Math.exp(-Math.pow((s-1.35)*.9,2))*Math.max(0,Math.cos(a));p.push(Math.sin(a)*r,-s,Math.cos(a)*r*.86*pad);u.push(a,s);f.push(0);if(i<A&&j<R){const q=j*(A+1)+i;ix.push(q,q+A+1,q+1,q+1,q+A+1,q+A+2)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aU',new THREE.Float32BufferAttribute(u,2));g.setAttribute('aF',new THREE.Float32BufferAttribute(f,1));g.setIndex(ix);g.computeVertexNormals();
 const N=g.attributes.normal;for(let j=0;j<=R;j++){const a=j*(A+1),b=a+A,v=V(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}for(let i=0;i<=A;i++)N.setXYZ(i,0,1,0);return g})();
const nailM=mat(0xf0b4a4,{roughness:.18,emissive:0x2a100c});
const hero=()=>{const g=grp(),m=skin(1,true,.0045);const o=mesh(g,heroGeo,m);const nl=mesh(g,new THREE.SphereGeometry(1,40,30),nailM,0,-1.25,-.62);nl.scale.set(.66,.95,.3);g.userData={o,nl,w:x=>{m.userData.un.uF.value=[x,x,x,x,x]}};return g};
const H1=hero(),H2=hero();
// vessels inside an x-ray fingertip
const VX=grp();const shell=mesh(VX,heroGeo,xray(0xff8a70,1.15));const vOff={value:0};
const vesM=(c,i)=>{const m=glow(c,i);m.onBeforeCompile=s=>{s.uniforms.uO=vOff;s.vertexShader='uniform float uO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed-=normal*uO;')};return m};
const redM=vesM(0xff2a2a,1.05),bluM=vesM(0x4a6cff,.95),vcv=[];
for(const s of [-1,1]){const c=curve([V(s*.5,-8,0),V(s*.52,-5,.05),V(s*.55,-3,0),V(s*.5,-1.7,.1),V(s*.28,-.75,.15),V(0,-.5,.15)]);vcv.push(c);mesh(VX,new THREE.TubeGeometry(c,120,.13,12),s<0?redM:bluM)}
for(let i=0;i<22;i++){const y=-.7-i*.15,a=(rnd()-.5)*2.4,z=.28+rnd()*.3;const c=curve([vcv[0].getPointAt(.99-i*.021),V(-.3+rnd()*.1,y+.2+rnd()*.2,z),V(Math.sin(a)*.25,y+(rnd()-.5)*.4,z+.12),V(.3-rnd()*.1,y+.2-rnd()*.3,z),vcv[1].getPointAt(.99-i*.021)]);vcv.push(c);mesh(VX,new THREE.TubeGeometry(c,40,.055+rnd()*.02,8),i%3==1?bluM:redM)}
const NB=900,bl=ctx.glowPoints(NB,.1);VX.add(bl);bl.material.depthTest=false;const bd=[];for(let i=0;i<NB;i++)bd.push([i%4<2?i%2:2+i%22,rnd()]);
const sqA=[...Array(4)].map(()=>ctx.arrow(new THREE.Color(.12,.6,.8)));
// ---- skin cutaway with sweat ducts
const S=grp();const SK=.9;
const topG=new THREE.PlaneGeometry(9,4,160,60);topG.rotateX(-Math.PI/2);const PX=[-1.55,.1,1.7];{const a=topG.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);let y=.035*Math.sin(x*9);PX.forEach(c=>{y-=.35*Math.exp(-((x-c)**2+(z-1.9)**2)*22)});a.setY(i,y)}topG.computeVertexNormals()}
mesh(S,topG,mat(0xdf9574,{emissive:0x2a0e08}),0,1.3,-2);
const lay=canvasTex(1024,768,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#d98a68');q.addColorStop(.17,'#c26a52');q.addColorStop(.2,'#8a2f38');q.addColorStop(.7,'#56162c');q.addColorStop(1,'#2a0a22');g.fillStyle=q;g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){const y=rnd()*h;g.fillStyle=y<h*.19?'rgba(255,205,170,.2)':'rgba(255,120,120,.07)';g.beginPath();g.ellipse(rnd()*w,y,10+rnd()*16,3+rnd()*4,0,0,7);g.fill()}});
const wl=new THREE.PlaneGeometry(9,6.75,160,1);{const a=wl.attributes.position;for(let i=0;i<=160;i++)a.setY(i,3.375+topG.attributes.position.getY(60*161+i))}mesh(S,wl,new THREE.MeshStandardMaterial({map:lay,roughness:.7,emissive:0x1a0508}),0,1.3-3.375,0);
const wbox=mesh(S,new THREE.BoxGeometry(14,7,4),new THREE.MeshStandardMaterial({color:0x1b9fe0,emissive:0x053a5c,transparent:true,opacity:.34,roughness:.1}),0,4.85,-2);
const ducts=PX.map((x,k)=>{const pts=[V(x,1.35,.1)];for(let i=0;i<=40;i++){const a=i*.62;pts.push(V(x+Math.sin(a)*.09,1.1-i*.043,.12+Math.cos(a)*.05))}for(let i=0;i<50;i++){const a=i*.7;pts.push(V(x+Math.sin(a)*(.3+.1*Math.sin(i)),-.72-.45*(i/50)+.16*Math.cos(a*1.3),.16+.12*Math.cos(a)))}const c=curve(pts);mesh(S,new THREE.TubeGeometry(c,420,.055,8),new THREE.MeshStandardMaterial({color:0xe8b8a8,transparent:true,opacity:.5,roughness:.3,emissive:0x301418}));return c});
const NW=3000,wp=ctx.glowPoints(NW,.085),wd=[];S.add(wp);for(let i=0;i<NW;i++){wd.push([i%3,rnd(),(rnd()-.5)*8,1.45+rnd()*1.5,rnd()*6,(rnd()-.5)*.06]);const b=.3+rnd()*.4;wp.userData.col.set([b*.25,b*.8,b*1.5],i*3)}
const alM=PX.map(()=>glow(0xffc23a,.5)),alC=PX.map((x,k)=>{const c=curve([V(x+.35,-.95,.3),V(x+.1,-1.45,.3),V(x*.6,-2,.25),V(x*.3,-2.7,.2),V(0,-4.5,.2)]);mesh(S,new THREE.TubeGeometry(c,60,.06,8),alM[k]);for(let j=0;j<5;j++){const a=j*1.25;mesh(S,new THREE.TubeGeometry(curve([V(x+.1,-1.45,.3),V(x+Math.cos(a)*.5,-1.1,.35),V(x+Math.cos(a)*.42,-.95+Math.sin(a)*.35,.38)]),16,.025,6),alM[k])}return c});
const NAl=450,ap=ctx.glowPoints(NAl,.16);S.add(ap);ap.material.depthTest=false;
// ---- tire with treads
const TR=grp(),spin=new THREE.Group();TR.add(spin);const rub=mat(0x4a566c,{roughness:.5,emissive:0x0a0e16});
mesh(spin,new THREE.TorusGeometry(1.25,.5,24,90),rub);const tb=new THREE.InstancedMesh(new THREE.BoxGeometry(.17,.16,.3),mat(0x8494b0,{roughness:.45,emissive:0x0c1220}),44*3);spin.add(tb);
for(let i=0;i<44;i++)for(let j=0;j<3;j++){const a=(i+(j==1?.5:0))/44*6.28318,ph=(j-1)*.68,R=1.25+.52*Math.cos(ph);dot.position.set(Math.cos(a)*R,Math.sin(a)*R,.52*Math.sin(ph));dot.rotation.set(0,0,a+Math.PI/2);dot.rotateX(ph*1);dot.scale.setScalar(1);dot.updateMatrix();tb.setMatrixAt(i*3+j,dot.matrix)}dot.rotation.set(0,0,0);
const met=mat(0xb8c8e0,{metalness:.7,roughness:.25,emissive:0x1a2230});mesh(spin,new THREE.TorusGeometry(.78,.07,12,60),met,0,0,.2);for(let i=0;i<5;i++){const a=i*1.2566;const o=mesh(spin,new THREE.BoxGeometry(.78,.2,.14),met,Math.cos(a)*.4,Math.sin(a)*.4,.12);o.rotation.z=a}mesh(spin,new THREE.CylinderGeometry(.2,.2,.3,24),met,0,0,.12).rotation.x=Math.PI/2;
const NSp=1600,sp=ctx.glowPoints(NSp,.08),ss=[];scene.add(sp);for(let i=0;i<NSp;i++){ss.push([rnd(),rnd(),rnd()-.5,rnd()-.5]);const b=.3+rnd()*.5;sp.userData.col.set([b*.35,b*.85,b*1.3],i*3)}
// ---- marble
const MB=grp();mesh(MB,new THREE.SphereGeometry(.98,48,36),xray(0x4fc0ff,.9));mesh(MB,new THREE.SphereGeometry(.97,48,36),new THREE.MeshStandardMaterial({color:0x2a9fd0,transparent:true,opacity:.35,roughness:.05}));
const sw=new THREE.Group();MB.add(sw);[0xff3d7f,0xffc23a,0x35f0c0].forEach((c,k)=>{const pts=[];for(let i=0;i<=20;i++){const s=i/20-.5,a=s*4+k*2.1;pts.push(V(Math.cos(a)*.38*Math.cos(s*3),s*1.4,Math.sin(a)*.38*Math.cos(s*3)))}mesh(sw,new THREE.TubeGeometry(curve(pts),50,.1,8),glow(c,.55))});
const warp=ctx.streaks(260);
// backdrop motes for the macro shots
const NMt=500,mo=ctx.glowPoints(NMt,.14),md=[];scene.add(mo);for(let i=0;i<NMt;i++){md.push([(rnd()-.5)*24,rnd()*22,-5-rnd()*12,.3+rnd()*.6]);const b=.12+rnd()*.3;mo.userData.col.set([b*.3,b*.8,b*1.3],i*3)}
const all=[Hd,B,dr,K,H1,H2,VX,S,TR,sp,MB,warp,mo,...sqA];
const show=(...g)=>all.forEach(o=>o.visible=g.includes(o));
const solid=x=>{handO.visible=!x;handX.visible=x;nervG.visible=x;spk.visible=false;pu.visible=false};
const nerveGlow=(c,i0=1.25)=>ner.forEach((n,f)=>n.parts.forEach((m,k)=>{const dead=f==1&&c>0&&k>0;m.material.color.set(dead?0x5a6a8a:0xffc23a).multiplyScalar(dead?i0*(1-c*.65):i0)}));
return (t,shot,p)=>{
 camera.fov=42;ctx.bloom.strength=.8;key.intensity=2.1;amb.intensity=.75;Hd.position.set(0,0,0);Hd.rotation.set(0,0,0);H1.rotation.set(0,0,0);H1.scale.set(1,1,1);H1.position.set(0,0,0);scene.background.set(0x01060f);
 md.forEach((m,i)=>mo.userData.pos.set([m[0]+Math.sin(t*.5+i)*.3,(m[1]+t*m[3])%22-11,m[2]],i*3));mo.userData.g.attributes.position.needsUpdate=true;
 if(shot=='hook'){show(Hd,B,dr);solid(false);bath(t);drips(t);const q=eOut(cl(p/.28)),w=ease(cl((p-.05)/.4));setW([w,w,w,w,w]);Hd.position.y=-2.2*(1-q);Hd.rotation.y=-.25+p*.35;
  camera.position.copy(lerpV(V(1.5,3.2,19),V(.3,2.3,7.6),q)).add(V(0,.15*p,-1.3*p));ctx.look=V(.25,lerpV(V(0,.4,0),V(0,2.1,0),q).y,0);ctx.roll=(1-q)*.16;
  const n=ease(cl((p-.6)/.1));if(n>0){handX.visible=true;pulses(t*1.3,1,false,n)}}
 else if(shot=='clue'){show(Hd,B,dr);solid(false);bath(t);drips(t);setW([1,0,1,1,1]);Hd.rotation.y=.12-p*.2;const q=ease(cl(p/.75));camera.position.copy(lerpV(V(-1.9,3.2,5),V(1.0,2.75,4.1),q));ctx.look=lerpV(V(-.7,2.45,0),V(.85,2.45,0),q);ctx.roll=.05-.08*p}
 else if(shot=='nerve'){show(Hd,mo);solid(true);const c=cl((p-.26)/.1);ctx.bloom.strength=.5;nerveGlow(c,.62);pulses(t,1,p>.26,.8);
  Hd.rotation.y=-.35+p*.6;const q=eOut(cl(p/.5));camera.position.copy(lerpV(V(0,1.4,14),V(.5,1.7,10.6),q));ctx.look=V(.35,1.45,0);
  const e=(t*1.4)%1,bst=cl((p-.26)/.2);spk.visible=p>.26;sd.forEach((s,i)=>{const r=bst<1?eOut(bst)*s[4]*1.1:((e+s[3])%1)*.35*s[4];spk.userData.pos.set([cutP.x+s[0]*r,cutP.y+s[1]*r,cutP.z+s[2]*r],i*3)});spk.userData.g.attributes.position.needsUpdate=true;spk.material.opacity=bst<1?1-bst*.6:.4+.3*Math.sin(t*37)}
 else if(shot=='pores'){show(S,mo);const al=cl((p-.58)/.08);
  wd.forEach((w,i)=>{if(i<1500){const u=(w[1]+t*.16)%1;const q=ducts[w[0]].getPointAt(Math.min(u,.999));const on=u<cl(p*1.9+.1)?0:50;wp.userData.pos.set([q.x+w[5],q.y+on,q.z+.03],i*3)}else{const u=(w[1]+t*.35)%1,c=PX[w[0]],k=ease(u);wp.userData.pos.set([w[2]*(1-k)+c*k,w[3]*(1-k*k)+1.3*k*k,-.9*(1-k)+.1*k+Math.sin(t*2+w[4])*.1],i*3)}});wp.userData.g.attributes.position.needsUpdate=true;
  alM.forEach((m,k)=>{m.color.set(al>0?0xff4a2a:0xffc23a).multiplyScalar(al>0?.9+.45*Math.sin(t*22+k):.4)});
  ap.visible=al>0;for(let i=0;i<NAl;i++){const u=(t*1.5+(i%3)*.15+((i/3|0)%3)/3+(i/NAl)*.14)%1,q=alC[i%3].getPointAt(u);ap.userData.pos.set([q.x,q.y,q.z+.05],i*3);ap.userData.col.set([.9*al,.5*al,.15*al],i*3)}ap.userData.g.attributes.position.needsUpdate=ap.userData.g.attributes.color.needsUpdate=true;
  const q=ease(p);camera.position.copy(lerpV(V(-1.6,4.2,6.6),V(.9,1,8.3),q));ctx.look=lerpV(V(-.5,1,0),V(.1,-.25,0),q)}
 else if(shot=='cta'){show(B,K);bath(t);K.position.set(.1+Math.sin(t*.5)*.25,-1.55+.1*Math.sin(t*1.7),0);K.rotation.set(Math.sin(t*1.5)*.06,-.75+Math.sin(t*.6)*.3,Math.sin(t*1.9)*.07);K.scale.setScalar(.95);const a=-.2+p*.4;camera.position.set(Math.sin(a)*12,2.1-p*.4,Math.cos(a)*12);ctx.look=V(0,-3.1,0)}
 else if(shot=='vessels'){show(VX,mo,...sqA);const c=ease(cl((p-.3)/.35)),sq=1-.17*c;VX.scale.set(sq,1,sq);vOff.value=.052*c+.008*Math.sin(t*9)*(1-c);redM.color.set(0xff2a2a).multiplyScalar(1.05-.45*c);bluM.color.set(0x4a6cff).multiplyScalar(.95-.4*c);
  bd.forEach((b,i)=>{const u=(b[1]+t*.28*(1-.6*c))%1,q=vcv[b[0]].getPointAt(b[0]==1?1-u:u);bl.userData.pos.set([q.x,q.y,q.z],i*3);const g=.45*(1-.75*c);bl.userData.col.set(b[0]==1?[g*.5,g*.6,g*1.4]:[g*1.3,g*.5,g*.4],i*3)});bl.userData.g.attributes.position.needsUpdate=bl.userData.g.attributes.color.needsUpdate=true;
  const a=-.55+p*1.0,R=7.8-p*.6;camera.position.set(Math.sin(a)*R,-.6,Math.cos(a)*R);ctx.look=V(0,-1.95,0);const rt=V(Math.cos(a),0,-Math.sin(a));
  const g=eOut(cl((p-.25)/.15));sqA.forEach((o,i)=>{const s=i<2?-1:1,y=-1.1-(i%2)*1.3;o.visible=g>0;ctx.setArrow(o,rt.clone().multiplyScalar(s*(2.15-.25*c-.08*Math.sin(t*9))).add(V(0,y,0)),rt.clone().multiplyScalar(-s),.55*g)})}
 else if(shot=='fold'){show(H1,mo);H1.userData.nl.visible=false;const w=ease(cl((p-.42)/.33)),sq=1-.07*ease(cl(p/.4));H1.scale.set(sq,1,sq);H1.userData.w(w*1.05);const a=-.6+p*.95;const R=6.9-1.2*ease(p);camera.position.set(Math.sin(a)*R,.5-p*.7,Math.cos(a)*R);ctx.look=V(0,-1.6+.1*p,0);ctx.roll=.05-.1*p}
 else if(shot=='grip'){
  if(p<.56){const q=p/.56;show(H1,TR,sp,mo);H1.userData.nl.visible=false;H1.userData.w(1);H1.position.set(-1.2,.75,0);H1.rotation.set(0,.25+q*.25,.06);H1.scale.setScalar(.92);TR.position.set(1.25,-.45,-.2);TR.rotation.y=-.75+q*.3;TR.scale.setScalar(.82);spin.rotation.z=-t*5;
   ss.forEach((s,i)=>{const u=(s[0]+t*1.3)%1,a=-1.9+s[1]*.9,vx=-(1.6+s[1]*2.2),vy=.8+s[1]*2.6;const l=V(Math.cos(a)*1.5*.82+vx*u*.6,Math.sin(a)*1.5*.82+vy*u-3*u*u,s[2]*.9+s[3]*u*2).applyAxisAngle(V(0,1,0),TR.rotation.y);sp.userData.pos.set([TR.position.x+l.x,TR.position.y+l.y,TR.position.z+l.z],i*3)});
   camera.position.set(-.5+q*.9,.5,9.3-q*.8);ctx.look=V(0,-.75,0)}
  else{const q=(p-.56)/.44;show(H1,H2,MB,sp,mo);H1.userData.nl.visible=H2.userData.nl.visible=true;H1.userData.w(1);H2.userData.w(1);const g=1-eOut(cl(q/.22)),lift=.25*Math.sin(t*2);
   H1.scale.setScalar(.95);H2.scale.setScalar(.95);H1.position.set(-1.5-g*1.5,1.05+lift,.1);H1.rotation.set(0,.75,-.1,'ZYX');H2.position.set(1.5+g*1.5,1.05+lift,.1);H2.rotation.set(0,-.75,.1,'ZYX');MB.position.set(0,-.35+lift,.25);sw.rotation.set(.4,t*2,.3);
   ss.forEach((s,i)=>{const u=(s[0]+t*1.1)%1,sd2=i%2?1:-1,a=s[1]*6.283;sp.userData.pos.set([sd2*(.85+u*.1),-.35+lift+Math.sin(a)*(.5+u*1.5)-2*u*u,.25+Math.cos(a)*(.5+u*1.5)],i*3)});
   ctx.bloom.strength=.5;camera.position.set(-.6+q*1.2,.9,9.8-q*1);ctx.look=V(0,-.9,0)}
  sp.userData.g.attributes.position.needsUpdate=true}
 else{ // exit: wrinkled hand lifts out, camera dives through the surface into a bubble tunnel
  show(Hd,B,dr,warp);solid(false);bath(t);drips(t);setW([1,1,1,1,1]);Hd.position.y=-1.2+1.3*eOut(cl(p/.5));Hd.rotation.y=.3-p*.8;const q=eIn(cl(p/.9));
  camera.position.copy(lerpV(V(-1.2,3.2,10.5),V(.3,2.2,.75),q));ctx.look=lerpV(V(0,1.1,0),V(.32,2.6,-1),ease(p));ctx.roll=-p*p*.7;camera.fov=42+36*q;warp.visible=p>.55;warp.position.copy(camera.position);warp.quaternion.copy(camera.quaternion);warp.userData.update(t,30+60*p,1+5*p)}
 camera.updateProjectionMatrix();
};}
