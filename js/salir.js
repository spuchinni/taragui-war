/* ---------- Esc sale de cualquier pantalla (30/12/2026, pedido de Sebastián) ----------
   Un solo lugar para todas las pantallas que no tenían Esc propio. Va último en index.html.
   1) si hay un cartel o ventana abierta, aprieta su botón de cerrar (el de más adelante); 2) si no, vuelve a la pantalla anterior;
   3) en el inicio o el hangar pregunta si querés salir del juego; en medio de una batalla sin menú de pausa (muerto, despliegue, mirando) pregunta si la dejás.
   Los que ya manejaban Esc (pausa, piloto, artillero, árbol, camión…) siguen igual: si alguno lo usó o cambió la pantalla, acá no se hace nada. */
(function(){
  const EN=()=>window.LANG==='en', T=(a,b)=>EN()?b:a;
  // botones que cierran o cancelan una ventana (los de la pantalla de fondo van en ATRAS)
  const CIERRA='#mClose,#onClose,#desX,#desQuit,#desBack,#dayX,#novX,#opX,#opX2,#credX,#nahX,#navX,#pX,#prX,#prCl,#paM,#tkPickX,#tkVolver,#amX,#amOk,#mdOk,#crOk,#trNo,#slNo,#instOk,#iosInstOk,#pLesOk,#gSkip,[data-a="volver"],[data-a="cerrar"]';
  const ATRAS=['back','gback','tmenu','briefBack','lbQuit','menuB'];
  const visible=b=>b&&!b.disabled&&b.getClientRects().length>0&&getComputedStyle(b).visibility!=='hidden';
  const capa=b=>{ let z=0; for(let e=b;e&&e!==document.body;e=e.parentElement){ const v=parseInt(getComputedStyle(e).zIndex); if(v>z) z=v; } return z; };
  const ventana=()=>[...document.querySelectorAll(CIERRA)].filter(visible).map((b,i)=>({b,z:capa(b),i})).sort((a,b)=>b.z-a.z||b.i-a.i)[0];
  const st=document.createElement('style'); st.textContent=`#salBox{position:fixed;inset:0;z-index:130;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.66)} #salBox.on{display:flex}
    #salBox .card{width:min(420px,92vw);padding:22px;text-align:center;background:#14161a;border:1px solid #c9b98a;border-radius:10px;color:var(--paper)} #salBox h2{margin:0 0 6px;color:#ffd24a} #salBox p{margin:0 0 14px} #salBox .go{width:100%;margin:6px 0 0}
    #salBox.fin{background:#000}`; document.head.appendChild(st);
  const box=document.createElement('div'); box.id='salBox'; box.setAttribute('data-notr',''); document.body.appendChild(box);
  const cerrar=()=>box.classList.remove('on','fin');
  function preguntar(t,p,si,fn){ box.classList.remove('fin'); box.innerHTML=`<div class="card"><h2>${t}</h2><p>${p}</p><button class="go" id="salNo">${T('Seguir jugando','Keep playing')}</button><button class="go alt" id="salSi">${si}</button></div>`; box.classList.add('on');
    if(document.pointerLockElement) document.exitPointerLock(); document.getElementById('salNo').onclick=cerrar; document.getElementById('salSi').onclick=()=>{ cerrar(); fn(); }; document.getElementById('salNo').focus(); }
  // El navegador solo deja cerrar la ventana si el juego está instalado o la pestaña no tiene historial: si no se puede, queda una pantalla negra que lo dice
  function salirJuego(){ try{ saveProg(); }catch(e){} try{ if(AC&&AC.state==='running') AC.suspend(); }catch(e){}
    const fs=document.fullscreenElement&&document.exitFullscreen?document.exitFullscreen().catch(()=>{}):0; Promise.resolve(fs).then(()=>window.close());
    setTimeout(()=>{ if(window.closed) return; box.innerHTML=`<div class="card"><h2>${T('Progreso guardado','Progress saved')}</h2><p>${T('El navegador no deja que el juego cierre la pestaña: cerrala vos con Ctrl + W.','The browser does not let the game close this tab: close it with Ctrl + W.')}</p><button class="go" id="salNo">${T('Volver al juego','Back to the game')}</button></div>`;
      box.classList.add('on','fin'); document.getElementById('salNo').onclick=()=>{ cerrar(); try{ if(AC) AC.resume(); }catch(e){} }; },400); }
  const foto=()=>state+'|'+menuScreen;
  let antes=null;
  addEventListener('keydown',e=>{ antes=null; if(e.code!=='Escape'||e.repeat) return;
    if(box.classList.contains('on')){ e.stopImmediatePropagation(); e.preventDefault(); const b=document.getElementById('salNo'); if(b) b.click(); return; }
    if(bindCapture||document.pointerLockElement||(typeof artyPick!=='undefined'&&artyPick)) return;
    const v=ventana(); antes={f:foto(),b:v&&v.b}; },true);
  addEventListener('keydown',e=>{ const A=antes; antes=null; if(e.code!=='Escape'||e.repeat||!A||A.f!==foto()) return;
    const c=e.target; if(c&&c.blur&&/^(INPUT|TEXTAREA|SELECT)$/.test(c.tagName)) c.blur();
    if(A.b){ if(visible(A.b)){ e.preventDefault(); A.b.click(); } return; }
    if(state==='intro'||document.body.classList.contains('llega')||document.body.classList.contains('taller')) return;
    const enBatalla=['play','spectate','deploy','end'].includes(state);
    if(!enBatalla) for(const id of ATRAS){ const b=document.getElementById(id); if(visible(b)){ e.preventDefault(); b.click(); return; } }
    if(enBatalla){ if(state==='play'&&player&&!player.dead){ if(!document.body.classList.contains('pil')&&!document.body.classList.contains('art')) pauseOpen(); return; } e.preventDefault(); preguntar(T('¿Dejar la batalla?','Leave the battle?'),T('Volvés al hangar y la partida sigue sin vos.','You go back to the hangar and the match goes on without you.'),T('Dejar la batalla','Leave the battle'),()=>{ if(typeof vfichaOff==='function') vfichaOff(); clearBattle(); mainMenu(); }); return; }
    if(state!=='menu') return;
    e.preventDefault();
    if(menuScreen==='settings'||menuScreen==='tree'){ menuScreen=pantInicio(); mainMenu(); return; }
    if(window.PLATAFORMA&&PLATAFORMA.id==='crazygames') return;
    preguntar(T('¿Salir del juego?','Quit the game?'),T('Tu progreso queda guardado.','Your progress is saved.'),T('Salir y cerrar','Quit and close'),salirJuego); });
  window.SALIR={preguntar,salirJuego,ventana};
})();
