/* ---------- Tripulación, reparaciones y proyectiles (28/12/2026, pedido de Sebastián) ----------
   "No solo se van a tener que comprar los tanques sino que también entrenar la tripulación tendrá costo, también podremos mejorar la
   tripulación con experiencia obtenida en batallas, los proyectiles que se gastan en partida también tendrán costo y las reparaciones también."
   · Al comprar un tanque hay que entrenar aparte a su tripulación (trainCost, 10 % del precio; PROG.sinT): sin ella no sale. Lo comprado antes queda entrenado.
   · Una tripulación por nación (PROG.crews[n]={x: experiencia sin usar, s:{habilidad: nivel 0–5}}): sirve para todos sus tanques.
   · Entrenamiento experto por tanque (PROG.ex[k], 40 % de su precio): +1 nivel en todo, solo en ese tanque.
   · Al terminar la batalla se descuentan reparaciones y proyectiles tirados, con tope GASTO_TOPE de lo ganado: nunca se termina perdiendo.
     Los tanques de reserva se reparan gratis. Se paga por tanque perdido, y una parte por los daños del que terminó vivo.
   · Online: el invitado manda sus niveles (crw en 'hi') y el anfitrión los aplica, limitados a 0–6. Los bots no tienen. */
const GASTO_TOPE=.7;
const CREW_XP=[300,700,1300,2100,3200], CREW_MAX=5;
const CREW_SK=[
  {id:'con',n:'Conductor',en:'Driver',d:'giro y aceleración',de:'turning and acceleration',p:4,s:'+'},
  {id:'art',n:'Artillero',en:'Gunner',d:'giro de torre y puntería',de:'turret speed and accuracy',p:4,s:'+'},
  {id:'car',n:'Cargador',en:'Loader',d:'tiempo de recarga (sin cargador automático)',de:'reload time (no autoloader)',p:2,s:'−'},
  {id:'mec',n:'Mecánico',en:'Mechanic',d:'tiempo de reparación en batalla',de:'repair time in battle',p:5,s:'−'},
  {id:'vit',n:'Resistencia',en:'Vitality',d:'daño que recibe la tripulación',de:'damage taken by the crew',p:4,s:'−'}];
function crewOf(n){ const C=PROG.crews||(PROG.crews={}); const c=C[n]||(C[n]={x:0,s:{}}); if(!c.s) c.s={}; return c; }
const crewLvs=k=>{ if(!PROG||!VEH[k]) return [0,0,0,0,0]; const s=(PROG.crews&&PROG.crews[VEH[k].nation]||{}).s||{}, e=PROG.ex&&PROG.ex[k]?1:0; return CREW_SK.map(S=>clamp((s[S.id]|0)+e,0,CREW_MAX+1)); };
function crewUp(n,id){ const c=crewOf(n), l=c.s[id]|0; if(l>=CREW_MAX||c.x<CREW_XP[l]) return false; c.x-=CREW_XP[l]; c.s[id]=l+1; saveProg(); return true; }
// Mejora automática (31/12/2026, idea de Sebastián): reparte la experiencia según lo que hace bueno a ese tanque. Pesos por habilidad en el orden de CREW_SK (conductor, artillero, cargador, mecánico, resistencia).
const CREW_VIR={ligero:{w:[4,3,2,2,1],es:'liviano: moverse y apuntar rápido',en:'light: move and aim fast'},medio:{w:[2,4,3,2,2],es:'medio: puntería y recarga',en:'medium: aim and reload'},principal:{w:[3,4,3,2,2],es:'principal: puntería y movilidad',en:'main battle tank: aim and mobility'},
  pesado:{w:[1,2,3,3,4],es:'pesado: aguantar y recargar',en:'heavy: endure and reload'},cazatanques:{w:[2,4,4,1,1],es:'cazatanques: puntería y recarga',en:'tank destroyer: aim and reload'}};
