// Munición por nivel del tanque y carga antes de salir (pedido de Sebastián, estilo War Thunder). Va después de diario.js.
//  · AMMO_LV: la 1ª munición del tanque viene siempre; la 2ª se desbloquea con el nivel 2 del tanque y la 3ª con el nivel 3
//    (tankLv: experiencia del tanque, LV_XP). La bloqueada no se carga: su casilla muestra 🔒 y el nivel que pide.
//  · Carga: en el hangar, botón "Munición" del tanque elegido: cuántos proyectiles de cada tipo (PROG.load[tanque] = cantidades).
//    Sin carga elegida, la de siempre (50/30/20 %). Las primeras 3 batallas no muestran el botón (todavía no se explicó).
// Textos en los dos idiomas acá mismo (data-notr).
(function(){
  const EN=()=>window.LANG==='en', T2=(es,en)=>EN()?en:es;
  const AMMO_LV=[1,2,3];
  const battles=()=>(PROG&&PROG.stats&&PROG.stats.battles)||0;
  const unlocked=(k,i)=>!VEH[k]||i===0||modHas(k,'am'+(i+1));   // 25/11/2026: se investiga en Mejoras (mejoras.js)
  window.ammoUnlocked=unlocked;
  const loadOf=k=>(PROG&&PROG.load&&PROG.load[k])||null;

  // ---- al cargar el tanque del jugador ----
  const _ia=initAmmo; initAmmo=function(t){ _ia.apply(this,arguments);
    try{ const k=t.key||t.T&&t.T.key, L=t.T.ammo; if(!k||!L) return;
      const tot=t.ammoMax.reduce((a,b)=>a+b,0), open=L.map((_,i)=>unlocked(k,i)), want=loadOf(k);
      let cnt;
      if(want&&want.length===L.length) cnt=want.map((n,i)=>open[i]?Math.max(0,n|0):0);
      else { const sh=L.length===1?[1]:L.length===2?[.6,.4]:[.5,.3,.2], w=sh.map((s,i)=>open[i]?s:0), sw=w.reduce((a,b)=>a+b,0)||1; cnt=w.map(s=>Math.round(tot*s/sw)); }
      let sum=cnt.reduce((a,b)=>a+b,0); if(sum>tot){ const f=tot/sum; cnt=cnt.map(n=>Math.floor(n*f)); sum=cnt.reduce((a,b)=>a+b,0); }
      if(sum<1){ cnt[0]=tot; }
      t.ammoMax=cnt.slice(); t.ammoCount=cnt.slice(); t.ammoLock=open.map(o=>!o);
      if(!(t.ammoCount[t.ammoIdx]>0)){ const j=t.ammoCount.findIndex(n=>n>0); t.ammoIdx=j>=0?j:0; }
    }catch(e){ console.warn('municion',e); } };

  // ---- casillas bloqueadas: 🔒 y el nivel; la tecla avisa en vez de elegirla ----
  const _ub=updateAmmoBar; updateAmmoBar=function(t){ const r=_ub.apply(this,arguments);
    try{ const E=$('ammoSlots')&&$('ammoSlots')._els; if(E&&t.ammoLock) t.ammoLock.forEach((lk,i)=>{ const o=E['a'+i]; if(!o) return;
      if(lk){ if(o.el._c!=='as off lock'){ o.el._c='as off lock'; o.el.className='as off lock'; } if(o.n.textContent) o.n.textContent=''; const c=o.el.querySelector('.ic'); if(!c.classList.contains('lk')) c.classList.add('lk');
        o.el.title=T2('Se investiga en Mejoras, en el garaje','Research it in Upgrades, in the garage'); } }); }catch(e){}
    return r; };
  document.addEventListener('keydown',e=>{ if(typeof state==='undefined'||state!=='play'||!player||!player.ammoLock) return;
    for(let i=0;i<3;i++) if(e.code===binds['ammo'+(i+1)]&&player.ammoLock[i]){ e.stopImmediatePropagation(); e.preventDefault();
      hitMsg(T2(` ${player.T.ammo[i].n}: se investiga en Mejoras, en el garaje`,` ${player.T.ammo[i].n}: research it in Upgrades, in the garage`),'var(--paper)'); return; } },true);

  // ---- lo recomendado (31/12/2026, pedido de Sebastián: "un botón con lo recomendado, ya sea mejor munición y cantidad") ----
  // Contra quiénes: en batalla, los tanques del otro bando; en el garaje, los rivales de siempre (ammoRivales). La mejor es la que más veces pasa
  // frente y costado a 150, 500 y 1.000 m, contando cuánto rompe adentro. La otra perforante va solo si pasa lo que la primera no; el resto, explosiva.
  const totOf=V=>V.auto?Math.round(V.auto.mag*14):(V.ammoCap||(V.hp>=130?42:V.hp>=90?36:30));
  function rivales(k){ let L=[]; const ok=r=>VEH[r]&&VEH[r].armor&&VEH[r].armor.hull&&!VEH[r].static&&!VEH[r].support;
    if(['deploy','play','brief','paused'].includes(state)){ for(const c of crews) if(c.team===1&&!c.out) L.push(...(c.lineup||[]).filter(ok)); if(!L.length) L=tanks.filter(t=>t.team===1&&ok(t.key)).map(t=>t.key); }
    return L.length?L:ammoRivales(k); }
  const DIS=[[150,.35],[500,.4],[1000,.25]], CH=[['hull','front',.3],['turret','front',.3],['hull','side',.4]], ROMPE={ke:1,heat:.8,hesh:.7,he:.6};
  function casos(A,L){ const o=[]; for(const r of L) for(const [z,f,w] of CH){ const m=(VEH[r].armor[z]||VEH[r].armor.hull)[f]; for(const [d,q] of DIS){ const x=ammoPen(A,d)/Math.max(1,ammoEff(A,m,.94)); o.push([w*q/L.length,x>=1.05?1:x>=.92?.5:0]); } } return o; }
  window.ammoRecomienda=function(k){ const V=VEH[k], L=V&&V.ammo||[]; if(!L.length) return null; const tot=totOf(V), Rv=rivales(k), n=L.length, cnt=L.map(()=>0);
    const C=L.map(A=>casos(A,Rv)), pasa=C.map(c=>c.reduce((a,[w,p])=>a+w*p,0)), nota=L.map((A,i)=>pasa[i]*(ROMPE[A.kind]||1)*ammoTy(A).in*(.85+.15*Math.min(1,A.v/900)));
    const ix=L.map((_,i)=>i), at=i=>L[i].kind!=='he', mejor=q=>q.reduce((a,i)=>a<0||nota[i]>nota[a]*1.02?i:a,-1), abre=ix.filter(i=>unlocked(k,i)), at1=abre.filter(at), m=mejor(at1.length?at1:abre);
    const he=abre.filter(i=>!at(i)&&i!==m).sort((a,b)=>(L[a].t==='shr')-(L[b].t==='shr'))[0], era=V.era||5; let resto=tot;
    const pone=(i,f)=>{ const c=Math.min(resto-1,Math.max(1,Math.round(tot*f))); if(c>0){ cnt[i]+=c; resto-=c; } };
    if(he!=null) pone(he,!at(m)?.3:pasa[m]<.15?.5:era<=2?.35:.2);
    let sg=null; for(const i of at1) if(i!==m){ const g=C[i].reduce((a,[w,p],j)=>a+w*Math.max(0,p-C[m][j][1]),0); if(g>.05&&(!sg||g>sg.g)) sg={i,g}; } if(sg) pone(sg.i,.2);
    cnt[m]+=resto; const tapa=mejor(ix.filter(i=>at(i)||!at(m)));
    return {cnt,m,he,sg:sg&&sg.i,pasa:pasa[m],falta:tapa>=0&&!abre.includes(tapa)&&nota[tapa]>nota[m]*1.12?tapa:null}; };
  window.ammoRecTxt=function(k){ const R=ammoRecomienda(k); if(!R) return ''; const L=VEH[k].ammo, N=i=>`<b>${L[i].n}</b>`, p=Math.round(R.pasa*10), o=[];
    o.push(L[R.m].kind==='he'?T2(`${N(R.m)}: la principal.`,`${N(R.m)}: your main round.`):T2(`${N(R.m)}: la mejor contra estos rivales, ${p>=10?'pasa casi siempre':`pasa ${p} de cada 10 veces`}.`,`${N(R.m)}: best against these rivals, goes through ${p>=10?'almost always':`about ${p} times out of 10`}.`));
    if(R.sg!=null) o.push(T2(`${N(R.sg)}: para lo que la otra no pasa.`,`${N(R.sg)}: for what the other one cannot pierce.`)); if(R.he!=null&&R.cnt[R.he]) o.push(T2(`${N(R.he)}: infantería, cañones y casas.`,`${N(R.he)}: infantry, guns and buildings.`));
    if(R.falta!=null) o.push(T2(`Mejor todavía sería ${N(R.falta)}: investigala en Mejoras.`,`${N(R.falta)} would be even better: research it in Upgrades.`)); return o.join(' '); };

  // ---- hangar: botón "Munición" ----
  // op.k: la misma ventana desde el despliegue, encima del panel (op.al = al cerrar)
  function hgAmmo(quiero,op){ const F=op&&op.k; let box=$('hgModal'); if(F){ box=$('amFloat'); if(!box){ box=document.createElement('div'); box.id='amFloat'; document.body.appendChild(box); } box.classList.add('on'); }
    const k=F?op.k:hgSel; if(!box||!k) return; const V=VEH[k], L=V.ammo||[], cierra=()=>{ box.innerHTML=''; if(F){ box.classList.remove('on'); if(op.al) op.al(); } }; box._cierra=cierra;
    const tot=totOf(V);
    PROG.load=PROG.load||{}; let cur=(loadOf(k)&&loadOf(k).length===L.length)?loadOf(k).slice():null;
    if(!cur){ const sh=L.length===1?[1]:L.length===2?[.6,.4]:[.5,.3,.2], w=sh.map((s,i)=>unlocked(k,i)?s:0), sw=w.reduce((a,b)=>a+b,0)||1; cur=w.map(s=>Math.round(tot*s/sw)); }
    // 27/12/2026 (Sebastián: "que me muestre cómo es el proyectil y una animación de cómo funciona"): lista a la izquierda, y del elegido el corte, la animación y qué blindajes pasa
    const Rv=ammoRivales(k), sum=()=>cur.reduce((a,b)=>a+b,0); let sel=Math.min(L.length-1,Math.max(0,typeof quiero==='number'?quiero:0));
    box.innerHTML=`<div class="hgM amM" data-notr><h2>${T2('Munición','Ammunition')} · ${V.label} <small id="amTot"></small></h2>
      <div class="amG"><div class="amTabs">${L.map((A,i)=>{ const op=unlocked(k,i); return `<div class="amTab${op?'':' lk'}" data-i="${i}" role="button" tabindex="0"><canvas></canvas><b>${A.n}</b><small>${ammoName(A)}</small>
          <div class="amCt">${op?`<button class="hgB" data-m="${i}" aria-label="−">−</button><b data-c="${i}"></b><button class="hgB" data-p="${i}" aria-label="+">+</button>`:`<span> ${T2('se investiga en Mejoras','research it in Upgrades')}</span>`}</div></div>`; }).join('')}</div>
        <div class="amBody"><div class="amVs"><canvas id="amC"></canvas><canvas id="amA"></canvas></div><div class="amEs" id="amEs"></div><div id="amX"></div></div></div>
      <p class="amRt" id="amRt"></p><div class="amBt"><button class="go alt" id="amRec">${T2('Usar lo recomendado','Use recommended')}</button><button class="go alt" id="amRst">${T2('Repartir como siempre','Default split')}</button><button class="go" id="amOk">${T2('Listo','Done')}</button></div></div>`;
    const cnt=()=>{ $('amTot').textContent=T2(`carga ${sum()} / ${tot}`,`load ${sum()} / ${tot}`); box.querySelectorAll('[data-c]').forEach(e=>e.textContent=cur[+e.dataset.c]); };
    const show=i=>{ sel=i; const A=L[i]; box.querySelectorAll('.amTab').forEach(e=>e.classList.toggle('on',+e.dataset.i===i)); munCorte($('amC'),A); { const ES=munEstilos(A,V.era), bx=$('amEs'), ir=f=>munAnim($('amA'),A,V.era,f,e=>bx.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.e===e)));
        bx.innerHTML=ES.length>1?ES.map(e=>`<button data-e="${e.k}">${T2(...e.n)}</button>`).join(''):''; bx.querySelectorAll('button').forEach(b=>b.onclick=()=>ir(b.dataset.e)); ir(); }
      const ds=[100,500,1000,1500], y=ammoTy(A);
      $('amX').innerHTML=`<p class="amD">${T2(y.d,y.e)}</p><div class="amN2"><span>${T2('Velocidad','Speed')} <b>${Math.round(A.v)} m/s</b></span>${y.L?ds.map(d=>`<span>${d.toLocaleString('es-AR')} m <b>${Math.round(ammoPen(A,d))} mm</b></span>`).join(''):`<span>${T2('Perfora a cualquier distancia','Penetrates at any range')} <b>${A.pen} mm</b></span>`}</div>
        ${Rv.length?`<table class="amB"><tr><th>${T2('Contra','Against')}</th><th>${T2('Frente del casco','Hull front')}</th><th>${T2('Frente de la torre','Turret front')}</th><th>${T2('Costado','Side')}</th></tr>${Rv.map(r=>{ const a=VEH[r].armor; return `<tr><td>${VEH[r].label}</td>${[a.hull.front,a.turret.front,a.hull.side].map(m=>{ const q=ammoAlcance(A,m); return `<td class="${q?'si':'no'}">${m} mm ${q?' '+(q===Infinity?T2('siempre','always'):T2('hasta ','up to ')+q.toLocaleString('es-AR')+' m'):''}</td>`; }).join('')}</tr>`; }).join('')}</table><small class="amNt">${A.kind==='hesh'?T2('La inclinación no le cambia nada, salvo que rebote.','Slope makes no difference, unless it bounces.'):T2('Con el blindaje recto. Si está inclinado o girado, cuesta más.','With the plate square on. Sloped or angled plates are harder.')}</small>`:''}`; };
    box.querySelectorAll('.amTab').forEach(e=>{ munIcono(e.querySelector('canvas'),L[+e.dataset.i]); e.onclick=ev=>{ if(!ev.target.closest('button')) show(+e.dataset.i); }; e.onkeydown=ev=>{ if(ev.key==='Enter'&&ev.target===e) show(+e.dataset.i); }; });
    box.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.m; if(cur[i]>0){ cur[i]--; cnt(); } });
    box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.p; if(sum()<tot) cur[i]++; else { const j=cur.findIndex((n,x)=>x!==i&&n>0&&unlocked(k,x)); if(j<0) return; cur[j]--; cur[i]++; } cnt(); });
    $('amRst').onclick=()=>{ delete PROG.load[k]; saveProg(); cierra(); };
    $('amRec').onclick=()=>{ const R=ammoRecomienda(k); cur=R.cnt.slice(); cnt(); show(R.m); $('amRt').innerHTML=ammoRecTxt(k); };
    $('amOk').onclick=()=>{ if(F||owned(k)){ PROG.load[k]=cur.slice(); saveProg(); } cierra(); };
    cnt(); show(sel); }
  window.hgAmmoVer=hgAmmo;
  document.addEventListener('keydown',e=>{ const b=$('amFloat'); if(e.code==='Escape'&&b&&b.classList.contains('on')){ e.stopImmediatePropagation(); e.preventDefault(); b._cierra(); } },true);
  const _rh=renderHangar; renderHangar=function(){ const r=_rh.apply(this,arguments); const cam=$('hgCam');
    if(cam&&!$('hgAmmo')&&battles()>=3&&owned(hgSel)&&(VEH[hgSel].ammo||[]).length>1){ cam.insertAdjacentHTML('beforebegin',`<button class="hgB" id="hgAmmo" data-notr>${T2('Munición','Ammo')}</button>`); $('hgAmmo').onclick=()=>hgAmmo(); }
    return r; };
})();
