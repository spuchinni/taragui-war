/* ---------- T-55AM, T-62M y Tiran-5Sh rehechos con los perfiles acotados (27/12/2026, sigue el paso 3 del realismo) ----------
   Referencias, solo para mirar: los perfiles y fotos de "Soviet T-62", "Algerian T-62" (techo del casco, torre suelta) y "Tiran-5Sh in Uruguayan Service"
   de Tank Encyclopedia (154 px por metro) y las vistas de T-55AM y T-62M de Sketchfab.
   Lo que estaba mal en el de gfria44.js: el casco era un cajón de lado a lado (es angosto, con guardabarros planos y cajas bajas encima), no tenía las
   aletas curvas de adelante, la torre era un hongo chico y las placas agregadas ("cejas") no envolvían el frente.
   I.ref: t55c (T-55AM) · t62c (T-62M) · tirc (Tiran). x positiva = izquierda (conductor, apuntador, jefe). Las z son del casco; q(z) las pasa a la torre. */
(()=>{
  if(!window.DET3||!window.GF44||!DET3.cast) return;
  const {roadWheel,rbox,add,geo,pipe,bolts,weld,epis,shovel,bar,clamp,joinGun,roundPoly,cast}=DET3, {_steel,_rub,_cv,_wd,_red,lens}=DET3.M, _sk=new THREE.MeshLambertMaterial({color:0x34332f});
  const rx=(m,a)=>{ m.rotation.x=a; return m; }, rz=(m,a)=>{ m.rotation.z=a; return m; }, st=m=>{ m.userData.stand=1; return m; };
  const grp=(p,x,y,z)=>{ const g=st(new THREE.Group()); g.position.set(x,y,z); p.add(g); return g; };
  const ringG=(k,r,t,n=16)=>geo(k,()=>new THREE.TorusGeometry(r,t,8,n));
  const lift=(p,x,y,z,mat,a=0)=>{ const g=grp(p,x,y,z); g.rotation.y=a; pipe(g,[[-.1,0,0],[-.09,.07,0],[.09,.07,0],[.1,0,0]],.013,mat,{n:8,s:5}); return g; };

  // ruedas "estrella de mar": grandes, sin rodillos; la oruga de arriba descansa sobre ellas
  function gear5(root,lkL,lkR,mat,o){ const {tx,tw,hb,wy,wR,WZ,SZ,SY,SR,IZ,IY,IR}=o, N=WZ.length-1, prof=[[IZ,IY+IR+.05]]; WZ.forEach(z=>prof.push([z,wy+wR+.05]));
    prof.push([SZ,SY+SR+.05],[SZ-SR-.05,SY],[SZ+.12,SY-SR-.02],[WZ[N],0],[WZ[0],0],[IZ-.12,IY-IR-.03],[IZ+IR+.04,IY]);
    const star=(w,r,k,q)=>{ for(let i=0;i<k;i++){ const a=i/k*Math.PI*2, c=Math.cos(a), s=Math.sin(a), b=(i+.5)/k*Math.PI*2; const h=cyl(w,r*.13,r*.13,.012,c*r*.55,q,s*r*.55,12,darkMat); h.castShadow=false; const e=rbox(w,r*.46,.05,r*.13,Math.cos(b)*r*.52,q*.96,Math.sin(b)*r*.52,mat,.015); e.rotation.y=-b; e.castShadow=false; } };
    for(const s of [-1,1]){ const x=s*tx; trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.07);
      for(let k=0;k<28;k++) box(root,.05,.08,.07,x,.1,WZ[N]-.3+k*(WZ[0]-WZ[N]+.6)/27,darkMat).castShadow=false;
      WZ.forEach((z,i)=>{ const w=roadWheel(root,x,wy,z,wR,tw*.94,mat), q=(s>0?-1:1)*tw*.215; star(w,wR,6,q); for(const k of [-1,1]) cyl(w,wR*.2,wR*.26,.05,0,k*tw*.32,0,14,mat);
        const a=rbox(root,.1,.13,.6,s*(hb+.06),wy+.1,z+(i===N?-.24:.24),mat,.03); a.rotation.x=i===N?.35:-.35; rz(cyl(root,.1,.11,.12,s*(hb+.04),wy+.2,z+(i===N?-.48:.48),14,mat),Math.PI/2); });
      { const sp=wheel(root,x,SY,SZ,SR); sp.children[0].visible=false; for(const k of [-1,1]){ const y=k*tw*.29; cyl(sp,SR*.88,SR*.88,.035,0,y,0,26,mat); cyl(sp,SR*.5,SR*.6,.06,0,y+k*.03,0,18,mat);
          for(let i=0;i<13;i++){ const a=i/13*Math.PI*2, tt=new THREE.Mesh(_tgTooth,_steel); tt.position.set(Math.cos(a)*SR*.96,y,Math.sin(a)*SR*.96); tt.rotation.y=-a; tt.scale.set(.75,.14,.8); sp.add(tt); } for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; cyl(sp,SR*.1,SR*.1,.012,Math.cos(a)*SR*.7,y+k*.02,Math.sin(a)*SR*.7,10,darkMat).castShadow=false; } }
        cyl(sp,SR*.3,SR*.3,tw*.8,0,0,0,12,mat); rz(cyl(root,.2,.26,.2,s*(hb+.07),SY,SZ,18,mat),Math.PI/2); }
      { const w=roadWheel(root,x,IY,IZ,IR,tw*.9,mat), q=(s>0?-1:1)*tw*.2; star(w,IR,5,q); rx(rbox(root,.09,.12,.42,s*(hb+.05),IY+.03,IZ-.2,mat,.03),-.2); } } }

  const mkPlan=H=>{ const c=new THREE.CatmullRomCurve3([...H.map(([x,z])=>new THREE.Vector3(x,0,z)),...H.slice(1,-1).reverse().map(([x,z])=>new THREE.Vector3(-x,0,z))],true,'centripetal'); return c.getPoints(56).slice(0,56).map(p=>[p.x,p.z]); };
  // torres (z desde el centro del aro): planta y [altura, ancho, largo adelante, largo atrás]
  const T55={P:mkPlan([[0,1.34],[.45,1.28],[.8,1.03],[1.02,.62],[1.13,.1],[1.1,-.4],[.95,-.85],[.68,-1.18],[.35,-1.34],[0,-1.38]]),
    V:[[.02,.93,.95,.94],[.1,1,1,.99],[.22,1,1,1],[.35,.965,.95,.985],[.48,.885,.85,.965],[.6,.765,.72,.92],[.69,.62,.52,.86],[.745,.48,.34,.78],[.775,.3,.18,.64]]};
  const T62={P:mkPlan([[0,1.32],[.5,1.24],[.88,.98],[1.12,.57],[1.23,.05],[1.18,-.45],[1.0,-.87],[.7,-1.15],[.36,-1.28],[0,-1.31]]),
    V:[[.02,.94,.96,.96],[.12,1,1,1],[.27,.99,.99,.99],[.4,.945,.925,.955],[.52,.86,.77,.9],[.62,.75,.59,.83],[.7,.62,.41,.76],[.75,.48,.25,.67],[.775,.3,.14,.52]]};

  function sov(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, t62=I.ref==='t62c', ti=I.ref==='tirc', am=!ti, W=M.W, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.02, hb=1.0, fy=1.14, fw=W/2-hb, fx=hb+fw/2, e=t62?.14:0;   // e: la T-62 es más larga
    const TT=t62?T62:T55, WZ=t62?[2.0,1.1,.17,-.88,-1.94]:[1.93,.78,-.1,-.98,-1.86], zN=2.95+e, zB=-3.0-e*.6;
    gear5(root,lkL,lkR,mat,{tx,tw,hb,wy:.42,wR:.405,WZ,SZ:t62?-2.72:-2.62,SY:.7,SR:.3,IZ:2.7+e,IY:.74,IR:.265});
    // ---- casco angosto: glacis a 60°, techo plano, popa inclinada ----
    const yN=.8, gA=Math.PI/6, zG=zN-(deck-yN)/Math.tan(gA), Y=z=>yN+(zN-z)*Math.tan(gA), yR=deck-.05;
    roundPoly(profMesh(root,[[zN,yN],[zG,deck],[-1.5,deck],[zB+.1,yR],[zB,yR-.06],[zB+.02,.98],[zB+.22,.58],[zB+.55,.42],[zN-.52,.42],[zN+.01,yN-.05]],hb*2,0,mat),.03).userData.hullSide=1;
    cast(root,[[1.0,fy-.02],[1.0,deck-.03],[.985,deck+.01]].map(([k,y])=>Array.from({length:40},(_,i)=>{ const a=i/40*Math.PI*2; return [Math.cos(a)*1.13*k,y,M.tz+Math.sin(a)*1.13*k]; })),mat);   // el casco se ensancha en el aro de la torre
    const G0=(x,z,y=0)=>{ const g=grp(root,x,Y(z)+y,z); g.rotation.x=gA; return g; };
    weld(root,[-hb+.03,deck+.002,zG],[hb-.03,deck+.002,zG],mat);
    // placa agregada del glacis (BDD) con sus topes; el Tiran, chapa pelada con pernos
    if(am){ const g=G0(0,2.36+e); const w=t62?1.72:1.78; roundPoly(profMesh(g,[[-.5,.0],[.62,.0],[.62,.09],[.55,.13],[-.42,.13],[-.5,.09]],w,0,mat),.015); for(let i=0;i<6;i++) rbox(g,.1,.07,.1,-w/2+.18+i*(w-.36)/5,.045,.665,mat,.015); weld(g,[-w/2+.02,.132,.06],[w/2-.02,.132,.06],mat); bolts(g,[-.75,0,.75].flatMap(x=>[-.32,.42].map(z=>[x,.14,z])),'y',.024); }
    else { const g=G0(0,2.36); rbox(g,1.7,.05,.2,0,.02,-.35,mat,.012); bolts(g,Array.from({length:22},(_,i)=>[-.85+(i%11)*.17,.02,i<11?.5:.05]),'y',.022); const c=rbox(g,.7,.12,.34,.25,.065,-.05,mat,.02); rbox(g,.05,.05,.7,-.55,.03,.2,mat,.01); }
    // conductor (izquierda): tapa ovalada, dos periscopios, y su bisagra
    { const g=grp(root,.56,deck,1.58+e); const k=add(g,geo('tcv',()=>new THREE.CylinderGeometry(.3,.32,.055,28)),mat,0,.02,0); k.scale.set(1,1,.86); cyl(g,.05,.06,.09,-.32,.03,-.16,12,mat); rbox(g,.2,.04,.09,-.2,.05,-.14,mat,.015); lift(g,.02,.05,0,_steel); for(const x of [-.14,.16]) epis(g,x,.045,.31,x>0?.12:-.08,mat); }
    { const g=grp(root,-.45,deck,1.6+e); for(const x of [-.28,.02,.3]){ cyl(g,.1,.11,.03,x,.01,.1,18,mat); rbox(g,.12,.02,.025,x,.03,.1,mat,.006); } }                                                      // tapas chicas del techo de adelante
    for(const s of [-1,1]){
      // faros con jaula: el grande a la derecha; ganchos con grillete; argollas
      { const z=2.02+e, g=G0(s*(s<0?.62:.86),z,am?.0:0); if(s<0){ for(const x of [-.1,.12]){ const R=x<0?.085:.075; cyl(g,.03,.04,.06,x,.03,0,10,mat); const c=grp(g,x,.15,0); c.rotation.x=-gA; rx(cyl(c,R,R*.7,.13,0,0,0,18,mat),Math.PI/2); rx(cyl(c,R*.86,R*.86,.012,0,0,.066,16,x<0?lens:_red),Math.PI/2); }
          for(const x of [-.22,.24]) pipe(g,[[x,.0,-.1],[x,.27,-.09],[x,.3,.05],[x,.27,.16],[x,.03,.2]],.01,mat,{n:14,s:5}); for(const [y,z2] of [[.3,.05],[.16,.185]]) pipe(g,[[-.22,y,z2],[.24,y,z2]],.01,mat,{n:2,s:5}); }
        else { cyl(g,.03,.04,.06,0,.03,0,10,mat); const c=grp(g,0,.12,0); c.rotation.x=-gA; rx(cyl(c,.055,.045,.09,0,0,0,14,mat),Math.PI/2); rx(cyl(c,.046,.046,.012,0,0,.046,12,lens),Math.PI/2); pipe(g,[[-.09,0,.08],[-.09,.2,.07],[.09,.2,.07],[.09,0,.08]],.009,mat,{n:10,s:5}); } }
      { const h=grp(root,s*.62,.8,zN+.0); h.rotation.x=.25; for(const k of [-.055,.055]) rbox(h,.04,.2,.2,k,-.0,.0,mat,.02); rz(cyl(h,.026,.026,.18,0,0,.05,10,_steel),Math.PI/2); const k=add(h,ringG('gri',.075,.019),_steel,0,-.06,.1); k.rotation.y=Math.PI/2; k.scale.y=1.25; }
      bolts(grp(root,0,0,0),[.2,.45].map(x=>[s*x,.62,zN-.2]),'z',.02);
      // guardabarros planos, aleta curva adelante con nervios, cola con goma
      const f0=3.2+e*.6, C=[[2.28+e,fy],[2.55+e,fy+.05],[2.82+e*.8,fy+.02],[3.04+e*.7,fy-.09],[f0,fy-.27]], TA=[[-2.62,fy],[-2.86-e*.5,fy-.05],[-3.08-e*.6,fy-.2],[-3.2-e*.7,fy-.36]], sm=(L,n)=>new THREE.CatmullRomCurve3(L.map(([z,y])=>new THREE.Vector3(0,y,z))).getPoints(n).map(p=>[p.z,p.y]);
      const up=[...sm(C,14).reverse(),...sm(TA,10)], dn=up.map(([z,y],i)=>{ const a=up[Math.max(0,i-1)], b=up[Math.min(up.length-1,i+1)], dz=a[0]-b[0], dy=a[1]-b[1], l=Math.hypot(dz,dy); return [z+dy/l*.022,y-dz/l*.022]; }).reverse();
      st(profMesh(root,[...up,...dn],fw,s*fx,mat)); const front=sm(C,14);
      for(const x of [-.36,-.12,.12,.36]) pipe(root,front.slice(2).map(([z,y])=>[s*(fx+x*fw),y+.006,z]),.011,mat,{n:14,s:5}).castShadow=false;
      { const K=[front[14],front[11],front[8],front[5],[2.55+e,fy],[2.62+e,fy-.24],[2.95+e,fy-.36]]; st(profMesh(root,[...K.map(([z,y])=>[z,y-.01])],.02,s*(W/2+.008),mat)); }                                 // cachete de la aleta
      st(rx(box(root,tw,.22,.018,s*tx,fy-.35,f0-.02,_rub),-.12)); st(rbox(root,.028,.05,4.9,s*(W/2-.014),fy-.01,-.17,mat,.01)); weld(root,[s*(hb+.02),fy+.012,2.2+e],[s*(W/2-.04),fy+.012,2.2+e],mat);
      for(const z of [1.6,.55,-.5,-1.6,-2.5]) st(roundPoly(profMesh(root,[[z+.015,fy-.02],[z-.015,fy-.02],[z-.015,fy-.09],[z+.015,fy-.09]],fw-.1,s*fx,mat),.005,1));
      // cajas bajas: derecha, tanques de combustible con nervio en X; izquierda, herramientas y el escape
      const bx=(z0,z1,h,o={})=>{ const c=grp(root,s*(fx+.0),fy+h/2,(z0+z1)/2), l=z0-z1, w=o.w||fw-.12; rbox(c,w,h,l,0,0,0,o.m||mat,.04); if(o.x){ for(const a of [.55,-.55]){ const b=box(c,.03,.014,Math.min(l*.8,.7),0,h/2+.004,0,mat); b.rotation.y=a; b.castShadow=false; } for(const k of [-.36,.36]) rbox(c,w+.02,h+.02,.035,0,0,l*k,mat,.012); cyl(c,.05,.055,.03,s*.12,h/2+.012,l*.27,12,mat); }
        else { rbox(c,w+.025,.028,l+.025,0,h/2-.015,0,mat,.01); for(const k of [-.32,.32]) rbox(c,.03,.09,.06,s*(w/2+.008),h/2-.06,l*k,_steel,.01); lift(c,0,h/2,0,mat,Math.PI/2); } return c; };
      if(s<0){ bx(1.94+e,1.06+e,.25,{x:1}); bx(.98+e*.5,.1,.25,{x:1}); if(!ti) bx(-.86,-1.78,.25,{x:1}); else bx(-.7,-1.78,.28); rbox(root,.42,.12,.7,-fx,fy+.07,-.38,mat,.03); bx(-1.88,-2.6,.22); }
      else { if(ti) bx(1.95,1.2,.24); else { const c=grp(root,fx,fy+.0,1.72+e); for(let i=0;i<3;i++){ rbox(c,.44,.07,.13,0,.045,-.17+i*.17,_steel,.015); for(const x of [-.12,.12]) box(c,.05,.06,.09,x,.09,-.17+i*.17,_steel); } }                                                     // eslabones de repuesto sobre el guardabarros
        bx(1.1+e,.2,.22); bx(.1,-.82,.24); // escape: salida achatada con su chapa protectora
        const x=grp(root,fx,fy,-1.42); rbox(x,fw-.06,.2,.72,0,.11,0,mat,.03); rbox(x,.06,.13,.46,fw/2-.02,.1,0,_steel,.02); box(x,.012,.085,.4,fw/2+.012,.1,0,darkMat); bolts(x,[-.16,.16].flatMap(a=>[-.26,.26].map(z=>[a,.215,z])),'y',.018); bx(-1.88,-2.6,.22); }
      { const g=st(new THREE.Group()); root.add(g); const X=s*(hb+.06); if(s>0) shovel(g,X,fy+.1,-.2,mat); else bar(g,X,fy+.06,.3,1.1); pipe(g,[[s*.96,deck-.08,1.35+e],[s*1.06,deck-.1,1.0],[s*1.1,deck-.05,-1.3],[s*1.06,deck-.06,-2.0],[s*1.02,deck-.1,-2.6]],.02,_steel,{n:26,t:.4}); for(const z of [-1.45,-2.2]) clamp(g,s*(hb+.03),deck-.055,z,mat); }
      // faldones de goma y pantallas negras del T-55AM y el T-62M
      if(am){ const z0=2.58+e, z1=-2.6-e, n=6, l=(z0-z1)/n; for(let i=0;i<n;i++){ const z=z0-l*(i+.5), p=st(rbox(root,.022,.47,l-.012,s*(W/2+.012),fy-.235,z,_sk,.008)); if(i===0) p.scale.y=.96; bolts(p,[-.36,-.12,.12,.36].map(k=>[s*.014,.2,k*l]),'x',.016); }
        st(rbox(root,.035,.05,z0-z1,s*(W/2+.012),fy+.005,(z0+z1)/2,mat,.01)); for(let i=0;i<n;i++) if(s<0||i!==4) st(rbox(root,.016,.24,l-.05,s*(W/2-.03),fy+.13,z0-.28-l*(i+.5)*.93,_sk,.006)); } }
    // ---- techo del motor: tapa con dos registros, rejilla larga de malla, ventilador y rejilla de salida ----
    { const g=grp(root,0,deck+.003,-1.36); weld(root,[-hb+.03,deck+.002,-1.16],[hb-.03,deck+.002,-1.16],mat); rbox(g,.72,.028,.42,-.55,.006,-.02,mat,.012); rbox(g,.85,.028,.36,.42,.006,-.02,mat,.012); for(const [x,w] of [[-.55,.72],[.42,.85]]){ bolts(g,[-1,1].flatMap(a=>[-.15,.12].map(z=>[x+a*(w/2-.05),.024,z])),'y',.016); lift(g,x,.015,-.02,mat); }
      const a=Math.atan(.05/(zB+.1+1.5)*-1), r=grp(root,0,(deck+yR)/2+.004,(-1.5+zB+.1)/2); r.rotation.x=-Math.abs(a); const L=-(zB+.1)-1.5, z0=L/2;
      rbox(r,1.86,.026,.52,0,.008,z0-.36,mat,.01); box(r,1.76,.012,.42,0,.018,z0-.36,darkMat).castShadow=false; for(let i=0;i<9;i++) box(r,1.76,.018,.012,0,.026,z0-.55+i*.047,mat).castShadow=false; for(let i=0;i<20;i++) box(r,.01,.016,.42,-.86+i*.0905,.024,z0-.36,mat).castShadow=false;
      weld(r,[-hb+.03,.002,z0-.68],[hb-.03,.002,z0-.68],mat); const f=grp(r,-.5,0,z0-.98); { const c=rz(cyl(f,.3,.3,.62,0,-.23,0,22,mat),Math.PI/2); rbox(f,.72,.03,.42,0,.008,0,mat,.012); } rbox(r,.95,.026,.4,.42,.008,z0-.98,mat,.01); box(r,.85,.012,.32,.42,.018,z0-.98,darkMat).castShadow=false; for(let i=0;i<7;i++) rx(box(r,.85,.03,.012,.42,.028,z0-1.12+i*.047,mat),.5).castShadow=false;
      bolts(r,[-.93,0,.93].flatMap(x=>[-.05,-.72,-1.22].map(z=>[x,.012,z0+z])),'y',.018); for(const x of [-.85,.85]) lift(r,x,.0,z0-.05,mat); }
    // ---- popa: luces, ganchos, tronco, y tambores de combustible (el Tiran lleva un cajón) ----
    { for(const s of [-1,1]){ const g=grp(root,s*.86,1.14,zB-.02); rbox(g,.14,.12,.1,0,0,0,mat,.02); rx(cyl(g,.036,.036,.02,0,0,-.055,12,_red),Math.PI/2); const h=grp(root,s*.62,.78,zB+.08); for(const k of [-.055,.055]) rbox(h,.045,.2,.22,k,0,-.02,mat,.02); rz(cyl(h,.026,.026,.18,0,0,-.08,10,_steel),Math.PI/2); const k=add(h,ringG('gri',.075,.019),_steel,0,-.07,-.12); k.rotation.y=Math.PI/2; k.scale.y=1.25; }
      const e2=grp(root,0,.8,zB+.06); rbox(e2,.24,.2,.12,0,0,0,mat,.02); rx(cyl(e2,.05,.06,.16,0,0,-.11,14,_steel),Math.PI/2);
      if(am){ const lg=rz(cyl(root,.105,.115,2.3,.0,1.1,zB-.13,12,_wd),Math.PI/2); st(lg); for(const x of [-.6,.6]) pipe(root,[[x,1.2,zB+.01],[x,1.23,zB-.13],[x,1.1,zB-.26],[x,.98,zB-.13],[x,1.0,zB+.01]],.014,_steel,{n:14,s:5});
        for(const s of [-1,1]){ const d=grp(root,s*.55,1.5,zB-.3); const c=rz(cyl(d,.285,.285,.86,0,0,0,26,mat),Math.PI/2); for(const x of [-.43,-.2,.0,.2,.43]) rz(cyl(d,.295,.295,.022,x,0,0,26,mat),Math.PI/2); for(const x of [-.31,.31]){ rz(cyl(d,.3,.3,.045,x,0,0,26,_steel),Math.PI/2); pipe(d,[[x,.02,.29],[x,-.12,.3],[x,-.27,.3]],.02,mat,{n:8,s:5}); weld(d,[x,-.1,.3],[x,-.29,-.05],mat).scale.set(2,1,2); } cyl(d,.04,.045,.04,s*.12,.29,0,12,mat); rz(cyl(d,.05,.05,.02,s*.435,-.1,.0,12,_steel),Math.PI/2); } }
      else { const b=grp(root,0,1.12,zB-.2); rbox(b,1.7,.44,.38,0,0,0,mat,.03); rbox(b,1.73,.03,.41,0,.2,0,mat,.012); for(const x of [-.5,.5]) rbox(b,.09,.1,.03,x,.12,-.2,_steel,.01); for(const x of [-.28,.28]) weld(b,[x,-.2,-.196],[x,.17,-.196],mat); } }

    // ---- torre de domo fundida ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, q=z=>z-M.tz, P=TT.P;
    cast(tur,TT.V.map(([y,k,f,b])=>P.map(([x,z])=>[x*k,y,z*(z>0?f:b)])),mat).userData.turShell=1; cyl(tur,1.03,1.05,.08,0,.0,0,40,darkMat);
    const lv=y=>{ const V=TT.V; let i=0; while(i<V.length-2&&V[i+1][0]<y) i++; const a=V[i], b=V[i+1], u=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))); return [1,2,3].map(k=>a[k]+(b[k]-a[k])*u); };
    // punto sobre la torre por ángulo (0 = adelante, + hacia la izquierda), a la altura y, separado o
    const A=(a,y,o=0)=>{ const [k,f,b]=lv(y); let best=null, bd=9; for(let i=0;i<P.length;i++){ const [x0,z0]=P[i],[x1,z1]=P[(i+1)%P.length]; const a0=Math.atan2(x0,z0), a1=Math.atan2(x1,z1); let d=a1-a0; while(d>Math.PI) d-=6.2832; while(d<-Math.PI) d+=6.2832; let g=a-a0; while(g>Math.PI) g-=6.2832; while(g<-Math.PI) g+=6.2832; const u=g/d; if(u>=0&&u<=1&&Math.abs(d)<1){ best=[x0+(x1-x0)*u,z0+(z1-z0)*u]; break; } }
      const [x,z]=best||[Math.sin(a),Math.cos(a)], X=x*k, Z=z*(z>0?f:b), l=Math.hypot(x,z)||1; return [X+x/l*o,y,Z+z/l*o]; };
    const topY=(x,z)=>{ let lo=.1, hi=.775; for(let i=0;i<14;i++){ const y=(lo+hi)/2, [k,f,b]=lv(y), a=Math.atan2(x/k,z/(z>0?f:b)), p=A(a,y); if(Math.hypot(p[0],p[2])>Math.hypot(x,z)) lo=y; else hi=y; } return lo; };
    const gy=.315, zS=t62?1.42:1.3, G=gunMount(t,tur,0,gy,q(zS),M.gl,M.gr,mat,{shield:false}), gr=M.gr;
    // boca del cañón en la torre: marco y funda de lona con pliegues
    { const el=(z,w,h,c=0)=>Array.from({length:28},(_,i)=>{ const a=i/28*Math.PI*2, C=Math.cos(a), S=Math.sin(a); return [Math.sign(C)*Math.pow(Math.abs(C),.75)*w,c+Math.sign(S)*Math.pow(Math.abs(S),.75)*h,z]; });
      cast(G.gp,[el(-.3,.4,.31),el(-.1,.41,.31),el(-.02,.36,.27),el(.05,.375,.285),el(.12,.31,.235),el(.18,.32,.24),el(.25,.25,.195),el(.31,.255,.2),el(.4,.17,.15),el(.46,.15,.135)],_cv); rx(cyl(G.gp,.158,.158,.04,0,0,.44,22,_steel),Math.PI/2);
      for(const s of [-1,1]) { const p=pipe(tur,[[s*.43,.02,q(zS)-.06],[s*.45,.2,q(zS)-.02],[s*.43,.45,q(zS)-.12],[s*.34,.58,q(zS)-.3]],.022,mat,{n:12,s:6}); } pipe(tur,[[-.34,.58,q(zS)-.3],[.34,.58,q(zS)-.3]],.022,mat,{n:3,s:6}); }
    // tubo: 100 mm con evacuador en la boca, 115 mm con el evacuador a dos tercios, o el L7 de 105 mm
    { G.bm.material=mat; const Z=(a,b,l,z,m=mat,s=22)=>rx(cyl(G.barrel,b,a,l,0,0,z,s,m),Math.PI/2), end=M.gl+.12; const seg=(z0,z1,a,b)=>Z(gr*a,gr*b,z1-z0,(z0+z1)/2);
      if(t62){ seg(.4,2.76,1.75,1.5); for(const z of [1.0,1.75,2.5]) Z(gr*1.75,gr*1.72,.035,z,_steel); seg(2.74,2.8,1.5,1.85); seg(2.8,3.6,1.85,1.85); seg(3.6,3.66,1.85,1.45); seg(3.66,end-.02,1.4,1.22); seg(end-.26,end,1.42,1.42); }
      else if(ti){ seg(.4,1.33,1.75,1.6); seg(1.31,1.38,1.6,2.1); seg(1.38,2.06,2.1,2.1); seg(2.06,2.12,2.1,1.4); seg(2.1,end-.02,1.3,1.18); seg(end-.2,end,1.38,1.38); for(const z of [end-.3,end-.36,end-.42]) Z(gr*1.4,gr*1.4,.025,z); rbox(G.barrel,.05,.07,.09,0,gr*1.6,end-.1,mat,.012); }
      else { seg(.4,end-.6,1.7,1.42); for(const z of [.85,1.6,2.35,3.1]){ Z(gr*1.72,gr*1.7,.04,z,_steel); } seg(end-.64,end-.56,1.42,1.95); seg(end-.56,end-.1,1.95,1.85); seg(end-.1,end-.05,1.85,1.45); seg(end-.06,end,1.62,1.62); }
      Z(gr*.85,gr*.85,.006,end+.004,darkMat); }
    // "cejas": dos herraduras de blindaje compuesto que abrazan el frente
    if(am) for(const s of [-1,1]){ const R=[], a0=t62?.36:.37, a1=t62?1.86:1.78, n=14; const SC=[[-.14,.05],[.13,.05],[.16,.075],[.215,.25],[.215,.275],[.05,.525],[.03,.54],[-.32,.53]]; for(let i=0;i<=n;i++){ const a=a0+(a1-a0)*i/n, b=A(s*a,.2), l=Math.hypot(b[0],b[2]), fd=i===0?.9:1; R.push(SC.map(([o,y])=>[b[0]*(1+o*fd/l),y,b[2]*(1+o*fd/l)])); }
        const w=cast(tur,R,mat); w.userData.turShell=1; for(const a of [.62,1.0,1.4]){ const b=A(s*a,.2), l=Math.hypot(b[0],b[2]), y=.44, o=.095; lift(tur,b[0]*(1+o/l),y,b[2]*(1+o/l),mat,s*a); }
        for(const a of [.55,.85,1.15,1.45]) bolts(tur,[A(s*a,.2)].map(b=>{ const l=Math.hypot(b[0],b[2]); return [b[0]*(1+.19/l),.15,b[2]*(1+.19/l)]; }),'x',.022); }
    else { // Tiran: pernos para ladrillos por todo el frente y los costados
      const L=[]; for(const s of [-1,1]) for(const y of [.16,.34,.5]) for(let i=0;i<7;i++) L.push(A(s*(.45+i*.21),y,.012)); for(const p of L){ const b=cyl(tur,.018,.024,.05,...p,6,mat); b.castShadow=false; b.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(p[0],p[1]*.6,p[2]).normalize()); }
      for(const s of [-1,1]){ const g=grp(tur,...A(s*.62,.3,.03)); g.rotation.y=s*.62; for(let i=0;i<3;i++){ const c=pipe(g,[[-.1+i*.1,-.12,.02],[-.1+i*.1,-.1,.06],[-.1+i*.1,.1,.02],[-.1+i*.1,.12,-.03]],.011,_steel,{n:8,s:5}); } } }
    // agujero de la mira y de la coaxial
    for(const [a,y] of [[.36,.33],[-.36,.3]]){ if(am) continue; const p=A(a,y,-.01), c=rx(cyl(tur,.05,.06,.05,...p,14,mat),Math.PI/2); rx(cyl(tur,.032,.032,.052,p[0],p[1],p[2]+.004,10,darkMat),Math.PI/2); }
    if(am) for(const s of [-1,1]){ const b=A(s*.41,.2), l=Math.hypot(b[0],b[2]); }
    // telémetro láser KTD-2 sobre la funda, o la .50 israelí
    if(am){ const k=grp(G.gp,.0,.42,.12); for(const z of [-.12,.12]) rbox(k,.1,.14,.05,0,-.13,z,mat,.01); rbox(k,.36,.2,.52,0,.04,0,mat,.03); rbox(k,.38,.025,.54,0,.13,0,mat,.01); rbox(k,.28,.13,.02,0,.045,.26,_steel,.01); box(k,.22,.09,.012,0,.045,.272,lens); bolts(k,[-1,1].flatMap(s=>[-.17,.17].map(z=>[s*.182,.06,z])),'x',.012); pipe(k,[[.12,-.02,-.24],[.2,-.02,-.4],[.24,-.12,-.55]],.014,_rub,{n:10,s:5}); }
    else { const k=grp(G.gp,0,.3,.2); rbox(k,.08,.12,.2,0,-.06,0,mat,.015); rbox(k,.13,.14,.42,0,.06,-.02,_steel,.02); rx(cyl(k,.03,.03,.5,0,.07,.42,12,_steel),Math.PI/2); rx(cyl(k,.016,.018,.6,0,.07,.82,10,darkMat),Math.PI/2); rbox(k,.14,.16,.24,.14,.03,0,_cv,.02); }
    // ---- techo ----
    { const x=.42, z=t62?-.18:-.22, y=topY(x,z), g=new THREE.Group(); g.position.set(x,Math.min(y,.72)-.03,z); tur.add(g); // jefe (izquierda): cúpula giratoria con 5 visores
      cyl(g,.37,.43,.14,0,.03,0,34,mat); cyl(g,.35,.36,.05,0,.12,0,32,mat); bolts(g,Array.from({length:14},(_,i)=>[Math.sin(i*.449)*.355,.15,Math.cos(i*.449)*.355]),'y',.013); const d=add(g,geo('tcj',()=>new THREE.SphereGeometry(.27,24,7,0,Math.PI*2,0,Math.PI/2)),mat,0,.14,-.05); d.scale.y=.22; for(const a of [-.85,-.45,.45,.85]) epis(g,Math.sin(a)*.3,.16,Math.cos(a)*.3,a,mat); { const v=rbox(g,.2,.13,.16,0,.2,.27,mat,.03); box(v,.14,.07,.012,0,.01,.081,lens); } lift(g,0,.19,-.06,_steel);
      if(am){ const o=grp(g,-.24,.29,.24); rx(cyl(o,.1,.075,.13,0,0,0,18,mat),Math.PI/2); rx(cyl(o,.088,.088,.012,0,0,.067,16,_red),Math.PI/2); weld(o,[0,-.06,0],[0,-.17,0],mat).scale.set(2,1,2); } }
    { const x=-.44, z=t62?-.18:-.22, y=topY(x,z), g=new THREE.Group(); g.position.set(x,Math.min(y,.72)-.03,z); tur.add(g); cyl(g,.35,.41,.13,0,.03,0,32,mat); cyl(g,.3,.32,.045,0,.12,0,28,mat); const d=add(g,geo('tcc',()=>new THREE.SphereGeometry(.27,24,7,0,Math.PI*2,0,Math.PI/2)),mat,0,.135,0); d.scale.y=.16; rbox(g,.24,.05,.12,0,.13,-.33,mat,.02); lift(g,0,.17,0,_steel); const r=add(g,ringG('t5a',.375,.018,34),_steel,0,.13,0); r.rotation.x=Math.PI/2;
      mgMount(g,0,.5,.2,{post:.36,cal:ti?7.62:12.7,...MG_AA,seat:['loader','commander']}); weld(g,[0,.1,.36],[0,.24,.2],_steel).scale.set(2,1,2); }
    { const p=[.44,t62?.42:.38], y=topY(...p); cyl(tur,.13,.16,.08,p[0],y+.0,p[1],20,mat); const h=rbox(tur,.19,.13,.18,p[0],y+.08,p[1],mat,.035); box(h,.13,.07,.012,0,.005,.09,lens); const p2=[-.42,.42], y2=topY(...p2); epis(tur,p2[0],y2+.03,p2[1],0,mat); const y3=topY(0,.1); cyl(tur,.12,.15,.06,0,y3+.01,.1,20,mat); const v=add(tur,geo('tve',()=>new THREE.SphereGeometry(.13,18,7,0,Math.PI*2,0,Math.PI/2)),mat,0,y3+.03,.1); v.scale.y=.6; }
    // reflector infrarrojo L-2 (derecha), con su horquilla; el Tiran lo lleva blanco y a la izquierda
    { const x=am?-.56:.5, z=q(zS)-(am?.12:.3), y=am?.66:.78, o=grp(tur,x,y,z); rx(cyl(o,.185,.13,.2,0,0,0,26,mat),Math.PI/2); rx(cyl(o,.195,.195,.03,0,0,.1,26,mat),Math.PI/2); rx(cyl(o,.17,.17,.012,0,0,.112,24,am?darkMat:lens),Math.PI/2); for(const s of [-1,1]) weld(o,[s*.2,.0,.0],[s*.09,-.24,-.05],mat).scale.set(1.8,1,1.8); const b=topY(x,z-.05); weld(o,[0,-.16,-.04],[0,Math.min(-.2,b-y-.03),-.06],mat).scale.set(3,1,3);
      if(am) for(const s of [-1,1]) weld(o,[s*.09,-.24,-.05],[s*.02,-.2,-.05],mat).scale.set(1.8,1,1.8); }
    // pasamanos, argollas, lanzahumos, estiba
    for(const s of [-1,1]){ const L=am?[[1.95,2.6]]:[[.95,1.6]]; for(const [a,b] of L){ const n=5, Q=[A(s*a,.42,-.01)]; for(let i=0;i<=n;i++) Q.push(A(s*(a+.05+(b-a-.1)*i/n),.42,.06)); Q.push(A(s*b,.42,-.01)); pipe(tur,Q,.013,mat,{n:22,s:5}); }
      if(am){ const Q=[A(s*.62,.6,-.01)]; for(let i=0;i<=4;i++) Q.push(A(s*(.66+i*.17),.6,.055)); Q.push(A(s*1.38,.6,-.01)); pipe(tur,Q,.012,mat,{n:20,s:5}); }
      for(const a of [am?.0:.75,2.35]){ if(!a) continue; const p=A(s*a,.5,.02), r=add(tur,ringG('izT',.06,.02),mat,...p); r.rotation.y=s*a+Math.PI/2; } }
    if(am){ // 902B: ocho tubos a la derecha, en dos filas; lona enrollada y cajón atrás; esnórquel
      { const c=A(-1.98,.36,.12), g=grp(tur,...c); g.rotation.y=-1.98; rbox(g,.5,.3,.03,0,0,-.03,mat,.01); for(const x of [-.2,.2]) weld(g,[x,-.1,-.16],[x,-.1,-.03],mat).scale.set(2,1,2); for(let i=0;i<8;i++){ const o=new THREE.Group(); o.position.set(-.18+(i%4)*.12,i<4?.09:-.05,.06); o.rotation.order='YXZ'; o.rotation.y=1.1; o.rotation.x=.85; g.add(o); cyl(o,.043,.043,.19,0,.02,0,14,mat); cyl(o,.05,.05,.026,0,.11,0,14,mat); cyl(o,.034,.034,.006,0,.127,0,12,darkMat); cyl(o,.046,.034,.05,0,-.1,0,12,_steel); } }
      const z=(t62?-1.3:-1.36)-.13; for(const [y,r,l,m] of [[.2,.125,1.5,_cv],[.44,.1,1.2,t62?_cv:mat]]){ const zz=y>.3?z+.06:z; rz(cyl(tur,r,r,l,0,y,zz,18,m),Math.PI/2); for(const x of [-.32,.32]) rz(cyl(tur,r*1.06,r*1.06,.028,l*x,y,zz,18,darkMat),Math.PI/2); } for(const x of [-.45,.45]) pipe(tur,[[x,.03,z+.2],[x,.04,z-.08],[x,.2,z-.15],[x,.5,z-.06],[x,.54,z+.16],[x*.8,.46,z+.35]],.013,_steel,{n:18,s:5});
      if(!t62){ const c=A(2.0,.3,.1), g=grp(tur,...c); g.rotation.y=2.0; rbox(g,.6,.28,.2,0,0,0,mat,.035); rbox(g,.62,.025,.22,0,.13,0,mat,.01); for(const x of [-.18,.18]) rbox(g,.05,.08,.02,x,.08,.105,_steel,.008); } }
    else { // Tiran: cajones laterales israelíes y canasto con bidones
      for(const s of [-1,1]){ const c=A(s*1.93,.36,.12), g=grp(tur,...c); g.rotation.y=s*1.98; rbox(g,.78,.4,.26,0,0,0,mat,.04); rbox(g,.8,.028,.28,0,.185,0,mat,.012); for(const x of [-.22,.22]) rbox(g,.06,.1,.025,x,.13,.137,_steel,.01); rbox(g,.5,.22,.012,0,-.05,.132,mat,.005); }
      const y0=.2, y1=.62, zb=-1.92, z0=-1.22, w=.78; for(const y of [y0,.41,y1]) pipe(tur,[[-w,y,z0],[-w,y,zb+.1],[-w+.1,y,zb],[w-.1,y,zb],[w,y,zb+.1],[w,y,z0]],y===.41?.011:.018,mat,{n:30,s:5}); for(let i=0;i<9;i++){ const x=-w+.1+i*(2*w-.2)/8; weld(tur,[x,y0,zb],[x,y1,zb],mat); weld(tur,[x,y0,zb],[x,y0,-1.24],mat); } for(const s of [-1,1]) for(const z of [zb+.12,-1.5]) weld(tur,[s*w,y0,z],[s*w,y1,z],mat); for(const s of [-1,1]) for(const y of [y0,.41,y1]) weld(tur,[s*w,y,z0],A(s*2.5,Math.min(y,.6),-.03),mat).scale.set(1.5,1,1.5);
      for(let i=0;i<4;i++){ const b=rbox(tur,.17,.44,.34,-.56+i*.2,y0+.24,-1.68,_cv,.03); for(const a of [.75,-.75]){ const k=box(b,.176,.38,.02,0,0,0,_cv); k.rotation.x=a; k.castShadow=false; } lift(b,0,.22,0,_cv,Math.PI/2); } rbox(tur,.5,.3,.34,.42,y0+.17,-1.66,_cv,.09); }
    H.antenna(t,tur,.62,topY(.62,-.75)-.02,-.75,2.4); cyl(tur,.05,.075,.1,.62,topY(.62,-.75)+.01,-.75,14,mat); cyl(tur,.028,.04,.2,.62,topY(.62,-.75)+.13,-.75,12,darkMat);
    if(am){ cyl(tur,.016,.018,.3,-.1,topY(-.1,-.85)+.12,-.85,8,_steel); cyl(tur,.035,.035,.06,-.1,topY(-.1,-.85)+.29,-.85,12,mat); }   // sensor de viento
    H.finish(t,M,I,tur,G,deck,{gy,cup:0,drvZ:1.6+e,glL:1.2}); t.topH=deck+th+.25; joinGun(t); t.seatPos.driver=new THREE.Vector3(.56,deck-.5,1.55+e); }

  const D={numZ:.1,W:3.27,tw:2.26,th:.78,tl:2.72};
  GF44.setM('t55',{...D,L:6.2,H:2.35,tz:.1,tw:2.6,gl:4.35,gr:.062},{deck:1.42,trW:.58,ref:'t55c'});
  GF44.setM('t62m',{...D,W:3.3,L:6.63,H:2.4,tz:.3,tw:2.8,tl:2.63,gl:4.7,gr:.068},{deck:1.42,trW:.58,ref:'t62c'});
  GF44.setM('tiran',{...D,L:6.2,H:2.4,tz:.1,gl:4.54,gr:.062},{deck:1.42,trW:.58,ref:'tirc'});
  GF44.REFS.t55c=GF44.REFS.t62c=GF44.REFS.tirc=sov;
})();
