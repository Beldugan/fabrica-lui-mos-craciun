/* Scena 3D: hala fabricii, camera, obiectele nivelului și legătura cu simulatorul. */
const VIEW=(()=>{
'use strict';
const T=THREE,{Kit,M,tx,tex}=KIT,W=14,H=9,PI=Math.PI;
let ren,scene,cam,ctl,hall,lvl,partsG,itemsG,fx,grid,ghostG,selBox,heatG,board,boardCv,snow,smokeT,glowT;
const wx=x=>x-(W-1)/2, wz=y=>y-(H-1)/2;
const parts=new Map(),items=new Map(),fly=[],puffs=[],docks=[],elves=[],flicker=[];
let animT=0,low=false,shake=0,takeoff=0;
function init(canvas,opt={}){
  low=opt.low;KIT.init();
  ren=new T.WebGLRenderer({canvas,alpha:true,antialias:!low,powerPreference:'high-performance',preserveDrawingBuffer:!!opt.test});
  ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=.86;ren.shadowMap.enabled=!low;ren.shadowMap.type=T.PCFSoftShadowMap;
  scene=new T.Scene();scene.background=tex(16,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#050a1c');q.addColorStop(.6,'#0f2145');q.addColorStop(1,'#26406e');g.fillStyle=q;g.fillRect(0,0,w,h);});scene.fog=new T.Fog(0x13244a,26,60);
  const pm=new T.PMREMGenerator(ren);scene.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;
  for(const k in M)M[k].envMapIntensity=.5;M.ice.envMapIntensity=1;for(const k of['steel','brass','copper','iron'])M[k].envMapIntensity=.95;
  cam=new T.PerspectiveCamera(36,1,.1,120);ctl=new T.OrbitControls(cam,canvas);ctl.enableDamping=true;ctl.dampingFactor=.12;ctl.minDistance=5;ctl.maxDistance=24;ctl.minPolarAngle=.12;ctl.maxPolarAngle=1.32;ctl.minAzimuthAngle=-1.1;ctl.maxAzimuthAngle=1.1;ctl.enablePan=true;ctl.screenSpacePanning=false;ctl.panSpeed=.7;ctl.zoomSpeed=.8;
  ctl.mouseButtons={LEFT:T.MOUSE.ROTATE,MIDDLE:T.MOUSE.PAN,RIGHT:T.MOUSE.PAN};
  home();
  scene.add(new T.HemisphereLight(0xffe7c8,0x3b2a22,.42));
  const key=new T.DirectionalLight(0xffdfb0,1.25);key.position.set(6,15,8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-12,right:12,top:10,bottom:-10,near:2,far:36});key.shadow.bias=-.0006;key.shadow.normalBias=.025;scene.add(key);
  const cool=new T.DirectionalLight(0x7fb0ff,.35);cool.position.set(-8,6,-6);scene.add(cool);
  hall=new T.Group();scene.add(hall);buildHall();
  partsG=new T.Group();itemsG=new T.Group();fx=new T.Group();lvl=new T.Group();ghostG=new T.Group();heatG=new T.Group();scene.add(partsG,itemsG,fx,lvl,ghostG,heatG);
  const gt=tex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(255,236,200,.55)';g.lineWidth=3;g.strokeRect(0,0,w,h);g.fillStyle='rgba(255,236,200,.06)';g.fillRect(0,0,w,h);},W,H);
  grid=new T.Mesh(new T.PlaneGeometry(W,H).rotateX(-PI/2),new T.MeshBasicMaterial({map:gt,transparent:true,depthWrite:false}));grid.position.y=.012;scene.add(grid);
  const eb=new Kit();for(const z of[-H/2-.06,H/2+.06])for(let i=0;i<28;i++)eb.box('hazard',.5,.02,.12,-6.75+i*.5,.012,z,0,0,0,.004);scene.add(eb.done(false));
  selBox=new T.Mesh(new T.RingGeometry(.62,.72,4,1).rotateZ(PI/4).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:.95,depthWrite:false,side:2}));selBox.position.y=.03;selBox.visible=false;scene.add(selBox);
  const soft=c=>tex(64,64,(g,w,h)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,c);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h);});
  smokeT=soft('rgba(255,255,255,.75)');glowT=soft('rgba(255,255,255,1)');
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>location.reload(),1200);});   // placa video s-a resetat: reîncarcă (proiectele sunt salvate)
  addEventListener('resize',resize);resize();
}
function home(){cam.position.set(1.75,12.9,14.6);ctl.target.set(1.35,.2,.1);ctl.update();}
function resize(){const p=ren.domElement.parentElement,w=p.clientWidth,h=p.clientHeight;if(!w||!h)return;ren.setPixelRatio(Math.min(devicePixelRatio||1,low?1:1.75));ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1.5?36*Math.min(1.7,1.5/(w/h)):36;const pad=w>980?188:110;cam.setViewOffset(w,h,-pad/2,-14,w,h);cam.updateProjectionMatrix();}
/* ——— hala ——— */
function nightWindow(){return KIT.std({roughness:.15,metalness:0,emissive:0xffffff,emissiveIntensity:.75,color:0x000000,emissiveMap:tex(512,512,(g,w,h)=>{
  const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#060d26');q.addColorStop(.7,'#1d3a72');q.addColorStop(1,'#4b6ea6');g.fillStyle=q;g.fillRect(0,0,w,h);
  for(let i=0;i<120;i++){g.fillStyle=`rgba(255,255,255,${KIT.rnd()})`;g.fillRect(KIT.rnd()*w,KIT.rnd()*h*.6,1.6,1.6);}
  for(let k=0;k<3;k++){g.save();g.globalCompositeOperation='lighter';for(let x=0;x<w;x+=3){const y=90+k*34+Math.sin(x*.012+k*2)*36+Math.sin(x*.04+k)*8;const a=g.createLinearGradient(0,y-70,0,y+30);a.addColorStop(0,'rgba(60,255,170,0)');a.addColorStop(.75,['rgba(60,255,170,.15)','rgba(90,220,255,.12)','rgba(170,110,255,.10)'][k]);a.addColorStop(1,'rgba(60,255,170,0)');g.fillStyle=a;g.fillRect(x,y-70,3,100);}g.restore();}
  g.fillStyle='#fff6d8';g.beginPath();g.arc(400,90,30,0,7);g.fill();g.fillStyle='rgba(200,190,160,.5)';g.beginPath();g.arc(392,82,6,0,7);g.arc(408,98,8,0,7);g.fill();
  for(const [y,c] of[[330,'#33507f'],[380,'#5d7eaf'],[430,'#a9c2e2']]){g.fillStyle=c;g.beginPath();g.moveTo(0,h);let x=0;while(x<=w){g.lineTo(x,y+Math.sin(x*.02+y)*24+KIT.rnd()*12);x+=16;}g.lineTo(w,h);g.fill();}
  for(let i=0;i<16;i++){const x=KIT.rnd()*w,y=440+KIT.rnd()*50,s=18+KIT.rnd()*22;for(let j=0;j<3;j++){g.fillStyle=j%2?'#12331f':'#17412a';g.beginPath();g.moveTo(x,y-s*(2-j*.5));g.lineTo(x-s*(.4+j*.15),y-s*(.9-j*.45));g.lineTo(x+s*(.4+j*.15),y-s*(.9-j*.45));g.fill();}g.fillStyle='#eaf3ff';g.beginPath();g.arc(x,y-s*1.9,3,0,7);g.fill();}
  g.fillStyle='#e8f1ff';g.fillRect(0,480,w,40);})});}
