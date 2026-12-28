/* ---------- Versión para celulares y tablets (pedido de Sebastián: su sobrino y los amigos juegan en el celular) ----------
   Se activa sola en pantallas táctiles sin mouse (o con ?movil=1; ?movil=0 la apaga). Mismo juego y mismas partidas online que en la PC:
   - palanca a la izquierda para manejar (aparece donde apoyás el pulgar), deslizar a la derecha para mirar y apuntar;
   - botones: disparar, ametralladora, mira del artillero, zoom, marcar, tabla y pausa; la barra de munición y apoyos se toca;
   - HUD más chico (body.movil en juego.css), calidad gráfica baja por defecto, aviso para poner el celular acostado
     y, en iPhone, para agregarlo a la pantalla de inicio (así abre a pantalla completa). */
const MOVIL=/[?&]movil=1/.test(location.search)||(!/[?&]movil=0/.test(location.search)&&('ontouchstart' in window||navigator.maxTouchPoints>0)&&matchMedia('(pointer:coarse)').matches);
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const STANDALONE=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
if(MOVIL){
  document.body.classList.add('movil'); if(IOS) document.body.classList.add('ios');
  freeAim=true; fsAuto=!IOS&&fsAuto;                                  // sin bloqueo del puntero; en iPhone no existe la pantalla completa (se usa la app de inicio)
  try{ const S=JSON.parse(localStorage.getItem('tw_settings')||'null'); if(!S||!S.gfx){ gfx='baja'; applyGfx(); } }catch(e){}
  // Pantalla completa en Android: además deja el celular acostado
  const _efs=enterFS; enterFS=function(){ if(IOS) return; _efs(); try{ const p=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape'); if(p&&p.catch) p.catch(()=>{}); }catch(e){} };
  // sin mouse no hay giro por el borde de la pantalla (el último toque quedaba como "mouse en el borde" y la cámara giraba sola)
  edgeTurn=function(){}; mx=-1;
  // los carteles de "mouse libre" no tienen sentido acá
  const _ban=banner; banner=function(t,s,d){ if(/^Mouse libre|Pantalla completa bloqueada/.test(t)) return;
    if(s) s=s.replace(/^Clic en el mapa/,'Tocá el mapa').replace(/ \(abajo\): donde apuntás/,' otra vez: donde apuntás').replace('Esc: cancelar',': cancelar'); return _ban(t,s,d); };

  // ---- controles en pantalla ----
  // íconos de los botones táctiles (SVG: los emojis salían distinto en cada celular, pedido de Sebastián 08/12/2026)
  const SV=(b,vb='0 0 24 24')=>`<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
  window.MICO={
    // cañón: proyectil perforante con banda y fogonazo atrás
    fire:SV('<path d="M5 9.2h8.2c3.4 0 6.3 1.1 7.8 2.8-1.5 1.7-4.4 2.8-7.8 2.8H5z" fill="currentColor" stroke="none"/><path d="M9 9.2v5.6" stroke="#7a2416" stroke-width="1.4"/><path d="M3 9.6v4.8M1.2 10.8v2.4" stroke-width="1.6"/>'),
    // ametralladora: cuerpo, camisa perforada, bípode y cinta
    mg:SV('<path d="M1.5 8.5l3 .8h7v4.2H6.5L5 16H2.6l.9-3.4-2-.8z" fill="currentColor" stroke="none"/><rect x="11.5" y="9.3" width="7" height="2.8" rx=".6" fill="currentColor" stroke="none"/><path d="M18.5 10.7h4" stroke-width="1.6"/><path d="M13 10.7h.01M15 10.7h.01M17 10.7h.01" stroke="#14161e" stroke-width="1.3"/><path d="M15 12.1l-2.2 6M15 12.1l2.2 6" stroke-width="1.5"/><path d="M8.5 13.5v1.8c.6.6 1.4.6 2 0s1.4-.6 2 0" stroke-width="1.3"/>'),
    // mira: retícula con chevrón y alzas
    scope:SV('<circle cx="12" cy="12" r="9"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5" stroke-width="1.5"/><path d="M9.6 13.6L12 11.2l2.4 2.4" stroke-width="1.8"/>'),
    // zoom: largavista
    zoom:SV('<circle cx="6.5" cy="15" r="3.6"/><circle cx="17.5" cy="15" r="3.6"/><path d="M3.4 13.2L6 5.5h3.4l.6 7M20.6 13.2L18 5.5h-3.4l-.6 7M10 12.4h4"/>'),
    ping:SV('<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0113 0c0 4.8-6.5 11-6.5 11z"/><path d="M12 6.8v3.8M12 13v.1" stroke-width="2.2"/>'),
    tab:SV('<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.5-3.4 3-5.2 6-5.2s5.5 1.8 6 5.2"/><path d="M15.5 5.2a3 3 0 010 5.6M18 13.8c1.6.6 2.7 2.2 3 4.6"/>'),
    menu:SV('<path d="M4 6.5h16M4 12h16M4 17.5h16" stroke-width="2.2"/>')};
  // en los textos del tutorial y los carteles, los emojis de los botones pasan a ser el mismo ícono
  const MIG=[['⁞⁞','mg'],['','fire'],['','scope'],['','zoom']], MIBOX='#tutbox,#pHint,#pLesson,#coachCard,p.s';
  function micoNode(n){ const t=n.nodeValue; if(!MIG.some(([g])=>t.includes(g))) return; const el=n.parentElement; if(!el||!el.closest(MIBOX)||el.closest('#tch')) return;
    let h=t.replace(/&/g,'&amp;').replace(/</g,'&lt;'); for(const [g,k] of MIG) h=h.split(g).join(`<span class="mi">${MICO[k]}</span>`);
    const sp=document.createElement('span'); sp.innerHTML=h; n.replaceWith(...sp.childNodes); }
  function micoScan(root){ if(root.nodeType===3){ micoNode(root); return; } if(root.nodeType!==1) return;
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT), L=[]; while(w.nextNode()) L.push(w.currentNode); L.forEach(micoNode); }
  new MutationObserver(ms=>{ for(const m of ms){ if(m.type==='characterData') micoNode(m.target); else m.addedNodes.forEach(micoScan); } })
    .observe(document.body,{childList:true,subtree:true,characterData:true});
  const ui=document.createElement('div'); ui.id='tch';
  ui.innerHTML=`<div id="tStick"><i></i></div>
    <button data-t="menu" class="tb tMenu" aria-label="Menú">${MICO.menu}<span>Menú</span></button>
    <button data-t="tab" class="tb tTab" aria-label="Jugadores">${MICO.tab}</button>
    <button data-t="ping" class="tb tPing" aria-label="Marcar">${MICO.ping}</button>
    <button data-t="fire" class="tb tFire" aria-label="Disparar">${MICO.fire}</button>
    <button data-t="mg" class="tb tMg" aria-label="Ametralladora">${MICO.mg}</button>
    <button data-t="scope" class="tb tScope" aria-label="Mira">${MICO.scope}</button>
    <button data-t="zoom" class="tb tZoom" aria-label="Zoom">${MICO.zoom}</button>`;
  document.body.appendChild(ui);
  const rot=document.createElement('div'); rot.id='rotar'; rot.innerHTML='<div></div><p>Girá el celular y ponelo acostado para jugar</p>'; document.body.appendChild(rot);
  const stick=ui.querySelector('#tStick'), knob=stick.querySelector('i'), R=52;
  const T={stick:null,look:null,hold:new Map()};
  const setKey=(a,v)=>{ keys[binds[a]]=v; };
  // tocar una tecla = mandar el mismo evento que el teclado (así sirve igual online y en el tutorial)
  const tapKey=a=>{ const c=binds[a]; if(!c) return; document.dispatchEvent(new KeyboardEvent('keydown',{code:c,bubbles:true})); setTimeout(()=>document.dispatchEvent(new KeyboardEvent('keyup',{code:c,bubbles:true})),60); };
  const SLOT={a0:'ammo1',a1:'ammo2',a2:'ammo3',auto:'ammoAuto',arty:'arty',air:'air',inf:'inf',nuke:'nuke',rep:'repair',crew:'crewSwap',smk:'smoke',ext:'ext',th:'thermal',tr:'troops'};
  function pauseMenu(){ if(state==='lesson'){ const o=document.getElementById('pLesOk'); if(o) o.click(); }   // con un cartel abierto: se cierra y se abre el menú (para poder abandonar)
    if(state!=='play') return; stickOff(); pauseOpen(); }
  function press(b,on){ const t=b.dataset.t; if(t==='zoom'){ if(on) rightDown=!rightDown; b.classList.toggle('on',rightDown); return; } b.classList.toggle('on',on);
    if(t==='fire') mouseDown=on; else if(t==='mg') setKey('mg',on);
    else if(!on) return; else if(t==='scope'){ if(player&&!player.dead) scopeOn=!scopeOn; }
    else if(t==='tab') tabBoard(!tabOn); else if(t==='ping'){ if(player&&!player.dead) doPing(); }
    else if(t==='menu'){ if(artyPick) artyMap(false); else pauseMenu(); } }
  // palanca analógica: cuánto la empujás es cuánto acelera o gira; si el pulgar se va más allá del borde, la palanca lo sigue
  function stickSet(dx,dy){ let d=Math.hypot(dx,dy);
    if(d>R*1.15&&T.stick){ const k=(d-R*1.15)/d; T.stick.x+=dx*k; T.stick.y+=dy*k; dx-=dx*k; dy-=dy*k; d=Math.hypot(dx,dy); stick.style.left=(T.stick.x-60)+'px'; stick.style.top=(T.stick.y-60)+'px'; }
    const k=d>R?R/d:1; knob.style.transform=`translate(${dx*k}px,${dy*k}px)`; T.ax={x:dx*k/R,y:dy*k/R}; }
  function stickOff(){ T.stick=null; T.ax=null; stick.classList.remove('on'); knob.style.transform=''; stick.style.left=stick.style.top=''; for(const a of ['fwd','back','left','right']) setKey(a,false); }
  // dos formas de manejar: 'cam' (por defecto) = el tanque va hacia donde empujás según la cámara (arriba = hacia donde mirás);
  // 'tank' = la de siempre pero analógica (arriba acelera, los costados giran el casco)
  let manejo='cam'; try{ manejo=localStorage.getItem('tw2_manejo')||'cam'; }catch(e){}
  window.mobAxis=function(t){ const r=mobAxis0(t); setKey('fwd',!!r&&r[0]>.1); setKey('back',!!r&&r[0]<-.1); return r; };   // las teclas quedan para el sonido del motor y el escape
  function mobAxis0(t){ const A=T.ax; if(!A||state!=='play') return null; const m=Math.min(1,Math.hypot(A.x,A.y)); if(m<.15) return [0,0];
    const mm=(m-.15)/.85;
    if(manejo==='tank') return [clamp(-A.y*1.25,-1,1)*(Math.abs(A.y)>.15?1:0),clamp(-A.x*1.4,-1,1)*(Math.abs(A.x)>.15?1:0)];
    const fx=Math.sin(camYaw), fz=Math.cos(camYaw), rx=-fz, rz=fx, wx=fx*(-A.y)+rx*A.x, wz=fz*(-A.y)+rz*A.x, want=Math.atan2(wx,wz);
    let d=wrap(want-t.heading);
    if(Math.abs(d)>2.4){ const d2=wrap(d+Math.PI); return [-mm,clamp(d2*2.5,-1,1)]; }                     // para atrás: retrocede enderezando la cola
    return [mm*clamp(Math.cos(d)*1.3,0,1),clamp(d*2.5,-1,1)]; }                                            // gira hacia ahí y avanza cuando ya mira para ese lado
  window.setManejo=v=>{ manejo=v; try{ localStorage.setItem('tw2_manejo',v); }catch(e){} };
  window.getManejo=()=>manejo;
  const inGame=()=>state==='play'&&!artyPick;
  document.addEventListener('touchstart',e=>{
    for(const t of e.changedTouches){ const el=t.target, b=el.closest&&el.closest('[data-t]');
      if(b&&state==='play'){ T.hold.set(t.identifier,b); press(b,true); e.preventDefault(); continue; }
      const s=el.closest&&el.closest('#ammoSlots .as'); if(s&&state==='play'){ tapKey(SLOT[s.dataset.id]); e.preventDefault(); continue; }
      if(!inGame()||el!==renderer.domElement) continue; e.preventDefault();
      if(t.clientX<innerWidth*.48&&t.clientY>innerHeight*.18&&!T.stick){ T.stick={id:t.identifier,x:t.clientX,y:t.clientY}; stick.style.left=(t.clientX-60)+'px'; stick.style.top=(t.clientY-60)+'px'; stick.classList.add('on'); stickSet(0,0); }
      else if(!T.look) T.look={id:t.identifier,x:t.clientX,y:t.clientY}; } },{passive:false});
  document.addEventListener('touchmove',e=>{ let used=false;
    for(const t of e.changedTouches){
      if(T.stick&&t.identifier===T.stick.id){ stickSet(t.clientX-T.stick.x,t.clientY-T.stick.y); used=true; }
      else if(T.look&&t.identifier===T.look.id){ const dx=t.clientX-T.look.x, dy=t.clientY-T.look.y; T.look.x=t.clientX; T.look.y=t.clientY; used=true;
        if(state!=='play') continue; const s=.0048*sens*(scoped?Math.max(.08,camera.fov/65):1);
        camYaw=wrap(camYaw-dx*s); camPitch=clamp(camPitch-dy*s,-.45,camMaxP()); }
      else if(T.hold.has(t.identifier)) used=true; }
    if(used) e.preventDefault(); },{passive:false});
  const end=e=>{ for(const t of e.changedTouches){
      if(T.stick&&t.identifier===T.stick.id) stickOff();
      if(T.look&&t.identifier===T.look.id) T.look=null;
      const b=T.hold.get(t.identifier); if(b){ T.hold.delete(t.identifier); press(b,false); } } };
  document.addEventListener('touchend',end); document.addEventListener('touchcancel',end);
  // si la batalla se corta (pausa, muerte, fin), nada queda apretado
  setInterval(()=>{ if(state!=='play'&&(T.stick||T.look||T.hold.size||mouseDown)){ stickOff(); T.look=null; T.hold.forEach(b=>b.classList.remove('on')); T.hold.clear(); mouseDown=rightDown=false; setKey('mg',false); } },300);

  // ---- resolución automática: si el celular no llega a ~24 cuadros por segundo baja la resolución; si sobra, la sube (hasta la de la calidad elegida) ----
  { let n=0, t0=performance.now(), pr=null;
    const tick=now2=>{ requestAnimationFrame(tick); if(state!=='play'){ n=0; t0=now2; return; } n++; const dt=now2-t0; if(dt<4000) return;
      const fps=n*1000/dt; n=0; t0=now2; const max=Math.min(devicePixelRatio,Q().pr); if(pr==null||pr>max) pr=max;
      const np=fps<24?Math.max(.4,pr-.1):fps>50?Math.min(max,pr+.1):pr;
      if(Math.abs(np-pr)>.01){ pr=np; renderer.setPixelRatio(pr); renderer.setSize(innerWidth,innerHeight); } };
    requestAnimationFrame(tick); }

  // ---- hangar: girar el tanque con el dedo ----
  renderer.domElement.addEventListener('touchstart',e=>{ if(hangarOn()&&hg&&e.touches.length===1) hg.drag=e.touches[0].clientX; },{passive:true});
  renderer.domElement.addEventListener('touchmove',e=>{ if(hg&&hg.drag!=null&&hangarOn()){ const x=e.touches[0].clientX; hg.yaw-=(x-hg.drag)*.008; hg.drag=x; } },{passive:true});
  renderer.domElement.addEventListener('touchend',()=>{ if(hg) hg.drag=null; });

  // ---- menú principal: cambia el aviso de teclado y, en iPhone, explica cómo instalarlo ----
  function fixHome(){ const c=document.querySelector('.homeCopy'); if(!c||c.dataset.mv) return; c.dataset.mv=1;
    if(IOS&&!STANDALONE){ c.insertAdjacentHTML('beforeend',' · <button class="iosTip" id="iosInstB"> Instalar en el iPhone (pantalla completa)</button>'); $('iosInstB').onclick=iosGuide; }
    }
  // tutorial y carteles: nombran los botones de la pantalla en vez de las teclas
  const TLBL={fwd:'palanca ↑',back:'palanca ↓',left:'palanca ←',right:'palanca →',scope:'',mg:'⁞⁞',ammo1:'la 1.ª munición (abajo)',ammo2:'la 2.ª munición (abajo)',ammo3:'la 3.ª munición (abajo)',
    ammoAuto:'AUTO (abajo)',arty:'ARTILLERÍA (abajo)',air:'AVIÓN (abajo)',inf:'INFANTERÍA (abajo)',nuke:'NUKE (abajo)',repair:'REPARAR (abajo)',crewSwap:'TRIPULANTE (abajo)',smoke:'HUMO (abajo)',ext:'EXTINTOR (abajo)',thermal:'TÉRMICA (abajo)',troops:'BAJAR TROPA (abajo)',ping:''};
  const _kn=keyName; keyName=function(c){ const a=Object.keys(binds).find(k=>binds[k]===c); return a&&TLBL[a]?TLBL[a]:_kn(c); };
  const TUT_TXT=[[/Mové el mouse para mirar/g,'Deslizá el dedo para mirar'],[/la rueda cambia el aumento, clic derecho pone y saca el zoom/g,' hace zoom'],[/Clic izquierdo dispara/g,' dispara'],
    [/mantené el clic/g,'mantené apretado '],[/hacé clic sobre/g,'tocá'],[/hacé clic donde/g,'tocá donde'],[/hacé clic/gi,'tocá']];
  const _st=showTut; showTut=function(){ const r=_st.apply(this,arguments); const b=$('tutbox'); if(b){ let h=b.innerHTML; for(const [re,t] of TUT_TXT) h=h.replace(re,t); if(h!==b.innerHTML) b.innerHTML=h; } return r; };
  // ajustes: explica los controles táctiles en vez de las teclas
  const _rs=renderSettings; renderSettings=function(){ const r=_rs.apply(this,arguments);
    for(const h of document.querySelectorAll('.settings h2,#panel h2')){ if(h.textContent==='Mouse') h.textContent='Sensibilidad del dedo';
      if(h.textContent==='Teclas'){ h.classList.add('noMovil'); const n=h.nextElementSibling; if(n&&n.tagName==='P') n.classList.add('noMovil'); } }
    for(const p of document.querySelectorAll('p.s')) if(/^Clic izquierdo/.test(p.textContent)) p.textContent='Palanca a la izquierda: manejar (aparece donde apoyás el pulgar). Deslizá el dedo a la derecha: mirar y apuntar.  cañón, ⁞⁞ ametralladora (mantener),  entra y sale de la mira,  zoom (tocá para ponerlo y sacarlo). Tocá la barra de abajo para cambiar munición, pedir artillería o bombardeo (después tocá el mapa), reparar y demás.  pausa.';
    { const h=[...document.querySelectorAll('.settings h2,#panel h2')].find(x=>x.textContent==='Sensibilidad del dedo');
      if(h&&!$('manejoB')){ h.insertAdjacentHTML('beforebegin',`<h2>Manejo</h2><div class="hgOpt" id="manejoB"><button data-v="cam" class="${manejo==='cam'?'sel':''}">Hacia donde empujás</button><button data-v="tank" class="${manejo==='tank'?'sel':''}">Clásico (arriba acelera, costados giran)</button></div>`);
        $('manejoB').querySelectorAll('button').forEach(b=>b.onclick=()=>{ setManejo(b.dataset.v); renderSettings(); }); } }
    return r; };
  const _mm=mainMenu; mainMenu=function(){ const r=_mm.apply(this,arguments); fixHome(); return r; }; fixHome();

  // ---- iPhone: Safari no deja poner una página en pantalla completa; la única forma es instalarla en la pantalla de inicio ----
  // El botón ⛶ abre una guía con los pasos según el navegador (Safari, Chrome, Firefox, Edge o el navegador interno de otra app).
  if(IOS&&!STANDALONE){ document.body.classList.add('iosweb'); const _tfs=toggleFS; toggleFS=function(){ iosGuide(); };
    // la primera vez que entra a una batalla desde el navegador, se lo recuerda
    let told=false; try{ told=localStorage.getItem('tw2_iosguia')==='1'; }catch(e){}
    if(!told) setTimeout(()=>{ if(state==='menu'){ iosGuide(); try{ localStorage.setItem('tw2_iosguia','1'); }catch(e){} } },4000); }
}
function iosGuide(){ const ua=navigator.userAgent, chrome=/CriOS/.test(ua), ff=/FxiOS/.test(ua), edge=/EdgiOS/.test(ua),
    inApp=/FBAN|FBAV|Instagram|Line\/|WhatsApp|Twitter|TikTok|Snapchat|GSA\//.test(ua)||!/Safari\//.test(ua), ver=+((ua.match(/OS (\d+)_/)||[])[1]||0);
  const share='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#4ea1ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-5px"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
  const add='<b>Agregar a inicio</b> <span style="opacity:.7">(o "Agregar a pantalla de inicio")</span>';
  let pasos;
  if(inApp) pasos=`<li>Estás dentro de otra app (WhatsApp, Instagram…): desde ahí no se puede instalar.</li><li>Tocá los tres puntitos o el botón ${share} y elegí <b>Abrir en Safari</b>.</li><li>Ya en Safari, seguí los pasos de nuevo.</li>`;
  else if((chrome||edge||ff)&&ver<16) pasos=`<li>En este iPhone solo se puede instalar desde <b>Safari</b>.</li><li>Copiá la dirección, abrila en Safari y tocá ${share} → ${add}.</li>`;
  else if(chrome||edge) pasos=`<li>Tocá el botón ${share} <b>Compartir</b> que está arriba a la derecha, en la barra de la dirección.</li><li>Bajá en la lista y tocá ${add}.</li><li>Tocá <b>Agregar</b>. Abrí el juego desde el ícono nuevo: ahí se ve a pantalla completa.</li>`;
  else if(ff) pasos=`<li>Tocá el menú <b></b> abajo a la derecha y después <b>Compartir</b>.</li><li>Bajá en la lista y tocá ${add}.</li><li>Abrí el juego desde el ícono nuevo.</li>`;
  else pasos=`<li>Tocá el botón ${share} <b>Compartir</b> de Safari (abajo en el medio; si no se ve, tocá una vez la parte de abajo de la pantalla para que aparezca la barra).</li><li>En la lista que se abre, <b>deslizá hacia abajo</b> hasta ${add}. Si no está, tocá <b>Editar acciones</b> al final y activala.</li><li>Tocá <b>Agregar</b> arriba a la derecha.</li><li>Cerrá Safari y abrí el juego desde el ícono nuevo de TaraWar: se ve a pantalla completa y acostado, como una app.</li>`;
  let m=$('iosInst'); if(!m){ m=document.createElement('div'); m.id='iosInst'; document.body.appendChild(m); }
  m.innerHTML=`<div class="box"><h2>Jugar a pantalla completa en el iPhone</h2><p>Apple no deja poner una página en pantalla completa dentro del navegador. Hay que <b>instalar el juego en la pantalla de inicio</b> (es gratis y tarda unos segundos):</p><ol>${pasos}</ol><button class="go" id="iosInstOk">Entendido</button></div>`;
  m.style.display='flex'; $('iosInstOk').onclick=()=>{ m.style.display='none'; }; }
