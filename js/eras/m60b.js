/* ---------- M60A1 y M60A3 rehechos con el perfil acotado (27/12/2026, sigue el paso 3 del realismo) ----------
   Referencias, solo para mirar, de Tank Encyclopedia: el perfil y la torre fundida suelta de "Leonardo M60A3 upgrade" (169,5 px por metro: 9,23 m con
   el cañón contra 9,3 reales) y las fotos de "Magach 6B Gal Batash" (trompa, popa y techo del casco).
   Lo que estaba mal en el de gfria44.js: la torre era un globo, el casco un bloque de punta a punta y el cañón sobresalía más de la cuenta.
   Torre fundida "nariz de aguja": anillos de una planta en curva (cast), panza angosta, nuca que se levanta. Las z son del casco; q(z) las pasa a la torre.
   A3: manga térmica, visor TTS, lanzahumos M239, mástil del viento, fuelle. A1: tubo desnudo, reflector sobre el mantelete, telémetro de ojos grandes. */
(()=>{
  if(!window.DET3||!window.GF44||!DET3.polyMesh) return;
  const {gear,rbox,add,geo,pipe,bolts,weld,epis,shovel,pick,bar,joinGun,roundPoly}=DET3, {_steel,_rub,_cv,_red,lens}=DET3.M;
  const rx=(m,a)=>{ m.rotation.x=a; return m; }, rz=(m,a)=>{ m.rotation.z=a; return m; }, st=m=>{ m.userData.stand=1; return m; };
  const grp=(p,x,y,z)=>{ const g=st(new THREE.Group()); g.position.set(x,y,z); p.add(g); return g; };
  const ringG=(k,r,t,n=16)=>geo(k,()=>new THREE.TorusGeometry(r,t,8,n));
  const lift=(p,x,y,z,mat,a=0)=>{ const g=grp(p,x,y,z); g.rotation.y=a; pipe(g,[[-.1,0,0],[-.09,.07,0],[.09,.07,0],[.1,0,0]],.013,mat,{n:8,s:5}); return g; };

  // pieza fundida: anillos de puntos (todos con la misma cantidad) con normales suaves y tapas; uv planas según para dónde mira cada cara
  function cast(p,R,mat){ const n=R[0].length, P=[], I=[]; for(const r of R) for(const q of r) P.push(...q); const cen=r=>{ const c=[0,0,0]; for(const q of r) for(let k=0;k<3;k++) c[k]+=q[k]/n; P.push(...c); return P.length/3-1; };
    for(let j=0;j<R.length-1;j++) for(let i=0;i<n;i++){ const a=j*n+i, b=j*n+(i+1)%n, c=a+n, d=b+n; I.push(a,b,d,a,d,c); }
    const c0=cen(R[0]), c1=cen(R[R.length-1]), l=(R.length-1)*n; for(let i=0;i<n;i++){ I.push(c0,(i+1)%n,i); I.push(c1,l+i,l+(i+1)%n); }
    let v=0; const g3=i=>[P[i*3],P[i*3+1],P[i*3+2]]; for(let i=0;i<I.length;i+=3){ const [a,b,c]=[g3(I[i]),g3(I[i+1]),g3(I[i+2])]; v+=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]); } if(v<0) for(let i=0;i<I.length;i+=3){ const t=I[i]; I[i]=I[i+1]; I[i+1]=t; }
    let g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals(); g=g.toNonIndexed(); const A=g.attributes.position, N=g.attributes.normal, U=[];
    for(let i=0;i<A.count;i+=3){ const f=k=>Math.abs(N['get'+k](i)+N['get'+k](i+1)+N['get'+k](i+2)), y=f('Y'), x=f('X'), z=f('Z'); for(let k=i;k<i+3;k++){ const X=A.getX(k), Y=A.getY(k), Z=A.getZ(k); if(y>x&&y>z) U.push(Z*.3,X*.3); else if(x>=z) U.push(Z*.3,Y*.3); else U.push(X*.3,Y*.3); } }
    g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); return add(p,g,mat); }

  DET3.cast=cast;   // la usan los próximos tanques con torre fundida
  // planta de la torre: mitad derecha de adelante hacia atrás; se espeja y se pasa por una curva
  const HALF=[[0,2.02],[.5,1.98],[.72,1.72],[.98,1.2],[1.22,.6],[1.33,0],[1.31,-.55],[1.19,-1.1],[1.02,-1.55],[.82,-1.78],[0,-1.83]];
  const PLAN=(()=>{ const c=new THREE.CatmullRomCurve3([...HALF.map(([x,z])=>new THREE.Vector3(x,0,z)),...HALF.slice(1,-1).reverse().map(([x,z])=>new THREE.Vector3(-x,0,z))],true,'centripetal'); return c.getPoints(52).slice(0,52).map(p=>[p.x,p.z]); })();

  function m60(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, a1=I.ref==='m60b1', L=M.L, W=M.W, deck=I.deck, tw=I.trW, tx=W/2-tw/2-.01, hb=1.07, fy=1.5, fw=W/2-hb, fx=hb+fw/2;
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.345,wR:.33,WZ:[2.07,1.26,.44,-.38,-1.2,-2.04],SZ:-2.84,SY:1.03,SR:.33,IZ:2.82,IY:.92,IR:.3,RZ:[1.88,0,-1.3],RY:1.2,RR:.12});
    // ---- casco: trompa en cuña con el labio, techo, y la parte del motor más alta ----
    const zN=3.3, yN=1.0, zG=2.12, yG=1.6, gA=Math.atan((yG-yN)/(zN-zG)), gy0=z=>yN+(zN-z)*Math.tan(gA), yR=1.95;
    const hull=roundPoly(profMesh(root,[[zN,yN],[zG,yG],[1.45,1.63],[1.25,deck],[-.75,deck],[-1.65,yR],[-3.1,yR],[-3.18,yR-.07],[-3.18,1.12],[-3.02,.74],[-2.6,.5],[2.3,.47],[3.02,.68],[zN+.02,yN-.09]],hb*2,0,mat),.035); hull.userData.hullSide=1;
    // aro de la torre: el casco se ensancha por encima de las orugas
    cast(root,[[1.0,fy-.02],[1.0,deck-.06],[.95,deck]].map(([k,y])=>Array.from({length:36},(_,i)=>{ const a=i/36*Math.PI*2; return [Math.cos(a)*1.3*k,y,.2+Math.sin(a)*1.3*k]; })),mat);
    const G0=(x,z,y=0)=>{ const g=grp(root,x,gy0(z)+y,z); g.rotation.x=gA; return g; };
    weld(root,[-hb+.03,gy0(2.85)+.003,2.85],[hb-.03,gy0(2.85)+.003,2.85],mat);
    { const b=G0(0,3.2); bolts(b,[-.75,-.38,0,.38,.75].map(x=>[x,.01,0]),'y',.02); const k=G0(0,2.62); for(const [x,z] of [[-.2,.1],[.2,.1],[0,-.2]]) cyl(k,.03,.035,.07,x,.03,z,10,mat); }
    // conductor: tapa redonda en el techo, 3 periscopios
    { const g=grp(root,0,yG+.01,1.8); cyl(g,.36,.4,.06,0,.02,0,30,mat); cyl(g,.3,.32,.05,0,.06,0,28,mat); rbox(g,.16,.05,.26,.24,.07,-.12,mat,.02); for(const a of [-.62,0,.62]) epis(g,Math.sin(a)*.44,.045,Math.cos(a)*.44,a,mat); pipe(g,[[-.09,.08,.08],[-.08,.13,.08],[.08,.13,.08],[.09,.08,.08]],.011,_steel,{n:8,s:5}); }
    for(const s of [-1,1]){ // faros con su aro de protección grande, ganchos, argollas de izar
      const g=G0(s*.86,2.86); rbox(g,.34,.03,.26,0,.012,0,mat,.01); for(const x of [-.08,.08]){ rx(cyl(g,.068,.055,.12,x,.1,0,16,mat),Math.PI/2-gA); rx(cyl(g,.058,.058,.012,x,.1+.06*Math.sin(gA),.064,14,x*s<0?lens:_steel),Math.PI/2-gA); }
      for(const x of [-.17,.17]) pipe(g,[[x,.01,.17],[x,.17,.17],[x,.23,.08],[x,.2,-.06],[x,.01,-.2]],.016,mat,{n:14,s:6,t:.5}); pipe(g,[[-.17,.2,.14],[.17,.2,.14]],.012,mat,{n:2,s:5});
      const h=grp(root,s*.74,.86,3.24); h.rotation.x=-.5; for(const k of [-.055,.055]) rbox(h,.045,.22,.2,k,0,.05,mat,.02); const k=add(h,ringG('gri',.075,.019),_steel,0,-.08,.12); k.rotation.y=Math.PI/2; k.scale.y=1.25;
      const e=G0(s*.93,2.38); const r=add(e,ringG('izM',.075,.026),mat,0,.06,0); r.rotation.y=.5*s;
      // guardabarros: chapa a lo largo con su reborde; trompa que baja con la goma; cola curva
      st(roundPoly(profMesh(root,[[3.2,fy],[3.38,fy-.05],[3.46,fy-.16],[3.43,fy-.17],[3.34,fy-.09],[3.18,fy-.045],[-2.95,fy-.045],[-3.18,fy-.1],[-3.36,fy-.24],[-3.44,fy-.42],[-3.48,fy-.41],[-3.4,fy-.2],[-3.2,fy-.05],[-2.96,fy]],fw-.01,s*fx,mat),.008,1));
      st(rx(box(root,tw+.04,.26,.02,s*tx,fy-.29,3.46,_rub),-.1)); st(rx(box(root,tw+.02,.2,.02,s*tx,fy-.5,-3.47,_rub),.12)); st(rbox(root,.035,.1,6.05,s*(W/2-.015),fy-.055,.1,mat,.01)); weld(root,[s*(hb+.05),fy+.008,3.16],[s*(W/2-.05),fy+.008,3.16],mat);
      const f=st(new THREE.Group()); root.add(f); bolts(f,[3.05,2.7].flatMap(z=>[hb+.12,W/2-.1].map(x=>[s*x,fy+.008,z])),'y',.016); pipe(f,[[s*(hb+.08),fy,2.95],[s*(hb+.1),fy+.13,2.95],[s*(W/2-.12),fy+.13,2.6],[s*(W/2-.1),fy,2.55]],.013,mat,{n:14,s:5});
      for(const z of [2.6,1.7,.8,-.1,-1.0,-1.9]) st(roundPoly(profMesh(root,[[z+.02,fy-.05],[z-.02,fy-.05],[z-.02,fy-.13],[z+.02,fy-.13]],fw-.1,s*fx,mat),.006,1));
      // cajones de estiba bajos, filtro de aire y caja de herramientas con persianas
      const bx=(z0,z1,h,w=fw-.14,o={})=>{ const c=grp(root,s*(fx+.03),fy+h/2,(z0+z1)/2), l=z0-z1; rbox(c,w,h,l,0,0,0,mat,.035); rbox(c,w+.03,.03,l+.03,0,h/2-.01,0,mat,.012); for(const k of [-.32,.32]){ rbox(c,.03,.1,.07,s*(w/2+.01),h/2-.07,l*k,_steel,.01); rbox(c,.09,.02,.05,-s*(w/2-.07),h/2+.012,l*k,mat,.006); } lift(c,0,h/2+.005,0,mat,Math.PI/2); return c; };
      bx(1.55,.62,.25); bx(.58,-.32,.25); { const c=bx(-.42,-1.62,.36); for(const z of [-.4,0,.4]) rbox(c,.02,.2,.28,s*(fw/2-.06),-.03,z,mat,.01); rz(cyl(c,.1,.1,.18,-s*.28,.02,-.3,16,mat),Math.PI/2); }
      { const c=bx(-1.72,-2.72,.33); for(let i=0;i<13;i++) rx(box(c,.02,.16,.03,s*(fw/2-.055),-.02,-.42+i*.07,mat),.5).castShadow=false; box(c,.012,.18,.92,s*(fw/2-.066),-.02,0,darkMat); }
      const g2=st(new THREE.Group()); root.add(g2); if(s>0){ shovel(g2,s*(hb+.03),fy+.12,2.0,mat); } else bar(g2,s*(hb+.03),fy+.06,2.05,1.0); }
    // ---- techo del motor: dos filas de rejillas, tapas de combustible, traba del cañón ----
    { const s0=Math.atan((yR-deck)/.9), Y=yR+.004; weld(root,[-hb+.03,yR,-1.66],[hb-.03,yR,-1.66],mat); const g=grp(root,0,(deck+yR)/2+.006,-1.2); g.rotation.x=s0; rbox(g,1.5,.025,.7,0,0,0,mat,.01); bolts(g,[-.68,0,.68].flatMap(x=>[-.29,.29].map(z=>[x,.02,z])),'y',.018); for(const x of [-.4,.4]) lift(g,x,.01,0,mat);
      for(const s of [-1,1]) for(const [z,l] of [[-2.02,.62],[-2.72,.66]]){ const e=grp(root,s*.5,Y,z); rbox(e,.94,.02,l,0,0,0,mat,.008); box(e,.82,.012,l-.12,0,.008,0,darkMat).castShadow=false; for(let i=0;i<9;i++) rx(box(e,.82,.035,.016,0,.026,-(l-.16)/2+i*(l-.16)/8,mat),.55).castShadow=false; for(const x of [-.14,.14]) box(e,.025,.045,l-.12,x,.02,0,mat).castShadow=false; bolts(e,[-.44,.44].flatMap(x=>[-l/2+.05,l/2-.05].map(z=>[x,.018,z])),'y',.015); }
      for(const s of [-1,1]){ cyl(root,.11,.12,.04,s*.93,deck+.02,-.62,18,mat); cyl(root,.05,.06,.05,s*.93,deck+.05,-.62,6,mat); }
      const k=grp(root,0,Y,-3.02); for(const s of [-1,1]) weld(k,[s*.2,.02,0],[s*.08,.12,.02],mat).scale.set(2.6,1,2.6); const r=add(k,geo('trM',()=>new THREE.TorusGeometry(.12,.028,6,16,Math.PI)),mat,0,.13,.02); r.rotation.z=Math.PI; rbox(k,.5,.04,.09,0,.015,0,mat,.012); }
    // ---- popa: dos puertas con persianas en diagonal, luces, gancho, teléfono de infantería ----
    { const zb=-3.2; for(const s of [-1,1]){ const d=grp(root,s*.49,1.53,zb-.04); rbox(d,.95,.76,.1,0,0,.02,mat,.02); box(d,.85,.66,.012,0,0,-.034,darkMat).castShadow=false;
        const w=.42,h=.325, m=Math.tan(.5); for(let i=-9;i<=9;i++){ const c=i*.075; let x0=-w,x1=w; const y=x=>c+s*m*x; const lo=(-h-c)/(s*m), hi=(h-c)/(s*m); x0=Math.max(x0,Math.min(lo,hi)); x1=Math.min(x1,Math.max(lo,hi)); if(x1-x0<.06) continue; const b=box(d,(x1-x0)/Math.cos(.5),.02,.05,(x0+x1)/2,(y(x0)+y(x1))/2,-.055,mat); b.rotation.z=s*.5; b.castShadow=false; }
        for(const y of [-.27,.27]) rz(cyl(d,.03,.03,.14,s*.49,y,-.01,10,_steel),0); bolts(d,[-.2,0,.2].map(y=>[-s*.455,y,-.034]),'z',.014);
        const l=grp(root,s*.62,1.0,-3.13); l.rotation.x=.4; rbox(l,.17,.17,.12,0,0,-.03,mat,.025); rx(cyl(l,.05,.05,.02,0,.0,-.095,14,darkMat),Math.PI/2); rx(cyl(l,.036,.036,.024,0,.0,-.098,12,_red),Math.PI/2); pipe(l,[[-.11,.09,.02],[-.11,.09,-.13],[.11,.09,-.13],[.11,.09,.02]],.012,mat,{n:10,s:5});
        const q=grp(root,s*.7,.74,-3.02); for(const k of [-.055,.055]) rbox(q,.045,.18,.2,k,0,-.02,mat,.02); const k=add(q,ringG('gri',.075,.019),_steel,0,-.06,-.12); k.rotation.y=Math.PI/2; }
      const p=grp(root,0,.92,-3.1); rbox(p,.26,.24,.1,0,0,-.01,mat,.02); rx(cyl(p,.055,.065,.16,0,0,-.1,14,_steel),Math.PI/2); add(p,ringG('pin',.06,.022),_steel,0,0,-.2).rotation.y=Math.PI/2; rbox(root,.24,.3,.14,-(W/2-.2),fy+.13,-2.98,mat,.025); }

    // ---- torre fundida ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, q=z=>z-M.tz;
    const Yz=(y,z)=>{ let h=y; if(z<-.2&&y<.5) h+=(1-y/.5)*.24*Math.min(1,(-.2-z)/1.5); if(z>.85&&y>.4) h-=(y-.4)/(th-.4)*.42*Math.pow((z-.85)/1.15,1.2); return h; };          // la panza sube hacia la nuca y el techo baja hacia el cañón
    const ringT=(y,k,f,b)=>PLAN.map(([x,z])=>{ const zz=z>0?z*f:z*b; return [x*k,Yz(y,zz),q(zz)]; });
    cast(tur,[ringT(.05,.84,.9,.86),ringT(.13,.94,.985,.95),ringT(.24,1,1.0,.985),ringT(.38,.995,1.0,1),ringT(.56,.935,.985,1),ringT(.74,.855,.955,.985),ringT(.87,.79,.915,.965),ringT(.945,.735,.875,.94),ringT(.982,.66,.82,.9),ringT(th,.5,.68,.76)],mat).userData.turShell=1;
    cyl(tur,1.08,1.1,.12,0,.0,q(.2),40,darkMat);
    const surf=(z,y)=>{ let b=0; const k=y<.3?1:1-.21*Math.min(1,(y-.38)/.49); for(let i=0;i<PLAN.length;i++){ const [x0,z0]=PLAN[i],[x1,z1]=PLAN[(i+1)%PLAN.length]; if((z0-z)*(z1-z)<=0&&z0!==z1){ const x=x0+(x1-x0)*(z-z0)/(z1-z0); if(x>b) b=x; } } return b*k; };
    // mantelete: funda abombada con el agujero de la coaxial; pivote adentro
    const gy=.385, zS=1.62, G=gunMount(t,tur,0,gy,q(zS),M.gl,M.gr,mat,{shield:false}), gr=M.gr;
    { const se=(z,w,h,n,c=.03)=>Array.from({length:32},(_,i)=>{ const a=i/32*Math.PI*2, C=Math.cos(a), S=Math.sin(a); return [Math.sign(C)*Math.pow(Math.abs(C),2/n)*w,c+Math.sign(S)*Math.pow(Math.abs(S),2/n)*h,z]; });
      cast(G.gp,[se(.05,.56,.35,4),se(.36,.575,.355,4),se(.44,.55,.335,3.6),se(.5,.47,.285,3.2),se(.55,.33,.225,2.6,.02),se(.585,.22,.19,2.1,.0),se(.66,.19,.18,2,0)],mat);
      const fr=se(.385,.59,.37,4); for(let i=0;i<32;i+=2) bolts(G.gp,[fr[i]],'z',.016); rx(cyl(G.gp,.062,.062,.05,-.32,.09,.5,16,mat),Math.PI/2); rx(cyl(G.gp,.044,.044,.052,-.32,.09,.503,14,darkMat),Math.PI/2); for(const x of [-.28,.28]) lift(G.gp,x,.36,.3,mat,Math.PI/2);
      if(a1){ const s=grp(G.gp,0,.66,.3); rbox(s,.66,.52,.4,0,0,0,mat,.06); rbox(s,.58,.44,.03,0,0,.2,_steel,.01); box(s,.52,.38,.012,0,0,.217,lens); for(const x of [-.24,.24]) rbox(G.gp,.06,.16,.12,x,.38,.28,mat,.015); rbox(s,.3,.2,.1,0,0,-.22,mat,.03); } }
    { G.bm.material=mat; const Z=(a,b,l,z,m=mat,s=22)=>rx(cyl(G.barrel,b,a,l,0,0,z,s,m),Math.PI/2), ev=1.98;                                       // 105 mm M68
      if(a1){ Z(gr*1.75,gr*1.5,ev-.3-.6,(.6+ev-.3)/2); Z(gr*1.3,gr*2,.1,ev-.33); Z(gr*2,gr*2,.5,ev); Z(gr*2,gr*1.3,.12,ev+.31); }
      else { for(let i=0;i<7;i++) Z(gr*2.35,gr*2.35,.036,.68+i*.055,_rub); Z(gr*2.1,gr*2.1,.4,.85,_rub); Z(gr*1.95,gr*1.85,ev-.3-1.05,(1.05+ev-.3)/2); Z(gr*1.75,gr*2.1,.07,ev-.31); Z(gr*2.1,gr*2.1,.5,ev); Z(gr*2.1,gr*1.5,.1,ev+.3); for(const z of [1.1,ev-.38,ev+.42]) Z(gr*2.0,gr*2.0,.04,z,_steel); const b0=ev+.44, b1=M.gl-.02; Z(gr*1.72,gr*1.6,b1-b0,(b0+b1)/2); for(const z of [b0+.5,b0+1.0]) Z(gr*1.78,gr*1.78,.035,z,_steel); }
      Z(gr*1.3,gr*1.3,.16,M.gl+.045); Z(gr*.8,gr*.8,.006,M.gl+.127,darkMat); }
    // ---- cúpula M19 con la M85: base, cuerpo en domo alargado, bloques de visión, funda de la ametralladora ----
    { const cx=-.43, g=new THREE.Group(); g.position.set(cx,th-.03,q(.02)); tur.add(g); cyl(g,.6,.62,.08,0,.03,0,40,mat); bolts(g,Array.from({length:10},(_,i)=>[Math.sin(i*.628)*.575,.075,Math.cos(i*.628)*.575]),'y',.015);
      const e=(y,r,f)=>Array.from({length:32},(_,i)=>{ const a=i/32*Math.PI*2, C=Math.cos(a), S=Math.sin(a); return [C*r,y,S*r*(S>0?f:1.02)]; }); cast(g,[e(.06,.55,1.12),e(.14,.57,1.14),e(.24,.5,1.12),e(.32,.42,1.08),e(.365,.34,1.04),e(.375,.2,1)],mat);
      for(const a of [-2.5,-1.75,-1.05,-.5,.5,1.05,1.75,2.5]){ const r=.54, b=rbox(g,.2,.1,.09,Math.sin(a)*r,.185,Math.cos(a)*r*(Math.cos(a)>0?1.12:1),mat,.03); b.rotation.order='YXZ'; b.rotation.y=a; b.rotation.x=-.5; box(b,.145,.05,.012,0,.005,.044,lens).castShadow=false; }
      cyl(g,.27,.29,.04,0,.385,-.16,26,mat); rbox(g,.22,.05,.12,0,.385,-.43,mat,.02); lift(g,0,.4,-.16,_steel); rbox(g,.17,.13,.15,0,.43,.2,mat,.03); box(g,.12,.06,.012,0,.45,.277,lens);
      rbox(g,.28,.2,.3,0,.23,.56,_cv,.07); rx(cyl(g,.06,.085,.14,0,.24,.76,14,_cv),Math.PI/2); mgMount(g,0,.24,.62,{cal:12.7,yaw:[-.3,.3],pitch:[-.15,.9],len:.95,op:false,seat:['commander']}); for(const s of [-1,1]) lift(g,s*.42,.27,.2,_steel,.6*s); }
    // cargador: tapa en gota, periscopio; mira del apuntador; ojos del telémetro
    { const x=.47, z=q(-.05); cyl(tur,.36,.39,.06,x,th-.015,z,30,mat); cyl(tur,.31,.33,.05,x,th+.03,z,28,mat); rbox(tur,.3,.05,.14,x,th+.025,z-.36,mat,.02); lift(tur,x,th+.05,z+.05,_steel); cyl(tur,.1,.11,.05,x+.04,th-.03,z+.55,16,mat); epis(tur,x+.04,th+.03,z+.55,0,mat); }
    if(a1){ rbox(tur,.24,.16,.26,-.42,th-.02,q(.95),mat,.04); box(tur,.16,.08,.012,-.42,th+.01,q(1.082),lens); }
    else { const g=grp(tur,-.42,th-.05,q(.98)); rbox(g,.46,.06,.42,0,0,0,mat,.02); rbox(g,.38,.27,.34,0,.15,0,mat,.035); rbox(g,.41,.025,.4,0,.295,.02,mat,.01); for(const x of [-.085,.085]){ box(g,.135,.19,.012,x,.155,.172,darkMat); box(g,.11,.16,.012,x,.155,.176,lens); } bolts(g,[-.17,.17].flatMap(x=>[.04,.26].map(y=>[x,y,.172])),'z',.011); }
    for(const s of [-1,1]){ const z=.42, X=surf(z,.78), o=grp(tur,s*(X-.03),.76,q(z)), r=a1?.16:.115; rz(cyl(o,r,r*1.12,.2,0,0,0,22,mat),-s*Math.PI/2); rz(cyl(o,r*.72,r*.72,.012,s*.1,0,0,18,a1?lens:darkMat),Math.PI/2); if(!a1) rz(cyl(o,r*.8,r*.8,.02,s*.1,0,0,8,mat),Math.PI/2); }
    // argollas de izar, pasamanos, cable, número, lanzahumos
    for(const s of [-1,1]){ const g=new THREE.Group(); tur.add(g); const at=(z,y,o=0)=>[s*(surf(z,y)+o),Yz(y,z),q(z)];
      for(const [z,y] of [[1.12,.72],[-1.35,.86]]){ const p=at(z,y,.0), r=add(g,ringG('izT',.075,.024),mat,...p); r.rotation.y=s*.5; }
      const zs=[1.0,.6,.2,-.2,-.6,-.95]; pipe(g,zs.map(z=>at(z,.6,.085)),.014,mat,{n:26,s:5}); for(const z of [1.0,.5,0,-.5,-.95]) weld(g,at(z,.6,-.03),at(z,.6,.09),mat);
      pipe(g,[1.1,.6,0,-.5,-1.0,-1.45].map((z,i)=>at(z,.27+(i>2?.02:0),.03)),.021,_steel,{n:28,t:.5}); for(const z of [1.14,-1.5]){ const e=add(g,ringG('oj',.055,.02),_steel,...at(z,z>0?.27:.3,.03)); e.rotation.y=Math.PI/2; } for(const z of [.7,-.1,-.9]){ const p=at(z,.28,.01); rbox(g,.07,.06,.05,...p,mat,.012); }
      if(!a1){ const p=at(.95,.47,.1), f=new THREE.Group(); f.position.set(...p); f.rotation.order='YXZ'; f.rotation.y=s*.75; f.rotation.x=-.42; g.add(f); rbox(f,.36,.24,.12,0,0,-.02,mat,.03); rbox(f,.16,.16,.2,-s*.04,-.02,-.12,mat,.03); for(let i=0;i<6;i++){ const X=(i%3-1)*.108, Y=i<3?.058:-.058; rx(cyl(f,.046,.046,.13,X,Y,.09,14,mat),Math.PI/2); rx(cyl(f,.037,.037,.006,X,Y,.157,12,darkMat),Math.PI/2); } }
      // bidón en su percha
      { const p=at(-1.02,.6,.13), b=grp(g,...p); b.rotation.y=-s*.2; rbox(b,.16,.42,.34,0,.02,0,_cv,.04); for(const a of [.75,-.75]) rx(box(b,.012,.4,.03,s*.083,.02,0,_cv),a).castShadow=false; for(const y of [-.12,.12]) box(b,.175,.025,.36,0,y,0,darkMat); weld(g,at(-1.02,.45,-.02),at(-1.02,.45,.08),mat).scale.set(2,1,2); } }
    // ---- canasto: envuelve la nuca, piso y costados de malla, con la carga ----
    { const P=y=>[[-1.24,y,q(-1.22)],[-1.2,y,q(-1.7)],[-1.02,y,q(-2.1)],[-.85,y,q(-2.17)],[.85,y,q(-2.17)],[1.02,y,q(-2.1)],[1.2,y,q(-1.7)],[1.24,y,q(-1.22)]]; for(const y of [.34,.5,.66,.82]) pipe(tur,P(y),y<.4||y>.8?.02:.011,mat,{n:40,s:5,t:.3});
      const V=[[-1.23,-1.35],[-1.2,-1.7],[-1.1,-1.95],[-.85,-2.17],[-.51,-2.17],[-.17,-2.17],[.17,-2.17],[.51,-2.17],[.85,-2.17],[1.1,-1.95],[1.2,-1.7],[1.23,-1.35]]; for(const [x,z] of V){ weld(tur,[x,.34,q(z)],[x,.82,q(z)],mat); weld(tur,[x,.34,q(z)],[x*.78,.34,q(Math.max(z+.5,-1.62))],mat); }
      for(const s of [-1,1]) weld(tur,[s*1.24,.5,q(-1.22)],[s*1.08,.5,q(-1.22)],mat).scale.set(1.6,1,1.6); weld(tur,[-1.0,.35,q(-1.98)],[1.0,.35,q(-1.98)],mat);
      rz(cyl(tur,.13,.13,.8,-.5,.49,q(-1.99),16,_cv),Math.PI/2); for(const x of [-.75,-.25]) rz(cyl(tur,.137,.137,.03,x,.49,q(-1.99),16,darkMat),Math.PI/2); rbox(tur,.62,.27,.26,.35,.49,q(-2.0),_cv,.07); rz(cyl(tur,.085,.085,.95,.05,.71,q(-1.99),14,_cv),Math.PI/2); }
    H.antenna(t,tur,.72,th-.02,q(-1.4),2.4); for(const s of [-1,1]){ cyl(tur,.075,.1,.07,s*.72,th-.06,q(-1.4),16,mat); cyl(tur,.035,.055,.18,s*.72,th+.05,q(-1.4),12,mat); } cyl(tur,.009,.012,2.2,-.72,th+1.22,q(-1.4),5,darkMat); cyl(tur,.13,.15,.07,.12,th-.02,q(-1.05),20,mat); cyl(tur,.16,.16,.025,.12,th+.03,q(-1.05),20,mat);
    if(!a1){ cyl(tur,.03,.045,.5,0,th+.18,q(-1.45),12,mat); cyl(tur,.045,.045,.07,0,th+.45,q(-1.45),12,mat); }
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:1.8,glL:1.2}); t.topH=deck+th+.5; joinGun(t); t.seatPos.driver=new THREE.Vector3(0,deck-.55,1.8); }

  const D={L:6.95,W:3.63,H:3.2,tz:.15,tw:2.66,th:.99,tl:3.85,gl:4.0,gr:.062};
  GF44.setM('m60a3',D,{deck:1.72,trW:.71,ref:'m60b3'}); GF44.setM('m60',D,{deck:1.72,trW:.71,ref:'m60b1'});
  GF44.REFS.m60b3=GF44.REFS.m60b1=m60;
})();
