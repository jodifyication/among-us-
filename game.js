const IMG=new Image();IMG.src="map.png";const ATL=new Image();ATL.src="crew.png";const EXT=new Image();EXT.src="extra.png";const Z=1.7;
const $=id=>document.getElementById(id),cv=$('c'),ctx=cv.getContext('2d');
const COLORS=['#c51111','#132ed2','#50ef39','#f5f557','#ef7d0e','#6b2fbc','#ed54ba','#38fedc','#d6e0f0','#3f474e'];
let av=+localStorage.av||0,keys={},disp={},parts=[],cfg={fx:true},T=0,cam={x:768,y:285},lastK='';
const stars=Array.from({length:120},()=>({x:Math.random(),y:Math.random(),z:Math.random()*2+.3}));
$('name').value=localStorage.name||'';


const prof=()=>{const n=$('name').value.trim()||'Player';localStorage.name=n;return{name:n,av,pid:MP.pid}};
$('create').onclick=()=>MP.emit('create',prof());$('quick').onclick=()=>MP.emit('quick',prof());
$('join').onclick=()=>MP.emit('join',{...prof(),code:$('code').value.toUpperCase()});
$('start').onclick=()=>MP.emit('start');
const modal=h=>{$('modal').innerHTML=h+'<button onclick="$(\'modal\').classList.add(\'hide\')">Close</button>';$('modal').classList.remove('hide')};
$('how').onclick=()=>modal('<h2>How to play</h2><p>WASD/Arrows move · E use · Q kill · R report · V vent.<br>Crewmates finish tasks (yellow !) or vote out every impostor.<br>Impostors kill, vent, sabotage and fake tasks until they equal the crew.<br>Fix sabotage at the flashing red spot. Ghosts can still do tasks.</p>');
$('set').onclick=()=>modal('<h2>Settings</h2><button onclick="document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()">Toggle fullscreen</button><label><input type=checkbox checked onchange="cfg.fx=this.checked"> Particle effects</label><small>Audio is not included in this build.</small>');
$('bS').onclick=()=>modal('<h2>Sabotage</h2>'+['lights','reactor','o2'].map(t=>`<button onclick="MP.emit('sab','${t}');$('modal').classList.add('hide')">${t.toUpperCase()}</button>`).join(''));
$('bK').onclick=()=>MP.emit('kill');$('bR').onclick=()=>MP.emit('report');$('bV').onclick=()=>MP.emit('vent');$('bU').onclick=()=>use();
onkeydown=e=>{if(e.target.tagName=='INPUT')return;const k=e.key.toLowerCase();keys[k]=1;if(!MP.st)return;if(k=='e')use();if(k=='q')MP.emit('kill');if(k=='r')MP.emit('report');if(k=='v')MP.emit('vent')};onkeyup=e=>keys[e.key.toLowerCase()]=0;
setInterval(()=>{const S=MP.st;if(!S||(S.phase!='play'&&S.phase!='lobby'))return;
  MP.emit('input',{x:(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),y:(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)})},50);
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
  $('bK').disabled=!(y.alive&&n.tgt&&!y.kcd&&ph=='play');$('bK').innerHTML=y.kcd?Math.ceil(y.kcd/1000)+'s':'KILL<br>Q';
  $('bR').disabled=!(n.body&&y.alive);$('bV').disabled=!(y.vent||n.vent);$('bS').disabled=!!S.sab||!y.alive;$('bU').disabled=!(y.vent||n.task||n.fix||(n.btn&&y.alive&&!S.sab));
  if(ph=='meeting'){const k=JSON.stringify([S.meet.votes,y.vote,S.players.map(p=>p.alive)]);if(k!=lastK){lastK=k;
    $('meet').innerHTML='<h2>Who is the Impostor? <span id=mt></span></h2>'+S.players.map(p=>`<button data-v="${p.id}" ${!y.alive||!p.alive||y.vote?'disabled':''} >${thumb(p.av,.4)} ${p.alive?'':'💀 '}${p.name}${S.meet.votes.includes(p.id)?' ✔ voted':''}${p.imp?' 🔪':''}</button>`).join('')+`<button data-v=skip ${y.vote||!y.alive?'disabled':''}>Skip Vote</button>`;
    $('meet').onclick=e=>{const v=e.target.dataset.v;if(v)MP.emit('vote',v)}}
    $('mt').textContent=Math.ceil(S.meet.left/1000)+'s'}}
const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)};
function crew(x,y,av,fx,gh,name,walk){const c=SPR.cw,h=SPR.ch,k=.3;ctx.save();ctx.translate(x,y+8);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(0,-1,6,2.5,0,0,7);ctx.fill();
  if(name){ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.fillStyle='#fff';ctx.strokeText(name,0,-h*k-4);ctx.fillText(name,0,-h*k-4)}
  ctx.rotate(walk?Math.sin(T*14)*.07:0);ctx.translate(0,walk?-Math.abs(Math.sin(T*14))*2:Math.sin(T*3)*.4);ctx.scale(fx?-1:1,1);ctx.globalAlpha=gh?.7:1;
  if(gh)ctx.drawImage(EXT,SPR.g.x,SPR.g.y,SPR.g.w,SPR.g.h,-SPR.g.w*k/2,-SPR.g.h*k,SPR.g.w*k,SPR.g.h*k);else ctx.drawImage(ATL,(av%10)*c,(av/10|0)*h,c,h,-c*k/2,-h*k,c*k,h*k);ctx.restore()}
