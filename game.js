const IMG=new Image();IMG.src="map.png?v=8";const ATL=new Image();ATL.src="crew.png?v=8";const EXT=new Image();EXT.src="extra.png?v=8";const CI=[0,1,8,3,4,6,5,7,9,10],WLK=new Image(),DED=new Image(),FXI=new Image();WLK.src="assets/walk.png?v=8";DED.src="assets/dead.png?v=8";FXI.src="assets/fx.png?v=8";let Z=+localStorage.z||2.6;
const $=id=>document.getElementById(id),cv=$('c'),ctx=cv.getContext('2d');
const COLORS=['#c51111','#132ed2','#50ef39','#f5f557','#ef7d0e','#6b2fbc','#ed54ba','#38fedc','#d6e0f0','#3f474e'];
let pv,vfx=null,fxs=[],seen=new Set(),pred=null,lt=performance.now(),av=+localStorage.av||0,keys={},disp={},parts=[],cfg={fx:true},T=0,cam={x:700,y:500},lastK='';
const stars=Array.from({length:120},()=>({x:Math.random(),y:Math.random(),z:Math.random()*2+.3}));
$('name').value=localStorage.name||'';


const prof=()=>{const n=$('name').value.trim()||'Player';localStorage.name=n;return{name:n,av,pid:MP.pid}};
$('create').onclick=()=>MP.emit('create',prof());$('quick').onclick=()=>MP.emit('quick',prof());
$('join').onclick=()=>MP.emit('join',{...prof(),code:$('code').value.toUpperCase()});
$('start').onclick=()=>MP.emit('start');
const modal=h=>{$('modal').innerHTML=h+'<button onclick="$(\'modal\').classList.add(\'hide\')">Close</button>';$('modal').classList.remove('hide')};
$('how').onclick=()=>modal('<h2>How to play</h2><p>WASD/Arrows move · E use · Q kill · R report · V vent.<br>Crewmates finish tasks (yellow !) or vote out every impostor.<br>Impostors kill, vent, sabotage and fake tasks until they equal the crew.<br>Fix sabotage at the flashing red spot. Ghosts can still do tasks.</p>');
$('set').onclick=()=>modal('<h2>Settings</h2><label>Zoom <input type=range min=1.5 max=3.5 step=.1 value="'+Z+'" oninput="Z=+this.value;localStorage.z=Z"></label><button onclick="document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()">Toggle fullscreen</button><label><input type=checkbox checked onchange="cfg.fx=this.checked"> Particle effects</label><small>Audio is not included in this build.</small>');
$('bS').onclick=()=>modal('<h2>Sabotage</h2>'+['lights','reactor','o2'].map(t=>`<button onclick="MP.emit('sab','${t}');$('modal').classList.add('hide')">${t.toUpperCase()}</button>`).join(''));
$('bK').onclick=()=>MP.emit('kill');$('bR').onclick=()=>MP.emit('report');$('bV').onclick=()=>MP.emit('vent');$('bU').onclick=()=>use();
onkeydown=e=>{if(e.target.tagName=='INPUT')return;const k=e.key.toLowerCase();keys[k]=1;if(!MP.st)return;if(k=='e')use();if(k=='m')$('mm').classList.toggle('hide');if(k=='q')MP.emit('kill');if(k=='r')MP.emit('report');if(k=='v')MP.emit('vent')};onkeyup=e=>keys[e.key.toLowerCase()]=0;
setInterval(()=>{const S=MP.st;if(!S||(S.phase!='play'&&S.phase!='lobby'))return;
  {const b=!$('task').classList.contains('hide');MP.emit('input',b?{x:0,y:0}:{x:(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),y:(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)})}},50);
const me=()=>MP.st&&MP.st.players.find(p=>p.id==MP.st.you.id);
function near(){const S=MP.st,m=me(),o={};if(!m)return o;const d=a=>Math.hypot(a.x-m.x,a.y-m.y);
  o.task=M.tasks.find(t=>S.you.tasks.includes(t.id)&&!S.you.done.includes(t.id)&&d(t)<60);
  o.fix=S.sab&&d(M.fix[S.sab.type])<60;o.btn=d(M.button)<60;o.body=S.bodies.find(b=>d(b)<75);o.vent=M.vents.some(v=>d(v)<45);
  o.tgt=S.players.some(p=>p.alive&&!p.imp&&p.id!=m.id&&d(p)<=55);return o}