CREW_VIR['antiaéreo']={w:[3,4,3,2,1],es:'antiaéreo: puntería y movilidad',en:'anti-aircraft: aim and mobility'}; CREW_VIR['de élite']=Object.assign({},CREW_VIR.principal,{es:'de élite: puntería y movilidad',en:'elite: aim and mobility'});
const crewVir=k=>{ const V=VEH[k]||{}; return CREW_VIR[V.cls]||CREW_VIR.medio; };
// qué subiría: en cada paso, lo que más rinde por la experiencia que cuesta. Con cargador automático el cargador no suma nada: no se le gasta
function crewPlan(n,k){ const c=crewOf(n), V=VEH[k]||{}, w=crewVir(k).w.slice(), l=CREW_SK.map(S=>c.s[S.id]|0), L=[]; let x=c.x; if(V.autoL||V.auto) w[2]=0;
  for(;;){ let b=-1, bv=0; l.forEach((q,i)=>{ if(q<CREW_MAX&&x>=CREW_XP[q]&&w[i]/CREW_XP[q]>bv){ bv=w[i]/CREW_XP[q]; b=i; } }); if(b<0) break; x-=CREW_XP[l[b]++]; L.push(CREW_SK[b].id); }
  return {L,l,x}; }
function crewAuto(n,k){ const P=crewPlan(n,k); let q=0; for(const id of P.L) if(crewUp(n,id)) q++; return q; }
const crewReady=n=>{ const c=crewOf(n); return CREW_SK.some(S=>(c.s[S.id]|0)<CREW_MAX&&c.x>=CREW_XP[c.s[S.id]|0]); };
const expertCost=k=>Math.round(ypCost(k)*.4/100)*100;
function buyExpert(k){ PROG.ex=PROG.ex||{}; const c=expertCost(k); if(!owned(k)||PROG.ex[k]||(PROG.yp||0)<c) return false; PROG.yp-=c; PROG.ex[k]=1; saveProg(); return true; }
// efectos en el tanque: los campos girK, travK, punK y vitK los leen 07-tanques.js y 09-combate.js
{ const _al=applyLevel; applyLevel=function(t){ const r=_al.apply(this,arguments), c=t.crew, L=c&&c.isPlayer?crewLvs(t.key):c&&c.crw&&c.crw[t.key]; if(!L) return r;
    const [con,art,car,mec,vit]=L; t.girK=1+con*.04; t.travK=1+art*.04; t.punK=1-art*.04; if(!t.T.autoL&&!t.T.auto) t.reloadMax*=1-car*.02; t.repairK=(t.repairK||1)*(1-mec*.05); t.vitK=1-vit*.04; return r; }; }

// ---- costos ----
const repairCost=k=>isReserve(k)?0:Math.round((RANK_K[rankOf(k)]||1)*(90+14*Math.max(0,vehTreeE(VEH[k].nation,rankOf(k)).indexOf(k)))/10)*10;   // un tanque perdido
function shellCost(k,i){ const V=VEH[k], A=V&&V.ammo&&V.ammo[i]; if(!A) return 0; const s=V.auto?(V.auto.rof||.2):clamp(V.reload||5,.5,12);
  const m=/misil|missile/i.test(A.n)?4:/subcal|APDS|APCR|HVAP|flecha|dardo/i.test(A.n)?2:A.kind==='heat'||A.kind==='hesh'?1.5:A.kind==='he'?.7:1;
  return Math.max(1,Math.round((RANK_K[rankOf(k)]||1)*s*.6*m)); }
let tiros={};   // proyectiles que tiró el jugador en esta batalla: {tanque:{munición:cantidad}}
{ const _f=fireGun; fireGun=function(t,F){ const n0=t.ammoCount&&t.ammoCount.reduce((a,b)=>a+b,0), r=_f.apply(this,arguments); if(r&&!F&&t.isPlayer&&!tut){ const T=tiros[t.key]||(tiros[t.key]={}); T[t.ammoIdx]=(T[t.ammoIdx]|0)+1; } return r; };
  const _c=clearBattle; clearBattle=function(){ tiros={}; return _c.apply(this,arguments); }; }
