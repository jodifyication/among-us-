const express=require('express'),http=require('http'),{Server}=require('socket.io'),M=require('./map');
const path=require('path'),app=express();app.disable('x-powered-by');
const PUB=new Set(['index.html','style.css','game.js','multiplayer.js','tasks.js','sprites.js','map.js','map.png','crew.png','extra.png']);
app.use('/assets',express.static(path.join(__dirname,'assets'),{setHeaders:r=>r.setHeader('Cache-Control','no-cache')}));app.get('/healthz',(q,r)=>r.send('ok'));app.get('/',(q,r)=>r.sendFile(path.join(__dirname,'index.html')));
app.get('/:f',(q,r,n)=>PUB.has(q.params.f)?r.sendFile(path.join(__dirname,q.params.f),{cacheControl:false,headers:{'Cache-Control':'no-cache'}}):n());
const srv=http.createServer(app),io=new Server(srv,{cors:{origin:'*'},pingInterval:10000,pingTimeout:25000,transports:['websocket','polling'],perMessageDeflate:{threshold:256}});
const rooms={},COLORS=['#c51111','#132ed2','#117f2d','#ed54ba','#ef7d0e','#f6f658','#3f474e','#d6e0f0','#6b2fbc','#71491e','#38ffdd','#50ef39','#9b0c5a','#ff8a8a','#8ab4ff'];
const KR=55,KCD=25,SPD=6;
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),all=r=>Object.values(r.pl),clean=s=>String(s||'').replace(/[^\w ]/g,'').trim().slice(0,10);
const newCode=()=>{let c;do c=Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random()*24|0]).join('');while(rooms[c]);return c};
const mkRoom=pub=>{const code=newCode();return rooms[code]={code,pub,host:null,pl:{},phase:'lobby',bodies:[],sab:null,meet:null,total:0,done:0,result:null}};
function join(s,r,d){
  const name=clean(d.name)||'Player',pid=String(d.pid||'').slice(0,24);if(!pid)return;
  let p=r.pl[pid];
  if(p){p.sid=s.id;p.on=1}else{
    if(r.phase!='lobby')return s.emit('err','Game already started');
    if(all(r).length>=15)return s.emit('err','Room is full (15 max)');
    if(all(r).some(q=>q.name.toLowerCase()==name.toLowerCase()))return s.emit('err','That username is taken in this room');
    const used=all(r).map(q=>q.av%10),w=Math.max(0,Math.min(59,+d.av|0)),fc=[0,1,2,3,4,5,6,7,8,9].find(c=>!used.includes(c)),col=used.includes(w%10)&&fc!=null?fc:w%10,av=w-w%10+col;
    p=r.pl[pid]={id:pid,sid:s.id,name,av,x:M.spawn.x,y:M.spawn.y,inp:{x:0,y:0},alive:true,on:1,tasks:[],done:[],kcd:0,vent:-1,mt:0,vote:null,role:'crew'};
    if(!r.host)r.host=pid;
  }
  s.pid=pid;s.code=r.code;s.join(r.code);s.emit('joined',r.code);
}
const get=s=>{const r=rooms[s.code];return r&&r.pl[s.pid]?[r,r.pl[s.pid]]:[]};
function end(r,win){r.phase='over';r.sab=null;r.result={win,imps:all(r).filter(q=>q.role=='imp').map(q=>q.name)}}
function chk(r){if(r.phase!='play'&&r.phase!='meeting')return;const a=all(r).filter(q=>q.alive),i=a.filter(q=>q.role=='imp').length;
  if(!i)end(r,'crew');else if(i>=a.length-i)end(r,'imp');else if(r.done>=r.total)end(r,'crew')}
function meet(r,by,body){r.phase='meeting';r.bodies=[];r.sab=null;r.meet={end:Date.now()+45000};const ps=all(r);
  ps.forEach((q,i)=>{q.vote=null;q.vent=-1;q.inp={x:0,y:0};const a=i/ps.length*6.28;q.x=M.spawn.x+Math.cos(a)*70;q.y=M.spawn.y+Math.sin(a)*50});
  io.to(r.code).emit('meeting',{by:r.pl[by].name,body})}
