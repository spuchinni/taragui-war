/* ---------- Aviso de "hay alguien jugando" (pedido de Sebastián) ----------
   Con el juego abierto (en el menú, el hangar o jugando con bots), cada 30 s mira en Firestore las salas vivas (salas.js).
   Si aparece una partida nueva o entra alguien a una, avisa: cartel arriba a la izquierda con "Unirme", un sonidito,
   el número en la pestaña "(1) TaraWar" y, si la pestaña está de fondo y el navegador lo permite, una notificación de Windows/Android.
   Se apaga en Ajustes. Las salas no guardan nombres (reglas de Firestore): se los pregunta al anfitrión (salaQuien, salas.js). El botón dice el BR y con qué tanques entrás. */
const AVISO_CADA=30e3, AVISO_TITULO=document.title;
const aviso={pend:null,on:true,timer:0,visto:{},vivas:[],div:null};
try{ aviso.on=localStorage.getItem('tw2_aviso')!=='0'; }catch(e){}
const avisoMapa=s=>WORLDS[s.m]?WORLDS[s.m].label:(typeof OSM_CFG!=='undefined'&&OSM_CFG[s.m]&&OSM_CFG[s.m].label)||'Batalla';
const avisoEra=s=>ERAS[s.e]?ERAS[s.e].n:'';
async function avisoMirar(){
  if(!nube.on) return;
  let L;
  try{ const desde=firebase.firestore.Timestamp.fromMillis(Date.now()-SALA_VIVA);
    L=(await salasCol().where('t','>',desde).get()).docs.map(d=>d.data()).filter(s=>s.p&&s.n>0&&s.c!==net.code); }
  catch(e){ console.warn('aviso',e); return; }
  const nuevas=L.filter(s=>!aviso.visto[s.c]||s.n>aviso.visto[s.c]);
  aviso.visto={}; for(const s of L) aviso.visto[s.c]=s.n; aviso.vivas=L; unirBoton(); if(!aviso.on) return;
  const n=L.reduce((a,s)=>a+s.n,0); document.title=n?`(${n}) ${AVISO_TITULO}`:AVISO_TITULO;
  for(const s of nuevas) delete contesta[s.c];
  if(!nuevas.length) return;
  const s=nuevas.sort((a,b)=>b.n-a.n)[0], txt=`${avisoMapa(s)}${avisoEra(s)?' · '+avisoEra(s):''} · ${s.n} ${s.n===1?'jugador':'jugadores'}${s.br?` · BR ${brTxt(+s.br)}`:''}`;
  if(state==='play'&&!net.on){ feed(` Hay alguien jugando online: ${txt}`,'var(--ally)'); }
  else if(state!=='play') avisoCartel(s,txt);
  avisoSonido();
  if(document.hidden&&'Notification' in window&&Notification.permission==='granted'){
    try{ const N=new Notification('TaraWar: hay alguien jugando',{body:txt,icon:'img/icono-192.png',tag:'tw-sala'}); N.onclick=()=>{ window.focus(); N.close(); }; }catch(e){} }
}
// Con qué entrarías (30/12/2026, pedido de Sebastián): tus tanques con tripulación a ±1 del BR de la sala, la misma regla de "¡A la batalla!". Primero la nación que tenés
// elegida; si ahí no hay ninguno, la que más tenga. Si la sala es de BR más bajo entran esos y los grandes se quedan; si es más alto y no llegás con ninguno, null.
function avisoTanques(s){ if(!PROG) loadProg(); const br=+s.br||1, N=normalNations(), bando=n=>!(ERAS[s.e]&&ERAS[s.e].sides)||eraSide(s.e,n)>=0, P={};
  for(const k of Object.keys(PROG.owned)){ const V=VEH[k]; if(!V||!N[V.nation]||V.static||!owned(k)||!trained(k)||Math.abs(V.br-br)>SALA_BR+1e-6||!bando(V.nation)) continue; (P[V.nation]=P[V.nation]||[]).push(k); }
  const n=P[chosenNation]?chosenNation:Object.keys(P).sort((a,b)=>P[b].length-P[a].length)[0]; if(!n) return null;
  const G=garageOf(n), L=P[n].sort((a,b)=>G.includes(b)-G.includes(a)||VEH[b].br-VEH[a].br).slice(0,garMax(n)); return {n,L}; }
