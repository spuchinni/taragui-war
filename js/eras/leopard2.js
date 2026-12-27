/* ---------- Leopard 2A4 rehecho con cantos redondeados y piezas de verdad (26/12/2026, sigue el paso 3 del realismo) ----------
   Referencias, solo para mirar: las fotos de "Leopard 2A4 in Spanish Service" y "Leopard 2 Kampfwertsteigerung" de Tank Encyclopedia.
   Lo que estaba mal en el de gfria44b.js: la mira EMES 15 iba en una caja sobre el techo (en el 2A4 está metida en un hueco del frente derecho),
   los lanzafumígenos eran una fila (son dos de cuatro por lado) y el cañón sobresalía 3,4 m del casco (son 2: 9,67 m contra 7,7 m).
   polyMesh(): poliedro por caras [puntos, normal hacia afuera]; sirve para formas cóncavas como el hueco de la EMES, que loft no puede. */
(()=>{
  if(!window.DET3||!window.GF44) return;
  const {gear,rbox,add,geo,pipe,bolts,weld,epis,shovel,pick,bar,clamp,joinGun,roundPoly}=DET3, {_steel,_rub,_cv,_wd,_red,lens}=DET3.M;
  const rx=(m,a)=>{ m.rotation.x=a; return m; }, rz=(m,a)=>{ m.rotation.z=a; return m; }, st=m=>{ m.userData.stand=1; return m; };

  function polyMesh(p,faces,mat,r,seg=2){ const pos=[], a=new THREE.Vector3(), b=new THREE.Vector3();
    for(const [F,n] of faces){ for(let i=1;i<F.length-1;i++){ const A=F[0], B=F[i], C=F[i+1]; a.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]); b.set(C[0]-A[0],C[1]-A[1],C[2]-A[2]); a.cross(b);
        const ok=a.x*n[0]+a.y*n[1]+a.z*n[2]>=0; pos.push(...A,...(ok?B:C),...(ok?C:B)); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); const m=add(p,g,mat); return roundPoly(m,r,seg); }
  window.DET3.polyMesh=polyMesh;

  // ventilador del radiador: marco, aros y paletas
  function fan(p,x,y,z,r,mat){ const g=st(new THREE.Group()); g.position.set(x,y,z); p.add(g); cyl(g,r+.07,r+.09,.05,0,.015,0,32,mat); cyl(g,r,r,.012,0,.042,0,28,darkMat);
    for(const k of [1,.78,.56,.34]){ const t=add(g,geo('vt'+(r*k).toFixed(2),()=>new THREE.TorusGeometry(r*k,.011,5,28)),mat,0,.052,0); t.rotation.x=Math.PI/2; t.castShadow=false; }
    for(let i=0;i<12;i++){ const a=i/12*Math.PI*2, b=box(g,.018,.018,r*.8,Math.sin(a)*r*.6,.05,Math.cos(a)*r*.6,mat); b.rotation.y=a; b.castShadow=false; } cyl(g,r*.2,r*.22,.05,0,.05,0,16,mat); }
  // eslabón de hielo en cruz (los que van en el glacis)
  function icer(g,x,z){ for(const a of [.75,-.75]){ const b=box(g,.05,.045,.25,x,.05,z,_steel); b.rotation.y=a; } box(g,.09,.05,.09,x,.055,z,_steel); }

  function leo2(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.07, hb=tx-tw/2-.05, fy=1.1, sw=W/2-.07, ht=sw-.17;
    const WZ=[2.6,1.82,1.02,.27,-.52,-1.3,-2.08];
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.36,wR:.35,WZ,SZ:-3.2,SY:.78,SR:.34,IZ:3.27,IY:.68,IR:.3,RZ:[2.3,.7,-.9,-2.4],RY:.98,RR:.1});
    // ---- casco: trompa baja, glacis casi acostado, costado superior apenas inclinado ----
    const zN=zf-.12, yN=1.2, zG=1.75, gA=Math.atan((deck-yN)/(zN-zG));
    roundPoly(profMesh(root,[[zN,yN-.02],[zr+.1,yN-.02],[zr,fy-.1],[zr,.62],[zr+.35,.42],[2.9,.42],[zN+.04,1.0]],hb*2,0,mat),.03);
    const RT=(z,b,h,y0,y1)=>[[-b,y0,z],[b,y0,z],[h,y1,z],[-h,y1,z]], hull=fixWindingBT(loftBT(root,[RT(zN-.45,sw,sw-.03,fy-.02,yN+.45*Math.tan(gA)),RT(zG,sw,ht,fy-.02,deck),RT(zr+.02,sw,ht,fy-.02,deck)],mat,true));
    roundPoly(hull,.035); hull.userData.hullSide=1;
    const nose=polyMesh(root,(()=>{ const x=hb, y=z=>yN+(zN-z)*Math.tan(gA), a=zN, b=zN-.5; return [[[[-x,1,a],[x,1,a],[x,y(a),a],[-x,y(a),a]],[0,0,1]],[[[-x,y(a),a],[x,y(a),a],[x,y(b),b],[-x,y(b),b]],[0,1,0]],[[[x,1,a],[x,1,b],[x,y(b),b],[x,y(a),a]],[1,0,0]],[[[-x,1,a],[-x,1,b],[-x,y(b),b],[-x,y(a),a]],[-1,0,0]],[[[-x,1,a],[x,1,a],[x,1,b],[-x,1,b]],[0,-1,0]],[[[-x,1,b],[x,1,b],[x,y(b),b],[-x,y(b),b]],[0,0,-1]]]; })(),mat,.03); nose.userData.hullSide=1;
    const G0=(x,z)=>{ const g=st(new THREE.Group()); g.position.set(x,yN+(zN-z)*Math.tan(gA),z); g.rotation.x=gA; root.add(g); return g; };
    // antideslizante oscuro en paños, como en la foto de arriba
    const pad=new THREE.MeshLambertMaterial({color:0x2e2f2a,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    { const pg=geo('pad',()=>{ const g=new THREE.PlaneGeometry(1,1); g.rotateX(-Math.PI/2); return g; }), P=(x,z,w,l)=>{ const g=G0(x,z), m=new THREE.Mesh(pg,pad); m.scale.set(w,1,l); m.position.y=.006; m.receiveShadow=true; m.userData.stand=1; g.add(m); };
      for(const x of [-.15,.35]) P(x,2.75,.42,.34); for(const x of [.95,1.3]) for(const z of [2.35,2.75]) P(x,z,.3,.3); for(const x of [-1.32]) for(const z of [2.35,2.75]) P(x,z,.24,.3); P(.6,2.25,.42,.3); }
    // conductor a la derecha: tapa grande con pivote, 3 periscopios
    { const g=G0(-.68,2.2); cyl(g,.4,.43,.045,0,.012,0,28,mat); const d=add(g,geo('l2d',()=>new THREE.CylinderGeometry(.35,.37,.05,28)),mat,0,.05,0); rbox(g,.3,.05,.2,.4,.03,-.14,mat,.02); cyl(g,.06,.07,.09,.52,.03,-.18,14,mat);
      for(const a of [-.55,0,.55]) epis(g,Math.sin(a)*.44,.05,Math.cos(a)*.44,a,mat); pipe(g,[[-.1,.07,.1],[-.09,.12,.1],[.09,.12,.1],[.1,.07,.1]],.011,_steel,{n:8,s:5}); }
    // glacis: eslabones de repuesto en su percha, faros, ganchos y pernos
    { const g=G0(0,zN-.2); for(const y of [-.12,.13]) box(g,1.5,.03,.03,0,.03,y,mat); for(let i=0;i<8;i++){ if(i===3||i===4) continue; icer(g,-.7+i*.2,0); } for(const x of [-.1,.1]){ const k=rbox(g,.17,.06,.28,x,.05,0,_steel,.015); box(k,.1,.03,.08,0,.035,0,darkMat); }
      const e=G0(0,2.95); bolts(e,[-.6,-.3,0,.3,.6].map(x=>[x,.012,0]),'y',.024); for(const s of [-1,1]) pipe(e,[[s*.95,.0,.2],[s*.95,.08,.18],[s*.95,.08,-.05],[s*.95,0,-.07]],.013,mat,{n:8,s:5}); }
    for(const s of [-1,1]){ // guardabarros en caja con su chapa inclinada, luz de giro, percha de eslabones y espejo
      const fw=st(roundPoly(profMesh(root,[[zf-.1,1.0],[zf+.02,1.03],[zf-.08,1.27],[zf-.85,1.36],[zf-.85,1.0]],tw+.17,s*(tx+.01),mat),.025)); fw.userData.stand=1;
      st(rx(box(root,tw+.04,.2,.018,s*tx,.94,zf-.03,_rub),-.1));
      const g=st(new THREE.Group()); g.position.set(s*tx,1.305,zf-.45); g.rotation.x=.117; root.add(g); for(const x of [-.2,0,.2]) icer(g,x,.05); box(g,.62,.02,.02,0,.03,.2,mat); box(g,.62,.02,.02,0,.03,-.12,mat);
      cyl(g,.024,.03,.045,s*.24,.035,.3,12,_red); pipe(g,[[-.3,.01,-.2],[-.29,.13,-.2],[.29,.13,-.2],[.3,.01,-.2]],.012,mat,{n:10,s:5});
      pipe(g,[[s*.28,0,-.28],[s*.3,.2,-.28],[s*.36,.36,-.26]],.011,_steel,{n:8,s:5}); const m=rbox(g,.13,.2,.035,s*.36,.44,-.26,mat,.015); box(m,.1,.16,.006,0,0,-.019,lens);
      const f=G0(s*(hb-.12),zN-.1); rbox(f,.22,.05,.2,0,.02,0,mat,.015); rx(cyl(f,.085,.07,.14,0,.12,0,16,mat),Math.PI/2); rx(cyl(f,.09,.09,.018,0,.12,.07,16,_steel),Math.PI/2); rx(cyl(f,.075,.075,.012,0,.12,.078,16,lens),Math.PI/2); pipe(f,[[-.13,.02,.08],[-.13,.23,.09],[.13,.23,.09],[.13,.02,.08]],.012,mat,{n:12,s:5});
      const h=st(new THREE.Group()); h.position.set(s*.62,.98,zN+.06); root.add(h); for(const q of [-.055,.055]) rbox(h,.045,.2,.18,q,0,0,mat,.02); rz(cyl(h,.03,.03,.19,0,0,.04,10,_steel),Math.PI/2); const k=add(h,geo('gri',()=>new THREE.TorusGeometry(.075,.019,8,16)),_steel,0,-.07,.08); k.rotation.y=Math.PI/2; k.scale.y=1.25; }
    // ---- faldones: 3 placas pesadas adelante y chapa liviana ondulada atrás ----
    for(const s of [-1,1]){ const x=s*(sw+.045); for(let i=0;i<3;i++){ const z=zf-1.07-i*.7, p=st(rbox(root,.1,.5,.685,x,fy-.2,z,mat,.02,z*.3)); bolts(p,[-.25,.25].map(a=>[s*.055,.17,a]),'x',.022); for(const a of [-.2,.2]){ const h=rbox(p,.07,.1,.07,-s*.01,.27,a,mat,.015); h.castShadow=false; }
        pipe(p,[[s*.05,-.12,-.12],[s*.09,-.12,-.11],[s*.09,-.12,.11],[s*.05,-.12,.12]],.011,_steel,{n:8,s:5}); }
      const z0=zf-2.8, z1=zr+.42, P=[[z0,fy+.04],[z1,fy+.04],[z1,fy-.24]], n=40; for(let i=0;i<=n;i++){ const z=z1+(z0-z1)*i/n; if(i) P.push([z,fy-.31+.04*Math.cos((z-WZ[3])/.783*Math.PI*2)]); }
      st(profMesh(root,P,.035,s*(sw+.02),mat)); for(let i=1;i<5;i++){ const z=z0+(z1-z0)*i/5; const b=box(root,.012,.34,.016,s*(sw+.04),fy-.12,z,darkMat); st(b).castShadow=false; }
      st(rbox(root,.05,.035,L-.95,s*(sw+.02),fy+.055,-.05,mat,.012)); const bl=st(new THREE.Group()); root.add(bl); bolts(bl,Array.from({length:9},(_,i)=>[s*(sw+.042),fy-.02,z0-.2-i*.42]),'x',.017);
      st(rx(box(root,tw+.05,.34,.018,s*tx,fy-.16,zr+.05,_rub),.08));
      // estiba del costado: cable, pala, pico, barreta, rejilla de ventilación
      const tilt=Math.atan((sw-ht)/(deck-fy)), g=st(new THREE.Group()); g.position.set(s*(sw+.003),fy,0); g.rotation.z=s*tilt; root.add(g); const X=d=>s*d;
      pipe(g,[[X(.045),.42,1.5],[X(.045),.43,.8],[X(.045),.4,-.2],[X(.045),.43,-1.2],[X(.045),.4,-2.0]],.02,_steel,{n:24,t:.5}); for(const z of [1.2,.2,-.8,-1.8]) clamp(g,X(.025),.42,z,mat); for(const z of [1.58,-2.08]){ const e=add(g,geo('oj',()=>new THREE.TorusGeometry(.055,.02,8,16)),_steel,X(.045),.41,z); e.rotation.y=Math.PI/2; }
      { const v=rbox(g,.04,.26,.3,X(.005),.24,-1.05,mat,.012); for(let i=0;i<6;i++){ const b=box(g,.02,.22,.022,X(.03),.24,-1.16+i*.045,darkMat); b.castShadow=false; } }
      if(s>0){ shovel(g,X(.045),.2,.75,mat); bar(g,X(.04),.28,-.25,1.1); } else { pick(g,X(.045),.24,.75,mat); rbox(g,.12,.2,.55,X(.055),.23,-.25,mat,.03); bar(g,X(.04),.24,-1.95,1.0); } }
    // ---- techo del motor: dos ventiladores redondos, tapas y rejillas ----
    { for(const s of [-1,1]){ fan(root,s*.74,deck,zr+.78,.5,mat); const g=st(new THREE.Group()); g.position.set(s*.74,deck,zr+1.85); root.add(g); rbox(g,1.1,.035,.72,0,.01,0,mat,.012); box(g,.94,.012,.52,0,.024,0,darkMat); for(let i=0;i<9;i++){ const b=box(g,.92,.022,.026,0,.034,-.23+i*.058,mat); b.rotation.x=.5; b.castShadow=false; }
        pipe(g,[[s*.42,.02,.31],[s*.42,.08,.31],[s*.2,.08,.31],[s*.2,.02,.31]],.012,_steel,{n:8,s:5}); weld(root,[s*(ht-.06),deck+.002,1.6],[s*(ht-.06),deck+.002,zr+.1],mat); cyl(root,.055,.06,.03,s*(ht-.17),deck+.01,-1.2,12,mat); }
      weld(root,[-ht+.05,deck+.002,zr+1.36],[ht-.05,deck+.002,zr+1.36],mat); bolts(root,[-1.35,-.02,1.35].flatMap(x=>[.3,1.25].map(z=>[x,deck+.012,zr+z])),'y'); }
    // ---- popa: rejilla de salida de lado a lado, luces, ganchos, caja del teléfono ----
    { const g=st(new THREE.Group()); g.position.set(0,deck-.25,zr-.0); root.add(g); rbox(g,ht*2-.1,.38,.05,0,0,-.01,mat,.015); box(g,ht*2-.2,.3,.012,0,0,-.036,darkMat); for(let i=0;i<7;i++){ const b=box(g,ht*2-.2,.018,.03,0,-.13+i*.043,-.045,mat); b.rotation.x=-.5; b.castShadow=false; } for(let i=0;i<9;i++) box(g,.025,.32,.04,-ht+.12+i*(ht*2-.24)/8,0,-.045,mat);
      for(const s of [-1,1]){ const q=st(new THREE.Group()); q.position.set(s*(hb-.12),.98,zr-.03); root.add(q); rbox(q,.26,.12,.08,0,0,0,mat,.02); rx(cyl(q,.04,.04,.02,-.06,0,-.045,12,_red),Math.PI/2); rx(cyl(q,.034,.034,.02,.06,0,-.045,12,lens),Math.PI/2);
        const h=st(new THREE.Group()); h.position.set(s*.5,.72,zr-.04); root.add(h); for(const k of [-.055,.055]) rbox(h,.045,.18,.18,k,0,0,mat,.02); const k=add(h,geo('gri',()=>new THREE.TorusGeometry(.075,.019,8,16)),_steel,0,-.05,-.09); k.rotation.y=Math.PI/2; }
      const c=st(rbox(root,.3,.2,.12,0,.76,zr-.04,mat,.03)); rx(cyl(c,.05,.06,.1,0,0,-.08,12,_steel),Math.PI/2); }

    // ---- torre: chapas verticales, frente en cuña vista de arriba y hueco de la EMES 15 adelante a la derecha ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2, y0=.03, y1=th*.17, yN2=th*.5, yF=th-.13, zc=hl*.3, zn=hl*.03, xi=hw*.5;
    { const P=(x,y,z)=>[x,y,z], q=.9, B=[[-hw*.84,-hl],[hw*.84,-hl],[hw,-hl*.5],[hw,zc],[xi,hl],[-xi,hl],[-hw,zc],[-hw,-hl*.5]], b0=B.map(([x,z])=>P(x*q,y0,z*(z>0?.95:.93))), b1=B.map(([x,z])=>P(x,y1,z)), T=(i,y)=>P(B[i][0],y,B[i][1]);
      const zb=-hl*.5, F=[[b0,[0,-1,0]]]; const N=[[0,0,-1],[1,0,-.3],[1,0,0],[1,0,1],[0,0,1],[-1,0,1],[-1,0,0],[-1,0,-.3]];
      for(let i=0;i<8;i++){ const j=(i+1)%8, n=[N[i][0],-1,N[i][2]]; F.push([i===6?[b0[6],b0[7],b1[7],P(-hw,y1,zn),b1[6]]:[b0[i],b0[j],b1[j],b1[i]],n]); }
      F.push([[b1[0],b1[1],T(1,th),T(0,th)],N[0]],[[b1[1],b1[2],T(2,th),T(1,th)],N[1]],[[b1[2],b1[3],T(3,th),P(hw,th,zn),T(2,th)],N[2]],[[b1[3],b1[4],T(4,yF),T(3,th)],N[3]],[[b1[4],b1[5],T(5,yN2),T(5,yF),T(4,yF)],N[4]],[[b1[5],b1[6],T(6,yN2),T(5,yN2)],N[5]],
        [[b1[6],P(-hw,y1,zn),P(-hw,yN2,zn),T(6,yN2)],N[6]],[[b1[7],P(-hw,y1,zn),P(-hw,yN2,zn),P(-hw,th,zn),T(7,th)],N[6]],[[b1[7],b1[0],T(0,th),T(7,th)],N[7]],
        [[P(-hw,yN2,zn),P(-xi,yN2,zn),T(5,yN2),T(6,yN2)],[0,1,0]],[[P(-hw,yN2,zn),P(-xi,yN2,zn),P(-xi,th,zn),P(-hw,th,zn)],[0,0,1]],[[P(-xi,yN2,zn),T(5,yN2),T(5,yF),P(-xi,th,zc),P(-xi,th,zn)],[-1,0,0]],
        [[T(0,th),T(1,th),T(2,th),P(hw,th,zn),P(-xi,th,zn),P(-hw,th,zn),T(7,th)],[0,1,0]],[[P(hw,th,zn),T(3,th),P(-xi,th,zc),P(-xi,th,zn)],[0,1,0]],[[T(3,th),T(4,yF),T(5,yF),P(-xi,th,zc)],[0,1,0]]);
      polyMesh(tur,F,mat,.03).userData.turShell=1; }
    cyl(tur,1.0,1.04,.07,0,.0,0,40,darkMat);
    // EMES 15: cuerpo dentro del hueco, dos ventanas, tapa que asoma sobre el techo y la chapa de afuera
    { const x=-(hw+xi)/2, w=hw-xi, h=th-yN2; rbox(tur,w-.1,h+.05,.34,x+.02,yN2+h/2+.02,zn+.16,mat,.03); rbox(tur,w-.04,.035,.62,x,th+.045,zn+.14,mat,.014); rbox(tur,w*.42,h*.62,.03,x+w*.17,yN2+h*.52,zn+.335,_steel,.012); box(tur,w*.34,h*.5,.012,x+w*.17,yN2+h*.52,zn+.354,lens); box(tur,w*.22,h*.3,.012,x-w*.24,yN2+h*.6,zn+.337,lens); bolts(tur,[-.34,.34].flatMap(a=>[.12,.88].map(b=>[x+a*w,yN2+h*b,zn+.338])),'z',.014);
      const c=rbox(tur,.05,h-.02,zc-zn-.02,-hw+.03,yN2+h/2-.01,(zn+zc)/2+.02,mat,.015); }
    // mantelete con su funda de lona, coaxial y mira auxiliar
    const gy=th*.47, G=gunMount(t,tur,0,gy,hl*.96,M.gl,M.gr,mat,{shield:false}), gr=M.gr;
    { rbox(tur,xi*1.5,.5,.06,0,gy,hl+.005,darkMat,.02); rbox(G.gp,xi*1.36,.44,.3,0,0,.02,mat,.05); rx(cyl(G.gp,.17,.25,.3,0,0,.28,22,_cv),Math.PI/2); for(const z of [.18,.29,.4]){ const k=add(G.gp,geo('lon'+z,()=>new THREE.TorusGeometry(.258-(z-.13)*.27,.014,6,22)),_cv,0,0,z); } rx(cyl(G.gp,.185,.185,.035,0,0,.44,22,_steel),Math.PI/2);
      rx(cyl(G.gp,.035,.035,.08,.3,.04,.17,12,_steel),Math.PI/2); rx(cyl(G.gp,.018,.018,.1,.3,.04,.2,8,darkMat),Math.PI/2); rx(cyl(G.gp,.045,.045,.05,-.3,.1,.17,14,_steel),Math.PI/2); rx(cyl(G.gp,.034,.034,.055,-.3,.1,.171,12,lens),Math.PI/2); bolts(G.gp,[-.44,.44].flatMap(a=>[-.15,.15].map(b=>[a*xi*1.4,b,.172])),'z'); }
    // tubo L44: manga térmica por tramos, evacuador más gordo arriba, colimador en la boca
    { G.bm.material=mat; const Z=(a,b,l,z,m=mat,s=22)=>rx(cyl(G.barrel,b,a,l,0,0,z,s,m),Math.PI/2), ev=M.gl*.5; Z(gr*1.75,gr*1.6,.85,.82); Z(gr*1.68,gr*1.68,.04,1.24,_steel); Z(gr*1.55,gr*1.5,ev-.45-1.26,(1.26+ev-.45)/2);
      const e=[Z(gr*1.55,gr*2.05,.16,ev-.36),Z(gr*2.05,gr*2.05,.52,ev-.02),Z(gr*2.05,gr*1.45,.22,ev+.35)]; for(const o of e) o.position.y=gr*.32;                                          // excéntrico
      const b0=ev+.44, b1=M.gl-.16; Z(gr*1.42,gr*1.3,b1-b0,(b0+b1)/2); for(const z of [b0+.42,b1-.03]) Z(gr*1.46,gr*1.46,.035,z,_steel); Z(gr*1.18,gr*1.18,.26,M.gl-.03); Z(gr*1.18,gr*1.18,.03,M.gl+.112); Z(gr*.75,gr*.75,.006,M.gl+.127,darkMat); rbox(G.barrel,.06,.06,.1,0,gr*1.45,M.gl-.04,mat,.012); }
    // costados: estribos, juntas, portañuela de munición (izquierda), 2 × 4 lanzafumígenos
    for(const s of [-1,1]){ const g=new THREE.Group(); g.position.set(s*hw,0,0); tur.add(g); const X=d=>s*d; pipe(g,[[X(0),th*.58,zc-.12],[X(.07),th*.58,zc-.13],[X(.07),th*.58,zc-.72],[X(0),th*.58,zc-.73]],.013,mat,{n:12,s:5});
      const j=box(g,.008,th*.7,.014,X(.003),th*.57,-hl*.18,darkMat); j.castShadow=false; bolts(g,[th*.3,th*.85].flatMap(y=>[zc-.08,-hl*.12,-hl*.42].map(z=>[X(.006),y,z])),'x',.017);
      if(s>0){ const d=rbox(g,.03,.3,.42,X(.008),th*.52,-hl*.32,mat,.03); for(const z of [-.12,.12]) rbox(d,.03,.05,.07,X(.012),.15,z,mat,.01); }
      { const cx=(xi+hw)/2-hw, cz=(zc+hl)/2, f=new THREE.Group(); f.position.set(s*cx,th*.42,cz); f.rotation.y=s*Math.atan2(hl-zc,hw-xi); g.add(f);   // grupo contra la chapa inclinada, z hacia afuera
        pipe(f,[[-.32,0,0],[-.31,0,.07],[.31,0,.07],[.32,0,0]],.013,mat,{n:12,s:5}); bolts(f,[-.36,.36].map(x=>[x,-.2,.006]),'z',.02); }
      const a=Math.atan2(hw*.16,hl*.5), e=new THREE.Group(); e.position.set(s*hw*.92,th*.52,-hl*.75); e.rotation.y=s*a; tur.add(e); rbox(e,.05,.42,.76,X(.02),0,0,mat,.015); for(let r=0;r<2;r++) for(let i=0;i<4;i++){ const c=new THREE.Group(); c.position.set(X(.1),-.1+r*.2,-.27+i*.18); c.rotation.order='YXZ'; c.rotation.y=s*.95; c.rotation.x=1.1; e.add(c);
        cyl(c,.045,.045,.2,0,.03,0,14,mat); cyl(c,.053,.053,.03,0,.13,0,14,mat); cyl(c,.036,.036,.006,0,.148,0,12,darkMat); cyl(c,.05,.036,.06,0,-.09,0,12,_steel); } }
    // ---- techo: PERI R17 adelante de la escotilla del jefe (derecha), cargador con la MG3 (izquierda) ----
    { const x=-hw*.42, z=-hl*.32; cyl(tur,.42,.45,.09,x,th+.03,z,30,mat); for(let i=0;i<6;i++){ const a=(i-2.5)*.62; epis(tur,x+Math.sin(a)*.41,th+.09,z+Math.cos(a)*.41,a,mat); } cyl(tur,.33,.35,.06,x,th+.09,z,28,mat); rbox(tur,.24,.07,.13,x,th+.08,z-.4,mat,.02); pipe(tur,[[x-.1,th+.11,z],[x-.09,th+.17,z],[x+.09,th+.17,z],[x+.1,th+.11,z]],.012,_steel,{n:8,s:5});
      const pz=z+.68, px=x-.05; cyl(tur,.17,.2,.1,px,th+.04,pz,20,mat); cyl(tur,.14,.15,.12,px,th+.14,pz,20,mat); const hd=rbox(tur,.25,.24,.27,px,th+.31,pz,mat,.06); box(hd,.16,.14,.012,0,0,.134,lens); rbox(hd,.29,.03,.31,0,.13,0,mat,.012); }
    { const x=hw*.42, z=-hl*.3; cyl(tur,.4,.43,.05,x,th+.015,z,28,mat); const d=add(tur,geo('dom',()=>new THREE.SphereGeometry(.34,24,7,0,Math.PI*2,0,Math.PI/2)),mat,x,th+.035,z); d.scale.y=.16; rbox(tur,.2,.06,.12,x,th+.04,z-.41,mat,.02); epis(tur,x,th+.05,z+.52,0,mat); const r=add(tur,geo('aro',()=>new THREE.TorusGeometry(.45,.021,7,36)),_steel,x,th+.11,z); r.rotation.x=Math.PI/2; for(let i=0;i<4;i++){ const a=i*Math.PI/2+.7; cyl(tur,.015,.015,.11,x+Math.cos(a)*.45,th+.055,z+Math.sin(a)*.45,6,_steel); }
      mgMount(tur,x,th+.45,z+.45,{post:.31,...MG_AA,seat:['loader','commander']}); }
    // techo: juntas, tapas, sensor de viento, antenas; atrás, la bandeja de estiba con lonas
    { const J=(a,b)=>weld(tur,a,b,mat); J([-xi+.02,th+.002,zc],[hw-.05,th+.002,zc]); J([-hw*.84,th+.002,-hl*.62],[hw*.84,th+.002,-hl*.62]); rbox(tur,.9,.022,.5,.0,th+.004,-hl*.8,mat,.008); bolts(tur,[-.4,0,.4].flatMap(x=>[-.2,.2].map(z=>[x,th+.018,-hl*.8+z])),'y',.016); rbox(tur,.36,.03,.3,.12,th+.006,hl*.1,mat,.01);
      H.liftEyes(tur,[[hw*.8,th-.01,hl*.18],[-hw*.42,th-.01,hl*.16],[hw*.76,th-.01,-hl*.86],[-hw*.76,th-.01,-hl*.86]]); H.antenna(t,tur,hw*.62,th,-hl*.88,2.4); for(const s of [-1,1]){ cyl(tur,.05,.065,.05,s*hw*.62,th+.01,-hl*.88,12,mat); cyl(tur,.03,.04,.12,s*hw*.62,th+.08,-hl*.88,10,darkMat); } cyl(tur,.009,.012,2.1,-hw*.62,th+1.15,-hl*.88,5,darkMat);
      cyl(tur,.014,.016,.34,0,th+.18,-hl*.95,8,_steel); cyl(tur,.04,.04,.06,0,th+.37,-hl*.95,12,mat);
      const bw=hw*.78, zb=-hl-.4, z0=-hl+.03; for(const y of [th*.22,th*.85]) pipe(tur,[[-bw,y,z0],[-bw,y,zb+.06],[-bw+.06,y,zb],[bw-.06,y,zb],[bw,y,zb+.06],[bw,y,z0]],.018,mat,{n:30}); for(let i=0;i<8;i++){ const x=-bw+.05+i*(2*bw-.1)/7; J([x,th*.22,zb],[x,th*.85,zb]); J([x,th*.22,zb],[x,th*.22,z0]); }
      rbox(tur,bw*.7,.3,.27,-bw*.55,th*.22+.17,-hl-.2,_cv,.08); const l=rz(cyl(tur,.12,.12,bw*.9,bw*.45,th*.22+.14,-hl-.2,14,_cv),Math.PI/2); for(const x of [.2,.7]) rz(cyl(tur,.127,.127,.03,bw*x,th*.22+.14,-hl-.2,14,darkMat),Math.PI/2); rz(cyl(tur,.085,.085,bw*1.0,bw*.4,th*.22+.35,-hl-.2,12,mat),Math.PI/2); }
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zf-1.6,glL:1.3}); t.topH=deck+th+.45; joinGun(t); t.seatPos.driver=new THREE.Vector3(-.68,deck-.45,zf-1.6); }

  GF44.setM('leo2a4',{W:3.7,tz:-.15,tw:3.0,th:.84,tl:4.2,gl:4.25},{ref:'leo2x'});
  GF44.REFS.leo2x=leo2;
})();