// cuánto daño le quedó al tanque con el que terminaste (0 a 1)
function danioFinal(t){ const m=['engine','breech','trans','barrel'].map(k=>1-clamp((t.mod[k]??100)/100,0,1)), c=t.crewM.reduce((a,x)=>a+1-clamp(x.alive?x.hp/100:0,0,1),0)/t.crewM.length, o=(t.trkHP||[100,100]).reduce((a,h)=>a+1-clamp(h/100,0,1),0)/2;
  return clamp((m[0]+m[1]+m[2]+m[3])*.18+c*.5+o*.15,0,1); }
const compraTxt=k=>window.LANG==='en'?`crew training is paid separately: ${ypTxt(trainCost(k))}`:`la tripulación se entrena aparte: ${ypTxt(trainCost(k))}`;

// Cuenta de la batalla: lo que hay que descontar, la experiencia de la tripulación y su tarjeta para el resumen
function gastosBatalla(me,used,gan,win,n){ const out={total:0,html:''}; if(!(gan>0)) return out;   // entrenamiento: ni premios ni gastos
  const T2=(es,en)=>window.LANG==='en'?en:es, viva=typeof player!=='undefined'&&player&&!player.dead&&player.isPlayer?player:null, L=[]; let rep=0, mun=0, nt=0;
  for(const k of used){ const v=viva&&viva.key===k?1:0, per=Math.max(0,(me.uses[k]|0)-v), dn=v?danioFinal(viva):0, c=Math.round((per+dn*.6)*repairCost(k)/10)*10; rep+=c;
    if(per||c) L.push([`${VEH[k].label}${per>1?' ×'+per:''}${per?'':T2(' (dañado)',' (damaged)')}`,c?'−'+ypTxt(c):T2('gratis (reserva)','free (reserve)')]); }
  for(const k in tiros) for(const i in tiros[k]){ mun+=shellCost(k,i)*tiros[k][i]; nt+=tiros[k][i]; } tiros={};
  if(nt) L.push([T2(`${nt} proyectil${nt>1?'es':''}`,`${nt} shell${nt>1?'s':''}`),'−'+ypTxt(mun)]);
  const all=rep+mun, tot=out.total=Math.min(all,Math.floor(gan*GASTO_TOPE)), xp=Math.round((me.score|0)*.5+(win?150:80)); crewOf(n).x+=xp;
  if(all>tot) L.push([T2('Paga el Ejército','Paid by the Army'),'+'+ypTxt(all-tot)]);
  out.html=`<div class="wcard" id="wGastos" data-notr><h3>${T2('Gastos y tripulación','Expenses and crew')}</h3><div class="wgs"><span>${T2('Ganaste','Earned')}</span><b>+${ypTxt(gan)}</b>${L.map(([a,b])=>`<span>${a}</span><b class="${b[0]==='−'?'neg':''}">${b}</b>`).join('')}<span class="tt">${T2('Te queda','Net')}</span><b class="tt">+${ypTxt(gan-tot)}</b></div>
    <div class="wgc"><span>${T2('Tripulación','Crew')} · ${window.tr?tr(NATIONS[n].label):NATIONS[n].label}: <b>+${xp.toLocaleString('es-AR')} XP</b> · <span id="wgX">${crewOf(n).x.toLocaleString('es-AR')}</span> ${T2('para usar','to spend')}</span><button class="hgB${crewReady(n)?' lista':''}" data-crw="${n}">${T2('Mejorar','Improve')}</button></div></div>`;
  return out; }

