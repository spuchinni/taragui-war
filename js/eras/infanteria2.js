/* ---------- Infantería, tanda 2 (pedido de Sebastián, 07/12/2026): rendición y detalles chicos ----------
   · Rendición: un soldado (no el antitanque, ni el del nido, ni heridos ni médicos) con un tanque enemigo a ≤ 22 m que lo
     ve, sin tanques propios a 50 m y con la escuadra deshecha (≤ 1 compañero a 15 m) levanta las manos (25 % cada 1,5 s) y
     contagia a los compañeros a 8 m que no tengan antitanque. Suelta el arma y queda con las manos arriba mirando al tanque;
     a los 15 s camina con las manos en la nuca hacia la base del que lo tomó y sale a los 40 s. El tanque más cercano suma
     "Prisionero" (+10); tirarle a un rendido resta ("Prisionero abatido", −30). Nadie le tira (heridos.js y 12-ia.js).
     Pose 6 = rendido (viaja a los invitados).
   · Casquillos que saltan al tirar (fusil, ametralladora, francotirador; a ≤ 60 m de la cámara).
   · Polvo al tirarse cuerpo a tierra; mancha de sangre en el pecho del herido y charco que crece debajo mientras está quieto.
   Envuelve `soldierThink`, `killInf`, `animInf`, `infShoot` y `updateInfantry`. Va después de heridos.js. */