function buildHall(){
  const X0=-9.2,X1=9.6,Z0=-6.4,Z1=8,Ht=6;
  const fl=new T.Mesh(new T.PlaneGeometry(X1-X0,Z1-Z0).rotateX(-PI/2),KIT.std({map:tx('floor'),roughness:.42,metalness:.02,envMapIntensity:.35}));fl.position.set((X0+X1)/2,0,(Z0+Z1)/2);fl.receiveShadow=true;hall.add(fl);
  const out=new T.Mesh(new T.PlaneGeometry(90,90,40,40).rotateX(-PI/2),M.night);const p=out.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,-.12+Math.sin(p.getX(i)*.5)*Math.cos(p.getZ(i)*.4)*.09-(Math.abs(p.getX(i))<10&&Math.abs(p.getZ(i))<9?.15:0));out.geometry.computeVertexNormals();out.receiveShadow=true;hall.add(out);
  const br=KIT.std({map:tx('brick'),roughness:.88});
  const wall=(w,holes,cx,cz,ry)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,Ht);s.lineTo(-w/2,Ht);for(const [hx,hy,hw,hh] of holes){const q=new T.Path();q.moveTo(hx-hw/2,hy);q.lineTo(hx+hw/2,hy);q.lineTo(hx+hw/2,hy+hh);q.absarc(hx,hy+hh,hw/2,0,PI,false);q.lineTo(hx-hw/2,hy);s.holes.push(q);}
    const g=new T.ExtrudeGeometry(s,{depth:.35,bevelEnabled:false,curveSegments:16});const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/18,u.getY(i)/6);const m=new T.Mesh(g,br);m.position.set(cx,0,cz);m.rotation.y=ry;m.receiveShadow=true;hall.add(m);
    const night=nightWindow();for(const [hx,hy,hw,hh] of holes){const G=new T.Group();const pl=new T.Mesh(new T.PlaneGeometry(hw,hh+hw/2),night);pl.position.set(hx,hy+(hh+hw/2)/2,.06);G.add(pl);const k=new Kit();for(const q of[-1,0,1])k.box('wood',.07,hh+(q?0:hw/2),.08,hx+q*hw/2*.96,hy+(hh+(q?0:hw/2))/2,.24);for(const q of[.33,.66,1])k.box('wood',hw,.06,.08,hx,hy+hh*q,.24);k.tor('wood',hw/2,.05,hx,hy+hh,.26,0,0,0,PI);k.box('wood',hw+.3,.1,.4,hx,hy-.04,.36);k.box('snow',hw+.1,.09,.2,hx,hy+.04,.14,0,0,0,.04);
      for(let i=0;i<9;i++){const a=PI*i/8;k.sph(['ledR','ledG','ledY'][i%3],.045,hx+Math.cos(a)*(hw/2+.14),hy+hh+Math.sin(a)*(hw/2+.14),.38);}k.tor('pine',hw/2+.14,.07,hx,hy+hh,.36,0,0,0,PI);G.add(k.done());m.add(G);}};
  wall(X1-X0,[[-6.6,1.5,2.1,1.7],[-3.1,1.5,2.1,1.7],[4.5,1.5,2.1,1.7]],(X0+X1)/2,Z0-.35,0);
  wall(Z1-Z0,[[3.4,1.6,1.9,1.7],[-4.6,1.6,1.9,1.7]],X0-.35,(Z0+Z1)/2,PI/2);
  const k=new Kit();
  for(const x of[X0+.2,-3.2,3.2,X1-.2]){k.box('beam',.32,Ht,.32,x,Ht/2,Z0+.18);k.add('beam',KIT.rbox(.2,1.8,.2),x,Ht-.75,Z0+.85,-.8,0,0);}
  for(const z of[Z0+.2,-1,4.5])k.box('beam',.32,Ht,.32,X0+.18,Ht/2,z);
  k.box('beam',X1-X0,.34,.34,(X0+X1)/2,Ht-.1,Z0+.2);k.box('beam',.34,.34,Z1-Z0,X0+.2,Ht-.1,(Z0+Z1)/2);
  k.box('wood',X1-X0,.24,.1,(X0+X1)/2,.12,Z0+.05);k.box('wood',.1,.24,Z1-Z0,X0+.05,.12,(Z0+Z1)/2);
  // țevi de alamă și manometre
  k.tube('copper',[[X0+.6,Ht-.6,Z0+.35],[X0+.6,1.1,Z0+.35]],.09);k.tube('brass',[[X0+.9,Ht-.6,Z0+.35],[X0+.9,2.6,Z0+.35],[X0+1.3,2.3,Z0+.35],[2,5.35,Z0+.35]],.06);
  k.cyl('brass',.24,.24,.08,X0+.6,1.5,Z0+.46,PI/2);k.cyl('white',.2,.2,.09,X0+.6,1.5,Z0+.465,PI/2);
  // șemineu
  const fx0=.6,fz=Z0+.35;k.box('cream',2.4,.2,.9,fx0,1.75,fz,0,0,0,.04);for(const s of[-1,1])k.box('cream',.42,1.7,.7,fx0+s*.9,.85,fz,0,0,0,.04);k.box('black',1.5,1.55,.1,fx0,.8,Z0+.1);k.box('iron',1.4,.06,.5,fx0,.2,fz);for(let i=0;i<4;i++)k.cyl('wood',.07,.07,1,fx0,.3+(i>2?.12:0),fz-.15+i%3*.13,0,.2*(i-1),PI/2);for(let i=0;i<4;i++){const c=['red','green','red','green'][i];k.box(c,.17,.32,.08,fx0-.75+i*.5,1.44,fz+.5,0,0,0,.03);k.box(c,.26,.15,.08,fx0-.71+i*.5,1.26,fz+.5,0,0,0,.04);k.box('snow',.2,.09,.1,fx0-.75+i*.5,1.6,fz+.5,0,0,0,.03);}
  for(let i=0;i<9;i++){k.sph('pine',.14,fx0-1.1+i*.275,1.92,fz+.2,1.4,.7,1);k.sph(['ledR','ledY','ledG'][i%3],.04,fx0-1.1+i*.275,1.98,fz+.36);}
  // brad
  const tx0=8.2,tz=-5.1;k.cyl('wood',.16,.2,.6,tx0,.3,tz);for(let i=0;i<5;i++)k.add('pine',new T.ConeGeometry(1.25-i*.21,1.15,18,1),tx0,1.0+i*.66,tz);
  let q=0;for(let i=0;i<54;i++){const f=i/54,r=1.24*(1-f)+.06,a=i*1.15,y=.62+f*3.55;q++;k.sph(i%3===0?'bulb':i%3===1?'t_red':'t_gold',i%3?.075:.04,tx0+Math.cos(a)*r,y,tz+Math.sin(a)*r,1,1,1,10);}
  const st=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?.13:.32;st[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}k.add('bulb',new T.ExtrudeGeometry(st,{depth:.06,bevelEnabled:true,bevelSize:.02,bevelThickness:.02}),tx0,4.65,tz);
  // stive de cadouri și lăzi
  const cs=['red','green','blue','gold'];for(let i=0;i<11;i++){const s=.35+KIT.rnd()*.4,x=6.6+KIT.rnd()*2.6,z=-5.9+KIT.rnd()*1.9;k.box(KIT.paper(cs[i%4]),s,s*.8,s,x,s*.4,z,0,KIT.rnd()*2,0,.012);k.box('t_'+cs[(i+1)%4],s*1.01,s*.81,.07,x,s*.4,z,0,0,0,.004);}
  for(const [x,y,z] of[[-8.4,.45,-5.6],[-8.4,.45,-4.6],[-7.4,.45,-5.7],[-8.4,1.35,-5.3],[-8.5,.45,6.6],[-7.5,.45,6.9]])k.box('crate',.9,.9,.9,x,y,z,0,.1*x,0,.02);
  // banc de lucru cu unelte
  k.box('wood',2.6,.1,.8,-5.1,.9,Z0+.6);for(const x of[-6.2,-4])k.box('wood',.1,.88,.7,x,.44,Z0+.6);k.box('steel',.3,.2,.2,-4.3,1.05,Z0+.6);k.cyl('brass',.08,.08,.3,-5.7,1.1,Z0+.55);
  hall.add(k.done());
  // lămpi suspendate
  for(const [x,z] of[[-4.6,-2.2],[1,-2.2],[6.2,-2.2]]){const l=new Kit();l.cyl('dark',.012,.012,2,0,1.15,0);l.add('green',new T.CylinderGeometry(.08,.42,.28,28,1,true),0,.08,0);l.cyl('brass',.09,.09,.08,0,.24,0);l.sph('bulb',.12,0,-.02,0);const o=l.done(false);o.position.set(x,5,z-3);hall.add(o);const p=new T.PointLight(0xffc987,.55,11,1.6);p.position.set(x,4.7,z-2.4);hall.add(p);}
  const fire=new T.PointLight(0xff7a2a,1.2,7,1.8);fire.position.set(fx0,.8,Z0+1.2);hall.add(fire);
  const flames=[];for(let i=0;i<9;i++){const s=new T.Sprite(new T.SpriteMaterial({map:tex(64,64,(g)=>{const q=g.createRadialGradient(32,40,0,32,36,28);q.addColorStop(0,'rgba(255,240,170,1)');q.addColorStop(.4,'rgba(255,150,40,.8)');q.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);}),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));s.userData={i,x:fx0-.4+i*.1};flames.push(s);hall.add(s);}
  flicker.push(t=>{fire.intensity=1.1+Math.sin(t*11)*.12+Math.sin(t*23)*.1;flames.forEach(s=>{const f=(t*1.3+s.userData.i*.31)%1;s.position.set(s.userData.x+Math.sin(t*5+s.userData.i)*.04,.38+f*.6,fz+.05);const k=.5*(1-f)+.1;s.scale.set(k,k*1.35,1);s.material.opacity=1-f;});});
  // tabela de scor de pe perete
  boardCv=document.createElement('canvas');boardCv.width=768;boardCv.height=320;board=new T.CanvasTexture(boardCv);board.encoding=T.sRGBEncoding;
  const bm=new T.Mesh(new T.PlaneGeometry(3.1,1.3),new T.MeshBasicMaterial({map:board,toneMapped:false}));bm.position.set(.6,4.0,Z0+.17);hall.add(bm);const bf=new Kit();bf.box('brass',3.3,.09,.12,.6,4.7,Z0+.12);bf.box('brass',3.3,.09,.12,.6,3.3,Z0+.12);for(const s of[-1,1])bf.box('brass',.09,1.48,.12,.6+s*1.62,4,Z0+.12);hall.add(bf.done());
  // brazi afară, felinare
  const o=new Kit();for(let i=0;i<26;i++){const a=KIT.rnd(),x=13+a*18,z=-20+KIT.rnd()*30,s=.8+KIT.rnd()*1.3;if(x<19&&z>-5)continue;for(let j=0;j<3;j++)o.add(j===2?'snow':'pine',new T.ConeGeometry((1-j*.26)*s,1.3*s,10),x,(.9+j*.75)*s,z);}
  for(const z of[-5.6,6.6]){o.cyl('dark',.05,.08,2.6,10.6,1.3,z);o.box('dark',.3,.05,.3,10.6,2.6,z);o.sph('bulb',.14,10.6,2.78,z);o.add('dark',new T.ConeGeometry(.24,.2,4),10.6,3.0,z);}hall.add(o.done());
  const moon=new T.PointLight(0x9cc4ff,.7,30,1.2);moon.position.set(16,8,0);hall.add(moon);
  // spiriduși
  for(const [i,x,z,r] of[[0,-6.3,-5.2,.4],[1,-2.2,-5.1,0],[2,3.4,-5.2,-.4],[3,-8.3,5.6,.9],[1,8.7,6.2,-.9]]){const e=MODELS.elf(i);e.position.set(x,0,z);e.rotation.y=r;e.scale.setScalar(1.15);e.userData={x,z,r,p:i*1.7+x};elves.push(e);hall.add(e);}
  // ninsoare afară
  const n=low?250:700,ps=new Float32Array(n*3);for(let i=0;i<n;i++){ps[i*3]=9.8+KIT.rnd()*20;ps[i*3+1]=KIT.rnd()*12;ps[i*3+2]=-16+KIT.rnd()*28;}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(ps,3));snow=new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:.085,transparent:true,opacity:.85,depthWrite:false}));hall.add(snow);
}
function drawBoard(d){const g=boardCv.getContext('2d'),w=768,h=320;g.fillStyle='#0c1a14';g.fillRect(0,0,w,h);g.fillStyle='rgba(120,255,180,.05)';for(let y=0;y<h;y+=6)g.fillRect(0,y,w,2);g.textBaseline='middle';
  g.font='bold 44px "Trebuchet MS",sans-serif';g.textAlign='center';g.fillStyle='#ffd879';g.fillText(d.title,w/2,42);
  const bar=(y,n,v,c)=>{g.textAlign='left';g.font='bold 34px "Trebuchet MS",sans-serif';g.fillStyle='#eafff2';g.fillText(n,30,y);g.fillStyle='#1d3a2c';g.fillRect(30,y+26,w-60,34);g.fillStyle=c;g.fillRect(30,y+26,(w-60)*Math.min(1,v),34);g.textAlign='right';g.fillStyle='#eafff2';g.fillText(Math.round(v*100)+'%',w-30,y);};
  bar(100,d.a,d.av,'#37e07a');bar(210,d.b,d.bv,'#ff5a4a');board.needsUpdate=true;}
