/* ---------- T-34 mod. 1941, T-34-85, SU-100 y KV-1 mod. 1941 rehechos (08/12/2026, pedido de Sebastián con la línea soviética de War
   Thunder: "buscame los siguientes tanques para también mejorarlos"; por código con las ayudas de usa44.js en window.U44) ----------
   Referencias de Sketchfab (solo para mirar): "T-34-76 (mod.1941)" de delovoy_ilyxa, "T-34-85 Soviet Medium Tank" de kuznetsov_bogdan,
   "Kv-1 (КВ-1)" de Artem.Goyko; del SU-100 la búsqueda no trajo nada útil (se hizo con el casco del T-34-85 y las medidas de Tank
   Encyclopedia). El KV-2 y el IS-2 no se tocan: ya estaban rehechos con referencias (22/11/2026).
   Envuelve buildW2 por M.w2.ref: 't34' (Christie de 5 ruedas de 830 mm con goma, tensora adelante, motriz de rodillos atrás, sin rodillos de
   retorno; casco con glacis a 60°, costados inclinados sobre las orugas, escotilla del conductor y rótula de la DT en el glacis, faro, barandas,
   popa inclinada con la tapa de la transmisión y los dos escapes; torre "pirozhok" de 1941 con el cesto sobre el motor, mantelete del F-34,
   escotilla grande y periscopios), 't3485' (mismo casco, torre fundida grande de tres hombres con cúpula y ventiladores, 85 mm), 'su100'
   (casco del T-34 con la casamata que sigue el glacis, cúpula del jefe saliendo a la derecha, mantelete del D-10S corrido a la derecha,
   tanques de combustible atrás) y 'kv1' (6 ruedas chicas con barras de torsión, 3 rodillos, motriz atrás; casco de cajón con guardabarros
   anchos y cajones, visor y rótula; torre soldada de 1941 con el cesto inclinado, la DT trasera y las chapas abulonadas del "ekranami"). */