function world(S,m){
  ctx.imageSmoothingEnabled=false;ctx.drawImage(IMG,0,0,M.w,M.h);
  S.you.tasks.forEach(id=>{if(S.you.done.includes(id))return;const t=M.tasks.find(t=>t.id==id);ctx.fillStyle='#fd0';ctx.font='bold 22px sans-serif';ctx.fillText('!',t.x,t.y-16+Math.sin(T*5)*3)});
  if(S.sab){const f=M.fix[S.sab.type];ctx.fillStyle=Math.sin(T*10)>0?'#f22':'#800';ctx.beginPath();ctx.arc(f.x,f.y,14,0,7);ctx.fill()}
  S.bodies.forEach(b=>{const k=.3,c=SPR.cw,h=SPR.ch;ctx.save();ctx.translate(b.x,b.y+6);ctx.drawImage(EXT,SPR.s.x,SPR.s.y,SPR.s.w,SPR.s.h,-SPR.s.w*.2,-SPR.s.h*.2,SPR.s.w*.4,SPR.s.h*.4);ctx.rotate(1.5);ctx.drawImage(ATL,(b.av%10)*c,(b.av/10|0)*h,c,h,-c*k/2,-h*k/2,c*k,h*k);ctx.restore()});
  [...S.players].sort((a,b)=>a.y-b.y).forEach(p=>{const q=disp[p.id]||(disp[p.id]={x:p.x,y:p.y});const dx=p.x-q.x,w=Math.hypot(dx,p.y-q.y)>1;q.x+=dx*.35;q.y+=(p.y-q.y)*.35;if(dx)q.fx=dx<0;
    if(w&&cfg.fx&&Math.random()<.3)parts.push({x:q.x,y:q.y+18,vx:Math.random()-.5,vy:-Math.random(),l:1});
    if(!p.vent)crew(q.x,q.y,p.av,q.fx,!p.alive,p.name+(p.imp?' 🔪':''),w)});
  parts=parts.filter(o=>(o.l-=.03)>0);parts.forEach(o=>{o.x+=o.vx;o.y+=o.vy;ctx.fillStyle=`rgba(200,210,255,${o.l*.5})`;ctx.beginPath();ctx.arc(o.x,o.y,3*o.l+1,0,7);ctx.fill()})}
function frame(){requestAnimationFrame(frame);T+=1/60;cv.width=innerWidth;cv.height=innerHeight;const W=cv.width,H=cv.height,S=MP.st,m=S&&me();
  ctx.fillStyle='#05060f';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';stars.forEach(s=>{const x=((s.x*W-T*12*s.z)%W+W)%W;ctx.globalAlpha=.4+.3*Math.sin(T*s.z*3);ctx.fillRect(x,s.y*H,s.z,s.z)});ctx.globalAlpha=1;
  if(!S||!m)return;const q=disp[m.id]||m;cam.x+=(q.x-cam.x)*.15;cam.y+=(q.y-cam.y)*.15;
  ctx.save();ctx.translate(W/2-cam.x*Z,H/2-cam.y*Z);ctx.scale(Z,Z);world(S,m);ctx.restore();
  if(S.phase=='play'&&S.you.alive){const imp=S.you.role=='imp',r=S.sab&&S.sab.type=='lights'&&!imp?130*Z:330*Z,g=ctx.createRadialGradient(W/2,H/2,r*.3,W/2,H/2,r);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(2,3,10,.96)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(2,3,10,.96)';
    ctx.fillRect(0,0,W,H/2-r);ctx.fillRect(0,H/2+r,W,H);ctx.fillRect(0,0,W/2-r,H);ctx.fillRect(W/2+r,0,W,H)}}
frame();

const thumb=(a,k)=>{const c=a%10,r=a/10|0,w=SPR.cw*k,h=SPR.ch*k;return`<i class=th style="width:${w}px;height:${h}px;background:url(crew.png) -${c*w}px -${r*h}px/${w*10}px ${h*6}px"></i>`};
function renderCustom(){const c=av%10,o=av/10|0;$('prev').innerHTML=thumb(av,2);$('me').innerHTML=thumb(av,1.2);
  $('cols').innerHTML=COLORS.map((h,i)=>`<b data-a="${o*10+i}" style="background:${h}" class="${i==c?'on':''}"></b>`).join('');
  $('outs').innerHTML=[0,1,2,3,4,5].map(r=>`<u data-a="${r*10+c}" class="${r==o?'on':''}">${thumb(r*10+c,.75)}</u>`).join('')}
$('custom').onclick=e=>{const a=e.target.closest('[data-a]');if(a){av=+a.dataset.a;localStorage.av=av;renderCustom()}};
$('cust').onclick=()=>{$('menu').classList.add('hide');$('custom').classList.remove('hide');renderCustom()};
$('csave').onclick=()=>{$('custom').classList.add('hide');$('menu').classList.remove('hide')};
renderCustom();
