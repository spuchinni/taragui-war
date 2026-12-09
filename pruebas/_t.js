const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader']}); const p=await b.newPage({viewport:{width:1280,height:720}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push('c:'+m.text().slice(0,200)); });
 await p.route(u=>!/^http:\/\/localhost[:/]/.test(u.href),r=>r.abort());
 await p.goto('http://localhost:8771/?lang=es'); await p.waitForFunction(()=>typeof state!=='undefined'&&(state==='intro'||state==='menu'),null,{timeout:90000});
 await p.evaluate(()=>{ if(state==='intro') introEnd(); }); await p.waitForFunction(()=>state==='menu');
 await p.evaluate(()=>{ PROG.train=0; PROG.owned.tam=1; PROG.unlocked.tam=1; window.lock=()=>{}; startDesafioTAM('plaza'); });
 await p.waitForTimeout(3000); await p.screenshot({path:'/tmp/pl-intro.png'});
 await p.evaluate(()=>document.getElementById('desGo').click());
 // recorrer el camino a 4,2 m/s
 const r=await p.evaluate(async()=>{ const P=tut.P; let s=0; const step=()=>new Promise(r=>setTimeout(r,50));
   const at=s=>{ let i=1; while(i<P.length-1&&P[i].s<s) i++; const a=P[i-1],b=P[i],k=(s-a.s)/((b.s-a.s)||1); return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,h:Math.atan2(b.x-a.x,b.z-a.z)}; };
   const t0=performance.now(); let shot=0; const RR=renderer.render; renderer.render=()=>{};
   while(s<P.len-.5&&tut.phase==='run'){ const dt=.05; s=Math.min(P.len,s+(s>P.len-20?1.5:20)); const a=at(s);
     player.pos.set(a.x,heightAt(a.x,a.z),a.z); player.heading=a.h; player.speed=s>P.len-20?2:4.2; player.root.position.copy(player.pos); player.root.rotation.y=a.h; camYaw=a.h;
     if(!shot&&s>560){ shot=1; window._shot=1; } await step(); }
   player.speed=0; for(let i=0;i<60&&tut.phase==='run';i++){ player.speed=0; await step(); } renderer.render=RR;
   return {s, len:P.len, sp:tut.sPl, tot:tut.totT, inT:tut.inT, phase:tut.phase, txt:document.getElementById('desBox').innerText.slice(0,200)}; });
 console.log(JSON.stringify(r));
 await p.screenshot({path:'/tmp/pl-end.png'});
 // vista del recorrido
 await p.evaluate(()=>{ document.getElementById('desBox').style.display='none'; state='play'; tut.phase='run'; player.pos.set(-200,heightAt(-200,0),0); player.heading=Math.PI/2; player.root.position.copy(player.pos); player.root.rotation.y=Math.PI/2; camYaw=Math.PI/2; tut.phase='x'; });
 await p.waitForTimeout(1500); await p.screenshot({path:'/tmp/pl-av.png'});
 await p.evaluate(()=>{ player.pos.set(-70,heightAt(-70,0),-10); player.heading=Math.PI/2; player.root.position.copy(player.pos); camYaw=Math.PI/2+.2; });
 await p.waitForTimeout(1500); await p.screenshot({path:'/tmp/pl-plaza.png'});
 console.log('errs',JSON.stringify(errs.slice(0,10))); await b.close(); })();
