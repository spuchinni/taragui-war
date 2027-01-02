/* ---------- Israel: nación con requisito (2/1/2027, pedido de Sebastián). Se abre sola el 6 de enero de 2027, Día de Reyes ----------
   Antes de esa fecha no existe en el juego; para verla y probarla: ?israel=1 en la dirección. Se abre investigando el M4A3E8 «Easy Eight» (de los Sherman salieron los M-50 y M-51).
   Rango III: Sherman de 1948 y M-50. Rango V: M-51, Tiran-5Sh, Sho't Kal Alef, Magach 6A, Magach 6B y Merkava Mk.1. En la 2ª Guerra juega con los Aliados (licencia del juego, como el Stuart mexicano de 1947).
   En la chapa llevan la V blanca táctica, como los de verdad, no la bandera. Modelos: Sho't, Magach y Tiran usan los que ya estaban; M-50 (tanda14.js, I.m50), M-51 (tanda8.js, I.m51) y Merkava (eras/merkava.js).
   Fuentes (2/1/2027): en.wikipedia.org/wiki/Super_Sherman y /wiki/SA_50 (CN 75-50: 1.000 m/s, perforante PCOT-51P), wiki.warthunder.com (M-51: OCC 105 F1, 400 mm y 800 m/s, 42 km/h; CN 75-50: 202 mm a quemarropa),
   tanks-encyclopedia.com/coldwar/Israel/shot.php (Sho't Kal: motor AVDS-1790 de 750 HP, unos 48 km/h), en.wikipedia.org/wiki/Magach, globalsecurity.org y armyrecognition.com (Merkava Mk.1: 60 t, 46 km/h, M68 de 105 mm). */
