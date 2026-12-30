// Filma la intro (4.ª versión desde el 30/12/2026): filma las tomas de intro3-tomas.js (con las del galpón, gar:1) con el motor del juego (Chromium sin pantalla).
// Servir el repo en :8772 (PORT) y correr: node herramientas/cine/filmar3.js <preview|full> [toma ...]
// Salida: herramientas/cine/frames${V}/<toma>/NNNN.jpg (1920×1080: se achica al armar, así no hay serrucho) y sonido3.json.
const {chromium}=require('playwright'); const fs=require('fs'); const D=__dirname, V=process.env.V||'5';   // V=3 o 4: tomas de las versiones anteriores
const MODE=process.argv[2]||'preview', ONLY=process.argv.slice(3), FPS=30, SS=+(process.env.SS||1.5), W=1280*SS, H=720*SS;
const TOMAS=require(D+'/intro'+V+'-tomas.js').filter(T=>!ONLY.length||ONLY.includes(T.id));
const HELP=`
window.V3=(x,y,z)=>new THREE.Vector3(x,y,z); window.lerp=(a,b,u)=>a+(b-a)*u; window.ease=u=>u*u*(3-2*u);
window.ground=(x,z)=>heightAt(x,z); window.fov=f=>{ camera.fov=f; camera.updateProjectionMatrix(); };
window.rel=(t,x,y,z)=>{ const s=Math.sin(t.heading), c=Math.cos(t.heading); return V3(t.pos.x+x*c+z*s, t.pos.y+y, t.pos.z-x*s+z*c); };
// lugar abierto cerca de un punto (dz corre hacia el norte/sur; libre de edificios en 14 m)
window.spot=(i,dz=0,far,clr=14)=>{ const Z=zones[Math.min(i,zones.length-1)]; let best=null;
  for(let k=0;k<200&&!best;k++){ const r=k*1.5, a=k*2.4, x=Z.x+Math.cos(a)*r, z=Z.z+dz+Math.sin(a)*r; if(W.water!=null&&ground(x,z)<(W.water||0)+.3) continue;
    if(buildings.some(b=>b.hp>0&&Math.abs(b.x-x)<b.w/2+clr&&Math.abs(b.z-z)<b.d/2+clr)) continue; if(W.trench&&[[0,0],[6,0],[-6,0],[0,6],[0,-6]].some(([a,b])=>W.trench(x+a,z+b))) continue; if(far&&trees.some(tr=>!tr.fallen&&Math.hypot(tr.x-x,tr.z-z)<(far===true?16:far))) continue; best={x,z}; }
  return best||{x:Z.x,z:Z.z}; };
window.act=(k,team,x,z,h)=>{ const c=newCrew('',team,VEH[k].nation,false); c.out=true; crews.push(c); const t=spawnCrew(c,k,{label:'',x,z});
  t.pos.set(x,ground(x,z),z); t.heading=h; t.root.position.copy(t.pos); t.dummy=true; t.immuneT=0; t.cine={th:0,st:0}; t.gunPitch=0; t.turretYaw=0; t.turret.rotation.y=0; t.gunPivot.rotation.x=0; return t; };
window.shoot=t=>{ t.reloadT=0; t.ammo&&t.ammo.forEach&&0; try{ fireGun(t); }catch(e){ console.warn('shoot',e.message); } };
// saca las matas de pasto pegadas a la cámara (tapaban el tanque) en todo su recorrido
window.limpiaPasto=()=>{ const F=window.grassField; if(!F) return; for(const u of [0,.25,.5,.75,1]){ CAM_U=u; CAM(); const c=camera.position, r=window.PASTO_R||6.5; for(let x=c.x-r;x<=c.x+r;x+=F.CS) for(let z=c.z-r;z<=c.z+r;z+=F.CS) F.mask.set(Math.floor(x/F.CS)*100003+Math.floor(z/F.CS),0); } CAM_U=0; F.last.set(1e9,1e9); };
window.squad=(team,nat,x,z,gx,gz,n=6)=>{ const L=[]; for(let i=0;i<n;i++){ const P=makePerson(i===1?'at':'rifle',team,x+rand(-5,5),z+rand(-5,5)); P.goal={x:gx+rand(-4,4),z:gz+rand(-4,4)}; P.noEmb=now+99; L.push(P); } return L; };
// nuke: el B-29 entra por 'dir' y la bomba cae en p (como callNuke, sin costo ni regla de época)
window.nukeAt=(by,p,dir)=>{ const S=RULE().sup, o=S.nuke, foe=1-by.team, a=W.sp[foe], h=W.sp[by.team]; S.nuke=1; by.crew.sp=1e6;
  W.sp[foe]=[{x:p.x/.85,z:p.z/.85}]; W.sp[by.team]=[{x:p.x-dir.x*600,z:p.z-dir.z*600}]; nuke=null; try{ callNuke(by); } finally{ S.nuke=o; W.sp[foe]=a; W.sp[by.team]=h; }
  const F=nuke&&nuke.ferry; if(F&&nuke.plane){ nuke.t-=F.T; F.done=true; const g=nuke.plane.g; g.position.copy(F.start); g.rotation.set(0,0,0); g.lookAt(F.start.clone().add(nuke.plane.dir)); }   // sin el despegue del aeródromo: ya viene volando
  return nuke; };
window.bum=p=>{ try{ explode(p,'ground',1.3); try{ groundHit(p,{kind:'he',sc:1.6}); }catch(e){} for(let i=0;i<5;i++) puff(p.clone().add(V3(rand(-3,3),rand(.5,3),rand(-3,3))),0x6e5e48,rand(5,8),rand(1.5,2.5),1.6,.8); sfx('expl',p,1.2,{rate:rand(.8,1)}); if(typeof addCrater==='function') addCrater(p,3); }catch(e){ console.warn('boom',e.message); } };
`;
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
 const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error'||/shoot|boom|gar/.test(m.text())) errs.push(m.text()); });
 await p.addInitScript(()=>{ const D0=Date, off=D0.UTC(2026,8,10,15)-D0.now(); window.Date=class extends D0{ constructor(...a){ a.length?super(...a):super(D0.now()+off); } static now(){ return D0.now()+off; } }; try{ localStorage.setItem('tw_settings',JSON.stringify({gfx:'alta'})); }catch(e){} });
 await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 await p.goto(`http://localhost:${process.env.PORT||8772}/?lang=es&evento=1`,{waitUntil:'load',timeout:120000}); await p.waitForTimeout(4000);
 await p.evaluate(({RW,RH,HELP})=>{ eval(HELP); introEnd(); PROG.train=0; PROG.stats.battles=20; window.requestAnimationFrame=()=>0; initAudio();
  markZone=()=>{}; finish=()=>{}; banner=()=>{}; hitMsg=()=>{}; groundDecal=()=>{}; window._addCr=addCrater; addCrater=()=>{}; // los calcos de cráter salen como cuñas negras de costado con swiftshader
  if(typeof whistle==='function') whistle=()=>{};
  window.LOG=[]; window.REC=null; const sf=sfx; sfx=function(n,pos,v=1,o={}){ if(REC!=null){ const d=pos?pos.distanceTo(camera.position):0; LOG.push({t:REC,n,v:v*(o.near||!pos?1:Math.min(1,25/Math.max(25,d))),r:o.rate||1}); } return sf.apply(this,arguments); };
  const _dr=drive; drive=function(t,th,st,dt){ if(t.cine){ th=t.cine.th; st=t.cine.st; } return _dr.call(this,t,th,st,dt); };
  window.RENDER=renderer.render.bind(renderer); renderer.render=()=>{};
  window.CINE_OBJ=[]; window.setMap=(map,wx)=>{ CINE_OBJ.splice(0).forEach(o=>scene.remove(o)); startBattle(true,map);   // lo que agrega una toma a mano (el B-29 del puente) no se va con la partida: antes aparecía de lejos en las tomas de la bomba
    const g=document.getElementById('briefGo'); if(g) g.click(); for(const t of [...tanks]) removeTank(t);
    if(typeof infantry!=='undefined') for(const P of [...infantry]) try{ removeInf(P); }catch(e){}
    applyWeather(wx||'dia'); { const M=new Set(zones.map(Z=>Z.mat)); worldGroup.children.forEach(o=>{ if(M.has(o.material)||(o.geometry&&o.geometry.type==='CylinderGeometry'&&zones.some(Z=>Math.abs(o.position.x-Z.x)<.01&&Math.abs(o.position.z-Z.z)<.01))) o.visible=false; }); } aerial=false; window.CAM=null; spectatorCam=()=>{ if(CAM) CAM(); return true; };
    renderer.setPixelRatio(1); renderer.setSize(RW,RH,false); camera.aspect=16/9; camera.updateProjectionMatrix(); return builtKey; };
  window.PINT={ap:{b:0x30343a,n:0x30343a},apcbc:{b:0x30343a,n:0x23262b,k:0xd8d8d0},aphe:{b:0x30343a,n:0x23262b,k:0xc8402c},apds:{b:0x2c3036,n:0x15171a},apfsds:{b:0x8d959e,n:0x8d959e},heat:{b:0x2a2d31,n:0xb9bec4,k:0xe2b62c},hesh:{b:0x4f5a35,n:0x4f5a35,k:0x15171a},he:{b:0x56613a,n:0xb99a55,k:0xe2b62c}};
  window.shot=()=>{ CAM(); if(window.SC){ const s=renderer.shadowMap.enabled; renderer.shadowMap.enabled=true; RENDER(SC,CM); renderer.shadowMap.enabled=s; } else RENDER(scene,camera); return renderer.domElement.toDataURL('image/jpeg',.92); };
 },{RW:W,RH:H,HELP});
 const snd=[]; let cur=null;
 for(const T of TOMAS){
  const dur=T.ed[1]-T.ed[0], n=Math.round(dur*FPS)+1;
  // un mapa nuevo por toma: así cada una arranca limpia (sin humo, cráteres ni restos de la anterior)
  if(T.gar) await p.evaluate(({RW,RH})=>{ window.SC=null; for(const t of [...tanks]) removeTank(t); renderer.setPixelRatio(1); renderer.setSize(RW,RH,false); },{RW:W,RH:H}); else await p.evaluate(()=>{ window.SC=null; });
  const k=T.gar?'galpon':T.keep?cur:await p.evaluate(({m,w})=>setMap(m,w),{m:T.map,w:T.wx}); cur=T.map;   // keep: sigue la misma simulación de la toma anterior (la nuke)
  const ok=await p.evaluate(`(()=>{ window.ON_T=null; window.CAM_U=0; window.CAM_T=0; let r=false; try{ r=${T.setup.replace(/\bboom\(/g,'bum(')}; }catch(e){ console.warn('shoot setup',e.stack); } for(let i=0;i<(window.SC?0:window.WARM??20);i++){ window.REC=null; frame(1/30); } window.WARM=null; if(!window.SC&&CAM) limpiaPasto(); return r; })()`);
  if(!ok){ console.log('toma',T.id,'falló'); continue; }
  fs.rmSync(`${D}/frames${V}/${T.id}`,{recursive:true,force:true}); fs.mkdirSync(`${D}/frames${V}/${T.id}`,{recursive:true});
  const idx=process.env.CUAD?process.env.CUAD.split(',').map(Number):MODE==='preview'?[0,Math.floor(n/2),n-1]:null;   // CUAD=40,42 saca solo esos cuadros
  await p.evaluate(()=>{ LOG.length=0; });
  for(let f=0;f<n;f++){
   const tt=f/FPS;
   await p.evaluate(([u,tt])=>{ REC=tt; CAM_U=u; CAM_T=tt; if(window.ON_T) ON_T(tt); if(window.SC) hgRender(1/30); else frame(1/30); },[f/(n-1),tt]);
   if(process.env.DBG3){ const r=await p.evaluate(()=>{ CAM(); camera.updateMatrixWorld(); const out=[]; scene.traverse(o=>{ if(o.type!=='Group'||o.children.length<40) return; let v=true; for(let q=o;q;q=q.parent) if(!q.visible) v=false; if(!v) return; const w=new THREE.Vector3(); o.getWorldPosition(w); if(w.y<20) return; const s=w.clone().project(camera); if(Math.abs(s.x)<1.1&&Math.abs(s.y)<1.1&&s.z<1) out.push({n:o.children.length,y:w.y|0,d:w.distanceTo(camera.position)|0,sx:+s.x.toFixed(2),sy:+s.y.toFixed(2),np:!!(nuke&&nuke.plane&&nuke.plane.g===o),pre:!!o.userData._pre,par:o.parent&&o.parent.type}); }); return out; }); if(r.length) console.log(T.id,f,JSON.stringify(r)); }
   if(!idx||idx.includes(f)){ const d=await p.evaluate(()=>shot()); fs.writeFileSync(`${D}/frames${V}/${T.id}/${String(f).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64')); }
  }
  if(process.env.DBG2) console.log(T.id, await p.evaluate(()=>JSON.stringify(scene.children.filter(o=>o.position.y>50&&o.type==='Group').map(o=>({y:o.position.y|0,x:o.position.x|0,z:o.position.z|0,n:o.children.length,np:!!(nuke&&nuke.plane&&nuke.plane.g===o),pl:planes.some(P=>P.g===o)})))));
  if(process.env.DBG) console.log(await p.evaluate(()=>{ CAM(); camera.updateMatrixWorld(); const rc=new THREE.Raycaster(); rc.setFromCamera({x:.5,y:.5},camera); const h=rc.intersectObjects(scene.children,true).slice(0,3); return JSON.stringify({cam:camera.position,hits:h.map(x=>({d:x.distance.toFixed(1),t:x.object.type,g:x.object.geometry&&x.object.geometry.type,c:x.object.material&&x.object.material.color&&x.object.material.color.getHexString(),p:x.object.parent&&x.object.parent.type}))}); }));
  const L=await p.evaluate(()=>{ REC=null; return LOG.splice(0); }); snd.push({id:T.id,log:L});
  console.log('toma',T.id,k,n,'cuadros, sonidos',L.length);
 }
 if(MODE==='full'||process.env.SND){ const F=D+'/sonido'+V+'.json', old=fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):[]; const m=new Map(old.map(s=>[s.id,s])); snd.forEach(s=>m.set(s.id,s)); fs.writeFileSync(F,JSON.stringify([...m.values()])); }
 console.log(errs.slice(0,8).join('\n')||'sin errores'); await b.close();
})();