function use(){const S=MP.st;if(!S||S.phase!='play')return;if(S.you.vent)return MP.emit('use');const n=near();
  if(n.task&&S.you.alive+1)Tasks.open(n.task.t,()=>MP.emit('taskDone',n.task.id));else if(n.fix)MP.emit('fix');else if(n.btn)MP.emit('button')}
window.on_eject=d=>{const m=$('msg');m.innerHTML=`<h2>${d.none?'No one was ejected.':d.name+(d.imp?' was an Impostor.':' was not an Impostor.')}</h2>`;m.classList.remove('hide');setTimeout(()=>{if(!m.dataset.over)m.classList.add('hide')},4500)};
window.on_meeting=d=>{$('task').classList.add('hide');$('modal').classList.add('hide');const m=$('msg');m.innerHTML=`<h2>${d.body?'BODY REPORTED':'EMERGENCY MEETING'}</h2>by ${d.by}`;m.classList.remove('hide');setTimeout(()=>m.classList.add('hide'),1800)};
let prevPh='';window.onState=S=>{const ph=S.phase,y=S.you,imp=y.role=='imp';if(ph=='play'&&prevPh=='lobby'){const m=$('msg');m.innerHTML=`<h1 style="color:${imp?'#f44':'#7cf'}">${imp?'IMPOSTOR':'CREWMATE'}</h1>${imp?'Eliminate the crew without being caught':'Finish tasks and vote out the impostors'}`;m.classList.remove('hide');setTimeout(()=>m.classList.add('hide'),3000)}prevPh=ph;$('custom').classList.add('hide');$('menu').classList.add('hide');
  $('lobby').classList.toggle('hide',ph!='lobby');$('hud').classList.toggle('hide',ph=='lobby'||ph=='over'&&0);$('meet').classList.toggle('hide',ph!='meeting');
  if(ph=='lobby'){$('rc').textContent=S.code;$('pl').innerHTML=S.players.map(p=>`<div>${thumb(p.av,.4)} ${p.name}${p.id==S.host?' 👑':''}${p.on?'':' (offline)'}</div>`).join('');
    $('cnt').textContent=S.players.length+' / 15 players';$('start').style.display=y.id==S.host?'':'none';$('start').disabled=S.players.length<4}
  if(ph=='over'){const m=$('msg'),w=S.result.win;m.dataset.over=1;m.innerHTML=`<h1>${w=='imp'?'IMPOSTORS WIN':'CREWMATES WIN'}</h1>Impostors: ${S.result.imps.join(', ')}${y.id==S.host?'<button onclick="MP.emit(\'again\')">Back to lobby</button>':''}`;m.classList.remove('hide')}
  else if($('msg').dataset.over){$('msg').dataset.over='';$('msg').classList.add('hide')}
  $('prog').style.width=S.prog*100+'%';$('role').innerHTML=imp?'<span style="color:#f44">IMPOSTOR</span>':'<span style="color:#7cf">CREWMATE</span>'+(y.alive?'':' (ghost)');
  $('tl').innerHTML=(imp?'Fake tasks:<br>':'Tasks:<br>')+y.tasks.map(id=>{const t=M.tasks.find(t=>t.id==id),r=M.rooms.find(r=>t.x>=r.x&&t.x<=r.x+r.w&&t.y>=r.y&&t.y<=r.y+r.h);return`${y.done.includes(id)?'✅':'⬜'} ${r.n}: ${t.n}`}).join('<br>');
  $('alert').textContent=S.sab?'⚠ '+S.sab.type.toUpperCase()+(S.sab.left?' '+Math.ceil(S.sab.left/1000)+'s':''):'';
  const n=near();['bK','bV','bS'].forEach(b=>$(b).style.display=imp?'':'none');
  $('bK').disabled=!(y.alive&&n.tgt&&!y.kcd&&ph=='play');$('bK').innerHTML=y.kcd?Math.ceil(y.kcd/1000)+'s':'';
  $('bR').disabled=!(n.body&&y.alive);$('bV').disabled=!(y.vent||n.vent);$('bS').disabled=!!S.sab||!y.alive;$('bU').disabled=!(y.vent||n.task||n.fix||(n.btn&&y.alive&&!S.sab));
  if(ph=='meeting'){const k=JSON.stringify([S.meet.votes,y.vote,S.players.map(p=>p.alive)]);if(k!=lastK){lastK=k;
    $('meet').innerHTML='<h2>Who is the Impostor? <span id=mt></span></h2>'+S.players.map(p=>`<button data-v="${p.id}" ${!y.alive||!p.alive||y.vote?'disabled':''} >${thumb(p.av,.4)} ${p.alive?'':'💀 '}${p.name}${S.meet.votes.includes(p.id)?' ✔ voted':''}${p.imp?' 🔪':''}</button>`).join('')+`<button data-v=skip ${y.vote||!y.alive?'disabled':''}>Skip Vote</button>`;
    $('meet').onclick=e=>{const v=e.target.dataset.v;if(v)MP.emit('vote',v)}}
    $('mt').textContent=Math.ceil(S.meet.left/1000)+'s'}}
