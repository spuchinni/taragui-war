// Arranque nuevo y partidas rápidas (pedido de Sebastián: "a los que probaron no les gustó arrancar lento, con tanques débiles
// y con demasiadas cosas"). Va después de primeras.js y antes de inicio.js.
//  · Primera vez: antes de la primera batalla se elige el tanque entre los famosos de la época que se elija (dos puertas: PICK1 y PICK); el elegido
//    se usa durante el entrenamiento (3 primeras batallas, PROG.train) sin ser tuyo (PROG.loan; no se le dice nada al jugador).
//  · Menú simple las primeras 3 batallas: "Jugar ahora" va derecho a la batalla (sin hangar) y solo están Jugar, el tanque
//    (con "Cambiar") y Opciones. Desde la 3ª aparecen Campaña, Vehículos y Tutorial con un aviso (tw2_menuFull).
//  · Partida rápida (por defecto, tw2_modo='rapida'): las bases salen a QUICK_R m del punto del medio y la batalla dura
//    QUICK_LEN s; al terminar el tiempo gana el que tiene más barra. "Grande" = como antes (mapas de 1,5 km, 12–15 min).
//    Se elige en el hangar. No corre en tutorial, campaña, misiones, espectador ni para los invitados online (decide el anfitrión).
// Textos en los dos idiomas acá mismo (data-notr).
(function(){
  const EN=()=>window.LANG==='en';
  const LS=(k,v)=>{ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } };
  const battles=()=>(typeof PROG!=='undefined'&&PROG&&PROG.stats&&PROG.stats.battles)||0;
  const PICK=[{n:'us',k:'m4a1',es:'Confiable y fácil de manejar. Buen cañón para todo.',en:'Reliable and easy to drive. A good all-round gun.'},
              {n:'ru',k:'t34',es:'Rápido, con blindaje inclinado que hace rebotar los tiros.',en:'Fast, with sloped armor that makes shots bounce.'},
              {n:'de',k:'pz4h',es:'Cañón largo y preciso: perfora de lejos.',en:'Long, accurate gun: penetrates from far away.'}];
  // puerta 1: los primeros tanques (30/12/2026)
  const PICK1=[{n:'fr',k:'ft17',es:'El primero con torre giratoria: así son todos desde entonces.',en:'The first with a turning turret: every tank since is built this way.'},
              {n:'uk',k:'mk4m',es:'El gigante de Cambrai: cañones a los costados y cruza trincheras.',en:'The giant of Cambrai: guns on the sides, and it crosses trenches.'},
              {n:'de',k:'a7v',es:'Una fortaleza andante: cañón adelante y 18 hombres adentro.',en:'A rolling fortress: a gun in front and 18 men inside.'},
              {n:'ru',k:'t26',es:'De entreguerras: liviano, con torre y un cañón de 45 mm muy bueno.',en:'From between the wars: light, with a turret and a very good 45 mm gun.'}];
  const eraDe=k=>VEH[k]?(VEH[k].era||5):3;
  const QUICK_R=200, QUICK_LEN=900;   // 15 min en los dos modos (17/12/2026, pedido de Sebastián: "5 minutos es muy poco")

  // ---- estilos ----
  const st=document.createElement('style'); st.textContent=`
    #tkPick{position:fixed;inset:0;z-index:60;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px;
      background:radial-gradient(ellipse at center,rgba(30,28,20,.96),rgba(0,0,0,.97));color:#fff;font:600 18px 'Saira Condensed',TWIco,system-ui,sans-serif;text-align:center}
    #tkPick h2{margin:0;font:800 38px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#ffd24a;letter-spacing:.02em}
    #tkPick .sub{opacity:.8;margin-top:-6px}
    #tkPick .row{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;max-width:1100px}
    #tkPick .c{width:min(320px,88vw);background:rgba(22,24,28,.95);border:2px solid rgba(232,200,120,.35);border-radius:14px;padding:10px 12px 14px;cursor:pointer;
      transition:transform .12s,border-color .12s;color:#fff;font:inherit}
    #tkPick .c:hover,#tkPick .c:focus{transform:translateY(-4px);border-color:#ffd24a;outline:none}
    #tkPick .c img{width:100%;aspect-ratio:16/9;object-fit:contain;display:block}
    #tkPick .c b{display:block;font:800 26px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#ffd24a;margin-top:4px}
    #tkPick .c i{display:block;font-style:normal;opacity:.7;font-size:15px;letter-spacing:.06em;text-transform:uppercase}
    #tkPick .c span{display:block;margin-top:6px;font-size:17px;opacity:.92}
    @media (max-height:560px){ #tkPick{gap:6px;padding:8px} #tkPick h2{font-size:26px} #tkPick .sub{font-size:14px;margin-top:-4px}
      #tkPick .row{flex-wrap:nowrap;gap:8px} #tkPick .c{width:31vw;padding:4px 6px 8px} #tkPick .c img{max-height:30vh}
      #tkPick .c b{font-size:19px;margin-top:0} #tkPick .c i{font-size:11px} #tkPick .c span{font-size:13px;margin-top:2px} }
    #tkPick .pu{position:relative;width:min(500px,46vw);aspect-ratio:16/11;padding:0;overflow:hidden;border:2px solid rgba(232,200,120,.45);border-radius:14px;background:#14161a;color:#fff;font:inherit;cursor:pointer;transition:transform .12s,border-color .12s}
    #tkPick .pu:hover,#tkPick .pu:focus{transform:translateY(-4px);border-color:#ffd24a;outline:none} #tkPick .pu img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    #tkPick .pu div{position:absolute;left:0;right:0;bottom:0;padding:40px 16px 14px;background:linear-gradient(transparent,rgba(0,0,0,.6) 30%,rgba(0,0,0,.9));text-align:left}
    #tkPick .pu i{font-style:normal;font-size:16px;letter-spacing:.06em;color:#e8c878} #tkPick .pu b{display:block;font:800 clamp(20px,2.6vw,32px)/1.05 'Saira Condensed',TWIco,system-ui,sans-serif;color:#ffd24a} #tkPick .pu span{display:block;font-size:clamp(13px,1.4vw,17px);margin-top:4px} #tkPick .pu small{display:block;opacity:.75;margin-top:4px;font-size:14px}
    #tkPick .r4{flex-wrap:nowrap} #tkPick .r4 .c{width:min(262px,23vw)} #tkPick .r4 .c b{font-size:clamp(16px,2vw,24px)} #tkPick .r4 .c span{font-size:clamp(12px,1.3vw,16px)}
    @media (max-width:620px) and (orientation:portrait){ #tkPick .pu{width:92vw;aspect-ratio:16/8} #tkPick .r4{flex-wrap:wrap} #tkPick .r4 .c{width:44vw} }
    @media (max-height:560px){ body.entra #tkPick h2{font-size:22px;max-width:calc(100vw - 400px)} #tkPick .pu{width:auto;height:58vh} #tkPick .pu div{padding:26px 12px 8px} #tkPick .go.alt{padding:4px 18px;font-size:16px} }
    #tkPick .x{position:absolute;top:14px;right:16px;font-size:26px;background:none;border:0;color:#fff;cursor:pointer;opacity:.7}
    .homeTank{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:6;display:flex;gap:8px;align-items:center;
      background:rgba(16,20,26,.8);border:1px solid rgba(232,200,120,.45);border-radius:8px;padding:6px 8px 6px 14px;font:600 17px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#f2e6c8}
    .homeTank b{color:#ffd24a} .homeTank button{font:700 15px 'Saira Condensed',TWIco,system-ui,sans-serif;padding:4px 10px}
    body.movil .homeTank{bottom:calc(64px + env(safe-area-inset-bottom,0px));font-size:14px}
    .hgModeB{margin:0 0 6px;width:100%}
    #quickClock{position:fixed;left:50%;top:calc(75px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:8;pointer-events:none;display:none;
      font:800 20px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#fff;text-shadow:0 2px 6px #000,0 0 2px #000}
    body.movil #quickClock{top:calc(46px + env(safe-area-inset-top,0px))}   /* debajo de #counts (en el celular #counts no se ve) */`;
  document.head.appendChild(st);

  // ---- 1) elegir el primer tanque ----
  // El elegido se usa en el entrenamiento (PROG.loan, sin avisar): al terminar la 3ª se saca y se regala el primero de la línea de esa nación (primeras.js).
  function returnLoan(){ const L=PROG&&PROG.loan; if(!L||L.done) return;
    try{ if(!L.was){ delete PROG.owned[L.k]; delete PROG.unlocked[L.k]; const g=garRef(L.n,3), i=g.indexOf(L.k); if(i>=0) g.splice(i,1); } }catch(e){} }
  window.returnLoan=returnLoan;
  function giveTank(n,k){
    try{ curEra=eraDe(k); applyEraNations(curEra); chosenNation=n; if(PROG.train){ if(curEra<3) PROG.puerta=1; else delete PROG.puerta; }
      if(PROG.loan&&!PROG.loan.done&&PROG.loan.k!==k) returnLoan();
      if(!PROG.loan||PROG.loan.done||PROG.loan.k!==k) PROG.loan={k,n,was:owned(k)};
      PROG.unlocked[k]=1; PROG.owned[k]=1;
      const g=garRef(n,3), i=g.indexOf(k); if(i>=0) g.splice(i,1); g.unshift(k); if(g.length>3) g.length=3;
      if(typeof hgSel!=='undefined') hgSel=k; saveProg(); LS('tw2_elegido',k); }catch(e){ console.warn('rapida: tanque',e); } }
  const box=document.createElement('div'); box.id='tkPick'; box.setAttribute('data-notr',''); document.body.appendChild(box);
  // primero la época (dos puertas) y después el tanque. «Cambiar» vuelve a abrir las puertas.
  function picker(then,closable){ const L=EN(), n1=Object.keys(VEH).filter(k=>!VEH[k].static&&!VEH[k].support&&!VEH[k].special&&eraDe(k)<3).length, n2=Object.keys(VEH).filter(k=>!VEH[k].static&&!VEH[k].support&&!VEH[k].special&&eraDe(k)>=3).length;
    const P=[{p:1,img:'puerta-1',t:L?'The first tanks':'Los primeros tanques',y:'1916 – 1939',d:L?'World War I and the years between the wars: slow giants, trenches and the first turrets.':'Primera Guerra y entreguerras: gigantes lentos, trincheras y las primeras torres.',c:n1},
             {p:3,img:'puerta-2',t:L?'World War II to today':'De la Segunda Guerra a hoy',y:L?'1939 onwards':'1939 en adelante',d:L?'From the Panzers and the Sherman to the Cold War and modern tanks.':'De los Panzer y el Sherman a los de la Guerra Fría y los modernos.',c:n2}];
    box.innerHTML=`${closable?'<button class="x" id="tkPickX"></button>':''}<h2>${L?'Where do you want to start?':'¿Por dónde querés empezar?'}</h2>
      <div class="row">${P.map(q=>`<button class="pu" data-p="${q.p}"><img src="img/${q.img}.webp" alt=""><div><i>${q.y}</i><b>${q.t}</b><span>${q.d}</span><small>${q.c} ${L?'tanks':'tanques'}</small></div></button>`).join('')}</div>
      <div class="sub" style="margin:0">${L?'It only decides where you begin: later you can play with all of them.':'Solo decide por dónde arrancás: después podés jugar con todos.'}</div>`;
    box.style.display='flex'; if(typeof miniPedir==='function') miniPedir(PICK.concat(PICK1).map(p=>p.k));
    box.querySelectorAll('.pu').forEach(b=>b.onclick=()=>elegir(+b.dataset.p===1?PICK1:PICK,then,closable));
    const x=document.getElementById('tkPickX'); if(x) x.onclick=()=>{ box.style.display='none'; }; }
  function elegir(LISTA,then,closable){
    const L=EN(), v=LISTA===PICK1; LISTA=LISTA.filter(p=>VEH[p.k]);
    box.innerHTML=`${closable?'<button class="x" id="tkPickX"></button>':''}<h2>${L?'Choose your tank':'Elegí tu tanque'}</h2>
      <div class="sub">${v?(L?'The ones that started it all':'Los que empezaron todo'):L?'The most famous tanks of World War II':'Los tanques más famosos de la Segunda Guerra'}</div>
      <div class="row${LISTA.length>3?' r4':''}">${LISTA.map(p=>`<button class="c" data-k="${p.k}"><img class="vmini" data-k="${p.k}" alt="">
        <b>${VEH[p.k].label}</b><i>${NATIONS[p.n]?NATIONS[p.n].label:''}</i><span>${L?p.en:p.es}</span></button>`).join('')}</div><button class="go alt" id="tkVolver">${L?'Back':'Volver'}</button>`;
    if(typeof miniPedir==='function') miniPedir(LISTA.map(p=>p.k));
    box.querySelectorAll('.c').forEach(b=>b.onclick=()=>{ const p=LISTA.find(q=>q.k===b.dataset.k); giveTank(p.n,p.k); box.style.display='none'; if(then) then(); });
    document.getElementById('tkVolver').onclick=()=>picker(then,closable);
    const x=document.getElementById('tkPickX'); if(x) x.onclick=()=>{ box.style.display='none'; }; }
  window.tkPicker=picker;

  // ---- arranque directo de una batalla (sin hangar, sin resumen del mapa ni despliegue) ----
  function directBattle(){
    fixNation();
    if(PROG&&PROG.train&&battles()<1&&window.coachQuickStart){ try{ localStorage.removeItem('tw2_coach'); }catch(e){} return coachQuickStart(); }   // la 1ª otra vez desde el principio, con el entrenador
    try{ initAudio(); if(AC&&AC.state==='suspended') AC.resume(); }catch(e){}
    if(typeof netName!=='undefined'&&!netName){ netName=(EN()?'Player':'Jugador')+(1000+((Math.random()*9000)|0)); LS('tw-name',netName); }
    { const L=PROG&&PROG.loan; curEra=L&&!L.done?eraDe(L.k):3; } applyEraNations(curEra); startBattle(false);
    const tick=setInterval(()=>{ if(state==='brief'&&$('briefGo')) $('briefGo').click();
      else if(state==='deploy'&&typeof doDeploy==='function'){ try{ doDeploy(); }catch(e){} }
      else if(state==='play'){ clearInterval(tick); } },250);
    setTimeout(()=>clearInterval(tick),20000); }

  // ---- 2) menú simple las primeras 3 batallas ----
  const _mm=mainMenu;
  // al recargar el juego chosenNation no se guarda: en el entrenamiento vuelve a la del tanque prestado; si el garaje
  // de la nación elegida quedó vacío, se pasa a una que tenga tanques (si no, la batalla decía "Sin vehículos")
  function fixNation(){ try{ const L=PROG&&PROG.loan; if(L&&!L.done&&owned(L.k)){ chosenNation=L.n; curEra=eraDe(L.k); applyEraNations(curEra); return; }
    if(curEra===3&&!(garRef(chosenNation,3)||[]).some(k=>VEH[k]&&owned(k))){ const n=eraNations(3).find(n=>(garRef(n,3)||[]).some(k=>VEH[k]&&owned(k))); if(n) chosenNation=n; } }catch(e){} }
  window.fixNation=fixNation;
  mainMenu=function(){ fixNation(); const r=_mm.apply(this,arguments);
    const b=document.getElementById('playB'); if(!b||!document.body.classList.contains('home')) return r;
    const L=EN(), nb=battles();
    if((PROG.train?!PROG.loan:!LS('tw2_elegido'))&&nb<1){ const orig=b.onclick; b.onclick=()=>picker(orig); return r; }   // la primera vez: elegir el tanque y después la batalla con el entrenador
    if(nb<3){
      for(const id of ['campB','vehB','tutB']){ const e=document.getElementById(id); if(e) e.style.display='none'; }
      b.onclick=directBattle;
      const k=(garRef(chosenNation,3)||[])[0]; if(k&&VEH[k]){
        const t=document.createElement('div'); t.className='homeTank'; t.setAttribute('data-notr','');
        t.innerHTML=`${L?'Your tank':'Tu tanque'}: <b>${VEH[k].label}</b><button id="tkChg">${L?'Change':'Cambiar'}</button>`;
        $('panel').appendChild(t); const ch=document.getElementById('tkChg');
        if(PROG.train&&PROG.loan&&nb>=1) ch.remove(); else ch.onclick=()=>picker(()=>mainMenu(),true); }   // en el entrenamiento ya no se cambia (pedido de Sebastián)
    } else if(!LS('tw2_menuFull')){ LS('tw2_menuFull','1');
      setTimeout(()=>{ try{ banner(L?'New!':'¡Nuevo!',L?'Campaign, Vehicles and Tutorial are now open':'Se abrieron Campaña, Vehículos y Tutorial',4); }catch(e){} },600); }
    return r; };

  // ---- 3) partida rápida ----
  const modo=()=>LS('tw2_modo')||'azar';   // 'rapida' | 'grande' | 'azar' (19/12/2026, pedido de Sebastián: al azar entre chica y grande, por defecto)
  const Q={on:false,t0:null};
  const _sb=startBattle; startBattle=function(spectator,forceMap,special){
    const first=window.coach&&(window.coach.closeNext);   // la primera batalla tiene su propio reloj de 2 minutos (arranque.js)
    Q.on=!spectator&&!special&&!first&&!(typeof net!=='undefined'&&net.guest); const m=modo(); Q.close=m==='azar'?Math.random()<.5:m==='rapida'; Q.t0=null;
    const r=_sb.apply(this,arguments); if(tut||curSpecial) Q.on=false;
    if(Q.on&&m==='azar') setTimeout(()=>{ try{ const L=EN(); if(tut) return; banner(Q.close?(L?'Quick battle':'Batalla rápida'):(L?'Big battle':'Batalla grande'),
      Q.close?(L?'Close bases':'Bases cerca'):(L?'Full map':'Mapa entero'),3); }catch(e){} },1500);
    return r; };
  const _sc=spawnCrew; spawnCrew=function(crew,key,sp){
    if(Q.on&&Q.close&&sp&&typeof zones!=='undefined'&&zones&&zones.length){ let Z=zones[0]; for(const z of zones) if(Math.hypot(z.x,z.z)<Math.hypot(Z.x,Z.z)) Z=z;
      const dx=sp.x-Z.x, dz=sp.z-Z.z, d=Math.hypot(dx,dz); if(d>QUICK_R){ const k=QUICK_R/d; sp={...sp,x:Z.x+dx*k,z:Z.z+dz*k}; } }
    return _sc.call(this,crew,key,sp); };
  const clock=document.createElement('div'); clock.id='quickClock'; clock.setAttribute('data-notr',''); document.body.appendChild(clock);
  const mmss=s=>{ s=Math.max(0,Math.ceil(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
  (function tick(){ requestAnimationFrame(tick);
    const on=Q.on&&!tut&&['play','paused','lesson'].includes(state)&&!(window.coach&&window.coach.first);   // !tut: campo de tiro y desafíos
    if(!on){ clock.style.display='none'; return; }
    if(Q.t0==null) Q.t0=now;
    const left=QUICK_LEN-(now-Q.t0);
    if(left<=0&&state==='play'){ Q.on=false; clock.style.display='none';
      // como War Thunder: gana el que tiene más tickets; si están iguales, el que tiene más puntos; si no, empate
      const t0=Math.ceil(tickets[0]), t1=Math.ceil(tickets[1]), z0=(zones||[]).filter(Z=>Z.owner===1).length, z1=(zones||[]).filter(Z=>Z.owner===-1).length;
      finish(t0!==t1?(t0>t1?0:1):z0!==z1?(z0>z1?0:1):-1); return; }
    { const bt=document.getElementById('baseT'), r=bt&&bt.getBoundingClientRect(); clock.style.top=r&&r.height?(r.bottom+4)+'px':''; }   // debajo de la barra de la base enemiga (asalto.js) si está
    clock.textContent=' '+mmss(left); clock.style.color=left<=30?'#ffd24a':'#fff'; clock.style.display='block'; })();
  const _fin=finish; finish=function(w){ Q.on=false; clock.style.display='none'; const r=_fin.apply(this,arguments);
    if(w===-1){ try{ banner(EN()?'Draw':'Empate',EN()?'Same tickets and points when time ran out':'Mismos tickets y puntos al terminar el tiempo',99); }catch(e){} } return r; };
  { const _s=summary; summary=function(w){ const r=_s.apply(this,arguments); if(w===-1){ const t=document.querySelector('.wtsRes'); if(t){ t.textContent=EN()?'Draw':'Empate'; t.className='wtsRes'; } } return r; }; }

  // botón en el hangar: Rápida (5 min) / Grande
  const _rh=renderHangar; renderHangar=function(){ const r=_rh.apply(this,arguments);
    const go=document.querySelector('.hgGo'), md=go&&go.querySelector('.hgModes');
    if(md&&playMode==='battle'){ const L=EN(), m=modo(), q=m==='rapida';
      md.insertAdjacentHTML('beforebegin',`<button class="hgMapB hgModeB" id="hgModeB" data-notr title="${L?'Battle length':'Duración de la batalla'}">${m==='azar'?(L?' Battle: <b>random, quick or big</b>':' Batalla: <b>al azar, rápida o grande</b>'):q?(L?' Quick battle: <b>15 min, close bases</b>':' Batalla rápida: <b>15 min, bases cerca</b>'):(L?' Big battle: <b>full map, 15 min</b>':' Batalla grande: <b>mapa entero, 15 min</b>')}</button>`);
      document.getElementById('hgModeB').onclick=()=>{ LS('tw2_modo',m==='azar'?'rapida':q?'grande':'azar'); mainMenu(); }; }
    // naciones cerradas (PROG.lockN): 🔒 y cuántas victorias faltan
    if(PROG&&PROG.lockN){ const L=EN(), has=n=>(PROG.openN||[]).includes(n)||Object.keys(VEH).some(k=>VEH[k].nation===n&&owned(k));
      document.querySelectorAll('.hgN[data-n]').forEach(b=>{ if(!has(b.dataset.n)&&!b.querySelector('.lk')) b.insertAdjacentHTML('beforeend','<span class="lk" data-notr> </span>'); });
      const pb=document.getElementById('hgPlay'); if(pb&&!has(chosenNation)&&['battle','tut','camp'].includes(playMode)){ pb.disabled=true; const f=winsLeft();
        pb.textContent=f>0&&!NATIONS[chosenNation].abre?(L?` Opens with ${f} more win${f>1?'s':''}`:` Se abre con ${f} victoria${f>1?'s':''} más`):(L?' Nation locked':' Nación cerrada'); } }
    return r; };

  // ---- 4) naciones nuevas por victorias (pedido de Sebastián): después del entrenamiento, con 2 victorias se abre la
  // Argentina (el Nahuel) y después cada 5 victorias otra nación, que elige el jugador entre las que faltan. ----
  // Vuelve el 30/12/2026 (pedido de Sebastián: "otras naciones se van desbloqueando con progresos"; del 27/11 al 30/12 se abrían todas juntas): PROG.lockN=2 lo pone
  // primeras.js al terminar el entrenamiento, con PROG.openN=[la nación elegida] y PROG.winBase (las victorias del entrenamiento no cuentan). Cada nación trae sus DOS tanques de reserva.
  const AR_WINS=2, EVERY=5;
  const winsT=()=>Math.max(0,((PROG.stats&&PROG.stats.wins)||0)-(PROG.winBase||0));
  const allowedN=w=>1+(w>=AR_WINS?1+Math.floor((w-AR_WINS)/EVERY):0);
  function winsLeft(){ if(!PROG||!PROG.lockN) return 0; const w=winsT(), next=w<AR_WINS?AR_WINS:AR_WINS+EVERY*(Math.floor((w-AR_WINS)/EVERY)+1); return next-w; }
  window.winsLeft=winsLeft;
  const lockedN=()=>eraNations(3).filter(n=>!(PROG.openN||[]).includes(n)&&vehTreeE(n,3).length&&!NATIONS[n].abre);   // las de requisito (brasil.js) no se abren por victorias
  function openNation(n){ const f=reservas(n)[0]; PROG.openN=PROG.openN||[]; if(!PROG.openN.includes(n)) PROG.openN.push(n);
    giveReserves(); saveProg(); return f; }   // los dos de reserva
  // cerrada por victorias: se suma a las que tienen requisito (natReqLocked/natReqTxt de brasil.js), así la campaña, los desafíos y el hangar la tratan igual
  const nCerrada=n=>!!(PROG&&PROG.lockN&&NATIONS[n]&&!NATIONS[n].abre&&!NATIONS[n].special&&!(PROG.openN||[]).includes(n)&&!Object.keys(VEH).some(k=>VEH[k].nation===n&&owned(k)));
  const nTxt=()=>{ const f=winsLeft(), L=EN(); return L?`Win ${f} more battle${f===1?'':'s'}`:`Ganá ${f} batalla${f===1?'':'s'} más`; };
  window.natCerrada=nCerrada; window.natCerradaTxt=nTxt;   // las usa brasil.js (carga después)
  const dos=reservas;
  const nbox=document.createElement('div'); nbox.id='natPick'; nbox.setAttribute('data-notr',''); document.body.appendChild(nbox);
  const st2=document.createElement('style'); st2.textContent=`#natPick{position:fixed;inset:0;z-index:62;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.75);padding:12px}
    #natPick .card{width:min(640px,96vw);background:rgba(18,20,24,.97);border:2px solid #ffd24a;border-radius:14px;padding:16px 20px;color:#fff;text-align:center;font:600 17px 'Saira Condensed',TWIco,system-ui,sans-serif}
    #natPick h2{margin:0 0 6px;font:800 30px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#ffd24a} #natPick .row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:12px}
    #natPick .row button{min-width:150px;padding:10px 14px;border-radius:10px;border:2px solid #cfc6b0;background:#2a2c30;color:#fff;font:700 18px 'Saira Condensed',TWIco,system-ui,sans-serif;cursor:pointer}
    #natPick .row button:hover{border-color:#ffd24a} #natPick .row small{display:block;color:#cfc6b0;font-weight:600}`;
  document.head.appendChild(st2);
  function checkNations(){ if(!PROG||!PROG.lockN||PROG.train||nbox.style.display==='flex') return false;
    if((PROG.openN||[]).length>=allowedN(winsT())) return false; const L=EN();
    const left=lockedN(); if(!left.length) return false;
    if(left.includes('ar')){ const f=openNation('ar');   // la primera que se abre es siempre la Argentina
      nbox.innerHTML=`<div class="card"><h2>${L?'New nation: Argentina':'Nueva nación: Argentina'}</h2><div>${typeof miniHTML==='function'&&f?miniHTML(f):''}</div>
        <p>${L?`You unlocked the <b>${VEH[f].label}</b>, the first tank designed and built in Argentina (1943)`:`Desbloqueaste el <b>${VEH[f].label}</b>, el primer tanque diseñado y fabricado en la Argentina (1943)`}${dos('ar')[1]?(L?', and the ':', y el ')+`<b>${VEH[dos('ar')[1]].label}</b>`:''}.</p>
        <p><small>${L?`Every ${EVERY} wins you unlock another nation.`:`Cada ${EVERY} victorias se abre otra nación.`}</small></p><div style="display:flex;gap:8px;justify-content:center"><button class="go alt" id="natHist"> ${L?'Its history':'Su historia'}</button><button class="go" id="natOk">${L?'Great!':'¡Genial!'}</button></div></div>`;
      nbox.style.display='flex'; try{ if(typeof miniPedir==='function') miniPedir([f]); }catch(e){}
      document.getElementById('natOk').onclick=()=>{ nbox.style.display='none'; checkNations(); }; document.getElementById('natHist').onclick=()=>{ if(window.nahuelHist) nahuelHist(); }; return true; }
    nbox.innerHTML=`<div class="card"><h2>${L?'Choose a new nation':'Elegí una nación nueva'}</h2><p>${L?`${EVERY} more wins! You get two reserve tanks of the nation you choose.`:`¡${EVERY} victorias más! Te llevás dos tanques de reserva de la nación que elijas.`}</p>
      <div class="row">${left.map(n=>{ return `<button data-n="${n}">${NATIONS[n].label}<small>${dos(n).map(k=>VEH[k].label).join(' + ')}</small></button>`; }).join('')}</div></div>`;
    nbox.style.display='flex';
    nbox.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{ openNation(b.dataset.n); chosenNation=b.dataset.n; nbox.style.display='none'; if(!checkNations()&&menuScreen==='hangar'&&state==='menu') renderHangar(); });
    return true; }
  window.checkNations=checkNations;
  // entrenamiento (batallas 1 y 2): del resumen se sigue derecho a la próxima batalla, sin volver al menú
  { const _s=summary; summary=function(){ const r=_s.apply(this,arguments);
      try{ if(PROG&&PROG.train&&!tut&&!curSpecial&&!(typeof net!=='undefined'&&net.on)&&state==='summary'){ const L=EN(), a=document.getElementById('again'), m=document.getElementById('menuB');
        if(m) m.remove(); if(a){ a.textContent=L?`Next training battle (${battles()+1} of 3)`:`Siguiente batalla del entrenamiento (${battles()+1} de 3)`; a.onclick=()=>directBattle(); }
        document.querySelectorAll('#panel .rpbox.unl button').forEach(b=>b.remove()); } }catch(e){ console.warn('entrenamiento: resumen',e); }
      return r; }; }
  { const _s=summary; summary=function(){ const r=_s.apply(this,arguments); setTimeout(()=>{ try{ if(document.getElementById('pGift')&&getComputedStyle(pGift).display==='flex') return; checkNations(); }catch(e){} },1400); return r; }; }
  { const _m=mainMenu; mainMenu=function(){ const r=_m.apply(this,arguments); setTimeout(()=>{ try{ checkNations(); }catch(e){} },600); return r; }; }
})();
