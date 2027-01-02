// Personas más reales (pedido de Sebastián con soldados, hombres, mujeres y chicos de Sketchfab como referencia; hecho por código).
// Reemplaza personMesh (11-personas.js) con las mismas articulaciones (hip → torso/cabeza/piernas/brazos, mismas alturas),
// así las animaciones, la muerte y los vehículos siguen andando igual. Cambia:
//  · Cuerpo: torso con pecho, cintura y hombros (perfil torneado), piernas con muslo, rodilla y pantorrilla, brazos con
//    bíceps y antebrazo, manos con pulgar; cada miembro en dos tramos para poder pintar mangas arremangadas, pantalones
//    cortos, medias y botas.
//  · Soldados por nación y época (`KIT`): Alemania (guerrera de 4 bolsillos, tirantes en Y, cartucheras de 3, tubo de la
//    máscara antigás, morral, granada de palo), URSS (gimnastiorka, capote enrollado en bandolera = skatka, mochila de
//    bolsa, a veces gorro pilotka), EE. UU. (chaqueta M41, cinto de cartuchos, mochila larga), Reino Unido (battledress
//    corta, cartucheras grandes del pecho del equipo 37, mochila chica, polainas cortas), Francia (capote largo con los
//    faldones prendidos atrás), Italia (solapas, cartucheras de cuero), Japón (cuello alto, cubrenuca), China (granadas de
//    palo en el cinto), 1ª Guerra (equipo 1908 británico, capote azul horizonte francés). Tripulantes: boina negra
//    británica, gorro y chaqueta negra alemanes, casco acolchado del resto.
//  · Civiles de época (épocas 1–4): traje con saco, camisa y corbata; obrero con chaleco o tiradores y mangas
//    arremangadas; campesino con mameluco; sombreros (fedora, gorra, boina, de paja en lugares cálidos), bigotes, sobretodo
//    en el frío. Mujeres con pollera larga, blusa, delantal, pañuelo, rodete o sombrerito, medias. Chicos (refugiados):
//    pantalón corto con medias tres cuartos o vestido con trenzas. Época 5: ropa moderna (remera, jean, zapatillas).
// Todo se hornea en las 6 mallas de siempre (bakePart): no suma llamadas de dibujo (antes el sobretodo, la pollera y la
// mochila iban sueltos y sumaban).
(function(){
  const lathe=(pts,seg=10)=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg);
  const up=a=>a.slice().sort((p,q)=>p[1]-q[1]);
  const B=(w,h,d,x=0,y=0,z=0)=>{ const g=new THREE.BoxGeometry(w,h,d); g.translate(x,y,z); return g; };
  const X={
    torsoM:(()=>{ const g=lathe(up([[.155,-.29],[.16,-.2],[.17,-.06],[.19,.08],[.205,.18],[.195,.25],[.13,.3],[.05,.318]])); g.scale(1,1,.62); return g; })(),
    torsoF:(()=>{ const g=lathe(up([[.155,-.29],[.135,-.14],[.142,-.03],[.165,.1],[.168,.2],[.15,.26],[.1,.29],[.05,.302]])); g.scale(1,1,.62); return g; })(),
    sh:new THREE.SphereGeometry(.072,8,6),
    thighM:lathe(up([[.096,.01],[.093,-.08],[.08,-.25],[.062,-.43]]),8), shinM:lathe(up([[.062,-.43],[.067,-.55],[.058,-.66],[.043,-.79],[.045,-.85]]),8),
    thighF:lathe(up([[.092,.01],[.09,-.08],[.074,-.25],[.056,-.42]]),8), shinF:lathe(up([[.056,-.42],[.062,-.54],[.052,-.66],[.037,-.79],[.04,-.84]]),8),
    uarmM:lathe(up([[.06,.02],[.054,-.12],[.043,-.29]]),8), farmM:lathe(up([[.043,-.29],[.047,-.36],[.034,-.56]]),8),
    uarmF:lathe(up([[.052,.02],[.046,-.12],[.037,-.28]]),8), farmF:lathe(up([[.037,-.28],[.04,-.35],[.029,-.54]]),8),
    hand:(()=>{ const g=new THREE.SphereGeometry(.042,7,5); g.scale(.85,1.35,.7); g.translate(0,-.02,0); return g; })(), thumb:B(.018,.045,.02),
    // ropa
    tunic:(r,h,f=1.18)=>{ const g=new THREE.CylinderGeometry(r,r*f,h,12,1,true); g.scale(1,1,.68); g.translate(0,-h/2,0); return g; },
    sleeveCuff:new THREE.CylinderGeometry(.05,.05,.04,8), pocket:B(.085,.095,.022), flap:B(.09,.03,.026), button:B(.016,.016,.01), lapel:B(.05,.16,.012),
    strap:B(.035,.5,.012), pouch3:B(.15,.08,.055), pouchS:B(.055,.07,.05), pouchB:B(.12,.16,.07), can:new THREE.CylinderGeometry(.055,.055,.26,10),
    bread:rboxGeo(.2,.16,.08,.03), smallPack:rboxGeo(.28,.26,.13,.045), haver:rboxGeo(.25,.42,.12,.045),
    // equipo con volumen (tanda de infantería): cantimplora torneada con tapa y vaso, pala en su funda con mango y perilla, marmita
    canteenV:(()=>{ const g=lathe(up([[.0,-.09],[.05,-.088],[.058,-.06],[.058,.04],[.045,.075],[.018,.088],[.0,.09]]),10); g.scale(1,1,.62); return g; })(),
    cCap:new THREE.CylinderGeometry(.016,.018,.03,8), cCup:(()=>{ const g=new THREE.CylinderGeometry(.06,.056,.07,10); g.scale(1,1,.65); return g; })(),
    shovelCase:rboxGeo(.15,.22,.05,.02), shovelH:new THREE.CylinderGeometry(.016,.018,.24,6), shovelK:new THREE.SphereGeometry(.024,6,4),
    mess:(()=>{ const g=new THREE.CylinderGeometry(.075,.075,.14,10); g.scale(1,1,.55); g.rotateZ(Math.PI/2); return g; })(),
    packR:rboxGeo(.34,.4,.18,.055), sack:(()=>{ const g=new THREE.SphereGeometry(.15,8,6); g.scale(1.1,1.2,.6); return g; })(),
    skatka:(()=>{ const g=new THREE.TorusGeometry(.235,.045,6,16); g.scale(1,1.12,.62); return g; })(),
    stickG:new THREE.CylinderGeometry(.017,.017,.24,6), stickH:new THREE.CylinderGeometry(.036,.036,.075,8),
    tie:B(.04,.2,.012), collarW:B(.11,.04,.03), bib:B(.22,.24,.02), apron:(()=>{ const g=new THREE.PlaneGeometry(.3,.5); g.translate(0,-.25,0); return g; })(),
    vestShell:(()=>{ const g=lathe(up([[.163,-.29],[.168,-.2],[.178,-.06],[.198,.08],[.21,.16]])); g.scale(1,1,.64); return g; })(),
    skirtL:(()=>{ const g=new THREE.CylinderGeometry(.165,.29,.66,12,1,true); g.translate(0,-.33,0); return g; })(),
    skirtS:(()=>{ const g=new THREE.CylinderGeometry(.15,.22,.3,12,1,true); g.translate(0,-.15,0); return g; })(),
    shorts:(()=>{ const g=new THREE.CylinderGeometry(.1,.105,.24,8,1,true); g.translate(0,-.12,0); return g; })(),
    sock:new THREE.CylinderGeometry(.06,.05,.24,8),
    // cabeza
    mous:B(.06,.014,.014), bun:new THREE.SphereGeometry(.052,8,6), braid:(()=>{ const g=new THREE.CylinderGeometry(.025,.018,.2,6); g.translate(0,-.1,0); return g; })(), bow:B(.08,.035,.03),
    flatCap:(()=>{ const g=new THREE.SphereGeometry(.13,10,5,0,Math.PI*2,0,1.25); g.scale(1.02,.55,1.12); return g; })(), capPeak:(()=>{ const g=new THREE.CylinderGeometry(.1,.1,.012,10,1,false,-Math.PI/2,Math.PI); g.scale(1,1,.7); return g; })(),
    beret:(()=>{ const g=new THREE.SphereGeometry(.135,10,5,0,Math.PI*2,0,1.3); g.scale(1.05,.42,1.05); return g; })(),
    straw:new THREE.CylinderGeometry(.24,.24,.012,14), strawC:new THREE.CylinderGeometry(.1,.115,.09,12),
    cloche:(()=>{ const g=new THREE.SphereGeometry(.13,10,6,0,Math.PI*2,0,1.6); g.scale(1,.9,1.02); return g; })(), clocheB:new THREE.CylinderGeometry(.155,.16,.012,14),
    pilotka:(()=>{ const g=new THREE.BoxGeometry(.11,.07,.24); g.translate(0,.11,0); return g; })(),
    neckFlap:(()=>{ const g=new THREE.CylinderGeometry(.13,.15,.12,10,1,true,Math.PI*.55,Math.PI*.9); g.translate(0,-.03,0); return g; })(),
    kepi:(()=>{ const g=new THREE.CylinderGeometry(.105,.115,.1,12); g.translate(0,.1,0); return g; })(), kepiTop:(()=>{ const g=new THREE.CylinderGeometry(.108,.108,.012,12); g.translate(0,.155,0); return g; })(),
    badge:(()=>{ const g=new THREE.CylinderGeometry(.013,.017,.008,10); g.rotateX(Math.PI/2); g.scale(1,1.2,1); return g; })(), cross:B(.012,.05,.008), crossH:B(.034,.012,.008), nurseCap:B(.17,.06,.13), toque:new THREE.CylinderGeometry(.11,.1,.2,12), toqueB:new THREE.CylinderGeometry(.122,.122,.06,12),
    hardHat:(()=>{ const g=new THREE.SphereGeometry(.14,10,6,0,Math.PI*2,0,1.5); g.scale(1,.85,1.08); return g; })(), hardBrim:(()=>{ const g=new THREE.CylinderGeometry(.165,.165,.012,14); g.scale(1,1,1.15); return g; })(),
    fireComb:B(.02,.06,.22), veil:(()=>{ const g=new THREE.SphereGeometry(.15,10,8,0,Math.PI*2,0,2.2); g.scale(1,1.1,1.05); return g; })(), veilBack:B(.24,.3,.04),
    steth:(()=>{ const g=new THREE.TorusGeometry(.075,.008,4,12,Math.PI); g.rotateZ(Math.PI); return g; })(), band:(r=.2)=>{ const g=new THREE.CylinderGeometry(r,r,.03,12,1,true); g.scale(1,1,.64); return g; },
    baton:new THREE.CylinderGeometry(.018,.018,.32,6), holster:B(.06,.14,.05), mailBag:B(.3,.24,.09), docBag:B(.26,.16,.12),
    fork:(()=>{ const L=[new THREE.CylinderGeometry(.015,.015,1.3,5).translate(0,.15,0)]; for(const x of [-.05,0,.05]) L.push(new THREE.CylinderGeometry(.006,.004,.22,4).translate(x,-.6,0)); L.push(B(.13,.02,.02,0,-.48,0)); return THREE.BufferGeometryUtils.mergeBufferGeometries(L.map(g=>g.index?g.toNonIndexed():g)); })(),
    basket:(()=>{ const g=new THREE.CylinderGeometry(.14,.11,.13,10); return g; })(),
    crewCap:(()=>{ const g=new THREE.BoxGeometry(.12,.08,.25); g.translate(0,.1,0); return g; })()
  };
  // formas nuevas (cuerpos.js): reemplazan las torneadas; los sombreros se achican a la medida de la cabeza nueva
  const Q=window.CUERPO, plana=(g,w,h,d)=>{ g.userData.flat=[w,h,d]; return g; };
  X.torsoM=Q.torso[0]; X.torsoF=Q.torso[1]; X.thighM=Q.thigh[0]; X.thighF=Q.thigh[1]; X.shinM=Q.shin[0]; X.shinF=Q.shin[1]; X.uarmM=Q.uarm[0]; X.uarmF=Q.uarm[1]; X.farmM=Q.farm[0]; X.farmF=Q.farm[1];
  X.tunic=(r,h,f=1.18)=>{ const k='t'+[r,h,f]; return X[k]||(X[k]=Q.falda(r+.001,h,f,{k:h>.45?7:5,w:h>.45?.035:.016})); };
  X.skirtL=Q.falda(.151,.66,1.75,{k:9,w:.05}); X.skirtS=Q.falda(.151,.3,1.4,{k:8,w:.05}); PG.skirt=Q.falda(.151,.42,1.5,{k:8,w:.05});
  X.delantal=Q.delantal(.159,.52,1.62); X.delantalP=Q.delantal(.164,.5,1.12,.95);
  [X.vestShell,X.vestShellF]=[Q.TM,Q.TF].map((T,f)=>Q.loft(T.filter(q=>q[0]>-.3&&q[0]<.29).map(([y,a,b,c])=>[y,a+.007,b+.009+(f&&y>.0&&y<.16?.012:0),c+.009]),22,{p:2.35,cap:0})); X.band=(r=.2)=>{ const k='b'+r; return X[k]||(X[k]=Q.cinto(r-.02,(r-.02)*.7,.03)); };
  X.collarW=(()=>{ const g=Q.cuello.clone(); g.userData=Object.assign({},Q.cuello.userData); g.translate(0,.004,-.05); return g; })();
  X.shorts=Q.loft([[.03,.085,.09,.098],[-.1,.094,.1,.1],[-.24,.098,.104,.1]],14,{cap:0}); X.sock=Q.loft([[-.12,.058,.056,.066],[0,.061,.058,.074],[.11,.06,.06,.068],[.13,.063,.064,.07]],12,{cap:0});
  plana(X.pocket,.085,.095,.012); plana(X.flap,.092,.032,.008); plana(X.lapel,.05,.16,.006); plana(X.strap,.034,.52,.006); plana(X.tie,.038,.2,.007); plana(X.bib,.22,.24,.007); plana(X.button,.012,.012,.006);
  X.pouch3=Q.bolsa(.13,.085,.045); X.pouchS=Q.bolsa(.052,.07,.035); X.pouchB=Q.bolsa(.12,.15,.06,.014); PG.pouch=Q.bolsa(.085,.125,.045,.011);
  // mochilas, bolsos y valijas: misma medida, menos triángulos
  for(const G of [X,PG]) for(const k in G){ const g=G[k]; if(!g||!g.isBufferGeometry||g.type!=='ExtrudeGeometry') continue; g.computeBoundingBox(); const b=g.boundingBox, w=b.max.x-b.min.x, h=b.max.y-b.min.y, d=b.max.z-b.min.z; if(Math.min(w,h,d)<.03) continue; const n=Q.bolsa(w,h,d,Math.min(.03,Math.min(w,h,d)*.24)); n.translate((b.max.x+b.min.x)/2,(b.max.y+b.min.y)/2,(b.max.z+b.min.z)/2); G[k]=n; }
  PG.head=Q.head[0]; PG.hairS=Q.hairS; PG.hairL=Q.hairL; PG.scarf=Q.panuelo; PG.neck=Q.neck; PG.hips=Q.hips; PG.vest=Q.chaleco; PG.collar=Q.cuello; PG.belt=Q.cinto(.158,.108,.045); PG.boot=Q.boot; PG.shoe=Q.shoe; PG.jboot=Q.jboot; PG.gaiter=Q.gaiter;
  for(const k of ['flatCap','beret','cloche','clocheB','straw','strawC','kepi','kepiTop','hardHat','hardBrim','toque','toqueB','pilotka','crewCap','veil','neckFlap']) X[k]=X[k].clone().scale(.84,.94,.98); X.flatCap.scale(1.0,1.75,1.03); X.flatCap.translate(0,-.012,.004); X.beret=X.beret.clone().scale(1.12,1.35,1.12); X.beret.translate(0,-.022,-.004); X.capPeak=X.capPeak.clone().scale(.95,1,1); X.capPeak.translate(0,.012,0);   // la gorra tapa el pelo
 
  for(const k of ['cap','visor','crewH','fedC','fedB']) if(PG[k]) PG[k]=PG[k].clone().scale(k==='crewH'?.8:.82,.97,.98);
  if(PG.crewH) PG.crewH.translate(0,-.02,0);
  { const _eh=eraHelmet; eraHelmet=function(head,st,female,hairC){ const m=new THREE.Mesh(Q.helm(st==='chn'?'stahl':st),_helmM[st]||helmetMat); m.position.y=.004; head.add(m); add(head,PG.hairS,hairC.color.getHex(),0,-.004,0,0,0,0,[.985,.9,.985]); }; }
  const pick=a=>a[(Math.random()*a.length)|0], rnd=Math.random;
  const dark=(h,k)=>new THREE.Color(h).multiplyScalar(k).getHex();
  function add(par,geo,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,s){ const fl=geo.userData.flat, S=par.userData.S;
    if(fl&&S&&Math.abs(z)>.09&&y>-.4){ const w=s?s[0]:1, m=new THREE.Mesh(Q.cinta(S,'f',fl[0]*w,Math.min(fl[1]*(s?s[1]:1),y>-.05&&y<.05&&fl[1]>.4?.52:9),fl[2],x,y,z<0?-1:1,rz,par.userData.off||.002),pMat(col)); par.add(m); return m; }   // apoyado en el cuerpo
    const m=new THREE.Mesh(geo,pMat(col)); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); if(s) m.scale.set(...s); par.add(m); return m; }
  // kit de cada nación (soldados de a pie); e = época
  const KIT={
    de:e=>({tunic:.2,pockets4:1,ystrap:1,pouch:'3',gas:1,bread:1,grenade:.5,pack:'none',boots:'jack'}),
    ru:e=>({tunic:.22,collar:'stand',pockets2:1,skatka:e>=2?.6:.3,pouch:'2',pack:'sack',boots:'jack',pilotka:e>=3?.3:0}),
    us:e=>e<=1?{tunic:.18,pockets4:1,pouch:'belt',pack:'haver',boots:'leg'}:{tunic:.17,slant:1,pouch:'belt',pack:'haver',boots:'leg',susp:1},
    uk:e=>e<=1?{tunic:.18,pockets4:1,pouch:'1908',pack:'small',boots:'putt'}:{tunic:0,pockets2:1,pouch:'37',pack:'small',boots:'anklet',braces:1},
    fr:e=>({coat:.55,pouch:'2',pack:e<=1?'sack':'small',boots:e<=1?'putt':'anklet'}),
    it:e=>({tunic:.2,lapels:1,pockets4:1,pouch:'2',boots:'putt',pack:'small'}),
    jp:e=>({tunic:.2,collar:'stand',pockets2:1,pouch:'2',boots:'putt',pack:'sack',neckFlap:.5}),
    cn:e=>({tunic:.22,collar:'stand',pouch:'sticks',boots:'putt',pack:'sack'}),
    ar:e=>({tunic:.2,pockets4:1,ystrap:1,pouch:'2',boots:'jack',pack:'small'})
  };
  const kitOf=(nat,e)=>{ if(e>=4) return {vest:1,boots:NATIONS[nat]&&NATIONS[nat].legs||'jack',pack:'mod'}; const f=KIT[nat]; return f?f(e):{tunic:.2,pockets4:1,pouch:'2',boots:'putt',pack:'small'}; };

  const CERO=new THREE.BufferGeometry(); CERO.setAttribute('position',new THREE.BufferAttribute(new Float32Array(0),3)); CERO.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(0),3)); CERO.userData.lo=[];

  // la mano de un brazo (armL / armR) a un punto H, en el espacio de la cadera; el codo va hacia `polo`
  { const v=()=>new THREE.Vector3(), S=v(), D=v(), N=v(), P_=v(), E_=v(), q=new THREE.Quaternion(), ab=new THREE.Vector3(0,-1,0), L=.29;
    window.brazoA=(A,H,polo)=>{ const F=A.userData.fore; if(!F) return; S.copy(A.position); D.subVectors(H,S); const d=Math.min(Math.max(D.length(),.05),L*2-.004); N.copy(D).normalize(); const h=Math.sqrt(Math.max(0,L*L-d*d/4)); P_.copy(polo); P_.addScaledVector(N,-P_.dot(N)).normalize(); E_.copy(S).addScaledVector(N,d/2).addScaledVector(P_,h);
      D.subVectors(E_,S).normalize(); A.quaternion.setFromUnitVectors(ab,D); D.copy(S).addScaledVector(N,d).sub(E_).normalize().applyQuaternion(q.copy(A.quaternion).invert()); F.quaternion.setFromUnitVectors(ab,D); return E_.copy(S).addScaledVector(N,d); }; }

  personMesh=function(o){
    const kind=o.kind, civ=kind==='civ', crew=kind==='crew', g=o.g||new THREE.Group(), era=o.era||(typeof W!=='undefined'&&W&&W.era)||5, old=era<=4, fijo=!!o.estilo;   // estilo, era, top, bot, piel, pelo, female, gorra: para las escenas armadas (fabrica3d.js, reyes.js); sin eso, al azar como siempre
    const child=civ&&(o.child||window._kidNext); window._kidNext=0;
    const female=civ?(o.female!=null?!!o.female:rnd()<.5):(!crew&&RULE().female!==0&&rnd()<.08);
    const skinC=o.piel||pick(SKINS), hairH=o.pelo?o.pelo:rnd()<.12&&civ&&!child?0x8a8478:pick(HAIRS.slice(0,6)), skin=pMat(skinC), hairC=pMat(hairH);
    const nat=o.nat||(o.team===0?allyNation:foeNation), NN=NATIONS[nat]||{};
    const camo=NN.uni||NN.camo?new THREE.Color((NN.uni||NN.camo)[0]).multiplyScalar(NN.uni?1:.85).getHex():0x4a5236;
    const warm=typeof facadeStyle==='function'&&facadeStyle()===1, cold=(typeof WX!=='undefined'&&WX&&/nieve/.test(WX.key||''))||/ardenas|stalingrado|berlin/.test(typeof builtKey==='string'?builtKey:'');
    // ---- qué ropa lleva ----
    let top, bot, shirtC=null, sleeve='long', legLow=null, foot=bootMat.color.getHex(), footG=PG.boot, kit=null, style='';
    if(crew){ top=TRIP.col(nat,o.te||era,o.ab); bot=TRIP.pant(nat,o.te||era,o.ab); }
    else if(!civ){ top=bot=camo; kit=kitOf(nat,era); }
    else if(!old){ top=pick(SHIRTS); bot=female&&rnd()<.3?pick([0x1e1e22,0x7a2e3a,0xd8d0c0,0x3a4a6a]):pick(PANTS); sleeve=rnd()<.6?'short':'long'; foot=pick([0x2a2622,0x4a3626,0xeeeeee,0x1e1e22,0xd8d8d8]); footG=PG.shoe; style=female&&rnd()<.45?'dress':''; }
    else if(child){ footG=PG.shoe; foot=pick([0x2a2622,0x4a3626]); if(female){ style='girl'; top=pick([0x8a3a3a,0x3a4a6a,0xb8a888,0x6a7a5a,0xc8b0a0]); bot=top; legLow=pick([0xd8d0c0,0xb89a80]); }
      else { style='boy'; top=pick([0xe8e0d0,0xb8b0a0,0x8a9aaa,0x6a5a4a]); bot=pick([0x3a3a3a,0x4a4038,0x2e3442]); legLow=pick([0x5a5a5a,0x8a8070,0x3a3a3a]); } }
    else if(female){ style='woman'; top=pick([0xd8d0c0,0x8a3a3a,0x3a4a6a,0x6a5a7a,0xb8a888,0x5a6a5a,0xe8e0d0]); bot=pick([0x2a2a2e,0x3a3428,0x4a3a3a,0x2e3442,0x5a4a3a,0x6a6458]); legLow=pick([0xb89a80,0x9a8070,skinC]); footG=PG.shoe; foot=pick([0x2a2622,0x4a3626]); }
    else { const r=rnd(); style=o.estilo||(r<.35?'suit':r<.7?'worker':'farmer'); footG=PG.shoe; foot=pick([0x2a2622,0x3a2a1e]);
      if(style==='suit'){ top=bot=pick([0x2e2e30,0x3a342c,0x2a3040,0x4a4238,0x55504a]); shirtC=0xe8e4d8; }
      else if(style==='worker'){ top=pick([0xe8e0d0,0xb8c4cc,0xc8b898,0x8a9aaa]); bot=pick([0x4a3b2a,0x3a3a3a,0x5a5040,0x2e3442]); sleeve=rnd()<.5?'rolled':'long'; }
      else { top=pick([0xd8ccb0,0x8a7a5a,0x6a7a8a]); bot=pick([0x3a4a6a,0x4a3b2a,0x5a5040]); } }
    if(fijo){ if(o.estilo==='tunica'){ style='tunica'; foot=0x5a3a22; legLow=null; } if(o.top) top=o.top; if(o.bot) bot=o.bot; if(style==='tunica') bot=top; else if(style==='worker'||style==='farmer'){ footG=PG.boot; foot=0x2a2622; } }
    // ---- oficios (médicos, enfermeras, policías, curas, monjas, bomberos, carteros, panaderos, granjeros, obreros, vendedoras) ----
    let job=null;
    if(civ&&!child&&!fijo&&(o.job||rnd()<(o.jobP??.35))){ job=o.job||pick(female?['enfermera','enfermera','monja','medico','vendedora','policia']:['policia','policia','medico','cura','bombero','cartero','panadero','granjero',...(old?['granjero']:['obrero','obrero'])]);
      if(female&&job==='policia'&&era<=3) job='vendedora';                       // en esa época casi no había mujeres policías de calle
      style='job'; sleeve='long'; footG=PG.shoe; foot=0x1e1c1a; legLow=null;
      const J={medico:[0xf2f2ee,0x3a3a40],enfermera:[0xf2f2ee,0xf2f2ee],monja:[0x1a1a1e,0x1a1a1e],policia:era<=3?[0x1e2638,0x1e2638]:[0x8aa8c8,0x1e2638],cura:[0x161618,0x161618],
        bombero:era<=3?[0x1e2638,0x1e2638]:[0x4a4230,0x4a4230],cartero:era<=3?[0x3a4250,0x3a4250]:[0x6a8aaa,0x2e3442],panadero:[0xf0ece2,0xd8d2c4],
        granjero:[pick([0xd8ccb0,0x8a7a5a,0xb8c4cc]),pick([0x3a4a6a,0x4a3b2a])],obrero:[pick([0x5a6a7a,0x8a9aaa]),0x2e3442],vendedora:[pick([0x8a3a3a,0x3a4a6a,0x6a5a3a]),pick([0x2a2a2e,0x3a3428])]}[job];
      top=J[0]; bot=J[1]; if(female&&['enfermera','monja','vendedora'].includes(job)) legLow=job==='monja'?0x1a1a1e:0xd8d0c0;
      if(['bombero','granjero','obrero'].includes(job)){ footG=PG.boot; foot=0x2a2622; } if(job==='granjero'||job==='panadero') sleeve='rolled'; }
    // ---- cuerpo ----
    const hip=new THREE.Group(); hip.position.y=female?.86:.88; g.add(hip);
    const torso=new THREE.Mesh(female?X.torsoF:X.torsoM,pMat(top)); torso.userData.S=female?Q.TF:Q.TM; torso.position.y=.3; hip.add(torso);
    const hp=new THREE.Mesh(PG.hips,pMat(style==='dress'||style==='girl'?top:bot)); hp.position.y=-.28; if(female) hp.scale.set(.94,1,.96); torso.add(hp);
    add(torso,PG.neck,skinC,0,.33,0);
    const head=new THREE.Mesh(Q.head[female||child?1:0],skin); head.position.y=.74; hip.add(head);
    { Q.cara(add,head,skinC,hairH,{iris:pick(skinC===0xe3bc9a||skinC===0xd4a882?[0x3a2a1a,0x4a5a3a,0x3a5068,0x2a1c12]:[0x2a1c12,0x1e140e])});
      if(!female&&!child&&old&&(o.bigote!=null?o.bigote:rnd()<(civ?.35:.18))) add(head,X.mous2||(X.mous2=Q.grid(7,6,(i,j)=>{ const u=i/6*2-1, a=j/6*Math.PI*2, r=1-u*u*.75; return [u*.026,-.0425-u*u*.006+Math.cos(a)*.0052*r,.0925-u*u*.011+Math.sin(a)*.005*r]; },{cap:3})),hairH,0,0,0); }
    // piernas: muslo + pierna (dos tramos para pantalones cortos, medias, polleras y botas)
    const lx=female?.085:.1;
    const legMesh=x=>{ const L=new THREE.Mesh(female?X.thighF:X.thighM,pMat(style==='dress'||style==='girl'?(legLow||skinC):style==='boy'?skinC:bot)); L.position.x=x;
      add(L,female?X.shinF:X.shinM,legLow&&style!=='boy'?legLow:style==='dress'||style==='boy'?skinC:bot); return L; };
    const LL=legMesh(-lx), LR=legMesh(lx); hip.add(LL,LR);
    for(const L of [LL,LR]){ add(L,footG,foot,0,-.84,0); if(style==='boy') add(L,X.sock,legLow,0,-.62,0); if(style==='boy') add(L,X.shorts,bot,0,0,0); }
    // brazos
    const AU=female?X.uarmF:X.uarmM, AF=female?X.farmF:X.farmM, ax=female?.158:.186;
    // brazo con codo (tanda de infantería: para sostener el arma de verdad): A = brazo desde el hombro, A.userData.fore = antebrazo con la
    // mano colgado del codo (a 0,29 m); cada uno se hornea aparte, así siguen siendo 2 mallas por brazo
    const armMesh=x=>{ const A=new THREE.Mesh(AU,pMat(sleeve==='short'?skinC:top)); A.position.set(x,.56,0); if(sleeve==='rolled') add(A,Q.punio,top,0,-.262,0,0,0,0,female?[.9,1,.9]:null);
      const F=new THREE.Mesh(AF.clone().translate(0,.29,0),pMat(sleeve==='long'?top:skinC)); F.position.y=-.29; F.castShadow=true;
      add(F,Q.hand[x>0?1:0],skinC,0,-.268,0,0,0,0,female?[.88,.9,.88]:null); A.userData.fore=F; A.add(F); return A; };
    const armL=armMesh(-ax), armR=armMesh(ax); hip.add(armL,armR);
    // ---- cabeza: pelo y sombreros ----
    const hat=(geo,col,y=.03,z=0,rx=0)=>add(head,geo,col,0,y,z,rx);
    if(civ){
      if(job){ const J=job, bunH=()=>{ add(head,PG.hairS,hairH,0,.002,0); add(head,X.bun,hairH,0,.035,-.11); }, kepi=c=>{ add(head,PG.hairS,hairH,0,.002,0); hat(X.kepi,c,0); hat(X.kepiTop,c,0); hat(PG.visor,0x111111,.045,.1); add(head,X.badge,0xc8a040,0,.1,.112); };
        if(J==='medico'){ if(female) bunH(); else add(head,PG.hairS,hairH,0,.002,0); }
        else if(J==='enfermera'){ bunH(); hat(X.nurseCap,0xf4f4f0,.1,-.01); add(head,X.cross,0xc02020,0,.1,.06); add(head,X.crossH,0xc02020,0,.1,.06); }
        else if(J==='monja'){ add(head,PG.scarf,0xf0f0ec,0,0,0); add(head,X.veil,0x1a1a1e,0,.02,-.03); add(head,X.veilBack,0x1a1a1e,0,-.12,-.12,.15); }
        else if(J==='policia'){ if(era<=3) kepi(0x1e2638); else { add(head,PG.hairS,hairH,0,.002,0); hat(PG.cap,0x1e2638,.03); hat(PG.visor,0x111111,.035,.1); add(head,X.badge,0xc8a040,0,.09,.11); } }
        else if(J==='cartero') kepi(era<=3?0x3a4250:0x2e3442);
        else if(J==='cura'){ add(head,PG.hairS,hairH,0,.002,0); if(old&&rnd()<.6){ hat(X.strawC,0x161618,.08,0,0); hat(X.straw,0x161618,.06); } }
        else if(J==='bombero'){ if(era<=3){ hat(X.hardHat,0xb08a3a,.04); hat(X.hardBrim,0xa07a2a,.03); hat(X.fireComb,0xc89a40,.14); } else { hat(X.hardHat,pick([0xc02020,0xe8c020]),.04); hat(X.hardBrim,0x2a2a2a,.03,-.02); } }
        else if(J==='panadero'){ add(head,PG.hairS,hairH,0,.002,0); hat(X.toque,0xf6f6f2,.17); hat(X.toqueB,0xf0f0ea,.08); }
        else if(J==='granjero'){ add(head,PG.hairS,hairH,0,.002,0); if(old&&!warm&&rnd()<.4) add(head,X.beret,0x1e1e22,0,.075,0,0,0,.2); else { hat(X.strawC,0xc8b070,.1); hat(X.straw,0xd0b878,.065); } }
        else if(J==='obrero'){ add(head,PG.hairS,hairH,0,.002,0); hat(X.hardHat,pick([0xe8c020,0xf0f0ea,0xe86a1a]),.04); hat(X.hardBrim,0xe8c020,.03); }
        else if(J==='vendedora') add(head,PG.scarf,pick([0x8a2a2a,0x3a4a6a,0xd8d0b8,0x5a6a3a]),0,0,0); }
      else if(style==='tunica'){ if(o.velo){ add(head,PG.scarf,o.velo,0,0,0); add(head,X.veilBack,o.velo,0,-.12,-.1,.15); } else add(head,female?PG.hairL:PG.hairS,hairH,0,.002,0); }
      else if(o.gorra){ add(head,PG.hairS,hairH,0,.002,0); if(o.gorra!=='no'){ hat(X.flatCap,o.gorra,.045); hat(X.capPeak,dark(o.gorra,.7),.04,.1); } }
      else if(child&&female){ add(head,PG.hairL,hairH,0,.002,0); for(const sx of [-1,1]) add(head,X.braid,hairH,sx*.08,-.02,-.06,.25,0,sx*.15); if(rnd()<.5) add(head,X.bow,pick([0xb33a3a,0xeeeeee,0x3a4a8a]),0,.1,-.08); }
      else if(child){ add(head,PG.hairS,hairH,0,.002,0); if(rnd()<.5){ hat(X.flatCap,pick([0x4a4238,0x3a3a3a,0x5a5040]),.045); hat(X.capPeak,0x3a3a3a,.04,.1); } }
      else if(female&&old){ const r=rnd(); if(r<.4) add(head,PG.scarf,pick([0x8a2a2a,0x3a4a6a,0xd8d0b8,0x5a6a3a,0x6a4a6a,0xb8a070]),0,0,0);
        else { add(head,PG.hairS,hairH,0,.002,0); add(head,X.bun,hairH,0,.035,-.11); if(r>.75&&era>=2){ hat(X.cloche,pick([0x3a2a2a,0x2a3040,0x5a4a3a,0x6a2a3a]),.03); hat(X.clocheB,0x2a2622,.02); } } }
      else if(female){ add(head,PG.hairL,hairH,0,.002,0); if(rnd()<.4) add(head,PG.pony,hairH,0,.02,-.12,.35); }
      else if(old){ add(head,PG.hairS,hairH,0,.002,0); const r=rnd(), straw=warm&&(style==='farmer'||style==='worker')&&rnd()<.6;
        if(straw){ hat(X.strawC,0xc8b070,.1); hat(X.straw,0xd0b878,.065); }
        else if(style==='suit'&&r<.75){ hat(PG.fedC,pick([0x2a2622,0x3a342c,0x4a4238,0x5a5040])); hat(PG.fedB,0x2a2622); }
        else if(r<.55){ hat(X.flatCap,pick([0x4a4238,0x3a3a3a,0x5a5040,0x2e3442,0x6a5e48]),.045); hat(X.capPeak,0x2a2622,.04,.1); }
        else if(r<.75) add(head,X.beret,pick([0x1e1e22,0x2a3040,0x3a2a2a]),0,.075,0,0,0,.2); }
      else if(rnd()<.22){ hat(PG.cap,pick([0x1e2a44,0xb33a3a,0xeeeeee,0x2a2a2a]),.025); hat(PG.visor,0x2a2a2a,.03,.1); }
      else if(rnd()>.08) add(head,PG.hairS,hairH,0,.002,0); }
    else if(crew) TRIP.viste(add,{head,torso,nat,era:o.te||era,top,PG,X,hair:hairH,ab:o.ab,dark});   // casco o gorra y uniforme de tanquista (tripulantes.js)
    else if(kit&&kit.pilotka&&rnd()<kit.pilotka){ add(head,PG.hairS,hairH,0,.002,0); add(head,X.pilotka,dark(camo,.95),0,.0,0,0,0,.12); }
    else if(NN.helm){ eraHelmet(head,NN.helm,female,hairC); if(kit&&kit.neckFlap&&rnd()<kit.neckFlap) add(head,X.neckFlap,dark(camo,1.05),0,0,-.02); }
    else { hat(Q.helm('mod'),helmetMat.color.getHex(),.004); add(head,PG.hairS,hairH,0,-.004,0,0,0,0,[.985,.9,.985]); if(female) add(head,PG.pony,hairH,0,-.02,-.12,.5); }
    // ---- ropa encima del torso ----
    const front=.122;
    if(crew){}
    else if(!civ){ const K=kit, tc=dark(camo,.92), web=K.pouch==='37'||K.pouch==='1908'?dark(camo,1.25):era>=3&&['us','uk'].includes(nat)?0x8a8058:0x2a2622;
      if(K.vest){ const vm=dark(camo,.72); add(torso,PG.vest,vm,0,0,0); for(const sx of [-.105,-.035,.035,.105]) add(torso,PG.pouch,dark(camo,.66),sx*(female?.85:1),-.1,.158-Math.abs(sx)*.16,0,sx*2.2,0,[.78,1,1]);
          add(torso,X.pouchS,dark(camo,.62),.1,.1,.138,0,.35,0,[1,1.2,.9]); add(torso,PG.pouch,vm,-.187,-.13,.0,0,Math.PI/2,0,[1.1,1,.9]); add(torso,PG.pouch,vm,.187,-.13,.0,0,Math.PI/2,0,[1.1,1,.9]); }
      if(K.tunic) add(torso,X.tunic(.16,K.tunic),tc,0,-.25,0);
      if(K.coat){ add(torso,X.tunic(.17,K.coat,1.55),tc,0,-.22,0); add(torso,PG.collar,tc,0,.28,0); for(let i=0;i<4;i++) for(const sx of [-1,1]) add(torso,X.button,0x8a7a4a,sx*.045,.15-i*.1,front+.008); }
      if(K.pockets4||K.pockets2) for(const sx of [-1,1]){ add(torso,X.pocket,tc,sx*.085,.12,front); add(torso,X.flap,dark(camo,.85),sx*.085,.175,front+.004);
        if(K.pockets4&&K.tunic) add(torso,X.pocket,tc,sx*.095,-.36,.125); }
      if(K.slant) for(const sx of [-1,1]) add(torso,X.pocket,tc,sx*.1,-.05,front,0,0,sx*.35);
      if(!K.vest&&!K.coat) for(let i=0;i<4;i++) add(torso,X.button,dark(camo,.6),0,.2-i*.11,front+.006);
      if(K.collar==='stand') add(torso,PG.collar,tc,0,.3,0); else if(!K.coat) add(torso,PG.collar,top,0,.29,0);
      if(K.lapels) for(const sx of [-1,1]) add(torso,X.lapel,dark(camo,.85),sx*.045,.2,front,0,0,sx*.35);
      add(torso,PG.belt,web===0x2a2622?0x2a2622:web,0,-.27,0);
      if(K.ystrap||K.braces) for(const sx of [-1,1]){ add(torso,X.strap,web,sx*.075,0,front+.012,0,0,sx*-.12); add(torso,X.strap,web,sx*.06,.0,-front-.012,0,0,sx*.25); }
      if(K.susp) for(const sx of [-1,1]) add(torso,X.strap,0x8a8058,sx*.07,0,front+.012);
      if(K.pouch==='3') for(const sx of [-1,1]) add(torso,X.pouch3,0x2a2622,sx*.1,-.22,.13);
      else if(K.pouch==='2') for(const sx of [-1,1]) add(torso,X.pouchB,0x4a3a28,sx*.09,-.22,.13,0,0,0,[.8,.6,.8]);
      else if(K.pouch==='belt') for(let i=0;i<10;i++){ const a=-1.1+i*.245; if(Math.abs(a)<.18) continue; add(torso,X.pouchS,0x8a8058,Math.sin(a)*.17,-.27,Math.cos(a)*.115,0,a,0); }
      else if(K.pouch==='37') for(const sx of [-1,1]) add(torso,X.pouchB,web,sx*.1,.05,.15);
      else if(K.pouch==='1908') for(const sx of [-1,1]) for(let k=0;k<3;k++) add(torso,X.pouchS,web,sx*.1,.12-k*.08,.15);
      else if(K.pouch==='sticks') for(let i=0;i<5;i++){ add(torso,X.stickG,0x6a4e30,-.12+i*.06,-.2,.13,0,0,.15); add(torso,X.stickH,0x3a4030,-.11+i*.06,-.08,.13); }
      if(K.gas) add(torso,X.can,0x4a4d40,.1,-.36,-.13,.25,0,.2);
      if(K.bread) add(torso,X.bread,0x6a6248,-.15,-.33,-.05,0,1.4,0);
      if(K.grenade&&rnd()<K.grenade){ add(torso,X.stickG,0x6a4e30,.06,-.2,.15,0,0,.2); add(torso,X.stickH,0x3a4030,.08,-.08,.15); }
      if(K.skatka&&rnd()<K.skatka) add(torso,X.skatka,dark(camo,.8),0,.02,0,0,0,.65);
      if(!K.vest){ const cc=nat==='de'?0x4a3a2a:nat==='ru'?0x4a5236:nat==='us'?0x5a5a40:0x56553e, cz=-.1;
        if(nat==='us'||nat==='uk'||nat==='ar'){ add(torso,X.cCup,cc,.155,-.35,cz); add(torso,X.canteenV,0x6a6a5a,.155,-.31,cz,0,0,0,[.92,.8,.92]); }   // funda de lona con el vaso
        else { add(torso,X.canteenV,nat==='ru'?0x5a6a4a:0x6a5a40,.155,-.34,cz); add(torso,X.cCup,0x2a2a26,.155,-.27,cz,0,0,0,[.7,.5,.7]); }   // cantimplora con la taza arriba
        add(torso,X.cCap,0x222220,.155,-.235,cz);
        add(torso,X.shovelCase,nat==='de'?0x2a2622:web,-.135,-.4,-.13,.12,0,0);                                // pala en su funda, colgando atrás
        add(torso,X.shovelH,0x6a4e30,-.135,-.2,-.155,.12,0,0); add(torso,X.shovelK,0x5a4228,-.135,-.08,-.17);
        if(nat==='de'&&rnd()<.75) add(torso,X.mess,0x3e4232,-.03,.0,-.18); }                                      // marmita sobre el morral
      // mochila según la nación (el ingeniero y el mortero siempre llevan)
      if(kind==='eng'||kind==='mortar'||(kind==='rifle'&&rnd()<.6)){ const pk=K.pack, pc=dark(camo,.8);
        if(pk==='haver') add(torso,X.haver,0x8a8058,0,-.02,-.17); else if(pk==='small') add(torso,X.smallPack,web,0,.1,-.17); else if(pk==='sack') add(torso,X.sack,pc,0,.0,-.17);
        else if(pk==='mod'){ add(torso,X.packR,0x4a4a36,0,.02,-.2); if(rnd()<.6) add(torso,PG.roll,pick([0x5a5040,0x6a6050,0x4a4a3a]),0,.26,-.2); } }
      // calzado
      const bk=K.boots;
      for(const L of [LL,LR]){ if(bk==='jack') add(L,PG.jboot,bootMat.color.getHex()); else if(bk==='leg') add(L,PG.gaiter,0xb8a87a); else if(bk==='anklet') add(L,X.anklet||(X.anklet=Q.loft([[-.06,.06,.072,.066],[-.055,.062,.075,.068],[.0,.057,.063,.063],[.06,.058,.06,.067]],14,{cap:0})),dark(camo,1.1),0,-.755,0); else add(L,PG.gaiter,dark(camo,.9)); } }
    else { // civiles
      if(job){ const J=job, brass=0xc8a040;
        if(J==='medico'){ add(torso,X.tunic(.17,.52,1.38),0xf2f2ee,0,-.22,0); for(const sx of [-1,1]) add(torso,X.lapel,0xe0e0dc,sx*.05,.17,front+.003,0,0,sx*.4);
          add(torso,X.collarW,0xd8e0e8,0,.29,.06); if(!female) add(torso,X.tie,pick([0x2a3a5a,0x5a2a2a]),0,.17,front+.004); add(torso,X.steth,0x2a2a2e,0,.2,front+.012,0,0,0,[1,1.5,1]);
          add(torso,X.pocket,0xe8e8e4,-.085,.1,front); add(torso,X.button,0x2a4a8a,-.085,.15,front+.012); add(torso,X.docBag,0x1a1614,.22,-.38,0,0,Math.PI/2,0); }
        else if(J==='enfermera'){ add(torso,old?X.skirtL:X.skirtS,0xf2f2ee,0,-.27,0); add(torso,X.cross,0xc02020,-.07,.12,front+.004); add(torso,X.crossH,0xc02020,-.07,.12,front+.004); add(torso,PG.belt,0xe8e8e4,0,-.27,0); }
        else if(J==='monja'){ add(torso,X.tunic(.165,.8,1.5),0x1a1a1e,0,-.22,0); add(torso,X.collarW,0xf0f0ec,0,.29,.04,0,0,0,[1.6,1,1.4]); add(torso,X.cross,0xb8b8b8,0,.08,front+.006); add(torso,X.crossH,0xb8b8b8,0,.1,front+.006); add(torso,PG.belt,0x111111,0,-.27,0); }
        else if(J==='cura'){ add(torso,X.tunic(.165,.8,1.45),0x161618,0,-.22,0); add(torso,X.collarW,0x161618,0,.29,.04); add(torso,X.badge,0xf4f4f0,0,.3,.075,0,0,0,[.8,.6,1]); for(let i=0;i<9;i++) add(torso,X.button,0x0e0e10,0,.24-i*.06,front+.005); }
        else if(J==='policia'){ if(era<=3){ add(torso,X.tunic(.16,.22),top,0,-.25,0); for(let i=0;i<4;i++) for(const sx of [-1,1]) add(torso,X.button,brass,sx*.045,.2-i*.1,front+.006);
            add(torso,PG.collar,top,0,.3,0); add(torso,PG.belt,era<=2?0xe8e4d8:0x111111,0,-.27,0); add(torso,X.baton,0x111111,.17,-.42,.02); }
          else { for(const sx of [-1,1]){ add(torso,X.pocket,dark(top,.92),sx*.085,.12,front); add(torso,X.flap,dark(top,.85),sx*.085,.175,front+.004); } add(torso,X.tie,0x1e2638,0,.17,front+.004);
            add(torso,X.badge,brass,-.085,.21,front+.01); add(torso,PG.belt,0x111111,0,-.27,0); add(torso,X.holster,0x111111,.17,-.34,.02); add(torso,X.baton,0x111111,-.17,-.42,.02); add(torso,PG.collar,top,0,.29,0); } }
        else if(J==='bombero'){ add(torso,X.tunic(.17,.42,1.3),top,0,-.24,0); add(torso,female?X.vestShellF:X.vestShell,top,0,.01,0,0,0,0,[1.05,1,1.08]);
          if(era<=3){ for(let i=0;i<5;i++) add(torso,X.button,brass,0,.2-i*.09,front+.012); add(torso,PG.belt,0x111111,0,-.27,0,0,0,0,[1.08,1.6,1.08]); }
          else for(const y of [-.12,-.5]) add(torso,X.band(.215+(y<-.3?.05:0)),0xe8d040,0,y,0); }
        else if(J==='cartero'){ add(torso,X.tunic(.16,.2),top,0,-.25,0); for(let i=0;i<4;i++) add(torso,X.button,brass,0,.2-i*.1,front+.006); add(torso,PG.belt,0x2a2622,0,-.27,0);
          add(torso,X.strap,0x4a3220,0,.0,front+.014,0,0,.75); add(torso,X.strap,0x4a3220,0,.0,-front-.014,0,0,-.75); add(torso,X.mailBag,0x5a3a22,-.2,-.33,.02,0,Math.PI/2,0); }
        else if(J==='panadero'){ add(torso,X.delantalP,0xf8f8f4,0,-.24,0); add(torso,X.bib,0xf8f8f4,0,-.09,front+.01,0,0,0,[1,1.25,1]); add(torso,PG.collar,top,0,.29,0); }
        else if(J==='granjero'){ add(torso,X.bib,bot,0,-.12,front+.006); for(const sx of [-1,1]) add(torso,X.strap,bot,sx*.075,.05,front+.01); add(torso,PG.collar,top,0,.29,0); add(armR,X.fork,0x6a4e30,0,-.5,.03); }
        else if(J==='obrero'){ add(torso,female?X.vestShellF:X.vestShell,0xe86a1a,0,0,0,0,0,0,[1.03,1,1.05]); for(const y of [-.05,.12]) add(torso,X.band(.205),0xd8d8c8,0,y,0); add(torso,PG.belt,0x3a2a1e,0,-.27,0); add(torso,X.holster,0x5a3a22,.17,-.34,.02); }
        else if(J==='vendedora'){ add(torso,X.skirtL,bot,0,-.27,0); add(torso,X.delantal,0xe8e0d0,0,-.27,0); add(armL,X.basket,0x8a6a3a,0,-.6,.1); } }
      else if(style==='tunica'){ add(torso,X.tunic(.165,.85,1.75),top,0,-.22,0); add(torso,PG.collar,o.cinto||dark(top,.8),0,.29,0); add(torso,PG.belt,o.cinto||0x8a6a3a,0,-.25,0,0,0,0,[1.05,1,1.07]); }
      else if(style==='suit'){ add(torso,X.tunic(.16,.18,1.12),top,0,-.25,0); add(torso,X.collarW,shirtC,0,.29,.06); add(torso,X.tie,pick([0x6a1a1a,0x1a1a2a,0x3a2a1a,0x2a4a3a]),0,.17,front+.004);
        for(const sx of [-1,1]) add(torso,X.lapel,dark(top,.85),sx*.05,.17,front+.002,0,0,sx*.4); }
      else if(style==='worker'){ if(rnd()<.5) add(torso,female?X.vestShellF:X.vestShell,pick([0x2a2622,0x3a342c,0x4a4238]),0,0,0); else for(const sx of [-1,1]) add(torso,X.strap,0x3a2a1e,sx*.075,0,front+.01); add(torso,PG.collar,top,0,.29,0); }
      else if(style==='farmer'){ add(torso,X.bib,bot,0,-.12,front+.006); for(const sx of [-1,1]) add(torso,X.strap,bot,sx*.075,.05,front+.01); add(torso,PG.collar,top,0,.29,0); }
      else if(style==='woman'){ add(torso,X.skirtL,bot,0,-.27,0); if(rnd()<.3) add(torso,X.delantal,pick([0xe8e0d0,0xd8ccb0,0xb8b0a0]),0,-.27,0); if(rnd()<.3) add(torso,female?X.vestShellF:X.vestShell,pick([0x5a4a3a,0x3a3a4a,0x6a5a4a]),0,0,0); }
      else if(style==='girl'){ add(torso,X.skirtS,top,0,-.27,0); add(torso,PG.collar,0xeeeeee,0,.29,0); }
      else if(style==='boy'){ for(const sx of [-1,1]) add(torso,X.strap,0x3a2a1e,sx*.075,0,front+.01); }
      else if(style==='dress') add(torso,PG.skirt,top,0,-.21,0);
      if(!fijo&&!job&&old&&!child&&(cold?rnd()<.6:rnd()<.25)&&style!=='farmer'){ const cc=pick([0x3a3a3a,0x4a4038,0x5a4a38,0x2a2e3a,0x6a5e4a]); add(torso,X.tunic(.18,female?.6:.55,1.4),cc,0,-.2,0); add(torso,female?X.vestShellF:X.vestShell,cc,0,.01,0,0,0,0,[1.06,1,1.08]); }
      if(!fijo&&!job&&!child&&rnd()<.3) add(torso,PG.bag,pick([0x5a3a22,0x2a2a2a,0x8a2a2a,0xc8b090]),female?-.2:-.24,-.22,0); }
    // ---- arma ----
    let wep=null;
    if(kind==='rifle'||kind==='eng'){ wep=rifleMesh(1); wep.position.set(.1,.36,.3); }
    else if(kind==='sniper'){ wep=rifleMesh(1.4); wep.position.set(.1,.38,.34); const sc=new THREE.Mesh(PG.hand,darkMat); wep.userData.sc=sc; sc.scale.set(.6,.6,2.2); sc.position.set(0,.08,.05); wep.add(sc); }
    else if(kind==='at'&&RULE().at&&!RULE().at.tube){ wep=rifleMesh(1.7); wep.position.set(.1,.36,.36); }
    else if(kind==='at'){ wep=new THREE.Mesh(PG.tube,pMat(0x4a5a3a)); wep.rotation.x=Math.PI/2; wep.position.set(.22,.62,.1); }
    else if(kind==='hmg'){ wep=new THREE.Mesh(PG.hmg,darkMat); wep.position.set(0,.3,.5); }
    else if(kind==='mortar'){ wep=new THREE.Mesh(PG.mort,darkMat); wep.rotation.x=.4; wep.position.set(0,.45,-.22); }
    if(wep) hip.add(wep);
    if(female) g.scale.setScalar(.95);
    // cada parte se hornea aparte; la pierna, en muslo, pantorrilla y pie (rodilla a −.43 y tobillo a −.80)
    const foreL=armL.userData.fore, foreR=armR.userData.fore; armL.remove(foreL); armR.remove(foreR); const K_=.43, T_=.8, FT=new Set([PG.boot,PG.shoe]);
    const split=L=>{ const S=new THREE.Mesh(L.geometry,L.material), F=new THREE.Mesh(L.geometry,L.material); let S0=null, F0=null; const lows=[], feet=[];
      for(const c of L.children.slice()){ if(FT.has(c.geometry)) feet.push(c); else { if(!c.geometry.boundingBox) c.geometry.computeBoundingBox(); const b=c.geometry.boundingBox; if((b.min.y+b.max.y)/2+c.position.y<-.42) lows.push(c); } }
      const mk=(list,dy)=>{ const a=list.shift(), m=new THREE.Mesh(a.geometry,a.material); L.remove(a); m.userData.tela=a.userData.tela; const w=new THREE.Group(); a.position.y+=dy; const M0=new THREE.Mesh(CERO,a.material); M0.add(a); for(const o of list){ L.remove(o); o.position.y+=dy; M0.add(o); } return M0; };
      S0=mk(lows,K_); F0=mk(feet,T_); return [S0,F0]; };
    const [shL,ftL]=split(LL), [shR,ftR]=split(LR), camu=!civ&&!crew&&era>=4&&NN.camo&&NN.camo.length>2?Q.manchas(NN.camo.slice(0,3).map(c=>new THREE.Color(c).multiplyScalar(.88))):null;
    const tela=pMat(camo); if(camu) for(const pt of [torso,LL,LR,armL,armR,foreL,foreR,shL,shR]) pt.traverse(o=>{ if(o.isMesh&&o.material===tela) o.userData.tela=1; });
    [torso,head,LL,LR,armL,armR,foreL,foreR,shL,shR,ftL,ftR].forEach((pt,i)=>{ pt.userData.ox=[0,0,-.1,.1,-.2,.2,-.2,.2,-.1,.1,0,0][i]; pt.userData.oy=[.3,0,0,0,.56,.56,.27,.27,-.43,-.43,0,0][i]; Q.bake(pt,camu); });
    armL.add(foreL); armR.add(foreR); armL.userData.fore=foreL; armR.userData.fore=foreR;
    for(const [L,S,F] of [[LL,shL,ftL],[LR,shR,ftR]]){ S.position.set(0,-K_,0); F.position.set(0,-(T_-K_),0); L.add(S); S.add(F); L.userData.shin=S; S.userData.foot=F;
      L.userData.j=[[torso,-.08,.03],[S,-.36,-.43]]; S.userData.j=[[L,-.07,0],[F,-.32,-.4]]; F.userData.j=[[S,.0,.09]]; }     // [hueso vecino, y donde empieza, y donde comparte la mitad]
    for(const [A,F] of [[armL,foreL],[armR,foreR]]){ A.userData.j=[[torso,-.05,.045],[F,-.22,-.29]]; F.userData.j=[[A,-.07,0]]; }
    g.traverse(m=>{ if(m.isMesh) m.castShadow=true; });
    return {g,female,child,job,parts:{hip,torso,head,legL:LL,legR:LR,shinL:shL,shinR:shR,footL:ftL,footR:ftR,armL,armR,foreL,foreR,wep,knee:1}};
  };
})();
