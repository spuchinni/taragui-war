/* ---------- A dónde se entra después de la intro (30/12/2026, pedido de Sebastián: "Jugadores nuevos directo al entrenamiento y los viejos al hangar con el último tanque - nación usado") ----------
   Nuevo (PROG.train): elige la época (dos puertas) y un tanque y sale a la 1ª batalla; si ya había empezado, sigue solo con la que le toca. El menú viejo (Jugar ahora · Campaña · Vehículos) no se ve más:
   sigue armado por debajo (#playB decide qué batalla va) y encima va esta pantalla, con Iniciar sesión, idioma y Ajustes arriba.
   Viejo: PROG.ult={n,k} se guarda al desplegar y se elige al cargar el progreso; sin eso, el tanque con más experiencia.
   Si en este navegador había una cuenta (tw2_cta), se espera hasta 8 s a que llegue su progreso antes de tratarlo como nuevo. Va después de rapida.js, primeras.js y camion.js. */
(()=>{
  const T=(es,en)=>window.LANG==='en'?en:es, LS=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } };
  const st=document.createElement('style'); st.textContent=`
    body.entra .homeBar,body.entra .homeTank,body.entra .homeCopy,body.entra #lema,body.entra .acctB,body.entra .setB,body.entra #langB{display:none!important} body.entra #acct{z-index:70}
    body.entra #tkPick,#entSig{background:linear-gradient(rgba(10,11,9,.72),rgba(10,11,9,.86)),url(img/hangar-inicio.webp) center/cover no-repeat}
    #entSig{position:fixed;inset:0;z-index:60;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#fff;text-align:center;padding:16px;font:600 19px 'Saira Condensed',TWIco,system-ui,sans-serif}
    #entSig h2{margin:0;font:800 38px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#ffd24a} #entSig img{width:min(300px,70vw);border-radius:6px} #entSig .go{font-size:22px}
    #entB{position:fixed;z-index:61;display:none;gap:8px;right:calc(12px + env(safe-area-inset-right,0px));top:calc(12px + env(safe-area-inset-top,0px))} body.entra #entB{display:flex} body.entra #fsBtn{display:none}
    #entB button{font:600 15px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#f2e6c8;background:rgba(16,20,26,.82);border:1px solid rgba(232,200,120,.45);border-radius:5px;padding:9px 13px;cursor:pointer}`; document.head.appendChild(st);
  const sig=document.createElement('div'), bar=document.createElement('div'), pk=document.getElementById('tkPick'); sig.id='entSig'; bar.id='entB'; for(const x of [sig,bar]){ x.setAttribute('data-notr',''); document.body.appendChild(x); }
  bar.innerHTML=`<button id="entC">${T('Ya jugué: iniciar sesión','I played before: sign in')}</button><button id="entL">${T('English','Español')}</button><button id="entA">${T('Ajustes','Settings')}</button>`;
  const cta=bar.querySelector('#entC'); if(typeof nube==='undefined'||!nube.on||window.PLATAFORMA&&PLATAFORMA.id!=='web') cta.remove(); else cta.onclick=()=>nubeAbrir();
  bar.querySelector('#entL').onclick=()=>I18N.set(window.LANG==='en'?'es':'en'); bar.querySelector('#entA').onclick=()=>{ menuScreen='settings'; mainMenu(); };
  let t0=0, auto=false;
  function quitar(){ if(!document.body.classList.contains('entra')) return; document.body.classList.remove('entra'); sig.style.display='none'; pk.style.display='none'; }
  const espera=()=>typeof nube!=='undefined'&&nube.on&&LS('tw2_cta')==='1'&&(!nube.user||nube.busca)&&Date.now()-t0<8000;
  function ver(){ if(!t0||state!=='menu'||!document.body.classList.contains('home')||!PROG||!PROG.train){ quitar(); return; }
    document.body.classList.add('entra'); const L=PROG.loan, n=progBat(PROG)|0, b=document.getElementById('playB');
    if(espera()){ pk.style.display='none'; sig.innerHTML=`<img src="img/logo-tarawar.webp" alt="TaraWar"><p>${T('Buscando tu progreso…','Looking for your progress…')}</p>`; sig.style.display='flex'; setTimeout(()=>{ if(state==='menu'&&document.body.classList.contains('entra')&&!espera()) mainMenu(); },8200-(Date.now()-t0)); return; }
    if(!L){ sig.style.display='none'; auto=false; b.click(); return; }                     // la primera vez: los tres tanques
    pk.style.display='none'; const va=()=>{ quitar(); b.click(); };
    sig.innerHTML=`<img src="img/logo-tarawar.webp" alt="TaraWar"><h2>${T('Entrenamiento','Training')}</h2><div>${T(`Batalla ${Math.min(3,n+1)} de 3 · Tu tanque: `,`Battle ${Math.min(3,n+1)} of 3 · Your tank: `)}<b>${VEH[L.k]?VEH[L.k].label:''}</b></div><button class="go" id="entG">${T('Seguir el entrenamiento','Continue training')}</button>`; sig.style.display='flex'; sig.querySelector('#entG').onclick=va;
    if(auto){ auto=false; setTimeout(()=>{ if(state==='menu'&&document.body.classList.contains('entra')) va(); },60); } }
  { const _i=introEnd; introEnd=function(){ if(state==='intro'){ t0=Date.now(); auto=!!(navigator.userActivation&&navigator.userActivation.hasBeenActive); } return _i.apply(this,arguments); }; }   // sin un clic previo el navegador no deja sonar ni agarrar el mouse: ahí queda el botón
  { const _m=mainMenu; mainMenu=function(){ const r=_m.apply(this,arguments); try{ ver(); }catch(e){ console.warn('entrada',e); } return r; }; }
  { const _s=startBattle; startBattle=function(){ quitar(); return _s.apply(this,arguments); }; }
  // Entrenamiento: tampoco suman los contadores que otros archivos llevan al final de la batalla (adornos de Navidad, tripulación, mejoras…). Va por fuera de todos: lo que no esté en QUEDA vuelve a como estaba.
  { const QUEDA=['stats','train','loan','puerta','lockN','openN','winBase','unlocked','owned','garage','yp','v','t','lsSnap','era','eraOpen','skill','rec','cajaPend','llegaPend'];
    const _s=summary; summary=function(){ const nc=PROG&&PROG.train&&!summary._done&&!tut&&!curSpecial, A=nc?JSON.parse(JSON.stringify(PROG)):null, r=_s.apply(this,arguments);
      if(nc){ for(const k of new Set([...Object.keys(A),...Object.keys(PROG)])) if(!QUEDA.includes(k)){ if(A[k]===undefined) delete PROG[k]; else PROG[k]=A[k]; } saveProg(); } return r; }; }
  // el último tanque y nación con los que se salió a pelear
  { const _d=doDeploy; doDeploy=function(){ const r=_d.apply(this,arguments); try{ if(state==='play'&&!tut&&!curSpecial&&!PROG.train&&player&&owned(player.key)){ PROG.ult={n:chosenNation,k:player.key}; saveProg(); } }catch(e){ console.warn('entrada',e); } return r; }; }
  function poner(){ if(!PROG||PROG.train||!['intro','menu'].includes(state)) return; let u=PROG.ult; if(!u||!VEH[u.k]||!owned(u.k)||!NATIONS[u.n]){ const k=Object.keys(PROG.txp||{}).filter(k=>VEH[k]&&owned(k)&&NATIONS[VEH[k].nation]).sort((a,b)=>PROG.txp[b]-PROG.txp[a])[0]; if(!k) return; u={n:VEH[k].nation,k}; } if(window.natReqLocked&&natReqLocked(u.n)) return;
    chosenNation=u.n; hgSel=u.k; if(typeof syncLineEra==='function') syncLineEra(u.n); }
  { const _l=loadProg; loadProg=function(){ const r=_l.apply(this,arguments); try{ poner(); }catch(e){ console.warn('entrada',e); } return r; }; }
})();
