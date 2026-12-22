/* Modelele 3D: benzi, mașini, jucării, sănii. Toate privesc spre +X (est). */
const MODELS=(()=>{
'use strict';
const T=THREE,{Kit,M,COL,paper,std}=KIT,PI=Math.PI,Y=.46;
const cache={};
const once=(k,f)=>(cache[k]||(cache[k]=f())).clone();
const grp=(...a)=>{const g=new T.Group();a.forEach(o=>g.add(o));return g;};
/* suprafața benzii */
function strip(mat,w=.76,len=1){const g=new T.PlaneGeometry(len,w);g.rotateX(-PI/2);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*len);const m=new T.Mesh(g,mat);m.position.y=Y;m.receiveShadow=true;return m;}
function legs(k,x){for(const z of[-.4,.4]){k.box('iron',.05,.4,.05,x,.2,z);k.box('dark',.12,.025,.1,x,.012,z);}k.box('iron',.035,.035,.8,x,.16,0);}
function rails(k,mat){for(const z of[-.43,.43]){k.box(mat,1,.09,.05,0,.44,z);k.box('steel',1,.018,.07,0,.492,z);for(const x of[-.3,0,.3])k.cyl('brass',.014,.014,.02,x,.44,z+Math.sign(z)*.03,PI/2,0,0,8);}
  k.box('dark',1,.05,.76,0,.42,0);for(const x of[-.47,.47])k.cyl('steel',.035,.035,.8,x,.42,0,PI/2,0,0,12);}
function belt(fast,curve){const key='belt'+fast+curve;return once(key,()=>{
  const k=new Kit(),mat=fast?'fast':'belt',rail=fast?'red':'green';
  if(!curve){rails(k,rail);legs(k,-.25);legs(k,.25);if(fast){k.box('red',.26,.16,.13,0,.33,.53);k.cyl('steel',.05,.05,.14,.0,.33,.64,PI/2);}return grp(k.done(),strip(M[mat]));}
  const s=curve==='L'?1:-1;               // L: vine din stânga (nord, z-)
  const N=8,pos=[],uv=[],idx=[],P=(r,a)=>[.5-r*Math.cos(a),(-.5+r*Math.sin(a))*s];
  const R=6;for(let i=0;i<=N*2;i++){const a=i/(N*2)*PI/2;for(let j=0;j<=R;j++){const v=j/R,[x,z]=P(.12+.76*v,a);pos.push(x,Y,z);uv.push(i/(N*2)*.785,s>0?1-v:v);}}
  for(let i=0;i<N*2;i++)for(let j=0;j<R;j++){const a=i*(R+1)+j,b=a+1,c=a+R+1,d=c+1;if(s>0)idx.push(a,b,c,b,d,c);else idx.push(a,c,b,b,c,d);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new T.Mesh(g,M[mat]);m.receiveShadow=true;
  for(const r of[.08,.93])for(let i=0;i<N;i++){const a=(i+.5)/N*PI/2,[x,z]=P(r,a),L=r*PI/2/N*1.12+.01,ry=-s*(PI/2-a);k.box(rail,L,.09,.05,x,.44,z,0,ry,0);k.box('steel',L,.018,.07,x,.492,z,0,ry,0);}
  for(let i=0;i<N;i++){const a=(i+.5)/N*PI/2,[x,z]=P(.5,a);k.box('dark',.13,.05,.74,x,.42,z,0,-s*(PI/2-a),0);}
  for(const [r,a] of[[.93,.35],[.93,1.2],[.08,.8]]){const [x,z]=P(r,a);k.box('iron',.05,.4,.05,x,.2,z);k.box('dark',.12,.025,.12,x,.012,z);}
  return grp(k.done(),m);});}
/* baza mașinilor: bucată de bandă */
function base(k,rail){rails(k,rail||'dark');legs(k,-.3);legs(k,.3);}
function sprite(cv,s){const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;const m=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:true,transparent:true}));m.scale.set(s*cv.width/cv.height,s,1);return m;}
const EMO={ball:'⚽',teddy:'🧸',train:'🚂',robot:'🤖',horse:'🐴',house:'🏠',body:'🚃',wheels:'🛞'};
function flatArrow(color,rot){const s=new T.Shape();s.moveTo(.2,.05);s.lineTo(.32,.05);s.lineTo(.32,.11);s.lineTo(.46,0);s.lineTo(.32,-.11);s.lineTo(.32,-.05);s.lineTo(.2,-.05);const g=new T.ShapeGeometry(s);g.rotateX(-PI/2);const m=new T.Mesh(g,new T.MeshBasicMaterial({color}));m.position.y=.512;m.rotation.y=rot;m.renderOrder=2;return m;}
const REL={F:0,L:PI/2,R:-PI/2};
function curtain(k,x){for(let i=0;i<6;i++)k.box('rubber',.012,.36,.105,x,.78,-.3+i*.12,0,0,0,.004);}
function housing(k,mat,h=1.3){ // carcasă cu tunel
  for(const z of[-.47,.47]){k.box(mat,.78,h-.05,.1,0,h/2,z,0,0,0,.03);k.box('brass',.8,.03,.115,0,.56,z);k.box('dark',.82,.08,.12,0,.04,z);}
  k.box(mat,.78,h-1,1.02,0,(h+1)/2-.01,0,0,0,0,.04);k.box('brass',.82,.03,1.06,0,1.0,0);curtain(k,-.36);curtain(k,.36);
  for(const x of[-.3,.3])for(const y of[.2,.42,.7,.9])k.cyl('brass',.016,.016,.02,x,y,.525,PI/2,0,0,8);
  k.box('dark',.26,.2,.03,0,.76,.525);k.cyl('white',.06,.06,.02,-.05,.77,.545,PI/2);k.box('red',.006,.05,.012,-.05,.79,.558,0,0,-.6);k.cyl('ledG',.018,.018,.02,.07,.8,.545,PI/2,0,0,10);k.cyl('ledY',.018,.018,.02,.07,.74,.545,PI/2,0,0,10);}
