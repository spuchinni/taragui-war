/* ---------- Tanques de EE. UU. de 1943–45 rehechos (08/12/2026, pedido de Sebastián: "buscame y mejorame estos… hacelos idénticos", con la
   línea de EE. UU. del árbol de War Thunder; por código) ----------
   Referencias de Sketchfab (solo para mirar): "M24 Chaffee (War Thunder)" de KojfDiscord y "M24 Chaffee" de buffinbag, "M18 BlackCat/Hellcat"
   de barking_dogo, "m26 Pershing" de savchenko.eugeny, "M4A3E8 Sherman Tank (Raw Scan)" de kryik1023, "M10 Wolverine (Late prod.)" de
   42manako y "M36B1 GMC" de FamousUnityHubSoldier. Medidas: TM 9-729 (M24), TM 9-755 (M18), TM 9-735 (M26), TM 9-759 (M4A3E8), TM 9-752 (M10/M36).
   Envuelve buildW2 por M.w2.ref:
   - 'm24'  M24 Chaffee: 5 ruedas dobles con barras de torsión, motriz adelante y tensora compensadora atrás, 3 rodillos; casco ancho de
            costados rectos sobre las orugas, glacis largo a 60°, dos escotillas con periscopio, .30 en rótula, cubierta del motor con rejillas,
            popa con los dos silenciadores y el deflector. Torre soldada de cantos redondeados con cesto, mantelete M64 combinado, 75 mm M6
            fino, cúpula del jefe con 6 bloques de visión, escotilla del cargador, .50 en el poste de atrás.
   - 'm18'  M18 Hellcat: 5 ruedas dobles, motriz alta adelante, 4 rodillos; casco de costados inclinados hacia adentro, glacis en dos chapas,
            escotillas del conductor y del ayudante, faros con protector; torre abierta de chapas muy inclinadas, escudo del 76 mm M1A1C con
            freno de boca doble, .50 en el aro de atrás a la derecha y la parrilla de estiba trasera con bolsas.
   - 'm26'  M26 Pershing: 6 ruedas dobles, tensora adelante con la rueda compensadora chica, motriz atrás, 5 rodillos; guardabarros anchos
            con cajones, glacis a 46°, .30 en rótula, escotillas en el techo, cubierta del motor grande; torre fundida con cesto largo, mantelete
            M67 ancho, 90 mm M3 con freno de boca doble, cúpula del jefe a la derecha, .50 atrás.
   - 'e8'   M4A3E8 "Easy Eight": HVSS (3 bogies con 2 pares de ruedas dobles, resorte horizontal y amortiguador, rodillos dobles), oruga de
            58 cm, casco soldado del M4A3 con glacis de una pieza a 47° y las escotillas grandes con su joroba, trompa fundida de una pieza,
            faldones contra la arena; torre T23 con cesto, mantelete M62, 76 mm M1A2 con freno de boca, cúpula de visión a la derecha y
            escotilla oval del cargador a la izquierda, .50 atrás.
   - 'm10h' / 'm36h'  M10 y M36: VVSS del Sherman, casco de costados y glacis inclinados (M10: con los bulones del blindaje adicional), popa
            que baja; M10 con la torre pentagonal de siempre (m10Turret), M36 con la torre fundida redonda abierta, el contrapeso del cesto y
            el 90 mm con freno de boca.
   Estrellas blancas proyectadas sobre la chapa (decalBT de bt7.js); las copias de otras naciones llevan su insignia. */