// ---- pantallas ----
(()=>{ const T2=(es,en)=>window.LANG==='en'?en:es, KN={ke:'kinetic',heat:'HEAT',hesh:'HESH',he:'HE'}, fmt=n=>Math.round(n).toLocaleString(window.LANG==='en'?'en-US':'es-AR');
  const nom=n=>window.tr?tr(NATIONS[n].label):NATIONS[n].label;
  let mejoro=0; const vistos=new Set();
  function modal(n,k){ let bx=$('hgModal'); if(!bx||bx.offsetParent===null){ bx=$('mdFloat'); if(!bx){ bx=document.createElement('div'); bx.id='mdFloat'; document.body.appendChild(bx); } }
    const c=crewOf(n), ex=k&&owned(k), hasEx=ex&&PROG.ex&&PROG.ex[k], ec=ex?expertCost(k):0; ka=k||(typeof player!=='undefined'&&player&&VEH[player.key]&&VEH[player.key].nation===n?player.key:VEH[hgSel]&&VEH[hgSel].nation===n?hgSel:null), pl=ka&&crewPlan(n,ka); bx.classList.toggle('on',bx.id==='mdFloat');
    bx.innerHTML=`<div class="hgM crw" data-notr style="width:min(560px,94vw)"><h2>${T2('Tripulación','Crew')} · ${nom(n)}</h2>
      <p class="s">${T2('Sirve para todos tus tanques de esta nación. Gana experiencia en cada batalla y vos elegís en qué usarla.','Works for all your tanks of this nation. It earns XP every battle and you choose how to spend it.')}</p>
      <p class="cx"><b>${fmt(c.x)} XP</b> ${T2('para usar','to spend')}</p>
      <ul>${CREW_SK.map(S=>{ const l=c.s[S.id]|0, max=l>=CREW_MAX, no=!max&&c.x<CREW_XP[l];
        return `<li><div><b>${T2(S.n,S.en)}</b> <span class="pips">${Array.from({length:CREW_MAX},(_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</span><small>${T2(S.d,S.de).replace(/^./,x=>x.toUpperCase())}: ${l?`<b>${S.s}${l*S.p}&nbsp;%</b>`:''}${l&&!max?' → ':''}${max?'':`${S.s}${(l+1)*S.p}&nbsp;%`}</small></div><button class="hgB" data-sk="${S.id}" ${max||no?'disabled':''}>${max?T2('Máximo','Max'):fmt(CREW_XP[l])+' XP'}</button></li>`; }).join('')}</ul>
      ${pl&&(pl.L.length||CREW_SK.some(S=>(c.s[S.id]|0)<CREW_MAX))?`<div class="exp"><div><b>${T2('Mejora automática','Auto upgrade')} · ${VEH[ka].label}</b><small>${T2(crewVir(ka).es,crewVir(ka).en).replace(/^./,x=>x.toUpperCase())}.</small><small>${pl.L.length?`${T2('Sube','Raises')}: ${CREW_SK.map((S,i)=>[S,pl.l[i]-(c.s[S.id]|0)]).filter(q=>q[1]).map(([S,q])=>`<b>${T2(S.n,S.en)} +${q}</b>`).join(', ')}`:T2('Todavía no alcanza la experiencia','Not enough XP yet')}</small></div><button class="hgB${pl.L.length?' lista':''}" id="crAuto" ${pl.L.length?'':'disabled'}>${pl.L.length?fmt(c.x-pl.x)+' XP':T2('Sin XP','No XP')}</button></div>`:''}
      ${ex?`<div class="exp"><div><b>${T2('Entrenamiento experto','Expert training')} · ${VEH[k].label}</b><small>${T2('+1 nivel en las cinco habilidades, solo en este tanque','+1 level in all five skills, only in this tank')}</small></div><button class="hgB" id="crEx" ${hasEx||(PROG.yp||0)<ec?'disabled':''}>${hasEx?T2('Hecho','Done'):ypTxt(ec)}</button></div>`:''}
      <div class="crF"><button class="go" id="crOk">${T2('Listo','Done')}</button></div></div>`;
    bx.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{ if(crewUp(n,b.dataset.sk)){ mejoro=1; modal(n,k); } });
    if($('crAuto')) $('crAuto').onclick=()=>{ if(crewAuto(n,ka)){ mejoro=1; modal(n,k); } };
    if($('crEx')) $('crEx').onclick=()=>{ if(buyExpert(k)){ mejoro=1; modal(n,k); } };
    $('crOk').onclick=()=>{ bx.innerHTML=''; bx.classList.remove('on'); if(bx.id==='mdFloat'){ const e=$('wgX'), b=document.querySelector('[data-crw]'); if(e) e.textContent=fmt(c.x); if(b) b.classList.toggle('lista',crewReady(n)); } else { renderHangar(); if(window.TRIPGAR&&k&&owned(k)&&(mejoro||!vistos.has(k))){ vistos.add(k); TRIPGAR.equipar(hg&&hg.obj); } mejoro=0; } }; }   // la tripulación va al tanque y lo equipa: al mejorarla, y la primera vez con cada tanque
  window.crewModal=modal;
  // comprado y sin tripulación: se ofrece entrenarla; al pagarla, viene caminando y equipa el tanque
  window.pedirTrip=k=>{ const bx=$('hgModal'); if(!bx||!owned(k)||trained(k)) return false; const c=trainCost(k), ok=(PROG.yp||0)>=c, n=((VEH[k].m||{}).crew|0)||({ligero:4,medio:5,pesado:5}[VEH[k].cls]||4);
    bx.innerHTML=`<div class="hgM" data-notr><h2>${T2('Falta la tripulación','It needs a crew')}</h2><p class="s">${T2(`El <b>${VEH[k].label}</b> no puede salir a la batalla sin tripulación. Entrenarla cuesta <b>${ypTxt(c)}</b> y tenés <b>${ypTxt(PROG.yp||0)}</b>. Mientras tanto podés salir con otro.`,`The <b>${VEH[k].label}</b> can't go to battle without a crew. Training it costs <b>${ypTxt(c)}</b> and you have <b>${ypTxt(PROG.yp||0)}</b>. Meanwhile you can go out with another one.`)}</p>
      <button class="go" id="trOk" ${ok?'':'disabled'}>${ok?T2('Entrenar tripulación','Train crew'):T2('No te alcanza','Not enough')}</button><button class="go alt" id="trNo">${T2('Después','Later')}</button></div>`;
    $('trNo').onclick=()=>{ bx.innerHTML=''; }; $('trOk').onclick=()=>{ if(!trainTank(k)) return; vistos.add(k); renderHangar(); if(window.TRIPGAR&&hg) TRIPGAR.equipar(hg.obj); }; return true; };
  { const _s=summary; summary=function(){ const r=_s.apply(this,arguments); document.querySelectorAll('#panel [data-crw]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); modal(b.dataset.crw); }); return r; }; }
  { const _r=renderHangar; renderHangar=function(){ const r=_r.apply(this,arguments); try{ const k=hgSel, V=VEH[k], el=document.querySelector('#panel .hgInfo .lvl'); if(el&&V){ const n=V.nation, c=crewOf(n), L=CREW_SK.reduce((a,S)=>a+(c.s[S.id]|0),0), rc=repairCost(k);
      const costs=`${T2('Perderlo cuesta','Losing it costs')} <b>${rc?ypTxt(rc):T2('gratis (reserva)','free (reserve)')}</b><br>${T2('Por tiro','Per shot')}: ${V.ammo.map((A,i)=>`${(window.LANG==='en'?KN:KIND_ES)[A.kind]||A.kind} <b>${ypTxt(shellCost(k,i))}</b>`).join(' · ')}`;
      el.insertAdjacentHTML('afterend',`<div class="lvl crwB${owned(k)&&!trained(k)?' falta':''}" data-notr>${owned(k)&&!trained(k)?`<b>${T2('Sin tripulación','No crew')}</b> · ${T2('no puede salir','can\'t go to battle')}<button class="hgB lista" id="hgTrain">${T2('Entrenar tripulación','Train crew')} · ${ypTxt(trainCost(k))}</button>`:owned(k)?`<b>${T2('Tripulación','Crew')}</b> · ${L} / ${CREW_SK.length*CREW_MAX}${PROG.ex&&PROG.ex[k]?` · ${T2('experta','expert')}`:''} · ${fmt(c.x)} XP<button class="hgB${crewReady(n)?' lista':''}" id="hgCrew">${T2('Mejorar tripulación','Improve crew')}</button>`:''}<small>${costs}</small></div>`);
      if($('hgTrain')) $('hgTrain').onclick=()=>pedirTrip(k);
      document.querySelectorAll('.hgc[data-k]').forEach(b=>{ const q=b.dataset.k, s=b.querySelector('small'); if(s&&owned(q)&&!trained(q)){ s.setAttribute('data-notr',''); s.textContent=T2('Sin tripulación','No crew'); s.style.color='#ffb35a'; } });
      { const pb=$('hgPlay'); if(pb&&!pb.disabled&&playMode==='battle'&&owned(k)&&!trained(k)&&!(PROG&&PROG.train)){ pb.setAttribute('data-notr',''); pb.textContent=T2('Entrenar tripulación','Train crew'); pb.onclick=()=>pedirTrip(k); } }   // 30/12/2026: el botón grande decía «¡A la batalla!» con un tanque sin tripulación y el aviso quedaba abajo de todo
      if($('hgCrew')) $('hgCrew').onclick=()=>modal(n,k); } }catch(e){ console.warn('tripulación',e); } return r; }; }
  const st=document.createElement('style'); st.textContent=`.hgM.crw{max-height:94%;overflow:auto;box-sizing:border-box;scrollbar-width:thin}body.movil .hgM.crw{padding:8px 12px}body.movil .hgM.crw h2{margin:0;font-size:18px}body.movil .hgM.crw .s{display:none}body.movil .hgM.crw li,body.movil .hgM.crw .exp{margin:3px 0;padding:3px 10px}body.movil .hgM.crw ul{margin:3px 0}body.movil .hgM.crw .exp small:nth-last-child(2){display:none}.crF{text-align:center;margin-top:10px;position:sticky;bottom:0}body.movil .crF{margin-top:3px}body.movil .hgM.crw #crOk{margin:0;padding:5px 24px;font-size:16px}
    body.movil .wtsHead{padding-right:290px}.hgInfo>.lvl:has(#hgBuy){order:1}
    .hgInfo .crwB.falta{order:0;margin:4px 0 8px;padding:8px 10px;border:1px solid #ffb35a;border-radius:4px;background:rgba(80,44,8,.45)}.crwB.falta b{color:#ffb35a}.crwB.falta small{display:none}
    .crwB .hgB{display:block;width:100%;margin-top:5px}.hgB.lista{border-color:#f2d36b;color:#f2d36b}
    .hgM.crw ul{list-style:none;padding:0;margin:8px 0;text-align:left}.hgM.crw li,.hgM.crw .exp{display:flex;align-items:center;gap:10px;padding:8px 10px;margin:5px 0;border:1px solid rgba(232,217,160,.22);border-radius:4px;text-align:left}
    .hgM.crw li>div,.hgM.crw .exp>div{flex:1}.hgM.crw small{display:block;opacity:.75;margin-top:2px}.hgM.crw .hgB{flex:0 0 auto;min-width:92px}.hgM.crw .hgB:disabled{opacity:.45}.hgM.crw .cx{margin:4px 0;font-size:17px}.hgM.crw .exp{border-color:rgba(242,211,107,.5)}
    .pips{display:inline-flex;gap:3px;margin-left:6px}.pips i{width:12px;height:8px;border:1px solid rgba(232,217,160,.5)}.pips i.on{background:#f2d36b}
    .wgs{display:grid;grid-template-columns:1fr auto;gap:1px 12px;font-size:14px}.wgs b{text-align:right;color:var(--amber)}.wgs b.neg{color:#e08a6c}.wgs .tt{border-top:1px solid rgba(239,231,210,.2);padding-top:2px;font-weight:700}
    .wgc{display:flex;align-items:center;gap:10px;margin-top:6px;font-size:13px}.wgc>span{flex:1}.wgc .hgB{flex:0 0 auto;padding:4px 14px}`; document.head.appendChild(st);
})();
