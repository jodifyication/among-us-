const MP={s:io({transports:['websocket','polling'],reconnectionDelay:500}),st:null,pid:localStorage.pid||(localStorage.pid=Math.random().toString(36).slice(2)+Date.now().toString(36)),
  emit(e,d){this.s.emit(e,d)}};
MP.s.on('state',s=>{MP.st=s;window.onState&&onState(s)});
MP.s.on('joined',c=>sessionStorage.room=c);
MP.s.on('err',m=>{alert(m);if(!MP.st)sessionStorage.removeItem('room')});
MP.s.on('connect',()=>{const c=sessionStorage.room;if(c)MP.emit('join',{code:c,pid:MP.pid,name:localStorage.name||'Player'})}); // reconnect
setInterval(()=>{const t=Date.now();MP.s.emit('p',t,()=>{window.onPing&&onPing(Date.now()-t)})},2000);
['eject','meeting'].forEach(e=>MP.s.on(e,d=>window['on_'+e]&&window['on_'+e](d)));
