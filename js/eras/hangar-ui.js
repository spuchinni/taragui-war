/* ---------- Hangar: estilo propio (30/12/2026, Sebastián: "mirá el menú de inicio y el hangar, hay cositas que no me gustan, pero no lo quiero parecido a WT") ----------
   Va después de todos los que envuelven renderHangar. Chapas verde oliva con remaches, placa celeste y blanca del juego (vuelve a la portada), banderas en vez de
   muestras de camuflaje, foto en cada tarjeta, cinco barras comparadas con los tanques de su BR (los números quedan en "Ver todos los datos") y el botón "Más"
   con lo que antes solo estaba en la portada. La entrada directa al hangar es pantInicio() (14-partida.js) y el cuadro de la portada está en hangar.js. */
(()=>{
  const T=(a,b)=>window.LANG==='en'?b:a, LS=(k,v)=>{ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){} return null; };
  const ban={}, latam=x=>{ ['#ffd100','#0038a8','#ce1126'].forEach((c,i)=>{ x.fillStyle=c; x.fillRect(0,[0,40,60][i],120,[40,20,20][i]); }); };
  function bandera(n){ if(ban[n]!==undefined) return ban[n]; const f=FLAG_DRAW[n]||(n==='la'?latam:n==='br'?x=>{ x.fillStyle='#009b3a'; x.fillRect(0,0,120,80); x.fillStyle='#fedf00'; x.beginPath(); x.moveTo(60,8); x.lineTo(110,40); x.lineTo(60,72); x.lineTo(10,40); x.fill(); x.fillStyle='#002776'; x.beginPath(); x.arc(60,40,17,0,7); x.fill(); x.strokeStyle='#fff'; x.lineWidth=3; x.beginPath(); x.arc(56,62,27,-1.9,-.75); x.stroke(); }:null);
    if(!f) return ban[n]=null; const c=document.createElement('canvas'); c.width=120; c.height=80; f(c.getContext('2d')); return ban[n]=c.toDataURL(); }
  // barras: cada dato contra el mejor de los tanques a ±1 de su BR (de todas las naciones)
  const pen=V=>Math.max(...(V.ammo||[]).map(a=>a.pen||0),0), DAT=[['Perforación','Penetration',pen,V=>`${pen(V)} mm`],['Cadencia','Rate of fire',V=>60/(V.reload||60),V=>`${String(V.reload).replace('.',T(',','.'))} s`],['Blindaje','Armor',V=>Math.max(V.armor.hull.front,V.armor.turret.front),V=>`${Math.max(V.armor.hull.front,V.armor.turret.front)} mm`],['Velocidad','Speed',V=>V.maxF,V=>`${Math.round(V.maxF*3.6)} km/h`]];
  function barras(k){ const V=VEH[k]; if(!V||!V.armor||!V.ammo) return ''; const R=Object.values(VEH).filter(o=>o.armor&&o.ammo&&o.maxF&&!o.static&&Math.abs(o.br-V.br)<=1);
    return `<div class="hgBar" data-notr title="${T('Comparado con el mejor tanque de su BR','Compared with the best tank of its BR')}">${DAT.map(([a,b,f,t])=>{ const m=Math.max(...R.map(f),.001), p=Math.max(4,Math.min(100,Math.round(f(V)/m*100))); return `<span>${T(a,b)}</span><i><i style="width:${p}%"></i></i><b>${t(V)}</b>`; }).join('')}</div>`; }
  function mas(){ const box=$('hgModal'); if(!box) return; const K=window.TW_LINKS||{}, nuevo=typeof novSinVer==='function'&&novSinVer();
    const L=[['nov','',T('Novedades','News')+(nuevo?'<em></em>':''),()=>window.showNov&&showNov()],['op','',T('Dar opinión','Give feedback'),()=>window.darOpinion&&darOpinion('menu')],['camp','',T('Campaña','Campaign'),()=>{ playMode='camp'; renderHangar(); hgCampaign(); }],['arb','',T('Árbol de vehículos','Vehicle tree'),()=>arbolHangar.abrir(chosenNation)],
      ['dis','','Discord',()=>window.open(K.DISCORD,'_blank','noopener')],window.instalarTW&&instalarTW.puede()&&['ins','',T('Instalar en el escritorio','Install on your desktop'),()=>instalarTW()],['len','',T('English','Español'),()=>I18N.set(T('en','es'))],['por','',T('Ver la portada','Title screen'),()=>$('hgBack').click()]].filter(Boolean);
    box.innerHTML=`<div class="hgM hgMas" data-notr><h2>${T('Más','More')}</h2><div>${L.map(([id,,t])=>`<button class="hgB" data-i="${id}">${t}</button>`).join('')}</div><button class="go alt" id="mClose" style="margin:8px 0 0">${T('Cerrar','Close')}</button></div>`;
    $('mClose').onclick=()=>{ box.innerHTML=''; }; box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{ box.innerHTML=''; L.find(q=>q[0]===b.dataset.i)[3](); }); }
  const _rh=renderHangar; renderHangar=function(){ const r=_rh.apply(this,arguments);
    try{ const top=document.querySelector('.hgTop'), bk=$('hgBack'); if(!top) return r;
      if(bk&&!bk.dataset.pl){ bk.dataset.pl=1; bk.setAttribute('data-notr',''); bk.title=T('Ver la portada','Title screen'); bk.innerHTML='<img src="img/logo-tarawar.webp" alt="TaraWar">'; }
      top.querySelectorAll('.hgE small').forEach(m=>{ const i=m.textContent.indexOf(' · '); if(i>0) m.textContent=m.textContent.slice(0,i); });   // las fechas del evento quedan en el cartelito al pasar el puntero
      const br=top.querySelector('.hgBr'); if(br&&!$('hgMas')){ const b=document.createElement('button'); b.id='hgMas'; b.className='hgN'; b.setAttribute('data-notr',''); b.innerHTML=T('Más','More')+(typeof novSinVer==='function'&&novSinVer()?'<em></em>':''); b.onclick=mas; br.before(b); }
      top.querySelectorAll('.hgN[data-n]').forEach(b=>{ const u=bandera(b.dataset.n), i=b.querySelector('i'); if(u&&i&&!i.dataset.b){ i.dataset.b=1; i.style.background=`url(${u}) center/100% 100%`; } if(!b.title) b.title=NATIONS[b.dataset.n].label; if(!b.querySelector('u')){ const t=[...b.childNodes].find(n=>n.nodeType===3&&n.textContent.trim()); if(t){ const u2=document.createElement('u'); t.before(u2); u2.append(t); } } });
      const ks=[]; document.querySelectorAll('.hgRow .hgc').forEach(c=>{ const k=c.dataset.k; c.title=VEH[k].label; if(!c.querySelector('img')){ c.insertAdjacentHTML('afterbegin',miniHTML(k)); ks.push(k); } }); if(ks.length) miniPedir(ks);
      const inf=document.querySelector('.hgInfo'), st=inf&&inf.querySelector('.st'); if(st&&!inf.querySelector('.hgBar')){ const h=barras(hgSel); if(h){ const on=()=>LS('tw2_ficha')==='1', tx=()=>on()?T('Ver menos','Show less'):T('Ver todos los datos','Show all data');
          st.insertAdjacentHTML('beforebegin',h+`<button class="hgB hgVer" id="hgVer" data-notr>${tx()}</button>`); inf.classList.toggle('corta',!on()); $('hgVer').onclick=()=>{ LS('tw2_ficha',on()?'0':'1'); inf.classList.toggle('corta',!on()); $('hgVer').textContent=tx(); }; } }
    }catch(e){ console.warn('hangar-ui',e); }
    return r; };
  const REM='radial-gradient(circle at 35% 35%,#b9bd97 0 1.2px,#565a40 2px 3px,transparent 3.6px)', CH=`${REM} 3px 3px/9px 9px no-repeat,${REM} calc(100% - 3px) 3px/9px 9px no-repeat,${REM} 3px calc(100% - 3px)/9px 9px no-repeat,${REM} calc(100% - 3px) calc(100% - 3px)/9px 9px no-repeat`;
  const st=document.createElement('style'); st.textContent=`
  .hgInfo,.hgRank,#hgModal .hgM{background:${CH},linear-gradient(180deg,rgba(56,60,42,.96),rgba(35,38,27,.96));border:1px solid #7d8261;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.45),0 3px 10px rgba(0,0,0,.45)}
  .hgInfo{padding:14px 16px} .hgRank{padding:11px 14px;width:262px}
  .hgInfo .nm{color:#f4eed8;font-size:27px;letter-spacing:.01em} .hgInfo .sub{color:#a9cde8;opacity:1}
  .hgInfo .am,.hgInfo .lvl{border-top-color:#5f644a} .hgInfo .chips span{background:#262a1d;border-color:#5f644a}
  .hgB,.hgMapB,.hgModes button,.hgOpt button,.hgSl button,#hgModal .hgB{background:linear-gradient(180deg,#545a40,#3b402d);border:1px solid #7d8261;border-radius:3px;color:#f0ead6}
  .hgB:hover,.hgMapB:hover,.hgModes button:hover{background:linear-gradient(180deg,#666d4e,#474d36)}
  .hgSl button{background:#2a2e20} .hgSl button.on,.hgModes button.sel,.hgOpt button.sel{background:linear-gradient(180deg,#8fc3e6,#5b9ccb);border-color:#d5ebf8;color:#10202c}
  .hgSl button.on{background:#3d5a6c;color:#fff}
  .hgBar{display:grid;grid-template-columns:auto 1fr auto;gap:5px 9px;align-items:center;margin:8px 0 6px} .hgBar span{opacity:.85} .hgBar>i{height:8px;background:#1c1f15;border-radius:2px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(0,0,0,.5)} .hgBar>i>i{display:block;height:100%;background:linear-gradient(180deg,#a5d3f0,#5b9ccb)} .hgBar b{text-align:right;min-width:52px}
  .hgInfo>.hgBar,.hgInfo>.hgVer{order:1} .hgInfo>.hgVer{align-self:flex-start;flex:none;padding:3px 10px;margin-bottom:4px;background:none;border-color:transparent transparent #7d8261;border-radius:0} .hgInfo.corta>.st,.hgInfo.corta>.am,.hgInfo.corta>.chips{display:none}
  .hgTop{gap:5px} .hgTop .hgBack{padding:0;border:1px solid #e9f3fa;border-radius:4px;overflow:hidden;background:linear-gradient(180deg,#74acdf 0 27%,#f7f7f2 27% 73%,#74acdf 73%);box-shadow:0 2px 6px rgba(0,0,0,.5)} .hgBack b{font:700 17px 'Saira Condensed',sans-serif;letter-spacing:.09em;color:#24303a;padding:6px 12px;line-height:1}
  .hgBack:hover{filter:brightness(1.08)}
  .hgE,.hgN{background:linear-gradient(180deg,rgba(84,90,64,.95),rgba(56,61,43,.95));border:1px solid #7d8261;border-radius:3px;color:#f0ead6;text-transform:none;letter-spacing:.01em}
  .hgE.sel,.hgN.sel{background:linear-gradient(180deg,#8fc3e6,#5b9ccb);border-color:#d5ebf8;color:#10202c} .hgN i{width:24px;height:16px;border:1px solid rgba(0,0,0,.55);border-radius:1px} .hgN u{text-decoration:none}
  .hgE.lock{opacity:.7} #hgMas{position:relative} #hgMas em,.hgMas em{display:inline-block;width:9px;height:9px;border-radius:50%;background:#ff4a36;margin-left:6px}
  .hgRow{align-items:stretch;gap:5px} .hgc{padding:4px 7px 6px;border-radius:4px;border-color:#7d8261;background:linear-gradient(180deg,rgba(74,80,57,.95),rgba(38,42,29,.96));display:flex;flex-direction:column;justify-content:flex-end}
  .hgc img.vmini{display:block;width:100%;height:46px;object-fit:contain;margin:8px 0 1px;opacity:0;transition:opacity .3s;filter:drop-shadow(0 3px 2px rgba(0,0,0,.5))} .hgc img.vmini.ok{opacity:1} .hgc .br{color:#f0ead6;opacity:.85}
  .hgc b{white-space:normal;line-height:1.1;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;min-height:2.2em} .hgc.lock{opacity:1} .hgc.lock img.vmini.ok{filter:grayscale(1) brightness(.62)} .hgc.lock b,.hgc.lock small{opacity:.62}
  .hgc.sel{border-color:#d5ebf8;box-shadow:inset 0 0 0 2px #8fc3e6} .hgRank{bottom:138px} .hgHint{bottom:132px}
  .hgPlay,.hgPlay:hover{color:#1b1806;border:1px solid #ffe08a;border-radius:4px;font:700 27px 'Saira Condensed',TWIco,sans-serif;letter-spacing:.05em;text-shadow:none;background:repeating-linear-gradient(-45deg,#1b1806 0 9px,#f5b921 9px 18px) left top/100% 7px no-repeat,repeating-linear-gradient(-45deg,#1b1806 0 9px,#f5b921 9px 18px) left bottom/100% 7px no-repeat,linear-gradient(180deg,#ffcf45,#eba613);padding:16px 0}
  .hgPlay[disabled]{filter:grayscale(.8)} .garTxt{text-shadow:0 1px 3px #000}
  .hgMas>div{display:grid;grid-template-columns:1fr 1fr;gap:6px} .hgMas .hgB{font-size:14px;padding:11px 8px}
  .homeBar .hb{border-radius:4px;border-color:#7d8261;background:linear-gradient(180deg,#545a40,#363b29)} .homeBar .hb:hover{background:linear-gradient(180deg,#666d4e,#474d36)} .homeBar .hb.main,.homeBar .hb.main:hover{color:#1b1806;border-color:#ffe08a;box-shadow:none;background:linear-gradient(180deg,#ffcf45,#eba613)}
  body.movil .hgInfo{width:272px;padding:9px 12px} body.movil .hgInfo .nm{font-size:22px} body.movil .hgBar{gap:2px 8px;margin:4px 0;font-size:12px} body.movil .hgBack b{padding:7px 10px;font-size:15px}
  @media (max-width:1100px){.hgN[data-n]:not(.sel) u{display:none}}
  @media (max-height:480px){.hgc img.vmini{height:28px;margin:6px 0 0} .hgc b{font-size:11.5px;min-height:0;-webkit-line-clamp:1} .hgc small{font-size:10.5px} .hgRank{bottom:96px;padding:8px 12px;width:226px} .hgPlay{font-size:22px;padding:11px 0} .hgHint{display:none}}
  body.menu:not(.home) #aviso{top:calc(100px + env(safe-area-inset-top,0px))} #aviso{font-size:15px;line-height:1.25;border-radius:4px;max-width:min(620px,94vw)} #aviso>div{flex:1;min-width:0} #aviso b{font-size:17px;white-space:normal} #aviso b i{font-style:normal} #aviso span,#aviso small{display:block;font-size:14px} #aviso small{opacity:.8} #aviso .go{white-space:nowrap;font-size:17px;padding:8px 14px} #aviso button[disabled]{opacity:.5;cursor:not-allowed;filter:grayscale(1)} body.movil #aviso{max-width:58vw;font-size:13px} body.movil #aviso b{font-size:15px} body.movil #aviso span,body.movil #aviso small{font-size:12px}`;
  document.head.appendChild(st);
})();
