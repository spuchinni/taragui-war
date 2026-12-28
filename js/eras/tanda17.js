/* ---------- Cañones antitanque rehechos: Pak 36, Pak 40, 57 mm M1, 6 libras y ZiS-3 (28/12/2026; usa T5, T7, T8 y T12) ----------
   Medidas: ZiS-3 3,4 m de caño, 1,6 m de ancho y 1,37 m de alto; Pak 36 1,66 m de caño, 1,65 m de ancho y 1,17 m de alto (Wikipedia). Formas miradas en
   Sketchfab (solo de referencia). Reemplaza a buildFieldGun para esas cinco claves; los demás cañones siguen con el de gm1-modelos.js.
   Eje de las ruedas en z=0, + = adelante, y desde el piso, x positiva = izquierda (ahí apunta el artillero). El escudo gira con el cañón. */
(()=>{
  if(!window.T12||!window.T8||typeof buildFieldGun!=='function') return;
  const {rbox,add,geo,pipe,bolts,weld}=DET3, {_steel,_rub,_wd,_cv}=DET3.M, {grp,rx,rz,ns,polyMesh}=HORST2, {prisma,tubo,negro}=T5, {wheel,disco}=T7, {cilX,cilZ}=T8, {circ}=T10;
  const laton=new THREE.MeshStandardMaterial({color:0xb08a3c,roughness:.4,metalness:.7});
  // chapa plana de n vértices con espesor e (hacia atrás)
  const placa=(p,P,mat,e=.012)=>{ const A=new THREE.Vector3(...P[0]), n=new THREE.Vector3(...P[1]).sub(A).cross(new THREE.Vector3(...P[2]).sub(A)).normalize().multiplyScalar(e); if(n.z>0) n.negate(); const k=P.length, V=[...P,...P.map(q=>[q[0]+n.x,q[1]+n.y,q[2]+n.z])], F=[P.map((_,i)=>i),P.map((_,i)=>k+i)]; for(let i=0;i<k;i++) F.push([i,(i+1)%k,k+(i+1)%k,k+i]); return polyMesh(p,V,F,mat); };

  // ---- ruedas ----
  function rueda(root,k,s,x,y,r,h,mat,tipo){ const w=wheel(root,s*x,y,0,r), q=s>0?-1:1;
    if(tipo==='maciza'){ // Pak 40: llanta de goma maciza y rueda de acero con rayos
      disco(w,k+'g',r,0,1,h,[[.83,1],[.97,1],[1,.8],[1,-.8],[.97,-1],[.83,-1],[.83,1]],_rub,40); disco(w,k+'a',r,0,1,h,[[.74,.7],[.83,.95],[.83,-.95],[.74,-.7],[.74,.7]],mat,40);
      for(const a of circ(8,a=>a)){ const b=rbox(w,r*.6,h*.75,r*.13,Math.cos(a)*r*.49,0,Math.sin(a)*r*.49,mat,.012); b.rotation.y=-a; for(const e of [-1,1]) ns(cyl(w,.011,.011,.012,Math.cos(a)*r*.68,e*h*.4,Math.sin(a)*r*.68,6,_steel)); }
      disco(w,k+'m',r,0,q,h,[[0,1.35],[.13,1.35],[.16,1.1],[.17,.6],[.27,.5],[.27,-.5],[0,-.7]],mat,28); for(const a of circ(6,a=>a)) ns(cyl(w,.01,.01,.016,Math.cos(a)*r*.215,q*h*.27,Math.sin(a)*r*.215,6,_steel)); return; }
    disco(w,k+'g',r,0,1,h,[[.6,.62],[.7,.93],[.86,1],[.97,.84],[.985,.8],[.985,-.8],[.97,-.84],[.86,-1],[.7,-.93],[.6,-.62]],_rub,40);
    const nt=30; for(let i=0;i<nt;i++) for(const e of [-1,1]){ const a=(i+(e>0?.5:0))/nt*6.2832, b=box(w,.03,h*.34,r*.105,Math.cos(a)*r*.984,e*h*.24,Math.sin(a)*r*.984,_rub); b.rotation.y=-a; ns(b); }
    if(tipo==='combate'){ // rueda de combate estadounidense: dos discos con el aro de bulones
      disco(w,k+'l',r,0,q,h,[[0,.5],[.2,.5],[.24,.22],[.42,.2],[.5,.42],[.58,.5],[.64,.72],[.64,-.72],[0,-.5]],mat,40); for(const a of circ(12,a=>a)) ns(cyl(w,.012,.012,.018,Math.cos(a)*r*.54,q*h*.24,Math.sin(a)*r*.54,6,_steel)); }
    else { disco(w,k+'l',r,0,q,h,tipo==='honda'?[[0,.1],[.3,.12],[.42,.34],[.52,.38],[.57,.7],[.64,.74],[.64,-.7],[0,-.4]]:[[0,.42],[.2,.42],[.3,.3],[.5,.12],[.56,.66],[.64,.72],[.64,-.7],[0,-.4]],mat,40);
      if(tipo==='honda') for(const a of circ(6,a=>a)) ns(cyl(w,r*.055,r*.055,.004,Math.cos(a)*r*.46,q*h*.19,Math.sin(a)*r*.46,14,negro)); }
    cyl(w,r*.11,r*.13,h*.75,0,q*h*.32,0,20,mat); cyl(w,r*.07,r*.07,.03,0,q*h*.72,0,6,_steel); for(const a of circ(6,a=>a)) ns(cyl(w,.011,.011,.02,Math.cos(a)*r*.21,q*h*(tipo==='honda'?.09:.23),Math.sin(a)*r*.21,6,_steel)); }

  // ---- mástiles abiertos: caño con refuerzos, reja que se clava, manija y argolla ----
  function mastil(root,s,S,mat){ const a=[s*.27,S.my,-.12], b=[s*S.mx,.17,-S.mz], d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], L=Math.hypot(...d), g=grp(root,...a); g.rotation.order='YXZ'; g.rotation.y=Math.atan2(d[0],d[2]); g.rotation.x=-Math.asin(d[1]/L); const r=S.mr;
    if(S.cajon){ rbox(g,r*1.9,r*2.3,L-.1,0,0,L/2,mat,.02); for(let i=1;i<4;i++) rbox(g,r*2.05,r*2.42,.04,0,0,L*i/4,mat,.008); } else { cilZ(g,r*.88,r,L-.05,0,0,L/2,20,mat); for(const u of [.04,.36,.7,.95]) cilZ(g,r*1.16,r*1.16,.05,0,0,L*u,20,mat); }
    cyl(g,.05,.05,.2,0,0,0,18,mat);                                                                                                        // bisagra
    // reja
    placa(g,[[-.17,.02,L+.02],[.17,.02,L+.02],[.13,-.24,L-.07],[-.13,-.24,L-.07]],mat,.018); placa(g,[[-.17,.02,L+.02],[.17,.02,L+.02],[.12,.09,L+.13],[-.12,.09,L+.13]],mat,.014); for(const e of [-1,1]) prisma(g,[[L-.2,-.03],[L+.0,.03],[L-.05,-.2]],e*.06-.006,e*.06+.006,mat); bolts(g,[[-.1,-.03,L+.02],[.1,-.03,L+.02],[-.08,-.15,L-.02],[.08,-.15,L-.02]],'z',.011);
    pipe(g,[[-.11,.05,L-.1],[-.11,.17,L-.14],[.11,.17,L-.14],[.11,.05,L-.1]],.011,_steel,{n:14,s:8});                                      // manija para levantarlo
    if(s>0){ const h=add(g,geo('t17arg',()=>new THREE.TorusGeometry(.055,.018,10,22)),_steel,0,.1,L+.2); h.rotation.x=Math.PI/2; rbox(g,.05,.03,.12,0,.09,L+.1,_steel,.008); }   // argolla de remolque
    pipe(g,[[s*r*1.15,r*.6,L*.42],[s*r*1.6,r*.9,L*.46],[s*r*1.6,r*.9,L*.6],[s*r*1.15,r*.6,L*.64]],.009,_steel,{n:12,s:6});
    { const b=rbox(g,.026,.026,L*.4,-s*r*1.2,r*.55,L*.45,S.palo||_wd,.01); b.castShadow=false; for(const u of [.3,.6]) rbox(g,.04,.045,.03,-s*r*1.15,r*.5,L*u,_steel,.006); } }                       // palanca de puntería

  function volante(p,x,y,z,r,ax){ const g=grp(p,x,y,z); if(ax==='x') g.rotation.y=Math.PI/2; add(g,geo('t17v'+r,()=>new THREE.TorusGeometry(r,.009,8,26)),_steel); for(let i=0;i<3;i++){ const b=rbox(g,r*2,.013,.009,0,0,0,_steel,.003); b.rotation.z=i*Math.PI/3; } cilZ(g,.02,.02,.05,0,0,0,12,_steel); cilZ(g,.011,.013,.07,r*.85,0,-.045,10,_wd); }
  function proyectil(p,x,y,z,r,l,ac){ const g=grp(p,x,y,z); if(ac) g.rotation.x=-Math.PI/2; cyl(g,r,r*1.07,l*.62,0,l*.31,0,16,laton); cyl(g,r*1.16,r*1.16,.012,0,.006,0,16,laton); cyl(g,r*.8,r*.86,l*.16,0,l*.7,0,16,negro); cyl(g,.004,r*.8,l*.22,0,l*.89,0,16,negro); return g; }

  // ---- los cinco ----
  const D={
    pak36:{gr:0.022,fy:.68,gl:1.2,r0:.4,wx:.74,wr:.4,wh:.075,rt:'lisa',mx:1.0,mz:1.98,my:.42,mr:.04,gb:.36,cal:.037},
    pak40:{gr:0.045,fy:.94,gl:3.0,wx:.945,wr:.45,wh:.062,rt:'maciza',mx:1.25,mz:2.95,my:.5,mr:.055,gb:.55,cal:.075},
    at57us:{gr:0.035,fy:.79,gl:2.36,wx:.8,wr:.42,wh:.095,rt:'combate',mx:1.05,mz:2.15,my:.45,mr:.05,gb:.42,cal:.057},
    pdr6:{gr:0.035,fy:.79,gl:2.36,wx:.8,wr:.42,wh:.095,rt:'honda',mx:1.05,mz:2.15,my:.45,mr:.05,gb:.42,cal:.057},
    zis3:{gr:0.043,fy:.875,gl:2.68,wx:.735,wr:.43,wh:.088,rt:'honda',mx:1.2,mz:3.1,my:.5,mr:.058,gb:.45,cal:.076}};

  // cuerpo común: eje, afuste de abajo, afuste que gira y cuna. Devuelve {tur,G,T}
  function base(t,M,mat,root,S){ const T=y=>y-S.fy; for(const s of [-1,1]){ rueda(root,'t17'+S.rt+S.wr,s,S.wx,S.wr,S.wr,S.wh,mat,S.rt); cilX(root,.035,.04,.22,s*(S.wx-S.wh-.1),S.wr,0,18,mat); mastil(root,s,S,mat); }
    rbox(root,(S.wx-S.wh-.12)*2,.1,.12,0,S.wr,0,mat,.03); for(const s of [-1,1]) rbox(root,.09,.17,.2,s*(S.wx-S.wh-.2),S.wr,-.02,mat,.02);
    rbox(root,.6,.09,.28,0,S.my+.02,-.08,mat,.025); cyl(root,.17,.19,.08,0,S.my+.09,-.02,28,mat); for(const s of [-1,1]) for(const y of [-.075,.075]) rbox(root,.13,.022,.15,s*.27,S.my+y,-.12,mat,.008);   // horquillas de los mástiles
    bolts(root,circ(8,a=>[Math.cos(a)*.145,S.my+.135,-.02+Math.sin(a)*.145]),'y',.01);
    const tur=new THREE.Group(); tur.position.set(0,S.fy,0); root.add(tur); const y0=T(S.my+.14), G=gunMount(t,tur,0,0,0,S.gl,M.gr,mat,{shield:false});
    cyl(tur,.15,.16,.05,0,y0+.02,-.02,28,mat); for(const s of [-1,1]){ prisma(tur,[[.13,y0+.03],[.08,.05],[-.07,.05],[-.2,y0+.03]],s*.15-.012,s*.15+.012,mat); cilX(tur,.045,.045,.05,s*.165,.0,.0,20,mat); }          // horquilla con muñones
    return {tur,G,T,y0}; }
  const cierra=(t,tur,G,mat)=>{ G.bm.material=mat;   /* visible y por dentro: canon-roto.js corta por ahí */ t.turret=tur; t.gunPivot=G.gp; t.barrel=G.barrel; t.muzzle=G.muzzle; t.coax=G.coax; t.barrelMesh=G.bm; };
  // recámara con cuña, palanca y chapa de guarda
  function cierre(G,S,w,h,l,mat,vert){ const b=G.barrel, z=-S.gb; rbox(b,w,h,l,0,0,z+l/2,_steel,.018); rbox(b,vert?w*.62:w+.03,vert?h+.03:h*.55,l*.42,0,0,z+l*.38,_steel,.01); cilZ(b,S.cal*.62,S.cal*.62,.006,0,0,z-.001,24,negro); const p=grp(b,-w*.55,h*.2,z+l*.4); p.rotation.x=-.5; rbox(p,.02,.17,.026,0,.07,0,_steel,.006); cilX(p,.014,.014,.08,-.03,.155,0,12,_wd);
    bolts(b,[[-w*.36,h*.36,z-.004],[w*.36,h*.36,z-.004],[-w*.36,-h*.36,z-.004],[w*.36,-h*.36,z-.004]],'z',.011); }
  function mira(gp,x,y,z,mat){ rbox(gp,.05,.13,.07,x,y,z,mat,.012); cilZ(gp,.021,.021,.26,x,y+.08,z+.05,18,negro); cilZ(gp,.028,.024,.05,x,y+.08,z-.1,18,_rub); rbox(gp,Math.abs(x)-.05,.03,.04,x/2,y-.05,z,mat,.008); }
  // freno de boca de dos cámaras: aros con ventanas entre medio
  function freno(b,z0,z1,r,mat,n=2){ const L=z1-z0, e=L/(n*2+1); tubo({barrel:b},[[z0-.05,z0+e*.5,r*.72,r,mat]],28); for(let i=0;i<=n;i++){ const z=z0+(i*2+.5)*e; tubo({barrel:b},[[z-e*.45,z+e*.45,r*1.05,r*1.05,mat]],28); if(i<n) for(const s of [-1,1]){ const p=rbox(b,r*1.1,r*.36,e*1.3,0,s*r*.82,z+e,mat,.006); } } cilZ(b,r*.5,r*.5,L-.02,0,0,(z0+z1)/2,18,negro); }
  // escudo en dos mitades alrededor del caño: c = medio ancho del centro, bo = boca, alas hacia atrás
  function escudo(tur,E,mat,e=.012,dz=0){ const {c,bo,b0,b1,y0,y1,z0,z1,w,ya0,ya1,za}=E, zy=y=>z0+(y-y0)/(y1-y0)*(z1-z0)+dz, P=(x,y,d=0)=>[x,y,zy(y)+d], A=(x,y)=>[x,y,zy(y)-za*(x-c)/(w-c)], sg=(s,q)=>[s*q[0],q[1],q[2]];   // A: el ala entera en un plano
    for(const s of [-1,1]){ placa(tur,[P(s*bo,y0),P(s*c,y0),P(s*c,y1),P(s*bo,y1)],mat,e); const ch=E.ch||.06; placa(tur,[[c,y0],[w,ya0],[w,ya1-ch],[w-ch*1.2,ya1],[c,y1]].map(q=>sg(s,A(...q))),mat,e); weld(tur,P(s*c,y0,.004),P(s*c,y1,.004),mat); }
    placa(tur,[P(-bo,b1),P(bo,b1),P(bo,y1),P(-bo,y1)],mat,e); if(b0>y0+.01) placa(tur,[P(-bo,y0),P(bo,y0),P(bo,b0),P(-bo,b0)],mat,e); return P; }
  function gente(t,root,S){ t.deco=[]; const L=[[.44,-.62,0,[-1.35,-1.35]],[-.5,-.86,.35,[-1.0,-1.25]],[S.mx*.52+.85,-1.25,-.1,[-.35,-1.45]],[-(S.mx*.62+.8),-1.7,.6,[-.9,-.9]]];
    L.forEach(([x,z,ry,ar],i)=>{ const P=personMesh({kind:'rifle',team:t.team,nat:(t.crew&&t.crew.nation)||t.T.nation}), p=P.parts; P.g.position.set(x,0,z); P.g.rotation.y=ry; if(p.wep) p.wep.visible=false; p.hip.position.y=.62; p.legL.rotation.x=-1.2; p.legR.rotation.x=-.2; if(window.PIERNAS) PIERNAS(p,'rod'); p.armL.rotation.x=ar[0]; p.armR.rotation.x=ar[1];
      if(i===3||i===1){ const q=proyectil(p.torso,.02,-.02,.36,S.cal*.5,S.cal*6.5); q.rotation.z=Math.PI/2; q.position.x=S.cal*3.2; if(window.fundir) fundir(q); } root.add(P.g); t.deco.push(P.g); }); }
  function municion(root,S,mat){ const x=-(S.mx*.55+.95), z=-1.05, g=grp(root,x,0,z), l=S.cal*7.2, w=S.cal*5; rbox(g,w+.06,.03,l+.08,0,.03,0,mat,.006); for(const s of [-1,1]){ rbox(g,.02,S.cal*2.6,l+.08,s*(w/2+.03),S.cal*1.4,0,mat,.006); rbox(g,w+.06,S.cal*2.6,.02,0,S.cal*1.4,s*(l/2+.04),mat,.006); } for(let i=0;i<4;i++) proyectil(g,(i-1.5)*S.cal*1.22,.05+S.cal*.62,l/2-.01,S.cal*.5,l*.97,1);
    const h=grp(g,0,S.cal*2.7,-l/2-.05); h.rotation.x=-1.1; rbox(h,w+.07,.02,l+.08,0,.0,-l/2,mat,.006); for(let i=0;i<2;i++){ const v=grp(root,.15+i*.24,S.cal*.55,-1.55-i*.2); v.rotation.set(Math.PI/2,0,.6+i*1.9); cyl(v,S.cal*.52,S.cal*.55,S.cal*4.3,0,0,0,16,laton); } }   // cajón abierto y vainas tiradas

  function pak36(t,M,mat,root,S,B){ const {tur,G,T}=B, b=G.barrel, gp=G.gp, end=S.gl+.12;
    tubo(G,[[-.1,.42,.05,.044,mat],[.42,end-.06,.034,.03,mat],[end-.06,end,.036,.036,mat],[end,end+.004,.0185,.0185,negro]],26); cierre(G,S,.13,.15,.27,mat);
    cilZ(gp,.05,.05,.95,0,-.1,.22,24,mat); for(const z of [-.22,.1,.42,.68]) cilZ(gp,.058,.058,.03,0,-.1,z,24,mat); rbox(gp,.1,.05,.62,0,-.05,.1,mat,.014); cilZ(gp,.056,.04,.05,0,-.1,.72,24,mat);        // cuna con el freno adentro
    rbox(gp,.02,.2,.36,.13,-.02,-.44,mat,.006); rbox(gp,.02,.2,.36,-.13,-.02,-.44,mat,.006);                                                                                                         // guardas
    const E={c:.29,bo:.085,b0:T(.58),b1:T(.79),y0:T(.42),y1:T(1.0),z0:.34,z1:.06,w:.56,ya0:T(.5),ya1:T(1.0),za:.2,ch:.02}, P=escudo(tur,E,mat,.01);
    { const F=(x,y)=>[x,y,P(0,y)[2]-Math.max(0,Math.abs(x)-.29)*.2/.27], y0=T(1.006), y1=T(1.17); placa(tur,[F(-.29,y0),F(.29,y0),F(.29,y1),F(-.29,y1)],mat,.01); for(const s of [-1,1]) placa(tur,[F(s*.29,y0),F(s*.56,y0),F(s*.47,T(1.13)),F(s*.29,y1)],mat,.01); }
    cilX(tur,.012,.012,.56,0,T(1.003),.062,10,_steel);   // hoja de arriba, que se rebate
    bolts(tur,[-1,1].flatMap(s=>[[s*.13,T(.5),.305],[s*.25,T(.5),.305],[s*.13,T(.94),.095],[s*.25,T(.94),.095],[s*.25,T(.72),.2]]),'z',.011);
    { const w=grp(tur,.2,T(.86),.14); w.rotation.x=-.45; rbox(w,.09,.09,.008,0,0,.008,negro,.003); rbox(w,.12,.02,.02,0,.06,.012,mat,.004); }
    mira(gp,.21,.06,-.2,mat); volante(tur,.24,-.08,-.3,.075,'z'); volante(tur,.3,-.2,-.16,.07,'x'); rbox(root,.8,.2,.012,0,.3,.13,mat,.004); }

  function pak40(t,M,mat,root,S,B){ const {tur,G,T}=B, b=G.barrel, gp=G.gp, end=S.gl+.12;
    tubo(G,[[-.2,.62,.085,.08,mat],[.62,1.9,.07,.062,mat],[1.9,end-.42,.062,.056,mat],[end-.5,end-.42,.068,.068,mat]],30); freno(b,end-.4,end,.095,mat,1); tubo(G,[[end,end+.05,.1,.07,mat],[end+.05,end+.054,.038,.038,negro]],28); cierre(G,S,.24,.26,.4,mat);
    rbox(gp,.21,.13,1.35,0,-.15,.2,mat,.02); rbox(gp,.17,.04,1.5,0,-.075,.22,mat,.01); for(const z of [-.3,.1,.5,.82]) rbox(gp,.23,.15,.03,0,-.15,z,mat,.008); for(const s of [-1,1]) rbox(gp,.02,.26,.62,s*.19,.0,-.6,mat,.006); rbox(gp,.4,.02,.3,0,-.13,-.72,mat,.006);
    const E={c:.43,bo:.15,b0:T(.75),b1:T(1.1),y0:T(.57),y1:T(1.25),z0:.5,z1:.28,w:.86,ya0:T(.62),ya1:T(1.22),za:.42,ch:.08}; escudo(tur,E,mat,.008); const P=escudo(tur,E,mat,.008,-.045);
    for(const s of [-1,1]) for(const [x,y] of [[.2,.63],[.38,.63],[.2,1.18],[.38,1.18],[.4,.9]]){ const p=P(s*x,T(y)); bolts(tur,[[p[0],p[1],p[2]+.05]],'z',.014); }
    for(const s of [-1,1]) for(const [x,y,q] of [[.56,.72,.13],[.78,.78,.35],[.56,1.14,.13],[.76,1.1,.33]]) bolts(tur,[[s*x,T(y),P(0,T(y))[2]+.05-q]],'z',.014);
    { const p=P(.29,T(1.02)), w=grp(tur,p[0],p[1],p[2]+.05); w.rotation.x=-.31; rbox(w,.12,.09,.01,0,0,.004,negro,.003); rbox(w,.15,.02,.025,0,.06,.012,mat,.004); }
    for(const s of [-1,1]){ const f=grp(root,0,.54,.42); f.rotation.x=.06; rbox(f,.66,.2,.012,s*.335,-.1,0,mat,.004); rbox(f,.66,.2,.012,s*.335,-.32,.0,mat,.004); cilX(f,.012,.012,.64,s*.335,-.21,.0,10,_steel); bolts(f,[[s*.08,-.05,.008],[s*.6,-.05,.008],[s*.08,-.36,.008],[s*.6,-.36,.008]],'z',.012); weld(root,[s*.45,.5,.41],[s*.45,.47,.05],mat).scale.set(1.6,1,1.6); }   // delantal
    mira(gp,.27,.08,-.28,mat); volante(tur,.34,-.1,-.36,.09,'z'); volante(tur,.38,-.24,-.18,.085,'x'); cilZ(tur,.035,.035,.42,-.27,-.12,.12,18,mat); }                                         // equilibrador

  function seis(t,M,mat,root,S,B){ const {tur,G,T}=B, us=t.key==='at57us'||M.nation==='us'||t.T.nation==='us', b=G.barrel, gp=G.gp, end=S.gl+.12;
    tubo(G,[[-.15,.75,.07,.06,mat],[.75,end-(us?.09:.3),.056,.043,mat]],30); if(us) tubo(G,[[end-.09,end,.052,.052,mat],[end,end+.004,.0285,.0285,negro]],28); else { freno(b,end-.27,end,.062,mat,1); tubo(G,[[end,end+.004,.0285,.0285,negro]],24); } cierre(G,S,.17,.2,.32,mat,1);
    rbox(gp,.17,.15,1.25,0,-.13,.22,mat,.03); for(const z of [-.32,.12,.55,.82]) rbox(gp,.19,.17,.03,0,-.13,z,mat,.01); for(const s of [-1,1]) rbox(gp,.02,.2,.5,s*.15,-.01,-.5,mat,.006);
    { pipe(gp,[[.13,-.1,-.3],[.3,-.06,-.42],[.32,.0,-.66]],.018,mat,{n:14,s:10}); const p=rbox(gp,.05,.2,.12,.32,.02,-.7,_cv,.025); p.rotation.y=.2; pipe(gp,[[.13,-.14,-.25],[.22,-.2,-.38],[.2,-.2,-.5]],.013,_steel,{n:10,s:8}); }             // hombrera: se apunta empujando con el cuerpo
    const E={c:.36,bo:.13,b0:T(.66),b1:T(.93),y0:T(.42),y1:T(1.08),z0:.42,z1:.2,w:.72,ya0:T(.86),ya1:T(1.28),za:.13,ch:.1}, P=escudo(tur,E,mat,.01);
    for(const s of [-1,1]){ placa(tur,[P(s*.36,T(.42)),P(s*.62,T(.42)),P(s*.62,T(.84),-.09),P(s*.36,T(.84))],mat,.01); for(const y of [.5,.78,1.02]) bolts(tur,[[s*.2,T(y),P(0,T(y))[2]+.012],[s*.33,T(y),P(0,T(y))[2]+.012]],'z',.012); weld(tur,P(s*.36,T(1.0),-.02),P(s*.12,T(.5),-.12),mat); }
    { const p=P(.24,T(.92)), w=grp(tur,...p); w.rotation.x=-.32; rbox(w,.1,.1,.012,0,0,.004,negro,.003); rbox(w,.13,.02,.02,0,.065,.012,mat,.004); }
    rbox(root,1.02,.24,.012,0,.29,.2,mat,.004); bolts(root,[[-.45,.37,.21],[.45,.37,.21],[-.45,.21,.21],[.45,.21,.21],[0,.37,.21]],'z',.012); for(const s of [-1,1]) weld(root,[s*.4,.4,.2],[s*.4,.42,.04],mat).scale.set(1.6,1,1.6);
    mira(gp,.25,.07,-.2,mat); volante(tur,.27,-.2,-.24,.075,'x'); }

  function zis(t,M,mat,root,S,B){ const {tur,G,T}=B, b=G.barrel, gp=G.gp, end=S.gl+.12;
    tubo(G,[[-.1,.95,.085,.078,mat],[.95,end-.36,.062,.053,mat]],30); freno(b,end-.33,end,.078,mat,2); tubo(G,[[end,end+.004,.0385,.0385,negro]],24); cierre(G,S,.23,.27,.38,mat,1);
    cilZ(gp,.072,.072,1.22,0,.185,.3,28,mat); for(const z of [-.3,.1,.5,.9]) cilZ(gp,.08,.08,.03,0,.185,z,28,mat); cilZ(gp,.05,.05,.02,0,.185,.92,20,_steel);                                                                   // recuperador arriba
    cilZ(gp,.055,.055,1.15,0,-.15,.28,24,mat); rbox(gp,.2,.07,1.2,0,-.085,.27,mat,.02); for(const z of [-.28,.3,.84]){ rbox(gp,.025,.33,.05,.1,.02,z,mat,.008); rbox(gp,.025,.33,.05,-.1,.02,z,mat,.008); } for(const s of [-1,1]) rbox(gp,.02,.24,.5,s*.18,.0,-.52,mat,.006);
    for(const s of [-1,1]){ cyl(tur,.035,.035,.46,s*.24,-.06,.16,18,mat).rotation.x=.25; cyl(tur,.022,.022,.2,s*.24,.2,.23,14,_steel).rotation.x=.25; }                                                                       // equilibradores
    const E={c:.5,bo:.16,b0:T(.7),b1:T(1.14),y0:T(.62),y1:T(1.375),z0:.36,z1:.12,w:.74,ya0:T(.9),ya1:T(1.375),za:.0,ch:.05}, P=escudo(tur,E,mat,.01);
    { const p=P(.3,T(1.2)), w=grp(tur,...p); w.rotation.x=-.31; rbox(w,.13,.17,.012,0,0,.004,negro,.003); const f=grp(tur,p[0]+.0,p[1]+.1,p[2]+.0); f.rotation.x=-1.0; rbox(f,.15,.012,.17,0,0,.085,mat,.004); }                 // ventana de la mira con su tapa levantada
    for(const s of [-1,1]) for(const [x,y] of [[.22,.7],[.44,.7],[.22,1.3],[.6,1.3],[.68,1.0],[.44,1.0]]) bolts(tur,[[s*x,T(y),P(0,T(y))[2]+.012]],'z',.013);
    for(const s of [-1,1]) weld(tur,P(s*.42,T(1.2),-.02),[s*.15,T(.84),-.1],mat).scale.set(1.4,1,1.4);
    rbox(root,1.0,.16,.012,0,.5,.24,mat,.004); { const f=grp(root,0,.42,.245); f.rotation.x=.12; rbox(f,1.0,.22,.012,0,-.11,0,mat,.004); bolts(f,[[-.42,-.05,.01],[.42,-.05,.01],[0,-.05,.01]],'z',.012); cilX(f,.012,.012,1.0,0,.0,0,10,_steel); } for(const s of [-1,1]) weld(root,[s*.35,.5,.23],[s*.35,.46,.04],mat).scale.set(1.6,1,1.6);
    mira(gp,.28,.16,-.22,mat); volante(tur,.33,-.06,-.32,.09,'z'); volante(tur,-.32,-.12,-.26,.085,'x'); }

  // todo en una malla por material y por parte móvil (afuste, escudo, cuna, caño): si no, cada cañón suma unos 35 dibujos por cuadro
  function unir(t,root,B){ if(!window.fundir) return; const {tur,G}=B; root.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } });
    fundir(G.barrel,[G.bm,G.muzzle]); fundir(G.gp,[G.barrel,G.coax]); fundir(tur,[G.gp,G.mount]); fundir(root,[tur]); }
  const HACE={pak36,pak40,at57us:seis,pdr6:seis,zis3:zis};
  const _b=buildFieldGun; buildFieldGun=function(t,M,mat,root){ const k=Object.keys(D).find(k=>VEH[k]&&VEH[k].m===M); if(!k) return _b.apply(this,arguments); const S=D[k];
    M.gl=S.gl; M.gr=S.gr; const B=base(t,M,mat,root,S); HACE[k](t,M,mat,root,S,B); cierra(t,B.tur,B.G,mat); municion(root,S,mat); unir(t,root,B); gente(t,root,S);
    collider(B.tur,1.5,.85,.25,0,.05,.3,t,'turret'); collider(root,1.8,1.0,S.mz+.4,0,.55,-S.mz/2+.1,t,'hull');
    t.hTop=1.0; t.topH=1.7; t.aimH=S.fy; t.glL=.3;
    t.seatPos={gunner:V3(.44,.9,-.62),loader:V3(-.5,.9,-.86),commander:V3(S.mx*.52+.85,1.0,-1.25),driver:V3(-(S.mx*.62+.8),1.0,-1.7),mg1:V3(0,.9,-1.6),ammo:V3(-(S.mx*.55+.95),.3,-1.05),engine:V3(0,.4,-1.8),trans:V3(0,.4,-1.4),breech:V3(0,S.fy,-.3)}; };
  window.T17={D};
})();
