const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader']}); const p=await b.newPage({viewport:{width:1280,height:720}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error'&&!/Failed to load/.test(m.text())) errs.push('c:'+m.text().slice(0,200)); });
 await p.route(u=>!/^http:\/\/localhost[:/]/.test(u.href),r=>r.abort());
 await p.goto('http://localhost:8771/?lang=es'); await p.waitForFunction(()=>typeof state!=='undefined'&&(state==='intro'||state==='menu'),null,{timeout:90000});
 await p.evaluate(()=>{ if(state==='intro') introEnd(); }); await p.waitForFunction(()=>state==='menu');
 await p.evaluate(()=>{ PROG.train=0; PROG.owned.tam=1; PROG.unlocked.tam=1; window.lock=()=>{}; startDesafioTAM('timbu'); });
 await p.waitForTimeout(2500); await p.evaluate(()=>document.getElementById('desGo').click()); await p.waitForTimeout(1500);
 await p.screenshot({path:'/tmp/tb-start.png'});
 const go=async(x,z,h)=>p.evaluate(([x,z,h])=>{ player.pos.set(x,heightAt(x,z),z); player.heading=h; player.speed=0; player.root.position.copy(player.pos); player.root.rotation.y=h; camYaw=h; },[x,z,h]);
 await go(0,-82,0); await p.waitForTimeout(1500);
 console.log(await p.evaluate(()=>({st:tut.stage,n:tut.tg1&&tut.tg1.length, pos:tut.tg1&&tut.tg1.map(t=>[Math.round(t.pos.x),Math.round(t.pos.z)])})));
 await p.screenshot({path:'/tmp/tb-obj.png'});
 // disparo real al primer blanco: apuntar y tirar
 await p.evaluate(()=>{ tut.tg1.forEach(t=>{ if(!t.dead) destroy(t,player,false); }); });
 await p.waitForTimeout(800); console.log(await p.evaluate(()=>tut.stage));
 await go(-260,-210,0); await p.waitForTimeout(1500); await p.evaluate(()=>{tut.refuel=5.9;}); await p.waitForTimeout(1500); console.log('log',await p.evaluate(()=>[tut.stage,tut.refuel]));
 await go(-430,-30,0); await p.waitForTimeout(1500);
 console.log(await p.evaluate(()=>({st:tut.stage,tg:tut.tg3&&tut.tg3.map(t=>[Math.round(t.pos.x),Math.round(t.pos.z),Math.round(t.pos.distanceTo(player.pos))])})));
 await p.evaluate(()=>{ camYaw=Math.PI/2; }); await p.waitForTimeout(800); await p.screenshot({path:'/tmp/tb-lim.png'});
 // tiro parado: no vale
 const r1=await p.evaluate(()=>{ const t=tut.tg3[0], m=t.root.children.find(c=>c.isMesh)||t.root; hitTank(player,{object:{userData:{tank:t}},point:t.pos.clone()},new THREE.Vector3(1,0,0),500,'shell'); return t.dead; });

 const r2=await p.evaluate(()=>{ player.speed=4; player._mv=true; for(const t of tut.tg3) hitTank(player,{object:{userData:{tank:t}},point:t.pos.clone()},new THREE.Vector3(1,0,0),500,'shell'); return tut.tg3.every(t=>t.dead); });
 await p.waitForTimeout(800); console.log('parado',r1,'mov',r2, await p.evaluate(()=>[tut.phase,document.getElementById('desBox').innerText.slice(0,160)]));
 console.log('errs',JSON.stringify(errs.slice(0,10))); await b.close(); })();
