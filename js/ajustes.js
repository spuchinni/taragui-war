/* ---------- Ajustes a todo el ancho, botón de silencio y aviso de lentitud (30/12/2026, pedidos de Sebastián) ----------
   Va último de todos los que envuelven renderSettings (casi todos los archivos suman lo suyo ahí con un <h2>): acá cada <h2> con lo que le sigue pasa a ser
   un desplegable (<details class="ajG">) y se reparten en columnas. Lo que abriste queda abierto (tw2_aj). Los botones del final van en la barra de abajo.
   Silencio: #muB, al lado del de pantalla completa. No toca el volumen elegido: apaga MUTE (05-audio.js), que está después de master. tw2_mudo.
   Lentitud: prueba-rendimiento.js deja en window.LENTO={f,b,m} la última batalla que anduvo mal; en el hangar se ofrece hacer la prueba y mandarla. tw2_lento={t,env,no}. lentoVer() lo muestra. */
(()=>{
  const T=(a,b)=>window.LANG==='en'?b:a, leer=(k,d)=>{ try{ return JSON.parse(localStorage.getItem(k)||'null')||d; }catch(e){ return d; } }, dejar=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
  const st=document.createElement('style'); st.textContent=`
  .side.settings.aj{width:min(1500px,calc(100vw - 72px));max-width:none;display:block;max-height:none;overflow:visible;padding-bottom:20px}
  .aj .ajC{display:flex;gap:12px;align-items:flex-start;margin:12px 0} .aj .ajC>div{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:12px}
  .ajG{background:rgba(28,31,22,.94);border:1px solid #6d7255;border-radius:5px} .ajG>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:12px 14px} .ajG>summary::-webkit-details-marker{display:none}
  .ajG>summary h2{margin:0;flex:1;font-size:21px;color:#f0ead6} .ajG>summary::after{content:'';width:9px;height:9px;flex:none;border-right:2.5px solid #d8cfa8;border-bottom:2.5px solid #d8cfa8;transform:rotate(45deg);margin:-5px 4px 0 0;transition:transform .15s} .ajG[open]>summary::after{transform:rotate(225deg);margin-top:5px}
  .ajG>summary:hover{background:rgba(125,130,97,.22)} .ajG>summary:focus-visible{outline:2px solid #ffd24a;outline-offset:-2px} .ajG[open]>summary{border-bottom:1px solid #4d523c}
  .ajG .cu{padding:12px 14px} .ajG .cu>:last-child{margin-bottom:0} .ajG .cu .binds{max-width:none} .ajG .cu h2{font-size:18px;margin:14px 0 6px} .ajG .cu label.sens{margin-bottom:12px} .ajG .cu input.txt{width:100%;box-sizing:border-box}
  .aj .ajF{position:sticky;bottom:-26px;display:flex;flex-wrap:wrap;gap:10px;padding:12px 0 34px;margin:0 0 -20px;background:#0e0f0b;border-top:1px solid #4d523c;z-index:2}
  body.movil .side.settings.aj{width:calc((100vw - 34px)/.56)} .ajG .cu p.s{font-size:15px;line-height:1.4;margin:6px 0 10px} .ajG .cu .hgOpt button{font-size:13px;padding:8px 8px} .aj .ajF .go,.aj .ajF button{margin:0!important;min-height:54px;box-sizing:border-box}
  .aj #ajMas{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 12px} .aj #ajMas .hgB{flex:1 1 var(--b,150px);min-width:0;min-height:46px;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #muB{position:fixed;z-index:62;display:grid;place-items:center;padding:0;width:40px;height:40px;background:rgba(20,18,14,.6);color:var(--paper);border:1px solid rgba(239,231,210,.35);cursor:pointer;pointer-events:auto} #muB.on{color:#ff9a7a;border-color:#ff9a7a} #muB:focus-visible{outline:2px solid #ffd24a}
  body.brief #muB,body.cine #muB,body.perf #muB,body.artyPick #muB,body.ajS #muB,body.ajS #fsBtn{display:none!important}
  #lento{position:fixed;inset:0;z-index:66;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);padding:12px} #lento .c{width:min(500px,94vw);max-height:92vh;overflow:auto;box-sizing:border-box;background:rgba(18,20,24,.97);border:2px solid #ffd24a;border-radius:14px;padding:18px 22px;color:#efe7d2;text-align:center;font:500 18px/1.35 'Saira Condensed',TWIco,system-ui,sans-serif}
  #lento h2{margin:0 0 6px;color:#ffd24a;font:800 27px 'Saira Condensed',TWIco,system-ui,sans-serif} #lento p{margin:0 0 14px} #lento .r{display:flex;gap:12px;justify-content:center;flex-wrap:wrap} #lento .n{background:none;border:0;color:#cfc6b0;font:600 15px 'Saira Condensed',TWIco,system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:8px}`; document.head.appendChild(st);

  // ---- Ajustes ----
  let AB=leer('tw2_aj',null), alto=0; const abierto=(id,i)=>AB?!!AB[id]:/^gfxR|volR/.test(id);
  function armar(){ const P=document.querySelector('#panel .settings'); if(!P||P.classList.contains('aj')) return; const ov=document.getElementById('overlay'), S=[], pie=[], cab=[]; let g=null;
    const nom=s=>{ for(const id of ['gfxR','volR','sens','difR','langR','recP','setAviso','setName','fsC','manejoB']) if(s.some(e=>e.id===id||e.querySelector&&e.querySelector('#'+id))) return id; return s.some(e=>e.classList&&e.classList.contains('binds'))?'teclas':s[0].textContent.trim().slice(0,24); };
    for(const e of [...P.children]){ if(['guideB','back','credB'].includes(e.id)){ pie.push(e); continue; } if(e.tagName==='H1'||e.id==='ajMas'){ cab.push(e); continue; } if(e.tagName==='H2'){ g=[e]; S.push(g); } else if(g) g.push(e); else cab.push(e); }
    { const l=document.getElementById('cxA'), A=S.find(x=>nom(x)==='setAviso'), saca=e=>S.forEach(x=>{ const i=x.indexOf(e); if(i>=0) x.splice(i,1); }); if(A) for(const e of [l&&l.closest('label')]) if(e){ saca(e); A.push(e); } }   // lo de las estadísticas va con los avisos
    P.classList.add('aj'); P.textContent=''; P.append(...cab); { const m=document.getElementById('ajMas'); if(m){ const N=m.children.length, f=Math.ceil(N/Math.max(1,Math.floor((P.clientWidth+8)/168))), q=Math.ceil(N/f); m.style.setProperty('--b',`calc(${100/q}% - 8px)`); } }   // botones de arriba: filas llenas
    const C=document.createElement('div'); C.className='ajC'; P.append(C);
    const n=Math.max(1,Math.min(3,Math.floor(P.clientWidth/390))), col=[]; for(let i=0;i<n;i++){ const d=document.createElement('div'); C.append(d); col.push(d); }
    // pasto, gente e insignias van adentro de los gráficos, con su título chico
    { const G=S.find(x=>nom(x)==='gfxR'); if(G) for(const x of [...S]) if(x!==G&&!['volR','sens','difR','langR','recP','setAviso','setName','fsC','manejoB','teclas'].includes(nom(x))){ G.push(...x); S.splice(S.indexOf(x),1); } }
    // lo que más se toca primero; siempre en la misma columna, así no salta al abrir
    const ORD=['gfxR','volR','sens','langR','difR','fsC','manejoB','setName','teclas','setAviso','recP'], L=S.map(s=>({s,id:nom(s)})).sort((a,b)=>(ORD.indexOf(a.id)+99)%99-(ORD.indexOf(b.id)+99)%99);
    // parejo (31/12/2026, Sebastián: "emparejame"): se reparten por turno, las columnas cerradas quedan del mismo alto; si sobran, van en una fila abajo a todo el ancho
    const mov=typeof MOVIL!=='undefined'&&MOVIL, oc=x=>mov&&x.s[0].classList.contains('noMovil'); L.sort((a,b)=>oc(a)-oc(b)); const nv=L.filter(x=>!oc(x)).length, ent=nv-nv%n; let R=null; if(nv%n){ R=document.createElement('div'); R.className='ajC'; P.append(R); }
    L.forEach((x,i)=>{ const d=document.createElement('details'), m=document.createElement('summary'), c=document.createElement('div'); d.className='ajG'; d.dataset.id=x.id; c.className='cu'; if(x.s[0].classList.contains('noMovil')) d.classList.add('noMovil'); m.append(x.s[0]); c.append(...x.s.slice(1)); d.append(m,c); d.open=abierto(x.id,i);
      m.addEventListener('click',()=>setTimeout(()=>{ AB={}; P.querySelectorAll('.ajG').forEach(q=>{ if(q.open) AB[q.dataset.id]=1; }); dejar('tw2_aj',AB); },0)); if(i<ent||!R) col[i%n].append(d); else { const q=document.createElement('div'); if(oc(x)) q.style.display='none'; q.append(d); R.append(q); } });
    const F=document.createElement('div'); F.className='ajF'; const bk=pie.find(e=>e.id==='back'); F.append(...[bk,...pie.filter(e=>e!==bk)].filter(Boolean)); P.append(F); if(ov&&ov._aj){ ov.scrollTop=ov._aj; } }
  { const _r=renderSettings; renderSettings=function(){ const ov=document.getElementById('overlay'), ya=document.querySelector('#panel .settings.aj'); if(ov) ov._aj=ya?ov.scrollTop:0; const r=_r.apply(this,arguments); try{ armar(); }catch(e){ console.warn('ajustes',e); } return r; }; }
  let an=innerWidth; addEventListener('resize',()=>{ if(Math.abs(innerWidth-an)<60) return; an=innerWidth; if(document.querySelector('#panel .settings.aj')&&!(document.activeElement&&/INPUT/.test(document.activeElement.tagName))) renderSettings(); });

  // ---- silencio ----
  const PAR='<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/>', dib=x=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PAR}${x}</svg>`, SON=dib('<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.500a8 8 0 0 1 0 11"/>'), NO=dib('<path d="M16 9.500l5 5M21 9.500l-5 5"/>');
  const mu=document.createElement('button'); mu.id='muB'; mu.setAttribute('data-notr',''); document.body.appendChild(mu);
  const pinta=()=>{ mu.innerHTML=MUDO?NO:SON; mu.classList.toggle('on',MUDO); mu.title=MUDO?T('Activar el sonido','Unmute'):T('Silenciar','Mute'); mu.setAttribute('aria-label',T('Silenciar el juego','Mute the game')); mu.setAttribute('aria-pressed',String(MUDO)); };
  window.silencio=v=>{ MUDO=v===undefined?!MUDO:!!v; try{ localStorage.setItem('tw2_mudo',MUDO?'1':'0'); }catch(e){} if(MUTE) MUTE.gain.value=MUDO?0:1; const V=document.getElementById('iVid'); if(V) V.volume=MUDO?0:Math.min(1,volMaster); pinta(); };
  mu.onclick=e=>{ e.stopPropagation(); silencio(); mu.blur(); }; mu.onmousedown=e=>e.stopPropagation(); pinta();
  // se acomoda al lado de lo que ya hay arriba a la derecha (o arriba del de pantalla completa en la batalla)
  const ubica=()=>{ { const ov=document.getElementById('overlay'); document.body.classList.toggle('ajS',!!(ov&&ov.scrollTop>30&&document.querySelector('#panel .settings.aj'))); }   // al deslizar Ajustes no tapan los desplegables
    const f=document.getElementById('fsBtn'), eb=document.getElementById('entB'), r=x=>x&&!x.hidden&&x.getBoundingClientRect().width?x.getBoundingClientRect():null, bat=!document.body.classList.contains('menu'); let R=r(document.body.classList.contains('entra')?eb:f), w=40, x, y;
    if(!R&&eb) R=r(eb); if(bat&&typeof MOVIL!=='undefined'&&MOVIL){ w=36; x=(R?R.left:innerWidth-164)-w-6; y=R?R.top:8; } else if(bat&&state!=='intro'){ w=34; x=R?R.left:innerWidth-48; y=(R?R.top:innerHeight-274)-w-6; }
    else { let l=R?R.left:innerWidth-16; if(R) document.querySelectorAll('.acctB,.setB').forEach(e=>{ const q=r(e); if(q&&q.top<90&&q.left>innerWidth*.45&&Math.abs(q.top-R.top)<40) l=Math.min(l,q.left); }); w=R?Math.min(40,Math.round(R.height)):40; if(R&&R.left<innerWidth*.45) l=R.right+w+12; x=l-w-6; y=R?R.top:16; }
    mu.style.cssText=`left:${Math.round(x)}px;top:${Math.round(y)}px;width:${w}px;height:${w}px`; banderas(); };
  // las banderas del hangar se achican para no quedar debajo de los botones (en celulares angostos tapaban dos)
  const banderas=()=>{ const t=document.querySelector('.hg .hgTop'); if(!t) return; const z=parseFloat(getComputedStyle(document.getElementById('overlay')).zoom)||1, L=['muB','fsBtn','setB'].map(i=>document.getElementById(i)).filter(Boolean).map(b=>b.getBoundingClientRect()).filter(r=>r.width>4&&r.top<70).map(r=>r.left);
    if(L.length) t.style.maxWidth=Math.min(920,Math.round((Math.min(...L)-t.getBoundingClientRect().left-8)/z))+'px'; };
  { const _rh=renderHangar; renderHangar=function(){ const r=_rh.apply(this,arguments); try{ ubica(); if(typeof fitInfo==='function') fitInfo(); }catch(e){ console.warn('ajustes',e); } return r; }; }
  ubica(); setInterval(ubica,400); addEventListener('resize',ubica); document.addEventListener('scroll',ubica,{capture:true,passive:true});

  // ---- ¿anduvo lento? hacé la prueba y mandala ----
  const puede=()=>{ const L=leer('tw2_lento',{}), d=864e5; return !L.no&&Date.now()-(L.t||0)>3*d&&Date.now()-(L.env||0)>14*d&&window.PRUEBA&&window.mandarInforme; };
  function ver(I){ window.gustaPausa=true; dejar('tw2_lento',{...leer('tw2_lento',{}),t:Date.now()}); const D=document.createElement('div'); D.id='lento'; D.setAttribute('data-notr','');
    D.innerHTML=`<div class="c" role="dialog" aria-modal="true" aria-labelledby="lenT"><h2 id="lenT">${T('Parece que te anduvo lento','It looks like the game ran slowly')}</h2><p>${T(`La última batalla fue a ${I.f} cuadros por segundo. Hay una prueba de unos 3 minutos que mide qué frena a tu equipo. Si la hacés, el resultado nos llega solo y nos ayuda a arreglarlo.`,`Your last battle ran at ${I.f} frames per second. There is a 3-minute test that finds what slows your device down. If you run it, the result is sent to us and helps us fix it.`)}</p>
      <div class="r"><button class="go" data-s>${T('Hacer la prueba y mandarla','Run the test and send it')}</button><button class="go alt" data-x>${T('Ahora no','Not now')}</button></div><button class="n" data-n>${T('No avisarme más',"Don't tell me again")}</button></div>`; document.body.appendChild(D);
    const sale=()=>{ removeEventListener('keydown',k,true); D.remove(); }, k=e=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); sale(); } }; addEventListener('keydown',k,true);
    D.querySelector('[data-x]').onclick=sale; D.querySelector('[data-n]').onclick=()=>{ dejar('tw2_lento',{...leer('tw2_lento',{}),no:1}); sale(); }; D.querySelector('[data-s]').onclick=async()=>{ sale(); const ok=await PRUEBA.correr({mandar:1}); if(ok) dejar('tw2_lento',{...leer('tw2_lento',{}),env:Date.now()}); }; D.querySelector('[data-s]').focus(); }
  window.lentoVer=I=>ver(I||{f:24});
  let q=0; setInterval(()=>{ try{ if(!window.LENTO||!puede()||!window.hangarLibre){ q=0; return; } q=hangarLibre()?q+1:0; if(q>=3){ const I=window.LENTO; window.LENTO=null; q=0; ver(I); } }catch(e){} },1000);
})();
