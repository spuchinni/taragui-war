/* vehiculos-solidos.js — vehículos quietos de los mapas que el tanque atravesaba (11/12/2026, pedido de Sebastián: "hay vehículos que el
   tanque los traspasa sin hacer daño; todo lo que tenga volumen se debe poder destruir o chocar o me tiene que detener el tanque en seco
   dependiendo de qué sea").
   Los vehículos armados a mano en los mapas (predio de ADA: Strada, autoelevador, Falcon, motos, chasis y acoplado, mixer, acoplados de
   Hiper Gas; obra vial de la Ruta 12: motoniveladora, rodillo, excavadora, pala y volcador) se registran con `solidVeh(g,{mass,name})`:
   - caja de choque orientada que sigue al grupo (también a los que se mueven);
   - livianos (≤ 3 t: autos, motos, autoelevador): el tanque se les sube y los aplasta de a poco (se achatan y se ladean, vidrios afuera);
   - medianos y pesados: frenan al tanque; si el tanque pesa mucho más (más del doble) los corre despacio; un choque fuerte los abolla y les
     saca vida;
   - reciben tiros (caja invisible en `civHits` con `userData.wplane`): balas, perforante y explosivo les sacan vida; destruidos quedan
     quemados y oscuros, arden un rato y siguen siendo un obstáculo.
   Solo efectos y choque: el anfitrión y los invitados hacen lo mismo con lo que ven. `solidosInfo()` en la consola. */