const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)};
function crew(x,y,av,fx,gh,name,walk){const c=SPR.cw,h=SPR.ch,k=.3,ci=CI[av%10],wf=walk&&!gh&&av<10;ctx.save();ctx.translate(x,y+8);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(0,-1,6,2.5,0,0,7);ctx.fill();
  if(name){ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.fillStyle='#fff';ctx.strokeText(name,0,-h*k-4);ctx.fillText(name,0,-h*k-4)}
  if(!wf){ctx.rotate(walk?Math.sin(T*14)*.07:0);ctx.translate(0,walk?-Math.abs(Math.sin(T*14))*2:Math.sin(T*3)*.4)}
  ctx.scale(fx?-1:1,1);ctx.globalAlpha=gh?.75:1;
  if(gh){const d=SPR.dd;ctx.drawImage(DED,ci*d.cw,d.ch,d.cw,d.ch,-d.cw*k/2,-d.ch*k,d.cw*k,d.ch*k)}
  else if(wf){const w=SPR.wk,f=(T*9|0)%4;ctx.drawImage(WLK,f*w.cw,ci*w.ch,w.cw,w.ch,-w.cw*w.k/2,-w.ch*w.k,w.cw*w.k,w.ch*w.k)}
  else ctx.drawImage(ATL,(av%10)*c,(av/10|0)*h,c,h,-c*k/2,-h*k,c*k,h*k);ctx.restore()}
