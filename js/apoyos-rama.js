/* ---------- Rama «Apoyos» (30/12/2026, ideas de Sebastián: "comprar los vehículos de apoyo…" y "todo progresivo, de nivel 1 a 5") ----------
   Cinco apoyos por nación, de nivel 1 (gratis, lo de siempre) a 5. Vos elegís cuál se investiga: suma los PI de las batallas (los mismos que da el tanque, sin
   restárselos) y cada nivel se compra con Yaguaretés, en orden. pt = lo que se arma en los puntos (refuerzos.js) · rs = rescate (rescate.js) · ar = artillería (artillero.js)
   · cz = cazas y bm = bombardeo (piloto.js).
   PROG.apn[nación] = {s:el que se investiga, r:{pt:[investigado, comprado, PI puestos],…}}. PROG.apV=3: ya se le reconoció lo de antes.
   PROG.ap es el formato viejo (nido, cañón y antiaéreo sueltos): solo se lee, para pasarlo a niveles.
   Puntos y rescate: cuenta el mejor nivel entre las personas del equipo. Artillería y aviones: el de quien los pide. En línea decide el anfitrión (viaja en 'hi' como ap: apBits).
   Entrenamiento, prácticas, campañas y al mirar: puntos en 4 y el resto en 1, como siempre. */
const AP_PI=[0,0,2500,5000,10000,15000], AP_YP=[0,0,4000,8000,16000,25000], AP_V=3;
const AP_DEF=[
  {id:'pt',n:'Puntos capturados',en:'Captured points',l:[['Sacos y un fusilero','Sandbags and a rifleman'],['Nido de ametralladora, frena a la infantería','Machine-gun nest, stops infantry'],['Suma un cañón contra tanques','Adds a gun against tanks'],['Suma un antiaéreo','Adds an anti-aircraft gun'],['Suma un segundo cañón','Adds a second gun']]},
  {id:'rs',n:'Rescate',en:'Recovery',l:[['Cambio de motor en 25 s','Engine swap in 25 s'],['Cambio de motor en 21 s','Engine swap in 21 s'],['Cambio de motor en 18 s y grúa más resistente','Engine swap in 18 s and a tougher recovery vehicle'],['Cambio de motor en 15 s y humo al llegar','Engine swap in 15 s and smoke on arrival'],['Cambio de motor en 12 s y grúa el doble de resistente','Engine swap in 12 s and a recovery vehicle twice as tough']]},
  {id:'ar',n:'Artillería',en:'Artillery',l:[['La andanada de siempre','The standard barrage'],['1 proyectil más','1 more shell'],['2 más y caen más juntos','2 more, landing closer together'],['3 más y un cuarto menos de espera','3 more and a quarter less waiting'],['4 más y de mayor calibre','4 more, of larger calibre']]},
  {id:'cz',n:'Cazas',en:'Fighters',l:[['8 cohetes','8 rockets'],['Avión más resistente','Tougher plane'],['10 cohetes','10 rockets'],['Un cuarto menos de espera','A quarter less waiting'],['12 cohetes','12 rockets']]},
  {id:'bm',n:'Bombardeo',en:'Bombing',l:[['6 bombas','6 bombs'],['Avión más resistente','Tougher plane'],['7 bombas','7 bombs'],['Un cuarto menos de espera','A quarter less waiting'],['8 bombas','8 bombs']]}];
const apNada=()=>({s:'pt',r:{}}), apR=(A,k)=>A.r[k]||(A.r[k]=[1,1,0]);
// al que ya jugaba no se le saca nada: el que tenía nido, cañón y antiaéreo (gratis o comprados) queda con los puntos en el nivel 4
function apMig(){ if(!PROG||PROG.train||(PROG.apV||0)>=AP_V) return; const v=PROG.apV||0; PROG.apV=AP_V; const N=PROG.apn=PROG.apn||{}, O=PROG.ap||{};
  const da=(n,i,c,x)=>{ const R=apR(N[n]=N[n]||apNada(),'pt'); if(i>R[0]){ R[0]=i; R[2]=0; } R[1]=Math.max(R[1],c); if(x>R[2]&&R[0]<5) R[2]=Math.min(x,AP_PI[R[0]+1]-1); };
  for(const n in O){ const q=o=>o.aa||(v===1&&O[n].o.mg&&O[n].o.cn)?4:o.cn?3:o.mg?2:1; da(n,q(O[n].d||{}),q(O[n].o||{}),O[n].x|0); }
  if(!v) for(const k in PROG.txp||{}) if(VEH[k]&&PROG.txp[k]>0) da(VEH[k].nation,4,4,0); }