function avisoCartel(s,txt){
  if(!aviso.div){ aviso.div=document.createElement('div'); aviso.div.id='aviso'; document.body.appendChild(aviso.div); }
  const D=aviso.div, en=window.LANG==='en', puede=!net.on&&['menu','summary','intro'].includes(state), q=avisoTanques(s), llena=s.n>=MAX_GUESTS+1, br=brTxt(+s.br||1), min=brTxt(Math.max(1,(+s.br||1)-SALA_BR));
  const nota=!puede?'':llena?(en?'The match is full':'La partida está llena'):q?(en?'You join with: ':'Entrás con: ')+q.L.map(k=>VEH[k].label).join(', ')+(q.n!==chosenNation?` (${NATIONS[q.n].label})`:''):(en?`You need at least one tank between BR ${min} and ${brTxt((+s.br||1)+SALA_BR)}`:`Te falta al menos un tanque entre BR ${min} y ${brTxt((+s.br||1)+SALA_BR)}`);
  D.innerHTML=`<div><b data-notr> <i>${en?'Someone is playing':'Hay alguien jugando'}</i></b><span>${esc(txt.replace(/ · BR [\d.,]+$/,''))}</span>${nota?`<small data-notr>${esc(nota)}</small>`:''}</div>${puede?`<button class="go" id="avUnir" data-notr${q&&!llena?'':' disabled'}>${en?'Join':'Unirme'} · BR ${br}</button>`:''}<button class="go alt" id="avNo" title="${en?'Close':'Cerrar'}"></button>`;
  if(state!=='play') salaQuien(s).then(L=>{ const e=D.querySelector('b i'); if(!L||!L.length||!e||D._s!==s) return; const j=L.map(p=>p.n+(p.br?` (BR ${brTxt(p.br)})`:''));
    e.textContent=j.length===1?`${j[0]} ${en?'is playing':'está jugando'}`:`${j.slice(0,-1).join(', ')} ${en?'and':'y'} ${j[j.length-1]} ${en?'are playing':'están jugando'}`; });
  D._s=s; D.classList.add('on'); clearTimeout(D._t); D._t=setTimeout(()=>D.classList.remove('on'),25e3);
  $('avNo').onclick=()=>D.classList.remove('on');
  if(puede) $('avUnir').onclick=()=>{ D.classList.remove('on'); avisoUnir(s); };
}
// Botón fijo «Unirme» arriba de "¡A la batalla!" (30/12/2026, pedido de Sebastián): queda mientras la partida siga viva, aunque el cartel ya se haya ido. Dice quién juega
// (si el anfitrión no contesta se le vuelve a preguntar en cada vuelta; si 2 veces ni atiende es que se fue y el botón se saca).
const nombres={};
function unirBoton(){
  const go=document.querySelector('.hgGo'), pb=$('hgPlay'); let b=$('hgUnir'); const en=window.LANG==='en';
  const L=state==='menu'&&menuScreen==='hangar'&&!net.on&&PROG&&!PROG.train?aviso.vivas.filter(s=>!(contesta[s.c]>=2)):[];
  if(!go||!pb||!L.length){ if(b) b.remove(); return; }
  const llena=s=>s.n>=MAX_GUESTS+1, s=L.map(s=>({s,q:llena(s)?null:avisoTanques(s)})).sort((a,b)=>!!b.q-!!a.q||b.s.n-a.s.n)[0], S=s.s, br=+S.br||1;
  if(!b){ b=document.createElement('button'); b.id='hgUnir'; b.setAttribute('data-notr',''); go.insertBefore(b,pb); }
  const q=nombres[S.c], quienes=q&&q.length?q.map(p=>p.n).join(', '):`${S.n} ${S.n===1?(en?'player':'jugador'):(en?'players':'jugadores')}`;
  b.disabled=!s.q; b.innerHTML=`${en?'Join':'Unirme'} · BR ${brTxt(br)}<small>${esc(quienes)} · ${esc(window.tr?tr(avisoMapa(S)):avisoMapa(S))}</small>${s.q?'':`<small>${llena(S)?(en?'The match is full':'La partida está llena'):en?`You need a tank between BR ${brTxt(Math.max(1,br-SALA_BR))} and ${brTxt(br+SALA_BR)}`:`Te falta un tanque entre BR ${brTxt(Math.max(1,br-SALA_BR))} y ${brTxt(br+SALA_BR)}`}</small>`}`;
  b.onclick=()=>{ if(aviso.div) aviso.div.classList.remove('on'); avisoUnir(S); };
  const id=S.c+'/'+S.n; if(b._id!==id||!q){ if(b._t&&b._id===id&&Date.now()-b._t<20e3) return; b._id=id; b._t=Date.now(); salaQuien(S).then(r=>{ if(r&&r.length) nombres[S.c]=r; unirBoton(); }); }
}
{ const _rh=renderHangar; renderHangar=function(){ const r=_rh.apply(this,arguments); try{ unirBoton(); }catch(e){ console.warn('unirme',e); } return r; }; }
// Unirse a esa partida: cambia a su época si está lista y entra con los tanques que le corresponden a su BR
function avisoUnir(s){
  if(state==='intro') introEnd();
  if(!eraPlayable(s.e)){ banner('No podés entrar',`Esa partida es de ${avisoEra(s)||'otra época'}, que todavía no está lista`,4); return; }
  if(!netName){ jugarOnline(); aviso.pend=s; return; } // primero pide el nombre y después sigue con esta sala (jugarOnline, salas.js)
  aviso.pend=null; const q=avisoTanques(s); if(!q) return;
  if(s.e!==curEra){ curEra=s.e; applyEraNations(s.e); }
  listaSala={n:q.n,L:q.L,antes:chosenNation}; chosenNation=q.n;
  sala.busca=true; salaUnir([s],0);
}
function avisoSonido(){ try{ initAudio(); if(!AC) return; const t=AC.currentTime;
  for(const [f,d] of [[660,0],[880,.16]]){ const o=AC.createOscillator(), g=AC.createGain(); o.type='triangle'; o.frequency.value=f;
    g.gain.setValueAtTime(.0001,t+d); g.gain.linearRampToValueAtTime(.12,t+d+.02); g.gain.exponentialRampToValueAtTime(.0001,t+d+.3); o.connect(g).connect(master); o.start(t+d); o.stop(t+d+.32); } }catch(e){} }
