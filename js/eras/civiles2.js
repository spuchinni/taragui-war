/* ---------- Civiles, tanda 2 (pedido de Sebastián, 07/12/2026): refugio por las puertas y pánico en grupo ----------
   · Refugio: `doorPoint` reemplazado: el civil que huye va al centro de la cara más cercana de una casa a ≤ 60 m (ahí dibuja
     la puerta el shader de fachadas.js), se ve el hueco de la puerta abierta (3 s) y entra caminando (antes desaparecía
     contra la pared en cualquier punto).
   · Chicos de la mano: un chico que huye busca un adulto a ≤ 15 m que no lleve a otro; van juntos, el adulto con el brazo
     estirado hacia atrás y el chico hacia arriba; si el adulto entra a una casa, el chico entra con él; si lo pierde, se agacha.
   · Al empezar a huir, el 18 % de los adultos se queda agachado tapándose la cabeza 3–7 s.
   Solo el anfitrión piensa (los invitados ven las posiciones). Envuelve `civThink`, `animInf`, `clearBattle`. Va después de vecinos.js. */
(()=>{
  const isKid=P=>P.child||(P.g&&P.g.scale.x<.75);
  const doorM=new THREE.MeshBasicMaterial({color:0x0d0b09,transparent:true,opacity:1,polygonOffset:true,polygonOffsetFactor:-3});
  const doorG=new THREE.PlaneGeometry(1.05,2.1); doorG.translate(0,1.05,0);
  const doors=[], Y=new THREE.Vector3(0,1,0);

  doorPoint=function(P){ let best=null,bd=60;
    for(const B of buildings){ if(!B||!(B.hp>0)||B.hp>1e6||(B.box&&B.box.dead)) continue;
      const cx=B.x-P.pos.x, cz=B.z-P.pos.z; if(cx*cx+cz*cz>(bd+20)*(bd+20)) continue;
      for(let s=0;s<4;s++){ const ax=s<2, sg=(s%2)?-1:1, n=new THREE.Vector3(ax?sg:0,0,ax?0:sg).applyAxisAngle(Y,B.a);
        const half=ax?B.w/2:B.d/2, x=B.x+n.x*(half+.35), z=B.z+n.z*(half+.35), d=Math.hypot(x-P.pos.x,z-P.pos.z);
        if(d<bd&&freeInf(x,z)){ bd=d; best={x,z,door:true,B,n}; } } }
    return best; };

  function openDoor(G){ for(const D of doors) if(Math.hypot(D.x-G.x,D.z-G.z)<1){ D.t=0; return; }
    const B=G.B, m=new THREE.Mesh(doorG,doorM.clone());
    const x=G.x-G.n.x*.33, z=G.z-G.n.z*.33; m.position.set(x,Math.min(B.base+1.02,heightAt(G.x,G.z)+.02),z); m.rotation.y=Math.atan2(G.n.x,G.n.z); scene.add(m); doors.push({m,x:G.x,z:G.z,t:0}); }

  { const _ct=civThink; civThink=function(P,dt){
      if(P.kind==='dog') return _ct.apply(this,arguments);
      // entrando por la puerta
      if(P.entering){ const E=P.entering; E.t+=dt; P.heading=Math.atan2(-E.n.x,-E.n.z); P.pos.x-=E.n.x*1.6*dt; P.pos.z-=E.n.z*1.6*dt; P.spd=1.6;
        if(E.t>.55){ P.removed=true; if(P.hand&&P.hand.hold===P&&!P.hand.dead){ const K=P.hand; K.goal={...P.entering.g}; } } return; }
      // chico de la mano
      if(P.hold){ const A=P.hold;
        if(A.dead||A.removed||!infantry.includes(A)){ P.hold=null; if(A.removed&&Math.hypot(A.pos.x-P.pos.x,A.pos.z-P.pos.z)<4&&A.entering){ P.goal={...A.entering.g}; } else P.cower=now+rand(2,4); }
        else if(A.entering){ P.goal={...A.entering.g}; P.hold=null; }
        else { const sg=A._handSg||1, h=A.heading, ox=Math.cos(h)*.6*sg, oz=-Math.sin(h)*.6*sg, tx=A.pos.x+ox-Math.sin(h)*.25, tz=A.pos.z+oz-Math.cos(h)*.25;
          const d=Math.hypot(tx-P.pos.x,tz-P.pos.z); if(d>20){ P.hold=null; A.hand=null; }
          else { if(d>.15) walk(P,tx,tz,Math.min(6,Math.max(A.spd||0,d*4)),dt); else { P.spd=A.spd||0; P.heading=A.heading; } P.flee=true; return; } } }
      const was=P.flee, r=_ct.apply(this,arguments);
      if(P.flee&&!was&&!isKid(P)&&Math.random()<.18) P.cower=now+rand(3,7);   // se agacha tapándose la cabeza
      if(P.flee&&isKid(P)&&!P.hold&&!(P._hT>now)){ P._hT=now+1;
        let A=null,bd=15; for(const Q of infantry){ if(Q===P||Q.dead||Q.kind!=='civ'||isKid(Q)||Q.hand||Q.sit||Q.removed) continue; const d=Q.pos.distanceTo(P.pos); if(d<bd){ bd=d; A=Q; } }
        if(A){ P.hold=A; A.hand=P; A.flee=true; A._handSg=(A.parts&&A.parts.armR&&A.parts.armR.position.x<0)?-1:1; } }
      if(P.hand&&(P.hand.dead||P.hand.removed||P.hand.hold!==P)) P.hand=null;
      // llegó a la puerta: se abre y entra
      if(P.goal&&P.goal.door&&P.goal.n&&Math.hypot(P.goal.x-P.pos.x,P.goal.z-P.pos.z)<.9&&!P.removed){ P.removed=false; P.entering={t:0,n:P.goal.n,g:P.goal}; openDoor(P.goal); }
      if(P.removed&&P.goal&&P.goal.door&&P.goal.n&&!P.entering){ P.removed=false; P.entering={t:0,n:P.goal.n,g:P.goal}; openDoor(P.goal); }
      return r; }; }

  { const _ai=animInf; animInf=function(P,dt){ const r=_ai.apply(this,arguments); const p=P.parts;
      if(!p||!p.armR||P.dead||P.kind!=='civ') return r;
      if(P.hand&&!(P.cower>now)){ const sg=P._handSg||1, a=sg>0?p.armR:p.armL; a.rotation.set(.35,0,.45*sg); if(a.userData.fore) a.userData.fore.rotation.set(0,0,0); }
      if(P.hold&&P.hold.hand===P){ const sg=-(P.hold._handSg||1), a=sg>0?p.armR:p.armL; a.rotation.set(-.15,0,1.05*sg); if(a.userData.fore) a.userData.fore.rotation.set(0,0,0); }
      return r; }; }

  { const _ui=updateInfantry; updateInfantry=function(dt){ const r=_ui.apply(this,arguments);
      for(let i=doors.length-1;i>=0;i--){ const D=doors[i]; D.t+=dt; if(D.t>3){ D.m.material.opacity=Math.max(0,1-(D.t-3)/.6); if(D.t>3.6){ scene.remove(D.m); D.m.material.dispose(); doors.splice(i,1); } } }
      return r; }; }
  { const _cb=clearBattle; clearBattle=function(){ doors.forEach(D=>{ scene.remove(D.m); D.m.material.dispose(); }); doors.length=0; return _cb.apply(this,arguments); }; }
  window.civiles2={doors};
})();