(()=>{
  if(typeof THREE==='undefined') return;
  const SV=[];
  const _b=new THREE.Box3(), _v=new THREE.Vector3(), _q=new THREE.Quaternion(), _e=new THREE.Euler();
  const hitMat=new THREE.MeshBasicMaterial({visible:false});
  const sootC=new THREE.Color(0x1d1a17), rustC=new THREE.Color(0x4a3426);
  function inScene(o){ for(let p=o;p;p=p.parent) if(p===scene) return true; return false; }
  // caja del grupo en sus propias coordenadas (sin el giro ni la posición del padre)
  function localBox(g){ const par=g.parent, pp=g.position.clone(), q=g.quaternion.clone(), sc=g.scale.clone(); if(par) par.remove(g);
    g.position.set(0,0,0); g.quaternion.identity(); g.scale.set(1,1,1); g.updateMatrixWorld(true); _b.makeEmpty();
    g.traverse(o=>{ if(o.isMesh&&o.geometry&&!o.userData.svHit){ o.geometry.computeBoundingBox&&!o.geometry.boundingBox&&o.geometry.computeBoundingBox(); if(o.geometry.boundingBox){ const bb=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); _b.union(bb); } } });
    const L={cx:(_b.min.x+_b.max.x)/2,cy:(_b.min.y+_b.max.y)/2,cz:(_b.min.z+_b.max.z)/2,hw:(_b.max.x-_b.min.x)/2,hh:(_b.max.y-_b.min.y)/2,hd:(_b.max.z-_b.min.z)/2};
    g.position.copy(pp); g.quaternion.copy(q); g.scale.copy(sc); if(par) par.add(g); g.updateMatrixWorld(true); return L; }
  function solidVeh(g,o){ o=o||{}; try{ const L=localBox(g); if(!(L.hw>.2&&L.hd>.2)) return null;
      const vol=L.hw*2*L.hd*2*L.hh*2, mass=o.mass||Math.max(.3,vol*.12), hp=o.hp||Math.round(25+mass*9);
      const E={g,L,mass,hp,hp0:hp,dead:false,crush:0,name:o.name||'vehículo',sv:1,fireT:0};
      const hit=new THREE.Mesh(new THREE.BoxGeometry(L.hw*2,L.hh*2,L.hd*2),hitMat); hit.position.set(L.cx,L.cy,L.cz); hit.userData.svHit=1; hit.userData.wplane=E; g.add(hit); E.hit=hit;
      SV.push(E); return E; }catch(e){ console.warn('solidVeh',e); return null; } }
  window.solidVeh=solidVeh;
  // caja en el mundo (centro, giro)
  function wbox(E){ const g=E.g, L=E.L; g.updateMatrixWorld(true); g.getWorldQuaternion(_q); _e.setFromQuaternion(_q,'YXZ'); _v.set(L.cx,L.cy,L.cz).applyMatrix4(g.matrixWorld);
    const h=_e.y, sc=g.getWorldScale(new THREE.Vector3()); return {cx:_v.x,cz:_v.z,c:Math.cos(h),s:Math.sin(h),hw:L.hw*sc.x,hd:L.hd*sc.z,y:_v.y}; }
  // corre el grupo en el mundo (dx,dz) aunque cuelgue de un padre girado
  function shove(E,dx,dz){ const g=E.g; g.getWorldPosition(_v); _v.x+=dx; _v.z+=dz; if(g.parent){ g.parent.updateMatrixWorld(true); g.parent.worldToLocal(_v); } g.position.x=_v.x; g.position.z=_v.z; }
  // ---- daño ----
  function mats(E){ if(E.mm) return E.mm; E.mm=[]; E.g.traverse(o=>{ if(!o.isMesh||o.userData.svHit||!o.material) return; const arr=Array.isArray(o.material);
      const ms=(arr?o.material:[o.material]).map(m=>{ const c=m.clone(); if(c.color) E.mm.push({m:c,c0:c.color.clone()}); return c; }); o.material=arr?ms:ms[0]; }); return E.mm; }
  function burnLook(E,k){ for(const x of mats(E)){ if(!x.m.color) continue; x.m.color.copy(x.c0).lerp(Math.random()<.5?sootC:rustC,k); if(x.m.map&&k>.5) x.m.color.multiplyScalar(.6); } }
  function damage(E,dmg,by,p,kind){ if(!p){ const b=wbox(E); p=new THREE.Vector3(b.cx,b.y,b.cz); }
    debris(p,kind==='mg'?2:5,typeof sparkMat!=='undefined'?sparkMat:hitMat,kind==='mg'?2:3,kind==='mg'?.4:.7);
    if(E.dead) return; E.hp-=dmg; if(E.hp<=0) kill(E,kind!=='mg'); }
  function kill(E,big){ E.dead=true; E.g.userData.svDead=1; E.fireT=big||Math.random()<.4?45+Math.random()*30:0; burnLook(E,big?.75:.45);
    const b=wbox(E), p=new THREE.Vector3(b.cx,b.y,b.cz);
    if(big){ for(let i=0;i<6;i++) puff(p.clone().add(_v.set(rand(-1.5,1.5),rand(0,1.5),rand(-1.5,1.5))),Math.random()<.5?0xff7a1a:0xffc04a,rand(2.5,4)*Math.min(2,.6+E.L.hd*.25),.7,2.5,1,true);
      if(typeof sfx==='function') sfx('expl',p,.7,{rate:1.15}); }
    debris(p,10,new THREE.MeshLambertMaterial({color:0x2a2622}),4,.6);
    if(E.mass<=3){ E.g.rotation.z+=(Math.random()-.5)*.25; } }
  // refuerzos.js: wplaneHit(P,dmg,by) → para los vehículos quietos, su propio daño
  if(typeof wplaneHit==='function'){ const _wh=wplaneHit; wplaneHit=function(P,dmg,by){ if(P&&P.sv){ damage(P,dmg*(dmg<=3?1:dmg>=60?1.2:1),by,null,dmg<=3?'mg':'shell'); return; } return _wh.apply(this,arguments); }; }
  // explosiones cerca (artillería, bombas, explosivos que caen al lado)
  if(typeof blast==='function'){ const _bl=blast; blast=function(p,k){ const r=_bl.apply(this,arguments); try{ if(p&&SV.length){ const R=6+(k||.3)*14;
        for(const E of SV){ if(E.dead||!E.g.parent) continue; const b=wbox(E), d=Math.hypot(b.cx-p.x,b.cz-p.z); if(d<R+E.L.hd) damage(E,(1-d/(R+E.L.hd))*90*(k||.3)*3,null,null,'shell'); } } }catch(e){} return r; }; }
  // ---- choque con los tanques ----
  function tankHit(t,E,dt){ const p=t.pos, fx=Math.sin(t.heading), fz=Math.cos(t.heading), dir=Math.sign(t.speed)||0, cr=t.cr||1.6, co=t.co||2, B=wbox(E);
    if(Math.hypot(B.cx-p.x,B.cz-p.z)>Math.max(B.hd,B.hw)+co+cr+.5) return;
    const mt=typeof tankMass==='function'?tankMass(t.T):35, v=Math.abs(t.speed||0);
    for(const k of [1,-1]){ const cx=p.x+fx*co*k, cz=p.z+fz*co*k, push=obPush(cx,cz,cr,{ob:B}); if(!push) continue;
      const n=Math.hypot(push.x,push.z)||1, into=-(fx*push.x+fz*push.z)/n*dir;
      // liviano: el tanque se le sube y lo aplasta de a poco
      if(E.mass<=3&&mt>8){ if(v<.4) { p.x+=push.x*.5; p.z+=push.z*.5; continue; }
        if(!E.dead) kill(E,false); const was=E.crush; E.crush=Math.min(1,E.crush+v*dt*.35); const g=E.g, sy=1-.62*E.crush; g.scale.y=sy;
        if(was<.05&&E.crush>=.05){ debris(new THREE.Vector3(B.cx,B.y,B.cz),12,new THREE.MeshLambertMaterial({color:0xc9dde6}),2.5,.3); if(typeof sfx==='function') sfx('metal',new THREE.Vector3(B.cx,B.y,B.cz),.6,{rate:.5}); }
        t.speed*=1-Math.min(.3,dt*1.2); return; }
      // mediano o pesado: frena; si el tanque pesa más del doble lo corre despacio
      const ratio=E.mass/mt;
      if(into>.2&&ratio<.5&&v>.8){ shove(E,-push.x*(1-ratio),-push.z*(1-ratio)); p.x+=push.x*ratio; p.z+=push.z*ratio; t.speed*=1-Math.min(.6,ratio*dt*6);   // el choque se resuelve entero (antes el tanque solo retrocedía la mitad y se iba metiendo hasta atravesarlo)
        E.g.userData.svDead=1; if(!E._rk){ E._rk=1; damage(E,E.hp0*.3,t,null,'shell'); } continue; }
      p.x+=push.x; p.z+=push.z;
      if(into>0){ const hard=v>2.5&&(!E._bump||now-E._bump>1.2); t.speed*=hard?.15:1-Math.min(.95,into*dt*12);
        if(hard){ E._bump=now; damage(E,mt*v*.15,t,null,'shell'); if(typeof sfx==='function') sfx('metal',new THREE.Vector3(B.cx,B.y,B.cz),.9,{rate:.4}); if(t.isPlayer) try{ shake=Math.max(shake,.6); }catch(e){} } } } }
  if(typeof crushCars==='function'){ const _cc=crushCars; crushCars=function(t){ const r=_cc.apply(this,arguments);
      try{ if(t&&t.pos&&!t.dead){ const dt=Math.min(.1,now-(t._svT||now)); t._svT=now; for(const E of SV) if(E.g.parent) tankHit(t,E,dt); } }catch(e){ if(!window._svErr){ window._svErr=1; console.warn('solidos',e); } }
      return r; }; }
  // ---- cada cuadro: limpiar los de mapas viejos, tener las cajas de tiro en civHits, fuego de los destruidos ----
  if(typeof updateTraffic==='function'){ const _ut=updateTraffic; updateTraffic=function(dt){ const r=_ut.apply(this,arguments);
      try{ for(let i=SV.length-1;i>=0;i--){ const E=SV[i]; if(!inScene(E.g)){ const j=civHits.indexOf(E.hit); if(j>=0) civHits.splice(j,1); SV.splice(i,1); continue; }
          if(!civHits.includes(E.hit)) civHits.push(E.hit);
          if(E.fireT>0){ E.fireT-=dt; const b=wbox(E); if(camera&&camera.position.distanceTo(_v.set(b.cx,b.y,b.cz))<300){
              if(typeof flameAt==='function'&&Math.random()<dt*14) flameAt(new THREE.Vector3(b.cx+rand(-b.hw,b.hw)*.6,b.y+E.L.hh*.4,b.cz+rand(-b.hd,b.hd)*.6),.6+Math.min(1,E.L.hd*.15));
              if(Math.random()<dt*3) puff(new THREE.Vector3(b.cx,b.y+E.L.hh+.5,b.cz),0x1b1917,rand(2.5,4),rand(4,6),3,.5); } } } }catch(e){}
      return r; }; }
  window.SOLIDOS=SV;
  window.solidosInfo=()=>SV.map(E=>({n:E.name,t:+E.mass.toFixed(1),hp:Math.round(E.hp),dead:E.dead,crush:+E.crush.toFixed(2)}));
})();
