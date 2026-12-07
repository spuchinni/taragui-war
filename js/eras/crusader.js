/* ---------- Crusader Mk III rehecho (07/12/2026, pedido de Sebastián con "Crusader Mk III (War Thunder)" de KojfDiscord en Sketchfab de
   referencia, CC BY; por código) ----------
   Envuelve buildW2 cuando M.w2.ref==='crusader'. Medidas: 5,97 × 2,77 × 2,24 m (proporciones medidas en la vista de costado de la referencia).
   Christie de 5 ruedas grandes con agujeros (sin rodillos de retorno: la oruga apoya arriba), tensora adelante y motriz atrás, las dos altas;
   costados dobles con la chapa de afuera tapando la mitad de arriba de las ruedas, remachada, y el techo de la oruga; casco largo y bajo
   con trompa, glacis corto, cabina del conductor a la derecha y caja blindada a la izquierda (donde estaba la torrecita del Mk I), cubierta
   del motor con rejillas y cajones, popa inclinada con la caja de persianas, tanque de combustible desechable atrás a la izquierda. Torre baja
   de chapas inclinadas, mantelete ancho y plano del 6 libras con la Besa, escotilla, periscopios y antena. */
(()=>{
  const _b=buildW2;
  buildW2=function(t,M,mat,root,lkL,lkR){ if(!(M&&M.w2&&M.w2.ref==='crusader')) return _b.apply(this,arguments); return crusader(t,M,mat,root,lkL,lkR); };
  const lens=new THREE.MeshStandardMaterial({color:0xd8dcd0,roughness:.15,metalness:.6,emissive:0x141410});
  const ring=(z,h,y0,y1)=>[[-h,y0,z],[h,y0,z],[h,y1,z],[-h,y1,z]];

  function crusader(t,M,mat,root,lkL,lkR){ shTurMG.t=t;
    const loft=window.loftBT, fixW=window.fixWindingBT;
    const I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.08, hb=.88, sk=W/2-.03, fy=1.2;
    // ---- Christie de 5 ruedas grandes ----
    const wy=.42, wR=.4, WZ=[1.97,1.17,.37,-.43,-1.23], IZ=2.6, IY=.58, IR=.3, SZ=-2.25, SY=.6, SR=.3;
    const prof=[[IZ,IY+IR+.04],[WZ[0],wy+wR+.05],[WZ[4],wy+wR+.05],[SZ,SY+SR+.04],[SZ-SR-.04,SY],[SZ+.12,SY-SR-.02],[WZ[4],0],[WZ[0],0],[IZ-.12,IY-IR-.02],[IZ+IR+.04,IY]];
    for(const s of [-1,1]){ const x=s*tx;
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.05);
      for(let k=0;k<20;k++){ const z=WZ[4]-.3+k*(WZ[0]-WZ[4]+.6)/19; box(root,.06,.05,.06,x,.08,z,darkMat); }                // dientes guía
      for(const z of WZ){ const w=dWheel(root,x,wy,z,wR,mat,{rim:.84,holes:8}); cyl(w,wR*.62,wR*.66,.33,0,0,0,16,mat); cyl(w,wR*.22,wR*.22,.37,0,0,0,10,mat); cyl(w,wR*.1,wR*.1,.4,0,0,0,6,darkMat);
        const a=box(root,.08,.1,.5,s*(hb+.06),wy+.2,z-.22,darkMat); a.rotation.x=-.45; }                                       // brazos Christie
      { const w=dWheel(root,x,IY,IZ,IR,mat,{rim:.8,holes:6}); cyl(w,IR*.3,IR*.3,.34,0,0,0,10,mat); }
      sprocketT(root,x,SY,SZ,SR,14,mat);
    }
    // ---- casco bajo y trompa ----
    profMesh(root,[[2.6,fy],[zr+.15,fy],[zr,fy-.12],[zr,.48],[zr+.35,.4],[2.5,.4],[2.98,.72],[2.95,.98]],hb*2,0,mat);
    // ---- casco alto ----
    const zA=2.95, yA=1.05, zG=2.25, zR=-2.2, zE=zr+.04, yE=1.28;
    fixW(loft(root,[ring(zA,.85,fy-.2,yA),ring(zG,.96,fy-.02,deck),ring(zR,.96,fy-.02,deck),ring(zE,.96,fy-.02,yE)],mat,true));
    for(const sx of [-1,1]) rivetsRow(root,sx*.964,deck-.06,zR,zG-.05,16);
    // costados dobles: chapa de afuera sobre la mitad de arriba de las ruedas, techo de la oruga
    for(const s of [-1,1]){ const x=s*sk;
      const sp=profMesh(root,[[2.55,fy],[-2.45,fy],[-2.62,1.0],[-2.5,.82],[2.45,.82],[2.68,1.0]],.05,x,mat); sp.userData.stand=1;
      for(let i=0;i<18;i++){ const r=cyl(root,.02,.02,.03,x+s*.03,fy-.05,2.35-i*4.7/17,5,darkMat); r.rotation.z=Math.PI/2; r.userData.stand=1; }
      for(let i=0;i<18;i++){ const r=cyl(root,.02,.02,.03,x+s*.03,.88,2.35-i*4.7/17,5,darkMat); r.rotation.z=Math.PI/2; r.userData.stand=1; }
      for(const z of [1.55,.77,-.03,-.83,-1.63]){ const j=box(root,.02,.36,.03,x+s*.03,1.01,z,darkMat); j.userData.stand=1; }   // juntas de las chapas
      box(root,sk-.96+.03,.04,5.0,s*(.96+sk)/2,fy,.05,mat);
      { const g=box(root,sk-.96+.03,.04,.4,s*(.96+sk)/2,fy-.1,2.72,mat); g.rotation.x=.5; }
      { const g=box(root,sk-.96+.03,.04,.36,s*(.96+sk)/2,fy-.1,-2.62,mat); g.rotation.x=-.5; } }
    // cabina del conductor a la derecha y caja blindada a la izquierda
    { const cz=2.0; rbox(root,.62,.3,.6,-.42,deck+.12,cz,mat,.04); { const v=box(root,.36,.05,.03,-.42,deck+.18,cz+.31,darkMat); }
      box(root,.5,.04,.4,-.42,deck+.29,cz-.05,mat);
      rbox(root,.6,.24,.62,.44,deck+.1,cz-.04,mat,.05); box(root,.05,.08,.03,.44,deck+.12,cz+.28,darkMat); }
    for(const sx of [-1,1]){ const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.7); k.position.set(sx*.55,.65,3.0); k.rotation.y=Math.PI/2; root.add(k);
      const g=new THREE.Group(); g.position.set(sx*1.15,fy+.02,2.55); root.add(g); box(g,.05,.1,.05,0,.05,0,darkMat);
      const f=cyl(g,.09,.075,.13,0,.15,.03,12,mat); f.rotation.x=Math.PI/2; cyl(g,.07,.07,.01,0,.15,.1,12,lens).rotation.x=Math.PI/2; }
    // ---- cubierta del motor: rejillas y cajones; popa con la caja de persianas ----
    { box(root,1.5,.03,1.0,0,deck+.015,-1.0,darkMat); for(let i=0;i<8;i++) box(root,1.4,.03,.03,0,deck+.04,-.6-i*.115,mat);
      for(const sx of [-1,1]) rbox(root,.36,.05,.7,sx*.68,deck+.025,-1.85,mat,.015);
      rbox(root,.9,.14,.5,0,deck+.07,-1.85,mat,.03);
      rbox(root,1.3,.4,.2,0,yE-.22,zE-.1,mat,.03); for(let i=0;i<5;i++) box(root,1.2,.03,.04,0,yE-.38+i*.08,zE-.21,darkMat);
      for(const sx of [-1,1]){ const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.7); k.position.set(sx*.55,.62,zr-.02); k.rotation.y=Math.PI/2; root.add(k);
        const l=rbox(root,.1,.08,.06,sx*.75,yE-.05,zE-.03,darkMat,.015); box(l,.07,.04,.01,0,0,-.035,new THREE.MeshLambertMaterial({color:0x8a1a12,emissive:0x2a0604})); } }
    // tanque de combustible desechable atrás a la izquierda, con sus cinchas
    { const fz=-2.45, fx=1.07; const c=cyl(root,.24,.24,.8,fx,fy+.28,fz,16,mat); c.rotation.x=Math.PI/2; for(const dz of [-.25,.25]){ const s=cyl(root,.25,.25,.04,fx,fy+.28,fz+dz,16,darkMat); s.rotation.x=Math.PI/2; }
      for(const dz of [-.41,.41]) cyl(root,.2,.2,.02,fx,fy+.28,fz+dz,16,mat).rotation.x=Math.PI/2; box(root,.2,.06,.7,fx,fy+.03,fz,darkMat); }
    // herramientas sobre el techo de la oruga derecha
    { const p=cyl(root,.022,.022,1.2,-1.15,fy+.05,.6,6,new THREE.MeshLambertMaterial({color:0x6b5236})); p.rotation.x=Math.PI/2; box(root,.07,.05,.3,-1.15,fy+.05,-.12,darkMat);
      rbox(root,.3,.2,.7,-1.15,fy+.11,-1.3,mat,.02); }
    // ---- torre baja de chapas inclinadas ----
    const tur=new THREE.Group(); tur.position.set(I.tx||0,deck,M.tz); root.add(tur);
    const th=M.th, hw=M.tw/2, hl=M.tl/2, plan=[[-.62,1],[.62,1],[1,.55],[1,-.55],[.7,-1],[-.7,-1],[-1,-.55],[-1,.55]].map(([x,z])=>[x*hw,z*hl]);
    const trs=(y,k)=>plan.map(([x,z])=>[x*k,y,z*k-(1-k)*.08]);
    fixW(loft(tur,[trs(0,1),trs(th*.15,1),trs(th,.72)],mat,true));
    cyl(tur,hw*.85,hw*.9,.08,0,-.02,0,20,darkMat);
    for(let i=1;i<8;i++){ const [x0,z0]=plan[i], [x1,z1]=plan[(i+1)%8], fx=(x0+x1)/2*.87, fz=(z0+z1)/2*.87-.01, n=Math.atan2(fx,fz);   // ranuras de visión
      const v=box(tur,.16,.035,.03,fx,th*.5,fz,darkMat); v.rotation.y=n; }
    { const hz=-.2; box(tur,.6,.04,.55,.12,th+.02,hz,mat); box(tur,.02,.045,.55,.12,th+.04,hz,darkMat);
      for(const [px,pz] of [[-.35,.25],[.35,.3],[-.3,-.45]]){ const p=rbox(tur,.12,.1,.13,px,th+.05,pz,mat,.02); box(p,.09,.03,.02,0,.01,.07,lens); }
      const v=new THREE.Mesh(new THREE.SphereGeometry(.09,10,6,0,Math.PI*2,0,Math.PI/2),mat); v.position.set(-hw*.5,th,hl*.42); tur.add(v);
      cyl(tur,.04,.05,.06,hw*.5,th+.02,-hl*.6,8,darkMat); t.ant=cyl(tur,.01,.01,1.8,hw*.5,th+.92,-hl*.6,4,darkMat); }
    // mantelete ancho y plano del 6 libras con la Besa coaxial
    const gy=th*.45, G=gunMount(t,tur,0,gy,hl*.9,M.gl,M.gr,mat,{shield:false});
    rbox(G.gp,.95,.4,.14,-.05,0,0,mat,.05); rbox(G.gp,.22,.2,.12,0,0,.12,mat,.04);
    { const c=cyl(G.gp,.022,.022,.26,-.3,0,.2,6,darkMat); c.rotation.x=Math.PI/2; cyl(G.gp,.045,.045,.08,-.3,0,.1,8,mat).rotation.x=Math.PI/2; }
    box(G.gp,.07,.07,.08,.28,.08,.1,darkMat);
    { const m=cyl(G.barrel,M.gr*1.2,M.gr*1.2,.08,0,0,M.gl+.08,10,darkMat); m.rotation.x=Math.PI/2; }
    t.turret=tur; t.gunPivot=G.gp; t.barrel=G.barrel; t.muzzle=G.muzzle; t.coax=G.coax; t.barrelMesh=G.bm;
    collider(tur,M.tw,th,M.tl,0,th/2,0,t,'turret');
    collider(root,W-.1,deck-.3,L,0,(deck+.3)/2,0,t,'hull');
    t.hTop=deck; t.topH=deck+th+.15; t.aimH=deck*.7; t.glL=.7;
    const tp=(x,y,z)=>(sd,T)=>{ const c=Math.cos(T.turretYaw), sn=Math.sin(T.turretYaw); return V3((I.tx||0)+x*c+z*sn,deck+y,M.tz-x*sn+z*c); };
    t.seatPos={driver:V3(-.42,deck-.4,1.95),gunner:tp(-.2,th*.35,0),commander:tp(.2,th*.5,-.3),loader:tp(.25,th*.35,.05),
      mg1:V3(.4,deck-.4,1.95),mg2:V3(.4,deck-.4,1.85),engine:V3(0,deck*.6,-1.4),trans:V3(0,.7,zr+.4),
      ammo:V3(-.5,deck*.5,M.tz),breech:tp(0,gy,.1)};
  }
})();
