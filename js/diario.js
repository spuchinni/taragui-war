// Premio diario con racha de 14 días y tanque especial (pedido de Sebastián: "un poco de cada uno, mejoras, stickers, accesorios,
// camuflaje, y días seguidos"). Va después de rapida.js y antes de inicio.js.
//  · PROG.racha={last,n,ciclo}: un premio por día (fecha local). Si se saltea un día la racha vuelve a 1. El día 14 regala un
//    tanque especial (SPECIALS, uno distinto por ciclo) y la racha arranca de nuevo.
//  · Premios: Yaguaretés (PROG.yp) y experiencia (PROG.pxp), calcomanías, accesorios, camuflajes exclusivos (CAMOS con daily:1, no se
//    compran con medallas) y mejoras de una batalla (doble PI o +50 % de Yaguaretés).
//  · Calcomanías y accesorios: PROG.cos={stk,acc (los que tenés), sel:{tanque:{stk,acc:[]}}, boost:{xp,ag}}. Se ponen solo en
//    tu tanque (en batalla y en el garaje); los demás jugadores online no los ven. Botón "Calcomanías y accesorios" en el hangar.
//  · Tanques especiales: copias de un tanque famoso con nombre y pintura propios (mismos números), fuera del árbol: van al garaje.
// Textos en los dos idiomas acá mismo (data-notr).
(function(){
  const EN=()=>window.LANG==='en';
  const T2=(es,en)=>EN()?en:es;

  // ---- camuflajes exclusivos ----
  Object.assign(CAMOS,{
    franjas:{n:'Franjas 44',cols:['#8a7f5a','#5f6a46','#6b5038'],mode:'stripes',cost:0,daily:1},
    pampa:{n:'Pampa',cols:['#8a7a48','#5a6a34','#a8956a'],cost:0,daily:1},
    nocturno:{n:'Nocturno',cols:['#3e444c','#262a30','#5c636c'],cost:0,daily:1},
    turba:{n:'Turba',cols:['#6a5a3e','#4a4a32','#8a7a5a'],mode:'stripes',cost:0,daily:1}});
  const DAILY_CAMOS=['franjas','pampa','nocturno','turba'];

  // ---- calcomanías y accesorios ----
  const STK={yaguarete:{es:'Yaguareté',en:'Jaguar'},as:{es:'As de espadas',en:'Ace of spades'},calavera:{es:'Calavera',en:'Skull'},rayo:{es:'Rayo',en:'Lightning'},
    estrella:{es:'Estrella dorada',en:'Gold star'},sol:{es:'Sol de Mayo',en:'Sun of May'},dados:{es:'Dados',en:'Dice'},trebol:{es:'Trébol',en:'Clover'}};
  const ACC={sacos:{es:'Sacos terreros',en:'Sandbags'},troncos:{es:'Troncos',en:'Logs'},ramas:{es:'Ramas de camuflaje',en:'Foliage'},
    bidones:{es:'Bidones',en:'Jerrycans'},eslabones:{es:'Eslabones de repuesto',en:'Spare track links'}};
  const fotoA=(k,px)=>`<img src="${ADN.foto(k)}" alt="" draggable="false" style="width:${px}px;height:${px}px;object-fit:contain;vertical-align:middle;border-radius:6px">`;   // foto de la calcomanía o del accesorio (adornos.js)
  const cos=()=>{ PROG.cos=PROG.cos||{}; const C=PROG.cos; C.stk=C.stk||{}; C.acc=C.acc||{}; C.sel=C.sel||{}; C.boost=C.boost||{xp:0,ag:0}; return C; };

  // ---- tanques especiales (uno por ciclo de 14 días) ----
  const SPECIALS=[{k:'esp_m4a1',base:'m4a1',es:'M4A1 Sherman «Pampa»',en:'M4A1 Sherman "Pampa"',camo:['#8a7a48','#5a6a34','#a8956a'],mode:'w2de'},
    {k:'esp_t34',base:'t34',es:'T-34 «Invierno del 41»',en:'T-34 "Winter of 41"',camo:['#dfe2dc','#aeb3ab','#7a7f74'],mode:'flat'},
    {k:'esp_pz4h',base:'pz4h',es:'Panzer IV H «As»',en:'Panzer IV H "Ace"',camo:['#3e444c','#5c636c','#262a30'],mode:'w2de'},
    {k:'esp_nahuel',base:'nahuel',es:'Nahuel DL-43 «Corrientes»',en:'Nahuel DL-43 "Corrientes"',camo:['#c7b48a','#7a8a4a','#a8946a'],mode:'w2de'}].filter(S=>VEH[S.base]);
  for(const S of SPECIALS){ const B=VEH[S.base];
    VEH[S.k]={...B,label:S.es,special:1,camo:S.camo,camoMode:S.mode,
      desc:`${T2('Tanque especial del premio de 14 días seguidos.','Special tank from the 14-day streak reward.')} ${B.desc||''}`};
    if(typeof OPTIC!=='undefined'&&OPTIC[S.base]&&!OPTIC[S.k]) OPTIC[S.k]=OPTIC[S.base]; }
  const specialOf=c=>SPECIALS[c%SPECIALS.length];

  // ---- la racha y la ruleta de premios (pedido de Sebastián: "en un carrusel y al azar, no calendario") ----
  // Días 1 a 13: un premio al azar de POOL (más grande cuanto más larga la racha). Día 14: el tanque especial, seguro.
  const DAYS=14;
  const RAR=[{es:'Común',en:'Common',c:'#9aa3ab'},{es:'Raro',en:'Rare',c:'#4aa3ff'},{es:'Épico',en:'Epic',c:'#b067ff'},{es:'Legendario',en:'Legendary',c:'#ffc23a'}];
  const POOL=[
    {w:30,rar:0,make:d=>({yp:400+100*d,xp:250+60*d})},
    {w:10,rar:1,make:d=>({yp:1500+150*d,xp:900+80*d})},
    {w:16,rar:1,make:()=>({stk:1}),ok:()=>Object.keys(STK).some(k=>!cos().stk[k])},
    {w:12,rar:1,make:()=>({boost:'xp',n:1})},
    {w:10,rar:2,make:()=>({boost:'ag',n:2})},
    {w:12,rar:2,make:()=>({acc:1}),ok:()=>Object.keys(ACC).some(k=>!cos().acc[k])},
    {w:6,rar:3,make:()=>({camo:1}),ok:()=>DAILY_CAMOS.some(k=>!(PROG.camoOwn||{})[k])},
    {w:2,rar:3,make:()=>({ajrm:1}),ok:()=>!!window.ajrmPuede&&ajrmPuede()}];   // Abrams «AJRM» (alejandro.js): cerca del 2 % por giro
  const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const today=()=>ymd(new Date()), yesterday=()=>{ const d=new Date(); d.setDate(d.getDate()-1); return ymd(d); };
  const racha=()=>{ PROG.racha=PROG.racha||{last:null,n:0,ciclo:0}; return PROG.racha; };
  const canClaim=()=>PROG&&racha().last!==today();
  const broken=()=>{ const R=racha(); return R.n>0&&R.last!==today()&&R.last!==yesterday(); };
  const pickNew=(all,own)=>{ const f=Object.keys(all).filter(k=>!own[k]); return f.length?f[(Math.random()*f.length)|0]:null; };
  function rollPool(day,any){ const L=POOL.filter(p=>any||!p.ok||p.ok()), tot=L.reduce((a,p)=>a+p.w,0); let x=Math.random()*tot;
    for(const p of L){ x-=p.w; if(x<=0) return {...p.make(day),rar:p.rar}; } return {...L[0].make(day),rar:L[0].rar}; }
  const algo=o=>{ const L=Object.keys(o); return L[Math.random()*L.length|0]; };
  // lo que muestra cada tarjeta de la ruleta
  function cardOf(r,c){ if(r.tank){ const S=specialOf(c); return {i:(window.cajaRegaloImg?cajaRegaloImg(72):''),t:T2('Tanque especial','Special tank'),s:S?T2(S.es,S.en):''}; }
    if(r.ajrm) return {i:(window.cajaRegaloImg?cajaRegaloImg(72):''),t:'M1 Abrams «AJRM»',s:T2('tanque especial','special tank')};
    if(r.yp) return {i:'',t:`${r.yp.toLocaleString('es-AR')} Yaguaretés`,s:`+${r.xp.toLocaleString('es-AR')} XP`};
    if(r.stk) return {i:fotoA(r.m=r.m||algo(STK),64),t:T2('Calcomanía','Sticker'),s:T2('para tu tanque','for your tank')};
    if(r.acc) return {i:fotoA(r.m=r.m||algo(ACC),64),t:T2('Accesorio','Accessory'),s:T2('para tu tanque','for your tank')};
    if(r.camo) return {i:'',t:T2('Camuflaje','Camouflage'),s:T2('exclusivo','exclusive')};
    if(r.boost==='xp') return {i:'',t:T2('Doble PI','Double RP'),s:T2('1 batalla','1 battle')};
    if(r.boost==='ag') return {i:'',t:T2('+50 % de Yaguaretés','+50% Yaguaretés'),s:T2(`${r.n||1} batallas`,`${r.n||1} battles`)}; return {i:'?',t:'',s:''}; }
  function give(r,c){ const C=cos(), K=cardOf(r,c); let msg=`${K.i} ${K.t}${K.s?' · '+K.s:''}`;
    if(r.yp){ PROG.yp=(PROG.yp||0)+r.yp; PROG.pxp=(PROG.pxp||0)+r.xp; }
    if(r.stk){ const k=pickNew(STK,C.stk); if(k){ C.stk[k]=1; r.m=k; msg=' '+T2('Calcomanía','Sticker')+': '+fotoA(k,44)+' '+T2(STK[k].es,STK[k].en); } else { PROG.yp+=800; msg=' 800'; } }
    if(r.acc){ const k=pickNew(ACC,C.acc); if(k){ C.acc[k]=1; r.m=k; msg=' '+T2(ACC[k].es,ACC[k].en)+' '+fotoA(k,44); } else { PROG.yp+=800; msg=' 800'; } }
    if(r.camo){ PROG.camoOwn=PROG.camoOwn||{base:1}; const k=DAILY_CAMOS.find(x=>!PROG.camoOwn[x]); if(k){ PROG.camoOwn[k]=1; msg=' '+T2('Camuflaje','Camo')+': '+CAMOS[k].n; } else { PROG.yp+=1000; msg=' 1.000'; } }
    if(r.ajrm){ ajrmGana(); msg=(window.cajaRegaloImg?cajaRegaloImg(30):'')+' M1 Abrams «AJRM» · '+T2('ya es tuyo: Argentina, Especiales','it is yours: Argentina, Special'); }
    if(r.boost){ C.boost[r.boost]=(C.boost[r.boost]||0)+(r.n||1); }
    if(r.tank){ const S=specialOf(c); if(S){ msg=(window.cajaRegaloImg?cajaRegaloImg(30):'')+' '+T2(S.es,S.en); const V=VEH[S.k]; if(!owned(S.k)) (PROG.sinT=PROG.sinT||{})[S.k]=1; /* solo los de reserva traen tripulación */ PROG.unlocked[S.k]=1; PROG.owned[S.k]=1; const g=garRef(V.nation,eraOf(S.k)); const i=g.indexOf(S.k); if(i>=0) g.splice(i,1); g.unshift(S.k); if(g.length>3) g.length=3; } }
    return msg; }
  // se cobra ANTES de que gire la ruleta (cerrar a mitad de giro no da otro tiro)
  function claim(){ const R=racha(); if(!canClaim()) return null; if(broken()) R.n=0;
    const day=R.n, c=R.ciclo||0, r=day===DAYS-1?{tank:1,rar:3}:rollPool(day); const msg=give(r,c); R.n=day+1; R.last=today();
    if(R.n>=DAYS){ R.n=0; R.ciclo=c+1; } saveProg(); return {day,c,r,msg,tank:!!r.tank}; }

  // ---- ventana con la ruleta ----
  const CW=132, CG=10;   // ancho de cada tarjeta y espacio
  const st=document.createElement('style'); st.textContent=`
    #dayBox{position:fixed;inset:0;z-index:55;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at center,rgba(40,34,18,.92),rgba(0,0,0,.94));padding:12px}
    #dayBox .card{width:min(820px,96vw);text-align:center;color:#fff;font:600 16px 'Saira Condensed',TWIco,system-ui,sans-serif}
    #dayBox h2{margin:0;font:800 38px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#ffd24a;letter-spacing:.02em} #dayBox .sub{opacity:.85;margin:2px 0 14px}
    #dayBox .win{position:relative;height:178px;overflow:hidden;border-radius:12px;background:rgba(10,12,14,.7);border:1px solid rgba(255,210,74,.35);
      -webkit-mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)}
    #dayBox .strip{position:absolute;left:0;top:14px;display:flex;gap:${CG}px;will-change:transform}
    #dayBox .it{box-sizing:border-box;flex:0 0 ${CW}px;width:${CW}px;height:150px;border-radius:10px;background:linear-gradient(180deg,rgba(46,50,56,.95),rgba(24,26,30,.95));border:2px solid var(--rc);
      box-shadow:inset 0 -40px 40px -30px var(--rc);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px}
    #dayBox .it .i{font-size:46px;line-height:1.1} #dayBox .it .t{font:800 17px 'Saira Condensed',TWIco,system-ui,sans-serif;line-height:1.05} #dayBox .it .s{font-size:13px;opacity:.75;line-height:1.1}
    #dayBox .it .r{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--rc);margin-top:2px}
    #dayBox .it.won{animation:dWin .9s ease-in-out infinite alternate} @keyframes dWin{to{transform:scale(1.07);box-shadow:0 0 26px var(--rc),inset 0 -40px 40px -30px var(--rc)}}
    #dayBox .mark{position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1.5px;background:#ffd24a;box-shadow:0 0 10px #ffd24a;z-index:2}
    #dayBox .mark::before,#dayBox .mark::after{content:'';position:absolute;left:50%;transform:translateX(-50%);border:9px solid transparent}
    #dayBox .mark::before{top:0;border-top-color:#ffd24a} #dayBox .mark::after{bottom:0;border-bottom-color:#ffd24a}
    #dayBox .dots{display:flex;justify-content:center;gap:6px;margin:14px 0 4px;flex-wrap:wrap} #dayBox .dot{width:22px;height:22px;border-radius:50%;border:2px solid rgba(239,231,210,.35);font-size:11px;line-height:18px;color:#cfc6b0}
    #dayBox .dot.ok{background:#ffd24a;border-color:#ffd24a;color:#1a1a1a} #dayBox .dot.now{border-color:#ffd24a;box-shadow:0 0 10px #ffd24a} #dayBox .dot.tk{width:auto;padding:0 8px;border-radius:11px}
    #dayBox .res{min-height:30px;margin:8px 0 0;font:800 24px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#ffd24a}
    #dayBox button{margin-top:8px;font-size:20px;min-width:200px}
    @media (max-height:520px){ #dayBox h2{font-size:26px} #dayBox .sub{font-size:14px;margin-bottom:8px} #dayBox .win{height:136px} #dayBox .strip{top:10px}
      #dayBox .it{height:116px} #dayBox .it .i{font-size:32px} #dayBox .it .t{font-size:15px} #dayBox .dots{margin:8px 0 2px} #dayBox .dot{width:18px;height:18px;line-height:14px;font-size:10px}
      #dayBox .res{font-size:19px;min-height:24px;margin-top:4px} #dayBox button{margin-top:4px;font-size:16px;padding-top:6px;padding-bottom:6px} }
    .dayB{position:relative} .dayB i{position:absolute;top:-6px;right:-6px;width:14px;height:14px;border-radius:50%;background:#ff4a36;box-shadow:0 0 0 2px #111}`;
  document.head.appendChild(st);
  const box=document.createElement('div'); box.id='dayBox'; box.setAttribute('data-notr',''); document.body.appendChild(box);
  const itemHTML=(r,c)=>{ const K=cardOf(r,c), R=RAR[r.rar||0]; return `<div class="it" style="--rc:${R.c}"><div class="i">${K.i}</div><div class="t">${K.t}</div><div class="s">${K.s}</div><div class="r">${T2(R.es,R.en)}</div></div>`; };
  function tick(){ try{ if(typeof AC==='undefined'||!AC||AC.state!=='running') return; const o=AC.createOscillator(), g=AC.createGain(); o.type='square'; o.frequency.value=1400;
    g.gain.setValueAtTime(.05,AC.currentTime); g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+.04); o.connect(g); g.connect(master||AC.destination); o.start(); o.stop(AC.currentTime+.05); }catch(e){} }
  function dotsHTML(cur,done){ let h=''; for(let i=0;i<DAYS;i++){ const last=i===DAYS-1; h+=`<span class="dot${i<done?' ok':''}${i===cur?' now':''}${last?' tk':''}">${last?(window.cajaRegaloImg?cajaRegaloImg(18):'')+' 14':i+1}</span>`; } return h; }
  function showDaily(){ if(!PROG) return; const R=racha(), can=canClaim(), brk=can&&broken(), cur=brk?0:R.n, c=R.ciclo||0, S=specialOf(c), done=can?cur:(R.n||DAYS);
    // tira de muestra: premios al azar para ver qué puede salir (el día 14 muestra el tanque)
    const sample=[]; for(let i=0;i<9;i++) sample.push(cur===DAYS-1&&can?{tank:1,rar:3}:rollPool(cur,true));
    box.innerHTML=`<div class="card"><h2>${T2('Premio diario','Daily reward')}</h2>
      <div class="sub">${brk?T2('Se cortó tu racha: empezás de nuevo desde el día 1.','Your streak was broken: back to day 1.'):cur===DAYS-1&&can?T2('¡Día 14! Hoy te llevás el tanque especial.','Day 14! Today you win the special tank.'):T2(`Girá la ruleta todos los días. ${DAYS} días seguidos = tanque especial${S?': <b>'+S.es+'</b>':''}.`,`Spin every day. ${DAYS} days in a row = special tank${S?': <b>'+S.en+'</b>':''}.`)}</div>
      <div class="win"><div class="strip" id="dayStrip">${sample.map(r=>itemHTML(r,c)).join('')}</div><div class="mark"></div></div>
      <div class="dots">${dotsHTML(can?cur:-1,done)}</div>
      <div class="res" id="dayRes">${can?'':T2('Ya giraste hoy. ¡Volvé mañana para seguir la racha!','You already spun today. Come back tomorrow to keep the streak!')}</div>
      ${can?`<button class="go" id="dayGo"> ${T2('Girar','Spin')}</button>`:''}<br><button class="go alt" id="dayX">${T2('Cerrar','Close')}</button></div>`;
    box.style.display='flex';
    const strip=document.getElementById('dayStrip'), win=box.querySelector('.win');
    const center=()=>win.clientWidth/2, posOf=i=>center()-(i*(CW+CG)+CW/2);
    strip.style.transform=`translateX(${posOf(4)}px)`;
    let spinning=false;
    document.getElementById('dayX').onclick=()=>{ if(spinning) return; box.style.display='none'; if(state==='menu') mainMenu(); };
    const g=document.getElementById('dayGo'); if(g) g.onclick=()=>{ if(spinning) return; try{ initAudio(); if(AC&&AC.state==='suspended') AC.resume(); }catch(e){}
      const C2=claim(); if(!C2) return; spinning=true; g.disabled=true; g.style.visibility='hidden';
      // tira larga: relleno al azar y el premio ganado en la posición WIN
      const WIN=38, L=[]; for(let i=0;i<WIN+5;i++) L.push(i===WIN?C2.r:(C2.tank&&i>WIN-3&&i<WIN+3?rollPool(C2.day,true):rollPool(C2.day,true)));
      strip.style.transition='none'; strip.innerHTML=L.map(r=>itemHTML(r,C2.c)).join(''); strip.style.transform=`translateX(${posOf(1)}px)`; strip.offsetWidth;
      const jitter=(Math.random()-.5)*(CW*.6), end=posOf(WIN)+jitter, dur=5200;
      strip.style.transition=`transform ${dur}ms cubic-bezier(.12,.8,.18,1)`; strip.style.transform=`translateX(${end}px)`;
      let lastI=-1; const t0=performance.now();
      (function watch(){ const m=new DOMMatrixReadOnly(getComputedStyle(strip).transform), i=Math.floor((center()-m.m41)/(CW+CG)); if(i!==lastI){ lastI=i; tick(); }
        if(performance.now()-t0<dur+80) requestAnimationFrame(watch); })();
      setTimeout(()=>{ spinning=false; const it=strip.children[WIN]; if(it) it.classList.add('won');
        box.querySelector('.dots').innerHTML=dotsHTML(-1,C2.tank?DAYS:C2.day+1);
        document.getElementById('dayRes').innerHTML=(C2.tank?T2('¡Tanque especial! Ya está en tu garaje: ','Special tank! It\'s in your garage: '):T2('¡Ganaste! ','You won! '))+C2.msg;
        try{ sfx('metal',null,.5,{near:true,rate:1.5}); }catch(e){} try{ if(typeof cgCall==='function') cgCall(S=>S.game.happytime()); }catch(e){} },dur+120); }; }
  window.showDaily=showDaily; window.RULETA={POOL,rollPool,give,cardOf};
  // botón en el menú principal y apertura sola una vez por día
  let shownDay=null;
  const _mm=mainMenu; mainMenu=function(){ const r=_mm.apply(this,arguments);
    // automático (pedido de Sebastián): sin botón; al entrar al menú, si hoy no giró, se abre la ruleta y gira sola.
    // Se puede girar de nuevo desde las 0 h (fecha local del aparato). El que nunca jugó la ve después de su 1ª batalla.
    if(!document.querySelector('.homeBar, .hgTop')||!PROG) return r;
    const nb=(PROG.stats&&PROG.stats.battles)||0;
    if(canClaim()&&nb>=1&&!PROG.train&&shownDay!==today()){ shownDay=today(); const abrir=()=>{ if(state==='menu'&&(/llega|taller/.test(document.body.className)||typeof LISTO!=='undefined'&&!LISTO.fin&&hangarOn())){ setTimeout(abrir,1200); return; }   // que termine de bajar el tanque del camión
        if(state==='menu'&&(document.body.classList.contains('home')||hangarOn())){ showDaily(); setTimeout(()=>{ const g=document.getElementById('dayGo'); if(g&&box.style.display==='flex') g.click(); },900); } else shownDay=null; }; setTimeout(abrir,1800); }
    return r; };

  // ---- mejoras de una batalla ----
  const BST={xp:0,ag:0};
  const _sb=startBattle; startBattle=function(spectator){ BST.xp=BST.ag=0;
    if(!spectator&&PROG){ const C=cos(); if(C.boost.xp>0){ C.boost.xp--; BST.xp=1; } if(C.boost.ag>0){ C.boost.ag--; BST.ag=1; } if(BST.xp||BST.ag) saveProg(); }
    const r=_sb.apply(this,arguments);
    if(BST.xp||BST.ag) setTimeout(()=>{ try{ hitMsg((BST.xp?T2(' Doble PI en esta batalla',' Double RP this battle'):'')+(BST.xp&&BST.ag?' · ':'')+(BST.ag?T2(' +50 % de Yaguaretés',' +50% Yaguaretés'):''),'#ffd24a'); }catch(e){} },6000);
    return r; };
  const _br=battleReward; battleReward=function(){ const r=_br.apply(this,arguments); if(BST.xp) r.rp*=2; if(BST.ag) r.yp=Math.round(r.yp*1.5/10)*10; return r; };

  // ---- calcomanías y accesorios en tu tanque ----
  function dress(t,key){ const C=cos(), S=C.sel[key]; if(!S||(!S.stk&&!(S.acc&&S.acc.length))) return;
    const R=t.root, P=R.position.clone(), Q=R.quaternion.clone(); R.position.set(0,0,0); R.quaternion.identity(); R.updateMatrixWorld(true);
    try{ const tb=new THREE.Box3(), hb=new THREE.Box3();
      if(t.turret){ t.turret.traverse(o=>{ if(o.isMesh&&o!==t.barrelMesh&&!(t.barrel&&isChild(o,t.barrel))) tb.expandByObject(o); }); }
      for(const c of R.children) if(c!==t.turret) hb.expandByObject(c);
      const deck=t.turret?t.turret.position.y:hb.max.y, W=hb.max.x-hb.min.x, zf=hb.max.z, zr=hb.min.z;
      // Superficies de verdad (pedido de Sebastián: en el Stuart las calcomanías quedaban en el aire): rayos contra la chapa del casco y de la torre
      const skip=o=>{ for(let q=o;q;q=q.parent){ if(q===t.barrel||q.userData&&(q.userData.tank||q.userData.crewFig)) return true; if(t.mgs&&t.mgs.some(m=>m&&(m.yg===q||m.base===q||m.g===q))) return true; } return false; };
      const bigOf=(root,min)=>{ const L=[]; root.traverse(o=>{ if(!o.isMesh||!o.visible||!o.geometry||skip(o)) return; if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        const sc=o.getWorldScale(new THREE.Vector3()); if(o.geometry.boundingSphere.radius*Math.max(sc.x,sc.y,sc.z)>=min) L.push(o); }); return L; };
      const allM=bigOf(R,0).filter(o=>!t.turret||!isChild(o,t.turret)), hullM=bigOf(R,.3).filter(o=>!t.turret||!isChild(o,t.turret)), turM=t.turret?bigOf(t.turret,.45):[];
      const rc=new THREE.Raycaster(), hit=(L,o,d)=>{ rc.set(o,d.clone().normalize()); rc.far=12; const h=rc.intersectObjects(L,false)[0]; if(!h) return null;
        const n=h.face.normal.clone().transformDirection(h.object.matrixWorld); if(n.dot(d)>0) n.negate(); return {p:h.point,n,o:h.object}; };
      const V=(x,y,z)=>new THREE.Vector3(x,y,z), Z=V(0,0,1);
      const onSurf=(par,obj,h,off)=>{ const p=h.p.clone().addScaledVector(h.n,off), q=new THREE.Quaternion().setFromUnitVectors(Z,h.n);           // pega obj (cara +z hacia afuera) en el punto h
        if(par!==R){ par.worldToLocal(p); const pq=par.getWorldQuaternion(new THREE.Quaternion()); q.premultiply(pq.invert()); }
        obj.position.copy(p); obj.quaternion.copy(q); par.add(obj); return obj; };
      const down=(x,z,y0)=>{ const h=hit(hullM,V(x,y0+3,z),V(0,-1,0)); return h&&h.p.y>y0-.6?h.p.y:null; };                                     // altura de la cubierta en (x,z)
      const {V3,mat4,base,lote,M:mt}=ADN, MT=mt(), turY=()=>{ const tw=new THREE.Box3(), b=new THREE.Box3(), z=V3(0,0,0); for(const o of turM){ b.setFromObject(o).getSize(z); if(z.x>.45&&z.z>.45&&z.y>.12) tw.union(b); } if(tw.isEmpty()) turM.forEach(o=>tw.expandByObject(o)); return tw; };   // sin antenas: con ellas el medio de la torre quedaba en el aire y no se veía ninguna calcomanía
      const gunY=t.barrel?t.barrel.getWorldPosition(V3(0,0,0)).y-.16:9;                                                                       // nada en el casco puede trabar el cañón
      const LH=lote(), LT=lote(), cal=[]; const libre=(p,d)=>!cal.some(c=>c.p.distanceTo(p)<c.L/2+d);                                                                                                         // piezas del casco y de la torre: una malla por material
      // ---- calcomanía: se dibuja sobre una grilla de rayos que sigue la curva de la torre, en el lugar más parejo y lejos de otras insignias ----
      if(S.stk&&STK[S.stk]&&t.turret&&turM.length){ const tw=turY(), h0=tw.max.y-tw.min.y, zc=(tw.min.z+tw.max.z)/2, L0=Math.min(.62,Math.max(.36,h0*.62)), ins=[];
        const mat=new THREE.MeshStandardMaterial({map:ADN.tex(S.stk),transparent:true,alphaTest:.06,depthWrite:false,roughness:.8,metalness:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
        t.turret.traverse(o=>{ if(o.isMesh&&o.material&&o.material.map&&o.material.transparent) { const b=new THREE.Box3().setFromObject(o), z=b.getSize(V3(0,0,0)); ins.push({p:b.getCenter(V3(0,0,0)),r:Math.max(z.y,z.z)/2}); } });
        const todo=bigOf(t.turret,0), W0=[]; for(const fy of [.5,.38,.62]) for(let z=tw.min.z+L0*.4;z<tw.max.z-L0*.35;z+=.14) W0.push([fy,z,Math.abs(z-zc)*.12+Math.abs(fy-.5)*.2]); W0.sort((a,b)=>a[2]-b[2]);
        for(const sd of [-1,1]){ let best=null; const X=sd*6, rayo=(y,z)=>hit(turM,V3(X,y,z),V3(-sd,0,0));
          for(const L of [L0,L0*.8,L0*.64]){ if(best&&best.e<.7) break;      // si pisa otra insignia o un lanzahumos, se achica
          for(const [fy,z,pen] of W0){ if(best&&pen>=best.e) break; const y=tw.min.y+h0*fy, c=rayo(y,z); if(!c||Math.abs(c.n.x)<.5) continue; const q=L*.42; let e=0, ok=true;
            for(const [a,b] of [[-q,-q],[q,-q],[-q,q],[q,q],[0,q],[0,-q],[q,0],[-q,0]]){ const h=rayo(y+a,z+b); if(!h){ ok=false; break; } const d=Math.abs(V3(0,0,0).subVectors(h.p,c.p).dot(c.n)); if(d>.16||h.n.dot(c.n)<.55){ ok=false; break; } e+=d; } if(!ok) continue;
            for(const i of ins) if(i.p.x*sd>0&&i.p.distanceTo(c.p)<L*.54+i.r*1.2) e+=2;
            if(!best||e+pen<best.e) for(const [a,b] of [[0,0],[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3],[0,.3],[0,-.3],[.3,0],[-.3,0]]){ const h=hit(todo,V3(X,y+a*L,z+b*L),V3(-sd,0,0)), g=rayo(y+a*L,z+b*L); if(h&&g&&Math.abs(h.p.x)-Math.abs(g.p.x)>.03) e+=.6; }   // lanzahumos, cajones y ganchos encima
            e+=pen; if(!best||e<best.e) best={e,c,L}; } }
          if(!best) continue; const c=best.c, L=best.L; cal.push({p:c.p.clone(),L}); const ax=V3(0,0,0).crossVectors(V3(0,1,0),c.n).normalize(), up=V3(0,0,0).crossVectors(c.n,ax), n=8, P=[], U=[], I=[], iv=new THREE.Matrix4().copy(t.turret.matrixWorld).invert();
          for(let i=0;i<=n;i++) for(let j=0;j<=n;j++){ const o=c.p.clone().addScaledVector(ax,(i/n-.5)*L).addScaledVector(up,(j/n-.5)*L), h=hit(turM,o.clone().addScaledVector(c.n,.4),c.n.clone().negate()); let q=o; if(h&&h.p.distanceTo(o)<.2) q=h.p; q.addScaledVector(c.n,.006).applyMatrix4(iv); P.push(q.x,q.y,q.z); U.push(i/n,j/n); if(i<n&&j<n){ const a=i*(n+1)+j,b=a+n+1; I.push(a,b,a+1,b,b+1,a+1); } }
          const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals(); const m=new THREE.Mesh(g,mat); m.receiveShadow=true; m.userData.decal=1; t.turret.add(m); } }
      const A=S.acc||[], X=V3(1,0,0);
      // ---- sacos terreros sobre el frente, acostados como ladrillos siguiendo la chapa ----
      if(A.includes('sacos')){ let n=0; const filas=[], ancho=Math.min(W*.62,2.1);
        for(let z=zf-.3;z>zf-2.2&&filas.length<3;z-=.06){ const h=hit(hullM,V3(0,deck+2,z),V3(0,-1,0)); if(!h||h.n.y<.42||h.p.y>gunY-.14||h.p.y<deck-.95) continue; const u=filas[filas.length-1]; if(u&&Math.hypot(u.y-h.p.y,u.z-z)<.235) continue; if(t.turret&&z<t.turret.position.z+.95) break; filas.push({y:h.p.y,z}); }
        filas.forEach((F,f)=>{ const m=Math.floor(ancho/.46), of=f%2?.23:0; for(let i=0;i<m;i++){ const x=(i-(m-1)/2)*.46+of*(m>3?1:.6)-(f%2?.1:0), h=hit(hullM,V3(x,deck+2,F.z),V3(0,-1,0)); if(!h||h.n.y<.3||Math.abs(h.p.y-F.y)>.2) continue;
            const q=base(h.n,X).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),((n*7)%5-2)*.045)); LH.pon(ADN.sacoG(n++),MT.saco,mat4(h.p.clone().addScaledVector(h.n,-.008),q)); } });
        // segunda capa, a caballo de la primera
        filas.slice(1).forEach((F,f)=>{ const P=filas[f], y=(F.y+P.y)/2+.105, z=(F.z+P.z)/2; if(y>gunY-.12) return; const a=Math.atan2(F.y-P.y,P.z-F.z), m=Math.max(2,Math.floor(ancho/.46)-1); for(let i=0;i<m;i++) LH.pon(ADN.sacoG(n++),MT.saco,mat4(V3((i-(m-1)/2)*.46+(f?.08:0),y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(a,((n*3)%5-2)*.05,0)))); }); }
      // ---- troncos atados atrás ----
      if(A.includes('troncos')){ const z=zr+.4; let y=-9; for(const x of [-.32,-.15,0,.15,.32]) for(const d of [-.2,0,.2]){ const h=hit(allM,V3(x*W,deck+1.2,z+d),V3(0,-1,0)); if(h&&h.p.y>deck-.7) y=Math.max(y,h.p.y); } if(y<-8) y=deck; const L=lote(), g=new THREE.Group(); ADN.troncos(L,W*.74,0,y+.38<gunY?3:2); L.cierra(g); g.position.set(0,y,z); R.add(g); }
      // ---- ramas: matas en los costados y sobre la torre, sin tapar escotillas ni mira ----
      if(A.includes('ramas')){ let h=7; const rnd=()=>{ h=(h*16807)%2147483647; return h/2147483647; }, gr=()=>new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),rnd()*6.28);
        for(let i=0;i<16;i++){ const s=i%2?1:-1, x=s*(W/2-.14-rnd()*.2), z=zr+.45+((i>>1)+rnd()*.7)/8*(zf-zr-1.1), y0=down(x,z,deck); if(y0==null) continue; let y=y0; for(let k=0;k<9;k++){ const a=hit(allM,V3(s*6,y+.12,z),V3(-s,0,0)); if(a&&a.p.x*s>x*s+.03) y+=.1; else break; }   // detrás de un faldón: arriba del borde
          LH.pon(ADN.mataG(.42,1+i%4),MT.hojas,mat4(V3(x,Math.min(y,gunY-.1),z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,-s*.35)).multiply(gr()),.8+rnd()*.45)); }
        if(t.turret&&turM.length){ const tw=turY(), iv=new THREE.Matrix4().copy(t.turret.matrixWorld).invert(); for(let i=0;i<8;i++){ const s=i%2?1:-1, z=tw.min.z+.15+(i>>1)*(tw.max.z-tw.min.z)*.2, hx=hit(turM,V3(s*6,tw.min.y+(tw.max.y-tw.min.y)*.72,z),V3(-s,0,0)); if(!hx||!libre(hx.p,.3)) continue; const p=hx.p, q=new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),V3(s*.75,1,0).normalize()).multiply(gr()); LT.pon(ADN.mataG(.42,1+i%4),MT.hojas,mat4(p,q,.62+rnd()*.35).premultiply(iv)); } } }
      // ---- bidones de 20 l en portabidones contra la popa (solo donde toda la espalda apoya en chapa) ----
      if(A.includes('bidones')){ let n=0; for(const x of [-.36,-.12,.12,.36].map(f=>f*W)){ let h=null; for(const y of [deck-.25,deck-.45,deck-.65,deck-.85,deck-.05]){ h=null; let ok=true, zz=1e9, zm=-1e9; for(const dy of [-.18,0,.18]) for(const dx of [-.15,.15]){ const a=hit(allM,V3(x+dx,y+dy,zr-6),Z); if(!a||!hullM.includes(a.o)) { ok=false; continue; } zz=Math.min(zz,a.p.z); zm=Math.max(zm,a.p.z); if(!h||a.p.z<h.p.z) h=a; } if(ok&&h&&zm-zz<.17) break; h=null; }
          if(!h) continue; const y=h.p.y; let yc=0, c=0; for(const dy of [-.18,.18]){ const a=hit(allM,V3(x,y+dy,zr-6),Z); if(a){ yc+=a.p.z*(dy>0?1:-1); c++; } } const inc=c===2?Math.max(-.35,Math.min(.35,Math.atan2(yc,.36))):0;
          ADN.bidon(LH,mat4(V3(x,Math.max(.45,y-.24),h.p.z-.004),new THREE.Quaternion().setFromEuler(new THREE.Euler(inc,Math.PI,0))),n%2); n++; } }
      // ---- eslabones de repuesto: tramo de la oruga del propio tanque colgado en la torre; si no entra, sobre el frente ----
      if(A.includes('eslabones')){ let w=.42; R.traverse(o=>{ if(o.userData&&o.userData.tl) w=o.userData.tl.w; }); const E=(p)=>ADN.eslabonG(Math.min(.62,w),p), pz=.15; let puestos=0;
        if(t.turret&&turM.length){ const tw=turY(), h0=tw.max.y-tw.min.y, iv=new THREE.Matrix4().copy(t.turret.matrixWorld).invert(), k=Math.min(1,h0*.62/Math.min(.62,w)); if(k>.55) for(const sd of [-1,1]){ const y=tw.min.y+h0*.46, F=[]; for(let i=0;i<5;i++){ const z=tw.min.z+h0*.3+.1+i*pz, q=w*k*.36, a=hit(turM,V3(sd*6,y+q,z),V3(-sd,0,0)), b=hit(turM,V3(sd*6,y-q,z),V3(-sd,0,0)), c=hit(turM,V3(sd*6,y,z),V3(-sd,0,0)); if(!a||!b||!c||Math.abs(a.p.x-b.p.x)>.3) continue; const up=V3(0,0,0).subVectors(a.p,b.p).normalize(), l=V3(0,0,1), nn=V3(0,0,0).crossVectors(up,l).normalize(); if(nn.x*sd<0) nn.negate(); const m=a.p.clone().add(b.p).multiplyScalar(.5), so=Math.max(0,V3(0,0,0).subVectors(c.p,m).dot(nn)); F.push({p:m.addScaledVector(nn,so+.012),n:nn,up}); }
            for(const f of F){ if(!libre(f.p,.12)) continue; LT.pon(E(pz),MT.oruga,mat4(f.p,base(f.n,f.up),V3(k,k,1)).premultiply(iv)); puestos++; } } }
        if(!puestos) for(let i=0;i<6;i++){ const x=(i-2.5)*pz*1.02; let h=null; for(let z=zf+.5;z>zf-1.2&&!h;z-=.1){ const a=hit(hullM,V3(x,deck+2,z),V3(0,-1,0)); if(a&&a.n.y>.3&&a.n.z>.12) h=a; } if(h&&h.p.y<gunY) LH.pon(E(pz),MT.oruga,mat4(h.p.clone().addScaledVector(h.n,.012),base(h.n,V3(0,.4,-1)))); } }
      LH.cierra(R); if(t.turret) LT.cierra(t.turret);
    }catch(e){ console.warn('diario: accesorios',e); }
    R.position.copy(P); R.quaternion.copy(Q); R.updateMatrixWorld(true); }
  const isChild=(o,p)=>{ for(let q=o;q;q=q.parent) if(q===p) return true; return false; };
  const _mk=makeTank; makeTank=function(crew,key){ const t=_mk.apply(this,arguments);
    try{ if(PROG&&crew&&(crew.isPlayer||(PROG.camo&&crew.cams===PROG.camo))) dress(t,key); }catch(e){ console.warn('diario: decorar',e); }
    return t; };

  // ---- hangar: botón "Calcomanías y accesorios" ----
  function hgDeco(){ const box2=$('hgModal'); if(!box2||!hgSel) return; const C=cos(), S=C.sel[hgSel]=C.sel[hgSel]||{stk:null,acc:[]};
    const ownS=Object.keys(STK).filter(k=>C.stk[k]), ownA=Object.keys(ACC).filter(k=>C.acc[k]);
    const nothing=!ownS.length&&!ownA.length;
    box2.innerHTML=`<div class="hgM" data-notr style="width:min(560px,94vw)"><h2>${T2('Calcomanías y accesorios','Stickers and accessories')} · ${VEH[hgSel].label}</h2>
      <p class="s">${nothing?T2('Todavía no tenés. Se ganan con el  premio diario.','You have none yet. Win them with the  daily reward.'):T2('Se ganan con el  premio diario. Solo se ven en tu tanque.','Won with the  daily reward. Only shown on your tank.')}
      ${C.boost.xp||C.boost.ag?'<br>'+T2('Mejoras guardadas','Saved boosts')+`: ${C.boost.xp?' '+C.boost.xp+' ':''}${C.boost.ag?' '+C.boost.ag:''} (${T2('se usan solas en la próxima batalla','used automatically next battle')})`:''}</p>
      ${ownS.length?`<h3>${T2('Calcomanía','Sticker')}</h3><div class="camG"><button class="camI${!S.stk?' sel':''}" data-s="">—<b>${T2('Sin calcomanía','None')}</b></button>${ownS.map(k=>`<button class="camI${S.stk===k?' sel':''}" data-s="${k}">${fotoA(k,74)}<b>${T2(STK[k].es,STK[k].en)}</b></button>`).join('')}</div>`:''}
      ${ownA.length?`<h3>${T2('Accesorios','Accessories')}</h3><div class="camG">${ownA.map(k=>`<button class="camI${(S.acc||[]).includes(k)?' sel':''}" data-a="${k}">${fotoA(k,74)}<b>${T2(ACC[k].es,ACC[k].en)}</b><small>${(S.acc||[]).includes(k)?T2('Puesto','On'):T2('Poner','Add')}</small></button>`).join('')}</div>`:''}
      <button class="go alt" id="mClose" style="margin:6px 0 0">${T2('Cerrar','Close')}</button></div>`;
    $('mClose').onclick=()=>{ box2.innerHTML=''; };
    const redo=()=>{ saveProg(); if(hg) hg.key=null; renderHangar(); hgDeco(); };
    box2.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{ S.stk=b.dataset.s||null; redo(); });
    box2.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ const k=b.dataset.a; S.acc=S.acc||[]; const i=S.acc.indexOf(k); if(i>=0) S.acc.splice(i,1); else S.acc.push(k); redo(); }); }
  const _rh=renderHangar; renderHangar=function(){ if(PROG&&!PROG.camo) PROG.camo={};   // el modelo del garaje se reconoce por cams===PROG.camo
    const r=_rh.apply(this,arguments); const cam=$('hgCam');
    if(cam&&!$('hgDeco')){ cam.insertAdjacentHTML('afterend',`<button class="hgB" id="hgDeco" data-notr>${T2('Calcomanías y accesorios','Stickers & gear')}</button>`); $('hgDeco').onclick=hgDeco; }
    return r; };
})();