const B={
  belt:()=>belt(false,''),fast:()=>belt(true,''),
  wrap(set){const g=once('wrap',()=>{const k=new Kit();base(k);housing(k,'red');for(const z of[-.42,.42]){k.box('steel',.06,.42,.05,0,1.46,z);k.cyl('brass',.05,.05,.08,0,1.62,z,PI/2);}k.box('steel',.5,.03,.7,.1,1.33,0);return grp(k.done(),strip(M.belt));});
    const r=new T.Mesh(new T.CylinderGeometry(.21,.21,.68,28).rotateX(PI/2),paper(set.paper));r.position.set(0,1.62,0);r.castShadow=true;const s=new T.Mesh(new T.PlaneGeometry(.02,.3).rotateY(PI/2),paper(set.paper));s.scale.z=30;s.position.set(.21,1.47,0);g.add(r);
    g.userData.anim=(c,t,w)=>{r.rotation.z-=w*.09;};return g;},
  bow(set){const g=once('bow',()=>{const k=new Kit();base(k);housing(k,'green',1.18);k.cyl('steel',.03,.03,.5,0,1.4,0);k.box('steel',.06,.06,.7,0,1.62,0);k.cyl('brass',.05,.05,.1,0,1.68,0);return grp(k.done(),strip(M.belt));});
    const a=new T.Group();for(const z of[-.28,.28]){const q=new Kit();q.tor(M['t_'+set.color],.13,.05,0,0,0,0,0,0);q.cyl('wood',.17,.17,.02,0,0,.06,PI/2);q.cyl('wood',.17,.17,.02,0,0,-.06,PI/2);const o=q.done();o.position.set(0,1.45,z);a.add(o);}g.add(a);
    g.userData.anim=(c,t,w)=>a.children.forEach((o,i)=>o.rotation.z+=w*(i?.14:-.14));return g;},
  paint(set){const g=once('paint',()=>{const k=new Kit();base(k);for(const x of[-.34,.34])for(const z of[-.45,.45])k.box('cream',.07,1.12,.07,x,.56,z);k.box('cream',.82,.12,1.02,0,1.12,0,0,0,0,.04);k.box('brass',.84,.02,1.04,0,1.05,0);for(const z of[-.46,.46])k.box('glass',.6,.5,.015,0,.78,z);for(const x of[-.18,0,.18]){k.cyl('steel',.02,.035,.1,x,.98,0);}return grp(k.done(),strip(M.belt));});
    const k=new Kit(),cs=['red','green','blue','gold'];cs.forEach((c,i)=>{const on=c===set.color,x=-.26+i*.175;k.cyl('t_'+c,.075,.075,on?.42:.24,x,1.18+(on?.21:.12),0);k.cyl('steel',.08,.08,.03,x,1.18+(on?.43:.25),0);});k.tube('brass',[[.3,1.2,.3],[.32,1.5,.3],[.1,1.55,.25],[0,1.2,.2]],.018);g.add(k.done());
    g.userData.spray=COL[set.color];g.userData.anim=()=>{};return g;},
  repair(){const g=once('repair',()=>{const k=new Kit();base(k);housing(k,'blue',1.22);k.box('hazard',.8,.06,1.05,0,1.2,0);k.box('steel',.07,.34,.03,0,1.44,.0,0,0,.5);k.tor('steel',.08,.03,.1,1.62,0,0,0,.5,4.4);return grp(k.done(),strip(M.belt));});
    const q=new Kit();q.gear('brass',.16,.04,10,0,0,0);const a=q.done(),q2=new Kit();q2.gear('steel',.11,.04,8,0,0,0);const b=q2.done();a.position.set(-.18,1.36,.38);b.position.set(.07,1.33,.38);g.add(a,b);
    g.userData.anim=(c,t,w)=>{a.rotation.z+=w*.06;b.rotation.z-=w*.08;};g.userData.spark=true;return g;},
  asm(){const g=once('asm',()=>{const k=new Kit();k.box('dark',.96,.42,.96,0,.22,0,0,0,0,.03);k.box('hazard',.98,.05,.98,0,.44,0);k.cyl('steel',.38,.38,.03,0,.465,0,0,0,0,36);for(const x of[-.43,.43])for(const z of[-.43,.43]){k.cyl('steel',.035,.035,1.3,x,1.05,z);k.cyl('brass',.05,.05,.04,x,1.0,z);}k.box('red',.98,.2,.98,0,1.72,0,0,0,0,.04);k.box('cream',.5,.13,.02,0,1.72,.5);k.cyl('dark',.13,.13,.24,0,1.93,0);k.cyl('brass',.15,.15,.03,0,2.05,0);return grp(k.done());});
    const q=new Kit();q.cyl('steel',.06,.06,.7,0,.42,0);q.box('iron',.66,.08,.66,0,.04,0,0,0,0,.02);q.box('hazard',.68,.03,.68,0,.09,0);const p=q.done();p.position.y=1.3;g.add(p);const w1=new Kit();w1.gear('brass',.15,.04,10,0,0,0);const a=w1.done();a.position.set(.25,1.95,.3);g.add(a);
    g.userData.anim=(c,t,w)=>{const q=w?Math.abs(Math.sin((c.anim||0)*PI*3)):0;p.position.y=1.32-q*.33;a.rotation.z+=w*.08;};g.userData.spark=true;return g;},
  sensor(set){const g=once('sensor',()=>{const k=new Kit();k.box('dark',.96,.1,.96,0,.4,0);legs(k,-.3);legs(k,.3);k.cyl('iron',.45,.45,.04,0,.465,0,0,0,0,40);k.cyl('steel',.4,.4,.045,0,.466,0,0,0,0,40);for(let i=-3;i<4;i++)k.cyl('dark',.02,.02,.6*Math.cos(i*.33),i*.1,.485,0,PI/2,0,0,8);
      for(const z of[-.46,.46]){k.box('cream',.12,1.15,.07,-.1,.6,z);k.box('dark',.16,.05,.1,-.1,.03,z);}k.box('cream',.2,.14,1,-.1,1.2,0,0,0,0,.04);k.box('brass',.22,.02,1.02,-.1,1.12,0);k.cyl('dark',.07,.09,.1,-.1,1.08,0);k.sph('lens',.06,-.1,1.03,0);return grp(k.done());});
    g.add(flatArrow(0x37e07a,REL[set.yes]),flatArrow(0xff5a4a,REL[set.no]));
    const cv=KIT.canvas(160,96,(c,w,h)=>{c.fillStyle='#0c1a14';c.strokeStyle='#d9a441';c.lineWidth=8;c.beginPath();c.roundRect(4,4,w-8,h-8,16);c.fill();c.stroke();c.textAlign='center';c.textBaseline='middle';c.fillStyle='#8dffb5';c.font='bold 46px sans-serif';
      if(set.attr==='color'){c.fillStyle=COL[set.val]||'#fff';c.beginPath();c.arc(58,48,24,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();c.fillStyle='#8dffb5';c.fillText('?',112,50);}
      else if(set.attr==='mass'){c.font='bold 34px sans-serif';c.fillText('>'+set.val+' kg',80,50);}
      else if(set.attr==='broken'){c.fillText('🔧?',80,52);}else if(set.attr==='wrapped'){c.fillText('🎁?',80,52);}else c.fillText((EMO[set.val]||'')+'?',80,52);});
    const s=sprite(cv,.42);s.position.set(-.1,1.52,0);g.add(s);
    const beam=new T.Mesh(new T.ConeGeometry(.3,.56,24,1,true),new T.MeshBasicMaterial({color:0x44aaff,transparent:true,opacity:.0,depthWrite:false,side:2,blending:T.AdditiveBlending}));beam.position.set(-.05,.75,0);g.add(beam);
    g.userData.anim=(c,t,w)=>{const on=c&&c.item&&c.item.p>=.2&&c.item.p<=.6;beam.material.opacity=on?.35:0;if(on)beam.material.color.set(c.item.decided?(c.lastRes?0x33ff77:0xff5544):0x44aaff);};return g;},
  lever(set){const g=once('lever',()=>{const k=new Kit();base(k,'wood');k.box('wood',.3,.1,.16,0,.05,-.5);k.add('brass',new T.ConeGeometry(.16,1.0,4),0,.55,-.5);k.sph('brass',.05,0,1.07,-.5);return grp(k.done());});
    const pl=new T.Group();pl.add(strip(M.belt));const q=new Kit();q.box('wood',.98,.05,.05,0,.49,.36);q.box('wood',.98,.05,.05,0,.49,-.36);pl.add(q.done());g.add(pl);
    const k=new Kit();k.box('wood',1.7,.06,.07,.1,0,0);for(let i=0;i<18;i++)k.box('brass',.008,.075,.075,.1+i*.05,0,0,0,0,0,.001);const x=.1+Math.min(18,set.d)*.045;k.cyl('iron',.1,.1,.09,x,-.12,0,PI/2);k.box('brass',.03,.12,.09,x,-.02,0);k.cyl('brass',.02,.02,.2,-.7,-.1,0);k.box('steel',.02,.02,.4,-.6,-.0,.15);
    const beam=k.done();beam.position.set(0,1.07,-.5);g.add(beam);g.add(flatArrow(0xff9b2f,REL[set.side]),flatArrow(0x37e07a,0));
    let a=0;g.userData.anim=(c,t,w,dt)=>{const it=c&&c.item,h=it&&it.p>=.45&&it.mass>set.d;a+=((h?1:0)-a)*Math.min(1,dt*9);beam.rotation.z=.02+a*.28-(it&&it.p>=.45&&!h?.05:0);const s=set.side==='L'?-1:1;pl.rotation.x=a*.16*s;};return g;},
  split(set){const g=once('split',()=>{const k=new Kit();k.box('dark',.96,.1,.96,0,.4,0);legs(k,-.3);legs(k,.3);k.cyl('brass',.45,.45,.04,0,.465,0,0,0,0,40);k.cyl('wood',.4,.4,.045,0,.466,0,0,0,0,40);for(const x of[-.44,.44])for(const z of[-.44,.44])k.cyl('steel',.03,.03,.7,x,.4,z);return grp(k.done());});
    g.add(flatArrow(0x37e07a,0),flatArrow(0x4aa8ff,REL[set.side]));const q=new Kit();q.box('red',.5,.14,.05,-.25,0,0);q.cyl('brass',.05,.05,.2,0,0,0);const p=q.done();const s=set.side==='L'?-1:1;p.position.set(.36,.58,-.38*s);g.add(p);
    const cv=KIT.canvas(160,80,(c,w,h)=>{c.fillStyle='#2a1708';c.strokeStyle='#d9a441';c.lineWidth=8;c.beginPath();c.roundRect(4,4,w-8,h-8,16);c.fill();c.stroke();c.fillStyle='#ffe4a8';c.font='bold 44px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(set.a+' : '+set.b,80,42);});const sp=sprite(cv,.34);sp.position.set(0,1.05,0);g.add(sp);
    let a=0;g.userData.anim=(c,t,w,dt)=>{const it=c&&c.item;let f=0;if(it&&it.decided)f=it.out===c.dir?0:1;a+=(f-a)*Math.min(1,dt*12);p.rotation.y=(a?a*.0:0)+s*a*1.1;};return g;},
  bin(){return once('bin',()=>{const k=new Kit();k.cyl('green',.4,.33,.62,0,.33,0,0,0,0,28);for(const y of[.12,.33,.56])k.tor('steel',.345+y*.09,.018,0,y,0,PI/2);k.cyl('black',.375,.375,.02,0,.637,0);k.tor('brass',.4,.03,0,.64,0,PI/2);const p=new T.Mesh(new T.PlaneGeometry(.36,.36),new T.MeshBasicMaterial({transparent:true,map:KIT.tex(128,128,(g)=>{g.clearRect(0,0,128,128);g.fillStyle='#fff';g.font='bold 118px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('\u267B\uFE0E',64,70);})}));p.position.set(0,.34,.4);p.rotation.x=.1;const p2=p.clone();p2.rotation.set(0,PI/2,0);p2.position.set(.4,.34,0);return grp(k.done(),p,p2);});},
  arm(set){const g=once('arm',()=>{const k=new Kit();base(k,'hazard');k.box('dark',.44,.3,.3,0,.15,-.62,0,0,0,.03);k.cyl('iron',.17,.2,.4,0,.48,-.62);k.box('hazard',.46,.05,.32,0,.3,-.62);return grp(k.done(),strip(M.belt));});
    const L=1.62+(set.reach-2)*.0,turn=new T.Group();turn.position.set(0,.7,-.62);g.add(turn);
    const q=new Kit();q.cyl('ledY',.03,.03,.02,.12,.12,.1);q.cyl('blue',.19,.19,.12,0,0,0);q.box('blue',.2,.26,.26,0,.12,0);q.cyl('dark',.1,.1,.32,0,.2,0,PI/2);turn.add(q.done());
    const up=new T.Group();up.position.y=.2;turn.add(up);const u=new Kit();u.box('cream',L,.15,.13,L/2,0,0,0,0,0,.05);u.box('blue',L*.5,.05,.16,L*.45,.0,0);u.cyl('dark',.1,.1,.24,L,0,0,PI/2);u.tube('rubber',[[.1,.08,.04],[L*.5,.2,.05],[L,.1,.04]],.018);up.add(u.done());
    const fo=new T.Group();fo.position.x=L;up.add(fo);const f=new Kit();f.box('blue',L,.11,.1,L/2,0,0,0,0,0,.04);f.cyl('dark',.07,.07,.16,L,0,0,PI/2);fo.add(f.done());
    const ha=new T.Group();ha.position.x=L;fo.add(ha);const h=new Kit();h.cyl('steel',.04,.04,.2,0,-.1,0);h.box('dark',.3,.05,.12,0,-.2,0);for(const x of[-.18,.18])h.box('steel',.03,.2,.09,x,-.28,0);ha.add(h.done());
    const cur=new T.Vector3(0,1.0,0);
    g.userData.anim=(c,t,w,dt)=>{let tx=0,ty=1.0;const R=set.reach;if(c&&c.item&&c.item.arc){const e=ease(c.item.arc.q);tx=R*e;ty=.98+Math.sin(e*PI)*.75;}else if(c&&c.cool>0){const e=ease(1-c.cool/c.coolT);tx=R*(1-e);ty=1.15+Math.sin(e*PI)*.4;}else if(c&&c.item)ty=1.0+Math.max(0,.4-c.item.p)*.8;else ty=1.35;
      if(c&&c.item&&c.item.vh)ty+=c.item.vh;cur.x+=(tx-cur.x)*Math.min(1,dt*30);cur.y+=(ty-cur.y)*Math.min(1,dt*16);
      const dx=cur.x,dz=.62,r=Math.hypot(dx,dz),y=cur.y-.9+.25,D=Math.min(2*L-.01,Math.hypot(r,y)),b=Math.acos(D/(2*L)),e=Math.atan2(y,r);turn.rotation.y=-Math.atan2(dz,dx);up.rotation.z=e+b;fo.rotation.z=-2*b;ha.rotation.z=-(e-b);};
    g.userData.anim(null,0,0,1);return g;},
  crane(set){const R=+set.reach,g=once('crane'+R,()=>{const k=new Kit();base(k,'red');const z=-.62;k.box('dark',.6,.16,.5,0,.08,z,0,0,0,.03);const H=3;for(const x of[-.14,.14])for(const w of[-.14,.14])k.box('red',.05,H,.05,x,H/2,z+w);for(let i=0;i<9;i++){const y=.25+i*.32;for(const w of[-.14,.14])k.box('red',.42,.03,.03,0,y+.12,z+w,0,0,(i%2?1:-1)*.75);for(const x of[-.14,.14])k.box('red',.03,.03,.42,x,y+.12,z,(i%2?1:-1)*.75,0,0);}
      k.box('dark',.4,.12,.4,0,H,z);k.box('iron',.16,.16,.9,0,H+.08,z+.33);const len=R+1;k.box('red',len,.08,.08,len/2-.5,H+.24,0);k.box('red',len,.05,.05,len/2-.5,H+.02,-.12);k.box('red',len,.05,.05,len/2-.5,H+.02,.12);for(let i=0;i<len*3;i++){k.box('red',.03,.28,.03,-.45+i/3,H+.13,.07,.4,0,.5);k.box('red',.03,.28,.03,-.45+i/3,H+.13,-.07,-.4,0,-.5);}
      k.box('cream',.34,.26,.34,-.45,H+.2,-.35,0,0,0,.04);k.cyl('dark',.12,.12,.3,-.45,H+.2,-.1,PI/2);k.cyl('ledR',.04,.04,.06,len-.5,H+.32,0);return grp(k.done(),strip(M.belt));});
    const H=3.02,tr=new T.Group();g.add(tr);const q=new Kit();q.box('dark',.4,.07,.3,0,H-.05,0);const n=+set.ropes;for(let i=0;i<Math.ceil(n/2);i++){q.cyl('brass',.085,.085,.03,(i-(Math.ceil(n/2)-1)/2)*.17,H-.14,0,PI/2);}tr.add(q.done());
    const hk=new T.Group();tr.add(hk);const h=new Kit();for(let i=0;i<Math.max(1,Math.floor(n/2));i++)h.cyl('brass',.085,.085,.03,(i-(Math.max(1,Math.floor(n/2))-1)/2)*.17,.2,0,PI/2);h.box('hazard',.12+.1*n,.12,.08,0,.2,0);h.tor('steel',.06,.018,0,.06,0,0,0,-2.2,4.2);h.box('steel',.44,.03,.03,0,0,0);hk.add(h.done());
    const ropes=[];for(let i=0;i<n;i++){const r=new T.Mesh(new T.CylinderGeometry(.011,.011,1,6),M.white);r.position.x=(i-(n-1)/2)*.1;tr.add(r);ropes.push(r);}
    g.userData.anim=(c,t,w,dt)=>{let x=0,y=1.7;if(c&&c.item&&c.item.arc){const q=c.item.arc.q;x=R*ease(Math.max(0,Math.min(1,(q-.3)/.4)));y=(c.item.vh||0)+c.item.top+.07;}else if(c&&c.cool>0){x=R*ease(c.cool/c.coolT);}else if(c&&c.item)y=1.7-(1.7-c.item.top-.5)*ease(Math.min(1,c.item.p*2));
      tr.position.x+=(x-tr.position.x)*Math.min(1,dt*25);hk.position.y+=(y-hk.position.y)*Math.min(1,dt*18);for(const r of ropes){const top=H-.12,b=hk.position.y+.2;r.scale.y=Math.max(.05,top-b);r.position.y=(top+b)/2;}};
    hk.position.y=1.7;g.userData.anim(null,0,0,0);return g;}
};
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
/* ——— jucării ——— */
const SIZE={ball:.4,teddy:.46,train:.52,robot:.54,horse:.64,house:.66,body:.44,wheels:.36};
function toy(kind,color){return once('toy'+kind+color,()=>{const k=new Kit(),c='t_'+color;
  switch(kind){
    case 'ball':{const t=std({roughness:.3,map:KIT.tex(256,128,(g,w,h)=>{g.fillStyle=COL[color];g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,h*.4,w,h*.2);g.fillStyle='#f2c230';for(let i=0;i<4;i++){g.save();g.translate(i*64+32,h/2);g.beginPath();for(let j=0;j<10;j++){const a=j*PI/5-PI/2,r=j%2?5:12;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.fill();g.restore();}})});k.add(t,new T.SphereGeometry(.2,28,20),0,.2,0,.35,.5,.2);break;}
    case 'teddy':k.sph(c,.14,0,.17,0,1,1.08,.9);k.sph('fur',.115,0,.38,0,1,.95,.95);for(const s of[-1,1]){k.sph('fur',.045,s*.085,.475,0);k.sph('furL',.025,s*.085,.475,.03);k.sph('fur',.05,s*.15,.22,.03,.9,1.5,.9);k.sph('fur',.062,s*.09,.06,.08,1,.85,1.4);k.sph('furL',.036,s*.09,.06,.155,1,1,.4);k.sph('black',.014,s*.04,.405,.103);}k.sph('furL',.05,0,.355,.09,1,.8,.8);k.sph('black',.016,0,.372,.13);k.tor(c,.1,.026,0,.285,0,PI/2);k.box(c,.05,.12,.02,.05,.23,.13,0,0,.2);break;
    case 'body':case 'train':{const y=kind==='train'?.09:.02;k.box('dark',.5,.05,.2,0,y+.03,0);k.cyl(c,.09,.09,.28,.08,y+.15,0,0,0,PI/2);k.cyl('brass',.092,.092,.02,.2,y+.15,0,0,0,PI/2);k.cyl('brass',.092,.092,.02,.0,y+.15,0,0,0,PI/2);k.cyl('dark',.06,.06,.02,.225,y+.15,0,0,0,PI/2);k.box(c,.17,.24,.22,-.15,y+.17,0);k.box('dark',.22,.03,.27,-.15,y+.31,0);k.box('glass',.1,.09,.225,-.15,y+.22,0);k.cyl('dark',.035,.025,.12,.15,y+.28,0);k.cyl('brass',.045,.035,.03,.15,y+.35,0);k.sph('brass',.03,.03,y+.25,0);k.add('red',new T.ConeGeometry(.1,.1,4),.26,y+.02,0,0,0,-PI/2);if(kind==='train')wheels(k);break;}
    case 'wheels':wheels(k);k.box('steel',.34,.025,.03,0,.07,.13);k.box('steel',.34,.025,.03,0,.07,-.13);break;
    case 'robot':k.box(c,.26,.24,.18,0,.25,0,0,0,0,.03);k.box('steel',.2,.15,.16,0,.46,0,0,0,0,.03);for(const s of[-1,1]){k.cyl('ledY',.022,.022,.02,s*.05,.475,.08,PI/2);k.box('steel',.06,.2,.07,s*.17,.26,0,0,0,s*.12);k.box('dark',.07,.05,.08,s*.185,.14,0);k.box('steel',.07,.13,.08,s*.07,.08,0);k.box(c,.09,.04,.14,s*.07,.02,.02);}k.box('dark',.09,.015,.01,0,.42,.082);k.cyl('steel',.006,.006,.08,0,.57,0);k.sph('ledR',.02,0,.61,0);k.box('cream',.14,.1,.01,0,.27,.092);k.cyl('ledG',.015,.015,.01,-.03,.28,.1,PI/2);k.cyl('ledR',.015,.015,.01,.03,.28,.1,PI/2);break;
    case 'horse':for(const z of[-.12,.12])k.tube('wood',[[-.32,.12,z],[-.18,.045,z],[0,.025,z],[.18,.045,z],[.32,.12,z]],.024);k.box('wood',.04,.03,.26,-.2,.06,0);k.box('wood',.04,.03,.26,.2,.06,0);k.sph('cream',.13,0,.36,0,1.6,.9,.85);for(const x of[-.13,.13])for(const s of[-1,1])k.cyl('cream',.032,.024,.27,x*1.15,.18,s*.09,s*.12,0,x*.6);k.cyl('cream',.055,.085,.24,.19,.5,0,0,0,-.55);k.sph('cream',.075,.29,.61,0,1.45,.85,.8);for(const s of[-1,1]){k.add('cream',new T.ConeGeometry(.02,.06,8),.23,.7,s*.035);k.sph('black',.012,.3,.635,s*.058);}for(let i=0;i<5;i++)k.sph(c,.036,.17-i*.028,.66-i*.055,0);k.sph(c,.13,-.01,.385,0,.85,.85,.95);k.tube(c,[[-.2,.4,0],[-.29,.38,0],[-.31,.26,0]],.026);k.tor(c,.07,.01,.3,.6,0,0,PI/2,0);break;
    case 'house':k.box(c,.46,.32,.36,0,.17,0);k.box('wood',.5,.03,.4,0,.015,0);for(const s of[-1,1])k.box('dark',.34,.03,.44,s*.125,.43,0,0,0,-s*.72);k.add(c,new T.CylinderGeometry(.001,.33,.2,4,1).rotateY(PI/4),0,.43,0,0,0,0,.95,1,.75);k.box('brass',.06,.16,.06,.12,.52,.06);k.box('wood',.09,.17,.02,0,.1,.18);k.sph('brass',.01,.03,.1,.195);for(const s of[-1,1]){k.box('bulb',.09,.09,.015,s*.14,.2,.18);k.box('white',.1,.01,.02,s*.14,.2,.184);k.box('white',.01,.1,.02,s*.14,.2,.184);}k.box('snow',.05,.02,.44,0,.54,0);break;
  }
  return k.done();});}
function wheels(k){for(const x of[-.15,.0,.15])for(const z of[-.13,.13]){k.cyl('red',.06,.06,.025,x,.06,z,PI/2,0,0,18);k.cyl('brass',.02,.02,.035,x,.06,z,PI/2,0,0,10);}for(const x of[-.15,.0,.15])k.cyl('steel',.012,.012,.26,x,.06,0,PI/2);}
const topOf=it=>it.wrapped?SIZE[it.kind]*.86:({ball:.4,teddy:.5,train:.46,robot:.6,horse:.7,house:.56,body:.38,wheels:.13})[it.kind];
function item(it){const g=new T.Group();
  if(!it.wrapped){const t=toy(it.kind,it.color);g.add(t);if(it.broken){t.rotation.z=.32;t.position.x=.05;const k=new Kit();const p=[];for(let i=0;i<30;i++)p.push([Math.cos(i*.9)*.035,i*.009,Math.sin(i*.9)*.035]);k.tube('steel',p,.007,60);k.sph('ledR',.025,0,.29,0);const s=k.done();s.position.set(-.08,topOf(it)*.6,.04);s.rotation.z=.6;g.add(s);}}
  else{const s=SIZE[it.kind],h=s*.86;g.add(once('box'+s+it.paper,()=>{const k=new Kit();k.box(paper(it.paper),s,h,s,0,h/2,0,0,0,0,.012);return k.done();}));
    if(it.bow){const bc=it.bowColor||'gold';g.add(once('bw'+s+bc,()=>{const k=new Kit(),m='t_'+bc;k.box(m,s*1.012,h*1.012,.07,0,h/2,0,0,0,0,.006);k.box(m,.07,h*1.012,s*1.012,0,h/2,0,0,0,0,.006);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.add(m,new T.TorusGeometry(.07,.024,8,18),Math.cos(a)*.075,h+.055,Math.sin(a)*.075,0,-a,0,1,.75,1);}k.sph(m,.035,0,h+.05,0);return k.done();}));}
    const tag=once('tag'+s+it.color,()=>{const k=new Kit();k.cyl('white',.105,.105,.014,0,0,0,0,0,0,24);k.cyl('t_'+it.color,.08,.08,.02,0,.002,0,0,0,0,24);return k.done();});tag.position.set(s*.28,h+.008,s*.28);g.add(tag);
    const t2=tag.clone();t2.rotation.x=PI/2;t2.position.set(0,h*.5,s*.51);if(!it.bow)g.add(t2);else{t2.position.x=s*.28;g.add(t2);}
    if(it.broken){const k=new Kit();k.sph('ledR',.03,0,h,0);g.add(k.done());}
  }
  return g;}
/* ——— sanie, ușă de atelier, spiriduș ——— */
function sleigh(color){return once('sleigh'+color,()=>{const k=new Kit(),c=color;
  const s=new T.Shape();s.moveTo(-1.05,.28);s.lineTo(.75,.28);s.bezierCurveTo(1.25,.28,1.35,.75,1.2,1.05);s.bezierCurveTo(1.1,.78,.9,.72,.55,.7);s.bezierCurveTo(0,.66,-.45,.62,-.7,.8);s.bezierCurveTo(-.85,.95,-.98,1.1,-1.22,1.15);s.bezierCurveTo(-1.15,.8,-1.12,.5,-1.05,.28);
  for(const z of[-.55,.49]){const g=new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2,curveSegments:16});k.add(c,g,0,0,z);
    const zz=z<0?-.58:.58;k.tube('brass',[[-1.22,1.15,zz],[-.95,1.0,zz],[-.7,.8,zz],[-.3,.66,zz],[.55,.7,zz],[.95,.78,zz],[1.2,1.05,zz]],.028);k.tube('brass',[[-1.15,.1,zz],[-.6,.06,zz],[.4,.06,zz],[1.1,.08,zz],[1.5,.25,zz],[1.62,.55,zz],[1.45,.7,zz],[1.35,.55,zz]],.03,40);
    for(const x of[-.7,0,.65])k.cyl('brass',.02,.02,.24,x,.17,zz);k.tor('brass',.12,.014,.05,.48,zz);k.tor('brass',.07,.012,-.35,.48,zz);k.tor('brass',.07,.012,.42,.5,zz);}
  k.box('wood',1.9,.05,1.05,-.12,.3,0);k.box(c,.06,.62,1.05,-1.1,.72,0,0,0,.12);k.box(c,.06,.5,1.05,.98,.52,0,0,0,-.35);k.box('snow',.12,.09,1.12,-1.2,1.12,0,0,0,0,.04);
  return k.done();});}
function ramp(){return once('ramp',()=>{const k=new Kit();for(const z of[-.43,.43]){k.box('wood',1.1,.1,.06,0,.44,z);k.box('brass',1.1,.02,.08,0,.5,z);}for(let i=0;i<8;i++)k.cyl('steel',.035,.035,.8,-.43+i*.125,.44,0,PI/2,0,0,12);legs(k,-.3);legs(k,.3);return k.done();});}
function hatch(){return once('hatch',()=>{const k=new Kit();rails(k,'wood');legs(k,.25);k.box('wood',.7,1.35,.12,-.45,.68,-.52,0,0,0,.03);k.box('wood',.7,1.35,.12,-.45,.68,.52,0,0,0,.03);k.box('red',.8,.16,1.25,-.45,1.38,0,0,0,0,.05);k.box('snow',.84,.07,1.29,-.45,1.49,0,0,0,0,.03);k.box('black',.02,.75,.92,-.3,.9,0);curtain(k,-.14);k.box('brass',.03,.03,1.0,-.12,.99,0);
  for(let i=0;i<7;i++)k.sph(['ledR','ledG','ledY'][i%3],.03,-.06,1.36,-.48+i*.16);k.cyl('copper',.12,.12,1.2,-1.1,1.1,0,0,0,PI/2);k.tor('brass',.13,.03,-.85,1.1,0,0,PI/2);return grp(k.done(),strip(M.belt));});}
function elf(i){const cs=['red','green','blue','cream'][i%4],k=new Kit();k.cyl(cs,.12,.19,.36,0,.36,0);k.tor('brass',.165,.02,0,.33,0,PI/2);for(const s of[-1,1]){k.cyl('dark',.045,.05,.2,s*.07,.1,0);k.sph('wood',.06,s*.07,.03,.04,.9,.6,1.5);k.cyl(cs,.04,.045,.26,s*.18,.4,.02,0,0,s*.35);k.sph('white',.045,s*.22,.27,.02);k.add('skin',new T.ConeGeometry(.03,.1,8),s*.13,.64,0,0,0,-s*1.4);}
  k.sph('skin',.115,0,.63,0);k.sph('skin',.028,0,.62,.115);for(const s of[-1,1])k.sph('black',.013,s*.04,.655,.104);if(i%2)k.add('snow',new T.ConeGeometry(.09,.2,14),0,.5,.07,PI+.15,0,0);k.tor('snow',.105,.028,0,.7,0,PI/2);k.add(cs,new T.ConeGeometry(.11,.32,16),0,.86,0);k.sph('snow',.035,0,1.03,0);const g=new T.Group();g.add(k.done());return g;}
function make(type,set){const g=B[type](Object.assign({},SIM.DEFAULTS[type],set));if(!g.userData.anim)g.userData.anim=()=>{};return g;}
return {make,belt,item,toy,sleigh,ramp,hatch,elf,sprite,topOf,SIZE,EMO,ease,Y};
})();
