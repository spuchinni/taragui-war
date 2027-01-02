/* ---------- «¿Qué tengo que hacer?» (2/1/2027, pedido de Sebastián: "si pongo aceptar el cartel que me indica qué hacer desaparece y si no recuerdo no puedo volver a ver;
   agreguemos una tecla para ver, en el entrenamiento, qué hacer y en las batallas si hay algún objetivo secundario") ----------
   · Tecla O (configurable, «Qué tengo que hacer»), botón en el menú de Esc y, en el celular, el cuadro de la izquierda.
   · Entrenamiento: a la izquierda queda fija la lista de pasos de esa batalla (#pasos), con tilde en lo hecho y resaltado lo que toca ahora. La tecla frena la partida y muestra
     la lista grande y, abajo, todo lo que ya te explicó el instructor en esa batalla (primeras.js lo anota en __primB().log) para volver a leerlo.
   · Batallas: la tecla abre un cuadro que no frena nada (#ayudaB): objetivo principal (o el de la misión), cómo está cada punto, lo que conviene hacer ahora,
     y los secundarios: la base enemiga, defender la tuya, el rescate y los desafíos del día. Se va solo a los 14 s o con la misma tecla.
   `ayudaPasos()` en la consola devuelve la lista. */
(()=>{
  const en=()=>window.LANG==='en', T2=(a,b)=>en()?b:a, mob=()=>typeof MOVIL!=='undefined'&&!!MOVIL;
  if(!DEF_BINDS.help){ DEF_BINDS.help='KeyO'; ACTIONS.push(['help','Qué tengo que hacer (objetivos)','KeyO']); }
  if(!binds.help) binds.help=Object.values(binds).includes('KeyO')?'F1':'KeyO';
  const kn=a=>keyName(binds[a])||'?', K=a=>`<kbd>${kn(a)}</kbd>`, esc=s=>String(s).replace(/</g,'&lt;');
  const PB=()=>window.__primB&&__primB(), train=()=>!!(PROG&&PROG.train&&!tut&&!curSpecial&&!net.on&&PB()&&PB().lvl<4&&playerCrew);
  const mine=Z=>Z.owner===1, dist=Z=>player?Math.round(Math.hypot(Z.x-player.pos.x,Z.z-player.pos.z)):0;
  const falta=()=>(zones||[]).filter(Z=>!mine(Z)).sort((a,b)=>dist(a)-dist(b))[0];

  // ---- entrenamiento: lo que se hizo en esta batalla ----
  const H={b:null,amm:0,rep:0,inf:0};
  const hecho=()=>{ const b=PB(); if(H.b!==b){ H.b=b; H.amm=H.rep=H.inf=H.cap=0; } return H; };
  { const _r=startRepair; startRepair=function(t){ const r=_r.apply(this,arguments); if(t&&t.isPlayer&&t.repairT>0) hecho().rep=1; return r; }; }
  { const _c=callInfantry; callInfantry=function(by){ const r=_c.apply(this,arguments); if(r&&by&&by.isPlayer) hecho().inf=1; return r; }; }
  { const _s=selectAmmo; selectAmmo=function(t){ if(t&&t===player) hecho().amm=1; return _s.apply(this,arguments); }; }
  function pasos(){ const b=PB(), h=hecho(), kills=playerCrew.kills|0, Z=falta(); if((playerCrew.caps|0)>0) h.cap=1;
    const cap={ok:h.cap,t:T2('Capturá un punto','Capture a point'),d:Z?T2(`Andá al ${Z.id}${player&&!player.dead?` (a ${dist(Z)} m)`:''}, entrá al círculo y quedate adentro hasta que cambie de color.`,`Go to ${Z.id}${player&&!player.dead?` (${dist(Z)} m away)`:''}, drive into the circle and stay inside until it changes color.`):T2('Ya son todos de tu equipo.','Your team holds them all.')};
    const gana={ok:0,t:T2('Ganá la batalla','Win the battle'),d:T2('Tené más puntos que el enemigo: así se le gasta su barra de arriba. Pierde el que se queda sin barra.','Hold more points than the enemy: that drains their bar at the top. Whoever runs out of bar loses.')};
    if(b.lvl===1){ const s=window.TUT1?TUT1.stg:2, zc=(zones||[]).some(mine);
      return [{ok:s>=0,t:T2('Movete y apuntá','Drive and aim'),d:mob()?T2(`Palanca izquierda para avanzar ${coachM()} m; arrastrá a la derecha para ${coachTor()}.`,`Left stick to drive ${coachM()} m; drag on the right to ${coachTor(1)}.`):T2(`Avanzá ${coachM()} m con ${K('fwd')} y mové el mouse para ${coachTor()}.`,`Drive ${coachM()} m with ${K('fwd')} and move the mouse to ${coachTor(1)}.`)},
        {ok:s>=1,t:T2('Destruí el tanque que tenés cerca','Destroy the tank near you'),d:T2('Seguí la flecha roja y pegale en la marca verde: en el frente los tiros rebotan.','Follow the red arrow and hit the green mark: shots bounce off the front.')},
        {ok:s>=2,t:T2('Destruí el que está lejos','Destroy the one far away'),d:mob()?T2('Entrá a la mira con el botón del visor, poné el centro sobre el tanque y disparale.','Open the sight with the scope button, put the center on the tank and fire.'):T2(`Apretá ${K('scope')} para mirar por la mira, poné el centro sobre el tanque y disparale con clic.`,`Press ${K('scope')} to look through the sight, put the center on the tank and click to fire.`)},
        {...cap,ok:h.cap||(s>=2&&zc)},
        {ok:0,t:T2('Mantené los puntos hasta el final','Hold the points until the end'),d:T2('Abajo corre el reloj: cuando llega a cero, ganás.','The clock runs at the bottom: when it reaches zero, you win.')}]; }
    if(b.lvl===2) return [cap,
        {ok:h.amm,t:T2('Elegí la munición','Choose your ammo'),d:mob()?T2('Tocá un proyectil en la barra de abajo. Con AUTO elige sola la mejor.','Tap a shell in the bar below. AUTO picks the best one for you.'):T2(`Apretá ${K('ammo1')} para la primera. Con ${K('ammoAuto')} (AUTO) elige sola la mejor.`,`Press ${K('ammo1')} for the first one. ${K('ammoAuto')} (AUTO) picks the best one for you.`)},
        {ok:kills>0,t:T2('Destruí un tanque enemigo','Destroy an enemy tank'),d:T2('Son los marcados en rojo. Buscales el costado o la cola.','They are marked in red. Look for the side or the rear.')},gana];
    const inf=typeof infOK==='function'&&infOK();
    return [cap,{ok:kills>0,t:T2('Destruí un tanque enemigo','Destroy an enemy tank'),d:T2('Ahora también te pueden dañar: no te quedes quieto al descubierto.','Now you can be damaged too: do not sit still in the open.')},
        ...(inf?[{ok:h.inf,opt:1,t:T2('Pedí infantería','Call infantry'),d:mob()?T2(`Cuando juntes ${INF_COST} puntos, tocá el botón de infantería y elegí un punto.`,`When you have ${INF_COST} points, tap the infantry button and choose a point.`):T2(`Cuando juntes ${INF_COST} puntos, apretá ${K('inf')} y elegí un punto.`,`When you have ${INF_COST} points, press ${K('inf')} and choose a point.`)}]:[]),
        {ok:h.rep,opt:1,t:T2('Repará si te rompen algo','Repair when something breaks'),d:mob()?T2('Ponete a cubierto, quedate quieto y tocá Reparar.','Get behind cover, stop and tap Repair.'):T2(`Ponete a cubierto, quedate quieto y apretá ${K('repair')}.`,`Get behind cover, stop and press ${K('repair')}.`)},gana]; }
  window.ayudaPasos=()=>train()?pasos():null;
  const ahora=L=>L.findIndex(p=>!p.ok&&!p.opt);
  const lista=(L,largo)=>{ const a=ahora(L); return L.map((p,i)=>`<div class="ps${p.ok?' ok':i===a?' ya':''}"><i></i><div><b>${p.t}${p.opt?` <em>${T2('si podés','optional')}</em>`:''}</b>${(largo&&!p.ok)||i===a?`<small>${p.d}</small>`:''}</div></div>`).join(''); };

  // ---- cuadro fijo del entrenamiento ----
  const pq=document.createElement('div'); pq.id='pasos'; pq.setAttribute('data-notr',''); document.body.appendChild(pq); pq.onclick=()=>ver();
  let sig=''; setInterval(()=>{ try{ const on=train()&&state==='play'&&player&&!player.dead&&!(typeof scoped!=='undefined'&&scoped)&&!(PB().lvl===1&&!PB().said.welcome); if(!on){ if(sig){ sig=''; pq.style.display='none'; } return; }
      const L=pasos(), h=`<h4>${T2('Qué hacer','What to do')}<span>${mob()?T2('tocá para ver más','tap for more'):`${K('help')} ${T2('ver de nuevo','see again')}`}</span></h4>${lista(L)}`;
      if(h!==sig){ sig=h; pq.innerHTML=h; pq.style.display='block'; } }catch(e){ console.warn('ayuda',e); } },250);

  // ---- batallas: objetivo y secundarios ----
  function batalla(){ const P=[], S=[], me=player&&!player.dead;
    if(curObj&&!curObj.done){ P.push($('objT')?$('objT').innerHTML:''); const m=curSpecial&&(curSpecial.goal||(curSpecial.m&&curSpecial.m.goal)); if(m) P.push(`<small>${esc(window.tr?tr(m):m)}</small>`); }
    else if(zones&&zones.length){ P.push(T2('Dejá sin tickets al enemigo: capturá los puntos y tené más que él.','Drain the enemy tickets: capture the points and hold more than they do.'));
      P.push(`<div class="pts">${zones.map(Z=>`<span class="${mine(Z)?'a':Z.owner===-1?'e':'n'}"><b>${Z.id}</b> ${mine(Z)?T2('tuyo','yours'):Z.owner===-1?T2('enemigo','enemy'):T2('libre','free')}${me?` · ${dist(Z)} m`:''}</span>`).join('')}</div>`);
      const Z=falta(); P.push(`<small>${Z?T2(`Ahora: andá al ${Z.id}${me?`, está a ${dist(Z)} m`:''}.`,`Now: go to ${Z.id}${me?`, ${dist(Z)} m away`:''}.`):T2('Ahora: defendé los puntos o atacá la base enemiga.','Now: defend the points or attack the enemy base.')}</small>`); }
    const A=window.ASALTO, ob=t=>A.obj[t].map(O=>O.dead?`<s>${trl(O.label)}</s>`:`${trl(O.label)} ${Math.round(100*O.hp/O.max)} %`).join(' · '), trl=s=>window.tr?tr(s):s;
    if(A&&A.obj[1]&&A.obj[1].length){ if(A.open[0]) S.push([T2('¡Defendé tu base!','Defend your base!'),T2('Recuperá un punto para cerrarla. ','Retake a point to close it. ')+ob(0),'e']);
      const f=zones.filter(Z=>!mine(Z)).map(Z=>Z.id).join(', ');
      S.push(A.open[1]?[T2('Destruí la base enemiga','Destroy the enemy base'),T2('Está abierta. Si caen los tres, ganan. ','It is open. If all three fall, you win. ')+ob(1),'a']:[T2('La base enemiga','The enemy base'),T2(`Se abre cuando tu equipo tiene todos los puntos. Falta: ${f||'—'}.`,`It opens when your team holds every point. Missing: ${f||'—'}.`)]); }
    if(me&&player.grave&&!player.towed&&!player.shop) S.unshift([T2('Te rompieron el motor','Your engine is destroyed'),T2(`${K('rescue')} pide el rescate · ${K('swapTank')} cambia de tanque`,`${K('rescue')} calls recovery · ${K('swapTank')} switches tank`),'e']);
    if(PROG&&!curSpecial) try{ const L=ensureDaily().list.filter(c=>!c.done); if(L.length) S.push([T2('Desafíos de hoy','Daily challenges'),L.map(c=>`${trl(chText(c))} (${c.have} / ${c.need})`).join('<br>')]); }catch(e){}
    return {P,S}; }
  const bx=document.createElement('div'); bx.id='ayudaB'; bx.setAttribute('data-notr',''); document.body.appendChild(bx); bx.onclick=()=>cerrar();
  let tB=0; function cerrar(){ bx.style.display='none'; clearInterval(tB); tB=0; }
  function abrir(){ let n=0; const pinta=()=>{ if(!['play','paused','spectate','deploy'].includes(state)||++n>29) return cerrar(); const D=batalla();
      bx.innerHTML=`<h3>${T2('Objetivo principal','Main objective')}</h3>${D.P.map(x=>`<div class="pr">${x}</div>`).join('')}${D.S.length?`<h3>${T2('Objetivos secundarios','Secondary objectives')}</h3>${D.S.map(([t,d,c])=>`<div class="sc ${c||''}"><b>${t}</b><span>${d}</span></div>`).join('')}`:''}<div class="pie">${mob()?T2('Tocá para cerrar','Tap to close'):`${K('help')} ${T2('cerrar','close')}`}</div>`; };
    pinta(); bx.style.display='block'; clearInterval(tB); tB=setInterval(pinta,500); }
  // entrenamiento: frena la partida y muestra los pasos con lo ya explicado
  function verPasos(){ const b=PB(), lg=(b.log||[]).slice().reverse();
    const html=`<div class="ayT"><div class="ayP">${lista(pasos(),true)}</div>${lg.length?`<div class="ayL"><p>${T2('Lo que ya te expliqué (tocá para leerlo de nuevo):','What I already explained (tap to read it again):')}</p>${lg.map((l,i)=>`<details><summary>${l.t}</summary><div>${l.h}</div></details>`).join('')}</div>`:''}</div>`;
    if(primLesson(T2(`Qué tenés que hacer · batalla ${b.lvl} de 3`,`What to do · battle ${b.lvl} of 3`),html,{nolog:1})) return; 
    bx.innerHTML=`<h3>${T2('Qué tenés que hacer','What to do')}</h3>${lista(pasos(),true)}<div class="pie">${T2('Tocá para cerrar','Click to close')}</div>`; bx.style.display='block'; }   // desde el menú de Esc
  function ver(){ if(!['play','paused','spectate','deploy'].includes(state)) return; if(bx.style.display==='block') return cerrar();
    if(train()) return verPasos(); if(tut){ hitMsg(T2('Seguí las indicaciones que están en pantalla','Follow the instructions on screen'),'var(--paper)'); return; } if(playerCrew) abrir(); }
  window.ayudaVer=ver;
  document.addEventListener('keydown',e=>{ if(e.code!==binds.help||e.repeat||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')) return; if(['play','spectate','deploy'].includes(state)){ e.preventDefault(); ver(); } });
  { const _p=pausePanel; pausePanel=function(){ const r=_p.apply(this,arguments); try{ if(playerCrew&&!tut){ const b=document.createElement('button'); b.className='go alt'; b.id='pAyuda'; b.setAttribute('data-notr',''); b.textContent=T2('Qué tengo que hacer','What to do')+(mob()?'':` (${kn('help')})`); b.onclick=ver; $('resume').after(b); } }catch(e){ console.warn('ayuda',e); } return r; }; }
  { const _l=lock; lock=function(){ if(!tB) cerrar(); return _l.apply(this,arguments); }; }
  { const _f=finish; finish=function(){ cerrar(); return _f.apply(this,arguments); }; } { const _m=mainMenu; mainMenu=function(){ cerrar(); return _m.apply(this,arguments); }; }
  // las primeras batallas después del entrenamiento: se abre solo al salir, para que se sepa que está
  { const _d=doDeploy; let ya=null; doDeploy=function(){ const r=_d.apply(this,arguments); try{ if(state==='play'&&ya!==crews&&!tut&&!curSpecial&&!train()&&PROG&&!PROG.train&&(PROG.stats.battles||0)<8){ ya=crews; setTimeout(()=>{ if(state==='play'&&ya===crews&&bx.style.display!=='block') abrir(); },5000); } }catch(e){} return r; }; }

  const st=document.createElement('style'); st.textContent=`
    #pasos{position:fixed;left:14px;top:84px;z-index:7;display:none;width:266px;pointer-events:none;color:#fff;font:600 15px/1.25 'Saira Condensed',TWIco,system-ui,sans-serif;background:rgba(14,16,20,.72);border-left:3px solid #ffd24a;padding:8px 12px 9px;text-shadow:0 1px 2px #000}
    #pasos h4{margin:0 0 5px;display:flex;justify-content:space-between;align-items:center;font:800 16px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#ffd24a} #pasos h4 span{font-weight:600;font-size:13px;color:#fff;opacity:.85}
    #pasos kbd,#ayudaB kbd{display:inline-block;min-width:1.3em;text-align:center;padding:0 .3em;border:1px solid #ffd24a;border-radius:4px;background:#2a2c30;color:#ffd24a;font:800 .92em 'Saira Condensed',TWIco,sans-serif}
    .ps{display:flex;gap:8px;padding:3px 0;text-align:left;opacity:.72} .ps.ya{opacity:1} .ps i{flex:none;width:13px;height:13px;margin-top:3px;border:2px solid #cfc6b0;border-radius:3px;box-sizing:border-box;position:relative} .ps.ya i{border-color:#ffd24a;background:rgba(255,210,74,.35)}
    .ps.ok i{border-color:#7ce07c;background:#7ce07c} .ps.ok i:after{content:'';position:absolute;left:2.5px;top:-.5px;width:3px;height:6px;border:solid #10240f;border-width:0 2px 2px 0;transform:rotate(45deg)} .ps.ok b{color:#9fe08f!important;font-weight:600}
    .ps b{font-weight:700;color:#fff!important} .ps.ya b{color:#ffd24a!important} .ps em{font-style:normal;font-weight:600;font-size:.82em;opacity:.75} .ps small{display:block;font-size:.95em;color:#f0ead8;margin-top:1px}
    #pLesson .ayP{max-width:470px;margin:0 auto} #pLesson .ayL{margin-top:10px;border-top:1px solid rgba(255,255,255,.18);padding-top:6px;font-size:17px} #pLesson .ayL p{margin:.3em 0} #pLesson .ayL>p{font-size:15px;opacity:.8}
    #pLesson .ayL details{text-align:left;border-bottom:1px solid rgba(255,255,255,.12);padding:4px 2px} #pLesson .ayL summary{cursor:pointer;color:#ffd24a;font-weight:700} #pLesson .ayT{max-height:calc(94vh - 190px);overflow:auto;margin:0 -8px;padding:0 8px} #pLesson .card:has(.ayT){padding-top:14px} #pLesson .ayP kbd,#pLesson .ayL kbd{white-space:nowrap}
    #ayudaB{position:fixed;left:14px;top:84px;z-index:45;display:none;width:302px;max-width:80vw;max-height:78vh;overflow:auto;box-sizing:border-box;color:#fff;font:600 15px/1.28 'Saira Condensed',TWIco,system-ui,sans-serif;background:rgba(14,16,20,.9);border-left:3px solid #ffd24a;padding:10px 14px;text-shadow:0 1px 2px #000;cursor:pointer}
    #ayudaB h3{margin:8px 0 4px;font:800 17px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#ffd24a} #ayudaB h3:first-child{margin-top:0} #ayudaB small{font-size:.97em;color:#f0ead8} #ayudaB .pts{display:flex;flex-wrap:wrap;gap:4px;margin:5px 0} #ayudaB .pts span{padding:1px 7px;border:1px solid;border-radius:3px;font-size:14px} #ayudaB .a{color:#a8e08a} #ayudaB .e{color:#ffb39f} #ayudaB .n{color:#e8e0c8}
    #ayudaB .sc{padding:4px 0;border-top:1px solid rgba(255,255,255,.12)} #ayudaB .sc b{display:block} #ayudaB .sc span{display:block;color:#f0ead8;font-size:14px} #ayudaB .pie{margin-top:7px;font-size:13px;opacity:.75}
    body.movil #pasos{pointer-events:auto;width:200px;top:calc(50px + env(safe-area-inset-top,0px));left:calc(8px + env(safe-area-inset-left,0px));font-size:12px;padding:5px 9px} body.movil #pasos h4{font-size:13px;margin:0 0 2px} body.movil #pasos h4 span{font-size:11px} body.movil #pasos .ps:not(.ya){display:none}
    body.movil #ayudaB{font-size:12.5px;width:280px;top:calc(46px + env(safe-area-inset-top,0px));left:calc(8px + env(safe-area-inset-left,0px))} body.movil #ayudaB .sc span,body.movil #ayudaB .pts span{font-size:12px}
    body.menu #pasos,body.menu #ayudaB{display:none!important}`; document.head.appendChild(st);
})();