(()=>{
  // ---- datos del modelo (se cambian acá, antes de que brasil.js/latinoamerica.js hagan las copias) ----
  const setM=(k,o,w)=>{ const V=VEH[k]; if(!V||!V.m) return; Object.assign(V.m,o); V.m.w2=Object.assign({},V.m.w2,w); };
  setM('m24',{L:5.03,W:2.95,H:2.77,tz:-.2,tw:1.95,th:.72,tl:2.15,gl:2.85,gr:.042},{deck:1.62,trW:.4,ref:'m24'});
  setM('m18',{L:5.44,W:2.87,H:2.57,tz:.12,tw:2.2,th:.72,tl:2.3,gl:3.35,gr:.048},{deck:1.58,trW:.38,ref:'m18'});
  setM('m26',{L:6.33,W:3.51,H:2.78,tz:.28,tw:2.35,th:.84,tl:2.9,gl:4.35,gr:.058},{deck:1.78,trW:.6,ref:'m26'});
  setM('m4a3e8',{L:5.89,W:2.68,H:2.97,tz:-.08,tw:2.02,th:.86,tl:2.7,gl:3.95,gr:.05},{deck:1.88,trW:.58,ref:'e8'});
  setM('m10',{L:5.97,W:3.05,H:2.57},{deck:1.78,ref:'m10h'});
  setM('achilles',{L:5.97,W:3.05,H:2.57,tz:-.2,tw:2.3,th:.75,tl:2.5,gl:4.25,gr:.052},{deck:1.78,ref:'ach'});   // Achilles: el M10 con el 17 libras (09/12/2026)
  setM('m36',{L:5.88,W:3.05,H:2.72,tz:-.15,tw:2.2,th:.8,tl:2.25,gl:4.3,gr:.056},{deck:1.78,ref:'m36h'});

  const REFS={m24,m18,m26,e8,m10h:m10,m36h:m36,ach};
  const _b=buildW2;
  buildW2=function(t,M,mat,root,lkL,lkR){ const f=M&&M.w2&&REFS[M.w2.ref]; if(!f) return _b.apply(this,arguments);
    shTurMG.t=t; const r=f(t,M,mat,root,lkL,lkR); try{ insignias(t,M,root); }catch(e){ console.warn('usa44:',e); } return r; };

  const lens=new THREE.MeshStandardMaterial({color:0xd8dcd0,roughness:.15,metalness:.6,emissive:0x141410});
  const _cv=new THREE.MeshLambertMaterial({color:0x6e6a4a}), _bag=new THREE.MeshLambertMaterial({color:0x7d7450}), _wd=new THREE.MeshLambertMaterial({color:0x6b5236});
  const _tail=new THREE.MeshLambertMaterial({color:0x8a1a12,emissive:0x2a0604}), _rub=new THREE.MeshLambertMaterial({color:0x1c1c1a});
  const loft=(...a)=>window.loftBT(...a), fixW=m=>window.fixWindingBT(m);
  const ringT=(z,hb,ht,y0,y1)=>[[-hb,y0,z],[hb,y0,z],[ht,y1,z],[-ht,y1,z]];
  const ring=(z,h,y0,y1)=>ringT(z,h,h,y0,y1);
  const half=(r,h)=>{ const g=new THREE.CylinderGeometry(r,r,h,18,1,false,-Math.PI/2,Math.PI); g.rotateZ(Math.PI/2); return g; };
  const shackle=(p,x,y,z,s=.72)=>{ const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(s); k.position.set(x,y,z); k.rotation.y=Math.PI/2; p.add(k); return k; };
  const tailL=(p,x,y,z)=>{ const l=rbox(p,.1,.08,.06,x,y,z,darkMat,.015); box(l,.07,.04,.01,0,0,-.035,_tail); return l; };
  function headlight(p,x,y,z,guard=true){ const g=new THREE.Group(); g.position.set(x,y,z); p.add(g); box(g,.05,.1,.05,0,.04,0,darkMat);
    const f=cyl(g,.085,.07,.13,0,.13,.03,12,p.userData.mat||darkMat); f.rotation.x=Math.PI/2; cyl(g,.065,.065,.01,0,.13,.1,12,lens).rotation.x=Math.PI/2;
    if(guard){ const gd=new THREE.Mesh(new THREE.TorusGeometry(.13,.014,4,12,Math.PI),darkMat); gd.position.set(0,.13,.07); g.add(gd); } return g; }
  function periscope(p,x,y,z,mat,ry=0){ const g=rbox(p,.13,.11,.15,x,y,z,mat,.02); g.rotation.y=ry; box(g,.1,.035,.02,0,.015,.08,lens); return g; }
  function hatch(p,x,y,z,w,l,mat,round){ window.HATS&&HATS(p,x,y,z,Math.min(w,l||w)/2); if(round){ cyl(p,w/2,w/2+.02,.06,x,y+.03,z,16,mat); box(p,w*.8,.03,.05,x,y+.07,z,darkMat); }
    else { rbox(p,w,.05,l,x,y+.025,z,mat,.02); box(p,w*.9,.02,.04,x,y+.055,z-l*.35,darkMat); } }
  function grille(p,x,y,z,w,l,n,mat){ box(p,w,.02,l,x,y,z,darkMat); for(let i=0;i<n;i++) box(p,w-.04,.025,.035,x,y+.015,z-l/2+.05+i*(l-.1)/(n-1),mat); }
  function tools(p,x,y,z0,mat){ const h=cyl(p,.022,.022,1.25,x,y,z0,6,_wd); h.rotation.x=Math.PI/2; box(p,.06,.04,.3,x,y,z0-.75,darkMat);
    const s=cyl(p,.02,.02,1.0,x+(x>0?-.1:.1),y,z0-.2,6,_wd); s.rotation.x=Math.PI/2; box(p,.16,.03,.24,x+(x>0?-.1:.1),y,z0-.82,darkMat); }

  // banda de goma de la rueda: aro en el borde (17/12/2026: antes era un disco negro que tapaba toda la cara y las ruedas se veían negras)
  const _rr=new Map(); function rubRing(w,r,dx){ const k=Math.round(r*100); let g=_rr.get(k); if(!g){ g=new THREE.TorusGeometry(r*.9,r*.1,6,20); g.rotateX(Math.PI/2); _rr.set(k,g); }
    const m=new THREE.Mesh(g,_rub); m.position.y=dx; m.castShadow=true; w.add(m); return m; }
  // ---- barras de torsión: ruedas dobles con brazos, rodillos, motriz y tensora ----
  function tbGear(root,lkL,lkR,mat,o){ const {tx,tw,hb,wy,wR,WZ,SZ,SY,SR,IZ,IY,IR,RZ,RY,RR}=o, fr=SZ>IZ;
    const zF=Math.max(SZ,IZ), zB=Math.min(SZ,IZ), F=fr?[SZ,SY,SR]:[IZ,IY,IR], B=fr?[IZ,IY,IR]:[SZ,SY,SR];
    const top=[[F[0],F[1]+F[2]+.04]]; RZ.forEach(z=>top.push([z,RY+RR+.04])); top.push([B[0],B[1]+B[2]+.04]);
    if(o.comp) top.splice(1,0,[o.comp[0],o.comp[1]+o.comp[2]+.06]);
    const prof=top.concat([[B[0]-B[2]-.04,B[1]],[B[0]+.12,B[1]-B[2]-.02],[WZ[WZ.length-1],0],[WZ[0],0]]);
    if(o.comp) prof.push([o.comp[0],o.comp[1]-o.comp[2]]);
    prof.push([F[0]-.12,F[1]-F[2]-.03],[F[0]+F[2]+.04,F[1]]);
    for(const s of [-1,1]){ const x=s*tx;
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.06);
      for(let k=0;k<24;k++){ const z=WZ[WZ.length-1]-.25+k*(WZ[0]-WZ[WZ.length-1]+.5)/23; box(root,.06,.05,.06,x,.085,z,darkMat); }   // dientes guía
      for(const z of WZ){ const w=dWheel(root,x,wy,z,wR,mat,{rim:.8,holes:o.holes||0}); for(const dx of [-tw*.24,tw*.24]) rubRing(w,wR,dx);
        cyl(w,wR*.3,wR*.3,tw+.04,0,0,0,10,mat); cyl(w,wR*.13,wR*.13,tw+.1,0,0,0,6,darkMat);
        const a=box(root,.1,.1,.52,s*(hb+.06),wy+.14,z+(fr?.22:-.22),mat); a.rotation.x=fr?-.42:.42;                          // brazo de la barra de torsión
        if(o.shock&&z!==WZ[2]&&z!==WZ[3]){ const sh=cyl(root,.04,.04,.5,s*(hb+.12),wy+.36,z+(fr?.1:-.1),6,darkMat); sh.rotation.x=fr?.7:-.7; } }
      for(const z of RZ){ const r=dWheel(root,x,RY,z,RR,mat,{rim:.7}); r.scale.y=.9; box(root,.1,.1,.08,s*(hb+.08),RY,z,darkMat); }
      const sp=sprocketT(root,x,SY,SZ,SR,o.teeth||13,mat); { const h=cyl(root,.17,.21,.2,s*(hb+.08),SY,SZ,12,mat); h.rotation.z=Math.PI/2; }
      { const w=dWheel(root,x,IY,IZ,IR,mat,{rim:.8,holes:6}); for(const dx of [-tw*.24,tw*.24]) rubRing(w,IR,dx); cyl(w,IR*.3,IR*.3,tw+.04,0,0,0,10,mat);
        const a=box(root,.08,.09,.42,s*(hb+.05),IY+.04,IZ+(IZ<0?.22:-.22),darkMat); a.rotation.x=IZ<0?.3:-.3; }
      if(o.comp){ const [cz,cy,cr]=o.comp, w=dWheel(root,x,cy,cz,cr,mat,{rim:.75}); cyl(w,cr*.3,cr*.3,tw,0,0,0,8,mat);
        const a=box(root,.07,.07,Math.abs(cz-IZ)+.05,s*(hb+.05),(cy+IY)/2,(cz+IZ)/2,darkMat); a.rotation.x=Math.atan2(IY-cy,IZ-cz)*(IZ>cz?-1:1); }
    } }

  // ---- VVSS del Sherman (M10/M36) ----
  function vvss(root,lkL,lkR,mat,tx,tw,hb){ const wy=.29, wR=.255, BZ=[1.45,-.15,-1.75], SZ=2.5, SY=.68, SR=.31, IZ=-2.62, IY=.42, IR=.29, RY=.84, RR=.1;
    const WZ=[]; for(const b of BZ) WZ.push(b+.29,b-.29);
    const prof=[[SZ,SY+SR+.04],[BZ[0]-.3,RY+RR+.04],[BZ[2]-.3,RY+RR+.04],[IZ,IY+IR+.04],[IZ-IR-.04,IY],[IZ+.1,IY-IR-.02],[WZ[5],0],[WZ[0],0],[SZ-.12,SY-SR-.03],[SZ+SR+.04,SY]];
    for(const s of [-1,1]){ const x=s*tx;
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.06);
      for(let k=0;k<20;k++){ const z=WZ[5]-.2+k*(WZ[0]-WZ[5]+.4)/19; box(root,.07,.05,.07,x,.09,z,darkMat); }
      for(const z of WZ){ const w=dWheel(root,x,wy,z,wR,mat,{rim:.8,holes:6}); for(const dx of [-.1,.1]) cyl(w,wR*.86,wR*.86,.07,0,dx,0,16,_rub); cyl(w,wR*.25,wR*.25,.42,0,0,0,8,mat); }
      for(const zc of BZ){ rbox(root,.36,.36,.42,x,.6,zc,mat,.04); cyl(root,.09,.11,.26,x+s*.06,.48,zc,10,darkMat);
        for(const dz of [-1,1]){ const a=box(root,.08,.09,.36,x+s*.2,.4,zc+dz*.17,darkMat); a.rotation.x=dz*.55; }
        box(root,.16,.1,.18,x,RY-.1,zc-.3,darkMat); const r=dWheel(root,x,RY,zc-.3,RR,mat,{rim:.7}); r.scale.y=.8;
        box(root,.05,.36,.36,s*(hb+.02),.66,zc,darkMat); }
      sprocketT(root,x,SY,SZ,SR,13,mat); { const h=cyl(root,.18,.22,.22,s*(hb+.08),SY,SZ,12,mat); h.rotation.z=Math.PI/2; }
      { const w=dWheel(root,x,IY,IZ,IR,mat,{rim:.8,holes:6}); cyl(w,IR*.3,IR*.3,.36,0,0,0,10,mat); }
      { const a=box(root,.08,.08,.45,s*(hb+.05),IY+.1,IZ+.25,darkMat); a.rotation.x=.4; } } }

  // ---- HVSS del Easy Eight ----
  function hvss(root,lkL,lkR,mat,tx,tw,hb){ const wy=.27, wR=.26, BZ=[1.42,-.12,-1.66], SZ=2.48, SY=.66, SR=.31, IZ=-2.6, IY=.46, IR=.28, RY=.86, RR=.1;
    const WZ=[]; for(const b of BZ) WZ.push(b+.3,b-.3);
    const prof=[[SZ,SY+SR+.04],[BZ[0]+.05,RY+RR+.04],[BZ[2]+.05,RY+RR+.04],[IZ,IY+IR+.04],[IZ-IR-.04,IY],[IZ+.1,IY-IR-.02],[WZ[5],0],[WZ[0],0],[SZ-.12,SY-SR-.03],[SZ+SR+.04,SY]];
    for(const s of [-1,1]){ const x=s*tx;
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.07);
      for(let k=0;k<20;k++){ const z=WZ[5]-.2+k*(WZ[0]-WZ[5]+.4)/19; box(root,.07,.06,.07,x,.09,z,darkMat); }                 // guías centrales (las ruedas dobles las abrazan)
      for(const z of WZ){ const w=dWheel(root,x,wy,z,wR,mat,{rim:.8}); w.scale.y=1.35; for(const dx of [-.13,.13]) cyl(w,wR*.92,wR*.92,.09,0,dx,0,16,_rub);
        cyl(w,wR*.3,wR*.3,.4,0,0,0,8,mat); }
      for(const zc of BZ){ const bg=new THREE.Group(); bg.position.set(s*(hb+.1),0,zc); root.add(bg);
        box(bg,.1,.34,.8,0,.38,0,mat);                                                                                           // bastidor del bogie
        for(const dz of [-.3,.3]){ const a=box(bg,.09,.09,.34,s*.04,.28,dz*.55,darkMat); a.rotation.x=dz>0?.3:-.3; }               // brazos
        const sp=cyl(bg,.075,.075,.5,s*.05,.6,0,10,darkMat); sp.rotation.x=Math.PI/2; for(let i=0;i<6;i++) cyl(bg,.085,.085,.025,s*.05,.6,-.2+i*.08,10,mat).rotation.x=Math.PI/2;   // resorte horizontal
        const ab=cyl(bg,.035,.035,.5,s*.12,.46,.18,6,darkMat); ab.rotation.x=.9;                                                // amortiguador
        const r=dWheel(root,x,RY,zc+.05,RR,mat,{rim:.7}); r.scale.y=1.2; box(root,.12,.08,.1,s*(hb+.08),RY,zc+.05,darkMat); }      // rodillo doble
      sprocketT(root,x,SY,SZ,SR,13,mat); { const h=cyl(root,.18,.22,.22,s*(hb+.08),SY,SZ,12,mat); h.rotation.z=Math.PI/2; }
      { const w=dWheel(root,x,IY,IZ,IR,mat,{rim:.8}); w.scale.y=1.3; for(const dx of [-.13,.13]) cyl(w,IR*.9,IR*.9,.08,0,dx,0,14,_rub); cyl(w,IR*.3,IR*.3,.42,0,0,0,10,mat); }
      { const a=box(root,.08,.08,.45,s*(hb+.05),IY+.1,IZ+.25,darkMat); a.rotation.x=.4; } } }

  // ---- torre fundida/soldada por secciones de superelipse ----
  function turShape(tur,o,mat){ const {hw,hl,th,e=.62,front=.15,bust=0,bustW=.8,taper=.86,lift=0}=o, plan=[];
    for(let i=0;i<28;i++){ const a=i/28*Math.PI*2, c=Math.cos(a), s=Math.sin(a);
      let z=Math.sign(c)*Math.pow(Math.abs(c),e)*hl, x=Math.sign(s)*Math.pow(Math.abs(s),e)*hw; if(c>0) x*=1-front*c;
      if(c<0&&bust) z-=bust*Math.pow(Math.abs(c),3)*(Math.abs(x)<hw*bustW?1:.4); plan.push([x,z]); }
    const tr=(y,k,dz=0)=>plan.map(([x,z])=>[x*k,y,z*k+dz]);
    const m=fixW(loft(tur,[tr(0,1),tr(th*.45,1.01),tr(th*.82,.95,-.02),tr(th,taper,-.05)],mat,true)); m.userData.turShell=1;
    cyl(tur,hw*.86,hw*.9,.08,0,-.02,0,22,darkMat); return m; }
  function cupola(p,x,y,z,mat,n=6,r=.3){ window.HATS&&HATS(p,x,y,z,r); cyl(p,r,r+.03,.2,x,y+.1,z,18,mat);
    for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+.3, b=rbox(p,.13,.11,.06,x+Math.sin(a)*(r+.0),y+.14,z+Math.cos(a)*(r+.0),mat,.015); b.rotation.y=a; box(b,.1,.05,.02,0,.01,.03,lens); }
    const d=new THREE.Mesh(new THREE.SphereGeometry(r*.85,14,6,0,Math.PI*2,0,Math.PI/2),mat); d.scale.y=.35; d.position.set(x,y+.2,z); p.add(d);
    box(p,.06,.05,.12,x,y+.29,z-r*.5,darkMat); }
  function liftEyes(p,pts){ for(const [x,y,z] of pts){ const r=new THREE.Mesh(_tgEye,darkMat); r.position.set(x,y,z); r.rotation.y=Math.PI/2; p.add(r); } }
  function antenna(t,p,x,y,z,h=2.0){ cyl(p,.045,.055,.07,x,y,z,8,darkMat); t.ant=cyl(p,.01,.01,h,x,y+h/2,z,4,darkMat); }
  function mbrake(G,M,n,mt){ mt=mt||darkMat; for(let i=0;i<n;i++){ const b=cyl(G.barrel,M.gr*2.1,M.gr*2.1,.13,0,0,M.gl-.03-i*.2,12,mt); b.rotation.x=Math.PI/2; }
    const c=cyl(G.barrel,M.gr*1.3,M.gr*1.3,n*.2,0,0,M.gl+.02-n*.1,10,mt); c.rotation.x=Math.PI/2; }
  function finish(t,M,I,tur,G,deck,o){ const th=M.th;
    t.turret=tur; t.gunPivot=G.gp; t.barrel=G.barrel; t.muzzle=G.muzzle; t.coax=G.coax; t.barrelMesh=G.bm;
    collider(tur,M.tw,th,M.tl,0,th/2,0,t,'turret');
    collider(t.root||tur.parent,M.W-.1,deck-.3,M.L,0,(deck+.3)/2,0,t,'hull');
    t.hTop=deck; t.topH=deck+th+(o.cup?.32:.15); t.aimH=deck*.7; t.glL=o.glL||1;
    const tp=(x,y,z)=>(sd,T)=>{ const c=Math.cos(T.turretYaw), sn=Math.sin(T.turretYaw); return V3((I.tx||0)+x*c+z*sn,deck+y,M.tz-x*sn+z*c); };
    const dz=o.drvZ, dy=deck-.45;
    t.seatPos={driver:V3(.45,dy,dz),gunner:tp(.32,th*.3,.1),commander:tp(.35,th*.5,-.35),loader:tp(-.35,th*.3,0),
      mg1:V3(-.45,dy,dz),mg2:V3(-.45,dy,dz-.1),engine:V3(0,deck*.6,-M.L*.3),trans:V3(0,.7,o.engF?M.L/2-.4:-M.L/2+.4),
      ammo:V3(-.55,deck*.45,M.tz+.3),breech:tp(0,o.gy,.1)};
    if(o.open) openCrew(t,tur,M,I); }

  // ================= M24 Chaffee =================
  function m24(t,M,mat,root,lkL,lkR){
    const I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.2, hb=.97, fy=1.06, sw=1.44;
    tbGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.33,wR:.32,WZ:[1.52,.78,.04,-.7,-1.44],SZ:2.12,SY:.74,SR:.3,IZ:-2.1,IY:.56,IR:.28,RZ:[1.12,.08,-.98],RY:.9,RR:.09,shock:1});
    // casco bajo con la trompa en punta (glacis bajo y alto)
    const zA=2.48, yA=.8, zG=1.22, gk=(deck-yA)/(zA-zG), zF=zA-(fy-yA)/gk;
    profMesh(root,[[zF,fy],[zr+.12,fy],[zr,fy-.1],[zr,.46],[zr+.32,.38],[2.05,.38],[2.52,.74],[zA,yA]],hb*2,0,mat);
    // casco alto: costados rectos sobre las orugas, glacis largo, techo, popa
    const hull=fixW(loft(root,[ring(zF,sw,fy-.03,fy),ring(zG,sw,fy-.03,deck),ring(zr+.3,sw,fy-.03,deck),ring(zr+.05,sw,fy-.03,deck-.16)],mat,true)); hull.userData.hullSide=1;
    const gA=Math.atan(gk), gp=(u,h=0)=>({y:fy+(deck-fy)*u+h*Math.cos(gA),z:zF-(zF-zG)*u+h*Math.sin(gA)});
    box(root,sw*2+.02,.035,.05,0,deck-.01,zG-.02,darkMat);
    for(const sx of [-1,1]){ box(root,.05,.04,zF-zG+.6,sx*(sw-.02),fy+.01,(zF+zG)/2+.2,darkMat);                                // borde de la chapa del costado
      const mg=box(root,tw+.06,.03,.45,sx*tx,fy-.05,zF+.12,mat); mg.rotation.x=.35; }                                            // guardabarros delanteros
    // escotillas del conductor (izq.) y del ayudante (der.) con periscopio; .30 en rótula
    for(const sx of [1,-1]){ hatch(root,sx*.48,deck,zG-.32,.6,.55,mat); periscope(root,sx*.48,deck+.1,zG-.02,mat); periscope(root,sx*.2,deck+.08,zG-.05,mat,.4*sx); }
    { const p=gp(.45,.02), r=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),mat); r.scale.z=.6; r.position.set(-.55,p.y,p.z); root.add(r);
      mgMount(root,-.55,p.y,p.z+.05,{ball:.1,mat,yaw:[-.42,.42],pitch:[-.2,.26],len:.42,seat:['mg1','codriver']}); }
    for(const sx of [-1,1]){ const p=gp(.22,.04); root.userData.mat=mat; headlight(root,sx*1.12,p.y,p.z); }
    for(const sx of [-1,1]) shackle(root,sx*.55,.62,2.5);
    // cubierta del motor: dos rejillas grandes, tapas, tanques de combustible y cajones a los costados
    grille(root,0,deck+.01,-.75,1.6,.75,8,mat); grille(root,0,deck+.01,-1.65,1.6,.7,8,mat);
    for(const sx of [-1,1]){ rbox(root,.5,.12,.55,sx*1.1,deck+.06,-.7,mat,.03); rbox(root,.5,.12,.55,sx*1.1,deck+.06,-1.4,mat,.03);    // cajones de estiba
      cyl(root,.07,.07,.04,sx*.95,deck+.02,-2.15,10,darkMat); tools(root,sx*1.2,deck+.03,.55,mat); }
    // popa: deflector, dos silenciadores, ganchos, luces
    { const zp=zr+.04; box(root,sw*2-.1,.36,.05,0,deck-.36,zp,mat);
      for(const sx of [-1,1]){ const m=cyl(root,.14,.14,.75,sx*.55,fy-.06,zp-.12,12,mat); m.rotation.z=Math.PI/2; cyl(root,.06,.06,.1,sx*.92,fy-.06,zp-.12,8,darkMat).rotation.z=Math.PI/2;
        shackle(root,sx*.55,.6,zr-.04); tailL(root,sx*1.2,deck-.12,zp-.02); }
      const d=box(root,1.7,.04,.3,0,fy-.28,zp-.12,mat); d.rotation.x=-.4; }
    // ---- torre soldada de cantos redondeados con cesto ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur);
    const th=M.th, hw=M.tw/2, hl=M.tl/2;
    turShape(tur,{hw,hl,th,e:.55,front:.22,bust:.12,taper:.84},mat);
    cupola(tur,hw*.42,th,-hl*.28,mat);                                                                         // jefe a la izquierda
    hatch(tur,-hw*.42,th-.02,-hl*.2,.5,.5,mat,true); periscope(tur,-hw*.42,th+.05,hl*.22,mat);
    periscope(tur,hw*.25,th+.04,hl*.4,mat);
    { const v=new THREE.Mesh(new THREE.SphereGeometry(.1,10,6,0,Math.PI*2,0,Math.PI/2),mat); v.position.set(0,th-.02,-hl*.05); tur.add(v); }
    { const pp=cyl(tur,.06,.06,.05,hw*.98,th*.45,-hl*.15,10,mat); pp.rotation.z=Math.PI/2; }                       // puerta de pistola
    liftEyes(tur,[[hw*.7,th-.02,hl*.35],[-hw*.7,th-.02,hl*.35],[0,th-.04,-hl*.9]]);
    mgMount(tur,-.1,th+.45,-hl*.72,{post:.42,cal:12.7,...MG_AA,seat:['commander','loader']});
    antenna(t,tur,-hw*.55,th*.6,-hl*.95);
    rbox(tur,1.2,.06,.3,0,th*.55,-hl-.12,darkMat,.02); { const b=rbox(tur,1.1,.22,.26,0,th*.7,-hl-.14,_cv,.08); }   // estiba atrás de la torre
    // mantelete M64 combinado (cañón, coaxial y mira)
    const gy=th*.46, G=gunMount(t,tur,0,gy,hl*.82,M.gl,M.gr,mat,{shield:false});
    { const r=cyl(G.gp,.22,.22,1.02,0,0,-.05,18,mat); r.rotation.z=Math.PI/2; }
    rbox(G.gp,1.02,.5,.16,0,0,.14,mat,.07); rbox(G.gp,.28,.26,.2,0,0,.26,mat,.06);
    { const c=cyl(G.gp,.022,.022,.2,-.3,-.02,.3,6,darkMat); c.rotation.x=Math.PI/2; } box(G.gp,.07,.07,.06,.3,.08,.24,darkMat);
    { const m=cyl(G.barrel,M.gr*1.3,M.gr*1.3,.08,0,0,M.gl+.06,10,darkMat); m.rotation.x=Math.PI/2; }
    finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zG-.3,glL:1.3});
  }

  // ================= M18 Hellcat =================
  function m18(t,M,mat,root,lkL,lkR){
    const I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.2, hb=.98, fy=1.0, sb=1.4, st=1.08;
    tbGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.34,wR:.33,WZ:[1.62,.84,.06,-.72,-1.5],SZ:2.28,SY:.82,SR:.29,IZ:-2.3,IY:.55,IR:.27,RZ:[1.22,.42,-.38,-1.18],RY:.92,RR:.08,shock:1,teeth:12});
    const zA=2.62, yA=.82, zG=1.42, gk=(deck-yA)/(zA-zG), zF=zA-(fy-yA)/gk;
    profMesh(root,[[zF,fy],[zr+.12,fy],[zr,fy-.1],[zr,.45],[zr+.3,.38],[2.15,.38],[2.66,.72],[zA,yA]],hb*2,0,mat);
    const hull=fixW(loft(root,[ringT(zF,sb,sb-.04,fy-.03,fy),ringT(zG,sb,st,fy-.03,deck),ringT(zr+.25,sb,st,fy-.03,deck),ringT(zr+.04,sb,st,fy-.03,deck-.12)],mat,true)); hull.userData.hullSide=1;
    const gA=Math.atan(gk), gp=(u,h=0)=>({y:fy+(deck-fy)*u+h*Math.cos(gA),z:zF-(zF-zG)*u+h*Math.sin(gA)});
    box(root,st*2,.035,.05,0,deck-.01,zG-.02,darkMat);
    { const p=gp(.5,.01), j=box(root,sb*2-.1,.03,.04,0,p.y,p.z,darkMat); j.rotation.x=-gA; }                                   // junta de las dos chapas del glacis
    for(const sx of [-1,1]){ const mg=box(root,tw+.06,.03,.5,sx*tx,fy-.04,zF+.15,mat); mg.rotation.x=.4;
      const rg=box(root,tw+.06,.03,.3,sx*tx,fy-.06,zr-.08,mat); rg.rotation.x=-.4; }
    // escotillas del conductor y del ayudante (con periscopios), faros con protector, ganchos
    for(const sx of [1,-1]){ const p=gp(.86,.02); const h=rbox(root,.6,.05,.5,sx*.48,p.y+.02,p.z,mat,.02); h.rotation.x=-gA*.5;
      periscope(root,sx*.48,deck+.08,zG-.15,mat); }
    for(const sx of [-1,1]){ const p=gp(.15,.04); root.userData.mat=mat; headlight(root,sx*1.05,p.y,p.z); shackle(root,sx*.5,.6,2.6); }
    // cubierta del motor: rejillas grandes, tapas, herramientas
    grille(root,0,deck+.01,-.95,1.7,.85,9,mat); grille(root,0,deck+.01,-1.95,1.7,.55,6,mat);
    for(const sx of [-1,1]){ rbox(root,.42,.05,.9,sx*.82,deck+.025,-.15,mat,.02); tools(root,sx*(st-.12),deck+.03,.7,mat); }
    // popa: chapa, escapes, ganchos, luces, eslabones de repuesto
    { const zp=zr+.03; for(const sx of [-1,1]){ cyl(root,.09,.09,.18,sx*.5,fy-.12,zp-.06,10,darkMat).rotation.x=Math.PI/2; shackle(root,sx*.6,.55,zr-.03); tailL(root,sx*1.15,deck-.12,zp-.02); }
      for(let i=0;i<5;i++) box(root,.42,.05,.14,-.3+(i%2)*.05,deck-.35-i*.1,zp-.03,darkMat); }
    // ---- torre abierta de chapas muy inclinadas ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur);
    const th=M.th, hw=M.tw/2, hl=M.tl/2;
    openTurret(tur,[[-hw*.46,hl],[hw*.46,hl],[hw,hl*.38],[hw*.94,-hl*.7],[-hw*.94,-hl*.7],[-hw,hl*.38]],th,.36,mat);
    cyl(tur,hw*.84,hw*.88,.08,0,-.02,0,22,darkMat);
    // parrilla de estiba trasera con bolsas y lona
    { const zb=-hl*.7-.28; for(const y of [.08,th*.55]) box(tur,M.tw*.82,.03,.03,0,y,zb-.24,darkMat);
      for(const sx of [-1,-.33,.33,1]){ box(tur,.03,th*.55,.03,sx*hw*.8,th*.3,zb-.24,darkMat); box(tur,.03,.03,.5,sx*hw*.8,th*.55,zb,darkMat); }
      box(tur,M.tw*.82,.02,.5,0,.06,zb,darkMat);
      for(const [x,w] of [[.45,.55],[-.2,.6],[-.75,.4]]){ const b=rbox(tur,w,.3,.42,x,.24,zb-.02,_bag,.1); b.rotation.y=x*.15; }
      const c=cyl(tur,.12,.12,1.6,0,.48,zb,10,_cv); c.rotation.z=Math.PI/2; }
    // .50 en el aro de atrás a la derecha
    { const mz=-hl*.58, mx=-hw*.62; const ri=new THREE.Mesh(new THREE.TorusGeometry(.32,.02,5,20),darkMat); ri.rotation.x=Math.PI/2; ri.position.set(mx,th+.06,mz); tur.add(ri);
      for(const a of [0,2.1,4.2]) box(tur,.03,.08,.03,mx+Math.cos(a)*.32,th+.02,mz+Math.sin(a)*.32,darkMat);
      mgMount(tur,mx,th+.36,mz,{post:.3,cal:12.7,...MG_AA,seat:['commander','loader']}); }
    antenna(t,tur,hw*.7,th*.6,-hl*.6);
    // escudo del 76 mm M1A1C con su collar y freno de boca doble
    const gy=th*.48, G=gunMount(t,tur,0,gy,hl*.9,M.gl,M.gr,mat,{shield:false});
    { const g=prismGeo([[-.5,-.12],[.5,-.12],[.36,.3],[-.36,.3]],.5,.15); const m=new THREE.Mesh(g,mat); m.position.set(0,-.26,0); m.castShadow=true; G.gp.add(m); }
    { const c=cyl(G.gp,.15,.17,.3,0,-.01,.42,12,mat); c.rotation.x=Math.PI/2; }
    { const s=cyl(G.barrel,M.gr*1.45,M.gr*1.45,.5,0,0,.55,10,darkMat); s.rotation.x=Math.PI/2; }
    mbrake(G,M,2);
    finish(t,M,I,tur,G,deck,{gy,drvZ:zG-.2,glL:1.2,open:1});
  }

  // ================= M26 Pershing =================
  function m26(t,M,mat,root,lkL,lkR){
    const I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.42, hb=1.1, fy=1.12, sw=1.3, fw=W/2-.02;
    tbGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.34,wR:.33,WZ:[1.98,1.22,.46,-.3,-1.06,-1.82],SZ:-2.72,SY:.7,SR:.32,IZ:2.78,IY:.64,IR:.3,RZ:[1.6,.84,.08,-.68,-1.44],RY:.96,RR:.09,comp:[2.36,.4,.16],teeth:13});
    const zA=3.0, yA=.88, zG=2.0, gk=(deck-yA)/(zA-zG), zF=zA-(fy-yA)/gk;
    profMesh(root,[[zF,fy],[zr+.12,fy],[zr,fy-.12],[zr,.48],[zr+.35,.4],[2.6,.4],[3.06,.78],[zA,yA]],hb*2,0,mat);
    const hull=fixW(loft(root,[ring(zF,sw,fy-.03,fy),ring(zG,sw,fy-.03,deck),ring(zr+.3,sw,fy-.03,deck),ring(zr+.04,sw,fy-.03,deck-.2)],mat,true)); hull.userData.hullSide=1;
    const gA=Math.atan(gk), gp=(u,h=0)=>({y:fy+(deck-fy)*u+h*Math.cos(gA),z:zF-(zF-zG)*u+h*Math.sin(gA)});
    box(root,sw*2,.035,.05,0,deck-.01,zG-.02,darkMat);
    // guardabarros anchos de punta a punta, bajan adelante y atrás, con cajones
    for(const sx of [-1,1]){ const x=sx*(sw+fw)/2, w=fw-sw+.02;
      box(root,w,.035,zF-zr-.4,x,fy,(zF+zr+.4)/2-.05,mat); const f=box(root,w,.035,.42,x,fy-.1,zF+.17,mat); f.rotation.x=.5;
      const r=box(root,w,.035,.32,x,fy-.08,zr+.27,mat); r.rotation.x=-.5; box(root,.03,.08,zF-zr-.4,sx*fw,fy-.03,(zF+zr+.4)/2-.05,mat);
      for(const z of [.62,-.2,-1.05,-1.9]) rbox(root,w-.08,.24,.66,x,fy+.135,z,mat,.03);                                          // cajones
      for(const z of [.62,-.2,-1.05,-1.9]) box(root,w-.12,.02,.04,x,fy+.26,z+.2,darkMat);
      root.userData.mat=mat; headlight(root,sx*(sw+.18),fy+.02,zF-.1); shackle(root,sx*.6,.66,3.05); }
    for(const sx of [1,-1]){ hatch(root,sx*.55,deck,zG-.38,.62,.55,mat); periscope(root,sx*.55,deck+.1,zG-.05,mat); }
    { const p=gp(.5,.02), r=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),mat); r.scale.z=.6; r.position.set(-.6,p.y,p.z); root.add(r);
      mgMount(root,-.6,p.y,p.z+.05,{ball:.11,mat,yaw:[-.42,.42],pitch:[-.2,.26],len:.42,seat:['mg1','codriver']}); }
    // cubierta del motor: rejillas, tapas de los ventiladores, tapas de combustible
    grille(root,0,deck+.01,-.75,1.9,.9,10,mat); grille(root,0,deck+.01,-1.9,1.9,.9,10,mat);
    for(const sx of [-1,1]){ cyl(root,.3,.32,.05,sx*.55,deck+.025,-1.32,18,mat); cyl(root,.07,.07,.04,sx*1.1,deck+.02,-.2,10,darkMat); tools(root,sx*(sw-.12),deck+.03,1.4,mat); }
    // popa: escapes con deflector, ganchos, luces, teléfono de la infantería
    { const zp=zr+.03; box(root,sw*2-.1,.4,.05,0,deck-.42,zp,mat);
      for(const sx of [-1,1]){ const e=cyl(root,.12,.12,.5,sx*.62,fy-.05,zp-.1,12,darkMat); e.rotation.z=Math.PI/2; shackle(root,sx*.62,.62,zr-.04); tailL(root,sx*1.15,deck-.15,zp-.02); }
      const d=box(root,1.8,.04,.34,0,fy-.25,zp-.14,mat); d.rotation.x=-.4; rbox(root,.18,.22,.1,-.95,deck-.5,zp-.05,_shGreenBox,.02); }
    // ---- torre fundida con cesto largo ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur);
    const th=M.th, hw=M.tw/2, hl=M.tl/2;
    turShape(tur,{hw,hl,th,e:.6,front:.2,bust:.25,bustW:.7,taper:.84},mat);
    cupola(tur,-hw*.45,th,-hl*.22,mat,6,.32);                                                                   // jefe a la derecha
    hatch(tur,hw*.42,th-.02,-hl*.12,.52,.5,mat,true); periscope(tur,hw*.42,th+.05,hl*.24,mat); periscope(tur,-hw*.2,th+.04,hl*.32,mat);
    { const v=new THREE.Mesh(new THREE.SphereGeometry(.11,10,6,0,Math.PI*2,0,Math.PI/2),mat); v.position.set(.05,th-.02,-hl*.6); tur.add(v); }
    { const pp=cyl(tur,.07,.07,.05,hw*.99,th*.45,-hl*.3,10,mat); pp.rotation.z=Math.PI/2; }
    liftEyes(tur,[[hw*.72,th-.02,hl*.3],[-hw*.72,th-.02,hl*.3],[0,th-.05,-hl-.18]]);
    mgMount(tur,-hw*.1,th+.44,-hl*.72,{post:.42,cal:12.7,...MG_AA,seat:['commander','loader']});
    antenna(t,tur,hw*.55,th*.62,-hl-.05);
    { const b=rbox(tur,1.3,.24,.28,0,th*.42,-hl-.32,_cv,.1); }                                                   // lona enrollada en el cesto
    // mantelete M67 ancho con la coaxial y la ventana de la mira
    const gy=th*.46, G=gunMount(t,tur,0,gy,hl*.84,M.gl,M.gr,mat,{shield:false});
    { const r=cyl(G.gp,.26,.26,1.2,0,0,-.06,18,mat); r.rotation.z=Math.PI/2; }
    rbox(G.gp,1.24,.62,.2,0,-.02,.15,mat,.09); rbox(G.gp,.36,.34,.24,0,0,.3,mat,.08);
    { const c=cyl(G.gp,.024,.024,.2,-.38,-.04,.36,6,darkMat); c.rotation.x=Math.PI/2; } box(G.gp,.1,.08,.06,.38,.1,.27,darkMat);
    G.bm.material=mat; { const s=cyl(G.barrel,M.gr*1.35,M.gr*1.4,.7,0,0,.55,10,mat); s.rotation.x=Math.PI/2; }
    mbrake(G,M,2,mat);
    finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zG-.35,glL:1.0});
  }

  // ================= M4A3E8 "Easy Eight" =================
  function e8(t,M,mat,root,lkL,lkR){
    const I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.02, hb=.74, sw=1.3, fy=1.02;
    hvss(root,lkL,lkR,mat,tx,tw,hb);
    profMesh(root,[[2.45,fy],[zr+.15,fy],[zr,fy-.12],[zr,.46],[zr+.35,.38],[2.2,.38],[2.6,.5]],hb*2,0,mat);
    // trompa fundida de una pieza (la "puntiaguda" de los últimos M4A3)
    const nz=2.55, ny=.7, nr=.38;
    { const n=new THREE.Mesh(half(nr,hb*2-.02),mat); n.position.set(0,ny,nz); n.scale.z=1.15; n.castShadow=true; root.add(n);
      const r=box(root,hb*2-.02,.12,.2,0,ny+nr-.06,nz+.05,mat);
      for(const sx of [-1,1]){ shackle(root,sx*.55,.48,nz+.36,.78); const b=cyl(root,.05,.05,.12,sx*.7,ny+.05,nz+nr*.95,8,darkMat); b.rotation.x=Math.PI/2; } }
    // casco soldado del M4A3: glacis de una pieza a 47° (43° del suelo)
    const zA=nz+.02, yA=ny+nr, zG=zA-(deck-yA)/Math.tan(43*Math.PI/180), zR=zr+.32, yE=deck-.22;
    const hull=fixW(loft(root,[ring(zA,sw-.06,fy-.02,yA),ring(zG,sw,fy-.02,deck),ring(zR,sw,fy-.02,deck),ring(zr+.02,sw,fy+.04,yE)],mat,true)); hull.userData.hullSide=1;
    const gA=Math.atan2(deck-yA,zA-zG), gp=(u,h=0)=>({y:yA+(deck-yA)*u+h*Math.cos(gA),z:zA-(zA-zG)*u+h*Math.sin(gA)});
    box(root,sw*2+.02,.04,.05,0,deck-.01,zG-.02,darkMat);
    // escotillas grandes con su joroba en el glacis, periscopios en las tapas, .30 en rótula
    for(const sx of [1,-1]){ const p=gp(.86,.06), c=rbox(root,.66,.2,.48,sx*.46,p.y+.02,p.z+.04,mat,.08); c.rotation.x=-gA*.4;
      hatch(root,sx*.46,deck,zG-.32,.62,.56,mat); periscope(root,sx*.46,deck+.1,zG-.18,mat); }
    { const p=gp(.5,.02), r=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),mat); r.scale.z=.6; r.position.set(-.48,p.y,p.z); root.add(r);
      mgMount(root,-.48,p.y,p.z+.05,{ball:.11,mat,yaw:[-.42,.42],pitch:[-.2,.26],len:.42,seat:['mg1','codriver']}); }
    for(const sx of [-1,1]){ const p=gp(.08,.05); root.userData.mat=mat; headlight(root,sx*.98,p.y,p.z); }
    { const p=gp(.1,.06), s=cyl(root,.07,.06,.12,.6,p.y,p.z,10,mat); s.rotation.x=Math.PI/2; }                                // sirena
    // faldones contra la arena colgados del borde del casco
    for(const sx of [-1,1]){ for(let i=0;i<4;i++){ const z=1.9-i*1.2, s=box(root,.03,.32,1.16,sx*(W/2+.0),fy-.1,z,mat); s.userData.stand=1; }
      box(root,.06,.04,4.9,sx*(W/2-.02),fy+.04,-.05,darkMat).userData.stand=1;
      box(root,W/2-sw+.02,.03,4.9,sx*(W/2+sw)/2,fy+.0,-.05,mat); }
    // cubierta del motor del M4A3: dos tapas grandes, rejilla atrás, tapas de combustible, herramientas
    { const zd=-.95; for(const sx of [-1,1]){ rbox(root,.92,.035,1.05,sx*.48,deck+.015,zd,mat,.015);
        for(const dz of [-.33,.33]) cyl(root,.035,.035,.16,sx*.06,deck+.03,zd+dz,8,darkMat).rotation.x=Math.PI/2;
        box(root,.14,.025,.04,sx*.75,deck+.035,zd-.45,darkMat); cyl(root,.07,.07,.04,sx*1.1,deck+.02,-.1,10,darkMat); tools(root,sx*(sw-.1),deck+.03,1.0,mat); }
      grille(root,0,deck+.005,zr+.6,1.7,.5,6,mat); }
    // popa: chapa inclinada, deflector del escape, filtros, ganchos, luces
    { const zp=zr+.02;
      for(const sx of [-1,1]){ const c=cyl(root,.16,.16,.4,sx*.62,fy-.12,zp-.05,14,mat); c.rotation.x=Math.PI/2.4; shackle(root,sx*.4,.5,zr-.02); tailL(root,sx*1.0,yE-.06,zp-.02); }
      const d=box(root,1.3,.04,.34,0,fy-.02,zp-.17,mat); d.rotation.x=-.5; box(root,1.0,.3,.03,0,yE-.25,zp,mat); }
    // ---- torre T23 con cesto ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur);
    const th=M.th, hw=M.tw/2, hl=M.tl/2;
    turShape(tur,{hw,hl,th,e:.6,front:.24,bust:.28,bustW:.72,taper:.82},mat);
    cupola(tur,-hw*.44,th,-hl*.2,mat,6,.3);                                                                     // cúpula de visión del jefe (der.)
    { const hx=hw*.42, hz=-hl*.08, h=new THREE.Mesh(new THREE.CylinderGeometry(.25,.27,.06,16),mat); h.scale.z=1.45; h.position.set(hx,th+.0,hz); tur.add(h);   // escotilla oval del cargador
      box(tur,.04,.04,.6,hx,th+.05,hz,darkMat); }
    periscope(tur,hw*.35,th+.02,hl*.3,mat); periscope(tur,-hw*.2,th+.02,hl*.36,mat);
    { const v=new THREE.Mesh(new THREE.SphereGeometry(.1,10,6,0,Math.PI*2,0,Math.PI/2),mat); v.position.set(hw*.05,th-.02,-hl*.6); tur.add(v); }
    { const pp=cyl(tur,.06,.06,.05,hw*.98,th*.45,-hl*.25,10,mat); pp.rotation.z=Math.PI/2; }
    liftEyes(tur,[[hw*.7,th-.02,hl*.3],[-hw*.7,th-.02,hl*.3]]);
    mgMount(tur,hw*.05,th+.42,-hl*.78,{post:.42,cal:12.7,...MG_AA,seat:['commander','loader']});
    antenna(t,tur,hw*.6,th*.55,-hl-.12);
    { const b=rbox(tur,1.2,.22,.26,0,th*.35,-hl-.3,_cv,.1); }                                                    // lona en el cesto
    // mantelete M62 con el rotor, la coaxial y la mira
    const gy=th*.46, G=gunMount(t,tur,0,gy,hl*.82,M.gl,M.gr,mat,{shield:false});
    { const r=cyl(G.gp,.24,.24,1.0,0,0,-.08,18,mat); r.rotation.z=Math.PI/2; }
    rbox(G.gp,.98,.56,.14,0,0,.1,mat,.08); rbox(G.gp,.32,.3,.24,0,0,.24,mat,.07);
    { const c=cyl(G.gp,.022,.022,.24,-.32,0,.3,6,darkMat); c.rotation.x=Math.PI/2; cyl(G.gp,.045,.045,.08,-.32,0,.2,8,mat).rotation.x=Math.PI/2; }
    box(G.gp,.07,.07,.08,.32,.12,.2,darkMat);
    { const b=cyl(G.barrel,M.gr*2.0,M.gr*2.0,.24,0,0,M.gl-.06,12,darkMat); b.rotation.x=Math.PI/2; const c=cyl(G.barrel,M.gr*1.25,M.gr*1.25,.1,0,0,M.gl-.24,10,darkMat); c.rotation.x=Math.PI/2; }
    finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zG-.3,glL:1.2});
  }

  // ================= casco del M10 / M36 =================
  function m10hull(t,M,mat,root,lkL,lkR,bolts){
    const I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.08, hb=.8, fy=1.02, sb=W/2-.03, st=.98;
    vvss(root,lkL,lkR,mat,tx,tw,hb);
    profMesh(root,[[2.45,fy],[zr+.15,fy],[zr,fy-.12],[zr,.46],[zr+.35,.38],[2.2,.38],[2.6,.5]],hb*2,0,mat);
    const nz=2.55, ny=.72, nr=.36;
    { const n=new THREE.Mesh(half(nr,hb*2-.04),mat); n.position.set(0,ny,nz); n.castShadow=true; root.add(n);
      for(const x of [-hb+.03,-.3,.3,hb-.03]){ const f=new THREE.Mesh(half(nr+.03,.06),mat); f.position.set(x,ny,nz); root.add(f); }
      for(const sx of [-1,1]) shackle(root,sx*.55,.5,nz+.3,.75); }
    // casco alto: glacis a 55°, costados inclinados 38°, popa que baja
    const zA=nz+.02, yA=ny+nr, zG=zA-(deck-yA)/Math.tan(35*Math.PI/180), zR=zr+.85, yE=deck-.32;
    const hull=fixW(loft(root,[ringT(zA,sb-.12,sb-.12,fy-.02,yA),ringT(zG,sb,st,fy-.02,deck),ringT(zR,sb,st,fy-.02,deck),ringT(zr+.02,sb,st+.05,fy-.02,yE)],mat,true)); hull.userData.hullSide=1;
    const gA=Math.atan2(deck-yA,zA-zG), gp=(u,h=0)=>({y:yA+(deck-yA)*u+h*Math.cos(gA),z:zA-(zA-zG)*u+h*Math.sin(gA)});
    box(root,st*2,.035,.05,0,deck-.01,zG-.02,darkMat); box(root,st*2,.035,.05,0,deck-.01,zR,darkMat);
    // escotillas del conductor y del ayudante sobre el glacis, periscopios, faros
    for(const sx of [1,-1]){ const p=gp(.84,.04), h=rbox(root,.56,.06,.5,sx*.45,p.y,p.z,mat,.02); h.rotation.x=-gA;
      periscope(root,sx*.45,deck+.08,zG-.12,mat); }
    for(const sx of [-1,1]){ const p=gp(.12,.05); root.userData.mat=mat; headlight(root,sx*1.0,p.y,p.z); }
    // bulones del blindaje adicional (M10) en el glacis y los costados
    if(bolts){ for(let r=0;r<3;r++) for(let c=0;c<6;c++){ const p=gp(.2+r*.25,.0), b=cyl(root,.04,.045,.05,-1.0+c*.4,p.y,p.z,8,mat); b.rotation.x=Math.PI/2-gA; }
      for(const sx of [-1,1]) for(let r=0;r<2;r++) for(let c=0;c<6;c++){ const y=fy+.18+r*.36, k=(y-fy)/(deck-fy), x=sb-(sb-st)*k, b=cyl(root,.04,.045,.05,sx*(x+.01),y,1.4-c*.55,8,mat); b.rotation.z=Math.PI/2-sx*Math.atan((sb-st)/(deck-fy)); } }
    // cubierta y popa: rejilla del motor, tapas, herramientas, filtros y ganchos
    grille(root,0,deck+.01,zR+.35,1.5,.6,7,mat);
    { const a=Math.atan2(deck-yE,zR-(zr+.02)); const g=box(root,1.5,.03,.75,0,(deck+yE)/2+.02,(zR+zr)/2,darkMat); g.rotation.x=-a; }
    for(const sx of [-1,1]){ tools(root,sx*(st-.12),deck+.03,.2,mat); cyl(root,.07,.07,.04,sx*.75,deck+.02,zR+.1,10,darkMat);
      shackle(root,sx*.4,.5,zr-.02); tailL(root,sx*.95,yE-.08,zr+.0); const c=cyl(root,.15,.15,.36,sx*.62,fy-.12,zr-.05,14,mat); c.rotation.x=Math.PI/2.4; }
    { const d=box(root,1.3,.04,.3,0,fy-.02,zr-.15,mat); d.rotation.x=-.5; }
    return {deck,zG};
  }
  function m10(t,M,mat,root,lkL,lkR){ const I=M.w2, {deck,zG}=m10hull(t,M,mat,root,lkL,lkR,true);
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur);
    const th=M.th, hw=M.tw/2, hl=M.tl/2;
    openTurret(tur,[[-hw*.66,hl*.62],[hw*.66,hl*.62],[hw,hl*.12],[hw*.94,-hl*.8],[-hw*.94,-hl*.8],[-hw,hl*.12]],th,.17,mat);
    const gy=th*.48, G=gunMount(t,tur,0,gy,hl-.08,M.gl,M.gr,mat,{shR:Math.max(.16,M.gr*3.4)});
    m10Turret(tur,G,M,I,mat);
    finish(t,M,I,tur,G,deck,{gy,drvZ:zG-.2,glL:1.3,open:1}); }
  function m36(t,M,mat,root,lkL,lkR){ const I=M.w2, {deck,zG}=m10hull(t,M,mat,root,lkL,lkR,false);
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur);
    const th=M.th, hw=M.tw/2, hl=M.tl/2, P=[];
    for(let i=0;i<14;i++){ const a=i/14*Math.PI*2, c=Math.cos(a), s=Math.sin(a); P.push([Math.sign(s)*Math.pow(Math.abs(s),.8)*hw,Math.sign(c)*Math.pow(Math.abs(c),.8)*hl*(c>0?1:.92)]); }
    openTurret(tur,P,th,.26,mat);
    cyl(tur,hw*.84,hw*.88,.08,0,-.02,0,22,darkMat);
    // contrapeso del cesto (caja blindada atrás, con la estiba encima)
    { const z=-hl*.92-.3; rbox(tur,M.tw*.72,th*.72,.62,0,th*.38,z,mat,.06); box(tur,M.tw*.6,.03,.4,0,th*.74+.01,z,darkMat);
      for(const sx of [-1,1]) for(let i=0;i<3;i++) cyl(tur,.035,.04,.04,sx*(M.tw*.36+.01),th*.2+i*.17,z+.15,8,mat).rotation.z=Math.PI/2;
      const b=rbox(tur,1.2,.22,.3,0,th*.74+.13,z,_cv,.09); }
    // .50 en el poste del fondo
    mgMount(tur,-hw*.45,th+.4,-hl*.7,{post:.4,cal:12.7,...MG_AA,seat:['commander','loader']});
    antenna(t,tur,hw*.55,th*.62,-hl*.7);
    // mantelete fundido del 90 mm, collar y freno de boca doble
    const gy=th*.48, G=gunMount(t,tur,0,gy,hl*.9,M.gl,M.gr,mat,{shield:false});
    { const g=new THREE.Mesh(new THREE.SphereGeometry(.46,16,10,0,Math.PI*2,0,Math.PI/2),mat); g.rotation.x=Math.PI/2; g.scale.set(1.25,.75,.5); g.position.z=.02; G.gp.add(g); }
    { const c=cyl(G.gp,.17,.19,.34,0,0,.36,12,mat); c.rotation.x=Math.PI/2; }
    { const s=cyl(G.barrel,M.gr*1.35,M.gr*1.4,.6,0,0,.6,10,darkMat); s.rotation.x=Math.PI/2; }
    mbrake(G,M,2);
    finish(t,M,I,tur,G,deck,{gy,drvZ:zG-.2,glL:1.3,open:1}); }

  // ---- Achilles (17 libras SP, 09/12/2026, pedido de Sebastián con "UK M10 Achilles (War Thunder)" de KojfDiscord de referencia): el M10
  //      británico rearmado con el 17 libras: tubo largo y fino con el contrapeso en bulbo detrás del freno de boca de una cámara, escudo del
  //      cañón con la cuña del M10 y una chapa de arriba más alta; lona sobre los contrapesos y la .50 en el fondo. ----
  function ach(t,M,mat,root,lkL,lkR){ m10(t,M,mat,root,lkL,lkR); const G={barrel:t.barrel,gp:t.gunPivot}, gl=M.gl, gr=M.gr;
    { const b=cyl(G.barrel,gr*2.0,gr*1.25,.42,0,0,gl-.38,12,darkMat); b.rotation.x=Math.PI/2; const c=cyl(G.barrel,gr*1.25,gr*2.0,.22,0,0,gl-.06,12,darkMat); c.rotation.x=Math.PI/2; }   // contrapeso en bulbo
    { const k=cyl(G.barrel,gr*1.9,gr*1.9,.2,0,0,gl+.18,10,darkMat); k.rotation.x=Math.PI/2; for(const sx of [-1,1]) box(G.barrel,.03,gr*2.6,.14,sx*gr*1.9,0,gl+.18,darkMat); }   // freno de boca
    { const s=cyl(G.barrel,gr*1.5,gr*1.6,.7,0,0,.7,10,darkMat); s.rotation.x=Math.PI/2; }
    box(G.gp,.62,.06,.3,0,.32,.3,mat);                                                                                         // chapa de arriba del escudo
    const tur=t.turret; if(tur) rbox(tur,M.tw*.7,.18,.4,0,M.th+.1,-M.tl/2-.05,_cv,.08); }
  window.U44={vvss,tbGear,turShape,cupola,liftEyes,antenna,mbrake,finish,headlight,periscope,hatch,grille,tools,shackle,tailL,ring,ringT,half};   // ayudas que usa alemanes44.js
  // ---- estrellas blancas proyectadas (o la insignia de la nación en las copias) ----
  let starTex=null;
  function starT(){ if(starTex) return starTex; const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'); x.fillStyle='#e9e6da';
    x.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?48:125; x.lineTo(128+Math.cos(a)*r,132+Math.sin(a)*r); } x.closePath(); x.fill();
    x.globalCompositeOperation='destination-out'; for(let i=0;i<260;i++){ x.globalAlpha=Math.random()*.6; x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*3,1+Math.random()*2); }
    starTex=new THREE.CanvasTexture(c); starTex.anisotropy=4; return starTex; }
  function insignias(t,M,root){ const I=M.w2, yank=!I.ins||I.ins==='us', tur=t.turret;
    const hull=root.children.find(o=>o.userData&&o.userData.hullSide); if(!hull) return;
    const P0=root.position.clone(), Q0=root.quaternion.clone(), S0=root.scale.clone(), par=root.parent; if(par) par.remove(root);
    root.position.set(0,0,0); root.quaternion.identity(); root.scale.set(1,1,1); const ty0=tur?tur.rotation.y:0; if(tur) tur.rotation.y=0;
    try{ root.updateMatrixWorld(true); const X=new THREE.Vector3(1,0,0), Y=new THREE.Vector3(0,1,0), deck=I.deck, fy=I.ref==='m26'?1.12:1.02;
      const zS={m24:.35,m18:.3,m26:-.4,e8:.55,m10h:.2,m36h:.2,ach:.2}[I.ref]||0, yS=(deck+fy)/2+.02, sz=Math.min(.62,(deck-fy)*.95);
      for(const sx of [-1,1]){
        if(yank) window.decalBT(root,[hull],starT(),new THREE.Vector3(sx*M.W/2,yS,zS),X.clone().multiplyScalar(sx),Y,sz,sz);
        else { const b=new THREE.Box3().setFromObject(hull); w2Insignia(root,I.ins,sx*(b.max.x+.01),yS,zS,sx>0?0:Math.PI,.8); } }
      const shell=tur&&tur.children.find(o=>o.userData&&o.userData.turShell);
      if(shell&&yank){ const tb=new THREE.Box3().setFromObject(shell), c=tb.getCenter(new THREE.Vector3()), s=tb.getSize(new THREE.Vector3());
        for(const sx of [-1,1]) window.decalBT(tur,[shell],starT(),new THREE.Vector3(c.x+sx*s.x/2,tb.min.y+s.y*.48,c.z-s.z*.12),X.clone().multiplyScalar(sx),Y,.44,.44); }
      else if(shell){ for(const sx of [-1,1]) w2Insignia(tur,I.ins,sx*(M.tw/2*.95+.01),M.th*.5,-M.tl*.12,sx>0?0:Math.PI,.6); }
    } finally { if(tur) tur.rotation.y=ty0; root.position.copy(P0); root.quaternion.copy(Q0); root.scale.copy(S0); if(par) par.add(root); root.updateMatrixWorld(true); } }
})();