function apDe(n){ if(!PROG||PROG.train) return apNada(); apMig(); PROG.apn=PROG.apn||{}; return PROG.apn[n]=PROG.apn[n]||apNada(); }
const apNiv=(n,k)=>apR(apDe(n),k)[1], apInv=(n,k)=>apR(apDe(n),k)[0];
const apListo=n=>{ let b=null; for(const D of AP_DEF){ const R=apR(apDe(n),D.id); if(R[0]>R[1]&&(!b||AP_YP[R[1]+1]<b.yp)) b={id:D.id,nv:R[1]+1,yp:AP_YP[R[1]+1]}; } return b; };   // investigado, falta comprarlo
function apGana(n,pi){ if(!PROG||PROG.train||!(pi>0)) return null; const A=apDe(n), hay=()=>{ if(apR(A,A.s)[0]>=5){ const D=AP_DEF.find(D=>apR(A,D.id)[0]<5); if(!D) return false; A.s=D.id; } return true; }; if(!hay()) return null;
  const k=A.s, R0=apR(A,k), g={n,k,nv:R0[0]+1,x0:R0[2],pi:AP_PI[R0[0]+1],done:false}; let q=Math.round(pi);
  while(q>0&&hay()){ const R=apR(A,A.s), f=AP_PI[R[0]+1]-R[2]; if(q<f){ R[2]+=q; q=0; } else { q-=f; R[0]++; R[2]=0; if(A.s===k&&R[0]===g.nv) g.done=true; } }
  g.x=g.done?g.pi:R0[2]; saveProg(); return g; }
function apElige(n,k){ if(!AP_DEF.some(D=>D.id===k)||apInv(n,k)>=5) return false; apDe(n).s=k; saveProg(); return true; }
function apCompra(n,k){ const R=apR(apDe(n),k), v=R[1]+1; if(v>R[0]||v>5||(PROG.yp||0)<AP_YP[v]) return false; PROG.yp-=AP_YP[v]; R[1]=v; saveProg(); return true; }
// juntar dos aparatos (progMerge, nube.js): queda lo mejor de los dos; si a uno todavía no se le reconoció lo de antes, se le reconoce después
function apJunta(M,A,B){ const ok=P=>P.apV||P.train||!Object.keys(P.txp||{}).length, O=M.ap=M.ap||{}, N=M.apn=M.apn||{};
  for(const n in B.ap||{}){ const b=B.ap[n], a=O[n]; if(!a){ O[n]=JSON.parse(JSON.stringify(b)); continue; } a.x=Math.max(a.x|0,b.x|0); Object.assign(a.d,b.d); Object.assign(a.o,b.o); }
  for(const n in B.apn||{}){ const b=B.apn[n]; if(!N[n]){ N[n]=JSON.parse(JSON.stringify(b)); continue; } for(const k in b.r){ const q=b.r[k], R=apR(N[n],k); if(q[0]>R[0]||(q[0]===R[0]&&q[2]>R[2])){ R[0]=q[0]; R[2]=q[2]; } R[1]=Math.max(R[1],q[1]); } }
  if((A.apV||B.apV)&&ok(A)&&ok(B)) M.apV=Math.min(A.apV||AP_V,B.apV||AP_V); else delete M.apV; if(!Object.keys(O).length) delete M.ap; }
