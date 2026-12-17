/* ---------- Ametralladoras: todas funcionan y cada una gira por su cuenta (pedido de Sebastián) ----------
   Cada ametralladora montada (mgMount en gm3-modelos.js: rótula de casco, antiaérea del jefe o del cargador, trasera de la torre, a control
   remoto, fijas del glacis) apunta sola hacia el blanco dentro de los límites de su montaje (t.mgs[i].yaw / .pitch, relativos a su base):
   - jugador: hacia donde marca la mira (lastAim); bots: hacia el tanque o el soldado que atacan; sin blanco vuelven al frente.
   - Gira a su velocidad (las de rótula más lento que las de pivote) y tira solo si el blanco entra en su arco, la apuntó y el tripulante que
     la maneja (seat) está vivo. Cada una tiene su cinta, su calor y su cambio de cinta. La coaxial sigue con el cañón como siempre. */
const _mgP=new THREE.Vector3(), _mgL=new THREE.Vector3();
function mgAim(t){ if(t.isPlayer) return lastAim||null;
  if(t.target&&!t.target.dead) return _mgP.copy(t.target.pos).setY(t.target.pos.y+(t.target.aimH||1.2));
  if(t.infT&&!t.infT.dead) return _mgP.copy(t.infT.pos).setY(t.infT.pos.y+.8);
  return null; }
function mgUpdate(t,dt){ const L=t.mgs; if(!L||t.dead) return; const P=mgAim(t);
  for(const M of L){ let wy=0, wp=0; M.can=false;
    if(P&&M.base.parent){ _mgL.copy(P); M.base.worldToLocal(_mgL); const y=Math.atan2(_mgL.x,_mgL.z), p=Math.atan2(_mgL.y,Math.hypot(_mgL.x,_mgL.z));
      M.can=y>=M.yaw[0]-.06&&y<=M.yaw[1]+.06&&p>=M.pitch[0]-.06&&p<=M.pitch[1]+.06;
      if(M.can){ wy=clamp(y,M.yaw[0],M.yaw[1]); wp=clamp(p,M.pitch[0],M.pitch[1]); } }
    const sp=(M.yaw[1]-M.yaw[0]>3?2.6:1.6)*dt;                                                                    // pivote: más rápido que una rótula
    M.y+=clamp(wy-M.y,-sp,sp); M.p+=clamp(wp-M.p,-sp,sp); M.yg.rotation.y=M.y; M.pg.rotation.x=-M.p;
    M.err=Math.abs(wy-M.y)+Math.abs(wp-M.p);
    if(M.rel>0) M.rel=Math.max(0,M.rel-dt); M.heat=Math.max(0,M.heat-dt*.12); if(M.lock&&M.heat<.35) M.lock=false; } }
// Quién se ve (pedido de Sebastián): el tirador de una ametralladora de pivote asoma solo mientras la usa (y 4 s más) en las torres
// cerradas; en las abiertas está siempre. La tripulación de las torres abiertas desaparece si cae su tripulante.
function crewVis(t){ if(t.dead) return; const now=performance.now(), ok=s=>!t.crewM||t.crewM.some(m=>m.alive&&m.seat===s);
  if(t.crewFig) for(const c of t.crewFig) c.P.g.visible=ok(c.seat);
  if(t.mgs) for(const M of t.mgs){ const o=M.op; if(!o) continue; o.P.g.visible=M.seat.some(ok)&&(o.always||now-(M.shotT||-1e9)<4000); if(o.P.g.visible) opPose(o.P,M); } }