function avisoArrancar(){ clearInterval(aviso.timer); aviso.timer=0; setTimeout(avisoMirar,4e3); aviso.timer=setInterval(avisoMirar,AVISO_CADA); }
avisoArrancar();
// Ajustes: prender o apagar el aviso y permitir las notificaciones del sistema
{ const _rs=renderSettings; renderSettings=function(){ const r=_rs.apply(this,arguments); const h=document.querySelector('#panel h2');
    if(h&&!$('setAviso')){ const np='Notification' in window, ok=np&&Notification.permission==='granted';
      h.insertAdjacentHTML('beforebegin',`<h2>Avisos</h2><label class="s"><input type="checkbox" id="setAviso" ${aviso.on?'checked':''}> Avisarme cuando hay alguien jugando online</label>
        ${np?`<button class="go alt" id="setNotif" style="max-width:320px">${ok?'Notificaciones del sistema: activadas':'Activar notificaciones del sistema'}</button>`:''}`);
      $('setAviso').onchange=e=>{ aviso.on=e.target.checked; try{ localStorage.setItem('tw2_aviso',aviso.on?'1':'0'); }catch(_){} if(!aviso.on) document.title=AVISO_TITULO; avisoArrancar(); };
      if(np) $('setNotif').onclick=async()=>{ const p=await Notification.requestPermission(); $('setNotif').textContent=p==='granted'?'Notificaciones del sistema: activadas':'El navegador las bloqueó'; }; }
    return r; }; }
