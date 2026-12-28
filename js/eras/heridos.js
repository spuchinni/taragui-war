/* ---------- Heridos que piden médico y granadas de mano (pedido de Sebastián, 07/12/2026, tanda 1) ----------
   · Heridos: un soldado alcanzado por un tiro (no por explosiones ni aplastado; no el del nido, ni en el aire) queda herido
     el 35 % de las veces en vez de morir: suelta el arma, se arrastra boca abajo hasta un reparo (`coverPoint`, a lo sumo
     7 m, 10 s), se da vuelta boca arriba agarrándose la herida y llama "¡Médico!" agitando el brazo (cartel que sube, cada 5–9 s).
     El compañero libre más cercano (fusilero o ingeniero; sin blanco hasta 70 m, peleando hasta 30 m) corre agachado, se arrodilla y lo venda 7 s:
     el herido se levanta y se va rengueando hacia atrás (sale del mapa a los 25 s). Si nadie llega, se desangra en 35–70 s.
     Cuenta como baja para el que tiró (una sola vez, "Soldado herido"); otro tiro lo mata. Los demás no le tiran a un herido.
     Pose 5 = herido (viaja a los invitados como cualquier pose: ellos ven arrastrarse y llamar).
   · Granadas: fusileros e ingenieros con un blanco de infantería o un cañón a 9–30 m tiran una granada cada 18–30 s
     (35 % cada vez que lo piensan): brazo atrás y lanzamiento en arco, rebota, explota a los 0,8–1,6 s de caer
     (`infBlast` de 4 m, polvo, esquirlas, marca en el suelo; a un cañón le saca 25). Los que están cerca se tiran al suelo.
     Solo el anfitrión: los invitados no ven el vuelo.
   Envuelve `killInf`, `soldierThink`, `animInf`, `updateInfantry` y `clearBattle`. Va después de escuadras.js y posturas.js. */