// niveles en un número para mandarlos en línea: tres bits por apoyo y la marca 32768; sin la marca es una versión vieja (1 nido, 2 cañón, 4 antiaéreo)
const apBits=n=>AP_DEF.reduce((b,D,i)=>b|apNiv(n,D.id)<<i*3,32768);
const apLee=(v,k)=>{ if(v==null) return k==='pt'?4:1; if(!(v&32768)) return k!=='pt'?1:v&4?4:v&2?3:v&1?2:1; return clamp(v>>AP_DEF.findIndex(D=>D.id===k)*3&7,1,5); };
const apSiempre=()=>!PROG||PROG.train||!!tut||spectating||!!curSpecial;
// nivel del equipo (puntos y rescate). Equipo de bots: el mismo rescate que vos; en los puntos, siempre ametralladora, y más si vos ya lo tenés o jugás con BR 3,7 o más
function apEq(team,k){ const base=k==='pt'?4:1; if(apSiempre()) return base;
  const de=tm=>{ const L=crews.filter(c=>c.team===tm&&!c.gun&&(c.isPlayer||c.peer)); return L.length?Math.max(...L.map(c=>c.isPlayer?apNiv(c.nation,k):apLee(c.ap,k))):0; };
  const yo=de(team); if(yo) return yo; const e=de(1-team)||base; return k==='pt'?Math.max(2,e,chosenNation&&garageBR(chosenNation)>=3.7?4:0):e; }