// el tirador mira hacia donde tira y gira la cintura hacia las empuñaduras (que quedan atrás del pivote)
function opPose(P,M){ const b=M.base.position, f=P.g.position, yaw=M.base.rotation.y+M.y, gx=b.x-Math.sin(yaw)*.18, gz=b.z-Math.cos(yaw)*.18;
  let ph=Math.atan2(gx-f.x,gz-f.z)-yaw; ph=Math.atan2(Math.sin(ph),Math.cos(ph)); ph=clamp(ph,-1.4,1.4);
  P.g.rotation.y=yaw; P.parts.hip.rotation.y=ph; P.parts.head.rotation.y=-ph*.85; }
{ const _tf=tankFX; tankFX=function(t,dt){ const r=_tf.apply(this,arguments); try{ mgUpdate(t,dt); crewVis(t); }catch(e){} return r; }; }
// disparar: la coaxial (núcleo) y, en el mismo momento, cada montada que esté lista; se usa el disparo del núcleo cambiando la boca,
// la dirección y la cinta por las de esa ametralladora
{ const _fm=fireMG; fireMG=function(t){ _fm(t); const L=t.mgs; if(!L||t.dead||!t.barrel) return;
    const sc=t.coax, sb=t.barrel, keep={h:t.mgHeat,l:t.mgLock,b:t.mgBelt,bs:t.mgBelts,r:t.mgRel,n:t.mgN};
    try{ for(const M of L){ if(!M.can||M.err>.07||!M.seat.some(s=>manned(t,s))) continue;
        t.coax=M.muz; t.barrel=M.pg; t.mgHeat=M.heat; t.mgLock=M.lock; t.mgBelt=M.belt; t.mgBelts=M.belts; t.mgRel=M.rel; t.mgN=M.n=(M.n??(L.indexOf(M)+1));   // cada una con su contador de trazadoras (antes era uno solo y las trazadoras salían todas de la misma)
        _fm(t); M.shotT=performance.now(); M.heat=t.mgHeat; M.lock=t.mgLock; M.belt=t.mgBelt; M.belts=t.mgBelts; M.rel=t.mgRel; M.n=t.mgN; } }
    finally{ t.coax=sc; t.barrel=sb; t.mgHeat=keep.h; t.mgLock=keep.l; t.mgBelt=keep.b; t.mgBelts=keep.bs; t.mgRel=keep.r; t.mgN=keep.n; } }; }

// Barra de arriba de la munición (pedido de Sebastián): solo las cintas de las ametralladoras (la munición del cañón ya está
// en las casillas de abajo). Una caja por cada ametralladora del tanque: la coaxial (la de siempre, #mgN) y una por montaje
// de `t.mgs`, con las cintas que le quedan y la cinta puesta.
{ const _uab=updateAmmoBar;
  // 17/12/2026 (pedido de Sebastián: "mirá cómo quedó la cinta, muy cargada"): una caja por calibre y no una por montaje
  // ("MG ×2", "12,7"), con las cintas sumadas y la de la que tiene menos puesta.
  updateAmmoBar=function(t){ const r=_uab.apply(this,arguments); const box=document.querySelector('#ammobar .wt-wpn'); if(!box||!t) return r;
    const L=(t.mgs||[]).filter(M=>M&&M.muz), G=[]; for(const hv of [0,1]){ const g=L.filter(M=>(M.cal>=11?1:0)===hv); if(g.length) G.push({hv,g}); }
    let ex=box.querySelectorAll('.w.mgx'); const sig=G.map(x=>x.hv+':'+x.g.length).join(',');
    if(ex.length!==G.length||box._t!==t||box._sig!==sig){ ex.forEach(e=>e.remove()); box._t=t; box._sig=sig;
      G.forEach(({hv,g})=>{ const s=document.createElement('span'); s.className='w mgx'; s.innerHTML=`<small style="font-size:10px;opacity:.7">${hv?'12,7':'MG'}${g.length>1?' ×'+g.length:''}</small><svg viewBox="0 0 40 10"><rect x="0" y="4" width="24" height="2"/><rect x="22" y="2" width="16" height="6"/></svg><b>-</b><i class="bar"><i></i></i>`; box.appendChild(s); });
      ex=box.querySelectorAll('.w.mgx'); }
    G.forEach(({g},i)=>{ const s=ex[i]; if(!s) return; const b=s.querySelector('b'); if(!b) return; const inf=g.some(M=>M.belts==null), v=inf?'∞':String(g.reduce((a,M)=>a+(M.belts||0),0)); if(b.textContent!==v) b.textContent=v;
      const f=Math.min(...g.map(M=>M.rel>0?0:(M.belt??250)/250)), w=Math.round(f*100)+'%', bar=s.querySelector('.bar i'); if(bar&&bar._w!==w){ bar._w=w; bar.style.width=w; } });
    return r; }; }
// Ametralladoras de más (17/12/2026): `mgMount` anota en `shTurMG.t`, que queda apuntando al último tanque armado. Si después se armaba otro
// vehículo cuyo constructor no lo cambia (semiorugas de los refuerzos, rescate, antiaéreos…), sus ametralladoras se sumaban al tanque anterior
// (muchas veces el del jugador) y la barra se llenaba de cajas. Al terminar cada tanque se suelta y se dejan solo las de su propio modelo.
{ const _mk=makeTank; makeTank=function(){ const t=_mk.apply(this,arguments); try{ if(typeof shTurMG!=='undefined') shTurMG.t=null;
      if(t&&t.mgs&&t.root){ t.mgs=t.mgs.filter(M=>{ let o=M&&M.muz; while(o){ if(o===t.root) return true; o=o.parent; } return false; }); } }catch(e){ console.warn('ametralladoras:',e); }
    return t; }; }

