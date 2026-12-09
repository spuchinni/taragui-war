/* ---------- Valentine Mk IX, Cromwell Mk V, Churchill Mk VII y Comet I rehechos (09/12/2026, pedido de Sebastián con la línea británica
   de War Thunder: "buscá esos y mejoralos, hacelos idénticos como el resto"; por código con las ayudas de usa44.js en window.U44) ----------
   Referencias de Sketchfab buscadas con la API desde su Chrome (solo para mirar): "Valentine IX (War Thunder)", "Comet I (War Thunder)" y
   "UK M10 Achilles (War Thunder)" de KojfDiscord, "Cromwell IV" de 42manako y "Churchill VII" de ThomasBeerens. El Achilles va en usa44.js
   (es el M10 con el 17 libras) y el Firefly VC ya estaba rehecho (shermanv.js, 07/12/2026).
   Envuelve buildW2 por M.w2.ref:
   - 'val'   Valentine Mk IX: 2 bogies por lado con una rueda grande (610 mm) y dos chicas (495 mm), 3 rodillos, tensora adelante y motriz
             atrás; casco bajo todo remachado, trompa inclinada con la placa del conductor y su visera al medio, guardabarros sobre las orugas
             con cajones, cubierta del motor con persianas y popa inclinada; torre chica para dos (planta hexagonal, frente fundido), 6 libras
             con mantelete angosto y sin coaxial (el Mk IX la perdió), escotilla, periscopios, lanzahumos y antena.
   - 'crom'  Cromwell Mk V: Christie de 5 ruedas grandes dobles con goma (sin rodillos, la oruga apoya arriba), costados dobles con la chapa
             de afuera tapando la mitad de arriba de las ruedas, casco de costados verticales a todo el ancho, placa del conductor vertical con
             la visera y la Besa en rótula a la izquierda, trompa inclinada, guardabarros adelante, faros, cubierta con dos rejillas grandes y
             la tapa del medio, popa vertical con la caja del deflector del escape; torre de cajón de chapas verticales con todos los bulones
             a la vista, cajones colgados a los costados de atrás, mantelete rectangular del 75 mm con la Besa, cúpula de visión, escotilla del
             cargador, mira de paleta, lanzahumos de 2 in, dos antenas y la estrella aliada en el techo.
   - 'comet' Comet I: el casco del Cromwell más largo con 4 rodillos de retorno y escapes de caño, torre soldada con el frente fundido que
             cae hacia el mantelete curvo, cesto largo atrás con los cajones, 77 mm HV, cúpula y dos escotillas.
   - 'chur'  Churchill Mk VII: la oruga envuelve todo el casco con los cuernos adelante (la trompa queda hundida entre ellos), 11 bogies de
             ruedas chicas tapados por los cajones laterales (panniers) con las bocas para el barro abajo y la puerta redonda de escape, techo de
             la oruga plano, placa del conductor vertical con su visera y la Besa en rótula, tomas de aire con persianas sobre los guardabarros
             de atrás, cubierta del motor con rejillas, escapes a los costados de la popa; torre compuesta (costados fundidos redondeados y
             techo soldado) con mantelete redondo, cúpula de visión y escotilla del cargador. */