function world(S,m){
  ctx.imageSmoothingEnabled=false;ctx.drawImage(IMG,0,0,M.w,M.h);
  S.you.tasks.forEach(id=>{if(S.you.done.includes(id))return;const t=M.tasks.find(t=>t.id==id);ctx.fillStyle='#fd0';ctx.font='bold 22px sans-serif';ctx.fillText('!',t.x,t.y-16+Math.sin(T*5)*3)});
  if(S.sab){const f=M.fix[S.sab.type];ctx.fillStyle=Math.sin(T*10)>0?'#f22':'#800';ctx.beginPath();ctx.arc(f.x,f.y,14,0,7);ctx.fill()}
  const fv=SPR.fx.v,fk=SPR.fx.k,vs=.2;M.vents.forEach(v=>{const r=fv[0];ctx.drawImage(FXI,r.x,r.y,r.w,r.h,v.x-r.w*vs/2,v.y-r.h*vs/2,r.w*vs,r.h*vs)});
  S.bodies.forEach(b=>{const d=SPR.dd,k=.3;if(!seen.has(b.id)){seen.add(b.id);fxs.push({x:b.x,y:b.y,t:T})}ctx.drawImage(DED,CI[b.av%10]*d.cw,0,d.cw,d.ch,b.x-d.cw*k/2,b.y+8-d.ch*k,d.cw*k,d.ch*k)});
  fxs=fxs.filter(f=>T-f.t<.5);fxs.forEach(f=>{const r=fk[Math.min(3,(T-f.t)/.12|0)],s=.3;ctx.globalAlpha=Math.max(0,1-(T-f.t)*1.4);ctx.drawImage(FXI,r.x,r.y,r.w,r.h,f.x-r.w*s/2,f.y-r.h*s/2-4,r.w*s,r.h*s);ctx.globalAlpha=1});
  if(m){if(pv===undefined)pv=S.you.vent;if(pv!=S.you.vent){const q=disp[m.id]||m;vfx={x:q.x,y:q.y+6,t:T,seq:S.you.vent?[1,2,3]:[3,2,1,0]};pv=S.you.vent}}
  if(vfx&&T-vfx.t<vfx.seq.length*.12){const r=fv[vfx.seq[(T-vfx.t)/.12|0]];ctx.drawImage(FXI,r.x,r.y,r.w,r.h,vfx.x-r.w*vs/2,vfx.y-r.h*vs,r.w*vs,r.h*vs)}
  [...S.players].sort((a,b)=>a.y-b.y).forEach(p=>{const q=disp[p.id]||(disp[p.id]={x:p.x,y:p.y});let dx,w;if(p.id==S.you.id&&pred){dx=pred.x-q.x;w=Math.hypot(dx,pred.y-q.y)>.3;q.x=pred.x;q.y=pred.y}else{dx=p.x-q.x;w=Math.hypot(dx,p.y-q.y)>1;q.x+=dx*.3;q.y+=(p.y-q.y)*.3}if(dx)q.fx=dx<0;
    if(w&&cfg.fx&&Math.random()<.3)parts.push({x:q.x,y:q.y+18,vx:Math.random()-.5,vy:-Math.random(),l:1});
    if(!p.vent)crew(q.x,q.y,p.av,q.fx,!p.alive,p.name+(p.imp?' 🔪':''),w)});
  parts=parts.filter(o=>(o.l-=.03)>0);parts.forEach(o=>{o.x+=o.vx;o.y+=o.vy;ctx.fillStyle=`rgba(200,210,255,${o.l*.5})`;ctx.beginPath();ctx.arc(o.x,o.y,3*o.l+1,0,7);ctx.fill()})}
function frame(){requestAnimationFrame(frame);T+=1/60;cv.width=innerWidth;cv.height=innerHeight;const W=cv.width,H=cv.height,S=MP.st,m=S&&me(),nt=performance.now();predict(S,m,Math.min(.05,(nt-lt)/1000));lt=nt;if(S&&m&&!$('mm').classList.contains('hide'))drawMM(S);
  ctx.fillStyle='#05060f';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';stars.forEach(s=>{const x=((s.x*W-T*12*s.z)%W+W)%W;ctx.globalAlpha=.4+.3*Math.sin(T*s.z*3);ctx.fillRect(x,s.y*H,s.z,s.z)});ctx.globalAlpha=1;
  if(!S||!m)return;const q=disp[m.id]||m;cam.x+=(q.x-cam.x)*.15;cam.y+=(q.y-cam.y)*.15;
  ctx.save();ctx.translate(W/2-cam.x*Z,H/2-cam.y*Z);ctx.scale(Z,Z);world(S,m);ctx.restore();
  if((S.phase=='play'||S.phase=='lobby'||S.phase=='eject')&&S.you.alive){const imp=S.you.role=='imp';vision(S,m,W,H,S.sab&&S.sab.type=='lights'&&!imp?80:210)}}
frame();

const thumb=(a,k)=>{const c=a%10,r=a/10|0,w=SPR.cw*k,h=SPR.ch*k;return`<i class=th style="width:${w}px;height:${h}px;background:url(crew.png?v=8) -${c*w}px -${r*h}px/${w*10}px ${h*6}px"></i>`};
function renderCustom(){const c=av%10,o=av/10|0;$('prev').innerHTML=thumb(av,2);$('me').innerHTML=thumb(av,1.2);
  $('cols').innerHTML=COLORS.map((h,i)=>`<b data-a="${o*10+i}" style="background:${h}" class="${i==c?'on':''}"></b>`).join('');
  $('outs').innerHTML=[0,1,2,3,4,5].map(r=>`<u data-a="${r*10+c}" class="${r==o?'on':''}">${thumb(r*10+c,.75)}</u>`).join('')}
$('custom').onclick=e=>{const a=e.target.closest('[data-a]');if(a){av=+a.dataset.a;localStorage.av=av;renderCustom()}};
$('cust').onclick=()=>{$('menu').classList.add('hide');$('custom').classList.remove('hide');renderCustom()};
$('csave').onclick=()=>{$('custom').classList.add('hide');$('menu').classList.remove('hide')};
renderCustom();

