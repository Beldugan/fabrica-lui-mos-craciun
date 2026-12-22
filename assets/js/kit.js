/* Materiale, texturi desenate în cod și „trusa” care lipește piese simple în modele. */
const KIT=(()=>{
'use strict';
const T=THREE;T.ColorManagement.legacyMode=false;
const COL={red:'#d02a2a',green:'#1f8f4d',blue:'#2b66d9',gold:'#e8b02c',white:'#e9e6df'};
function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c;}
function tex(w,h,f,rx,ry){const t=new T.CanvasTexture(canvas(w,h,f));t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;if(rx)t.repeat.set(rx,ry||rx);t.anisotropy=8;return t;}
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
function speck(g,w,h,n,a){for(let i=0;i<n;i++){const v=rnd()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${rnd()*a})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2);}}
function woodDraw(base,planks,dark){return (g,w,h)=>{const ph=h/planks;for(let i=0;i<planks;i++){const l=-6+rnd()*14;g.fillStyle=shade(base,l);g.fillRect(0,i*ph,w,ph);
  for(let k=0;k<26;k++){g.strokeStyle=`rgba(40,18,4,${.04+rnd()*.13})`;g.lineWidth=.6+rnd()*1.4;const y=i*ph+rnd()*ph;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rnd()*8-4,w*.6,y+rnd()*8-4,w,y);g.stroke();}
  if(rnd()<.7){const x=rnd()*w,y=i*ph+ph*.5;for(let r=9;r>1;r-=2){g.strokeStyle='rgba(50,22,6,.28)';g.beginPath();g.ellipse(x,y,r*1.6,r*.7,0,0,7);g.stroke();}}
  g.fillStyle=dark||'rgba(20,8,0,.65)';g.fillRect(0,i*ph,w,2);const jx=rnd()*w;g.fillRect(jx,i*ph,2,ph);
  g.fillStyle='rgba(20,10,5,.6)';for(const q of[6,-8]){g.beginPath();g.arc(jx+q,i*ph+ph*.2,1.6,0,7);g.arc(jx+q,i*ph+ph*.8,1.6,0,7);g.fill();}}
  speck(g,w,h,900,.05);};}