(()=>{
  const brass=new THREE.MeshBasicMaterial({color:0xc8a040});
  const bloodM=new THREE.MeshBasicMaterial({color:0x4a0c0a}), poolM=new THREE.MeshBasicMaterial({color:0x3a0806,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  const blotG=new THREE.SphereGeometry(.075,8,6); blotG.scale(1.2,1,.25);
  const poolG=new THREE.CircleGeometry(.5,16); poolG.rotateX(-Math.PI/2);
  const camNear=(p,r)=>camera&&p.distanceTo(camera.position)<r;
  const pools=[];

  // ---------- rendición ----------
  function captor(P){ let best=null,bd=22;
    for(const t of tanks){ if(t.dead||t.team===P.team||t.T.static) continue; const d=t.pos.distanceTo(P.pos); if(d<bd&&los(eyeOf(t),infEye(P))){ bd=d; best=t; } }
    return best; }
  function canGive(P){ return !P.dead&&!P.wounded&&!P.surr&&!isCiv(P)&&P.kind!=='at'&&!P.nest&&!P.medicFor&&!P.board&&!P.embark&&P.pos.y<heightAt(P.pos.x,P.pos.z)+1; }
  function surrender(P,t){ P.surr={t:0,by:t,team:t.team}; P.armed=false; P.target=null; P.goal=null; P.cover=null; P.post=null; P.hold=false;
    if(P.parts&&P.parts.wep) P.parts.wep.visible=false; P.name=(P.name||'Soldado')+' (rendido)';
    if(t.crew){ addSP(t,10,12,'Prisionero'); if(t.isPlayer) hitMsg('Se rindió un '+(INF_KIND[P.kind]||'soldado').toLowerCase(),'var(--ally)'); } }
  function checkGive(P,dt){ if((P._sgT=(P._sgT??rand(0,1.5))-dt)>0) return; P._sgT=1.5;
    if(!canGive(P)) return; const t=captor(P); if(!t) return;
    for(const u of tanks) if(!u.dead&&u.team===P.team&&u.pos.distanceTo(P.pos)<50) return;
    let mates=0; for(const Q of infantry) if(Q!==P&&!Q.dead&&!Q.wounded&&!Q.surr&&!isCiv(Q)&&Q.team===P.team&&Q.pos.distanceTo(P.pos)<15) mates++;
    if(mates>1||Math.random()>.25) return;
    surrender(P,t);
    for(const Q of infantry) if(Q!==P&&canGive(Q)&&Q.team===P.team&&Q.pos.distanceTo(P.pos)<8) surrender(Q,t); }
  function surrThink(P,dt){ const S=P.surr; S.t+=dt; const t=S.by;
    if(S.t<15){ P.pose=6; P.spd=0; if(t&&!t.dead) P.heading=Math.atan2(t.pos.x-P.pos.x,t.pos.z-P.pos.z); return; }
    if(!S.go){ const sp=(W.sp&&W.sp[S.team])||[{x:t.pos.x,z:t.pos.z}], g=sp[0]; S.go={x:g.x+rand(-10,10),z:g.z+rand(-10,10)}; }
    P.pose=6; walk(P,S.go.x,S.go.z,1.5,dt); if(S.t>40) P.removed=true; }

  { const _st=soldierThink; soldierThink=function(P,dt){
      if(P.surr){ surrThink(P,dt); return; }
      const r=_st.apply(this,arguments);
      if(!P.dead&&!P.wounded&&!net.guest) checkGive(P,dt);
      return r; }; }
  { const _ki=killInf; killInf=function(P,by,how){
      if(P&&P.surr&&!P.dead&&!net.guest){ const crew=by&&by.crew&&!by.inf?by.crew:null;
        if(crew&&by.team!==P.team) award(crew,'Prisionero abatido',-30,-40);
        return _ki.call(this,P,null,how); }
      return _ki.apply(this,arguments); }; }

  // ---------- casquillos ----------
  { const _is=infShoot; infShoot=function(P,o,aim,col){ const r=_is.apply(this,arguments);
      if(P&&P.parts&&o&&camNear(o,60)&&(P.kind==='rifle'||P.kind==='hmg'||P.kind==='sniper'||P.kind==='eng')){
        const h=P.heading||0, q=o.clone().add(new THREE.Vector3(Math.cos(h)*.15,-.1,-Math.sin(h)*.15));
        debris(q,P.kind==='hmg'?2:1,brass,1.3,.2); }
      return r; }; }

  // ---------- animación ----------
  { const _ai=animInf; animInf=function(P,dt){
      const sur=P.pose===6; if(sur) P.pose=0;
      const pp=P._pp; P._pp=P.pose;
      const r=_ai.apply(this,arguments);
      const p=P.parts; if(!p||!p.hip||P.kind==='dog'){ if(sur) P.pose=6; return r; }
      if(sur){ P.pose=6; if(p.wep) p.wep.visible=false;
        const walking=(P.spd||0)>.2, fl=p.armL.userData.fore, fr=p.armR.userData.fore;
        if(!walking){ p.armL.rotation.set(-3.05,0,.18); p.armR.rotation.set(-3.05,0,-.18); if(fl) fl.rotation.set(0,0,0); if(fr) fr.rotation.set(0,0,0); }
        else { p.armL.rotation.set(-2.5,0,.95); p.armR.rotation.set(-2.5,0,-.95); if(fl) fl.rotation.set(-2.1,0,0); if(fr) fr.rotation.set(-2.1,0,0); }   // manos en la nuca
        return r; }
      // polvo al tirarse cuerpo a tierra
      if(P.pose===2&&pp!==undefined&&pp!==2&&pp!==5&&!P.dead&&camNear(P.pos,120))
        for(let i=0;i<2;i++) puff(P.pos.clone().add(new THREE.Vector3(rand(-.4,.4),.15,rand(-.4,.4))),W.dust||0x7a6a52,rand(1,1.5),rand(.8,1.2),.25,.45);
      // herido: mancha en el pecho
      if(P.wounded&&!P._blot&&p.torso){ const m=new THREE.Mesh(blotG,bloodM); m.position.set(.05,.1,.115); p.torso.add(m); P._blot=m; }
      return r; }; }

  // charco debajo del herido quieto
  function updPools(dt){
    for(const P of infantry){ if(P.dead||!P.wounded||P.wounded.back||(P.spd||0)>.05||P._pool) continue;
      if(P.wounded.t<2) continue; const m=new THREE.Mesh(poolG,poolM); m.position.set(P.pos.x,heightAt(P.pos.x,P.pos.z)+.03,P.pos.z); m.scale.setScalar(.15); scene.add(m); P._pool=m; pools.push({m,P,s:.15}); }
    for(let i=pools.length-1;i>=0;i--){ const B=pools[i], P=B.P;
      if(P.removed||!infantry.includes(P)||P.dead){ scene.remove(B.m); pools.splice(i,1); continue; }   // al morir, infDeathFx deja el suyo
      if((P.spd||0)>.05){ scene.remove(B.m); pools.splice(i,1); P._pool=null; continue; }
      if(!(P.wounded&&P.wounded.treat>0)) B.s=Math.min(1.1,B.s+dt*.03); B.m.scale.setScalar(B.s); } }
  { const _ui=updateInfantry; updateInfantry=function(dt){ const r=_ui.apply(this,arguments); if(!net.guest&&['play','deploy','spectate','end','paused','brief'].includes(state)) updPools(dt); return r; }; }
  { const _cb=clearBattle; clearBattle=function(){ pools.forEach(B=>scene.remove(B.m)); pools.length=0; return _cb.apply(this,arguments); }; }

  window.infanteria2={surrender,captor};
})();