(()=>{
  const setM=(k,o,w)=>{ const V=VEH[k]; if(!V||!V.m) return; Object.assign(V.m,o); V.m.w2=Object.assign({},V.m.w2,w); };
  setM('valentine',{L:5.41,W:2.63,H:2.27,tz:.12,tw:1.62,th:.66,tl:1.95,gl:2.55,gr:.038},{deck:1.6,trW:.36,ref:'val'});
  setM('cromwell',{L:6.35,W:2.91,H:2.49,tz:.3,tw:1.96,th:.86,tl:1.92,gl:2.75,gr:.05},{deck:1.63,trW:.36,ref:'crom'});
  setM('comet',{L:6.55,W:3.04,H:2.67,tz:.42,tw:2.08,th:.92,tl:2.45,gl:3.95,gr:.052},{deck:1.72,trW:.46,ref:'comet'});
  setM('churchill7',{L:7.44,W:3.25,H:2.74,tz:.55,tw:1.95,th:.9,tl:2.05,gl:2.75,gr:.05},{deck:1.72,trW:.56,ref:'chur'});

  const REFS={val,crom:cromComet,comet:cromComet,chur};
  const _b=buildW2;
  buildW2=function(t,M,mat,root,lkL,lkR){ const f=M&&M.w2&&REFS[M.w2.ref]; if(!f||!window.U44) return _b.apply(this,arguments);
    shTurMG.t=t; const r=f(t,M,mat,root,lkL,lkR); try{ marks(t,M,root); }catch(e){ console.warn('ingleses44:',e); } return r; };

  const U=()=>window.U44, loft=(...a)=>window.loftBT(...a), fixW=m=>window.fixWindingBT(m);
  const _rub=new THREE.MeshLambertMaterial({color:0x1c1c1a}), _steel=new THREE.MeshLambertMaterial({color:0x3a3a36}), _wd=new THREE.MeshLambertMaterial({color:0x6b5236});
  const _cv=new THREE.MeshLambertMaterial({color:0x6e6a4a});
  const lens=new THREE.MeshStandardMaterial({color:0xd8dcd0,roughness:.15,metalness:.6,emissive:0x141410});
  const R=(z,hb,ht,y0,y1)=>[[-hb,y0,z],[hb,y0,z],[ht,y1,z],[-ht,y1,z]];
  const rx=(m,a)=>{ m.rotation.x=a; return m; }, rz=(m,a)=>{ m.rotation.z=a; return m; };
  function bolt(p,x,y,z,ax,r=.032){ const b=cyl(p,r,r*1.1,.035,x,y,z,6,_steel); if(ax==='x') b.rotation.z=Math.PI/2; else if(ax==='z') b.rotation.x=Math.PI/2; return b; }
  function bowMG(root,x,y,z,mat){ const s=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),mat); s.scale.z=.55; s.position.set(x,y,z); root.add(s);
    mgMount(root,x,y,z+.04,{ball:.1,mat,yaw:[-.42,.42],pitch:[-.2,.26],len:.36,seat:['mg1','codriver']}); }
  function visor(p,x,y,z,mat,w=.36){ const v=rbox(p,w,.14,.08,x,y,z,mat,.02); box(v,w*.75,.03,.02,0,.01,.045,darkMat); return v; }
  function louvres(p,x,y,z,w,l,n,mat){ box(p,w,.02,l,x,y,z,darkMat); for(let i=0;i<n;i++){ const s=box(p,w-.06,.02,l/n*.8,x,y+.02,z-l/2+(i+.5)*l/n,mat); s.rotation.x=-.35; } }
  function smokeDis(p,x,y,z,mat){ const g=cyl(p,.05,.05,.32,x,y+.14,z+.04,8,darkMat); g.rotation.x=-.6; cyl(p,.07,.07,.06,x,y,z,8,mat); }
  function idlerSpk(root,x,s,hb,mat,{SZ,SY,SR,IZ,IY,IR},teeth=14){ sprocketT(root,x,SY,SZ,SR,teeth,mat); rz(cyl(root,.17,.21,.2,s*(hb+.08),SY,SZ,12,mat),Math.PI/2);
    const w=dWheel(root,x,IY,IZ,IR,mat,{rim:.84,holes:6}); cyl(w,IR*.3,IR*.3,.34,0,0,0,10,mat); }

  // ---- Christie de 5 ruedas grandes dobles con goma (Cromwell y Comet) ----
  function christie(root,lkL,lkR,mat,o){ const {tx,tw,hb,wy,wR,WZ,SZ,SY,SR,IZ,IY,IR,RZ,RY,RR}=o;
    const top=[[IZ,IY+IR+.04]]; if(RZ) RZ.forEach(z=>top.push([z,RY+RR+.04])); else WZ.forEach(z=>top.push([z,wy+wR+.04]));
    const prof=top.concat([[SZ,SY+SR+.04],[SZ-SR-.04,SY],[SZ+.12,SY-SR-.02],[WZ[WZ.length-1],0],[WZ[0],0],[IZ-.12,IY-IR-.02],[IZ+IR+.04,IY]]);
    for(const s of [-1,1]){ const x=s*tx;
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.06);
      for(let k=0;k<20;k++){ const z=WZ[WZ.length-1]-.3+k*(WZ[0]-WZ[WZ.length-1]+.6)/19; box(root,.06,.06,.06,x,.085,z,darkMat); }       // dientes guía
      for(const z of WZ){ const w=dWheel(root,x,wy,z,wR,mat,{rim:.82,holes:8}); for(const d of [-tw*.18,tw*.18]) cyl(w,wR,wR,.07,0,d,0,20,_rub);   // ruedas dobles con banda de goma
        cyl(w,wR*.6,wR*.66,tw*.4,0,0,0,16,mat); cyl(w,wR*.12,wR*.12,tw+.06,0,0,0,6,darkMat);
        rx(box(root,.09,.11,.52,s*(hb+.06),wy+.2,z-.2,darkMat),-.5);                                                          // brazo del Christie
        rx(cyl(root,.05,.05,.5,s*(hb+.03),wy+.55,z-.05,6,darkMat),.25); }                                                     // resorte (adentro del costado doble)
      if(RZ) for(const z of RZ){ const r=dWheel(root,x,RY,z,RR,mat,{rim:.7}); r.scale.y=1.2; box(root,.12,.08,.1,s*(hb+.08),RY,z,darkMat); }
      idlerSpk(root,x,s,hb,mat,o,15); } }

  // ======================= Cromwell Mk V y Comet I =======================
  function cromComet(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, cm=I.ref==='comet', L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW;
    const sk=W/2-.02, tx=sk-tw/2-.1, hb=tx-tw/2-.06, wy=.41, wR=.41, fy=.82;
    const sp=cm?1.0:.98, WZ=[2*sp,sp,0,-sp,-2*sp].map(z=>z+(cm?.05:0));
    christie(root,lkL,lkR,mat,{tx,tw,hb,wy,wR,WZ,SZ:zr+.38,SY:.66,SR:.33,IZ:zf-.42,IY:.6,IR:.3,
      RZ:cm?[1.5,.5,-.5,-1.5]:null,RY:.98,RR:.1});
    // casco bajo entre las orugas
    profMesh(root,[[zf-.3,fy],[zr+.2,fy],[zr+.05,fy-.1],[zr+.05,.48],[zr+.4,.38],[zf-.75,.38],[zf-.2,.62]],hb*2,0,mat);
    // casco alto: en el Cromwell a todo el ancho (costados dobles con la oruga adentro); adelante solo la parte del medio llega a la placa del
    // conductor y sobre las orugas quedan los guardabarros. En el Comet el casco es más angosto y la oruga lleva guardabarros y faldón.
    const zP=zf-.22, zN=zf-.08, yN=.98, zS=zf-.62, up=cm?hb+.05:sk, cw=cm?up:hb+.1;
    const hull=fixW(loft(root,[R(zS,up,up,fy,deck),R(zr+.12,up,up,fy,deck),R(zr+.06,up,up,fy+.05,deck-.04)],mat,true)); hull.userData.hullSide=1;
    fixW(loft(root,[R(zN,cw-.04,cw-.04,fy,yN),R(zP,cw,cw,fy,deck),R(zS+.02,cw,cw,fy,deck)],mat,true));
    { const n=profMesh(root,[[zN,yN],[zN,fy],[zf-.6,.5],[zf-.32,.5]],hb*2,0,mat); }                                    // trompa inclinada
    for(const s of [-1,1]){ const x=s*up;
      for(let i=0;i<12;i++){ const z=zS-.1-i*(zS-zr-.3)/11; bolt(root,x+s*.02,deck-.08,z,'x'); }
      if(!cm){ // chapa de afuera sobre la mitad de arriba de las ruedas
        const pl=profMesh(root,[[zS,fy+.02],[zr+.35,fy+.02],[zr+.25,.72],[zS-.08,.72]],.04,x,mat); pl.userData.stand=1;
        for(let i=0;i<12;i++){ const z=zS-.1-i*(zS-zr-.45)/11; bolt(root,x+s*.025,.76,z,'x').userData.stand=1; }
        for(const z of WZ) { const j=box(root,.02,.12,.03,x+s*.025,.78,z+sp/2,darkMat); j.userData.stand=1; }
        rx(box(root,tw+.12,.03,.66,s*tx,fy+.06,zf-.31,mat),.23); rx(box(root,tw+.12,.03,.42,s*tx,fy+.04,zr+.12,mat),-.3);   // guardabarros
        H.headlight(root,s*tx,fy+.3,zS+.03,true);
      } else { // Comet: guardabarros a lo largo de la oruga y faldón que tapa el tramo de arriba
        const gx=s*tx, gy=1.2; box(root,tw+.14,.035,zS-zr-.2,gx,gy,(zS+zr+.2)/2,mat); box(root,(tx+tw/2+.07)-up,.035,zS-zr-.2,s*(up+tx+tw/2+.07)/2,gy,(zS+zr+.2)/2,mat);
        rx(box(root,tw+.14,.035,.68,gx,gy-.1,zf-.3,mat),.32); rx(box(root,tw+.14,.035,.45,gx,gy-.08,zr+.1,mat),-.35);
        const sk2=profMesh(root,[[zS-.05,gy],[zr+.3,gy],[zr+.3,.98],[zS-.15,.98]],.035,s*(tx+tw/2+.06),mat); sk2.userData.stand=1;
        for(let i=0;i<5;i++){ const j=box(root,.02,.2,.03,s*(tx+tw/2+.08),1.09,zS-.4-i*1.0,darkMat); j.userData.stand=1; }
        rbox(root,tw,.3,.8,gx,gy+.17,.6,mat,.03); rbox(root,tw,.3,.8,gx,gy+.17,-.5,mat,.03); H.headlight(root,s*(cw-.15),deck-.15,zP+.08,true); }
      H.shackle(root,s*.6,.55,zf-.16,.8); H.shackle(root,s*.6,.6,zr-.0,.8); }
    // placa del conductor: visera a la derecha, Besa en rótula a la izquierda, periscopios
    const yv=deck-.32; visor(root,-.5,yv,zP+.04,mat,.42); { const tp=box(root,.55,.04,.3,-.5,deck+.02,zP-.18,mat); }
    bowMG(root,.48,yv-.04,zP+.02,mat); for(const sx of [-1,1]) H.periscope(root,sx*.5,deck+.06,zP-.38,mat);
    box(root,cw*2-.1,.04,.05,0,deck-.01,zP-.02,darkMat);
    // cubierta del motor: dos rejillas grandes con la tapa del medio, cajones y herramientas; popa con el deflector del escape
    const zE=M.tz-M.tl/2-.25;
    for(const sx of [-1,1]) louvres(root,sx*.65,deck+.01,zE-.85,.9,1.2,7,mat);
    rbox(root,.42,.06,1.25,0,deck+.03,zE-.85,mat,.02); rbox(root,1.6,.05,.55,0,deck+.03,zr+.45,mat,.02);
    for(let i=0;i<4;i++) bolt(root,-.6+i*.4,deck+.06,zr+.45,'y');
    for(const sx of [-1,1]){ H.tools(root,sx*(up-.18),deck+.03,.9,mat); if(!cm) rbox(root,.32,.24,.7,sx*(up-.22),deck+.12,zE-.1,mat,.03); }
    if(!cm){ const d=rbox(root,1.7,.55,.32,0,deck-.36,zr-.12,mat,.04);                                                    // caja del deflector (cowl)
      for(let i=0;i<6;i++) box(root,1.55,.03,.05,0,deck-.58+i*.09,zr-.29,darkMat); }
    else for(const sx of [-1,1]){ const e=rx(cyl(root,.08,.08,.5,sx*.55,deck-.42,zr-.12,10,_steel),Math.PI/2); rx(box(root,.32,.25,.04,sx*.55,deck-.42,zr-.34,mat),0); }
    for(const sx of [-1,1]) H.tailL(root,sx*(up-.2),deck-.15,zr+.04);
    // eslabones de repuesto en la trompa
    for(let i=0;i<5;i++) rx(box(root,.3,.05,.14,-.9+i*.45,yN-.08,zN+.02,darkMat),-.3);

    // ---- torre ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    let gz;
    if(!cm){ // Cromwell: cajón de chapas verticales, apenas cerrado arriba, bulones del blindaje cementado en todas las caras
      const tm=fixW(loft(tur,[R(hl,hw,hw,0,th*.02),R(hl,hw,hw*.97,0,th),R(-hl,hw,hw*.97,0,th),R(-hl,hw,hw,0,th*.02)],mat,true)); tm.userData.turShell=1;
      cyl(tur,hw*.86,hw*.9,.08,0,-.02,0,22,darkMat);
      for(let i=0;i<4;i++) for(let j=0;j<3;j++){ bolt(tur,hw+.012,th*.2+j*th*.3,-hl*.75+i*hl*.5,'x'); bolt(tur,-hw-.012,th*.2+j*th*.3,-hl*.75+i*hl*.5,'x'); }
      for(let i=0;i<4;i++) for(let j=0;j<2;j++){ bolt(tur,-hw*.82+i*hw*.55,th*.3+j*th*.4,-hl-.012,'z'); if(Math.abs(-hw*.82+i*hw*.55)>.5) bolt(tur,-hw*.82+i*hw*.55,th*.3+j*th*.4,hl+.012,'z'); }
      for(let i=0;i<3;i++) for(let j=0;j<3;j++) bolt(tur,-hw*.6+i*hw*.6,th+.012,-hl*.6+j*hl*.55,'y');
      for(const s of [-1,1]){ const b=rbox(tur,.32,th*.6,hl*1.05,s*(hw+.17),th*.48,-hl*.42,mat,.03);                       // cajones colgados atrás
        box(b,.34,.03,hl*1.0,0,th*.3,0,darkMat); for(const dz of [-.3,.3]) box(tur,.34,.04,.04,s*(hw+.17),th*.8,-hl*.42+dz,darkMat); }
      rbox(tur,M.tw*.8,.36,.3,0,th*.38,-hl-.18,_cv,.1);                                                                   // lona enrollada atrás
      gz=hl;
    } else { // Comet: soldada, frente fundido que cae hacia el mantelete, cesto largo
      H.turShape(tur,{hw,hl,th,e:.5,front:.28,bust:.32,bustW:.85,taper:.9},mat);
      for(const s of [-1,1]) for(let i=0;i<3;i++) bolt(tur,s*(hw*.97),th*.55,-hl*.1-i*.45,'x');
      for(const s of [-1,1]){ const b=rbox(tur,.3,th*.55,.9,s*(hw*.9),th*.45,-hl*.85,mat,.03); }
      rbox(tur,M.tw*.82,th*.5,.36,0,th*.42,-hl-.32,mat,.04); box(tur,M.tw*.78,.03,.3,0,th*.68,-hl-.32,darkMat);            // cajón del cesto
      gz=hl*.86; }
    // cúpula de visión del jefe (izquierda atrás), escotilla del cargador, mira de paleta, lanzahumos, periscopios, antenas
    H.cupola(tur,hw*.42,th,-hl*.3,mat,6,.28); H.hatch(tur,-hw*.42,th,-hl*.25,.5,.5,mat,false);
    box(tur,.03,.16,.06,hw*.42,th+.1,hl*.35,darkMat); box(tur,.14,.03,.02,hw*.42,th+.17,hl*.35,darkMat);                    // mira de paleta
    smokeDis(tur,-hw*.75,th+.03,hl*.45,mat); H.periscope(tur,-hw*.3,th+.02,hl*.4,mat);
    H.liftEyes(tur,[[hw*.8,th+.03,hl*.6],[-hw*.8,th+.03,hl*.6],[hw*.8,th+.03,-hl*.7],[-hw*.8,th+.03,-hl*.7]]);
    H.antenna(t,tur,hw*.7,th,-hl*.75,2.0); { cyl(tur,.04,.05,.06,-hw*.72,th,-hl*.78,8,darkMat); cyl(tur,.01,.01,1.4,-hw*.72,th+.7,-hl*.78,4,darkMat); }
    // mantelete y cañón
    const gy=th*.46, G=gunMount(t,tur,0,gy,gz+.02,M.gl,M.gr,mat,{shield:false});
    if(!cm){ rbox(G.gp,.95,.52,.16,0,0,.05,mat,.04); for(const sx of [-1,1]) for(const sy of [-1,1]) bolt(G.gp,sx*.38,sy*.18,.135,'z');
      rx(cyl(G.gp,.11,.13,.32,0,0,.25,12,mat),Math.PI/2); rx(cyl(G.gp,.04,.04,.12,.3,0,.18,8,mat),Math.PI/2); rx(cyl(G.gp,.018,.018,.22,.3,0,.26,6,darkMat),Math.PI/2);
      box(G.gp,.08,.07,.06,-.3,.12,.15,darkMat); }
    else { const m=new THREE.Mesh(new THREE.SphereGeometry(.5,18,10,0,Math.PI*2,0,Math.PI/2),mat); m.rotation.x=Math.PI/2; m.scale.set(1.25,.65,.42); m.position.z=.02; G.gp.add(m);
      rx(cyl(G.gp,.14,.16,.38,0,0,.3,12,mat),Math.PI/2); rx(cyl(G.gp,.018,.018,.22,.36,-.03,.3,6,darkMat),Math.PI/2);
      rx(cyl(G.barrel,M.gr*1.35,M.gr*1.2,.4,0,0,M.gl-.1,10,darkMat),Math.PI/2); }                                        // engrosamiento de la boca del 77 mm
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zP-.45,glL:.5}); }

  // ======================= Valentine Mk IX =======================
  function val(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW;
    const tx=W/2-tw/2-.05, hb=tx-tw/2-.05, fy=1.0, uw=hb+.18;
    // ---- tren: 2 bogies por lado (1 rueda grande + 2 chicas), 3 rodillos, tensora adelante, motriz atrás ----
    const BIG=.305, SM=.25, IZ=zf-.38, IY=.52, IR=.3, SZ=zr+.4, SY=.6, SR=.32, RY=.92, RR=.09, RZ=[1.2,0,-1.2];
    const WH=[[1.75,BIG],[1.18,SM],[.66,SM],[-.6,SM],[-1.12,SM],[-1.7,BIG]];
    const prof=[[IZ,IY+IR+.04]]; RZ.forEach(z=>prof.push([z,RY+RR+.04])); prof.push([SZ,SY+SR+.04],[SZ-SR-.04,SY],[SZ+.12,SY-SR-.02],[-1.7,0],[1.75,0],[IZ-.12,IY-IR-.02],[IZ+IR+.04,IY]);
    for(const s of [-1,1]){ const x=s*tx;
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.05);
      for(let k=0;k<18;k++){ const z=-1.9+k*3.85/17; box(root,.05,.05,.05,x,.08,z,darkMat); }
      for(const [z,r] of WH){ const w=dWheel(root,x,r,z,r,mat,{rim:.78,holes:r>.3?6:0}); for(const d of [-tw*.24,tw*.24]) cyl(w,r,r,.06,0,d,0,16,_rub); cyl(w,r*.3,r*.3,tw+.04,0,0,0,8,mat); }
      for(const zc of [1.2,-.9]){ const bg=new THREE.Group(); bg.position.set(s*(hb+.12),0,zc); root.add(bg);              // bastidor del bogie con el resorte
        rbox(bg,.12,.3,1.1,0,.42,0,mat,.03); rx(cyl(bg,.07,.07,.42,s*.03,.62,0,10,darkMat),Math.PI/2); for(let i=0;i<5;i++) rx(cyl(bg,.085,.085,.025,s*.03,.62,-.16+i*.08,10,mat),Math.PI/2);
        for(const dz of [-.35,.35]) rx(box(bg,.08,.08,.4,s*.02,.3,dz,darkMat),dz>0?.4:-.4); }
      for(const z of RZ){ const r=dWheel(root,x,RY,z,RR,mat,{rim:.7}); box(root,.14,.06,.08,s*(hb+.06),RY,z,darkMat); }
      idlerSpk(root,x,s,hb,mat,{SZ,SY,SR,IZ,IY,IR},13); }
    // ---- casco bajo y trompa inclinada ----
    profMesh(root,[[zf-.5,fy],[zr+.15,fy],[zr+.05,.92],[zr+.05,.45],[zr+.4,.36],[zf-.9,.36],[zf-.18,.66]],hb*2,0,mat);
    const zP=zf-.55, zN=zf-.18, yN=.7;                                                                                     // glacis de la trompa y placa del conductor
    const hull=fixW(loft(root,[R(zN,hb,hb,yN-.02,yN+.02),R(zP+.08,uw,uw,fy-.02,deck-.38),R(zP,uw,uw,fy-.02,deck),R(-.85,uw,uw,fy-.02,deck),R(-1.0,uw,uw,fy-.02,deck-.12),R(zr+.4,uw,uw,fy-.02,deck-.16),R(zr+.06,uw,uw-.04,fy-.02,deck-.55)],mat,true));
    hull.userData.hullSide=1;
    // remaches: hileras en costados, placa del conductor y cubierta
    for(const s of [-1,1]){ rivetsRow(root,s*(uw+.005),deck-.06,-.75,zP-.05,9); rivetsRow(root,s*(uw+.005),fy+.06,zr+.35,zP-.05,14); rivetsRow(root,s*(uw+.005),deck-.22,zr+.45,-1.1,6); }
    for(let i=0;i<7;i++){ bolt(root,-uw+.12+i*(uw*2-.24)/6,deck-.05,zP+.012,'z',.025); bolt(root,-hb+.1+i*(hb*2-.2)/6,yN+.05,zN-.04,'z',.025); }
    { const vg=Math.atan2(deck-.38-yN,zN-zP-.08); for(let i=0;i<6;i++){ const b=bolt(root,-hb+.15+i*(hb*2-.3)/5,(yN+deck-.38)/2,(zN+zP+.08)/2,'z',.025); b.rotation.x=Math.PI/2-vg; } }
    visor(root,0,deck-.18,zP+.03,mat,.4); { const h=rbox(root,.5,.05,.42,0,deck+.02,zP-.28,mat,.02); box(h,.04,.02,.4,0,.03,0,darkMat); }
    for(const sx of [-1,1]){ H.periscope(root,sx*.32,deck+.05,zP-.26,mat); H.headlight(root,sx*(uw-.1),deck-.32,zP+.13,true); H.shackle(root,sx*.55,.55,zN+.02,.75); }
    // guardabarros sobre las orugas con cajones y herramientas
    for(const s of [-1,1]){ const x=s*(uw+(W/2-uw)/2), w=W/2-uw+.02;
      box(root,w,.03,L-.5,x,fy+.0,0,mat); rx(box(root,w,.03,.45,x,fy-.08,zf-.12,mat),.45); rx(box(root,w,.03,.4,x,fy-.08,zr+.12,mat),-.45);
      rbox(root,w-.06,.28,.75,x,fy+.15,.8,mat,.02); rbox(root,w-.06,.28,.6,x,fy+.15,-.3,mat,.02);
      if(s<0) H.tools(root,x,fy+.04,-1.05,mat); else { const c=rx(cyl(root,.13,.13,.6,x,fy+.14,-1.4,12,mat),Math.PI/2); } }
    // cubierta del motor (más baja) con persianas y tapas; popa inclinada con la caja de persianas y los escapes
    louvres(root,0,deck-.11,-1.55,1.5,.9,7,mat); for(const sx of [-1,1]) rbox(root,.55,.04,.5,sx*.48,deck-.12,-2.15,mat,.02);
    { const a=Math.atan2(.39,(zr+.4)-(zr+.06)); const g=box(root,1.4,.04,.42,0,deck-.37,zr+.22,darkMat); g.rotation.x=-a*0+.85; }
    for(const sx of [-1,1]){ const e=rx(cyl(root,.07,.07,.4,sx*.5,deck-.6,zr-.05,10,_steel),.2); H.tailL(root,sx*(uw-.1),deck-.45,zr+.06); H.shackle(root,sx*.5,.58,zr+.05,.75); }
    // ---- torre para dos: planta hexagonal, frente fundido, cesto atrás ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const plan=[[-.5,1],[.5,1],[1,.42],[1,-.62],[.68,-1],[-.68,-1],[-1,-.62],[-1,.42]].map(([x,z])=>[x*hw,z*hl]);
    const tr=(y,k,dz=0)=>plan.map(([x,z])=>[x*k,y,z*k+dz]);
    const tm=fixW(loft(tur,[tr(0,1),tr(th*.55,1),tr(th,.86,-.04)],mat,true)); tm.userData.turShell=1;
    cyl(tur,hw*.86,hw*.9,.08,0,-.02,0,20,darkMat);
    for(let i=1;i<8;i++){ const [x0,z0]=plan[i], [x1,z1]=plan[(i+1)%8]; const fx=(x0+x1)/2, fz=(z0+z1)/2, n=Math.atan2(fx,fz);
      for(let j=0;j<3;j++){ const b=cyl(tur,.022,.024,.03,fx*1.005,th*.2+j*th*.25,fz*1.005,5,_steel); b.rotation.set(Math.PI/2,0,0); b.rotation.order='YXZ'; b.rotation.y=n; } }
    { const h=rbox(tur,.55,.05,.5,-.1,th+.01,-hl*.3,mat,.02); box(h,.03,.02,.48,0,.03,0,darkMat); }
    H.periscope(tur,hw*.45,th+.02,hl*.3,mat); H.periscope(tur,-hw*.45,th+.02,hl*.2,mat);
    smokeDis(tur,hw*.72,th*.7,-hl*.2,mat); H.antenna(t,tur,-hw*.55,th,-hl*.72,2.0);
    { const v=new THREE.Mesh(new THREE.SphereGeometry(.08,10,6,0,Math.PI*2,0,Math.PI/2),mat); v.position.set(hw*.2,th,-hl*.7); tur.add(v); }
    // 6 libras: mantelete angosto y alto, funda del recuperador, sin Besa coaxial
    const gy=th*.45, G=gunMount(t,tur,0,gy,hl*.96,M.gl,M.gr,mat,{shield:false});
    rbox(G.gp,.42,.46,.16,0,0,.04,mat,.05); rx(cyl(G.gp,.085,.1,.34,0,-.02,.24,12,mat),Math.PI/2); box(G.gp,.07,.07,.06,.18,.13,.12,darkMat);
    rx(cyl(G.barrel,M.gr*1.25,M.gr*1.25,.07,0,0,M.gl+.07,10,darkMat),Math.PI/2);
    H.finish(t,M,I,tur,G,deck,{gy,cup:0,drvZ:zP-.3,glL:.6}); }

  // ======================= Churchill Mk VII =======================
  function chur(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW;
    const tx=W/2-tw/2, hb=tx-tw/2-.02, gy=1.56;                                                                            // gy = techo de la oruga
    // ---- oruga que envuelve el casco: cuernos adelante, 11 bogies de ruedas chicas ----
    const IZ=zf-.3, IY=1.18, IR=.3, SZ=zr+.36, SY=1.12, SR=.34, wR=.165, WZ=[]; for(let i=0;i<11;i++) WZ.push(2.55-i*.51);
    const prof=[[IZ,IY+IR+.04],[SZ,SY+SR+.04],[SZ-SR-.04,SY],[zr+.25,.62],[WZ[10]-.3,.02],[WZ[10],0],[WZ[0],0],[WZ[0]+.32,.05],[IZ-.12,IY-IR-.1],[IZ+IR+.04,IY]];
    for(const s of [-1,1]){ const x=s*tx;
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.06);
      for(const z of WZ){ const w=dWheel(root,x,wR+.01,z,wR,mat,{rim:.75}); w.scale.y=1.6; }
      for(let i=0;i<11;i++) box(root,.1,.08,.12,s*(hb+.08),wR+.18,WZ[i],darkMat);
      idlerSpk(root,x,s,hb,mat,{SZ,SY,SR,IZ,IY,IR},16);
      // cajón lateral (pannier) dentro del lazo de la oruga: bocas para el barro abajo, puerta de escape redonda, bulones
      const px=s*(tx+tw/2-.02);
      const pn=profMesh(root,[[2.85,gy-.06],[zr+.75,gy-.06],[zr+.55,.95],[zr+.75,.38],[2.85,.38],[3.05,.95]],.05,px,mat); pn.userData.stand=1;
      for(let i=0;i<9;i++){ const m=box(root,.02,.16,.3,px+s*.02,.48,2.35-i*.62,darkMat); m.userData.stand=1; }            // bocas para el barro
      { const d=rz(cyl(root,.34,.34,.05,px+s*.03,1.0,-.2,20,mat),Math.PI/2); d.userData.stand=1; const h=box(root,.04,.1,.1,px+s*.06,1.0,-.48,darkMat); h.userData.stand=1; }
      for(let i=0;i<14;i++){ bolt(root,px+s*.03,gy-.12,2.7-i*.43,'x').userData.stand=1; bolt(root,px+s*.03,.62,2.7-i*.43,'x').userData.stand=1; }
      for(const z of [1.5,.5,-1.0,-2.0]){ const j=box(root,.02,.85,.03,px+s*.03,1.0,z,darkMat); j.userData.stand=1; }
      // techo de la oruga (guardabarros) con los cuernos adelante
      box(root,tw+.04,.04,zf-zr-.6,s*tx,gy+.02,-.1,mat);
      rx(box(root,tw+.04,.04,.55,s*tx,gy-.1,zf-.28,mat),.42);
      // toma de aire con persianas sobre el guardabarros de atrás
      { const ab=rbox(root,tw-.04,.42,1.0,s*tx,gy+.24,-1.55,mat,.04); for(let i=0;i<6;i++) box(root,.02,.04,.86,s*(tx+(tw-.04)/2+.01),gy+.08+i*.06,-1.55,darkMat); }
      if(s>0){ H.tools(root,s*tx,gy+.06,1.6,mat); } else { const c=rx(cyl(root,.14,.14,.7,s*tx,gy+.18,.6,12,mat),Math.PI/2); }
      H.headlight(root,s*(hb-.05),deck+.03,zf-.75,true); }
    // ---- casco entre las orugas: trompa vertical hundida entre los cuernos, cubierta, popa ----
    const zP=zf-.62;
    profMesh(root,[[zP,deck],[zr+.4,deck],[zr+.25,deck-.25],[zr+.25,.45],[zr+.6,.3],[zP-.2,.3],[zP,.55]],hb*2,0,mat);
    const hull=fixW(loft(root,[R(zP+.01,hb,hb,.56,deck),R(zP-.05,hb,hb,.5,deck),R(zr+.42,hb,hb,.5,deck),R(zr+.3,hb,hb,.5,deck-.22)],mat,true)); hull.userData.hullSide=1;
    box(root,hb*2+tw*2,.05,.06,0,deck,zP-.02,darkMat);
    for(let i=0;i<8;i++){ bolt(root,-hb+.1+i*(hb*2-.2)/7,deck-.08,zP+.02,'z'); bolt(root,-hb+.1+i*(hb*2-.2)/7,.65,zP+.02,'z'); }
    // visera del conductor (dos aberturas redondas) a la derecha y Besa en rótula a la izquierda
    { const v=rbox(root,.55,.3,.1,-.48,deck-.35,zP+.05,mat,.03); for(const dx of [-.12,.12]) rx(cyl(v,.05,.05,.03,dx,.02,.055,10,darkMat),Math.PI/2); }
    bowMG(root,.48,deck-.4,zP+.04,mat); H.shackle(root,.55,.62,zP+.06,.8); H.shackle(root,-.55,.62,zP+.06,.8);
    for(const sx of [-1,1]){ H.periscope(root,sx*.48,deck+.06,zP-.25,mat); const h=rbox(root,.55,.05,.45,sx*.48,deck+.02,zP-.6,mat,.02); }
    // cubierta del motor: rejillas grandes y tapas; escapes a los costados de la popa
    for(const sx of [-1,1]) louvres(root,sx*.45,deck+.01,-1.7,.75,1.3,8,mat); rbox(root,1.6,.05,.6,0,deck+.03,-2.85,mat,.02);
    for(const sx of [-1,1]){ const e=rx(cyl(root,.09,.09,.6,sx*(hb-.15),deck-.35,zr+.15,10,_steel),Math.PI/2); H.tailL(root,sx*(hb-.3),deck-.15,zr+.29); H.shackle(root,sx*.5,.5,zr+.27,.8); }
    // ---- torre compuesta: costados fundidos redondeados, techo plano soldado ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    H.turShape(tur,{hw,hl,th,e:.42,front:.12,bust:.1,bustW:.8,taper:.93},mat);
    box(tur,M.tw*.86,.05,M.tl*.86,0,th+.005,-.05,mat);                                                                     // techo soldado
    for(let i=0;i<5;i++) bolt(tur,-hw*.7+i*hw*.35,th+.035,hl*.78,'y');
    H.cupola(tur,-hw*.42,th,-hl*.25,mat,8,.3); H.hatch(tur,hw*.42,th,-hl*.3,.55,.55,mat,false);
    H.periscope(tur,hw*.35,th+.02,hl*.4,mat); smokeDis(tur,hw*.75,th+.03,hl*.45,mat);
    H.liftEyes(tur,[[hw*.8,th*.7,hl*.3],[-hw*.8,th*.7,hl*.3]]); H.antenna(t,tur,hw*.62,th,-hl*.78,2.0);
    for(const s of [-1,1]) rbox(tur,.12,th*.4,.4,s*(hw*.95),th*.55,-hl*.5,mat,.03);                                        // puertas de pistola
    // mantelete redondo fundido con la Besa coaxial
    const gyy=th*.45, G=gunMount(t,tur,0,gyy,hl*.92,M.gl,M.gr,mat,{shield:false});
    { const m=new THREE.Mesh(new THREE.SphereGeometry(.42,18,10,0,Math.PI*2,0,Math.PI/2),mat); m.rotation.x=Math.PI/2; m.scale.set(1.05,.85,.45); m.position.z=.03; G.gp.add(m); }
    rx(cyl(G.gp,.12,.14,.34,0,0,.26,12,mat),Math.PI/2); rx(cyl(G.gp,.018,.018,.22,.26,-.04,.3,6,darkMat),Math.PI/2);
    H.finish(t,M,I,tur,G,deck,{gy:gyy,cup:1,drvZ:zP-.5,glL:.3}); }

  // ---- marcas: franjas de reconocimiento (Valentine/Churchill) y estrella aliada en el techo (1944) ----
  let starTex=null;
  function starT(){ if(starTex) return starTex; const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d');
    x.strokeStyle='#e9e6da'; x.lineWidth=14; x.beginPath(); x.arc(128,128,112,0,Math.PI*2); x.stroke(); x.fillStyle='#e9e6da';
    x.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?38:98; x.lineTo(128+Math.cos(a)*r,134+Math.sin(a)*r); } x.closePath(); x.fill();
    x.globalCompositeOperation='destination-out'; for(let i=0;i<260;i++){ x.globalAlpha=Math.random()*.6; x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*3,1+Math.random()*2); }
    starTex=new THREE.CanvasTexture(c); starTex.anisotropy=4; return starTex; }
  function marks(t,M,root){ const I=M.w2, tur=t.turret; if(I.ins&&I.ins!=='uk') return;
    if(I.ref==='val') for(const s of [-1,1]) w2Insignia(root,'uk',s*(M.W/2-I.trW*2-.1+.18+.012),I.deck-.25,.6,s>0?0:Math.PI,.7);
    if(I.ref==='chur') for(const s of [-1,1]) w2Insignia(root,'uk',s*(M.W/2+.012),1.15,1.9,s>0?0:Math.PI,.8);
    if(tur&&I.ref!=='val'){ const p=new THREE.Mesh(new THREE.PlaneGeometry(.58,.58),new THREE.MeshLambertMaterial({map:starT(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
      p.rotation.x=-Math.PI/2; p.position.set(0,M.th+(I.ref==='chur'?.04:.016),I.ref==='comet'?-M.tl*.05:.05); tur.add(p); } }
})();
