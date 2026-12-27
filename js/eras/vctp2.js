/* ---------- TAM VCTP rehecho con el perfil a escala y fotos del Ejército (27/12/2026, sigue el paso 3 del realismo) ----------
   Referencias, solo para mirar: el dibujo de P. J. Gómez y las fotos del artículo "VCTP" de Tank Encyclopedia (~259 px por metro en el recorte de trabajo).
   Casco más alto que el del TAM y con otros costados; de ahí salen también los datos: cañón +60/−11, tres troneras y cuatro Wegmann de 77 mm por lado,
   MAG en el techo de la torre y MAG a control remoto (TPA-1) atrás. x positiva = izquierda (conductor). I.ref: vctp2 (también reemplaza a `vctp`). */
(()=>{
  if(!window.HORST2||!window.GF44) return;
  const {gear,rbox,add,geo,pipe,bolts,weld,epis,shovel,pick,bar,clamp,joinGun,roundPoly}=DET3, {_steel,_rub,_cv,_red,lens}=DET3.M, {polyMesh,grp,lift,rx,rz,st,ns}=HORST2;
  const negro=new THREE.MeshLambertMaterial({color:0x23241f}), naranja=new THREE.MeshLambertMaterial({color:0xb8541a});

  function vctp2(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, W=M.W, deck=I.deck, tw=I.trW, sw=W/2-.03, tx=W/2-tw/2-.05, hb=tx-tw/2-.05, fy=1.255, ht=1.2, tz=M.tz;
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.375,wR:.335,WZ:[2.02,1.248,.468,-.308,-1.092,-1.872],SZ:2.81,SY:.8,SR:.3,IZ:-2.7,IY:.77,IR:.31,RZ:[1.67,.11,-1.455],RY:.99,RR:.115});
    // ---- casco: trompa en pico, frente largo a 12 grados, techo alto y parejo hasta la popa ----
    const zN=3.36, yN=1.3, zG=.75, zR=-3.24, gA=Math.atan((deck-yN)/(zN-zG)), Y=z=>yN+(zN-z)/(zN-zG)*(deck-yN);
    roundPoly(profMesh(root,[[zN-.02,fy-.02],[zR+.06,fy-.02],[zR+.1,.62],[zR+.4,.44],[2.75,.44],[3.1,.72],[zN-.02,yN-.1]],hb*2,0,mat),.03);
    { const RT=(z,b,h,y0,y1)=>[[-b,y0,z],[b,y0,z],[h,y1,z],[-h,y1,z]], hl=fixWindingBT(loftBT(root,[RT(zN,sw-.42,sw-.45,fy-.05,yN),RT(zN-.42,sw,sw-.06,fy-.05,Y(zN-.42)),RT(zG,sw,ht,fy-.05,deck),RT(zR+.02,sw,ht,fy-.05,deck),RT(zR-.07,sw-.1,ht-.02,fy-.03,deck-.03)],mat,true)); roundPoly(hl,.03); hl.userData.hullSide=1; }
    const G0=(x,z,y=0)=>{ const g=grp(root,x,Y(z)+y,z); g.rotation.x=gA; return g; };
    weld(root,[-hb-.2,yN+.005,zN],[hb+.2,yN+.005,zN],mat);
    // tapa del motor en el frente derecho, con bisagras y manijas; rompeolas y tapas chicas
    { const g=G0(-.42,1.75,.004); rbox(g,1.5,.026,1.55,0,0,0,mat,.012); bolts(g,[-.66,-.22,.22,.66].flatMap(x=>[-.7,.7].map(z=>[x,.02,z])).concat([-.35,0,.35].flatMap(z=>[-.7,.7].map(x=>[x,.02,z]))),'y',.018); for(const [x,z] of [[-.45,.45],[.45,.45],[-.45,-.45],[.45,-.45]]) lift(g,x,.015,z,mat); for(const x of [-.5,.5]) rz(cyl(g,.03,.03,.2,x,.03,-.79,10,mat),Math.PI/2);
      const q=G0(.25,2.65,.0); rbox(q,.34,.03,.24,0,.012,0,mat,.01); bolts(q,[-.13,.13].flatMap(x=>[-.08,.08].map(z=>[x,.03,z])),'y',.014); const r=G0(-.62,2.72,.01); cyl(r,.1,.11,.035,0,.01,0,20,mat); cyl(r,.035,.035,.03,0,.035,0,6,_steel); for(let i=0;i<2;i++) weld(root,[-.95,Y(2.45-i*.0)+.012,2.45],[.95,Y(2.45)+.012,2.45],mat); }
    // conductor (izquierda) y, detrás, la escotilla del jefe de grupo
    { const g=G0(.72,1.62,0); cyl(g,.35,.39,.06,0,.02,0,30,mat); cyl(g,.29,.32,.045,0,.065,-.02,30,mat); lift(g,0,.085,-.02,_steel); rbox(g,.14,.06,.12,0,.05,-.36,mat,.02); for(const a of [-.62,0,.62]) epis(g,Math.sin(a)*.43,.055,Math.cos(a)*.43,a,mat);
      const j=G0(.8,.98,0); j.rotation.x=gA*.6; cyl(j,.27,.3,.05,0,.02,0,28,mat); cyl(j,.23,.25,.04,0,.06,0,28,mat); lift(j,0,.075,0,_steel); rz(cyl(j,.025,.025,.16,0,.055,-.27,10,mat),Math.PI/2); }
    for(const s of [-1,1]){ // faros en su defensa, balizas, espejos y ganchos de la trompa
      { const g=grp(root,s*.98,Y(3.1),3.1); rbox(g,.3,.04,.24,0,.01,0,mat,.012); rx(cyl(g,.1,.075,.15,0,.16,.02,20,mat),Math.PI/2); rx(cyl(g,.106,.106,.022,0,.16,.095,20,_steel),Math.PI/2); rx(cyl(g,.09,.09,.012,0,.16,.107,18,lens),Math.PI/2); weld(g,[0,.02,0],[0,.09,0],mat).scale.set(3,1,3);
        for(const x of [-.15,.15]) pipe(g,[[x,.02,.13],[x,.24,.15],[x,.31,.08],[x,.28,-.06],[x,.02,-.12]],.012,mat,{n:18,s:5}); for(const [y,z] of [[.27,.13],[.31,.04]]) weld(g,[-.15,y,z],[.15,y,z],mat); }
      { const b=grp(root,s*1.32,Y(2.86)-.04,2.86); rbox(b,.12,.05,.12,0,.0,0,mat,.012); cyl(b,.04,.045,.07,0,.055,0,14,naranja); const e=pipe(root,[[s*1.3,Y(2.6)-.02,2.6],[s*1.34,Y(2.6)+.18,2.58],[s*1.42,1.74,2.5]],.012,_steel,{n:10,s:5}); const m=rx(cyl(root,.095,.095,.1,s*1.44,1.77,2.5,20,negro),Math.PI/2); st(m); st(ns(rx(cyl(root,.085,.085,.008,s*1.44,1.77,2.446,18,lens),Math.PI/2))); }
      { const h=grp(root,s*.86,.98,3.2); rbox(h,.05,.2,.2,-.055,0,0,mat,.02); rbox(h,.05,.2,.2,.055,0,0,mat,.02); rz(cyl(h,.03,.03,.19,0,0,.05,10,_steel),Math.PI/2); const k=add(h,geo('gri',()=>new THREE.TorusGeometry(.075,.019,8,16)),_steel,0,-.07,.09); k.rotation.y=Math.PI/2; k.scale.y=1.25; }
      // guardabarros de punta: chapa triangular afuera, tapa inclinada y goma
      const fal=(P,x0,x1)=>{ const V=[], n=P.length; for(const xx of [x0,x1]) for(const [z,y] of P) V.push([s*xx,y,z]); const F=[P.map((_,i)=>i),P.map((_,i)=>n+i)]; for(let i=0;i<n;i++) F.push([i,(i+1)%n,n+(i+1)%n,n+i]); return polyMesh(root,V,F,mat); };
      fal([[3.08,fy],[3.08,.86],[2.96,.82],[2.64,.88],[2.097,1.12],[2.097,fy]],sw-.005,sw+.02); fal([[-2.19,fy],[-2.19,1.09],[-2.8,.88],[-3.17,.82],[-3.17,fy]],sw-.005,sw+.02);
      for(const [a,b] of [[[3.06,.87],[2.96,.83]],[[2.95,.83],[2.64,.89]],[[2.63,.89],[2.1,1.125]],[[-2.2,1.095],[-2.8,.885]],[[-2.8,.885],[-3.16,.825]]]) weld(root,[s*(sw+.022),a[1],a[0]],[s*(sw+.022),b[1],b[0]],mat).scale.set(.9,1,.9);
      bolts(root,[[3.0,.95],[3.0,1.07],[3.0,1.19],[-3.1,.92],[-3.1,1.05],[-3.1,1.18]].map(([z,y])=>[s*(sw+.024),y,z]),'x',.014); for(const z of [2.26,-2.4]){ const g=rbox(root,.03,.06,.2,s*(sw+.012),fy+.02,z,mat,.012); }
      const fw=sw-hb+.02, mx=s*(sw+hb)/2; { const L=Math.hypot(.36,.42), g=grp(root,mx,1.07,3.25); g.rotation.x=Math.atan2(.42,.36); rbox(g,fw,.025,L,0,0,0,mat,.006); st(ns(rx(box(root,fw-.02,.3,.02,mx,.76,3.36,_rub),.38))); fal([[3.08,fy],[3.42,.88],[3.3,.78],[3.08,.82]],sw-.02,sw); }
      { const g=grp(root,mx,1.03,-3.3); g.rotation.x=.55; rbox(g,fw,.5,.025,0,0,0,mat,.008); ns(rx(cyl(g,.05,.05,.02,0,-.1,-.02,18,_red),Math.PI/2)); fal([[-3.17,fy],[-3.17,.82],[-3.42,.82],[-3.2,fy]],sw-.02,sw); }
      // ---- costado: todo cuelga de un grupo inclinado como la chapa (x hacia afuera, y hacia arriba, z a lo largo) ----
      const tilt=Math.atan((sw-ht)/(deck-fy+.05)), g=grp(root,s*(sw-(sw-ht)*.05/(deck-fy+.05)+.004),fy,0); g.rotation.z=s*tilt; const X=d=>s*d, hh=(deck-fy)/Math.cos(tilt), U=y=>(y-fy)/(deck-fy)*hh;
      for(const z of [1.5,.73,-.05,-.82,-1.6]){ rbox(g,.024,.09,.12,X(.008),.07,z,mat,.01); bolts(g,[-.03,.03].map(d=>[X(.022),.07,z+d]),'x',.012); }
      // cuatro lanzahumos Wegmann en fila sobre su soporte
      { rbox(g,.07,.05,.8,X(.035),U(1.53),1.14,mat,.012); for(const z of [1.36,.93]){ rbox(g,.03,.12,.13,X(.012),U(1.47),z,mat,.01); bolts(g,[-.035,.035].map(d=>[X(.03),U(1.46),z+d]),'x',.013); } for(let i=0;i<4;i++){ const o=grp(g,X(.1),U(1.64),1.42-i*.187); o.rotation.order='ZYX'; o.rotation.x=.75; o.rotation.z=-s*.35; cyl(o,.045,.045,.27,0,.03,0,16,mat); cyl(o,.052,.052,.022,0,.155,0,16,_steel); ns(cyl(o,.036,.036,.008,0,.168,0,14,negro)); cyl(o,.05,.05,.05,0,-.09,0,16,mat); rbox(g,.09,.05,.05,X(.05),U(1.57),1.38-i*.187,mat,.01); } }
      if(s>0){ // izquierda: bastidor de herramientas con sus dos caños
        for(const z of [.57,-.3]){ rbox(g,.05,.36,.05,X(.03),U(1.65),z,mat,.012); rbox(g,.06,.04,.13,X(.03),U(1.8),z,mat,.012); rbox(g,.06,.04,.13,X(.03),U(1.5),z,mat,.012); } for(const y of [1.68,1.57]) rx(cyl(g,.024,.024,.92,X(.06),U(y),.13,12,_steel),Math.PI/2); shovel(g,X(.05),U(1.77),.05,mat); lift(g,X(.01),U(1.78),.8,mat,Math.PI/2,.06); }
      else { // derecha: salida de aire del motor con su rejilla
        const e=grp(g,X(.02),U(1.62),.2); rbox(e,.06,.44,.72,0,0,0,mat,.02); ns(box(e,.012,.36,.62,X(.032),0,0,darkMat)); for(let i=0;i<9;i++) ns(rz(box(e,.012,.034,.62,X(.042),-.16+i*.04,0,mat),s*.5)); for(const z of [-.31,0,.31]) box(e,.02,.38,.018,X(.042),0,z,mat); bolts(e,[-.335,.335].flatMap(z=>[-.18,.18].map(y=>[X(.034),y,z])),'x',.014); }
      // tres troneras con su tapa y dos bisagras
      for(const z of [-.895,-1.285,-1.78]){ const p=grp(g,X(.012),U(1.62),z); rbox(p,.03,.23,.27,0,0,0,mat,.03); rbox(p,.03,.17,.2,X(.012),-.01,0,mat,.03); for(const d of [-.075,.075]){ rbox(p,.04,.09,.03,X(.014),.11,d,mat,.01); rx(cyl(p,.018,.018,.05,X(.026),.15,d,10,_steel),Math.PI/2); } ns(rz(cyl(p,.02,.02,.012,X(.03),-.04,0,12,_steel),Math.PI/2)); }
      // viga calada de arriba, barra de remolque y cable con sus argollas
      { const z0=-.47, z1=-2.05; rbox(g,.1,.03,z0-z1,X(.05),U(1.8),(z0+z1)/2,mat,.008); rbox(g,.02,.07,z0-z1,X(.1),U(1.775),(z0+z1)/2,mat,.008); for(let i=0;i<14;i++) ns(box(g,.006,.035,.06,X(.112),U(1.775),z0-.09-i*.108,darkMat));
        rx(cyl(g,.024,.024,1.56,X(.05),U(1.47),-1.21,12,mat),Math.PI/2); for(const z of [-.41,-2.01]) rz(cyl(g,.06,.06,.06,X(.05),U(1.47),z,18,mat),Math.PI/2); for(const z of [-.7,-1.6]){ rbox(g,.09,.13,.035,X(.04),U(1.46),z,mat,.01); }
        pipe(g,[[X(.035),U(1.41),.27],[X(.035),U(1.4),-.4],[X(.035),U(1.375),-1.3],[X(.035),U(1.41),-2.2],[X(.035),U(1.42),-2.65]],.017,_steel,{n:30,s:6}); for(const [z,d] of [[.34,1],[-2.72,-1]]){ const e=add(g,geo('oj',()=>new THREE.TorusGeometry(.055,.02,8,16)),_steel,X(.035),U(1.41),z); e.rotation.y=Math.PI/2; rx(cyl(g,.03,.024,.14,X(.035),U(1.41),z-d*.11,10,_steel),Math.PI/2); } }
      for(const [y,z] of [[1.83,-2.5],[1.83,-3.0],[1.62,-2.5],[1.62,-3.0]]) rbox(g,.02,.06,.05,X(.008),U(y),z,mat,.01); bolts(g,[1.75,1.55].flatMap(y=>[-2.3,-2.75,-3.12].map(z=>[X(.008),U(y),z])),'x',.016);
      weld(root,[s*(ht-.0),deck,zG],[s*(ht-.0),deck,zR],mat);
      // techo: escotilla larga de la tropa con sus bisagras, periscopios en el borde y luces de la popa
      { const h=grp(root,s*.68,deck,-1.38); rbox(h,.64,.05,1.2,0,.015,0,mat,.02); rbox(h,.56,.03,1.1,0,.05,0,mat,.015); rbox(h,.5,.012,.03,0,.068,0,mat,.004); for(const z of [-.42,.0,.42]){ rx(cyl(h,.026,.026,.14,s*.33,.045,z,12,mat),Math.PI/2); rbox(h,.12,.03,.1,s*.26,.065,z,mat,.01); } lift(h,-s*.18,.065,.3,_steel,Math.PI/2); lift(h,-s*.18,.065,-.3,_steel,Math.PI/2); for(const z of [.46,-.03,-.5]) epis(root,s*1.12,deck+.03,-1.41+z,s*Math.PI/2,mat); epis(root,s*1.1,deck+.02,.24,s*1.2,mat); }
      { const l=grp(root,s*1.02,deck+.06,zR+.06); rbox(l,.3,.14,.16,0,0,0,mat,.025); ns(box(l,.1,.07,.012,s*.06,0,-.084,_red)); ns(box(l,.07,.07,.012,-s*.05,0,-.084,naranja)); const p=grp(root,s*.7,deck,zR+.08); rbox(p,.18,.12,.16,0,.05,0,mat,.02); cyl(p,.045,.06,.09,0,.15,0,14,mat); cyl(p,.026,.036,.16,0,.26,0,12,negro); st(cyl(root,.006,.01,2.3,s*.7,deck+1.48,zR+.08,6,darkMat)); } }
    // ---- popa: puerta al medio, los dos radiadores en listones, enganche y grilletes ----
    { const zp=zR-.01, g=grp(root,0,1.18,zp); g.rotation.x=-.03; const d=rbox(g,.86,1.02,.07,0,.06,-.03,mat,.03); pipe(d,[[-.4,-.47,-.036],[-.4,.47,-.036],[.4,.47,-.036],[.4,-.47,-.036]],.012,mat,{closed:1,n:28,s:5}); for(const x of [-.28,.28]) rz(cyl(g,.035,.035,.2,x,-.47,-.06,12,mat),Math.PI/2); lift(d,0,.3,-.04,_steel).rotation.x=-Math.PI/2; rx(cyl(d,.04,.04,.03,.3,.1,-.045,14,_steel),Math.PI/2); rbox(d,.03,.03,.16,.3,.1,-.05,_steel,.008);
      for(const s of [-1,1]){ const r=grp(root,s*.64,1.2,zp-.02); rbox(r,.38,1.1,.07,0,0,0,mat,.02); ns(box(r,.32,1.02,.012,0,0,-.034,darkMat)); for(let i=0;i<20;i++) ns(rx(box(r,.32,.034,.014,0,-.48+i*.0505,-.045,mat),-.5)); for(const x of [-.17,.17]) box(r,.02,1.04,.03,x,0,-.045,mat);
        const h=grp(root,s*.3,.62,zp-.03); rbox(h,.05,.16,.18,-.05,0,0,mat,.02); rbox(h,.05,.16,.18,.05,0,0,mat,.02); const k=add(h,geo('gri',()=>new THREE.TorusGeometry(.075,.019,8,16)),_steel,0,-.04,-.08); k.rotation.y=Math.PI/2; }
      const e=grp(root,0,.6,zp-.02); rbox(e,.2,.16,.14,0,0,0,mat,.025); rx(cyl(e,.04,.05,.16,0,0,-.1,14,_steel),Math.PI/2); }
    { const v=grp(root,0,deck,-1.35); rbox(v,.36,.03,.9,0,.005,0,mat,.012); const q=grp(root,.0,deck,-1.95); cyl(q,.12,.14,.06,0,.02,0,20,mat); cyl(q,.15,.15,.02,0,.06,0,20,mat); }
    // ---- torreta TPA-1 a control remoto: base, columna, cabeza chata y la MAG que mira para atrás ----
    { const x=0, z=-2.58, b=grp(root,x,deck,z); cyl(b,.42,.45,.05,0,.01,0,36,mat); cyl(b,.36,.39,.05,0,.05,0,36,mat); bolts(b,Array.from({length:12},(_,i)=>{ const a=i/12*6.2832; return [Math.cos(a)*.4,.045,Math.sin(a)*.4]; }),'y',.014); epis(b,.0,.1,.33,0,mat);
      const V=[]; for(const s of [-1,1]) V.push([s*.13,.06,-.33],[s*.13,.06,.02],[s*.1,.46,-.08],[s*.1,.46,-.3]); polyMesh(b,V,[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],mat); for(const s of [-1,1]) rz(cyl(b,.07,.07,.05,s*.13,.42,-.18,18,mat),Math.PI/2);
      const c=grp(b,0,.5,-.14); const P=[[-.44,.12],[.26,.12],[.46,.02],[.34,-.1],[.06,-.12],[-.4,-.04]], Q=[]; for(const s of [-1,1]) for(const [q,y] of P) Q.push([s*(q>.3?.17:.24),y,q]); const n=P.length, F=[P.map((_,i)=>i),P.map((_,i)=>n+i)]; for(let i=0;i<n;i++) F.push([i,(i+1)%n,n+(i+1)%n,n+i]); polyMesh(c,Q,F,mat); rbox(c,.3,.03,.4,0,.125,-.05,mat,.01); lift(c,0,.13,.12,mat);
      for(const s of [-1,1]) pipe(b,[[s*.08,.52,.3],[s*.1,.5,.48],[s*.1,.34,.56],[s*.09,.22,.4],[s*.08,.34,.02]],.02,_cv,{n:24,s:6,t:.5});
      mgMount(root,x,deck+.5,z-.5,{face:Math.PI,box:false,op:false,yaw:[-Math.PI,Math.PI],pitch:[-.2,.9],mat,seat:['gunner','commander']}); }

    // ================= torre biplaza: chapas planas inclinadas, frente angosto =================
    const tur=new THREE.Group(); tur.position.set(0,deck,tz); root.add(tur); const T=y=>y-deck, gy=T(2.14), gz=.5;
    cyl(tur,.86,.88,.06,0,.0,-.0,44,darkMat);
    { const A=[[.46,.8],[.92,.2],[.92,-.46],[.6,-.815]], B=[[.36,.6],[.7,.17],[.7,-.36],[.48,-.68]], y0=T(1.905), y1=T(2.375), y2=T(2.51), V=[]; const full=(L,y)=>{ for(const [x,z] of L) V.push([x,y(z),z]); for(let i=L.length-1;i>=0;i--) V.push([-L[i][0],y(L[i][1]),L[i][1]]); };
      full(A,()=>y0); full(B,z=>z>.4?y1:y2); const F=[[0,1,2,3,4,5,6,7],[9,10,11,12,13,14],[8,9,14,15]]; for(let i=0;i<8;i++) F.push([i,(i+1)%8,8+(i+1)%8,8+i]); const m=polyMesh(tur,V,F,mat); m.userData.turShell=1;
      for(let i=0;i<8;i++){ const a=V[i], b=V[8+i]; weld(tur,a,b,mat); } bolts(tur,[-1,1].flatMap(s=>[-.4,-.05].map(z=>[s*.9,y0+.05,z])),'x',.016); }
    // hueco del cañón: cuña negra de lona, manguito fruncido y caño fino con apagallamas
    const G=gunMount(t,tur,0,gy,gz,M.gl,M.gr,mat,{shield:false}), gr=M.gr; G.bm.material=negro;
    { rbox(G.gp,.4,.3,.3,0,0,.1,negro,.05); rbox(G.gp,.3,.22,.12,0,-.01,.27,negro,.04); for(const s of [-1,1]) weld(tur,[s*.24,T(1.96),.74],[s*.24,T(2.34),.62],mat).scale.set(1.8,1,1.8); weld(tur,[-.24,T(2.34),.62],[.24,T(2.34),.62],mat).scale.set(1.8,1,1.8);
      const Z=(a,b,z0,z1,m=negro,n=16)=>rx(cyl(G.barrel,b,a,z1-z0,0,0,(z0+z1)/2,n,m),Math.PI/2), end=M.gl+.12; Z(.075,.07,.3,.36); for(let i=0;i<7;i++) Z(.062,.062,.36+i*.034,.382+i*.034); Z(.05,.05,.35,.61); Z(.034,.028,.6,.85,_steel); Z(.024,.022,.84,end-.13,_steel); Z(.024,.034,end-.14,end-.07,_steel); Z(.034,.03,end-.07,end,_steel); Z(.017,.017,end+.0,end+.004,darkMat); }
    // techo: cúpula del jefe (derecha) con siete visores y la MAG; escotilla del apuntador (izquierda) y su mira
    { const y=T(2.5), g=grp(tur,-.32,y,-.2); cyl(g,.33,.35,.09,0,.02,0,34,mat); cyl(g,.25,.27,.05,0,.09,0,30,mat); for(let k=0;k<7;k++){ const a=(k-3)*.75, q=grp(g,Math.sin(a)*.31,.075,Math.cos(a)*.31); q.rotation.y=a; rbox(q,.17,.09,.07,0,0,0,mat,.014); ns(box(q,.12,.05,.01,0,.0,.037,lens)); } lift(g,0,.11,0,_steel);
      weld(g,[.34,.0,.02],[.34,.22,.0],_steel).scale.set(3,1,3); mgMount(g,.34,.27,.05,{post:.08,cal:7.62,...MG_AA,seat:['commander']});
      const a=grp(tur,.34,y,-.22); cyl(a,.29,.31,.05,0,.01,0,32,mat); cyl(a,.25,.26,.04,0,.05,0,30,mat); lift(a,0,.065,0,_steel); rz(cyl(a,.026,.026,.18,0,.05,-.28,10,mat),Math.PI/2); for(const q of [-.55,.0,.55]) epis(a,Math.sin(q)*.36,.03,Math.cos(q)*.36,q,mat);
      const m=grp(tur,-.2,T(2.46),.36); rbox(m,.22,.16,.2,0,.05,0,mat,.03); ns(box(m,.15,.09,.012,0,.06,.102,lens)); rbox(m,.25,.02,.24,0,.135,.015,mat,.006); const p=grp(tur,.46,T(2.5),.12); cyl(p,.03,.035,.16,0,.05,0,12,mat); cyl(p,.045,.04,.08,0,.14,0,14,mat); }
    for(const s of [-1,1]){ rbox(tur,.05,.08,.05,s*.44,T(2.34),.46,mat,.015); const e=add(tur,geo('vcar',()=>new THREE.TorusGeometry(.04,.012,6,14)),_steel,s*.45,T(2.31),-.738); e.rotation.y=.4; }
    { const v=grp(tur,-.88,T(2.2),.16); v.rotation.z=.4; v.rotation.y=-.0; rz(cyl(v,.13,.14,.05,0,0,-.12,24,mat),Math.PI/2); rz(cyl(v,.1,.1,.02,-.03,0,-.12,22,mat),Math.PI/2); }   // portañuela para tirar las vainas
    H.antenna(t,tur,.42,T(2.5),-.56,1.9);
    H.finish(t,M,I,tur,G,deck,{gy,cup:0,drvZ:1.62,glL:1.8,engF:1}); t.topH=deck+.85; joinGun(t); t.seatPos.driver=new THREE.Vector3(.72,deck-.55,1.5); }

  GF44.setM('vctp',{L:6.83,W:3.29,H:2.68,tz:-.08,tw:1.84,th:.63,tl:1.63,gl:1.875,gr:.02,numZ:-.1},{deck:1.88,trW:.46,ref:'vctp2'});
  if(VEH.vctp){ VEH.vctp.elevMax=60; VEH.vctp.depr=11; }
  GF44.REFS.vctp2=GF44.REFS.vctp=vctp2;
})();