function shade(hex,l){const c=new T.Color(hex);const o={};c.getHSL(o,T.SRGBColorSpace);c.setHSL(o.h,o.s,Math.max(0,Math.min(1,o.l+l/100)),T.SRGBColorSpace);return '#'+c.getHexString();}
const TX={
  floor:()=>tex(1024,1024,woodDraw('#8a5a34',10),3,2.4),
  wood:()=>tex(256,256,woodDraw('#a56c3a',3)),
  beam:()=>tex(512,128,woodDraw('#5c3a20',1),2,1),
  crate:()=>tex(256,256,(g,w,h)=>{woodDraw('#b98649',5)(g,w,h);g.strokeStyle='#7c4f24';g.lineWidth=26;g.strokeRect(13,13,w-26,h-26);g.beginPath();g.moveTo(20,20);g.lineTo(w-20,h-20);g.stroke();g.strokeStyle='rgba(30,12,0,.5)';g.lineWidth=2;g.strokeRect(26,26,w-52,h-52);g.fillStyle='#3d2510';for(const x of[13,w-13])for(const y of[13,h-13]){g.beginPath();g.arc(x,y,4,0,7);g.fill();}}),
  brick:()=>tex(512,512,(g,w,h)=>{g.fillStyle='#4a3a34';g.fillRect(0,0,w,h);const bh=32,bw=64;for(let r=0;r<h/bh;r++)for(let c=-1;c<w/bw;c++){g.fillStyle=shade(['#8d4a38','#7d3f31','#98543f','#86493b'][Math.floor(rnd()*4)],rnd()*6-3);g.fillRect(c*bw+(r%2)*bw/2+2,r*bh+2,bw-4,bh-4);g.fillStyle='rgba(255,220,190,.10)';g.fillRect(c*bw+(r%2)*bw/2+2,r*bh+2,bw-4,3);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(c*bw+(r%2)*bw/2+2,r*bh+bh-6,bw-4,4);}speck(g,w,h,5000,.10);},5,1.8),
  belt:()=>tex(256,128,(g,w,h)=>{g.fillStyle='#25282c';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=8){g.fillStyle=x%16?'#2d3136':'#202327';g.fillRect(x,0,4,h);}g.strokeStyle='#f0b429';g.lineWidth=9;g.lineJoin='miter';for(const x of[40,168]){g.beginPath();g.moveTo(x,30);g.lineTo(x+34,h/2);g.lineTo(x,h-30);g.stroke();}g.fillStyle='#3a3f45';g.fillRect(0,0,w,5);g.fillRect(0,h-5,w,5);speck(g,w,h,500,.12);}),
  fast:()=>tex(256,128,(g,w,h)=>{g.fillStyle='#3a1518';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=8){g.fillStyle=x%16?'#451a1e':'#321114';g.fillRect(x,0,4,h);}g.strokeStyle='#ffe9b0';g.lineWidth=8;for(const x of[20,46,148,174]){g.beginPath();g.moveTo(x,30);g.lineTo(x+34,h/2);g.lineTo(x,h-30);g.stroke();}speck(g,w,h,500,.12);}),
  hazard:()=>tex(128,32,(g,w,h)=>{g.fillStyle='#f2b21b';g.fillRect(0,0,w,h);g.fillStyle='#1c1c1c';for(let x=-32;x<w+32;x+=32){g.beginPath();g.moveTo(x,h);g.lineTo(x+16,h);g.lineTo(x+32,0);g.lineTo(x+16,0);g.fill();}}),
  ice:()=>tex(256,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#a9dcf2');q.addColorStop(.5,'#6fb6dc');q.addColorStop(1,'#9fd5ee');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<14;i++){g.strokeStyle=`rgba(255,255,255,${.25+rnd()*.5})`;g.lineWidth=.6+rnd()*2;let x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=rnd()*70-35;y+=rnd()*70-35;g.lineTo(x,y);}g.stroke();}speck(g,w,h,600,.12);}),
};
const cache={};const tx=n=>cache[n]||(cache[n]=TX[n]());
const std=o=>new T.MeshStandardMaterial(o);
const M={};
function init(){
  Object.assign(M,{
    steel:std({color:0xbfc5cb,metalness:.85,roughness:.34}),dark:std({color:0x2c3038,metalness:.6,roughness:.5}),iron:std({color:0x565c66,metalness:.75,roughness:.45}),
    brass:std({color:0xd9a441,metalness:.95,roughness:.25}),copper:std({color:0xc47a4a,metalness:.9,roughness:.3}),
    red:std({color:0xb5201f,metalness:.25,roughness:.28}),green:std({color:0x17633a,metalness:.25,roughness:.3}),blue:std({color:0x24508f,metalness:.25,roughness:.3}),cream:std({color:0xf1e4c6,metalness:.05,roughness:.42}),
    black:std({color:0x111316,roughness:.6}),rubber:std({color:0x1d1f22,roughness:.92}),white:std({color:0xf7f7f4,roughness:.6}),snow:std({color:0xf4f8ff,roughness:.85}),
    wood:std({map:tx('wood'),roughness:.62}),beam:std({map:tx('beam'),roughness:.75}),crate:std({map:tx('crate'),roughness:.75}),hazard:std({map:tx('hazard'),roughness:.5}),
    belt:std({map:tx('belt'),roughness:.78}),fast:std({map:tx('fast'),roughness:.7}),
    glass:std({color:0xbfe6ff,transparent:true,opacity:.24,roughness:.05,metalness:.1,depthWrite:false}),
    ice:std({map:tx('ice'),roughness:.08,metalness:.1}),
    ledG:std({color:0x0b3,emissive:0x22ff66,emissiveIntensity:1.6}),ledR:std({color:0x500,emissive:0xff3322,emissiveIntensity:1.6}),ledY:std({color:0x530,emissive:0xffb020,emissiveIntensity:1.6}),
    lens:std({color:0x101b33,emissive:0x2277ff,emissiveIntensity:.7,roughness:.1}),fur:std({color:0xa9713f,roughness:.95}),furL:std({color:0xe0b98a,roughness:.95}),skin:std({color:0xf0bd95,roughness:.7}),
    night:std({color:0x7f9ccc,roughness:.9}),pine:std({color:0x184d2c,roughness:.9}),bulb:std({color:0xffe2a0,emissive:0xffc860,emissiveIntensity:2.2})
  });
  for(const k in COL)M['t_'+k]=std({color:COL[k],roughness:.34,metalness:.08});
}
const papers={};
function paper(c){if(papers[c])return papers[c];const base=COL[c]||COL.red;
  return papers[c]=std({roughness:.38,metalness:c==='gold'?.45:.05,map:tex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);g.fillStyle=g.strokeStyle='rgba(255,255,255,.85)';
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*64+32+(j%2)*0,y=j*64+32;if((i+j)%2){g.lineWidth=3;for(let k=0;k<6;k++){const a=k*Math.PI/3;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*18,y+Math.sin(a)*18);g.stroke();g.beginPath();g.arc(x+Math.cos(a)*13,y+Math.sin(a)*13,3,0,7);g.fill();}}else{g.beginPath();g.arc(x,y,5,0,7);g.fill();}}
    const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'rgba(255,255,255,.16)');q.addColorStop(1,'rgba(0,0,0,.14)');g.fillStyle=q;g.fillRect(0,0,w,h);})});}
