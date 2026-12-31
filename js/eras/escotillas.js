/* ---------- Escotillas abiertas y tripulación que abandona el tanque (pedido de Sebastián, 07/12/2026) ----------
   Al destruirse un tanque sin que vuele la torre (no explotó la munición ni se hundió):
   · La escotilla del jefe queda abierta (agujero oscuro + tapa levantada sobre la bisagra) y también las de los que salen.
     Los modelos no tienen las tapas como piezas sueltas: se busca el techo con un rayo y se pone una escotilla abierta encima.
   · Según lo que se incendia salen algunos tripulantes por las escotillas:
       - sin fuego: a veces salen 1 o 2, corren a cubrirse y quedan cuerpo a tierra;
       - fuego en el motor (motor destruido): salen 1 a 3, algunos (35 %) prendidos fuego;
       - fuego en el compartimento de combate (munición o tripulación): salen 0 a 2 y casi todos (85 %) en llamas.
     Los que arden corren a los tumbos agitando los brazos, caen y siguen ardiendo; quedan carbonizados al lado del tanque.
   Todo sale del número del tanque (mulberry0): igual en el anfitrión y en los invitados. Solo se ve: no cuenta bajas ni puntos.
   Va después de danos.js (usa flameAt y el deadFate que decide si arde). */
