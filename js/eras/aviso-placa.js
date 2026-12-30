/* ---------- Aviso de placa integrada (30/12/2026, Sebastián lo aprobó) ----------
   En notebooks con dos placas el navegador suele usar la integrada (Intel UHD…) y la batalla anda a la mitad. Si la placa que dibuja es integrada y en una batalla
   se juntan 20 s por debajo de 40 cuadros, al volver al menú sale un cartel (una vez por sesión) con los pasos para pasar a la otra placa y un botón para no verlo más.
   No sale en celulares ni con placas dedicadas. En `window.AVISO_PLACA` queda lo medido y `ver()` para probarlo. */
(()=>{
  const LSK='tw2_avPlaca', A=window.AVISO_PLACA={gpu:'',integrada:false,lento:0,visto:false};
  try{ const g=renderer.getContext(), x=g.getExtension('WEBGL_debug_renderer_info'); A.gpu=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)); }catch(e){}
  A.integrada=/intel/i.test(A.gpu)&&!/arc\b/i.test(A.gpu)||/radeon(\(tm\)|™)?\s*(vega\s*\d*\s*)?graphics/i.test(A.gpu);
  const movil=typeof MOVIL!=='undefined'&&MOVIL, win=/windows/i.test(navigator.userAgent), en=()=>window.LANG==='en', no=()=>{ try{ return localStorage.getItem(LSK)==='0'; }catch(e){ return false; } };
  if(!A.integrada||movil) { A.ver=ver; return; }
  let n=0, t0=performance.now();
  { const _f=frame; frame=function(){ const r=_f.apply(this,arguments); n++; const t=performance.now(), d=t-t0; if(d>2000){ if(state==='play'&&!document.hidden&&d<4000&&n*1000/d<40) A.lento+=d/1000; n=0; t0=t; } return r; }; }
  setInterval(()=>{ if(A.lento>=20&&!A.visto&&!no()&&state==='menu'&&!document.hidden) ver(); },3000);
  A.ver=ver;
  function ver(){ A.visto=true; const E=en(), corto=(/(Intel\(R\)[^,(]*|Radeon[^,(]*)/i.exec(A.gpu)||[0,E?'integrated graphics':'integrada'])[1].replace(/\(R\)|\(TM\)/g,'').trim();
    const D=document.createElement('div'); D.id='avPlaca'; D.setAttribute('data-notr',''); D.innerHTML=`<style>#avPlaca{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.62)}
      #avPlaca .c{width:min(600px,94vw);max-height:92vh;overflow:auto;background:rgba(18,20,24,.98);border:2px solid #ffd24a;border-radius:14px;padding:18px 22px;color:#efe7d2;font:500 17px/1.35 'Saira Condensed',system-ui,sans-serif}
      #avPlaca h2{margin:0 0 8px;color:#ffd24a;font:800 26px 'Saira Condensed',system-ui,sans-serif} #avPlaca ol{margin:6px 0 10px;padding-left:22px} #avPlaca li{margin:3px 0} #avPlaca code{background:#000;padding:1px 6px;border-radius:4px;color:#9fe08a;user-select:all} #avPlaca .r{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:12px}</style>
      <div class="c" role="dialog" aria-modal="true"><h2>${E?'The game can run much faster':'El juego puede andar mucho más rápido'}</h2>
      <p>${E?`The last battle ran slow and the game is drawing with <b>${corto}</b>, the graphics built into the processor. If your PC also has an NVIDIA or AMD card, do this once:`:`La última batalla anduvo lenta y el juego está dibujando con la <b>${corto}</b>, la placa integrada del procesador. Si tu PC tiene además una NVIDIA o una AMD, hacé esto una sola vez:`}</p>
      ${win?`<ol>${E?`<li>Open Windows <b>Settings → System → Display → Graphics</b>.</li><li>Find your browser (or add it with <b>Browse</b>) and open <b>Options</b>.</li><li>Choose <b>High performance</b> and save.</li><li>Close the browser completely and open it again.</li>`:`<li>Abrí <b>Configuración de Windows → Sistema → Pantalla → Gráficos</b>.</li><li>Buscá tu navegador (o agregalo con <b>Examinar</b>) y entrá en <b>Opciones</b>.</li><li>Elegí <b>Alto rendimiento</b> y guardá.</li><li>Cerrá el navegador del todo y volvé a abrirlo.</li>`}</ol>
      <p>${E?'If it still uses the same one, in Chrome or Edge open':'Si sigue usando la misma, en Chrome o Edge abrí'} <code>chrome://flags/#force-high-performance-gpu</code>, ${E?'set it to <b>Enabled</b> and restart. The installed app uses the same setting.':'ponelo en <b>Enabled</b> y reiniciá. La app instalada usa la misma opción.'}</p>`:`<p>${E?'In your system settings, choose the dedicated card for the browser. On a Mac it is automatic: plug in the charger.':'En la configuración del sistema elegí la placa dedicada para el navegador. En Mac es automático: enchufá el cargador.'}</p>`}
      <p>${E?'If you only have this one, use <b>Low</b> quality in Settings.':'Si tenés solo esta, usá calidad <b>Baja</b> en Ajustes.'}</p>
      <div class="r"><button class="go alt" data-n>${E?"Don't show again":'No mostrar más'}</button><button class="go" data-o>${E?'Got it':'Entendido'}</button></div></div>`;
    document.body.appendChild(D); const sale=()=>{ removeEventListener('keydown',k,true); D.remove(); }, k=e=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); sale(); } }; addEventListener('keydown',k,true);
    D.querySelector('[data-o]').onclick=sale; D.querySelector('[data-n]').onclick=()=>{ try{ localStorage.setItem(LSK,'0'); }catch(e){} sale(); }; D.querySelector('[data-o]').focus(); }
})();
