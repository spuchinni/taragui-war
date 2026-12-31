// "Dar opinión" (semana 4 del plan, pedido de Sebastián): botón en el menú principal, en el menú de Esc y en el resumen de la batalla.
// Formulario corto: cómo te pareció (1–5), qué es (error, idea, me gustó, otro), texto y contacto opcional.
// Se guarda en Firestore en `opiniones` (las reglas solo dejan crear, nadie lee desde el juego: Sebastián las ve en /panel/, solapa Opiniones).
// Ojo: `nube` es const, no existe como window.nube (hasta el 30/12/2026 se preguntaba así y ninguna opinión salía del navegador).
// Sin conexión o si falla, queda en el navegador (tw2_opin) y se manda sola la próxima vez que se abre el juego.
(function(){
  const GLOBO='<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" style="vertical-align:-.22em" aria-hidden="true"><path d="M4 4h16v12H11l-5 4v-4H4zM8 8.500h8M8 12h5"/></svg>';
  const EN=()=>window.LANG==='en';
  const LSg=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, LSs=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
  const VER=(()=>{ try{ const s=document.querySelector('script[src*="opinion.js"]'); return (s&&/[?&]v=([^&]+)/.exec(s.src)||[])[1]||''; }catch(e){ return ''; } })();
  const CATS=[['error','','Algo anda mal','Something is broken'],['idea','','Una idea','An idea'],['bien','','Me gustó','I liked it'],['otro','','Otra cosa','Something else']];
  const st=document.createElement('style'); st.textContent=`
    #opBox{position:fixed;inset:0;z-index:66;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.75);padding:12px}
    #opBox .card{width:min(560px,96vw);max-height:92vh;overflow:auto;background:rgba(18,20,24,.97);border:2px solid #ffd24a;border-radius:14px;padding:16px 20px;color:#fff;font:600 17px 'Saira Condensed',TWIco,system-ui,sans-serif}
    #opBox h2{margin:0 0 4px;font:800 28px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#ffd24a;text-align:center} #opBox .sub{text-align:center;color:#cfc6b0;margin:0 0 10px}
    #opBox .lbl{margin:10px 0 4px;color:#cfc6b0;font-size:15px;letter-spacing:.04em}
    #opBox .stars{display:flex;gap:6px;justify-content:center} #opBox .stars b{font-size:34px;cursor:pointer;filter:grayscale(1) opacity(.45);transition:transform .1s} #opBox .stars b.on{filter:none} #opBox .stars b:hover{transform:scale(1.15)}
    #opBox .cats{display:flex;flex-wrap:wrap;gap:6px;justify-content:center} #opBox .cats button{background:#2a2c30;border:1px solid #555;border-radius:18px;color:#fff;padding:5px 12px;font:600 16px 'Saira Condensed',TWIco,system-ui,sans-serif;cursor:pointer}
    #opBox .cats button.on{background:#ffd24a;color:#111;border-color:#ffd24a}
    #opBox textarea,#opBox input{width:100%;box-sizing:border-box;background:#0e0f12;border:1px solid #555;border-radius:8px;color:#fff;padding:8px 10px;font:500 16px TWIco,system-ui,sans-serif}
    #opBox textarea{height:110px;resize:vertical} #opBox .cnt{text-align:right;font-size:13px;color:#888}
    #opBox .row{display:flex;gap:10px;justify-content:center;margin-top:12px} #opBox .row button{min-width:150px}
    #opBox .msg{text-align:center;margin-top:8px;min-height:20px;color:#ffb0a0}
    #opBox .ok{text-align:center;font-size:20px;padding:20px 0} #opBox .ok b{display:block;font-size:44px}
    body.movil #opBox .card{zoom:.75}
    .opB{margin-left:14px}
    #opP{display:block;margin:10px auto 0;background:none;border:none;color:#cfc6b0;font:600 15px 'Saira Condensed',TWIco,system-ui,sans-serif;cursor:pointer;text-decoration:underline}`;
  document.head.appendChild(st);
  const box=document.createElement('div'); box.id='opBox'; box.setAttribute('data-notr',''); document.body.appendChild(box);
  let lastSent=0;
  function ctx(){ let b=0; try{ b=(PROG&&PROG.stats&&PROG.stats.battles)||0; }catch(e){}
    return {v:VER.slice(0,20), b:Math.min(99999,b|0), e:(typeof curEra!=='undefined'?curEra|0:0), m:String((typeof builtKey!=='undefined'&&builtKey)||'').slice(0,32),
      tk:String((typeof player!=='undefined'&&player&&player.T&&player.T.label)||'').slice(0,40), mov:typeof MOVIL!=='undefined'&&!!MOVIL, lang:EN()?'en':'es',
      ua:String(navigator.userAgent||'').slice(0,160), w:innerWidth|0, h:innerHeight|0}; }
  // cola local: lo que no se pudo mandar
  const qGet=()=>{ try{ return JSON.parse(LSg('tw2_opin')||'[]'); }catch(e){ return []; } }, qSet=a=>LSs('tw2_opin',JSON.stringify(a.slice(-10)));
  // quién la manda, para poder contestarle: el aparato (el mismo id al azar de conexiones.js) y el nombre de jugador. No va si apagó las estadísticas.
  const quien=()=>{ try{ if(LSg('tw2_sinStats')==='1'||navigator.doNotTrack==='1'||navigator.globalPrivacyControl) return {}; const d=(typeof CONEX!=='undefined'&&CONEX.d)||LSg('tw2_cxD')||''; if(!/^[0-9a-f]{24}$/.test(d)) return {};
    return {d,u:String((typeof netName!=='undefined'&&netName)||(nube.user&&!nube.user.isAnonymous&&nube.user.displayName)||'').slice(0,24)}; }catch(e){ return {}; } };
  function send(d){ if(!(typeof nube!=='undefined'&&nube.on&&window.firebase&&firebase.firestore)||!navigator.onLine) return Promise.reject(new Error('sin red'));
    const doc=Object.assign({},d,{t:firebase.firestore.FieldValue.serverTimestamp()});
    const C=firebase.firestore().collection('opiniones'), va=C.add(doc).catch(e=>{ if(!(e&&e.code==='permission-denied'&&'d' in doc)) throw e; delete doc.d; delete doc.u; return C.add(doc); });   // con las reglas viejas publicadas: va sin el nombre
    return Promise.race([va,new Promise((_,r)=>setTimeout(()=>r(new Error('tiempo')),9000))]); }
  function flush(){ const q=qGet(); if(!q.length) return; const d=q[0]; send(d).then(()=>{ qSet(qGet().slice(1)); setTimeout(flush,1500); }).catch(()=>{}); }
  setTimeout(flush,8000);

  function open(from,r0){ const en=EN(); let rate=r0|0, cat='';
    if(document.pointerLockElement) try{ document.exitPointerLock(); }catch(e){}
    box.innerHTML=`<div class="card"><h2>${en?'Give feedback':'Dar opinión'}</h2><p class="sub">${en?'Read by the developer. Thanks for helping make TaraWar better!':'Lo lee el que hace el juego. ¡Gracias por ayudar a mejorar TaraWar!'}</p>
      <div class="lbl">${en?'How do you like the game?':'¿Qué te parece el juego?'}</div><div class="stars">${[1,2,3,4,5].map(i=>`<b data-r="${i}"></b>`).join('')}</div>
      <div class="lbl">${en?'What is it about?':'¿De qué se trata?'}</div><div class="cats">${CATS.map(c=>`<button data-c="${c[0]}">${c[1]} ${en?c[3]:c[2]}</button>`).join('')}</div>
      <div class="lbl">${en?'Tell us (what happened, where, what you would change)':'Contanos (qué pasó, dónde, qué cambiarías)'}</div><textarea id="opT" maxlength="1500"></textarea><div class="cnt" id="opN">0 / 1500</div>
      <div class="lbl">${en?'Contact, if you want a reply (optional): email, Instagram…':'Contacto si querés respuesta (opcional): mail, Instagram…'}</div><input id="opC" maxlength="120">
      ${quien().d?`<p class="sub" style="margin:10px 0 0;font-size:15px">${en?'Your player name is sent along, so we can reply to you here in the game.':'Va con tu nombre de jugador, así te podemos contestar acá mismo en el juego.'}</p>`:''}
      <div class="msg" id="opM"></div>
      <div class="row"><button class="go" id="opS">${en?'Send':'Enviar'}</button><button class="go alt" id="opX">${en?'Cancel':'Cancelar'}</button></div></div>`;
    box.style.display='flex';
    const stars=[...box.querySelectorAll('.stars b')], paint=()=>stars.forEach(s=>s.classList.toggle('on',+s.dataset.r<=rate));
    stars.forEach(s=>s.onclick=()=>{ rate=+s.dataset.r; paint(); }); paint();
    if(from==='cartel') box.querySelector('.sub').textContent=en?'What would you improve? Write it here, or just send the stars.':'¿Qué mejorarías? Escribilo acá, o mandá solo las estrellas.';
    box.querySelectorAll('.cats button').forEach(b=>b.onclick=()=>{ cat=b.dataset.c; box.querySelectorAll('.cats button').forEach(x=>x.classList.toggle('on',x===b)); });
    const T=box.querySelector('#opT'), N=box.querySelector('#opN'), M=box.querySelector('#opM');
    T.oninput=()=>{ N.textContent=T.value.length+' / 1500'; }; setTimeout(()=>{ try{ T.focus(); }catch(e){} },50);
    box.querySelectorAll('textarea,input').forEach(el=>el.addEventListener('keydown',e=>e.stopPropagation()));   // que no manejen el tanque mientras escriben
    const close=()=>{ box.style.display='none'; if(from==='pause'&&state==='paused'&&typeof pausePanel==='function') pausePanel(); };
    box.querySelector('#opX').onclick=close;
    box.querySelector('#opS').onclick=()=>{ const txt=T.value.trim();
      if(!rate&&!txt){ M.textContent=en?'Pick the stars or write something.':'Elegí las estrellas o escribí algo.'; return; }
      if(Date.now()-lastSent<30000){ M.textContent=en?'Wait a few seconds before sending another one.':'Esperá unos segundos para mandar otra.'; return; }
      lastSent=Date.now();
      const d=Object.assign({r:rate,c:cat||'otro',x:txt.slice(0,1500),k:box.querySelector('#opC').value.trim().slice(0,120),de:from||'menu'},ctx(),quien());
      const done=sent=>{ gSet({ok:1,b:nb(),t:Date.now()}); box.querySelector('.card').innerHTML=`<div class="ok"><b></b>${sent?(en?'Sent. Thank you!':'¡Enviado, gracias!'):(en?'Saved: it will be sent when you are online.':'Guardado: se manda solo cuando haya conexión.')}</div><div class="row"><button class="go" id="opX2">${en?'Close':'Cerrar'}</button></div>`;
        box.querySelector('#opX2').onclick=close; };
      M.textContent=en?'Sending…':'Enviando…';
      send(d).then(()=>done(true)).catch(()=>{ const q=qGet(); q.push(d); qSet(q); done(false); }); };
  }
  window.darOpinion=open;
  // Cartel «¿Te está gustando?» (30/12/2026, pedido de Sebastián): en el hangar, después de una batalla, con el entrenamiento terminado y nada más en pantalla. Una vez por sesión.
  // Primera vez con 5 batallas; después cada 12 batallas y 3 días, o 40 y 21 días si ya mandó una opinión. «No preguntar más» lo apaga. tw2_gusta={b,t,ok,no}. gustaVer() en la consola lo muestra.
  let jugo=false, salio=false, quieto=0;
  const nb=()=>{ try{ return (PROG&&PROG.stats&&PROG.stats.battles)||0; }catch(e){ return 0; } };
  const gGet=()=>{ try{ return JSON.parse(LSg('tw2_gusta')||'{}')||{}; }catch(e){ return {}; } }, gSet=o=>LSs('tw2_gusta',JSON.stringify(Object.assign(gGet(),o)));
  const toca=()=>{ const g=gGet(), n=nb(); if(g.no||n<5) return false; return !g.t||n-g.b>=(g.ok?40:12)&&Date.now()-g.t>=(g.ok?21:3)*864e5; };
  const libre=()=>{ if(document.hidden||state!=='menu'||menuScreen!=='hangar'||net.on||!PROG||PROG.train||document.getElementById('guia')) return false; const p=document.getElementById('hgPlay'); if(!p) return false;
    const r=p.getBoundingClientRect(), e=r.width&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return !!e&&(e===p||p.contains(e)); };
  window.hangarLibre=libre;
  setInterval(()=>{ try{ if(!jugo||salio||window.gustaPausa||!(typeof nube!=='undefined'&&nube.on)||!toca()) return; quieto=libre()?quieto+1:0; if(quieto>=4) gusta(); }catch(e){} },1000);
  function gusta(){ const en=EN(); salio=true; gSet({b:nb(),t:Date.now()}); const D=document.createElement('div'); D.id='gusta'; D.setAttribute('data-notr','');
    D.innerHTML=`<style>#gusta{position:fixed;inset:0;z-index:66;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);padding:12px} #gusta .c{width:min(460px,94vw);max-height:92vh;overflow:auto;box-sizing:border-box;background:rgba(18,20,24,.97);border:2px solid #ffd24a;border-radius:14px;padding:18px 22px;color:#efe7d2;text-align:center;font:500 18px/1.35 'Saira Condensed',TWIco,system-ui,sans-serif}
      #gusta h2{margin:0 0 6px;color:#ffd24a;font:800 28px 'Saira Condensed',TWIco,system-ui,sans-serif} #gusta p{margin:0 0 10px} #gusta .s{display:flex;justify-content:center;gap:4px;margin:0 0 12px} #gusta .s button{background:none;border:0;padding:4px 6px;font-size:36px;line-height:1;color:#ffd24a;opacity:.45;cursor:pointer} #gusta .s button.on{opacity:1}
      #gusta .r{display:flex;gap:16px;justify-content:center;align-items:center;flex-wrap:wrap} #gusta .n{background:none;border:0;color:#cfc6b0;font:600 15px 'Saira Condensed',TWIco,system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:8px}</style>
      <div class="c" role="dialog" aria-modal="true" aria-labelledby="gusT"><h2 id="gusT">${en?'Are you enjoying TaraWar?':'¿Te está gustando TaraWar?'}</h2>
      <p>${en?'The game is still in development and your suggestions help improve it. How many stars would you give it?':'El juego está en desarrollo y tus sugerencias ayudan a mejorarlo. ¿Cuántas estrellas le ponés?'}</p>
      <div class="s">${[1,2,3,4,5].map(i=>`<button data-r="${i}" aria-label="${i} ${en?(i>1?'stars':'star'):(i>1?'estrellas':'estrella')}"></button>`).join('')}</div>
      <div class="r"><button class="go" data-e>${en?'Write a suggestion':'Escribir una sugerencia'}</button><button class="go alt" data-x>${en?'Not now':'Ahora no'}</button></div><button class="n" data-n>${en?"Don't ask again":'No preguntar más'}</button></div>`;
    document.body.appendChild(D); const sale=()=>{ removeEventListener('keydown',k,true); D.remove(); }, k=e=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); sale(); } }; addEventListener('keydown',k,true);
    const S=[...D.querySelectorAll('.s button')], pinta=n=>S.forEach(b=>b.classList.toggle('on',+b.dataset.r<=n)); S.forEach(b=>{ b.onmouseenter=b.onfocus=()=>pinta(+b.dataset.r); b.onmouseleave=b.onblur=()=>pinta(0); b.onclick=()=>{ sale(); open('cartel',+b.dataset.r); }; });
    D.querySelector('[data-e]').onclick=()=>{ sale(); open('cartel'); }; D.querySelector('[data-x]').onclick=sale; D.querySelector('[data-n]').onclick=()=>{ gSet({no:1}); sale(); }; D.querySelector('[data-x]').focus(); }
  window.gustaVer=gusta;
  // Respuestas (30/12/2026, pedido de Sebastián: "poder contestarles"): las escribe desde /panel/ en respuestas/<aparato> = {m:[{x,q,t}]}. Solo las busca el que alguna vez mandó una opinión; tw2_opR = la última vista.
  function respuesta(L){ const en=EN(), D=document.createElement('div'); D.id='opRes'; D.setAttribute('data-notr','');
    D.innerHTML=`<style>#opRes{position:fixed;inset:0;z-index:66;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.6);padding:12px} #opRes .c{width:min(520px,94vw);max-height:92vh;overflow:auto;box-sizing:border-box;background:rgba(18,20,24,.97);border:2px solid #ffd24a;border-radius:14px;padding:18px 22px;color:#efe7d2;font:500 18px/1.35 'Saira Condensed',TWIco,system-ui,sans-serif}
      #opRes h2{margin:0 0 10px;color:#ffd24a;text-align:center;font:800 28px 'Saira Condensed',TWIco,system-ui,sans-serif} #opRes .q{margin:0 0 6px;padding-left:10px;border-left:3px solid #6b6552;color:#b9b19b;font-size:16px;overflow-wrap:anywhere} #opRes .x{margin:0 0 16px;white-space:pre-wrap;overflow-wrap:anywhere} #opRes .r{display:flex;gap:12px;justify-content:center;flex-wrap:wrap} body.movil #opRes .c{zoom:.8}</style>
      <div class="c" role="dialog" aria-modal="true" aria-labelledby="opResT"><h2 id="opResT">${en?'We replied to your feedback':'Te contestamos'}</h2><div id="opResL"></div><div class="r"><button class="go" data-x>${en?'Close':'Cerrar'}</button><button class="go alt" data-c>${en?'Reply':'Contestar'}</button></div></div>`;
    const P=D.querySelector('#opResL'); for(const m of L) for(const [c,t] of [['q',m.q],['x',m.x]]) if(t){ const p=document.createElement('p'); p.className=c; p.textContent=String(t).slice(0,1500); P.appendChild(p); }
    document.body.appendChild(D); LSs('tw2_opR',String(Math.max(...L.map(m=>+m.t||0))));
    const sale=()=>{ removeEventListener('keydown',k,true); D.remove(); }, k=e=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); sale(); } }; addEventListener('keydown',k,true);
    D.querySelector('[data-x]').onclick=sale; D.querySelector('[data-c]').onclick=()=>{ sale(); open('respuesta'); }; D.querySelector('[data-x]').focus(); }
  const buscaRes=()=>{ const d=(typeof CONEX!=='undefined'&&CONEX.d)||LSg('tw2_cxD')||''; if(!gGet().ok||!/^[0-9a-f]{24}$/.test(d)||!(typeof nube!=='undefined'&&nube.on&&window.firebase&&firebase.firestore)) return Promise.resolve([]);
    return firebase.firestore().collection('respuestas').doc(d).get().then(s=>{ const v=+LSg('tw2_opR')||0, m=s.exists&&s.data().m; return (Array.isArray(m)?m:[]).filter(x=>x&&x.x&&+x.t>v); }).catch(()=>[]); };
  // espera a que el hangar esté quieto y sin nada encima; con true, la muestra ya
  window.opinionRespuestas=ya=>buscaRes().then(L=>{ if(!L.length) return 0; if(ya===true){ respuesta(L); return L.length; } let n=0; const iv=setInterval(()=>{ try{ n=libre()?n+1:0; if(n>=2){ clearInterval(iv); respuesta(L); } }catch(e){} },1000); return L.length; });
  setTimeout(()=>window.opinionRespuestas(),12000);
  // informe de la prueba de rendimiento (prueba-rendimiento.js): por el mismo camino; de = 'rendimiento'
  window.mandarInforme=x=>{ const d=Object.assign({r:0,c:'otro',x:String(x).slice(0,1500),k:'',de:'rendimiento'},ctx(),quien()); return send(d).then(()=>true).catch(()=>{ const q=qGet(); q.push(d); qSet(q); return false; }); };
  // menú principal: al lado de Novedades
  const _mm=mainMenu; mainMenu=function(){ const r=_mm.apply(this,arguments);
    try{ const cp=document.querySelector('.homeCopy'); if(cp&&!document.getElementById('opB')){ const b=document.createElement('button'); b.className='introL opB'; b.id='opB'; b.setAttribute('data-notr','');
      b.innerHTML=GLOBO+` ${EN()?'Give feedback':'Dar opinión'}`; b.onclick=()=>open('menu'); const nb=document.getElementById('novB'); if(nb) nb.after(b); else cp.prepend(b); } }catch(e){}
    return r; };
  // menú de Esc en la batalla
  const _pp=pausePanel; pausePanel=function(){ const r=_pp.apply(this,arguments);
    try{ const p=$('panel'); if(p&&!document.getElementById('opP')){ const b=document.createElement('button'); b.id='opP'; b.setAttribute('data-notr',''); b.innerHTML=GLOBO+` ${EN()?'Give feedback':'Dar opinión'}`; b.onclick=()=>open('pause'); p.appendChild(b); } }catch(e){}
    return r; };
  // resumen de la batalla
  const _su=summary; summary=function(){ const r=_su.apply(this,arguments); if(!tut) jugo=true;
    try{ const p=$('panel'); if(p&&!document.getElementById('opP')&&!tut){ const b=document.createElement('button'); b.id='opP'; b.setAttribute('data-notr',''); b.innerHTML=GLOBO+` ${EN()?'What did you think? Give feedback':'¿Qué te pareció? Dar opinión'}`; b.onclick=()=>open('resumen'); p.appendChild(b); } }catch(e){}
    return r; };
})();