/* ——— nivel ——— */
function loadLevel(L){lvl.clear();docks.length=0;fly.length=0;reset();takeoff=0;
  const k=new Kit(),iceS=new Set((L.ice||[]).map(c=>c.join()));
  for(const [x,y] of L.ice||[]){const m=new T.Mesh(KIT.rbox(1.0,.04,1.0,.004),M.ice);m.position.set(wx(x),.012,wz(y));m.receiveShadow=true;lvl.add(m);for(const s of[-1,1])if(!iceS.has((x+s)+','+y)){for(let i=0;i<4;i++)k.sph('snow',.12+((x*7+y*3+i)%4)*.02,wx(x)+s*.5,.02,wz(y)-.4+i*.27,1,.6,1.2,10);}}
  for(const [x,y] of L.crates||[]){const v=(x*7+y*5)%4,r=(v-1.5)*.05;k.box('crate',.86,.86,.86,wx(x),.43,wz(y),0,r,0,.02);if(v>1)k.box('crate',.6,.6,.6,wx(x)+.05,1.17,wz(y)-.03,0,r+.4,0,.02);else if(v===1)k.box(KIT.paper('green'),.5,.4,.5,wx(x),1.06,wz(y),0,.5,0,.012);else for(let i=0;i<3;i++)k.sph('t_'+['red','blue','gold'][i],.14,wx(x)-.2+i*.2,1.0,wz(y)+(i%2)*.16);}
  if((L.ice||[]).length||(L.crates||[]).length)lvl.add(k.done());
  for(const s of L.sources){const h=MODELS.hatch();h.position.set(wx(s.x),0,wz(s.y));lvl.add(h);}
  L.docks.forEach((d,i)=>{const r=MODELS.ramp();r.position.set(wx(d.x),0,wz(d.y));lvl.add(r);const g=new T.Group();const c=d.m.color||['red','green','blue','gold'][(i+(L.docks.length>1?0:0))%4];const s=MODELS.sleigh({white:'cream',gold:'cream'}[c]||c);g.add(s);g.position.set(wx(d.x)+1.95,0,wz(d.y));lvl.add(g);docks.push({g,pile:new T.Group(),n:0,x:g.position.x,z:g.position.z});g.add(docks[i].pile);});
}
/* ——— piese ——— */
function sig(p,all){let c='';if(p.type==='belt'||p.type==='fast'){const at=d=>all.get(SIM.key(p.x+SIM.DX[d],p.y+SIM.DY[d]));const feeds=d=>{const q=at(d);if(!q)return false;if(q.type==='src')return q.dir===(d+2)%4;
      const o=[q.dir];if(q.type==='sensor')o.splice(0,1,SIM.turn(q.dir,q.set.yes),SIM.turn(q.dir,q.set.no));if(q.type==='split'||q.type==='lever')o.push(SIM.turn(q.dir,q.set.side));if(['arm','crane','bin'].includes(q.type))return false;return o.includes((d+2)%4);};
    const b=feeds((p.dir+2)%4),l=feeds((p.dir+3)%4),r=feeds((p.dir+1)%4);if(!b&&l!==r)c=l?'L':'R';}
  p.curve=c;return p.type+p.dir+c+JSON.stringify(p.set||{});}
