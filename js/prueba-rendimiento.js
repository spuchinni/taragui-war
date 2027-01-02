/* ---------- Prueba de rendimiento con informe (29/12/2026, idea de Sebastián) ----------
   Ajustes → "Probar rendimiento" (o ?prueba=1): arma una escena (12 tanques en marcha y el tuyo) y la recorre con
   cámara propia en cada calidad: paisaje, tanques de cerca y combate (humo, explosiones y tiros); con la mejor calidad que aguantó, también la nuke.
   Desde el 2/1/2027 (pedido de Sebastián: "siempre sale la misma") cada corrida sortea mapa, lugar, tanques y tomas, y cada calidad tiene su toma; el informe dice
   el mapa. PRUEBA.correr({fija:1}) usa la de antes (Villers-Bocage, mismos tanques), para comparar dos equipos o dos versiones.
   En cada parte: primero se deja correr (cuadros por segundo de verdad, con el tope del monitor) y después se mide cada cuadro esperando a la placa
   (readPixels): eso da el tiempo real aunque el monitor esté fijo a 60, separado en procesador (js) y placa. Va de Baja a Ultra y corta si ya no llega.
   No da premios ni toca el progreso. El informe se copia, o se manda por el camino de "Dar opinión" solo si se toca el botón.
   También guarda el rendimiento de las últimas 5 batallas de verdad (tw2_rend) y lo suma al informe. PRUEBA.correr({calidades,ms}) desde la consola. */
