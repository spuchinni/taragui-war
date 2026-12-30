/* ---------- Rama «Apoyos» (30/12/2026, idea de Sebastián: "comprar los vehículos de apoyo, antiaéreos, cañones de campo y apoyo aéreo") ----------
   Cada nación tiene su rama: se investiga con los PI de las batallas (los mismos que da el tanque, sin restárselos) y se compra con Yaguaretés.
   Primer paso: lo que tu equipo arma en los puntos que captura (fortifyZone, refuerzos.js). Sin nada: sacos y un fusilero. Con «mg», el nido de
   ametralladora; con «cn», además el cañón de campo; con «aa», además el antiaéreo. Los cañones y antiaéreos de la base siguen siendo gratis.
   PROG.ap[nación] = {x:PI puestos, d:{investigados}, o:{comprados}}. PROG.apV = hasta qué paso se le reconoció lo que tenía al que jugaba de antes (1: nido y cañón; 2: antiaéreo).
   En línea decide el anfitrión: cuenta lo que tiene cualquiera de las personas del equipo (viaja en 'hi' como ap). */
const AP_DEF=[
  {id:'mg',bit:1,pi:2500,yp:4000,n:'Nido de ametralladora',en:'Machine-gun nest',d:'Los puntos que capturás quedan con una ametralladora pesada que frena a la infantería.',de:'The points you capture get a heavy machine gun that stops infantry.'},
  {id:'cn',bit:2,pi:7000,yp:12000,req:'mg',n:'Cañón de campo',en:'Field gun',d:'Además queda un cañón que les tira a los tanques que quieren recuperar el punto.',de:'They also get a gun that fires at tanks trying to retake the point.'},
  {id:'aa',bit:4,pi:12000,yp:20000,req:'cn',n:'Antiaéreo del punto',en:'Point anti-aircraft gun',d:'Suma un antiaéreo que les tira a los bombarderos y a los cazas enemigos.',de:'Adds an anti-aircraft gun that fires at enemy bombers and fighters.'},
  // nuevo:1 = no se le regala al que ya jugaba (no le saca nada: el rescate común sigue gratis)
  {id:'rg',bit:8,pi:15000,yp:25000,nuevo:1,n:'Rescate reforzado',en:'Reinforced recovery',d:'La grúa que te remolca aguanta el doble y tira humo al llegar, y en el taller te cambian el motor en 12 segundos en vez de 25.',de:'The recovery vehicle takes twice the damage and lays smoke on arrival, and the workshop swaps your engine in 12 seconds instead of 25.'}];
// al que ya jugaba no se le saca nada: queda con todo en las naciones donde ya peleó
const AP_V=2;
function apMig(){ if(!PROG||PROG.train||(PROG.apV||0)>=AP_V) return; const v=PROG.apV||0; PROG.apV=AP_V; PROG.ap=PROG.ap||{};
  if(v===1){ for(const n in PROG.ap){ const A=PROG.ap[n]; if(A.o.mg&&A.o.cn) A.d.aa=A.o.aa=1; } return; }   // el que ya tenía los dos primeros tenía el antiaéreo gratis: le queda
  for(const k in PROG.txp||{}) if(VEH[k]&&PROG.txp[k]>0){ const A=PROG.ap[VEH[k].nation]=PROG.ap[VEH[k].nation]||{x:0,d:{},o:{}}; for(const D of AP_DEF) if(!D.nuevo) A.d[D.id]=A.o[D.id]=1; } }
