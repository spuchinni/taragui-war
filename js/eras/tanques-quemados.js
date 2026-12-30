/* ---------- Tanques destruidos de verdad (26/12/2026, pedido de Sebastián: "estos son tanques destruidos, podríamos usarlos para algunos modelos y todos") ----------
   Antes un tanque destruido se pintaba de marrón oscuro de golpe y listo. Referencias de Sketchfab, solo para mirar: "Destroyed rusian Tank", "Destroyed Russian
   tank T-72b" (la torre corrida, apoyada en el casco), "Destroyed russian tank T-72B" y "Destroyed Russian tank. Irpin, Ukraine" (la torre dada vuelta al lado).
   Para todos los tanques, sin preparar nada en los modelos:
   1) Quemado: la pintura se va quemando de a poco (hollín, óxido, ceniza en las chapas de arriba, brasas mientras arde). Lo hace el mismo shader de siempre
      (tankDetail, `uWr` = cuánto, semilla, brasa, ceniza): no compila nada nuevo al morir. Sin fuego quedan chamuscones y se conserva la pintura.
      Las piezas con otro material (goma, vidrios, madera, insignias) pasan a una copia propia que se oscurece.
   2) Se asienta: la goma se quema y el casco baja y queda apenas ladeado. A veces pierde una oruga, que queda tendida abajo de las ruedas y por detrás.
   3) Si vuela la munición: se abre el aro de la torre (agujero, corona dentada, fierros), chapas levantadas, piezas que saltan y chatarra alrededor. La torre queda
      dada vuelta, de costado, derecha o corrida sobre el casco con el cañón en el suelo; siempre apoyada en el terreno. Qué pasa más seguido depende del modelo (`KIND`).
   Todo sale del número del tanque (igual en anfitrión e invitados salvo dónde cae la torre). `quemarTanque(t,true)` en la consola; `RESTOS=false` lo apaga. */
