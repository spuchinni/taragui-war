/* ---------- Leopard 1A1, 1V y 1A5 rehechos con el perfil acotado (27/12/2026, sigue el paso 3 del realismo) ----------
   Referencias, solo para mirar, de Tank Encyclopedia: el perfil y las fotos de "Kampfpanzer Leopard" (150 px por metro: 9,57 m con el cañón contra 9,54
   reales; casco pelado, torre fundida desde arriba, techo del motor, faldón de borde ondulado) y, del 1A5, un escaneo de Sketchfab.
   Lo que estaba mal en el de gfria44b.js: el casco era un cajón sin guardabarros, las rejillas de los costados una caja negra, la torre un bloque con
   las placas despegadas y la mira EMES 18 una caja en el borde. Medidas: ruedas, rodillos, torre, boca del cañón y rejillas salen del perfil.
   a1: torre fundida lisa con funda de lona y reflector. v y a5: placas abulonadas sobre tacos y mantelete en cuña; el a5 suma la EMES 18.
   Las z son del casco; q(z) las pasa a la torre. x negativa = derecha del tanque (jefe, apuntador y conductor). */
(()=>{
  if(!window.DET3||!window.GF44||!DET3.cast) return;
  const {gear,rbox,add,geo,pipe,bolts,weld,epis,shovel,bar,clamp,joinGun,roundPoly,polyMesh,cast}=DET3, {_steel,_rub,_cv,_red,lens}=DET3.M;
  const rx=(m,a)=>{ m.rotation.x=a; return m; }, rz=(m,a)=>{ m.rotation.z=a; return m; }, st=m=>{ m.userData.stand=1; return m; };
  const grp=(p,x,y,z)=>{ const g=st(new THREE.Group()); g.position.set(x,y,z); p.add(g); return g; };
  const ringG=(k,r,t,n=16)=>geo(k,()=>new THREE.TorusGeometry(r,t,8,n));
  const lift=(p,x,y,z,mat,a=0)=>{ const g=grp(p,x,y,z); g.rotation.y=a; pipe(g,[[-.1,0,0],[-.09,.07,0],[.09,.07,0],[.1,0,0]],.013,mat,{n:8,s:5}); return g; };
  const icer=(g,x,z)=>{ for(const a of [.75,-.75]){ const b=box(g,.045,.04,.2,x,.045,z,_steel); b.rotation.y=a; } box(g,.08,.045,.08,x,.05,z,_steel); };
  const RT=(z,b,h,y0,y1)=>[[-b,y0,z],[b,y0,z],[h,y1,z],[-h,y1,z]];

  // planta de la torre (mitad, de adelante hacia atrás) y cómo se achica con la altura: [y, ancho, largo adelante, largo atrás]
  const HALF=[[0,1.45],[.7,1.43],[.96,1.24],[1.12,.85],[1.21,.3],[1.21,-.3],[1.1,-.8],[.88,-1.16],[.58,-1.33],[0,-1.37]];
  const PLAN=(()=>{ const c=new THREE.CatmullRomCurve3([...HALF.map(([x,z])=>new THREE.Vector3(x,0,z)),...HALF.slice(1,-1).reverse().map(([x,z])=>new THREE.Vector3(-x,0,z))],true,'centripetal'); return c.getPoints(56).slice(0,56).map(p=>[p.x,p.z]); })();
  const LV=[[.02,.84,.92,.72],[.1,.93,.97,.85],[.21,.985,1,.96],[.31,1,1,1],[.43,.965,.975,.93],[.57,.9,.915,.81],[.68,.845,.835,.69],[.74,.795,.775,.62],[.77,.71,.69,.53],[.785,.5,.5,.38]];
  const lv=y=>{ let i=0; while(i<LV.length-2&&LV[i+1][0]<y) i++; const a=LV[i], b=LV[i+1], u=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))); return [1,2,3].map(k=>a[k]+(b[k]-a[k])*u); };
  const px=z=>{ let b=0; for(let i=0;i<PLAN.length;i++){ const [x0,z0]=PLAN[i],[x1,z1]=PLAN[(i+1)%PLAN.length]; if((z0-z)*(z1-z)<=0&&z0!==z1) b=Math.max(b,x0+(x1-x0)*(z-z0)/(z1-z0)); } return b; };
  // punto de la superficie a la altura y; zz = z de verdad (no la de la planta). o = separación hacia afuera
  const S=(zz,y,o=0)=>{ const [k,f,b]=lv(y), z=zz/(zz>0?f:b); return [px(z)*k+o,y,zz]; };

  function leo1(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, v=I.v, a5=v==='a5', ad=v!=='a1', deck=I.deck, tw=I.trW, W=M.W, tx=1.34, hb=1.04, fy=1.22, sw=1.6, ht=1.4, yR=1.72, zr=-3.32;
    const WZ=[2.28,1.57,.87,.17,-.53,-1.23,-1.92];
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.355,wR:.33,WZ,SZ:-2.72,SY:.72,SR:.31,IZ:2.96,IY:.76,IR:.3,RZ:[1.9,1.2,-.16,-1.56],RY:.96,RR:.095});
    // ---- casco: trompa en cuña con el canto abajo, costados que se abren detrás de los guardabarros, motor más alto ----
    const zN=3.36, yN=1.04, zG=2.32, gA=Math.atan((deck-yN)/(zN-zG)), Y=z=>yN+(zN-z)*Math.tan(gA);
    const body=roundPoly(profMesh(root,[[zN,yN],[zG,deck],[-1.62,deck],[-1.82,yR],[zr+.06,yR],[zr,yR-.08],[zr+.12,1.0],[zr+.3,.62],[-2.75,.46],[2.62,.46],[zN+.01,yN-.05]],hb*2,0,mat),.03); body.userData.hullSide=1;
    const up=roundPoly(fixWindingBT(loftBT(root,[RT(2.72,hb+.02,hb-.01,fy-.03,Y(2.72)),RT(2.3,hb+.24,hb+.12,fy-.03,deck-.004),RT(1.78,sw,ht,fy-.03,deck),RT(-1.62,sw,ht,fy-.03,deck),RT(-1.82,sw,ht-.03,fy-.03,yR),RT(-2.9,sw,ht-.05,fy-.03,yR),RT(zr+.05,sw-.16,ht-.2,fy-.03,yR-.03)],mat,true)),.03); up.userData.hullSide=1;
    cast(root,[[1.0,deck-.03],[1.0,deck+.025],[.97,deck+.035]].map(([k,y])=>Array.from({length:36},(_,i)=>{ const a=i/36*Math.PI*2; return [Math.cos(a)*1.12*k,y,.1+Math.sin(a)*1.12*k]; })),mat);
    const G0=(x,z,y=0)=>{ const g=grp(root,x,Y(z)+y,z); g.rotation.x=gA; return g; };
    weld(root,[-hb+.03,deck+.002,zG],[hb-.03,deck+.002,zG],mat); { const g=grp(root,0,0,0); bolts(g,[-.85,.2,.55,.88].flatMap(x=>[2.45,2.75].map(z=>[x,Y(z)+.012,z])),'y',.018); }
    // conductor a la derecha: tapa que gira, pivote y 3 periscopios en el borde del glacis
    { const g=grp(root,-.5,deck,1.86); cyl(g,.36,.39,.045,0,.012,0,30,mat); cyl(g,.31,.33,.045,0,.045,0,28,mat); rbox(g,.3,.045,.18,.36,.035,-.1,mat,.02); cyl(g,.055,.065,.09,.46,.03,-.12,14,mat); for(const a of [-.6,0,.6]) epis(g,Math.sin(a)*.44,.045,Math.cos(a)*.42,a,mat); pipe(g,[[-.09,.06,0],[-.08,.11,0],[.08,.11,0],[.09,.06,0]],.011,_steel,{n:8,s:5}); }
    { const g=G0(.02,2.86); if(ad){ for(const z of [-.2,-.02,.16]){ box(g,1.24,.025,.025,0,.02,z-.1,mat); for(let i=0;i<8;i++) icer(g,-.56+i*.16,z); } } else { rbox(g,.5,.02,.13,0,.008,.3,mat,.006); for(const x of [-.36,.36]) cyl(g,.03,.035,.06,x,.025,0,10,mat); } }        // eslabones de hielo en el glacis
    for(const s of [-1,1]){
      // faros en su base, gancho con grillete, argolla
      { const g=G0(s*.84,3.02); rbox(g,.27,.03,.24,0,.012,0,mat,.01); rx(cyl(g,.082,.066,.14,s*.05,.12,.02,18,mat),Math.PI/2-gA); const h=grp(g,s*.05,.12,.02); h.rotation.x=-gA; rx(cyl(h,.088,.088,.018,0,0,.072,18,_steel),Math.PI/2); rx(cyl(h,.072,.072,.012,0,0,.08,16,lens),Math.PI/2); rx(cyl(g,.045,.04,.1,-s*.09,.075,.03,12,mat),Math.PI/2-gA); rx(cyl(g,.034,.034,.008,-s*.09,.105,.08,10,darkMat),Math.PI/2-gA); cyl(g,.026,.03,.05,s*.05,.215,-.02,10,_red); pipe(g,[[-.14,.02,-.1],[-.14,.13,-.1],[.14,.13,-.1],[.14,.02,-.1]],.011,mat,{n:10,s:5}); }
      { const h=G0(s*.56,3.22); for(const k of [-.055,.055]) rbox(h,.04,.13,.2,k,.06,0,mat,.02); rz(cyl(h,.028,.028,.18,0,.08,.05,10,_steel),Math.PI/2); const k=add(h,ringG('gri',.075,.019),_steel,0,.02,.12); k.rotation.y=Math.PI/2; k.scale.y=1.25; }
      // guardabarros: caja que baja en la trompa, piso estriado, goma, espejo
      const fx=s*(hb+(W/2-hb)/2+.0), fw=W/2-hb;
      st(roundPoly(profMesh(root,[[3.5,1.06],[3.22,1.33],[2.35,1.33],[1.9,1.3],[1.9,fy-.03],[3.12,fy-.03],[3.45,1.03]],fw,fx,mat),.022));
      { const g=grp(root,fx,1.332,2.7); for(let i=0;i<13;i++) box(g,fw-.12,.01,.018,0,.004,-.42+i*.07,mat).castShadow=false; bolts(g,[-.2,.2].flatMap(x=>[-.46,.46].map(z=>[x,.008,z])),'y',.014); }
      st(rx(box(root,tw+.02,.2,.02,s*tx,.98,3.46,_rub),.12));
      { const p=s*(W/2-.13), g=grp(root,p,1.33,2.62); cyl(g,.035,.045,.03,0,.012,0,10,mat); pipe(g,[[0,0,0],[0,.16,0],[s*.03,.24,.02]],.012,_steel,{n:8,s:5}); const m=rbox(g,.2,.15,.045,s*.03,.31,.02,mat,.03); box(m,.16,.11,.006,0,0,-.024,lens); }
      // borde del guardabarros a lo largo, tirantes y faldón de goma con el borde ondulado
      st(rbox(root,W/2-sw+.12,.022,5.1,s*(W/2-(W/2-sw+.12)/2),fy-.012,-.62,mat,.008)); st(rbox(root,.03,.06,6.2,s*(W/2-.015),fy-.0,-.05,mat,.01));
      const P=[[3.13,fy+.09],[2.4,fy+.02],[-3.02,fy+.02],[-3.1,fy-.06],[-3.1,.98]], n=48, z1=-3.1, z0=3.2; for(let i=1;i<=n;i++){ const z=z1+(z0-z1)*i/n; P.push([z,(z>2.75?.98+(z-2.75)*.2:.94)+.055*Math.cos((z-WZ[3])/.7*Math.PI*2)*(z>2.6||z<-2.5?.3:1)]); }
      st(profMesh(root,P,.02,s*(W/2+.012),mat)); { const g=st(new THREE.Group()); root.add(g); bolts(g,Array.from({length:15},(_,i)=>[s*(W/2+.026),fy-.03,2.75-i*.41]),'x',.016); for(const z of [1.95,.75,-.45,-1.65]) box(g,.006,.24,.012,s*(W/2+.024),fy-.12,z,darkMat).castShadow=false; }
      st(rx(box(root,tw,.3,.02,s*tx,1.02,-3.28,_rub),.12));
      // costado inclinado: pala, hacha, baquetas en su soporte, matafuegos, cajón, cable de remolque
      const tilt=Math.atan((sw-ht)/(deck-fy+.03)), g=grp(root,s*sw,fy-.03,0); g.rotation.z=s*tilt; const X=d=>s*d;
      if(s>0){ shovel(g,X(.04),.13,1.05,mat); rx(cyl(g,.02,.022,.8,X(.045),.29,.8,8,_steel),Math.PI/2).material=DET3.M._wd; roundPoly(profMesh(g,[[1.17,.33],[1.09,.33],[1.07,.2],[1.2,.2]],.03,X(.045),_steel),.006,1); for(const z of [.6,1.0]) clamp(g,X(.045),.29,z,mat); rbox(g,.05,.2,.84,X(.02),.22,-.02,mat,.01); for(let i=0;i<5;i++) rx(cyl(g,.016,.016,.8,X(.05),.14+i*.04,-.02,7,_steel),Math.PI/2); for(const z of [-.3,.26]) box(g,.02,.22,.03,X(.07),.22,z,mat); for(const y of [.15,.27]) rx(cyl(g,.028,.028,.3,X(.035),y,-.72,10,_red),Math.PI/2); }
      else { rbox(g,.1,.24,.7,X(.04),.2,.85,mat,.03); for(const z of [.62,1.08]) rbox(g,.02,.08,.05,X(.095),.25,z,_steel,.008); bar(g,X(.035),.14,-.1,1.1); bar(g,X(.035),.2,-.1,1.1); for(const z of [-.5,.3]) clamp(g,X(.03),.17,z,mat); rbox(g,.09,.16,.3,X(.035),.19,-.92,_cv,.03); }
      { const b=rbox(g,.05,.3,.62,X(.015),.21,-1.36,mat,.015); for(const a of [.42,-.42]){ const k=box(b,.012,.018,.62,X(.028),0,0,mat); k.rotation.x=a; k.castShadow=false; } bolts(b,[-.27,.27].flatMap(z=>[-.12,.12].map(y=>[X(.028),y,z])),'x',.014); }
      const cT=[]; for(const [y,z] of [[.44,1.3],[.41,.7],[.43,.1],[.42,-.6],[.44,-1.3]]) cT.push([X(.02),y,z]); pipe(g,cT,.019,_steel,{n:24,t:.5}); for(const z of [1.0,.1,-.9]) clamp(g,X(.0),.425,z,mat); for(const z of [1.36,-1.36]){ const e=add(g,ringG('oj',.05,.018),_steel,X(.02),.435,z); e.rotation.y=Math.PI/2; }
      // rejillas de salida del aire: caja acampanada con 7 persianas y 2 parantes
      { const F=[[-1.92,.0],[-3.16,.0]], y0=fy+.02, y1=yR+.015, xo=sw+.02, xi=ht+.12, poly=[]; const A=(x,y,z)=>[s*x,y,z], a=F[0][0], b=F[1][0], I0=ht-.1;
        poly.push([[A(xo,y0,a),A(xo-.05,y0,b),A(xi-.05,y1,b),A(xi,y1,a)],[s,.3,0]],[[A(I0,y0,a),A(I0,y0,b),A(I0,y1,b),A(I0,y1,a)],[-s,0,0]],[[A(xi,y1,a),A(xi-.05,y1,b),A(I0,y1,b),A(I0,y1,a)],[0,1,0]],[[A(xo,y0,a),A(xo-.05,y0,b),A(I0,y0,b),A(I0,y0,a)],[0,-1,0]],[[A(xo,y0,a),A(xi,y1,a),A(I0,y1,a),A(I0,y0,a)],[0,0,1]],[[A(xo-.05,y0,b),A(xi-.05,y1,b),A(I0,y1,b),A(I0,y0,b)],[0,0,-1]]);
        st(polyMesh(root,poly,mat,.02)); const l=a-b, e=grp(root,s*((xo+xi)/2-.025),(y0+y1)/2,(a+b)/2); e.rotation.order='YXZ'; e.rotation.y=s*Math.atan(.05/l); e.rotation.z=s*Math.atan((xo-xi)/(y1-y0)); const hh=Math.hypot(xo-xi,y1-y0);
        box(e,.012,hh-.07,l-.1,X(.002),0,0,darkMat).castShadow=false; for(let i=0;i<8;i++){ const k=box(e,.045,.016,l-.09,X(.018),-hh/2+.055+i*(hh-.11)/7,0,mat); k.rotation.z=-s*.5; k.castShadow=false; } for(const z of [-l/2+.04,-l/6,l/6,l/2-.04]) box(e,.045,hh-.04,.03,X(.016),0,z,mat); for(const y of [-hh/2+.02,hh/2-.02]) box(e,.045,.03,l-.02,X(.016),y,0,mat); } }
    // ---- techo del motor: rejilla cuadrada con su marco, bocas, rieles del esnórquel y baquetas ----
    { const Yt=yR+.003; weld(root,[-ht+.12,yR,-2.12],[ht-.12,yR,-2.12],mat); const g=grp(root,0,Yt,-2.75); rbox(g,1.12,.03,.94,0,.004,0,mat,.01); box(g,1.0,.012,.82,0,.018,0,darkMat).castShadow=false; for(let i=0;i<12;i++) box(g,1.0,.02,.013,0,.027,-.38+i*.069,mat).castShadow=false; for(let i=0;i<14;i++) box(g,.011,.02,.82,-.46+i*.0708,.025,0,mat).castShadow=false;
      const e=grp(root,0,Yt,0); bolts(e,[-1.12,-.75,.75,1.12].flatMap(x=>[-2.3,-2.95].map(z=>[x,.008,z])),'y',.017); for(const [x,z,r] of [[-.62,-2.2,.075],[.1,-2.2,.055],[.9,-3.05,.07]]){ cyl(e,r,r*1.1,.03,x,.01,z,20,mat); rbox(e,r*1.5,.025,.022,x,.03,z,mat,.006); } rbox(e,.36,.022,.12,.55,.008,-2.2,mat,.01);
      for(const s of [-1,1]){ rbox(e,.13,.045,.36,s*.5,.015,-1.96,mat,.012); lift(e,s*1.05,.0,-1.98,mat); const k=grp(root,s*.55,deck+.0,-1.38); rbox(k,.13,.04,.36,0,.015,0,mat,.012); cyl(k,.05,.055,.03,s*.42,.012,0,14,mat); }
      // traba del cañón, plegada sobre el borde
      const k=grp(root,-.0,Yt,-3.24); for(const s of [-1,1]) weld(k,[s*.18,.01,0],[s*.08,.13,.02],mat).scale.set(2.4,1,2.4); const r=add(k,geo('trL',()=>new THREE.TorusGeometry(.1,.024,6,16,Math.PI)),mat,0,.13,.02); r.rotation.z=Math.PI; }
    // ---- popa: tapa con eslabones de repuesto, luces, ganchos, enganche, teléfono, cruz de marcha nocturna ----
    { const p=grp(root,0,1.36,zr+.0); p.rotation.x=.18; rbox(p,1.5,.42,.05,0,0,-.03,mat,.015); bolts(p,[-.7,-.25,.25,.7].flatMap(x=>[-.17,.17].map(y=>[x,y,-.06])),'z',.017); for(const s of [-1,1]) for(let i=0;i<2;i++){ const l=rbox(p,.24,.13,.05,s*(.24+i*.27),0,-.075,_steel,.012); for(const x of [-.06,.06]) box(l,.085,.08,.02,x,0,-.03,_rub); }
      for(const s of [-1,1]){ const g=grp(root,s*.9,1.32,zr+.0); g.rotation.x=.18; rbox(g,.2,.15,.1,0,0,-.03,mat,.025); for(const [x,m] of [[-.045,_red],[.045,lens]]){ rx(cyl(g,.034,.034,.02,x,0,-.085,12,m),Math.PI/2); } pipe(g,[[-.13,.09,.0],[-.13,.09,-.13],[.13,.09,-.13],[.13,.09,.0]],.011,mat,{n:10,s:5});
        const h=grp(root,s*.62,.88,zr+.13); for(const k of [-.055,.055]) rbox(h,.045,.2,.24,k,0,-.03,mat,.02); rz(cyl(h,.028,.028,.18,0,0,-.09,10,_steel),Math.PI/2); const k=add(h,ringG('gri',.075,.019),_steel,0,-.07,-.13); k.rotation.y=Math.PI/2; k.scale.y=1.25; }
      const e=grp(root,0,.9,zr+.13); rbox(e,.26,.22,.12,0,0,0,mat,.02); rx(cyl(e,.055,.065,.18,0,0,-.12,14,_steel),Math.PI/2); add(e,ringG('pin',.06,.022),_steel,0,0,-.23).rotation.y=Math.PI/2; const f=grp(root,-.98,1.56,zr+.06); rbox(f,.2,.24,.12,0,0,-.03,mat,.03); }

    // ---- torre ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, q=z=>z-M.tz, at=(s,z,y,o=0)=>{ const p=S(z,y,o); return [s*p[0],p[1],q(p[2])]; };
    cast(tur,LV.map(([y,k,f,b])=>PLAN.map(([x,z])=>[x*k,y,q(z*(z>0?f:b))])),mat).userData.turShell=1; cyl(tur,1.02,1.04,.09,0,.0,q(.1),40,darkMat);
    if(ad){ // placas sobre tacos de goma: abajo siguen la panza, arriba el hombro; con su bulón en cada esquina
      for(const s of [-1,1]){ const O=(z,y,o)=>{ const p=S(z,y), a=S(z-.06,y), d=Math.atan2(a[0]-p[0],.06); return [s*(p[0]+o*Math.cos(d)),y,q(z+o*Math.sin(d))]; };
        for(const [z0,z1] of [[1.17,.62],[.59,.03],[.0,-.56],[-.59,-1.02]]) for(const [ya,yb] of [[.1,.36],[.375,.67]]){ const c=[[z0,ya],[z1,ya],[z1,yb],[z0,yb]].map(([z,y])=>[z>0?Math.min(z,1.25*lv(y)[1]):Math.max(z,-1.08*lv(y)[2]),y]), o=c.map(([z,y])=>O(z,y,.085)), i=c.map(([z,y])=>O(z,y,.047));
            const cc=k=>[0,1,2].map(j=>(o[k][j]+o[(k+1)%4][j]-i[k][j]-i[(k+1)%4][j])), F=[[o,[s,0,0]],[i,[-s,0,0]]]; const m=[0,1,2].map(j=>(o[0][j]+o[1][j]+o[2][j]+o[3][j])/4); for(let k=0;k<4;k++){ const k2=(k+1)%4; F.push([[o[k],o[k2],i[k2],i[k]],[0,1,2].map(j=>(o[k][j]+o[k2][j])/2-m[j])]); }
            polyMesh(tur,F,mat,.012,1); for(let k=0;k<4;k++){ const p=[0,1,2].map(j=>o[k][j]+(m[j]-o[k][j])*.2); bolts(tur,[p],'x',.019); weld(tur,p,[0,1,2].map(j=>i[k][j]+(m[j]-o[k][j])*.2-(j===0?s*.07:0)),_rub).scale.set(2.2,1,2.2); } } } }
    else for(const s of [-1,1]) for(const [z0,z1] of [[1.0,.55],[.42,-.12],[-.25,-.75]]) pipe(tur,[at(s,z0,.33,-.005),at(s,z0-.04,.3,.02),at(s,z1+.04,.3,.02),at(s,z1,.33,-.005)],.013,mat,{n:12,s:5});   // estribos bajos
    // mantelete: fundido con funda de lona (1A1) o en cuña de chapa (1V y 1A5)
    const gy=.285, zS=1.28, G=gunMount(t,tur,0,gy,q(zS),M.gl,M.gr,mat,{shield:false}), gr=M.gr;
    if(!ad){ const se=(z,w,h,n,c=.015)=>Array.from({length:32},(_,i)=>{ const a=i/32*Math.PI*2, C=Math.cos(a), D=Math.sin(a); return [Math.sign(C)*Math.pow(Math.abs(C),2/n)*w,c+Math.sign(D)*Math.pow(Math.abs(D),2/n)*h,z]; });
      cast(G.gp,[se(.0,.74,.27,4),se(.3,.79,.295,3.8),se(.44,.77,.29,3.6),se(.58,.68,.265,3.2),se(.7,.5,.225,2.8),se(.79,.31,.185,2.4,.01),se(.85,.19,.16,2,0),se(.94,.165,.15,2,0)],mat);
      cast(G.gp,[se(.06,.8,.325,4),se(.12,.825,.33,4),se(.2,.808,.315,3.9),se(.27,.825,.32,3.9),se(.33,.8,.302,3.8)],_cv); for(const x of [-.5,.5]) lift(G.gp,x,.27,.5,mat,Math.PI/2); rx(cyl(G.gp,.05,.055,.06,.3,.03,.735,14,mat),Math.PI/2-.35); rx(cyl(G.gp,.022,.022,.09,.3,.03,.75,8,darkMat),Math.PI/2); rx(cyl(G.gp,.05,.055,.06,-.3,.06,.735,14,mat),Math.PI/2-.35); rx(cyl(G.gp,.036,.036,.07,-.3,.065,.743,12,lens),Math.PI/2-.35);
      const l=grp(G.gp,.3,.56,.34); rbox(l,.46,.42,.36,0,0,0,mat,.04); rbox(l,.4,.36,.03,0,0,.18,_steel,.01); box(l,.35,.31,.012,0,0,.197,lens); for(const x of [-.16,.16]) rbox(l,.05,.16,.12,x,-.25,0,mat,.012); bolts(l,[-.17,.17].flatMap(z=>[-.15,.15].map(y=>[.232,y,z*.8])),'x',.013); }   // reflector
    else { const w=roundPoly(fixWindingBT(loftBT(G.gp,[RT(.02,.8,.76,-.265,.31),RT(.36,.82,.78,-.27,.315),RT(.62,.6,.54,-.235,.27),RT(.86,.27,.23,-.18,.19)],mat,true)),.025); for(const x of [-.55,.55]) lift(G.gp,x,.3,.22,mat,Math.PI/2); bolts(G.gp,[-1,1].flatMap(s=>[[.1,.2],[.1,-.17],[.32,.2],[.32,-.17]].map(([z,y])=>[s*(.81-(y>0?.03:.003)),y,z])),'x',.018); bolts(G.gp,[-.62,-.2,.2,.62].map(x=>[x,.32,.1]),'y',.018);
      rx(cyl(G.gp,.17,.2,.1,0,0,.88,24,mat),Math.PI/2); rx(cyl(G.gp,.04,.045,.05,.4,.05,.76,12,mat),Math.PI/2); rx(cyl(G.gp,.02,.02,.07,.4,.05,.77,8,darkMat),Math.PI/2); if(!a5){ rx(cyl(G.gp,.045,.05,.05,-.4,.07,.755,12,mat),Math.PI/2); rx(cyl(G.gp,.034,.034,.055,-.4,.07,.758,12,lens),Math.PI/2); }
      else { const l=grp(G.gp,.3,.44,.2); for(const x of [-.1,.1]) rbox(l,.04,.1,.1,x,-.1,0,mat,.01); rbox(l,.34,.24,.32,0,.05,0,mat,.03); rx(cyl(l,.085,.085,.03,0,.05,.165,20,_steel),Math.PI/2); rx(cyl(l,.07,.07,.012,0,.05,.18,18,lens),Math.PI/2); } }                                                      // cámara nocturna del 1A5
    // tubo L7 de 105: manga térmica por tramos, evacuador en el medio
    { G.bm.material=mat; const Z=(a,b,l,z,m=mat,s=22)=>rx(cyl(G.barrel,b,a,l,0,0,z,s,m),Math.PI/2), ev=2.33, b0=.9, b1=ev-.3; Z(gr*1.7,gr*1.7,.1,.95,_steel); Z(gr*1.62,gr*1.56,b1-b0,(b0+b1)/2); for(const z of [1.35,1.75,b1-.03]) Z(gr*1.7,gr*1.68,.035,z,_steel); Z(gr*1.5,gr*2.1,.07,ev-.27); Z(gr*2.1,gr*2.1,.48,ev); Z(gr*2.1,gr*1.45,.08,ev+.27);
      const c0=ev+.33, c1=M.gl-.1; Z(gr*1.5,gr*1.42,c1-c0,(c0+c1)/2); for(const z of [c0+.03,c0+.65,c0+1.25,c1-.03]) Z(gr*1.58,gr*1.56,.035,z,_steel); Z(gr*1.3,gr*1.3,.22,M.gl+.015); Z(gr*.8,gr*.8,.006,M.gl+.127,darkMat); if(a5){ rbox(G.barrel,.055,.07,.1,0,gr*1.55,M.gl-.0,mat,.012); } }
    // ojos del telémetro (el 1A5 los lleva tapados)
    for(const s of [-1,1]){ const p=at(s,.93,.56,-.05), o=grp(tur,...p); o.rotation.order='YXZ'; o.rotation.y=-s*.32; rz(cyl(o,.135,.165,.26,s*.05,0,0,24,mat),-s*Math.PI/2); rz(cyl(o,.15,.15,.03,s*.17,0,0,24,mat),Math.PI/2); if(a5) bolts(o,Array.from({length:8},(_,i)=>[s*.19,Math.sin(i*.785)*.11,Math.cos(i*.785)*.11]),'x',.013); else { rz(cyl(o,.095,.095,.012,s*.188,0,0,20,lens),Math.PI/2); bolts(o,Array.from({length:10},(_,i)=>[s*.19,Math.sin(i*.628)*.122,Math.cos(i*.628)*.122]),'x',.011); } }
    // ---- techo ----
    const R=th-.012;
    { const x=-.42, z=q(-.12); cyl(tur,.37,.41,.08,x,R+.02,z,32,mat); for(let i=0;i<8;i++){ const a=i*Math.PI/4; epis(tur,x+Math.sin(a)*.37,R+.075,z+Math.cos(a)*.37,a,mat); } cyl(tur,.31,.33,.07,x,R+.085,z,30,mat); lift(tur,x,R+.115,z,_steel); rbox(tur,.24,.06,.12,x,R+.07,z-.42,mat,.02); }          // cúpula del jefe
    { const x=.4, z=q(-.12); cyl(tur,.35,.38,.05,x,R+.012,z,30,mat); cyl(tur,.3,.32,.045,x,R+.05,z,28,mat); lift(tur,x,R+.07,z,_steel); rbox(tur,.22,.06,.12,x,R+.03,z-.4,mat,.02); epis(tur,x,R+.05,z+.47,0,mat); const r=add(tur,ringG('aroL',.44,.018,36),_steel,x,R+.12,z); r.rotation.x=Math.PI/2; for(let i=0;i<4;i++){ const a=i*Math.PI/2+.7; cyl(tur,.014,.014,.13,x+Math.cos(a)*.44,R+.055,z+Math.sin(a)*.44,6,_steel); }
      mgMount(tur,x,R+.45,z+.44,{post:.31,...MG_AA,seat:['loader','commander']}); }
    { const x=a5?-.1:-.36, z=q(a5?.2:.42); cyl(tur,.12,.14,.09,x,R+.02,z,20,mat); cyl(tur,.085,.09,.14,x,R+.12,z,18,mat); const h=rbox(tur,.17,.14,.2,x,R+.25,z,mat,.04); box(h,.11,.08,.012,0,.005,.098,lens); }                                    // TRP 2A del jefe
    if(a5){ const g=grp(tur,-.52,R-.1,q(.62)); rbox(g,.62,.1,.62,0,.03,-.02,mat,.02); rbox(g,.52,.27,.5,0,.2,-.03,mat,.03); rbox(g,.56,.03,.58,0,.345,0,mat,.01); for(const x of [-.12,.12]){ rbox(g,.215,.2,.02,x,.2,.225,_steel,.008); box(g,.17,.15,.012,x,.2,.237,lens); } for(const s of [-1,1]) rbox(g,.025,.25,.14,s*.265,.2,.27,mat,.008); bolts(g,[-.27,.27].flatMap(x=>[-.26,.22].map(z=>[x,.085,z])),'y',.016); }   // EMES 18 con sus postigos abiertos
    else { const g=grp(tur,-.5,R-.02,q(.66)); rbox(g,.2,.12,.22,0,.03,0,mat,.03); box(g,.13,.06,.012,0,.045,.112,lens); }
    { cyl(tur,.1,.12,.05,.05,R+.01,q(.35),18,mat); cyl(tur,.13,.15,.05,.0,R+.0,q(-.52),20,mat); cyl(tur,.16,.16,.022,.0,R+.035,q(-.52),20,mat); for(const [x,z] of [[.62,.62],[-.78,.35],[.55,-.62],[-.55,-.62]]) lift(tur,x,R-.035,q(z),mat,x>0?.5:-.5); }
    // lanzafumígenos: 4 por lado sobre su repisa
    for(const s of [-1,1]){ const o=ad?.08:0, za=.22, zb=-.52, A=at(s,za,.5,o), B=at(s,zb,.5,o), e=new THREE.Group(); e.position.set(...A.map((a,i)=>(a+B[i])/2)); e.rotation.y=Math.atan2(A[0]-B[0],A[2]-B[2]); tur.add(e); rbox(e,.17,.03,.82,s*.05,0,0,mat,.01); for(const z of [-.3,.3]) weld(e,[-s*.04,-.12,z],[s*.12,0,z],mat).scale.set(1.8,1,1.8);
      for(let i=0;i<4;i++){ const c=new THREE.Group(); c.position.set(s*.08,.1,-.3+i*.2); c.rotation.order='YXZ'; c.rotation.y=s*.75; c.rotation.x=.85; e.add(c); cyl(c,.047,.047,.2,0,.02,0,14,mat); cyl(c,.055,.055,.03,0,.115,0,14,mat); cyl(c,.038,.038,.006,0,.133,0,12,darkMat); cyl(c,.05,.036,.06,0,-.1,0,12,_steel); } }
    // portañuela de vainas (izquierda) y asas
    if(!ad){ const p=at(1,-.25,.43,.0), d=grp(tur,...p); rz(cyl(d,.13,.14,.05,0,0,0,24,mat),Math.PI/2-.28); rbox(d,.05,.05,.1,.02,.0,-.14,mat,.01); }
    // ---- canasto: abraza la nuca, con la carga ----
    { const y0=.33, y1=.86, za=-.92, P=(y,k)=>[[-1.12*k,y,q(za)],[-1.12*k,y,q(-1.35)],[-1.0*k,y,q(-1.72)],[-.8*k,y,q(-1.8)],[.8*k,y,q(-1.8)],[1.0*k,y,q(-1.72)],[1.12*k,y,q(-1.35)],[1.12*k,y,q(za)]]; for(const y of [y0,.5,.68,y1]) pipe(tur,P(y,1),y===y0||y===y1?.019:.011,mat,{n:40,s:5,t:.3});
      for(const [x,z] of [[-1.12,-.98],[-1.12,-1.35],[-1.0,-1.72],[-.8,-1.8],[-.4,-1.8],[0,-1.8],[.4,-1.8],[.8,-1.8],[1.0,-1.72],[1.12,-1.35],[1.12,-.98]]){ weld(tur,[x,y0,q(z)],[x,y1,q(z)],mat); const zi=Math.max(-1.2,z+.62), xi=px(Math.max(-1.33,zi))*.93; weld(tur,[x,y0,q(z)],[Math.sign(x)*Math.min(Math.abs(x),xi),y0,q(zi)],mat); }
      for(const s of [-1,1]) for(const y of [y0,y1]) weld(tur,[s*1.12,y,q(za)],[s*(S(-.7,Math.min(y,.7))[0]-.05),Math.min(y,.72),q(-.66)],mat).scale.set(1.6,1,1.6);
      weld(tur,[-1.05,y0+.01,q(-1.55)],[1.05,y0+.01,q(-1.55)],mat);
      rz(cyl(tur,.125,.125,.8,-.48,y0+.145,q(-1.62),16,_cv),Math.PI/2); for(const x of [-.72,-.24]) rz(cyl(tur,.132,.132,.03,x,y0+.145,q(-1.62),16,darkMat),Math.PI/2); rbox(tur,.64,.3,.26,.42,y0+.165,q(-1.61),_cv,.07); rz(cyl(tur,.08,.08,1.0,.0,y0+.35,q(-1.6),14,mat),Math.PI/2);
      for(const s of [-1,1]){ const b=rbox(tur,.16,.38,.36,s*1.02,y0+.2,q(-1.24),s>0?_cv:mat,.03); for(const y of [-.1,.1]) box(b,.172,.022,.372,0,y,0,darkMat).castShadow=false; } }
    H.antenna(t,tur,.62,R-.03,q(-.78),2.4); for(const s of [-1,1]){ cyl(tur,.07,.1,.08,s*.62,R-.06,q(-.78),16,mat); cyl(tur,.03,.05,.16,s*.62,R+.05,q(-.78),12,mat); } cyl(tur,.009,.012,2.2,-.62,th+1.2,q(-.78),5,darkMat);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:1.86,glL:1.2}); t.topH=deck+th+.5; joinGun(t); t.seatPos.driver=new THREE.Vector3(-.5,deck-.5,1.86); }

  const D={numZ:.4,L:7.09,W:3.25,H:2.62,tz:.1,tw:2.42,th:.785,tl:2.85,gl:4.66,gr:.062}, E={W:3.37,H:2.76,tw:2.6};
  GF44.setM('leopard1',D,{deck:1.6,trW:.55,ref:'leo1b',v:'a1'}); GF44.setM('leo1v',{...D,...E,H:2.64},{deck:1.6,trW:.55,ref:'leo1b',v:'v'}); GF44.setM('leo1a5',{...D,...E},{deck:1.6,trW:.55,ref:'leo1b',v:'a5'});
  GF44.REFS.leo1b=leo1;
})();