function apDe(n){ if(!PROG||PROG.train) return {x:0,d:{},o:{}}; apMig(); PROG.ap=PROG.ap||{}; return PROG.ap[n]=PROG.ap[n]||{x:0,d:{},o:{}}; }
const apSigue=n=>{ const A=apDe(n); return AP_DEF.find(D=>!A.d[D.id])||null; };
const apBits=n=>{ const A=apDe(n); return AP_DEF.reduce((b,D)=>b+(A.o[D.id]?D.bit:0),0); };
const apListo=n=>AP_DEF.find(D=>{ const A=apDe(n); return A.d[D.id]&&!A.o[D.id]&&(!D.req||A.o[D.req]); })||null;   // investigado, falta comprarlo
function apGana(n,pi){ if(!PROG||PROG.train||!(pi>0)) return null; const A=apDe(n), done=[], a=apSigue(n), x0=A.x; if(!a) return null; let D=a; A.x+=Math.round(pi);
  while(D&&A.x>=D.pi){ A.x-=D.pi; A.d[D.id]=1; done.push(D); D=apSigue(n); } if(!D) A.x=0; saveProg(); return {n,a,x0,done,sig:D}; }
function apCompra(n,id){ const A=apDe(n), D=AP_DEF.find(D=>D.id===id); if(!D||!A.d[id]||A.o[id]||(D.req&&!A.o[D.req])||(PROG.yp||0)<D.yp) return false; PROG.yp-=D.yp; A.o[id]=1; saveProg(); return true; }
// juntar dos aparatos (progMerge, nube.js): queda lo de los dos; si a uno todavía no se le reconoció lo de antes, se le reconoce después
function apJunta(M,A,B){ const ok=P=>P.apV||P.train||!Object.keys(P.txp||{}).length, N=M.ap=M.ap||{};
  for(const n in B.ap||{}){ const b=B.ap[n], a=N[n]; if(!a){ N[n]=JSON.parse(JSON.stringify(b)); continue; } const na=Object.keys(a.d).length, nb=Object.keys(b.d).length; a.x=nb>na?b.x:na>nb?a.x:Math.max(a.x,b.x); Object.assign(a.d,b.d); Object.assign(a.o,b.o); }
  if((A.apV||B.apV)&&ok(A)&&ok(B)) M.apV=Math.min(A.apV||AP_V,B.apV||AP_V); else delete M.apV; }
// qué tiene comprado este equipo (bits): lo que arma en los puntos y, bit 8, el rescate reforzado. Entrenamiento, campañas, mirar una partida y el campo de pruebas: todo, como siempre
function apFuerte(team){ if(!PROG||PROG.train||tut||spectating||curSpecial) return 7;
  const de=tm=>{ const L=crews.filter(c=>c.team===tm&&!c.gun&&(c.isPlayer||c.peer)); return L.length?L.reduce((b,c)=>b|(c.isPlayer?apBits(c.nation):c.ap==null?7:c.ap),0):null; };
  const yo=de(team); if(yo!=null) return yo; const ellos=de(1-team);   // equipo de bots: siempre ametralladora; el cañón y el antiaéreo, si vos ya lo tenés o jugás con tanques de BR 3,7 o más
  return ellos==null||(chosenNation&&garageBR(chosenNation)>=3.7)?7|(ellos&8):1|(ellos&14); }
