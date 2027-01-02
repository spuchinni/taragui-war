/* ---------- Rescate y taller de campaña (08/12/2026, pedido de Sebastián: "cómo se reparaban los tanques en cada era"; diseño charlado con él:
   rescate opcional, empezar por la 2ª Guerra; referencias de Sketchfab: "Tank - M31" de youssef.koumi y el Bergepanther; todo por código) ----------
   Daño grave = motor destruido (2ª Guerra, `t.grave`): ya no se arregla en el campo ni se recupera solo. El jugador elige:
     · 🚛 Pedir rescate (H): sale de su base el vehículo de rescate de la época (Bergepanzer 38(t) para el Eje, SU-100 de rescate con grúa para la URSS,
       M31 para los demás Aliados), va hasta el tanque, lo engancha y lo remolca al taller de campaña de la base (el pórtico al lado del
       galpón: bases-militares.js). Mientras lo remolcan la torre sigue tirando. El enemigo puede destruir el vehículo de rescate.
       En el taller los mecánicos cambian el motor (25 s) y el tanque sale como nuevo (motor, orugas, cañón, tripulación y munición).
       Un tanque rescatado no gasta salida.
     · 🔄 Cambiar de tanque (J): vas al despliegue; ese tanque queda en el taller y vuelve a estar disponible a los 90 s (se devuelve la salida).
   Los bots también piden rescate. Si el taller de la base fue destruido (asalto.js) no hay rescate.
   Solo el anfitrión (o sin red) decide; los invitados siguen como antes. `rescateInfo()` en la consola. */