(()=>{
  const OPEN=1.95;                                                     // tapa abierta: ~110° hacia atrás
  const holeMat=new THREE.MeshBasicMaterial({color:0x070605});
  const HOLE_G=new THREE.CylinderGeometry(1,1,1,14), LID_G=new THREE.CylinderGeometry(1,1,1,14);
  const _rc=new THREE.Raycaster(), _down=new THREE.Vector3(0,-1,0), _Y=new THREE.Vector3(0,1,0);
  const visibleChain=o=>{ for(let x=o;x;x=x.parent) if(!x.visible) return false; return true; };
  const inside=(o,g)=>{ for(let x=o;x;x=x.parent) if(x===g) return true; return false; };
  const crewish=o=>o.userData&&(o.userData.crewFig||o.userData.decal);

  // Techo bajo el punto local (x,z) de "obj" (la torre o el casco): punto y normal en coordenadas de obj, o null.
  function roofAt(t,obj,x,z,skip){
    obj.updateMatrixWorld(true);
    const o=obj.localToWorld(new THREE.Vector3(x,0,z)); o.y=t.pos.y+12;
    _rc.set(o,_down); _rc.far=14;
    const hits=_rc.intersectObject(obj,true).filter(h=>h.object.isMesh&&!h.object.isInstancedMesh&&visibleChain(h.object)&&!crewish(h.object)&&!(skip&&inside(h.object,skip))&&h.face);
    for(const h of hits){ const n=h.face.normal.clone().transformDirection(h.object.matrixWorld); if(n.y<.55) continue;
      if(h.point.y<t.pos.y+.6) return null;                            // llegó al piso: no hay techo ahí (torre abierta)
      const inv=new THREE.Matrix4().copy(obj.matrixWorld).invert();
      return {p:h.point.clone().applyMatrix4(inv),n:n.transformDirection(inv).normalize()}; }
    return null; }

  // Escotilla abierta: agujero oscuro al ras y tapa con la bisagra atrás, levantada
  function openHatch(t,obj,R,r){
    const g=new THREE.Group(); g.position.copy(R.p).addScaledVector(R.n,.012); g.quaternion.setFromUnitVectors(_Y,R.n);
    const hole=new THREE.Mesh(HOLE_G,holeMat); hole.scale.set(r,.03,r); g.add(hole);
    const ring=new THREE.Mesh(HOLE_G,t.mat); ring.scale.set(r*1.12,.05,r*1.12); ring.position.y=-.012; g.add(ring);   // aro alrededor
    const hinge=new THREE.Group(); hinge.position.set(0,.03,-r); g.add(hinge);
    const lid=new THREE.Mesh(LID_G,t.mat); lid.scale.set(r*1.04,.055,r*1.04); lid.position.set(0,.03,r); lid.castShadow=true; hinge.add(lid);
    hinge.rotation.x=-OPEN*rand(.85,1);
    obj.add(g); (t._hatches||(t._hatches=[])).push(g); return g; }

  // Lugares de salida: jefe (torre, atrás a la izquierda), conductor (casco, adelante), cargador (torre, a la derecha)
  // devuelve las tres búsquedas sin hacerlas: cada una es un rayo contra todo el tanque y las tres juntas frenaban el cuadro al destruirlo; se hace una por cuadro (31/12/2026)
  function exits(t){
    const M=t.T.m, W=M.W||3, L=M.L||6, tw=M.tw||W*.8, tl=M.tl||L*.45, out=[];
    const openTop=t.crewFig&&t.crewFig.some(c=>c.seat==='gunner');     // torre abierta (openCrew): se salta por el costado
    const tur=t.turret&&!t.turretOff&&!openTop?t.turret:null;
    const add=(seat,obj,x,z,r)=>{ let R=roofAt(t,obj,x,z,obj===t.root?t.turret:null);
      if(!R&&obj!==t.root){ const w=obj.localToWorld(new THREE.Vector3(x,0,z)), l=t.root.worldToLocal(w);   // "torre" sin techo (casamatas, 1ª Guerra): el techo del casco
        obj=t.root; R=roofAt(t,obj,l.x,l.z,t.turret); }
      return {seat,obj,R,r}; }, ad=(...a)=>out.push(()=>add(...a));
    if(tur){ ad('commander',tur,-tw*.2,-tl*.18,.3); ad('driver',t.root,-W*.24,L*.3,.25); ad('loader',tur,tw*.22,-tl*.08,.28); }
    else { ad('commander',t.root,-W*.2,-L*.08,.3); ad('driver',t.root,-W*.24,L*.3,.25); ad('loader',t.root,W*.2,-L*.12,.28); }
    return out; }

  /* ---- tripulantes que salen ---- */
  const bail=[], cola=[];
  function charOf(P){ const mats=[]; P.g.traverse(m=>{ if(m.isMesh&&m.material&&!Array.isArray(m.material)){ m.material=m.material.clone(); if(m.material.color) mats.push({m:m.material,c0:m.material.color.clone()}); } }); return mats; }
  function spawnBail(t,E,burning,R,delay,i){
    let P; try{ P=personMesh({kind:'crew',team:t.team,nat:(t.crew&&t.crew.nation)||t.T.nation}); }catch(e){ return; }
    if(!P||!P.g||!P.parts||!P.parts.hip) return;
    if(P.parts.wep) P.parts.wep.visible=false; P.g.visible=false; P.g.traverse(m=>{ if(m.isMesh) m.castShadow=true; }); scene.add(P.g);
    const side=(E.R?E.R.p.x:(i===2?1:-1))>=0?1:-1;
    bail.push({t,E,P,burning,ph:-1,T:-delay,bob:R()*6,wob:R()*6,runT:burning?2.2+R()*2.8:0,runD:16+R()*12,fireT:burning?7+R()*6:0,side,
      mats:burning?charOf(P):null,flT:0,dir:(R()-.5)*1.2,ran:0}); }

  function hatchWorld(B){ const E=B.E;
    if(E.h){ E.h.updateMatrixWorld(true); return E.h.getWorldPosition(new THREE.Vector3()); }
    const t=B.t, M=t.T.m, s=B.side;                                    // torre abierta: sale por arriba del costado
    return t.root.localToWorld(new THREE.Vector3(s*(M.W||3)*.3,(t.hTop||M.H||1.6)+.2,-(M.L||6)*.05)); }

  function updBail(dt){
    if(cola.length) try{ cola.shift()(); }catch(e){ console.warn('escotillas',e); }
    for(let i=bail.length-1;i>=0;i--){ const B=bail[i], t=B.t, P=B.P, p=P.parts;
      if(!tanks.includes(t)||!t.root.parent){ scene.remove(P.g); if(B.mats) B.mats.forEach(x=>x.m.dispose()); bail.splice(i,1); continue; }
      B.T+=dt; if(B.T<0) continue;
      if(B.ph===-1){ B.ph=0; B.T=0; B.h0=hatchWorld(B); P.g.visible=true;
        const fwd=new THREE.Vector3(Math.sin(t.heading),0,Math.cos(t.heading)), right=new THREE.Vector3(fwd.z,0,-fwd.x), M=t.T.m;
        const rel=B.h0.clone().sub(t.pos), along=clamp(rel.dot(fwd),-(M.L||6)*.4,(M.L||6)*.4);
        B.land=t.pos.clone().addScaledVector(fwd,along).addScaledVector(right,B.side*((M.W||3)/2+1.3+Math.random()*.6)); B.land.y=heightAt(B.land.x,B.land.z);
        P.g.rotation.y=Math.atan2(B.land.x-B.h0.x,B.land.z-B.h0.z); }
      const g=P.g;
      if(B.ph===0){ // sale por la escotilla: asoma el torso con los brazos arriba
        const k=clamp(B.T/.85,0,1); g.position.copy(B.h0); g.position.y+=-1.15+k*1.1; p.armL.rotation.x=p.armR.rotation.x=-2.5+k*1.2;
        if(k>=1){ B.ph=1; B.T=0; } }
      else if(B.ph===1){ // salta al suelo al costado del tanque
        const k=clamp(B.T/.7,0,1), a=B.h0, b=B.land; g.position.set(a.x+(b.x-a.x)*k,a.y-.05+(b.y-a.y+.05)*k+1.1*Math.sin(Math.PI*k),a.z+(b.z-a.z)*k);
        p.legL.rotation.x=-.6*Math.sin(Math.PI*k); p.legR.rotation.x=.3*Math.sin(Math.PI*k); if(p.knee) p.shinL.rotation.x=p.shinR.rotation.x=.9*Math.sin(Math.PI*k);
        if(k>=1){ B.ph=2; B.T=0; const away=new THREE.Vector3().subVectors(b,t.pos); B.head=Math.atan2(away.x,away.z)+B.dir; } }
      else if(B.ph===2){ // corre: los que arden a los tumbos y agitando los brazos
        const spd=B.burning?4.2:5.6; if(B.burning){ B.wob+=dt*3.1; B.head+=Math.sin(B.wob)*1.6*dt; }
        g.position.x+=Math.sin(B.head)*spd*dt; g.position.z+=Math.cos(B.head)*spd*dt; g.position.y=heightAt(g.position.x,g.position.z); g.rotation.y=B.head; B.ran+=spd*dt;
        B.bob+=dt*(1.5+spd*2.2); const sw=Math.sin(B.bob)*.9; p.legL.rotation.x=sw; p.legR.rotation.x=-sw; p.hip.rotation.x=.25; if(window.PIERNAS) PIERNAS(p,'anda',spd,B.bob);
        if(B.burning){ p.armL.rotation.x=-2.3+Math.sin(B.bob*1.3)*.9; p.armR.rotation.x=-2.1+Math.cos(B.bob*1.1)*.9; } else { p.armL.rotation.x=-sw*.9; p.armR.rotation.x=sw*.9; }
        if(B.burning?B.T>=B.runT:B.ran>=B.runD){ B.ph=3; B.T=0; } }
      else if(B.ph===3){ // el que arde cae de cara; el que no, se tira cuerpo a tierra
        const k=clamp(B.T/(B.burning?.9:.5),0,1);
        if(B.burning){ g.rotation.x=k*1.48; g.position.y=heightAt(g.position.x,g.position.z)+.12*k; p.legL.rotation.x*=.9; p.legR.rotation.x*=.9; p.armL.rotation.x=-2.6*k; p.armR.rotation.x=-1.8*k; }
        else { p.hip.position.y+=(.2-p.hip.position.y)*Math.min(1,dt*10); p.hip.rotation.x+=(1.45-p.hip.rotation.x)*Math.min(1,dt*10); p.legL.rotation.x=p.legR.rotation.x=p.knee?.05:-1.45; if(p.knee){ p.shinL.rotation.x=p.shinR.rotation.x=0; p.footL.rotation.x=p.footR.rotation.x=1; } p.armL.rotation.x=p.armR.rotation.x=-2.4; }
        if(k>=1) B.ph=4; }
      // fuego en el cuerpo y carbonizado de a poco
      if(B.burning&&B.ph>=1){ B.fireT-=dt; const lying=B.ph>=3, f=clamp(B.fireT/6,0,1);
        if(B.fireT>0){ B.flT-=dt; if(B.flT<=0){ B.flT=lying?.16:.09; const c=g.position.clone(); c.y+=lying?.25:1.1;
            if(lying){ c.x+=Math.sin(B.head)*.5; c.z+=Math.cos(B.head)*.5; }
            flameAt(c,lying?.4+.35*f:.85); if(!lying){ c.y+=.55; flameAt(c,.6); }             // torso y cabeza
            if(Math.random()<.3) puff(c.clone().setY(c.y+1),0x1c1915,rand(1,1.6),rand(1.6,2.4),1.4,.55); } }
        else if(B.ph>=4&&B.fireT>-10&&Math.random()<dt*1.5) puff(g.position.clone().setY(g.position.y+.4),0x2a2622,rand(.8,1.2),rand(2,3),1,.4);   // queda humeando
        if(B.mats){ const c=clamp(1-B.fireT/10,0,1)*.88, gl=B.fireT>0?(.16+.1*Math.sin(now*23+B.wob))*clamp(B.fireT/3,0,1):0;   // resplandor del fuego en el cuerpo
          for(const x of B.mats){ x.m.color.copy(x.c0).lerp(_charC,c); if(x.m.emissive) x.m.emissive.setRGB(gl,gl*.36,gl*.06); } } }
    } }
  const _charC=new THREE.Color(0x15110e);

  /* ---- al destruirse ---- */
  function abandon(t,rack){
    if(t._bailDone||rack||t.drowned||t.cooked||t.turretOff||t.T.static||t.T.support||!t.root) return; t._bailDone=1;
    const R=mulberry0((t.id||1)*104729+17), N=Math.max(1,(t.crewM&&t.crewM.length)||t.T.crew||4);
    const engine=t.mod&&t.mod.engine<=0, onFire=t.fireT>0, burns=!!t.burn||onFire;
    let n, pBurn;
    if(!burns){ n=R()<.6?1+(R()*2|0):0; pBurn=0; }                   // sin fuego: a veces se salvan 1 o 2
    else if(engine&&!onFire){ n=1+(R()*3|0); pBurn=.35; }              // fuego en el motor: la tripulación tiene tiempo de salir
    else if(engine){ n=1+(R()*2|0); pBurn=.5; }
    else { n=R()*3|0; pBurn=.85; }                                     // fuego en el compartimento de combate: salen pocos y en llamas
    n=Math.min(n,N,3);
    exits(t).forEach((f,i)=>{ if(i&&i>=n) return; const q=R()<pBurn, d=.6+i*(1+R()*1.2)+R()*1.2; cola.push(()=>{ if(!t.root.parent) return; const e=f(); if(e.R) e.h=openHatch(t,e.obj,e.R,e.r); if(i<n) spawnBail(t,e,q,R,d,i); }); });   // la del jefe siempre queda abierta
  }
  { const _d=destroy; destroy=function(t,by,rack){ const was=t.dead; _d.apply(this,arguments); if(!was&&t.dead) try{ abandon(t,rack); }catch(e){ console.warn('escotillas',e); } }; }
  { const _nk=netKill; netKill=function(t,rack){ const was=t.dead; _nk.apply(this,arguments); if(!was&&t.dead) try{ abandon(t,rack); }catch(e){ console.warn('escotillas',e); } }; }
  { const _ua=updateArty; updateArty=function(dt){ _ua(dt); updBail(dt); }; }
  { const _cb=clearBattle; clearBattle=function(){ for(const B of bail){ scene.remove(B.P.g); if(B.mats) B.mats.forEach(x=>x.m.dispose()); } bail.length=0; cola.length=0; return _cb.apply(this,arguments); }; }
  window.escotillas={bail,abandon,openHatch};                                   // para mirar desde la consola
})();
