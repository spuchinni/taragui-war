/* ---------- Cañones y antiaéreos de la Guerra Fría y la actualidad (30/12/2026; usa T5, T7, T8, T10 y T17) ----------
   Los que arman los puntos capturados en los mapas modernos: Czekalski 105 mm (Argentina), M40 de 106 mm, MT-12 de 100 mm, ZU-23-2 y el Rheinmetall doble de 20 mm.
   Datos en gm3-datos.js; formas miradas en fotos y en vistas de Sketchfab (solo de referencia). z = adelante, x positiva = izquierda (el apuntador). */
(()=>{
  if(!window.T17||!window.T10||typeof buildFieldGun!=='function') return;
  const {rbox,add,geo,pipe,bolts}=DET3, {_steel,_rub,_wd,_cv}=DET3.M, {grp,ns}=HORST2, {prisma,tubo,negro}=T5, {disco}=T7, {cilX,cilZ}=T8, {circ}=T10, {placa,volante,mira,cierra,unir,proyectil,rueda,base,cierre,D,laton}=T17;
  const latonM=new THREE.MeshLambertMaterial({color:0xb08a3c}), es=(k,M)=>VEH[k]&&VEH[k].m===M;
  // servidores: [x, z, giro, brazo izq., brazo der., 'rod'|'sit'|'pie', alto de la cadera, lleva proyectil]
  function gente(t,root,L,tur){ t.deco=[]; for(const [x,z,ry,a,b,m,h,q] of L){ const P=personMesh({kind:'rifle',team:t.team,nat:(t.crew&&t.crew.nation)||t.T.nation}), p=P.parts; P.g.rotation.y=ry; if(p.wep) p.wep.visible=false;
      if(m==='rod'){ p.hip.position.y=.62; p.legL.rotation.x=-1.2; p.legR.rotation.x=-.2; } else if(m==='sit'){ p.hip.position.y=h; p.legL.rotation.x=p.legR.rotation.x=-1.35; } if(window.PIERNAS) PIERNAS(p,m); p.armL.rotation.x=a; p.armR.rotation.x=b;
      if(q){ const c=proyectil(p.torso,.3,-.02,.36,.05,.72,0,latonM); c.traverse(o=>{ o.castShadow=false; }); c.rotation.z=Math.PI/2; if(window.fundir) fundir(c); }
      const S=m==='sit'&&tur; P.g.position.set(x,S?-tur.position.y:0,z); (S?tur:root).add(P.g); t.deco.push(P.g); } }
  const asientos=(t,y)=>{ t.seatPos={gunner:V3(.55,.9,-.5),loader:V3(-.6,.9,-.6),commander:V3(1.2,1,-.9),driver:V3(-1.3,1,-.9),mg1:V3(0,.9,-.6),ammo:V3(-1.3,.3,-.6),engine:V3(0,.4,-.6),trans:V3(0,.4,-.4),breech:V3(0,y,-.3)}; t.hTop=1; t.topH=1.7; t.aimH=y; t.glL=.3; };
  const cajones=(root,L,mat)=>{ for(const [x,z,r,w,l] of L){ const g=grp(root,x,0,z); g.rotation.y=r; rbox(g,w,.22,l,0,.12,0,mat,.012); for(const u of [-.32,.32]) rbox(g,w+.02,.235,.04,0,.12,l*u,_steel,.006); for(const s of [-1,1]) pipe(g,[[-.07,.13,s*(l/2+.01)],[-.05,.08,s*(l/2+.04)],[.05,.08,s*(l/2+.04)],[.07,.13,s*(l/2+.01)]],.008,_steel,{n:10,s:6}); } };
  // fusil para reglar el tiro, arriba del caño, y cierre con las toberas por donde sale el gas
  function sinRetroceso(G,S,mat){ const b=G.barrel, gp=G.gp, e=S.gl+.12;
    tubo(G,[[-.1,.5,S.r+.012,S.r+.006,mat],[.5,e-.1,S.r+.002,S.r-.004,mat],[e-.1,e,S.r+.01,S.r+.01,mat],[e,e+.004,S.cal/2,S.cal/2,negro]],30);
    tubo(G,[[-.18,-.1,S.rc,S.r+.012,mat],[-S.rec+.16,-.18,S.rc,S.rc,mat],[-S.rec+.08,-S.rec+.16,S.rc+.02,S.rc+.02,_steel],[-S.rec,-S.rec+.08,S.rc+.035,S.rc,_steel],[-S.rec-.004,-S.rec,S.rc*.62,S.rc*.62,negro]],30);
    for(const z of [-.3,-S.rec*.62]) tubo(G,[[z,z+.035,S.rc+.012,S.rc+.012,mat]],30); for(const a of circ(4,a=>a)) ns(cilZ(b,.022,.022,.012,Math.cos(a)*(S.rc-.012),Math.sin(a)*(S.rc-.012),-S.rec,10,negro));
    { const p=grp(b,-S.rc-.02,.02,-S.rec+.1); p.rotation.z=.5; rbox(p,.2,.025,.03,-.09,0,0,_steel,.006); cilZ(p,.016,.016,.1,-.19,0,0,12,_wd); }
    rbox(gp,.05,S.rc+.06,.06,0,S.rc+.02,-.12,mat,.01); rbox(gp,.05,.1,.06,0,S.r+.03,.42,mat,.01); { const y=S.rc+.1; rbox(gp,.055,.09,.46,0,y,-.08,_steel,.012); cilZ(gp,.016,.013,.95,0,y+.01,.6,14,_steel); cilZ(gp,.022,.022,.06,0,y+.01,1.06,14,_steel); rbox(gp,.035,.16,.07,0,y-.02,-.02,_steel,.008).rotation.x=.15; rbox(gp,.035,.1,.2,0,y-.02,-.38,_wd,.014); } }
  // Czekalski 105 mm: afuste de dos ruedas con dos mástiles atrás y un gato adelante
  function csr105(t,M,mat,root){ const S={gl:2.6,r:.066,rc:.105,rec:1.35,cal:.105,fy:.96}, w=.4;
    for(const s of [-1,1]){ rueda(root,'t24c',s,.72,w,w,.13,mat,'honda'); cilX(root,.035,.035,.2,s*.58,w,0,16,mat); const L=1.75, g=grp(root,s*.2,.42,-.1); g.rotation.order='YXZ'; g.rotation.y=Math.PI-s*.4; g.rotation.x=.17; cilZ(g,.036,.042,L,0,0,L/2,18,mat); for(const u of [.05,.5,.96]) cilZ(g,.046,.046,.05,0,0,L*u,18,mat); placa(g,[[-.13,.05,L],[.13,.05,L],[.1,-.2,L-.05],[-.1,-.2,L-.05]],mat,.014); pipe(g,[[-.08,.03,L-.2],[-.08,.12,L-.23],[.08,.12,L-.23],[.08,.03,L-.2]],.01,_steel,{n:12,s:7}); }
    rbox(root,.92,.09,.12,0,w,0,mat,.025); rbox(root,.44,.1,.34,0,.42,-.04,mat,.03); { const g=grp(root,0,.42,.12); g.rotation.x=.5; cilZ(g,.032,.036,.62,0,0,.3,16,mat); } cyl(root,.028,.028,.18,0,.16,.68,14,_steel); cyl(root,.11,.13,.035,0,.03,.68,24,mat);
    cyl(root,.12,.15,.2,0,.56,0,26,mat); bolts(root,circ(8,a=>[Math.cos(a)*.13,.475,Math.sin(a)*.13]),'y',.011);
    const tur=new THREE.Group(); tur.position.set(0,S.fy,0); root.add(tur); const G=gunMount(t,tur,0,0,0,S.gl,S.r*.8,mat,{shield:false}); M.gl=S.gl; horquilla(tur,S,mat); sinRetroceso(G,S,mat);
    mira(G.gp,.2,.1,-.24,mat); volante(tur,.22,-.12,-.3,.085,'z'); volante(tur,.27,-.24,-.06,.08,'x');
    cajones(root,[[-1.5,.1,.3,.34,1.05],[-1.62,-.75,-.2,.34,1.05]],mat); for(let i=0;i<2;i++) proyectil(root,-1.42+i*.16,.24+.052,.45-i*.05,.05,.8,1); return {tur,G,S}; }
  function horquilla(tur,S,mat){ cyl(tur,.13,.13,.05,0,-.29,0,26,mat); rbox(tur,.3,.05,.2,0,-.25,0,mat,.02); for(const s of [-1,1]){ prisma(tur,[[.1,-.26],[.055,.05],[-.055,.05],[-.12,-.26]],s*.135-.012,s*.135+.012,mat); cilX(tur,.036,.036,.05,s*.14,0,0,18,_steel); }
    { const g=grp(tur,0,-.24,-.06); g.rotation.x=.62; cilZ(g,.022,.022,.34,0,0,-.17,14,_steel); cilZ(g,.032,.032,.16,0,0,-.08,16,mat); } }
  // M40: trípode bajo, con la pata de adelante sobre una ruedita
  function m40rr(t,M,mat,root){ const S={gl:2.2,r:.06,rc:.1,rec:1.05,cal:.106,fy:.92};
    for(const a of [Math.PI-.62,Math.PI+.62]){ const g=grp(root,0,.52,0); g.rotation.order='YXZ'; g.rotation.y=a; g.rotation.x=.4; cilZ(g,.03,.034,1.2,0,0,.62,16,mat); cilZ(g,.04,.04,.06,0,0,.2,16,mat); cilZ(g,.028,.028,.2,0,0,1.24,14,_rub); rbox(g,.13,.03,.13,0,-.03,1.2,_steel,.008); }
    { const g=grp(root,0,.52,0); g.rotation.x=.3; cilZ(g,.034,.034,.86,0,0,.46,16,mat); for(const s of [-1,1]) rbox(root,.016,.24,.07,s*.055,.2,.88,mat,.006); disco(cilX(root,.02,.02,.14,0,.13,.88,14,_steel),'t24r',.13,0,1,.035,[[0,.6],[.55,.6],[.62,1],[1,.8],[1,-.8],[.62,-1],[.55,-.6],[0,-.6]],_rub,32); }
    cyl(root,.1,.12,.16,0,.55,0,24,mat); const tur=new THREE.Group(); tur.position.set(0,S.fy,0); root.add(tur); const G=gunMount(t,tur,0,0,0,S.gl,S.r*.8,mat,{shield:false}); M.gl=S.gl; horquilla(tur,S,mat); sinRetroceso(G,S,mat);
    mira(G.gp,.19,.09,-.2,mat); volante(tur,.2,-.12,-.26,.075,'z'); volante(tur,.25,-.24,-.04,.08,'x'); cajones(root,[[-1.35,.05,.25,.32,1.0]],mat); proyectil(root,-1.4,.29,.42,.05,.8,1); return {tur,G,S}; }
  // MT-12: escudo ancho con las puntas de arriba para atrás, caño larguísimo y freno de boca agujereado
  function mt12(t,M,mat,root){ const S=D.mt12, B=base(t,M,mat,root,S), {tur,G,T}=B, gp=G.gp, e=S.gl+.12; M.gl=S.gl;
    tubo(G,[[-.2,.9,.115,.105,mat],[.9,1.0,.105,.085,mat],[1.0,e-.72,.083,.068,mat],[e-.72,e-.66,.068,.1,mat],[e-.66,e-.03,.1,.1,mat],[e-.03,e,.1,.092,mat],[e,e+.004,.05,.05,negro]],32);
    for(let j=0;j<6;j++) for(let i=0;i<10;i++){ const a=(i+(j%2)*.5)/10*6.2832, q=ns(cyl(G.barrel,.018,.018,.012,Math.cos(a)*.098,Math.sin(a)*.098,e-.6+j*.095,8,negro)); q.rotation.z=a-Math.PI/2; }
    cierre(G,S,.3,.34,.46,mat,1); rbox(gp,.26,.12,1.3,0,-.17,.15,mat,.03); cilZ(gp,.06,.06,1.15,-.1,.17,.2,22,mat); cilZ(gp,.06,.06,1.15,.1,.17,.2,22,mat); rbox(gp,.34,.1,.06,0,.15,.74,mat,.015); for(const s of [-1,1]) rbox(gp,.02,.34,.6,s*.21,0,-.6,mat,.006);
    const y0=T(.5), y1=T(1.24), y2=T(1.6), Z=(x,y)=>.42-(y-y0)*.22-Math.max(0,Math.abs(x)-.55)*.5; for(const s of [-1,1]){ const P=L=>placa(tur,L.map(([x,y])=>[s*x,y,Z(x,y)]),mat,.014);
      P([[.17,y0],[.55,y0],[.55,y1],[.17,y1]]); P([[.55,y0],[.98,T(.72)],[1.08,y1],[.55,y1]]); P([[.0,T(1.18)],[.17,T(1.18)],[.17,y1],[.0,y1]]); P([[.17,y1],[.55,y1],[.55,T(1.54)],[.17,T(1.4)]]); P([[.55,y1],[1.08,y1],[1.1,y2],[.72,y2],[.55,T(1.54)]]);
      bolts(tur,[[.24,.56],[.46,.56],[.24,1.18],[.46,1.18],[.24,.87],[.7,.76],[.92,.84],[.72,1.18],[.98,1.18],[.7,1.5],[1.0,1.5]].map(([x,y])=>[s*x,T(y),Z(x,T(y))+.01]),'z',.014); cilX(tur,.02,.02,.4,s*.3,.02,.12,14,_steel); }
    placa(tur,[[-.17,y0,Z(0,y0)],[.17,y0,Z(0,y0)],[.17,T(.82),Z(0,T(.82))],[-.17,T(.82),Z(0,T(.82))]],mat,.014);
    { const x=.36,y=T(1.2), g=grp(tur,x,y,Z(x,y)); g.rotation.x=-.22; rbox(g,.1,.2,.012,0,0,.004,negro,.003); rbox(g,.14,.02,.02,0,.12,.01,mat,.004); } rbox(root,1.3,.26,.014,0,.34,.3,mat,.004); bolts(root,[[-.55,.42,.31],[.55,.42,.31],[-.55,.26,.31],[.55,.26,.31]],'z',.013);
    mira(gp,.36,.16,-.26,mat); volante(tur,.4,-.1,-.4,.1,'z'); volante(tur,.46,-.24,-.2,.09,'x'); cajones(root,[[-2.0,-1.0,.15,.36,1.25],[-2.15,-2.0,-.2,.36,1.25]],mat); proyectil(root,-2.0,.3,-.5,.055,1.0,1); return {tur,G,S}; }
  D.mt12={gr:.07,fy:1.06,gl:4.9,wx:1.02,wr:.5,wh:.2,rt:'honda',mx:1.25,mz:3.1,my:.52,mr:.07,gb:.75,cal:.1};

  // ---- antiaéreos dobles ----
  function montaje(t,M,mat,tur,y,dx,gl,r){ const G=gunMount(t,tur,0,y,0,gl,r*.8,mat,{shield:false}); M.gl=gl; G.bm.position.x=G.muzzle.position.x=dx; t.mz2=1; return G; }
  const gato=(root,a,d,mat,h=.26)=>{ const x=Math.sin(a)*d, z=Math.cos(a)*d; cyl(root,.024,.024,h,x,h/2+.02,z,14,_steel); cyl(root,.045,.045,.14,x,h+.02,z,18,mat); cyl(root,.12,.14,.035,x,.025,z,24,mat); const b=rbox(root,.17,.016,.022,x,h+.12,z,_steel,.005); b.rotation.y=a; };
  function zu23(t,M,mat,root){ // base triangular con tres gatos y las ruedas acostadas a los costados
    const y0=.3; for(const a of [0,2.35,-2.35]){ const g=grp(root,0,y0,0); g.rotation.y=a; prisma(g,[[0,.05],[1.16,.03],[1.2,-.03],[0,-.07]],-.09,.09,mat); for(const s of [-1,1]) rbox(g,.02,.05,.9,s*.1,.02,.6,mat,.006); gato(root,a,1.16,mat); }
    cyl(root,.5,.54,.09,0,y0+.02,0,44,mat); bolts(root,circ(14,a=>[Math.cos(a)*.47,y0+.07,Math.sin(a)*.47]),'y',.012); { const g=grp(root,0,y0,0); g.rotation.y=Math.PI; cilZ(g,.035,.04,1.3,0,-.02,.95,18,mat); const o=add(g,geo('t24arg',()=>new THREE.TorusGeometry(.06,.016,10,22)),_steel,0,-.02,1.65); o.rotation.x=Math.PI/2; }
    for(const s of [-1,1]){ const g=grp(root,s*1.02,.17,-.12); g.rotation.z=s*(Math.PI/2-.14); rueda(g,'t24z',1,0,0,.32,.17,mat,'honda'); viga(root,[s*.45,y0,-.05],[s*.92,.26,-.12],mat); }
    const tur=new THREE.Group(); tur.position.set(0,.42,0); root.add(tur); cyl(tur,.44,.46,.05,0,0,0,44,mat); rbox(tur,.86,.05,1.1,0,.03,-.18,mat,.02);
    for(const s of [-1,1]){ const g=grp(tur,s*.31,.46,0); cilX(g,.33,.33,.035,0,0,0,48,mat); cilX(g,.35,.35,.018,0,0,0,48,_steel); cilX(g,.09,.09,.08,s*.03,0,0,26,mat); bolts(g,circ(9,a=>[s*.02,Math.cos(a)*.26,Math.sin(a)*.26]),'x',.013); prisma(tur,[[.26,.04],[.14,.4],[-.14,.4],[-.3,.04]],s*.31-.02,s*.31+.02,mat);
      const c=grp(tur,s*.56,.5,.02); rbox(c,.34,.3,.46,0,0,0,mat,.02); for(const z of [-.15,0,.15]) rbox(c,.35,.31,.02,0,0,z,mat,.006); rbox(c,.36,.025,.48,0,.155,0,mat,.008); rbox(c,.05,.03,.12,s*.19,.02,0,_steel,.008); rbox(tur,.3,.03,.4,s*.54,.32,.02,mat,.01); }
    const dx=.12, G=montaje(t,M,mat,tur,.48,dx,1.9,.022), b=G.barrel, e=2.02; rbox(G.gp,.5,.2,.62,0,-.02,-.12,mat,.03); for(const s of [-1,1]){ rbox(b,.12,.17,.72,s*dx,0,-.14,_steel,.02); cilZ(b,.034,.03,.5,s*dx,0,.42,20,_steel); cilZ(b,.026,.022,e-.7,s*dx,0,.3+e/2,18,_steel); cilZ(b,.036,.042,.24,s*dx,0,e-.12,20,mat); cilZ(b,.043,.043,.03,s*dx,0,e-.02,20,_steel); ns(cilZ(b,.014,.014,.006,s*dx,0,e,14,negro)); rbox(b,.03,.05,.16,s*dx,.05,.52,_wd,.012); }
    rbox(b,.3,.03,.05,0,-.03,.72,mat,.008);
    // mira automática a la izquierda, asientos y volantes
    pipe(tur,[[.2,.5,-.1],[.24,.78,-.24],[.2,.86,-.34]],.02,mat,{n:18,s:10}); { const g=grp(tur,.2,.88,-.36); rbox(g,.2,.14,.2,0,0,0,mat,.02); cilZ(g,.03,.03,.12,0,.02,-.14,16,_rub); cilX(g,.045,.045,.08,.12,.02,.02,20,_steel); add(g,geo('t24mira',()=>new THREE.TorusGeometry(.07,.005,6,26)),_steel,0,.16,.05); }
    for(const [x,z] of [[.24,-.86],[-.24,-.86]]){ cyl(tur,.16,.14,.045,x,.2,z,24,_cv); rbox(tur,.28,.2,.03,x,.34,z-.16,_cv,.014); pipe(tur,[[x,.05,-.6],[x,.06,z],[x,.18,z]],.02,mat,{n:12,s:8}); } volante(tur,.36,.42,-.48,.11,'z'); volante(tur,-.36,.42,-.48,.11,'z');
    cajones(root,[[-1.5,-.95,.4,.28,.55],[-1.55,-1.6,-.1,.28,.55]],mat); return {tur,G,L:[[.24,-.86,0,-1.15,-1.15,'sit',.68],[-.24,-.86,0,-1.1,-1.2,'sit',.68],[-1.25,-.35,1.3,-1.0,-1.1,'rod'],[1.35,-1.0,-.25,-.3,-1.3,'pie']]}; }
  const viga=(p,a,b,mat)=>{ const A=new THREE.Vector3(...a), B=new THREE.Vector3(...b), g=grp(p,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2); g.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),B.clone().sub(A).normalize()); cilZ(g,.03,.03,A.distanceTo(B),0,0,0,16,mat); };
  function rh202(t,M,mat,root){ // tres patas largas, columna y un solo apuntador sentado atrás, entre los dos cajones grandes de munición
    const y0=.36; for(const a of [0,2.2,-2.2]){ const g=grp(root,0,y0,0); g.rotation.y=a; prisma(g,[[.1,.08],[1.35,.0],[1.38,-.07],[.1,-.1]],-.075,.075,mat); rbox(g,.18,.03,.4,0,.07,.36,mat,.01); gato(root,a,1.32,mat,.3); }
    cyl(root,.36,.42,.2,0,y0,0,40,mat); bolts(root,circ(12,a=>[Math.cos(a)*.34,y0+.105,Math.sin(a)*.34]),'y',.012);
    const tur=new THREE.Group(); tur.position.set(0,.5,0); root.add(tur); cyl(tur,.38,.38,.05,0,0,0,40,mat); prisma(tur,[[.32,.02],[.32,.1],[-1.0,.1],[-1.12,.02]],-.3,.3,mat);
    for(const s of [-1,1]){ prisma(tur,[[.22,.08],[.1,.62],[-.12,.62],[-.34,.08]],s*.2-.03,s*.2+.03,mat); cilX(tur,.09,.09,.09,s*.22,.52,0,28,mat); const c=grp(tur,s*.68,.36,-.18); prisma(c,[[.36,-.2],[.36,.1],[.2,.22],[-.4,.22],[-.4,-.2]],-.17,.17,mat); for(const z of [-.2,.1]) rbox(c,.355,.42,.022,0,.01,z,mat,.006); rbox(c,.06,.025,.18,0,.235,-.1,_steel,.008); viga(tur,[s*.28,.08,-.18],[s*.6,.16,-.18],mat); pipe(tur,[[s*.62,.58,-.1],[s*.56,.7,-.02],[s*.44,.62,.02]],.035,_steel,{n:18,s:10}); }
    const dx=.36, G=montaje(t,M,mat,tur,.52,dx,1.75,.02), b=G.barrel, e=1.87; cilX(G.gp,.06,.06,.84,0,0,0,26,mat); for(const s of [-1,1]){ rbox(b,.13,.2,.86,s*dx,0,-.16,mat,.025); rbox(b,.1,.05,.6,s*dx,.12,-.14,_steel,.012); cilZ(b,.045,.036,.32,s*dx,0,.42,22,_steel); cilZ(b,.024,.02,e-.55,s*dx,0,.27+e/2,18,_steel); cilZ(b,.026,.033,.17,s*dx,0,e-.09,20,_steel); for(const a of circ(6,a=>a)) ns(cilZ(b,.005,.005,.09,s*dx+Math.cos(a)*.031,Math.sin(a)*.031,e-.08,6,negro)); ns(cilZ(b,.012,.012,.006,s*dx,0,e,14,negro)); }
    // asiento, computadora de tiro y motorcito
    rbox(tur,.4,.06,.36,0,.24,-.82,_cv,.025); rbox(tur,.4,.4,.05,0,.46,-1.0,_cv,.025).rotation.x=-.12; rbox(tur,.34,.24,.24,0,.66,-.3,mat,.025); cilZ(tur,.045,.05,.12,0,.7,-.46,20,_rub); ns(cilZ(tur,.04,.04,.01,0,.7,-.175,20,DET3.M.lens||negro)); pipe(tur,[[-.16,.5,-.46],[-.16,.44,-.6],[.16,.44,-.6],[.16,.5,-.46]],.014,_steel,{n:20,s:8});
    rbox(tur,.46,.24,.3,0,.0,-1.2,mat,.03); cilX(tur,.05,.05,.2,.0,.14,-1.2,20,_steel); pipe(tur,[[.2,.05,-1.3],[.3,.05,-1.36],[.3,-.1,-1.36]],.02,_steel,{n:12,s:8});
    cajones(root,[[-1.75,-.7,.35,.3,.6],[-1.7,-1.4,-.1,.3,.6]],mat); return {tur,G,L:[[0,-.78,0,-1.1,-1.1,'sit',.8],[-1.45,-.2,1.2,-1.0,-1.15,'rod'],[1.5,-.9,-.3,-.3,-1.35,'pie']]}; }

  const HACE={csr105,m40rr,mt12}, GENTE={csr105:[[.58,-.42,0,-1.3,-1.3,'rod'],[-.62,-.7,.25,-1.0,-1.2,'rod'],[1.35,-.7,-.15,-.3,-1.45,'pie'],[-1.25,-.5,.7,-.9,-.9,'rod',0,1]],mt12:[[.62,-.75,0,-1.3,-1.3,'rod'],[-.62,-1.15,.2,-1.0,-1.2,'rod'],[1.75,-1.3,-.12,-.3,-1.45,'pie'],[-1.5,-1.5,.6,-.9,-.9,'rod',0,1]]}; GENTE.m40rr=GENTE.csr105;
  const _b=buildFieldGun; buildFieldGun=function(t,M,mat,root){ const k=Object.keys(HACE).find(k=>es(k,M)); if(!k) return _b.apply(this,arguments); const B=HACE[k](t,M,mat,root); cierra(t,B.tur,B.G,mat); unir(t,root,B); gente(t,root,GENTE[k]);
    collider(B.tur,k==='mt12'?2.1:.7,k==='mt12'?1.1:.5,.4,0,0,.2,t,'turret'); collider(root,1.7,.9,k==='mt12'?3.4:1.8,0,.45,k==='mt12'?-1.3:-.6,t,'hull'); asientos(t,B.S.fy); };
  const AA={zu23,rh202}, _a=buildAA; buildAA=function(t,M,mat,root){ const k=Object.keys(AA).find(k=>es(k,M)); if(!k) return _a.apply(this,arguments); const B=AA[k](t,M,mat,root); cierra(t,B.tur,B.G,mat); unir(t,root,B); gente(t,root,B.L,B.tur);
    collider(B.tur,1.4,.8,1.1,0,.4,-.2,t,'turret'); collider(root,2,.5,2,0,.25,0,t,'hull'); asientos(t,.95); };
  window.T24={HACE,AA};
})();