/* cutie cu muchii rotunjite */
const rc={};
function rbox(w,h,d,r){r=Math.min(r==null?.03:r,w/2.1,h/2.1,d/2.1);const k=[w,h,d,r].join();if(rc[k])return rc[k];
  const s=new T.Shape(),x=w/2-r,y=h/2-r;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2,steps:1});g.translate(0,0,-(d-2*r)/2);
  const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
    if(az>=ax&&az>=ay)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);else if(ay>=ax)u.setXY(i,p.getX(i)/w+.5,p.getZ(i)/d+.5);else u.setXY(i,p.getZ(i)/d+.5,p.getY(i)/h+.5);}
  return rc[k]=g;}
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_v=new T.Vector3(),_s=new T.Vector3();
class Kit{
  constructor(){this.b=new Map();}
  add(mat,geo,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){let g=geo.index?geo.toNonIndexed():geo.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);g.clearGroups();
    g.applyMatrix4(_m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz)));const m=typeof mat==='string'?M[mat]:mat;if(!this.b.has(m))this.b.set(m,[]);this.b.get(m).push(g);return this;}
  box(m,w,h,d,x,y,z,rx,ry,rz,r){return this.add(m,rbox(w,h,d,r==null?.018:r),x,y,z,rx,ry,rz);}
  cyl(m,r1,r2,h,x,y,z,rx,ry,rz,n=20){return this.add(m,new T.CylinderGeometry(r1,r2,h,n),x,y,z,rx,ry,rz);}
  sph(m,r,x,y,z,sx=1,sy=1,sz=1,n=18){return this.add(m,new T.SphereGeometry(r,n,Math.ceil(n*.7)),x,y,z,0,0,0,sx,sy,sz);}
  tor(m,r,t,x,y,z,rx,ry,rz,arc){return this.add(m,new T.TorusGeometry(r,t,8,24,arc||Math.PI*2),x,y,z,rx,ry,rz);}
  tube(m,pts,r,n=24){return this.add(m,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,8,false));}
  gear(m,r,t,teeth,x,y,z,rx,ry,rz){const s=new T.Shape();for(let i=0;i<teeth*4;i++){const a=i/(teeth*4)*Math.PI*2,q=(i%4<2)?r:r*.8;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}s.closePath();const h=new T.Path();h.absarc(0,0,r*.25,0,7);s.holes.push(h);
    const g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1});g.translate(0,0,-t/2);return this.add(m,g,x,y,z,rx,ry,rz);}
  done(shadow=true){const G=new T.Group();for(const [m,l] of this.b){const g=l.length>1?T.BufferGeometryUtils.mergeBufferGeometries(l):l[0];const o=new T.Mesh(g,m);o.castShadow=shadow&&!m.transparent;o.receiveShadow=true;G.add(o);}return G;}
}
return {COL,M,Kit,tex,tx,init,paper,rbox,std,shade,canvas,rnd};
})();
