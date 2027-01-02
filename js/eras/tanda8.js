/* ---------- Los pesos pesados del 44-45 rehechos (27/12/2026; usa las ayudas de tanda5.js, window.T5, y de tanda7.js, window.T7) ----------
   Panzer IV Ausf. F2 y H (y la copia del diario), Tiger II, T-34-85, IS-2 mod. 1944 y M4A3E8 «Easy Eight».
   Referencias, solo para mirar: los perfiles a escala de Tank Encyclopedia, medidos con una regla en metros.
   z del casco (0 = centro, + = adelante), y desde el piso, x positiva = izquierda; en la torre T(y) y Z(z) pasan a locales. */
(()=>{
  if(!window.T7||!window.GF44) return;
  const {rbox,add,geo,pipe,bolts,weld,epis,shovel,bar,joinGun,roundPoly,cast}=DET3, {_steel,_rub,_cv,_wd,_red,lens}=DET3.M, {polyMesh,lona,grp,lift,rx,rz,st,ns}=HORST2, {prisma,cinta,anillo,chapas,tubo,escot,faro,gancho,reja,RT,negro}=T5, {sinPasta,wheel,casco,torre,oval,mgCasco,eslabon,cable,herr,freno,disco,interc,V2,T2}=T7;
  const cilX=(p,r0,r1,l,x,y,z,n,mat)=>rz(cyl(p,r0,r1,l,x,y,z,n,mat),Math.PI/2), cilZ=(p,r0,r1,l,x,y,z,n,mat)=>rx(cyl(p,r0,r1,l,x,y,z,n,mat),Math.PI/2);
  const aro=(P,y)=>P.map(([x,z])=>[x,y,z]);
  // orugas y dientes guía; prof va de adelante hacia atrás por arriba y vuelve por abajo
  const oruga=(root,lk,prof,tw,x,z0,z1,D=[0],p=.07)=>{ trackLoop(root,prof,tw,x,lk,sideTrkMat,p); for(let k=0;k<30;k++) for(const d of D) ns(box(root,.045,.1,.07,x+d,.105,z0+k*(z1-z0)/29,darkMat)); };
  // corona motriz de dos discos dentados con seis rayos
  const motriz=(root,x,y,z,r,q0,mat,o)=>{ const sp=wheel(root,x,y,z,r), a0=o.sep, nd=o.nd; for(const q of [-1,1]){ const h=q*a0; add(sp,geo('t8m'+r+(o.lleno?1:0),()=>new THREE.LatheGeometry([V2(r*(o.lleno?.3:.72),.018),V2(r*.93,.018),V2(r*.93,-.018),V2(r*(o.lleno?.3:.72),-.018),V2(r*(o.lleno?.3:.72),.018)].reverse(),34)),mat,0,h,0);
      for(let i=0;i<nd;i++){ const a=i/nd*T2, tt=new THREE.Mesh(_tgTooth,_steel); tt.position.set(Math.cos(a)*r,h,Math.sin(a)*r); tt.rotation.y=-a; tt.scale.set(.85,.13,o.ds||.7); sp.add(tt); }
      for(let i=0;i<(o.rayos||6);i++){ const a=i/(o.rayos||6)*T2; if(!o.lleno) ns(box(sp,r*.5,.03,r*.2,Math.cos(a)*r*.52,h,Math.sin(a)*r*.52,mat)).rotation.y=-a; else ns(cyl(sp,.018,.018,.02,Math.cos(a)*r*.7,h+q*.025,Math.sin(a)*r*.7,6,_steel)); } }
    cyl(sp,r*.34,r*.34,a0*2+.04,0,0,0,22,mat); cyl(sp,r*.2,r*.3,.06,0,q0*(a0+.05),0,20,mat); for(let i=0;i<8;i++){ const a=i/8*T2; ns(cyl(sp,.014,.014,.02,Math.cos(a)*r*.27,q0*(a0+.03),Math.sin(a)*r*.27,5,_steel)); } return sp; };
  // cúpula de jefe con periscopios alrededor
  const cupula=(tur,x,y,z,r,h,n,mat,o={})=>{ window.HATS&&HATS(tur,x,y,z,r); const g=grp(tur,x,y,z); cyl(g,r,r+.05,h*.55,0,h*.27,0,42,mat); cyl(g,r-.05,r-.01,h*.45,0,h*.77,0,42,mat); for(let k=0;k<n;k++){ const a=k/n*T2, q=grp(g,Math.sin(a)*(r-.02),h*.55,Math.cos(a)*(r-.02)); q.rotation.y=a; rbox(q,o.wq||.17,.1,.08,0,0,0,mat,.025); ns(box(q,(o.wq||.17)*.65,.04,.012,0,0,.042,o.oscuro?negro:lens)); } return g; };
  // guardabarros: chapa a lo largo con su reborde
  const guarda=(root,P,x0,x1,mat)=>cinta(root,P,x0,x1,mat,.02);
  const pasam=(p,A,B,n,mat,r=.013)=>pipe(p,[A,[A[0]+n[0],A[1]+n[1],A[2]+n[2]],[B[0]+n[0],B[1]+n[1],B[2]+n[2]],B],r,mat,{n:16,s:6});

  // ================= Rodaje del Panzer IV: ocho ruedas chicas en cuatro bogies con ballestas, cuatro rodillos arriba =================
  function balle(root,lkL,lkR,mat,o){ const {tx,tw,hb}=o, wy=.3, wR=.235, BZ=[1.71,.68,-.36,-1.4], dz=.26, SZ=2.56, SY=.75, SR=.335, IZ=-2.42, IY=.6, IR=.29, RY=1.0, RR=.125;
    const prof=[[SZ,SY+SR+.05],[1.6,RY+RR+.05],[-1.5,RY+RR+.03],[-2.2,IY+IR+.09],[IZ,IY+IR+.05],[IZ-IR-.05,IY],[IZ+.12,IY-IR-.02],[-1.75,0],[2.05,0],[SZ-.12,SY-SR-.04],[SZ+SR+.05,SY]];
    for(const s of [-1,1]){ const x=s*tx, q0=s>0?-1:1; oruga(root,s>0?lkR:lkL,prof,tw,x,-1.7,2.0,[0]);
      for(const z0 of BZ){ for(const d of [-dz,dz]){ const w=wheel(root,x,wy,z0+d,wR); for(const q of [-1,1]) disco(w,'t8bg'+(q===q0),wR,q*.11,1,.065,[[.8,.9],[.96,1],[1,.8],[1,-.8],[.96,-1],[.8,-.9]],_rub,q===q0?24:12);
            disco(w,'t8bl',wR,q0*.11,q0,.065,[[0,1.35],[.24,1.3],[.3,.75],[.5,.2],[.68,.35],[.74,.95],[.81,1.05],[.81,-1],[0,-.6]],mat,20); disco(w,'t8bi',wR,-q0*.11,-q0,.065,[[0,.4],[.74,.4],[.81,.95],[.81,-.95],[0,-.6]],mat,14); cyl(w,wR*.3,wR*.3,.2,0,0,0,14,mat); cyl(w,wR*.13,wR*.17,.03,0,q0*.205,0,10,_steel);
            for(let i=0;i<8;i++){ const a=i/8*T2; ns(cyl(w,.012,.012,.02,Math.cos(a)*wR*.4,q0*.137,Math.sin(a)*wR*.4,5,_steel)); } }
        // soporte abulonado al casco, brazos y ballesta de hojas
        const g=grp(root,s*(hb+.07),0,z0); rbox(g,.12,.3,.42,0,.56,.02,mat,.03); bolts(g,[-.15,.19].flatMap(d=>[.46,.66].map(y=>[s*.065,y,d])),'x',.016); cilX(g,.085,.1,.2,s*.08,.54,.1,20,mat); for(const e of [-1,1]) weld(g,[s*.12,.52,e*.06],[s*.12,wy,e*dz],mat).scale.set(5,1,4);
        for(let i=0;i<4;i++) rbox(g,.075,.022,.52-i*.1,s*.1,.42-i*.022,-.02,_steel,.006); rbox(g,.1,.12,.07,s*.1,.4,-.06,mat,.012); for(const e of [-1,1]) cilX(g,.04,.04,.24,s*.1,wy,e*dz,14,mat); }
      for(const [i,z] of [1.6,.6,-.44,-1.5].entries()){ const r=wheel(root,x,i===3?.94:RY,z,RR); for(const q of [-1,1]){ cyl(r,RR,RR,.07,0,q*.09,0,22,_rub); cyl(r,RR*.72,RR*.72,.075,0,q*.092,0,20,mat); } cyl(r,.03,.04,.27,0,0,0,12,_steel); cilX(root,.04,.055,.22,s*(hb+.08),i===3?.94:RY,z,14,mat); }
      for(const z of [1.1,.1,-.92]) cilX(root,.05,.06,.05,s*(hb+.02),.92,z,16,mat);
      motriz(root,x,SY,SZ,SR,q0,mat,{sep:.13,nd:20,ds:.55}); cilX(root,.24,.29,.13,s*(hb+.05),SY,SZ,28,mat);
      { const w=wheel(root,x,IY,IZ,IR); add(w,geo('t8pi',()=>new THREE.TorusGeometry(IR-.02,.025,8,34)),mat).rotation.x=Math.PI/2; add(w,geo('t8pj',()=>new THREE.LatheGeometry([V2(IR-.03,.07),V2(IR,.07),V2(IR,-.07),V2(IR-.03,-.07),V2(IR-.03,.07)].reverse(),34)),mat); for(let i=0;i<7;i++){ const a=i/7*T2, c=ns(cyl(w,.022,.026,IR*.86,Math.cos(a)*IR*.5,0,Math.sin(a)*IR*.5,8,mat)); c.rotation.order='YXZ'; c.rotation.y=-a; c.rotation.z=Math.PI/2; } cyl(w,.07,.08,.2,0,0,0,18,mat); cyl(w,.04,.055,.04,0,q0*.12,0,14,_steel); cilX(root,.09,.12,.14,s*(hb+.05),IY,IZ,20,mat); } } }

  // =================================== Panzer IV Ausf. F2 y H ===================================
  function pz4c(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, h=!!I.pzh, deck=I.deck, tw=.4, tx=1.24, hb=.93, sw=1.1, fy=1.27, tz=M.tz;
    balle(root,lkL,lkR,mat,{tx,tw,hb});
    // batea con la trompa en tres quiebres y caja de arriba que asoma sobre las orugas
    roundPoly(profMesh(root,[[2.02,1.33],[2.72,1.17],[2.82,.92],[2.42,.44],[-2.2,.44],[-2.62,.72],[-2.5,1.2],[-2.3,1.33]],hb*2,0,mat),.015).userData.hullSide=1;
    const zP=2.0, top=[[zP+.05,fy],[zP-.02,1.63],[1.25,deck],[-2.3,deck],[-2.48,1.36],[-2.46,fy]]; prisma(root,top,-sw,sw,mat).userData.hullSide=1;
    for(const s of [-1,1]){ for(let i=0;i<4;i++) weld(root,[s*sw,top[i][1],top[i][0]],[s*sw,top[i+1][1],top[i+1][0]],mat); weld(root,[s*sw,deck,-.92],[s*sw,fy,-.92],mat); bolts(root,Array.from({length:12},(_,i)=>[s*(sw+.004),fy+.05,1.7-i*.34]),'x',.013);
      // guardabarros con antideslizante, faldón de adelante y de atrás
      const x0=s*(hb-.0), x1=s*1.47; guarda(root,[[-2.42,fy],[2.62,fy],[2.92,1.18],[3.02,.94]],x0,x1,mat); guarda(root,[[-2.4,fy],[-2.72,1.16],[-2.94,1.0]],x0,x1,mat); weld(root,[x1,fy,2.6],[x1,fy,-2.4],mat).scale.set(1.8,1,1.8); for(const z of [2.3,1.2,.1,-1.0,-2.1]) rbox(root,.3,.06,.03,s*1.3,fy-.04,z,mat,.006); weld(root,[x1-.01*s,1.265,2.62],[x0,1.265,2.62],_steel).scale.set(1.5,1,1.5);
      gancho(root,s*.66,.76,2.76,1,mat); gancho(root,s*.62,.68,-2.62,-1,mat);
      if(!h||s>0) faro(root,s*1.3,fy+.13,2.36,mat,.085); weld(root,[s*1.3,fy,2.33],[s*1.3,fy+.08,2.34],mat).scale.set(2.5,1,2.5);
      // tapas del freno sobre el glacis y visor lateral
      { const g=grp(root,s*.5,1.255,2.36); g.rotation.x=.225; rbox(g,.52,.045,.42,0,.012,0,mat,.018); for(const q of [-.15,.15]) cilX(g,.024,.024,.12,q,.04,-.21,12,mat); lift(g,0,.035,.08,_steel); }
      { const g=grp(root,s*sw,1.52,1.62); rbox(g,.06,.17,.3,s*.02,0,0,mat,.02); ns(box(g,.012,.022,.16,s*.052,0,0,negro)); }
      if(I.ins&&!h) st(w2Insignia(root,I.ins,s*(sw+.012),1.52,-.1,s>0?0:Math.PI,.55)); }
    // chapa del frente: visera del conductor (izquierda) y rótula de la MG
    { const a=-.19, g=grp(root,.46,1.46,zP+.03); g.rotation.x=a; rbox(g,.44,.2,.06,0,0,.01,mat,.022); rbox(g,.36,.075,.07,0,.045,.035,mat,.015); ns(box(g,.24,.02,.012,0,-.008,.045,negro)); cilX(g,.022,.022,.4,0,.105,.02,12,mat); for(const q of [-.05,.05]) ns(cilZ(g,.016,.016,.02,q,.145,.012,10,negro)); if(h){ const b=grp(root,0,1.46,zP+.03); b.rotation.x=a; rbox(b,2.14,.05,.035,0,-.13,.012,mat,.008); bolts(b,[-1,-.75,-.12,.12,.8,1].map(x=>[x,.12,.012]),'z',.018); } }
    mgCasco(root,-.5,1.47,zP+.035,mat,{len:.34});
    // repuestos de oruga en la trompa
    for(let i=0;i<8;i++) eslabon(root,-.63+i*.18,1.05,2.82,.165,.2); rbox(root,1.52,.035,.05,0,.93,2.85,mat,.008);
    // techo delantero: dos tapas y periscopio
    for(const s of [-1,1]){ const e=grp(root,s*.62,1.685,1.62); e.rotation.x=.16; rbox(e,.5,.035,.46,0,.012,0,mat,.02); rbox(e,.42,.025,.38,0,.038,0,mat,.015); lift(e,-s*.1,.05,0,_steel); for(const q of [-.14,.14]) cilZ(e,.022,.022,.1,s*.25,.03,q,12,mat); }
    // cubierta del motor: tapas a los dos lados y tomas de aire en los costados
    { for(const s of [-1,1]) for(const z of [-1.28,-1.92]){ rbox(root,.86,.035,.56,s*.48,deck+.012,z,mat,.014); lift(root,s*.7,deck+.03,z,_steel); for(const q of [-.18,.18]) cilZ(root,.02,.02,.09,s*.92,deck+.025,z+q,10,mat); if(h||z<-1.5) reja(root,s*.34,deck+.03,z,.3,.34,mat,.06); }
      for(const s of [-1,1]) for(const y of [1.42,1.5,1.58]){ const g=rbox(root,.09,.02,1.05,s*(sw+.03),y,-1.72,mat,.006); g.rotation.z=s*-.5; } for(const s of [-1,1]){ rbox(root,.1,.3,.03,s*(sw+.03),1.5,-1.18,mat,.008); rbox(root,.1,.3,.03,s*(sw+.03),1.5,-2.26,mat,.008); } }
    // herramientas sobre los guardabarros
    { const y=fy+.03, x=1.29; rbox(root,.24,.2,.62,-x,y+.1,-.15,mat,.02); for(const q of [-.2,.2]) rbox(root,.02,.07,.05,-x-.125,y+.14,-.15+q,_steel,.006); if(!h){ rbox(root,.2,.17,1.15,x,y+.085,-.2,mat,.02); for(const q of [-.4,0,.4]) rbox(root,.21,.02,.03,x,y+.17,-.2+q,_steel,.005); }
      cilZ(root,.05,.05,.52,-x,y+.07,.72,18,_steel); rbox(root,.14,.12,.16,-x,y+.07,1.02,_steel,.02); { const w=rbox(root,.2,.05,.34,-x,y+.03,1.5,_wd,.01); for(const q of [-.12,.12]) rbox(w,.21,.06,.025,0,0,q,_steel,.004); }
      { const g=grp(root,x,y,.95); rx(cyl(g,.02,.022,.9,0,.04,0,10,_wd),Math.PI/2); rbox(g,.18,.025,.24,0,.03,.52,_steel,.01); for(const q of [-.25,.2]) rbox(g,.07,.06,.04,0,.03,q,mat,.008); } for(const q of [0,.055]) cilZ(root,.013,.013,1.7,x+.1,y+.03+q,.6,8,_steel);
      cable(root,[[-1.13,1.62,.9],[-1.15,1.64,.4],[-1.15,1.62,-.6],[-1.13,1.63,-1.0]],.014,26); }
    // popa: silenciador grande a lo ancho, ruedita de tensión, enganche y luz
    { cilX(root,.17,.17,1.05,-.2,1.06,-2.78,30,_steel); for(const x of [-.74,.34]) cilX(root,.175,.175,.03,x,1.06,-2.78,30,mat); for(const x of [-.55,.12]) rbox(root,.05,.38,.2,x,1.06,-2.7,mat,.01); cyl(root,.045,.045,.2,-.5,1.27,-2.8,16,_steel); cilX(root,.1,.1,.42,.66,1.0,-2.72,22,_steel); for(const x of [-.35,.35]) rbox(root,.1,.12,.12,x,.62,-2.56,mat,.02); cilZ(root,.04,.05,.18,0,.62,-2.66,16,_steel); rbox(root,.1,.08,.06,1.25,1.33,-2.42,_red,.02); if(!h) for(let i=0;i<5;i++) cyl(root,.045,.045,.14,-.95+i*.1,1.42,-2.55,14,negro); if(!h) rbox(root,.56,.04,.13,-.75,1.34,-2.55,mat,.01); }
    // ---- torre ----
    const tur=torre(root,deck,tz,.82), T=y=>y-deck, Z=z=>z-tz, gy=T(2.05), gz=Z(.8), N=(y,P)=>anillo(typeof y==='function'?z=>y(z):T(y),P.map(([x,z])=>[x,Z(z)]));
    const A=[[.8,.93],[.95,.42],[1.0,-.35],[.94,-.78],[.62,-1.08]], B=[[.66,.84],[.76,.36],[.8,-.32],[.75,-.68],[.5,-.88]], rf=z=>T(z+tz>-.1?2.41-(z+tz+.1)*.1:2.41);
    chapas(tur,[N(1.8,A.map(([x,z])=>[x*.985,z*.985])),N(1.84,A),N(z=>rf(z)-.02,B),N(rf,B.map(([x,z])=>[x*.98,z*.98]))],mat);
    for(const s of [-1,1]) for(const i of [0,1,3,4]) weld(tur,[s*A[i][0],T(1.84),Z(A[i][1])],[s*B[i][0],rf(Z(B[i][1])),Z(B[i][1])],mat);
    const G=gunMount(t,tur,0,gy,gz,M.gl,M.gr,mat,{shield:false}), end=M.gl+.12; G.bm.material=mat;
    { const g=z=>z-.8; // mantelete curvo, camisa y caja del freno
      const Q=[]; for(let i=0;i<=10;i++){ const a=-1.3+i*.26; Q.push([g(.76)+Math.cos(a)*.25,Math.sin(a)*.24]); } Q.push([g(.72),.24],[g(.72),-.24]); prisma(G.gp,Q,-.44,.44,mat); for(const s of [-1,1]) rbox(G.gp,.05,.5,.2,s*.45,0,g(.9),mat,.02);
      tubo(G,[[g(.98),g(1.44),.145,.14,mat],[g(1.43),g(1.46),.15,.15,mat],[g(1.45),g(1.98),.108,.105,mat],[g(1.97),g(2.0),.112,.09,mat],[g(1.99),end-.3,.066,.054,mat]],26); bolts(G.barrel,Array.from({length:8},(_,i)=>[Math.cos(i/8*T2)*.125,Math.sin(i/8*T2)*.125,g(1.465)]),'z',.012);
      if(h) freno(G,end,.09,.34); else { const b=add(G.barrel,geo('t8f2',()=>new THREE.SphereGeometry(.115,24,16)),_steel,0,0,end-.15); b.scale.set(1,1,1.25); tubo(G,[[end-.36,end-.24,.05,.078,_steel],[end-.05,end,.085,.075,_steel],[end,end+.004,.042,.042,negro]]); for(const s of [-1,1]) ns(add(G.barrel,geo('t8f3',()=>new THREE.CylinderGeometry(.052,.052,.03,18)),negro,s*.102,0,end-.15)).rotation.z=Math.PI/2; }
      cilZ(G.gp,.045,.055,.05,-.28,.03,g(1.0),18,mat); cilZ(G.gp,.017,.017,.16,-.28,.03,g(1.07),12,negro); ns(cilZ(G.gp,.026,.026,.02,.27,.05,g(1.005),14,negro)); }
    // visores del frente y puertas dobles a cada lado
    for(const s of [-1,1]){ { const v=grp(tur,s*.6,T(2.13),Z(.89)); v.rotation.x=-.16; rbox(v,.2,.17,.06,0,0,0,mat,.02); ns(box(v,.12,.02,.012,0,0,.034,negro)); }
      const p=1.0-.2*(2.1-1.84)/.57, g=grp(tur,s*(p+.0),T(2.1),Z(-.36)); g.rotation.z=s*.337; rbox(g,.035,.47,.68,s*.014,0,0,mat,.02); weld(g,[s*.034,-.22,0],[s*.034,.22,0],_steel).scale.set(.8,1,.8); for(const q of [-.17,.17]){ rbox(g,.035,.11,.14,s*.045,.05,q,mat,.015); ns(box(g,.012,.014,.09,s*.064,.05,q,negro)); } for(const q of [-.34,.34]) for(const y of [-.14,.14]) cyl(g,.022,.022,.09,s*.035,y,q,12,mat); lift(g,s*.05,-.12,.06,_steel).rotation.z=-s*Math.PI/2;
      { const v=grp(tur,s*.885,T(2.13),Z(.2)); v.rotation.order='YXZ'; v.rotation.y=-s*.2; v.rotation.z=s*.33; if(!h) { rbox(v,.05,.13,.2,s*.02,0,0,mat,.02); ns(box(v,.012,.018,.12,s*.058,0,0,negro)); } } lift(tur,s*.6,T(2.36),Z(.5),mat,s*.8); }
    // techo: cúpula atrás, tapa del cargador, ventilador
    { const g=cupula(tur,0,T(2.41),Z(-.62),.35,.25,5,mat,{wq:.24,oscuro:1}); if(h){ cyl(g,.3,.31,.03,0,.27,0,36,mat); lift(g,0,.285,0,_steel); pipe(g,Array.from({length:18},(_,i)=>[Math.sin(i/18*T2)*.4,.2,Math.cos(i/18*T2)*.4]),.012,_steel,{closed:1,n:40,s:5}); mgMount(g,0,.4,.4,{post:.17,...MG_AA,seat:['commander']}); weld(g,[0,.2,.33],[0,.24,.42],_steel).scale.set(2,1,2); } else for(const s of [-1,1]){ const m=add(g,geo('t8cu',()=>new THREE.CylinderGeometry(.29,.3,.03,18,1,false,0,Math.PI)),mat,s*.008,.265,0); if(s<0) m.rotation.y=Math.PI; lift(g,s*.12,.28,0,_steel); }
      { const v=grp(tur,-.32,T(2.36),Z(.42)); cyl(v,.11,.13,.05,0,.01,0,24,mat); cyl(v,.14,.14,.018,0,.05,0,24,mat); } rbox(tur,.3,.03,.3,.36,T(2.36),Z(.36),mat,.02).rotation.x=.1; epis(tur,.4,T(2.42),Z(-.0),0,mat); weld(tur,[-.5,T(2.43),Z(-.1)],[-.5,T(2.43),Z(.3)],mat); }
    // cajón de atrás
    { const V=[[-.68,-.95],[.68,-.95],[.74,-1.12],[.66,-1.6],[-.66,-1.6],[-.74,-1.12]], n=6, W=V.map(([x,z])=>[x,T(1.88),Z(z)]).concat(V.map(([x,z])=>[x*.97,T(z<-1.5?2.32:2.36),Z(z)])), F=[[0,1,2,3,4,5],[6,7,8,9,10,11]]; for(let i=0;i<n;i++) F.push([i,(i+1)%n,n+(i+1)%n,n+i]); roundPoly(polyMesh(tur,W,F,mat),.02); rbox(tur,1.36,.025,.56,0,T(2.355),Z(-1.32),mat,.01).rotation.x=-.08; for(const s of [-1,1]) rbox(tur,.06,.1,.025,s*.36,T(2.27),Z(-1.61),_steel,.008); }
    if(h) faldones(tur,root,mat,T,Z,I);
    H.antenna(t,root,-1.02,deck-.02,h?-2.2:-.75,1.9);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:1.5,glL:1.2}); t.topH=deck+1.05; joinGun(t); if(h) sinPasta(t,root,G,mat); }
  // Schürzen: chapas de 5 mm colgadas de un riel (casco) y curvadas alrededor de la torre
  function faldones(tur,root,mat,T,Z,I){
    const arriba=z=>{ const P=[[2.72,1.29],[2.22,1.55],[1.42,1.73],[.9,1.81],[-1.55,1.81],[-2.5,1.6]]; for(let i=0;i<P.length-1;i++) if(z<=P[i][0]&&z>=P[i+1][0]) return P[i][1]+(P[i][0]-z)/(P[i][0]-P[i+1][0])*(P[i+1][1]-P[i][1]); return 1.6; }, abajo=z=>z>1.42?.5+(z-1.42)*.33:z<-1.55?.5+(-1.55-z)*.2:.5;
    for(const s of [-1,1]){ const X=1.62, C=[2.72,2.22,1.42,.43,-.56,-1.55,-2.5]; for(let i=0;i<C.length-1;i++){ const a=C[i]-.008, b=C[i+1]+.008, e=(i%2)*.012, P=[[a,arriba(a)]]; if(a>.9&&b<.9) P.push([.9,1.81]); P.push([b,arriba(b)],[b,abajo(b)],[a,abajo(a)]); const p=st(prisma(root,P,s*(X+e),s*(X+e+.014),mat)); p.userData.hullSide=1; p.userData.chapa=1; for(const q of [.22,.78]){ const z=a+(b-a)*q; rbox(root,.03,.09,.06,s*(X+e+.012),arriba(z)-.06,z,mat,.008); } ns(box(root,.012,.03,.09,s*(X+e+.016),1.15,(a+b)/2,negro)); }
      rbox(root,.03,.045,3.9,s*(X-.03),1.66,-.35,mat,.008); for(const z of [1.4,.45,-.55,-1.55,-2.2]) weld(root,[s*1.09,1.6,z],[s*(X-.03),1.66,z],mat).scale.set(1.8,1,1.8); for(const z of [2.4,1.0,-.5,-2.0]) weld(root,[s*1.46,1.27,z],[s*(X+.0),1.12,z],mat).scale.set(1.5,1,1.5);
      weld(root,[s*(X-.03),1.66,1.6],[s*(X-.02),1.32,2.6],mat).scale.set(1.5,1,1.5); if(I.ins) st(w2Insignia(root,I.ins,s*(X+.036),1.42,.05,s>0?0:Math.PI,.5));
      // torre: frente que se cierra, costado con puertas, y la vuelta de atrás
      const P=[[.98,1.0],[1.14,.62],[1.18,.1],[1.18,-1.05],[1.08,-1.42],[.86,-1.66],[0,-1.76]], V=[], F=[], e=.012; P.forEach(([x,z])=>{ const yt=z>.7?2.27:z>.3?2.33:2.36; V.push([s*x,T(1.87),Z(z)],[s*x,T(yt),Z(z)],[s*(x-e),T(1.87),Z(z+(z<-1.5?e:0))],[s*(x-e),T(yt),Z(z+(z<-1.5?e:0))]); }); for(let i=0;i<P.length-1;i++){ const a=4*i, b=a+4; F.push([a,b,b+1,a+1],[a+2,a+3,b+3,b+2],[a+1,b+1,b+3,a+3],[a,a+2,b+2,b]); }
      const g=new THREE.BufferGeometry(), pos=[], uv=[]; const tri=(...q)=>q.forEach(i=>{ pos.push(...V[i]); uv.push(V[i][2]*.3,V[i][1]*.3); }); for(const [a,b,c,d] of F){ if(s>0){ tri(a,b,c); tri(a,c,d); } else { tri(a,c,b); tri(a,d,c); } } g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.computeVertexNormals(); const m=st(add(tur,g,mat)); m.userData.turShell=1; m.userData.chapa=1;
      for(const z of [-.04,-.64]) cyl(tur,.018,.018,.4,s*1.188,T(2.1),Z(z),8,mat); for(const [y,z] of [[2.24,-.3],[1.98,-.3]]) rbox(tur,.03,.03,.09,s*1.195,T(y),Z(z),_steel,.008); for(const [x,z,xi] of [[1.17,.35,.8],[1.17,-.82,.72],[.8,-1.66,.62]]) weld(tur,[s*x,T(2.3),Z(z)],[s*xi,T(2.34),Z(z<-1.5?-1.5:z)],mat).scale.set(1.8,1,1.8); } }

  // =================================== Tiger II (torre de serie) ===================================
  function tig2(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, deck=I.deck, tw=.8, tx=1.45, hb=1.0, sb=1.76, sT=1.42, fy=1.2, tz=M.tz;
    interc(root,lkL,lkR,mat,{tx,tw,hb,wy:.47,wR:.4,Z:[2.43,1.91,1.38,.86,.34,-.19,-.71,-1.24,-1.76],off:[[.27,.1],[-.06,-.24]],SZ:3.04,SY:.85,SR:.42,IZ:-2.5,IY:.68,IR:.33,dientes:18,tig:1,acero:1});
    const nz=3.46, ny=1.12, zG=2.36, gA=Math.atan((deck-ny)/(nz-zG)), Y=z=>ny+(nz-z)/(nz-zG)*(deck-ny), G0=(x,z,y=0)=>{ const g=grp(root,x,Y(z)+y,z); g.rotation.x=gA; return g; }, zf=nz-(fy-ny)/(deck-ny)*(nz-zG);
    roundPoly(profMesh(root,[[nz,ny],[nz-.03,ny-.1],[2.86,.5],[-2.6,.5],[-2.82,.68],[-3.3,1.6],[-2.7,1.6],[zf-.35,1.6]],hb*2,0,mat),.018).userData.hullSide=1;
    casco(root,[RT(nz-.02,hb,hb,ny-.04,ny+.012),RT(zf+.03,hb+.02,hb+.01,ny,Y(zf+.03)),RT(zf-.02,sb-.03,sb-.05,fy-.05,fy+.02),RT(zG,sb,sT,fy-.05,deck),RT(-3.02,sb,sT,fy-.05,deck),RT(-3.44,sb-.2,sT,fy+.36,deck)],mat,.018);
    weld(root,[-hb,ny,nz],[hb,ny,nz],mat).scale.set(2.5,1,2.5); weld(root,[-sT,deck,zG],[sT,deck,zG],mat);
    // glacis: bocha de la MG, casquete del periscopio del conductor, faro al medio, cáncamos
    { const g=grp(root,-.6,Y(2.72)-.02,2.72); add(g,geo('t8b2',()=>new THREE.SphereGeometry(.22,26,14)),mat).scale.set(1.1,.95,.9); mgMount(g,0,.03,.15,{ball:.1,mat,yaw:[-.17,.17],pitch:[-.14,.26],len:.36,seat:['mg1','codriver','driver']}); }
    { const g=G0(0,2.72,0); weld(g,[0,0,0],[0,.13,0],mat).scale.set(2.5,1,2.5); faro(g,0,.21,.03,mat,.095); } { const g=G0(.62,2.5,.005); rbox(g,.34,.07,.2,0,.01,0,mat,.03); ns(box(g,.2,.03,.012,0,.02,.102,negro)); }
    for(const s of [-1,1]){ gancho(root,s*.78,.98,3.4,1,mat); gancho(root,s*.72,.72,-2.84,-1,mat); { const g=G0(s*.9,3.2,0); lift(g,0,.0,0,mat); }
      // guardabarros delantero curvo y faldones de chapa en seis paños
      guarda(root,[[2.75,1.52],[3.05,1.48],[3.34,1.36],[3.54,1.18],[3.62,.98]],s*(hb+.02),s*1.83,mat); for(let i=0;i<5;i++){ const z=2.72-i*1.16, l=Math.min(1.13,z+3.05); const p=st(rbox(root,.018,i?.36:.34,l,s*1.835,1.12,z-l/2,mat,.006)); p.userData.hullSide=1; p.userData.chapa=1; bolts(root,[.15,.55,.95].map(q=>[s*1.848,1.24,z-q]),'x',.016); } cinta(root,[[2.72,1.3],[-3.05,1.3]],s*1.72,s*1.84,mat,.018); guarda(root,[[-3.0,1.3],[-3.2,1.18],[-3.34,.95]],s*(hb+.05),s*1.83,mat);
      const X=(y,e=0)=>s*(sb-(y-fy)/(deck-fy)*(sb-sT)+e), sA=Math.atan((sb-sT)/(deck-fy)), L0=(y,z)=>{ const g=grp(root,X(y),y,z); g.rotation.z=s*sA; return g; };
      cable(root,s>0?[[X(1.78,.04),1.78,.95],[X(1.62,.04),1.6,.2],[X(1.56,.04),1.55,-1.2],[X(1.52,.04),1.5,-2.8],[X(1.66,.04),1.66,-3.1],[X(1.8,.04),1.8,-2.9],[X(1.8,.04),1.8,-2.3]]:[[X(1.82,.04),1.82,1.0],[X(1.8,.04),1.8,0],[X(1.8,.04),1.8,-2.2],[X(1.7,.04),1.7,-2.95]],.021,60); for(const z of [.3,-1.0,-2.3]) rbox(root,.05,.08,.05,X(1.7,.03),1.7,z,mat,.01);
      { const g=L0(1.7,-.7); if(s>0){ for(const [y,l] of [[.07,1.7],[.02,1.5],[-.03,1.5]]) cilZ(g,.016,.016,l,s*.05,y,0,10,_steel); for(const q of [-.6,.1,.6]) rbox(g,.045,.18,.035,s*.035,.02,q,mat,.008); } else { herr(root,[X(1.66,.05),1.66,.1],[X(1.66,.05),1.66,-.8],mat,'pala'); herr(root,[X(1.56,.05),1.56,-.9],[X(1.56,.05),1.56,-1.7],mat,'hacha'); } }
      if(s>0) herr(root,[X(1.79,.05),1.79,1.45],[X(1.79,.05),1.79,2.15],mat,'hacha');
      if(I.ins) st(w2Insignia(root,I.ins,X(1.58,.012),1.58,1.62,s>0?0:Math.PI,.42)).rotation.z=sA; }
    // techo delantero: escotillas, periscopios y ventilador
    rbox(root,2.0,.02,.72,0,deck+.004,1.98,mat,.008); for(const s of [-1,1]){ const e=grp(root,s*.74,deck,1.98); rbox(e,.56,.045,.46,0,.02,0,mat,.06); cyl(e,.05,.06,.05,-s*.22,.05,-.15,14,mat); lift(e,s*.1,.043,0,_steel); epis(root,s*.72,deck+.055,2.27,s*-.15,mat); } { const v=grp(root,0,deck,2.02); cyl(v,.17,.2,.05,0,.02,0,30,mat); cyl(v,.21,.21,.02,0,.065,0,30,mat); }
    // cubierta del motor: tapa central, rejas y dos ventiladores
    { rbox(root,.98,.045,1.5,0,deck+.015,-2.42,mat,.02); for(const z of [-2.0,-2.85]) lift(root,0,deck+.035,z,mat); { const c=grp(root,0,deck+.04,-2.42); cyl(c,.17,.2,.09,0,.02,0,28,mat); cyl(c,.22,.22,.025,0,.08,0,28,mat); } for(const s of [-1,1]){ reja(root,s*.93,deck+.01,-1.86,.68,.42,mat,.055); reja(root,s*.93,deck+.01,-2.96,.68,.4,mat,.055); const v=grp(root,s*.93,deck,-2.42); cyl(v,.29,.31,.06,0,.02,0,38,mat); ns(cyl(v,.25,.25,.012,0,.054,0,34,darkMat)); for(let i=0;i<7;i++) ns(box(v,.5*Math.cos((i-3)*.33),.02,.012,0,.062,(i-3)*.074,mat)); cyl(v,.06,.07,.03,0,.07,0,16,mat); } }
    // popa inclinada: escapes curvos con su base blindada, gato, tapa de inspección
    { const a=Math.atan(.48/.92), g=grp(root,0,1.32,-3.16); g.rotation.x=a; cilZ(g,.24,.26,.05,0,-.2,-.0,32,mat); bolts(g,Array.from({length:8},(_,i)=>[Math.cos(i/8*T2)*.21,-.2+Math.sin(i/8*T2)*.21,-.035]),'z',.016);
      for(const s of [-1,1]){ rbox(g,.26,.34,.2,s*.44,-.1,-.08,mat,.05); pipe(root,[[s*.44,1.35,-3.36],[s*.44,1.6,-3.5],[s*.44,1.8,-3.53],[s*.44,1.92,-3.62]],.062,_steel,{n:18,s:14}); cyl(root,.085,.085,.22,s*.44,1.56,-3.47,20,mat).rotation.x=.35; } cilX(g,.055,.055,.72,0,.26,-.06,18,_steel); rbox(g,.13,.18,.15,.32,.26,-.07,_steel,.02); rbox(g,.44,.24,.16,-1.0,.24,-.07,mat,.025); rbox(g,.34,.2,.14,1.0,.24,-.06,mat,.025); rbox(root,.1,.09,.06,-1.25,1.42,-3.3,_red,.02); }
    // ---- torre de serie: frente angosto y plano, costados apenas curvos, Saukopf ----
    const tur=torre(root,deck,tz,1.0), T=y=>y-deck, Z=z=>z-tz, gy=T(2.36), gz=Z(1.3), N=(y,P)=>anillo(typeof y==='function'?y:T(y),P.map(([x,z])=>[x,Z(z)]));
    const A=[[.66,1.66],[.94,.85],[1.1,.1],[1.16,-.7],[1.08,-1.4],[.9,-1.98]], B=[[.48,1.5],[.68,.75],[.8,.1],[.84,-.6],[.77,-1.2],[.6,-1.72]], rf=z=>{ const w=z+tz; return T(w>.35?2.84-(w-.35)*.155:w<-.55?2.84+(w+.55)*.12:2.84); };
    { const m=cast(tur,[N(1.99,A.map(([x,z])=>[x*.985,z*.99])),N(2.02,A),N(z=>rf(z)-.025,B),N(rf,B.map(([x,z])=>[x*.97,z*.985]))],mat); m.userData.turShell=1; cast(tur,[N(z=>rf(z)-.02,B.map(([x,z])=>[x*.93,z*.95])),N(z=>rf(z)+.008,B.map(([x,z])=>[x*.92,z*.945]))],mat); for(const s of [-1,1]){ weld(tur,[s*.66,T(2.02),Z(1.66)],[s*.48,rf(Z(1.5)),Z(1.5)],mat).scale.set(2,1,2); weld(tur,[s*.9,T(2.02),Z(-1.98)],[s*.6,rf(Z(-1.72)),Z(-1.72)],mat).scale.set(2,1,2); } }
    const G=gunMount(t,tur,0,gy,gz,M.gl,M.gr,mat,{shield:false}), end=M.gl+.12; G.bm.material=mat;
    { const g=z=>z-1.3; cast(G.gp,[[.36,1.55],[.375,1.62],[.37,1.7],[.33,1.79],[.265,1.88],[.21,1.97],[.195,2.0]].map(([r,z])=>oval(r,r*.95,g(z),0,1,34)),mat);
      tubo(G,[[g(1.98),g(2.46),.185,.18,mat],[g(2.45),g(2.49),.18,.13,mat],[g(2.48),g(3.27),.132,.125,mat],[g(3.26),g(3.32),.125,.095,mat],[g(3.3),g(4.6),.092,.08,mat],[g(4.6),end-.48,.08,.066,mat]],28); freno(G,end,.12,.42); cilZ(G.gp,.045,.055,.05,-.29,.12,g(1.68),18,mat); cilZ(G.gp,.018,.018,.16,-.29,.12,g(1.75),12,negro); }
    { const v=grp(tur,.43,T(2.52),Z(1.56)); ns(cilZ(v,.03,.03,.04,0,0,.0,14,negro)); cilZ(v,.045,.055,.05,0,0,-.01,18,mat); }
    // repuestos de oruga colgados de los costados, cáncamos
    const lado=(y,z)=>{ const f=P=>{ for(let i=0;i<P.length-1;i++) if(z<=P[i][1]&&z>=P[i+1][1]){ const u=(P[i][1]-z)/(P[i][1]-P[i+1][1]); return [P[i][0]+(P[i+1][0]-P[i][0])*u,(P[i][0]-P[i+1][0])/(P[i][1]-P[i+1][1])]; } return [P[P.length-1][0],0]; }, a=f(A), b=f(B), k=(y-2.02)/.8; return [a[0]+(b[0]-a[0])*k,a[1]]; };
    for(const s of [-1,1]){ for(const z of [1.2,.92,-1.02,-1.3,-1.56]) for(const y of [2.24,2.55]){ const [x,p]=lado(y,z), g=grp(tur,s*(x+.045),T(y),Z(z)); g.rotation.order='YZX'; g.rotation.y=Math.atan(p)*s; g.rotation.z=s*.4; const e=grp(g,0,0,0); e.rotation.y=s*Math.PI/2; eslabon(e,0,0,-.012,.25,.26); rbox(g,.05,.04,.06,-s*.03,.13,0,mat,.008); } for(const [y,z] of [[2.79,1.0],[2.77,-1.45]]) lift(tur,s*(z>0?.48:.6),T(y)-.05,Z(z),mat,s*.9,.07); }
    // techo: cúpula, escotilla del cargador, ventilador, periscopio
    { const g=cupula(tur,.42,T(2.83),Z(-.08),.37,.22,7,mat); cyl(g,.3,.31,.035,0,.235,0,38,mat); lift(g,0,.255,0,_steel); pipe(g,Array.from({length:20},(_,i)=>[Math.sin(i/20*T2)*.41,.2,Math.cos(i/20*T2)*.41]),.013,_steel,{closed:1,n:44,s:5}); mgMount(g,0,.44,.41,{post:.22,...MG_AA,seat:['commander']});
      const c=grp(tur,-.42,T(2.835),Z(-.1)); rbox(c,.54,.05,.46,0,.01,0,mat,.03); rbox(c,.46,.03,.38,0,.045,0,mat,.03); lift(c,0,.06,0,_steel); for(const x of [-.15,.15]) cilX(c,.025,.025,.1,x,.05,-.23,12,mat); epis(tur,-.38,T(2.83),Z(.55),0,mat); { const v=grp(tur,0,T(2.79),Z(-.95)); cyl(v,.15,.18,.06,0,.02,0,28,mat); add(v,geo('t8v',()=>new THREE.SphereGeometry(.15,20,8,0,T2,0,1.5)),mat,0,.04,0).scale.y=.4; } cyl(tur,.09,.1,.04,-.42,T(2.77),Z(-.85),20,mat);
      { const e=grp(tur,0,T(2.38),Z(-1.875)); e.rotation.x=.33; rbox(e,.62,.52,.05,0,0,-.0,mat,.05); for(const s of [-1,1]) cilX(e,.032,.032,.14,s*.2,-.28,-.01,14,mat); lift(e,0,.12,-.025,_steel).rotation.x=-Math.PI/2; cilZ(e,.05,.06,.04,0,-.02,-.03,18,mat); } }
    H.antenna(t,root,-1.1,deck,-3.2,2.0);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:2.0,glL:1.6}); t.topH=deck+1.15; joinGun(t); sinPasta(t,root,G,mat); }

  // =================================== T-34-85 ===================================
  // rodaje del T-34 (lo comparten el T-34-85 y el SU-100)
  function rod34(root,lkL,lkR,mat){ const tw=.5, tx=1.24, hb=.95, WZ=[1.86,.93,-.08,-1.02,-1.94];
    { const wR=.415, wy=.48, SZ=-2.66, SY=.56, SR=.3, IZ=2.6, IY=.65, IR=.25, prof=[[IZ,IY+IR+.05],[1.86,wy+wR+.05],[-1.94,wy+wR+.05],[SZ,SY+SR+.05],[SZ-SR-.05,SY],[SZ+.12,SY-SR-.02],[-1.98,0],[1.9,0],[IZ-.1,IY-IR-.04],[IZ+IR+.05,IY]];
      for(const s of [-1,1]){ const x=s*tx, q0=s>0?-1:1; oruga(root,s>0?lkR:lkL,prof,tw,x,-1.95,1.88,[0],.08);
        for(const z of WZ){ const w=wheel(root,x,wy,z,wR); for(const q of [-1,1]){ const e=q===q0; disco(w,'t85g'+e,wR,q*.115,1,.075,[[.83,.9],[.96,1],[1,.85],[1,-.85],[.96,-1],[.83,-.9]],_rub,e?32:14); disco(w,'t85l'+e,wR,q*.115,q,.075,e?[[0,1.5],[.2,1.45],[.25,.9],[.42,.05],[.62,-.15],[.74,.6],[.78,1.0],[.84,1.0],[.84,-1],[0,-.6]]:[[0,.4],[.78,.5],[.84,1],[.84,-1],[0,-.6]],mat,e?32:14); }
            for(let i=0;i<12;i++){ const a=i/12*T2; ns(rbox(w,wR*.42,.035,.03,Math.cos(a)*wR*.52,q0*.125,Math.sin(a)*wR*.52,mat,.008)).rotation.y=-a; } for(let i=0;i<6;i++){ const a=(i+.5)/6*T2; ns(cyl(w,.017,.017,.03,Math.cos(a)*wR*.18,q0*.225,Math.sin(a)*wR*.18,6,_steel)); } cyl(w,.05,.06,.04,0,q0*.235,0,16,_steel); cyl(w,wR*.24,wR*.24,.24,0,0,0,16,mat);
            const a=rbox(root,.1,.13,.5,s*(hb+.05),wy+.1,z-.18,mat,.03); a.rotation.x=.42; }
        motriz(root,x,SY,SZ,SR,q0,mat,{sep:.13,nd:12,ds:.8,lleno:1}); cilX(root,.2,.26,.14,s*(hb+.05),SY,SZ,26,mat);
        { const w=wheel(root,x,IY,IZ,IR); for(const q of [-1,1]) disco(w,'t85i',IR,q*.13,q,.05,[[0,1.4],[.25,1.3],[.32,.5],[.7,.3],[.82,1],[1,1],[1,-1],[.82,-1],[0,-.6]],mat,28); for(let i=0;i<8;i++){ const a=i/8*T2; ns(cyl(w,.024,.024,.012,Math.cos(a)*IR*.55,q0*.146,Math.sin(a)*IR*.55,10,negro)); } cyl(w,.06,.06,.26,0,0,0,14,mat); cilX(root,.08,.1,.14,s*(hb+.05),IY,IZ,18,mat); } } } }
  function t85b(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, deck=I.deck, tw=.5, tx=1.24, hb=.95, fy=1.08, sb=1.44, sT=1.06, tz=M.tz, WZ=[1.86,.93,-.08,-1.02,-1.94];
    rod34(root,lkL,lkR,mat);
    // casco inclinado por los cuatro lados
    const nz=2.68, ny=.94, zG=1.62, gA=Math.atan((deck-ny)/(nz-zG)), Y=z=>ny+(nz-z)/(nz-zG)*(deck-ny), G0=(x,z,y=0)=>{ const g=grp(root,x,Y(z)+y,z); g.rotation.x=gA; return g; };
    roundPoly(profMesh(root,[[nz,ny],[nz-.03,ny-.12],[2.2,.42],[-2.4,.42],[-2.78,.98],[-2.66,1.1],[2.3,1.1]],hb*2,0,mat),.02).userData.hullSide=1;
    casco(root,[RT(nz-.03,hb,hb,ny-.03,ny+.02),RT(2.42,hb+.02,hb+.01,ny,Y(2.42)),RT(2.38,sb-.05,sb-.09,fy,Y(2.38)),RT(zG,sb,sT,fy,deck),RT(-2.05,sb,sT,fy,deck),RT(-2.88,sb-.02,sb-.08,fy-.06,fy)],mat,.02);
    weld(root,[-hb,ny+.005,nz],[hb,ny+.005,nz],mat).scale.set(3,1,3); weld(root,[-sT,deck,zG],[sT,deck,zG],mat);
    // conductor: tapa con dos periscopios y sus bisagras; rótula de la DT con defensa fundida
    { const g=G0(.4,2.1,0); rbox(g,.66,.05,.68,0,.005,0,mat,.03); rbox(g,.56,.08,.56,0,.045,0,mat,.035); for(const x of [-.14,.14]){ const q=grp(g,x,.11,.12); rbox(q,.15,.1,.14,0,0,0,mat,.03); ns(box(q,.1,.045,.012,0,.005,.07,lens)); rbox(q,.17,.02,.17,0,.058,-.0,mat,.008); } for(const x of [-.2,.2]) cilX(g,.035,.035,.15,x,.06,-.33,14,mat); lift(g,0,.085,-.12,_steel); }
    { const g=grp(root,-.46,Y(2.02)+.02,2.04); add(g,geo('t85r',()=>new THREE.SphereGeometry(.2,24,12)),mat).scale.set(1.15,1,.8); mgMount(g,0,.03,.13,{ball:.1,mat,yaw:[-.21,.21],pitch:[-.1,.28],len:.36,seat:['mg1','codriver','driver']}); }
    { const g=grp(root,1.2,1.42,1.72); faro(g,0,.1,.02,mat,.09); weld(g,[0,-.06,0],[0,.04,0],mat).scale.set(3,1,3); const b=G0(-.05,2.3,0); rbox(b,.1,.05,.08,0,.03,0,mat,.015); }
    for(let i=0;i<4;i++){ const g=G0(-.42+i*.28,2.52,.0); g.rotation.x=gA-Math.PI/2; eslabon(g,0,0,.014,.24,.17); }
    for(const s of [-1,1]){ { const g=grp(root,s*.62,.84,2.62); rbox(g,.06,.26,.12,-.06,0,0,mat,.02); rbox(g,.06,.26,.12,.06,0,0,mat,.02); const k=add(g,geo('t34g',()=>new THREE.TorusGeometry(.07,.022,8,16,4.4)),_steel,0,-.03,.1); k.rotation.y=Math.PI/2; } gancho(root,s*.62,.72,-2.74,-1,mat);
      const x0=s*hb, x1=s*1.5; cinta(root,[[-2.55,fy+.01],[2.25,fy+.01],[2.52,1.06],[2.76,.98],[2.88,.82]],x0,x1,mat,.02); cinta(root,[[-2.55,fy+.01],[-2.84,1.0],[-3.0,.84]],x0,x1,mat,.02); weld(root,[x1,fy,2.25],[x1,fy,-2.55],mat).scale.set(1.8,1,1.8);
      const X=(y,e=0)=>s*(sb-(y-fy)/(deck-fy)*(sb-sT)+e), sA=Math.atan((sb-sT)/(deck-fy)), L0=(y,z)=>{ const g=grp(root,X(y),y,z); g.rotation.z=s*sA; return g; };
      for(const [a,b] of [[1.5,.95],[.85,.2],[.1,-.45],[-.55,-1.15]]) pasam(root,[X(1.52),1.52,a],[X(1.52),1.52,b],[s*.055,.03,0],mat);
      // cajones, sierra, lona enrollada, cable
      if(s>0){ const c=grp(root,s*1.36,1.23,1.32); rbox(c,.24,.24,1.22,0,0,0,mat,.015); rbox(c,.26,.03,1.23,0,.11,0,mat,.008); for(const q of [-.4,.4]) rbox(c,.02,.08,.05,s*.125,.06,q,_steel,.006); const b=grp(root,s*1.35,1.2,.27); rbox(b,.2,.18,.78,0,0,0,mat,.012); } else { const c=grp(root,s*1.35,1.2,.9); rbox(c,.22,.2,.9,0,0,0,mat,.015); herr(root,[X(1.2,.08),1.22,.3],[X(1.2,.08),1.22,-.55],mat,'pala'); }
      { const l=cilZ(root,.085,.085,.78,X(1.22,.09),1.24,-.62,18,lona); void l; for(const q of [-.85,-.4]) cilZ(root,.092,.092,.035,X(1.22,.09),1.24,q,18,_steel); }
      cable(root,[[X(1.13,.03),1.12,1.95],[X(1.13,.05),1.12,1.2],[X(1.13,.05),1.12,-1.0],[X(1.16,.04),1.17,-2.0],[X(1.1,.02),1.12,-2.6]],.017,46);
      // tanques cilíndricos de combustible: dos a la izquierda, dos a la derecha
      for(const z of s>0?[-1.88]:[-1.88,.0].slice(0,1)){ const g=grp(root,X(1.4,.17),1.5,z); cilZ(g,.21,.21,1.04,0,0,0,34,mat); for(const q of [-.51,.51]) cilZ(g,.218,.218,.025,0,0,q,34,mat); for(const q of [-.33,.33]) { cilZ(g,.217,.217,.045,0,0,q,34,_steel); rbox(g,.2,.05,.06,-s*.12,-.17,q,mat,.01); } cyl(g,.035,.04,.05,0,.22,.12,14,_steel); }
      { const e=grp(root,s*.42,1.12,-2.8); e.rotation.x=-.5; cilZ(e,.075,.09,.24,0,0,-.05,20,_steel); ns(cilZ(e,.055,.055,.01,0,0,-.172,16,negro)); }
      { const g=grp(root,s*.92,1.32,-2.62); g.rotation.x=-.96; for(const q of [-.1,.1]) cyl(g,.075,.075,.4,q,.0,.05,18,_steel); rbox(g,.42,.04,.18,0,.1,.04,mat,.008); } rbox(root,.12,.08,.05,s*1.25,1.13,-2.92,_red,.015); }
    // cubierta: tapa del motor levantada con persianas, malla atrás
    { prisma(root,[[-.22,deck],[-.3,deck+.12],[-1.35,deck+.12],[-1.45,deck]],-.98,.98,mat); for(const s of [-1,1]){ for(let i=0;i<3;i++) ns(box(root,.012,.022,.95,s*.985,deck+.03+i*.03,-.83,negro)); reja(root,s*.72,deck+.13,-.83,.42,.9,mat,.07); } rbox(root,.8,.03,.9,0,deck+.13,-.83,mat,.015); for(const s of [-1,1]) lift(root,s*.25,deck+.15,-.6,mat); reja(root,0,deck+.012,-1.76,1.9,.5,mat,.055); rbox(root,.34,.03,.34,-.62,deck+.01,1.35,mat,.02).rotation.x=0; }
    { const a=-Math.atan((deck-fy)/.83), g=grp(root,0,1.32,-2.5); g.rotation.x=a; cyl(g,.29,.31,.04,0,.03,0,36,mat); bolts(g,Array.from({length:12},(_,i)=>[Math.cos(i/12*T2)*.265,.055,Math.sin(i/12*T2)*.265]),'y',.013); for(const s of [-1,1]) cilX(g,.03,.03,.16,s*.5,.03,-.36,14,mat); }
    // ---- torre fundida de tres hombres ----
    const tur=torre(root,deck,tz,.84), T=y=>y-deck, Z=z=>z-tz, gy=T(2.05), gz=Z(1.45), N=(y,P)=>anillo(typeof y==='function'?z=>y(z+tz):T(y),P.map(([x,z])=>[x,Z(z)]));
    { const P=[[.36,1.72],[.62,1.52],[.86,1.08],[.98,.5],[.99,-.05],[.9,-.52],[.72,-.84],[.42,-.99]], k=(a,b,dz=0)=>P.map(([x,z])=>[x*a,.36+(z-.36)*b+dz]), y=(v,f)=>z=>T(v-Math.max(0,z-.95)*f);
      const m=cast(tur,[N(1.68,k(.84,.86)),N(1.735,k(.95,.965)),N(1.82,k(1,1)),N(1.98,k(.995,1)),N(y(2.2,.06),k(.935,.985)),N(y(2.36,.2),k(.86,.945)),N(y(2.425,.32),k(.79,.89)),N(y(2.445,.36),k(.66,.77))],mat); m.userData.turShell=1;
      // costura del molde y placa del techo soldada
      const L=k(1.004,1.004).map(([x,z])=>[x,T(1.9),Z(z)]); for(const s of [-1,1]) pipe(tur,L.map(([x,yy,z])=>[s*x,yy,z]),.009,mat,{n:30,s:5}); pipe(tur,[...k(.68,.78).filter(q=>q[1]<1.1).map(([x,z])=>[x,T(2.445),Z(z)]),...k(.68,.78).filter(q=>q[1]<1.1).reverse().map(([x,z])=>[-x,T(2.445),Z(z)])],.01,mat,{closed:1,n:44,s:5}); }
    const G=gunMount(t,tur,0,gy,gz,M.gl,M.gr,mat,{shield:false}), end=M.gl+.12; G.bm.material=mat;
    { const g=z=>z-1.45; cast(G.gp,[oval(.38,.25,g(1.5),0,.75),oval(.37,.235,g(1.66),0,.75),oval(.31,.215,g(1.78),0,.8),oval(.21,.185,g(1.84),0,1)],mat); tubo(G,[[g(1.8),g(2.06),.185,.17,mat],[g(2.05),g(2.1),.17,.1,mat],[g(2.08),g(3.0),.092,.084,mat],[g(3.0),end-.0,.084,.066,mat],[end-.05,end+.001,.07,.07,mat],[end,end+.004,.046,.046,negro]],28); bolts(G.barrel,Array.from({length:8},(_,i)=>[Math.cos(i/8*T2+.4)*.176,Math.sin(i/8*T2+.4)*.176,g(1.98)]).map(q=>q),'z',.014); cilZ(G.gp,.018,.018,.14,-.27,.03,g(1.8),12,negro); cilZ(G.gp,.04,.05,.05,-.27,.03,g(1.76),16,mat); ns(cilZ(G.gp,.028,.028,.02,.27,.05,g(1.775),14,negro)); }
    // cúpula del jefe a la izquierda, tapa del cargador, dos periscopios y los hongos de los ventiladores
    { const g=grp(tur,.4,T(2.43),Z(-.02)); cyl(g,.34,.38,.2,0,.09,0,42,mat); for(let k=0;k<5;k++){ const a=k/5*T2; const q=grp(g,Math.sin(a)*.352,.11,Math.cos(a)*.352); q.rotation.y=a; ns(box(q,.17,.03,.03,0,0,0,negro)); } cyl(g,.33,.34,.025,0,.2,0,40,mat); for(const s of [-1,1]){ const m=add(g,geo('t85c',()=>new THREE.CylinderGeometry(.3,.31,.03,18,1,false,0,Math.PI)),mat,s*.008,.225,0); if(s<0) m.rotation.y=Math.PI; } epis(g,.0,.27,.17,0,mat); lift(g,.13,.24,-.08,_steel);
      const c=grp(tur,-.4,T(2.44),Z(.05)); cyl(c,.29,.32,.045,0,.01,0,36,mat); cyl(c,.26,.27,.03,0,.045,0,34,mat); lift(c,0,.06,.05,_steel); cilX(c,.025,.025,.2,0,.04,-.29,12,mat); for(const [x,z] of [[.36,.72],[-.36,.72]]){ const p=grp(tur,x,T(2.43),Z(z)); cyl(p,.09,.11,.05,0,.0,0,22,mat); rbox(p,.13,.1,.13,0,.06,0,mat,.03); ns(box(p,.09,.045,.012,0,.07,.066,lens)); }
      for(const s of [-1,1]){ const v=grp(tur,s*.23,T(2.4),Z(-.6)); cyl(v,.19,.2,.08,0,.03,0,32,mat); add(v,geo('t85v',()=>new THREE.SphereGeometry(.2,26,10,0,T2,0,1.5)),mat,0,.06,0).scale.y=.55; }
      for(const s of [-1,1]){ for(const z of [1.05,-.55]) { const l=lift(tur,s*(z>0?.68:.7),T(2.26),Z(z),mat,s*Math.PI/2,.07); l.rotation.z=-s*.5; } pasam(tur,[s*.95,T(2.1),Z(-.12)],[s*.86,T(2.1),Z(-.62)],[s*.06,0,0],mat); cilX(tur,.045,.055,.05,s*.955,T(1.96),Z(.62),16,mat); }
      pasam(tur,[.3,T(2.05),Z(-.985)],[-.3,T(2.05),Z(-.985)],[0,0,-.06],mat); }
    H.antenna(t,tur,.62,T(2.38),Z(.42),2.0);
    if(I.ins&&window.CALCA===undefined) st(w2Insignia(tur,I.ins,.99,T(2.1),Z(-.4),0,.5));
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:1.55,glL:1.5}); t.topH=deck+1.1; joinGun(t); }

  // =================================== IS-2 mod. 1944 ===================================
  function is2b(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, deck=I.deck, tw=.65, tx=1.2, hb=.84, fy=1.24, tz=M.tz;
    { const wR=.28, wy=.35, WZ=[2.13,1.29,.42,-.45,-1.31,-2.13], IZ=2.88, IY=.74, IR=.28, SZ=-2.76, SY=.7, SR=.35, RZ=[1.72,-.02,-1.72], RY=.84, RR=.165, prof=[[IZ,IY+IR+.05],[1.72,RY+RR+.05],[-1.72,RY+RR+.05],[SZ,SY+SR+.05],[SZ-SR-.05,SY],[SZ+.12,SY-SR-.02],[-2.2,0],[2.2,0],[IZ-.1,IY-IR-.04],[IZ+IR+.05,IY]];
      for(const s of [-1,1]){ const x=s*tx, q0=s>0?-1:1; oruga(root,s>0?lkR:lkL,prof,tw,x,-2.15,2.15,[0],.08);
        const rayada=(w,r,k,q,e)=>{ disco(w,'isr'+k+e,r,q*.17,q,.07,e?[[0,2.0],[.16,1.9],[.22,1.2],[.5,.7],[.84,.2],[.88,1],[1,1],[1,-1],[0,-.6]]:[[0,.4],[.88,.3],[1,1],[1,-1],[0,-.6]],mat,e?30:14); if(e){ for(let i=0;i<10;i++){ const a=i/10*T2, b=ns(rbox(w,r*.62,.045,.022,Math.cos(a)*r*.54,q*.215,Math.sin(a)*r*.54,mat,.006)); b.rotation.order='YXZ'; b.rotation.y=-a; b.rotation.z=-q*.12; } cyl(w,r*.17,r*.2,.04,0,q*.3,0,16,_steel); } };
        for(const z of WZ){ const w=wheel(root,x,wy,z,wR); for(const q of [-1,1]) rayada(w,wR,'w',q,q===q0); cyl(w,wR*.3,wR*.3,.34,0,0,0,14,mat);
          // brazo y tope del casco
          const b=rbox(root,.13,.14,.46,s*(hb+.07),wy+.13,z-.18,mat,.035); b.rotation.x=.5; const c=grp(root,s*(hb+.06),.74,z+.0); prisma(c,[[-.13,.14],[.13,.14],[.1,-.1],[-.1,-.1]],-.07,.1,mat); rbox(c,.12,.09,.12,s*.02,-.12,0,_rub,.02); cilX(root,.1,.12,.1,s*(hb+.05),.52,z-.42,20,mat); }
        for(const z of RZ){ const r=wheel(root,x,RY,z,RR); for(const q of [-1,1]) disco(r,'isp'+(q===q0),RR,q*.17,q,.055,[[0,1.6],[.3,1.4],[.4,.4],[.75,.2],[.82,1],[1,1],[1,-1],[0,-.6]],mat,q===q0?24:12); cyl(r,.05,.05,.32,0,0,0,12,mat); cilX(root,.05,.075,.3,s*(hb+.1),RY,z,16,mat); }
        motriz(root,x,SY,SZ,SR,q0,mat,{sep:.2,nd:14,ds:.75,lleno:1}); cilX(root,.27,.32,.2,s*(hb+.07),SY,SZ,30,mat); bolts(root,Array.from({length:10},(_,i)=>[s*(hb+.18),SY+Math.sin(i/10*T2)*.23,SZ+Math.cos(i/10*T2)*.23]),'x',.014);
        { const w=wheel(root,x,IY,IZ,IR); for(const q of [-1,1]) rayada(w,IR,'i',q,q===q0); cyl(w,.09,.09,.34,0,0,0,14,mat); cilX(root,.1,.13,.16,s*(hb+.06),IY,IZ,20,mat); const a=rbox(root,.09,.12,.4,s*(hb+.06),IY+.1,IZ-.25,mat,.03); a.rotation.x=.4; } } }
    // casco: glacis recto de 1944, costados con panza inclinada y cubierta más angosta
    const nz=3.08, ny=1.02, zG=2.12, gA=Math.atan((deck-ny)/(nz-zG)), Y=z=>ny+(nz-z)/(nz-zG)*(deck-ny), G0=(x,z,y=0)=>{ const g=grp(root,x,Y(z)+y,z); g.rotation.x=gA; return g; };
    roundPoly(profMesh(root,[[nz,ny],[nz-.04,ny-.12],[2.6,.44],[-2.5,.44],[-2.95,.8],[-3.02,1.2],[-2.6,1.3],[2.5,1.3]],hb*2,0,mat),.03).userData.hullSide=1;
    casco(root,[RT(nz-.03,.8,.8,ny-.03,ny+.018),RT(2.72,.98,.95,ny+.05,Y(2.72)),RT(2.5,1.14,1.06,fy-.05,Y(2.5)),RT(zG,1.2,1.0,fy-.05,deck),RT(-2.45,1.2,1.0,fy-.05,deck),RT(-3.04,1.16,1.02,fy-.08,fy+.03)],mat,.03);
    weld(root,[-.8,ny+.005,nz],[.8,ny+.005,nz],mat).scale.set(3.5,1,3.5); weld(root,[-1.0,deck,zG],[1.0,deck,zG],mat);
    // conductor al medio: visor con tapón y dos periscopios en el techo
    { const g=G0(0,2.42,0); rbox(g,.5,.09,.24,0,.02,0,mat,.035); rbox(g,.32,.06,.12,0,.075,.03,mat,.02); ns(box(g,.2,.024,.012,0,.075,.093,negro)); for(const x of [-.36,.36]) epis(root,x,deck+.055,1.93,0,mat); for(const x of [-.28,.28]) lift(G0(x*2.2,2.35,0),0,0,0,mat); }
    { const g=grp(root,.92,Y(2.62)+.02,2.62); weld(g,[0,-.04,0],[0,.1,0],mat).scale.set(3,1,3); faro(g,0,.18,.02,mat,.1); const b=grp(root,-.8,Y(2.6)+.02,2.6); cyl(b,.05,.06,.09,0,.03,0,16,_steel); }
    for(let i=0;i<5;i++) eslabon(root,-.6+i*.3,.82,2.955,.27,.18).rotation.x=.62;
    for(const s of [-1,1]){ { const g=grp(root,s*.6,.94,3.02); rbox(g,.07,.24,.14,-.06,0,0,mat,.02); rbox(g,.07,.24,.14,.06,0,0,mat,.02); const k=add(g,geo('t34g',()=>new THREE.TorusGeometry(.07,.022,8,16,4.4)),_steel,0,-.02,.1); k.rotation.y=Math.PI/2; } gancho(root,s*.6,.76,-2.96,-1,mat);
      const x0=s*hb, x1=s*1.54; cinta(root,[[-2.95,fy],[2.75,fy],[3.02,1.2],[3.2,1.06]],x0,x1,mat,.02); cinta(root,[[-2.95,fy],[-3.18,1.1],[-3.32,.92]],x0,x1,mat,.02); weld(root,[x1,fy,2.75],[x1,fy,-2.95],mat).scale.set(1.8,1,1.8); for(const z of [2.2,.9,-.45,-1.5,-2.6]) weld(root,[s*1.2,fy+.12,z],[x1,fy+.01,z],mat).scale.set(1.6,1,1.6);
      // cajón, sierra y los cuatro tanques de combustible
      { const c=grp(root,s*1.36,1.36,1.55); rbox(c,.28,.22,.9,0,0,0,mat,.015); rbox(c,.3,.03,.92,0,.1,0,mat,.008); for(const q of [-.28,.28]) rbox(c,.02,.08,.05,s*.148,.05,q,_steel,.006); } if(s>0){ const b=grp(root,s*1.36,1.36,.2); prisma(b,[[.46,.1],[-.46,.1],[-.4,-.05],[0,-.1],[.4,-.05]],-.05,.06,mat); rbox(b,.13,.03,.95,0,.1,0,_steel,.006); } else { herr(root,[s*1.34,fy+.06,.75],[s*1.34,fy+.06,-.15],mat,'pala').rotateZ(Math.PI/2); }
      for(const z of [-.94,-1.98]){ const g=grp(root,s*1.31,1.49,z); cilZ(g,.2,.2,.92,0,0,0,34,mat); for(const q of [-.455,.455]) cilZ(g,.208,.208,.025,0,0,q,34,mat); for(const q of [-.28,.28]){ cilZ(g,.207,.207,.045,0,0,q,34,_steel); rbox(g,.12,.09,.06,-s*.16,-.12,q,mat,.01); } cyl(g,.035,.04,.05,0,.21,.1,14,_steel); }
      cable(root,[[s*1.18,1.36,2.35],[s*1.17,1.42,1.6],[s*1.14,1.5,.6],[s*1.14,1.5,-.3]],.02,40); lift(root,s*.86,deck,1.7,mat,.4); }
    // cubierta del motor: tapa grande, tomas a los costados, malla atrás
    { rbox(root,1.0,.06,.95,0,deck+.02,-1.35,mat,.04); cyl(root,.18,.2,.05,.0,deck+.07,-1.35,30,mat); for(const s of [-1,1]){ reja(root,s*.72,deck+.012,-1.35,.36,.98,mat,.07); lift(root,s*.33,deck+.05,-1.05,mat); reja(root,s*.46,deck+.012,-2.16,.82,.36,mat,.05); } cyl(root,.09,.1,.04,-.75,deck+.01,-.72,20,mat); cyl(root,.09,.1,.04,.75,deck+.01,-.72,20,mat);
      const a=-Math.atan((deck-fy)/.59), g=grp(root,0,1.42,-2.74); g.rotation.x=a; for(const s of [-1,1]){ cyl(g,.21,.23,.05,s*.48,.02,0,32,mat); bolts(g,Array.from({length:10},(_,i)=>[s*.48+Math.cos(i/10*T2)*.19,.05,Math.sin(i/10*T2)*.19]),'y',.013); for(const q of [-.1,.1]) cilX(g,.025,.025,.1,s*.9,.03,q,12,mat); const e=grp(root,s*.62,deck-.05,-2.5); rbox(e,.2,.12,.3,0,.04,0,mat,.04); ns(box(e,.14,.06,.012,0,.04,-.152,negro)); } }
    rbox(root,.1,.08,.05,.95,1.12,-3.06,_red,.015); for(const s of [-1,1]) cilX(root,.035,.035,.2,s*.4,1.24,-3.03,14,mat);
    // ---- torre fundida: gota ancha con el bulto del jefe a la izquierda ----
    const tur=torre(root,deck,tz,.94), T=y=>y-deck, Z=z=>z-tz, gy=T(1.94), gz=Z(1.35), N=(y,P)=>anillo(typeof y==='function'?z=>y(z+tz):T(y),P.map(([x,z])=>[x,Z(z)]));
    { const P=[[.52,1.72],[.78,1.35],[.98,.8],[1.05,.2],[.98,-.3],[.78,-.68],[.46,-.88]], k=(a,b)=>P.map(([x,z])=>[x*a,.42+(z-.42)*b]), y=(v,f)=>z=>T(v-Math.max(0,z-.6)*f-Math.max(0,-.2-z)*f*.3);
      const m=cast(tur,[N(1.61,k(.86,.88)),N(1.67,k(.97,.975)),N(1.76,k(1,1)),N(1.95,k(.985,.99)),N(y(2.18,.05),k(.9,.955)),N(y(2.35,.09),k(.8,.9)),N(y(2.42,.12),k(.7,.83)),N(y(2.44,.13),k(.56,.7))],mat); m.userData.turShell=1; }
    const G=gunMount(t,tur,0,gy,gz,M.gl,M.gr,mat,{shield:false}), end=M.gl+.12; G.bm.material=mat;
    { const g=z=>z-1.35; cast(G.gp,[oval(.56,.37,g(1.5),.03,.6,38),oval(.6,.39,g(1.66),.04,.6,38),oval(.58,.37,g(1.85),.03,.62,38),oval(.5,.32,g(2.02),.01,.7,38),oval(.33,.25,g(2.16),0,.85,38),oval(.21,.19,g(2.26),0,1,38)],mat);
      tubo(G,[[g(2.22),g(2.44),.19,.17,mat],[g(2.43),g(2.48),.17,.13,mat],[g(2.47),g(3.3),.125,.108,mat],[g(3.3),end-.62,.106,.084,mat],[end-.63,end-.54,.084,.1,mat]],30);
      freno(G,end,.128,.5); cilZ(G.gp,.045,.055,.06,-.36,.05,g(1.98),18,mat); cilZ(G.gp,.018,.018,.14,-.36,.05,g(2.05),12,negro); ns(cilZ(G.gp,.036,.036,.02,.36,.07,g(1.985),16,negro)); cilZ(G.gp,.05,.06,.04,.36,.07,g(1.965),18,mat); for(const s of [-1,1]) lift(G.gp,s*.3,.37,g(1.72),mat); }
    // cúpula con su DShK, escotilla del cargador, periscopio redondo, MG de atrás
    { const g=grp(tur,.4,T(2.36),Z(.08)); cast(g,[[.46,0],[.45,.12],[.41,.2]].map(([r,y])=>Array.from({length:34},(_,i)=>[Math.cos(i/34*T2)*r,y,Math.sin(i/34*T2)*r])),mat); cyl(g,.35,.38,.14,0,.24,0,40,mat); for(let k=0;k<6;k++){ const a=k/6*T2, q=grp(g,Math.sin(a)*.372,.25,Math.cos(a)*.372); q.rotation.y=a; ns(box(q,.17,.032,.02,0,0,0,negro)); rbox(q,.21,.025,.04,0,.035,0,mat,.008); } cyl(g,.31,.32,.03,0,.32,0,38,mat); epis(g,0,.37,.16,0,mat); lift(g,.1,.335,-.1,_steel); pipe(g,Array.from({length:20},(_,i)=>[Math.sin(i/20*T2)*.4,.3,Math.cos(i/20*T2)*.4]),.014,_steel,{closed:1,n:44,s:5}); mgMount(g,0,.62,-.4,{post:.32,cal:12.7,...MG_AA,seat:['commander','loader']});
      const c=grp(tur,-.42,T(2.4),Z(.12)); cyl(c,.31,.36,.07,0,.0,0,38,mat); cyl(c,.28,.29,.035,0,.05,0,36,mat); lift(c,0,.065,.04,_steel); cilX(c,.028,.028,.22,0,.05,-.31,12,mat);
      { const p=grp(tur,-.32,T(2.33),Z(.98)); cyl(p,.15,.18,.08,0,.02,0,30,mat); add(p,geo('t8isv',()=>new THREE.SphereGeometry(.14,22,8,0,T2,0,1.5)),mat,0,.05,0).scale.y=.6; const q=grp(tur,.36,T(2.32),Z(1.02)); cyl(q,.1,.12,.06,0,.02,0,24,mat); rbox(q,.13,.1,.13,0,.08,0,mat,.03); ns(box(q,.09,.045,.012,0,.09,.066,lens)); }
      { const r=grp(tur,.36,T(1.98),Z(-.82)); add(r,geo('t8ism',()=>new THREE.SphereGeometry(.17,24,12)),mat).scale.set(1,1,.8); cilZ(r,.03,.035,.12,0,0,-.17,14,mat); cilZ(r,.014,.014,.24,0,0,-.26,10,negro); }
      for(const s of [-1,1]){ pasam(tur,[s*1.0,T(2.02),Z(-.05)],[s*.86,T(2.02),Z(-.5)],[s*.07,0,0],mat); for(const z of [1.15,-.45]){ const l=lift(tur,s*(z>0?.72:.72),T(2.24),Z(z),mat,s*Math.PI/2,.07); l.rotation.z=-s*.5; } cilX(tur,.05,.06,.06,s*.985,T(1.9),Z(.7),18,mat); } pasam(tur,[-.05,T(2.02),Z(-.865)],[-.5,T(2.02),Z(-.84)],[0,0,-.06],mat); }
    H.antenna(t,tur,-.1,T(2.36),Z(-.42),2.0);
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:1.8,glL:1.4}); t.seatPos.driver.x=0; t.topH=deck+1.2; joinGun(t); }

  // M-51 israelí (2/1/2027; israel.js): el mismo Sherman con el 105 mm acortado, freno de jaula, contrapeso fundido en la nuca, reflector, lanzahumos y cajones en los costados
  function m51(tur,G,end,g,T,Z,root,sw,mat){ tubo(G,[[g(1.46),g(1.62),.16,.15,mat],[g(1.61),g(1.66),.15,.1,mat],[g(1.65),end-.6,.092,.068,mat],[end-.75,end-.62,.072,.098,_steel],[end-.63,end-.55,.125,.13,_steel],[end-.34,end-.29,.128,.128,_steel],[end-.08,end,.132,.12,_steel],[end-.56,end-.04,.05,.05,negro],[end,end+.004,.06,.06,negro]],28);
    for(let i=0;i<4;i++){ const a=Math.PI/4+i*Math.PI/2; rbox(G.barrel,.05,.05,.5,Math.cos(a)*.108,Math.sin(a)*.108,end-.3,_steel,.01); }
    { const c=(k,y,z0,z1)=>[[-.62*k,y,Z(z0)],[-.7*k,y,Z(z0-.25)],[-.52*k,y,Z(z1)],[0,y,Z(z1-.07)],[.52*k,y,Z(z1)],[.7*k,y,Z(z0-.25)],[.62*k,y,Z(z0)]]; cast(tur,[c(.8,T(2.3),-.8,-1.3),c(.96,T(2.4),-.8,-1.5),c(1.04,T(2.56),-.8,-1.62),c(1.02,T(2.68),-.8,-1.62),c(.9,T(2.72),-.8,-1.55)],mat).userData.turShell=1; pipe(tur,[[-.74,T(2.66),Z(-.85)],[-.74,T(2.66),Z(-1.3)],[-.5,T(2.66),Z(-1.74)],[.5,T(2.66),Z(-1.74)],[.74,T(2.66),Z(-1.3)],[.74,T(2.66),Z(-.85)]],.014,mat,{n:30,s:5,t:.2}); }
    { const l=grp(G.gp,-.3,.42,g(1.25)); cilZ(l,.17,.13,.16,0,.02,0,26,mat); cilZ(l,.175,.175,.03,0,.02,.09,26,_steel); ns(cilZ(l,.15,.15,.012,0,.02,.105,24,lens)); weld(l,[0,-.16,0],[0,-.04,0],mat).scale.set(3,1,3); }
    for(const s of [-1,1]){ T5.wegm(tur,s*1.05,T(2.5),Z(.42),s*.6,.9,mat,.3); T5.wegm(tur,s*1.07,T(2.3),Z(.42),s*.6,1.15,mat,.3); HORST2.caja(root,s*(sw+.1),1.52,.35,.18,.34,1.5,mat,s); HORST2.caja(root,s*(sw+.1),1.52,-.95,.18,.34,.9,mat,s); for(const z of [1.35,-1.72]) T5.bidon(root,s*(sw+.1),1.52,z,mat); } }

  // =================================== M4A3E8 «Easy Eight» ===================================
  function e8b(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, deck=I.deck, tw=.585, tx=1.18, hb=.85, sw=1.3, fy=1.27, tz=M.tz;
    // rodaje HVSS: bogies de cuatro ruedas (dos pares) con los resortes acostados
    { const wy=.39, wR=.262, BZ=[1.775,.225,-1.32], dz=.455, SZ=2.7, SY=.8, SR=.315, IZ=-2.4, IY=.77, IR=.295, RY=.92, RR=.08, prof=[[SZ,SY+SR+.05],[1.8,1.05],[0,1.05],[-1.5,1.05],[IZ,IY+IR+.05],[IZ-IR-.05,IY],[IZ+.12,IY-IR-.03],[-1.82,0],[2.26,0],[SZ-.1,SY-SR-.04],[SZ+SR+.05,SY]];
      for(const s of [-1,1]){ const x=s*tx, q0=s>0?-1:1; oruga(root,s>0?lkR:lkL,prof,tw,x,-1.75,2.2,[0],.08);
        for(const z0 of BZ){ for(const d of [-dz,dz]){ const w=wheel(root,x,wy,z0+d,wR); for(const q of [-1,1]){ const e=q===q0; disco(w,'e8g'+e,wR,q*.16,1,.075,[[.8,.9],[.95,1],[1,.88],[1,-.88],[.95,-1],[.8,-.9]],_rub,e?28:14); disco(w,'e8l'+e,wR,q*.16,q,.075,e?[[0,1.2],[.3,1.15],[.36,.2],[.58,-.1],[.72,.5],[.75,1],[.82,1],[.82,-1],[0,-.6]]:[[0,.3],[.72,.4],[.82,1],[.82,-1],[0,-.6]],mat,e?28:14); }
              for(let i=0;i<6;i++){ const a=i/6*T2; ns(rbox(w,wR*.42,.03,.05,Math.cos(a)*wR*.52,q0*.175,Math.sin(a)*wR*.52,mat,.008)).rotation.y=-a; ns(cyl(w,.013,.013,.02,Math.cos(a+.5)*wR*.23,q0*.255,Math.sin(a+.5)*wR*.23,5,_steel)); } cyl(w,.035,.045,.04,0,q0*.265,0,14,_steel); cyl(w,.06,.06,.32,0,0,0,14,mat); }
          const g=grp(root,x,0,z0); rbox(g,.12,.13,.62,0,.41,0,mat,.03); for(const q of [-.26,.26]) weld(g,[0,.45,q],[0,.63,q*.98],mat).scale.set(7,1,6); // viga y brazos
          for(const e of [-.075,.075]){ cilZ(g,.085,.085,.3,e,.67,0,20,_steel); for(let i=0;i<5;i++) ns(cilZ(g,.092,.092,.018,e,.67,-.12+i*.06,18,mat)); } for(const q of [-.18,.18]) rbox(g,.34,.2,.045,0,.67,q,mat,.03); cilZ(g,.045,.045,.4,s*.2,.8,0,16,mat); for(const q of [-.21,.21]) cilZ(g,.055,.055,.05,s*.2,.8,q,16,mat);
          rbox(root,.2,.3,.34,s*(hb+.08),.66,z0,mat,.03); bolts(root,[-.13,.13].flatMap(q=>[.56,.76].map(y=>[s*(hb+.185),y,z0+q])),'x',.018); }
        for(const z of [1.76,1.0,.2,-.46,-1.32]){ const r=wheel(root,x,RY,z,RR); for(const q of [-1,1]) cyl(r,RR,RR,.1,0,q*.12,0,20,mat); cyl(r,.04,.04,.36,0,0,0,12,mat); cilX(root,.04,.05,.3,s*(hb+.1),RY,z,14,mat); rbox(root,.1,.09,.12,s*(hb+.03),RY,z,mat,.02); }
        motriz(root,x,SY,SZ,SR,q0,mat,{sep:.2,nd:13,ds:.8}); cilX(root,.24,.28,.22,s*(hb+.08),SY,SZ,28,mat);
        { const w=wheel(root,x,IY,IZ,IR); for(const q of [-1,1]) disco(w,'e8i'+(q===q0),IR,q*.14,q,.08,[[0,.8],[.25,.8],[.32,0],[.78,-.1],[.84,.95],[1,1],[1,-1],[0,-.8]],mat,q===q0?30:14); for(let i=0;i<8;i++){ const a=i/8*T2; ns(cyl(w,.035,.035,.012,Math.cos(a)*IR*.56,q0*.142,Math.sin(a)*IR*.56,12,negro)); } cyl(w,.06,.06,.3,0,0,0,14,mat); cilX(root,.1,.13,.2,s*(hb+.08),IY,IZ,20,mat); } } }
    // tapa de la transmisión fundida, afilada, y batea
    roundPoly(profMesh(root,[[2.42,1.3],[2.66,1.24],[2.86,1.08],[2.92,.9],[2.8,.68],[2.6,.5],[2.3,.42],[-2.5,.42],[-2.72,.75],[-2.8,1.25]],hb*2,0,mat),.045).userData.hullSide=1; bolts(root,Array.from({length:14},(_,i)=>[-.78+i*.12,1.315,2.46]),'y',.018); for(const s of [-1,1]) bolts(root,Array.from({length:7},(_,i)=>[s*(hb+.005),.52+i*.11,2.42]),'x',.018);
    // casco soldado: glacis de 47° de una pieza, costados verticales, cubierta que baja hacia atrás
    const zN=2.44, zG=1.82, gA=Math.atan((deck-1.3)/(zN-zG)), Y=z=>1.3+(zN-z)/(zN-zG)*(deck-1.3), yd=z=>z>-.75?deck:deck-(-.75-z)*.155, G0=(x,z,y=0)=>{ const g=grp(root,x,Y(z)+y,z); g.rotation.x=gA; return g; };
    const P=[[zN+.02,fy],[zN,1.3],[zG,deck],[-.75,deck],[-2.72,yd(-2.72)],[-2.86,1.5],[-2.94,fy]]; prisma(root,P,-sw,sw,mat).userData.hullSide=1;
    for(const s of [-1,1]){ for(let i=1;i<5;i++) weld(root,[s*sw,P[i][1],P[i][0]],[s*sw,P[i+1][1],P[i+1][0]],mat);
      // guardabarros ancho sobre la oruga con sus soportes
      cinta(root,[[-2.9,fy],[2.4,fy],[2.72,1.25],[2.98,1.13]],s*hb,s*1.49,mat,.02); weld(root,[s*1.49,fy,2.4],[s*1.49,fy,-2.9],mat).scale.set(1.8,1,1.8); for(const z of [1.95,1.05,.35,-.27,-.93,-1.5,-2.2]) prisma(root,[[z-.012,fy],[z+.012,fy],[z+.012,fy+.17],[z-.012,fy+.17]],s*sw,s*(sw+.035),mat); cinta(root,[[-2.9,fy],[-3.02,1.12]],s*hb,s*1.49,mat,.02);
      gancho(root,s*.62,.74,2.86,1,mat); gancho(root,s*.62,.7,-2.76,-1,mat); lift(root,s*1.05,yd(-2.5),-2.5,mat); lift(G0(s*1.05,2.0),0,0,0,mat);
      { const g=G0(s*1.02,2.24,0); faro(g,0,.13,.02,mat,.085); weld(g,[0,-.02,0],[0,.06,0],mat).scale.set(3,1,3); for(const a of [-.1,0,.1]) pipe(g,[[a,.0,.18],[a,.2,.16],[a,.26,.02],[a,.03,-.12]],.009,mat,{n:14,s:5}); weld(g,[-.1,.13,.17],[.1,.13,.17],mat); }
      // escotillas grandes de 47°, periscopios y ventilador
      { const e=grp(root,s*.6,deck,1.42); e.rotation.y=-s*.12; rbox(e,.6,.05,.48,0,.015,0,mat,.05); rbox(e,.52,.035,.4,0,.05,0,mat,.05); lift(e,s*.12,.065,.08,_steel); const q=grp(e,0,.06,-.05); cyl(q,.1,.11,.04,0,0,0,24,mat); epis(q,0,.05,0,0,mat); cilX(e,.028,.028,.34,0,.045,-.26,12,mat); epis(root,s*.66,deck+.05,1.74,0,mat); }
      { const l=grp(root,s*1.05,1.54,-2.87); rbox(l,.13,.08,.07,0,.05,0,mat,.02); ns(box(l,.09,.045,.012,0,.05,-.04,_red)); } }
    { const v=grp(root,0,deck,1.56); cyl(v,.14,.17,.07,0,.02,0,28,mat); add(v,geo('m4v',()=>new THREE.SphereGeometry(.13,18,8,0,T2,0,1.5)),mat,0,.05,0).scale.y=.5; }
    { const g=G0(-.52,2.13,-.02); g.rotation.x=0; add(g,geo('e8mg',()=>new THREE.SphereGeometry(.2,24,12)),mat).scale.set(1.1,1,.95); mgMount(g,0,.02,.16,{ball:.1,mat,yaw:[-.26,.26],pitch:[-.1,.25],len:.36,seat:['mg1','codriver','driver']}); { const b=G0(.0,2.06,.02); weld(b,[-.3,0,0],[.3,0,0],_steel).scale.set(1.6,1,1.6); } for(let i=0;i<4;i++){ const e=G0(.2+i*.17,2.12,0); e.rotation.x=gA-Math.PI/2; eslabon(e,0,0,.012,.155,.3); } }
    // cubierta trasera: rejillas grandes del motor Ford, tapas y herramientas
    { const inc=Math.atan(.155), D=(x,z,y=0)=>{ const g=grp(root,x,yd(z)+y,z); g.rotation.x=-inc; return g; }; for(const s of [-1,1]){ const g=D(s*.42,-1.72,.012); reja(g,0,0,0,.76,1.1,mat,.06); for(const q of [-.36,.36]) cilZ(g,.022,.022,.12,s*.4,.02,q,10,mat); } for(const [x,z] of [[.98,-.98],[-.98,-.98],[-.98,-1.5]]){ const c=D(x,z,0); cyl(c,.11,.13,.05,0,.01,0,24,mat); rbox(c,.14,.03,.03,0,.045,0,mat,.008); }
      herr(root,[-1.12,yd(-1.75)+.03,-1.75],[-1.12,yd(-2.45)+.03,-2.45],mat,'pala').rotateZ(Math.PI/2); herr(root,[1.08,yd(-1.35)+.03,-1.35],[1.08,yd(-2.2)+.03,-2.2],mat,'hacha').rotateZ(Math.PI/2); cable(root,[[1.18,yd(1.5)+.02,1.5],[1.2,deck+.02,.6],[1.2,deck+.02,-.6],[1.19,yd(-1.6)+.02,-1.6],[1.12,yd(-2.4)+.02,-2.4]],.02,44); }
    // popa: portaequipaje rebatible, deflector del escape, soporte del cañón
    { cinta(root,[[-2.92,1.42],[-3.1,1.4]],-.98,.98,mat,.02); cinta(root,[[-3.1,1.4],[-3.1,1.85]],-.98,.98,mat,.02); for(const s of [-1,1]) rbox(root,.03,.1,.2,s*.96,1.44,-3.0,mat,.006); { const g=grp(root,.36,1.55,-2.99); cilX(g,.1,.1,.72,0,0,0,18,lona); cilX(g,.09,.09,.6,-.75,-.01,0,18,_cv); for(const x of [-.25,.25,-.6,-.95]) cilX(g,.103,.103,.03,x,0,0,18,_wd); } prisma(root,[[-2.78,1.18],[-3.0,1.05],[-3.02,.78],[-2.76,.92]],-.62,.62,mat); for(let i=0;i<5;i++) ns(box(root,1.16,.02,.02,0,.84+i*.055,-3.022,negro)); rbox(root,.18,.14,.16,0,.6,-2.76,_steel,.03); const c=grp(root,0,yd(-2.55),-2.55); for(const s of [-1,1]) weld(c,[s*.16,0,0],[s*.07,.2,-.03],_steel).scale.set(2,1,2); pipe(c,[[-.1,.24,-.03],[-.07,.18,-.03],[.07,.18,-.03],[.1,.24,-.03]],.022,_steel,{n:12,s:6}); }
    // ---- torre T23 fundida ----
    const tur=torre(root,deck,tz,.94), T=y=>y-deck, Z=z=>z-tz, gy=T(2.36), gz=Z(.85), N=(y,P)=>anillo(typeof y==='function'?z=>y(z+tz):T(y),P.map(([x,z])=>[x,Z(z)]));
    const piso=z=>T(2.05+Math.max(0,-.74-z)*.95); let tm;
    { const Q=[[.56,1.24],[.8,1.05],[.98,.6],[1.04,.05],[.98,-.45],[.84,-.86],[.6,-1.09]], k=(a,b)=>Q.map(([x,z])=>[x*a,.1+(z-.1)*b]), y=(v,f)=>z=>T(v-Math.max(0,z-.6)*f); cyl(tur,.9,.93,.12,0,.05,0,46,mat);
      tm=cast(tur,[N(piso,k(.92,.93)),N(z=>piso(z)+.05,k(1,1)),N(z=>Math.max(T(2.3),piso(z)+.1),k(1,1)),N(y(2.5,.02),k(.965,.995)),N(y(2.66,.12),k(.915,.985)),N(y(2.725,.2),k(.855,.955)),N(y(2.745,.23),k(.76,.87))],mat); tm.userData.turShell=1; }
    const G=gunMount(t,tur,0,gy,gz,M.gl,M.gr,mat,{shield:false}), end=M.gl+.12; G.bm.material=mat;
    { const g=z=>z-.85; cast(G.gp,[oval(.52,.29,g(1.16),.0,.4,38),oval(.54,.3,g(1.28),.0,.4,38),oval(.52,.285,g(1.36),.0,.45,38),oval(.36,.24,g(1.44),0,.7,38),oval(.16,.16,g(1.5),0,1,38)],mat); if(I.m51) m51(tur,G,end,g,T,Z,root,sw,mat); else { tubo(G,[[g(1.46),g(1.64),.125,.115,mat],[g(1.63),g(1.67),.115,.08,mat],[g(1.66),end-.4,.078,.058,mat]],26); freno(G,end,.098,.36); } cilZ(G.gp,.028,.028,.2,-.34,.02,g(1.5),14,negro); cilZ(G.gp,.05,.06,.07,-.34,.02,g(1.4),16,mat); ns(cilZ(G.gp,.036,.036,.02,.34,.05,g(1.415),14,negro)); for(const s of [-1,1]) lift(G.gp,s*.42,.28,g(1.28),mat); }
    { // cúpula de visión total del jefe (a la derecha), escotilla oval del cargador, .50, ventilador
      const g=grp(tur,-.42,T(2.735),Z(.1)); cyl(g,.42,.47,.09,0,.02,0,44,mat); for(let k=0;k<6;k++){ const a=(k+.5)/6*T2, q=grp(g,Math.sin(a)*.37,.1,Math.cos(a)*.37); q.rotation.y=a; rbox(q,.27,.09,.1,0,0,0,mat,.03); ns(box(q,.2,.05,.02,0,.0,.046,lens)); } cast(g,[[.38,.13],[.36,.19],[.27,.24],[.12,.26]].map(([r,y])=>Array.from({length:30},(_,i)=>[Math.cos(i/30*T2)*r,y,Math.sin(i/30*T2)*r])),mat); epis(g,0,.29,.05,0,mat); lift(g,.0,.25,-.17,_steel);
      const c=grp(tur,.42,T(2.735),Z(.05)); const o=cyl(c,.24,.27,.05,0,.01,0,34,mat); o.scale.z=1.35; const o2=cyl(c,.21,.22,.035,0,.045,0,34,mat); o2.scale.z=1.35; lift(c,0,.06,.05,_steel); cilZ(c,.025,.025,.34,-.25,.04,0,12,mat); epis(tur,.4,T(2.72),Z(.62),0,mat); epis(tur,-.38,T(2.72),Z(.66),0,mat);
      mgMount(tur,.04,T(3.13),Z(-.52),{post:.38,cal:12.7,...MG_AA,seat:['commander','loader']}); cyl(tur,.07,.1,.06,.04,T(2.75),Z(-.52),18,mat); { const v=grp(tur,-.1,T(2.72),Z(-.82)); cyl(v,.14,.17,.06,0,.02,0,28,mat); add(v,geo('m4v',()=>new THREE.SphereGeometry(.13,18,8,0,T2,0,1.5)),mat,0,.045,0).scale.y=.5; }
      { const q=grp(tur,1.03,T(2.35),Z(-.13)); q.rotation.y=.06; rbox(q,.07,.3,.28,0,0,0,mat,.03); rbox(q,.045,.23,.21,.035,0,0,mat,.02); cilZ(q,.02,.02,.22,.04,-.15,0,10,mat); } for(const s of [-1,1]){ lift(tur,s*.72,T(2.6),Z(.72),mat,s*.8); lift(tur,s*.62,T(2.68),Z(-.72),mat,s*.8); } for(const x of [-.35,.35]) rbox(tur,.05,.1,.04,x,T(2.6),Z(-1.07),_steel,.01); rbox(tur,.5,.16,.05,0,T(2.52),Z(-1.075),mat,.02); }
    H.antenna(t,tur,.5,T(2.7),Z(-.86),2.2);
    if(I.ins) for(const s of [-1,1]){ st(w2Insignia(root,I.ins,s*(sw+(I.m51?.205:.012)),I.m51?1.5:1.62,.35,s>0?0:Math.PI,.9)); }
    if(window.CALCA&&I.ins==='us'){ const par=root.parent, P0=root.position.clone(), Q0=root.quaternion.clone(), S0=root.scale.clone(); if(par) par.remove(root); root.position.set(0,0,0); root.quaternion.identity(); root.scale.set(1,1,1); root.updateMatrixWorld(true); const v=(x,y,z)=>new THREE.Vector3(x,y,z);
      try{ for(const s of [-1,1]) CALCA(tur,[tm],'star',v(s*1.0,2.4,-.62),v(s,0,0),v(0,1,0),.34,.34); } finally{ root.position.copy(P0); root.quaternion.copy(Q0); root.scale.copy(S0); if(par) par.add(root); root.updateMatrixWorld(true); } }
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:1.4,glL:1.3}); t.topH=deck+1.1; joinGun(t); }

  // ---- registro ----
  const S=GF44.setM, R=GF44.REFS, copias=(f,D,W)=>{ for(const k in VEH){ const V=VEH[k]; if(V.support||!V.m||!V.m.w2||!f(k,V.m.w2)) continue; S(k,D,W); } };
  copias((k,w)=>w.ref==='p4f2',{L:5.92,W:2.94,H:2.68,tz:0,tw:1.8,th:.68,tl:2.1,gl:2.76,gr:.05,numZ:.62},{deck:1.74,trW:.4,ref:'p4c'});
  copias((k,w)=>w.ref==='p4h',{L:5.92,W:3.28,H:2.68,tz:0,tw:1.8,th:.68,tl:2.1,gl:3.2,gr:.05,numZ:.4},{deck:1.74,trW:.4,pzh:1,ref:'p4c'});
  copias((k,w)=>w.ref==='tg2',{L:7.38,W:3.72,H:3.09,tz:.25,tw:2.2,th:.86,tl:3.4,gl:5.18,gr:.07,numZ:.0},{deck:1.92,trW:.8,ref:'tg2b'});
  copias((k,w)=>w.ref==='t3485'&&k==='t3485',{L:6.1,W:3.0,H:2.72,tz:.55,tw:1.98,th:.82,tl:2.7,gl:3.45,gr:.06,numZ:.1},{deck:1.62,trW:.5,ref:'t85b'});
  copias((k,w)=>k==='is2',{L:6.77,W:3.09,H:2.73,tz:.45,tw:2.08,th:.82,tl:2.6,gl:4.98,gr:.08,numZ:.2},{deck:1.59,trW:.65,ref:'is2b'});
  copias((k,w)=>w.ref==='e8',{L:5.89,W:2.98,H:2.97,tz:.2,tw:2.06,th:.82,tl:2.4,gl:3.45,gr:.055,numZ:.45},{deck:1.93,trW:.585,ref:'e8b'});
  Object.assign(R,{p4c:pz4c,tg2b:tig2,t85b,is2b,e8b});
  window.T8={cilX,cilZ,oruga,motriz,cupula,pasam,balle,rod34,copias};
})();