(()=>{
  const WOUND=.35, nades=[], calls=[];
  const okKind=P=>['rifle','eng','at','sniper','hmg','mortar'].includes(P.kind);
  // ---------- cartel "¡Médico!" ----------
  let callTex=null;
  function callSprite(){ if(!callTex){ const c=document.createElement('canvas'); c.width=256; c.height=64; const x=c.getContext('2d');
      x.font='800 38px "Saira Condensed",TWIco,system-ui,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.lineWidth=7; x.strokeStyle='rgba(20,14,10,.85)';
      x.strokeText('¡Médico!',128,34); x.fillStyle='#fff0d8'; x.fillText('¡Médico!',128,34); callTex=new THREE.CanvasTexture(c); }
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:callTex,transparent:true,depthWrite:false})); s.scale.set(2.4,.6,1); return s; }
  function shout(P){ if(!camera||P.pos.distanceTo(camera.position)>140) return; const s=callSprite(); s.position.copy(P.pos).setY(P.pos.y+1.1); scene.add(s); calls.push({s,t:0}); }

  // ---------- herida ----------
  { const _ki=killInf; killInf=function(P,by,how){
      if(!P||P.dead||net.guest) return _ki.apply(this,arguments);
      if(P.wounded){ return _ki.call(this,P,P._aw?null:by,how); }                                // rematado: ya contó como baja
      const air=P.pos.y>heightAt(P.pos.x,P.pos.z)+1;
      if(isCiv(P)||!okKind(P)||P.nest||air||P.board||P.embark||(how&&how!=='shot')||Math.random()>WOUND) return _ki.apply(this,arguments);
      wound(P,by); }; }
  function wound(P,by){
    const crew=by&&by.crew&&!by.inf?by.crew:null;
    if(crew&&by.team!==P.team){ addSP(by,8,10,'Soldado herido'); if(crew.st) crew.st.inf++; if(by.isPlayer) hitMsg(`Herido: ${P.name.toLowerCase()}`,'var(--amber)'); P._aw=1; }
    const from=by&&by.pos?by.pos:P.pos, c=coverPoint(P,from);
    let cv=c&&Math.hypot(c.x-P.pos.x,c.z-P.pos.z)<7?{x:c.x,z:c.z}:null;
    if(!cv&&by&&by.pos){ const dx=P.pos.x-by.pos.x, dz=P.pos.z-by.pos.z, l=Math.hypot(dx,dz)||1; const x=P.pos.x+dx/l*rand(3,6), z=P.pos.z+dz/l*rand(3,6); if(freeInf(x,z)) cv={x,z}; }
    P.wounded={t:0,cover:cv,bleed:rand(35,70),callT:rand(1.5,3),back:null,treat:0,from:{x:from.x,z:from.z}};
    P.target=null; P.goal=null; P.cover=null; P.hold=false; P.post=null; P.fix=null; P.flankP=null;
    if(P.medicFor){ P.medicFor.medic=null; P.medicFor=null; }
    if(P.parts&&P.parts.wep){ P.parts.wep.visible=false; }
    P.name=(P.name||'Soldado')+' (herido)'; }

  function medicFor(P){ let best=null,bd=70;
    for(const Q of infantry){ if(Q===P||Q.dead||Q.wounded||Q.team!==P.team||isCiv(Q)||Q.medicFor||Q.nest||Q.board||Q.embark) continue;
      if(Q.kind!=='rifle'&&Q.kind!=='eng') continue; const d=Q.pos.distanceTo(P.pos); if(Q.target&&!Q.target.dead&&Q.kind!=='eng'&&d>30) continue;   // peleando, solo si está cerca
      if(d<bd){ bd=d; best=Q; } }
    return best; }

  function woundedThink(P,dt){ const Wd=P.wounded; Wd.t+=dt;
    if(Wd.back){ Wd.back.t+=dt; P.pose=0; walk(P,Wd.back.x,Wd.back.z,1.25,dt); if(Wd.back.t>25) P.removed=true; return; }   // vendado: se va rengueando
    if(!(Wd.treat>0)) Wd.bleed-=dt;
    if(Wd.bleed<=0){ P.pose=5; _die(P); return; }
    P.pose=5;
    if(!P.medic||P.medic.dead||P.medic.wounded||P.medic.medicFor!==P){ P.medic=null; if(Wd.t>2&&(Wd.seek=(Wd.seek||0)-dt)<=0){ Wd.seek=2; const Q=medicFor(P); if(Q){ Q.medicFor=P; P.medic=Q; } } }
    if(Wd.cover&&Wd.t>.8&&Wd.t<10){ if(walk(P,Wd.cover.x,Wd.cover.z,.65,dt)) Wd.cover=null; return; }   // se arrastra
    P.spd=0; P.heading=Math.atan2(Wd.from.x-P.pos.x,Wd.from.z-P.pos.z)+Math.PI; }
  const _die=P=>killInf(P,null,'shot');                                     // el envoltorio lo ve herido: muere sin dar otra baja

  function medicThink(Q,dt){ const P=Q.medicFor;
    if(!P||P.dead||!P.wounded||P.wounded.back){ Q.medicFor=null; return false; }
    const d=Math.hypot(P.pos.x-Q.pos.x,P.pos.z-Q.pos.z);
    if(d>1.1){ walk(Q,P.pos.x+.7,P.pos.z,3.8,dt); Q.pose=4; return true; }
    Q.pose=1; Q.heading=Math.atan2(P.pos.x-Q.pos.x,P.pos.z-Q.pos.z); Q.treating=now;
    P.wounded.treat+=dt;
    if(P.wounded.treat>7){ const dx=P.pos.x-P.wounded.from.x, dz=P.pos.z-P.wounded.from.z, l=Math.hypot(dx,dz)||1;
      P.wounded.back={x:P.pos.x+dx/l*80,z:P.pos.z+dz/l*80,t:0}; P.medic=null; Q.medicFor=null; }
    return true; }

  // ---------- granadas ----------
  const nadeGeo=new THREE.SphereGeometry(.07,8,6); nadeGeo.scale(1,1.35,1);
  const nadeMat=new THREE.MeshLambertMaterial({color:0x3a4228});
  function throwNade(P,T){ const o=P.pos.clone().setY(P.pos.y+1.6), tp=T.pos.clone(), d=Math.hypot(tp.x-o.x,tp.z-o.z);
    tp.x+=rand(-1,1)*d*.08; tp.z+=rand(-1,1)*d*.08; tp.y=heightAt(tp.x,tp.z);
    const tf=clamp(d/14,.8,1.7), v=new THREE.Vector3((tp.x-o.x)/tf,(tp.y-o.y+4.9*tf*tf)/tf,(tp.z-o.z)/tf);
    const m=new THREE.Mesh(nadeGeo,nadeMat); m.position.copy(o); scene.add(m);
    nades.push({m,p:o,v,fuse:tf+rand(.8,1.6),by:P,rest:false,warned:false,spin:new THREE.Vector3(rand(-9,9),rand(-9,9),rand(-9,9))});
    P.throwT=now; P.heading=Math.atan2(tp.x-P.pos.x,tp.z-P.pos.z); noise(o,30); }
  function nadeBoom(N){ const p=N.p.clone(); p.y=Math.max(p.y,heightAt(p.x,p.z));
    puff(p.clone().setY(p.y+.4),0xffa040,rand(2.2,3),.18,1,1,true);
    for(let i=0;i<3;i++) puff(p.clone().add(new THREE.Vector3(rand(-.6,.6),rand(.3,1.2),rand(-.6,.6))),i?0x6e6458:0x4a443c,rand(2.5,3.8),rand(2,3.2),rand(1,1.8),.7);
    debris(p,8,dirtMat,6,.9); debris(p,5,sparkMat,9,.6);
    if(typeof groundMark==='function') groundMark(p,.9);
    if(!sfx('expl',p,.42,{rate:rand(1.5,1.75)})) boom(distVol(p,.5),.5,900);
    noise(p,90); if(!net.guest){ infBlast(p,4,N.by);
      for(const t of tanks) if(!t.dead&&t.T.static&&t.team!==N.by.team&&t.pos.distanceTo(p)<3.2) damage(t,25,N.by,false); } }
  function updNades(dt){ for(let i=nades.length-1;i>=0;i--){ const N=nades[i]; N.fuse-=dt;
      if(!N.rest){ N.v.y-=9.8*dt; N.p.addScaledVector(N.v,dt); const g=heightAt(N.p.x,N.p.z)+.07;
        if(N.p.y<g){ N.p.y=g; if(Math.abs(N.v.y)>2.5){ N.v.y*=-.28; N.v.x*=.4; N.v.z*=.4; } else { N.rest=true; } }
        N.m.rotation.x+=N.spin.x*dt; N.m.rotation.z+=N.spin.z*dt; }
      if(!N.warned&&(N.rest||N.v.y<0&&N.p.y<heightAt(N.p.x,N.p.z)+1)){ N.warned=true;           // los de cerca se tiran al suelo
        for(const Q of infantry) if(!Q.dead&&!isCiv(Q)&&Q.team!==N.by.team&&Q.pos.distanceTo(N.p)<6&&Math.random()<.7){ Q.proneT=now+rand(1.8,2.6); Q.supT=now+4; } }
      N.m.position.copy(N.p);
      if(N.fuse<=0){ scene.remove(N.m); nades.splice(i,1); nadeBoom(N); } } }

  // ---------- pensar ----------
  { const _st=soldierThink; soldierThink=function(P,dt){
      if(P.wounded){ woundedThink(P,dt); return; }
      if(P.medicFor&&medicThink(P,dt)) return;
      if(P.target&&P.target.wounded) P.target=null;                                              // no se le tira a un herido:
      const WL=infantry.filter(Q=>(Q.wounded||Q.surr)&&!Q.dead);   // también los rendidos (infanteria2.js) for(const Q of WL) Q.dead=true;            // mientras elige blanco, los heridos no cuentan
      let r; try{ r=_st.apply(this,arguments); } finally{ for(const Q of WL) Q.dead=false; }
      if(!P.dead&&(P.kind==='rifle'||P.kind==='eng')&&P.target&&!P.target.dead&&now>(P.nadeT||0)){
        const T=P.target, d=T.pos.distanceTo(P.pos);
        if((T.inf||(T.T&&T.T.static))&&d>9&&d<30){ P.nadeT=now+rand(4,7); if(Math.random()<.35){ throwNade(P,T); P.nadeT=now+rand(18,30); } } }
      return r; }; }

  // ---------- animación ----------
  { const _ai=animInf; animInf=function(P,dt){
      const wnd=P.pose===5;
      if(wnd){ P.pose=2; }                                                                        // la base: cuerpo a tierra
      const r=_ai.apply(this,arguments);
      const p=P.parts; if(!p||P.dead||P.kind==='dog'||!p.hip) { if(wnd) P.pose=5; return r; }
      if(wnd){ P.pose=5; const k=Math.min(1,dt*6), moving=(P.spd||0)>.1;
        if(p.wep) p.wep.visible=false;
        P.crawl=(P.crawl||0)+dt*(moving?5:0); const s=Math.sin(P.crawl);
        P._hr=(P._hr??1.45)+((moving?1.45:-1.42)-(P._hr??1.45))*Math.min(1,dt*3); p.hip.rotation.x=P._hr;   // propio: la base tira hacia 1,45
        if(moving){ p.hip.position.y+=(.2-p.hip.position.y)*k;   // boca abajo, se arrastra
          p.armL.rotation.set(-2.5+s*.6,0,.15); p.armR.rotation.set(-2.5-s*.6,0,-.15);
          p.legL.rotation.set(-1.45+Math.max(0,s)*.7,0,.12); p.legR.rotation.set(-1.45+Math.max(0,-s)*.7,0,-.12); }
        else { p.hip.position.y+=(.16-p.hip.position.y)*k;   // boca arriba
          const t=now*1.6+P.id, call=P._callAnim>now;
          p.armR.rotation.set(-.55,0,.55); if(p.armR.userData.fore) p.armR.userData.fore.rotation.set(-1.6,0,0);    // se agarra la herida
          p.armL.rotation.set(call?-2.7+Math.sin(now*9)*.35:-.3,0,call?-.2:.25);
          p.legL.rotation.set(-.45-Math.sin(t)*.15,0,.1); p.legR.rotation.set(-.05,0,-.1);   // una rodilla levantada que se mueve
          if((P._callT=(P._callT??rand(1,3))-dt)<=0&&!(P.wounded&&P.wounded.treat>0)){ P._callT=rand(5,9); P._callAnim=now+1.4; shout(P); } }
        return r; }
      if(P.wounded&&P.wounded.back){ p.hip.rotation.z=Math.sin(P.bob)*.12; if(p.wep) p.wep.visible=false; }   // rengueando
      if(P.treating&&now-P.treating<.2){ const s=Math.sin(now*7); p.armL.rotation.set(-1.25+s*.2,0,.2); p.armR.rotation.set(-1.3-s*.2,0,-.2); }
      if(P.throwT&&now-P.throwT<.6){ const u=(now-P.throwT)/.6; p.armR.rotation.set(u<.35?-2.9:-2.9+(u-.35)/.65*2.1,0,-.1); }
      return r; }; }

  { const _ui=updateInfantry; updateInfantry=function(dt){ const r=_ui.apply(this,arguments);
      if(['play','deploy','spectate','end','paused','brief'].includes(state)){ updNades(dt);
        for(let i=calls.length-1;i>=0;i--){ const C=calls[i]; C.t+=dt; C.s.position.y+=dt*.6; C.s.material.opacity=Math.max(0,1-C.t/1.8); if(C.t>1.8){ scene.remove(C.s); C.s.material.dispose(); calls.splice(i,1); } } }
      return r; }; }
  { const _cb=clearBattle; clearBattle=function(){ nades.forEach(N=>scene.remove(N.m)); nades.length=0; calls.forEach(C=>{ scene.remove(C.s); C.s.material.dispose(); }); calls.length=0; return _cb.apply(this,arguments); }; }

  window.heridos={wound,throwNade,nades,calls};
})();
