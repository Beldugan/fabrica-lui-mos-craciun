/* Simulatorul fabricii — fără grafică, determinist (pas fix 1/60 s). */
(function(root){
'use strict';
const DX=[1,0,-1,0], DY=[0,1,0,-1];
const key=(x,y)=>x+','+y;
const KIND={ball:1,teddy:2,train:4,robot:6,horse:12,house:18,body:3,wheels:1};
/* cost în monede, pw în sute de wați */
const PARTS={
  belt:{cost:1,pw:1}, fast:{cost:2,pw:3}, sensor:{cost:6,pw:2}, lever:{cost:3,pw:0}, split:{cost:4,pw:1},
  wrap:{cost:12,pw:15}, bow:{cost:8,pw:10}, paint:{cost:10,pw:15}, repair:{cost:12,pw:10}, asm:{cost:15,pw:20},
  arm:{cost:14,pw:20}, crane:{cost:16,pw:12}, bin:{cost:2,pw:0}
};
const DEFAULTS={
  sensor:{attr:'color',val:'red',yes:'L',no:'F'}, lever:{d:4,side:'R'}, split:{a:1,b:1,side:'R',mode:'strict'},
  wrap:{paper:'red'}, bow:{color:'gold'}, paint:{color:'red'}, arm:{reach:2}, crane:{ropes:1,reach:2}
};
const PROC={wrap:2.4,bow:1.6,paint:1.8,repair:2.6,asm:2,arm:1.3,sensor:.15,lever:.45,split:.1};
const MOTOR=60, ARM_MOMENT=12, G=10;
const turn=(dir,rel)=>rel==='L'?(dir+3)%4:rel==='R'?(dir+1)%4:dir;
function parseItem(s){const br=s.endsWith('!');if(br)s=s.slice(0,-1);const [kind,color]=s.split('/');
  return {kind,color:color||'white',mass:KIND[kind],broken:br,wrapped:false,bow:false,paper:null};}
function match(m,it){
  if(it.broken)return 'broken';
  if(m.kind&&m.kind!==it.kind)return 'kind';
  if(m.color&&m.color!==it.color)return 'color';
  if(m.max&&it.mass>m.max)return 'heavy';
  if(m.min&&it.mass<m.min)return 'light';
  if(m.wrapped&&!it.wrapped)return 'unwrapped';
  if(m.plain&&it.wrapped)return 'plain';
  if(m.paper&&m.paper!==it.paper)return 'paper';
  if(m.bow&&!it.bow)return 'nobow';
  return null;
}
function test(s,it){
  switch(s.attr){
    case 'color':return it.color===s.val; case 'kind':return it.kind===s.val;
    case 'mass':return it.mass>+s.val; case 'broken':return it.broken; case 'wrapped':return it.wrapped;
  } return false;
}
function cost(parts){return parts.reduce((s,p)=>s+PARTS[p.type].cost,0);}
function power(parts){return parts.reduce((s,p)=>s+PARTS[p.type].pw,0);}

class Sim{
  constructor(level,parts){
    this.level=level;this.t=0;this.penalty=0;this.tick=0;this.errors=0;this.delivered=0;this.events=[];this.nextId=1;this.items=new Map();
    this.cells=new Map();this.done=false;this.faultN=0;
    this.need=level.docks.reduce((s,d)=>s+d.need,0);
    for(const p of parts)this.cells.set(key(p.x,p.y),{p,type:p.type,x:p.x,y:p.y,dir:p.dir,set:Object.assign({},DEFAULTS[p.type],p.set),
      item:null,cool:0,busy:0,blocked:0,used:0,wait:{},last:-1,n:0,fault:null,why:null,stock:null,anim:0});
    this.docks=level.docks.map((d,i)=>({type:'dock',i,x:d.x,y:d.y,got:0,need:d.need,m:d.m,wait:{}}));
    for(const d of this.docks)this.cells.set(key(d.x,d.y),d);
    this.srcs=level.sources.map((s,i)=>({type:'src',i,x:s.x,y:s.y,dir:s.dir||0,seq:s.seq.map(parseItem),n:0,timer:.3,interval:s.interval,wait:{},item:null}));
    for(const s of this.srcs)this.cells.set(key(s.x,s.y),s);
    this.list=[...this.cells.values()];
    this.machines=this.list.filter(c=>c.p&&!['belt','fast','bin','lever'].includes(c.type));
  }
  at(x,y){return this.cells.get(key(x,y));}
  time(){return this.t+this.penalty;}
  /* poate celula c să primească? from = direcția în care se mișcă obiectul */
  accepts(c,it,mv){
    if(!c||c.type==='src')return false;
    if(c.type==='dock'||c.type==='bin')return true;
    const back=(c.dir+2)%4===mv; if(back)return false;            // ar intra prin ieșire
    if(c.item||c.cool>0)return false;
    if(c.type==='belt'||c.type==='fast'){
      const o=c.wait; 
      if(c.last===mv)for(const k in o)if(+k!==mv&&o[k]>=this.tick-2){o[mv]=this.tick;return false;}
      return true;
    }
    if(c.type==='asm'){ if(it.kind!=='body'&&it.kind!=='wheels')return false; return !(c.stock&&c.stock.kind===it.kind); }
    return mv===c.dir;                                              // mașinile primesc doar din spate
  }
  give(c,it,mv,mid){
    if(c.type==='dock'){this.deliver(c,it);return;}
    if(c.type==='bin'){const ok=it.broken;this.items.delete(it.id);if(!ok){this.errors++;}
      this.events.push({e:'bin',it,x:c.x,y:c.y,ok});return;}
    c.item=it;c.last=mv;it.x=c.x;it.y=c.y;it.from=mv;it.out=c.dir;it.p=mid?.5:0;it.proc=0;it.decided=false;it.arc=null;c.why=null;delete c.wait[mv];
  }
  deliver(d,it){
    const why=match(d.m,it);this.items.delete(it.id);
    if(why){this.errors++;this.events.push({e:'wrong',it,dock:d.i,why});}
    else{ if(d.got<d.need){d.got++;this.delivered++;} else {this.events.push({e:'extra',it,dock:d.i});}
      this.events.push({e:'ok',it,dock:d.i}); }
    if(!this.done&&this.docks.every(k=>k.got>=k.need)){this.done=true;this.events.push({e:'win'});}
  }
  step(dt){
    if(this.done)return; this.tick++;this.t+=dt;
    const L=this.level;
    if(L.faults&&this.faultN<L.faults.length&&this.t>=L.faults[this.faultN]){
      const c=this.machines.filter(m=>!m.fault&&m.used>0); this.faultN++;
      if(c.length){const m=c[(this.faultN*7+c.length)%c.length];m.fault=this.faultN;this.events.push({e:'fault',c:m});}
    }
    for(const s of this.srcs){
      s.timer-=dt;
      if(!s.item&&s.timer<=0){const it=Object.assign({},s.seq[s.n%s.seq.length]);s.n++;it.id=this.nextId++;it.x=s.x;it.y=s.y;it.p=0;it.from=s.dir;it.out=s.dir;
        s.item=it;s.timer=s.interval;this.items.set(it.id,it);}
      if(s.item){s.item.p=Math.min(1,s.item.p+dt*1.4);if(s.item.p>=1)this.push(s,s.item,s.dir,dt);}
    }
    for(const c of this.list){ if(!c.p)continue;
      if(c.cool>0)c.cool-=dt;
      if(c.fault){if(c.item)c.blocked+=dt;continue;}
      const it=c.item; if(!it)continue; c.used+=dt;
      const v=c.type==='fast'?2.2:1.2;
      if(it.p<.5){it.p=Math.min(.5,it.p+v*dt);continue;}
      if(!it.decided){ if(!this.process(c,it,dt)||c.item!==it)continue; it.decided=true; }
      if(it.p<1)it.p=Math.min(1,it.p+v*dt);
      if(it.p>=1)this.push(c,it,it.out,dt);
    }
  }
  push(c,it,dir,dt){
    const n=this.at(c.x+DX[dir],c.y+DY[dir]);
    if(this.accepts(n,it,dir)){c.item=null;this.give(n,it,dir);c.stuck=0;return true;}
    if(n&&n.wait)n.wait[dir]=this.tick;
    c.blocked=(c.blocked||0)+dt;c.stuck=(c.stuck||0)+dt;
    c.why=!n?'end':(n.type==='src'?'end':(n.p&&!['belt','fast','bin','asm'].includes(n.type)&&n.dir!==dir)?'side':(n.p&&(n.dir+2)%4===dir)?'face':(n.type==='asm'&&!['body','wheels'].includes(it.kind))?'notpart':'full');
    return false;
  }
  free(c,rel){const d=turn(c.dir,rel),n=this.at(c.x+DX[d],c.y+DY[d]);return n&&(n.type==='dock'||n.type==='bin'||(!n.item&&!(n.cool>0)));}
  process(c,it,dt){
    const s=c.set; let T=PROC[c.type]||0;
    switch(c.type){
      case 'belt':case 'fast':return true;
      case 'crane':case 'arm':{
        const reach=+s.reach||2;
        if(c.type==='arm'?it.mass*reach>ARM_MOMENT:it.mass*G/s.ropes>MOTOR){c.why='heavy';c.blocked+=dt;c.stuck=(c.stuck||0)+dt;return false;}
        if(c.type==='crane')T=1+.6*s.ropes;
        it.proc=Math.min(T,it.proc+dt);it.arc={q:it.proc/T,tx:c.x+DX[c.dir]*reach,ty:c.y+DY[c.dir]*reach,type:c.type};c.anim=it.arc.q;
        if(it.proc<T)return false;
        const n=this.at(it.arc.tx,it.arc.ty);
        if(!this.accepts(n,it,c.dir)){c.why=n?(n.p&&!['belt','fast','bin','asm'].includes(n.type)&&n.dir!==c.dir?'side':'full'):'land';if(n&&n.wait)n.wait[c.dir]=this.tick;c.blocked+=dt;c.stuck=(c.stuck||0)+dt;return false;}
        c.item=null;c.stuck=0;c.cool=T*.45;c.coolT=c.cool;this.give(n,it,c.dir,true);return true;
      }
      case 'asm':{
        if(!c.stock){c.stock=it;c.item=null;this.items.delete(it.id);this.events.push({e:'stock',c,it});return true;}
        it.proc+=dt;c.anim=it.proc/T;if(it.proc<T)return false;
        const o=c.stock,b=it.kind==='body'?it:o;c.stock=null;it.kind='train';it.mass=KIND.train;it.color=b.color;it.broken=it.broken||o.broken;it.out=c.dir;
        this.events.push({e:'made',c,it});return true;
      }
    }
    it.proc+=dt;c.anim=Math.min(1,it.proc/T);if(it.proc<T)return false;
    switch(c.type){
      case 'sensor':{const r=test(s,it);it.out=turn(c.dir,r?s.yes:s.no);c.lastRes=r;this.events.push({e:'sense',c,r});break;}
      case 'lever':{const h=it.mass*2>2*s.d;it.out=turn(c.dir,h?s.side:'F');c.lastRes=h;this.events.push({e:'sense',c,r:h});break;}
      case 'split':{const a=+s.a,b=+s.b;let f=(c.n%(a+b))<a;
        if(s.mode==='smart'){const rf=this.free(c,'F'),rs=this.free(c,s.side);if(!rf&&!rs)return false;if(f&&!rf)f=false;else if(!f&&!rs)f=true;}
        c.n++;it.out=turn(c.dir,f?'F':s.side);break;}
      case 'wrap':if(!it.wrapped){it.wrapped=true;it.paper=s.paper;}break;
      case 'bow':if(it.wrapped){it.bow=true;it.bowColor=s.color;}break;
      case 'paint':if(!it.wrapped)it.color=s.color;break;
      case 'repair':if(!it.wrapped)it.broken=false;break;
    }
    if(c.type!=='split'&&c.type!=='sensor')this.events.push({e:'proc',c,it});
    return true;
  }
}
/* desenează un traseu: path('belt',1,4,'EEESS') */
function expand(sol){const out=[];const D={E:0,S:1,W:2,N:3};
  for(const s of sol){ if(s[0]==='belt'||s[0]==='fast'){let [t,x,y,str]=s;for(const ch of str){out.push({type:t,x,y,dir:D[ch],set:{}});x+=DX[D[ch]];y+=DY[D[ch]];}}
    else out.push({type:s[0],x:s[1],y:s[2],dir:D[s[3]||'E'],set:Object.assign({},DEFAULTS[s[0]],s[4])}); }
  const m=new Map();for(const p of out)m.set(key(p.x,p.y),p);return [...m.values()];}
root.SIM={Sim,PARTS,DEFAULTS,PROC,KIND,DX,DY,MOTOR,ARM_MOMENT,G,key,turn,cost,power,expand,match,parseItem};
if(typeof module!=='undefined')module.exports=root.SIM;
})(typeof window!=='undefined'?window:globalThis);
