/* ---------- Naciones que se abren como árbol (30/12/2026, Sebastián: "que solo estén las naciones y se abra tipo árbol las épocas y los tanques disponibles por BR y tipo") ----------
   Va después de hangar-ui.js. Saca de la barra las pestañas de época: tocar una nación la elige y abre #hgArb: un tronco con las épocas (se abren y cierran) y adentro
   los tanques en columnas por tipo, de menor a mayor BR. Tocar un tanque lo pone en el hangar. También lo abren "Árbol" y el cartel de la época de la fila de abajo. */
(()=>{
  const T=(a,b)=>window.LANG==='en'?b:a, ORD=['ligero','medio','pesado','principal','cazatanques','antiaéreo'];
  const CL={ligero:['Ligeros','Light'],medio:['Medianos','Medium'],pesado:['Pesados','Heavy'],principal:['Principales','Main battle'],cazatanques:['Cazatanques','Tank destroyers'],'antiaéreo':['Antiaéreos','Anti-air'],'de élite':['De élite','Elite']};
  let ab=null, op=new Set(), sc=0;   // nación abierta, épocas desplegadas, por dónde iba
  const esp=n=>Object.keys(VEH).filter(k=>VEH[k].special&&VEH[k].nation===n&&owned(k)).sort((a,b)=>VEH[a].br-VEH[b].br);
  const anio=e=>window.LANG==='en'?ERAS[e].y.replace('hoy','today'):ERAS[e].y;
  const num=x=>x.toLocaleString(T('es-AR','en-US'));
  function hoja(k){ const V=VEH[k], s=hgStatus(k), cl=s.own?s.inG?'own gar':'own':s.done?'com':s.res?'res':s.can?'can':'lock';
    const t=s.own?s.inG?T('En tu garaje','In your garage'):T('Es tuyo','Yours'):s.done?T('Comprar: ','Buy: ')+ypTxt(s.yc):s.res?`${T('Investigando','Researching')} ${Math.round(s.have/s.cost*100)}\u00a0%`:s.can?`${num(s.cost)} ${T('PI','RP')}`:T('Bloqueado','Locked');
    return `<button class="ahj ${cl}${k===hgSel?' sel':''}" data-k="${k}">${miniHTML(k)}<span><b>${V.label}</b><small data-notr><em>${brTxt(V.br)}</em> ${t}</small>${s.res?`<i class="pb"><i style="width:${Math.round(s.have/s.cost*100)}%"></i></i>`:''}</span></button>`; }
  function html(n){ const R=lineRanks(n), E=esp(n), all=R.flatMap(e=>vehTreeE(n,e)), cs=[...new Set([...ORD,...all.map(k=>VEH[k].cls)])].filter(c=>all.some(k=>VEH[k].cls===c));
    const cols=`grid-template-columns:repeat(${cs.length},minmax(0,1fr))`, fila=L=>`<div class="arF" style="${cols}">${cs.map(c=>`<div>${L.filter(k=>VEH[k].cls===c).map(hoja).join('')}</div>`).join('')}</div>`;
    const nodo=(id,cab,sub,L,lock)=>`<section class="${op.has(id)?'on':''}${lock?' lock':''}"><button class="arE" data-e="${id}" aria-expanded="${op.has(id)}">${cab}<u data-notr>${L.filter(owned).length} / ${L.length}</u></button>${op.has(id)?(sub?`<p>${sub}</p>`:'')+(id==='esp'?`<div class="arF" style="${cols}">${L.map(k=>`<div>${hoja(k)}</div>`).join('')}</div>`:fila(L)):''}</section>`;
    return `<div class="arT" style="${cols}"><b>${NATIONS[n].label}</b>${cs.map(c=>`<span data-notr>${CL[c]?T(...CL[c]):c}</span>`).join('')}</div>`
      +R.map(e=>{ const L=vehTreeE(n,e), o=rankOpen(n,e), pr=prevRank(n,e), ev=eventOn(e)?eventTxt(e):'';
        const sub=[ev&&`<span>${ev}</span>`,!o&&`<span data-notr>${T(`Se abre con ${rankNeed(n,e)} tanques investigados de la época ${RANK_ROMAN[pr]} (tenés ${rankHave(n,e)}).`,`Opens with ${rankNeed(n,e)} researched tanks of era ${RANK_ROMAN[pr]} (you have ${rankHave(n,e)}).`)}</span>`].filter(Boolean).join(' · ');
        return nodo(e,`<i data-notr>${RANK_ROMAN[e]}</i><b>${ERAS[e].n}</b><small data-notr>${anio(e)} · BR ${brTxt(VEH[L[0]].br)}–${brTxt(VEH[L[L.length-1]].br)}</small>`,sub,L,!o); }).join('')
      +(E.length?nodo('esp',`<i data-notr></i><b data-notr>${T('Especiales','Special')}</b>`,'',E):''); }
  function pinta(){ const hg=document.querySelector('.hg'), top=document.querySelector('.hg .hgTop'); let a=$('hgArb'); if(!hg||!top||!ab){ if(a) a.remove(); return; }
    if(!a){ a=document.createElement('div'); a.id='hgArb'; hg.append(a); a.addEventListener('scroll',()=>{ sc=a.scrollTop; }); }
    const z=parseFloat(getComputedStyle($('overlay')).zoom)||1; a.style.top=Math.round(Math.max(top.getBoundingClientRect().bottom,$('hgBack').getBoundingClientRect().bottom)/z+6)+'px'; a.style.maxHeight=`calc(100% - ${parseInt(a.style.top)+14}px)`; a.innerHTML=html(ab); a.classList.toggle('ap',(a.clientWidth-66)/Math.max(1,a.querySelectorAll('.arT span').length)<165); a.scrollTop=sc;
    miniPedir([...a.querySelectorAll('.vmini')].map(i=>i.dataset.k));
    a.querySelectorAll('.arE').forEach(b=>b.onclick=()=>{ const e=b.dataset.e==='esp'?'esp':+b.dataset.e; op.has(e)?op.delete(e):op.add(e); pinta(); });
    a.querySelectorAll('.ahj').forEach(b=>b.onclick=()=>{ hgSel=b.dataset.k; ab=null; renderHangar(); }); }
  function abrir(n){ ab=n; sc=0; op=new Set([hgSel&&VEH[hgSel]&&VEH[hgSel].special?'esp':viewRank]); pinta(); marca(); }
  function cerrar(){ if(!ab) return; ab=null; pinta(); marca(); }
  const marca=()=>document.querySelectorAll('.hgN[data-n]').forEach(b=>{ b.classList.toggle('abierta',b.dataset.n===ab); b.setAttribute('aria-expanded',b.dataset.n===ab); b.setAttribute('aria-label',NATIONS[b.dataset.n].label); });
  const _rh=renderHangar; renderHangar=function(){ const r=_rh.apply(this,arguments);
    try{ const st=document.querySelector('.hgTop .hgEra'); if(st) st.remove();
      document.querySelectorAll('.hgN[data-n]').forEach(b=>b.onclick=()=>{ const n=b.dataset.n; if(ab===n) return cerrar(); if(n!==chosenNation){ chosenNation=n; hgSel=null; ab=null; renderHangar(); } abrir(n); });
      const tr=$('hgTree'); if(tr) tr.onclick=()=>ab?cerrar():abrir(chosenNation);
      const row=document.querySelector('.hgRow'); if(row&&!$('hgEp')){ const e=viewRank; row.insertAdjacentHTML('afterbegin',`<button id="hgEp"><i data-notr>${RANK_ROMAN[e]}</i> <b>${ERAS[e].n}</b><small data-notr>${anio(e)}</small></button>`); $('hgEp').title=T('Ver las otras épocas','See the other eras'); $('hgEp').onclick=()=>ab?cerrar():abrir(chosenNation); }
      if(ab!==chosenNation) ab=null; pinta(); marca(); if(typeof fitInfo==='function') fitInfo();
    }catch(e){ console.warn('arbol',e); }
    return r; };
  document.addEventListener('pointerdown',e=>{ if(ab&&!e.target.closest('#hgArb,.hgN[data-n],#hgTree,#hgEp')) cerrar(); },true);
  document.addEventListener('keydown',e=>{ if(ab&&e.key==='Escape'){ if(document.querySelector('#hgArb')){ e.stopImmediatePropagation(); e.preventDefault(); } cerrar(); } },true);
  window.arbolHangar={abrir,cerrar,abierto:()=>ab};
  const TR='#8fa07a', st=document.createElement('style'); st.textContent=`
  #hgArb{position:absolute;left:12px;width:min(1240px,calc(100% - 396px));overflow:auto;z-index:6;box-sizing:border-box;padding:0 14px 14px;background:linear-gradient(180deg,rgba(44,48,34,.985),rgba(27,30,21,.985));border:1px solid #8fc3e6;border-radius:4px;box-shadow:0 10px 34px rgba(0,0,0,.65);color:#f0ead6;font:13px TWIco,system-ui,sans-serif;pointer-events:auto;scrollbar-color:#7d8261 #23271a}
  .arT{position:sticky;top:0;z-index:2;display:grid;gap:8px;padding:9px 0 7px 38px;margin:0 -14px;padding-right:14px;padding-left:52px;background:#2b2f21;border-bottom:1px solid #5f644a} .arT b{grid-column:1/-1;margin-left:-38px;font:700 20px/1 'Saira Condensed',TWIco,sans-serif;color:#f4eed8} .arT span{font:700 15px 'Saira Condensed',TWIco,sans-serif;color:#a9cde8;text-align:center}
  #hgArb section{position:relative;padding:8px 0 2px 38px} #hgArb section:before{content:'';position:absolute;left:15px;top:0;bottom:0;width:3px;background:${TR}} #hgArb section:last-of-type:before{bottom:auto;height:28px} #hgArb section.on:last-of-type:before{height:28px}
  .arE{position:relative;display:flex;align-items:baseline;gap:9px;width:100%;box-sizing:border-box;text-align:left;cursor:pointer;color:#f4eed8;background:linear-gradient(180deg,#545a40,#3b402d);border:1px solid #7d8261;border-radius:3px;padding:7px 34px 7px 10px;font:14px TWIco,system-ui,sans-serif}
  .arE:hover{background:linear-gradient(180deg,#666d4e,#474d36)} .arE:before{content:'';position:absolute;left:-22px;top:50%;width:21px;height:3px;margin-top:-1px;background:${TR}} .arE:after{content:'';position:absolute;right:13px;top:50%;width:8px;height:8px;margin-top:-7px;border:solid #f0ead6;border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .15s} section.on>.arE:after{transform:rotate(-135deg);margin-top:-2px}
  .arE i{font:700 17px Georgia,serif;min-width:26px;color:#ffd45e} .arE b{font:700 18px 'Saira Condensed',TWIco,sans-serif} .arE small{opacity:.8} .arE u{margin-left:auto;text-decoration:none;opacity:.85} #hgArb section.lock>.arE{filter:saturate(.4) brightness(.8)}
  #hgArb p{margin:6px 0 0;color:#ffd45e;font-size:13px}
  .arF{display:grid;gap:8px;padding:0 0 8px} .arF>div{display:flex;flex-direction:column;min-width:0}
  .ahj{position:relative;display:flex;align-items:center;gap:6px;margin-top:12px;padding:4px 7px 4px 4px;min-width:0;text-align:left;cursor:pointer;color:#f0ead6;background:linear-gradient(180deg,#4a5039,#2c3022);border:1px solid #7d8261;border-left:4px solid #8fc3e6;border-radius:3px;font:12px TWIco,system-ui,sans-serif}
  .ahj:before{content:'';position:absolute;left:50%;top:-13px;height:12px;width:2px;background:${TR}}
  .ahj:hover{filter:brightness(1.18)} .ahj .vmini{flex:none;width:70px;height:42px;object-fit:contain;opacity:0;transition:opacity .3s} .ahj .vmini.ok{opacity:1} .ahj span{min-width:0;flex:1} .ahj b{display:block;line-height:1.12;font-size:13px;overflow-wrap:break-word} .ahj small{display:block;margin-top:2px;opacity:.9} .ahj em{font-style:normal;font-weight:700;color:#ffd45e;margin-right:3px} .ahj .pb{margin-top:3px}
  .ahj.gar{border-left-color:#f5b921} .ahj.com,.ahj.can,.ahj.res{border-left-color:#7fc46b} .ahj.lock{border-left-color:#555a45} .ahj.lock .vmini.ok{filter:grayscale(1) brightness(.6)} .ahj.lock b,.ahj.lock small{opacity:.62} .ahj.sel{box-shadow:0 0 0 2px #8fc3e6}
  .hgTop{align-items:flex-start} .hgTop .hgBack{background:none;border:2px solid #9a9a8c;border-radius:6px;box-shadow:0 0 0 1px #23271a,0 4px 10px rgba(0,0,0,.6);overflow:hidden;padding:0;margin:-4px 6px -62px 0} .hgBack img{display:block;height:98px;width:auto}
  .hg .hgTop{flex-wrap:nowrap;max-width:920px} .hg .hgTop .hgBack{flex:none} .hg .hgTop .hgN[data-n]{flex:0 1 59px;min-width:0;padding:5px clamp(1px,.45vw,6px);position:relative;justify-content:center} .hg .hgTop .hgN.sel[data-n]{flex:0 1 74px} .hg .hgTop .hgN[data-n] i{flex:0 1 45px;width:auto;min-width:0;height:auto;aspect-ratio:3/2} .hg .hgTop .hgN[data-n] .lk{position:absolute;right:1px;bottom:0;font-size:11px;line-height:1;padding:2px;border-radius:3px;background:rgba(20,22,15,.85)}   /* las 11 en una sola fila: se achican con la ventana (30/12/2026) */
  @media (max-width:900px){.hg .hgTop{gap:3px} .hg .hgTop .hgBack{margin-right:2px} .hg .hgBack img{height:66px} .hg .hgTop .hgBack{margin-bottom:-34px} .hg .hgN.sel[data-n]:after{display:none} .hg .hgTop .hgN.sel[data-n]{flex-basis:59px}}
  .hgTop .hgBr{display:none} .hgTop{right:116px} .hgTop .hgN{padding:8px 11px} .hgTop .hgN[data-n]{padding:5px 6px} .hgTop .hgN[data-n] u{display:none} .hgTop .hgN[data-n] i{width:45px;height:30px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)} .hgN.sel[data-n]:after{content:'';width:6px;height:6px;margin:-4px 1px 0 3px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);opacity:.75} .hgN.abierta[data-n]:after{transform:rotate(-135deg);margin-top:3px} .hgN.abierta{outline:2px solid #ffd45e}
  #hgEp{flex:0 0 84px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;color:#f0ead6;background:linear-gradient(180deg,#545a40,#363b29);border:1px solid #7d8261;border-radius:4px;padding:4px;text-align:center;font:11px TWIco,system-ui,sans-serif} #hgEp i{font:700 22px Georgia,serif;color:#ffd45e} #hgEp b{font:700 14px/1.05 'Saira Condensed',TWIco,sans-serif} #hgEp small{opacity:.8} #hgEp:hover{background:linear-gradient(180deg,#666d4e,#474d36)}
  body.movil .hgTop .hgN[data-n]{padding:5px 4px} body.movil .hgTop .hgN[data-n] i{width:38px;height:26px} body.movil .hgBack img{height:88px} body.movil .hgTop .hgBack{margin-bottom:-52px} body.movil #hgArb{font-size:12px} body.movil .ahj .vmini{width:50px;height:32px}
  @media (max-height:480px){#hgEp{flex-basis:70px;gap:1px} #hgEp i{font-size:16px} #hgEp b{font-size:12px} #hgEp small{display:none}} @media (max-width:1180px){#hgArb{width:calc(100% - 24px)}} #hgArb.ap .ahj{flex-direction:column;align-items:stretch;gap:2px;padding:4px 7px 5px} #hgArb.ap .ahj .vmini{width:100%;height:40px}`;
  document.head.appendChild(st);
})();