// nivel de quien pide artillería o aviones
function apLv(by,k){ const c=by&&by.crew; if(!c||apSiempre()) return 1; if(by.isPlayer||by._pilP) return apNiv(c.nation||chosenNation,k); return c.peer?apLee(c.ap,k):1; }
// qué arma este equipo al capturar un punto (bits): 1 nido, 2 cañón, 4 antiaéreo, 8 segundo cañón
const apFuerte=team=>(1<<apEq(team,'pt')-1)-1;
(()=>{ const EN=()=>window.LANG==='en', T2=(es,en)=>EN()?en:es, fmt=v=>Math.round(v).toLocaleString(EN()?'en-US':'es-AR'), nm=D=>T2(D.n,D.en), nac=n=>window.tr?tr(NATIONS[n].label):NATIONS[n].label, D_=k=>AP_DEF.find(D=>D.id===k), que=(D,v)=>T2(D.l[v-1][0],D.l[v-1][1]);
  const canon=n=>{ for(const e of ['ar','ru'].includes(n)?[5,3]:[3,2,1]){ const k=(GUN_ERA[e]&&GUN_ERA[e][n])||(e===1&&GUN_OF[n]); if(k&&VEH[k]) return k; } return null; };
  const grua=n=>n==='ru'?'su100g_ru':['de','it','jp'].includes(n)?'berge_de':['la','br','cl'].includes(n)?'bpz2_de':n==='ar'?'m88_us':'m31_us';
  const foto=(D,n)=>{ const k=D.id==='pt'?canon(n):D.id==='rs'?grua(n):null, I=window.ICO||{}; return k?miniHTML(k):`<span class="apI">${(D.id==='ar'?I.arty:D.id==='cz'?I.caza||I.air:I.air)||''}</span>`; };
  const pide=n=>{ try{ miniPedir([canon(n),grua(n)].filter(Boolean)); }catch(e){} };
  // la batalla suma: addRP se llama con los PI ganados (el resumen, los desafíos y las campañas)
  let ult=null; { const _a=addRP; addRP=function(n,rp){ const r=_a.apply(this,arguments); try{ const g=apGana(n,rp); if(g) ult=g; }catch(e){ console.warn('apoyos',e); } return r; }; }
  { const _r=aaRefund; aaRefund=function(){ const p=PROG&&PROG.apn?JSON.stringify(PROG.apn):null, r=_r.apply(this,arguments); if(PROG&&p) PROG.apn=JSON.parse(p); return r; }; }   // lo que se devuelve de los antiaéreos viejos no suma acá
  { const _s=summary; summary=function(){ apMig(); ult=null; const r=_s.apply(this,arguments);
      try{ const g=ult; ult=null; const h=g&&[...document.querySelectorAll('.wcard')].find(c=>/^Investigaci|^Research/.test((c.querySelector('h3')||{}).textContent||''));
        if(h){ const D=D_(g.k), b=document.createElement('div'); b.className='wrow apR'; b.setAttribute('data-notr','');
          b.innerHTML=`${foto(D,g.n)}<div class="wtx"><small>${T2('Apoyos','Support')}</small> <b>${nm(D)}, ${T2('nivel','level')} ${g.nv}</b>${g.done?`<span class="wnew">${T2('¡Investigado!','Researched!')}</span>`:''}<div class="wbar${g.done?' full':''}"><i class="old" style="width:${Math.round(g.x0/g.pi*100)}%"></i><i class="gain" style="left:${Math.round(g.x0/g.pi*100)}%;width:${Math.round((g.x-g.x0)/g.pi*100)}%"></i></div><small>${g.done?T2(`Compralo en el hangar, en Apoyos · ${fmt(AP_YP[g.nv])} ${YP}`,`Buy it in the hangar, under Support · ${fmt(AP_YP[g.nv])} ${YP}`):`${fmt(g.x)} / ${fmt(g.pi)} ${T2('PI','RP')}`}</small></div>`;
          h.appendChild(b); pide(g.n); } }catch(e){ console.warn('apoyos',e); }
      return r; }; }
  // la espera más corta (artillería, cazas y bombardeo desde el nivel 4)
  const corta=(by,k,f,max)=>{ if(apLv(by,k)<4) return; for(const c of crews) if(c.team===by.team) c[f]=Math.min(c[f]||0,max*.75); by.crew[f]=Math.min(by.crew[f],max*.75); };
  { const _c=callArtillery; callArtillery=function(by){ const ok=_c.apply(this,arguments); if(ok) corta(by,'ar','artyCD',ARTY_CD); return ok; }; }
  { const _c=callAirstrike; callAirstrike=function(by){ const A=by&&airInfo(by), ok=_c.apply(this,arguments); if(ok) corta(by,A.caza?'cz':'bm',A.f,A.max); return ok; }; }
  // ---- hangar: botón y ventana ----
  function ventana(){ const bx=$('hgModal'); if(!bx) return; const n=chosenNation, A=apDe(n), y0=bx.querySelector('.apM')?bx.querySelector('.apM').scrollTop:0, yp=PROG.yp||0; if(apR(A,A.s)[0]>=5){ const D=AP_DEF.find(D=>apR(A,D.id)[0]<5); if(D) A.s=D.id; }
    bx.innerHTML=`<div class="hgM apM" data-notr><h2>${T2('Apoyos','Support')} · ${nac(n)}</h2>
      <p class="s">${T2(`Elegí qué investigar: avanza jugando con ${nac(n)} y cada nivel se compra. La artillería y los aviones se habilitan en las Mejoras del tanque.`,`Choose what to research: it advances by playing as ${nac(n)} and each level is then bought. Artillery and aircraft are enabled in each tank’s Upgrades.`)}</p>
      ${AP_DEF.map(D=>{ const [i,c,x]=apR(A,D.id), act=A.s===D.id&&i<5, v=c+1, falta=v<=5?AP_YP[v]-yp:0;
        return `<div class="apF${c>=5?' ok':act?' act':''}">${foto(D,n)}<div><b>${nm(D)}</b><span class="apP" title="${T2('Nivel','Level')} ${c}/5">${[1,2,3,4,5].map(q=>`<i class="${q<=c?'c':q<=i?'i':''}"></i>`).join('')}</span>
          <small class="apA">${T2('Nivel','Level')} ${c}: ${que(D,c)}</small>${c<5?`<small class="apS">${T2('Sigue','Next')}: ${que(D,v)}</small>`:''}
          ${act?`<i class="pb"><i style="width:${Math.round(x/AP_PI[i+1]*100)}%"></i></i><small class="apQ">${T2('Investigando el nivel','Researching level')} ${i+1}: ${fmt(x)} / ${fmt(AP_PI[i+1])} ${T2('PI','RP')}</small>`:''}</div>
          <span class="apB">${c>=5?`<span class="apE">${T2('Completo','Complete')}</span>`:i>c?`<button class="hgB" data-ap="${D.id}" ${falta>0?'disabled':''}>${T2('Comprar nivel','Buy level')} ${v}<br>${fmt(AP_YP[v])}</button>${falta>0?`<small class="apN">${T2(`Te faltan ${fmt(falta)}`,`${fmt(falta)} short`)}</small>`:''}`:''}${!act&&i<5?`<button class="hgB" data-inv="${D.id}">${T2('Investigar','Research')}${i>c?'':`<br>${fmt(AP_PI[i+1]-x)} ${T2('PI','RP')}`}</button>`:act&&i===c?`<span class="apE">${fmt(AP_YP[v])} ${YP}</span>`:''}</span></div>`; }).join('')}
      <p class="s">${T2('Tenés','You have')} <b>${fmt(yp)} ${YP}</b></p><button class="go alt" id="mClose" style="margin:4px 0 0">${T2('Cerrar','Close')}</button></div>`;
    $('mClose').onclick=()=>{ bx.innerHTML=''; }; bx.querySelector('.apM').scrollTop=y0;
    bx.querySelectorAll('[data-ap]').forEach(b=>b.onclick=()=>{ if(apCompra(n,b.dataset.ap)){ renderHangar(); ventana(); } });
    bx.querySelectorAll('[data-inv]').forEach(b=>b.onclick=()=>{ if(apElige(n,b.dataset.inv)) ventana(); });
    pide(n); }
  window.apVentana=ventana;
  { const _h=renderHangar; renderHangar=function(){ const r=_h.apply(this,arguments); try{ const t=$('hgTree'); if(t&&PROG&&!PROG.train&&!$('hgAp')){ const L=apListo(chosenNation), b=document.createElement('button'); b.id='hgAp'; b.className='hgB'+(L&&(PROG.yp||0)>=L.yp?' lista':''); b.setAttribute('data-notr',''); b.textContent=T2('Apoyos','Support'); b.onclick=ventana; t.after(b); } }catch(e){ console.warn('apoyos',e); } return r; }; }
  // aviso, una vez por batalla: capturaste y no hay nada que lo defienda
  { const _f=fortifyZone; let ya=null; fortifyZone=function(Z,team){ const r=_f.apply(this,arguments); try{ if(team===(player?player.team:0)&&Z.fort&&!Z.fort.mount&&ya!==crews){ ya=crews; feed(T2('El punto quedó con un solo fusilero: conseguí el nido de ametralladora en el hangar, en Apoyos','Only a rifleman holds the point: get the machine-gun nest in the hangar, under Support'),'var(--khaki)'); } }catch(e){} return r; }; }
  const st=document.createElement('style'); st.textContent=`#hgModal .hgM.apM{width:min(560px,94vw);max-height:92vh;overflow:auto;box-sizing:border-box}.hgRank .btns{flex-wrap:wrap}
    .apF{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;padding:9px 10px;margin:6px 0;border:1px solid rgba(232,217,160,.25);border-radius:4px;text-align:left}.apF>div{flex:1 1 0;min-width:150px}.apF small{display:block;opacity:.8;font-size:12.5px;line-height:1.35}.apF .pb{display:block;margin:5px 0 3px}
    .apF.ok{border-color:rgba(150,200,110,.55)}.apF.ok .apE{color:#b8d890}.apF.act{border-color:rgba(255,210,74,.6)}.apB{display:flex;flex-direction:column;gap:4px;align-items:flex-end;flex:0 0 auto}.apP{display:inline-flex;gap:3px;margin-left:9px;vertical-align:middle}.apP i{width:15px;height:7px;border:1px solid rgba(232,217,160,.5);box-sizing:border-box}.apP i.c{background:#b8d890;border-color:#b8d890}.apP i.i{border-color:#ffd24a;background:rgba(255,210,74,.3)}.apF .apS{color:#ffe09a;opacity:1}.apF .hgB{flex:0 0 auto;width:auto;min-width:104px;font-size:13px;padding:5px 8px;line-height:1.2}.hgM.apM p.s{max-width:none}.apF .apE{font-size:12.5px;text-align:right}.apF .apN{text-align:right;color:#ffb070}.apF img.vmini,.apR img.vmini{width:92px;height:52px;object-fit:contain;margin:0}
    .apI{display:inline-flex;width:92px;height:46px;align-items:center;justify-content:center}.apI svg{width:40px;height:40px;fill:#e8d9a0}.apR .apI{width:64px}.apR .apI svg{width:30px;height:30px}
    @media (max-height:480px){.hgM.apM h2+p.s,.hgM.apM .apF .apA{display:none}.apF{padding:5px 8px;margin:4px 0}.apF img.vmini,.apI{width:64px;height:36px}}`; document.head.appendChild(st);
})();
