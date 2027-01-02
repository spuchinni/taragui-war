/* ---------- Merkava Mk.1 (2/1/2027, pedido de Sebastián: nación Israel; ver js/israel.js) ----------
   Por código, mirando (sin copiar nada) el modelo "Merkava Mk.1A" de Jeyhun1985 en Sketchfab. Medidas: casco 7,45 m, 8,63 m con el cañón, ancho 3,70 m, techo a 2,64 m
   (globalsecurity.org, armyrecognition.com). Motor y transmisión adelante, torre en cuña corrida hacia atrás con canasto, puertas en la popa.
   z del casco (0 = centro, + = adelante), y desde el piso, x positiva = izquierda; en la torre T(y) y Z(z) pasan a locales. El joroba del motor y la rejilla van a la derecha (x negativa). */
(()=>{
  if(!window.T7||!window.T5||!window.GF44) return;
  const {gear,rbox,pipe,bolts,weld,epis,joinGun,roundPoly,add,geo}=DET3, {_steel,_rub,_cv,_red,lens}=DET3.M, {grp,lift,rx,rz,st,ns,lona}=HORST2, {prisma,cinta,anillo,chapas,tubo,faro,gancho,reja,negro}=T5, {torre,oval,eslabon,cable}=T7, cast=DET3.cast;
  const cilX=(p,a,b,l,x,y,z,n,m)=>rz(cyl(p,a,b,l,x,y,z,n,m),Math.PI/2), cilZ=(p,a,b,l,x,y,z,n,m)=>rx(cyl(p,a,b,l,x,y,z,n,m),Math.PI/2);

  function merk(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, deck=I.deck, tz=M.tz, tw=.64, tx=1.49, hb=1.13, W2=M.W/2, fy=1.3, sw=W2-.03;
    const WZ=[2.0,1.1,.22,-.68,-1.56,-2.44];
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.44,wR:.395,WZ,SZ:2.98,SY:.76,SR:.33,IZ:-3.24,IY:.72,IR:.3,RZ:[1.9,.6,-.7,-2.1],RY:1.06,RR:.1});
    // ---- casco: trompa baja y muy larga, panza en V, popa vertical ----
    const Y=z=>z>3.55?1.16:z>.95?1.2+(3.55-z)/2.6*(deck-1.2):deck, gA=Math.atan((deck-1.2)/2.6), G0=(x,z,y=0)=>{ const g=grp(root,x,Y(z)+y,z); g.rotation.x=gA; return g; };
    roundPoly(profMesh(root,[[3.7,1.12],[3.55,1.2],[3.3,1.24],[-3.5,1.24],[-3.66,1.5],[-3.66,1.0],[-3.3,.5],[2.75,.48],[3.45,.82]],hb*2,0,mat),.03).userData.hullSide=1;
    prisma(root,[[3.7,1.1],[3.55,1.2],[.95,deck],[-3.45,deck],[-3.64,deck-.1],[-3.64,fy+.06],[2.6,fy-.06],[3.68,1.04]],-sw,sw,mat).userData.hullSide=1;
    for(const s of [-1,1]){ weld(root,[s*sw,1.2,3.55],[s*sw,deck,.95],mat); weld(root,[s*sw,deck,.95],[s*sw,deck,-3.45],mat); weld(root,[s*(sw-.55),Y(3.3)+.005,3.3],[s*(sw-.55),deck+.005,.95],mat); }
    weld(root,[-sw,1.2,3.55],[sw,1.2,3.55],mat);
    // joroba del motor (derecha) y canaleta del cañón
    prisma(root,[[2.85,Y(2.85)-.02],[2.45,Y(2.45)+.085],[1.05,deck+.075],[.62,deck+.06],[.5,deck-.02]],-1.16,-.12,mat).userData.hullSide=1;
    { const g=G0(-.64,1.9,.088); for(const x of [-.34,.34]) lift(g,x,0,.25,mat); rbox(g,.5,.025,.34,0,.005,-.25,mat,.01); bolts(g,[-.2,.2].flatMap(x=>[-.38,-.12].map(z=>[x,.02,z])),'y',.016); }
    { const g=G0(1.06,1.55,.012); reja(g,0,0,0,.6,.86,mat,.07); } bolts(root,[3.1,2.6,2.1,1.6].flatMap(z=>[-1.34,1.34].map(x=>[x,Y(z)+.012,z])),'y',.018);
    // conductor: a la izquierda, detrás del motor; tapa redonda y tres periscopios
    { const g=grp(root,.5,deck,.98); window.HATS&&HATS(root,.5,deck,.98,.3); cyl(g,.3,.34,.05,0,.01,0,30,mat); cyl(g,.25,.27,.035,0,.05,0,28,mat); lift(g,0,.07,-.05,_steel); for(const a of [-.6,0,.6]) epis(g,Math.sin(a)*.42,.05,Math.cos(a)*.42,a,mat); }
    for(const s of [-1,1]){
      // faros en su cuna con visera, ganchos, eslabones de repuesto, puntera de goma
      { const g=G0(s*1.32,2.28,-.03); g.rotation.x=0; faro(g,-.07,.09,.05,mat,.07); faro(g,.07,.09,.05,mat,.055); rbox(g,.36,.022,.3,0,.2,.02,mat,.008); for(const q of [-.17,.17]) rbox(g,.022,.2,.26,q,.1,.0,mat,.008); }
      gancho(root,s*.72,1.08,3.72,1,mat); gancho(root,s*.74,.82,-3.62,-1,mat); for(let i=0;i<3;i++){ const e=grp(root,s*(.2+i*.15),.97-i*.03,3.66); e.rotation.x=.5; eslabon(e,0,0,0,.14,.22); }
      { const a=add(root,geo('mkAr',()=>new THREE.TorusGeometry(.07,.017,8,18)),_steel,s*1.0,.86,3.5); a.rotation.x=.4; }
      rx(box(root,tw+.06,.24,.025,s*tx,1.0,3.69,_rub),.1); rbox(root,tw+.06,.05,.1,s*tx,1.11,3.68,mat,.015);
      // costado de arriba: paños, toma de aire, y el faldón ondulado que sigue las ruedas
      const X=s*(sw+.004); for(const z of [1.15,.2,-.55,-2.0]) weld(root,[X,fy+.05,z],[X,Math.min(deck,Y(z))-.02,z],mat).scale.set(1.6,1,1.6); { const g=grp(root,s*(sw+.02),1.56,-2.05); rbox(g,.05,.22,2.55,0,0,0,mat,.015); for(let i=0;i<7;i++) for(const y of [-.05,.06]) ns(rbox(g,.02,.085,.27,s*.03,y,-1.05+i*.35,mat,.01)); bolts(g,Array.from({length:8},(_,i)=>[s*.032,0,-1.2+i*.34]),'x',.014); }
      for(const z of [-1.35,-2.55]) ns(box(root,.02,.06,.85,s*(W2+.018),fy+.02,z,negro));
      { const P=[[2.62,fy+.03],[-2.95,fy+.03],[-3.02,1.1],[-2.92,.88]], n=60, a=-2.8, b=2.45; for(let i=0;i<=n;i++){ const z=a+(b-a)*i/n; let d=9; for(const w of WZ) d=Math.min(d,Math.abs(z-w)); P.push([z,.74+.1*Math.cos(Math.min(1,d/.45)*Math.PI)]); } P.push([2.62,.86],[2.78,1.05],[2.76,1.22]); st(prisma(root,P,s*W2-.012,s*W2+.012,mat)); const g=grp(root,0,0,0); for(const z of [1.25,-.1,-1.5]) weld(g,[s*(W2+.014),fy+.01,z],[s*(W2+.014),.72,z],mat); bolts(g,Array.from({length:13},(_,i)=>[s*(W2+.016),fy-.01,2.4-i*.42]),'x',.018); for(const z of [2.05,-1.75]) ns(box(g,.006,.1,.16,s*(W2+.014),.9,z,negro)); cinta(root,[[2.66,fy+.03],[-3.2,fy+.03]],s*(sw-.02),s*(W2+.01),mat,.02); }
      // popa: cajones sobre las orugas, luz redonda, faldilla de goma
      rbox(root,sw-hb-.02,.36,.1,s*(hb+(sw-hb)/2),1.52,-3.66,mat,.02); cilZ(root,.075,.075,.05,s*1.58,1.55,-3.72,20,_steel); ns(cilZ(root,.055,.055,.012,s*1.58,1.55,-3.75,18,_red)); rx(box(root,tw+.04,.36,.025,s*tx,1.08,-3.64,_rub),-.08); rbox(root,tw+.04,.06,.06,s*tx,1.28,-3.65,mat,.015);
      // puertas laterales de la popa (baterías y refrigeración)
      { const g=grp(root,s*.78,1.32,-3.67); rbox(g,.58,.66,.045,0,0,0,mat,.02); for(const y of [-.24,.24]) cilX(g,.022,.022,.16,s*.2,y,-.03,10,mat); pipe(g,[[-s*.2,-.1,-.02],[-s*.2,-.08,-.07],[-s*.2,.08,-.07],[-s*.2,.1,-.02]],.012,_steel,{n:10,s:5}); bolts(g,[-.25,.25].flatMap(x=>[-.29,.29].map(y=>[x,y,-.026])),'z',.014); } }
    // puerta del medio en dos hojas (sube una, baja la otra)
    { const g=grp(root,0,1.28,-3.69); rbox(g,.74,.44,.05,0,.2,0,mat,.02); rbox(g,.74,.4,.05,0,-.24,0,mat,.02); for(const x of [-.26,.26]){ cilX(g,.025,.025,.14,x,.43,-.02,10,mat); cilX(g,.025,.025,.14,x,-.45,-.02,10,mat); } lift(g,0,.05,-.03,_steel); ns(box(g,.7,.012,.01,0,-.02,-.028,negro)); } for(const x of [-.06,.06]) cyl(root,.045,.045,.26,-1.27-x,1.5,-3.74,12,_red);
    // rejilla del escape en el costado derecho y toma del izquierdo
    { const g=grp(root,-(sw+.006),1.57,.28); rbox(g,.03,.26,1.5,0,0,0,mat,.012); ns(box(g,.02,.19,1.38,-.012,0,0,negro)); for(let i=0;i<13;i++){ const b=rbox(g,.05,.2,.02,-.014,0,-.64+i*.107,mat,.004); b.rotation.y=.5; } ns(box(root,.02,.12,.12,-(sw+.006),1.52,1.34,negro)); ns(box(root,.02,.12,.12,sw+.006,1.5,1.0,negro)); ns(box(root,.015,.12,.12,sw+.006,1.62,1.1,_red)); }
    // techo de atrás: tapas de estiba, argollas, cable
    for(const s of [-1,1]){ rbox(root,.66,.03,.8,s*1.1,deck+.008,-2.9,mat,.012); lift(root,s*1.1,deck+.02,-2.6,mat); lift(root,s*1.45,deck,-3.3,mat,Math.PI/2); } cable(root,[[1.62,deck+.02,-.6],[1.66,deck+.02,-1.5],[1.62,deck+.02,-2.3],[1.45,deck+.02,-2.9]],.018,30);

    // ---- torre: cuña fina de chapas, cuello redondo, nuca larga que levanta ----
    const tur=torre(root,deck,tz,1.12), T=y=>y-deck, Z=z=>z-tz, N=(y,P)=>anillo(typeof y==='function'?z=>y(z+tz):T(y),P.map(([x,z])=>[x,Z(z)]));
    cast(tur,[[1.2,1.82],[1.27,1.9],[1.2,2.02],[1.02,2.14]].map(([r,y])=>Array.from({length:44},(_,i)=>{ const a=i/44*Math.PI*2; return [Math.cos(a)*r,T(y),Z(-.72)+Math.sin(a)*r*1.02]; })),mat).userData.turShell=1;
    const bajo=z=>T(z>0?2.02+z*.06:z<-1.6?2.02+(-1.6-z)*.12:2.02), alto=z=>T(z>-.55?2.6-(z+.55)*.155:2.6-(-.55-z)*.012), med=z=>T(z>0?2.1+z*.06:z<-1.6?2.1+(-1.6-z)*.1:2.1);
    chapas(tur,[N(bajo,[[.3,1.2],[.82,.42],[1.06,-.5],[1.06,-1.5],[.98,-2.5]]),N(med,[[.36,1.42],[1.02,.34],[1.22,-.5],[1.2,-1.5],[1.1,-2.56]]),N(alto,[[.3,1.18],[.7,.3],[.86,-.5],[.88,-1.5],[.84,-2.5]])],mat);
    const gy=T(2.2), gz=Z(1.08), G=gunMount(t,tur,0,gy,gz,M.gl,M.gr,mat,{shield:false}), end=M.gl+.12, ev=1.55; G.bm.material=mat;
    // fuelle de lona, tubo con manga térmica por tramos y evacuador
    cast(G.gp,[oval(.27,.21,.02,0,.8,30),oval(.25,.2,.3,0,.85,30),oval(.2,.17,.42,0,1,30),oval(.13,.13,.56,0,1,30)],lona); for(let i=0;i<4;i++) ns(cilZ(G.gp,.235-i*.022,.235-i*.022,.022,0,0,.2+i*.085,26,_cv));
    tubo(G,[[.5,.62,.13,.125,mat],[.6,ev-.3,.104,.1,mat],[ev-.33,ev-.24,.1,.142,mat],[ev-.25,ev+.27,.142,.142,mat],[ev+.26,ev+.35,.142,.096,mat],[ev+.33,end-.14,.096,.088,mat],[end-.15,end,.078,.078,mat],[end,end+.004,.052,.052,negro]],28); for(const z of [.95,ev+.75,ev+1.2,ev+1.65]) ns(cilZ(G.barrel,.106,.106,.028,0,0,z,26,_steel)); rbox(G.barrel,.05,.06,.09,0,.1,end-.06,mat,.01);
    // costados: portañuela redonda (izquierda), nervaduras (derecha), eslabones colgados del cuello, matafuegos, pasamanos
    { const g=grp(tur,.985,T(2.33),Z(-.12)); g.rotation.order='YXZ'; g.rotation.y=-.2; g.rotation.z=.62; cilX(g,.1,.11,.045,0,0,0,26,mat); cilX(g,.06,.06,.055,.005,0,0,20,mat); }
    for(let i=0;i<7;i++){ const z=.16-i*.135, x=-(.98+Math.min(0,z)*-.1-Math.max(0,z)*.5); weld(tur,[x-.05,T(2.2),Z(z)],[x+.14,T(2.45),Z(z)],mat).scale.set(2.2,1,1.4); }
    for(const s of [-1,1]){ for(let i=0;i<8;i++){ const a=-.62+i*.17, r=1.2, e=grp(tur,s*Math.cos(a)*r,T(2.04),Z(-.72)+Math.sin(a)*r+.05); e.rotation.order='YXZ'; e.rotation.y=s*(Math.PI/2)-s*a; e.rotation.x=-.45; eslabon(e,0,0,.02,.19,.2); } cilX(tur,.045,.045,.3,s*1.06,T(2.42),Z(-1.28),14,_red).rotation.z=.25; lift(tur,s*.98,T(2.42),Z(-.75),mat,Math.PI/2).rotation.z=-s*.9; pipe(tur,[[s*1.24,T(2.12),Z(-.55)],[s*1.27,T(2.13),Z(-1.3)],[s*1.18,T(2.2),Z(-2.4)],[s*1.1,T(2.24),Z(-3.05)]],.016,_steel,{n:24,s:6});
      // canasto: piso, parantes y listones
      const B=[[1.1,-1.75],[1.12,-2.5],[1.06,-3.2]], p=(k,y)=>[s*B[k][0],T(y),Z(B[k][1])]; for(let i=0;i<5;i++){ const y=2.24+i*.075; for(const k of [0,1]){ const a=p(k,y), b=p(k+1,y), q=weld(tur,a,b,mat); q.scale.set(1,1,1.8); } } for(const [x,z] of [[1.1,-1.75],[1.12,-2.1],[1.12,-2.5],[1.09,-2.85],[1.06,-3.2]]) weld(tur,[s*x,T(2.16),Z(z)],[s*(x+.02),T(2.58),Z(z)],mat).scale.set(2,1,2); weld(tur,p(1,2.24),p(2,2.55),mat); weld(tur,[s*.5,T(2.16),Z(-3.2)],[s*.5,T(2.58),Z(-3.22)],mat).scale.set(2,1,2); }
    for(let i=0;i<5;i++) weld(tur,[-1.06,T(2.24+i*.075),Z(-3.2)],[1.06,T(2.24+i*.075),Z(-3.2)],mat).scale.set(1.8,1,1); prisma(tur,[[Z(-2.5),T(2.14)],[Z(-3.22),T(2.19)],[Z(-3.22),T(2.165)],[Z(-2.5),T(2.1)]],-1.08,1.08,mat); cilX(tur,.16,.16,.95,.42,T(2.4),Z(-2.88),20,lona); cilX(tur,.19,.19,.06,.2,T(2.4),Z(-2.88),20,_cv); cilX(tur,.14,.14,.7,-.5,T(2.36),Z(-2.9),18,_cv); rbox(tur,.5,.3,.3,-.5,T(2.52),Z(-2.72),lona,.08);
    // ---- techo: mira del apuntador, cúpula del jefe (derecha), cargador (izquierda), ventilador, dos MAG y la 12,7 sobre el cañón ----
    const R=z=>alto(Z(z)); { const g=grp(tur,-.44,R(.3)-.02,Z(.28)); rbox(g,.34,.2,.44,0,.07,0,mat,.03); ns(box(g,.25,.1,.014,0,.09,.222,lens)); rbox(g,.38,.02,.5,0,.18,.02,mat,.006); }
    { const x=-.42, z=-.62, g=grp(tur,x,R(z),Z(z)); window.HATS&&HATS(tur,x,R(z),Z(z),.32); cyl(g,.36,.42,.09,0,.02,0,34,mat); cyl(g,.29,.31,.05,0,.085,0,30,mat); for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; epis(g,Math.sin(a)*.34,.08,Math.cos(a)*.34,a,mat); } lift(g,0,.11,0,_steel); mgMount(tur,x,R(z)+.4,Z(z)+.42,{post:.3,...MG_AA,seat:['commander']}); }
    { const x=.44, z=-.72, g=grp(tur,x,R(z),Z(z)); window.HATS&&HATS(tur,x,R(z),Z(z),.28); cyl(g,.31,.34,.05,0,.01,0,30,mat); cyl(g,.26,.28,.035,0,.05,0,28,mat); lift(g,0,.07,0,_steel); epis(g,0,.05,.44,0,mat); mgMount(tur,x,R(z)+.38,Z(z)+.4,{post:.3,...MG_AA,seat:['loader']}); }
    { const v=grp(tur,.02,R(-1.35),Z(-1.35)); cyl(v,.15,.17,.07,0,.02,0,26,mat); cyl(v,.17,.15,.03,0,.065,0,26,mat); } for(const [x,z] of [[.62,.28],[-.66,-1.3],[.66,-1.3],[.6,-2.3],[-.6,-2.3]]) lift(tur,x,R(z)-.01,Z(z),mat,x>0?.5:-.5); cyl(tur,.09,.1,.1,.34,R(-.05)+.04,Z(-.05),18,mat); rbox(tur,.6,.03,.5,0,R(-2.1)+.006,Z(-2.1),mat,.01);
    H.antenna(t,tur,.62,R(-1.9),Z(-1.9),2.5); H.antenna(t,tur,-.62,R(-2.2),Z(-2.2),2.5);
    if(I.ins) for(const s of [-1,1]) st(w2Insignia(root,I.ins,s*(W2+.02),1.06,-.8,s>0?0:Math.PI,.75));
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:.98,glL:2.2,engF:1}); t.seatPos.driver=new THREE.Vector3(.5,deck-.5,.98); t.seatPos.engine=new THREE.Vector3(-.6,.95,2.1); t.topH=deck+1.25; joinGun(t); }

  GF44.REFS.merk1=merk;
})();
