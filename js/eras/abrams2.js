/* ---------- M1 Abrams rehecho con las medidas del plano (27/12/2026, sigue el paso 3 del realismo) ----------
   Referencias, solo para mirar: el plano de tres vistas y las fotos de "M1 Abrams" y "M1IP" de Tank Encyclopedia (139 px por metro).
   Lo que estaba mal en el de gfria-modelos2.js: el casco era una rampa de punta a punta (el de verdad tiene el glacis casi acostado y una chapa
   baja alta y lisa), la torre era una pirámide alta y corta (es baja, larga y con las mejillas en cuña) y los faldones pasaban por arriba del
   casco. Rueda motriz atrás, a la vista por el recorte del faldón. Las z de este archivo son del casco; q(z) las pasa a la torre.
   El «Alejandro» (alejandro.js) usa este mismo modelo con w2.jug y suma lo suyo por window.ABR_JUG. */
(()=>{
  if(!window.DET3||!window.GF44||!DET3.polyMesh) return;
  const {gear,rbox,add,geo,pipe,bolts,weld,epis,joinGun,roundPoly,polyMesh}=DET3, {_steel,_rub,_cv,_red,lens}=DET3.M;
  const rx=(m,a)=>{ m.rotation.x=a; return m; }, rz=(m,a)=>{ m.rotation.z=a; return m; }, st=m=>{ m.userData.stand=1; return m; };
  const grp=(p,x,y,z)=>{ const g=st(new THREE.Group()); g.position.set(x,y,z); p.add(g); return g; };
  const ringG=(k,r,t,n=16)=>geo(k,()=>new THREE.TorusGeometry(r,t,8,n));
  const lift=(p,x,y,z,mat,a=0)=>{ const g=grp(p,x,y,z); g.rotation.y=a; pipe(g,[[-.1,0,0],[-.09,.07,0],[.09,.07,0],[.1,0,0]],.013,mat,{n:8,s:5}); return g; };

  function abr(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.42, hb=1.07, sw=1.76, yS=1.385, yR=1.67;
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.33,wR:.32,WZ:[2.3,1.42,.67,-.06,-.79,-1.51,-2.24],SZ:-3.13,SY:.86,SR:.35,IZ:3.2,IY:.76,IR:.29,RZ:[1.9,-1.1],RY:.96,RR:.1});
    // ---- casco: cuerpo central con la chapa baja alta y el glacis casi acostado; costados sobre las orugas ----
    const zN=3.9, yN=1.25, zG=1.95, gA=Math.atan((deck-yN)/(zN-zG)), gy0=z=>yN+(zN-z)*Math.tan(gA);
    roundPoly(profMesh(root,[[zN,yN],[zG,deck],[-.95,deck],[-2.23,yR],[-3.7,yR],[-3.7,.72],[-3.45,.47],[3.2,.47],[zN+.03,yN-.08]],hb*2,0,mat),.03).userData.hullSide=1;
    const R=(z,y)=>[[-sw,1.12,z],[sw,1.12,z],[sw,yS-.01,z],[sw-.1,y,z],[-sw+.1,y,z],[-sw,yS-.01,z]];
    const hull=fixWindingBT(loftBT(root,[R(3.3,yS),R(1.95,yS+.03),R(1.25,deck),R(-.95,deck),R(-2.23,yR),R(-3.7,yR)],mat,true)); roundPoly(hull,.025); hull.userData.hullSide=1;
    const G0=(x,z,y=0)=>{ const g=grp(root,x,gy0(z)+y,z); g.rotation.x=gA; return g; };
    for(const s of [-1,1]){ // guardabarros de trompa curva, con su goma y las juntas
      st(roundPoly(profMesh(root,[[3.32,yS],[3.62,1.372],[3.8,1.325],[3.92,1.23],[3.97,1.1],[3.9,1.08],[3.84,1.18],[3.7,1.25],[3.32,1.27]],sw-hb,s*(sw+hb)/2,mat),.02));
      st(rx(box(root,sw-hb-.02,.24,.022,s*(sw+hb)/2,.99,3.9,_rub),.18)); const b=st(new THREE.Group()); root.add(b); bolts(b,[0,1,2,3,4].map(i=>[s*(hb+.09+i*.13),1.375,3.6]),'y',.015);
      for(const z of [3.3,2.6]) weld(root,[s*hb,yS+.008+(z<3?.014:0),z],[s*(sw-.1),yS+.008+(z<3?.014:0),z],mat); lift(root,s*1.42,yS+.012,3.02,mat,Math.PI/2); rbox(root,.08,.03,.12,s*(hb+.12),yS+.02,3.3,mat,.01); rbox(root,.08,.03,.12,s*(sw-.2),yS+.02,3.3,mat,.01);
      // faro en su soporte con el protector, adentro del guardabarros
      const g=G0(s*(hb-.15),3.72); rbox(g,.3,.03,.22,0,.012,0,mat,.01); for(const x of [-.07,.07]){ rx(cyl(g,.055,.045,.1,x,.085,.02,16,mat),Math.PI/2); rx(cyl(g,.047,.047,.012,x,.085,.075,14,x*s<0?lens:_steel),Math.PI/2); }
      pipe(g,[[-.16,.01,.09],[-.16,.16,.1],[.16,.16,.1],[.16,.01,.09]],.012,mat,{n:12,s:5}); pipe(g,[[-.16,.13,.1],[-.16,.13,-.09],[-.16,.01,-.1]],.01,mat,{n:8,s:5}); pipe(g,[[.16,.13,.1],[.16,.13,-.09],[.16,.01,-.1]],.01,mat,{n:8,s:5});
      // gancho de remolque en la chapa baja
      const h=grp(root,s*.78,.93,3.72); h.rotation.x=-.72; for(const k of [-.055,.055]) rbox(h,.04,.2,.16,k,0,.06,mat,.02); const k=add(h,ringG('gri',.075,.019),_steel,0,-.08,.12); k.rotation.y=Math.PI/2; k.scale.y=1.25; }
    // conductor al medio, casi abajo de la torre: tapa ancha con 3 periscopios
    { const g=G0(0,2.72); rbox(g,.82,.05,.46,0,.02,0,mat,.03); rbox(g,.7,.035,.36,0,.055,-.02,mat,.02); for(const x of [-.25,0,.25]){ const e=epis(g,x,.07,.2,x*1.1,mat); } for(const x of [-.3,.3]) rbox(g,.09,.05,.07,x,.05,-.24,mat,.012); pipe(g,[[.36,.04,.08],[.38,.09,.08],[.38,.09,-.1],[.36,.04,-.12]],.011,_steel,{n:8,s:5}); }
    { const p=[3.3,2.2].map(z=>[z,gy0(z)+.002]); for(const [z,y] of p) weld(root,[-hb+.03,y,z],[hb-.03,y,z],mat); const b=G0(0,3.84); bolts(b,[-.8,-.4,0,.4,.8].map(x=>[x,.01,0]),'y',.018); for(const s of [-1,1]) weld(root,[s*hb,gy0(3.75)+.003,3.75],[s*hb,deck+.003,1.95],mat); }
    // ---- faldones: 7 paños con bisagras; el último, recortado alrededor de la rueda motriz ----
    const J=[1.82,.85,.31,-.4,-1.13,-2.59], yb=.71;
    for(const s of [-1,1]){ const x=s*(sw+.04), F=(P,w=.06)=>st(roundPoly(profMesh(root,P,w,x,mat),.012,1));
      F([[3.72,1.17],[3.46,1.32],[3.05,yS],[J[0]+.012,yS],[J[0]+.012,yb],[3.48,yb]]); for(let i=0;i<5;i++) F([[J[i]-.012,yS],[J[i+1]+.012,yS],[J[i+1]+.012,yb],[J[i]-.012,yb]]);
      const c=[]; for(let a=0;a<=6;a++){ const u=a/6*1.35; c.push([-3.13+Math.cos(u)*.47,.86+Math.sin(u)*.42]); } F([[J[5]-.012,yb],[J[5]-.012,yS],[-3.68,yS],[-3.68,1.27],...c.reverse(),[-2.66,yb]],.035);
      const g=st(new THREE.Group()); root.add(g); const X=x+s*.03; J.forEach((z,i)=>{ if(i===1||i===3) return; for(const y of i===5?[.8,.95,1.1,1.25]:[.86,1.25]){ if(i===5) bolts(g,[[X,y,z-.06]],'x',.014); else { rbox(g,.03,.13,.07,X,y,z,mat,.01); cyl(g,.016,.016,.16,X+s*.016,y,z,8,_steel); } } });
      for(let i=0;i<5;i++) for(const y of [.79,1.3]) bolts(g,[[X,y,J[i]-.13],[X,y,J[i+1]+.13]],'x',.013); rbox(g,.02,.15,.15,X,.9,2.85,mat,.01); rx(cyl(g,.035,.035,.03,X+s*.012,.9,2.85,12,_steel),0).rotation.z=Math.PI/2;
      for(const z of [1.15,-.05,-1.7]) lift(g,X-s*.03,yS-.01,z,mat,Math.PI/2); for(const z of [.6,-1.5]) { const q=grp(root,s*(sw-.03),yS+.05,z); rbox(q,.1,.09,.2,0,0,0,mat,.02); } }
    // ---- techo del motor: plano, con tapas, manijas, bocas de combustible y la rampa de atrás ----
    { const Y=yR+.003; for(const z of [-2.3,-3.0]) weld(root,[-sw+.14,Y,z],[sw-.14,Y,z],mat); for(const x of [-hb,hb]){ weld(root,[x,Y,-2.24],[x,Y,-3.68],mat); weld(root,[x,deck+.003,-.95],[x,Y,-2.23],mat); }
      for(const s of [-1,1]){ const g=grp(root,s*.52,yR,-2.65); rbox(g,.96,.035,.6,0,.008,0,mat,.012); for(const x of [-.32,.32]) lift(g,x,.02,.2,mat); bolts(g,[-.42,0,.42].flatMap(x=>[-.25,.25].map(z=>[x,.028,z])),'y',.015);
        const e=grp(root,s*.52,yR,-3.34); rbox(e,.96,.035,.6,0,.008,0,mat,.012); lift(e,0,.02,-.2,mat); bolts(e,[-.42,.42].flatMap(x=>[-.25,.25].map(z=>[x,.028,z])),'y',.015);
        cyl(root,.12,.13,.035,s*1.46,yR+.01,-3.45,20,mat); cyl(root,.075,.08,.04,s*1.46,yR+.035,-3.45,6,mat); cyl(root,.09,.1,.03,s*1.42,yR+.008,-2.5,18,mat); lift(root,s*1.46,yR,-2.95,mat,Math.PI/2); } }
    // ---- popa: rejillas del escape (mallas a los lados y persianas al medio), luces, gancho y argollas ----
    { const g=grp(root,0,1.24,-3.7); rbox(g,2.12,.66,.24,0,.05,-.08,mat,.03); const Z=-.205, mesh=(x,w)=>{ box(g,w,.44,.014,x,0,Z,darkMat).castShadow=false; for(let i=1;i<Math.round(w/.05);i++) box(g,.014,.44,.012,x-w/2+i*.05,0,Z-.008,mat).castShadow=false; for(let i=1;i<9;i++) box(g,w,.014,.012,x,-.22+i*.049,Z-.008,mat).castShadow=false; };
      mesh(-.72,.52); mesh(.72,.52); box(g,.8,.44,.014,0,0,Z,darkMat).castShadow=false; for(let i=0;i<9;i++) rx(box(g,.8,.036,.03,0,-.2+i*.05,Z-.012,mat),-.6).castShadow=false; for(const x of [-1,-.43,.43,1]) bolts(g,[-.2,-.1,0,.1,.2].map(y=>[x,y,Z-.004]),'z',.014); rbox(g,1.9,.03,.05,0,.27,Z-.01,mat,.01); for(const x of [-.95,.95]) rbox(g,.05,.12,.08,x,.31,Z,mat,.012);
      for(const s of [-1,1]){ const q=grp(root,s*1.42,1.5,-3.7); rx(cyl(q,.11,.11,.09,s*.17,0,-.03,20,mat),Math.PI/2); rx(cyl(q,.09,.09,.012,s*.17,0,-.078,18,darkMat),Math.PI/2); rx(cyl(q,.04,.04,.014,s*.17,.015,-.082,12,_red),Math.PI/2); rbox(q,.28,.2,.05,-s*.13,0,-.01,mat,.015); box(q,.23,.15,.012,-s*.13,0,-.038,darkMat);
        st(box(root,tw+.02,.24,.02,s*tx,1.1,-3.69,_rub)); const h=grp(root,s*.62,.74,-3.72); for(const k of [-.055,.055]) rbox(h,.04,.18,.16,k,0,0,mat,.02); const k=add(h,ringG('gri',.075,.019),_steel,0,-.05,-.08); k.rotation.y=Math.PI/2; }
      const p=grp(root,0,.8,-3.72); rbox(p,.22,.2,.08,0,0,0,mat,.02); rx(cyl(p,.045,.055,.14,0,0,-.08,12,_steel),Math.PI/2); add(p,ringG('pin',.06,.022),_steel,0,0,-.17).rotation.y=Math.PI/2; const f=grp(root,.86,.98,-3.82); rbox(f,.2,.2,.1,0,-.06,0,mat,.02); }

    // ---- torre: baja y larga; mejillas en cuña, techo que sube hacia atrás, costados inclinados y la nuca que se levanta ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2, q=z=>z-M.tz, P=(x,y,z)=>[x,y,q(z)], yF=th-.18, yw=.13, ms=.36, zS=1.85;
    { const F=[], pt=(s)=>({ Wa:P(s*ms,yw,2.36), Wb:s<0?P(-1.65,yw,1.82):P(1.62,yw,1.62), Wc:P(s*1.66,yw,.4), Wd:P(s*1.5,.34,-2.2), A:P(s*ms,yF,2.1), B:s<0?P(-1.28,yF,1.58):P(1.22,yF,1.4), C:P(s*1.3,th,.5), D:P(s*1.28,th,-2.12),
        N:P(s*ms,yF+.02,zS), Nb:P(s*ms,.02,zS), Ua:P(s*ms,.03,2.05), Ub:P(s*1.2,.02,1.35), Uc:P(s*1.2,.02,-.85), Ud:P(s*1.2,.29,-2.12) }), r=pt(-1), l=pt(1);
      for(const [o,s] of [[r,-1],[l,1]]) F.push([[o.Wa,o.Wb,o.B,o.A],[s*.4,.5,1]],[[o.Ua,o.Ub,o.Wb,o.Wa],[s*.3,-1,.4]],[[o.Nb,o.Ua,o.Wa,o.A,o.N],[-s,0,0]],[[o.Wb,o.Wc,o.C,o.B],[s,.5,0]],[[o.Wc,o.Wd,o.D,o.C],[s,.5,0]],[[o.Ub,o.Uc,o.Wc,o.Wb],[s*.3,-1,0]],[[o.Uc,o.Ud,o.Wd,o.Wc],[s*.3,-1,0]],[[o.A,o.B,o.C,o.N],[0,1,0]],[[o.Nb,o.Ua,o.Ub,o.Uc],[0,-1,0]]);
      F.push([[r.Nb,l.Nb,l.N,r.N],[0,0,1]],[[r.N,r.C,l.C,l.N],[0,1,0]],[[r.C,r.D,l.D,l.C],[0,1,0]],[[r.Ud,r.Wd,r.D,l.D,l.Wd,l.Ud],[0,0,-1]],[[r.Nb,l.Nb,l.Uc,r.Uc],[0,-1,0]],[[r.Uc,l.Uc,l.Ud,r.Ud],[0,-1,-.2]]);
      polyMesh(tur,F,mat,.028).userData.turShell=1; }
    cyl(tur,1.08,1.1,.08,0,-.005,q(.36),40,darkMat);
    const roof=z=>z>.5?th-.18*(z-.5)/1.35:th;
    // escudo en caja entre las mejillas, con el coaxial y la mira auxiliar
    const gy=.38, G=gunMount(t,tur,0,gy,q(zS),M.gl,M.gr,mat,{shield:false}), gr=M.gr;
    { const b=roundPoly(profMesh(G.gp,[[.66,0],[.44,.31],[.02,.33],[.02,-.31],[.46,-.28]],ms*2-.05,0,mat),.02); bolts(G.gp,[-.28,.28].flatMap(x=>[.1,.36].map(z=>[x,.325,z])),'y',.018); rbox(G.gp,.56,.025,.3,0,.325,.2,mat,.01);
      rx(cyl(G.gp,.15,.18,.16,0,0,.62,24,mat),Math.PI/2); rx(cyl(G.gp,.135,.135,.05,0,0,.71,24,_steel),Math.PI/2); rx(cyl(G.gp,.03,.03,.34,-.24,.05,.66,10,_steel),Math.PI/2); rx(cyl(G.gp,.045,.045,.05,-.24,.05,.57,12,mat),Math.PI/2);
      rx(cyl(G.gp,.04,.04,.06,.25,.08,.56,12,_steel),Math.PI/2); rx(cyl(G.gp,.03,.03,.062,.25,.08,.562,10,lens),Math.PI/2); }
    // tubo del 105 mm M68: manga, evacuador en el medio, sensor de boca
    { G.bm.material=mat; const Z=(a,b,l,z,m=mat,s=22)=>rx(cyl(G.barrel,b,a,l,0,0,z,s,m),Math.PI/2), ev=M.gl*.52; Z(gr*1.6,gr*1.45,ev-.4-.7,(.7+ev-.4)/2); Z(gr*1.66,gr*1.66,.04,1.0,_steel); Z(gr*1.45,gr*1.85,.1,ev-.36); Z(gr*1.85,gr*1.85,.56,ev-.03); Z(gr*1.85,gr*1.4,.12,ev+.31); for(const z of [ev-.42,ev+.4]) Z(gr*1.6,gr*1.6,.05,z,_steel);
      const b0=ev+.42, b1=M.gl-.14; Z(gr*1.36,gr*1.25,b1-b0,(b0+b1)/2); for(const z of [b0+.5,b1]) Z(gr*1.42,gr*1.42,.035,z,_steel); Z(gr*1.32,gr*1.32,.24,M.gl+.005); Z(gr*.78,gr*.78,.006,M.gl+.126,darkMat); rbox(G.barrel,.07,.07,.12,0,gr*1.6,M.gl-.04,mat,.014); }
    // ---- techo: mira del apuntador (derecha), puesto del jefe con la .50, escotilla del cargador con la M240 ----
    { const x=-.84, z=.74, y=roof(z); const b=roundPoly(profMesh(tur,[[q(1.07),y-.07],[q(1.07),y+.2],[q(.55),y+.2],[q(.4),y+.02],[q(.4),y-.07]],.68,x,mat),.02); rbox(tur,.72,.025,.5,x,y+.21,q(.84),mat,.01);
      box(tur,.6,.17,.012,x,y+.095,q(1.072),darkMat); box(tur,.33,.13,.012,x-.1,y+.095,q(1.08),lens); box(tur,.16,.13,.012,x+.18,y+.095,q(1.08),lens); bolts(tur,[-.32,.32].flatMap(a=>[.02,.17].map(h=>[x+a,y+h,q(1.076)])),'z',.013); }
    { const x=-.5, z=q(-.27); cyl(tur,.52,.55,.07,x,th+.015,z,36,mat); cyl(tur,.42,.46,.17,x,th+.13,z,8,mat); for(let i=0;i<6;i++){ const a=(i-2.5)*1.02; epis(tur,x+Math.sin(a)*.42,th+.14,z+Math.cos(a)*.42,a,mat); } cyl(tur,.35,.37,.05,x,th+.235,z,24,mat); rbox(tur,.3,.06,.12,x,th+.235,z-.36,mat,.02);
      const d=lift(tur,x,th+.255,z,_steel); rbox(tur,.14,.2,.2,x+.42,th+.18,z+.34,mat,.03); mgMount(tur,x,th+.56,z+.42,{post:.36,cal:12.7,...MG_AA,seat:['commander']}); }
    { const x=.46, z=q(-.27); cyl(tur,.44,.47,.05,x,th+.012,z,32,mat); cyl(tur,.34,.36,.05,x,th+.05,z,26,mat); epis(tur,x,th+.09,z+.1,0,mat); rbox(tur,.26,.06,.12,x,th+.05,z-.38,mat,.02); const r=add(tur,ringG('aroA',.47,.019,36),_steel,x,th+.1,z); r.rotation.x=Math.PI/2; for(let i=0;i<5;i++){ const a=i*1.257+.6; cyl(tur,.014,.014,.1,x+Math.cos(a)*.47,th+.05,z+Math.sin(a)*.47,6,_steel); }
      mgMount(tur,x,th+.42,z+.47,{post:.32,...MG_AA,seat:['loader']}); }
    // paneles de escape de la munición, tapas y soldaduras, mástil del viento, antenas
    { const B=(x,w)=>{ rbox(tur,w,.03,.92,x,th+.006,q(-1.38),mat,.01); bolts(tur,[-.4,0,.4].flatMap(z=>[-1,1].map(s=>[x+s*(w/2-.04),th+.024,q(-1.38)+z])),'y',.014); }; B(-.62,.34); B(-.03,.58); B(.57,.36);
      weld(tur,[-1.26,th+.003,q(-.88)],[1.26,th+.003,q(-.88)],mat); weld(tur,[-1.26,th+.003,q(-1.92)],[1.26,th+.003,q(-1.92)],mat); weld(tur,[-1.27,th+.002,q(.5)],[1.27,th+.002,q(.5)],mat);
      H.liftEyes(tur,[[1.02,roof(1.2)-.01,q(1.2)],[-1.1,roof(1.4)-.01,q(1.4)],[1.12,th-.01,q(-1.98)],[-1.12,th-.01,q(-1.98)]]);
      H.antenna(t,tur,1.08,th+.05,q(-2.02),2.4); for(const s of [-1,1]){ cyl(tur,.08,.1,.05,s*1.08,th+.01,q(-2.02),16,mat); cyl(tur,.035,.055,.2,s*1.08,th+.12,q(-2.02),12,mat); } cyl(tur,.009,.012,2.2,-1.08,th+1.3,q(-2.02),5,darkMat);
      cyl(tur,.05,.06,.62,0,th+.2,q(-2.17),14,mat); cyl(tur,.065,.065,.04,0,th+.53,q(-2.17),14,mat); rbox(tur,.16,.1,.1,0,th-.03,q(-2.17),mat,.02); }
    // ---- costados: lanzafumígenos M250, cajones de estiba, barandas, cable de remolque ----
    for(const s of [-1,1]){ const g=new THREE.Group(); tur.add(g);
      { const f=new THREE.Group(); f.position.set(s*1.5,th*.66,q(.72)); f.rotation.order='YXZ'; f.rotation.y=s*.62; f.rotation.x=-.38; g.add(f); rbox(f,.34,.3,.16,0,0,0,mat,.04); rbox(f,.18,.2,.3,-s*.05,-.06,-.16,mat,.03); for(let i=0;i<6;i++){ const X=(i%3-1)*.105, Y=(i<3?.07:-.06); rx(cyl(f,.045,.045,.09,X,Y,.1,14,mat),Math.PI/2); rx(cyl(f,.036,.036,.006,X,Y,.147,12,darkMat),Math.PI/2); } }
      const bx=(z0,z1,x0,x1,y0)=>{ const w=x1-x0, o=rbox(g,w,th-.03-y0,z0-z1,s*(x0+w/2),(th-.03+y0)/2,q((z0+z1)/2),mat,.03); rbox(g,w+.02,.025,z0-z1+.02,s*(x0+w/2),th-.025,q((z0+z1)/2),mat,.01); for(const k of [.25,.75]){ const z=q(z0+(z1-z0)*k); rbox(g,.025,.09,.06,s*(x1+.005),th-.09,z,_steel,.01); } return o; };
      bx(.38,-.62,1.12,1.68,.3); bx(-.66,-1.95,1.1,1.62,.42);
      const X0=1.72, X1=1.66; for(const y of [.4,.56,.72]) pipe(g,[[s*1.6,y,q(.42)],[s*X0,y,q(.36)],[s*X0,y,q(-.6)],[s*X1,y,q(-1.6)],[s*(X1-.06),y,q(-2.2)]],.013,mat,{n:20,s:5}); for(const [z,x] of [[.34,X0],[-.14,X0],[-.64,X0],[-1.15,1.69],[-1.65,1.655],[-2.1,1.61]]) weld(g,[s*x,.36,q(z)],[s*x,.76,q(z)],mat);
      pipe(g,[[s*1.69,.19,q(1.05)],[s*1.7,.16,q(.4)],[s*1.67,.2,q(-.5)],[s*1.62,.28,q(-1.3)],[s*1.56,.38,q(-1.95)]],.021,_steel,{n:28,t:.5}); for(const [z,y,x] of [[1.1,.2,1.69],[-2.0,.39,1.555]]){ const e=add(g,ringG('oj',.055,.02),_steel,s*x,y,q(z)); e.rotation.y=Math.PI/2; } for(const [z,y,x] of [[.7,.17,1.675],[-.2,.18,1.665],[-1.1,.25,1.615]]) rbox(g,.07,.06,.05,s*x,y,q(z),mat,.012);
      for(const z of [1.35,1.0]) bolts(g,[[s*1.655,yw+.05,q(z)]],'x',.018); }
    // ---- canasto de atrás: tres barandas, piso de malla y la carga ----
    { const w=1.5, z0=q(-2.18), zb=q(-2.74); for(const y of [.44,.6,.76]) pipe(tur,[[-w,y,z0],[-w,y,zb+.1],[-w+.1,y,zb],[w-.1,y,zb],[w,y,zb+.1],[w,y,z0]],y<.5?.022:.014,mat,{n:30,s:5}); for(let i=0;i<7;i++){ const x=-w+.1+i*(2*w-.2)/6; weld(tur,[x,.42,zb],[x,.78,zb],mat); weld(tur,[x,.43,zb],[x,.43,z0],mat); } for(const k of [.33,.66]) weld(tur,[-w,.43,z0+(zb-z0)*k],[w,.43,z0+(zb-z0)*k],mat); for(const s of [-1,1]) weld(tur,[s*w,.43,(z0+zb)/2],[s*w,.77,(z0+zb)/2],mat);
      rbox(tur,.8,.27,.36,-.92,.58,q(-2.45),_cv,.08); rbox(tur,.52,.22,.34,-.2,.555,q(-2.45),mat,.03); rz(cyl(tur,.13,.13,.95,.72,.58,q(-2.42),16,_cv),Math.PI/2); for(const x of [.42,1.0]) rz(cyl(tur,.137,.137,.03,x,.58,q(-2.42),16,darkMat),Math.PI/2); rz(cyl(tur,.08,.08,.9,.7,.77,q(-2.5),12,_cv),Math.PI/2); }
    if(I.jug&&window.ABR_JUG) ABR_JUG(root,tur,G,M,I,mat,{deck:yR,zr,hw,q});
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:2.6,glL:1.3}); t.topH=deck+th+.5; joinGun(t); t.seatPos.driver=new THREE.Vector3(0,deck-.5,2.6); }

  GF44.setM('abrams',{L:7.92,W:3.66,H:2.44,tz:.1,tw:3.3,th:.85,tl:4.6,gl:3.9,gr:.07},{deck:1.54,trW:.635,ref:'abr2'});
  GF44.REFS.abr2=abr;
})();
