/* ---------- Chieftain Mk.3 rehecho con el perfil a escala (27/12/2026, sigue el paso 3 del realismo) ----------
   Referencias, solo para mirar: el perfil del Mk.5 de Tank Encyclopedia (240 px por metro) y modelos de Sketchfab del Mk.3 y Mk.5 (frente, torre, cajas).
   x positiva = izquierda (cargador, reflector); el jefe y el apuntador van a la derecha y el conductor, casi acostado, al medio. I.ref: chief2 (también reemplaza a `chief`). */
(()=>{
  if(!window.HORST2||!window.GF44) return;
  const {roadWheel,rbox,add,geo,pipe,bolts,weld,epis,shovel,pick,bar,joinGun,roundPoly,cast}=DET3, {_steel,_rub,_cv,_red,lens}=DET3.M, {gearC,polyMesh,lona,grp,lift,caja,rx,rz,st,ns}=HORST2;
  const funda=new THREE.MeshLambertMaterial({color:0x6d6a4c}), negro=new THREE.MeshLambertMaterial({color:0x23241f});

  function chief2(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, W=M.W, deck=I.deck, tw=I.trW, tx=1.33, hb=1.0, eg=W/2, fy=1.42, tz=M.tz;
    gearC(root,lkL,lkR,mat,{tx,tw,hb,wR:.42,wy:.45,WZ:[2.48,1.55,.49,-.44,-1.5,-2.435],IZ:3.3,IY:.9,IR:.3,SZ:-3.2,SY:.86,SR:.32,RZ:[2.4,.9,-.5,-2.2],RY:1.1,RR:.115,disco:1});
    // ---- casco: frente fundido y muy acostado, trompa en pico y cara de abajo para atrás ----
    const zN=3.5, yN=1.13, zG=1.75, zR=-3.62, yE=1.78, Y=z=>yN+.05+(zN-.1-z)/(zN-.1-zG)*(deck-yN-.05), gA=Math.atan((deck-yN-.05)/(zN-.1-zG)), hw=1.2;
    roundPoly(profMesh(root,[[zN,yN],[zN-.1,yN+.05],[zG,deck],[-.98,deck],[-1.04,yE],[zR+.1,yE],[zR,1.4],[zR+.12,.95],[zR+.6,.5],[2.95,.5],[zN-.03,yN-.08]],hb*2,0,mat),.02).userData.hullSide=1;
    const G0=(x,z,y=0)=>{ const g=grp(root,x,Y(z)+y,z); g.rotation.x=gA; return g; };
    weld(root,[-hb+.01,yN,zN],[hb-.01,yN,zN],mat);
    for(const s of [-1,1]){ const mx=s*(hb+eg)/2, fw=eg-hb;
      // hombro inclinado entre el casco y el guardabarros
      { const V=[[s*(hb-.02),deck,1.9],[s*(hb-.02),deck,-1.02],[s*1.45,fy+.02,-1.02],[s*1.45,fy+.02,1.9],[s*(hb-.02),fy-.1,1.9],[s*(hb-.02),fy-.1,-1.02],[s*1.45,fy-.02,-1.02],[s*1.45,fy-.02,1.9]]; polyMesh(root,V,[[0,1,2,3],[4,5,6,7],[0,3,7,4],[1,2,6,5],[2,3,7,6],[0,1,5,4]],mat); }
      rbox(root,fw+.02,.025,6.25,mx,fy-.012,-.2,mat,.006);
      // punta del guardabarros: cae adelante en dos quiebres y termina en goma
      { const P=[[2.92,fy],[3.45,fy-.03],[3.68,fy-.15],[3.72,fy-.25]]; for(let i=0;i<3;i++){ const [a,b]=[P[i],P[i+1]], L=Math.hypot(b[0]-a[0],b[1]-a[1]), g=grp(root,mx,(a[1]+b[1])/2,(a[0]+b[0])/2); g.rotation.x=Math.atan2(a[1]-b[1],b[0]-a[0]); rbox(g,fw+.02,.025,L+.015,0,0,0,mat,.006); }
        const g=grp(root,mx,fy-.34,3.75); g.rotation.x=-.18; ns(box(g,fw-.01,.2,.018,0,0,0,_rub)); bolts(g,[-.28,-.1,.1,.28].map(x=>[x,.075,.014]),'z',.014); for(const q of [-1,1]){ const V=[]; for(const xx of [.0,.02]) for(const [z,y] of [[3.0,fy],[3.45,fy-.03],[3.68,fy-.15],[3.72,fy-.25],[3.5,fy-.18]]) V.push([mx+q*(fw/2-xx),y,z]); polyMesh(root,V,[[0,1,2,3,4],[5,6,7,8,9],[0,1,6,5],[1,2,7,6],[2,3,8,7],[3,4,9,8],[4,0,5,9]],mat); } }
      for(const z of [2.8,1.6,.3,-1.0,-2.2,-3.1]) weld(root,[s*(hb+.01),fy-.2,z],[s*(eg-.08),fy-.03,z],mat).scale.set(2,1,2);
      // faldón en cuatro paños con sus trabas arriba y abajo
      const fal=P=>{ const V=[], n=P.length; for(const xx of [eg-.012,eg+.012]) for(const [z,y] of P) V.push([s*xx,y,z]); const F=[P.map((_,i)=>i),P.map((_,i)=>n+i)]; for(let i=0;i<n;i++) F.push([i,(i+1)%n,n+(i+1)%n,n+i]); polyMesh(root,V,F,mat).userData.hullSide=1; };
      const yb=.66; fal([[3.51,1.23],[2.95,yb],[2.04,yb],[2.04,fy],[3.45,fy-.02]]); fal([[2.025,yb],[.015,yb],[.015,fy],[2.025,fy]]); fal([[0,yb],[-1.885,yb],[-1.885,fy],[0,fy]]); fal([[-1.9,yb],[-2.03,yb],[-3.32,1.2],[-3.32,fy],[-1.9,fy]]);
      for(const [a,b] of [[[3.5,1.23],[2.95,yb+.01]],[[2.95,yb+.005],[2.05,yb+.005]],[[2.01,yb+.005],[.03,yb+.005]],[[-.02,yb+.005],[-1.87,yb+.005]],[[-2.03,yb+.01],[-3.3,1.205]]]) weld(root,[s*(eg+.012),a[1],a[0]],[s*(eg+.012),b[1],b[0]],mat).scale.set(.9,1,.9);
      for(const [y,Z] of [[fy-.13,[3.35,2.8,2.2,1.53,.9,.28,-.42,-1.05,-1.55,-2.15,-2.8]],[yb+.07,[2.5,1.86,1.2,.56,-.13,-.77,-1.38,-2.0]]]) for(const z of Z) rbox(root,.026,.028,.13,s*(eg+.014),y,z,_steel,.008);
      // cajas del guardabarros: dos adelante con tapa en pendiente y dos largas atrás
      const cu=(z0,z1,y0,y1,xi)=>{ const xo=eg-.05, V=[]; for(const [z,y] of [[z0,y0],[z1,y1]]) V.push([s*xi,fy,z],[s*xo,fy,z],[s*xo,y-.03,z],[s*(xo-.04),y,z],[s*xi,y,z]); polyMesh(root,V,[[0,1,2,3,4],[5,6,7,8,9],[0,1,6,5],[1,2,7,6],[2,3,8,7],[3,4,9,8],[4,0,5,9]],mat);
        const ym=(y0+y1)/2; weld(root,[s*(xo+.003),y0-.055,z0-.01],[s*(xo+.003),y1-.055,z1+.01],darkMat).scale.set(.6,1,.6); for(const k of [.2,.5,.8]) rbox(root,.02,.08,.05,s*(xo+.008),y0+(y1-y0)*k-.06,z0+(z1-z0)*k,_steel,.006); const l=lift(root,s*(xo-.22),ym+.0,(z0+z1)/2,mat); l.rotation.x=Math.atan((y1-y0)/(z0-z1)); };
      cu(2.72,1.99,1.62,1.71,1.16); cu(1.9,.58,1.63,1.68,1.2);
      for(const [a,b] of [[-1.03,-1.74],[-1.76,-2.47]]) caja(root,mx+s*.01,fy+.215,(a+b)/2,fw-.08,.42,a-b,mat,s);
      rbox(root,fw-.1,.34,.86,mx,fy+.17,-2.93,mat,.03); { const g=grp(root,mx,fy+.342,-2.93); ns(box(g,fw-.2,.008,.72,0,0,0,darkMat)); for(let i=0;i<10;i++) ns(st(box(g,fw-.2,.02,.03,0,.006,-.32+i*.071,mat))); } for(const z of [-2.7,-3.15]) rbox(root,.02,.07,.05,s*(eg-.045),fy+.26,z,_steel,.006);
      // faros dobles con defensa, luz de giro y espejo
      { const g=grp(root,s*.78,Y(2.95)+.17,2.95); rbox(g,.34,.03,.12,0,-.1,0,mat,.01); rbox(g,.06,.14,.06,0,-.14,0,mat,.012); for(const x of [-.095,.095]){ rx(cyl(g,.085,.06,.12,x,0,0,20,mat),Math.PI/2); rx(cyl(g,.092,.092,.025,x,0,.06,20,_steel),Math.PI/2); rx(cyl(g,.078,.078,.01,x,0,.074,18,x*s>0?negro:lens),Math.PI/2); }
        for(const z of [.13,-.1]) pipe(g,[[-.22,-.2,z],[-.22,.13,z],[.22,.13,z],[.22,-.2,z]],.012,mat,{n:18,s:5}); for(const x of [-.22,0,.22]) weld(g,[x,.13,.13],[x,.13,-.1],mat); weld(g,[0,-.18,.13],[0,.13,.13],mat); }
      { const g=grp(root,s*1.3,fy+.03,3.1); const b=add(g,geo('chgi',()=>new THREE.SphereGeometry(.06,14,8)),mat,0,.04,0); b.scale.z=1.2;  const m=grp(root,s*1.52,fy,3.16); rbox(m,.18,.1,.1,0,.05,0,mat,.02); weld(m,[0,.08,0],[0,.24,0],_steel); const e=rx(cyl(m,.055,.055,.025,0,.28,0,16,negro),Math.PI/2); e.scale.x=.8; }
      // ganchos de remolque adelante y atrás
      for(const [x,y,z,k] of [[s*.62,.93,3.33,1],[s*.68,1.0,zR+.06,-1]]){ const h=grp(root,x,y,z); rbox(h,.06,.24,.16,0,0,0,mat,.03); rz(cyl(h,.032,.032,.17,0,.02,.05*k,12,_steel),Math.PI/2); const a=add(h,geo('chga',()=>new THREE.TorusGeometry(.05,.017,6,14)),_steel,0,-.08,.09*k); a.rotation.y=Math.PI/2; a.scale.y=1.35; }
      // cable de remolque por encima del faldón
      if(s>0) pipe(root,[[eg-.01,fy+.06,.42],[eg-.0,fy+.035,-.4],[eg-.0,fy+.03,-1.6],[eg-.0,fy+.02,-3.2]],.017,_steel,{n:30,s:6}); }
    { const g=grp(root,0,.82,3.24); rbox(g,.09,.22,.14,0,0,0,mat,.03); rz(cyl(g,.04,.04,.12,0,-.03,.04,14,_steel),Math.PI/2); }
    // rompeolas del frente, moldura curva alrededor del puesto del conductor y su escotilla con periscopio
    { const g=G0(0,3.12,.02); const b=rbox(g,1.02,.15,.022,0,.055,0,mat,.006); b.rotation.x=.45; ns(rbox(g,.98,.02,.1,0,.0,-.05,darkMat,.005)); rbox(G0(-.1,2.86,.012),.2,.02,.12,0,0,0,mat,.006);
      pipe(root,Array.from({length:25},(_,i)=>{ const a=-1.2+i/24*2.4, z=1.78+Math.cos(a)*.92, x=Math.sin(a)*.86; return [x,Y(z)+.012,z]; }),.018,mat,{n:48,s:6});
      const d=G0(0,2.12,.0); cyl(d,.34,.37,.045,0,.01,0,34,mat); cyl(d,.29,.3,.03,0,.045,0,32,mat); lift(d,.0,.055,.08,mat); rbox(d,.12,.06,.18,-.33,.03,-.05,mat,.02); const p=grp(root,0,Y(1.92)+.04,1.78); rbox(p,.36,.13,.14,0,.02,0,mat,.025); ns(box(p,.28,.07,.012,0,.03,.072,lens)); rbox(p,.4,.02,.2,0,.095,.02,mat,.006); for(const s of [-1,1]) weld(p,[s*.24,-.02,.0],[s*.5,-.03,.05],mat).scale.set(2.2,1,2.2); }
    // ---- techo del motor: rejas en dos filas ----
    { const g=grp(root,0,yE,-2.25); for(const s of [-1,1]) for(const [z,d] of [[.7,.9],[-.38,1.14]]){ const c=grp(g,s*.485,.01,z); rbox(c,.93,.05,d,0,0,0,mat,.012); ns(box(c,.8,.012,d-.14,0,.024,0,darkMat)); const n=Math.round((d-.16)/.065); for(let i=0;i<n;i++) ns(rx(box(c,.8,.045,.013,0,.034,-(d-.16)/2+(i+.5)*(d-.16)/n,mat),.55)); for(const x of [-.41,0,.41]) box(c,.02,.05,d-.12,x,.035,0,mat); bolts(c,[-.44,.44].flatMap(x=>[-1,1].map(k=>[x,.027,k*(d/2-.04)])),'y',.015); lift(c,0,.05,d/2-.05,mat); }
      rbox(root,1.9,.04,.24,0,yE+.01,-3.4,mat,.012); }
    // popa: silenciador grande en caja, dos salidas, luces, teléfono de infantería y traba del cañón
    { const g=grp(root,0,1.5,zR-.09); rbox(g,1.15,.42,.24,0,.06,0,mat,.03); for(let i=0;i<7;i++) ns(box(g,1.05,.018,.012,0,-.08+i*.05,-.124,darkMat)); for(const s of [-1,1]){ rx(cyl(g,.075,.075,.14,s*.42,.1,-.16,18,_steel),Math.PI/2); ns(rx(cyl(g,.06,.06,.01,s*.42,.1,-.232,16,darkMat),Math.PI/2)); const b=grp(root,s*1.32,fy-.0,zR+.14); rbox(b,.62,.36,.1,0,.15,0,mat,.02); rbox(b,.13,.15,.06,s*.16,.12,-.07,darkMat,.015); rx(cyl(b,.034,.034,.012,s*.16,.15,-.105,12,_red),Math.PI/2); }
      const p=rbox(root,.24,.3,.16,.84,1.32,zR-.05,mat,.02); rbox(p,.2,.26,.02,0,0,-.085,mat,.01); rbox(p,.03,.05,.03,-.07,0,-.1,_steel,.006);
      const e=grp(root,0,1.05,zR+.03); rbox(e,.3,.2,.14,0,0,0,mat,.025); rx(cyl(e,.05,.065,.18,0,0,-.11,14,_steel),Math.PI/2);
      const k=grp(root,0,yE+.03,-3.32); for(const s of [-1,1]) weld(k,[s*.24,0,-.05],[s*.08,.11,.14],mat).scale.set(2.6,1,2.6); const r=add(k,geo('chtr',()=>new THREE.TorusGeometry(.13,.022,6,16,Math.PI)),mat,0,.11,.15); r.rotation.x=-Math.PI/2; }
    shovel(root,-hb-.03,deck-.0,-.15,mat); bar(root,-hb-.02,deck+.01,.75,1.0);

    // ================= torre: fundida en punta, sin mantelete; el techo baja derecho hasta el cañón =================
    const tur=new THREE.Group(); tur.position.set(0,deck,tz); root.add(tur); const T=y=>y-deck, gy=T(2.01), gz=1.0, zb=-1.92;
    cyl(tur,1.1,1.13,.09,0,.0,0,48,darkMat);
    const top=z=>z>1.03?2.49-(z-1.03)*.42:z>-.81?2.52:2.52-(-.81-z)*.08;
    { const ring=(y,zf,wm,zb,wb,nf=1)=>{ const P=[[.26*nf,zf],[.46*nf,zf-.09],[.66*nf,zf-.34],[.86*nf+(wm-.98)*.5,zf-.74],[wm*.985,zf-1.24],[wm,-.15],[wm*.97,Math.max(zb*.5,-.75)],[wb,zb*.84],[wb*.95,zb*.97],[wb*.6,zb]], h=z=>T(Math.min(typeof y==='function'?y(z):y,top(z)-.0)), R=P.map(([x,z])=>[x,h(z),z]); for(let i=P.length-1;i>=0;i--) R.push([-P[i][0],h(P[i][1]),P[i][1]]); return R; };
      const al=(y,m)=>z=>z<-1.0?Math.max(y,m):y;   // el alero de atrás no baja hasta el techo del motor
      cast(tur,[ring(1.745,1.5,.98,-1.12,.72,.95),ring(1.8,1.64,1.04,-1.18,.76,1.0),ring(1.88,1.72,1.08,-1.26,.8,1.03),ring(al(1.95,1.93),1.755,1.1,zb+.04,.82,1.05),ring(2.06,1.75,1.09,zb,.83,1.05),ring(2.17,1.68,1.05,zb,.83,1.03),ring(2.28,1.5,.98,zb,.82,1.0),ring(2.38,1.26,.9,zb,.8,.95),ring(2.45,1.08,.8,zb+.03,.76,.86),ring(2.5,.86,.64,zb+.1,.7,.7),ring(2.525,.6,.42,zb+.3,.5,.5)],mat).userData.turShell=1; }
    const G=gunMount(t,tur,0,gy,gz,M.gl,M.gr,mat,{shield:false}), gr=M.gr; G.bm.material=mat;
    { // lona del hueco del cañón: bolsa fruncida, parche sobre la pendiente y fuelle
      const fr=(a,b,z,q=0,y=0)=>Array.from({length:32},(_,i)=>{ const u=i/32*Math.PI*2, c=Math.cos(u), s=Math.sin(u), w=1+q*Math.sin(u*7); return [Math.sign(c)*Math.pow(Math.abs(c),.7)*a*w,y+Math.sign(s)*Math.pow(Math.abs(s),.75)*b*w,z]; });
      cast(G.gp,[fr(.25,.2,.5),fr(.255,.205,.7),fr(.24,.2,.77,.03),fr(.2,.175,.82,-.03),fr(.165,.155,.86,.02),fr(.15,.145,.9)],negro);
      const L=Array.from({length:19},(_,i)=>{ const r=i%2?.142:.124; return fr(r,r,.88+i*.021); }); cast(G.gp,L,negro);
      const V=[], Q=[[1.72,2.19],[1.52,2.285],[1.26,2.392]]; for(const o of [.022,-.05]) for(const [z,y] of Q) for(const s of [-1,1]) V.push([s*.2,T(y)+o,z+o*.4]); polyMesh(tur,V,[[0,1,3,2],[2,3,5,4],[6,7,9,8],[8,9,11,10],[0,1,7,6],[4,5,11,10],[0,2,8,6],[2,4,10,8],[1,3,9,7],[3,5,11,9]],negro); bolts(tur,[-1,1].flatMap(s=>[[1.66,2.22],[1.52,2.285],[1.39,2.34],[1.28,2.385]].map(([z,y])=>[s*.18,T(y)+.026,z])),'y',.013); lift(tur,.14,T(2.4),1.2,mat); }
    // cañón L11 de 120 mm: funda térmica con flejes, extractor de humos y boca
    { const Z=(a,b,z0,z1,m=mat,n=24)=>rx(cyl(G.barrel,b,a,z1-z0,0,0,(z0+z1)/2,n,m),Math.PI/2), end=M.gl+.12;
      Z(.128,.128,1.26,1.34,_steel); Z(.112,.108,1.33,3.44,funda); for(let i=0;i<9;i++){ const z=1.55+i*.225; Z(.1165,.1165,z,z+.022,mat); ns(rbox(G.barrel,.03,.022,.05,.0,.118,z+.011,_steel,.004)); }
      Z(.125,.128,3.44,3.5); Z(.128,.128,3.49,4.1); Z(.128,.1,4.09,4.16); rbox(G.barrel,.12,.04,.5,0,.128,3.8,mat,.008); for(const z of [3.55,4.04]) Z(.132,.132,z,z+.02,_steel);
      Z(.1,.1,4.15,4.24); Z(.096,.093,4.23,5.44,funda); for(let i=0;i<5;i++){ const z=4.42+i*.225; Z(.1,.1,z,z+.022,mat); ns(rbox(G.barrel,.03,.022,.05,0,.1,z+.011,_steel,.004)); } Z(.1,.1,5.42,5.48,_steel); Z(.088,.09,5.47,end-.02); Z(.09,.084,end-.03,end); rbox(G.barrel,.1,.035,.2,0,.09,end-.16,mat,.01); Z(gr,gr,end+.001,end+.007,darkMat); }
    for(const s of [-1,1]){
      // seis lanzahumos por lado, en panal, apuntando adelante y afuera
      { const g=grp(tur,s*.95,T(2.13),.98); g.rotation.order='YXZ'; g.rotation.y=s*.6; g.rotation.x=-.42; rbox(g,.12,.05,.2,0,-.16,-.06,mat,.015); rbox(g,.05,.2,.08,-s*.06,-.06,-.16,mat,.015); for(const [x,y] of [[-.11,.09],[0,.09],[.11,.09],[-.055,-.005],[.055,-.005],[0,-.1]]){ rx(cyl(g,.046,.046,.24,x,y,0,14,mat),Math.PI/2); rx(cyl(g,.052,.052,.018,x,y,.115,14,_steel),Math.PI/2); ns(rx(cyl(g,.036,.036,.01,x,y,.126,12,darkMat),Math.PI/2)); } }
      { const e=grp(tur,s*.92,T(2.27),.65); rbox(e,.06,.14,.1,0,0,0,mat,.03); } lift(tur,s*.6,T(2.45),.75,mat,s*.5); lift(tur,s*.55,T(2.47),-1.5,mat); }
    // coaxial a la izquierda del cañón, con su tapa abulonada, y la boca de la ametralladora de reglaje arriba
    { const g=grp(tur,.41,T(2.05),1.68); const c=rx(cyl(g,.1,.13,.08,0,0,0,22,mat),Math.PI/2); c.scale.z=1.35; bolts(g,Array.from({length:8},(_,i)=>{ const a=i/8*Math.PI*2; return [Math.cos(a)*.085,Math.sin(a)*.115,.045]; }),'z',.012); rx(cyl(g,.028,.034,.14,0,0,.09,12,_steel),Math.PI/2); ns(rx(cyl(g,.014,.014,.008,0,0,.162,10,darkMat),Math.PI/2)); }
    // costado izquierdo: caja blindada del reflector con su puerta redonda; atrás, la caja curva y el canasto
    { const g=grp(tur,1.24,T(2.19),-.1); rbox(g,.5,.64,.6,0,0,0,mat,.025); rbox(g,.52,.03,.62,0,.31,0,mat,.01); const d=rx(cyl(g,.21,.21,.03,0,0,.31,32,mat),Math.PI/2); ns(rx(cyl(g,.18,.18,.012,0,0,.33,30,lens),Math.PI/2)); for(const y of [-.2,.2]) rbox(g,.022,.03,.22,.256,y,.12,_steel,.006); rbox(g,.02,.14,.03,.258,0,-.16,_steel,.006); rbox(g,.1,.12,.4,-.27,-.18,0,mat,.02);
      const c=grp(tur,1.12,T(2.15),-.66); rbox(c,.46,.46,.46,0,0,0,mat,.1); rz(cyl(c,.12,.12,.08,.22,.02,0,22,mat),Math.PI/2); bolts(c,[-.16,.16].flatMap(y=>[-.15,.15].map(z=>[.232,y,z])),'x',.013); }
    // costado derecho: caja chica con antena, caja grande de estiba
    { const g=grp(tur,-1.12,T(2.14),.14); rbox(g,.26,.24,.24,0,0,0,mat,.02); rbox(g,.02,.18,.18,-.132,0,0,mat,.008); caja(tur,-1.2,T(2.17),-.42,.48,.46,.76,mat,-1); rbox(tur,.14,.1,.5,-1.0,T(1.96),-.42,mat,.02); }
    // canastos del alero (los dos lados) con bultos y el filtro de aire (NBQ) atrás
    { const y0=T(1.98), y1=T(2.38); for(const s of [-1,1]){ const xi=.84, xo=1.24, za=-.9, zz=-1.88; for(const y of [y0,(y0+y1)/2,y1]) pipe(tur,[[s*xi,y,za],[s*xo,y,za],[s*xo,y,zz],[s*xi,y,zz]],.013,mat,{n:28,s:5}); for(let i=0;i<6;i++) weld(tur,[s*xo,y0,za+(zz-za)*i/5],[s*xo,y1,za+(zz-za)*i/5],mat).scale.set(1.5,1,1.5); for(let i=0;i<5;i++) ns(weld(tur,[s*(xi+.02+i*.09),y0,za],[s*(xi+.02+i*.09),y0,zz],mat));
        const g=grp(tur,s*1.04,y0+.01,-1.38); if(s>0){ rbox(g,.32,.3,.46,0,.16,.18,_cv,.06); rx(cyl(g,.12,.12,.4,0,.13,-.27,16,_cv),Math.PI/2); rx(cyl(g,.123,.123,.03,0,.13,-.27,16,_rub),Math.PI/2); } else { rbox(g,.3,.34,.2,0,.17,.3,mat,.02); rbox(g,.3,.34,.2,0,.17,.07,mat,.02); rbox(g,.32,.24,.44,0,.13,-.26,_cv,.06); } }
      const n=grp(tur,0,T(2.16),zb-.2); rbox(n,1.5,.5,.44,0,0,0,mat,.05); for(const x of [-.4,.4]){ rx(cyl(n,.15,.15,.03,x,0,-.225,24,mat),Math.PI/2); ns(rx(cyl(n,.11,.11,.012,x,0,-.243,22,darkMat),Math.PI/2)); } rbox(n,.5,.04,.3,0,.26,0,mat,.012); for(const x of [-.6,0,.6]) for(const y of [-.17,.17]) rbox(n,.05,.07,.02,x,y,-.226,_steel,.006); for(const s of [-1,1]) lift(n,s*.5,.25,0,mat); }
    // ---- techo: cúpula del jefe (derecha) con ametralladora y proyector, mira del apuntador, puertas del cargador ----
    { const g=grp(tur,-.4,T(2.52),-.5); cyl(g,.5,.54,.09,0,.01,0,40,mat); cyl(g,.47,.47,.035,0,.07,0,40,_steel); cyl(g,.4,.45,.13,0,.14,0,36,mat); for(let k=0;k<9;k++){ const a=(k-4)*.66, q=grp(g,Math.sin(a)*.415,.145,Math.cos(a)*.415); q.rotation.y=a; rbox(q,.2,.1,.05,0,0,0,mat,.012); ns(box(q,.15,.06,.01,0,0,.027,lens)); }
      const h=grp(g,0,.215,-.05); cyl(h,.3,.35,.04,0,0,0,32,mat); for(const s of [-1,1]) rx(cyl(h,.022,.022,.2,s*.12,.02,-.31,10,mat),Math.PI/2); lift(h,0,.02,0,_steel);
      const p=grp(g,-.36,.3,.28); rx(cyl(p,.13,.11,.16,0,0,0,26,mat),Math.PI/2); rx(cyl(p,.14,.14,.025,0,0,.08,26,_steel),Math.PI/2); rx(cyl(p,.12,.12,.012,0,0,.09,24,lens),Math.PI/2); weld(p,[0,-.12,0],[.04,-.24,-.02],mat).scale.set(3,1,3);
      mgMount(g,.12,.13,.34,{post:.17,cal:7.62,...MG_AA,seat:['commander']}); rbox(g,.12,.13,.2,.34,.24,.24,mat,.015); weld(g,[.34,.18,.24],[.3,.06,.22],_steel).scale.set(2,1,2); }
    { const g=grp(tur,-.42,T(2.5),.42); rbox(g,.34,.17,.24,0,.04,0,mat,.03); ns(box(g,.25,.09,.012,0,.055,.122,lens)); rbox(g,.38,.022,.3,0,.135,.02,mat,.006); for(const s of [-1,1]) rbox(g,.02,.13,.12,s*.18,.06,.14,mat,.006); }
    { const g=grp(tur,.42,T(2.52),-.42); rbox(g,.62,.035,.62,0,0,0,mat,.015); for(const s of [-1,1]){ rbox(g,.27,.035,.52,s*.14,.03,0,mat,.014); for(const z of [-.17,.17]) rx(cyl(g,.022,.022,.1,s*.285,.045,z,10,mat),Math.PI/2); lift(g,s*.06,.045,.12,mat,Math.PI/2,.05); } epis(g,.05,.02,.46,0,mat); }
    { const v=grp(tur,.05,T(2.49),-1.2); cyl(v,.15,.18,.05,0,.0,0,24,mat); const k=add(v,geo('chvh',()=>new THREE.SphereGeometry(.15,18,6,0,Math.PI*2,0,Math.PI/2)),mat,0,.02,0); k.scale.y=.4; }
    for(const [x,z,y] of [[.8,.52,2.36],[.72,-1.05,2.44],[-1.12,.14,2.26]]){ cyl(tur,.05,.075,.08,x,T(y+.03),z,14,mat); cyl(tur,.028,.04,.12,x,T(y+.12),z,12,darkMat); } H.antenna(t,tur,.72,T(2.6),-1.05,2.2); st(cyl(tur,.005,.009,1.8,.8,T(3.42),.52,6,darkMat)); st(cyl(tur,.005,.009,1.6,-1.12,T(3.22),.14,6,darkMat));
    H.finish(t,M,I,tur,G,deck,{gy,cup:0,drvZ:2.0,glL:1.7}); t.topH=deck+1.15; joinGun(t); t.seatPos.driver=new THREE.Vector3(0,deck-.6,2.05); }

  GF44.setM('chieftain',{L:7.52,W:3.5,H:2.9,tz:.15,tw:2.4,th:.8,tl:3.7,gl:5.76,gr:.06,numZ:-.1},{deck:1.72,trW:.61,ref:'chief2'});
  if(VEH.chieftain){ VEH.chieftain.elevMax=20; VEH.chieftain.depr=10; }
  GF44.REFS.chief2=GF44.REFS.chief=chief2;
})();
