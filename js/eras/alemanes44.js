/* ---------- Tanques alemanes de la 2ª Guerra rehechos (08/12/2026, pedido de Sebastián con la línea alemana del árbol de War Thunder: "ahora estos";
   por código, usando las ayudas de usa44.js en window.U44) ----------
   Referencias de Sketchfab (solo para mirar; el contenedor no llega a Sketchfab): "Panzer 38(t) Old Red" de kamalafiq, "PzKpfw III Ausf. J" de
   ArtemKomonov, "Panzer IV F2 / Early G" de Hans-71, "STUG III Ausf G" de cloudhub, "WW2 Pz 4 H tank / Interior" de Sellpet, "SdKfz171 PzKpfw V
   AusfG Panther" de ANDREOID, "Tiger I (PzKpfw VI Ausf. E)" de M1RON, "Jadgpanther (War Thunder)" de TheOminousDuck y "Tiger 2 (König Tiger II)"
   de ___konstantsin___. Medidas de Tank Encyclopedia y de los manuales (D 652/5, D 656/22, D 656/43).
   Envuelve buildW2 por M.w2.ref: 'p38' Pz 38(t) (4 ruedas grandes en 2 bogies con ballesta, todo remachado, torre con cúpula y el 37 mm con la
   coaxial en su rótula), 'p3j' Pz III J (6 ruedas dobles con barras de torsión, frente vertical con visor y rótula, puertas de escape, torre con
   puertas laterales, mantelete exterior del 50 mm, cajón Rommel), 'p4f2'/'p4h' Pz IV (8 ruedas en 4 bogies con ballestas, 4 rodillos, frente
   escalonado, silenciador grande; F2 con freno de bola; H con L/48, freno doble y Schürzen en el casco y la torre), 'stug' StuG III G (casamata
   inclinada, mantelete Saukopf, escudo de la MG del cargador, cúpula, faldones), 'pan' Panther A (ruedas dobles intercaladas de 860 mm, glacis
   a 55°, costados inclinados, ventiladores, dos escapes verticales, cajones atrás, Topfblende, cúpula fundida, L/70), 'tig' Tiger I (8 ejes de
   ruedas superpuestas en tres capas, casco de cajón, frente vertical con visor Fahrersehklappe y rótula, filtros Feifel, torre en herradura,
   mantelete con la mira binocular, lanzahumos), 'jpz' Jagdpanther (casamata de una pieza con el Saukopf, L/71) y 'tg2' Tiger II (9 ejes
   intercalados, torre Henschel de frente plano, L/71). Cruces proyectadas con decalBT; los números tácticos los pone realismo.js. */
