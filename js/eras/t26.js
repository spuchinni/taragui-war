/* ---------- T-26 mod. 1933 rehecho (07/12/2026, pedido de Sebastián con "T-26 (1933) Soviet light tank" de Sketchfab de referencia; por código) ----------
   Envuelve buildIW cuando M.iw.ref==='t26'. Medidas: 4,62 × 2,44 × 2,33 m (proporciones medidas en la vista de costado de la referencia).
   Tren Vickers: 8 ruedas chicas por lado en 4 pares, de a dos pares por bogie con las ballestas de cuarto de elipse curvas, 4 rodillos de
   retorno grandes, motriz de rayos con dientes adelante y tensora de rayos atrás, las dos altas; guardabarros anchos y altos que bajan en las
   puntas. Casco bajo y remachado con la trompa inclinada, caja del compartimento de combate más alta con el frente inclinado y la visera del
   conductor a la derecha, faro, cubierta del motor con rejillas y la toma de aire atrás, silenciador grande atravesado en la popa con el caño
   que sube. Torre cilíndrica remachada corrida a la izquierda con el cajón de la radio atrás, techo con escotilla, periscopio PT-1 en hongo,
   mantelete del 45 mm 20-K con la DT coaxial. */
(()=>{
  const _b=buildIW;
  buildIW=function(t,M,mat,root,lkL,lkR){ if(!(M&&M.iw&&M.iw.ref==='t26')) return _b.apply(this,arguments); return t26(t,M,mat,root,lkL,lkR); };
  const lens=new THREE.MeshStandardMaterial({color:0xd8dcd0,roughness:.15,metalness:.6,emissive:0x141410});
  const _wd=new THREE.MeshLambertMaterial({color:0x6b5236});
  const _riv=new THREE.CylinderGeometry(.018,.018,.03,5);
  // rueda de rayos (motriz o tensora): aro, rayos y cubo, colgados de wheel() para que gire con la marcha
  function spoked(root,x,y,z,r,n,mat,teeth){ const w=teeth?sprocketT(root,x,y,z,r*.92,teeth,mat):wheel(root,x,y,z,r);
    if(!teeth){ if(w.children[0]) w.children[0].visible=false; w.geometry=new THREE.CylinderGeometry(r*.15,r*.15,.2,8); }   // la tensora es calada: sin el disco negro
    const rim=new THREE.Mesh(new THREE.TorusGeometry(r*.86,r*.12,6,22),mat); rim.rotation.x=Math.PI/2; rim.scale.z=1.6; w.add(rim);
    for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, s=box(w,.07,.12,r*.8,Math.cos(a)*r*.44,0,Math.sin(a)*r*.44,mat); s.rotation.y=-a+Math.PI/2; }
    cyl(w,r*.22,r*.22,.24,0,0,0,10,mat); cyl(w,r*.1,r*.1,.28,0,0,0,6,darkMat); return w; }
  function rivRing(p,x,y,z,r,n,mat=darkMat){ for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, m=new THREE.Mesh(_riv,mat); m.position.set(x+Math.sin(a)*r,y,z+Math.cos(a)*r); m.rotation.set(Math.PI/2,a,0,'YXZ'); p.add(m); } }

  function t26(t,M,mat,root,lkL,lkR){ shTurMG.t=t;
    const I=M.iw, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.05, hb=.92, fy=1.19;
    // ---- tren de rodaje Vickers ----
    const wy=.22, wR=.19, WZ=[1.23,.85,.31,-.06,-.4,-.73,-1.11,-1.44], SZ=1.77, SY=.84, SR=.32, IZ=-1.9, IY=.78, IR=.33, RY=.98, RR=.13, RZ=[1.12,.36,-.44,-1.22];
    const prof=[[SZ,SY+SR+.03],[RZ[0],RY+RR+.03],[RZ[3],RY+RR+.03],[IZ,IY+IR+.03],[IZ-IR-.04,IY],[IZ+.1,IY-IR-.03],[WZ[7],0],[WZ[0],0],[SZ-.1,SY-SR-.03],[SZ+SR+.04,SY]];
    for(const s of [-1,1]){ const x=s*tx;
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.04);
      for(let k=0;k<20;k++){ const z=WZ[7]-.15+k*(WZ[0]-WZ[7]+.3)/19; box(root,.05,.04,.05,x,.065,z,darkMat); }      // dientes guía
      for(const z of WZ){ const w=dWheel(root,x,wy,z,wR,mat,{rim:.74}); cyl(w,wR*.3,wR*.3,.33,0,0,0,8,darkMat); }
      for(let p=0;p<4;p++){ const z0=WZ[p*2], z1=WZ[p*2+1], zm=(z0+z1)/2;                                          // balancín de cada par
        const c=box(root,.06,.12,Math.abs(z0-z1)+.08,x+s*.15,wy+.02,zm,darkMat); box(root,.05,.1,.1,x+s*.15,wy+.1,zm,mat);
        for(const z of [z0,z1]) cyl(root,.05,.05,.08,x+s*.17,wy,z,8,darkMat).rotation.z=Math.PI/2; }
      for(const b of [0,1]){ const zc=(WZ[b*4+1]+WZ[b*4+2])/2;                                                       // soporte del bogie y ballestas curvas
        rbox(root,.16,.34,.34,x+s*.08,.52,zc,mat,.03); box(root,.04,.4,.3,s*(hb+.02),.6,zc,mat);
        for(const [pa,pb] of [[WZ[b*4],WZ[b*4+1]],[WZ[b*4+2],WZ[b*4+3]]]){ const pm=(pa+pb)/2, dir=Math.sign(pm-zc);
          const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(x+s*.17,.62,zc+dir*.1),new THREE.Vector3(x+s*.19,.66,pm),new THREE.Vector3(x+s*.17,wy+.14,pm+dir*.02));
          for(let k=0;k<3;k++){ const g=new THREE.TubeGeometry(curve,10,.035-k*.006,5,false), m=new THREE.Mesh(g,k?darkMat:mat); m.position.y=-k*.035; m.scale.x=1; m.castShadow=true; root.add(m); } } }
      for(const z of RZ){ const r=dWheel(root,x,RY,z,RR,mat,{rim:.72}); cyl(r,RR*.35,RR*.35,.3,0,0,0,8,darkMat); box(root,.05,.1,.1,s*(hb+.03),RY,z,darkMat); }   // rodillos de retorno
      spoked(root,x,SY,SZ,SR,6,mat,14); { const h=cyl(root,.17,.21,.2,s*(hb+.05),SY,SZ,12,mat); h.rotation.z=Math.PI/2; }  // motriz con dientes y mando final
      spoked(root,x,IY,IZ,IR,5,mat,0); { const a=box(root,.07,.08,.36,s*(hb+.04),IY,IZ+.18,darkMat); a.rotation.x=.1; }
    }
    // ---- casco bajo remachado, trompa inclinada ----
    profMesh(root,[[1.58,deck],[zr+.12,deck],[zr,deck-.12],[zr,.46],[zr+.3,.38],[1.72,.38],[2.2,.72],[2.12,1.12]],hb*2,0,mat);
    for(const sx of [-1,1]){ rivetsRow(root,sx*(hb+.004),deck-.05,zr+.2,1.5,16); rivetsRow(root,sx*(hb+.004),.55,zr+.4,1.6,14); }
    { const a=Math.atan2(deck-1.12,2.12-1.58); for(let i=0;i<7;i++){ const u=i/6, r=new THREE.Mesh(_riv,darkMat); r.position.set(-.8+u*1.6,(1.12+deck)/2+.01,(2.12+1.58)/2+.01); r.rotation.x=a; root.add(r); }
      box(root,hb*2-.04,.03,.04,0,1.12,2.12,darkMat); for(const sx of [-1,1]){ const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.6); k.position.set(sx*.55,.62,2.17); k.rotation.y=Math.PI/2; root.add(k); } }
    // ---- guardabarros anchos y altos ----
    for(const s of [-1,1]){ const x=s*1.04, fw=.4;
      box(root,fw,.03,3.7,x,fy,-.05,mat); box(root,.02,.06,3.7,x+s*(fw/2+.01),fy-.02,-.05,mat);
      { const dz=.32, dy=fy-.9, b=box(root,fw,.03,Math.hypot(dz,dy),x,(fy+.9)/2,1.8+dz/2,mat); b.rotation.x=Math.atan2(dy,dz); }
      { const dz=.32, dy=fy-.92, b=box(root,fw,.03,Math.hypot(dz,dy),x,(fy+.92)/2,-1.9-dz/2,mat); b.rotation.x=-Math.atan2(dy,dz); }
      for(const z of [1.4,.0,-1.4]) box(root,.04,.1,.04,s*(hb+.03),fy-.06,z,darkMat); }
    rbox(root,.32,.2,.6,-1.04,fy+.11,-1.45,mat,.02); box(root,.26,.03,.03,-1.04,fy+.2,-1.45,darkMat);                         // cajón de herramientas
    { const h=cyl(root,.025,.025,1.1,1.1,fy+.05,-.9,6,_wd); h.rotation.x=Math.PI/2; box(root,.05,.04,.28,1.1,fy+.05,-1.55,darkMat); }   // pico
    // ---- caja del compartimento de combate (más alta), frente inclinado, visera del conductor a la derecha ----
    const bT=1.68, bF=.81, bR=-.77, bw=.8;
    { const ring=(z,h,y0,y1)=>[[-h,y0,z],[h,y0,z],[h,y1,z],[-h,y1,z]];
      window.fixWindingBT(window.loftBT(root,[ring(bF+.14,bw,deck-.02,deck+.04),ring(bF,bw,deck-.02,bT),ring(bR,bw,deck-.02,bT),ring(bR-.06,bw,deck-.02,bT-.06)],mat,true)); }
    for(const sx of [-1,1]) rivetsRow(root,sx*(bw+.004),bT-.05,bR+.08,bF-.05,9);
    { const a=Math.atan2(bT-deck-.04,.14), p=rbox(root,.42,.22,.06,-.4,deck+.2,bF+.07,mat,.02); p.rotation.x=-(Math.PI/2-a)*.2; box(p,.3,.04,.03,0,.03,.04,darkMat);
      box(root,.46,.04,.3,-.4,bT+.02,bF-.2,mat); }                                                                           // visera y escotilla del conductor
    { const g=new THREE.Group(); g.position.set(.45,deck+.04,1.2); root.add(g); box(g,.05,.12,.05,0,.06,0,darkMat);              // faro
      const f=cyl(g,.1,.085,.14,0,.18,.03,12,mat); f.rotation.x=Math.PI/2; cyl(g,.08,.08,.01,0,.18,.105,12,lens).rotation.x=Math.PI/2; }
    // ---- cubierta del motor: rejillas y la toma de aire atrás ----
    { box(root,1.3,.03,.8,0,deck+.015,-1.2,darkMat); for(let i=0;i<8;i++) box(root,1.2,.03,.03,0,deck+.035,-.86-i*.1,mat);
      rbox(root,1.1,.14,.55,.1,deck+.07,-1.85,mat,.03); box(root,.9,.03,.4,.1,deck+.15,-1.85,darkMat);
      for(const sx of [-1,1]) rbox(root,.3,.04,.42,sx*.6,deck+.02,-.6,mat,.012); }
    // ---- silenciador atravesado en la popa con el caño que sube ----
    { const ms=cyl(root,.17,.17,1.45,.1,deck-.12,zr-.16,14,mat); ms.rotation.z=Math.PI/2; for(const dx of [-.62,.82]) cyl(root,.18,.18,.03,dx,deck-.12,zr-.16,14,darkMat).rotation.z=Math.PI/2;
      for(const dx of [-.3,.5]) box(root,.06,.22,.18,dx,deck-.12,zr-.08,darkMat);
      const c=new THREE.CatmullRomCurve3([new THREE.Vector3(-.62,deck-.12,zr-.16),new THREE.Vector3(-.78,deck-.1,zr-.18),new THREE.Vector3(-.82,deck+.08,zr-.12),new THREE.Vector3(-.74,deck+.18,zr-.02)]);
      const e=new THREE.Mesh(new THREE.TubeGeometry(c,10,.05,6,false),darkMat); e.castShadow=true; root.add(e);
      for(const sx of [-1,1]){ const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.6); k.position.set(sx*.55,.6,zr-.03); k.rotation.y=Math.PI/2; root.add(k); } }
    // ---- torre cilíndrica remachada, corrida a la izquierda, con el cajón de la radio atrás ----
    const tur=new THREE.Group(); tur.position.set(I.tx||0,bT,M.tz); root.add(tur);
    const th=M.th, tr=M.tw/2;
    cyl(tur,tr,tr,th,0,th/2,0,28,mat); cyl(tur,tr*.97,tr*.97,.02,0,th+.01,0,28,mat); cyl(tur,tr*.92,tr*.96,.06,0,-.02,0,24,darkMat);
    for(const y of [.06,th*.52,th-.05]) rivRing(tur,0,y,0,tr+.005,30);
    for(let i=0;i<6;i++){ const a=i/6*Math.PI*2+.26; box(tur,.02,th-.06,.03,Math.sin(a)*(tr+.008),th/2,Math.cos(a)*(tr+.008),darkMat).rotation.y=a; }   // juntas de las chapas
    { const bz=-tr-.14; rbox(tur,.74,th*.55,.5,0,th*.7,bz+.08,mat,.02); for(const sx of [-1,1]) rivetsRow(tur,sx*.372,th*.62,bz-.12,bz+.25,4); }  // cajón de la radio
    // techo: escotilla, periscopio PT-1 en hongo, ventilador
    { box(tur,.52,.04,.62,-.05,th+.03,-.22,mat); box(tur,.52,.02,.02,-.05,th+.05,-.22,darkMat); for(const dx of [-.22,.12]) box(tur,.06,.04,.08,dx,th+.05,-.55,darkMat);
      cyl(tur,.07,.08,.24,.28,th+.12,.22,10,mat); const d=new THREE.Mesh(new THREE.SphereGeometry(.1,10,6,0,Math.PI*2,0,Math.PI/2),mat); d.position.set(.28,th+.24,.22); tur.add(d);
      box(tur,.08,.04,.02,.28,th+.2,.3,lens);
      cyl(tur,.09,.1,.06,-.3,th+.03,.25,10,mat); cyl(tur,.06,.06,.03,.2,th+.035,-.25,8,mat); }
    for(const a of [1.4,-1.4]){ const p=cyl(tur,.045,.045,.04,Math.sin(a)*(tr+.01),th*.4,Math.cos(a)*(tr+.01),8,darkMat); p.rotation.order='YXZ'; p.rotation.y=a; p.rotation.x=Math.PI/2; }   // troneras
    for(const a of [.75,-.75]){ const v=box(tur,.18,.035,.03,Math.sin(a)*(tr+.01),th*.62,Math.cos(a)*(tr+.01),darkMat); v.rotation.y=a; }               // ranuras de visión
    // mantelete del 45 mm 20-K con la DT coaxial
    const gy=th*.52, G=gunMount(t,tur,0,gy,tr-.02,M.gl,M.gr,mat,{shield:false});
    rbox(G.gp,.5,.34,.16,0,0,.02,mat,.05); for(const sx of [-1,1]) for(const dy of [-.12,.12]){ const r=new THREE.Mesh(_riv,darkMat); r.rotation.x=Math.PI/2; r.position.set(sx*.21,dy,.1); G.gp.add(r); }
    { const c=cyl(G.gp,.07,.075,.22,0,0,.18,10,mat); c.rotation.x=Math.PI/2; }
    { const d=cyl(G.gp,.022,.022,.3,.17,-.02,.25,6,darkMat); d.rotation.x=Math.PI/2; cyl(G.gp,.035,.035,.08,.17,-.02,.12,8,mat).rotation.x=Math.PI/2; }
    box(G.gp,.06,.06,.08,-.17,.06,.13,darkMat);
    { const m=cyl(G.barrel,.045,.045,.06,0,0,M.gl+.1,10,darkMat); m.rotation.x=Math.PI/2; }
    t.turret=tur; t.gunPivot=G.gp; t.barrel=G.barrel; t.muzzle=G.muzzle; t.coax=G.coax; t.barrelMesh=G.bm;
    collider(tur,M.tw,th,M.tw+.3,0,th/2,-.1,t,'turret');
    collider(root,W-.1,deck-.3,L,0,(deck+.3)/2,0,t,'hull');
    collider(root,bw*2,bT-deck,bF-bR,0,(deck+bT)/2,(bF+bR)/2,t,'hull');
    t.hTop=bT; t.topH=bT+th+.15; t.aimH=deck*.8; t.glL=.6;
    const tp=(x,y,z)=>(sd,T)=>{ const c=Math.cos(T.turretYaw), sn=Math.sin(T.turretYaw); return V3((I.tx||0)+x*c+z*sn,bT+y,M.tz-x*sn+z*c); };
    t.seatPos={driver:V3(-.4,deck-.35,1.1),gunner:tp(.15,th*.3,0),commander:tp(-.15,th*.4,-.15),loader:tp(-.2,th*.3,-.05),
      mg1:V3(-.4,deck-.35,1.0),mg2:V3(.4,deck-.35,1.0),engine:V3(0,deck*.55,-1.35),trans:V3(0,.7,zf-.35),
      ammo:V3(.45,deck*.5,M.tz),breech:tp(0,gy,.05)};
  }
})();