function place(o,p){o.position.set(wx(p.x),0,wz(p.y));o.rotation.y=-p.dir*PI/2;}
function sync(list,level){const all=new Map();for(const p of list)all.set(SIM.key(p.x,p.y),p);if(level)for(const s of level.sources)all.set(SIM.key(s.x,s.y),{type:'src',dir:s.dir||0});
  const seen=new Set();for(const p of list){const k=SIM.key(p.x,p.y),s=sig(p,all);seen.add(k);const old=parts.get(k);if(old&&old.s===s)continue;if(old)partsG.remove(old.o);const o=(p.type==='belt'||p.type==='fast')?MODELS.belt(p.type==='fast',p.curve):MODELS.make(p.type,p.set);place(o,p);o.userData.pop=old?0:1;partsG.add(o);parts.set(k,{o,s,p});}
  for(const [k,v] of parts)if(!seen.has(k)){partsG.remove(v.o);parts.delete(k);}}
let ghostKey='';
function ghost(type,dir,set,x,y,ok){const k=type?type+JSON.stringify(set):'';if(k!==ghostKey){ghostG.clear();ghostKey=k;if(type){const o=(type==='belt'||type==='fast')?MODELS.belt(type==='fast',''):MODELS.make(type,set);o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.6;m.castShadow=false;}});const pl=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.5,depthWrite:false}));pl.position.y=.025;ghostG.add(o,pl);if(type==='arm'||type==='crane'){const l=new T.Mesh(new T.RingGeometry(.2,.32,28).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xffd34d,side:2}));l.userData.land=1;ghostG.add(l);}}}
  ghostG.visible=!!type;if(!type)return;ghostG.position.set(wx(x),0,wz(y));ghostG.rotation.y=-dir*PI/2;ghostG.children[1].material.color.set(ok?0x37e07a:0xff3b2f);if(ghostG.children[2])ghostG.children[2].position.set(+set.reach,.05,0);}
