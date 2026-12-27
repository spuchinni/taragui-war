/* ---------- Guerra Fría, tanda nueva (09/12/2026, pedido de Sebastián: "metele" a los que faltaban de la lista; referencias de Sketchfab
   buscadas con la API desde su Chrome, solo para mirar; por código con las ayudas de usa44.js en window.U44):
   Leopard 1 "Leopard 1" de heska075 · Leopard 1A5 "Leopard 1A5 (War Thunder)" de KojfDiscord · Leopard 2A4 "Leopard 2A4" de 42manako ·
   Centurion "Centurion 5/1 RAAC" de Blueberry12 · Chieftain "Chieftain Mk3" de xto15 · M41 "M41 Walker Bulldog Tank" de jmch ·
   Scorpion "FV101 Scorpion Kastet (Armored Warfare)" de KojfDiscord · Sheridan "M551 Sheridan (War Thunder)" de KojfDiscord ·
   PT-76 "PT-76" de 42manako · M113 "M113" de arc4de · SK-105 "SK-105 Kürassier" de TheFalkonett (el Patagón con la torre del AMX-13 de
   referencia) · EE-9 "EE-9 Cascavel (modernization)" de 42manako · Ru 251 (casi no hay modelos: con fotos del prototipo de Rheinmetall).
   Envuelve buildW2 por M.w2.ref (los 'm' se reemplazan con setM antes de que brasil.js/latinoamerica.js copien). */
