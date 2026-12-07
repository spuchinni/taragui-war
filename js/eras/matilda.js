/* ---------- Matilda II rehecho (07/12/2026, pedido de Sebastián con "Matilda III (War Thunder)" de KojfDiscord en Sketchfab de referencia,
   CC BY; el Mk III es el Mk II con motores diésel Leyland y se ve igual; por código) ----------
   Envuelve buildW2 cuando M.w2.ref==='matilda'. Medidas: 5,61 × 2,59 × 2,51 m (proporciones medidas en la vista de costado de la referencia).
   Faldones blindados de punta a punta que tapan el tren de rodaje, con la fila de 5 bocas grandes para el barro y la fila de abajo;
   la oruga se ve abajo y en las puntas, donde sube a la tensora de adelante y a la motriz de atrás, altas. Casco: trompa con glacis corto,
   visera del conductor, guardabarros adelante con faros, caja del motor más alta con rejilla y la cubierta trasera inclinada con las
   persianas largas y barandas, silenciador atravesado en la popa, cajón alto en el guardabarros trasero derecho. Torre fundida redondeada,
   mantelete del 2 libras con la Besa coaxial, escotilla del jefe, dos lanzahumos al costado y antena. */
(()=>{
  const _b=buildW2;
  buildW2=function(t,M,mat,root,lkL,lkR){ if(!(M&&M.w2&&M.w2.ref==='matilda')) return _b.apply(this,arguments); return matilda(t,M,mat,root,lkL,lkR); };
  const lens=new THREE.MeshStandardMaterial({color:0xd8dcd0,roughness:.15,metalness:.6,emissive:0x141410});
  const _riv=new THREE.CylinderGeometry(.02,.02,.03,5);
  const ring=(z,h,y0,y1)=>[[-h,y0,z],[h,y0,z],[h,y1,z],[-h,y1,z]];

  function matilda(t,M,mat,root,lkL,lkR){ shTurMG.t=t;
    const loft=window.loftBT, fixW=window.fixWindingBT;
    const I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.08, hb=.86, sk=W/2-.03, fy=1.15;
    // ---- tren de rodaje (casi todo detrás de los faldones) ----
    const wy=.2, wR=.17, IZ=2.45, IY=.74, IR=.28, SZ=-2.45, SY=.76, SR=.3;
    const WZ=[]; for(let i=0;i<10;i++) WZ.push(1.95-i*3.9/9);
    const prof=[[IZ,IY+IR+.04],[1.2,1.06],[-1.2,1.06],[SZ,SY+SR+.04],[SZ-SR-.04,SY],[SZ+.12,SY-SR-.02],[WZ[9],0],[WZ[0],0],[IZ-.12,IY-IR-.02],[IZ+IR+.04,IY]];
    for(const s of [-1,1]){ const x=s*tx;
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.05);
      for(const z of WZ){ const w=dWheel(root,x,wy,z,wR,mat,{rim:.72}); cyl(w,wR*.3,wR*.3,.33,0,0,0,8,darkMat); }
      for(let b=0;b<5;b++){ const zc=(WZ[b*2]+WZ[b*2+1])/2; box(root,.12,.2,.5,x+s*.14,.36,zc,darkMat); }                  // bogies
      for(const z of [1.0,0,-1.0]) dWheel(root,x,.98,z,.09,mat,{rim:.7});                                                    // rodillos de retorno
      { const w=dWheel(root,x,IY,IZ,IR,mat,{rim:.8,holes:6}); cyl(w,IR*.3,IR*.3,.34,0,0,0,10,mat); }                         // tensora adelante
      sprocketT(root,x,SY,SZ,SR,12,mat);
    }
    // ---- casco bajo y trompa ----
    profMesh(root,[[2.2,fy],[zr+.1,fy],[zr,fy-.1],[zr,.45],[zr+.35,.36],[2.0,.36],[2.5,.62],[2.5,.95]],hb*2,0,mat);
    // ---- casco alto: glacis, cubierta y la popa inclinada ----
    const zA=2.5, yA=1.0, zG=1.82, zR=-1.35, zE=zr+.05, yE=1.2;
    fixW(loft(root,[ring(zA,.82,fy-.25,yA+.05),ring(zG,.95,fy-.02,deck),ring(zR,.95,fy-.02,deck),ring(zE,.95,fy-.02,yE)],mat,true));
    for(const sx of [-1,1]) rivetsRow(root,sx*.954,deck-.06,zR,zG-.05,12);
    // visera del conductor y periscopio, ganchos, faros
    { const a=Math.atan2(deck-yA,zA-zG), mz=(zA+zG)/2+.05, my=(deck+yA)/2+.06, v=rbox(root,.6,.22,.05,.32,my,mz,mat,.02); v.rotation.x=-(Math.PI/2-a);
      box(v,.4,.035,.03,0,.03,.03,darkMat); rbox(root,.3,.14,.22,.32,deck+.06,zG-.12,mat,.03); box(root,.16,.04,.02,.32,deck+.08,zG-.01,lens); }
    for(const sx of [-1,1]){ const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.7); k.position.set(sx*.5,.62,2.53); k.rotation.y=Math.PI/2; root.add(k); }
    // ---- faldones con las bocas para el barro ----
    for(const s of [-1,1]){ const x=s*sk;
      const sp=profMesh(root,[[2.42,fy],[-2.42,fy],[-2.7,.82],[-2.48,.3],[2.48,.3],[2.72,.82]],.06,x,mat); sp.userData.stand=1;
      for(let k=0;k<5;k++){ const z=1.72-k*.86; const m=box(root,.02,.2,.6,x+s*.03,.86,z,darkMat); m.userData.stand=1;              // bocas grandes
        const n=box(root,.02,.09,.32,x+s*.03,.5,z,darkMat); n.userData.stand=1; }
      for(let i=0;i<16;i++){ const r=new THREE.Mesh(_riv,darkMat); r.rotation.z=Math.PI/2; r.position.set(x+s*.035,fy-.05,2.3-i*4.6/15); r.userData.stand=1; root.add(r); }
      box(root,sk-.95+.03,.04,4.84,s*(.95+sk)/2,fy,0,mat);                                                                         // techo de la oruga
      { const g=box(root,sk-.95+.03,.04,.42,s*(.95+sk)/2,fy-.12,2.6,mat); g.rotation.x=.55; }                                     // guardabarros de adelante
      const hl=new THREE.Group(); hl.position.set(s*1.05,fy+.02,2.35); root.add(hl); box(hl,.05,.1,.05,0,.05,0,darkMat);
      { const f=cyl(hl,.09,.075,.13,0,.15,.03,12,mat); f.rotation.x=Math.PI/2; cyl(hl,.07,.07,.01,0,.15,.1,12,lens).rotation.x=Math.PI/2; } }
    // herramientas y cable sobre el techo de las orugas
    { const p=cyl(root,.02,.02,1.2,1.1,fy+.05,.3,6,new THREE.MeshLambertMaterial({color:0x6b5236})); p.rotation.x=Math.PI/2; box(root,.06,.05,.3,1.1,fy+.05,-.38,darkMat);
      const c=cyl(root,.02,.02,2.6,-1.1,fy+.04,.1,5,darkMat); c.rotation.x=Math.PI/2; }
    // ---- caja del motor más alta y la cubierta trasera con persianas y barandas ----
    { rbox(root,1.5,.17,1.0,0,deck+.085,-.85,mat,.03); box(root,1.2,.03,.7,0,deck+.18,-.85,darkMat); for(let i=0;i<6;i++) box(root,1.12,.03,.03,0,deck+.2,-.55-i*.12,mat);
      const a=Math.atan2(deck-yE,zR-zE), len=Math.hypot(deck-yE,zR-zE), mz=(zR+zE)/2, my=(deck+yE)/2;
      for(let i=0;i<9;i++){ const x=-.8+i*.2, sl=box(root,.07,.04,len*.9,x,my+.03,mz,darkMat); sl.rotation.x=-a; }                // persianas largas
      for(const sx of [-1,1]){ const r=box(root,.04,.04,len,sx*.92,my+.12,mz,darkMat); r.rotation.x=-a; for(const u of [.15,.85]) box(root,.03,.12,.03,sx*.92,deck-(deck-yE)*u+.06,zR-(zR-zE)*u,darkMat); }
      box(root,1.86,.04,.04,0,yE+.1,zE+.06,darkMat); }
    // popa: silenciador atravesado, ganchos, cajón alto atrás a la derecha
    { const ms=cyl(root,.12,.12,1.3,0,yE-.22,zE-.12,12,darkMat); ms.rotation.z=Math.PI/2; for(const dx of [-.45,.45]) box(root,.05,.16,.12,dx,yE-.22,zE-.05,darkMat);
      for(const sx of [-1,1]){ const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.7); k.position.set(sx*.55,.6,zr-.02); k.rotation.y=Math.PI/2; root.add(k); }
      rbox(root,.28,.3,.42,-1.08,fy+.17,-2.3,mat,.02); box(root,.22,.03,.03,-1.08,fy+.27,-2.08,darkMat); }
    // ---- torre fundida redondeada ----
    const tur=new THREE.Group(); tur.position.set(I.tx||0,deck,M.tz); root.add(tur);
    const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const plan=[]; for(let i=0;i<20;i++){ const a=i/20*Math.PI*2, c=Math.cos(a), s=Math.sin(a), e=.55;
      plan.push([Math.sign(s)*Math.pow(Math.abs(s),e)*hw, Math.sign(c)*Math.pow(Math.abs(c),e)*hl*(c>0?.92:1)]); }
    const tr=(y,k)=>plan.map(([x,z])=>[x*k,y,z*k]);
    fixW(loft(tur,[tr(0,1),tr(th*.45,1),tr(th*.85,.92),tr(th,.8)],mat,false));
    cyl(tur,hw*.9,hw*.95,.08,0,-.02,0,22,darkMat);
    // escotilla del jefe atrás a la izquierda, ventilador, periscopios, antena, lanzahumos a la derecha
    { const hx=hw*.3, hz=-hl*.3; cyl(tur,.3,.32,.1,hx,th+.03,hz,16,mat); for(const sx of [-1,1]) box(tur,.26,.04,.5,hx+sx*.14,th+.1,hz,mat); box(tur,.02,.05,.5,hx,th+.11,hz,darkMat);
      cyl(tur,.08,.09,.06,-hw*.35,th+.02,-hl*.35,10,mat); for(const px of [-hw*.35,hw*.2]){ const p=rbox(tur,.1,.1,.12,px,th+.04,hl*.35,mat,.02); box(p,.08,.03,.02,0,.01,.065,lens); }
      cyl(tur,.04,.05,.06,hw*.6,th*.9,-hl*.6,8,darkMat); const a=cyl(tur,.01,.01,1.8,hw*.6,th*.9+.9,-hl*.6,4,darkMat); t.ant=a;
      for(let k=0;k<2;k++){ const sm=cyl(tur,.05,.05,.32,-hw*.95,th*.55+k*.12,hl*.1,8,darkMat); sm.rotation.x=-Math.PI/2.6; }
      for(const a of [.9,-.9,2.4]){ const v=box(tur,.03,.04,.16,Math.sin(a)*hw*.96,th*.62,Math.cos(a)*hl*.96,darkMat); v.rotation.y=a; } }
    // mantelete del 2 libras con la Besa coaxial
    const gy=th*.45, G=gunMount(t,tur,0,gy,hl*.86,M.gl,M.gr,mat,{shield:false});
    rbox(G.gp,.62,.42,.22,-.04,0,.02,mat,.08); rbox(G.gp,.18,.18,.12,0,0,.16,mat,.04);
    { const c=cyl(G.gp,.022,.022,.3,-.22,0,.3,6,darkMat); c.rotation.x=Math.PI/2; cyl(G.gp,.04,.04,.1,-.22,0,.15,8,mat).rotation.x=Math.PI/2; }
    box(G.gp,.06,.06,.08,.2,.08,.14,darkMat);
    { const m=cyl(G.barrel,.04,.04,.06,0,0,M.gl+.1,10,darkMat); m.rotation.x=Math.PI/2; }
    t.turret=tur; t.gunPivot=G.gp; t.barrel=G.barrel; t.muzzle=G.muzzle; t.coax=G.coax; t.barrelMesh=G.bm;
    collider(tur,M.tw,th,M.tl,0,th/2,0,t,'turret');
    collider(root,W-.1,deck-.3,L,0,(deck+.3)/2,0,t,'hull');
    t.hTop=deck; t.topH=deck+th+.2; t.aimH=deck*.7; t.glL=.7;
    const tp=(x,y,z)=>(sd,T)=>{ const c=Math.cos(T.turretYaw), sn=Math.sin(T.turretYaw); return V3((I.tx||0)+x*c+z*sn,deck+y,M.tz-x*sn+z*c); };
    t.seatPos={driver:V3(.32,deck-.45,1.6),gunner:tp(-.2,th*.35,0),commander:tp(.2,th*.5,-.3),loader:tp(.25,th*.35,.05),
      mg1:V3(-.3,deck-.45,1.5),mg2:V3(-.3,deck-.45,1.4),engine:V3(0,deck*.6,-1.4),trans:V3(0,.7,zr+.4),
      ammo:V3(-.5,deck*.5,M.tz),breech:tp(0,gy,.1)};
  }
})();