let trail=[];function preview(cells){trail.forEach(m=>fx.remove(m));trail=[];for(const c of cells||[]){const m=new T.Mesh(new T.PlaneGeometry(.9,.9).rotateX(-PI/2),new T.MeshBasicMaterial({color:c.ok?0x37e07a:0xff3b2f,transparent:true,opacity:.4,depthWrite:false}));m.position.set(wx(c.x),.03,wz(c.y));fx.add(m);trail.push(m);}}
let landRing;function select(p){selBox.visible=!!p;if(landRing){fx.remove(landRing);landRing=null;}if(p){selBox.position.set(wx(p.x),.03,wz(p.y));if(p.type==='arm'||p.type==='crane'){landRing=new T.Mesh(new T.RingGeometry(.24,.38,28).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xffd34d,side:2,transparent:true,opacity:.9}));landRing.position.set(wx(p.x+SIM.DX[p.dir]*p.set.reach),.55,wz(p.y+SIM.DY[p.dir]*p.set.reach));fx.add(landRing);}}}
const ray=new T.Raycaster(),v2=new T.Vector2(),pl=new T.Plane(new T.Vector3(0,1,0),0),v3=new T.Vector3();
function pick(cx,cy,h=0){const r=ren.domElement.getBoundingClientRect();v2.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);ray.setFromCamera(v2,cam);pl.constant=-h;if(!ray.ray.intersectPlane(pl,v3))return null;const x=Math.round(v3.x+(W-1)/2),y=Math.round(v3.z+(H-1)/2);return {x,y,inside:x>=0&&x<W&&y>=0&&y<H};}
function pickPart(cx,cy){pick(cx,cy);const hit=ray.intersectObjects(partsG.children,true).find(h=>h.object.isMesh&&!h.object.material.blending!==2);if(!hit)return null;let o=hit.object;while(o.parent!==partsG)o=o.parent;for(const v of parts.values())if(v.o===o)return v.p;return null;}
function project(x,y,h=0){const r=ren.domElement;v3.set(wx(x),h,wz(y)).project(cam);return {x:(v3.x+1)/2*r.clientWidth,y:(1-v3.y)/2*r.clientHeight,ok:v3.z<1};}
/* ——— obiecte în mișcare ——— */
function reset(){itemsG.clear();items.clear();fly.length=0;puffs.forEach(p=>fx.remove(p));puffs.length=0;docks.forEach(d=>{d.pile.clear();d.n=0;d.g.position.set(d.x,0,d.z);d.g.rotation.set(0,0,0);});takeoff=0;heat(null);}
const isig=i=>[i.kind,i.color,i.wrapped,i.paper,i.bow,i.bowColor,i.broken].join();
function placeItem(it,cell){let r=items.get(it.id);const s=isig(it);if(!r||r.s!==s){if(r)itemsG.remove(r.o);r={o:MODELS.item(it),s,yaw:r?r.yaw:null};items.set(it.id,r);itemsG.add(r.o);it.top=MODELS.topOf(it);}
  const DX=SIM.DX,DY=SIM.DY;let x,z,yaw,h=0;const a=it.from,b=it.out;const p=it.p;
  if(it.arc){const q=it.arc.q,e=it.arc.type==='crane'?MODELS.ease(Math.max(0,Math.min(1,(q-.3)/.4))):MODELS.ease(q);x=it.x+(it.arc.tx-it.x)*e;z=it.y+(it.arc.ty-it.y)*e;h=it.arc.type==='crane'?1.25*Math.min(1,Math.min(q/.3,(1-q)/.3)):Math.sin(e*PI)*.75;yaw=-a*PI/2;}
  else if(a===b||p<=.5&&!it.curve){x=it.x+DX[a]*(Math.min(p,.5)-.5);z=it.y+DY[a]*(Math.min(p,.5)-.5);if(p>.5){x=it.x+DX[b]*(p-.5);z=it.y+DY[b]*(p-.5);}yaw=-a*PI/2;}
  else{x=it.x+DX[b]*(p-.5);z=it.y+DY[b]*(p-.5);yaw=-b*PI/2;}
  if(a!==b&&!it.arc&&cell&&(cell.type==='belt'||cell.type==='fast')){const q=p*PI/2,s=Math.sin(q),c=Math.cos(q);x=it.x-DX[a]*.5*(1-s)+DX[b]*.5*(1-c);z=it.y-DY[a]*.5*(1-s)+DY[b]*.5*(1-c);let d=((b-a+5)%4)-1;yaw=-(a+d*p)*PI/2;}
  it.vh=h;r.o.position.set(wx(x),.47+h,wz(z));if(r.yaw==null)r.yaw=yaw;let dy=yaw-r.yaw;while(dy>PI)dy-=2*PI;while(dy<-PI)dy+=2*PI;r.yaw+=dy*.3;r.o.rotation.y=r.yaw;r.live=animT;}
