/* ---------- Quién se conecta (30/12/2026, pedido de Sebastián: "un programita para ver las conexiones, usuarios, progresos… solo para nuestras estadísticas") ----------
   Cada aparato manda a Firestore dos papelitos: conex/<sesión> (esta visita, se refresca cada 90 s mientras la pestaña está a la vista) y fichas/<aparato>
   (cómo va su progreso; al entrar, al terminar cada batalla y al irse). Sin mail, sin ubicación: solo el nombre que eligió en el juego, su avance, el aparato y la zona horaria.
   Los lee únicamente la cuenta de Sebastián (firestore.rules) desde /panel/. Se apaga en Ajustes (tw2_sinStats). No corre en localhost ni si el navegador pide no ser seguido.
   Una ficha por persona, no por aparato: la primera cuenta que entra usa el id del aparato (tw2_cxD) y cada otra cuenta tiene el suyo (tw2_cxD@<cuenta>, con sus visitas y su tiempo).
   Así, en una compu compartida, nadie pisa la ficha de otro; y en la de Sebastián solo se marcan como suyas («yo») sus visitas, no las de otra cuenta que entre ahí.
   Si las reglas nuevas no están publicadas, Firestore dice que no y deja de insistir. */
const CONEX={on:false,id:'',d:'',err:0,prueba:null};
(()=>{
  const g=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, s=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
  const azar=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const local=/^(localhost|127\.|\[|$)/.test(location.hostname), libre=()=>g('tw2_sinStats')!=='1'&&navigator.doNotTrack!=='1'&&!navigator.globalPrivacyControl;
  let t0=Date.now(); let seg=0, segA=0, bat0=null, ult=0, ubat=-1, nueva=false;
  const cor=(x,n)=>String(x==null?'':x).slice(0,n), num=x=>Math.max(0,Math.min(1e9,Math.round(+x||0)));
  const nb=()=>(PROG&&PROG.stats&&PROG.stats.battles)||0;
  function placa(){ try{ const c=renderer.getContext(), x=c.getExtension('WEBGL_debug_renderer_info'), q=String(c.getParameter(x?x.UNMASKED_RENDERER_WEBGL:c.RENDERER)); return cor((q.match(/ANGLE \([^,]*, *([^,(]+)/)||[,q])[1].trim(),60); }catch(e){ return ''; } }
  const cuenta=()=>!nube.user?'no':nube.user.isAnonymous?'inv':'si', nombre=()=>cor(window.NOMBRE&&NOMBRE.estado==='ocupado'?'':netName||'',24);
  const donde=()=>state==='intro'?'intro':tut?'tutorial':['play','deploy','spectate','paused','brief','end','lesson'].includes(state)?(net.on?'batalla en línea':'batalla'):state==='menu'?(menuScreen==='home'?'inicio':'hangar'):cor(state,16);
  const conCta=()=>nube.user&&!nube.user.isAnonymous?String(nube.user.uid):'';
  const suya=()=>!!(window.superUser&&superUser.mio&&superUser.de===conCta());   // la cuenta que entró es la de Sebastián (libre.js)
  const yo=()=>!!(window.superUser&&superUser.on&&(suya()||!conCta()));
  let suf='';   // '' = la persona del aparato; '@xxxx' = otra cuenta en el mismo aparato
  function persona(){ const u=conCta(); if(!u) return ''; const k=u.slice(0,10), due=g('tw2_cxO'); if(due===k) return ''; if(!due&&(g('tw2_super')!=='1'||suya())){ s('tw2_cxO',k); return ''; } return '@'+k; }
  const listo=()=>!nube.busca&&!(nube.on&&!nube.user&&g('tw2_cta')==='1')&&!(conCta()&&nube.user.emailVerified&&window.superUser&&superUser.de!==conCta());   // la cuenta y su progreso ya cargaron
  const comun=()=>({d:CONEX.d,u:nombre(),c:cuenta(),v:cor(window.GAME_V,16),pl:cor(PLATAFORMA.id,12),mov:!!(typeof MOVIL!=='undefined'&&MOVIL),lang:cor(window.LANG||'es',5),zh:cor((Intl.DateTimeFormat().resolvedOptions()||{}).timeZone,40),yo:yo(),t:firebase.firestore.FieldValue.serverTimestamp()});
  const visita=()=>Object.assign(comun(),{ini:t0,s:donde(),seg:num(seg),bs:num(nb()-(bat0||0)),nueva,na:cor(chosenNation,8),m:donde().startsWith('batalla')?cor(builtKey,24):'',gpu:placa(),gfx:cor(gfx,8),px:cor(innerWidth+'x'+innerHeight,12)});
  function ficha(){ const P=PROG, S=P.stats||{}, own=Object.keys(P.owned||{}).filter(k=>VEH[k]); let fav='', fb=-1; for(const k in P.txp||{}) if(VEH[k]&&P.txp[k]>fb){ fb=P.txp[k]; fav=k; } if(!fav) fav=(garageOf(chosenNation)||[])[0]||'';
    return Object.assign(comun(),{p0:Math.floor(+g('tw2_cxP'+suf))||t0,nv:num(g('tw2_cxN'+suf)),b:num(S.battles),w:num(S.wins),xp:num(P.pxp),yp:num(P.yp),tk:num(own.length),inv:num(Object.keys(P.unlocked||{}).length),ent:P.train?Math.min(3,num(S.battles)):9,mi:num(Object.keys(P.camp||{}).length),na:cor(chosenNation,8),fav:VEH[fav]&&!P.train?cor(VEH[fav].label,40):'',seg:num(segA+seg)}); }
  const manda=(col,id,o)=>CONEX.prueba?CONEX.prueba(col,id,o):firebase.firestore().collection(col).doc(id).set(o).catch(e=>{ CONEX.err++; if(e&&e.code==='permission-denied') CONEX.on=false; });
  function avisa(){ if(!CONEX.on||!PROG||!libre()) return; ult=Date.now(); manda('conex',CONEX.id,visita()); }
  function guarda(){ if(!CONEX.on||!PROG||!libre()) return; ubat=nb(); manda('fichas',CONEX.d,ficha()); }
  function empieza(){ if(CONEX.on||!nube.on&&!CONEX.prueba||!PROG||!window.crypto||!libre()) return; suf=persona(); segA=+g('tw2_cxS'+suf)||0; CONEX.d=g('tw2_cxD'+suf)||''; if(!/^[0-9a-f]{24}$/.test(CONEX.d)){ CONEX.d=azar(); s('tw2_cxD'+suf,CONEX.d); s('tw2_cxP'+suf,String(t0)); nueva=true; } s('tw2_cxN'+suf,String((+g('tw2_cxN'+suf)||0)+1));
    CONEX.id=azar(); bat0=nb(); CONEX.on=true; avisa(); guarda(); }
  window.conexEmpieza=empieza; CONEX.ficha=ficha; CONEX.visita=visita;
  // cuenta los segundos con el juego a la vista y refresca
  // si entra otra cuenta en el mismo aparato, cierra la visita y abre una nueva a nombre de esa
  function cambia(){ if(!CONEX.on||!listo()||persona()===suf) return; segG(); CONEX.on=false; seg=0; ult=0; ubat=-1; nueva=false; t0=Date.now(); empieza(); }
  CONEX.cambia=cambia;
  setInterval(()=>{ cambia(); if(!CONEX.on||document.hidden||!listo()) return; seg+=5; if(Date.now()-ult>90e3) avisa(); if(nb()!==ubat&&state!=='play') guarda(); },5000);
  const segG=()=>s('tw2_cxS'+suf,String(segA+seg));   // en el celular «pagehide» muchas veces no llega: se guarda también al esconder la página
  document.addEventListener('visibilitychange',()=>{ if(CONEX.on&&document.hidden){ segG(); avisa(); guarda(); } });
  addEventListener('pagehide',()=>{ if(CONEX.on) segG(); });
  if(!local) (function espera(){ setTimeout(()=>{ if(!PROG||state==='intro'&&Date.now()-t0<60e3||!listo()&&Date.now()-t0<60e3||typeof LISTO!=='undefined'&&LISTO.telon){ espera(); return; } empieza(); },4000); })();
  // Ajustes: se puede apagar
  { const _r=renderSettings; renderSettings=function(){ const r=_r.apply(this,arguments); try{ const f=document.getElementById('fluA'), a=f?f.closest('label'):document.getElementById('gfxR'); if(a&&!document.getElementById('cxA')){ const l=document.createElement('label'); l.className='chk'; l.setAttribute('data-notr','');
      l.innerHTML=`<input type="checkbox" id="cxA" ${g('tw2_sinStats')==='1'?'':'checked'}> ${window.LANG==='en'?'Share usage statistics with the developers (visits and progress, never your e-mail)':'Compartir estadísticas de uso con los que hacen el juego (visitas y avance, nunca tu mail)'}`; a.insertAdjacentElement('afterend',l);
      l.querySelector('input').onchange=e=>{ s('tw2_sinStats',e.target.checked?'0':'1'); if(!e.target.checked) CONEX.on=false; else if(!local) empieza(); }; } }catch(e){ console.warn('conexiones',e); } return r; }; }
})();