window.RESTOS=true;
(()=>{
  // [torre corrida sobre el casco, dada vuelta, de costado] (lo que falta para 1 = derecha) y ceniza
  const KIND={ru:[.22,.45,.15,.55], gas:[.35,.2,.15,1], cat:[.5,.15,.2,.8], oeste:[.75,0,.1,.7], otro:[.35,.25,.15,.75]};
  const CAT=/^(pan|panther|tiger|tig|tg2|kv|is2|churchill|m26|pershing)/, OESTE=/^(abr|leo|chief|cent|m60)/, GAS=/^(m4|sh_|sherman|firefly|ff_|repot|m3|m10|m36|m18|achilles|pz|stug)/, SOV=/^(t26|t28|t34|t55|t62|t70|bt|tiran|pt76|su|zsu)/;
  const kindOf=t=>{ const k=t.key||''; return KIND[SOV.test(k)?'ru':OESTE.test(k)?'oeste':CAT.test(k)?'cat':GAS.test(k)?'gas':'otro']; };
  const dark=new THREE.MeshBasicMaterial({color:0x080605}), L=[];
  const V=new THREE.Vector3(), rc=new THREE.Raycaster(), DN=new THREE.Vector3(0,-1,0);
  const mesh=(p,g,m,x,y,z)=>{ const o=new THREE.Mesh(g,m); o.position.set(x||0,y||0,z||0); o.castShadow=o.receiveShadow=true; o.userData.resto=1; p.add(o); return o; };

  // chapa doblada: tira con curva
  function sheet(w,l,bend,R){ const g=new THREE.PlaneGeometry(w,l,3,6), P=g.attributes.position; for(let i=0;i<P.count;i++){ const u=P.getY(i)/l+.5, x=P.getX(i), a=bend*u, r=l/Math.max(.05,Math.abs(bend)); P.setXYZ(i,x*(1-.12*R()*u),r*(1-Math.cos(a))+R()*.03,r*Math.sin(a)); }
    g.computeVertexNormals(); const b=g.clone(); const I=b.index.array; for(let i=0;i<I.length;i+=3){ const q=I[i]; I[i]=I[i+1]; I[i+1]=q; } const o=THREE.BufferGeometryUtils.mergeBufferGeometries([g,b]); { const N=o.attributes.normal; for(let i=N.count/2;i<N.count;i++) N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i)); } return o; }

  // materiales que no son la pintura del tanque
  function strip(S,root){ const t=S.t; root.traverse(o=>{ if(!o.isMesh||!o.material||Array.isArray(o.material)||o.isInstancedMesh||o.userData.resto||o.userData.som||o.userData.tank||o._wrS) return; const m=o.material;
      if((m.userData&&m.userData.wr)||m.isShaderMaterial||!m.color||m.visible===false||(m.isMeshBasicMaterial&&!m.map)||(t.trk&&t.trk.mats.includes(m))) return;
      let c=S.mats.get(m); if(!c){ const n=m.clone(); n.onBeforeCompile=m.onBeforeCompile; n.customProgramCacheKey=m.customProgramCacheKey; if(m.extensions) n.extensions=m.extensions; n.userData=m.userData; if(m.skinning) n.skinning=true;
        const lum=(m.color.r+m.color.g+m.color.b)/3, to=m.vertexColors?new THREE.Color(1.1,.78,.6):new THREE.Color(m.map?0x3a2c22:lum<.25?0x4c4036:0x5e402c); c={n,a:m.color.clone(),b:to}; if(n.emissive) c.e=n.emissive.clone(); S.mats.set(m,c); }
      o.material=c.n; o._wrS=1; }); }

  function init(t){ if(t._wr||!window.RESTOS) return t._wr; const R=mulberry0((t.id||1)*6151+17), K=kindOf(t), S={t,R,K,mats:new Map(),u:[],k:0,out:[],q:[],y0:t.root.position.y,sag:0};
    for(const m of [t.mat,t.mud]) if(m&&m.userData.wr) S.u.push(m.userData.wr.value);
    const c0=t._c0||new THREE.Color(1,1,1); t.mat.color.copy(c0); if(t.mud) t.mud.color.copy(t._c1||c0); if(t._skM) for(const [m,c] of t._skM) c.color.copy(m.color);
    S.seed=R()*40; for(const u of S.u) u.set(0,S.seed,0,K[3]);
    S.move=!t.T.static&&!t.drowned; S.roll=(R()-.5)*.09; S.pit=(R()-.5)*.05; S.rx=t.root.rotation.x; S.rz=t.root.rotation.z;
    S.trkP=R(); S.pose=R(); S.side=R()<.5?-1:1; strip(S,t.root); if(t.turretOff) strip(S,t.turretOff); t._wr=S; L.push(S); return S; }

  // oruga que se sale: se esconde la de un lado y quedan los eslabones tendidos
  function dropTrack(S){ const t=S.t, R=S.R, M=t.T.m; if(S.trk||!S.move) return; const B=[]; t.root.traverse(o=>{ if(o.userData.tl&&o.visible) B.push(o); }); if(!B.length) return;
    const sd=R()<.5?-1:1, mine=B.filter(b=>Math.sign(b.position.x)===sd); if(!mine.length) return; S.trk=1; const D=mine[0].userData.tl, x0=mine[0].position.x; mine.forEach(b=>b.visible=false); if(t._tl) for(const K of t._tl) if(mine.includes(K.band)) K.im.visible=false;
    let z0=1e9,z1=-1e9; for(const q of D.prof){ z0=Math.min(z0,q[0]); z1=Math.max(z1,q[0]); }
    const len=z1-z0, base=1/.42/(D.ww1?8:16), n=Math.round(len*1.75/base), im=new THREE.InstancedMesh(trkLinkGeo(D.w,base,D.th),trkLinkMat,n), m=new THREE.Matrix4(), X=new THREE.Vector3(), Y=new THREE.Vector3(), Z=new THREE.Vector3(), c=new THREE.Color();
    let x=x0, z=z1-len*.16, a=Math.PI, back=z0+len*.1, turn=sd*(.05+R()*.1)*-1; const P=[]; const h=t.heading, ch=Math.cos(h), sh=Math.sin(h);
    for(let i=0;i<n;i++){ if(z<back) a+=turn*(1+Math.sin(i*.35)*.8)*base*5; const wx=t.pos.x+x*ch+z*sh, wz=t.pos.z-x*sh+z*ch; P.push(new THREE.Vector3(wx,heightAt(wx,wz)+D.th*.9,wz)); x+=Math.sin(a)*base; z+=Math.cos(a)*base; }
    for(let i=0;i<n;i++){ const p=P[i]; Z.subVectors(P[Math.min(n-1,i+1)],P[Math.max(0,i-1)]).normalize(); X.crossVectors(V.set(0,1,0),Z).normalize(); Y.crossVectors(Z,X); m.makeBasis(X,Y,Z); m.setPosition(p); im.setMatrixAt(i,m); c.setHex(i%7<2?0x6a4a36:i%5<2?0x8a5a3a:0x4a3c32).multiplyScalar(.7+R()*.4); im.setColorAt(i,c); }
    im.frustumCulled=false; im.receiveShadow=true; im.castShadow=false; scene.add(im); S.out.push(im); }

  // techo del casco en un punto (coordenadas del casco)
  function deck(t,x,z,def){ V.set(x,0,z); t.root.localToWorld(V); rc.set(new THREE.Vector3(V.x,t.pos.y+9,V.z),DN); rc.far=12; let y=null; for(const h of rc.intersectObject(t.root,true)){ if(!h.object.visible||h.object.userData.resto||h.object.userData.tank||h.object.isInstancedMesh) continue; y=t.root.worldToLocal(h.point.clone()).y; break; }
    return y===null||y<def-.5?def:Math.min(y,def+.3); }

  // el trabajo se reparte: una tarea por cuadro (S.q); los rayos contra el casco, de a uno
  function ringAt(S,p,r){ const T=[[.8,.1],[-.8,.1],[.1,.8],[0,-.8]].map(([a,b])=>()=>{ S.ry=Math.max(S.ry,deck(S.t,p.x+a*r,p.z+b*r,p.y)); }); S.q.unshift(...T); }
  // aro de la torre abierto: agujero, corona dentada y fierros retorcidos
  function ring(S,p,r){ const t=S.t, R=S.R, g=new THREE.Group(), y=S.ry; g.position.set(p.x,y,p.z); t.root.add(g);
    const c=mesh(g,new THREE.CircleGeometry(r*.93,30),dark,0,.02,0); c.rotation.x=-Math.PI/2; c.castShadow=false;
    const H=.1, parts=[], put=(q,M)=>{ q.applyMatrix4(M); parts.push(q.index?q.toNonIndexed():q); }, M4=new THREE.Matrix4();
    put(new THREE.LatheGeometry([[r*.9,-.1],[r*.9,H*.8],[r*.95,H],[r*1.03,H],[r*1.06,H*.5],[r*1.06,-.1]].map(q=>new THREE.Vector2(q[0],q[1])),34),M4.identity());
    for(let i=0;i<44;i++){ const a=i/44*Math.PI*2; put(new THREE.BoxGeometry(.045,H*.7,.05),M4.makeRotationY(-a).setPosition(Math.cos(a)*r*.89,H*.4,Math.sin(a)*r*.89)); }
    for(let i=0;i<9;i++){ const a=R()*6.28, q=R()*r*.7, l=.25+R()*.6, e=new THREE.Euler((R()-.5)*1.7,R()*6,(R()-.5)*1.7); put(R()<.5?new THREE.BoxGeometry(.05,l,.07):new THREE.CylinderGeometry(.03,.03,l,6),M4.makeRotationFromEuler(e).setPosition(Math.cos(a)*q,l*.18,Math.sin(a)*q)); }
    mesh(g,THREE.BufferGeometryUtils.mergeBufferGeometries(parts),t.mat);
  }
  function under(S,tu,r){ let b=0; tu.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(tu.matrixWorld).invert(), Y=[]; lowest(tu,S.t.gunPivot,v=>{ const l=v.clone().applyMatrix4(inv); if(Math.hypot(l.x,l.z)<r) Y.push(l.y); });   // debajo de lo más bajo de la torre (algunas traen su propio aro o tapa)
    if(Y.length) b=Math.max(-.6,Math.min(0,Y.reduce((a,q)=>Math.min(a,q),0))); const c=mesh(tu,new THREE.CircleGeometry(r*.88,28),dark,0,b-.03,0); c.rotation.x=Math.PI/2; c.castShadow=false;
    const g=new THREE.LatheGeometry([[r*.86,.05],[r*.86,b-.09],[r*1.0,b-.09],[r*1.02,.05]].map(q=>new THREE.Vector2(q[0],q[1])),32); const o=mesh(tu,g,S.t.mat); o.material=S.t.mat; }

  // chapas levantadas del techo y chatarra en el suelo
  function wreckage(S){ const t=S.t, R=S.R, M=t.T.m, W2=(M.W||3)/2, Ln=M.L||6, eng=t.T.engF?1:-1;
    for(let i=0;i<3;i++) S.q.push(()=>{ const x=(R()-.5)*W2*1.1, z=eng*Ln*(.2+R()*.2), y=deck(t,x,z,t.hTop||1.4); const o=mesh(t.root,sheet(.45+R()*.4,.55+R()*.4,.9+R()*1.1,R),t.mat,x,y+.01,z); o.rotation.y=R()*6.28; });
    S.q.push(()=>{ const P=[]; for(let i=0;i<15;i++){ const a=R()*6.28, d=Ln*.5+R()*3.4, x=t.pos.x+Math.cos(a)*d, z=t.pos.z+Math.sin(a)*d, g=R()<.55?sheet(.2+R()*.5,.25+R()*.6,R()*1.6,R):new THREE.BoxGeometry(.06+R()*.16,.05+R()*.1,.2+R()*.7);
      const q=g.index?g.toNonIndexed():g; q.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((R()-.5)*.5,R()*6.28,(R()-.5)*.5)).setPosition(x-t.pos.x,heightAt(x,z)-t.pos.y+.06,z-t.pos.z)); P.push(q); }
    const o=mesh(scene,THREE.BufferGeometryUtils.mergeBufferGeometries(P),t.mat); o.position.copy(t.pos); S.out.push(o); });
    for(let i=0;i<9;i++) S.q.push(()=>{ try{ V.set((R()-.5)*W2*2,(t.hTop||1.4),(R()-.5)*Ln*.8); shedParts(t,t.root.localToWorld(V.clone()),true); }catch(e){} }); }

  // la torre ya en el suelo: elige la pose y la apoya
  const lowest=(o,skip,f)=>{ o.updateMatrixWorld(true); const v=new THREE.Vector3(); const walk=c=>{ if(!c.visible||c===skip||c.userData.tank) return; if(c.isMesh&&c.geometry&&c.geometry.attributes.position&&!c.isInstancedMesh){ const P=c.geometry.attributes.position, st=Math.max(1,P.count/900|0); for(let i=0;i<P.count;i+=st) f(v.fromBufferAttribute(P,i).applyMatrix4(c.matrixWorld)); } for(const k of c.children) walk(k); }; walk(o); };
  function gunDown(t,tu){ const gp=t.gunPivot; if(!gp||!t.muzzle) return; let best=0, bd=1e9; for(let i=-14;i<=14;i++){ gp.rotation.x=i*.035; tu.updateMatrixWorld(true); t.muzzle.getWorldPosition(V); const d=V.y-heightAt(V.x,V.z)-.12, c=d<0?-d*8+1:d; if(c<bd){ bd=c; best=i*.035; } } gp.rotation.x=best; tu.updateMatrixWorld(true); }
  function settle(S,tu){ const t=S.t, R=S.R, M=t.T.m, [lean,inv,sideP]=S.K, W2=(M.W||3)/2; const pose=S.lean?'lean':(p=>p<inv?'inv':p<inv+sideP?'side':'up')((S.pose-lean)/(1-lean));
    S.poseN=pose;
    if(pose==='lean'){ const s=S.side; t.root.updateMatrixWorld(true); const p=S.rp, l=new THREE.Vector3(p.x+s*W2*.62,S.ry+.14,p.z-(M.L||6)*.04); tu.position.copy(t.root.localToWorld(l)); const yaw=s*(.9+R()*.7);
      tu.quaternion.copy(t.root.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,-s*(.3+R()*.14)))).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,yaw,0))); gunDown(t,tu); return; }
    const d=Math.hypot(tu.position.x-t.pos.x,tu.position.z-t.pos.z), min=(M.L||6)*.5+(M.tl||2)*.55; if(d<min){ const a=d>.2?Math.atan2(tu.position.x-t.pos.x,tu.position.z-t.pos.z):t.heading+S.side*1.57; tu.position.x=t.pos.x+Math.sin(a)*min; tu.position.z=t.pos.z+Math.cos(a)*min; }
    const e=1.2, x=tu.position.x, z=tu.position.z, n=new THREE.Vector3(heightAt(x-e,z)-heightAt(x+e,z),2*e,heightAt(x,z-e)-heightAt(x,z+e)).normalize(), ex=(R()-.5)*.14, ez=(R()-.5)*.14;
    tu.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),n).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(ex,R()*6.28,ez))).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,pose==='inv'?Math.PI:pose==='side'?S.side*(1.75+R()*.25):0)));
    if(t.gunPivot) t.gunPivot.rotation.x=0; const D=[]; lowest(tu,t.gunPivot,v=>{ D.push(v.y-heightAt(v.x,v.z)); }); if(D.length){ D.sort((a,b)=>a-b); tu.position.y-=D[Math.min(D.length-1,D.length*.02|0)]+.05; } gunDown(t,tu); }

  // ---- enganches ----
  { const _mt=makeTank; makeTank=function(){ const t=_mt.apply(this,arguments); if(t&&t.mat){ t._c0=t.mat.color.clone(); if(t.mud) t._c1=t.mud.color.clone(); } return t; }; }
  { const _rb=rackBlow; rackBlow=function(t){ if(!window.RESTOS||!t||!t.root) return _rb.apply(this,arguments); const had=t.turretOff, tp=t.turret&&t.turret.parent===t.root?t.turret.position.clone():null; const r=_rb.apply(this,arguments);
      try{ const S=init(t); if(!S||S.blown) return r; S.blown=1; S.k=Math.max(S.k,.45); const tu=t.turretOff;
        if(tu&&!had&&tp){ const M=t.T.m, rr=Math.min(M.tw||2,(M.W||3)*.8,M.tl||3)*.43; S.rp=tp; S.ry=tp.y; S.q.push(()=>ringAt(S,tp,rr),()=>ring(S,tp,rr),()=>under(S,tu,rr)); S.lean=S.pose<S.K[0];
          const F=flying.find(f=>f.o===tu); if(F&&S.lean){ F.v.set(0,4.2,0); F.w.set(0,.5*S.side,S.side*.4); F.wr=S; F.y=tu.position.y; } }
        if(S.trkP<.7) S.q.push(()=>dropTrack(S)); if(S.move) wreckage(S); }catch(e){ console.warn('restos',e); } return r; }; }
  { const _ur=updateRack; updateRack=function(dt){ const B=flying.slice(); for(const F of B) if(F.wr&&F.v.y<0&&F.o.position.y<=F.y+.5){ flying.splice(flying.indexOf(F),1); if(!sfx('metal',F.o.position,.9,{rate:.45})) clang(distVol(F.o.position,.3)); }
      const r=_ur.apply(this,arguments); for(const F of B) if(!flying.includes(F)){ const S=L.find(s=>s.t.turretOff===F.o); if(S&&!S.set){ S.set=1; try{ while(S.lean&&S.q.length) S.q.shift()(); settle(S,F.o); }catch(e){ console.warn('restos torre',e); } } } return r; }; }
  function died(t){ try{ const S=init(t); if(!S) return; if(t.burn) t.keepT=Math.max(t.keepT||0,tanks.filter(q=>q.dead).length<10?70:45); if(!S.blown&&t.burn&&S.trkP<.22) S.q.push(()=>dropTrack(S)); }catch(e){ console.warn('restos',e); } }
  { const _d=destroy; destroy=function(t){ const was=t.dead, r=_d.apply(this,arguments); if(!was&&t.dead) died(t); return r; }; }
  { const _n=netKill; netKill=function(t){ const was=t.dead, r=_n.apply(this,arguments); if(!was&&t.dead) died(t); return r; }; }
  function apply(S){ const t=S.t, k=S.k, q=Math.min(1,k*1.15); for(const u of S.u){ u.x=k; u.z=S.heat||0; } for(const c of S.mats.values()){ c.n.color.copy(c.a).lerp(c.b,q); if(c.e) c.n.emissive.copy(c.e).multiplyScalar(1-q); }
    if(t.trk) t.trk.mats.forEach(m=>m.color.setRGB(.62-.12*k,.62-.27*k,.62-.36*k));
    if(S.move&&t.root.parent){ const s=Math.max(0,(k-.35)/.65)*(S.blown||t.burn?1:0); t.root.position.y=S.y0-.09*s; t.root.rotation.x=S.rx+S.pit*s; t.root.rotation.z=S.rz+S.roll*s; } }
  function step(dt){ for(let i=L.length-1;i>=0;i--){ const S=L[i], t=S.t; if(!t.dead||!tanks.includes(t)){ L.splice(i,1); free(S); continue; }
      if(S.q.length) try{ S.q.shift()(); }catch(e){ console.warn('restos',e); }
      const goal=t.drowned?.12:S.blown?1:t.burn?.97:.36, T=S.blown?9:t.burn?24:3; if(S.k<goal) S.k=Math.min(goal,S.k+dt/T);
      const age=t.deadT||0, f=(S.blown||t.burn)?Math.max(0,1-age/(S.blown&&!S.t.cookAt?32:44)):0; S.heat=f*(.55+.25*Math.sin(age*5+S.seed)+.2*Math.sin(age*13)); apply(S); } }
  function free(S){ for(const o of S.out){ scene.remove(o); if(o.isInstancedMesh) o.dispose(); else o.geometry.dispose(); } S.out.length=0; for(const c of S.mats.values()) c.n.dispose(); S.t._wr=null; }
  { const _r=removeTank; removeTank=function(t){ const r=_r.apply(this,arguments); const i=L.findIndex(S=>S.t===t); if(i>=0) free(L.splice(i,1)[0]); return r; }; }
  { const _u=updateArty; updateArty=function(dt){ const r=_u.apply(this,arguments); step(dt); return r; }; }
  { const _c=clearBattle; clearBattle=function(){ while(L.length) free(L.pop()); return _c.apply(this,arguments); }; }
  window.quemarTanque=(t,rack)=>{ t=t||player; if(t&&!t.dead) destroy(t,null,!!rack); };
  window.restosInfo=()=>L.map(S=>({t:S.t.key,k:+S.k.toFixed(2),torre:S.poseN||null,oruga:!!S.trk,chatarra:S.out.length}));
  window._restosL=L;
})();
