/* ---------- TAM, TAM 2C-A2, M60A3, T-62M, T-55AM y Sherman Repotenciado rehechos (09/12/2026, pedido de Sebastián: "mejoralos, buscá en la
   página que siempre sacamos y hacelos idénticos"; referencias de Sketchfab buscadas con la API desde su Chrome, solo para mirar; por código
   con las ayudas de usa44.js en window.U44):
   "T.A.M Tank (Tanque Argentino Mediano)" de Brahian_s_g, "TAM 2C-A2" de wtlion, "M60A3" de 42manako, "T-62M" de 42manako, "T-55AM" de
   42manako y, para el Repotenciado (no hay modelo de él), "M51 Israel Super Sherman" de Panaristi (el mismo 105 mm francés con el freno doble).
   Envuelve buildW2 por M.w2.ref ('tam', 'tam2c', 'm60a3', 't62m', 't55am'); el Repotenciado usa el Firefly VC de shermanv.js y se retoca después.
   - TAM / 2C-A2: casco Marder bajo y largo (6,77 × 3,12 m), glacis larguísimo a 75° con el motor adelante a la derecha (rejillas en el glacis),
     conductor adelante a la izquierda, costados con faldones de chapa que tapan los rodillos, 6 ruedas dobles con barras de torsión, motriz
     adelante y tensora atrás, popa con los dos tambores de 200 l; torre atrás en cuña (frente en punta hacia el mantelete, debajo la "pera"
     que se mete hacia atrás), cúpula del jefe a la derecha con 8 episcopios, escotilla del cargador con la MAG, mira del apuntador, 4 Wegmann
     por lado atrás, canasto, 105 mm con el evacuador. 2C-A2: faldones más gruesos con bulones, manga térmica con abrazaderas, mira panorámica
     del jefe en su mástil atrás a la derecha, canasto grande de reja atrás, APU y cámara térmica del conductor.
   - M60A3: casco fundido con la trompa redonda, glacis largo, guardabarros anchos con cajones, 6 ruedas y 3 rodillos, motriz atrás; torre
     "nariz de aguja" muy larga y angosta adelante, cúpula M19 alta con la M85, reflector, manga térmica, telémetro láser, lanzahumos M239,
     canasto atrás. Pintura MERDC de 4 colores como la referencia (la pone la pintura del juego).
   - T-62M / T-55AM: casco bajo con el rompeolas en V, 5 ruedas grandes (sin rodillos; el T-62 con los huecos de atrás más grandes), motriz
     atrás, tanques de combustible y cajones sobre los guardabarros derechos, tambores y tronco atrás; torre de domo (huevo aplastado), cejas
     BDD de blindaje en la torre y chapa en el glacis, telémetro KTD-2 sobre el mantelete, reflector L-2, DShK del cargador, lanzahumos 902B,
     faldones de goma; T-62M con el 115 mm largo con el evacuador a un tercio de la boca, T-55AM con el 100 mm y el evacuador en la boca.
   - Repotenciado: el Firefly VC (casco del M4A4, VVSS) con el 105 mm L44/57 largo, el freno de boca doble grande, el mantelete agrandado, el
     cajón de la radio más largo con el canasto, 2 lanzahumos por lado, la tapa del motor del Poyaud y sus 2 silenciadores, escarapelas. */