function resolve(r){
  const t={};all(r).filter(q=>q.alive&&q.vote).forEach(q=>t[q.vote]=(t[q.vote]||0)+1);
  const e=Object.entries(t).filter(([k])=>k!='skip').sort((a,b)=>b[1]-a[1]);let out={none:1};
  if(e.length&&e[0][1]>(t.skip||0)&&!(e[1]&&e[1][1]==e[0][1])){const q=r.pl[e[0][0]];q.alive=false;out={name:q.name,imp:q.role=='imp'}}
  io.to(r.code).emit('eject',out);chk(r);
  if(r.phase=='meeting'){r.phase='eject';setTimeout(()=>{if(r.phase=='eject'){r.phase='play';all(r).forEach(q=>q.kcd=Date.now()+KCD*1000)}},5000)}}
function view(r,p){
  const imp=p.role=='imp',ghost=!p.alive,lit=!(r.sab&&r.sab.type=='lights'&&!imp),open=r.phase=='lobby'||r.phase=='meeting'||r.phase=='over';
  return{phase:r.phase,code:r.code,host:r.host,bodies:r.bodies.filter(b=>ghost||open||D(b,p)<(lit?240:100)),
    sab:r.sab&&{type:r.sab.type,left:r.sab.end?Math.max(0,r.sab.end-Date.now()):0},prog:r.total?r.done/r.total:0,result:r.result,
    meet:r.meet&&{left:Math.max(0,r.meet.end-Date.now()),votes:all(r).filter(q=>q.vote).map(q=>q.id)},
    you:{id:p.id,role:r.phase=='lobby'?null:p.role,alive:p.alive,tasks:p.tasks,done:p.done,kcd:Math.max(0,p.kcd-Date.now()),vote:p.vote,vent:p.vent>=0},
    players:all(r).filter(q=>q===p||open||ghost||(q.alive&&(q.vent<0||imp)&&D(q,p)<(lit?240:100))).map(q=>({id:q.id,name:q.name,av:q.av,x:Math.round(q.x),y:Math.round(q.y),alive:q.alive,vent:q.vent>=0,imp:(imp&&q.role=='imp')||(r.phase=='over'&&q.role=='imp'),on:q.on}))};
}
io.on('connection',s=>{
  let n=0,t0=Date.now();s.use((pk,next)=>{const t=Date.now();if(t-t0>1000){t0=t;n=0}if(++n<=80)next()});s.on('p',(t,cb)=>typeof cb=='function'&&cb());
  const mk=(d,pub)=>{const r=mkRoom(pub);join(s,r,d);if(!s.code)delete rooms[r.code]};
  s.on('create',d=>mk(d||{},false));
  s.on('quick',d=>{const r=Object.values(rooms).find(r=>r.pub&&r.phase=='lobby'&&all(r).length<15);r?join(s,r,d||{}):mk(d||{},true)});
  s.on('join',d=>{const r=rooms[String(d&&d.code||'').toUpperCase()];r?join(s,r,d):s.emit('err','Room not found')});
  s.on('start',()=>{const[r,p]=get(s);if(!r||p.id!=r.host||r.phase!='lobby')return;const ps=all(r),n=ps.length;if(n<4)return s.emit('err','Need at least 4 players');
    const ni=n<7?1:n<10?2:3;[...ps].sort(()=>Math.random()-.5).forEach((q,i)=>q.role=i<ni?'imp':'crew');
    ps.forEach((q,i)=>{const a=i/n*6.28;q.x=M.spawn.x+Math.cos(a)*60;q.y=M.spawn.y+Math.sin(a)*40;q.alive=true;q.vent=-1;q.done=[];q.mt=0;q.kcd=Date.now()+15000;q.inp={x:0,y:0};
      q.tasks=[...M.tasks].sort(()=>Math.random()-.5).slice(0,5).map(t=>t.id)});
    r.total=ps.filter(q=>q.role=='crew').length*5;r.done=0;r.bodies=[];r.sab=null;r.result=null;r.phase='play'});
  s.on('again',()=>{const[r,p]=get(s);if(r&&p.id==r.host&&r.phase=='over'){r.phase='lobby';r.result=null;r.bodies=[];all(r).forEach(q=>{q.alive=true;q.vent=-1;q.x=M.spawn.x;q.y=M.spawn.y})}});
  s.on('input',d=>{const[r,p]=get(s);if(!r||!d||(r.phase!='play'&&r.phase!='lobby'))return;let x=Math.sign(+d.x||0),y=Math.sign(+d.y||0);const l=Math.hypot(x,y)||1;p.inp={x:x/l,y:y/l}});
  s.on('kill',()=>{const[r,p]=get(s);if(!r||r.phase!='play'||p.role!='imp'||!p.alive||p.vent>=0||p.kcd>Date.now())return;
    const t=all(r).filter(q=>q.alive&&q.role!='imp'&&D(q,p)<=KR).sort((a,b)=>D(a,p)-D(b,p))[0];if(!t)return;
    t.alive=false;r.bodies.push({id:t.id,x:t.x,y:t.y,av:t.av});p.x=t.x;p.y=t.y;p.kcd=Date.now()+KCD*1000;chk(r)});
  s.on('vent',()=>{const[r,p]=get(s);if(!r||r.phase!='play'||p.role!='imp'||!p.alive)return;
    if(p.vent<0){const i=M.vents.findIndex(v=>D(v,p)<45);if(i>=0){p.vent=i;p.x=M.vents[i].x;p.y=M.vents[i].y}}
    else{p.vent=(p.vent+1)%M.vents.length;p.x=M.vents[p.vent].x;p.y=M.vents[p.vent].y}});
  s.on('sab',t=>{const[r,p]=get(s);if(!r||r.phase!='play'||p.role!='imp'||!p.alive||r.sab||!M.fix[t])return;r.sab={type:t,end:t=='lights'?0:Date.now()+30000}});
  s.on('use',()=>{const[r,p]=get(s);if(r&&p.vent>=0&&r.phase=='play')p.vent=-1});
  s.on('fix',()=>{const[r,p]=get(s);if(r&&r.phase=='play'&&p.alive&&r.sab&&D(p,M.fix[r.sab.type])<70)r.sab=null});
  s.on('taskDone',id=>{const[r,p]=get(s);const t=M.tasks.find(t=>t.id==id);
    if(!r||r.phase!='play'||!t||!p.tasks.includes(id)||p.done.includes(id)||D(p,t)>70)return;
    p.done.push(id);if(p.role=='crew'){r.done++;chk(r)}});
  s.on('report',()=>{const[r,p]=get(s);if(r&&r.phase=='play'&&p.alive&&p.vent<0&&r.bodies.some(b=>D(b,p)<80))meet(r,p.id,true)});
  s.on('button',()=>{const[r,p]=get(s);if(r&&r.phase=='play'&&p.alive&&!r.sab&&p.mt<1&&D(p,M.button)<75){p.mt++;meet(r,p.id,false)}});
  s.on('vote',v=>{const[r,p]=get(s);if(!r||r.phase!='meeting'||!p.alive||p.vote)return;if(v!='skip'&&!(r.pl[v]&&r.pl[v].alive))return;p.vote=v;
    if(all(r).filter(q=>q.alive&&q.on).every(q=>q.vote))resolve(r)});
  s.on('disconnect',()=>{const[r,p]=get(s);if(!r||p.sid!=s.id)return;p.on=0;p.inp={x:0,y:0};
    if(r.phase=='lobby')setTimeout(()=>{if(!p.on&&r.pl[p.id]){delete r.pl[p.id];if(r.host==p.id)r.host=Object.keys(r.pl)[0]||null;if(!r.host)delete rooms[r.code]}},10000)});
});
setInterval(()=>{const t=Date.now();for(const r of Object.values(rooms)){
  if(r.phase=='play'||r.phase=='lobby')for(const p of all(r)){if(p.vent>=0)continue;const nx=p.x+p.inp.x*SPD,ny=p.y+p.inp.y*SPD;const OK=p.alive?M.walkable:(x,y)=>x>6&&y>6&&x<M.w-6&&y<M.h-6;if(OK(nx,p.y))p.x=nx;if(OK(p.x,ny))p.y=ny}
  if(r.phase=='play'&&r.sab&&r.sab.end&&t>r.sab.end)end(r,'imp');
  if(r.phase=='meeting'&&t>r.meet.end)resolve(r);
  for(const p of all(r))if(p.on)io.to(p.sid).emit('state',view(r,p))}},50);
setInterval(()=>{const t=Date.now();for(const c in rooms){const r=rooms[c];if(all(r).some(p=>p.on))r.idle=t;else if(t-(r.idle||(r.idle=t))>300000)delete rooms[c]}},30000);
srv.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Space Deception build 8 on http://localhost:'+(process.env.PORT||3000)));
