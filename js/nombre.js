/* ---------- Nombre de jugador único (31/12/2026, pedido de Sebastián: "que de alguna forma se logueen o cambien su nombre de usuario y que sea único, así es más limpia la estadística") ----------
   Al que vuelve y no tiene nombre (o tiene uno puesto por el juego, Jugador1234) se le pide en el hangar, ya terminado el entrenamiento. Si cierra, se le pide de nuevo en la próxima visita.
   Único: Firestore nombres/<clave> = {u: como lo escribió, o: uid, t}. La clave va sin tildes, mayúsculas ni signos, así «Yaguá» y «yagua» son el mismo. Lo reserva la cuenta, también la invisible.
   El nombre viaja en PROG.nom, así es el mismo en todos los aparatos de la cuenta. Los que ya tenían nombre lo reservan solos al entrar; si otro lo tomó antes, se les pide uno nuevo.
   En itch.io y CrazyGames no hay cuenta: ahí el nombre queda solo en ese navegador y no se reserva. Sin red o sin las reglas publicadas, el nombre se guarda igual y se reserva después.
   Va después de elegir.js y antes de ajustes.js. NOMBRE.base = la colección (las pruebas ponen una de mentira). */
const NOMBRE=(()=>{
  const T=(a,b)=>window.LANG==='en'?b:a, LSs=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
  // Tiene que dar lo mismo que sinSignos() de firestore.rules: si cambia acá, cambiar allá (si no coinciden, Firebase rechaza el nombre)
  const TIL=[[/[áàäâãå]/gi,'a'],[/[éèëê]/gi,'e'],[/[íìïî]/gi,'i'],[/[óòöôõ]/gi,'o'],[/[úùüû]/gi,'u'],[/ñ/gi,'n'],[/ç/gi,'c']];
  const clave=n=>TIL.reduce((a,[r,l])=>a.replace(r,l),String(n||'').normalize('NFC')).replace(/[^a-zA-Z0-9]/g,'').toLowerCase().slice(0,16);
  const auto=n=>/^(Jugador|Player)\d{4}$/.test(n||''), mio=()=>nube.on&&nube.ok&&nube.user?nube.user.uid:'';
  const N={estado:'',sug:'',visto:false,base:()=>firebase.firestore().collection('nombres'),clave,auto}; let hecho='', pausa=0, fuera=false, yendo=false;
  const ref=k=>N.base().doc(k), corre=f=>N.tx?N.tx(f):firebase.firestore().runTransaction(f);
  function guarda(n){ netName=n; LSs('tw-name',n); if(PROG&&PROG.nom!==n){ PROG.nom=n; saveProg(); } nubeChip(); }
  // reserva: 'ok', 'ocupado', 'corto' o 'sinred' (sin cuenta, sin conexión o sin reglas: vale acá y se intenta después)
  async function tomar(n){ const k=clave(n), u=mio(); if(k.length<3) return 'corto'; if(!u||fuera) return 'sinred';
    const vieja=PROG&&clave(PROG.nom)!==k?clave(PROG.nom):'';
    try{ const r=await corre(async tx=>{ const a=await tx.get(ref(k)), v=vieja.length>=3?await tx.get(ref(vieja)):null; if(a.exists&&a.data().o!==u) return 'ocupado';
        if(v&&v.exists&&v.data().o===u) tx.delete(ref(vieja)); if(!a.exists||a.data().u!==n) tx.set(ref(k),{u:n,o:u,t:firebase.firestore.FieldValue.serverTimestamp()}); return 'ok'; });
      if(r==='ok') hecho=u; return r; }
    catch(e){ if(e&&e.code==='permission-denied') fuera=true; return 'sinred'; } }
  // antes de pasar de la cuenta invisible a una que ya existía: suelta el nombre para que lo tome la otra
  N.soltar=async()=>{ const u=mio(), k=clave(PROG&&PROG.nom); if(!u||k.length<3||fuera) return; pausa=Date.now()+9000; hecho=''; try{ const s=await ref(k).get(); if(s.exists&&s.data().o===u) await ref(k).delete(); }catch(e){} };
  async function repasa(){ const u=mio(); if(yendo||!PROG||Date.now()<pausa) return; if(PROG.nom&&PROG.nom!==netName) { netName=PROG.nom; LSs('tw-name',netName); }
    if(!netName||auto(netName)){ N.estado='falta'; return; } if(!u||hecho===u) return; yendo=true; const n=netName, r=await tomar(n); yendo=false; if(u!==mio()||n!==netName) return;
    if(r==='ok'){ guarda(n); N.estado='ok'; } else if(r==='ocupado'){ N.estado='ocupado'; hecho=u; } else if(r==='corto'){ N.estado='falta'; hecho=u; } else { N.estado='pend'; pausa=Date.now()+60e3; } }
  N.repasa=repasa;
  const st=document.createElement('style'); st.textContent=`#nomB{position:fixed;inset:0;z-index:67;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.6);padding:12px} #nomB .c{width:min(460px,94vw);max-height:94vh;overflow:auto;box-sizing:border-box;background:#16180f;border:1px solid #8d8a5c;border-radius:5px;padding:20px 24px;color:#efe7d2;font:500 17px/1.35 'Saira Condensed',TWIco,system-ui,sans-serif}
  #nomB h2{margin:0 0 6px;color:#f0ead6;font-size:26px} #nomB p{margin:0 0 12px} #nomB input{width:100%;box-sizing:border-box;font-size:20px} #nomB .e{min-height:22px;margin:6px 0 8px;color:#ffb35a} #nomB .e.ok{color:#a8d77c} #nomB .g{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px} #nomB .g:empty{display:none}
  #nomB .r{display:flex;flex-wrap:wrap;gap:10px;align-items:center} #nomB .r .go{margin:0;flex:1 1 170px} #nomB .n{background:none;border:0;color:#cfc6b0;font:inherit;text-decoration:underline;cursor:pointer;padding:8px} body.movil #nomB .c{padding:10px 16px} body.movil #nomB p{margin-bottom:6px}
  .nomF{display:flex;align-items:center;gap:12px;flex-wrap:wrap} .nomF b{font-size:19px}`; document.head.appendChild(st);
  N.pedir=(listo,no)=>{ const ant=document.getElementById('nomB'); if(ant) ant.remove(); window.gustaPausa=true; N.visto=true; const D=document.createElement('div'); D.id='nomB'; D.setAttribute('data-notr',''); document.body.appendChild(D); const viejo=netName&&!auto(netName)?netName:'';
    const sale=()=>{ removeEventListener('keydown',tk,true); D.remove(); }, tk=e=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); sale(); if(no) no(); } else e.stopPropagation(); }; addEventListener('keydown',tk,true);
    const oc=N.estado==='ocupado'; D.innerHTML=`<div class="c" role="dialog" aria-modal="true" aria-labelledby="nomT"><h2 id="nomT">${viejo&&!oc?T('Cambiar tu nombre','Change your name'):T('Elegí tu nombre de jugador','Choose your player name')}</h2>
      <p>${oc?T(`Ya hay otra persona que se llama <b>${escH(viejo)}</b>. Elegí uno que sea solo tuyo.`,`Someone else is already called <b>${escH(viejo)}</b>. Choose one that is yours alone.`):T('Es solo tuyo: nadie más lo puede usar. Así te ven en las batallas.','It is yours alone: nobody else can use it. This is how others see you in battle.')}</p>
      <form><input class="txt" maxlength="16" autocomplete="nickname" aria-label="${T('Nombre de jugador','Player name')}" placeholder="${T('Ej.: Yaguareté77','E.g. Jaguar77')}"><div class="e" role="status"></div><div class="g"></div><div class="r"><button class="go" type="submit">${T('Guardar','Save')}</button><button class="n" type="button" data-x>${T('Ahora no','Not now')}</button></div></form></div>`;
    const inp=D.querySelector('input'), er=D.querySelector('.e'), g=D.querySelector('.g'), bt=D.querySelector('[type=submit]'); inp.value=oc?'':viejo||cleanName(N.sug); setTimeout(()=>inp.focus(),50);
    const di=(t,ok)=>{ er.textContent=t; er.classList.toggle('ok',!!ok); }; let tm=0;
    const ocup=n=>{ di(T('Ese nombre ya lo usa otra persona. Probá con otro:','Someone else already uses that name. Try another:')); g.innerHTML=''; const b=cleanName(n).slice(0,13).trim(); for(let i=0;i<3;i++){ const q=document.createElement('button'); q.type='button'; q.className='hgB'; q.textContent=b+(10+Math.floor(Math.random()*890)); q.onclick=()=>{ inp.value=q.textContent; g.innerHTML=''; di(''); inp.focus(); }; g.append(q); } };
    inp.oninput=()=>{ clearTimeout(tm); g.innerHTML=''; di(''); const n=cleanName(inp.value), k=clave(n), u=mio(); if(k.length<3||!u||fuera) return; tm=setTimeout(async()=>{ try{ const s=await ref(k).get(); if(clave(inp.value)!==k||!D.isConnected) return; if(s.exists&&s.data().o!==u) ocup(n); else di(T('Está libre','Available'),1); }catch(e){} },450); };
    D.querySelector('[data-x]').onclick=()=>{ sale(); if(no) no(); };
    D.querySelector('form').onsubmit=async e=>{ e.preventDefault(); clearTimeout(tm); const n=cleanName(inp.value); if(auto(n)||clave(n).length<3){ di(T('Poné al menos 3 letras o números','Use at least 3 letters or numbers')); return; } bt.disabled=true; di(T('Guardando…','Saving…'),1); yendo=true; const r=await tomar(n); yendo=false; if(!D.isConnected) return; bt.disabled=false;
      if(r==='ocupado'){ ocup(n); return; } guarda(n); N.estado=r==='ok'?'ok':'pend'; if(listo){ sale(); listo(); return; }
      if(state==='menu') mainMenu();
      if(!nube.on||!nube.user||!nube.user.isAnonymous||PLATAFORMA.id!=='web'){ sale(); return; }   // con cuenta ya está
      D.querySelector('.c').innerHTML=`<h2 id="nomT">${T('Listo','Done')}, ${escH(n)}</h2><p>${T('Si además iniciás sesión con Google o mail, seguís con tus tanques en cualquier compu o celular y no los perdés si se borra el navegador.','If you also sign in with Google or e-mail, you keep your tanks on any computer or phone, even if the browser data is erased.')}</p><div class="r"><button class="go" data-s>${T('Iniciar sesión','Sign in')}</button><button class="n" data-x>${T('Seguir jugando','Keep playing')}</button></div>`;
      D.querySelector('[data-x]').onclick=sale; D.querySelector('[data-s]').onclick=()=>{ sale(); nubeAbrir(); }; D.querySelector('[data-s]').focus(); }; };
  let q=0; setInterval(()=>{ try{ if(!nube.on||!PROG||PROG.train) return; repasa(); const pide=N.estado==='falta'||N.estado==='ocupado'; if(N.visto||!pide||!((PROG.stats||{}).battles>=1)||(nube.busca&&!nube.ok)||!window.hangarLibre){ q=0; return; } q=hangarLibre()?q+1:0; if(q>=3){ q=0; N.pedir(); } }catch(e){} },1000);
  // Ajustes: el nombre se cambia desde la misma ventana
  { const _r=renderSettings; renderSettings=function(){ const r=_r.apply(this,arguments); const i=$('setName'); if(i&&i.tagName==='INPUT'){ const d=document.createElement('div'); d.className='nomF'; d.setAttribute('data-notr',''); d.innerHTML=`<b>${netName?escH(netName):T('Todavía no elegiste','Not chosen yet')}</b><button class="hgB" id="setName">${netName&&!auto(netName)?T('Cambiar','Change'):T('Elegir nombre','Choose name')}</button>`; i.replaceWith(d); d.querySelector('button').onclick=()=>N.pedir(()=>{ if(state==='menu') mainMenu(); else renderSettings(); }); } return r; }; }
  { const _w=wireOnlineMenu; wireOnlineMenu=function(){ const r=_w.apply(this,arguments), i=$('onName'); if(i){ i.readOnly=true; i.style.cursor='pointer'; i.onclick=()=>N.pedir(()=>{ const x=$('onName'); if(x) x.value=netName; }); } return r; }; }
  return N; })();
window.NOMBRE=NOMBRE;