(()=>{
  const setM=(k,o,w)=>{ const V=VEH[k]; if(!V||!V.m) return; Object.assign(V.m,o); V.m.w2=Object.assign({},V.m.w2,w); };
  setM('t34',{L:5.92,W:3.0,H:2.45,tz:.48,tw:1.82,th:.72,tl:2.2,gl:3.15,gr:.042},{deck:1.62,trW:.5,ref:'t34'});
  setM('t3485',{L:6.1,W:3.0,H:2.72,tz:.28,tw:2.15,th:.82,tl:2.75,gl:4.15,gr:.05},{deck:1.62,trW:.5,ref:'t3485'});
  setM('su100',{L:6.1,W:3.0,H:2.25,tz:1.75,gl:4.6,gr:.056},{deck:1.62,trW:.5,ref:'su100'});
  setM('kv1',{L:6.75,W:3.32,H:2.71,tz:.15,tw:2.2,th:.88,tl:2.55,gl:3.2,gr:.045},{deck:1.78,trW:.7,ref:'kv1'});

  const REFS={t34,t3485:t34,su100:t34,kv1};
  const _b=buildW2;
  buildW2=function(t,M,mat,root,lkL,lkR){ const f=M&&M.w2&&REFS[M.w2.ref]; if(!f||!window.U44) return _b.apply(this,arguments); return f(t,M,mat,root,lkL,lkR); };

  const U=()=>window.U44, loft=(...a)=>window.loftBT(...a), fixW=m=>window.fixWindingBT(m);
  const _rub=new THREE.MeshLambertMaterial({color:0x1c1c1a}), _steel=new THREE.MeshLambertMaterial({color:0x3a3a36}), _wd=new THREE.MeshLambertMaterial({color:0x6b5236});
  const R=(z,hb,ht,y0,y1)=>[[-hb,y0,z],[hb,y0,z],[ht,y1,z],[-ht,y1,z]];
  function rail(p,x0,y0,z0,x1,y1,z1){ const a=new THREE.Vector3(x0,y0,z0), b=new THREE.Vector3(x1,y1,z1), L=a.distanceTo(b);
    const c=cyl(p,.018,.018,L,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,5,_steel); c.lookAt(b); c.rotateX(Math.PI/2);
    for(const q of [a,b]) cyl(p,.018,.018,.08,q.x,q.y-.03,q.z,5,_steel); }
  function bowMG(root,x,y,z,mat,ga){ const s=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),mat); s.scale.z=.55; s.position.set(x,y,z); s.rotation.x=-ga; root.add(s);
    mgMount(root,x,y,z+.04,{ball:.1,mat,yaw:[-.42,.42],pitch:[-.2,.26],len:.36,seat:['mg1','codriver']}); }
  function cable(p,x,y,z0,z1){ const c=cyl(p,.025,.025,Math.abs(z0-z1),x,y,(z0+z1)/2,6,_steel); c.rotation.x=Math.PI/2; }

  // ---- Christie: ruedas grandes, sin rodillos de retorno, la oruga se apoya arriba de las ruedas ----
  function christie(root,lkL,lkR,mat,o){ const {tx,tw,hb,wy,wR,WZ,SZ,SY,SR,IZ,IY,IR}=o, tY=wy+wR+.04;
    const prof=[[IZ,IY+IR+.04]]; WZ.forEach(z=>prof.push([z,tY])); prof.push([SZ,SY+SR+.04],[SZ-SR-.04,SY],[SZ+.12,SY-SR-.02],[WZ[WZ.length-1],0],[WZ[0],0],[IZ-.12,IY-IR-.02],[IZ+IR+.04,IY]);
    for(const s of [-1,1]){ const x=s*tx;
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.06);
      for(let k=0;k<18;k++){ const z=WZ[WZ.length-1]-.3+k*(WZ[0]-WZ[WZ.length-1]+.6)/17; box(root,.06,.08,.08,x,.1,z,darkMat); }      // dientes guía
      for(const z of WZ){ const w=dWheel(root,x,wy,z,wR,mat,{rim:.8,holes:o.holes||8}); for(const d of [-tw*.17,tw*.17]) cyl(w,wR,wR,.05,0,d,0,18,_rub); cyl(w,wR*.3,wR*.3,tw+.04,0,0,0,10,mat);
        const a=box(root,.1,.12,.5,s*(hb+.06),wy+.18,z-.18,mat); a.rotation.x=.55; }                                         // brazo del Christie
      // motriz de rodillos (sin dientes: engancha la guía de la oruga)
      { const sp=wheel(root,x,SY,SZ,SR); cyl(sp,SR*.85,SR*.85,tw+.02,0,0,0,14,mat); for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; cyl(sp,.05,.05,tw+.06,Math.cos(a)*SR*.75,0,Math.sin(a)*SR*.75,6,darkMat); } cyl(sp,SR*.3,SR*.3,tw+.1,0,0,0,8,darkMat); }
      { const w=dWheel(root,x,IY,IZ,IR,mat,{rim:.85,holes:6}); cyl(w,IR*.3,IR*.3,tw,0,0,0,8,mat); } } }

  // ================= T-34 (1941 y 85) y SU-100 =================
  function t34(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, r=I.ref, L=M.L, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.2, hb=.92, fy=.98, sb=1.5, st=1.02;
    const dz=(L-5.92)/2;
    christie(root,lkL,lkR,mat,{tx,tw,hb,wy:.42,wR:.415,WZ:[1.62+dz,.8+dz*.5,-.02,-.84-dz*.5,-1.66-dz],SZ:zr+.32,SY:.6,SR:.32,IZ:zf-.32,IY:.62,IR:.3,holes:r==='t34'?8:0});
    // casco: glacis largo a 60°, chapa baja, costados inclinados sobre las orugas, popa inclinada
    const zA=zf-.04, yA=.72, gA=60*Math.PI/180, zG=zA-(deck-yA)*Math.tan(gA), zB=zr+.55, yB=deck-.05;
    profMesh(root,[[zA-.4,fy],[zr+.3,fy],[zr+.05,.62],[zr+.25,.38],[zf-.55,.38],[zA+.04,yA-.04],[zA,yA]],hb*2,0,mat);
    const sid=r==='su100'?0:1, hull=fixW(loft(root,[R(zA,sb-.1,sb-.1,fy-.03,yA+.03),R(zG,sb,st,fy-.03,deck),R(zB,sb,st,fy-.03,deck),R(zr+.02,sb,st,fy-.03,deck-.55)],mat,true)); hull.userData.hullSide=1;
    const gp=(u,h=0)=>({y:yA+(deck-yA)*u+h*Math.sin(gA),z:zA-(zA-zG)*u+h*Math.cos(gA)});
    box(root,st*2,.04,.06,0,deck-.01,zG-.02,darkMat);
    if(r!=='su100'){ const p=gp(.55,.04), h=rbox(root,.6,.08,.5,.46,p.y,p.z,mat,.03); h.rotation.set(-(Math.PI/2-gA),0,0);   // escotilla del conductor
      for(const dx of [-.15,.15]) box(h,.12,.04,.06,dx,.05,.12,darkMat);
      const q=gp(.5,.02); bowMG(root,-.5,q.y,q.z,mat,gA-Math.PI/2); }
    { const p=gp(.82,.05); U().headlight(root,.75,p.y,p.z,false); }
    for(const sx of [-1,1]){ U().shackle(root,sx*.62,.62,zf-.06,.8);
      rail(root,sx*(st+.12),deck-.32,zG-.1,sx*(st+.12),deck-.32,zB+.2); rail(root,sx*(st+.18),deck-.55,zG-.4,sx*(st+.18),deck-.55,zB+.4); }  // barandas para la infantería
    // cubierta del motor: rejilla con persianas, tapa, eslabones de repuesto en la popa, dos escapes
    U().grille(root,0,deck+.005,zB+.45,1.3,.8,8,mat); rbox(root,.9,.05,.5,0,deck+.02,zB+1.15,mat,.02);
    { const ra=Math.atan2(.55,zB-zr), pr=box(root,1.5,.03,.6,0,deck-.28,(zB+zr)/2,_steel); pr.rotation.x=-ra;
      const tap=cyl(root,.33,.33,.05,0,deck-.3,(zB+zr)/2+.02,20,mat); tap.rotation.x=Math.PI/2-ra; }               // tapa redonda de la transmisión
    for(const sx of [-1,1]){ const e=cyl(root,.07,.09,.22,sx*.62,deck-.45,zr-.02,10,_steel); e.rotation.x=Math.PI/2-.6; U().shackle(root,sx*.75,.6,zr-.04); }
    if(r!=='t34') for(const sx of [-1,1]){ const f=cyl(root,.2,.2,.75,sx*(st+.05),deck-.28,zB-.1,14,mat); f.rotation.x=Math.PI/2; for(const dd of [-.22,.22]){ const b=cyl(root,.21,.21,.04,sx*(st+.05),deck-.28,zB-.1+dd,14,_steel); b.rotation.x=Math.PI/2; } }  // tanques de combustible
    for(let i=0;i<3;i++) box(root,.35,.04,.15,.9,deck-.2-i*.12,zr+.18,darkMat);
    cable(root,-1.1,deck+.04,zG-.3,zB+.3); U().tools(root,1.15,deck+.03,zG-.5,mat);
    if(r==='su100') return su100(t,M,I,mat,root,{zA,yA,zG,gA,deck,st,sb,fy,zB});
    // ---- torre ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    if(r==='t34'){ // torre 1941: muy inclinada, frente redondeado, cesto saliendo atrás
      const tm=fixW(loft(tur,[R(hl*.92,hw*.6,hw*.42,th*.1,th*.82),R(hl*.6,hw*.92,hw*.62,0,th),R(-hl*.55,hw,hw*.7,0,th),R(-hl,hw*.82,hw*.62,th*.12,th*.96)],mat,true)); tm.userData.turShell=1;
      rbox(tur,hw*1.15,.05,hl*.9,0,th+.01,-hl*.3,mat,.02);                                                              // escotilla grande
      for(const sx of [-1,1]){ U().periscope(tur,sx*hw*.45,th+.02,hl*.25,mat); const pp=cyl(tur,.05,.05,.05,sx*hw*.82,th*.5,-hl*.2,8,mat); pp.rotation.z=Math.PI/2; }
      U().antenna(t,root,-1.15,deck-.1,zG-.2,1.6);
    } else { // torre fundida del 85: tres hombres, cúpula a la izquierda, ventiladores
      U().turShape(tur,{hw,hl,th,e:.62,front:.22,bust:.18,bustW:.7,taper:.84},mat);
      U().cupola(tur,hw*.42,th,-hl*.32,mat,5,.3); U().hatch(tur,-hw*.38,th,-hl*.2,.45,.45,mat,true);
      for(const sx of [-1,1]){ const v=new THREE.Mesh(new THREE.SphereGeometry(.12,10,6,0,Math.PI*2,0,Math.PI/2),mat); v.position.set(sx*.25,th-.01,-hl*.55); tur.add(v); }
      for(const sx of [-1,1]) U().periscope(tur,sx*hw*.3,th+.02,hl*.35,mat); U().liftEyes(tur,[[hw*.7,th-.02,hl*.2],[-hw*.7,th-.02,hl*.2]]);
      U().antenna(t,tur,-hw*.65,th*.6,-hl*.55,1.8); }
    const gy=th*.42, G=gunMount(t,tur,0,gy,hl*.92+(r==='t34'?.02:.04),M.gl,M.gr,mat,{shield:false});
    if(r==='t34'){ rbox(G.gp,.62,.5,.24,0,0,.05,mat,.1); const sl=cyl(G.barrel,.085,.1,.55,0,.02,.3,12,mat); sl.rotation.x=Math.PI/2;   // mantelete y funda del recuperador del F-34
      const c=cyl(G.gp,.022,.022,.2,.22,0,.22,6,darkMat); c.rotation.x=Math.PI/2; }
    else { rbox(G.gp,.95,.55,.2,0,-.02,.08,mat,.08); const c=cyl(G.gp,.15,.17,.3,0,0,.28,12,mat); c.rotation.x=Math.PI/2; const cx=cyl(G.gp,.022,.022,.2,.3,0,.25,6,darkMat); cx.rotation.x=Math.PI/2; box(G.gp,.08,.07,.05,-.3,.08,.2,darkMat); }
    U().finish(t,M,I,tur,G,deck,{gy,cup:r!=='t34',drvZ:zG+.5,glL:1.6}); }

  function su100(t,M,I,mat,root,o){ const {zA,yA,zG,gA,deck,st,sb,fy,zB}=o, top=2.2, zT=zA-(top-yA)*Math.tan(50*Math.PI/180), zR=-.55;
    // casamata: el glacis sigue a 50° hasta el techo, costados inclinados, popa de la casamata inclinada
    const cas=fixW(loft(root,[R(zG+.05,st,st-.05,deck-.03,deck+.02),R(zT,st,st-.28,deck-.03,top),R(zR+.15,st,st-.28,deck-.03,top),R(zR-.2,st,st-.2,deck-.03,deck+.15)],mat,true)); cas.userData.cas=1;
    { const k=(top-deck)/(zG-zT), p={y:(deck+top)/2,z:(zG+zT)/2}; const h=rbox(root,.55,.06,.45,.5,p.y,p.z,mat,.02); h.rotation.x=-Math.atan(k); }   // escotilla del conductor
    // cúpula del jefe que sale a la derecha
    // (antes iba a st-.2 y media cúpula quedaba en el aire, afuera del techo y de la chapa de abajo: ahora va en su abultamiento
    //  sobre el costado derecho, un cilindro que baja hasta la chapa inclinada del casco como en el SU-100 de verdad)
    { const cx=-(st-.35), cz=zT-.6, yb=deck-.1; cyl(root,.4,.4,top-yb,cx,(top+yb)/2,cz,18,mat); const b=cyl(root,.42,.44,.3,cx,top+.12,cz,18,mat); for(let i=0;i<5;i++){ const a=i/5*Math.PI*2; const v=rbox(root,.12,.1,.06,cx+Math.sin(a)*.43,top+.2,cz+Math.cos(a)*.43,mat,.015); v.rotation.y=a; } U().hatch(root,cx,top+.27,cz,.6,.6,mat,true); }
    for(const sx of [-1,1]) U().periscope(root,sx*.35,top+.02,zT-.25,mat); U().hatch(root,.45,top,zR+.55,.5,.45,mat,false);
    for(const v of [-.3,.3]){ const f=new THREE.Mesh(new THREE.SphereGeometry(.11,10,6,0,Math.PI*2,0,Math.PI/2),mat); f.position.set(v,top-.01,zR+.3); root.add(f); }
    U().antenna(t,root,.9,top,zR+.2,1.6);
    // mantelete del D-10S en una bocha, corrido a la derecha
    const tur=new THREE.Group(); tur.position.set(-.22,yA+(top-yA)*.55,M.tz); root.add(tur);
    const G=gunMount(t,tur,0,0,0,M.gl,M.gr,mat,{shield:false});
    { const b=new THREE.Mesh(new THREE.SphereGeometry(.38,16,10,0,Math.PI*2,0,Math.PI/2),mat); b.rotation.x=Math.PI/2; b.scale.set(1,.85,.7); G.gp.add(b); const c=cyl(G.gp,.16,.18,.45,0,0,.32,12,mat); c.rotation.x=Math.PI/2; }
    const M2=Object.assign({},M,{tw:2.3,th:.6,tl:2.4}); U().finish(t,M2,I,tur,G,deck,{gy:0,cup:1,drvZ:zG,glL:1.6}); t.topH=top+.3; }

  // ================= KV-1 mod. 1941 =================
  function kv1(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.31, hb=.95, fy=1.12, sw=1.3, fw=M.W/2-.02;
    H.tbGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.31,wR:.3,WZ:[2.05,1.27,.49,-.29,-1.07,-1.85],SZ:-2.85,SY:.62,SR:.34,IZ:2.88,IY:.62,IR:.3,RZ:[1.66,.1,-1.46],RY:.98,RR:.11,teeth:16});
    const zN=zf-.02, yN=.88, zG=2.45;
    profMesh(root,[[zG,fy],[zr+.25,fy],[zr,.95],[zr,.5],[zr+.3,.4],[2.85,.4],[zN,yN-.2],[zN,yN]],hb*2,0,mat);
    const hull=fixW(loft(root,[R(zN-.01,sw,sw,yN-.02,yN),R(zG,sw,sw,fy-.03,deck),R(zr+.75,sw,sw,fy-.03,deck),R(zr+.02,sw,sw,fy-.03,deck-.5)],mat,true)); hull.userData.hullSide=1;
    // guardabarros anchos con cajones y tanque de aceite
    for(const sx of [-1,1]){ const x=sx*(sw+fw)/2, w=fw-sw+.02; box(root,w,.035,zf-zr-.3,x,fy,(zf+zr)/2,mat);
      for(const z of [1.3,-.4]) rbox(root,w-.08,.32,.9,x,fy+.18,z,mat,.02);
      if(sx<0){ const c=cyl(root,.15,.15,.7,x,fy+.17,-1.5,12,mat); c.rotation.x=Math.PI/2; } else { cable(root,x,fy+.05,.6,-1.9); }
      H.shackle(root,sx*.65,.6,zN-.02,.85); H.headlight(root,sx*(sw+.05),fy+.02,2.6,false); }
    { const v=rbox(root,.42,.18,.1,.45,deck-.28,zG+.07,mat,.02); box(v,.28,.03,.02,0,.02,.055,darkMat); } bowMG(root,-.45,deck-.3,zG+.05,mat,0);
    for(const sx of [1,-1]) H.periscope(root,sx*.45,deck+.04,zG-.15,mat);
    // cubierta del motor y popa inclinada con las persianas y la tapa
    H.grille(root,0,deck+.005,-1.15,1.6,.9,8,mat); rbox(root,1.0,.05,.6,0,deck+.02,-.45,mat,.02);
    { const ra=Math.atan2(.5,.73), pr=box(root,2.2,.03,.75,0,deck-.25,zr+.38,_steel); pr.rotation.x=-ra; }
    for(const sx of [-1,1]){ const e=cyl(root,.08,.1,.24,sx*.7,deck-.55,zr-.03,10,_steel); e.rotation.x=Math.PI/2-.5; H.shackle(root,sx*.8,.6,zr-.03); }
    H.tools(root,1.15,deck+.03,1.6,mat);
    // torre soldada de 1941: frente y costados casi verticales, cesto inclinado abajo con la DT trasera, chapas abulonadas
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const tm=fixW(loft(tur,[R(hl,hw*.82,hw*.74,0,th),R(hl*.7,hw,hw*.9,0,th),R(-hl*.55,hw,hw*.9,0,th),R(-hl,hw*.8,hw*.72,th*.32,th)],mat,true)); tm.userData.turShell=1;
    for(const sx of [-1,1]){ const p=box(tur,.035,th*.78,hl*1.1,sx*(hw*.98+.01),th*.5,hl*.05,mat); p.rotation.z=-sx*.05;
      for(let i=0;i<4;i++) for(let j=0;j<2;j++) cyl(tur,.035,.035,.04,sx*(hw+.025),th*.25+j*.48,-hl*.45+i*hl*.36,6,_steel).rotation.z=Math.PI/2; }
    rbox(tur,.75,.05,.6,0,th+.01,-hl*.35,mat,.02); for(const sx of [-1,1]) H.periscope(tur,sx*hw*.5,th+.02,hl*.3,mat);
    { const b=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),mat); b.position.set(0,th*.6,-hl-.02); tur.add(b); mgMount(tur,0,th*.6,-hl-.04,{ball:.08,mat,face:Math.PI,yaw:[-.35,.35],pitch:[-.15,.2],len:.3,seat:['loader']}); }
    H.antenna(t,root,-1.1,fy,-2.0,1.8);
    const gy=th*.45, G=gunMount(t,tur,0,gy,hl+.03,M.gl,M.gr,mat,{shield:false});
    rbox(G.gp,.7,.55,.22,0,0,.06,mat,.06); { const s=cyl(G.barrel,.08,.09,.55,0,.02,.32,12,mat); s.rotation.x=Math.PI/2; } { const c=cyl(G.gp,.022,.022,.2,.24,0,.22,6,darkMat); c.rotation.x=Math.PI/2; }
    H.finish(t,M,I,tur,G,deck,{gy,cup:0,drvZ:zG-.3,glL:.6}); }
})();