(()=>{
  const setM=(k,o,w)=>{ const V=VEH[k]; if(!V||!V.m) return; Object.assign(V.m,o); V.m.w2=Object.assign({},V.m.w2,w); };
  setM('pz38t',{L:4.61,W:2.14,H:2.4,tz:.25,tw:1.42,th:.58,tl:1.6,gl:1.75,gr:.028},{deck:1.6,trW:.29,ref:'p38'});
  setM('pz3j',{L:5.52,W:2.95,H:2.5,tz:-.05,tw:1.82,th:.64,tl:2.05,gl:2.6,gr:.036},{deck:1.66,trW:.4,ref:'p3j'});
  setM('pz4f2',{L:5.92,W:2.88,H:2.68,tz:.05,tw:1.78,th:.7,tl:2.08,gl:3.3,gr:.042},{deck:1.72,trW:.4,ref:'p4f2'});
  setM('pz4h',{L:5.92,W:3.2,H:2.68,tz:.05,tw:1.78,th:.7,tl:2.08,gl:3.9,gr:.042},{deck:1.72,trW:.4,ref:'p4h'});
  setM('stug3g',{L:5.38,W:3.0,H:2.16,tz:1.05,gl:3.55,gr:.042},{deck:1.5,trW:.4,ref:'stug'});
  setM('panther',{L:6.87,W:3.42,H:2.99,tz:-.25,tw:2.3,th:.82,tl:2.75,gl:5.25,gr:.048},{deck:1.95,trW:.66,ref:'pan'});
  setM('tiger1',{L:6.32,W:3.56,H:3.0,tz:-.05,tw:2.3,th:.94,tl:2.85,gl:4.95,gr:.056},{deck:1.92,trW:.725,ref:'tig'});
  setM('jagdpanther',{L:6.87,W:3.42,H:2.72,tz:1.42,gl:4.9,gr:.055},{deck:1.95,trW:.66,ref:'jpz'});
  setM('tiger2',{L:7.38,W:3.76,H:3.09,tz:-.3,tw:2.36,th:.86,tl:3.25,gl:5.6,gr:.055},{deck:1.98,trW:.8,ref:'tg2'});

  const REFS={p38,p3j,p4f2:pz4,p4h:pz4,stug,pan,tig,jpz,tg2};
  const _b=buildW2;
  buildW2=function(t,M,mat,root,lkL,lkR){ const f=M&&M.w2&&REFS[M.w2.ref]; if(!f||!window.U44) return _b.apply(this,arguments);
    const r=f(t,M,mat,root,lkL,lkR); try{ cruces(t,M,root); }catch(e){ console.warn('alemanes44:',e); } return r; };

  const U=()=>window.U44, loft=(...a)=>window.loftBT(...a), fixW=m=>window.fixWindingBT(m);
  const _rub=new THREE.MeshLambertMaterial({color:0x1c1c1a}), _cv=new THREE.MeshLambertMaterial({color:0x6e6a4a}), _wd=new THREE.MeshLambertMaterial({color:0x6b5236});
  const _steel=new THREE.MeshLambertMaterial({color:0x3a3a36});
  const R=(z,hb,ht,y0,y1)=>[[-hb,y0,z],[hb,y0,z],[ht,y1,z],[-ht,y1,z]];
  function visor(p,x,y,z,mat,w=.36){ const v=rbox(p,w,.18,.08,x,y,z,mat,.02); box(v,w*.7,.025,.02,0,.02,.045,darkMat); return v; }
  function bowMG(root,x,y,z,mat,r=.13){ const s=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),mat); s.scale.z=.55; s.position.set(x,y,z); root.add(s);
    mgMount(root,x,y,z+.04,{ball:r*.8,mat,yaw:[-.42,.42],pitch:[-.2,.26],len:.38,seat:['mg1','codriver']}); }
  function rivets(p,x,y0,y1,z0,z1,n,m,sx){ for(let i=0;i<n;i++) for(let j=0;j<m;j++){ const r=cyl(p,.022,.022,.03,x,y0+(y1-y0)*(m>1?j/(m-1):0),z0+(z1-z0)*(n>1?i/(n-1):0),5,darkMat); r.rotation.z=Math.PI/2; } }
  function muffler(p,x,y,z,len,r,mat){ const m=cyl(p,r,r,len,x,y,z,14,mat); m.rotation.z=Math.PI/2; for(const s of [-1,1]) cyl(p,r*1.02,r*1.02,.03,x+s*len*.42,y,z,14,darkMat).rotation.z=Math.PI/2; return m; }
  function stack(p,x,y,z,h,r,mat,guard){ cyl(p,r,r,h,x,y+h/2,z,10,_steel); cyl(p,r*.7,r*.7,.02,x,y+h+.005,z,8,darkMat); if(guard) { const g=cyl(p,r*1.5,r*1.5,h*.55,x,y+h*.6,z-.02,10,mat,true); } }
  function sideDoors(tur,M,th,mat){ const hw=M.tw/2, hl=M.tl/2; for(const sx of [-1,1]){ const d=rbox(tur,.06,th*.62,.46,sx*hw*.93,th*.46,-hl*.05,mat,.02); d.rotation.z=sx*.17; box(d,.02,.05,.3,sx*.03,th*.1,0,darkMat); } }
  function fenders(root,mat,x,w,y,z0,z1){ return box(root,w,.035,z0-z1,x,y,(z0+z1)/2,mat); }
  function smokeRack(p,x,y,z,ry,mat){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; p.add(g); for(let i=0;i<3;i++){ const c=cyl(g,.045,.045,.22,0,.12,(i-1)*.1,8,_steel); c.rotation.x=-.6; } box(g,.06,.04,.34,0,.02,0,darkMat); }
  function jack(p,x,y,z){ cyl(p,.08,.08,.42,x,y,z,10,_steel); }
  function cable(p,x,y,z0,z1){ const c=cyl(p,.025,.025,Math.abs(z0-z1),x,y,(z0+z1)/2,6,_steel); c.rotation.x=Math.PI/2; }

  // ---- ruedas en bogies con ballesta (Pz 38(t), Pz IV) ----
  function leafGear(root,lkL,lkR,mat,o){ const {tx,tw,hb,wy,wR,BZ,dz,SZ,SY,SR,IZ,IY,IR,RZ,RY,RR}=o, WZ=[]; for(const b of BZ) WZ.push(b+dz,b-dz);
    const top=[[SZ,SY+SR+.04]]; RZ.forEach(z=>top.push([z,RY+RR+.04])); top.push([IZ,IY+IR+.04]);
    const prof=top.concat([[IZ-IR-.04,IY],[IZ+.1,IY-IR-.02],[WZ[WZ.length-1],0],[WZ[0],0],[SZ-.12,SY-SR-.03],[SZ+SR+.04,SY]]);
    for(const s of [-1,1]){ const x=s*tx;
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.05);
      for(const z of WZ){ const w=dWheel(root,x,wy,z,wR,mat,{rim:.78,holes:o.holes||0}); for(const d of [-tw*.24,tw*.24]) cyl(w,wR*.9,wR*.9,.07,0,d,0,16,_rub); cyl(w,wR*.25,wR*.25,tw+.05,0,0,0,8,mat); }
      for(const b of BZ){ const bx=s*(hb+.07);
        box(root,.1,.16,dz*2+.1,bx,wy+.02,b,mat);                                                                // brazo del bogie
        const leaf=box(root,.12,.05,dz*2+.25,bx,wy+wR*.95,b,_steel); for(let k=1;k<4;k++) box(root,.12,.03,dz*2+.25-k*.12,bx,wy+wR*.95+k*.035,b,_steel); // ballesta
        box(root,.14,.22,.18,s*(hb+.04),wy+wR+.1,b,mat); }
      for(const z of RZ){ const r=dWheel(root,x,RY,z,RR,mat,{rim:.7}); r.scale.y=.7; box(root,.1,.06,.06,s*(hb+.06),RY,z,darkMat); }
      sprocketT(root,x,SY,SZ,SR,o.teeth||19,mat); { const h=cyl(root,.17,.21,.2,s*(hb+.06),SY,SZ,12,mat); h.rotation.z=Math.PI/2; }
      { const w=dWheel(root,x,IY,IZ,IR,mat,{rim:.85,holes:6}); cyl(w,IR*.3,IR*.3,tw,0,0,0,8,mat); const a=box(root,.08,.08,.36,s*(hb+.05),IY+.06,IZ+.18,darkMat); a.rotation.x=.35; } } }

  // ---- ruedas intercaladas (Panther, Tiger I y II): capas de ruedas dobles ----
  function interGear(root,lkL,lkR,mat,o){ const {tx,tw,hb,wy,wR,Z,lay,SZ,SY,SR,IZ,IY,IR}=o, nL=lay;
    const tY=wy+wR+.05, prof=[[SZ,SY+SR+.04]];
    if(o.ret) prof.push([o.ret[0],o.ret[1]+o.ret[2]+.04]); prof.push([Z[1],tY],[Z[Z.length-1],tY],[IZ,IY+IR+.04],[IZ-IR-.04,IY],[IZ+.1,IY-IR-.02],[Z[Z.length-1],0],[Z[0],0],[SZ-.12,SY-SR-.03],[SZ+SR+.04,SY]);
    for(const s of [-1,1]){ const x=s*tx;
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.06);
      for(let k=0;k<26;k++){ const z=Z[Z.length-1]-.3+k*(Z[0]-Z[Z.length-1]+.6)/25; box(root,.06,.07,.07,x,.09,z,darkMat); }
      Z.forEach((z,i)=>{ const L=i%nL, off=(L-(nL-1)/2)*(tw/nL)*1.05, xx=x+s*off;                          // capa: afuera = 0
        const w=dWheel(root,xx,wy,z,wR,mat,{rim:.8,sc:.45}); cyl(w,wR*.92,wR*.92,.05,0,.08,0,18,_rub); cyl(w,wR*.92,wR*.92,.05,0,-.08,0,18,_rub);
        for(let b=0;b<8;b++){ const a=b/8*Math.PI*2; cyl(w,.018,.018,.18,Math.cos(a)*wR*.3,0,Math.sin(a)*wR*.3,5,darkMat); }
        const a=box(root,.09,.1,.45,s*(hb+.06),wy+.12,z-.2,mat); a.rotation.x=.45; });
      if(o.ret){ const [rz,ry,rr]=o.ret; dWheel(root,x,ry,rz,rr,mat,{rim:.7}).scale.y=.8; }
      sprocketT(root,x,SY,SZ,SR,o.teeth||18,mat); { const h=cyl(root,.2,.25,.22,s*(hb+.06),SY,SZ,12,mat); h.rotation.z=Math.PI/2; }
      { const w=dWheel(root,x,IY,IZ,IR,mat,{rim:.85,holes:8}); cyl(w,IR*.3,IR*.3,tw,0,0,0,10,mat); const a=box(root,.1,.1,.4,s*(hb+.05),IY+.08,IZ+.2,darkMat); a.rotation.x=.3; } } }

  // ================= Panzer 38(t) =================
  function p38(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=.9, hb=.72, fy=1.05, sw=1.07;
    leafGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.39,wR:.385,BZ:[.82,-.78],dz:.4,SZ:1.92,SY:.9,SR:.3,IZ:-1.98,IY:.6,IR:.3,RZ:[.6,-.6],RY:1.0,RR:.1,teeth:19});
    profMesh(root,[[2.05,fy],[zr+.08,fy],[zr,fy-.12],[zr,.45],[zr+.3,.38],[1.8,.38],[2.22,.75],[2.18,fy-.05]],hb*2,0,mat);
    // casco: chapa del frente vertical con el visor y la rótula, cubierta sobre las orugas, popa con el motor
    const zP=1.72, hull=fixW(loft(root,[R(2.18,sw-.05,sw-.05,fy-.03,fy+.05),R(zP+.02,sw,sw,fy-.03,deck-.05),R(zP,sw,sw,fy-.03,deck),R(zr+.25,sw,sw,fy-.03,deck),R(zr+.04,sw,sw,fy-.03,deck-.18)],mat,true)); hull.userData.hullSide=1;
    visor(root,-.42,deck-.25,zP+.05,mat); bowMG(root,.42,deck-.27,zP+.03,mat,.12);
    for(const sx of [-1,1]){ rivets(root,sx*(sw+.01),fy+.12,deck-.08,1.6,-2.0,12,2); rivets(root,sx*.6,deck-.12,deck-.12,zP+.05,zP+.05,1,1); }
    for(let i=0;i<7;i++) for(const y of [fy+.15,deck-.1]) cyl(root,.022,.022,.03,-.9+i*.3,y,zP+.03,5,darkMat).rotation.x=Math.PI/2;
    for(const sx of [-1,1]){ const f=box(root,tw+.08,.03,.4,sx*tx,fy-.06,2.0,mat); f.rotation.x=.4; U().headlight(root,sx*.75,deck-.05,zP-.05,false); }
    U().grille(root,0,deck+.01,-1.4,1.5,.6,6,mat); rbox(root,1.2,.05,.7,0,deck+.02,-.65,mat,.02);
    muffler(root,0,fy-.05,zr-.15,1.1,.12,mat); for(const sx of [-1,1]) U().shackle(root,sx*.5,.5,zr-.02);
    U().tools(root,.9,fy+.02,1.0,mat); cable(root,-.9,fy+.04,.9,-1.2); jack(root,-.9,fy+.08,1.2);
    // torre remachada con cúpula
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const tm=fixW(loft(tur,[R(hl*.98,hw*.82,hw*.75,0,th),R(hl*.6,hw,hw*.88,0,th),R(-hl,hw,hw*.88,0,th)].map(r=>r.map(([x,y,z])=>[x,y,z])),mat,true)); tm.userData.turShell=1;
    for(const sx of [-1,1]) rivets(tur,sx*hw*.95,th*.25,th*.75,hl*.5,-hl*.85,6,2);
    cyl(tur,.26,.28,.24,.1,th+.12,-hl*.35,14,mat); for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; box(tur,.08,.06,.05,.1+Math.sin(a)*.27,th+.17,-hl*.35+Math.cos(a)*.27,darkMat); }
    rbox(tur,.4,.04,.4,.1,th+.25,-hl*.35,mat,.02); U().antenna(t,tur,-hw*.7,th*.5,-hl*.8,1.6);
    const gy=th*.45, G=gunMount(t,tur,0,gy,hl*.95,M.gl,M.gr,mat,{shield:false});
    rbox(G.gp,.62,.38,.14,0,0,.05,mat,.04); { const s=cyl(G.barrel,.07,.07,.55,.0,-.0,.3,10,mat); s.rotation.x=Math.PI/2; }
    { const b=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),mat); b.position.set(-.2,0,.12); G.gp.add(b); const c=cyl(G.gp,.02,.02,.25,-.2,0,.25,6,darkMat); c.rotation.x=Math.PI/2; }
    U().finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zP-.3,glL:1}); }

  // ================= Panzer III J =================
  function p3j(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.2, hb=.95, fy=1.06, sw=1.45;
    H.tbGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.27,wR:.26,WZ:[1.72,1.1,.48,-.14,-.76,-1.38],SZ:2.32,SY:.72,SR:.3,IZ:-2.38,IY:.6,IR:.28,RZ:[1.4,.4,-.7],RY:.92,RR:.08,teeth:21});
    const zN=2.62, yN=.95, zP=2.12, yP=1.2;
    profMesh(root,[[zP,fy],[zr+.1,fy],[zr,fy-.1],[zr,.48],[zr+.3,.4],[2.2,.4],[zN,yN],[zP+.05,yP-.05]],hb*2,0,mat);
    const hull=fixW(loft(root,[R(zN-.02,hb,hb,yN-.05,yN),R(zP,sw,sw,fy-.03,yP),R(zP-.02,sw,sw,fy-.03,deck),R(zr+.32,sw,sw,fy-.03,deck),R(zr+.05,sw,sw,fy-.03,deck-.25)],mat,true)); hull.userData.hullSide=1;
    box(root,sw*2,.04,.06,0,deck-.01,zP-.03,darkMat);
    visor(root,-.5,deck-.2,zP+.03,mat,.4); bowMG(root,.48,deck-.22,zP+.02,mat);
    for(const sx of [-1,1]){ const d=rbox(root,.04,.42,.62,sx*(sw+.015),fy+.3,-.35,mat,.02); box(d,.02,.04,.4,sx*.02,.1,0,darkMat);   // puertas de escape
      const f=box(root,tw+.08,.03,.5,sx*tx,fy-.07,2.55,mat); f.rotation.x=.45; H.headlight(root,sx*.95,yP+.02,zP+.2,false); H.shackle(root,sx*.6,.55,zN-.05); }
    for(const sx of [-1,1]){ box(root,.3,.2,.7,sx*1.15,deck+.1,-1.15,mat); H.grille(root,sx*1.15,deck+.21,-1.15,.26,.6,5,mat); }   // tomas de aire
    rbox(root,1.3,.05,.9,0,deck+.02,-.75,mat,.02); rbox(root,1.3,.05,.6,0,deck-.05,zr+.55,mat,.02);
    muffler(root,0,fy-.12,zr-.16,1.5,.15,mat); smokeRack(root,0,deck-.15,zr-.1,0,mat); for(const sx of [-1,1]) H.shackle(root,sx*.65,.55,zr-.02);
    H.tools(root,1.15,fy+.03,1.6,mat); cable(root,-1.2,fy+.05,1.5,-1.5); jack(root,-1.15,fy+.1,-1.9);
    // torre: costados inclinados, puertas laterales, cúpula atrás, cajón Rommel
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const tm=fixW(loft(tur,[R(hl,hw*.82,hw*.62,0,th),R(hl*.5,hw,hw*.8,0,th),R(-hl*.82,hw,hw*.8,0,th),R(-hl,hw*.86,hw*.68,0,th)],mat,true)); tm.userData.turShell=1;
    sideDoors(tur,M,th,mat); H.cupola(tur,0,th,-hl*.68,mat,5,.27);
    for(const sx of [-1,1]) H.periscope(tur,sx*.35,th+.02,hl*.55,mat);
    rbox(tur,1.45,.42,.38,0,th*.45,-hl-.18,mat,.03); H.antenna(t,root,-1.2,deck,-1.6,1.8);
    for(const sx of [-1,1]) for(let i=0;i<3;i++) smokeRack(tur,sx*hw*.62,th*.75,-hl*.9+i*.0,sx*.0,mat);
    const gy=th*.45, G=gunMount(t,tur,0,gy,hl+.02,M.gl,M.gr,mat,{shield:false});
    rbox(G.gp,1.05,.5,.12,0,0,.02,mat,.04); rbox(G.gp,.36,.34,.2,0,0,.14,mat,.05); { const s=cyl(G.barrel,.075,.075,.6,0,0,.42,12,mat); s.rotation.x=Math.PI/2; }
    { const c=cyl(G.gp,.022,.022,.22,-.26,0,.2,6,darkMat); c.rotation.x=Math.PI/2; } box(G.gp,.08,.08,.04,.26,.05,.1,darkMat);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zP-.3,glL:.5}); }

  // ================= Panzer IV F2 / H =================
  function pz4(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, h=I.ref==='p4h', L=M.L, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.2, hb=.92, fy=1.05, sw=1.08, fw=1.42;
    leafGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.25,wR:.235,BZ:[1.8,.74,-.32,-1.38],dz:.26,SZ:2.62,SY:.74,SR:.33,IZ:-2.7,IY:.56,IR:.28,RZ:[1.55,.55,-.45,-1.45],RY:.86,RR:.085,teeth:20});
    const zN=2.86, yN=.98, zP=2.48, yP=1.15;
    profMesh(root,[[zP,fy],[zr+.1,fy],[zr,fy-.1],[zr,.48],[zr+.32,.4],[2.5,.4],[zN,yN-.05],[zN-.02,yN],[zP+.02,yP-.02]],hb*2,0,mat);
    const hull=fixW(loft(root,[R(zP,sw,sw,fy-.03,deck),R(zr+.35,sw,sw,fy-.03,deck),R(zr+.05,sw,sw,fy-.03,deck-.25)],mat,true)); hull.userData.hullSide=1;
    box(root,hb*2,.08,zN-zP,0,yP-.04,(zN+zP)/2,mat);
    for(const sx of [-1,1]){ fenders(root,mat,sx*(sw+fw)/2,fw-sw+.02,fy,zN-.15,zr+.2); const f=box(root,fw-sw+.02+.1,.03,.4,sx*(sw+fw)/2,fy-.08,zN,mat); f.rotation.x=.45; }
    box(root,hb*2,.05,.05,0,deck-.01,zP-.02,darkMat);
    visor(root,.45,deck-.24,zP+.04,mat,.42); bowMG(root,-.42,deck-.26,zP+.03,mat);
    for(const sx of [-1,1]){ H.shackle(root,sx*.6,.62,zN-.02); H.headlight(root,sx*(sw+.12),fy+.02,zP+.15,false); rbox(root,.28,.04,.45,sx*.55,deck+.02,zP-.4,mat,.02); }  // escotillas de servicio de la transmisión
    rbox(root,.5,.06,.4,0,deck+.03,zP-.45,mat,.02);
    if(h) { const a=rbox(root,hb*2,.05,.4,0,yP+.12,zN-.25,mat,.02); a.rotation.x=.25; }                         // chapa extra del glacis
    // cubierta del motor: tapas, rejillas de los radiadores, herramientas y repuestos sobre los guardabarros
    rbox(root,1.0,.05,.9,0,deck+.02,-1.15,mat,.02); for(const sx of [-1,1]) H.grille(root,sx*.82,deck+.01,-1.2,.32,.9,6,mat);
    H.tools(root,1.25,fy+.03,1.8,mat); jack(root,-1.25,fy+.1,1.7); cable(root,-1.25,fy+.05,1.2,-1.0);
    for(let i=0;i<3;i++) box(root,.38,.05,.15,-1.25,fy+.04,-1.3-i*.17,darkMat);
    // popa: silenciador grande, auxiliar, ganchos, luz
    muffler(root,.25,fy-.2,zr-.18,1.0,.17,mat); cyl(root,.07,.07,.25,-.65,fy-.25,zr-.14,8,_steel).rotation.z=Math.PI/2; smokeRack(root,-.85,deck-.1,zr-.06,0,mat);
    for(const sx of [-1,1]) H.shackle(root,sx*.65,.55,zr-.02); H.tailL(root,-.9,deck-.15,zr+.02);
    // torre
    const tur=new THREE.Group(); tur.position.set(.07,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const tm=fixW(loft(tur,[R(hl,hw*.88,hw*.7,0,th),R(hl*.2,hw,hw*.8,0,th),R(-hl*.85,hw,hw*.8,0,th),R(-hl,hw*.85,hw*.66,0,th)],mat,true)); tm.userData.turShell=1;
    sideDoors(tur,M,th,mat); H.cupola(tur,0,th,-hl*.62,mat,5,.28);
    for(const sx of [-1,1]){ visor(tur,sx*hw*.62,th*.55,hl*.97,mat,.2); H.periscope(tur,sx*.4,th+.02,hl*.3,mat); }
    { const v=new THREE.Mesh(new THREE.SphereGeometry(.09,10,6,0,Math.PI*2,0,Math.PI/2),mat); v.position.set(-.25,th-.01,hl*.45); tur.add(v); }
    if(h){ rbox(tur,1.55,.42,.42,0,th*.48,-hl-.2,mat,.03);                                                    // cajón de estiba
      // Schürzen de la torre: chapas separadas alrededor de los costados y atrás, con las puertas
      for(const sx of [-1,1]){ const p=box(tur,.025,th*.95,hl*1.7,sx*(hw+.2),th*.5,-hl*.1,mat); p.userData.stand=1; for(const z of [hl*.5,-hl*.6]) box(tur,.22,.04,.04,sx*(hw+.09),th*.82,z,darkMat); }
      const rp=box(tur,M.tw+.4,th*.95,.025,0,th*.5,-hl-.48,mat); rp.userData.stand=1; }
    else { for(const sx of [-1,1]) smokeRack(tur,sx*hw*.55,th*.8,-hl*.85,0,mat); }
    H.antenna(t,root,-1.2,deck,-1.9,1.8);
    const gy=th*.42, G=gunMount(t,tur,0,gy,hl+.02,M.gl,M.gr,mat,{shield:false});
    rbox(G.gp,.9,.46,.12,0,0,.02,mat,.04); rbox(G.gp,.32,.3,.2,0,0,.14,mat,.05); { const c=cyl(G.gp,.022,.022,.2,.25,0,.18,6,darkMat); c.rotation.x=Math.PI/2; }
    box(G.gp,.08,.08,.04,-.25,.05,.1,darkMat);
    if(h) U().mbrake(G,M,2); else { const b=new THREE.Mesh(new THREE.SphereGeometry(M.gr*2.3,12,10),darkMat); b.scale.z=1.4; b.position.z=M.gl-.03; G.barrel.add(b); }
    if(h){ // Schürzen del casco colgadas de un riel
      for(const sx of [-1,1]){ box(root,.04,.04,4.6,sx*(fw+.05),fy+.04,-.1,darkMat); for(let i=0;i<5;i++){ const p=box(root,.02,.9,.92,sx*(fw+.08),fy-.42,2.0-i*.97,mat); p.rotation.z=sx*.03; p.userData.stand=1; }
        for(let i=0;i<6;i++) box(root,.1,.12,.04,sx*(fw+.02),fy+.02,2.4-i*.95,darkMat); } }
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zP-.3,glL:.6}); }

  // ================= StuG III G =================
  function stug(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.2, hb=.95, fy=1.06, sw=1.45;
    H.tbGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.27,wR:.26,WZ:[1.67,1.05,.43,-.19,-.81,-1.43],SZ:2.27,SY:.72,SR:.3,IZ:-2.3,IY:.6,IR:.28,RZ:[1.35,.35,-.75],RY:.92,RR:.08,teeth:21});
    const zN=2.62, yN=.95, zP=2.12, yP=1.2;
    profMesh(root,[[zP,fy],[zr+.1,fy],[zr,fy-.1],[zr,.48],[zr+.3,.4],[2.2,.4],[zN,yN],[zP+.05,yP-.05]],hb*2,0,mat);
    const hull=fixW(loft(root,[R(zN-.02,hb,hb,yN-.05,yN),R(zP,sw,sw,fy-.03,yP),R(zP-.02,sw,sw,fy-.03,deck),R(zr+.32,sw,sw,fy-.03,deck),R(zr+.05,sw,sw,fy-.03,deck-.2)],mat,true)); hull.userData.hullSide=1;
    // casamata: frente en dos planos inclinados, costados inclinados con las cajas, techo bajo
    const cz0=1.95, cz1=-.55, cy=deck+.62, cw=1.2;
    fixW(loft(root,[R(cz0+.02,cw,cw-.1,deck-.02,deck+.05),R(cz0-.25,cw,cw-.22,deck-.02,deck+.42),R(cz0-.55,cw,cw-.28,deck-.02,cy),R(cz1,cw,cw-.28,deck-.02,cy),R(cz1-.1,cw-.05,cw-.3,deck-.02,cy-.12)],mat,true)).userData.cas=1;
    for(const sx of [-1,1]){ const b=rbox(root,.36,.5,1.4,sx*(sw-.2),deck+.24,cz0-1.0,mat,.03); b.rotation.z=sx*.1; }               // cajas de los costados
    H.cupola(root,.55,cy,cz1+.55,mat,7,.27); { const sh=box(root,.62,.42,.03,-.5,cy+.24,cz1+1.05,mat); box(root,.03,.42,.35,-.8,cy+.24,cz1+.88,mat); }   // escudo de la MG
    mgMount(root,-.5,cy+.3,cz1+.8,{post:.25,mat,seat:['loader'],yaw:[-1.2,1.2]});
    H.periscope(root,.45,cy+.02,cz0-.65,mat); rbox(root,.5,.04,.4,-.5,cy+.02,cz1+.4,mat,.02);
    for(const sx of [-1,1]){ H.shackle(root,sx*.6,.55,zN-.05); const f=box(root,tw+.08,.03,.5,sx*tx,fy-.07,2.5,mat); f.rotation.x=.45; }
    H.grille(root,0,deck+.01,-1.4,1.4,.8,7,mat); muffler(root,0,fy-.12,zr-.16,1.5,.15,mat); for(const sx of [-1,1]) H.shackle(root,sx*.65,.55,zr-.02);
    cable(root,-1.2,fy+.05,1.5,-1.5); H.tools(root,1.15,fy+.03,1.6,mat);
    for(const sx of [-1,1]){ box(root,.04,.04,4.4,sx*(sw+.08),fy+.04,-.2,darkMat); for(let i=0;i<4;i++){ const p=box(root,.02,.82,1.05,sx*(sw+.1),fy-.38,1.6-i*1.1,mat); p.userData.stand=1; } }
    // mantelete Saukopf y el 75 mm L/48 (la "torre" es solo el soporte del cañón; la casamata es del casco)
    const tur=new THREE.Group(); tur.position.set(-.1,deck+.34,M.tz); root.add(tur);
    const G=gunMount(t,tur,0,0,0,M.gl,M.gr,mat,{shield:false});
    { const g=new THREE.Mesh(new THREE.ConeGeometry(.36,.55,14),mat); g.rotation.x=Math.PI/2; g.position.z=.12; g.scale.set(1,.8,1); G.gp.add(g); }
    U().mbrake(G,M,2);
    const M2=Object.assign({},M,{tw:2.2,th:.6,tl:2.4}); H.finish(t,M2,I,tur,G,deck,{gy:0,cup:1,drvZ:zP-.3,glL:.5});
    t.topH=cy+.3; }

  // ================= Panther A =================
  function pan(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.36, hb=.98, fy=1.15, sb=1.68, st=1.34;
    interGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.44,wR:.43,Z:[2.0,1.45,.9,.35,-.2,-.75,-1.3,-1.85],lay:2,SZ:2.95,SY:.86,SR:.38,IZ:-2.95,IY:.72,IR:.33,ret:[2.55,1.08,.1],teeth:17});
    const zA=3.38, yA=.82, zG=1.72, gk=(deck-yA)/(zA-zG), zF=zA-(fy-yA)/gk;
    profMesh(root,[[zF,fy],[zr+.25,fy],[zr,fy-.25],[zr,.5],[zr+.35,.42],[3.0,.42],[3.42,.72],[zA,yA]],hb*2,0,mat);
    const hull=fixW(loft(root,[R(zF,sb-.02,sb-.05,fy-.03,fy),R(zG,sb,st,fy-.03,deck),R(zr+.35,sb,st,fy-.03,deck),R(zr+.02,sb,st,fy-.03,deck-.3)],mat,true)); hull.userData.hullSide=1;
    const gA=Math.atan(gk), gp=(u,hh=0)=>({y:fy+(deck-fy)*u+hh*Math.cos(gA),z:zF-(zF-zG)*u+hh*Math.sin(gA)});
    box(root,st*2,.04,.06,0,deck-.01,zG-.02,darkMat);
    { const p=gp(.82,.02); bowMG(root,-.55,p.y,p.z,mat,.12); }
    for(const sx of [-1,1]){ H.shackle(root,sx*.75,.62,3.35,.85); const p=gp(.25,.03); H.headlight(root,sx*.95,p.y,p.z,false); }
    for(const sx of [1,-1]){ H.hatch(root,sx*.55,deck,zG-.35,.55,.5,mat,true); H.periscope(root,sx*.55,deck+.05,zG-.06,mat); }
    // cubierta del motor: dos ventiladores, rejillas, tapa del motor
    rbox(root,1.0,.06,1.0,0,deck+.03,-1.5,mat,.02);
    for(const sx of [-1,1]){ cyl(root,.36,.38,.06,sx*.8,deck+.03,-1.25,18,mat); H.grille(root,sx*.8,deck+.07,-1.25,.5,.5,5,mat); H.grille(root,sx*.8,deck+.01,-2.05,.6,.7,6,mat);
      H.tools(root,sx*(st-.1),deck+.03,.9,mat); }
    cable(root,1.5,deck-.25,.8,-2.4); cable(root,-1.5,deck-.25,.8,-2.4);
    // popa: escapes verticales, cajones, gato
    for(const sx of [-1,1]){ stack(root,sx*.45,deck-.55,zr-.12,1.0,.085,mat,true); rbox(root,.55,.32,.3,sx*1.1,deck-.45,zr-.17,mat,.03); H.shackle(root,sx*.85,.62,zr-.02); }
    jack(root,0,deck-.7,zr-.12);
    for(const sx of [-1,1]){ box(root,.04,.04,5.0,sx*(sb+.04),fy+.06,-.1,darkMat); for(let i=0;i<5;i++){ const p=box(root,.02,.68,.98,sx*(sb+.08),fy-.28,2.0-i*1.0,mat); p.userData.stand=1; } }
    // torre: costados inclinados, Topfblende, cúpula fundida, escotilla de escape atrás
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const tm=fixW(loft(tur,[R(hl*.98,hw*.78,hw*.56,0,th*.96),R(hl*.6,hw,hw*.68,0,th),R(-hl*.9,hw,hw*.68,0,th),R(-hl,hw*.92,hw*.6,0,th*.98)],mat,true)); tm.userData.turShell=1;
    H.cupola(tur,hw*.45,th,-hl*.45,mat,7,.3); H.periscope(tur,-hw*.35,th+.02,hl*.1,mat); rbox(tur,.55,.04,.5,-hw*.32,th+.02,-hl*.45,mat,.02);
    { const d=cyl(tur,.3,.3,.06,0,th*.5,-hl-.02,16,mat); d.rotation.x=Math.PI/2; }
    for(const sx of [-1,1]) for(let i=0;i<4;i++) box(tur,.03,.2,.15,sx*hw*.86,th*.5,-hl*.6+i*.17,_steel);                  // eslabones de repuesto
    H.antenna(t,root,.9,deck,zr+.4,1.8);
    const gy=th*.42, G=gunMount(t,tur,0,gy,hl*.98+.06,M.gl,M.gr,mat,{shield:false});
    { const g=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.98,22,1,false,0,Math.PI),mat); g.rotation.z=Math.PI/2; g.position.z=-.12; g.scale.set(1,1,.62); G.gp.add(g); }   // Topfblende: medio cilindro acostado
    { const c=cyl(G.gp,.14,.17,.3,0,0,.3,12,mat); c.rotation.x=Math.PI/2; const cx=cyl(G.gp,.022,.022,.2,.28,-.05,.28,6,darkMat); cx.rotation.x=Math.PI/2; box(G.gp,.07,.06,.05,-.22,.05,.28,darkMat); }
    U().mbrake(G,M,2);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zG-.35,glL:1.9}); }

  // ================= Tiger I =================
  function tig(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.42, hb=1.03, fy=1.12, sw=1.78;
    interGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.41,wR:.4,Z:[1.95,1.4,.84,.28,-.28,-.84,-1.4,-1.95],lay:3,SZ:2.82,SY:.92,SR:.4,IZ:-2.88,IY:.65,IR:.34,teeth:18});
    const zN=3.1, yN=.92, zP=2.6;
    profMesh(root,[[zP,fy],[zr+.1,fy],[zr,fy-.1],[zr,.55],[zr+.35,.45],[2.7,.45],[zN,yN-.1],[zN,yN],[zP+.02,yN+.12]],hb*2,0,mat);
    box(root,hb*2,.1,zN-zP,0,yN+.04,(zN+zP)/2,mat);                                                                // chapa casi horizontal de la trompa
    const hull=fixW(loft(root,[R(zP,sw,sw,fy-.03,deck),R(zr+.05,sw,sw,fy-.03,deck)],mat,true)); hull.userData.hullSide=1;
    for(const sx of [-1,1]){ const p=box(root,sw-hb,.04,.55,sx*(sw+hb)/2,fy-.02,zP+.28,mat); p.rotation.x=.3; }        // guardabarros delanteros
    // frente vertical: visor del conductor, rótula, faro Bosch, ganchos
    { const v=rbox(root,.5,.22,.1,.5,deck-.25,zP+.05,mat,.02); box(v,.32,.03,.02,0,.02,.055,darkMat); }
    bowMG(root,-.5,deck-.3,zP+.04,mat,.14);
    H.headlight(root,.55,deck+.02,zP-.1,false); for(const sx of [-1,1]) H.shackle(root,sx*.75,.7,zN-.02,.9);
    for(const sx of [1,-1]){ H.hatch(root,sx*.55,deck,zP-.5,.55,.5,mat,true); H.periscope(root,sx*.55,deck+.05,zP-.2,mat); }
    rbox(root,1.2,.05,.8,0,deck+.02,zP-1.0,mat,.02);
    // cubierta del motor: rejillas, tapa, cable y herramientas; popa: filtros Feifel y escapes con protector
    rbox(root,1.0,.06,1.1,0,deck+.03,-1.6,mat,.02); for(const sx of [-1,1]){ H.grille(root,sx*.95,deck+.01,-1.5,.55,1.3,8,mat); H.tools(root,sx*(sw-.12),deck+.03,1.2,mat); }
    cable(root,0,deck+.05,-.4,-1.0);
    for(const sx of [-1,1]){ stack(root,sx*.45,deck-.65,zr-.12,1.15,.09,mat); { const g=rbox(root,.32,.5,.22,sx*.45,deck-.05,zr-.15,mat,.04); }
      const f=cyl(root,.2,.2,.55,sx*1.15,deck-.65,zr-.22,14,mat); f.rotation.x=0; cyl(root,.16,.16,.5,sx*1.15,deck-.62,zr-.24,12,_steel);   // Feifel
      H.shackle(root,sx*.9,.65,zr-.02); }
    jack(root,0,deck-.85,zr-.12);
    // torre en herradura, mantelete con la mira binocular, cúpula, lanzahumos, cajón
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2, P=[];
    for(let i=0;i<24;i++){ const a=i/24*Math.PI*2, c=Math.cos(a), s=Math.sin(a); const z=c>0?c*hl*.55+hl*.45:c*hl, x=Math.sign(s)*Math.pow(Math.abs(s),c>0?.35:.8)*hw; P.push([x,z]); }
    const tr=(y,k)=>P.map(([x,z])=>[x*k,y,z*k]); const tm=fixW(loft(tur,[tr(0,1),tr(th,1)],mat,true)); tm.userData.turShell=1;
    box(tur,M.tw*.98,.05,M.tl*.9,0,th+.02,-hl*.05,mat);
    H.cupola(tur,hw*.5,th,-hl*.5,mat,6,.3); H.hatch(tur,-hw*.45,th,-hl*.1,.5,.5,mat,true); { const v=new THREE.Mesh(new THREE.SphereGeometry(.1,10,6,0,Math.PI*2,0,Math.PI/2),mat); v.position.set(0,th+.03,hl*.3); tur.add(v); }
    for(const sx of [-1,1]) for(let i=0;i<3;i++){ const c=cyl(tur,.04,.04,.2,sx*(hw*.8),th*.72,hl*.6-i*.1,8,_steel); c.rotation.x=-.7; c.rotation.z=sx*.4; }
    rbox(tur,1.2,.42,.45,0,th*.55,-hl-.2,mat,.03); for(const sx of [-1,1]) cyl(tur,.08,.08,.04,sx*hw*.99,th*.5,-hl*.4,10,mat).rotation.z=Math.PI/2;
    H.antenna(t,root,-1.3,deck,zr+.4,1.8);
    const gy=th*.46, G=gunMount(t,tur,0,gy,hl+.02,M.gl,M.gr,mat,{shield:false});
    rbox(G.gp,1.5,.82,.22,0,0,.04,mat,.08); rbox(G.gp,.45,.4,.28,0,0,.2,mat,.06);
    for(const x of [-.32,-.48]) cyl(G.gp,.04,.04,.05,x,.12,.17,8,darkMat).rotation.x=Math.PI/2;                         // mira binocular
    { const c=cyl(G.gp,.024,.024,.2,.48,.04,.2,6,darkMat); c.rotation.x=Math.PI/2; }
    U().mbrake(G,M,2);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zP-.4,glL:.5}); }

  // ================= Jagdpanther =================
  function jpz(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.36, hb=.98, fy=1.15, sb=1.68, st=1.3;
    interGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.44,wR:.43,Z:[2.0,1.45,.9,.35,-.2,-.75,-1.3,-1.85],lay:2,SZ:2.95,SY:.86,SR:.38,IZ:-2.95,IY:.72,IR:.33,ret:[2.55,1.08,.1],teeth:17});
    const zA=3.38, yA=.82, top=2.62, zT=1.15, gk=(top-yA)/(zA-zT), zF=zA-(fy-yA)/gk;
    profMesh(root,[[zF,fy],[zr+.25,fy],[zr,fy-.25],[zr,.5],[zr+.35,.42],[3.0,.42],[3.42,.72],[zA,yA]],hb*2,0,mat);
    // casamata de una pieza: el glacis sigue hasta el techo
    const hull=fixW(loft(root,[R(zF,sb-.02,sb-.05,fy-.03,fy),R(zT,sb,st-.35,fy-.03,top),R(-.85,sb,st-.35,fy-.03,top),R(-1.05,sb,st,fy-.03,deck),R(zr+.35,sb,st,fy-.03,deck),R(zr+.02,sb,st,fy-.03,deck-.3)],mat,true)); hull.userData.hullSide=1;
    const gA=Math.atan(gk), gp=(u,hh=0)=>({y:fy+(top-fy)*u+hh*Math.cos(gA),z:zF-(zF-zT)*u+hh*Math.sin(gA)});
    { const p=gp(.42,.02); bowMG(root,-.62,p.y,p.z,mat,.12); }
    for(const sx of [-1,1]){ H.shackle(root,sx*.75,.62,3.35,.85); const p=gp(.12,.03); H.headlight(root,sx*1.0,p.y,p.z,false); }
    { const p=gp(.52,.02), v=rbox(root,.22,.12,.06,.62,p.y,p.z,mat,.02); v.rotation.x=-gA; }                          // visor del conductor
    for(const sx of [-1,1]) H.periscope(root,sx*.55,top+.02,zT-.35,mat); H.periscope(root,.7,top+.04,-.3,mat);
    rbox(root,.55,.04,.5,-.6,top+.02,-.55,mat,.02); rbox(root,.6,.04,.45,.6,top+.02,-.6,mat,.02);
    { const d=cyl(root,.3,.3,.06,0,deck+.32,-1.0,16,mat); d.rotation.x=Math.PI/2+.5; }                              // escotilla trasera de la casamata
    rbox(root,1.0,.06,1.0,0,deck+.03,-1.75,mat,.02);
    for(const sx of [-1,1]){ cyl(root,.36,.38,.06,sx*.8,deck+.03,-1.55,18,mat); H.grille(root,sx*.8,deck+.07,-1.55,.5,.5,5,mat); H.grille(root,sx*.8,deck+.01,-2.3,.6,.55,5,mat); }
    for(const sx of [-1,1]){ stack(root,sx*.45,deck-.55,zr-.12,1.0,.085,mat,true); rbox(root,.55,.32,.3,sx*1.1,deck-.45,zr-.17,mat,.03); H.shackle(root,sx*.85,.62,zr-.02);
      cable(root,sx*1.5,deck-.25,.4,-2.4); H.tools(root,sx*(sb-.08),fy+.02,2.6,mat); }
    for(const sx of [-1,1]){ box(root,.04,.04,5.0,sx*(sb+.04),fy+.06,-.1,darkMat); for(let i=0;i<5;i++){ const p=box(root,.02,.68,.98,sx*(sb+.08),fy-.28,2.0-i*1.0,mat); p.userData.stand=1; } }
    // Saukopf y el 88 mm L/71
    const tur=new THREE.Group(); tur.position.set(.08,fy+(top-fy)*.55,M.tz); root.add(tur);
    const G=gunMount(t,tur,0,0,0,M.gl,M.gr,mat,{shield:false});
    { const g=new THREE.Mesh(new THREE.ConeGeometry(.42,.7,16),mat); g.rotation.x=Math.PI/2; g.position.z=.18; g.scale.set(1,.82,1); G.gp.add(g); const c=cyl(G.gp,.48,.48,.08,0,0,-.17,18,mat); c.rotation.x=Math.PI/2; c.rotation.z=0; }
    U().mbrake(G,M,2);
    const M2=Object.assign({},M,{tw:2.4,th:.7,tl:2.6}); H.finish(t,M2,I,tur,G,deck,{gy:0,cup:0,drvZ:zT-.2,glL:2.2}); t.topH=top+.15; }

  // ================= Tiger II =================
  function tg2(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.46, hb=1.04, fy=1.2, sb=1.86, st=1.5;
    interGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.41,wR:.4,Z:[2.38,1.86,1.34,.82,.3,-.22,-.74,-1.26,-1.78],lay:2,SZ:3.2,SY:.86,SR:.4,IZ:-3.1,IY:.66,IR:.34,teeth:18});
    const zA=3.66, yA=.85, zG=1.95, gk=(deck-yA)/(zA-zG), zF=zA-(fy-yA)/gk;
    profMesh(root,[[zF,fy],[zr+.25,fy],[zr,fy-.25],[zr,.52],[zr+.35,.44],[3.25,.44],[3.7,.75],[zA,yA]],hb*2,0,mat);
    const hull=fixW(loft(root,[R(zF,sb-.02,sb-.05,fy-.03,fy),R(zG,sb,st,fy-.03,deck),R(zr+.35,sb,st,fy-.03,deck),R(zr+.02,sb,st,fy-.03,deck-.32)],mat,true)); hull.userData.hullSide=1;
    const gA=Math.atan(gk), gp=(u,hh=0)=>({y:fy+(deck-fy)*u+hh*Math.cos(gA),z:zF-(zF-zG)*u+hh*Math.sin(gA)});
    box(root,st*2,.04,.06,0,deck-.01,zG-.02,darkMat);
    { const p=gp(.8,.02); bowMG(root,-.6,p.y,p.z,mat,.12); }
    for(const sx of [-1,1]){ H.shackle(root,sx*.8,.66,3.62,.9); const p=gp(.3,.03); H.headlight(root,sx*1.0,p.y,p.z,false); }
    for(const sx of [1,-1]){ H.hatch(root,sx*.6,deck,zG-.35,.55,.5,mat,true); H.periscope(root,sx*.6,deck+.05,zG-.06,mat); }
    rbox(root,1.1,.06,1.1,0,deck+.03,-1.6,mat,.02);
    for(const sx of [-1,1]){ cyl(root,.36,.38,.06,sx*.85,deck+.03,-1.25,18,mat); H.grille(root,sx*.85,deck+.07,-1.25,.5,.5,5,mat); H.grille(root,sx*.85,deck+.01,-2.2,.65,.8,6,mat); H.tools(root,sx*(st-.1),deck+.03,.9,mat); }
    for(const sx of [-1,1]){ stack(root,sx*.45,deck-.6,zr-.12,1.1,.09,mat,true); H.shackle(root,sx*.95,.65,zr-.02); cable(root,sx*1.7,deck-.25,1.0,-2.6); }
    jack(root,0,deck-.75,zr-.12);
    // torre Henschel: frente plano inclinado, costados inclinados con el cesto, cúpula fundida, eslabones
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const tm=fixW(loft(tur,[R(hl,hw*.68,hw*.5,0,th*.9),R(hl*.92,hw*.86,hw*.66,0,th),R(hl*.5,hw,hw*.74,0,th),R(-hl*.85,hw*.96,hw*.74,0,th),R(-hl,hw*.82,hw*.66,th*.05,th*.95)],mat,true)); tm.userData.turShell=1;
    H.cupola(tur,hw*.45,th,-hl*.25,mat,7,.3); H.hatch(tur,-hw*.4,th,-hl*.2,.5,.5,mat,true); H.periscope(tur,-hw*.35,th+.02,hl*.3,mat);
    { const d=cyl(tur,.3,.3,.06,0,th*.5,-hl-.02,16,mat); d.rotation.x=Math.PI/2; }
    for(const sx of [-1,1]) for(let i=0;i<5;i++) box(tur,.03,.2,.15,sx*hw*.87,th*.5,-hl*.6+i*.17,_steel);
    H.antenna(t,tur,-hw*.6,th*.6,-hl*.9,1.8);
    const gy=th*.4, G=gunMount(t,tur,0,gy,hl+.02,M.gl,M.gr,mat,{shield:false});
    { const g=new THREE.Mesh(new THREE.ConeGeometry(.34,.5,16),mat); g.rotation.x=Math.PI/2; g.position.z=.2; G.gp.add(g); const c=cyl(G.gp,.022,.022,.2,.3,-.05,.1,6,darkMat); c.rotation.x=Math.PI/2; }
    U().mbrake(G,M,2);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zG-.35,glL:2.0}); }

  // ---- cruces proyectadas sobre la chapa (copias de otras naciones: su insignia) ----
  let crossTex=null;
  function crossT(){ if(crossTex) return crossTex; const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d');
    const bar=(w,col)=>{ x.fillStyle=col; x.fillRect(128-w/2,28,w,200); x.fillRect(28,128-w/2,200,w); };
    bar(92,'#f1efe6'); bar(56,'#151515');
    x.globalCompositeOperation='destination-out'; for(let i=0;i<300;i++){ x.globalAlpha=Math.random()*.55; x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*3,1+Math.random()*2); }
    crossTex=new THREE.CanvasTexture(c); crossTex.anisotropy=4; return crossTex; }
  function cruces(t,M,root){ const I=M.w2, de=!I.ins||I.ins==='de';
    const hull=root.children.find(o=>o.userData&&o.userData.hullSide), cas=root.children.find(o=>o.userData&&o.userData.cas); if(!hull) return;
    const P0=root.position.clone(), Q0=root.quaternion.clone(), S0=root.scale.clone(), par=root.parent; if(par) par.remove(root);
    root.position.set(0,0,0); root.quaternion.identity(); root.scale.set(1,1,1); const tur=t.turret, ty0=tur?tur.rotation.y:0; if(tur) tur.rotation.y=0;
    try{ root.updateMatrixWorld(true); const X=new THREE.Vector3(1,0,0), Y=new THREE.Vector3(0,1,0), Z=new THREE.Vector3(0,0,-1);
      const b=new THREE.Box3().setFromObject(hull), y=(b.min.y+b.max.y)/2, sz=Math.min(.5,(b.max.y-b.min.y)*.8), zc={p38:-.4,p3j:-.9,p4f2:-1.0,p4h:-1.0,stug:-1.2,pan:-1.3,tig:-1.4,jpz:-1.5,tg2:-1.5}[I.ref]||0;
      for(const sx of [-1,1]){
        if(de) window.decalBT(root,[hull],crossT(),new THREE.Vector3(sx*(b.max.x+.3),y,zc),X.clone().multiplyScalar(sx),Y,sz,sz);
        else w2Insignia(root,I.ins,sx*(b.max.x+.01),y,zc,sx>0?0:Math.PI,.7); }
      if(de) window.decalBT(root,[hull],crossT(),new THREE.Vector3(.55,b.max.y-.35,b.min.z-.3),Z,Y,.32,.32);
    } finally { if(tur) tur.rotation.y=ty0; root.position.copy(P0); root.quaternion.copy(Q0); root.scale.copy(S0); if(par) par.add(root); root.updateMatrixWorld(true); } }
  window.A44={leafGear,visor,bowMG};   // ayudas que usa rescate.js (Bergepanzer 38(t))
})();