function predict(S,m,dt){if(!S||!m||(S.phase!='play'&&S.phase!='lobby')||S.you.vent){pred=m?{x:m.x,y:m.y}:null;return}
  if(!pred)pred={x:m.x,y:m.y};const b=!$('task').classList.contains('hide'),ix=b?0:(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),iy=b?0:(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),l=Math.hypot(ix,iy)||1,sp=120*dt;
  const ok=S.you.alive?M.walkable:(x,y)=>x>6&&y>6&&x<M.w-6&&y<M.h-6,nx=pred.x+ix/l*sp,ny=pred.y+iy/l*sp;if(ok(nx,pred.y))pred.x=nx;if(ok(pred.x,ny))pred.y=ny;
  const dx=m.x-pred.x,dy=m.y-pred.y,e=Math.hypot(dx,dy),mv=ix||iy;if(e>70){pred.x=m.x;pred.y=m.y}else{const gn=!mv?.2:e>25?.04:0;pred.x+=dx*gn;pred.y+=dy*gn}}
window.onPing=p=>{$('ping').textContent=p+' ms';$('ping').style.color=p<80?'#5f5':p<180?'#fd0':'#f55'};
$('bM').onclick=()=>$('mm').classList.toggle('hide');
function drawMM(S){const c=$('mmc'),x=c.getContext('2d');c.width=560;c.height=560*M.h/M.w;const k=c.width/M.w;x.drawImage(IMG,0,0,c.width,c.height);
  S.you.tasks.forEach(id=>{if(S.you.done.includes(id))return;const t=M.tasks.find(t=>t.id==id);x.fillStyle='#fd0';x.font='bold 18px sans-serif';x.fillText('!',t.x*k-3,t.y*k+6)});
  if(S.sab){const f=M.fix[S.sab.type];x.fillStyle='#f33';x.beginPath();x.arc(f.x*k,f.y*k,7,0,7);x.fill()}
  S.players.forEach(p=>{const q=disp[p.id]||p;x.fillStyle=COLORS[p.av%10];x.strokeStyle='#000';x.lineWidth=2;x.beginPath();x.arc(q.x*k,q.y*k,p.id==S.you.id?7:5,0,7);x.fill();x.stroke()})}

const fog=document.createElement('canvas'),fc=fog.getContext('2d'),FS=3;
function vision(S,m,W,H,R){const q=disp[m.id]||m,sx=W/2+(q.x-cam.x)*Z,sy=H/2+(q.y-cam.y)*Z,cx=q.x,cy=q.y+2,n=240,d=[];fog.width=Math.ceil(W/FS);fog.height=Math.ceil(H/FS);
  fc.setTransform(1/FS,0,0,1/FS,0,0);fc.globalCompositeOperation='source-over';fc.fillStyle='rgba(2,3,10,.97)';fc.fillRect(0,0,W,H);
  for(let i=0;i<n;i++){const a=i/n*6.2832,dx=Math.cos(a),dy=Math.sin(a);let t=4;while(t<R&&M.see(cx+dx*t,cy+dy*t))t+=4;
    if(t<R){let lo=t-4,hi=t;for(let k=0;k<4;k++){const mid=(lo+hi)/2;M.see(cx+dx*mid,cy+dy*mid)?lo=mid:hi=mid}t=lo+1}else t=R;d.push(t)}
  const pts=d.map((_,i)=>{const t=(d[(i+n-1)%n]+2*d[i]+d[(i+1)%n])/4,a=i/n*6.2832;return[sx+Math.cos(a)*t*Z,sy+Math.sin(a)*t*Z]});
  const g=fc.createRadialGradient(sx,sy,R*Z*.3,sx,sy,R*Z);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');
  fc.globalCompositeOperation='destination-out';fc.fillStyle=g;fc.beginPath();pts.forEach((p,i)=>i?fc.lineTo(p[0],p[1]):fc.moveTo(p[0],p[1]));fc.closePath();fc.fill();
  ctx.imageSmoothingEnabled=true;ctx.drawImage(fog,0,0,W,H)}