(()=>{
  const setM=(k,o,w)=>{ const V=VEH[k]; if(!V||!V.m) return; V.m=Object.assign({},V.m,o); V.m.w2=Object.assign({},V.m.w2,w); };
  setM('tam',{L:6.77,W:3.12,H:2.42,tz:-.85,tw:2.5,th:.82,tl:3.1,gl:4.7,gr:.072},{deck:1.6,trW:.45,ref:'tam'});
  setM('tam2c',{L:6.77,W:3.16,H:2.6,tz:-.85,tw:2.5,th:.82,tl:3.1,gl:4.7,gr:.072},{deck:1.6,trW:.45,ref:'tam2c'});

  setM('m60a3',{L:6.95,W:3.63,H:3.27,tz:-.05,tw:2.8,th:.92,tl:3.9,gl:5.0,gr:.068},{deck:1.8,trW:.71,ref:'m60a3'});
  setM('t62m',{L:6.63,W:3.3,H:2.4,tz:.25,tw:2.55,th:.92,tl:2.75,gl:5.4,gr:.072},{deck:1.42,trW:.58,ref:'t62m'});
  setM('t55',{L:6.2,W:3.27,H:2.35,tz:.6,tw:2.35,th:.88,tl:2.5,gl:4.25,gr:.068},{deck:1.42,trW:.58,ref:'t55am'});

  setM('repot',{gl:4.75,gr:.066},{ref:'repot'});
  if(VEH.sherman&&VEH.sherman.m&&VEH.sherman.m.w2&&VEH.sherman.m.w2.rep) setM('sherman',{gl:4.75,gr:.066},{ref:'repot'});   // el repotenciado paraguayo (ficción)

  setM('m60',{L:6.95,W:3.63,H:3.2,tz:-.05,tw:2.8,th:.92,tl:3.9,gl:5.0,gr:.068},{deck:1.8,trW:.71,ref:'m60a1'}); setM('tiran',{L:6.2,W:3.27,H:2.4,tz:.6,tw:2.35,th:.88,tl:2.5,gl:5.0,gr:.066},{deck:1.42,trW:.58,ref:'tiran'});
  setM('vctp',{L:6.83,W:3.12,H:2.68,tz:-.2,tw:1.75,th:.62,tl:1.95,gl:2.2,gr:.035},{deck:1.62,trW:.45,ref:'vctp'});
  setM('marder',{L:6.79,W:3.24,H:3.0,tz:-.1,tw:1.7,th:.5,tl:1.9,gl:2.3,gr:.035},{deck:1.64,trW:.45,ref:'marder'});
  const REFS={tam,tam2c:tam,vctp:tam,marder:tam,m60a3,m60a1:m60a3,t62m:sov,t55am:sov,tiran:sov,repot};
  window.GF44={REFS,setM:(...a)=>setM(...a)};
  const _b=buildW2;
  buildW2=function(t,M,mat,root,lkL,lkR){ const f=M&&M.w2&&REFS[M.w2.ref]; if(!f||!window.U44) return _b.apply(this,arguments);
    shTurMG.t=t; return f(t,M,mat,root,lkL,lkR); };

  const U=()=>window.U44, loft=(...a)=>window.loftBT(...a), fixW=m=>window.fixWindingBT(m);
  const _rub=new THREE.MeshLambertMaterial({color:0x1c1c1a}), _steel=new THREE.MeshLambertMaterial({color:0x3a3a36});
  const _cv=new THREE.MeshLambertMaterial({color:0x5f5a40}), _wd=new THREE.MeshLambertMaterial({color:0x6b5236});
  const lens=new THREE.MeshStandardMaterial({color:0x7fa0b0,roughness:.1,metalness:.7,emissive:0x0a1418});
  const RT=(z,hb,ht,y0,y1)=>[[-hb,y0,z],[hb,y0,z],[ht,y1,z],[-ht,y1,z]];
  const rx=(m,a)=>{ m.rotation.x=a; return m; }, rz=(m,a)=>{ m.rotation.z=a; return m; }, ry=(m,a)=>{ m.rotation.y=a; return m; };
  const st=m=>{ m.userData.stand=1; return m; };
  function bolt(p,x,y,z,ax,r=.028){ const b=cyl(p,r,r*1.1,.03,x,y,z,6,_steel); if(ax==='x') b.rotation.z=Math.PI/2; else if(ax==='z') b.rotation.x=Math.PI/2; return b; }
  function tube(p,a,b,r,mat){ const A=new THREE.Vector3(...a), B=new THREE.Vector3(...b), d=B.clone().sub(A), c=cyl(p,r,r,d.length(),0,0,0,6,mat||darkMat);
    c.position.copy(A).add(B).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()); return c; }
  function epis(p,x,y,z,a,mat){ const g=rbox(p,.16,.1,.1,x,y,z,mat,.02); g.rotation.y=a; box(g,.12,.04,.015,0,.005,.05,lens); return g; }
  function smokeCluster(p,x,y,z,a,n,mat){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=a; p.add(g); box(g,.12,.36,.2,0,0,-.02,mat);
    for(let i=0;i<n;i++){ const c=cyl(g,.045,.045,.26,(i%2?.07:-.07)*0,-.13+i*(.26/(n-1||1)),.1,8,darkMat); c.rotation.x=Math.PI/2-.35; cyl(c,.05,.05,.03,0,.13,0,8,mat); } return g; }
  function mantletFront(G,w,h,d,mat){ return rbox(G.gp,w,h,d,0,0,d/2-.02,mat,.03); }

  // =================================== TAM y TAM 2C-A2 ===================================
  function tam(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, c2=I.ref==='tam2c', ifv=I.ref==='vctp'||I.ref==='marder', mard=I.ref==='marder', L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW;
    const tx=W/2-tw/2-.06, hb=tx-tw/2-.05, fy=1.14, sw=W/2-.03;
    const WZ=[2.12,1.3,.48,-.34,-1.16,-1.98];
    H.tbGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.34,wR:.33,WZ,SZ:2.86,SY:.74,SR:.31,IZ:-2.84,IY:.62,IR:.29,RZ:[1.7,.08,-1.56],RY:.94,RR:.095,teeth:12,holes:0});
    // ---- casco bajo entre las orugas, trompa ----
    const zN=zf-.1, yN=fy-.05;
    profMesh(root,[[zN,fy-.02],[zr+.1,fy-.02],[zr,fy-.2],[zr,.52],[zr+.32,.42],[zf-.75,.42],[zf,.86],[zf,yN]],hb*2,0,mat);
    // ---- casco alto: glacis larguísimo a 75°, costados casi verticales, techo plano, popa ----
    const zG=zN-(deck-yN)/Math.tan(14.5*Math.PI/180), ht=sw-.16;
    const hull=fixW(loft(root,[RT(zN,sw-.22,sw-.24,fy-.06,yN+.04),RT(zG,sw,ht,fy-.06,deck),RT(zr+.14,sw,ht,fy-.06,deck),RT(zr+.02,sw-.02,ht-.02,fy-.02,deck-.1)],mat,true));
    hull.userData.hullSide=1;
    const gA=Math.atan2(deck-yN,zN-zG), gp=(u,h=0)=>({y:yN+(deck-yN)*u+h*Math.cos(gA),z:zN-(zN-zG)*u+h*Math.sin(gA)});
    const onG=(m,u,h=0)=>{ const p=gp(u,h); m.position.y=p.y; m.position.z=p.z; m.rotation.x=gA; return m; };
    box(root,ht*2+.02,.03,.04,0,deck-.005,zG-.01,darkMat);                                                        // canto glacis-techo
    // rejillas del motor (adelante a la derecha, -x) en el glacis y tapa de inspección
    for(const [u,w,l] of [[.42,.95,.62],[.66,.95,.5]]){ const g=onG(new THREE.Group(),u,.012); g.position.x=-.62; root.add(g); box(g,w,.02,l,0,0,0,darkMat);
      for(let i=0;i<9;i++) box(g,w-.06,.025,.03,0,.012,-l/2+.04+i*(l-.08)/8,mat); }
    { const g=onG(new THREE.Group(),.2,.01); root.add(g); rbox(g,1.5,.03,.5,-.25,0,0,mat,.02); for(const sx of [-1,1]) for(const sz of [-1,1]) bolt(g,-.25+sx*.68,.02,sz*.2,'y'); }
    // conductor adelante a la izquierda (+x): escotilla con 3 periscopios
    { const p=gp(.9,.02); const hg=new THREE.Group(); hg.position.set(.72,p.y,p.z); hg.rotation.x=gA*.4; root.add(hg);
      cyl(hg,.34,.36,.06,0,.03,0,16,mat); box(hg,.5,.03,.05,0,.07,-.05,darkMat); for(const a of [-.45,0,.45]) epis(hg,Math.sin(a)*.38,.06,Math.cos(a)*.38,a,mat);
      if(c2){ const cam=rbox(root,.18,.14,.16,.72,p.y+.12,p.z+.42,darkMat,.03); box(cam,.1,.08,.02,0,0,.085,lens); } }   // cámara térmica del conductor
    // faros con rejilla y luces de posición en la trompa, espejos, ganchos
    for(const sx of [-1,1]){ const p=gp(.06,.06), g=new THREE.Group(); g.position.set(sx*(sw-.42),p.y+.03,p.z); root.add(g);
      rbox(g,.24,.16,.12,0,0,0,darkMat,.03); box(g,.17,.1,.02,0,0,.065,lens); for(let i=0;i<3;i++) box(g,.02,.16,.02,-.06+i*.06,0,.085,darkMat);
      H.shackle(root,sx*.62,.62,zf+.02,.75);
      const mp=gp(.3,.04); tube(root,[sx*(sw-.2),mp.y,mp.z],[sx*(sw-.08),mp.y+.42,mp.z+.08],.018); rbox(root,.03,.16,.12,sx*(sw-.08),mp.y+.48,mp.z+.08,darkMat,.02); }
    // costados: faldones de chapa que tapan los rodillos (2C: más gruesos y con bulones), riel con el cable de remolque
    const skY0=.56, skY1=fy, skN=c2?7:6, skZ0=zf-.7, skZ1=zr+.22;
    for(const sx of [-1,1]){ const x=sx*(sw+(c2?.04:.02));
      for(let i=0;i<skN;i++){ const z0=skZ0-i*(skZ0-skZ1)/skN, z1=skZ0-(i+1)*(skZ0-skZ1)/skN, pz=(z0+z1)/2, pl=(z0-z1)-.03;
        const pn=st(rbox(root,c2?.08:.03,skY1-skY0,pl,x,(skY0+skY1)/2,pz,mat,.012));
        if(c2) for(const yy of [skY0+.08,skY1-.08]) for(const dz of [-pl/2+.08,pl/2-.08]) bolt(root,x+sx*.045,yy,pz+dz,'x',.022); }
      st(box(root,.05,.06,skZ0-skZ1+.1,x+sx*.01,skY1+.01,(skZ0+skZ1)/2,mat));                                   // borde del guardabarros
      const cb=st(box(root,.04,.04,3.0,sx*(sw+.01),deck-.28,-.2,darkMat));                                         // riel del costado
      tube(root,[sx*(sw+.03),deck-.36,1.1],[sx*(sw+.03),deck-.36,-1.6],.022,_steel);                                // cable de remolque
      for(const z of [1.15,-1.62]) rz(cyl(root,.05,.05,.06,sx*(sw+.03),deck-.36,z,8,darkMat),Math.PI/2); }
    // techo: escotilla de la tropa (tapada en el TAM), herramientas, antenas atrás
    H.tools(root,.95,deck+.03,.95,mat); H.tools(root,-.95,deck+.03,.95,mat);
    // popa: chapa trasera con la puerta, los dos tambores de 200 l, luces, ganchos
    if(ifv) return ifvRest(t,M,I,mat,root,{H,deck,zf,zr,sw,fy,mard,W,L});
    { const zp=zr+.02; rbox(root,1.1,.75,.04,0,(fy+deck)/2-.08,zp-.02,mat,.02); box(root,.04,.4,.03,.4,(fy+deck)/2,zp-.05,darkMat);
      for(const sx of [-1,1]){ const d=rz(cyl(root,.29,.29,.92,sx*.82,deck-.05,zr-.25,16,mat),Math.PI/2); for(const k of [-.3,0,.3]) cyl(d,.3,.3,.03,0,k,0,16,darkMat);
        cyl(root,.02,.02,.45,sx*.82,deck-.05,zr-.25,4,darkMat).rotation.x=Math.PI/2; box(root,.06,.5,.06,sx*.4,deck-.25,zr-.14,darkMat); box(root,.06,.5,.06,sx*1.24,deck-.25,zr-.14,darkMat);
        H.tailL(root,sx*(sw-.15),deck-.28,zp-.03); H.shackle(root,sx*.7,.6,zr-.02,.72); } }
    // escape a la derecha adelante (costado)
    { const e=rbox(root,.1,.26,.6,-(sw+.02),deck-.42,zf-1.55,darkMat,.03); for(let i=0;i<4;i++) box(root,.02,.2,.04,-(sw+.08),deck-.42,zf-1.8+i*.16,_steel); }
    if(c2){ const a=rbox(root,.7,.36,.5,-.75,deck+.18,zr+.55,mat,.04); for(let i=0;i<5;i++) box(a,.6,.02,.03,0,.19,-.2+i*.1,darkMat); }   // APU atrás a la derecha

    // ---- torre en cuña ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur);
    const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const plan=[[-hw*.9,-hl],[hw*.9,-hl],[hw,-hl*.55],[hw*.97,hl*.02],[hw*.36,hl],[-hw*.36,hl],[-hw*.97,hl*.02],[-hw,-hl*.55]];
    const tr=(y,k,dz,kz=1)=>plan.map(([x,z])=>[x*k,y,z*kz*k+dz]);
    const shell=fixW(loft(tur,[tr(0,.9,-.16,.92),tr(th*.36,1,0),tr(th,.86,-.12)],mat,true)); shell.userData.turShell=1;
    cyl(tur,hw*.78,hw*.82,.08,0,-.02,-.1,24,darkMat);
    // mantelete del 105: caja en cuña chica con la coaxial a la izquierda y la mira del apuntador arriba a la derecha
    const gy=th*.42, G=gunMount(t,tur,0,gy,hl*.94,M.gl,M.gr,mat,{shield:false});
    { const mt=rbox(G.gp,.62,.48,.42,0,0,.08,mat,.05); const f=rbox(G.gp,.42,.36,.2,0,0,.34,mat,.04);
      rx(cyl(G.gp,.022,.022,.2,.24,-.05,.36,6,darkMat),Math.PI/2); }
    { const s=rbox(tur,.36,.28,.42,-hw*.42,th+.1,hl*.52,mat,.04); box(s,.26,.16,.02,0,.02,.22,lens); box(s,.32,.04,.32,0,.16,-.02,mat); }   // mira del apuntador
    // tubo: TAM con el evacuador al medio; 2C con la manga térmica y las abrazaderas
    { const e=rx(cyl(G.barrel,M.gr*1.75,M.gr*1.75,.62,0,0,M.gl*.56,14,darkMat),Math.PI/2); rx(cyl(G.barrel,M.gr*1.3,M.gr*1.75,.12,0,0,M.gl*.56-.37,14,darkMat),Math.PI/2);
      rx(cyl(G.barrel,M.gr*1.75,M.gr*1.3,.12,0,0,M.gl*.56+.37,14,darkMat),Math.PI/2); }
    if(c2){ for(const [a,b] of [[.2,M.gl*.56-.45],[M.gl*.56+.45,M.gl-.05]]){ const s=rx(cyl(G.barrel,M.gr*1.32,M.gr*1.32,b-a,0,0,(a+b)/2+.12,12,mat),Math.PI/2);
        for(let z=a+.25;z<b;z+=.42) rx(cyl(G.barrel,M.gr*1.45,M.gr*1.45,.04,0,0,z+.12,12,darkMat),Math.PI/2); } }
    { const m=rx(cyl(G.barrel,M.gr*1.12,M.gr*1.12,.08,0,0,M.gl+.08,12,darkMat),Math.PI/2); }
    // cúpula del jefe a la derecha (-x) con 8 episcopios; escotilla del cargador a la izquierda con la MAG
    { const cx=-hw*.42, cz=-hl*.22; cyl(tur,.36,.4,.24,cx,th+.06,cz,18,mat);
      for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; epis(tur,cx+Math.sin(a)*.38,th+.15,cz+Math.cos(a)*.38,a,mat); }
      const d=new THREE.Mesh(new THREE.SphereGeometry(.32,16,6,0,Math.PI*2,0,Math.PI/2),mat); d.scale.y=.32; d.position.set(cx,th+.18,cz); tur.add(d);
      box(tur,.06,.05,.14,cx,th+.29,cz-.16,darkMat); }
    { const lx=hw*.42, lz=-hl*.18; cyl(tur,.34,.36,.07,lx,th+.02,lz,16,mat); box(tur,.5,.03,.05,lx,th+.07,lz-.08,darkMat);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.42,.025,5,20),darkMat); ring.rotation.x=Math.PI/2; ring.position.set(lx,th+.14,lz); tur.add(ring);
      mgMount(tur,lx,th+.48,lz+.3,{post:.32,...MG_AA,seat:['loader','commander']}); }
    // lanzahumos Wegmann: 4 por lado en la parte de atrás de los costados, apuntando adelante y afuera
    for(const sx of [-1,1]) smokeCluster(tur,sx*(hw*.98+.06),th*.62,-hl*.45,sx*.35,4,mat);
    // argollas, pasamanos, antenas, canasto (2C: grande de reja), ventilador
    H.liftEyes(tur,[[hw*.75,th-.01,hl*.35],[-hw*.75,th-.01,hl*.35],[hw*.6,th-.01,-hl*.85],[-hw*.6,th-.01,-hl*.85]]);
    for(const sx of [-1,1]) tube(tur,[sx*hw*.98,th*.7,-hl*.05],[sx*hw*.98,th*.7,-hl*.75],.02);
    { const v=new THREE.Mesh(new THREE.SphereGeometry(.11,10,6,0,Math.PI*2,0,Math.PI/2),mat); v.position.set(.15,th-.01,-hl*.55); tur.add(v); }
    H.antenna(t,tur,hw*.62,th,-hl*.78,2.4); cyl(tur,.04,.05,.07,-hw*.62,th,-hl*.78,8,darkMat); cyl(tur,.01,.01,2.0,-hw*.62,th+1.0,-hl*.78,4,darkMat);
    { const bk=c2?.62:.36, z0=-hl+.02, zb=z0-bk, y0=th*.2, y1=th*.85, bw=hw*(c2?.95:.8);
      for(const sx of [-1,1]){ tube(tur,[sx*bw,y0,z0],[sx*bw,y0,zb],.022); tube(tur,[sx*bw,y1,z0],[sx*bw,y1,zb],.022); tube(tur,[sx*bw,y0,zb],[sx*bw,y1,zb],.022); }
      tube(tur,[-bw,y0,zb],[bw,y0,zb],.022); tube(tur,[-bw,y1,zb],[bw,y1,zb],.022); box(tur,bw*2,.02,bk,0,y0,(z0+zb)/2,darkMat);
      if(c2) for(let i=1;i<8;i++){ tube(tur,[-bw+i*bw/4,y0,zb],[-bw+i*bw/4,y1,zb],.01); }
      const b1=rbox(tur,bw*.9,.3,bk*.7,-.2,y0+.16,(z0+zb)/2,_cv,.08); }
    // 2C-A2: mira panorámica del jefe en su mástil (atrás a la derecha) y estación meteorológica
    if(c2){ const px=-hw*.75, pz=-hl*.6; cyl(tur,.07,.09,.42,px,th+.21,pz,10,mat); const hd=rbox(tur,.36,.32,.36,px,th+.58,pz,mat,.05);
      box(hd,.24,.14,.02,0,.02,.185,lens); box(hd,.04,.2,.3,.2,0,0,darkMat);
      cyl(tur,.015,.015,.4,hw*.2,th+.2,-hl*.85,4,darkMat); cyl(tur,.05,.05,.04,hw*.2,th+.42,-hl*.85,8,darkMat); }
    // escarapelas en los costados de la torre
    for(const sx of [-1,1]) arRoundel(tur,sx*(hw*.99+.012),th*.55,hl*.02,sx>0?0:Math.PI,.85);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zf-.9,glL:1.1,engF:1});
    t.seatPos.driver=V3(.72,deck-.5,zf-1.0); t.seatPos.engine=V3(-.6,deck*.55,zf-1.2); t.seatPos.trans=V3(0,.7,zf-.35); t.seatPos.mg1=V3(.72,deck-.5,zf-1.0);
  }

  // tren de rodaje con barras de torsión y ruedas dobles de disco con banda de goma (las de U44 asoman mucho con orugas anchas)
  function dualGear(root,lkL,lkR,mat,o){ const {tx,tw,hb,wy,wR,WZ,SZ,SY,SR,IZ,IY,IR,RZ,RY,RR}=o, fr=SZ>IZ;
    const F=fr?[SZ,SY,SR]:[IZ,IY,IR], B=fr?[IZ,IY,IR]:[SZ,SY,SR];
    const prof=[[F[0],F[1]+F[2]+.04]]; RZ.forEach(z=>prof.push([z,RY+RR+.04])); prof.push([B[0],B[1]+B[2]+.04],[B[0]-B[2]-.04,B[1]],[B[0]+.12,B[1]-B[2]-.02],[WZ[WZ.length-1],0],[WZ[0],0],[F[0]-.12,F[1]-F[2]-.03],[F[0]+F[2]+.04,F[1]]);
    for(const s of [-1,1]){ const x=s*tx; trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.07);
      for(let k=0;k<26;k++){ const z=WZ[WZ.length-1]-.3+k*(WZ[0]-WZ[WZ.length-1]+.6)/25; box(root,.07,.06,.07,x,.09,z,darkMat); }
      for(const z of WZ){ const w=dWheel(root,x,wy,z,wR*.8,mat,{rim:.82,holes:0});
        for(const dx of [-tw*.27,tw*.27]){ cyl(w,wR,wR,tw*.3,0,dx,0,22,_rub); const d=cyl(w,wR*.82,wR*.82,tw*.31,0,dx,0,22,mat); }
        cyl(w,wR*.22,wR*.22,tw+.02,0,0,0,10,mat); for(let k=0;k<6;k++){ const a=k/6*Math.PI*2; cyl(w,.018,.018,tw+.03,0,0,0,4,_steel).position.set(Math.cos(a)*wR*.13,0,Math.sin(a)*wR*.13); }
        const a=box(root,.1,.1,.5,s*(hb+.06),wy+.13,z+(fr?.2:-.2),mat); a.rotation.x=fr?-.42:.42;
        if(o.shock&&(z===WZ[0]||z===WZ[1]||z===WZ[WZ.length-1])){ const sh=cyl(root,.045,.045,.5,s*(hb+.12),wy+.38,z+(fr?.1:-.1),6,darkMat); sh.rotation.x=fr?.7:-.7; } }
      for(const z of RZ){ const r=dWheel(root,x,RY,z,RR,mat,{rim:.7}); cyl(r,RR,RR,tw*.7,0,0,0,12,_rub); box(root,.1,.1,.08,s*(hb+.08),RY,z,darkMat); }
      sprocketT(root,x,SY,SZ,SR,o.teeth||12,mat); rz(cyl(root,.17,.21,.2,s*(hb+.08),SY,SZ,12,mat),Math.PI/2);
      { const w=dWheel(root,x,IY,IZ,IR*.85,mat,{rim:.8,holes:6}); for(const dx of [-tw*.27,tw*.27]) cyl(w,IR,IR,tw*.3,0,dx,0,18,_rub); cyl(w,IR*.3,IR*.3,tw,0,0,0,10,mat); } } }
  // cejas de blindaje BDD: cáscara gruesa que sigue la curva del domo a los costados del mantelete
  function brows(tur,hw,hl,th,mat){ for(const sx of [-1,1]){ const a0=sx>0?.2:-1.05, da=.85;
      const g=new THREE.CylinderGeometry(hw*.9+.1,hw+.16,th*.52,10,1,false,a0,da), P=g.attributes.position;
      for(let i=0;i<P.count;i++) P.setZ(i,P.getZ(i)*hl/hw*1.02); g.computeVertexNormals();
      const o=new THREE.Mesh(g,mat); o.position.set(0,th*.3,0); o.material=mat; o.castShadow=true; tur.add(st(o));
      const top=new THREE.Mesh(new THREE.RingGeometry(hw*.78,hw*.9+.1,10,1,0,da),mat); top.rotation.x=-Math.PI/2; top.rotation.z=a0-Math.PI/2; top.scale.y=hl/hw; top.position.y=th*.56; tur.add(st(top));
      const g2=new THREE.CylinderGeometry(hw*.97,hw+.04,th*.3,10,1,false,a0,da), P2=g2.attributes.position; for(let i=0;i<P2.count;i++) P2.setZ(i,P2.getZ(i)*hl/hw*1.02);
      g2.computeVertexNormals(); const f=new THREE.Mesh(g2,mat); f.position.y=th*.14; tur.add(st(f)); } }
  // ---- Sherman Repotenciado: el Firefly VC de shermanv.js con lo del repotenciado ----
  function repot(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, M2=Object.assign({},M,{w2:Object.assign({},I,{ref:'ffvc'})});
    _b.call(this,t,M2,mat,root,lkL,lkR);
    const G={barrel:t.barrel,gp:t.gunPivot}, gl=M.gl, gr=M.gr, tur=t.turret, th=M.th, hw=M.tw/2, hl=M.tl/2, deck=I.deck, zr=-M.L/2, sw=M.W/2-.04;
    // fuera lo del 17 libras (refuerzo, freno y aletas): queda el tubo, la boca y el colisionador
    for(const c of [...G.barrel.children]) if(c!==t.barrelMesh&&c!==t.muzzle&&!(c.userData&&c.userData.zone)) G.barrel.remove(c);
    // 105 mm L44/57 FTR: refuerzo de la mitad de atrás, collar, freno de boca doble grande con las ventanas laterales
    rx(cyl(G.barrel,gr*1.45,gr*1.55,gl*.42,0,0,gl*.21+.14,12,darkMat),Math.PI/2); rx(cyl(G.barrel,gr*1.7,gr*1.7,.1,0,0,.2,12,darkMat),Math.PI/2);
    { const z0=gl+.02, bl=.62, R=gr*2.35; rx(cyl(G.barrel,gr*1.3,gr*1.3,bl+.1,0,0,z0-.02,10,darkMat),Math.PI/2);
      for(const dz of [-bl/2,-.02,bl/2]) rx(cyl(G.barrel,R,R,.07,0,0,z0+dz,14,darkMat),Math.PI/2);
      for(const sx of [-1,1]) for(const k of [-.16,.16]) box(G.barrel,.04,R*1.5,.2,sx*R*.92,0,z0+k,darkMat);
      for(const sy of [-1,1]) box(G.barrel,R*1.6,.04,bl,0,sy*R*.9,z0,darkMat); }
    t.muzzle.position.z=gl+.42;
    // mantelete agrandado (chapa al frente del M34)
    rbox(G.gp,1.08,.6,.1,0,0,.25,mat,.04);
    // dos lanzahumos por lado a los costados de la torre, canasto atrás del cajón de la radio, tanque de 200 l
    for(const sx of [-1,1]) for(let i=0;i<2;i++){ const c=cyl(tur,.045,.05,.3,sx*(hw*.95+.06),th*.6+i*.12,hl*.2,8,darkMat); c.rotation.order='YXZ'; c.rotation.y=sx*.5; c.rotation.x=1.15; }
    { const z0=-hl-.5, zb=z0-.42, y0=th*.32, y1=th*.8, bw=.5;
      for(const sx of [-1,1]){ tube(tur,[sx*bw,y0,z0],[sx*bw,y0,zb],.02); tube(tur,[sx*bw,y1,z0],[sx*bw,y1,zb],.02); tube(tur,[sx*bw,y0,zb],[sx*bw,y1,zb],.02); }
      tube(tur,[-bw,y0,zb],[bw,y0,zb],.02); tube(tur,[-bw,y1,zb],[bw,y1,zb],.02); box(tur,bw*2,.02,.42,0,y0,(z0+zb)/2,darkMat); rbox(tur,.8,.26,.32,0,y0+.14,(z0+zb)/2,_cv,.08); }
    // tapa del motor del Poyaud (rejilla grande) y los dos silenciadores en la popa
    H.grille(root,0,deck+.03,-2.05,1.55,.75,8,mat);
    for(const sx of [-1,1]){ const m=rz(cyl(root,.13,.13,.62,sx*.55,deck-.3,zr-.12,12,darkMat),Math.PI/2); rz(cyl(root,.05,.05,.12,sx*.9,deck-.3,zr-.12,8,darkMat),Math.PI/2);
      for(const dx of [-.2,.2]) box(root,.04,.16,.12,sx*.55+dx,deck-.22,zr-.06,darkMat); }
    // escarapelas (o la paraguaya)
    const k=I.ins||'ar'; for(const sx of [-1,1]){ st(w2Insignia(root,k,sx*(sw+.035),deck-.32,-1.45,sx>0?0:Math.PI,.85)); st(w2Insignia(tur,k,sx*(hw*.97+.01),th*.5,-hl*.25,sx>0?0:Math.PI,.75)); }
    if(I.rf){ const r=rz(cyl(tur,.07,.07,1.9,0,th+.12,hl*.1,10,mat),Math.PI/2); for(const sx of [-1,1]) rz(cyl(tur,.1,.1,.08,sx*.95,th+.12,hl*.1,10,darkMat),Math.PI/2); box(tur,.1,.12,.12,0,th+.04,hl*.1,darkMat); }
  }
  function insig(root,I,x,y,z,ryv,sc){ const k=I.ins; if(!k) return null; const g=w2Insignia(root,k,x,y,z,ryv,sc); if(g) st(g); return g; }

  // =================================== VCTP y Marder 1A3 (casco del TAM/Marder) ===================================
  // VCTP ("Vehículo de Combate Transporte de Personal", TAM): torre biplaza al medio con el Rh 202 de 20 mm en el mantelete, 2 troneras por lado,
  // 4 Wegmann por lado en el casco, escotillas de la tropa en el techo de atrás, puerta trasera y MAG a control remoto atrás.
  // Marder 1A3 (referencia "Marder 1A3" de 42manako): torre baja de dos con el 20 mm por fuera arriba a la derecha, MILAN, placas abulonadas
  // del 1A3 en la torre y en los costados del casco, cajón de estiba sobre la popa, escotillas de la tropa y rampa trasera.
  function ifvRest(t,M,I,mat,root,o){ const H=o.H, deck=o.deck, zf=o.zf, zr=o.zr, sw=o.sw, fy=o.fy, mard=o.mard;
    // popa: puerta (VCTP) o rampa (Marder), luces, ganchos
    { const zp=zr+.02; if(mard){ rbox(root,1.5,deck-fy+.25,.06,0,(fy+deck)/2-.12,zp-.03,mat,.02); for(const sx of [-1,1]) box(root,.05,deck-fy,.05,sx*.72,(fy+deck)/2-.12,zp-.07,darkMat); }
      else { rbox(root,1.0,.8,.05,-.2,(fy+deck)/2-.1,zp-.03,mat,.02); box(root,.05,.08,.12,.22,(fy+deck)/2,zp-.08,darkMat); epis(root,-.2,(fy+deck)/2+.15,zp-.06,Math.PI,mat); }
      for(const sx of [-1,1]){ H.tailL(root,sx*(sw-.15),deck-.28,zp-.03); H.shackle(root,sx*.7,.6,zr-.02,.72); } }
    { const e=rbox(root,.1,.26,.6,-(sw+.02),deck-.42,zf-1.55,darkMat,.03); for(let i=0;i<4;i++) box(root,.02,.2,.04,-(sw+.08),deck-.42,zf-1.8+i*.16,_steel); }
    // techo de la tropa: 4 escotillas (Marder) o 2 + periscopios; periscopios a los costados
    for(const [x,z] of mard?[[-.55,-1.9],[.55,-1.9],[-.55,-2.75],[.55,-2.75]]:[[-.5,-2.2],[.5,-2.2]]){ rbox(root,.75,.05,.7,x,deck+.025,z,mat,.02); box(root,.6,.03,.05,x,deck+.06,z-.25,darkMat); }
    for(const sx of [-1,1]) for(let i=0;i<3;i++) epis(root,sx*(sw-.25),deck+.04,-1.2-i*.75,sx*Math.PI/2,mat);
    if(!mard){ for(const sx of [-1,1]){ for(const z of [-1.4,-2.4]){ const p=rx(cyl(root,.09,.11,.12,sx*(sw+.02),deck-.4,z,10,darkMat),0); p.rotation.z=Math.PI/2; } // troneras
        const g=new THREE.Group(); g.position.set(sx*(sw-.1),deck+.02,zf-2.6); g.rotation.y=sx*.4; root.add(g); box(g,.18,.32,.5,0,.16,0,mat); for(let r=0;r<2;r++) for(let c=0;c<2;c++){ const tb=cyl(g,.045,.045,.24,sx*.06,.08+r*.14,-.1+c*.2,8,darkMat); tb.rotation.z=sx*1.15; } }
      mgMount(root,-.3,deck+.35,zr+.7,{post:.32,...MG_AA,op:false,face:Math.PI,seat:['commander']}); }                       // MAG a control remoto atrás
    else { for(const sx of [-1,1]) for(const [z,l] of [[.9,1.1],[-.35,1.2],[-1.6,1.2],[-2.75,1.0]]){ const pl=st(rbox(root,.07,.55,l,sx*(sw+.06),deck-.38,z,mat,.015)); for(const dz of [-l/2+.12,l/2-.12]) for(const dy of [-.18,.18]) bolt(root,sx*(sw+.1),deck-.38+dy,z+dz,'x',.022); }
      const b=rbox(root,1.9,.45,.55,0,deck+.25,zr+.32,_cv,.06); box(root,2.0,.05,.6,0,deck+.03,zr+.32,darkMat); }
    // ---- torre biplaza ----
    const tur=new THREE.Group(); tur.position.set(mard?.15:0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const plan=mard?[[-hw,-hl],[hw,-hl],[hw,hl*.35],[hw*.65,hl],[-hw*.65,hl],[-hw,hl*.35]]:[[-hw*.9,-hl],[hw*.9,-hl],[hw,-hl*.2],[hw*.7,hl],[-hw*.7,hl],[-hw,-hl*.2]];
    const tr=(y,k,dz=0)=>plan.map(([x,z])=>[x*k,y,z*k+dz]);
    fixW(loft(tur,[tr(0,1),tr(th*.55,1.02),tr(th,.82,-.05)],mat,true)).userData.turShell=1; cyl(tur,hw*.8,hw*.84,.07,0,-.02,0,20,darkMat);
    let G, gy;
    if(mard){ gy=th+.32; G=gunMount(t,tur,hw*.55,gy,hl*.1,M.gl,M.gr,mat,{shield:false});                                    // 20 mm por fuera, arriba a la derecha
      rbox(G.gp,.36,.34,1.3,0,0,-.2,mat,.04); rx(cyl(G.barrel,M.gr*1.6,M.gr*1.6,.35,0,0,M.gl-.12,10,darkMat),Math.PI/2); rbox(tur,.3,.3,.4,hw*.55,th+.1,hl*.1,mat,.03);
      for(const sx of [-1,1]) for(const dy of [-.12,.12]) for(const dz of [-.35,.35]) bolt(tur,sx*(hw+.06),th*.5+dy,dz,'x',.025);
      for(const sx of [-1,1]) st(rbox(tur,.06,th*.75,hl*1.5,sx*(hw+.04),th*.5,0,mat,.015));                                       // placas del 1A3
      { const mi=new THREE.Group(); mi.position.set(-hw-.25,th*.75,.1); tur.add(mi); rx(cyl(mi,.08,.08,1.2,0,.2,0,10,_cv),Math.PI/2); box(mi,.24,.28,.3,0,0,-.2,darkMat); box(mi,.04,.25,.04,0,-.12,.2,darkMat); }   // MILAN
      for(const sx of [-1,1]) for(let k=0;k<3;k++){ const c=cyl(tur,.04,.045,.26,sx*hw*.7,th*.55+k*.1,hl*.75,8,darkMat); c.rotation.x=1.0; } }
    else { gy=th*.45; G=gunMount(t,tur,0,gy,hl*.95,M.gl,M.gr,mat,{shield:false}); rbox(G.gp,.42,.34,.3,0,0,.05,mat,.04); rx(cyl(G.barrel,M.gr*1.7,M.gr*1.7,.3,0,0,M.gl-.1,10,darkMat),Math.PI/2);
      rx(cyl(G.gp,.022,.022,.2,.18,-.04,.2,6,darkMat),Math.PI/2); }
    { const cx=mard?-hw*.4:-hw*.45, cz=-hl*.2; cyl(tur,.28,.3,.18,cx,th+.06,cz,16,mat); for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; epis(tur,cx+Math.sin(a)*.3,th+.13,cz+Math.cos(a)*.3,a,mat); }
      const d=new THREE.Mesh(new THREE.SphereGeometry(.26,14,6,0,Math.PI*2,0,Math.PI/2),mat); d.scale.y=.3; d.position.set(cx,th+.15,cz); tur.add(d); }
    { const gx=mard?.1:hw*.45; cyl(tur,.25,.26,.06,gx,th,-hl*.25,14,mat); epis(tur,gx,th+.06,-hl*.25+.3,0,mat); }
    if(!mard) for(const sx of [-1,1]) arRoundel(tur,sx*(hw*.95+.01),th*.5,-hl*.1,sx>0?0:Math.PI,.6);
    H.antenna(t,tur,hw*.6,th,-hl*.8,2.2);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zf-.9,glL:1.1,engF:1});
    t.seatPos.driver=V3(.72,deck-.5,zf-1.0); t.seatPos.engine=V3(-.6,deck*.55,zf-1.2); t.seatPos.trans=V3(0,.7,zf-.35); }

  // =================================== M60A3 ===================================
  function m60a3(t,M,mat,root,lkL,lkR){ const a1=M.w2.ref==='m60a1', H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW;
    const tx=W/2-tw/2-.02, hb=tx-tw/2-.04, fy=1.12, sw=1.2;
    const WZ=[2.02,1.22,.42,-.38,-1.18,-1.98];
    dualGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.36,wR:.34,WZ,SZ:-2.95,SY:.74,SR:.33,IZ:2.86,IY:.62,IR:.31,RZ:[1.62,.22,-1.18],RY:.99,RR:.1,teeth:11,shock:1});
    // casco fundido: trompa redonda, glacis largo, costados verticales entre las orugas, techo, popa con la rejilla
    profMesh(root,[[2.9,fy-.04],[zr+.1,fy-.04],[zr,fy-.2],[zr,.5],[zr+.3,.42],[2.55,.42],[3.2,.72]],hb*2,0,mat);
    const yN=.92, zN=zf-.02, zG=1.35, sec=(z,h,y0,y1,r)=>{ const p=[]; const n=6; p.push([-h,y0,z],[h,y0,z]);
      for(let i=0;i<=n;i++){ const a=i/n*Math.PI/2; p.push([h-r+Math.cos(a)*r*0+(i===0?0:0)+r*(1-Math.cos(a))*0,y0,z]); } return p; };
    const RR=(z,h,y0,y1,c)=>{ const p=[[-h,y0,z],[h,y0,z]]; for(let i=0;i<=4;i++){ const a=i/4*Math.PI/2; p.push([h-c+Math.cos(a)*c,y1-c+Math.sin(a)*c,z]); }
      for(let i=0;i<=4;i++){ const a=Math.PI/2+i/4*Math.PI/2; p.push([-h+c+Math.cos(a)*c,y1-c+Math.sin(a)*c,z]); } return p; };
    const hull=fixW(loft(root,[RR(zN+.12,sw-.2,fy-.25,yN+.12,.1),RR(zN-.15,sw-.05,fy-.1,yN+.36,.2),RR(zG+.4,sw,fy-.1,deck-.08,.22),RR(zG,sw,fy-.1,deck,.14),RR(zr+.25,sw,fy-.1,deck,.08),RR(zr+.02,sw,fy-.1,deck-.08,.06)],mat,false));
    hull.userData.hullSide=1;
    const gA=Math.atan2(deck-(yN+.36),(zN-.15)-zG), gp=(u,h=0)=>({y:yN+.36+(deck-yN-.36)*u+h*Math.cos(gA),z:zN-.15-(zN-.15-zG)*u+h*Math.sin(gA)});
    // guardabarros anchos con los cajones de estiba, faros en caja con protector y barro al frente
    for(const sx of [-1,1]){ const xc=sx*(sw+(W/2-sw)/2), fw=W/2-sw+.02;
      st(box(root,fw,.04,L-.25,xc,fy,-.1,mat)); st(box(root,.04,.14,L-.25,sx*(W/2),fy-.05,-.1,mat));
      const ff=st(rx(box(root,fw,.04,.5,xc,fy-.1,zf-.08,mat),.45));
      for(const [z,l] of [[1.0,1.1],[-.25,1.0],[-1.45,1.0]]){ const b=rbox(root,fw-.12,.42,l,xc+sx*.02,fy+.23,z,mat,.03); box(b,.03,.03,l-.1,sx*(fw/2-.06),.12,0,darkMat); for(const dz of [-l*.3,l*.3]) box(b,.04,.08,.06,sx*(fw/2-.05),.05,dz,darkMat); }
      const hg=new THREE.Group(); hg.position.set(sx*(sw+.28),fy+.02,zf-.32); root.add(hg); rbox(hg,.36,.26,.22,0,.13,0,mat,.03);
      for(const dx of [-.08,.08]){ cyl(hg,.055,.055,.02,dx,.15,.115,10,lens).rotation.x=Math.PI/2; }
      for(const dx of [-.17,.17]) box(hg,.03,.34,.03,dx,.17,.13,darkMat); box(hg,.37,.03,.03,0,.34,.13,darkMat);
      H.shackle(root,sx*.6,.66,zf+.08,.85); }
    // conductor al medio con 3 periscopios; tapas y rejillas del motor; popa
    { const p=gp(.96,.03); cyl(root,.36,.38,.07,0,deck+.03,zG-.3,16,mat); for(const a of [-.5,0,.5]) epis(root,Math.sin(a)*.4,deck+.08,zG-.3+Math.cos(a)*.38,a,mat); }
    for(let i=0;i<2;i++){ const z=-1.25-i*.95; H.grille(root,0,deck+.01,z,1.7,.78,9,mat); for(const sx of [-1,1]) bolt(root,sx*.92,deck+.03,z,'y'); }
    for(const sx of [-1,1]){ rbox(root,.6,.04,.7,sx*.55,deck+.02,-.2,mat,.02); box(root,.1,.04,.04,sx*.55,deck+.05,.1,darkMat); }
    { const zp=zr+.01; box(root,sw*2-.1,.55,.04,0,deck-.4,zp,darkMat); for(let i=0;i<10;i++) box(root,sw*2-.2,.03,.04,0,deck-.62+i*.05,zp-.02,mat);
      for(const sx of [-1,1]){ H.tailL(root,sx*(sw-.1),deck-.1,zp-.02); H.shackle(root,sx*.6,.62,zr-.04,.8); box(root,.3,.3,.3,sx*.85,fy-.2,zp-.1,mat); } }
    insig(root,I,(sw+.02),deck-.32,.2,0,.9); insig(root,I,-(sw+.02),deck-.32,.2,Math.PI,.9);
    // ---- torre "nariz de aguja" ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur);
    const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const plan=[[-hw*.97,-hl],[hw*.97,-hl],[hw,-hl*.45],[hw*.95,hl*.1],[hw*.55,hl*.72],[hw*.3,hl],[-hw*.3,hl],[-hw*.55,hl*.72],[-hw*.95,hl*.1],[-hw,-hl*.45]];
    const tr=(y,k,dz,kz=1)=>plan.map(([x,z])=>[x*k,y,z*kz*k+dz]);
    const shell=fixW(loft(tur,[tr(0,.92,-.08,.96),tr(th*.32,1,0),tr(th*.72,.93,-.12),tr(th,.78,-.32,.94)],mat,false)); shell.userData.turShell=1;
    cyl(tur,hw*.8,hw*.84,.08,0,-.02,-.2,24,darkMat);
    // orejas del telémetro óptico (tapadas en el A3)
    for(const sx of [-1,1]){ const e=new THREE.Mesh(new THREE.SphereGeometry(.17,12,8),mat); e.scale.set(.6,1,1); e.position.set(sx*hw*.86,th*.58,hl*.12); tur.add(e); }
    // mantelete y cañón M68 con manga térmica, evacuador
    const gy=th*.36, G=gunMount(t,tur,0,gy,hl*.96,M.gl,M.gr,mat,{shield:false});
    rbox(G.gp,.66,.5,.32,0,0,.02,mat,.06); rx(cyl(G.gp,.17,.2,.3,0,0,.28,14,mat),Math.PI/2);
    rx(cyl(G.gp,.022,.022,.18,.26,.02,.24,6,darkMat),Math.PI/2);
    if(!a1){ rx(cyl(G.barrel,M.gr*1.35,M.gr*1.35,M.gl*.62,0,0,M.gl*.33+.12,12,mat),Math.PI/2); for(let z=.5;z<M.gl*.62;z+=.55) rx(cyl(G.barrel,M.gr*1.48,M.gr*1.48,.04,0,0,z+.12,12,darkMat),Math.PI/2);
      rx(cyl(G.barrel,M.gr*1.8,M.gr*1.8,.6,0,0,M.gl*.76,14,mat),Math.PI/2); rx(cyl(G.barrel,M.gr*1.3,M.gr*1.3,M.gl*.2,0,0,M.gl*.92,12,mat),Math.PI/2); }
    else { rx(cyl(G.barrel,M.gr*1.75,M.gr*1.75,.58,0,0,M.gl*.72,14,darkMat),Math.PI/2); rx(cyl(G.barrel,M.gr*1.25,M.gr*1.75,.1,0,0,M.gl*.72-.34,14,darkMat),Math.PI/2); rx(cyl(G.barrel,M.gr*1.75,M.gr*1.25,.1,0,0,M.gl*.72+.34,14,darkMat),Math.PI/2); }   // A1: tubo desnudo con el evacuador
    // reflector AN/VSS-1 sobre el mantelete
    { const s=rbox(G.gp,.62,.5,.36,0,.52,.04,mat,.05); box(s,.5,.4,.02,0,0,.185,lens); for(const sx of [-1,1]) box(G.gp,.05,.25,.08,sx*.22,.24,.05,darkMat); }
    // cúpula M19 del jefe a la derecha (-x) con la M85 y bloques de visión; escotilla y aro del cargador a la izquierda
    { const cx=-hw*.42, cz=-hl*.3, cg=new THREE.Group(); cg.position.set(cx,th-.04,cz); tur.add(cg);
      cyl(cg,.5,.52,.4,0,.2,0,20,mat); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2+.2; if(Math.abs(Math.sin(a))<.2&&Math.cos(a)>0) continue; const b=rbox(cg,.18,.12,.08,Math.sin(a)*.5,.22,Math.cos(a)*.5,mat,.02); b.rotation.y=a; box(b,.14,.06,.015,0,0,.04,lens); }
      const d=new THREE.Mesh(new THREE.SphereGeometry(.48,16,6,0,Math.PI*2,0,Math.PI/2),mat); d.scale.y=.3; d.position.set(0,.4,0); cg.add(d);
      rbox(cg,.3,.2,.28,0,.24,.45,mat,.04);
      mgMount(cg,0,.24,.52,{cal:12.7,yaw:[-.3,.3],pitch:[-.15,.9],len:.95,op:false,seat:['commander']}); }
    { const lx=hw*.45, lz=-hl*.25; cyl(tur,.32,.34,.07,lx,th*.94,lz,16,mat); box(tur,.45,.03,.05,lx,th*.94+.05,lz-.06,darkMat); epis(tur,lx,th*.97,lz+.42,0,mat); }
    // mira del apuntador (telémetro láser) en el techo a la derecha adelante, lanzahumos M239, argollas, antenas, canasto grande
    { const s=rbox(tur,.32,.22,.4,-hw*.38,th*.88+.08,hl*.32,mat,.04); box(s,.22,.12,.02,0,.02,.2,lens); }
    if(!a1) for(const sx of [-1,1]){ const g=new THREE.Group(); g.position.set(sx*hw*.82,th*.62,hl*.32); g.rotation.y=sx*.55; tur.add(g); box(g,.1,.3,.42,0,0,0,mat);
      for(let r=0;r<2;r++) for(let c=0;c<3;c++){ const tb=cyl(g,.04,.04,.24,sx*.06,-.08+r*.16,-.14+c*.14,8,darkMat); tb.rotation.z=sx*1.1; } }
    H.liftEyes(tur,[[hw*.7,th*.8,hl*.2],[-hw*.7,th*.8,hl*.2],[hw*.7,th*.7,-hl*.85],[-hw*.7,th*.7,-hl*.85]]);
    H.antenna(t,tur,hw*.7,th*.8,-hl*.92,2.4); cyl(tur,.04,.05,.07,-hw*.7,th*.8,-hl*.92,8,darkMat); cyl(tur,.01,.01,2.2,-hw*.7,th*.8+1.1,-hl*.92,4,darkMat);
    { const z0=-hl+.05, zb=z0-.7, y0=th*.15, y1=th*.75, bw=hw*.92;
      for(const sx of [-1,1]){ tube(tur,[sx*bw,y0,z0],[sx*bw,y0,zb],.025); tube(tur,[sx*bw,y1,z0],[sx*bw,y1,zb],.025); tube(tur,[sx*bw,y0,zb],[sx*bw,y1,zb],.025);
        tube(tur,[sx*bw,y0,z0+.4],[sx*bw,y1,z0+.4],.025); }
      tube(tur,[-bw,y0,zb],[bw,y0,zb],.025); tube(tur,[-bw,y1,zb],[bw,y1,zb],.025); for(let i=1;i<6;i++) tube(tur,[-bw+i*bw/3,y0,zb],[-bw+i*bw/3,y1,zb],.012);
      box(tur,bw*2,.02,.7,0,y0,(z0+zb)/2,darkMat); rbox(tur,bw*1.1,.32,.5,-.25,y0+.17,(z0+zb)/2,_cv,.1); rbox(tur,.5,.3,.45,bw*.55,y0+.16,(z0+zb)/2,_cv,.06); }
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zG-.4,glL:1.2});
    t.topH=deck+th+.45;
  }

  // =================================== T-62M y T-55AM ===================================
  function sov(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, t62=I.ref==='t62m', ti=I.ref==='tiran', L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW;
    const tx=W/2-tw/2-.02, hb=tx-tw/2-.05, fy=1.0, sw=W/2-.02, wR=.41, wy=.43;
    const WZ=t62?[2.2,1.32,.44,-.68,-1.86]:[1.98,1.1,.22,-.66,-1.6];
    const IZ=zf-.34, IY=.5, IR=.3, SZ=zr+.36, SY=.62, SR=.3;
    const prof=[[IZ,IY+IR+.04]]; WZ.forEach(z=>prof.push([z,wy+wR+.04])); prof.push([SZ,SY+SR+.04],[SZ-SR-.04,SY],[SZ+.12,SY-SR-.02],[WZ[WZ.length-1],0],[WZ[0],0],[IZ-.12,IY-IR-.02],[IZ+IR+.04,IY]);
    for(const s of [-1,1]){ const x=s*tx; trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.07);
      for(let k=0;k<26;k++){ const z=WZ[WZ.length-1]-.4+k*(WZ[0]-WZ[WZ.length-1]+.8)/25; box(root,.07,.06,.07,x,.09,z,darkMat); }
      for(let i=0;i<WZ.length;i++){ const z=WZ[i], w=dWheel(root,x,wy,z,wR,mat,{rim:.86,holes:0}); for(const dx of [-tw*.26,tw*.26]) cyl(w,wR*.9,wR*.9,.07,0,dx,0,18,_rub);
        // rueda "estrella" de 6 rayos (T-55) o con los huecos grandes (T-62)
        for(let k=0;k<(t62?6:6);k++){ const a=k/6*Math.PI*2+.26, hole=new THREE.Mesh(new THREE.CircleGeometry(t62?.1:.07,10),darkMat);
          hole.position.set(s*(tw/2+.01),Math.sin(a)*wR*.55,Math.cos(a)*wR*.55); hole.rotation.y=s*Math.PI/2; w.add(hole); }
        cyl(w,wR*.24,wR*.24,tw+.06,0,0,0,10,mat); cyl(w,wR*.1,wR*.1,tw+.12,0,0,0,6,darkMat);
        rx(box(root,.1,.11,.5,s*(hb+.06),wy+.12,z+.22,mat),-.4); }
      sprocketT(root,x,SY,SZ,SR,14,mat); rz(cyl(root,.17,.21,.2,s*(hb+.08),SY,SZ,12,mat),Math.PI/2);
      { const w=dWheel(root,x,IY,IZ,IR,mat,{rim:.8,holes:6}); cyl(w,IR*.3,IR*.3,tw+.04,0,0,0,10,mat); } }
    // casco bajo: trompa en cuña (glacis bajo) y panza
    const zN=zf-.08, yN=.78;
    profMesh(root,[[zN,fy-.02],[zr+.1,fy-.02],[zr,fy-.18],[zr,.48],[zr+.3,.4],[zf-.62,.4],[zf,yN-.08]],hb*2,0,mat);
    // casco alto: glacis largo a 60°, costados verticales a todo el ancho (con los guardabarros), techo plano, popa inclinada
    const zG=zN-(deck-yN)/Math.tan(30*Math.PI/180);
    const hull=fixW(loft(root,[RT(zN,sw-.25,sw-.3,yN-.06,yN+.02),RT(zG,sw-.02,sw-.02,fy-.04,deck),RT(zr+.3,sw-.02,sw-.02,fy-.04,deck),RT(zr+.04,sw-.04,sw-.04,fy+.04,deck-.18)],mat,true));
    hull.userData.hullSide=1;
    const gA=Math.atan2(deck-yN,zN-zG), gp=(u,h=0)=>({y:yN+(deck-yN)*u+h*Math.cos(gA),z:zN-(zN-zG)*u+h*Math.sin(gA)});
    const onG=(m,u,h=0)=>{ const p=gp(u,h); m.position.y=p.y; m.position.z=p.z; m.rotation.x=gA; return m; };
    // rompeolas en V sobre el glacis, chapa adicional del AM y del M, faros, ganchos
    { const g=onG(new THREE.Group(),.42,.02); root.add(g); for(const sx of [-1,1]){ const b=box(g,1.05,.16,.05,sx*.5,.08,0,mat); b.rotation.y=sx*.42; } }
    { const g=onG(new THREE.Group(),.14,.06); root.add(g); const ap=rbox(g,sw*1.65,.12,.9,0,0,0,mat,.03); for(const sx of [-1,1]) for(const dz of [-.3,.3]) bolt(g,sx*1.05,.07,dz,'y',.04); }
    for(const sx of [-1,1]){ const p=gp(.72,.05); const h=cyl(root,.09,.08,.14,sx*(sw-.35),p.y+.03,p.z,10,mat); h.rotation.x=Math.PI/2-.3; cyl(root,.07,.07,.01,sx*(sw-.35),p.y+.05,p.z+.075,10,lens).rotation.x=Math.PI/2-.3;
      H.shackle(root,sx*.75,.55,zf-.02,.8); }
    // conductor adelante a la izquierda (+x)
    { cyl(root,.3,.32,.06,.55,deck+.03,zG-.4,14,mat); epis(root,.55,deck+.06,zG-.08,0,mat); epis(root,.75,deck+.06,zG-.1,.4,mat); }
    // guardabarros: tanques de combustible y cajones a la derecha (-x), cajones a la izquierda; faldones de goma
    for(const [z,l] of [[.95,.9],[-.05,.9],[-1.05,.9]]){ const tk=rbox(root,.42,.42,l,-(sw-.25),deck+.2,z,mat,.06); box(tk,.44,.03,.04,0,.12,l/2-.06,darkMat); box(tk,.44,.03,.04,0,.12,-l/2+.06,darkMat); }
    for(const [z,l] of [[1.1,.7],[.25,.7],[-1.1,1.0]]) rbox(root,.4,.36,l,(sw-.24),deck+.18,z,mat,.03);
    if(!t62&&!ti) for(const sx of [-1,1]){ const x=sx*(sw+.01), n=8, z0=zf-.85, z1=zr+.55;
      for(let i=0;i<n;i++){ const zz=z0-(i+.5)*(z0-z1)/n; st(box(root,.03,.42,(z0-z1)/n-.04,x,fy-.18,zz,_rub)); } }
    // cubierta del motor: rejillas, tapa del ventilador; popa con los tambores y el tronco
    H.grille(root,0,deck+.01,zr+1.2,1.9,.8,9,mat); { const c=cyl(root,.32,.34,.04,.6,deck+.02,zr+2.15,16,mat); box(root,.9,.03,.3,-.4,deck+.02,zr+2.15,darkMat); }
    for(const sx of [-1,1]){ const d=rz(cyl(root,.29,.29,.88,sx*.72,deck-.12,zr-.24,16,mat),Math.PI/2); for(const k of [-.3,0,.3]) cyl(d,.3,.3,.03,0,k,0,16,darkMat);
      for(const dx of [-.3,.3]) box(root,.05,.5,.24,sx*.72+dx,deck-.2,zr-.1,darkMat); H.tailL(root,sx*(sw-.2),deck-.25,zr+.02); }
    { const lg=rz(cyl(root,.11,.11,W-.3,0,deck+.08,zr+.45,10,_wd),Math.PI/2); }
    // escape a la izquierda, sobre el guardabarros
    { const e=rbox(root,.14,.2,.5,sw-.02,fy+.14,zr+1.5,darkMat,.04); }
    insig(root,I,sw,deck-.25,0,0,.8); insig(root,I,-sw,deck-.25,0,Math.PI,.8);
    // ---- torre de domo ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur);
    const th=M.th, hw=M.tw/2, hl=M.tl/2;
    { const g=new THREE.SphereGeometry(1,28,12,0,Math.PI*2,0,Math.PI/2), P=g.attributes.position;
      for(let i=0;i<P.count;i++){ let x=P.getX(i), y=P.getY(i), z=P.getZ(i); const fl=Math.min(1,y*1.25);                 // techo aplastado
        x*=hw; z*=z>0?hl*1.04:hl*.96; y=Math.pow(y,1.15)*th; if(z<0&&!t62) z*=1+.06*(1-y/th); P.setXYZ(i,x,y,z); }
      g.computeVertexNormals(); const m=new THREE.Mesh(g,mat); m.castShadow=m.receiveShadow=true; tur.add(m); m.userData.turShell=1; }
    cyl(tur,hw*.94,hw*.98,.08,0,0,0,24,darkMat);
    if(!ti) brows(tur,hw,hl,th,mat);
    // mantelete y cañón (115 mm U-5TS del T-62 con el evacuador a un tercio; 100 mm D-10T2S del T-55 con el evacuador en la boca)
    const gy=th*.34, G=gunMount(t,tur,0,gy,hl*.92,M.gl,M.gr,mat,{shield:false});
    { const m=new THREE.Mesh(new THREE.SphereGeometry(.34,14,10,0,Math.PI*2,0,Math.PI/2),mat); m.rotation.x=Math.PI/2; m.scale.set(1,.7,.9); m.position.z=.05; G.gp.add(m); }
    rx(cyl(G.gp,.022,.022,.22,.24,.04,.3,6,darkMat),Math.PI/2);
    if(t62){ rx(cyl(G.barrel,M.gr*1.35,M.gr*1.35,M.gl*.5,0,0,M.gl*.27+.12,12,mat),Math.PI/2); rx(cyl(G.barrel,M.gr*1.8,M.gr*1.8,.6,0,0,M.gl*.64,14,darkMat),Math.PI/2); }
    else if(ti){ rx(cyl(G.barrel,M.gr*1.75,M.gr*1.75,.6,0,0,M.gl*.6,14,darkMat),Math.PI/2); rx(cyl(G.barrel,M.gr*1.25,M.gr*1.25,M.gl*.25,0,0,M.gl*.86,12,mat),Math.PI/2); }   // L7 de 105 mm
    else rx(cyl(G.barrel,M.gr*1.7,M.gr*1.7,.55,0,0,M.gl*.88,14,darkMat),Math.PI/2);
    // telémetro láser KTD-2 sobre el mantelete, reflector L-2 a la derecha (-x)
    if(ti){ const m=rbox(G.gp,.22,.2,.5,.08,.36,.1,darkMat,.03); rx(cyl(G.gp,.035,.035,.9,.08,.38,.7,8,darkMat),Math.PI/2); box(G.gp,.06,.16,.06,.08,.24,.1,darkMat); }   // .50 sobre el cañón (israelí)
    else { const k=rbox(G.gp,.32,.2,.36,0,.36,.08,mat,.04); box(k,.2,.1,.02,0,0,.185,lens); box(G.gp,.06,.16,.06,0,.24,.08,darkMat); }
    if(!ti){ const r=new THREE.Group(); r.position.set(-.55,gy+.22,hl*.88); tur.add(r); const c=rx(cyl(r,.2,.2,.28,0,0,0,16,mat),Math.PI/2); cyl(r,.17,.17,.01,0,0,.145,16,lens).rotation.x=Math.PI/2;
      box(r,.06,.22,.06,0,-.18,-.05,darkMat); }
    // cúpula del jefe a la izquierda (+x) con el reflector OU-3; escotilla del cargador a la derecha con la DShK
    { const cx=hw*.4, cz=-hl*.12; cyl(tur,.34,.37,.16,cx,th*.9+.04,cz,16,mat); epis(tur,cx+.1,th*.9+.14,cz+.32,0,mat); epis(tur,cx-.2,th*.9+.14,cz+.28,-.6,mat);
      const d=new THREE.Mesh(new THREE.SphereGeometry(.3,14,6,0,Math.PI*2,0,Math.PI/2),mat); d.scale.y=.3; d.position.set(cx,th*.9+.12,cz); tur.add(d);
      const o=rx(cyl(tur,.08,.08,.12,cx-.22,th*.9+.22,cz+.18,10,mat),Math.PI/2); }
    { const lx=-hw*.42, lz=-hl*.25; cyl(tur,.32,.34,.07,lx,th*.88,lz,16,mat); box(tur,.42,.03,.05,lx,th*.88+.05,lz-.05,darkMat);
      mgMount(tur,lx,th*.88+.42,lz+.15,{post:.36,cal:12.7,...MG_AA,seat:['loader','commander']}); }
    // lanzahumos 902B: 4 por lado en el frente de la torre
    if(ti){ const z0=-hl+.1, zb=z0-.85, y0=th*.12, y1=th*.62, bw=hw*.88;                      // cesto israelí grande atrás, con bolsas y lona
      for(const sx of [-1,1]){ tube(tur,[sx*bw,y0,z0],[sx*bw,y0,zb],.025); tube(tur,[sx*bw,y1,z0],[sx*bw,y1,zb],.025); tube(tur,[sx*bw,y0,zb],[sx*bw,y1,zb],.025); }
      tube(tur,[-bw,y0,zb],[bw,y0,zb],.025); tube(tur,[-bw,y1,zb],[bw,y1,zb],.025); for(let i=1;i<7;i++) tube(tur,[-bw+i*bw/3.5,y0,zb],[-bw+i*bw/3.5,y1,zb],.012);
      box(tur,bw*2,.02,.85,0,y0,(z0+zb)/2,darkMat); rbox(tur,bw*1.2,.36,.6,-.2,y0+.2,(z0+zb)/2,_cv,.12); rbox(tur,.6,.3,.5,bw*.6,y0+.16,(z0+zb)/2,_cv,.08);
      for(const sx of [-1,1]){ const g=new THREE.Group(); g.position.set(sx*hw*.86,th*.5,hl*.15); g.rotation.y=sx*.5; tur.add(g); box(g,.12,.26,.36,0,0,0,mat); for(let c=0;c<3;c++){ const tb=cyl(g,.04,.04,.22,sx*.06,0,-.1+c*.1,8,darkMat); tb.rotation.z=sx*1.1; } } }
    if(!ti) for(const sx of [-1,1]) for(let i=0;i<4;i++){ const a=sx*(.62+i*.13), x=Math.sin(a)*hw*.86, z=Math.cos(a)*hl*.8, c=cyl(tur,.04,.045,.3,x,th*.55,z,8,darkMat);
      c.rotation.order='YXZ'; c.rotation.y=a; c.rotation.x=1.05; }
    // portañuela de las vainas atrás, ventilador, pasamanos, antena, cajón trasero
    rbox(tur,.4,.28,.06,0,th*.45,-hl+.04,darkMat,.02);
    { const v=new THREE.Mesh(new THREE.SphereGeometry(.12,10,6,0,Math.PI*2,0,Math.PI/2),mat); v.position.set(0,th*.97,hl*.25); tur.add(v); }
    for(const sx of [-1,1]) tube(tur,[sx*hw*.9,th*.42,hl*.2],[sx*hw*.82,th*.42,-hl*.55],.02);
    H.antenna(t,tur,hw*.55,th*.75,-hl*.55,2.4);
    rbox(tur,.9,.32,.3,.2,th*.38,-hl-.06,mat,.04);
    // números tácticos: los pone realismo.js
    H.finish(t,M,I,tur,G,deck,{gy,cup:0,drvZ:zG-.45,glL:1.2});
    t.topH=deck+th+.2;
  }
})();