(()=>{
  const ERA=()=>W.era||(W.osm?5:3), ERA_OK=()=>typeof W!=='undefined'&&W&&(ERA()===3||ERA()===5)&&!net.guest;   // 2ª Guerra y Guerra Fría (09/12/2026)
  const SHOP_T=25, BOT_SHOP_T=20, BACK_T=90, MAX_RV=3;
  // niveles del rescate (rama Apoyos, apoyos-rama.js; 30/12/2026): 1 = el de siempre, gratis. Segundos de taller por nivel (personas y bots), grúa más dura desde el 3 y humo al llegar desde el 4.
  const SEG=[SHOP_T,21,18,15,12], SEGB=[BOT_SHOP_T,18,16,14,12], nivR=tm=>typeof apEq==='function'?apEq(tm,'rs'):1, tallerT=t=>(t.isPlayer?SEG:SEGB)[nivR(t.team)-1];
  function tapaHumo(rv,t){ let e=null, bd=600; for(const o of tanks){ if(o.dead||o.team===t.team) continue; const d=o.pos.distanceTo(t.pos); if(d<bd){ bd=d; e=o; } }   // una cortina del lado del enemigo más cercano y otra al costado
    const a=e?Math.atan2(e.pos.x-t.pos.x,e.pos.z-t.pos.z):t.heading; for(const [q,d] of [[-.45,10],[.45,10]]){ const x=t.pos.x+Math.sin(a+q)*d, z=t.pos.z+Math.cos(a+q)*d, y=heightAt(x,z); addSmoke(x,y,z); if(net.host) netAll({t:'smk',x,y,z}); } sfx('metal',rv.pos,.3,{rate:1.4}); }

  /* ================= vehículos de rescate (apoyo: no se juegan ni aparecen en el árbol) ================= */
  const pm=VEH.panther&&VEH.panther.m, tm=VEH.t34&&VEH.t34.m;
  if(pm&&tm){
    Object.assign(VEH,{
      berge_de:{nation:'de',era:3,support:1,uses:1,br:3,cls:'ligero',label:'Bergepanzer 38(t)',year:1944,desc:'Vehículo de rescate sobre el chasis del Hetzer: sin techo ni cañón, con una pala de anclaje que se baja atrás, un cabrestante adentro y una MG 34.',
        auto:{mag:50,rof:.08},maxF:kmh2(42),maxR:4,turn:.8,trav:1.4,reload:4,pen:8,hp:70,crewReal:4,seats:['driver','gunner','commander'],
        armor:{hull:{front:120,side:26,rear:20,top:8},turret:{front:8,side:8,rear:8,top:0}},camo:['#5d6c46','#5b2a27','#d8d0b4'],camoMode:'w2de',mgc:7.92,
        m:{ww1:'w2',L:4.87,W:2.63,H:1.9,tz:.4,tw:.5,th:.4,tl:.5,gl:.85,gr:.013,w2:{ref:'berge38',deck:1.62,trW:.35}}},
      t34t_ru:{nation:'ru',era:3,support:1,uses:1,br:3,cls:'medio',label:'T-34 tractor',year:1942,desc:'T-34 sin torre: el Ejército Rojo convertía así los tanques con la torre rota para remolcar a los demás hasta las bases móviles de reparación.',
        auto:{mag:63,rof:.1},maxF:kmh2(50),maxR:4,turn:.75,trav:1.4,reload:4,pen:8,hp:90,crewReal:2,seats:['driver','gunner'],
        armor:{hull:{front:90,side:45,rear:40,top:20},turret:{front:10,side:10,rear:10,top:0}},camo:VEH.t34.camo,camoMode:VEH.t34.camoMode,mgc:7.62,
        m:Object.assign({},tm,{tw:.6,th:.4,tl:.6,gl:.7,gr:.012,w2:Object.assign({},tm.w2,{ref:'t34t'})})},
      su100g_ru:{nation:'ru',era:3,support:1,uses:1,br:3,cls:'medio',label:'SU-100 de rescate',year:1945,desc:'Versión imaginaria (modelo JPG71 de Jan P. Grüntjes): el casco del SU-100 sin el cañón, con una grúa pesada que pivota atrás, un gran cilindro hidráulico en la tronera y una pala adelante.',
        auto:{mag:63,rof:.1},maxF:kmh2(46),maxR:4,turn:.72,trav:1.4,reload:4,pen:8,hp:100,crewReal:3,seats:['driver','gunner','commander'],
        armor:{hull:{front:75,side:45,rear:40,top:20},turret:{front:20,side:20,rear:20,top:0}},camo:VEH.t34.camo,camoMode:VEH.t34.camoMode,mgc:7.62,
        m:Object.assign({},VEH.su100&&VEH.su100.m||tm,{tz:1.75,gl:.7,gr:.012,w2:Object.assign({},(VEH.su100&&VEH.su100.m||tm).w2,{ref:'su100g',deck:1.62})})},
      m31_us:{nation:'us',era:3,support:1,uses:1,br:3,cls:'medio',label:'M31 (rescate)',year:1943,desc:'Vehículo de rescate sobre el M3 Lee: la torre y el 75 mm son de mentira, la torre lleva una pluma que gira y atrás un cabrestante de 27 t.',
        auto:{mag:250,rof:.1},maxF:kmh2(38),maxR:4,turn:.75,trav:1.2,reload:4,pen:8,hp:90,crewReal:3,seats:['driver','gunner','commander'],
        armor:{hull:{front:51,side:38,rear:38,top:13},turret:{front:51,side:51,rear:51,top:22}},camo:(typeof W2US!=='undefined'?W2US:VEH.m4a1&&VEH.m4a1.camo),camoMode:'flat',mgc:7.62,
        m:{ww1:'w2',L:5.64,W:2.72,H:3.1,tz:-.15,tw:1.75,th:.66,tl:1.85,gl:.75,gr:.03,w2:{ref:'m31',deck:2.02,trW:.42}}}
    });
    Object.assign(AMMO_DEF,{berge_de:[['MG 34 perforante','ke',8,800]],t34t_ru:[['DT 7,62 mm','ke',8,840]],su100g_ru:[['DT 7,62 mm','ke',8,840]],m31_us:[['Browning 7,62 mm','ke',8,850]]});
    for(const k of ['berge_de','t34t_ru','su100g_ru','m31_us']){ FC[k]={crew:VEH[k].seats.length,autoL:1}; OPTIC[k]=[2]; }
  }
  // Guerra Fría (09/12/2026, pedido de Sebastián: "encará con el rescate en la Guerra Fría"; referencia "M88 Hercules" de FamousUnityHubSoldier en Sketchfab,
  // modelo por código en gfria44b.js, ref 'm88'). Datos del M88A1 (1977): 8,27 × 3,43 × 3,13 m, 50,8 t, AVDS-1790 de 750 CV, 42 km/h, 3 tripulantes, pluma de 25 t y cabrestante de 40 t.
  // Lo usan los bandos de la Guerra Fría que no tienen el Bergepanzer 2 (abajo); falta el VT-55 para soviéticos y Perú.
  VEH.m88_us={nation:'us',era:5,eng:'avds',diesel:1,support:1,uses:1,br:5,cls:'pesado',label:'M88A1 (rescate)',year:1977,desc:'Vehículo de rescate de EE. UU. sobre piezas del M48/M60: pala topadora adelante, pluma en A de 25 t que se acuesta sobre el techo, cabrestante de 40 t y una .50 en la cúpula del jefe.',
    auto:{mag:100,rof:.11},maxF:kmh2(42),maxR:6,turn:.62,trav:1.2,reload:4,pen:20,hp:140,crewReal:3,seats:['driver','gunner','commander'],
    armor:{hull:{front:50,side:25,rear:20,top:15},turret:{front:20,side:20,rear:20,top:10}},camo:(VEH.m60&&VEH.m60.camo)||VEH.m4a1.camo,camoMode:(VEH.m60&&VEH.m60.camoMode)||'flat',mgc:12.7,
    m:{ww1:'w2',L:7.3,W:3.43,H:3.13,tz:.75,tw:.95,th:.42,tl:.95,gl:1.65,gr:.03,w2:{ref:'m88',deck:2.42,trW:.71,tx:-.55}}};
  AMMO_DEF.m88_us=[['M2 12,7 mm','ke',22,890]]; FC.m88_us={crew:3,autoL:1}; OPTIC.m88_us=[2];
  // Bergepanzer 2 (09/12/2026, referencia "Bergepanzer 2 ARV (Germany, Cold war)" de Wargame3D en Cults que encontró Sebastián en yeggi; modelo en gfria44b.js, ref 'bpz2'):
  // Alemania, Latinoamérica (Chile lo usa) y Brasil (llegaron con los Leopard 1A5BR). 7,57 × 3,25 × 2,69 m, 39,8 t, 830 CV, 62 km/h, 4 tripulantes, grúa de 20 t, cabrestante de 35 t, MG3.
  VEH.bpz2_de={nation:'de',era:5,eng:'mtu',diesel:1,support:1,uses:1,br:5,cls:'medio',label:'Bergepanzer 2 (rescate)',year:1966,desc:'Vehículo de rescate sobre el chasis del Leopard 1: pala adelante, grúa de 20 t en una viga que se acuesta hacia atrás, cabrestante de 35 t y una MG3.',
    auto:{mag:120,rof:.06},maxF:kmh2(62),maxR:6,turn:.72,trav:1.4,reload:4,pen:8,hp:120,crewReal:4,seats:['driver','gunner','commander'],
    armor:{hull:{front:40,side:25,rear:20,top:12},turret:{front:12,side:12,rear:12,top:8}},camo:(VEH.leopard1&&VEH.leopard1.camo)||VEH.m4a1.camo,camoMode:(VEH.leopard1&&VEH.leopard1.camoMode)||'flat',mgc:7.62,
    m:{ww1:'w2',L:7.3,W:3.25,H:2.69,tz:1.95,tw:.9,th:.4,tl:.9,gl:1.2,gr:.022,w2:{ref:'bpz2',deck:1.6,roof:2.25,trW:.55,tx:.6}}};
  AMMO_DEF.bpz2_de=[['MG3 7,62 mm','ke',8,820]]; FC.bpz2_de={crew:3,autoL:1}; OPTIC.bpz2_de=[2];
  // VT-55A (09/12/2026, referencia "VT-55 Russian ARV" de VJM787 en Wargaming3D que pasó Sebastián; modelo en gfria44b.js, ref 'vt55'): la URSS.
  // Chasis del T-55A sin torre (36 t, V-55 de 580 CV, ~50 km/h), grúa de 1,5 t, plataforma para 3 t de repuestos, pala, DShK.
  VEH.vt55_ru={nation:'ru',era:5,eng:'v2',diesel:1,support:1,uses:1,br:5,cls:'medio',label:'VT-55A (rescate)',year:1968,desc:'Vehículo de rescate soviético sobre el chasis del T-55A: sin torre, con cabina adelante, plataforma de carga, grúa de 1,5 t, pala y una DShK.',
    auto:{mag:50,rof:.1},maxF:kmh2(50),maxR:6,turn:.66,trav:1.2,reload:4,pen:22,hp:120,crewReal:4,seats:['driver','gunner','commander'],
    armor:{hull:{front:100,side:70,rear:40,top:20},turret:{front:15,side:15,rear:15,top:8}},camo:(VEH.t55&&VEH.t55.camo)||VEH.t34.camo,camoMode:(VEH.t55&&VEH.t55.camoMode)||'flat',mgc:12.7,
    m:{ww1:'w2',L:6.7,W:3.27,H:2.4,tz:1.55,tw:.8,th:.38,tl:.8,gl:1.55,gr:.03,w2:{ref:'vt55',deck:1.62,cab:1.98,trW:.58,tx:-.55}}};
  AMMO_DEF.vt55_ru=[['DShK 12,7 mm','ke',22,840]]; FC.vt55_ru={crew:3,autoL:1}; OPTIC.vt55_ru=[2];
  const RV_OF=team=>{ const n=teamNation(team); if(ERA()===5) return (n==='de'||n==='la'||n==='br')&&VEH.bpz2_de?'bpz2_de':n==='ru'&&VEH.vt55_ru?'vt55_ru':'m88_us'; return n==='ru'?(VEH.su100g_ru?'su100g_ru':'t34t_ru'):axisOf(team)?'berge_de':'m31_us'; };

  /* ---- modelos ---- */
  const wood=new THREE.MeshLambertMaterial({color:0x6e5434}), wood2=new THREE.MeshLambertMaterial({color:0x8a6b42}), steelM=new THREE.MeshLambertMaterial({color:0x34352f}), cable=new THREE.MeshLambertMaterial({color:0x1d1d1b});
  const isIn=(o,p)=>{ while(o){ if(o===p) return true; o=o.parent; } return false; };
  function strip(t){ const tur=t.turret; if(!tur) return; const gone=new Set(); tur.traverse(o=>{ if(o!==tur) gone.add(o); });
    colliders=colliders.filter(c=>!gone.has(c)); if(t.mgs) t.mgs=t.mgs.filter(m=>!isIn(m.base,tur)); if(t.crewFig) t.crewFig=t.crewFig.filter(c=>!isIn(c.P.g,tur));
    if(t.deco) t.deco=t.deco.filter(o=>!gone.has(o)); if(t.ant&&gone.has(t.ant)) t.ant=null; t.coax=null;
    while(tur.children.length) tur.remove(tur.children[0]); }
  function setGun(t,tur,G,M){ t.gunPivot=G.gp; t.barrel=G.barrel; t.muzzle=G.muzzle; t.coax=G.coax||G.muzzle; t.barrelMesh=G.bm; collider(tur,M.tw,M.th,M.tl,0,M.th/2,0,t,'turret'); }
  // Bergepanther: casco del Panther (alemanes44.js) sin la torre, superestructura de tablones, cañón de 20 mm adelante, pala de anclaje atrás
  function berge(t,M,mat,root){ const tur=t.turret, deck=M.w2.deck, zr=-M.L/2;
    tur.position.set(.45,deck,1.05); tur.rotation.set(0,0,0);
    box(tur,.85,.5,.05,0,.3,.38,mat).rotation.x=-.15; box(tur,.05,.42,.5,.42,.26,.14,mat); box(tur,.05,.42,.5,-.42,.26,.14,mat); cyl(tur,.2,.25,.25,0,.12,0,12,darkMat);
    const G=gunMount(t,tur,0,.36,.3,M.gl,M.gr,mat,{shield:false}); setGun(t,tur,G,M);
    // superestructura abierta de madera sobre el aro de la torre
    const zc=-.35, Lb=2.6, Wb=2.4, Hb=.85;
    box(root,Wb,.06,Lb,0,deck+.03,zc,darkMat);
    for(const s of [-1,1]){ for(let i=0;i<4;i++) box(root,.07,.19,Lb,s*Wb/2,deck+.12+i*.21,zc,i%2?wood2:wood); box(root,.1,Hb+.1,.1,s*Wb/2,deck+Hb/2,zc+Lb/2,steelM); box(root,.1,Hb+.1,.1,s*Wb/2,deck+Hb/2,zc-Lb/2,steelM); }
    for(const s of [-1,1]) for(let i=0;i<4;i++) box(root,Wb,.19,.07,0,deck+.12+i*.21,zc+s*Lb/2,i%2?wood:wood2);
    const lona=box(root,Wb+.1,.06,Lb*.45,0,deck+Hb+.08,zc-Lb*.27,new THREE.MeshLambertMaterial({color:0x5b5a3e})); lona.rotation.x=.04;
    { const w=cyl(root,.32,.32,1.6,0,deck+.32,zc+.2,14,steelM); w.rotation.z=Math.PI/2; cyl(root,.36,.36,.06,.78,deck+.32,zc+.2,14,darkMat).rotation.z=Math.PI/2; }   // cabrestante
    // pluma de 1,5 t desarmada sobre el costado y vigas de madera
    for(const s of [-1,1]){ const v=box(root,.2,.2,3.4,s*1.42,deck+.12,-.6,wood); v.rotation.z=.04*s; }
    { const j=box(root,.14,.14,2.6,-.85,deck+Hb+.25,zc,steelM); j.rotation.x=-.06; }
    // pala de anclaje plegada contra la popa, con sus brazos a los costados
    { const p=box(root,3.1,1.25,.12,0,1.15,zr-.42,steelM); p.rotation.x=.18; for(let i=0;i<5;i++) box(root,.06,1.2,.18,-1.3+i*.65,1.15,zr-.36,steelM).rotation.x=.18;
      for(const s of [-1,1]){ const a=box(root,.16,.18,2.2,s*1.62,1.0,zr+.65,steelM); a.rotation.x=-.12; cyl(root,.12,.12,.3,s*1.62,.95,zr+1.7,10,darkMat).rotation.z=Math.PI/2; } }
    // barra de remolque y cables
    { const b=box(root,.12,.12,1.6,0,.75,zr-1.05,steelM); b.rotation.x=.25; }
    for(const s of [-1,1]){ const c=new THREE.Mesh(new THREE.TorusGeometry(.32,.025,4,14),cable); c.position.set(s*1.5,deck-.2,1.0); c.rotation.y=Math.PI/2; c.scale.set(1,.55,1); root.add(c); }
    t.topH=deck+Hb+.3; }
  // Bergepanzer 38(t) (Sd.Kfz. 136): casco del Hetzer sin techo, aros de la lona, caños estibados a la izquierda, pala de anclaje levantada atrás
  // con franjas blancas y bordó, MG 34 en el compartimento. Referencia: "Bergepanzer 38(t) SD.KFZ.136" de Basic Hsu en Sketchfab; medidas del Hetzer.
  let stripeT=null;
  const stripes=()=>{ if(stripeT) return stripeT; const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'); x.fillStyle='#e8e2d0'; x.fillRect(0,0,128,128);
    x.fillStyle='#5a1f1d'; for(let i=-4;i<8;i++){ x.beginPath(); x.moveTo(i*32,0); x.lineTo(i*32+16,0); x.lineTo(i*32+16+128,128); x.lineTo(i*32+128,128); x.fill(); } stripeT=new THREE.CanvasTexture(c); return stripeT; };
  function berge38(t,M,mat,root,lkL,lkR){ const U=window.U44, A=window.A44, I=M.w2, L=M.L, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.14, hb=.82, fy=.95, sw=1.31;
    A.leafGear(root,lkL,lkR,mat,{tx,tw,hb,wy:.42,wR:.41,BZ:[.86,-.82],dz:.43,SZ:2.02,SY:.86,SR:.3,IZ:-2.08,IY:.58,IR:.3,RZ:[0],RY:1.0,RR:.1,teeth:19});
    profMesh(root,[[2.3,fy],[zr+.12,fy],[zr,fy-.15],[zr,.45],[zr+.3,.38],[1.95,.38],[2.42,.62],[2.44,fy-.05]],hb*2,0,mat);
    const RT=(z,b,tp,y0,y1)=>[[-b,y0,z],[b,y0,z],[tp,y1,z],[-tp,y1,z]];
    const zO=.62, zB=-1.02, hull=window.fixWindingBT(window.loftBT(root,[RT(2.44,1.05,1.0,fy-.03,fy+.06),RT(2.3,sw,1.18,fy-.03,fy+.12),RT(zO,sw,.92,fy-.03,deck),RT(zB,sw,.92,fy-.03,deck),RT(-2.2,sw,.96,fy-.03,deck-.12),RT(zr+.02,sw-.04,1.12,fy-.03,fy+.3)],mat,true)); hull.userData.hullSide=1;
    // compartimento abierto: hueco oscuro, borde de chapa, piso con cajones y el cabrestante
    box(root,1.72,.04,zO-zB-.06,0,deck+.005,(zO+zB)/2,darkMat);
    for(const s of [-1,1]){ const w=box(root,.05,.14,zO-zB,s*.9,deck+.06,(zO+zB)/2,mat); w.rotation.z=-s*.5; }
    box(root,1.8,.14,.05,0,deck+.06,zO,mat); box(root,1.8,.14,.05,0,deck+.06,zB,mat);
    box(root,.7,.3,.45,.45,deck-.02,-.1,wood); box(root,.5,.25,.4,.5,deck-.02,-.6,wood2); { const w=cyl(root,.2,.2,.8,-.35,deck-.05,-.75,12,steelM); w.rotation.z=Math.PI/2; }
    // aros de la lona y largueros
    for(const z of [.45,-.25,-.92]){ const a=new THREE.Mesh(new THREE.TorusGeometry(.86,.022,5,14,Math.PI),steelM); a.position.set(0,deck+.02,z); a.scale.y=.62; root.add(a); }
    for(const s of [-1,1]) box(root,.03,.03,1.42,s*.62,deck+.4,-.24,steelM);
    // caños y vigas estibados sobre el costado izquierdo, y un tronco a la derecha
    for(let i=0;i<4;i++){ const c=cyl(root,.055,.055,3.0,-1.02-i*.06,fy+.28+i*.11,-.3,8,i%2?mat:steelM); c.rotation.x=Math.PI/2; c.rotation.z=.0; }
    for(const z of [.9,-.6,-1.7]) box(root,.3,.36,.06,-1.12,fy+.38,z,steelM);
    // frente: taco de madera, faro, ganchos, visor del conductor
    box(root,.6,.22,.4,-.55,fy+.32,1.9,wood).rotation.x=-.32; U.headlight(root,.75,fy+.18,2.1,false);
    for(const s of [-1,1]) U.shackle(root,s*.6,.6,2.45,.8);
    box(root,.36,.07,.04,-.42,deck-.08,zO+.08,darkMat).rotation.x=-1.25;
    // cubierta del motor: rejillas y tapas
    U.grille(root,0,deck-.03,-1.55,1.2,.7,6,mat); rbox(root,.9,.05,.45,0,deck-.08,-2.05,mat,.02);
    // pala de anclaje levantada atrás, con sus brazos y franjas de aviso
    const sp=new THREE.Group(); sp.position.set(0,fy+.05,zr-.05); sp.rotation.x=1.0; root.add(sp);
    for(const s of [-1,1]){ box(sp,.14,.16,1.5,s*.95,0,-.72,mat); cyl(sp,.13,.13,.3,s*.95,0,0,10,darkMat).rotation.z=Math.PI/2; }
    const bl=new THREE.Group(); bl.position.set(0,0,-1.45); bl.rotation.x=-.55; sp.add(bl);
    box(bl,2.2,1.05,.08,0,.5,0,mat); const st=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.95),new THREE.MeshLambertMaterial({map:stripes()})); st.position.set(0,.5,-.05); st.rotation.y=Math.PI; bl.add(st);
    for(let i=0;i<6;i++) box(bl,.06,1.0,.22,-1.0+i*.4,.5,.1,mat);
    for(let i=0;i<7;i++){ const tth=new THREE.Mesh(new THREE.ConeGeometry(.08,.22,4),steelM); tth.position.set(-.9+i*.3,1.12,.02); bl.add(tth); }
    box(bl,2.2,.12,.35,0,1.0,.15,mat);
    { const b=box(root,.12,.12,1.2,0,.62,zr-.45,steelM); b.rotation.x=.25; }
    // MG 34 en el compartimento (la "torre" que pide el juego)
    const tur=new THREE.Group(); tur.position.set(-.45,deck,.4); root.add(tur); cyl(tur,.03,.035,.45,0,.2,0,6,darkMat);
    const G=gunMount(t,tur,0,.45,.05,M.gl,M.gr,mat,{shield:false}); box(G.barrel||tur,.08,.1,.32,0,0,.1,darkMat);
    setGun(t,tur,G,M);
    U.finish(t,M,I,tur,G,deck,{gy:.45,drvZ:1.0,glL:1}); t.topH=deck+.75;
    try{ if(window.decalBT&&typeof crossTex==='function'){} }catch(e){} }
  // cajón de la DT y su cargador de plato: el caño de gunMount arranca 12 cm adelante del pivote y quedaba separado del poste
  function dtBody(G){ box(G.barrel,.07,.1,.3,0,0,.02,darkMat); cyl(G.barrel,.11,.11,.04,0,.07,.02,14,darkMat); }
  // T-34 tractor: el casco del T-34 (sovieticos44.js) sin torre, el aro tapado con una chapa y una DT en pivote
  function t34t(t,M,mat,root){ const tur=t.turret, deck=M.w2.deck, zr=-M.L/2, tz=.48;
    cyl(root,.88,.92,.08,0,deck+.04,tz,20,mat); cyl(root,.3,.32,.1,.35,deck+.12,tz-.15,14,mat); box(root,.08,.04,.4,.35,deck+.18,tz-.15,darkMat);
    tur.position.set(-.35,deck+.08,tz+.25); tur.rotation.set(0,0,0); cyl(tur,.04,.05,.5,0,.25,0,6,darkMat);
    const G=gunMount(t,tur,0,.5,.05,M.gl,M.gr,mat,{shield:false}); setGun(t,tur,G,M); dtBody(G);
    { const b=box(root,.12,.12,1.4,0,.62,zr-.75,steelM); b.rotation.x=.3; }
    for(const s of [-1,1]){ const v=box(root,.18,.18,2.6,s*1.05,deck+.12,-.8,wood); v.rotation.y=s*.03; }
    for(const s of [-1,1]){ const c=new THREE.Mesh(new THREE.TorusGeometry(.3,.025,4,14),cable); c.position.set(s*1.25,deck-.1,.6); c.rotation.y=Math.PI/2; c.scale.set(1,.5,1); root.add(c); }
    box(root,.9,.4,.5,.5,deck+.2,-1.2,wood2);
    t.topH=deck+.75; }
  // SU-100 de rescate con grúa (referencia: "Bergepanzer JPG71" de Jan P. Grüntjes en MakerWorld, versión imaginaria sobre el SU-100):
  // casco y casamata del SU-100 (sovieticos44.js) sin el cañón; pluma telescópica que pivota sobre la cubierta del motor y pasa por arriba
  // de la casamata hasta adelante de la trompa, cilindro hidráulico grande que sale de la tronera del cañón, gancho y pala topadora adelante
  function su100g(t,M,mat,root){ const deck=M.w2.deck, zf=M.L/2, top=2.2;
    // bocha de la tronera con la base del cilindro
    const by=1.92, bz=1.62;
    { const b=new THREE.Mesh(new THREE.SphereGeometry(.4,16,10,0,Math.PI*2,0,Math.PI/2),mat); b.rotation.x=Math.PI/2; b.scale.set(1,.85,.7); b.position.set(-.22,by,bz); root.add(b); }
    // pedestal de la pluma sobre la cubierta del motor
    const PZ=-1.75, PY=deck+.72, A=.4, BL=6.6, ca=Math.cos(A), sa=Math.sin(A);
    for(const s of [-1,1]){ const pl=box(root,.08,.8,1.1,s*.32,deck+.38,PZ,mat); rod(root,[s*.32,deck+.05,PZ+.9],[s*.32,PY-.05,PZ+.05],mat,1.6); rod(root,[s*.32,deck+.05,PZ-.7],[s*.32,PY-.05,PZ-.05],mat,1.4); }
    box(root,.8,.12,1.4,0,deck+.06,PZ,mat); cyl(root,.13,.13,.82,0,PY,PZ,12,darkMat).rotation.z=Math.PI/2;
    // pluma telescópica: tramo exterior y tramo interior más fino, con la cabeza de poleas en la punta
    const boom=new THREE.Group(); boom.position.set(0,PY,PZ); boom.rotation.x=-A; root.add(boom);
    const L1=4.0; rbox(boom,.38,.34,L1,0,0,L1/2,mat,.03); rbox(boom,.3,.26,BL-L1+.6,0,0,L1+(BL-L1+.6)/2-.6,mat,.025);
    for(const z of [.6,1.9,3.2]){ box(boom,.44,.08,.12,0,.18,z,mat); } box(boom,.46,.42,.22,0,0,L1-.05,mat);
    { const h=new THREE.Group(); h.position.set(0,0,BL); boom.add(h); box(h,.5,.5,.5,0,0,0,mat); for(const s of [-1,1]) box(h,.06,.62,.62,s*.27,0,0,mat); cyl(h,.2,.2,.62,0,0,.08,14,darkMat).rotation.z=Math.PI/2; }
    for(const s of [-1,1]) rod(boom,[s*.21,.12,.5],[s*.17,.08,BL-.3],darkMat,.7);                       // mangueras
    // cilindro hidráulico: de la tronera a la mitad del tramo exterior
    const d=2.75, ax=0, ay=PY+sa*d, az=PZ+ca*d;
    { const p0=new THREE.Vector3(-.12,by+.05,bz-.1), p1=new THREE.Vector3(ax,ay-.16,az), m=p0.clone().lerp(p1,.55);
      rod(root,[p0.x,p0.y,p0.z],[m.x,m.y,m.z],mat,8.5); rod(root,[m.x,m.y,m.z],[p1.x,p1.y,p1.z],steelM,4.2);
      const c=cyl(root,.24,.24,.18,p0.x,p0.y,p0.z,14,mat); c.lookAt(p1.x,p1.y,p1.z); c.rotateX(Math.PI/2);
      box(boom,.5,.14,.4,0,-.22,d,mat); cyl(boom,.08,.08,.56,0,-.25,d,8,darkMat).rotation.z=Math.PI/2; }
    // gancho que cuelga de la punta: dos tirantes, el aparejo y el gancho
    const tip=new THREE.Vector3(0,0,BL).applyEuler(boom.rotation).add(boom.position), hy=1.9;
    for(const s of [-1,1]) rod(root,[s*.12,tip.y-.15,tip.z],[s*.12,hy+.55,tip.z],steelM,.9);
    { const blk=rbox(root,.32,.45,.3,0,hy+.32,tip.z,darkMat,.05); const r=new THREE.Mesh(new THREE.TorusGeometry(.22,.06,6,16),steelM); r.position.set(0,hy+.32,tip.z+.16); root.add(r);
      const hk=new THREE.Mesh(new THREE.TorusGeometry(.16,.055,6,14,Math.PI*1.5),steelM); hk.position.set(0,hy-.05,tip.z); hk.rotation.set(0,Math.PI/2,Math.PI*.75); root.add(hk); cyl(root,.05,.05,.25,0,hy+.08,tip.z,6,steelM); }
    // pala topadora adelante con sus brazos y cilindros
    const PZb=zf+.38;
    { const g=new THREE.CylinderGeometry(.62,.62,3.1,18,1,true,-Math.PI*.42,Math.PI*.62); const bl=new THREE.Mesh(g,mat); bl.rotation.z=Math.PI/2; bl.position.set(0,.76,PZb-.42); bl.material.side=THREE.DoubleSide; root.add(bl); bl.castShadow=true;
      for(const s of [-1,1]){ box(root,.1,.62,.22,s*1.5,.52,PZb-.2,mat); rod(root,[s*1.2,.42,PZb-.25],[s*1.25,.62,zf-1.4],mat,3.2); rod(root,[s*.75,.86,PZb-.32],[s*.7,1.22,zf-.55],steelM,1.6); } }
    // DT del jefe en la cúpula (x = -(st-.35), donde va la cúpula en sovieticos44.js)
    const tur=t.turret; tur.position.set(-.67,top+.3,.25); tur.rotation.set(0,0,0); cyl(tur,.035,.045,.4,0,.18,0,6,darkMat);
    const G=gunMount(t,tur,0,.4,.05,M.gl,M.gr,mat,{shield:false}); setGun(t,tur,G,M); dtBody(G);
    t.topH=tip.y+.3; }
  // M31: casco del M3 Lee, torre de mentira con la pluma que gira, cabrestante atrás
  function m31(t,M,mat,root,lkL,lkR){ const U=window.U44, I=M.w2, L=M.L, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.1, hb=.86, fy=1.05, sw=1.32;
    U.vvss(root,lkL,lkR,mat,tx,tw,hb);
    profMesh(root,[[2.25,fy],[zr+.1,fy],[zr,fy-.1],[zr,.48],[zr+.3,.4],[1.9,.4],[2.45,.62],[2.55,.85]],hb*2,0,mat);
    { const h=new THREE.Mesh(U.half(.45,2.3),mat); h.position.set(0,.78,2.28); h.castShadow=true; root.add(h); for(const dx of [-.55,.55]) box(root,.04,.62,.5,dx,.78,2.35,darkMat); }   // trompa de la transmisión
    const ring=(z,hw,y0,y1)=>[[-hw,y0,z],[hw,y0,z],[hw,y1,z],[-hw,y1,z]];
    const hull=window.fixWindingBT(window.loftBT(root,[ring(2.42,1.12,1.0,1.2),ring(1.62,sw,fy-.02,deck),ring(zr+.2,sw,fy-.02,deck),ring(zr+.02,sw,fy-.02,deck-.25)],mat,true)); hull.userData.hullSide=1;
    // remaches: hileras sobre los costados y el frente (una sola malla)
    { const sp=new THREE.SphereGeometry(.024,5,3).toNonIndexed(), P=[], N=[], base=sp.attributes.position.array, nb=sp.attributes.normal.array, add=(x,y,z)=>{ for(let i=0;i<base.length;i+=3){ P.push(base[i]+x,base[i+1]+y,base[i+2]+z); N.push(nb[i],nb[i+1],nb[i+2]); } };
      for(const s2 of [-1,1]) for(const y of [fy+.06,deck-.08,(fy+deck)/2]) for(let z=zr+.25;z<1.55;z+=.32) add(s2*(sw+.012),y,z);
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));
      const m=new THREE.Mesh(g,mat); m.userData.stand=1; root.add(m); }
    // sponsón del 75 mm (de mentira) a la derecha y la ranura del conductor
    { const sp=rbox(root,.95,.75,1.1,.78,deck-.5,1.42,mat,.12); sp.rotation.y=.05; const g=cyl(root,.09,.1,1.15,.78,deck-.52,2.2,10,mat); g.rotation.x=Math.PI/2; cyl(root,.16,.16,.3,.78,deck-.52,1.95,12,mat).rotation.x=Math.PI/2; }
    box(root,.5,.12,.06,-.35,deck-.35,1.64,darkMat); box(root,.7,.06,.5,-.35,deck+.02,1.25,mat);
    for(const sx of [-1,1]){ U.headlight(root,sx*.95,1.08,2.35); U.shackle(root,sx*.65,.62,2.62,.8); }
    // cubierta del motor, cabrestante, escaleras de madera y barra de remolque
    U.grille(root,0,deck+.02,-1.9,1.6,1.1,7,mat);
    { const w=cyl(root,.28,.28,1.5,0,deck+.32,-2.35,14,steelM); w.rotation.z=Math.PI/2; for(const s of [-1,1]){ box(root,.08,.55,.6,s*.8,deck+.28,-2.35,mat); } }
    for(const s of [-1,1]){ for(const r of [0,1]) box(root,.06,.06,2.6,s*(1.0+r*.28),deck+.3,-1.15,wood); for(let i=0;i<8;i++) box(root,.34,.05,.05,s*1.14,deck+.3,-2.3+i*.33,wood2); for(const z of [-.1,-1.2,-2.3]) box(root,.3,.3,.06,s*1.14,deck+.15,z,wood); }
    { const b=box(root,.12,.12,1.6,0,.72,zr-.7,steelM); b.rotation.x=.3; }
    // torre de mentira (37 mm de mentira) con la pluma de 10 t que gira con ella
    const tur=new THREE.Group(); tur.position.set(-.2,deck,M.tz); root.add(tur);
    const shell=U.turShape(tur,{hw:.85,hl:.92,th:.62,e:.9,front:.06,taper:.88},mat);
    U.cupola(tur,.25,.62,-.2,mat,4,.24); U.hatch(tur,-.3,.62,-.15,.4,.4,mat,true);
    const G=gunMount(t,tur,0,.32,.86,M.gl,M.gr,mat,{shield:false});
    const boom=new THREE.Group(); boom.position.set(0,.66,-.55); boom.rotation.x=.2; tur.add(boom);   // pluma reticulada hacia atrás y arriba
    const BL=4.7; for(const s of [-1,1]){ const r=box(boom,.08,.1,BL,0,0,-BL/2,steelM); r.position.x=s*.24; r.rotation.y=s*.035; }
    for(let i=0;i<10;i++){ const z0=-i*BL/10, z1=-(i+1)*BL/10, w0=.24-i*.012, w1=.24-(i+1)*.012; rod(boom,[-w0,0,z0],[w1,0,z1],steelM,.9); rod(boom,[w0,0,z0],[-w1,0,z1],steelM,.9); box(boom,2*w1,.04,.04,0,0,z1,steelM); }
    cyl(boom,.14,.14,.12,0,.02,-BL,12,darkMat).rotation.z=Math.PI/2;
    { const tip=new THREE.Vector3(0,0,-BL).applyEuler(boom.rotation).add(boom.position); const hc=cyl(tur,.012,.012,tip.y-.4,tip.x,tip.y/2+.25,tip.z,4,cable); box(tur,.2,.25,.15,tip.x,.4,tip.z,darkMat);
      const mid=new THREE.Vector3(0,0,-BL*.55).applyEuler(boom.rotation).add(boom.position);
      for(const s of [-1,1]) rod(tur,[s*.6,.1,-.7],[s*.2,mid.y,mid.z],steelM,1.1); }                                    // patas del caballete
    setGun(t,tur,G,M);
    U.finish(t,M,I,tur,G,deck,{gy:.32,cup:1,drvZ:1.3,glL:1}); t.topH=deck+.62+2.2;
    try{ if(window.decalBT){ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'); x.fillStyle='#e8e4d8'; x.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?24:60; x.lineTo(64+Math.cos(a)*r,66+Math.sin(a)*r); } x.closePath(); x.fill();
        const tx2=new THREE.CanvasTexture(c); root.updateMatrixWorld(true);
        for(const s of [-1,1]) window.decalBT(root,[hull],tx2,new THREE.Vector3(s*sw,(fy+deck)/2,-.4),new THREE.Vector3(s,0,0),new THREE.Vector3(0,1,0),.6,.6); } }catch(e){} }
  const _b=buildW2;
  buildW2=function(t,M,mat,root,lkL,lkR){ const r=M&&M.w2&&M.w2.ref;
    if(r==='berge'||r==='t34t'){ const base=r==='berge'?{tz:-.25,tw:2.3,th:.82,tl:2.75,gl:5.25,gr:.048}:{tz:.48,tw:1.82,th:.72,tl:2.2,gl:3.15,gr:.042},   // medidas de los modelos viejos (el Panther y el T-34 nuevos están en tanda7.js)
      M2=Object.assign({},M,{tw:base.tw,th:base.th,tl:base.tl,gl:base.gl,gr:base.gr,tz:base.tz,w2:Object.assign({},M.w2,{ref:r==='berge'?'pan':'t34'})});
      const out=_b.call(this,t,M2,mat,root,lkL,lkR); try{ strip(t); (r==='berge'?berge:t34t)(t,M,mat,root); }catch(e){ console.warn('rescate:',e); } return out; }
    if(r==='su100g'){ const M2=Object.assign({},M,{gl:4.6,gr:.056,w2:Object.assign({},M.w2,{ref:'su100'})});
      const out=_b.call(this,t,M2,mat,root,lkL,lkR); try{ strip(t); su100g(t,M,mat,root); }catch(e){ console.warn('rescate:',e); } return out; }
    if(r==='m31') return m31(t,M,mat,root,lkL,lkR);
    if(r==='berge38'&&window.U44&&window.A44) return berge38(t,M,mat,root,lkL,lkR);
    return _b.apply(this,arguments); };
  if(typeof piezasAireSkip!=='undefined') piezasAireSkip.push('berge_de','t34t_ru','su100g_ru','m31_us','m88_us','bpz2_de','vt55_ru');

  /* ================= taller de campaña de cada base ================= */
  // dónde deja el tanque el vehículo de rescate: el pórtico del galpón (bases-militares.js) de la base del bando más cercana; si no hay, la base
  function shopOf(team,near){ const BL=typeof basesList==='function'?basesList():[]; let best=null,bd=1e9;
    for(const b of BL){ if(b.B.team!==team||!b.obj||!b.obj.taller||b.obj.taller.dead) continue; const c=Math.cos(b.B.a), s=Math.sin(b.B.a), x=b.B.x+14*c-13*s, z=b.B.z-14*s-13*c, d=near?Math.hypot(x-near.x,z-near.z):0;
      if(d<bd){ bd=d; best={x,z,h:b.B.a+Math.PI,b}; } }
    if(best) return best;
    if(BL.some(b=>b.B.team===team&&b.obj&&b.obj.taller)) return null;                                  // tiene taller pero está destruido
    const S=W.sp&&W.sp[team]; if(!S||!S.length) return null; let sp=S[0]; if(near) for(const q of S) if(Math.hypot(q.x-near.x,q.z-near.z)<Math.hypot(sp.x-near.x,sp.z-near.z)) sp=q;
    return {x:sp.x,z:sp.z,h:0,b:null}; }
  const noShop=team=>!shopOf(team,null);

  /* ================= estado grave y pedido de rescate ================= */
  const rvs=[], shops=[];
  const myRV=t=>rvs.find(r=>r.rescue&&r.rescue.tgt===t&&!r.dead);
  function canGrave(t){ return ERA_OK()&&!(window.FFA&&FFA.on)&&!t.dead&&!t.T.support&&!t.T.static&&!isRemote(t)&&!t.net&&!(tut&&!tut.resc&&!tut.prb); }
  function rescue(t,quiet){ if(!t||t.dead||!t.grave||t.shop) return false;
    if(myRV(t)){ if(!quiet) tell(t,'El vehículo de rescate ya viene en camino','var(--paper)'); return false; }
    if(net.guest){ tell(t,'En la sala de otro jugador solo podés cambiar de tanque (J)','var(--paper)'); return false; }
    const S=shopOf(t.team,t.pos); if(!S){ if(!quiet) tell(t,'El taller de tu base fue destruido: no hay rescate. Cambiá de tanque (J)','var(--enemy)'); return false; }
    if(rvs.filter(r=>!r.dead&&r.team===t.team).length>=MAX_RV){ if(!quiet) tell(t,'Todos los vehículos de rescate están ocupados: probá en unos segundos','var(--paper)'); return false; }
    const key=RV_OF(t.team); if(!VEH[key]) return false;
    const c=newCrew(`${VEH[key].label} (${NATIONS[teamNation(t.team)].label})`,t.team,teamNation(t.team),false); c.lineup=[key]; c.gun=true;
    let s0={x:S.x,z:S.z}; for(const q of (W.sp[t.team]||[])) if(Math.hypot(q.x-S.x,q.z-S.z)<Math.hypot(s0.x-S.x,s0.z-S.z)+60) { s0=q; break; }   // sale por el frente abierto de la base (adentro se trababa con los muros)
    const p=findSpawnPos({x:s0.x,z:s0.z}), rv=makeTank(c,key,p.x,p.z,Math.atan2(t.pos.x-p.x,t.pos.z-p.z)); rv.immuneT=0; { const L=nivR(t.team), d=L>=5?2:L>=3?1.5:1; rv.humo=L>=4; if(d>1){ rv.vitK=(rv.vitK||1)/d; rv.mod.engine=rv.mod.trans=100*d; } } c.uses[key]=1; c.spawns=1; c.tank=rv; c.respawnT=1e9; crews.push(c);
    rv.rescue={tgt:t,phase:'go',shop:S,t0:now,hookT:0}; rv.goal=null; rv.path=null; rvs.push(rv); t.rescT=now;
    feed(`${t.name}: sale un ${VEH[key].label} a rescatarlo`,t.team===0?'var(--ally)':'var(--enemy)');
    if(t.isPlayer){ banner('Rescate pedido',`Un ${VEH[key].label} sale de tu base · ${Math.round(t.pos.distanceTo(rv.pos))} m`,2.5); radio('¡Mándenme el rescate!',2); }
    return true; }
  // cambiar de tanque: el que está roto queda en el taller y vuelve a estar disponible a los 90 s (se devuelve la salida)
  const back=[];
  function swapTank(){ const t=player, c=playerCrew; if(!t||t.dead||!c||state!=='play') return false;
    if(!t.grave&&!t.shop){ tell(t,'Solo podés mandar al taller un tanque con el motor destruido','var(--paper)'); return false; }
    if(net.guest){ tell(t,'En la sala de otro jugador no se puede (todavía)','var(--paper)'); return false; }
    const rv=myRV(t); if(rv) rv.rescue.tgt=null;
    endShop(t,false); t.dead=true; t.swapped=true; removeTank(t); c.tank=null; back.push({c,key:t.key,t:now+BACK_T});
    feed(`${t.name} mandó su ${t.T.label} al taller`,'var(--ally)'); banner('Tanque al taller',`Vuelve a estar disponible en ${BACK_T} s · elegí otro`,2.5);
    openDeploy(); return true; }
  window.rescate={rescue:t=>rescue(t||player),swap:swapTank,cual:RV_OF};

  /* ---- conducción del vehículo de rescate: va al tanque, lo engancha y lo remolca al taller ---- */
  function routeTo(rv,x,z){ if(nodes){ try{ rv.path=astar(nearestNode(rv.pos.x,rv.pos.z),nearestNode(x,z)).map(n=>n.p.clone()); rv.path.push(new THREE.Vector3(x,0,z)); rv.goal=rv.path[rv.path.length-1]; return; }catch(e){} }
    rv.path=null; rv.goal=new THREE.Vector3(x,0,z); }
  function steer(rv,dt,k){ let wp=rv.goal; if(!wp) return [0,0];
    if(rv.path&&rv.path.length){ wp=rv.path[0]; if(Math.hypot(wp.x-rv.pos.x,wp.z-rv.pos.z)<6&&rv.path.length>1){ rv.path.shift(); wp=rv.path[0]; } }
    const diff=wrap(Math.atan2(wp.x-rv.pos.x,wp.z-rv.pos.z)-rv.heading); let th=(Math.abs(diff)<.5?1:Math.abs(diff)<1.1?.45:.15)*k, st=clamp(diff*2.5,-1,1);
    if(rv.revT>0){ rv.revT-=dt; return [-1,rv.revSteer||1]; }
    if(th>.4&&rv.moved<1){ rv.stuckT=(rv.stuckT||0)+dt; if(rv.stuckT>1.6){ rv.stuckT=0; rv.revT=1.5; rv.revSteer=Math.random()<.5?-1:1; } } else rv.stuckT=0;
    return [th,st]; }
  function hitchPos(rv){ const L=rv.T.m.L/2+.4; return {x:rv.pos.x-Math.sin(rv.heading)*L,z:rv.pos.z-Math.cos(rv.heading)*L}; }
  function rvAI(rv,dt){ const R=rv.rescue, t=R.tgt;
    if(!t||t.dead||!tanks.includes(t)){ if(R.phase!=='leave'){ R.phase='leave'; R.t0=now; const S=R.shop; routeTo(rv,S.x,S.z); if(t&&t.towed===rv) t.towed=null; R.tgt=null; } }
    if(R.phase==='go'){ const d=Math.hypot(t.pos.x-rv.pos.x,t.pos.z-rv.pos.z), need=(rv.T.m.L+t.T.m.L)/2+3;
      if(!rv.goal||now-(R.rt||0)>6){ R.rt=now; routeTo(rv,t.pos.x,t.pos.z); }
      if(d<need+1.5){ R.phase='hook'; R.hookT=0; drive(rv,0,0,dt); if(rv.humo) tapaHumo(rv,t); if(t.isPlayer) banner('Enganchando…','El rescate llegó: en unos segundos te remolca al taller',2.5); return; }
      const [th,st]=steer(rv,dt,1); drive(rv,th,st,dt);
      if(now-R.t0>150){ R.phase='leave'; R.tgt=null; if(t.isPlayer) tell(t,'El rescate no pudo llegar: pedí otro (H) o cambiá de tanque (J)','var(--enemy)'); }
      return; }
    if(R.phase==='hook'){ R.hookT+=dt; drive(rv,0,0,dt);
      const want=Math.atan2(rv.pos.x-t.pos.x,rv.pos.z-t.pos.z), diff=wrap(want-rv.heading); if(Math.abs(diff)>.3) drive(rv,0,clamp(diff*2,-1,1),dt);   // se acomoda de cola al tanque
      if(R.hookT>4){ R.phase='tow'; t.towed=rv; R.cable=towCable(rv,t); routeTo(rv,R.shop.x,R.shop.z); feed(`${t.name} va remolcado al taller`,t.team===0?'var(--ally)':'var(--enemy)'); }
      return; }
    if(R.phase==='tow'){ if(!rv.goal||now-(R.rt||0)>8){ R.rt=now; routeTo(rv,R.shop.x,R.shop.z); }
      const [th,st]=steer(rv,dt,.62); drive(rv,th,st,dt); tow(rv,t,dt);
      if(Math.hypot(R.shop.x-rv.pos.x,R.shop.z-rv.pos.z)<9||(R.shop.b&&Math.hypot(R.shop.x-t.pos.x,R.shop.z-t.pos.z)<5)){
        if(R.shop.b&&R.shop.b.obj.taller.dead){ unhook(rv,t); t.grave=true; if(t.isPlayer) tell(t,'El taller fue destruido mientras llegabas: cambiá de tanque (J)','var(--enemy)'); R.phase='leave'; R.tgt=null; return; }
        unhook(rv,t); startShop(t,R.shop); R.phase='leave'; R.t0=now; R.tgt=null; const c=Math.cos(rv.heading), s=Math.sin(rv.heading); routeTo(rv,rv.pos.x+s*25-c*15,rv.pos.z+c*25+s*15); }
      return; }
    if(R.phase==='leave'){ const [th,st]=steer(rv,dt,.8); drive(rv,th,st,dt); if(now-R.t0>12||!rv.goal){ rmRV(rv); } } }
  function rmRV(rv){ const i=rvs.indexOf(rv); if(i>=0) rvs.splice(i,1); if(rv.rescue&&rv.rescue.cable){ scene.remove(rv.rescue.cable); rv.rescue.cable=null; } if(rv.crew) rv.crew.out=true; if(!rv.dead) removeTank(rv); }
  // el tanque remolcado sigue al enganche como un acoplado
  function tow(rv,t,dt){ const h=hitchPos(rv), gap=t.T.m.L/2+2.2; let dx=h.x-t.pos.x, dz=h.z-t.pos.z; const d=Math.hypot(dx,dz)||1; dx/=d; dz/=d;
    t.pos.x=h.x-dx*gap; t.pos.z=h.z-dz*gap; t.heading=Math.atan2(dx,dz); t.speed=rv.speed; t.repairT=0;
    const C=rv.rescue.cable; if(C){ const a=new THREE.Vector3(h.x,heightAt(h.x,h.z)+.8,h.z), fr=t.T.m.L/2, b=new THREE.Vector3(t.pos.x+dx*fr,heightAt(t.pos.x+dx*fr,t.pos.z+dz*fr)+.8,t.pos.z+dz*fr);
      C.position.copy(a).add(b).multiplyScalar(.5); C.scale.set(1,a.distanceTo(b),1); C.lookAt(b); C.rotateX(Math.PI/2); } }
  function towCable(){ const m=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1,6),steelM); scene.add(m); return m; }
  function unhook(rv,t){ if(t.towed===rv) t.towed=null; t.speed=0; if(rv.rescue.cable){ scene.remove(rv.rescue.cable); rv.rescue.cable=null; } }

  /* ---- taller: pórtico, motor colgando y dos mecánicos ---- */
  const engM=new THREE.MeshLambertMaterial({color:0x3a3c36});
  function startShop(t,S){ const tt=tallerT(t); t.shop={T:tt,max:tt,S}; t.speed=0;
    if(S.b){ placeAt0(t,S.x,S.z,S.h); }
    const g=new THREE.Group(); g.position.set(t.pos.x,heightAt(t.pos.x,t.pos.z),t.pos.z); g.rotation.y=t.heading; scene.add(g);
    const zE=-t.T.m.L*.28, eng=new THREE.Group(); eng.position.set(0,t.hTop+.9||2.6,zE); g.add(eng); box(eng,1.0,.65,.9,0,0,0,engM); box(eng,.8,.25,.6,0,.42,0,engM); for(const s of [-1,1]) cyl(eng,.08,.08,.6,s*.35,.3,.2,6,engM);
    cyl(g,.015,.015,1.4,0,(t.hTop||2)+2.0,zE,4,cable);
    const men=[]; for(const [x,z,ry] of [[t.T.m.W/2+.6,zE,-Math.PI/2],[-.4,-t.T.m.L/2-.8,0]]){ try{ const P=personMesh({kind:'crew',team:t.team,nat:t.crew&&t.crew.nation}); P.g.position.set(x,0,z); P.g.rotation.y=ry; g.add(P.g); men.push(P); }catch(e){} }
    t.shop.g=g; t.shop.eng=eng; t.shop.men=men; shops.push(t);
    feed(`${t.name} entró al taller de campaña`,t.team===0?'var(--ally)':'var(--enemy)');
    if(t.isPlayer){ banner('Taller de campaña',`Cambian el motor: ${tt} s · J para cambiar de tanque`,3); radio('¡Llegamos al taller!',2); } }
  function placeAt0(t,x,z,h){ const p=findSpawnPos({x,z}); t.pos.x=p.x; t.pos.z=p.z; t.heading=h; }
  function endShop(t,ok){ const S=t.shop; if(!S) return; t.shop=null; if(S.g) scene.remove(S.g); const i=shops.indexOf(t); if(i>=0) shops.splice(i,1);
    if(!ok) return;
    t.grave=false; t.engT=0; t.trackT=0; t.fireT=0; t.repairT=0; t.trkHP=[100,100]; t.mod={engine:100,breech:100,trans:100,barrel:100}; setBarrelLook(t);
    t.crewM.forEach(m=>{ m.alive=true; m.hp=100; }); t.hp=t.T.hp; if(t.ammoCount&&t.ammoMax){ t.ammoCount=t.ammoMax.slice(); t.mgBelt=250; t.mgBelts=Math.max(t.mgBelts||0,3); }
    try{ if(typeof setBarrelLook==='function') setBarrelLook(t); }catch(e){}
    feed(`${t.name} salió del taller como nuevo`,t.team===0?'var(--ally)':'var(--enemy)');
    if(t.isPlayer){ banner('¡Tanque como nuevo!','Motor nuevo, tripulación completa y munición repuesta',2.5); radio('¡Tripulación lista! ¡Adelante!',2); if(tut&&tut.resc) tut.rescDone=true; updateHud(); } }
  function shopTick(t,dt){ const S=t.shop; S.T-=dt; t.speed=0; const a=now*6;
    for(const [i,P] of S.men.entries()){ const p=P.parts; if(!p) continue; p.armR.rotation.x=-1.8+Math.sin(a+i)*.5; p.armL.rotation.x=-1.5+Math.cos(a*.8+i)*.3; }
    if(S.eng){ const u=S.T/S.max; S.eng.position.y=(t.hTop||2)+(u>.5?.2+(1-u)*2:2.2-(1-u)*1.6); }        // el motor viejo sube y baja el nuevo
    if(S.S.b&&S.S.b.obj.taller.dead){ endShop(t,false); if(t.isPlayer) tell(t,'¡Destruyeron el taller! El tanque quedó sin arreglar: cambiá de tanque (J)','var(--enemy)'); return; }
    if(S.T<=0) endShop(t,true); }

  /* ---- cada tanque, cada cuadro ---- */
  const _um=updateModules;
  updateModules=function(t,dt){ const r=_um.apply(this,arguments);
    if(t.dead) return r;
    if(!t.grave&&t.mod.engine<=0&&canGrave(t)){ t.grave=true; t.repairT=0;
      if(t.isPlayer){ banner('¡Motor destruido!','No se arregla acá: H pedí rescate · J cambiá de tanque',3.5); radio('¡Nos rompieron el motor!',2); } }
    if(t.grave){ t.engT=1e9; if(t.mod.engine>0) t.mod.engine=0;
      if(!t.isPlayer&&!t.crew.peer&&!t.shop&&!myRV(t)&&now-(t.rescT||0)>12&&now-(t.graveT||(t.graveT=now))>3) rescue(t,true); }
    if(t.shop) shopTick(t,dt);
    return r; };
  // con el motor destruido la reparación de la tripulación no sirve
  const _sr=startRepair;
  startRepair=function(t){ if(t&&t.grave&&!t.dead&&!(t.repairT>0)){ tell(t,t.shop?'En el taller ya te están arreglando':t.towed?'Te están remolcando al taller':'Motor destruido: no se arregla acá. H = pedir rescate · J = cambiar de tanque','var(--enemy)'); return; } return _sr.apply(this,arguments); };
  // el vehículo de rescate no pelea: va, engancha y remolca
  const _ai=updateAI;
  updateAI=function(t,dt){ if(t.rescue) return rvAI(t,dt); if(t.towed||t.shop) return; return _ai.apply(this,arguments); };
  // el tanque que vuelve del taller y los vehículos destruidos
  const _de=destroy;
  destroy=function(t){ const R=t&&t.rescue, tg=R&&R.tgt; const r=_de.apply(this,arguments);
    if(R){ if(R.cable){ scene.remove(R.cable); R.cable=null; } if(tg&&tg.towed===t){ tg.towed=null; tg.speed=0; } if(tg&&tg.isPlayer) tell(tg,'¡Destruyeron el vehículo de rescate! Pedí otro (H) o cambiá de tanque (J)','var(--enemy)'); const i=rvs.indexOf(t); if(i>=0) rvs.splice(i,1); }
    if(t&&t.shop) endShop(t,false); return r; };

  // reloj de los tanques en el taller (cambio de tanque) y limpieza
  let bT=0;
  const _fr=frame;
  frame=function(){ const r=_fr.apply(this,arguments);
    if(back.length&&(bT+=.016)>1){ bT=0; for(let i=back.length-1;i>=0;i--){ const B=back[i]; if(now<B.t) continue; back.splice(i,1); if(B.c.uses[B.key]>0) B.c.uses[B.key]--;
        if(B.c===playerCrew){ feed(`Tu ${VEH[B.key].label} salió del taller: ya lo podés usar`,'var(--ally)'); if(state==='deploy') try{ renderDeploy(); }catch(e){} } } }
    try{ ui(); if(state==='deploy') deployNote(); }catch(e){}
    return r; };
  const _cb=clearBattle;
  clearBattle=function(){ rvs.slice().forEach(rv=>{ if(rv.rescue&&rv.rescue.cable) scene.remove(rv.rescue.cable); }); rvs.length=0; shops.slice().forEach(t=>{ if(t.shop&&t.shop.g) scene.remove(t.shop.g); }); shops.length=0; back.length=0;
    return _cb.apply(this,arguments); };
  // en el despliegue: cuánto le falta al tanque que está en el taller (despliegue.js reemplaza renderDeploy después: se agrega acá)
  function deployNote(){ const p=$('panel'); if(!p) return; let d=p.querySelector('.tallerN'); const L=back.filter(B=>B.c===playerCrew);
    if(!L.length){ if(d) d.remove(); return; } if(!d){ d=document.createElement('div'); d.className='tallerN'; p.prepend(d); }
    const tx=' En el taller: '+L.map(B=>`${VEH[B.key].label} (${Math.max(0,Math.ceil(B.t-now))} s)`).join(' · '); if(d.textContent!==tx) d.textContent=tx; }

  /* ---- teclas y botones (H rescate, J cambiar de tanque) ---- */
  if(!DEF_BINDS.rescue){ DEF_BINDS.rescue='KeyH'; DEF_BINDS.swapTank='KeyJ'; ACTIONS.push(['rescue','Pedir rescate (motor destruido)','KeyH'],['swapTank','Mandar el tanque al taller y cambiar','KeyJ']); }
  if(!binds.rescue) binds.rescue='KeyH'; if(!binds.swapTank) binds.swapTank='KeyJ';
  document.addEventListener('keydown',e=>{ if(state!=='play'||!player||player.dead||e.repeat) return; const a=document.activeElement; if(a&&/input|textarea|select/i.test(a.tagName)) return;
    if(e.code===binds.rescue&&player.grave){ e.preventDefault(); rescue(player); } else if(e.code===binds.swapTank&&(player.grave||player.shop)){ e.preventDefault(); swapTank(); } });
  const st=document.createElement('style'); st.textContent=`
    #rescBox{position:fixed;left:50%;top:118px;transform:translateX(-50%);z-index:9;display:none;flex-direction:column;align-items:center;gap:6px;pointer-events:auto;
      background:rgba(18,20,24,.88);border:2px solid #e4573c;border-radius:12px;padding:10px 16px;color:#fff;font:700 17px 'Saira Condensed',TWIco,system-ui,sans-serif;text-align:center}
    #rescBox b{color:#ffb39f;font-size:20px} #rescBox .r{display:flex;gap:8px} #rescBox button{font:700 16px 'Saira Condensed',TWIco,system-ui,sans-serif;padding:6px 12px;border-radius:8px;border:1px solid #ffd24a;background:#2a2518;color:#ffd24a;cursor:pointer}
    #rescBox button:hover{background:#ffd24a;color:#111} #rescBox .bar{width:240px;height:8px;border-radius:4px;background:#333;overflow:hidden} #rescBox .bar i{display:block;height:100%;background:#8fd16a}
    body.movil #rescBox{bottom:auto;top:62px;zoom:.7} .tallerN{background:rgba(40,36,24,.9);border:1px solid #ffd24a;color:#ffd24a;border-radius:8px;padding:4px 10px;margin:4px auto;font:700 15px 'Saira Condensed',TWIco,system-ui,sans-serif;width:max-content}`;
  document.head.appendChild(st);
  const box2=document.createElement('div'); box2.id='rescBox'; document.body.appendChild(box2);
  let sig='';
  function ui(){ const t=player, show=state==='play'&&t&&!t.dead&&(t.grave||t.shop); if(!show){ if(box2.style.display!=='none'){ box2.style.display='none'; sig=''; } return; }
    const rv=myRV(t), K=c=>keyName(binds[c]); let h, s;
    if(t.shop){ s='shop'+Math.ceil(t.shop.T); h=`<b> Taller de campaña</b><div>Cambiando el motor: ${Math.ceil(t.shop.T)} s</div><div class="bar"><i style="width:${(100*(1-t.shop.T/t.shop.max)).toFixed(0)}%"></i></div><div class="r"><button data-a="swap"> Cambiar de tanque (${K('swapTank')})</button></div>`; }
    else if(t.towed){ const d=Math.round(Math.hypot(rv.rescue.shop.x-t.pos.x,rv.rescue.shop.z-t.pos.z)); s='tow'+Math.round(d/10); h=`<b> Remolcado al taller</b><div>Faltan ${d} m · la torre sigue tirando</div><div class="r"><button data-a="swap"> Cambiar de tanque (${K('swapTank')})</button></div>`; }
    else if(rv){ const d=Math.round(rv.pos.distanceTo(t.pos)); s='rv'+Math.round(d/10)+rv.rescue.phase; h=`<b> ${rv.rescue.phase==='hook'?'Enganchando…':'Rescate en camino'}</b><div>${rv.T.label} · a ${d} m</div><div class="r"><button data-a="swap"> Cambiar de tanque (${K('swapTank')})</button></div>`; }
    else { const ns=noShop(t.team); s='g'+ns; h=`<b> Motor destruido</b><div>${ns?'El taller de tu base fue destruido: no hay rescate.':'No se arregla en el campo. Elegí una opción:'}</div>${ns?'':`<div style="max-width:460px;text-align:center;font-size:14px;opacity:.9"> <b style="font-size:14px;color:#ffd24a">Rescate</b>: sale un vehículo de tu base, te engancha y te remolca al taller; ahí cambian el motor (${tallerT(t)} s) y volvés como nuevo sin gastar salida. La torre sigue tirando mientras te llevan.<br> <b style="font-size:14px;color:#ffd24a">Cambiar de tanque</b>: elegís otro ya; este vuelve a estar disponible en ${BACK_T} s.</div>`}<div class="r">${ns?'':`<button data-a="resc"> Pedir rescate (${K('rescue')})</button>`}<button data-a="swap"> Cambiar de tanque (${K('swapTank')})</button></div>`; }
    if(s!==sig){ sig=s; box2.innerHTML=h; box2.querySelectorAll('button').forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); if(b.dataset.a==='resc') rescue(player); else swapTank(); }); }
    box2.style.display='flex'; }
  window.rescateInfo=()=>({vehiculos:rvs.map(r=>({k:r.key,fase:r.rescue.phase,a:r.rescue.tgt&&r.rescue.tgt.name})),taller:shops.map(t=>({n:t.name,s:Math.ceil(t.shop.T)})),graves:tanks.filter(t=>t.grave).map(t=>t.name)});
  window.rescateGrave=t=>{ t=t||player; if(!t) return; t.mod.engine=0; t.engT=20; };     // para probar: rompe el motor
})();
