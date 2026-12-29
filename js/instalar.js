/* ---------- Instalar el juego en la compu o el Android (27/12/2026, pedido de Sebastián: "ponele para que se pueda instalar en el escritorio") ----------
   Botón "⬇ Instalar" en el pie de la portada. Chrome y Edge avisan con `beforeinstallprompt` (lo guarda index.html en window._instEv, porque puede llegar antes
   que este archivo): un clic y queda con ícono y ventana propia. Firefox y Safari no dejan pedirlo desde la página: el botón muestra los pasos.
   No aparece si ya está abierto como app, en iPhone (tiene su guía en movil.js), adentro de otra página (itch) ni en CrazyGames. Va después de comunidad.js. */
(()=>{
  const UA=navigator.userAgent, app=['standalone','fullscreen','minimal-ui','window-controls-overlay'].some(d=>matchMedia(`(display-mode: ${d})`).matches)&&!document.fullscreenElement||navigator.standalone===true;
  const ios=/iPhone|iPad|iPod/.test(UA)||(/Mac/.test(UA)&&navigator.maxTouchPoints>1);
  let framed=true; try{ framed=window.top!==window; }catch(e){}
  if(app||ios||framed||(window.PLATAFORMA&&PLATAFORMA.id!=='web')||!/^https?:/.test(location.protocol)) return;
  const EN=()=>typeof LANG!=='undefined'?LANG==='en':document.documentElement.lang==='en', T=(es,en)=>EN()?en:es;
  let done=false;
  const st=document.createElement('style'); st.textContent=`.instB{margin-left:14px} #instBox{position:fixed;inset:0;z-index:120;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:14px}
    #instBox .box{max-width:520px;max-height:92vh;overflow:auto;background:#16191d;border:1px solid #6a7280;padding:16px 20px;color:#e8e4da;font:15px/1.45 TWIco,system-ui,sans-serif} #instBox h2{margin:0 0 6px;color:var(--khaki);font-size:20px} #instBox ol{margin:8px 0 14px;padding-left:22px} #instBox li{margin-bottom:7px}`;
  document.head.appendChild(st);
  function box(h,html){ let m=document.getElementById('instBox'); if(m) m.remove(); m=document.createElement('div'); m.id='instBox'; m.setAttribute('data-notr',''); m.innerHTML=`<div class="box" role="dialog" aria-label="${h}"><h2>${h}</h2>${html}<button class="go" id="instOk">${T('Entendido','Got it')}</button></div>`;
    document.body.appendChild(m); const x=()=>m.remove(); m.onclick=e=>{ if(e.target===m) x(); }; const b=document.getElementById('instOk'); b.onclick=x; b.focus(); }
  function steps(){ const ff=/Firefox\//.test(UA), and=/Android/.test(UA), mac=/Mac/.test(UA), saf=mac&&/Safari\//.test(UA)&&!/Chrome|Chromium|Edg\//.test(UA), ed=/Edg\//.test(UA); let L;
    if(and) L=[T('Tocá el menú del navegador (<b>⋮</b>).','Tap the browser menu (<b>⋮</b>).'),T('Elegí <b>Instalar app</b> o <b>Agregar a pantalla principal</b>.','Choose <b>Install app</b> or <b>Add to Home screen</b>.')];
    else if(saf) L=[T('En la barra de arriba, abrí el menú <b>Archivo</b>.','In the top menu bar, open <b>File</b>.'),T('Elegí <b>Agregar al Dock</b> y confirmá.','Choose <b>Add to Dock</b> and confirm.')];
    else if(ff&&/Windows/.test(UA)) L=[T('En la barra de la dirección, a la derecha, tocá el ícono de <b>aplicaciones web</b> (Firefox 143 o más nuevo).','On the right side of the address bar, click the <b>web apps</b> icon (Firefox 143 or newer).'),T('Elegí agregarlo a la <b>barra de tareas</b>. También queda en el menú Inicio.','Choose to add it to the <b>taskbar</b>. It also shows up in the Start menu.')];
    else if(ff) L=[T('Firefox todavía no instala páginas en este sistema.','Firefox can\'t install pages on this system yet.'),T('Abrí el juego en <b>Chrome</b> o <b>Edge</b> y tocá de nuevo este botón.','Open the game in <b>Chrome</b> or <b>Edge</b> and press this button again.')];
    else L=[T('Fijate en la barra de la dirección, a la derecha: si ves el ícono de <b>instalar</b>, tocalo.','Look at the right side of the address bar: if you see the <b>install</b> icon, click it.'),
      ed?T('Si no está: menú <b>⋯</b> → <b>Aplicaciones</b> → <b>Instalar este sitio como una aplicación</b>.','If not: <b>⋯</b> menu → <b>Apps</b> → <b>Install this site as an app</b>.'):T('Si no está: menú <b>⋮</b> → <b>Transmitir, guardar y compartir</b> → <b>Instalar página como app</b>.','If not: <b>⋮</b> menu → <b>Cast, save and share</b> → <b>Install page as app</b>.'),
      T('Si ya lo instalaste, abrilo desde su ícono.','If you already installed it, open it from its icon.')];
    box(T('Instalar TaraWar','Install TaraWar'),`<p>${T('Queda con su ícono y se abre en su propia ventana, sin las barras del navegador.','It gets its own icon and opens in its own window, without the browser bars.')}</p><ol>${L.map(x=>`<li>${x}</li>`).join('')}</ol>`); }
  async function click(){ const e=window._instEv; if(!e){ steps(); return; } window._instEv=null;      // el aviso sirve una sola vez; si lo rechaza, el navegador manda otro o quedan los pasos
    try{ await e.prompt(); }catch(err){ steps(); } }
  window.instalarTW=click; click.puede=()=>!done;
  function put(){ const cp=document.querySelector('.homeCopy'), old=document.getElementById('instB'); if(done){ if(old) old.remove(); return; } if(!cp||old) return;
    const b=document.createElement('button'); b.className='introL instB'; b.id='instB'; b.setAttribute('data-notr',''); b.textContent=T(' Instalar',' Install'); b.title=T('Instalar en el escritorio','Install on your desktop'); b.onclick=click;
    const L=cp.querySelectorAll('.comB'), a=L[L.length-1]||document.getElementById('opB')||document.getElementById('novB'); if(a) a.after(b); else cp.prepend(b); }
  addEventListener('appinstalled',()=>{ done=true; window._instEv=null; put(); box(T('¡Listo, ya está instalado!','All set, it\'s installed!'),`<p>${T('Buscá el ícono de TaraWar en el escritorio o en el menú de aplicaciones. Tu progreso es el mismo.','Look for the TaraWar icon on your desktop or in your apps menu. Your progress is the same.')}</p>`); });
  { const _m=mainMenu; mainMenu=function(){ const r=_m.apply(this,arguments); try{ put(); }catch(e){ console.warn('instalar',e); } return r; }; }
})();