(()=>{
  const D=new Date(2027,0,6), Q=/[?&]israel=1/.test(location.search);
  if(typeof copiaVeh!=='function'||!(Q||Date.now()>=+D)) return;
  NATIONS.il={label:'Israel',desc:'Sherman, M-50 y M-51, Tiran, Sho\'t Kal, Magach y Merkava.',lineup:['sho_il','mag6_il','merk_il'],
    names:['Sgto. Levi','Cabo Mizrahi','Tte. Cohen','Sgto. Peretz','Cabo Biton'],camo:['#857a5e','#6f6850','#4b4838'],abre:{veh:'m4a3e8',txt:'Investigá el M4A3E8 «Easy Eight» de Estados Unidos'}};
  if(ERAS[3]&&ERAS[3].sides&&!ERAS[3].sides[0].includes('il')) ERAS[3].sides[0].push('il');
  if(typeof NAT_ERA!=='undefined'&&NAT_ERA[3]) NAT_ERA[3].il={label:'Israel',names:NATIONS.il.names};

  // V blanca del costado: marca de compañía (apunta hacia adelante)
  const bl=new THREE.MeshLambertMaterial({color:0xe9e6dc});
  FLAG_INS.il=(parent,x,y,z,ry,s=1)=>{ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; parent.add(g); const k=ry?-1:1; for(const q of [-1,1]){ const b=box(g,.012,.055*s,.34*s,0,q*.1*s,0,bl); b.rotation.x=q*.72*k; b.castShadow=false; } return g; };
  const kmh=v=>v/3.6, CAMO={camo:NATIONS.il.camo,camoMode:'flat'};
  const C=(k,b,o)=>copiaVeh(k,b,'il','il',{...CAMO,...o}), AM=(k,L)=>{ AMMO_DEF[k]=L; VEH[k].ammo=L.map(([n,kind,pen,v,l])=>({n,kind,pen,...(l?{L:l}:{}),v,sc:1})); VEH[k].pen=L[0][2]; };
  const mod=(k,m,w)=>{ const V=VEH[k]; V.m={...V.m,...m,w2:{...V.m.w2,...w}}; };

  C('sh_il','m4a1',{label:'M4A1 Sherman (Israel)',year:1948,desc:'Los primeros Sherman de Israel se armaron desde 1948 con piezas juntadas de depósitos y chatarrerías de Europa. Mismos números que el M4A1.'});
  C('m50_il','firefly',{label:'M-50 Sherman',year:1956,br:5,reload:5,desc:'Un Sherman con el cañón francés de 75 mm largo, el mismo del AMX-13: tira a 1.000 m/s. Peleó en el Sinaí en 1956 y en la Guerra de los Seis Días. Blindaje de Sherman: mejor de lejos.'});
  mod('m50_il',{gl:4.1,gr:.05},{m50:1}); AM('m50_il',[['Perforante PCOT-51P','ke',198,1000],['Explosivo 75 mm','he',18,750]]);
  C('m51_il','m4a3e8',{label:'M-51 Sherman',era:5,year:1962,br:5.3,cls:'medio',reload:7.5,maxF:kmh(42),eng:'poyaud',diesel:1,stab:0,cal:105,desc:'El último gran Sherman: cañón francés de 105 mm acortado, con un freno de boca enorme, motor diésel Cummins y orugas anchas. La carga hueca atraviesa 400 mm a cualquier distancia, pero el blindaje sigue siendo el de 1944.'});
  mod('m51_il',{gl:4.3,gr:.06},{m51:1}); AM('m51_il',[['Carga hueca OCC 105 F1','heat',400,800],['Explosivo OE 105 F1','he',30,700]]); if(FC.m51_il) FC.m51_il={...FC.m51_il,stab:0};
  C('tiran_il','tiran',{label:'Tiran-5Sh',year:1973,desc:'T-55 capturados y adaptados: cañón de 105 mm con la misma munición que los demás tanques israelíes, ametralladoras y radios occidentales.'});
  C('sho_il','centurion',{label:'Sho\'t Kal Alef',year:1970,br:7,maxF:kmh(46),turn:.8,eng:'avds',diesel:1,desc:'Centurion con motor diésel de 750 HP y caja automática: mucho más rápido que el original. Con ellos se frenó el ataque en los Altos del Golán en 1973.'});
  C('mag6_il','m60',{label:'Magach 6A',year:1971,br:7.7,desc:'El M60A1 en servicio israelí. Cañón de 105 mm y frente grueso; alto y pesado.'});
  C('mag6b_il','m60a3',{label:'Magach 6B',year:1980,br:8.3,desc:'M60A1 modernizado: control de tiro con telémetro láser y munición flecha M111. Sin visión térmica.'});
  if(FC.mag6b_il) delete FC.mag6b_il.thermal; delete VEH.mag6b_il.thermal; AM('mag6b_il',[['APFSDS M111','ke',335,1455,20000],['HEAT M456','heat',400,1174],['HESH M393','hesh',127,732]]);
  C('merk_il','m60a3',{label:'Merkava Mk.1',year:1979,br:8.7,cls:'principal',reload:6.5,hp:140,maxF:kmh(46),turn:.85,trav:VEH.m60a3.trav,engF:1,
    armor:{hull:{front:210,side:75,rear:50,top:30},turret:{front:250,side:110,rear:60,top:32}},
    desc:'El primer tanque diseñado en Israel. Lleva el motor adelante, para que proteja a la tripulación, una torre en cuña muy fina y puertas en la popa para reponer munición o salir. Pesa 60 toneladas: no corre, aguanta.'});
  VEH.merk_il.m={...VEH.m60a3.m,L:7.45,W:3.7,H:2.64,tz:-.72,tw:2.35,th:.82,tl:3.6,gl:3.58,gr:.064,numZ:-.2,w2:{...VEH.m60a3.m.w2,ins:'il',ref:'merk1',m60:undefined,det:'merk',deck:1.78,trW:.64,nW:6,wR:.395}};
  if(FC.merk_il) delete FC.merk_il.thermal; delete VEH.merk_il.thermal; AM('merk_il',[['APFSDS M111','ke',335,1455,20000],['HEAT M456','heat',400,1174],['HESH M393','hesh',127,732]]);
})();