(()=>{
  const EN=()=>window.LANG==='en', T=(a,b)=>EN()?b:a, esp=ms=>new Promise(r=>setTimeout(r,ms));
  const NOM={retro:['Retro','Retro'],baja:['Baja','Low'],media:['Media','Medium'],alta:['Alta','High'],ultra:['Ultra','Ultra']}, nom=q=>NOM[q][EN()?1:0];
  const PR=window.PRUEBA={on:false,info:null}, gl=renderer.getContext();
  const leer=k=>{ try{ return JSON.parse(localStorage.getItem(k)||'null'); }catch(e){ return null; } }, dejar=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
  const st=document.createElement('style'); st.textContent=`
    #prBar{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:70;display:none;background:rgba(18,20,24,.9);border:1px solid #ffd24a;border-radius:10px;padding:8px 18px;color:#fff;font:600 18px 'Saira Condensed',TWIco,system-ui,sans-serif;text-align:center}
    #prBar i{display:block;height:4px;margin-top:6px;background:#ffd24a;width:0;border-radius:2px} body.perf #cineSkip,body.perf #tutbox{display:none!important}
    #prBox{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.75);padding:12px}
    #prBox .card{width:min(680px,96vw);max-height:92vh;overflow:auto;background:rgba(18,20,24,.97);border:2px solid #ffd24a;border-radius:14px;padding:16px 20px;color:#fff;font:600 17px 'Saira Condensed',TWIco,system-ui,sans-serif}
    #prBox h2{margin:0 0 8px;font:800 28px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#ffd24a;text-align:center} #prBox p{margin:6px 0;color:#e4dcc8}
    #prBox table{width:100%;border-collapse:collapse;margin:8px 0} #prBox th,#prBox td{padding:4px 8px;text-align:right;border-bottom:1px solid #3a3c42} #prBox th:first-child,#prBox td:first-child{text-align:left} #prBox th{color:#cfc6b0;font-size:15px}
    #prBox pre{white-space:pre-wrap;user-select:text;background:#0e0f12;border:1px solid #444;border-radius:8px;padding:8px;font:12px/1.35 monospace;max-height:150px;overflow:auto;color:#cfc6b0}
    #prBox .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px} body.movil #prBox .card{zoom:.7}`; document.head.appendChild(st);
  const bar=document.createElement('div'), box=document.createElement('div'); bar.id='prBar'; box.id='prBox'; for(const x of [bar,box]){ x.setAttribute('data-notr',''); document.body.appendChild(x); }

  // ---- medición: envuelve el cuadro entero ----
  let M=null, ult=0; const px=new Uint8Array(4);
  { const _f=frame; frame=function(){ if(!PR.on) return _f.apply(this,arguments); if(PR.quieto) return; const ini=performance.now(), d=ini-ult; ult=ini; if(M&&!M.sync&&M.n>0&&d>(M.peor||0)){ M.peor=d; M.pjs=M.ujs||0; M.pen=ini-(M.ufin||ini); M.ppr=M.upr||0; } const pr0=renderer.info.programs.length; renderer.info.autoReset=false; renderer.info.reset();
      try{ return _f.apply(this,arguments); }finally{ renderer.info.autoReset=true; if(M){ const js=performance.now()-ini; M.ujs=js; M.ufin=ini+js; M.upr=renderer.info.programs.length-pr0; if(M.sync){ gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); M.tot.push(performance.now()-ini); M.js.push(js); } else if(M.n++) M.d.push(d); M.calls=renderer.info.render.calls; M.tris=renderer.info.render.triangles; } } }; }
  const med=a=>a.length?a.slice().sort((x,y)=>x-y)[a.length>>1]:0, prom=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
  const hasta=async(ms,min,max)=>{ const t=performance.now(); let n0=E.n; while(performance.now()-t<max&&(performance.now()-t<ms||E.n-n0<min)){ await esp(40); if(E.fin) throw E.fin; } };
  // el tiempo forzado (leer un píxel) en celulares sale inflado: si los cuadros reales fueron más, valen esos
  const puede=x=>Math.round(Math.max(1000/x.ms,x.fps));
  const E={n:0,fin:null,modo:'',c:null,rng:null};
  async function medir(ms){ E.n=0; await hasta(1300,8,9000);                                        // calienta: programas y texturas que se arman
    M={n:0,d:[],tot:[],js:[],sync:false}; await hasta(ms*.62,6,ms*3); M.sync=true; await hasta(ms*.38,5,ms*2); const m=M; M=null;
    const d=m.d.length?m.d:m.tot, peor=d.slice().sort((a,b)=>b-a).slice(0,Math.max(1,Math.ceil(d.length*.05)));
    return {fps:1000/prom(d),bajo:1000/prom(peor),ms:med(m.tot),js:med(m.js),calls:m.calls,tris:m.tris,peor:m.peor||0,pjs:m.pjs||0,ppr:m.ppr||0}; }
  // el cuadro más largo y cuánto de eso fue cálculo del juego: si el juego puso poco, lo frenó la placa o el navegador
  const tir=v=>v.peor>Math.max(70,v.ms*3)?` peor ${Math.round(v.peor)}ms (juego ${Math.round(v.pjs)}${v.ppr>0?', programas '+v.ppr:''})`:'';

  // ---- escena ----
  const azarTK=R=>{ const L=Object.keys(VEH).filter(k=>{ const V=VEH[k]; return V.era===3&&!V.static&&!V.support&&!V.special; }); for(let i=L.length-1;i>0;i--){ const j=(R()*(i+1))|0; [L[i],L[j]]=[L[j],L[i]]; } return L.slice(0,13); };
  const TK=['m4a1','panther','t34','pz4h','kv1','firefly','cromwell','tiger','pz3j','is2','m10','stug'];
  { const _u=updateAI; updateAI=function(t,dt){ if(PR.on){ t.target=null; t.infT=null; drive(t,.55,t._pv||.25,dt); aimAt(t,new THREE.Vector3(t.pos.x+Math.sin(now*.3+t.id)*90,t.pos.y+4,t.pos.z+Math.cos(now*.3+t.id)*90),dt); return; } return _u.apply(this,arguments); };
    const _t=updateTutorial; updateTutorial=function(dt){ if(!PR.on) return _t.apply(this,arguments); tickets[0]=tickets[1]=400; };
    const no=(f)=>function(){ if(PR.on) return; return f.apply(this,arguments); }; damage=no(damage); E.romper=destroy; destroy=no(destroy); if(typeof killInf==='function') killInf=no(killInf); if(typeof exposedKill==='function'){ const e=exposedKill; exposedKill=function(){ return PR.on?false:e.apply(this,arguments); }; } }
  // toma de cámara: gira alrededor del centro o sigue a un tanque, para un lado o el otro, más cerca o más lejos
  const FIJA={a:0,d:1,r:15,h:3.2,i:0,pr:190,ph:34,nu:0};
  function toma(){ if(E.fija){ E.v=FIJA; return; } const r=Math.random, k=r(); E.v={a:r()*6.283,d:r()<.5?-1:1,r:11+k*9,h:2.2+k*4,i:r()<.5?0:1+(r()*11|0),pr:130+r()*100,ph:18+r()*40,nu:r()*6.283}; }
  // que ningún edificio tape la toma: sube la cámara hasta ver por encima de los techos (sube=1) o la acerca al tanque
  const ry=new THREE.Ray(), q0=new THREE.Vector3(), o0=new THREE.Vector3();
  function tapado(o,p,aire){ const D=ry.origin.copy(o).distanceTo(p); ry.direction.copy(p).sub(o).normalize(); let L=D; for(const B of buildings) if(B.hp>0&&B.box&&!B.box.dead){ if(B.box.distanceToPoint(p)<aire) L=Math.min(L,D-.01); if(ry.intersectBox(B.box,q0)) L=Math.min(L,q0.distanceTo(o)); } return L<D?L:0; }
  function libre(cam,x,y,z,sube){ if(E.fija) return; const o=o0.set(x,y,z), p=cam.position; let L=tapado(o,p,sube?9:1); if(!L) return; if(!sube){ p.copy(o).addScaledVector(ry.direction,Math.max(5,L-1.2)); return; }
    for(let i=0;i<14&&L;i++){ p.y+=8; L=tapado(o,p,9); } }
  function armar(mapa){ const R=mulberry0(E.fija?2912:Math.random()*1e9|0); E.rng=R; if(!E.v) toma(); E.ef=0; battleBR=null; startBattle(false,mapa,null,true); battleBR=null; tut={perf:1,d:[],step:0,okT:0}; applyWeather('dia');
    infantry.slice().forEach(removeInf); tanks.slice().forEach(removeTank); crews=[playerCrew]; const nac=n=>['de','it','jp'].includes(n)?1:0;
    // lugar despejado cerca del centro, siempre el mismo
    let c={x:0,z:0}, best=-1; for(let i=0;i<60;i++){ const x=(R()-.5)*500, z=(R()-.5)*500; let m=1e9; for(const b of buildings) m=Math.min(m,Math.hypot(b.x-x,b.z-z)); for(const t of trees) m=Math.min(m,Math.hypot(t.x-x,t.z-z)*1.6); m=Math.min(m,70); if(m>best){ best=m; c={x,z}; } } E.c=c;
    const L=E.fija?TK.filter(k=>VEH[k]):azarTK(R), mio=E.fija?'m4a1':L.pop(); playerCrew.sp=400; playerCrew.lineup=[mio]; player=spawnCrew(playerCrew,mio,{label:'',x:c.x,z:c.z}); player.pos.x=c.x; player.pos.z=c.z;
    L.forEach((k,i)=>{ const a=i/L.length*6.283, r=i%2?26:44, w=newCrew('P'+i,nac(VEH[k].nation),VEH[k].nation,false); w.out=true; crews.push(w); const t=spawnCrew(w,k,{label:'',x:c.x+Math.cos(a)*r,z:c.z+Math.sin(a)*r}); t.pos.x=c.x+Math.cos(a)*r; t.pos.z=c.z+Math.sin(a)*r; t.heading=a; t.immuneT=0; t._pv=i%2?.35:-.35; });
    player.immuneT=0; camYaw=.6; camPitch=.1; camDist=14; state='play'; $('overlay').style.display='none'; document.body.classList.remove('deploy','menu','home'); document.body.classList.add('tut','perf');
    if(document.pointerLockElement) document.exitPointerLock(); let t0=now, ef=0; const P=new THREE.Vector3();
    APCINE.start({dur:1e6,title:'',upd:(k,t,cam)=>{ E.n++; const u=now-t0; cam.far=5000; cam.fov=55;
      const V=E.v; if(E.modo==='paisaje'){ const a=V.a+V.d*u*.12, x=c.x+Math.cos(a)*V.pr, z=c.z+Math.sin(a)*V.pr; cam.position.set(x,Math.max(heightAt(c.x,c.z),E.fija?-1e9:heightAt(x,z)-12)+V.ph,z); libre(cam,c.x,heightAt(c.x,c.z)+4,c.z,1); cam.lookAt(c.x,heightAt(c.x,c.z)+4,c.z); }
      else if(E.modo==='nuke'){ const s=Math.cos(V.nu), q=Math.sin(V.nu), x=c.x-60*s, z=c.z-60*q; cam.position.set(x,Math.max(heightAt(x,z),heightAt(c.x,c.z))+30,z); cam.lookAt(c.x+500*s,heightAt(c.x,c.z)+130,c.z+500*q); }
      else if(E.modo==='aire'||E.modo==='artilleria'){ const a=V.a+V.d*u*.2, x=c.x+Math.cos(a)*58, z=c.z+Math.sin(a)*58; cam.position.set(x,Math.max(heightAt(x,z),heightAt(c.x,c.z))+13,z); libre(cam,c.x,heightAt(c.x,c.z)+3,c.z,1); cam.lookAt(c.x,heightAt(c.x,c.z)+(E.modo==='aire'?14:3),c.z); }
      else { const a=V.a+V.d*u*.25, o=V.i&&tanks[V.i]?tanks[V.i].pos:c, x=o.x+Math.cos(a)*V.r, z=o.z+Math.sin(a)*V.r; cam.position.set(x,Math.max(heightAt(x,z),E.fija?-1e9:heightAt(o.x,o.z)-1)+V.h,z); libre(cam,o.x,heightAt(o.x,o.z)+2.2,o.z); cam.lookAt(o.x,heightAt(o.x,o.z)+1.4,o.z); }
      // escenas al azar: aviones que bombardean, artillería que cae seguido y tanques que se destruyen
      if(E.modo==='aire'&&now-E.ef>1.6&&planes.length<5){ E.ef=now; const L=tanks.filter(q=>q!==player), a=R()*6.283; if(L.length) airPass(L[(R()*L.length)|0],P.set(c.x+(R()-.5)*50,0,c.z+(R()-.5)*50).clone().setY(heightAt(P.x,P.z)),new THREE.Vector3(Math.cos(a),0,Math.sin(a))); }
      if(E.modo==='artilleria'&&now-E.ef>.28){ E.ef=now; const a=R()*6.283, r=14+R()*40, x=c.x+Math.cos(a)*r, z=c.z+Math.sin(a)*r; P.set(x,heightAt(x,z),z); blast(P.clone(),1.2); if(R()<.3) addCrater(P.clone(),2.3,.6); }
      if(E.modo==='destruccion'&&now-E.ef>.6){ E.ef=now; const q=tanks.find(t=>t!==player&&!t.dead); if(q) E.romper(q,null,R()<.5); }
      if(E.modo==='combate'||E.modo==='lluvia'||E.modo==='noche'){ const n=Math.min(6,((now-ef)/.05)|0); if(n>0){ ef=now; for(let i=0;i<n;i++){ const a=R()*6.283, r=12+R()*45, x=c.x+Math.cos(a)*r, z=c.z+Math.sin(a)*r; P.set(x,heightAt(x,z)+.6,z);
            puff(P,0x8a8780,5+R()*4,5,1.2,.6); if(R()<.07) blast(P.clone(),.5); if(R()<.05){ const L=tanks.filter(q=>q!==player); fireGun(L[(R()*L.length)|0]); } } } } }}); }

  function placa(){ let s=''; try{ const x=gl.getExtension('WEBGL_debug_renderer_info'); s=String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER)); }catch(e){} return s.replace(/^ANGLE \((.*)\)$/,'$1').slice(0,110); }
  const sinPlaca=s=>/swiftshader|llvmpipe|softpipe|basic render|software/i.test(s), naveg=()=>{ const u=navigator.userAgent, m=/(Edg|OPR|Firefox|Chrome|Version)\/(\d+)/.exec(u.replace(/Chrome(?=.*(Edg|OPR))/,'x'))||[]; return ({Edg:'Edge',OPR:'Opera',Version:'Safari'}[m[1]]||m[1]||'?')+' '+(m[2]||'')+' · '+(/Windows|Android|iPhone|Mac|Linux/.exec(u)||['?'])[0]; };
  // además de las tres fijas (sirven para comparar equipos), tres al azar en otro mapa: pedido de Sebastián, 30/12/2026
  const AZAR=[['aire','Bombardeo aéreo','Air strike'],['artilleria','Artillería pesada','Heavy artillery'],['destruccion','Tanques destruidos','Tanks destroyed'],['lluvia','Combate con lluvia','Combat in the rain'],['noche','Combate de noche','Night combat']], MAPAZ=['normandia','berlin','stalingrado','ardenas','cassino','prokhorovka','alamein','kasserine'];
  const ESC=[['paisaje','Paisaje','Landscape'],['tanques','Tanques','Tanks'],['combate','Combate','Combat']];
  // 30/12/2026: desglose. Con la escena quieta se dibuja el mismo cuadro sacando una cosa por vez; lo que baja es lo que cuesta en ESA placa (acá no hay una para medir)
  async function desglose(){ const R=[], T0=E.modo; E.modo='tanques'; await hasta(700,6,4000); PR.quieto=true; const cl=cullList.splice(0), ro=new Set(tanks.map(t=>t.root)), G={tanques:[],suelo:[],mapa:[],cielo:[]};
    try{ const w=(o,k)=>{ if(ro.has(o)) k='tanques'; else if(o===worldGroup) k='mapa'; if((o.isMesh||o.isPoints||o.isLine)&&o.visible){ const q=o===skyDome?'cielo':k==='mapa'&&!o.isInstancedMesh&&/^Plane/.test(o.geometry.type)&&o.material&&o.material.map?'suelo':k; if(q) G[q].push(o); } for(const c of o.children) if(c.visible) w(c,k); }; w(scene,'');
      const un=()=>{ const t=performance.now(); renderer.render(scene,camera); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); return performance.now()-t; };
      const mide=async(n,f=un)=>{ f(); f(); const a=[]; const t=performance.now(); while(a.length<5||(a.length<14&&performance.now()-t<450)) a.push(f()); R.push([n,med(a)]); await esp(10); if(E.fin) throw E.fin; };
      await mide('todo'); for(const k in G){ G[k].forEach(o=>o.visible=false); await mide('sin '+k); G[k].forEach(o=>o.visible=true); }
      const v=[].concat(...Object.values(G)); v.forEach(o=>o.visible=false); await mide('vacio'); v.forEach(o=>o.visible=true);
      const pr=renderer.getPixelRatio(); renderer.setPixelRatio(pr/2); await mide('media res'); renderer.setPixelRatio(pr);
      // bordes suavizados: la misma escena en una imagen aparte, con y sin
      if(renderer.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget){ const W=renderer.domElement.width, H=renderer.domElement.height; for(const [n,C] of [['con bordes',THREE.WebGLMultisampleRenderTarget],['sin bordes',THREE.WebGLRenderTarget]]){ const t=new C(W,H); await mide(n,()=>{ const a=performance.now(); renderer.setRenderTarget(t); renderer.render(scene,camera); renderer.readRenderTargetPixels(t,0,0,1,1,px); renderer.setRenderTarget(null); return performance.now()-a; }); t.dispose(); } } }
    finally{ renderer.setRenderTarget(null); for(const k in G) G[k].forEach(o=>o.visible=true); cullList.push(...cl); PR.quieto=false; E.modo=T0; } return R; }
  async function correr(o={}){ if(PR.on||net.on||(state!=='menu'&&state!=='summary')) return null; const g0=gfx, era0=curEra, nac0=chosenNation, br0=battleBR, FL=window.FLUIDEZ, fl0=FL&&FL.on, movil=typeof MOVIL!=='undefined'&&MOVIL;
    if(!PROG) loadProg(); const mods0=JSON.stringify(PROG.mods); const QS=o.calidades||['baja','media','alta',...(window.ULTRA&&ULTRA.puede()?['ultra']:[])], ms=o.ms||4000, res=[]; let err=null;
    box.style.display='none'; bar.style.display='block'; const pinta=(t,k)=>{ bar.innerHTML=`${t}<div style="font-size:14px;color:#cfc6b0">${T('No toques nada. Esc para cancelar.','Hands off. Esc to cancel.')}</div><i style="width:${Math.round(k*100)}%"></i>`; };
    pinta(T('Armando la escena…','Building the scene…'),0); await esp(80); E.fin=null; if(FL) FL.on=false; E.fija=!!o.fija; E.v=null; const pide=o.inicio; const mapas=MAPAZ.filter(k=>WORLDS[k]&&!FOCO.hideMaps.includes(k)), sortea=(...no)=>{ const L=mapas.filter(k=>!no.includes(k)); return L[(Math.random()*L.length)|0]; }, m0=E.fija?'normandia':pide||sortea(leer('tw2_prMapa')); res.mapa=m0; if(!E.fija) dejar('tw2_prMapa',m0); const vol=typeof master!=='undefined'&&master?master.gain.value:null;
    try{ gfx=QS[0]; applyGfx(); PR.on=true; if(vol!=null) master.gain.value=0; armar(m0); const AZ=o.azar===false?[]:Array.isArray(o.azar)?AZAR.filter(a=>o.azar.includes(a[0])):AZAR.slice().sort(()=>Math.random()-.5).slice(0,3).sort((a,b)=>(a[0]==='destruccion')-(b[0]==='destruccion')), tot=QS.length*3+1+AZ.length; let i=0, buena=null;
      for(const q of QS){ toma(); gfx=q; applyGfx(); const r={q,w:renderer.domElement.width,h:renderer.domElement.height}; res.push(r);
        await esp(700); if(window.precompilarAviones) precompilarAviones();   // que no mida el armado de los programas
        for(const [k,es,en] of ESC){ E.modo=k; pinta(`${nom(q)} · ${T(es,en)}`,i++/tot); r[k]=await medir(ms); }
        if(q===QS[0]&&o.desglose!==false){ pinta(`${nom(q)} · ${T('Desglose','Breakdown')}`,i/tot); res.det=await desglose(); }
        if(!buena||puede(r.combate)>=28) buena=q; if(puede(r.combate)<14&&!o.todas) break; }
      if(o.nuke!==false){ gfx=buena; applyGfx(); E.modo='nuke'; pinta(`${nom(buena)} · Nuke`,.97); const p=new THREE.Vector3(E.c.x+500*Math.cos(E.v.nu),0,E.c.z+500*Math.sin(E.v.nu)); p.y=heightAt(p.x,p.z); nuke={p,team:0,phase:2,end:now,plane:null,t:now,cloud:nukeCloud(p)}; const v=await medir(ms*1.3); v.q=buena; res.nuke=v; nuke=null; }
      if(AZ.length){ const mp=o.mapa||sortea(m0); gfx=buena; applyGfx(); pinta(T('Armando otro mapa…','Building another map…'),.93); await esp(80); PR.on=false; clearBattle(); PR.on=true; E.modo='tanques'; armar(mp); await esp(700); res.azar={m:mp,q:buena,L:[]};
        for(const [k,es,en] of AZ){ toma(); applyWeather(['lluvia','noche'].includes(k)?k:'dia'); E.modo=k; pinta(`${nom(buena)} · ${T(es,en)}`,.94+.05*res.azar.L.length/AZ.length); const v=await medir(ms*1.2); v.k=k; v.es=es; v.en=en; res.azar.L.push(v); } } }
    catch(e){ err=e; if(e!=='esc') console.warn('prueba',e&&e.stack||e); }
    M=null; try{ clearBattle(); }catch(e){ console.warn(e); } nuke=null; PR.on=false; tut=null; document.body.classList.remove('perf','tut','cine'); bar.style.display='none'; if(vol!=null) master.gain.value=vol;
    if(FL) FL.on=fl0; gfx=g0; applyGfx(); curEra=era0; chosenNation=nac0; battleBR=br0; try{ applyEraNations(curEra); }catch(e){} if(mods0===undefined) delete PROG.mods; else PROG.mods=JSON.parse(mods0); menuScreen='home'; mainMenu();
    if(err){ if(err!=='esc'){ box.innerHTML=`<div class="card"><h2>${T('No se pudo terminar la prueba','The test could not finish')}</h2><p>${String(err&&err.message||err).slice(0,200)}</p><div class="row"><button class="go" id="prX">${T('Cerrar','Close')}</button></div></div>`; box.style.display='flex'; box.querySelector('#prX').onclick=()=>box.style.display='none'; } return null; }
    const I=PR.info=informe(res,g0); if(!o.callado) mostrar(I,o.mandar); return I; }
  addEventListener('keydown',e=>{ if(PR.on&&e.code==='Escape') E.fin='esc'; },true); document.addEventListener('visibilitychange',()=>{ if(PR.on&&document.hidden) E.fin='esc'; });

  function informe(res,g0){ const p=placa(), soft=sinPlaca(p), f=puede, nvl=q=>Math.min(f(q.combate),f(q.tanques)), firme=q=>ESC.every(([k])=>q[k].bajo>=22||1000/q[k].ms>=45);   // sin tirones largos en ninguna escena
    let rec=res[0].q; for(const r of res) if(nvl(r)>=(soft?30:45)&&firme(r)) rec=r.q;
    const c=r=>`${r.q[0].toUpperCase()+r.q.slice(1)} ${r.w}x${r.h}: `+ESC.map(([k,es])=>{ const m=r[k]; return `${es} ${Math.round(m.fps)} fps (bajo ${Math.round(m.bajo)}) ${m.ms.toFixed(1)}ms js ${m.js.toFixed(1)}${tir(m)}`; }).join(' | ')+` | ${r.combate.calls} dib ${(r.combate.tris/1e6).toFixed(2)}M tri`;
    const bt=leer('tw2_rend')||[], L=[`TaraWar rendimiento v${window.GAME_V||'?'} ${new Date().toISOString().slice(0,10)}`,`Placa: ${p||'?'}${soft?' (SIN PLACA: dibuja el procesador)':''}`,`Equipo: ${navigator.hardwareConcurrency||'?'} núcleos, ${navigator.deviceMemory?navigator.deviceMemory+(navigator.deviceMemory>=8?'+':'')+' GB':'memoria ?'}, ${naveg()}`,`Pantalla: ${innerWidth}x${innerHeight} x${(+devicePixelRatio).toFixed(2)}, usa ${g0} · Sugerida: ${rec}`,`Escena: ${res.mapa}${E.fija?' (fija)':''}`,...res.map(c)];
    if(res.nuke){ const n=res.nuke; L.push(`Nuke en ${n.q}: ${Math.round(n.fps)} fps (bajo ${Math.round(n.bajo)}) ${n.ms.toFixed(1)}ms js ${n.js.toFixed(1)}${tir(n)}`); }
    if(res.azar) L.push(`Al azar en ${res.azar.m}, ${res.azar.q}: `+res.azar.L.map(v=>`${v.es} ${Math.round(v.fps)} (bajo ${Math.round(v.bajo)}) ${v.ms.toFixed(1)}ms js ${v.js.toFixed(1)}${tir(v)}`).join(' | '));
    if(res.det) L.push(`Desglose ${res[0].q} (ms): `+res.det.map(([k,v])=>k+' '+v.toFixed(1)).join(', '));
    { const c=window.LIMPIEZA&&LIMPIEZA.cortes?LIMPIEZA.cortes():[]; if(c.length) L.push('Cierres inesperados: '+c.join('; ')); }
    if(bt.length) L.push('Batallas: '+bt.map(b=>`${b.m} ${b.q} ${b.f} fps (bajo ${b.b})${b.r<100?' res '+b.r+'%':''}`).join('; '));
    return {res,rec,soft,placa:p,texto:L.join('\n').slice(0,1500),f}; }
  function mostrar(I,mandar){ const R=I.res, col=v=>v>=55?'#8fe07a':v>=30?'#ffd24a':'#ff8a70', cel=m=>`<td style="color:${col(puede(m))}">${Math.min(999,puede(m))}</td>`, u=R[R.length-1], js=u.combate.js/u.combate.ms;
    box.innerHTML=`<div class="card"><h2>${T('Prueba de rendimiento','Performance test')}</h2><p>${T('Placa','Graphics card')}: <b>${I.placa.replace(/</g,'&lt;')||'?'}</b>${I.soft?' — '+T('tu navegador está dibujando sin placa de video. Si la PC tiene una (aunque sea la integrada), fijate que la aceleración por hardware del navegador esté prendida.','your browser is drawing without a graphics card. If the PC has one (even integrated), check that hardware acceleration is on in the browser.'):''}</p>
      <table><tr><th>${T('Cuadros por segundo que puede dar','Frames per second it can reach')}</th>${ESC.map(e=>`<th>${T(e[1],e[2])}</th>`).join('')}</tr>${R.map(r=>`<tr><td>${nom(r.q)}${r.q===I.rec?' · '+T('sugerida','suggested'):''}</td>${ESC.map(e=>cel(r[e[0]])).join('')}</tr>`).join('')}${R.nuke?`<tr><td>Nuke (${nom(R.nuke.q)})</td><td></td><td></td>${cel(R.nuke)}</tr>`:''}${R.azar?R.azar.L.map(v=>`<tr><td>${T(v.es,v.en)} (${nom(R.azar.q)}, ${escH(WORLDS[R.azar.m].label.split(/[(:]/)[0].trim())})</td><td></td><td></td>${cel(v)}</tr>`).join(''):''}</table>
      <p>${js>.6?T('Lo que más frena es el procesador.','The processor is the main limit.'):T('Lo que más frena es la placa de video.','The graphics card is the main limit.')} ${T('60 o más es fluido; menos de 30 se nota lento.','60 or more is smooth; under 30 feels slow.')}</p><pre>${I.texto.replace(/</g,'&lt;')}</pre>
      <div class="row"><button class="go" id="prC">${T('Copiar informe','Copy report')}</button><button class="go alt" id="prM">${T('Mandárselo al creador','Send to the developer')}</button>${gfx!==I.rec?`<button class="go alt" id="prU">${T('Usar','Use')} ${nom(I.rec)}</button>`:''}<button class="go alt" id="prX">${T('Cerrar','Close')}</button></div></div>`; box.style.display='flex';
    const q=s=>box.querySelector(s); q('#prX').onclick=()=>box.style.display='none'; if(q('#prU')) q('#prU').onclick=e=>{ gfx=I.rec; saveSettings(); applyGfx(); e.target.textContent=T('Listo','Done'); e.target.disabled=true; };
    q('#prC').onclick=async e=>{ let ok=true; try{ await navigator.clipboard.writeText(I.texto); }catch(x){ try{ const r=document.createRange(); r.selectNodeContents(q('pre')); const s=getSelection(); s.removeAllRanges(); s.addRange(r); ok=document.execCommand('copy'); }catch(y){ ok=false; } } e.target.textContent=ok?T('Copiado','Copied'):T('Copialo de arriba','Copy it from above'); };
    q('#prM').onclick=async e=>{ e.target.disabled=true; e.target.textContent=T('Mandando…','Sending…'); const ok=await mandarInforme(I.texto); e.target.textContent=ok?T('Mandado, ¡gracias!','Sent, thanks!'):T('Se manda cuando haya conexión','Will be sent when online'); }; if(mandar) q('#prM').click(); }
  PR.correr=correr; PR.mostrar=mostrar;

  // ---- últimas batallas de verdad ----
  let B=null, u0=0; const cierra=()=>{ if(B&&B.t>30000){ const s=B.v.slice().sort((a,b)=>a-b), L=leer('tw2_rend')||[]; L.unshift({m:B.m,q:B.q,f:Math.round(B.n*1000/B.t),b:Math.round(s[Math.floor(s.length*.05)]||0),r:window.FLUIDEZ?Math.round(FLUIDEZ.res*100):100}); dejar('tw2_rend',L.slice(0,5)); if(B.t>60000&&(L[0].f<32||L[0].b<14)) window.LENTO={f:L[0].f,b:L[0].b,m:B.m}; } B=null; };
  const tic=n=>{ requestAnimationFrame(tic); const d=n-u0; u0=n; if(state!=='play'||PR.on||document.hidden||d>1000) return; if(!B||B.m!==builtKey||B.q!==gfx){ cierra(); B={m:builtKey,q:gfx,n:0,t:0,v:[],sn:0,st:0}; } B.n++; B.t+=d; B.sn++; B.st+=d; if(B.st>=1000){ B.v.push(B.sn*1000/B.st); B.sn=B.st=0; if(B.v.length>1500) B.v.shift(); } }; requestAnimationFrame(tic);
  { const _c=clearBattle; clearBattle=function(){ cierra(); return _c.apply(this,arguments); }; }

  { const _r=renderSettings; renderSettings=function(){ const r=_r.apply(this,arguments), g=document.getElementById('gfxR'); if(g&&state!=='paused'&&!net.on&&!document.getElementById('prB')){ const b=document.createElement('button'); b.id='prB'; b.className='go alt'; b.style.margin='6px 0'; b.setAttribute('data-notr',''); b.textContent=T('Probar rendimiento (3 minutos)','Performance test (3 minutes)'); b.onclick=()=>correr(); g.after(b); } return r; }; }
})();
