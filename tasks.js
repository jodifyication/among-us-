const Tasks={
open(type,done){const el=document.getElementById('task');el.classList.remove('hide');
  const close=()=>{el.classList.add('hide');el.innerHTML=''},fin=()=>{close();done()};
  el.innerHTML=`<h3>${type.toUpperCase()}</h3><div id=tb></div><button id=tx>Close</button>`;el.querySelector('#tx').onclick=close;this[type](el.querySelector('#tb'),fin)},
wiring(b,fin){const c=['red','blue','gold','magenta'],r=[...c].sort(()=>Math.random()-.5);let sel=null,n=0;b.innerHTML='<div class=wr></div><div class=wr></div>';
  c.forEach(x=>{const e=document.createElement('button');e.style.background=x;e.onclick=()=>sel=x;b.children[0].append(e)});
  r.forEach(x=>{const e=document.createElement('button');e.style.background=x;e.onclick=()=>{if(sel==x&&!e.disabled){e.disabled=1;e.textContent='✔';if(++n==4)fin()}else sel=null};b.children[1].append(e)})},
card(b,fin){b.innerHTML='<p id=m>Drag the card across at a steady speed</p><div class=track><div class=card>CARD</div></div>';const cd=b.querySelector('.card'),m=b.querySelector('#m');let t0,x0,dn=0;
  cd.onpointerdown=e=>{cd.setPointerCapture(e.pointerId);t0=Date.now();x0=e.clientX;dn=1};
  cd.onpointermove=e=>{if(dn)cd.style.left=Math.max(0,Math.min(300,e.clientX-x0))+'px'};
  cd.onpointerup=()=>{dn=0;const dt=Date.now()-t0,ok=parseInt(cd.style.left)>=290;cd.style.left=0;if(!ok)m.textContent='Bad read, try again';else if(dt<400)m.textContent='Too fast';else if(dt>1200)m.textContent='Too slow';else fin()}},
upload(b,fin){this.xfer(b,fin,'Upload')},download(b,fin){this.xfer(b,fin,'Download')},
xfer(b,fin,t){b.innerHTML=`<button id=go>${t}</button><div class=bar><i></i></div>`;const bar=b.querySelector('i');
  b.querySelector('#go').onclick=function(){this.disabled=1;let p=0;const i=setInterval(()=>{if(!b.isConnected)return clearInterval(i);bar.style.width=(p+=2)+'%';if(p>=100){clearInterval(i);fin()}},60)}},
reactor(b,fin){const seq=Array.from({length:5},()=>Math.random()*9|0),cells=[];let i=0,show=1;b.innerHTML='<p id=m></p><div class=grid></div>';const m=b.querySelector('#m');
  for(let k=0;k<9;k++){const e=document.createElement('button');e.onclick=()=>{if(show)return;if(k==seq[i]){if(++i==5)fin()}else{i=0;m.textContent='Wrong! Watch again';play()}};b.querySelector('.grid').append(e);cells.push(e)}
  function play(){show=1;i=0;m.textContent='Watch…';seq.forEach((k,j)=>setTimeout(()=>{cells[k].classList.add('lit');setTimeout(()=>cells[k].classList.remove('lit'),400)},j*700+300));setTimeout(()=>{show=0;m.textContent='Repeat the pattern'},seq.length*700+300)}play()},
asteroids(b,fin){b.innerHTML='<canvas width=400 height=260></canvas>';const c=b.firstChild,x=c.getContext('2d');let n=0;
  const a=Array.from({length:8},()=>({x:Math.random()*400,y:Math.random()*260,vx:Math.random()*2-1,vy:Math.random()*2-1,r:18}));
  c.onclick=e=>{const r=c.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,i=a.findIndex(o=>Math.hypot(o.x-px,o.y-py)<o.r+4);if(i>=0){a.splice(i,1);if(++n==8)fin()}};
  (function f(){if(!b.isConnected)return;x.fillStyle='#000';x.fillRect(0,0,400,260);x.fillStyle='#999';a.forEach(o=>{o.x=(o.x+o.vx*2+400)%400;o.y=(o.y+o.vy*2+260)%260;x.beginPath();x.arc(o.x,o.y,o.r,0,7);x.fill()});requestAnimationFrame(f)})()},
book(b,fin){const P=['Log 1: The station hummed with a quiet that did not feel right. Someone had been in the vents again.','Log 2: Trust the tasks, not the smiles. If a crewmate never finishes anything, vote them out.'];let i=0;
  b.innerHTML='<p id=pg style="font-style:italic;max-width:320px"></p><button id=nx></button>';const pg=b.querySelector('#pg'),nx=b.querySelector('#nx');
  const show=()=>{pg.textContent=P[i];nx.disabled=1;nx.textContent='Reading... (page '+(i+1)+'/2)';setTimeout(()=>{nx.disabled=0;nx.textContent=i?'Finish':'Turn page'},2000)};
  nx.onclick=()=>{if(i)fin();else{i=1;show()}};show()},
scan(b,fin){this.xfer(b,fin,'Scan')},
sort(b,fin){let n=1;b.innerHTML='<p>Click the boxes 1 to 5 in order</p>';[1,2,3,4,5].sort(()=>Math.random()-.5).forEach(x=>{const e=document.createElement('button');e.textContent=x;e.onclick=()=>{if(x==n){e.disabled=1;if(++n>5)fin()}else{n=1;b.querySelectorAll('button').forEach(q=>q.disabled=0)}};b.append(e)})},
garbage(b,fin){b.innerHTML='<p>Pull the lever all the way down</p><input type=range min=0 max=100 value=0 style="width:260px">';const i=b.querySelector('input');
  i.oninput=()=>{if(+i.value>=99)fin()};i.onpointerup=()=>i.value=0},
fuel(b,fin){b.innerHTML='<button id=h>HOLD TO FUEL</button><div class=bar><i></i></div>';let p=0,t;const h=b.querySelector('#h'),bar=b.querySelector('i');
  h.onpointerdown=()=>{t=setInterval(()=>{bar.style.width=(p+=3)+'%';if(p>=100){clearInterval(t);fin()}},50)};
  h.onpointerup=h.onpointerleave=()=>{clearInterval(t);p=0;bar.style.width=0}}
};