(()=>{ const EN=()=>window.LANG==='en', T2=(es,en)=>EN()?en:es, fmt=v=>Math.round(v).toLocaleString(EN()?'en-US':'es-AR'), nm=D=>T2(D.n,D.en), nac=n=>window.tr?tr(NATIONS[n].label):NATIONS[n].label;
  const anti=n=>(typeof AA_ERA5!=='undefined'&&AA_ERA5[n])||(['de','it','jp'].includes(n)?'aa_de':'aa_al');
  const canon=n=>{ for(const e of ['ar','ru'].includes(n)?[5,3]:[3,2,1]){ const k=(GUN_ERA[e]&&GUN_ERA[e][n])||(e===1&&GUN_OF[n]); if(k&&VEH[k]) return k; } return null; };
  const grua=n=>n==='ru'?'su100g_ru':['de','it','jp'].includes(n)?'berge_de':['la','br','cl'].includes(n)?'bpz2_de':n==='ar'?'m88_us':'m31_us';
  const foto=(D,n)=>{ const k=D.id==='cn'?canon(n):D.id==='aa'?anti(n):D.id==='rg'?grua(n):null; return k?miniHTML(k):`<span class="apI">${window.ICO?ICO.hmg:''}</span>`; };
  // la batalla suma: addRP se llama con los PI ganados (el resumen, los desafíos y las campañas)
  let ult=null; { const _a=addRP; addRP=function(n,rp){ const r=_a.apply(this,arguments); try{ const g=apGana(n,rp); if(g) ult=g; }catch(e){ console.warn('apoyos',e); } return r; }; }
  { const _r=aaRefund; aaRefund=function(){ const p=PROG&&PROG.ap?JSON.stringify(PROG.ap):null, r=_r.apply(this,arguments); if(PROG&&p) PROG.ap=JSON.parse(p); return r; }; }   // lo que se devuelve de los antiaéreos viejos no suma acá
  { const _s=summary; summary=function(){ apMig(); ult=null; const r=_s.apply(this,arguments);
      try{ const g=ult; ult=null; const h=g&&[...document.querySelectorAll('.wcard')].find(c=>/^Investigaci|^Research/.test((c.querySelector('h3')||{}).textContent||''));
        if(h){ const D=g.done[0]||g.a, x=g.done.length?D.pi:apDe(g.n).x, b=document.createElement('div'); b.className='wrow apR'; b.setAttribute('data-notr','');
          b.innerHTML=`${foto(D,g.n)}<div class="wtx"><small>${T2('Apoyos','Support')}</small> <b>${nm(D)}</b>${g.done.length?`<span class="wnew">${T2('¡Investigado!','Researched!')}</span>`:''}<div class="wbar${g.done.length?' full':''}"><i class="old" style="width:${Math.round(g.x0/D.pi*100)}%"></i><i class="gain" style="left:${Math.round(g.x0/D.pi*100)}%;width:${Math.round((x-g.x0)/D.pi*100)}%"></i></div><small>${g.done.length?T2(`Compralo en el hangar, en Apoyos · ${fmt(D.yp)} ${YP}`,`Buy it in the hangar, under Support · ${fmt(D.yp)} ${YP}`):`${fmt(x)} / ${fmt(D.pi)} ${T2('PI','RP')}`}</small></div>`;
          h.appendChild(b); try{ miniPedir([canon(g.n),anti(g.n),grua(g.n)].filter(Boolean)); }catch(e){} } }catch(e){ console.warn('apoyos',e); }
      return r; }; }
  // ---- hangar: botón y ventana ----
  function ventana(){ const bx=$('hgModal'); if(!bx) return; const n=chosenNation, A=apDe(n), S=apSigue(n);
    bx.innerHTML=`<div class="hgM apM" data-notr><h2>${T2('Apoyos','Support')} · ${nac(n)}</h2>
      <p class="s">${T2(`Lo que tu equipo arma en los puntos que captura y el rescate. Se investiga solo, jugando con ${nac(n)}, y se compra con ${YP}.`,`What your team sets up at captured points, and your recovery vehicle. It is researched by playing as ${nac(n)} and bought with ${YP}.`)}</p>
      <div class="apF ok"><span class="apI">${window.ICO?ICO.inf:''}</span><div><b>${T2('Sacos y un fusilero','Sandbags and a rifleman')}</b><small>${T2('Gratis desde el principio, igual que los cañones y antiaéreos de tu base.','Free from the start, like the guns and anti-aircraft of your base.')}</small></div><span class="apE">${T2('Tuyo','Yours')}</span></div>
      ${AP_DEF.map(D=>{ const o=A.o[D.id], d=A.d[D.id], act=S===D, falta=D.yp-(PROG.yp||0), rq=D.req&&!A.o[D.req];
        return `<div class="apF${o?' ok':d||act?'':' no'}">${foto(D,n)}<div><b>${nm(D)}</b><small>${T2(D.d,D.de)}</small>${act?`<i class="pb"><i style="width:${Math.round(A.x/D.pi*100)}%"></i></i><small>${T2('Investigando','Researching')}: ${fmt(A.x)} / ${fmt(D.pi)} ${T2('PI','RP')}</small>`:''}</div>
          ${o?`<span class="apE">${T2('Tuyo','Yours')}</span>`:d?`<button class="hgB" data-ap="${D.id}" ${rq||falta>0?'disabled':''}>${T2('Comprar','Buy')}<br>${fmt(D.yp)}</button>${rq||falta>0?`<small class="apN">${rq?T2('Primero comprá el anterior','Buy the previous one first'):T2(`Te faltan ${fmt(falta)} ${YP}`,`You need ${fmt(falta)} more ${YP}`)}</small>`:''}`:`<span class="apE">${act?'':fmt(D.pi)+' '+T2('PI','RP')+'<br>'}${fmt(D.yp)} ${YP}</span>`}</div>`; }).join('')}
      <p class="s">${T2('Tenés','You have')} <b>${fmt(PROG.yp||0)} ${YP}</b></p><button class="go alt" id="mClose" style="margin:4px 0 0">${T2('Cerrar','Close')}</button></div>`;
    $('mClose').onclick=()=>{ bx.innerHTML=''; };
    bx.querySelectorAll('[data-ap]').forEach(b=>b.onclick=()=>{ if(apCompra(n,b.dataset.ap)){ renderHangar(); ventana(); } });
    try{ miniPedir([canon(n),anti(n),grua(n)].filter(Boolean)); }catch(e){} }
  window.apVentana=ventana;
  { const _h=renderHangar; renderHangar=function(){ const r=_h.apply(this,arguments); try{ const t=$('hgTree'); if(t&&PROG&&!PROG.train&&!$('hgAp')){ const L=apListo(chosenNation), b=document.createElement('button'); b.id='hgAp'; b.className='hgB'+(L&&(PROG.yp||0)>=L.yp?' lista':''); b.setAttribute('data-notr',''); b.textContent=T2('Apoyos','Support'); b.onclick=ventana; t.after(b); } }catch(e){ console.warn('apoyos',e); } return r; }; }
  // aviso, una vez por batalla: capturaste y no hay nada que lo defienda
  { const _f=fortifyZone; let ya=null; fortifyZone=function(Z,team){ const r=_f.apply(this,arguments); try{ if(team===(player?player.team:0)&&Z.fort&&!Z.fort.mount&&ya!==crews){ ya=crews; feed(T2('El punto quedó con un solo fusilero: conseguí el nido de ametralladora en el hangar, en Apoyos','Only a rifleman holds the point: get the machine-gun nest in the hangar, under Support'),'var(--khaki)'); } }catch(e){} return r; }; }
  const st=document.createElement('style'); st.textContent=`#hgModal .hgM.apM{width:min(560px,94vw);max-height:92vh;overflow:auto;box-sizing:border-box}.hgRank .btns{flex-wrap:wrap}
    .apF{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;padding:9px 10px;margin:6px 0;border:1px solid rgba(232,217,160,.25);border-radius:4px;text-align:left}.apF>div{flex:1 1 0;min-width:150px}.apF small{display:block;opacity:.8;font-size:12.5px;line-height:1.35}.apF .pb{display:block;margin:5px 0 3px}
    .apF.ok{border-color:rgba(150,200,110,.55)}.apF.ok .apE{color:#b8d890}.apF.no{opacity:.62}.apF .hgB{flex:0 0 auto;width:auto;min-width:104px}.hgM.apM p.s{max-width:none}.apF .apE{font-size:12.5px;text-align:right}.apF .apN{flex:1 1 100%;text-align:right;color:#ffb070}.apF img.vmini,.apR img.vmini{width:92px;height:52px;object-fit:contain;margin:0}
    .apI{display:inline-flex;width:92px;height:46px;align-items:center;justify-content:center}.apI svg{width:40px;height:40px;fill:#e8d9a0}.apR .apI{width:64px}.apR .apI svg{width:30px;height:30px}
    @media (max-height:480px){.hgM.apM h2+p.s,.hgM.apM .apF small:not(.apN){display:none}.apF{padding:5px 8px;margin:4px 0}.apF img.vmini,.apI{width:64px;height:36px}}`; document.head.appendChild(st);
})();