// ---- Tripulantes expuestos vulnerables (pedido de Sebastián): el tirador de la ametralladora de pivote mientras asoma y la tripulación
// de las torres abiertas reciben balas (de la infantería y de las ametralladoras), esquirlas y explosiones. Decide solo el anfitrión.
const _exP=new THREE.Vector3();
function exposedOf(t){ const L=[]; if(t.dead) return L;
  if(t.crewFig) for(const c of t.crewFig) if(c.P.g.visible) L.push(c);
  if(t.mgs) for(const M of t.mgs) if(M.op&&M.op.P.g.visible) L.push(M.op);
  return L; }
function exposedPos(c){ c.P.parts.hip.getWorldPosition(_exP); _exP.y+=.45; return _exP; }      // pecho
function exposedKill(t,c,by,why){ if(net.guest||t.dead) return false;
  const seats=Array.isArray(c.seat)?c.seat:[c.seat], v=t.crewM.find(x=>x.alive&&seats.includes(x.seat)); if(!v) return false;
  v.alive=false; v.hp=0; c.P.g.visible=false;
  t.hp=Math.min(t.hp,t.T.hp*t.crewM.reduce((a,x)=>a+Math.max(0,x.hp),0)/(t.crewM.length*100));
  const n0=(typeof SEAT_ES!=='undefined'&&SEAT_ES[v.seat])||'tripulante', nm=n0[0].toUpperCase()+n0.slice(1);
  if(t.isPlayer){ hitMsg(`${nm} muerto: ${why}`,'var(--enemy)'); radio(`¡Perdimos al ${n0}!`,2); }
  const bt=by&&(by.tank||by); if(bt&&bt.isPlayer&&bt.team!==t.team) hitMsg(`Tripulante expuesto abatido`,'var(--amber)');
  if(bt&&bt.crew&&!bt.inf&&bt.team!==t.team) addSP(bt,10,12,'Tripulante abatido');
  if(crewAlive(t)<2) destroy(t,bt&&bt.team!==t.team?bt:null,false); return true; }
function exposedRay(o,d,len,team,chance,why,by){ for(const t of tanks){ if(t.dead||t.team===team) continue;
    if(t.pos.distanceToSquared(o)>(len+8)*(len+8)) continue;
    for(const c of exposedOf(t)){ const p=exposedPos(c), s=clamp(p.clone().sub(o).dot(d),0,len);
      if(p.distanceTo(o.clone().addScaledVector(d,s))<.42&&Math.random()<chance&&exposedKill(t,c,by,why)) return s; } }
  return -1; }
{ const _ior=infOnRay; infOnRay=function(o,d,len,by,chance,how){ const r=_ior.apply(this,arguments); if(r>=0||how==='blast') return r;
    try{ const team=by?by.team:-99; return exposedRay(o,d,len,team,Math.min(1,(chance||.3)*1.5),'ametralladora',by); }catch(e){ return -1; } }; }
{ const _ib=infBlast; infBlast=function(p,r,by){ _ib.apply(this,arguments);
    try{ if(net.guest) return; for(const t of tanks){ if(t.dead||(by&&by.team===t.team)) continue; if(t.pos.distanceTo(p)>r+6) continue;
      for(const c of exposedOf(t)){ const d=exposedPos(c).distanceTo(p); if(d<r*1.2&&Math.random()<(d<r*.6?.9:.45)) exposedKill(t,c,by,'esquirlas'); } } }catch(e){} }; }
// la infantería: cada tiro de fusil o ametralladora que pasa cerca de un tripulante asomado puede voltearlo
{ const _is=infShoot; infShoot=function(P,o,aim,col){ _is.apply(this,arguments);
    try{ if(net.guest||!P||isCiv(P)) return; const d=aim.clone().sub(o), L=d.length(); if(L<1) return; d.multiplyScalar(1/L);
      const K=P.kind, ch=(K==='sniper'?.6:K==='hmg'?.3:.14)*clamp(1.2-L/400,.25,1);
      for(const t of tanks){ if(t.dead||t.team===P.team||t.pos.distanceTo(aim)>5) continue; const E=exposedOf(t);   // le tiraba a ese tanque: apunta al que asoma
        if(E.length&&Math.random()<ch){ exposedKill(t,E[(Math.random()*E.length)|0],P,'disparo de infantería'); return; } }
      exposedRay(o,d,L+3,P.team,ch,'disparo de infantería',P); }catch(e){} }; }
// los soldados enemigos le apuntan al tripulante asomado si lo ven (en vez de al blindaje)
{ const _ma=mgAim; mgAim=function(t){ if(!t.isPlayer&&t.target&&!t.target.dead){ const L=exposedOf(t.target); if(L.length) return _mgP.copy(exposedPos(L[0])); } return _ma(t); }; }