(()=>{
  const setM=(k,o,w)=>{ const V=VEH[k]; if(!V||!V.m) return; V.m=Object.assign({},V.m,o); V.m.w2=Object.assign({},V.m.w2,{ww1:undefined},w); V.m.ww1='w2'; };
  setM('leopard1',{L:7.09,W:3.25,H:2.62,tz:-.2,tw:2.7,th:.86,tl:3.35,gl:5.4,gr:.068},{deck:1.6,trW:.55,ref:'leo1',v:'a1'});
  setM('leo1v',{L:7.09,W:3.25,H:2.62,tz:-.2,tw:2.85,th:.9,tl:3.45,gl:5.4,gr:.068},{deck:1.6,trW:.55,ref:'leo1',v:'v'});
  setM('leo1a5',{L:7.09,W:3.37,H:2.76,tz:-.2,tw:2.95,th:.92,tl:3.7,gl:5.4,gr:.068},{deck:1.6,trW:.55,ref:'leo1',v:'a5'});
  setM('leo2a4',{L:7.72,W:3.7,H:2.79,tz:-.3,tw:3.4,th:.86,tl:4.6,gl:5.3,gr:.075},{deck:1.62,trW:.64,ref:'leo2'});
  setM('centurion',{L:7.6,W:3.39,H:3.0,tz:.15,tw:2.75,th:.86,tl:3.6,gl:5.3,gr:.068},{deck:1.75,trW:.6,ref:'cent'});
  setM('chieftain',{L:7.52,W:3.5,H:2.9,tz:-.15,tw:3.0,th:.82,tl:3.9,gl:6.2,gr:.075},{deck:1.6,trW:.6,ref:'chief'});
  setM('m41u',{L:5.82,W:3.2,H:2.45,tz:.3,tw:2.25,th:.66,tl:2.5,gl:4.3,gr:.058},{deck:1.55,trW:.53,ref:'m41'});
  setM('scorpion',{L:4.9,W:2.2,H:2.1,tz:-.55,tw:1.8,th:.56,tl:2.0,gl:2.2,gr:.055},{deck:1.38,trW:.43,ref:'scorp'});
  setM('sheridan',{L:6.3,W:2.82,H:2.95,tz:-.1,tw:2.3,th:.7,tl:2.9,gl:2.3,gr:.1},{deck:1.55,trW:.46,ref:'sher551'});
  setM('pt76',{L:6.91,W:3.15,H:2.33,tz:.75,tw:2.15,th:.6,tl:2.35,gl:3.5,gr:.045},{deck:1.62,trW:.36,ref:'pt76'});
  setM('m113',{L:4.86,W:2.69,H:2.5,tz:.55,tw:.9,th:.5,tl:1.0,gl:1.4,gr:.035},{deck:1.85,trW:.38,ref:'m113'});
  setM('sk105',{L:5.58,W:2.5,H:2.5,tz:-.4,tw:1.85,th:.42,tl:3.2,gl:3.75,gr:.065},{deck:1.35,trW:.38,ref:'sk',pat:0});
  setM('patagon',{L:5.58,W:2.5,H:2.55,tz:-.35,tw:1.85,th:.42,tl:3.3,gl:3.85,gr:.065},{deck:1.35,trW:.38,ref:'sk',pat:1});
  setM('ee9',{L:5.2,W:2.64,H:2.68,tz:-.3,tw:1.95,th:.62,tl:2.1,gl:3.2,gr:.055},{deck:1.62,trW:.42,ref:'ee9'});
  setM('ru251',{L:6.3,W:3.0,H:2.2,tz:-.1,tw:2.3,th:.68,tl:2.9,gl:3.9,gr:.055},{deck:1.45,trW:.5,ref:'ru251'});

  const REFS={leo1,leo2,cent:centur,chief,m41,scorp,sher551,pt76,m113,sk,ee9,ru251,m88,bpz2,vt55};
  const _b=buildW2;
  buildW2=function(t,M,mat,root,lkL,lkR){ const f=M&&M.w2&&REFS[M.w2.ref]; if(!f||!window.U44) return _b.apply(this,arguments);
    if(typeof shTurMG!=='undefined') shTurMG.t=t; return f(t,M,mat,root,lkL,lkR); };

  const U=()=>window.U44, loft=(...a)=>window.loftBT(...a), fixW=m=>window.fixWindingBT(m);
  const _rub=new THREE.MeshLambertMaterial({color:0x1c1c1a}), _steel=new THREE.MeshLambertMaterial({color:0x3a3a36}), _cv=new THREE.MeshLambertMaterial({color:0x5f5a40}),
    _wd=new THREE.MeshLambertMaterial({color:0x6b5236}), lens=new THREE.MeshStandardMaterial({color:0x7fa0b0,roughness:.1,metalness:.7,emissive:0x0a1418});
  const RT=(z,hb,ht,y0,y1)=>[[-hb,y0,z],[hb,y0,z],[ht,y1,z],[-ht,y1,z]];
  const rx=(m,a)=>{ m.rotation.x=a; return m; }, rz=(m,a)=>{ m.rotation.z=a; return m; };
  const st=m=>{ m.userData.stand=1; return m; };
  const bolt=(p,x,y,z,ax,r=.028)=>{ const b=cyl(p,r,r*1.1,.03,x,y,z,6,_steel); if(ax==='x') b.rotation.z=Math.PI/2; else if(ax==='z') b.rotation.x=Math.PI/2; return b; };
  function tube(p,a,b,r,mat){ const A=new THREE.Vector3(...a), B=new THREE.Vector3(...b), d=B.clone().sub(A), c=cyl(p,r,r,d.length(),0,0,0,6,mat||darkMat);
    c.position.copy(A).add(B).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()); return c; }
  function epis(p,x,y,z,a,mat){ const g=rbox(p,.16,.1,.1,x,y,z,mat,.02); g.rotation.y=a; box(g,.12,.04,.015,0,.005,.05,lens); return g; }
  function smokeRow(p,x,y,z,a,n,sx,mat){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=a; p.add(g); box(g,.12,.22,.16*n,0,0,0,mat);
    for(let i=0;i<n;i++){ const c=cyl(g,.042,.045,.26,sx*.05,.04,-.08*n+.08+i*.16,8,darkMat); c.rotation.z=sx*1.05; } return g; }
  function basket(tur,z0,depth,y0,y1,bw,dense){ const zb=z0-depth;
    for(const sx of [-1,1]){ tube(tur,[sx*bw,y0,z0],[sx*bw,y0,zb],.022); tube(tur,[sx*bw,y1,z0],[sx*bw,y1,zb],.022); tube(tur,[sx*bw,y0,zb],[sx*bw,y1,zb],.022); }
    tube(tur,[-bw,y0,zb],[bw,y0,zb],.022); tube(tur,[-bw,y1,zb],[bw,y1,zb],.022); box(tur,bw*2,.02,depth,0,y0,(z0+zb)/2,darkMat);
    if(dense) for(let i=1;i<dense;i++) tube(tur,[-bw+i*2*bw/dense,y0,zb],[-bw+i*2*bw/dense,y1,zb],.011);
    rbox(tur,bw*1.1,(y1-y0)*.7,depth*.7,-bw*.25,y0+(y1-y0)*.38,(z0+zb)/2,_cv,.08); }
  // tren con barras de torsión: ruedas dobles de disco con banda de goma (como gfria44.js)
  function gear(root,lkL,lkR,mat,o){ const {tx,tw,hb,wy,wR,WZ,SZ,SY,SR,IZ,IY,IR,RZ=[],RY=0,RR=.1}=o, fr=SZ>IZ;
    const F=fr?[SZ,SY,SR]:[IZ,IY,IR], B=fr?[IZ,IY,IR]:[SZ,SY,SR];
    const prof=[[F[0],F[1]+F[2]+.04]]; if(RZ.length) RZ.forEach(z=>prof.push([z,RY+RR+.04])); else WZ.forEach(z=>prof.push([z,wy+wR+.04]));
    prof.push([B[0],B[1]+B[2]+.04],[B[0]-B[2]-.04,B[1]],[B[0]+.12,B[1]-B[2]-.02],[WZ[WZ.length-1],0],[WZ[0],0],[F[0]-.12,F[1]-F[2]-.03],[F[0]+F[2]+.04,F[1]]);
    prof.sort?0:0; if(!fr) prof.reverse(), prof.reverse();
    for(const s of [-1,1]){ const x=s*tx; trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.065);
      for(let k=0;k<24;k++){ const z=WZ[WZ.length-1]-.3+k*(WZ[0]-WZ[WZ.length-1]+.6)/23; box(root,.06,.06,.06,x,.09,z,darkMat); }
      for(const z of WZ){ const w=dWheel(root,x,wy,z,wR*.82,mat,{rim:.8,holes:o.holes||0});
        if(o.single){ cyl(w,wR,wR,tw*.7,0,0,0,22,_rub); cyl(w,wR*.84,wR*.84,tw*.72,0,0,0,22,mat); if(o.holes2) for(let k=0;k<o.holes2;k++){ const a=k/o.holes2*Math.PI*2, h=new THREE.Mesh(new THREE.CircleGeometry(wR*.17,10),darkMat); h.position.set(s*(tw*.36+.01),Math.sin(a)*wR*.5,Math.cos(a)*wR*.5); h.rotation.y=s*Math.PI/2; w.add(h); } }
        else for(const dx of [-tw*.27,tw*.27]){ cyl(w,wR,wR,tw*.3,0,dx,0,22,_rub); cyl(w,wR*.82,wR*.82,tw*.31,0,dx,0,22,mat); }
        cyl(w,wR*.22,wR*.22,tw+.02,0,0,0,10,mat);
        if(!o.noArm){ const a=box(root,.1,.1,.5,s*(hb+.06),wy+.13,z+(fr?.2:-.2),mat); a.rotation.x=fr?-.42:.42; } }
      for(const z of RZ){ const r=dWheel(root,x,RY,z,RR,mat,{rim:.7}); cyl(r,RR,RR,tw*.7,0,0,0,12,_rub); box(root,.1,.1,.08,s*(hb+.08),RY,z,darkMat); }
      sprocketT(root,x,SY,SZ,SR,o.teeth||12,mat); rz(cyl(root,.17,.21,.2,s*(hb+.08),SY,SZ,12,mat),Math.PI/2);
      { const w=dWheel(root,x,IY,IZ,IR*.85,mat,{rim:.8,holes:6}); for(const dx of [-tw*.27,tw*.27]) cyl(w,IR,IR,tw*.3,0,dx,0,18,_rub); cyl(w,IR*.3,IR*.3,tw,0,0,0,10,mat); } } }
  // Horstmann: bogies de 2 ruedas con el resorte horizontal (Centurion, Chieftain)
  function horst(root,lkL,lkR,mat,o){ const {tx,tw,hb,wR,BZ,SZ,SY,SR,IZ,IY,IR,RZ,RY,RR}=o, wy=wR+.02, WZ=[]; BZ.forEach(z=>WZ.push(z+.42,z-.42));
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy,wR,WZ,SZ,SY,SR,IZ,IY,IR,RZ,RY,RR,noArm:1,teeth:o.teeth});
    for(const s of [-1,1]) for(const z of BZ){ const x=s*(hb+.12); rbox(root,.16,.26,1.0,x,wy+.22,z,mat,.04); rz(cyl(root,.1,.1,.75,x,wy+.36,z,10,darkMat),0).rotation.x=Math.PI/2;
      for(const dz of [-.42,.42]){ const a=box(root,.08,.08,.4,x,wy+.08,z+dz*.55,mat); a.rotation.x=dz>0?-.5:.5; } } }
  const insig=(p,I,x,y,z,ry,sc)=>{ if(!I.ins) return null; const g=w2Insignia(p,I.ins,x,y,z,ry,sc); if(g) st(g); return g; };
  function hullBox(root,mat,o){ // casco: secciones de adelante hacia atrás [z, ancho abajo, ancho arriba, y abajo, y arriba]
    const m=fixW(loft(root,o.secs.map(s=>RT(s[0],s[1],s[2],s[3],s[4])),mat,true)); m.userData.hullSide=1; return m; }

  // =================================== Leopard 1 / 1V / 1A5 ===================================
  function leo1(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, v=I.v, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.04, hb=tx-tw/2-.05, fy=1.05, sw=W/2-.02;
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.37,wR:.355,WZ:[2.4,1.62,.84,.06,-.72,-1.5,-2.28],SZ:-3.0,SY:.72,SR:.33,IZ:2.98,IY:.6,IR:.3,RZ:[2.02,.45,-1.1,-2.5],RY:.95,RR:.09,teeth:12});
    profMesh(root,[[3.05,fy-.03],[zr+.1,fy-.03],[zr,fy-.18],[zr,.48],[zr+.3,.42],[2.6,.42],[3.45,.84]],hb*2,0,mat);
    // casco: trompa en cuña (glacis bajo y alto), costados con el borde que se cierra, techo, popa
    hullBox(root,mat,{secs:[[zf-.02,sw-.3,sw-.32,.84,.95],[zf-.55,sw,sw-.1,fy-.06,deck-.05],[zf-1.75,sw,sw-.12,fy-.06,deck],[zr+.2,sw,sw-.12,fy-.06,deck],[zr+.02,sw-.04,sw-.16,fy,deck-.15]]});
    for(const sx of [-1,1]){ st(box(root,.035,.36,L-1.3,sx*(sw+.01),fy-.12,-.35,new THREE.MeshLambertMaterial({color:0x2c2c2a}))); for(let k=0;k<7;k++) box(root,.05,.05,.05,sx*(sw+.03),fy-.03,1.95-k*.7,darkMat);   // faldón de goma
      H.headlight(root,sx*(sw-.35),deck-.15,zf-.78); H.shackle(root,sx*.75,.72,zf-.02,.85); H.tailL(root,sx*(sw-.2),deck-.15,zr-.01);
      const ex=rbox(root,.16,.36,1.1,sx*(sw+.03),deck-.38,zr+1.0,darkMat,.04); for(let i=0;i<6;i++) box(root,.02,.28,.04,sx*(sw+.12),deck-.38,zr+.6+i*.16,_steel); }   // escapes a los costados
    { const p=V3(.6,deck+.02,zf-1.4); cyl(root,.3,.32,.06,p.x,p.y,p.z,14,mat); for(const a of [-.4,0,.4]) epis(root,p.x+Math.sin(a)*.36,p.y+.05,p.z+Math.cos(a)*.34,a,mat); }
    H.grille(root,0,deck+.01,zr+.95,2.1,1.3,12,mat); H.grille(root,0,deck+.01,zr+2.35,2.1,.9,8,mat); H.tools(root,1.1,deck+.03,.2,mat); H.tools(root,-1.1,deck+.03,.2,mat);
    rbox(root,1.6,.3,.25,0,deck-.25,zr-.08,mat,.04);
    // torre fundida (1A1) con placas abulonadas (1V) o el frente en cuña de chapa espaciada del 1A5
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    H.turShape(tur,{hw,hl,th,e:.7,front:.12,bust:.35,taper:.82},mat);
    if(v==='a1') for(const sx of [-1,1]){ const e=new THREE.Mesh(new THREE.SphereGeometry(.15,12,8),mat); e.scale.set(.55,1,1); e.position.set(sx*hw*.93,th*.55,hl*.3); tur.add(e); cyl(tur,.08,.08,.02,sx*(hw*.97),th*.55,hl*.3,10,lens).rotation.z=Math.PI/2; }
    if(v!=='a1'){ // chapas espaciadas: frente y costados (1V en el molde, 1A5 en cuña)
      const a5=v==='a5';
      for(const sx of [-1,1]){ const pl=rbox(tur,.1,th*.8,hl*1.2,sx*(hw*.92+.05),th*.48,a5?hl*.12:hl*.2,mat,.02); pl.rotation.y=sx*(a5?-.05:.1); st(pl);
        for(let i=0;i<4;i++) for(const dy of [-.22,.2]) bolt(tur,sx*(hw*.92+.11),th*.48+dy,hl*.2-hl*.5+i*hl*.33,'x',.026); }
      for(const sx of [-1,1]){ const f=rbox(tur,hw*.62,th*.78,.12,sx*hw*.52,th*.48,hl*(a5?1.02:.93),mat,.02); f.rotation.y=sx*(a5?.55:.3); f.rotation.x=a5?-.25:-.12; st(f); } }
    const gy=th*.42, G=gunMount(t,tur,0,gy,hl*(v==='a5'?1.0:.95),M.gl,M.gr,mat,{shield:false});
    rbox(G.gp,.82,.58,.36,0,0,.04,mat,.05); if(v==='a5'){ const w=rbox(G.gp,.9,.66,.28,0,0,.32,mat,.03); w.rotation.x=-.2; }
    rx(cyl(G.gp,.022,.022,.2,.3,-.04,.3,6,darkMat),Math.PI/2);
    for(const [a,b] of [[.25,M.gl*.55-.35],[M.gl*.55+.35,M.gl-.05]]){ rx(cyl(G.barrel,M.gr*1.32,M.gr*1.32,b-a,0,0,(a+b)/2+.1,12,mat),Math.PI/2);
      for(let z=a+.3;z<b;z+=.45) rx(cyl(G.barrel,M.gr*1.45,M.gr*1.45,.035,0,0,z+.1,12,darkMat),Math.PI/2); }
    rx(cyl(G.barrel,M.gr*1.75,M.gr*1.75,.6,0,0,M.gl*.55+.1,14,darkMat),Math.PI/2);
    // cúpula con TRP-2A, escotilla del cargador con la MG3, mira del apuntador, EMES 18 del 1A5
    { const cx=-hw*.4, cz=-hl*.15; H.cupola(tur,cx,th-.03,cz,mat,8,.33); rbox(tur,.2,.32,.2,cx,th+.38,cz+.12,darkMat,.03); }
    { const lx=hw*.42, lz=-hl*.1; cyl(tur,.32,.34,.07,lx,th-.02,lz,16,mat); mgMount(tur,lx,th+.4,lz+.2,{post:.3,...MG_AA,seat:['loader','commander']}); }
    if(v==='a5'){ const e=rbox(tur,.55,.42,.6,-hw*.45,th+.2,hl*.55,mat,.05); box(e,.4,.25,.02,0,.03,.31,lens); box(e,.04,.3,.5,.29,0,0,darkMat); }
    else { const s=rbox(tur,.3,.2,.34,-hw*.25,th+.08,hl*.55,mat,.04); box(s,.2,.1,.02,0,0,.18,lens); }
    for(const sx of [-1,1]) smokeRow(tur,sx*(hw*.9+.05),th*.55,-hl*.45,sx*.25,4,sx,mat);
    basket(tur,-hl*.92,.55,th*.15,th*.8,hw*.75,6);
    H.liftEyes(tur,[[hw*.7,th*.9,hl*.3],[-hw*.7,th*.9,hl*.3],[hw*.6,th*.9,-hl*.7],[-hw*.6,th*.9,-hl*.7]]);
    H.antenna(t,tur,hw*.55,th*.9,-hl*.75,2.4); cyl(tur,.01,.01,2.0,-hw*.55,th*.9+1.0,-hl*.75,4,darkMat);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zf-1.5,glL:1.4}); t.topH=deck+th+.55; }

  // =================================== Leopard 2A4 ===================================
  function leo2(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.04, hb=tx-tw/2-.05, fy=1.1, sw=W/2-.02;
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.38,wR:.35,WZ:[2.62,1.84,1.06,.28,-.5,-1.28,-2.06],SZ:-3.25,SY:.78,SR:.34,IZ:3.25,IY:.6,IR:.3,RZ:[2.25,.7,-.9,-2.45],RY:.98,RR:.09});
    profMesh(root,[[3.4,fy-.03],[zr+.1,fy-.03],[zr,fy-.18],[zr,.5],[zr+.3,.42],[2.9,.42],[3.75,.95]],hb*2,0,mat);
    hullBox(root,mat,{secs:[[zf-.02,sw-.3,sw-.32,.95,1.08],[zf-.4,sw,sw,fy-.04,deck-.2],[zf-1.7,sw,sw,fy-.04,deck],[zr+.15,sw,sw,fy-.04,deck],[zr+.02,sw,sw-.05,fy,deck-.08]]});
    // faldones con las placas gruesas adelante y la cola de bocas
    for(const sx of [-1,1]){ const x=sx*(sw+.05); for(let i=0;i<3;i++) st(rbox(root,.14,.62,.72,x,fy-.18,zf-.75-i*.74,mat,.02));
      for(let i=0;i<5;i++) st(rbox(root,.04,.52,.95,x-sx*.04,fy-.14,zf-3.1-i*.98,mat,.01));
      H.headlight(root,sx*(sw-.4),deck-.12,zf-.42); H.shackle(root,sx*.8,.72,zf-.02,.85); H.tailL(root,sx*(sw-.2),deck-.1,zr-.01); }
    { const p=V3(-.65,deck+.02,zf-1.15); cyl(root,.3,.32,.06,p.x,p.y,p.z,14,mat); for(const a of [-.4,0,.4]) epis(root,p.x+Math.sin(a)*.36,p.y+.05,p.z+Math.cos(a)*.34,a,mat); }
    H.grille(root,0,deck+.01,zr+1.05,2.6,1.5,14,mat); H.grille(root,0,deck+.01,zr+2.6,2.6,.9,9,mat);
    for(const sx of [-1,1]){ const g=box(root,1.2,.55,.06,sx*.75,deck-.4,zr-.02,darkMat); for(let i=0;i<5;i++) box(root,1.1,.03,.05,sx*.75,deck-.6+i*.1,zr-.05,mat); }   // rejillas de salida atrás
    // torre de caras verticales con el frente en punta baja
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const plan=[[-hw*.97,-hl],[hw*.97,-hl],[hw,-hl*.7],[hw,hl*.62],[hw*.82,hl],[-hw*.82,hl],[-hw,hl*.62],[-hw,-hl*.7]];
    const tr=(y,k,dz=0)=>plan.map(([x,z])=>[x*k,y,z*k+dz]);
    fixW(loft(tur,[tr(0,.98,0),tr(th*.1,1,0),tr(th,.97,-.04)],mat,true)).userData.turShell=1; cyl(tur,hw*.7,hw*.74,.07,0,-.02,0,22,darkMat);
    for(const sx of [-1,1]) for(const y of [th*.3,th*.7]) box(tur,.02,.025,hl*1.5,sx*(hw+.005),y,-hl*.15,darkMat);         // juntas de la chapa lateral
    const gy=th*.45, G=gunMount(t,tur,0,gy,hl*.98,M.gl,M.gr,mat,{shield:false});
    rbox(G.gp,.8,.62,.25,0,0,-.02,mat,.03); rbox(tur,.85,.7,.08,0,gy,hl*1.0,darkMat,.02);
    for(const [a,b] of [[.2,M.gl*.5-.32],[M.gl*.5+.32,M.gl-.02]]){ rx(cyl(G.barrel,M.gr*1.34,M.gr*1.34,b-a,0,0,(a+b)/2+.1,12,mat),Math.PI/2); for(let z=a+.3;z<b;z+=.5) rx(cyl(G.barrel,M.gr*1.46,M.gr*1.46,.035,0,0,z+.1,12,darkMat),Math.PI/2); }
    rx(cyl(G.barrel,M.gr*1.75,M.gr*1.75,.55,0,0,M.gl*.5+.1,14,darkMat),Math.PI/2);
    rx(cyl(G.gp,.022,.022,.2,-.35,-.05,.15,6,darkMat),Math.PI/2);
    { const e=rbox(tur,.62,.5,.55,-hw*.55,th+.22,hl*.68,mat,.04); box(e,.45,.32,.02,0,.03,.28,lens); }                                          // EMES 15
    { const cx=-hw*.45, cz=-hl*.05; H.cupola(tur,cx,th-.02,cz,mat,8,.3); }
    { const pz=-hl*.05, px=hw*.4; cyl(tur,.18,.2,.36,px,th+.18,pz+.5,12,mat); const hd=rbox(tur,.32,.3,.32,px,th+.5,pz+.5,mat,.05); box(hd,.22,.12,.02,0,0,.17,lens); }   // PERI R17
    { const lx=hw*.5, lz=-hl*.4; cyl(tur,.32,.34,.07,lx,th-.02,lz,16,mat); mgMount(tur,lx,th+.38,lz+.1,{post:.3,...MG_AA,seat:['loader','commander']}); }
    for(const sx of [-1,1]) for(let i=0;i<8;i++){ const c=cyl(tur,.04,.045,.24,sx*(hw+.04),th*.55,-hl*.3-i*.1,8,darkMat); c.rotation.z=sx*1.0; }
    for(const sx of [-1,1]) st(rbox(tur,.5,th*.75,1.1,sx*(hw-.2),th*.45,-hl-.38,mat,.03));                                                      // cajones del bustle
    H.liftEyes(tur,[[hw*.7,th,hl*.4],[-hw*.7,th,hl*.4],[hw*.6,th,-hl*.8],[-hw*.6,th,-hl*.8]]);
    H.antenna(t,tur,hw*.6,th,-hl*.85,2.4); cyl(tur,.01,.01,2.0,-hw*.7,th+1.0,-hl*.85,4,darkMat);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zf-1.2,glL:1.3}); t.topH=deck+th+.6; }

  // =================================== Centurion y Chieftain (Horstmann) ===================================
  function centur(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.06, hb=tx-tw/2-.05, fy=1.1, sw=W/2-.03;
    horst(root,lkL,lkR,mat,{tx,tw,hb,wR:.33,BZ:[2.0,.2,-1.6],SZ:-3.25,SY:.9,SR:.36,IZ:3.25,IY:.82,IR:.35,RZ:[2.4,1.3,.2,-.9,-2.0],RY:1.08,RR:.1});
    profMesh(root,[[3.1,fy-.03],[zr+.1,fy-.03],[zr,fy-.2],[zr,.5],[zr+.3,.44],[2.7,.44],[3.5,.95]],hb*2,0,mat);
    hullBox(root,mat,{secs:[[zf-.25,hb-.05,hb-.1,.92,1.05],[zf-1.0,hb,hb-.05,fy-.05,deck],[zr+.2,hb,hb-.05,fy-.05,deck],[zr+.02,hb-.05,hb-.1,fy,deck-.15]]});
    // guardabarros anchos con los cajones y los faldones (bazooka plates) que tapan media rueda
    for(const sx of [-1,1]){ const xc=sx*(sw-(sw-hb)/2); st(box(root,sw-hb+.06,.04,L-.4,xc,fy+.02,-.1,mat));
      for(const [z,l] of [[1.7,1.3],[.2,1.3],[-1.3,1.3],[-2.6,1.0]]){ const b=rbox(root,sw-hb-.05,.42,l,xc,fy+.25,z,mat,.03); box(b,.02,.3,l-.1,sx*(sw-hb)/2-sx*.02,0,0,darkMat); }
      for(let i=0;i<5;i++) st(rbox(root,.04,.62,1.3,sx*(sw+.02),fy-.3,2.2-i*1.32,mat,.01));
      H.headlight(root,sx*(hb-.3),fy+.05,zf-.35); H.shackle(root,sx*.6,.7,zf-.25,.85); H.tailL(root,sx*(hb-.2),deck-.1,zr-.01); }
    { const p=V3(-.5,deck+.02,zf-1.25); cyl(root,.3,.32,.06,p.x,p.y,p.z,14,mat); epis(root,p.x,p.y+.06,p.z+.33,0,mat); }
    H.grille(root,0,deck+.01,zr+.9,1.8,1.3,12,mat); H.grille(root,0,deck+.01,zr+2.4,1.8,.9,8,mat);
    { const ex=rbox(root,.9,.4,.3,0,deck-.3,zr-.15,darkMat,.04); }                                                                              // silenciador atrás
    // torre fundida redondeada con el bustle largo y los cajones alrededor
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    H.turShape(tur,{hw:hw*.84,hl,th,e:.66,front:.2,bust:.4,taper:.78},mat);
    for(const sx of [-1,1]) for(const [z,l] of [[hl*.15,.9],[-hl*.35,.9]]){ const b=rbox(tur,.32,th*.6,l,sx*(hw*.84+.12),th*.45,z,mat,.03); st(b); }
    rbox(tur,hw*1.5,th*.55,.4,0,th*.42,-hl-.25,mat,.04);
    const gy=th*.4, G=gunMount(t,tur,0,gy,hl*.95,M.gl,M.gr,mat,{shield:false});
    { const m=rbox(G.gp,.7,.6,.4,0,0,0,mat,.12); const c=new THREE.Mesh(new THREE.SphereGeometry(.34,14,10,0,Math.PI*2,0,Math.PI/2),mat); c.rotation.x=Math.PI/2; c.position.z=.18; G.gp.add(c); }
    rx(cyl(G.barrel,M.gr*1.75,M.gr*1.75,.62,0,0,M.gl*.6,14,darkMat),Math.PI/2);
    rx(cyl(G.gp,.022,.022,.2,.3,-.04,.25,6,darkMat),Math.PI/2);
    { const cx=-hw*.35, cz=-hl*.1; H.cupola(tur,cx,th-.04,cz,mat,8,.34); mgMount(tur,cx,th+.42,cz+.25,{post:.28,cal:7.62,...MG_AA,seat:['commander']}); }
    { const lx=hw*.35, lz=-hl*.1; cyl(tur,.3,.32,.07,lx,th-.03,lz,16,mat); }
    for(const sx of [-1,1]) smokeRow(tur,sx*(hw*.7),th*.6,hl*.55,sx*.4,3,sx,mat);
    H.antenna(t,tur,hw*.5,th*.8,-hl*.7,2.4);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zf-1.3,glL:1.2}); t.topH=deck+th+.5; }
  function chief(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.06, hb=tx-tw/2-.05, fy=1.0, sw=W/2-.03;
    horst(root,lkL,lkR,mat,{tx,tw,hb,wR:.33,BZ:[1.95,.1,-1.75],SZ:-3.2,SY:.85,SR:.35,IZ:3.25,IY:.72,IR:.34,RZ:[2.3,.9,-.5,-1.9],RY:1.05,RR:.1});
    profMesh(root,[[3.0,fy-.03],[zr+.1,fy-.03],[zr,fy-.2],[zr,.5],[zr+.3,.44],[2.6,.44],[3.55,.85]],hb*2,0,mat);
    // glacis muy acostado de punta a punta, conductor casi acostado
    hullBox(root,mat,{secs:[[zf-.02,hb-.08,hb-.12,.85,.92],[zf-2.1,sw-.04,sw-.08,fy-.05,deck],[zr+.2,sw-.04,sw-.08,fy-.05,deck],[zr+.02,sw-.08,sw-.12,fy,deck-.18]]});
    for(const sx of [-1,1]){ for(let i=0;i<5;i++) st(rbox(root,.05,.56,1.25,sx*(sw+.02),fy-.22,2.1-i*1.28,mat,.01));
      H.headlight(root,sx*(hb-.35),.95,zf-.3); H.shackle(root,sx*.6,.7,zf-.05,.85); H.tailL(root,sx*(sw-.2),deck-.1,zr-.01);
      for(const [z,l] of [[-.6,1.3],[-2.1,1.1]]) rbox(root,.34,.4,l,sx*(sw-.22),deck+.2,z,mat,.03); }
    { const gz=zf-2.0; cyl(root,.28,.3,.06,0,deck+.03,gz+.2,14,mat); epis(root,0,deck+.08,gz+.5,0,mat); }
    H.grille(root,0,deck+.01,zr+1.0,1.6,1.4,12,mat); { const n=rbox(root,1.9,.55,.5,0,deck+.05,zr+.25,mat,.05); }
    // torre muy inclinada sin mantelete: el cañón sale de la cara
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    { const plan=[]; for(let i=0;i<28;i++){ const a=i/28*Math.PI*2, c=Math.cos(a), s=Math.sin(a); let z=Math.sign(c)*Math.pow(Math.abs(c),.75)*hl, x=Math.sign(s)*Math.pow(Math.abs(s),.65)*hw; if(c>0){ x*=1-.55*c*c; z*=1.05; } plan.push([x,z]); }
      const tr=(y,k,dz=0)=>plan.map(([x,z])=>[x*k,y,z*k+dz]); fixW(loft(tur,[tr(0,1),tr(th*.35,.97,-.1),tr(th*.8,.78,-.38),tr(th,.6,-.55)],mat,true)).userData.turShell=1; }
    cyl(tur,hw*.8,hw*.84,.07,0,-.02,0,22,darkMat);
    const gy=th*.32, G=gunMount(t,tur,0,gy,hl*.9,M.gl,M.gr,mat,{shield:false});
    rx(cyl(G.gp,M.gr*2.6,M.gr*3,.4,0,0,.05,12,mat),Math.PI/2);
    for(const [a,b] of [[.25,M.gl*.55-.35],[M.gl*.55+.35,M.gl-.02]]){ rx(cyl(G.barrel,M.gr*1.32,M.gr*1.32,b-a,0,0,(a+b)/2+.1,12,mat),Math.PI/2); for(let z=a+.3;z<b;z+=.5) rx(cyl(G.barrel,M.gr*1.44,M.gr*1.44,.035,0,0,z+.1,12,darkMat),Math.PI/2); }
    rx(cyl(G.barrel,M.gr*1.7,M.gr*1.7,.6,0,0,M.gl*.55+.1,14,darkMat),Math.PI/2);
    { const s=rbox(tur,.55,.55,.85,hw*.82,th*.5,hl*.05,mat,.05); box(s,.45,.45,.02,0,0,.43,lens); }                                            // reflector IR a la izquierda
    { const cx=-hw*.35, cz=-hl*.25; H.cupola(tur,cx,th*.8,cz,mat,8,.34); mgMount(tur,cx,th*.8+.42,cz+.2,{post:.28,cal:7.62,...MG_AA,op:false,seat:['commander']}); }
    { cyl(tur,.28,.3,.07,hw*.3,th*.82,-hl*.25,16,mat); }
    for(const sx of [-1,1]) smokeRow(tur,sx*(hw*.55),th*.62,hl*.35,sx*.6,3,sx,mat);
    rbox(tur,hw*1.4,th*.5,.5,0,th*.4,-hl-.3,_cv,.08);
    H.antenna(t,tur,hw*.45,th*.75,-hl*.75,2.4);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zf-2.1,glL:2.0}); t.topH=deck+th+.4; }

  // =================================== M41 Walker Bulldog (M41UR) ===================================
  function m41(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.04, hb=tx-tw/2-.05, fy=1.0, sw=W/2-.02;
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.33,wR:.33,WZ:[1.7,.85,0,-.85,-1.7],SZ:-2.5,SY:.75,SR:.31,IZ:2.42,IY:.55,IR:.29,RZ:[1.3,0,-1.3],RY:.95,RR:.09});
    profMesh(root,[[2.6,fy-.03],[zr+.1,fy-.03],[zr,fy-.18],[zr,.46],[zr+.28,.4],[2.2,.4],[2.95,.82]],hb*2,0,mat);
    hullBox(root,mat,{secs:[[zf-.02,sw-.2,sw-.25,.8,.92],[zf-.75,sw,sw-.05,fy-.04,deck],[zr+.2,sw,sw-.05,fy-.04,deck],[zr+.02,sw-.04,sw-.1,fy,deck-.12]]});
    for(const sx of [-1,1]){ for(const [z,l] of [[1.2,.9],[-.1,1.0],[-1.4,1.1]]) rbox(root,.4,.36,l,sx*(sw-.22),deck+.18,z,mat,.03);
      H.headlight(root,sx*(sw-.3),deck-.12,zf-.62); H.shackle(root,sx*.6,.66,zf-.02,.8); H.tailL(root,sx*(sw-.2),deck-.1,zr-.01); }
    st(rbox(root,1.6,.06,.4,0,.98,zf-.3,mat,.02));                                                                                                // chapa extra del M41UR
    H.grille(root,0,deck+.01,zr+.9,1.9,1.1,10,mat); { rbox(root,1.6,.45,.3,0,deck-.3,zr-.1,darkMat,.04); }
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const plan=[[-hw*.85,-hl],[hw*.85,-hl],[hw,-hl*.35],[hw*.96,hl*.4],[hw*.55,hl],[-hw*.55,hl],[-hw*.96,hl*.4],[-hw,-hl*.35]];
    const tr=(y,k,dz=0)=>plan.map(([x,z])=>[x*k,y,z*k+dz]); fixW(loft(tur,[tr(0,.94,.05),tr(th*.4,1,0),tr(th,.84,-.1)],mat,true)).userData.turShell=1;
    cyl(tur,hw*.78,hw*.82,.07,0,-.02,0,20,darkMat);
    const gy=th*.42, G=gunMount(t,tur,0,gy,hl*.96,M.gl,M.gr,mat,{shield:false}); rbox(G.gp,.62,.46,.32,0,0,.02,mat,.05);
    rx(cyl(G.barrel,M.gr*1.6,M.gr*1.6,.45,0,0,M.gl*.6,12,darkMat),Math.PI/2); for(let i=0;i<2;i++) rx(cyl(G.barrel,M.gr*2.2,M.gr*2.2,.12,0,0,M.gl-.05-i*.22,12,darkMat),Math.PI/2);
    { const cx=-hw*.4, cz=-hl*.25; H.cupola(tur,cx,th-.03,cz,mat,6,.3); mgMount(tur,cx,th+.42,cz+.15,{post:.3,cal:12.7,...MG_AA,seat:['commander']}); }
    { const s=rbox(tur,.3,.2,.3,hw*.45,th+.05,hl*.35,mat,.03); box(s,.2,.1,.02,0,0,.16,lens); }
    basket(tur,-hl+.05,.45,th*.2,th*.75,hw*.7,5);
    for(const sx of [-1,1]) smokeRow(tur,sx*(hw*.92),th*.55,hl*.2,sx*.35,3,sx,mat);
    H.antenna(t,tur,hw*.55,th*.9,-hl*.8,2.2);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zf-1.1,glL:1.0}); t.topH=deck+th+.5; }

  // =================================== FV101 Scorpion ===================================
  function scorp(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.02, hb=tx-tw/2-.04, fy=.82, sw=W/2-.02;
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.33,wR:.32,WZ:[1.5,.75,0,-.75,-1.5],SZ:2.08,SY:.6,SR:.27,IZ:-2.1,IY:.55,IR:.27,single:1,holes2:5});
    profMesh(root,[[2.25,fy-.02],[zr+.05,fy-.02],[zr,fy-.12],[zr,.38],[zr+.25,.33],[1.95,.33],[2.4,.66]],hb*2,0,mat);
    hullBox(root,mat,{secs:[[zf-.02,sw-.25,sw-.3,.72,.85],[zf-.85,sw,sw-.05,fy-.03,deck],[zr+.15,sw,sw-.05,fy-.03,deck],[zr+.02,sw-.03,sw-.08,fy,deck-.06]]});
    { const p=V3(.5,deck+.02,zf-1.0); cyl(root,.26,.28,.05,p.x,p.y,p.z,14,mat); epis(root,p.x,p.y+.05,p.z+.3,0,mat); }                       // conductor adelante a la izq.
    H.grille(root,-.4,deck+.01,zf-1.0,.8,.8,8,mat);                                                                                              // motor adelante a la derecha
    for(const sx of [-1,1]){ H.headlight(root,sx*(sw-.25),deck-.1,zf-.82,false); H.shackle(root,sx*.5,.55,zf-.02,.7); H.tailL(root,sx*(sw-.15),deck-.1,zr-.01); }
    rbox(root,.9,.6,.05,0,(fy+deck)/2,zr-.02,mat,.02); rbox(root,.6,.3,.35,.6,deck+.15,zr+.35,_cv,.06);
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const plan=[[-hw*.8,-hl],[hw*.8,-hl],[hw,-hl*.3],[hw*.92,hl*.45],[hw*.5,hl],[-hw*.5,hl],[-hw*.92,hl*.45],[-hw,-hl*.3]];
    const tr=(y,k,dz=0)=>plan.map(([x,z])=>[x*k,y,z*k+dz]); fixW(loft(tur,[tr(0,1),tr(th*.55,.98,0),tr(th,.78,-.08)],mat,true)).userData.turShell=1;
    cyl(tur,hw*.75,hw*.8,.06,0,-.02,0,18,darkMat);
    const gy=th*.45, G=gunMount(t,tur,0,gy,hl*.92,M.gl,M.gr,mat,{shield:false}); rbox(G.gp,.38,.3,.25,0,0,.02,mat,.04); rx(cyl(G.barrel,M.gr*1.3,M.gr*1.35,M.gl*.45,0,0,M.gl*.25+.1,12,mat),Math.PI/2);
    for(const sx of [-1,1]){ const g=new THREE.Group(); g.position.set(sx*hw*.55,th*.65,hl*.75); g.rotation.y=sx*.4; tur.add(g); box(g,.18,.2,.22,0,0,0,mat); for(let k=0;k<4;k++){ const c=cyl(g,.04,.04,.22,(k-1.5)*.05*sx,.06,.06,8,darkMat); c.rotation.x=-.9; } }
    { const cx=-hw*.35, cz=-hl*.2; H.cupola(tur,cx,th-.02,cz,mat,7,.26); } { cyl(tur,.24,.25,.06,hw*.35,th-.01,-hl*.2,14,mat); epis(tur,hw*.35,th+.04,-hl*.2+.26,0,mat); }
    rbox(tur,hw*1.2,th*.5,.35,0,th*.4,-hl-.2,_cv,.06);
    H.antenna(t,tur,hw*.6,th,-hl*.8,2.0);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zf-1.0,glL:.9,engF:1}); t.topH=deck+th+.3; }

  // =================================== M551 Sheridan ===================================
  function sher551(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.03, hb=tx-tw/2-.05, fy=1.12, sw=W/2-.03;
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.36,wR:.35,WZ:[1.95,1.0,.05,-.9,-1.85],SZ:-2.65,SY:.7,SR:.3,IZ:2.62,IY:.6,IR:.32,single:1,holes2:6});
    profMesh(root,[[2.85,fy-.02],[zr+.1,fy-.02],[zr,fy-.15],[zr,.45],[zr+.3,.4],[2.4,.4],[3.15,.95]],hb*2,0,mat);
    hullBox(root,mat,{secs:[[zf-.02,sw-.2,sw-.28,.95,1.05],[zf-.6,sw,sw-.05,fy-.04,deck],[zr+.15,sw,sw-.05,fy-.04,deck],[zr+.02,sw-.04,sw-.08,fy,deck-.08]]});
    // cortina de flotación plegada alrededor del borde
    for(const sx of [-1,1]) st(box(root,.12,.14,L-.6,sx*(sw+.04),deck-.02,-.05,_cv)); st(box(root,W-.2,.14,.12,0,deck-.02,zf-.5,_cv)); st(box(root,W-.2,.14,.12,0,deck-.02,zr+.15,_cv));
    for(const sx of [-1,1]){ H.headlight(root,sx*(sw-.3),deck-.1,zf-.55); H.shackle(root,sx*.6,.66,zf-.02,.8); H.tailL(root,sx*(sw-.2),deck-.12,zr-.01); }
    H.grille(root,0,deck+.01,zr+.85,1.7,1.0,10,mat);
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const plan=[[-hw*.9,-hl],[hw*.9,-hl],[hw,-hl*.4],[hw*.98,hl*.3],[hw*.55,hl],[-hw*.55,hl],[-hw*.98,hl*.3],[-hw,-hl*.4]];
    const tr=(y,k,dz=0)=>plan.map(([x,z])=>[x*k,y,z*k+dz]); fixW(loft(tur,[tr(0,1),tr(th*.5,1,0),tr(th,.82,-.1)],mat,true)).userData.turShell=1;
    cyl(tur,hw*.78,hw*.82,.07,0,-.02,0,20,darkMat);
    const gy=th*.42, G=gunMount(t,tur,0,gy,hl*.95,M.gl,M.gr,mat,{shield:false}); rbox(G.gp,.62,.48,.35,0,0,.02,mat,.06); rx(cyl(G.barrel,M.gr*1.15,M.gr*1.2,M.gl*.75,0,0,M.gl*.4+.1,14,mat),Math.PI/2);   // cañón lanzamisiles de 152 mm
    { const s=rbox(tur,.5,.5,.55,hw*.75,th*.55,hl*.3,mat,.05); box(s,.4,.4,.02,0,0,.28,lens); }                                                  // reflector a la izquierda
    { const cx=-hw*.4, cz=-hl*.15; H.cupola(tur,cx,th-.02,cz,mat,8,.3);
      const sh=new THREE.Group(); sh.position.set(cx,th+.1,cz+.35); tur.add(sh); rbox(sh,.9,.55,.04,0,.28,0,mat,.01); for(const sx of [-1,1]){ const w=rbox(sh,.04,.5,.5,sx*.47,.25,-.24,mat,.01); w.rotation.y=sx*.3; }   // escudo ACAV
      mgMount(tur,cx,th+.4,cz+.3,{post:.3,cal:12.7,...MG_AA,seat:['commander']}); }
    for(const sx of [-1,1]) smokeRow(tur,sx*(hw*.9),th*.55,hl*.3,sx*.3,4,sx,mat);
    basket(tur,-hl+.05,.5,th*.2,th*.8,hw*.75,6);
    H.antenna(t,tur,hw*.55,th,-hl*.75,2.2);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zf-1.0,glL:1.1}); t.topH=deck+th+.6; }

  // =================================== PT-76 ===================================
  function pt76(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.02, hb=tx-tw/2-.04, fy=.95, sw=W/2-.02;
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.36,wR:.36,WZ:[2.45,1.5,.55,-.4,-1.35,-2.3],SZ:-3.05,SY:.62,SR:.3,IZ:3.0,IY:.5,IR:.32,single:1,holes2:6});
    profMesh(root,[[3.2,fy-.02],[zr+.1,fy-.02],[zr,fy-.12],[zr,.42],[zr+.3,.38],[2.6,.38],[3.45,.85]],hb*2,0,mat);
    // casco de barco: proa en punta, costados altos con el borde que se cierra
    hullBox(root,mat,{secs:[[zf+.05,sw-.6,sw-.4,.8,1.25],[zf-.5,sw-.02,sw-.1,fy-.04,deck-.05],[zf-1.8,sw,sw-.12,fy-.04,deck],[zr+.3,sw,sw-.12,fy-.04,deck],[zr+.02,sw-.04,sw-.18,fy,deck-.1]]});
    { const tv=rbox(root,W-.6,.05,.55,0,1.15,zf-.05,mat,.02); tv.rotation.x=-.9; }                                                                // aleta rompeolas plegada
    for(const sx of [-1,1]){ H.headlight(root,sx*(sw-.4),deck+.02,zf-.55); H.shackle(root,sx*.6,.7,zf-.12,.8); H.tailL(root,sx*(sw-.2),deck-.12,zr-.01);
      { const j=cyl(root,.22,.22,.1,sx*.7,.7,zr-.02,14,darkMat); j.rotation.x=Math.PI/2; } }                                                       // bocas de los hidrojets
    { const p=V3(0,deck+.02,zf-1.1); cyl(root,.28,.3,.06,p.x,p.y,p.z,14,mat); for(const a of [-.4,0,.4]) epis(root,Math.sin(a)*.34,p.y+.05,p.z+Math.cos(a)*.3,a,mat); }
    H.grille(root,0,deck+.01,zr+1.2,2.0,1.5,12,mat);
    for(const [z,l] of [[.3,1.0],[-.9,1.0]]) rbox(root,.4,.3,l,-(sw-.25),deck+.15,z,mat,.03);
    // torre cónica achatada con el D-56T y su freno de boca
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    { const plan=[]; for(let i=0;i<28;i++){ const a=i/28*Math.PI*2; plan.push([Math.sin(a)*hw,Math.cos(a)*hl*(Math.cos(a)>0?1.05:.95)]); }
      const tr=(y,k,dz=0)=>plan.map(([x,z])=>[x*k,y,z*k+dz]); fixW(loft(tur,[tr(0,1),tr(th*.6,.88),tr(th,.72,-.05)],mat,true)).userData.turShell=1; }
    cyl(tur,hw*.88,hw*.92,.06,0,-.02,0,22,darkMat);
    const gy=th*.4, G=gunMount(t,tur,0,gy,hl*.82,M.gl,M.gr,mat,{shield:false}); rbox(G.gp,.42,.34,.28,0,0,.05,mat,.05);
    rx(cyl(G.barrel,M.gr*1.6,M.gr*1.6,.4,0,0,M.gl*.75,12,darkMat),Math.PI/2); for(let i=0;i<4;i++) rx(cyl(G.barrel,M.gr*1.9,M.gr*1.9,.05,0,0,M.gl-.04-i*.09,12,darkMat),Math.PI/2);
    { cyl(tur,.42,.44,.05,0,th-.01,-hl*.1,18,mat); for(const sx of [-1,1]) epis(tur,sx*.25,th+.04,hl*.15,0,mat); }
    for(const sx of [-1,1]) tube(tur,[sx*hw*.85,th*.45,hl*.3],[sx*hw*.85,th*.45,-hl*.5],.02);
    H.antenna(t,tur,-hw*.5,th*.8,-hl*.5,2.2);
    H.finish(t,M,I,tur,G,deck,{gy,cup:0,drvZ:zf-1.2,glL:1.1}); t.topH=deck+th+.15; }

  // =================================== M113 ===================================
  function m113(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.02, hb=tx-tw/2-.04, fy=.75, sw=W/2-.03;
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.32,wR:.31,WZ:[1.55,.78,0,-.78,-1.55],SZ:2.08,SY:.58,SR:.27,IZ:-2.1,IY:.5,IR:.27,single:1,holes2:5});
    // caja de aluminio: frente en dos planos, costados rectos a todo el ancho, techo plano, rampa atrás
    hullBox(root,mat,{secs:[[zf+.02,sw,sw,.42,.95],[zf-.42,sw,sw,.42,deck-.05],[zf-.75,sw,sw,.42,deck],[zr+.02,sw,sw,.42,deck]]});
    { const tv=rbox(root,W-.3,.04,.55,0,.95,zf+.1,mat,.02); tv.rotation.x=-1.25; for(const sx of [-1,1]) box(root,.05,.45,.05,sx*(sw-.35),.85,zf+.05,darkMat); }   // rompeolas
    for(const sx of [-1,1]){ H.headlight(root,sx*(sw-.25),.9,zf-.15); H.shackle(root,sx*.6,.55,zf+.05,.75); H.tailL(root,sx*(sw-.15),deck-.15,zr-.01); st(box(root,.04,.06,L-.4,sx*(sw+.02),fy+.4,0,darkMat)); }
    { const r=rbox(root,1.9,deck-.5,.08,0,(deck+.42)/2,zr-.02,mat,.02); box(root,.6,1.1,.04,.45,(deck+.42)/2+.05,zr-.07,darkMat); }                // rampa con la puerta
    H.grille(root,-.55,deck+.01,zf-1.15,.9,.8,8,mat); { const ex=cyl(root,.08,.08,.55,-(sw+.04),deck-.05,zf-1.5,8,darkMat); }
    { cyl(root,.25,.26,.05,.6,deck+.02,zf-1.1,14,mat); epis(root,.6,deck+.06,zf-.85,0,mat); }
    { rbox(root,1.6,.05,1.3,0,deck+.025,zr+1.0,mat,.03); box(root,1.4,.03,.05,0,deck+.06,zr+.45,darkMat); }                                         // escotilla grande de la tropa
    // la "torre" es la cúpula del jefe con la M2 y el escudo ACAV
    const tur=new THREE.Group(); tur.position.set(-.15,deck,M.tz); root.add(tur); const th=M.th;
    cyl(tur,.42,.45,th*.55,0,th*.27,0,16,mat).userData.turShell=1; for(let i=0;i<5;i++){ const a=i/5*Math.PI*2+.3; epis(tur,Math.sin(a)*.44,th*.4,Math.cos(a)*.44,a,mat); }
    const gy=th+.15, G=gunMount(t,tur,0,gy,.25,M.gl,M.gr,mat,{shield:false}); rbox(G.gp,.18,.22,.6,0,0,-.15,darkMat,.03); rx(cyl(G.barrel,M.gr*1.4,M.gr*1.4,.6,0,0,.35,8,darkMat),Math.PI/2);
    { const sh=new THREE.Group(); sh.position.set(0,th*.6,.42); tur.add(sh); rbox(sh,.85,.5,.04,0,.3,0,mat,.01); for(const sx of [-1,1]){ const w=rbox(sh,.04,.45,.55,sx*.45,.25,-.25,mat,.01); w.rotation.y=sx*.35; } }
    cyl(tur,.01,.01,2.2,-.9,th+1.0,-.6,4,darkMat);
    H.finish(t,M,I,tur,G,deck,{gy:gy,cup:0,drvZ:zf-1.0,glL:.8,engF:1}); t.topH=deck+th+.6; }

  // =================================== SK-105 Kürassier y Patagón ===================================
  // torre oscilante (como DET.sk de gm3-modelos.js): el collar gira en `tur` y la parte de arriba cuelga del pivote del cañón, corrido al centro
  function sk(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, pat=!!I.pat, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.02, hb=tx-tw/2-.04, fy=.95, sw=W/2-.02;
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.33,wR:.31,WZ:[1.72,.86,0,-.86,-1.72],SZ:-2.38,SY:.66,SR:.28,IZ:2.4,IY:.55,IR:.28,RZ:[1.3,0,-1.3],RY:.88,RR:.08});
    profMesh(root,[[2.55,fy-.02],[zr+.1,fy-.02],[zr,fy-.15],[zr,.42],[zr+.25,.37],[2.1,.37],[2.85,.78]],hb*2,0,mat);
    hullBox(root,mat,{secs:[[zf-.02,sw-.25,sw-.3,.78,.9],[zf-.85,sw,sw-.08,fy-.03,deck],[zr+.15,sw,sw-.08,fy-.03,deck],[zr+.02,sw-.03,sw-.12,fy,deck-.1]]});
    for(const sx of [-1,1]){ H.headlight(root,sx*(sw-.3),deck-.12,zf-.78); H.shackle(root,sx*.55,.6,zf-.02,.75); H.tailL(root,sx*(sw-.15),deck-.12,zr-.01);
      st(box(root,.04,.04,L-.8,sx*(sw+.02),fy+.02,-.05,darkMat)); }
    { const p=V3(-.5,deck+.02,zf-1.15); cyl(root,.26,.28,.05,p.x,p.y,p.z,14,mat); for(const a of [-.4,0,.4]) epis(root,p.x+Math.sin(a)*.3,p.y+.05,p.z+Math.cos(a)*.28,a,mat); }
    H.grille(root,0,deck+.01,zr+.8,1.6,1.0,10,mat); { const e=rbox(root,.28,.28,.5,sw-.12,deck-.35,zr+.6,darkMat,.04); } rbox(root,1.4,.5,.06,0,deck-.5,zr-.01,mat,.03);
    for(const [z,l] of [[.2,.9],[-.9,.9]]) rbox(root,.36,.3,l,-(sw-.22),deck+.15,z,mat,.03);
    if(I.ins) for(const sx of [-1,1]) arRoundel(root,sx*(sw+.02),deck-.3,-.3,sx>0?0:Math.PI,.7);
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    cyl(tur,hw*.95,hw,th,0,th/2,0,22,mat).scale.z=.9; tur.children[tur.children.length-1].userData.turShell=1;
    const gy=th*.5, G=gunMount(t,tur,0,gy,hl-.08,M.gl,M.gr,mat,{shield:false}); const off=hl-.08;
    G.gp.position.z-=off; for(const c of G.barrel.children) c.position.z+=off; for(const c of G.gp.children) if(c!==G.barrel) c.position.z+=off;
    const uw=M.tw*.95, uh=.66, ul=M.tl*(pat?1.08:1.0); G.gp.position.y=th+uh*.38-.05-gy;
    const up=new THREE.Group(); G.gp.add(up);
    // parte de arriba: chapas inclinadas, cesto del cargador automático atrás, mantelete
    { const plan=[[-uw*.32,ul*.5],[uw*.32,ul*.5],[uw*.5,ul*.28],[uw*.5,-ul*.42],[uw*.46,-ul*.5],[-uw*.46,-ul*.5],[-uw*.5,-ul*.42],[-uw*.5,ul*.28]];
      const tr=(y,k)=>plan.map(([x,z])=>[x*k,y,z*k-ul*.05]); fixW(loft(up,[tr(-uh*.38,1),tr(uh*.25,1.02),tr(uh*.62,.86)],mat,true)); }
    rbox(up,uw*.82,uh*.7,.75,0,-.02,-ul*.55-.35,mat,.06); for(const sx of [-1,1]) box(up,.04,uh*.5,.6,sx*uw*.41,-.02,-ul*.55-.35,darkMat);
    rbox(up,.62,.42,.3,0,-.02,ul*.42+.1,mat,.05);
    { const b=cyl(G.barrel,M.gr*2.1,M.gr*2.1,.34,0,0,M.gl+off-.08,10,darkMat); b.rotation.x=Math.PI/2; const b2=cyl(G.barrel,M.gr*2.1,M.gr*2.1,.12,0,0,M.gl+off-.38,10,darkMat); b2.rotation.x=Math.PI/2;
      rx(cyl(G.barrel,M.gr*1.6,M.gr*1.6,.5,0,0,off+M.gl*.55,12,darkMat),Math.PI/2); }
    { const r=rbox(up,.5,.22,.32,uw*.25,uh*.68,ul*.18,darkMat,.03); box(r,.14,.08,.02,-.12,0,.17,lens); box(r,.14,.08,.02,.12,0,.17,lens); }
    if(!pat){ const s=rbox(up,.38,.34,.22,uw*.25,uh*.68+.29,ul*.18,darkMat,.03); box(s,.3,.26,.02,0,0,.12,lens); }
    cyl(up,.28,.3,.2,-uw*.27,uh*.72,ul*.02,14,mat); for(let k=0;k<6;k++){ const a=k/6*Math.PI*2; epis(up,-uw*.27+Math.sin(a)*.3,uh*.8,ul*.02+Math.cos(a)*.3,a,mat); }
    cyl(up,.24,.24,.06,uw*.25,uh*.66,-ul*.2,12,mat);
    for(const sx of [-1,1]) for(let k=0;k<3;k++){ const c=cyl(up,.045,.045,.26,sx*(uw*.5+.04),uh*.1+k*.1,ul*.05,8,darkMat); c.rotation.z=sx*1.2; }
    mgMount(up,-uw*.27,uh*1.06,-ul*.05,{post:.3,...MG_AA,seat:['commander']});
    cyl(up,.012,.012,1.8,uw*.35,uh+.9,-ul*.55,4,darkMat);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zf-1.2,glL:1.0}); t.topH=deck+th+uh+.5; }

  // =================================== EE-9 Cascavel ===================================
  function ee9(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, sw=W/2-.05, fy=.95;
    // ruedas: un eje adelante y el bogie "boomerang" atrás (dos ejes), cubiertas grandes 12.00×20
    const wr=.52, ax=[1.55,-.75,-1.95]; t.wheels=t.wheels||[];
    for(const sx of [-1,1]) for(const z of ax){ const g=new THREE.Group(); g.position.set(sx*(sw-.1),wr,z); g.rotation.order='ZYX'; g.rotation.z=Math.PI/2; root.add(g); cyl(g,wr,wr,.38,0,0,0,22,_rub);
      cyl(g,wr*.55,wr*.55,.4,0,0,0,16,mat); cyl(g,wr*.2,wr*.2,.44,0,0,0,8,darkMat); for(let k=0;k<8;k++) cyl(g,.025,.025,.42,Math.sin(k/8*6.28)*wr*.38,0,Math.cos(k/8*6.28)*wr*.38,6,_steel); t.wheels.push({w:g,r:wr}); }
    for(const sx of [-1,1]){ const bm=rbox(root,.18,.18,1.5,sx*(sw-.42),wr+.05,-1.35,mat,.04); }                                                 // brazo del boomerang
    // casco de barco: proa en V, costados que se cierran, guardabarros sobre las ruedas
    hullBox(root,mat,{secs:[[zf+.05,.35,.5,.75,1.15],[zf-.5,sw-.25,sw-.05,.62,deck-.1],[zf-1.4,sw-.3,sw,.62,deck],[zr+.2,sw-.3,sw,.62,deck],[zr+.02,sw-.35,sw-.05,.7,deck-.12]]});
    for(const sx of [-1,1]) for(const z of [1.55,-1.35]){ const f=rbox(root,.5,.06,z>0?1.3:2.4,sx*(sw-.05),wr*2+.14,z,mat,.02); st(f); }
    for(const sx of [-1,1]){ H.headlight(root,sx*(sw-.35),deck-.18,zf-.4); H.shackle(root,sx*.4,.85,zf-.05,.75); H.tailL(root,sx*(sw-.25),deck-.15,zr+.01); }
    { cyl(root,.26,.28,.05,0,deck+.02,zf-1.0,14,mat); for(const a of [-.4,0,.4]) epis(root,Math.sin(a)*.3,deck+.06,zf-.75+Math.cos(a)*0,a,mat); }
    H.grille(root,0,deck+.01,zr+.75,1.4,.9,9,mat);
    // torre ET-90 con el Cockerill de 90 mm
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const plan=[[-hw*.85,-hl],[hw*.85,-hl],[hw,-hl*.4],[hw*.95,hl*.35],[hw*.5,hl],[-hw*.5,hl],[-hw*.95,hl*.35],[-hw,-hl*.4]];
    const tr=(y,k,dz=0)=>plan.map(([x,z])=>[x*k,y,z*k+dz]); fixW(loft(tur,[tr(0,1),tr(th*.45,1,0),tr(th,.78,-.1)],mat,true)).userData.turShell=1;
    cyl(tur,hw*.8,hw*.84,.06,0,-.02,0,20,darkMat);
    const gy=th*.42, G=gunMount(t,tur,0,gy,hl*.92,M.gl,M.gr,mat,{shield:false}); rbox(G.gp,.48,.38,.3,0,0,.02,mat,.05);
    for(let i=0;i<2;i++) rx(cyl(G.barrel,M.gr*2.0,M.gr*2.0,.14,0,0,M.gl-.06-i*.24,12,darkMat),Math.PI/2); rx(cyl(G.barrel,M.gr*1.5,M.gr*1.5,.4,0,0,M.gl*.55,12,darkMat),Math.PI/2);
    { const cx=-hw*.4, cz=-hl*.15; H.cupola(tur,cx,th-.02,cz,mat,6,.27); mgMount(tur,cx,th+.38,cz+.15,{post:.3,cal:12.7,...MG_AA,seat:['commander']}); }
    { cyl(tur,.24,.25,.05,hw*.4,th-.01,-hl*.15,14,mat); }
    for(const sx of [-1,1]) smokeRow(tur,sx*(hw*.92),th*.55,hl*.1,sx*.35,3,sx,mat);
    basket(tur,-hl+.05,.45,th*.2,th*.75,hw*.7,5);
    H.antenna(t,tur,hw*.5,th*.9,-hl*.75,2.2);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zf-1.0,glL:1.0}); t.topH=deck+th+.5; }

  // =================================== Ru 251 ===================================
  function ru251(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.02, hb=tx-tw/2-.04, fy=.92, sw=W/2-.02;
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.34,wR:.33,WZ:[2.0,1.0,0,-1.0,-2.0],SZ:-2.7,SY:.68,SR:.3,IZ:2.7,IY:.55,IR:.3,RZ:[1.5,0,-1.5],RY:.86,RR:.08});
    profMesh(root,[[2.9,fy-.02],[zr+.1,fy-.02],[zr,fy-.15],[zr,.42],[zr+.28,.37],[2.4,.37],[3.2,.8]],hb*2,0,mat);
    hullBox(root,mat,{secs:[[zf-.02,sw-.25,sw-.3,.8,.92],[zf-1.0,sw,sw-.15,fy-.03,deck],[zr+.15,sw,sw-.15,fy-.03,deck],[zr+.02,sw-.04,sw-.2,fy,deck-.1]]});
    for(const sx of [-1,1]){ H.headlight(root,sx*(sw-.3),deck-.12,zf-.95); H.shackle(root,sx*.6,.6,zf-.02,.8); H.tailL(root,sx*(sw-.2),deck-.12,zr-.01);
      for(const [z,l] of [[.9,.9],[-.4,1.0],[-1.7,1.0]]) rbox(root,.32,.3,l,sx*(sw-.22),deck+.15,z,mat,.03); }
    H.grille(root,0,deck+.01,zr+.9,1.8,1.2,10,mat);
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const plan=[[-hw*.88,-hl],[hw*.88,-hl],[hw,-hl*.4],[hw*.92,hl*.5],[hw*.6,hl],[-hw*.6,hl],[-hw*.92,hl*.5],[-hw,-hl*.4]];
    const tr=(y,k,dz=0)=>plan.map(([x,z])=>[x*k,y,z*k+dz]); fixW(loft(tur,[tr(0,1),tr(th*.4,1,0),tr(th,.76,-.12)],mat,true)).userData.turShell=1;
    cyl(tur,hw*.8,hw*.84,.06,0,-.02,0,20,darkMat);
    const gy=th*.4, G=gunMount(t,tur,0,gy,hl*.93,M.gl,M.gr,mat,{shield:false}); rbox(G.gp,.55,.42,.3,0,0,.02,mat,.05);
    rx(cyl(G.barrel,M.gr*1.6,M.gr*1.6,.4,0,0,M.gl*.6,12,darkMat),Math.PI/2); for(let i=0;i<2;i++) rx(cyl(G.barrel,M.gr*2.0,M.gr*2.0,.12,0,0,M.gl-.05-i*.22,12,darkMat),Math.PI/2);
    { const cx=-hw*.4, cz=-hl*.2; H.cupola(tur,cx,th-.03,cz,mat,8,.3); } { cyl(tur,.26,.28,.06,hw*.4,th-.02,-hl*.2,14,mat); mgMount(tur,hw*.4,th+.36,-hl*.1,{post:.3,...MG_AA,seat:['loader','commander']}); }
    for(const sx of [-1,1]) smokeRow(tur,sx*(hw*.9),th*.55,0,sx*.3,4,sx,mat);
    rbox(tur,hw*1.3,th*.55,.4,0,th*.4,-hl-.22,_cv,.06);
    H.antenna(t,tur,hw*.55,th*.9,-hl*.8,2.2);
    if(I.ins) for(const sx of [-1,1]) insig(root,I,sx*(sw+.01),deck-.3,-.6,sx>0?0:Math.PI,.8);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zf-1.2,glL:1.1}); t.topH=deck+th+.45; }

  // =================================== M88A1 (rescate de la Guerra Fría) ===================================
  // referencia "M88 Hercules" de FamousUnityHubSoldier en Sketchfab (solo para mirar; por fuera el A2 es casi igual al A1): tren del M48/M60 con
  // 6 ruedas dobles, 3 rodillos, motriz atrás; casco de cajón a todo el ancho con el frente inclinado, cubierta del motor más baja atrás,
  // pala topadora adelante, pluma en A abisagrada adelante y acostada sobre el techo hasta pasar la popa, cúpula del jefe con la .50 a la derecha
  function m88(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.02, hb=tx-tw/2-.04, fy=1.12, sw=W/2-.04, dE=1.82, zE=-.95;
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.36,wR:.34,WZ:[2.25,1.4,.55,-.3,-1.15,-2.0],SZ:-2.95,SY:.76,SR:.33,IZ:2.95,IY:.62,IR:.31,RZ:[1.82,.12,-1.58],RY:1.0,RR:.1,teeth:11});
    profMesh(root,[[3.0,fy-.03],[zr+.1,fy-.03],[zr,fy-.2],[zr,.5],[zr+.3,.42],[2.6,.42],[3.3,.75]],hb*2,0,mat);
    // cajón: frente bajo casi vertical, plancha inclinada larga hasta el techo, techo plano, escalón a la cubierta del motor
    hullBox(root,mat,{secs:[[zf+.02,sw-.06,sw-.06,.72,1.25],[zf-.85,sw,sw-.04,fy-.08,deck-.02],[zf-1.05,sw,sw-.05,fy-.08,deck],[zE+.02,sw,sw-.05,fy-.08,deck]]});
    hullBox(root,mat,{secs:[[zE+.05,sw,sw-.05,fy-.08,dE],[zr+.15,sw,sw-.05,fy-.08,dE],[zr+.02,sw-.03,sw-.1,fy,dE-.12]]});
    box(root,sw*2-.1,.04,.05,0,deck-.01,zE+.02,darkMat);
    const gA=Math.atan2(deck-1.25,.85), gp=(u,h=0)=>({y:1.25+(deck-1.25)*u+h*Math.cos(gA),z:zf-.85*u+h*Math.sin(gA)});
    // guardabarros con cajones, faros y ganchos
    for(const sx of [-1,1]){ st(box(root,.04,.12,L-.2,sx*(sw+.02),fy-.04,0,darkMat));
      H.headlight(root,sx*(sw-.3),1.34,zf+.0); H.shackle(root,sx*.75,.62,zf+.06,.85); H.tailL(root,sx*(sw-.18),dE-.18,zr-.01); H.shackle(root,sx*.7,.62,zr-.03,.8);
      for(const [z,l] of [[-1.6,1.0],[-2.75,.9]]){ const b=rbox(root,.42,.36,l,sx*(sw-.24),dE+.18,z,mat,.03); box(b,.03,.03,l-.1,sx*.22,.1,0,darkMat); } }
    // escotilla del conductor a la izquierda con periscopios, escotilla del mecánico, rejillas y escape a la derecha
    { const p=gp(.9,.02); cyl(root,.34,.36,.06,.62,deck+.03,zf-1.35,16,mat); for(const a of [-.45,0,.45]) epis(root,.62+Math.sin(a)*.36,deck+.08,zf-1.35+Math.cos(a)*.34,a,mat); }
    rbox(root,.75,.05,.75,.55,deck+.025,.2,mat,.02); box(root,.05,.04,.6,.2,deck+.05,.2,darkMat);
    for(let i=0;i<2;i++) H.grille(root,0,dE+.01,-1.45-i*.95,1.9,.8,9,mat);
    { const ex=rbox(root,.3,.3,.9,-(sw-.15),dE+.14,-2.0,darkMat,.05); for(let i=0;i<6;i++) box(root,.32,.02,.05,-(sw-.15),dE+.3,-2.35+i*.14,mat); }
    // popa: chapa, cabrestante de 40 t, gancho de remolque
    { const zp=zr+.01; rbox(root,1.3,.5,.08,0,dE-.55,zp-.02,mat,.02); rx(cyl(root,.14,.14,.9,0,.95,zp-.08,12,darkMat),0).rotation.z=Math.PI/2; box(root,.3,.2,.25,0,.68,zp-.15,darkMat); }
    // pala topadora adelante: hoja curva en 4 fajas, brazos de empuje a los costados, cilindros
    { const bz=zf+.42, bw=W-.06; for(let i=0;i<4;i++){ const a=-.35+i*.24; const f=box(root,bw,.26,.05,0,.18+i*.24,bz-.06+Math.sin(a)*.12,mat); f.rotation.x=a; }
      box(root,bw,.06,.18,0,1.07,bz-.12,darkMat); box(root,bw,.08,.1,0,.08,bz+.05,darkMat);
      for(const sx of [-1,1]){ box(root,.05,.95,.32,sx*(bw/2),.6,bz-.12,mat); for(const dx of [-.55,.55]) box(root,.04,.6,.12,dx,.6,bz-.18,darkMat);
        rod(root,[sx*(sw-.1),.6,bz-.18],[sx*(sw-.1),.55,zf-.55],mat,1.6); rod(root,[sx*.45,.85,bz-.2],[sx*.45,1.35,zf-.4],darkMat,1.2); } }
    // pluma en A: abisagrada adelante arriba, acostada sobre el techo y saliendo por atrás, con su cabeza de poleas y el gancho
    { const hy=deck+.22, hz=zf-1.05, ty=deck+.18, tzB=zr-.55, hwA=1.12, hwB=.26;
      for(const sx of [-1,1]){ box(root,.22,.36,.3,sx*hwA,hy-.1,hz,darkMat); const leg=tube(root,[sx*hwA,hy,hz],[sx*hwB,ty,tzB],.085,mat); tube(root,[sx*(hwA-.02),hy+.06,hz],[sx*(hwB),ty+.06,tzB],.04,darkMat);
      }
      // soportes de descanso sobre el techo y la cubierta del motor
      for(const [z,y0] of [[-.6,deck],[-2.5,dE]]){ const u=(hz-z)/(hz-tzB), w=hwA+(hwB-hwA)*u, y=hy+(ty-hy)*u; box(root,w*2+.2,.08,.12,0,y-.11,z,darkMat); for(const sx of [-1,1]) box(root,.08,y-.11-y0,.1,sx*w,(y-.11+y0)/2,z,darkMat); }
      for(const u of [.3,.62]){ const w=hwA+(hwB-hwA)*u, y=hy+(ty-hy)*u, z=hz+(tzB-hz)*u; tube(root,[-w,y,z],[w,y,z],.04,mat); }
      { const u1=.3,u2=.62, w1=hwA+(hwB-hwA)*u1, w2=hwA+(hwB-hwA)*u2, y1=hy+(ty-hy)*u1, y2=hy+(ty-hy)*u2, z1=hz+(tzB-hz)*u1, z2=hz+(tzB-hz)*u2; tube(root,[-w1,y1,z1],[w2,y2,z2],.03,mat); tube(root,[w1,y1,z1],[-w2,y2,z2],.03,mat); }
      { const hd=rbox(root,.7,.32,.4,0,ty,tzB-.12,mat,.04); rz(cyl(root,.2,.2,.14,0,ty,tzB-.32,14,darkMat),Math.PI/2); box(root,.28,.3,.2,0,ty-.3,tzB-.3,darkMat);
        for(const sx of [-1,1]) tube(root,[sx*.08,ty-.15,tzB-.3],[sx*.08,ty-.45,tzB-.3],.012,darkMat); }
      // cilindros de levante (dos, del frente del techo a las patas)
      for(const sx of [-1,1]){ const u=.22, w=hwA+(hwB-hwA)*u, y=hy+(ty-hy)*u, z=hz+(tzB-hz)*u; tube(root,[sx*(hwA-.25),deck+.1,zf-1.3],[sx*(w-.15),y-.04,z],.07,darkMat); }
      // cable del cabrestante de la pluma, enrollado adelante
      rz(cyl(root,.18,.18,.8,0,deck+.2,.95,14,darkMat),Math.PI/2); }
    // la "torre" es la cúpula del jefe con la .50 (gira)
    const tur=new THREE.Group(); tur.position.set(I.tx||0,deck,M.tz); root.add(tur); const th=M.th;
    { const c=cyl(tur,.46,.48,th,0,th/2,0,18,mat); c.userData.turShell=1; for(let i=0;i<6;i++){ const a=i/6*Math.PI*2+.3; const b=rbox(tur,.17,.11,.08,Math.sin(a)*.47,th*.62,Math.cos(a)*.47,mat,.02); b.rotation.y=a; box(b,.13,.05,.015,0,0,.04,lens); }
      const d=new THREE.Mesh(new THREE.SphereGeometry(.44,16,6,0,Math.PI*2,0,Math.PI/2),mat); d.scale.y=.25; d.position.y=th; tur.add(d); }
    const gy=th+.25, G=gunMount(t,tur,0,gy,.15,M.gl,M.gr,mat,{shield:false}); rbox(G.gp,.17,.2,.62,0,0,-.18,darkMat,.03); rx(cyl(G.barrel,M.gr*1.45,M.gr*1.45,.55,0,0,.32,8,darkMat),Math.PI/2);
    box(tur,.06,.25,.08,0,th+.1,.12,darkMat); rbox(tur,.18,.16,.3,.22,th+.2,.05,_cv,.02);
    H.antenna(t,tur,.3,th,-.35,2.2);
    if(I.ins) for(const sx of [-1,1]) insig(root,I,sx*(sw+.01),(fy+deck)/2,.6,sx>0?0:Math.PI,.8);
    H.finish(t,M,I,tur,G,deck,{gy,cup:0,drvZ:zf-1.35,glL:.8});
    t.seatPos.driver=V3(.62,deck-.5,zf-1.35); t.seatPos.engine=V3(0,dE*.6,-2.2); t.seatPos.trans=V3(0,.7,zr+.5);
    t.topH=deck+th+.55; }

  // =================================== Bergepanzer 2 (rescate sobre el Leopard 1) ===================================
  // referencia: "Bergepanzer 2 ARV (Germany, Cold war)" de Wargame3D en Cults (fotos de costado, arriba y atrás; solo para mirar).
  // Datos: 7,57 × 3,25 × 2,69 m, 39,8 t, MTU MB 838 de 830 CV, 62 km/h, 4 tripulantes, grúa de 20 t, cabrestante de 35 t.
  // Tren del Leopard 1 (7 ruedas, 4 rodillos, motriz atrás); casamata alta adelante a todo el ancho con el frente inclinado, cubierta del motor
  // atrás con rejillas y la rueda de repuesto; pala adelante; grúa de viga cajón abisagrada adelante a la derecha y acostada hacia atrás.
  function bpz2(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.04, hb=tx-tw/2-.05, fy=1.05, sw=W/2-.02, rf=I.roof, zC=-.35;
    const sh=zf-3.55;   // el tren del Leopard 1 corrido para que la casamata quede adelante
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.37,wR:.355,WZ:[2.4,1.62,.84,.06,-.72,-1.5,-2.28].map(z=>z+sh),SZ:-3.0+sh,SY:.72,SR:.33,IZ:2.98+sh,IY:.6,IR:.3,RZ:[2.02,.45,-1.1,-2.5].map(z=>z+sh),RY:.95,RR:.09,teeth:12});
    profMesh(root,[[zf-.5,fy-.03],[zr+.1,fy-.03],[zr,fy-.18],[zr,.48],[zr+.3,.42],[zf-.95,.42],[zf-.1,.84]],hb*2,0,mat);
    // casamata: glacis bajo, plancha inclinada hasta el techo, techo plano, pared de atrás
    hullBox(root,mat,{secs:[[zf-.02,sw-.3,sw-.32,.84,.98],[zf-.5,sw,sw-.08,fy-.06,1.45],[zf-1.35,sw,sw-.1,fy-.06,rf],[zC,sw,sw-.1,fy-.06,rf]]});
    hullBox(root,mat,{secs:[[zC+.03,sw,sw-.1,fy-.06,deck],[zr+.2,sw,sw-.1,fy-.06,deck],[zr+.02,sw-.04,sw-.16,fy,deck-.15]]});
    box(root,sw*2-.25,.03,.04,0,rf-.01,zC+.01,darkMat);
    for(const sx of [-1,1]){ st(box(root,.035,.34,L-1.6,sx*(sw+.01),fy-.12,-.5,new THREE.MeshLambertMaterial({color:0x2c2c2a}))); for(let k=0;k<7;k++) box(root,.05,.05,.05,sx*(sw+.03),fy-.03,zf-1.9-k*.72,darkMat);
      H.headlight(root,sx*(sw-.32),1.32,zf-.42); H.shackle(root,sx*.75,.72,zf-.02,.85); H.tailL(root,sx*(sw-.2),deck-.15,zr-.01); H.shackle(root,sx*.75,.66,zr-.03,.8); }
    // costado izquierdo: rejilla del escape atrás de la casamata; barras de remolque a los costados
    { const g=rbox(root,.08,.4,1.15,sw+.02,deck-.25,zr+1.35,darkMat,.02); for(let i=0;i<7;i++) box(root,.03,.32,.04,sw+.07,deck-.25,zr+.85+i*.16,_steel); }
    for(const sx of [-1,1]){ tube(root,[sx*(sw+.04),1.6,zf-1.0],[sx*(sw+.04),1.6,zC-.2],.03,_steel); tube(root,[sx*(sw+.04),1.78,zf-1.15],[sx*(sw+.04),1.78,zC-.1],.03,_steel); }
    // techo de la casamata: escotillas del conductor y del mecánico, periscopios, baliza
    { cyl(root,.3,.32,.06,.6,rf+.03,zf-1.65,14,mat); for(const a of [-.4,0,.4]) epis(root,.6+Math.sin(a)*.34,rf+.08,zf-1.65+Math.cos(a)*.32,a,mat); }
    rbox(root,.7,.05,.6,-.15,rf+.025,-.05,mat,.02); box(root,.05,.04,.5,-.48,rf+.05,-.05,darkMat);
    cyl(root,.035,.035,.32,.95,rf+.16,zf-2.25,6,darkMat); { const b=cyl(root,.07,.06,.12,.95,rf+.36,zf-2.25,10,new THREE.MeshStandardMaterial({color:0xff8a10,emissive:0x552200,roughness:.4})); }
    for(let i=0;i<3;i++) rx(cyl(root,.07,.07,.4,sw-.15,rf-.35,zf-1.9-i*.2,10,darkMat),0).rotation.z=Math.PI/2;   // tubos estibados al costado
    // cubierta del motor: rejillas, rueda de repuesto a la izquierda, popa con la chapa y las luces
    H.grille(root,-.1,deck+.01,zr+1.1,1.9,1.0,10,mat); H.grille(root,-.1,deck+.01,zr+2.25,1.9,.75,8,mat);
    { const w=cyl(root,.36,.36,.24,.85,deck+.13,zr+1.75,20,_rub); cyl(root,.28,.28,.26,.85,deck+.13,zr+1.75,16,mat); }
    rbox(root,1.6,.3,.25,0,deck-.25,zr-.08,mat,.04); for(const sx of [-1,1]) box(root,.3,.12,.5,sx*.55,deck+.06,zr+.3,mat);
    // pala adelante: hoja inclinada a todo el ancho con su filo, brazos y cilindros
    { const bz=zf+.32, bw=W-.08; const h=rbox(root,bw,.75,.07,0,.62,bz,mat,.02); h.rotation.x=-.45; box(root,bw,.08,.14,0,.3,bz+.15,darkMat);
      for(let i=0;i<5;i++) box(root,.05,.5,.18,-bw/2+.25+i*(bw-.5)/4,.68,bz-.12,mat);
      for(const sx of [-1,1]){ rod(root,[sx*(sw-.12),.5,bz-.1],[sx*(sw-.12),.62,zf-.95],mat,1.8); rod(root,[sx*.6,.85,bz-.15],[sx*.6,1.25,zf-.45],darkMat,1.3); } }
    // grúa: viga cajón abisagrada adelante a la derecha (-x), acostada hacia atrás hasta pasar la popa, con su caballete de descanso y el gancho
    { const px=-(sw-.32), py=rf+.25, pz=zf-1.25, ex=-(sw-.45), ey=rf+.08, ez=zr-.25, len=Math.hypot(ex-px,ey-py,ez-pz);
      { const b=rbox(root,.32,.36,len,(px+ex)/2,(py+ey)/2,(pz+ez)/2,mat,.03); b.rotation.order='YXZ'; b.rotation.y=Math.atan2(px-ex,pz-ez); b.rotation.x=-Math.atan2(py-ey,Math.hypot(px-ex,pz-ez));
        for(const sy of [-1,1]) box(b,.34,.03,len-.3,0,sy*.17,0,darkMat); }
      box(root,.55,.42,.5,px,rf+.12,pz+.05,darkMat); rz(cyl(root,.12,.12,.6,px,py,pz,12,_steel),Math.PI/2);       // bisagra en el techo
      tube(root,[px+.25,rf+.05,pz-.35],[px+.1,py+.05,pz-1.2],.075,darkMat);                                     // cilindro de levante
      { const rz0=zr+.75; for(const dx of [-.28,.28]) tube(root,[ex+dx,deck,rz0],[ex,ey+(py-ey)*((rz0-ez)/(pz-ez))-.2,rz0],.05,darkMat); box(root,.7,.06,.12,ex,deck+.03,rz0,darkMat); }   // caballete
      { const hy=ey-.05; rbox(root,.36,.42,.32,ex,hy,ez-.05,mat,.04); rz(cyl(root,.17,.17,.12,ex,hy-.05,ez-.2,14,darkMat),Math.PI/2); box(root,.22,.28,.16,ex,hy-.45,ez-.22,darkMat);
        for(const sx of [-1,1]) tube(root,[ex+sx*.06,hy-.15,ez-.22],[ex+sx*.06,hy-.33,ez-.22],.012,darkMat); } }
    // la "torre" es el aro del jefe con la MG3, adelante a la izquierda
    const tur=new THREE.Group(); tur.position.set(I.tx||0,rf,M.tz); root.add(tur); const th=M.th;
    { const c=cyl(tur,.42,.44,th,0,th/2,0,18,mat); c.userData.turShell=1; for(let i=0;i<6;i++){ const a=i/6*Math.PI*2+.3; epis(tur,Math.sin(a)*.43,th*.6,Math.cos(a)*.43,a,mat); } cyl(tur,.36,.38,.05,0,th+.02,-.05,16,mat); }
    const gy=th+.32, G=gunMount(t,tur,0,gy,.2,M.gl,M.gr,mat,{shield:false}); rbox(G.gp,.12,.16,.5,0,0,-.12,darkMat,.02); rx(cyl(G.barrel,M.gr*1.6,M.gr*1.6,.45,0,0,.25,8,darkMat),Math.PI/2);
    box(tur,.05,.3,.06,0,th+.15,.14,darkMat);
    H.antenna(t,tur,-.2,th,-.35,2.3);
    H.finish(t,M,I,tur,G,rf,{gy,cup:0,drvZ:zf-1.65,glL:.8});
    t.seatPos.driver=V3(.6,rf-.6,zf-1.65); t.seatPos.engine=V3(0,deck*.6,zr+1.4); t.seatPos.trans=V3(0,.7,zr+.5);
    t.hTop=rf; t.topH=rf+th+.55; }

  // =================================== VT-55A (rescate soviético sobre el T-55) ===================================
  // referencia: "VT-55 Russian ARV" de VJM787 en Wargaming3D (fotos del modelo impreso; solo para mirar). Chasis del T-55A sin torre:
  // 5 ruedas grandes sin rodillos, motriz atrás; casco con la cabina de la tripulación adelante, plataforma de carga con piso de reja
  // (repuestos de hasta 3 t), el snorkel acostado sobre la cubierta, la grúa de 1,5 t plegada sobre el costado izquierdo, pala adelante
  // y la chapa de anclaje rebatible atrás; DShK en la cúpula del jefe.
  function vt55(t,M,mat,root,lkL,lkR){ const H=U(), I=M.w2, L=M.L, W=M.W, zf=L/2-.3, zr=-L/2+.05, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.03, hb=tx-tw/2-.05, fy=.98, sw=W/2-.02, cab=I.cab;
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.41,wR:.405,WZ:[2.0,1.15,.3,-.55,-1.45],SZ:-2.45,SY:.7,SR:.32,IZ:2.62,IY:.56,IR:.3,single:1,holes2:6,noArm:1,teeth:13});
    profMesh(root,[[zf-.3,fy-.03],[zr+.1,fy-.03],[zr,fy-.2],[zr,.48],[zr+.3,.42],[zf-.85,.42],[zf,.82]],hb*2,0,mat);
    // casco del T-55: glacis inclinado, cubierta plana, popa
    hullBox(root,mat,{secs:[[zf+.02,sw-.35,sw-.38,.8,.92],[zf-.95,sw-.06,sw-.12,fy-.06,deck],[zr+.2,sw-.06,sw-.12,fy-.06,deck],[zr+.02,sw-.1,sw-.18,fy,deck-.12]]});
    for(const sx of [-1,1]){ st(box(root,(W/2-sw)+.12,.03,L-.7,sx*(sw-.02),fy,-.25,mat)); H.headlight(root,sx*(sw-.4),deck-.06,zf-.9); H.shackle(root,sx*.65,.62,zf+.06,.8); H.shackle(root,sx*.65,.6,zr-.02,.75); }
    // rompeolas en V en el glacis
    for(const sx of [-1,1]){ const r=box(root,1.25,.12,.04,sx*.55,1.2,zf-.42,mat); r.rotation.y=sx*.35; r.rotation.x=-.3; }
    // cabina de la tripulación adelante (más alta), con la cúpula del jefe a la izquierda y la escotilla del conductor
    hullBox(root,mat,{secs:[[zf-.98,sw-.25,sw-.38,deck-.02,cab-.05],[zf-1.12,sw-.25,sw-.4,deck-.02,cab],[zf-2.25,sw-.25,sw-.4,deck-.02,cab]]});
    cyl(root,.28,.3,.06,-.55,cab+.03,zf-1.5,14,mat); for(const a of [-.4,0,.4]) epis(root,-.55+Math.sin(a)*.32,cab+.08,zf-1.5+Math.cos(a)*.3,a,mat);
    for(let i=0;i<4;i++) box(root,.18,.14,.04,-.9+i*.6,cab-.2,zf-1.0,lens);
    // cubierta: rejillas del motor atrás, plataforma de carga con reja al medio-izquierda
    H.grille(root,0,deck+.01,zr+.75,1.9,.9,9,mat);
    { const px=.5, pz=-.35, pw=1.5, pl=1.7, g=new THREE.Group(); g.position.set(px,deck,pz); root.add(g);
      box(g,pw,.03,pl,0,.02,0,darkMat); for(let i=0;i<9;i++) box(g,.02,.04,pl,-pw/2+i*pw/8,.04,0,_steel); for(let i=0;i<9;i++) box(g,pw,.04,.02,0,.04,-pl/2+i*pl/8,_steel);
      for(const sx of [-1,1]){ box(g,.05,.32,pl,sx*pw/2,.18,0,mat); } box(g,pw,.32,.05,0,.18,-pl/2,mat); box(g,pw,.32,.05,0,.18,pl/2,mat);
      rbox(g,.5,.35,.4,-.3,.22,.35,_cv,.05); box(g,.4,.3,.5,.3,.2,-.35,_steel); }
    // snorkel acostado sobre la derecha con sus abrazaderas, y el aro de la punta
    { const sx=-.75, z0=zf-2.1, z1=zr+.35, y=cab+.12; const c=rx(cyl(root,.17,.17,z0-z1,sx,y,(z0+z1)/2,14,mat),Math.PI/2);
      rx(cyl(root,.21,.21,.08,sx,y,z1+.05,14,darkMat),Math.PI/2); for(const z of [z0-.3,z1+.6]){ box(root,.5,y-deck,.1,sx,(y+deck)/2-.08,z,mat); } }
    // grúa de 1,5 t plegada sobre el costado izquierdo: viga reticulada, poste y gancho
    { const x=sw-.2, y=deck+.42, z0=zf-2.3, z1=zr+.25; for(const dy of [-.12,.12]) tube(root,[x,y+dy,z0],[x,y+dy,z1],.035,mat);
      for(let i=0;i<=10;i++){ const z=z0+(z1-z0)*i/10; tube(root,[x,y-.12,z],[x,y+.12,z+(z1-z0)/20],.018,mat); }
      cyl(root,.09,.11,.45,x,deck+.2,z0+.1,10,mat); box(root,.12,.2,.14,x,y-.2,z1-.08,darkMat); for(const z of [z0-.6,-1.0]) box(root,.08,.36,.08,x,deck+.18,z,darkMat); }
    // tanques de combustible y cajones en el guardabarros derecho, barras de remolque, tronco
    for(const [z,l] of [[1.3,.8],[.25,.8]]){ const tk=rz(cyl(root,.2,.2,l,-(sw+.03),fy+.2,z,12,mat),0); tk.rotation.x=Math.PI/2; }
    rbox(root,.4,.32,.9,-(sw+.02),fy+.17,-.9,mat,.03); rbox(root,.4,.32,.9,sw+.02,fy+.17,.6,mat,.03);
    for(const sx of [-1,1]) tube(root,[sx*(sw+.06),fy+.45,.9],[sx*(sw+.06),fy+.45,-1.9],.035,_steel);
    { const lg=rz(cyl(root,.12,.12,W-.5,0,deck+.1,zr+.18,10,_wd),Math.PI/2); }
    // pala adelante y chapa de anclaje rebatible atrás (levantada)
    { const bz=zf+.38, bw=W-.25; const h=rbox(root,bw,.7,.07,0,.6,bz,mat,.02); h.rotation.x=-.5; box(root,bw,.08,.14,0,.28,bz+.16,darkMat);
      for(const sx of [-1,1]) rod(root,[sx*(sw-.3),.5,bz-.1],[sx*(sw-.3),.65,zf-.6],mat,1.8); }
    { const sp=rbox(root,W-.7,.7,.06,0,deck+.15,zr-.28,mat,.02); sp.rotation.x=.55; for(let i=0;i<5;i++) box(root,.05,.12,.12,-(W-.9)/2+i*(W-.9)/4,deck-.2,zr-.42,darkMat); }
    // la "torre" es la cúpula del jefe con la DShK
    const tur=new THREE.Group(); tur.position.set(I.tx||0,cab,M.tz); root.add(tur); const th=M.th;
    { const c=cyl(tur,.36,.38,th,0,th/2,0,16,mat); c.userData.turShell=1; for(let i=0;i<5;i++){ const a=i/5*Math.PI*2+.3; epis(tur,Math.sin(a)*.37,th*.6,Math.cos(a)*.37,a,mat); } }
    const gy=th+.3, G=gunMount(t,tur,0,gy,.2,M.gl,M.gr,mat,{shield:false}); rbox(G.gp,.14,.18,.55,0,0,-.14,darkMat,.02); rx(cyl(G.barrel,M.gr*1.6,M.gr*1.6,.4,0,0,.25,8,darkMat),Math.PI/2);
    rx(cyl(G.barrel,M.gr*1.4,M.gr*2.0,.14,0,0,M.gl-.05,10,darkMat),Math.PI/2);
    box(tur,.05,.28,.06,0,th+.14,.14,darkMat);
    H.antenna(t,tur,.25,th,-.3,2.2);
    H.finish(t,M,I,tur,G,cab,{gy,cup:0,drvZ:zf-1.4,glL:.8});
    t.seatPos.driver=V3(.5,cab-.6,zf-1.4); t.seatPos.engine=V3(0,deck*.6,zr+1.0); t.seatPos.trans=V3(0,.7,zr+.4);
    t.hTop=cab; t.topH=cab+th+.55; }
})();
