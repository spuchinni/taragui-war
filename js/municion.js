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
      hitMsg(T2(`🔒 ${player.T.ammo[i].n}: se investiga en Mejoras, en el garaje`,`🔒 ${player.T.ammo[i].n}: research it in Upgrades, in the garage`),'var(--paper)'); return; } },true);

  // ---- hangar: botón "Munición" ----
  function hgAmmo(quiero){ const box=$('hgModal'); if(!box||!hgSel) return; const k=hgSel, V=VEH[k], L=V.ammo||[];
    const tot=V.auto?Math.round(V.auto.mag*14):(V.ammoCap||(V.hp>=130?42:V.hp>=90?36:30)), lv=tankLv(k);
    PROG.load=PROG.load||{}; let cur=(loadOf(k)&&loadOf(k).length===L.length)?loadOf(k).slice():null;
    if(!cur){ const sh=L.length===1?[1]:L.length===2?[.6,.4]:[.5,.3,.2], w=sh.map((s,i)=>unlocked(k,i)?s:0), sw=w.reduce((a,b)=>a+b,0)||1; cur=w.map(s=>Math.round(tot*s/sw)); }
    // 27/12/2026 (Sebastián: "que me muestre cómo es el proyectil y una animación de cómo funciona"): lista a la izquierda, y del elegido el corte, la animación y qué blindajes pasa
    const Rv=ammoRivales(k), sum=()=>cur.reduce((a,b)=>a+b,0); let sel=Math.min(L.length-1,Math.max(0,typeof quiero==='number'?quiero:0));
    box.innerHTML=`<div class="hgM amM" data-notr><h2>${T2('Munición','Ammunition')} · ${V.label} <small id="amTot"></small></h2>
      <div class="amG"><div class="amTabs">${L.map((A,i)=>{ const op=unlocked(k,i); return `<div class="amTab${op?'':' lk'}" data-i="${i}" role="button" tabindex="0"><canvas></canvas><b>${A.n}</b><small>${ammoName(A)}</small>
          <div class="amCt">${op?`<button class="hgB" data-m="${i}" aria-label="−">−</button><b data-c="${i}"></b><button class="hgB" data-p="${i}" aria-label="+">+</button>`:`<span>🔒 ${T2('se investiga en Mejoras','research it in Upgrades')}</span>`}</div></div>`; }).join('')}</div>
        <div class="amBody"><div class="amVs"><canvas id="amC"></canvas><canvas id="amA"></canvas></div><div class="amEs" id="amEs"></div><div id="amX"></div></div></div>
      <div class="amBt"><button class="go alt" id="amRst">${T2('Repartir como siempre','Default split')}</button><button class="go" id="amOk">${T2('Listo','Done')}</button></div></div>`;
    const cnt=()=>{ $('amTot').textContent=T2(`carga ${sum()} / ${tot}`,`load ${sum()} / ${tot}`); box.querySelectorAll('[data-c]').forEach(e=>e.textContent=cur[+e.dataset.c]); };
    const show=i=>{ sel=i; const A=L[i]; box.querySelectorAll('.amTab').forEach(e=>e.classList.toggle('on',+e.dataset.i===i)); munCorte($('amC'),A); { const ES=munEstilos(A,V.era), bx=$('amEs'), ir=f=>munAnim($('amA'),A,V.era,f,e=>bx.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.e===e)));
        bx.innerHTML=ES.length>1?ES.map(e=>`<button data-e="${e.k}">${T2(...e.n)}</button>`).join(''):''; bx.querySelectorAll('button').forEach(b=>b.onclick=()=>ir(b.dataset.e)); ir(); }
      const ds=[100,500,1000,1500], y=ammoTy(A);
      $('amX').innerHTML=`<p class="amD">${T2(y.d,y.e)}</p><div class="amN2"><span>${T2('Velocidad','Speed')} <b>${Math.round(A.v)} m/s</b></span>${y.L?ds.map(d=>`<span>${d.toLocaleString('es-AR')} m <b>${Math.round(ammoPen(A,d))} mm</b></span>`).join(''):`<span>${T2('Perfora a cualquier distancia','Penetrates at any range')} <b>${A.pen} mm</b></span>`}</div>
        ${Rv.length?`<table class="amB"><tr><th>${T2('Contra','Against')}</th><th>${T2('Frente del casco','Hull front')}</th><th>${T2('Frente de la torre','Turret front')}</th><th>${T2('Costado','Side')}</th></tr>${Rv.map(r=>{ const a=VEH[r].armor; return `<tr><td>${VEH[r].label}</td>${[a.hull.front,a.turret.front,a.hull.side].map(m=>{ const q=ammoAlcance(A,m); return `<td class="${q?'si':'no'}">${m} mm ${q?'✔ '+(q===Infinity?T2('siempre','always'):T2('hasta ','up to ')+q.toLocaleString('es-AR')+' m'):'✖'}</td>`; }).join('')}</tr>`; }).join('')}</table><small class="amNt">${A.kind==='hesh'?T2('La inclinación no le cambia nada, salvo que rebote.','Slope makes no difference, unless it bounces.'):T2('Con el blindaje recto. Si está inclinado o girado, cuesta más.','With the plate square on. Sloped or angled plates are harder.')}</small>`:''}`; };
    box.querySelectorAll('.amTab').forEach(e=>{ munIcono(e.querySelector('canvas'),L[+e.dataset.i]); e.onclick=ev=>{ if(!ev.target.closest('button')) show(+e.dataset.i); }; e.onkeydown=ev=>{ if(ev.key==='Enter'&&ev.target===e) show(+e.dataset.i); }; });
    box.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.m; if(cur[i]>0){ cur[i]--; cnt(); } });
    box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.p; if(sum()<tot) cur[i]++; else { const j=cur.findIndex((n,x)=>x!==i&&n>0&&unlocked(k,x)); if(j<0) return; cur[j]--; cur[i]++; } cnt(); });
    $('amRst').onclick=()=>{ delete PROG.load[k]; saveProg(); box.innerHTML=''; };
    $('amOk').onclick=()=>{ if(owned(k)){ PROG.load[k]=cur.slice(); saveProg(); } box.innerHTML=''; };
    cnt(); show(sel); }
  window.hgAmmoVer=hgAmmo;
  const _rh=renderHangar; renderHangar=function(){ const r=_rh.apply(this,arguments); const cam=$('hgCam');
    if(cam&&!$('hgAmmo')&&battles()>=3&&owned(hgSel)&&(VEH[hgSel].ammo||[]).length>1){ cam.insertAdjacentHTML('beforebegin',`<button class="hgB" id="hgAmmo" data-notr>${T2('Munición','Ammo')}</button>`); $('hgAmmo').onclick=()=>hgAmmo(); }
    return r; };
})();