const SLOT=[[-.75,0],[-.35,.22],[-.35,-.24],[.1,.2],[.1,-.22],[.5,0]];
function toDock(it,i,ok){const r=items.get(it.id);if(!r)return;items.delete(it.id);const d=docks[i],o=r.o;const s=d.n;if(ok)d.n++;const sl=SLOT[s%6];fly.push({o,t:0,d,ok,from:o.position.clone(),to:ok&&s<18?new T.Vector3(sl[0],.34+Math.floor(s/6)*.34,sl[1]):null,rot:s*.7});}
function toBin(it,x,y){const r=items.get(it.id);if(!r)return;items.delete(it.id);fly.push({o:r.o,t:0,bin:new T.Vector3(wx(x),.2,wz(y)),from:r.o.position.clone()});}
function puff(x,y,h,color,n=6,size=.3,add){for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map:add?glowT:smokeT,color,transparent:true,depthWrite:false,opacity:.8,blending:add?T.AdditiveBlending:T.NormalBlending}));s.position.set(wx(x)+Math.random()*.3-.15,h,wz(y)+Math.random()*.3-.15);s.scale.setScalar(size);s.userData={v:new T.Vector3(Math.random()*1.2-.6,add?1.4+Math.random():.6+Math.random()*.5,Math.random()*1.2-.6),l:1,add};fx.add(s);puffs.push(s);}}
function win(){takeoff=.001;}
function heat(sim){heatG.clear();if(!sim)return;let mx=2;for(const c of sim.list)if(c.p)mx=Math.max(mx,c.blocked);for(const c of sim.list){if(!c.p)continue;const v=Math.min(1,c.blocked/mx);const m=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({color:new T.Color().setHSL(.33*(1-v),.95,.5),transparent:true,opacity:.62,depthWrite:false,depthTest:false}));m.renderOrder=5;m.position.set(wx(c.x),.54,wz(c.y));heatG.add(m);}}
function frame(sim,dt,run,mult=1){
  const rdt=Math.min(.05,dt);animT+=rdt;const st=run?rdt*mult:0;
  M.belt.map.offset.x-=st*1.2;M.fast.map.offset.x-=st*2.2;
  M.ledY.emissiveIntensity=1.2+Math.sin(animT*6)*.6;
  flicker.forEach(f=>f(animT));elves.forEach(e=>{const u=e.userData;e.position.y=Math.abs(Math.sin(animT*(run?5:1.6)+u.p))*(run?.09:.02);e.rotation.y=u.r+Math.sin(animT*.7+u.p)*.35;});
  const p=snow.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-rdt*(.8+(i%5)*.16);if(y<0)y=12;p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(animT+i)*.004);}p.needsUpdate=true;
  for(const v of parts.values()){const o=v.o;if(o.userData.pop>0){o.userData.pop=Math.max(0,o.userData.pop-rdt*5);const s=1-o.userData.pop;o.scale.setScalar(Math.max(.05,s+Math.sin(s*PI)*.18));}
    if(o.userData.anim){const c=sim&&sim.at(v.p.x,v.p.y);const work=c&&c.item&&run&&!c.fault&&c.item.p>=.5&&!c.item.decided&&c.why!=='heavy'?mult:0;o.userData.anim(c&&c.p?c:null,animT,work,rdt*(run?Math.max(1,mult):1));
      if(work&&o.userData.spray&&Math.random()<.35)puff(v.p.x,v.p.y,.75,o.userData.spray,1,.22);if(work&&o.userData.spark&&Math.random()<.3)puff(v.p.x,v.p.y,.75,0xffc040,1,.09,true);
      if(c&&c.fault&&run!==undefined&&Math.random()<.35)puff(v.p.x,v.p.y,1.3,0x555555,1,.5);}}
  if(sim){const mark=animT;for(const c of sim.list)if(c.item)placeItem(c.item,c);for(const [id,r] of items)if(r.live!==mark){itemsG.remove(r.o);items.delete(id);}}
  for(let i=fly.length-1;i>=0;i--){const f=fly[i];f.t+=rdt*1.9*Math.max(1,mult*.7);const t=Math.min(1,f.t);
    if(f.bin){f.o.position.lerpVectors(f.from,f.bin,t);f.o.position.y=f.from.y+Math.sin(t*PI)*.7-(f.from.y-.2)*t;f.o.scale.setScalar(1-t*.6);}
    else{const to=f.to?new T.Vector3(f.d.x+f.to.x,f.to.y,f.d.z+f.to.z):new T.Vector3(f.d.x+(f.ok?0:-.4),f.ok?1:.2,f.d.z+(f.ok?0:1.2));f.o.position.lerpVectors(f.from,to,t);f.o.position.y+=Math.sin(t*PI)*.85;f.o.rotation.y+=rdt*4*(1-t);if(!f.ok)f.o.rotation.z=t*2;}
    if(t>=1){itemsG.remove(f.o);if(f.ok&&f.to){f.o.position.copy(f.to);f.o.rotation.set(0,f.rot,0);f.o.scale.setScalar(.85);f.d.pile.add(f.o);}fly.splice(i,1);}}
  for(let i=puffs.length-1;i>=0;i--){const s=puffs[i],u=s.userData;u.l-=rdt*(u.add?1.8:1.1);s.position.addScaledVector(u.v,rdt);if(u.add)u.v.y-=rdt*4;else s.scale.addScalar(rdt*.5);s.material.opacity=Math.max(0,u.l)*.7;if(u.l<=0){fx.remove(s);s.material.dispose();puffs.splice(i,1);}}
  if(takeoff){takeoff+=rdt;docks.forEach((d,i)=>{const t=Math.max(0,takeoff-.7-i*.35),q=Math.min(5,t);d.g.position.set(d.x-q*q*.32,q*q*.62,d.z-q*.9);d.g.rotation.z=Math.min(.3,t*.25);d.g.rotation.y=Math.min(2.5,t*.95);if(t>0&&t<5&&Math.random()<.7){const s=puffs.length;puff(6.5+d.g.position.x-1,d.z+4,d.g.position.y+.2,[0xffe08a,0xffffff,0x9fd8ff][s%3],1,.22,true);}});}
  if(selBox.visible)selBox.material.opacity=.65+Math.sin(animT*5)*.3;
  ctl.update();ren.render(scene,cam);
}
/* miniaturi pentru paletă */
function thumbs(types){const out={},w=132,r=new T.WebGLRenderTarget(w,w,{encoding:T.sRGBEncoding}),s=new T.Scene();s.environment=scene.environment;s.add(new T.HemisphereLight(0xffffff,0x665544,.7));const l=new T.DirectionalLight(0xffeedd,1.6);l.position.set(2,4,3);s.add(l);const c=new T.PerspectiveCamera(28,1,.1,50);
  const size=ren.getSize(new T.Vector2()),pr=ren.getPixelRatio();const cv=document.createElement('canvas');cv.width=cv.height=w;const src=ren.domElement;
  ren.setPixelRatio(1);ren.setSize(w,w,false);const oc=ren.getClearAlpha();ren.setClearColor(0x000000,0);
  for(const t of types){const o=t==='belt'||t==='fast'?MODELS.belt(t==='fast',''):MODELS.make(t,t==='crane'?{ropes:2,reach:2}:{});if(o.userData.anim)o.userData.anim(null,0,0,1);s.add(o);const b=new T.Box3().setFromObject(o),m=b.getCenter(new T.Vector3()),d=b.getSize(new T.Vector3()).length();c.position.set(m.x+d*1.05,m.y+d*1.0,m.z+d*1.5);c.lookAt(m);ren.render(s,c);const g=cv.getContext('2d');g.clearRect(0,0,w,w);g.drawImage(src,0,0);out[t]=cv.toDataURL();s.remove(o);}
  ren.setPixelRatio(pr);ren.setSize(size.x,size.y,false);r.dispose();return out;}
return {init,loadLevel,sync,ghost,preview,select,pick,pickPart,project,reset,toDock,toBin,puff,win,heat,frame,thumbs,drawBoard,home,resize,ctl:()=>ctl,cam:()=>cam,grid:v=>grid.visible=v,info:()=>ren.info.render,mem:()=>JSON.stringify([ren.info.memory,ren.info.programs.length,ren.getContext().isContextLost()])};
})();
