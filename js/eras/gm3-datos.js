/* ---------- Segunda Guerra Mundial (1939–1945): naciones y vehículos ----------
   Es la época permanente del juego (la 1ª Guerra, Entreguerras y la Guerra Fría son eventos con fecha, ver eventos.js).
   Aliados (Reino Unido, Unión Soviética, Estados Unidos y Argentina, que declaró la guerra al Eje en marzo de 1945) contra Alemania.
   Blindaje en mm: en los inclinados va el espesor efectivo (lo que tiene que atravesar el proyectil de frente). Penetración a quemarropa.
   Velocidades: menos de 25 km/h reales × 1,6; el resto, su velocidad real (kmh2, igual que Entreguerras). m.ww1='w2' usa gm3-modelos.js. */
Object.assign(ERAS[3],{ready:1,
  desc:'Panzer IV, T-34, Sherman, Tiger, Panther, IS-2 y el Nahuel argentino: los tanques que decidieron la guerra, de Libia a Berlín.',
  sup:{arty:1,air:1,nuke:0},civ:0,traffic:0,mgPen:14,female:0,guns:1,
  smoke:1,
  sides:[['uk','ru','us','ar'],['de']],          // Aliados contra Alemania
  at:{n:'Lanzacohetes antitanque',kind:'heat',pen:110,v:110,tube:1},
  mortar:{n:'Mortero de 81 mm',kind:'he',pen:14,v:90,sc:.75}});
NAT_ERA[3]={
  uk:{label:'Reino Unido',names:['Sgt. Hunter','Cpl. Fletcher','Lt. Cotton','Tpr. Ellis','Sgt. Harding'],uni:['#76704c','#625c3e','#423e2b'],helm:'brodie'},
  de:{label:'Alemania',names:['Uffz. Bauer','Gefr. Schäfer','Ltn. Richter','Pz.Sch. Wolf','Fw. Neumann'],uni:['#5a5e4e','#4a4d40','#32342b'],helm:'stahl'},
  ru:{label:'Unión Soviética',names:['Sgt. Kuznetsov','Cpl. Smirnov','Lt. Lavrinenko','Ryadovoy Popov','Sgt. Morozov'],uni:['#6e6c46','#5a5839','#3c3b27'],helm:'ssh'},
  us:{label:'Estados Unidos',names:['Sgt. Kowalski','Cpl. Murphy','Lt. Abrams','Pvt. Ellison','Sgt. Garcia'],uni:['#6c6748','#58543a','#3c3a28'],helm:'m1'},
  ar:{label:'Argentina',names:['Sgto. Giménez','Cabo Acosta','Tte. Baldrich','Sold. Benítez','Sgto. Romero'],uni:['#6a6a4a','#56563c','#3a3a28'],helm:'arg'}};
const W2DE=['#8a7f5a','#5f6a46','#6b5038'], W2DEG=['#5b5f55','#4a4d45','#33352f'], W2RU=['#56603c','#47502f','#2f3520'], W2US=['#5c5b3a','#4b4a2f','#2f2e1f'], W2UK=['#6a6b4a','#565838','#3a3b27'], W2DES=['#c7b48a','#a8946a','#7a6a4a'];
Object.assign(VEH,{
  // ---- Alemania ----
  pz3j:{nation:'de',era:3,year:1941,br:3.3,cls:'medio',label:'Panzer III Ausf. J',desc:'El tanque de la Blitzkrieg con el 50 mm KwK 38: cinco tripulantes, radio y comandante con cúpula. En el desierto y en Rusia peleó contra todo lo que encontró.',
    maxF:kmh2(40),maxR:2.6,turn:.75,trav:.8,reload:3.6,pen:101,hp:105,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:50,side:30,rear:50,top:16},turret:{front:57,side:30,rear:30,top:10}},camo:W2DEG,camoMode:'flat',mgc:7.92,
    m:{ww1:'w2',L:5.52,W:2.95,H:2.5,tz:.05,tw:1.9,th:.8,tl:2.0,gl:2.2,gr:.045,
      w2:{trW:.4,trH:.95,trF:.9,trR:.95,deck:1.6,glacis:.7,nW:6,wR:.35,ret:3,tur:'bevel',cup:1,bus:1,ins:'de',bmg:.35,coax:0,det:'de',de:'pz3'}}},
  pz4f2:{nation:'de',era:3,year:1942,br:4.0,cls:'medio',label:'Panzer IV Ausf. F2',desc:'El Panzer IV con el cañón largo de 75 mm L/43: el primer alemán que perforaba al T-34 y al KV de frente. Los británicos lo llamaban "Mark IV Special".',
    maxF:kmh2(40),maxR:2.6,turn:.7,trav:.7,reload:4.2,pen:135,hp:110,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:50,side:30,rear:20,top:10},turret:{front:50,side:30,rear:30,top:10}},camo:W2DES,camoMode:'flat',mgc:7.92,
    m:{ww1:'w2',L:5.92,W:2.88,H:2.68,tz:.15,tw:1.95,th:.85,tl:2.2,gl:3.2,gr:.05,
      w2:{trW:.4,trH:.9,trF:.95,trR:.85,deck:1.7,glacis:.55,nW:8,wR:.24,ret:4,tur:'bevel',cup:1,bus:1,mb:1,ins:'de',bmg:.4,coax:0,det:'de',de:'pz4'}}},
  stug3g:{nation:'de',era:3,year:1943,br:4.0,cls:'cazatanques',label:'StuG III Ausf. G',desc:'Cañón de asalto sin torre sobre el chasis del Panzer III: bajo, 80 mm de frente y el 75 mm L/48. El blindado alemán más fabricado de la guerra. Hay que girar todo el vehículo para apuntar.',
    arc:.17,maxF:kmh2(40),maxR:2.6,turn:.75,trav:.5,reload:4.0,pen:143,hp:105,crewReal:4,seats:['driver','commander','gunner','loader'],
    armor:{hull:{front:80,side:30,rear:30,top:17},turret:{front:80,side:30,rear:30,top:17}},camo:W2DE,camoMode:'w2de',mgc:7.92,
    m:{ww1:'w2',L:5.38,W:2.95,H:2.16,tz:.55,tw:1.0,th:.6,tl:1.0,gl:3.4,gr:.05,
      w2:{trW:.4,trH:.95,trF:.9,trR:.95,deck:1.25,glacis:.5,nW:6,wR:.35,ret:3,tur:'none',case:{w:2.2,l:2.5,h:.72,z:.35,taper:.18},mant:'box',mantW:.5,mb:1,ins:'de',schurz:1,det:'de',de:'stug'}}},
  pz4h:{nation:'de',era:3,year:1943,br:4.3,cls:'medio',label:'Panzer IV Ausf. H',desc:'El Panzer IV definitivo: 80 mm de frente, 75 mm L/48 y faldones de acero (Schürzen) contra los fusiles antitanque soviéticos. La columna vertebral de las divisiones Panzer.',
    maxF:kmh2(38),maxR:2.5,turn:.7,trav:.7,reload:4.2,pen:143,hp:115,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:80,side:30,rear:20,top:10},turret:{front:50,side:30,rear:30,top:15}},camo:W2DE,camoMode:'w2de',mgc:7.92,
    m:{ww1:'w2',L:5.92,W:2.88,H:2.68,tz:.1,tw:1.72,th:.74,tl:2.0,gl:3.6,gr:.05,
      w2:{trW:.4,trH:.9,trF:.95,trR:.85,deck:1.62,glacis:.3,lowF:.62,sideH:.5,nW:8,wR:.24,ret:4,tur:'bevel',cup:1,bus:1,mb:1,ins:'de',bmg:.4,schurz:1,schTop:1.5,schH:.95,skirtT:1,coax:0,det:'de',de:'pz4'}}},
  panther:{nation:'de',era:3,year:1943,br:5.3,cls:'medio',label:'Panther Ausf. A',desc:'La respuesta al T-34: glacis de 80 mm a 55° que casi nada perfora de frente y el 75 mm L/70, uno de los mejores cañones de la guerra. Rápido, pero con costados finos y transmisión frágil.',
    maxF:kmh2(46),maxR:2.8,turn:.65,trav:.6,reload:4.8,pen:188,hp:150,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:140,side:45,rear:40,top:16},turret:{front:110,side:45,rear:45,top:16}},camo:W2DE,camoMode:'w2de',mgc:7.92,
    m:{ww1:'w2',L:6.87,W:3.27,H:2.99,tz:.0,tw:2.0,th:.95,tl:2.6,gl:4.5,gr:.05,
      w2:{trW:.66,trH:1.05,trF:1.0,trR:1.05,deck:1.9,glacis:1.7,lowF:.25,slope:.18,nW:8,wR:.43,inter:1,ret:0,tur:'pan',cup:1,mb:2,ins:'de',bmg:.45,rearS:.5,det:'panther'}}},
  tiger1:{nation:'de',era:3,year:1942,br:5.7,cls:'pesado',label:'Tiger I Ausf. E',desc:'El tanque más temido: 100 mm de frente plano y el 88 mm KwK 36 que destruía cualquier aliado a más de un kilómetro. Lento, pesado (57 t) y difícil de mantener.',
    maxF:kmh2(38),maxR:2.2,turn:.5,trav:.45,reload:6.0,pen:162,hp:190,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:100,side:80,rear:80,top:25},turret:{front:120,side:80,rear:80,top:25}},camo:W2DE,camoMode:'w2de',mgc:7.92,
    m:{ww1:'w2',L:6.32,W:3.56,H:3.0,tz:.05,tw:2.3,th:.95,tl:2.7,gl:4.7,gr:.06,
      w2:{trW:.72,trH:1.05,trF:1.05,trR:1.0,deck:1.9,glacis:.15,lowF:.4,nW:8,wR:.4,inter:1,ret:0,tur:'tiger',tiger:1,cup:1,cupX:-.68,mant:'tiger',mb:2,ins:'de',bmg:.55,sideH:.75,rearS:.1}}},
  // ---- Unión Soviética ----
  t70:{nation:'ru',era:3,year:1942,br:3.0,cls:'ligero',label:'T-70',desc:'Tanque ligero barato y fácil de fabricar con motores de camión: 45 mm y 45 mm de frente inclinado. El comandante hace de cargador y de artillero a la vez.',
    maxF:kmh2(45),maxR:3,turn:.85,trav:.8,reload:4.0,pen:54,hp:75,crewReal:2,seats:['driver','gunner'],
    armor:{hull:{front:55,side:15,rear:25,top:10},turret:{front:35,side:35,rear:35,top:10}},camo:W2RU,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:4.29,W:2.32,H:2.04,tz:-.12,tw:1.36,th:.56,tl:1.4,gl:2.0,gr:.042,numZ:.1,
      w2:{trW:.3,trH:.75,trF:.75,trR:.7,deck:1.32,glacis:.9,lowF:.25,nW:5,wR:.28,ret:3,tur:'bevel',tx:.16,ins:'ru',coax:1,det:'ru',ru:'t70'}}},
  t34:{nation:'ru',era:3,year:1941,br:3.7,cls:'medio',label:'T-34 mod. 1941',desc:'El tanque que cambió la guerra: blindaje inclinado, orugas anchas para el barro, motor diésel y el 76 mm F-34. En 1941 los alemanes no tenían con qué perforarlo de frente.',
    maxF:kmh2(54),maxR:3,turn:.75,trav:.7,reload:4.2,pen:85,hp:120,crewReal:4,seats:['driver','commander','gunner','mg1'],
    armor:{hull:{front:90,side:52,rear:46,top:20},turret:{front:65,side:52,rear:52,top:15}},camo:W2RU,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:6.68,W:3.0,H:2.45,tz:.35,tw:1.85,th:.75,tl:2.2,gl:3.0,gr:.05,
      w2:{trW:.55,trH:.95,trF:.9,trR:.95,deck:1.55,glacis:1.6,lowF:.25,slope:.24,sideH:.75,nW:5,wR:.41,chr:1,ret:0,tur:'hex',ins:'ru',bmg:.5,rearS:.6,det:'t34'}}},
  kv1:{nation:'ru',era:3,year:1941,br:4.0,cls:'pesado',label:'KV-1 mod. 1941',desc:'El tanque pesado soviético: 75 mm por todos lados y blindaje extra soldado. En Raseiniai uno solo frenó a una división Panzer durante un día entero.',
    maxF:kmh2(35),maxR:2,turn:.55,trav:.5,reload:4.5,pen:85,hp:160,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:90,side:75,rear:60,top:30},turret:{front:90,side:75,rear:75,top:30}},camo:W2RU,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:6.75,W:3.32,H:2.71,tz:.1,tw:2.2,th:.95,tl:2.6,gl:2.9,gr:.05,
      w2:{trW:.7,trH:.95,trF:.95,trR:.9,deck:1.7,glacis:.9,nW:6,wR:.3,ret:3,tur:'box',ins:'ru',bmg:.5,coax:0,det:'ru',ru:'kv1'}}},
  t3485:{nation:'ru',era:3,year:1944,br:5.0,cls:'medio',label:'T-34-85',desc:'El T-34 con torre fundida de tres tripulantes y el 85 mm ZiS-S-53: perfora al Tiger de frente a distancia corta. El tanque que llegó a Berlín.',
    maxF:kmh2(54),maxR:3,turn:.75,trav:.65,reload:5.0,pen:140,hp:130,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:90,side:52,rear:46,top:20},turret:{front:90,side:75,rear:52,top:20}},camo:W2RU,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:6.1,W:3.0,H:2.72,tz:.2,tw:2.05,th:.85,tl:2.7,gl:3.8,gr:.055,
      w2:{trW:.55,trH:.95,trF:.9,trR:.95,deck:1.55,glacis:1.6,lowF:.25,slope:.24,sideH:.75,nW:5,wR:.41,chr:1,ret:0,tur:'cast',cup:1,bus:1,ins:'ru',bmg:.5,rearS:.6,det:'t34'}}},
  is2:{nation:'ru',era:3,year:1944,br:5.7,cls:'pesado',label:'IS-2 mod. 1944',desc:'"Iósif Stalin": el 122 mm D-25T, un cañón de artillería que destroza cualquier tanque alemán aunque no lo perfore. Carga lenta (dos piezas), 120 mm de frente inclinado.',
    maxF:kmh2(37),maxR:2,turn:.55,trav:.45,reload:12,pen:201,hp:185,crewReal:4,seats:['driver','commander','gunner','loader'],
    armor:{hull:{front:150,side:90,rear:60,top:30},turret:{front:140,side:90,rear:90,top:30}},camo:W2RU,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:6.77,W:3.07,H:2.73,tz:.2,tw:2.2,th:.88,tl:2.9,gl:4.4,gr:.07,
      w2:{trW:.65,trH:.95,trF:.95,trR:.9,deck:1.7,glacis:1.3,lowF:.3,slope:.12,rearS:.55,nW:6,wR:.33,ret:3,tur:'is2',cup:1,mb:2,ins:'ru',coax:0,det:'is2'}}},
  // ---- Estados Unidos ----
  m3stuart:{nation:'us',era:3,year:1942,br:3.0,cls:'ligero',label:'M3A1 Stuart',desc:'El "Honey" de los británicos en Libia: rápido, confiable y con el 37 mm M6. Liviano y ágil; su blindaje no aguanta a los Panzer.',
    maxF:kmh2(58),maxR:3.2,turn:.9,trav:1.0,reload:3.0,pen:53,hp:80,crewReal:4,seats:['driver','commander','gunner','mg1'],
    armor:{hull:{front:44,side:25,rear:25,top:13},turret:{front:38,side:32,rear:32,top:13}},camo:W2US,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:4.45,W:2.24,H:2.3,tz:.1,tw:1.32,th:.74,tl:1.42,gl:1.95,gr:.035,
      w2:{trW:.3,trH:.85,trF:.85,trR:.78,deck:1.55,glacis:.95,lowF:.45,nW:4,wR:.3,bog:1,ret:2,tur:'stu',ins:'us',insZ:.45,bmg:.3,det:'us',us:'stuart'}}},
  m4a1:{nation:'us',era:3,year:1942,br:3.7,cls:'medio',label:'M4A1 Sherman',desc:'El tanque aliado más fabricado: casco fundido redondeado, 75 mm M3 con buen explosivo y estabilizador vertical. Confiable y fácil de reparar.',
    maxF:kmh2(39),maxR:2.8,turn:.7,trav:.9,reload:3.8,pen:101,hp:125,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:90,side:38,rear:38,top:19},turret:{front:76,side:51,rear:51,top:25}},camo:['#4a4f36','#3f442d','#2a2e1f'],camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:5.84,W:2.62,H:2.74,tz:.0,tw:1.85,th:.85,tl:2.2,gl:2.8,gr:.058,
      w2:{trW:.42,trH:.95,trF:.85,trR:.95,deck:1.85,glacis:1.15,lowF:.35,slope:.1,nW:6,wR:.26,bog:1,ret:3,nose:'sher',tur:'cast',bus:1,ins:'us',aa:1,bmg:.35,castHull:1,ref:'m4a1'}}},
  m10:{nation:'us',era:3,year:1943,br:4.3,cls:'cazatanques',label:'M10 Wolverine',desc:'Cazatanques sobre chasis de Sherman con el 3 in M7 en una torre abierta arriba: perfora al Panzer IV de lejos, pero la tripulación queda expuesta a la artillería.',
    maxF:kmh2(48),maxR:2.8,turn:.7,trav:.4,reload:4.0,pen:146,hp:110,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:75,side:25,rear:19,top:10},turret:{front:57,side:25,rear:25,top:0}},camo:W2US,camoMode:'flat',mgc:12.7,
    m:{ww1:'w2',L:6.83,W:3.05,H:2.57,tz:-.2,tw:2.3,th:.75,tl:2.5,gl:3.7,gr:.05,
      w2:{trW:.42,trH:.95,trF:.85,trR:.95,deck:1.75,glacis:1.4,lowF:.35,slope:.22,nW:6,wR:.26,bog:1,ret:3,nose:'sher',tur:'open',mant:'box',ins:'us',coax:0,det:'us',us:'m10'}}},
  m4a3e8:{nation:'us',era:3,year:1944,br:4.7,cls:'medio',label:'M4A3E8 "Easy Eight"',desc:'El mejor Sherman: torre grande con el 76 mm M1 y suspensión HVSS que lo hace mucho más suave y rápido en el campo. Perfora al Panther de costado y al Panzer IV de frente.',
    maxF:kmh2(42),maxR:2.8,turn:.72,trav:.9,reload:3.8,pen:146,hp:135,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:100,side:38,rear:38,top:19},turret:{front:89,side:64,rear:64,top:25}},camo:W2US,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:5.89,W:2.68,H:2.97,tz:-.05,tw:2.05,th:.9,tl:2.75,gl:3.95,gr:.05,
      w2:{trW:.58,trH:.95,trF:.85,trR:.95,deck:1.9,glacis:1.25,lowF:.35,slope:.06,nW:8,wR:.27,bog:1,ret:3,nose:'sher',tur:'t23',cup:1,mb:1,ins:'us',aa:1,bmg:.35}}},
  m26:{nation:'us',era:3,year:1945,br:5.7,cls:'pesado',label:'M26 Pershing',desc:'El tanque pesado que llegó al final: 90 mm M3, 102 mm de frente inclinado y suspensión de barras de torsión. En Colonia (marzo de 1945) destruyó a un Panther en un duelo filmado.',
    maxF:kmh2(40),maxR:2.6,turn:.6,trav:.6,reload:5.0,pen:182,hp:170,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:150,side:76,rear:51,top:22},turret:{front:140,side:76,rear:76,top:25}},camo:W2US,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:6.33,W:3.51,H:2.78,tz:.1,tw:2.35,th:.9,tl:2.8,gl:4.3,gr:.055,
      w2:{trW:.6,trH:.95,trF:.95,trR:.9,deck:1.75,glacis:1.2,lowF:.3,slope:.08,nW:6,wR:.33,ret:5,tur:'cast',cup:1,bus:1,mant:'box',mantW:.9,mb:2,ins:'us',bmg:.45,det:'us',us:'m26'}}},
  // ---- Reino Unido ----
  matilda2:{nation:'uk',era:3,year:1940,br:3.3,cls:'pesado',label:'Matilda II',desc:'"La reina del desierto": 78 mm de blindaje fundido que ningún cañón italiano ni alemán de 1940 podía perforar. Lentísima y con el 2 libras de 40 mm, sin explosivo.',
    maxF:kmh2(24),maxR:1.6,turn:.55,trav:.6,reload:3.2,pen:64,hp:140,crewReal:4,seats:['driver','commander','gunner','loader'],
    armor:{hull:{front:78,side:70,rear:55,top:20},turret:{front:75,side:75,rear:75,top:20}},camo:['#4a4c35','#3e402c','#2b2c1f'],camoMode:'flat',mgc:7.92,
    m:{ww1:'w2',L:5.61,W:2.59,H:2.51,tz:.22,tw:1.5,th:.72,tl:1.75,gl:1.2,gr:.03,
      w2:{trW:.36,trH:1.0,trF:1.0,trR:1.0,deck:1.45,glacis:.5,nW:10,wR:.16,bog:1,ret:0,skirt:.95,cover:1,tur:'cast',ins:'uk',coax:1,det:'uk',uk:'matilda',ref:'matilda'}}},   // modelo en matilda.js
  crusader3:{nation:'uk',era:3,year:1942,br:3.3,cls:'medio',label:'Crusader Mk III',desc:'Crucero rápido de Christie con el 6 libras de 57 mm: perfora a los Panzer III y IV de frente. En El Alamein encabezó las brigadas blindadas. Blindaje fino y poco confiable.',
    maxF:kmh2(42),maxR:3,turn:.8,trav:.9,reload:3.4,pen:118,hp:95,crewReal:3,seats:['driver','commander','gunner'],
    armor:{hull:{front:51,side:28,rear:28,top:10},turret:{front:51,side:28,rear:28,top:10}},camo:['#46492f','#3b3e29','#2a2c1d'],camoMode:'flat',mgc:7.92,
    m:{ww1:'w2',L:5.97,W:2.77,H:2.24,tz:.42,tw:1.6,th:.62,tl:1.85,gl:1.5,gr:.035,
      w2:{trW:.3,trH:1.0,trF:.95,trR:.95,deck:1.52,glacis:.6,nW:5,wR:.4,chr:1,ret:0,tur:'pan',ins:'uk',coax:1,det:'uk',uk:'crusader',ref:'crusader'}}},   // modelo en crusader.js
  cromwell:{nation:'uk',era:3,year:1944,br:4.0,cls:'medio',label:'Cromwell Mk V',desc:'El crucero más rápido de la guerra: 64 km/h con el motor Meteor (un Rolls-Royce Merlin de avión) y 75 mm. Su punto fuerte es flanquear; de frente no aguanta mucho.',
    maxF:kmh2(64),maxR:3.5,turn:.85,trav:.9,reload:3.6,pen:101,hp:115,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:64,side:32,rear:32,top:20},turret:{front:76,side:63,rear:57,top:20}},camo:W2UK,camoMode:'flat',mgc:7.92,
    m:{ww1:'w2',L:6.35,W:2.91,H:2.49,tz:.25,tw:2.0,th:.85,tl:2.0,gl:2.8,gr:.05,
      w2:{trW:.4,trH:1.05,trF:1.0,trR:1.0,deck:1.65,glacis:.4,lowF:.5,nW:5,wR:.42,chr:1,ret:0,tur:'box',cup:1,ins:'uk',bmg:.4,det:'uk',uk:'cromwell'}}},
  churchill7:{nation:'uk',era:3,year:1944,br:4.7,cls:'pesado',label:'Churchill Mk VII',desc:'Tanque de infantería con 152 mm de frente: sube pendientes que ningún otro puede y aguanta casi todo menos el 88. Lento como el paso de un hombre, que es lo que tenía que acompañar.',
    maxF:kmh2(21),maxR:1.5,turn:.5,trav:.6,reload:3.6,pen:101,hp:185,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],climb:.62,
    armor:{hull:{front:152,side:95,rear:50,top:20},turret:{front:152,side:95,rear:95,top:20}},camo:W2UK,camoMode:'flat',mgc:7.92,
    m:{ww1:'w2',L:7.44,W:3.25,H:2.74,tz:.2,tw:1.9,th:.85,tl:2.0,gl:2.7,gr:.05,
      w2:{trW:.6,trH:1.55,trF:1.55,trR:1.55,chur:1,recess:.6,deck:1.66,sideH:.1,glacis:.12,lowF:.7,nW:11,wR:.17,ret:0,tur:'chur',ins:'uk',bmg:.42,det:'uk',uk:'churchill'}}},
  firefly:{nation:'uk',era:3,year:1944,br:5.0,cls:'medio',label:'Sherman Firefly VC',desc:'Un Sherman con el 17 libras metido a presión: el único aliado de 1944 que perforaba al Tiger y al Panther de frente. El tubo largo lo delataba: los alemanes le tiraban primero.',
    maxF:kmh2(40),maxR:2.8,turn:.7,trav:.8,reload:5.0,pen:187,hp:125,crewReal:4,seats:['driver','commander','gunner','loader'],
    armor:{hull:{front:90,side:38,rear:38,top:19},turret:{front:76,side:51,rear:51,top:25}},camo:W2UK,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:6.06,W:2.62,H:2.74,tz:.1,tw:1.75,th:.75,tl:2.0,gl:3.9,gr:.05,
      w2:{trW:.42,trH:.95,trF:.85,trR:.95,deck:1.85,glacis:1.15,lowF:.35,slope:.1,nW:6,wR:.26,bog:1,ret:3,nose:'sher',tur:'cast',bus:1,mb:1,ins:'uk',aa:1,ref:'ffvc'}}},   // modelo en shermanv.js
  // ---- Argentina ----
  nahuel:{nation:'ar',era:3,year:1943,br:3.7,cls:'medio',label:'Nahuel DL-43',desc:'El primer tanque argentino, diseñado por el coronel Alfredo Baisi y fabricado en el Arsenal Esteban de Luca en plena guerra, cuando nadie nos vendía blindados. 35 t, glacis de 80 mm a 55° (más que el del Sherman), torre fundida y el 75 mm Krupp 1909 de la artillería, de poca velocidad. Motor de avión Lorraine-Dietrich de 12 cilindros. Se hicieron 12.',
    maxF:kmh2(40),maxR:2.6,turn:.68,trav:.7,reload:4.0,pen:70,hp:130,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:139,side:58,rear:40,top:20},turret:{front:92,side:57,rear:55,top:20}},camo:['#7b7e63','#686b52','#4b4d3b'],camoMode:'flat',mgc:7.65,
    m:{ww1:'w2',L:6.23,W:2.63,H:2.95,tz:.2,tw:1.7,th:.92,tl:2.0,gl:1.3,gr:.062,
      w2:{trW:.42,trH:.95,trF:.9,trR:.95,deck:1.95,glacis:1.35,lowF:.55,slope:.24,sideH:.75,nW:6,wR:.27,tur:'cast',ins:'ar',insZ:.29,bmg:.38,coax:0,mant:'none',det:'nahuel'}}},
  // ---- Cañones antitanque (solo los usa la IA) ----
  pak40:{nation:'de',era:3,static:1,uses:1,br:3,cls:'cañón',label:'75 mm Pak 40',desc:'El antitanque alemán estándar desde 1942: perfora a cualquier T-34 o Sherman.',
    maxF:0,maxR:0,turn:.25,trav:.4,reload:4,pen:143,hp:50,arc:.5,crewReal:4,seats:['gunner','loader','commander','driver'],
    armor:{hull:{front:5,side:2,rear:2,top:2},turret:{front:5,side:2,rear:2,top:2}},camo:W2DEG,camoMode:'flat',mgc:7.92,
    m:{ww1:'gun',L:3.7,W:2.0,H:1.2,wr:.45,wheels:0,tz:.4,tw:1.0,th:.6,tl:.4,gl:3.2,gr:.045}},
  zis3:{nation:'ru',era:3,static:1,uses:1,br:3,cls:'cañón',label:'76 mm ZiS-3',desc:'El cañón divisional soviético: liviano, preciso y bueno contra todo.',
    maxF:0,maxR:0,turn:.25,trav:.4,reload:4,pen:85,hp:50,arc:.5,crewReal:4,seats:['gunner','loader','commander','driver'],
    armor:{hull:{front:5,side:2,rear:2,top:2},turret:{front:5,side:2,rear:2,top:2}},camo:W2RU,camoMode:'flat',mgc:7.62,
    m:{ww1:'gun',L:3.7,W:1.9,H:1.1,wr:.45,wheels:0,tz:.4,tw:1.0,th:.6,tl:.4,gl:3.0,gr:.045}},
  pdr6:{nation:'uk',era:3,static:1,uses:1,br:3,cls:'cañón',label:'Cañón de 6 libras',desc:'El antitanque británico de 57 mm de El Alamein en adelante.',
    maxF:0,maxR:0,turn:.25,trav:.4,reload:3.4,pen:127,hp:50,arc:.5,crewReal:4,seats:['gunner','loader','commander','driver'],
    armor:{hull:{front:5,side:2,rear:2,top:2},turret:{front:5,side:2,rear:2,top:2}},camo:W2UK,camoMode:'flat',mgc:7.7,
    m:{ww1:'gun',L:3.6,W:1.8,H:1.1,wr:.42,wheels:0,tz:.4,tw:1.0,th:.6,tl:.4,gl:2.6,gr:.04}},
  at57us:{nation:'us',era:3,static:1,uses:1,br:3,cls:'cañón',label:'57 mm M1',desc:'La versión estadounidense del 6 libras británico.',
    maxF:0,maxR:0,turn:.25,trav:.4,reload:3.4,pen:127,hp:50,arc:.5,crewReal:4,seats:['gunner','loader','commander','driver'],
    armor:{hull:{front:5,side:2,rear:2,top:2},turret:{front:5,side:2,rear:2,top:2}},camo:W2US,camoMode:'flat',mgc:7.62,
    m:{ww1:'gun',L:3.6,W:1.8,H:1.1,wr:.42,wheels:0,tz:.4,tw:1.0,th:.6,tl:.4,gl:2.6,gr:.04}},
  bofors37:{nation:'ar',era:3,static:1,uses:1,br:3,cls:'cañón',label:'Bofors 37 mm',desc:'El antitanque sueco que compró el Ejército Argentino en los años 30.',
    maxF:0,maxR:0,turn:.25,trav:.4,reload:3,pen:60,hp:45,arc:.5,crewReal:4,seats:['gunner','loader','commander','driver'],
    armor:{hull:{front:5,side:2,rear:2,top:2},turret:{front:5,side:2,rear:2,top:2}},camo:['#6b6a48','#575638','#3d3c28'],camoMode:'flat',mgc:7.65,
    m:{ww1:'gun',L:3.3,W:1.6,H:.9,wr:.4,wheels:0,tz:.4,tw:1.0,th:.6,tl:.4,gl:1.8,gr:.025}}
});
Object.assign(AMMO_DEF,{
  pz3j:[['Perforante 50 mm PzGr 39','ke',101,685],['Subcalibre 50 mm PzGr 40','ke',126,1050],['Explosivo 50 mm','he',8,450]],
  pz4f2:[['Perforante 75 mm PzGr 39','ke',135,740],['Explosivo 75 mm','he',18,550]],
  stug3g:[['Perforante 75 mm PzGr 39','ke',143,790],['Carga hueca 75 mm Gr 38 HL','heat',85,450],['Explosivo 75 mm','he',18,550]],
  pz4h:[['Perforante 75 mm PzGr 39','ke',143,790],['Carga hueca 75 mm Gr 38 HL','heat',85,450],['Explosivo 75 mm','he',18,550]],
  panther:[['Perforante 75 mm PzGr 39/42','ke',188,925],['Explosivo 75 mm','he',16,700]],
  tiger1:[['Perforante 88 mm PzGr 39','ke',162,773],['Explosivo 88 mm','he',22,820]],
  t70:[['Perforante 45 mm BR-240','ke',54,760],['Explosivo 45 mm','he',5,335]],
  t34:[['Perforante 76 mm BR-350A','ke',85,662],['Explosivo 76 mm OF-350','he',18,680]],
  kv1:[['Perforante 76 mm BR-350A','ke',85,662],['Explosivo 76 mm OF-350','he',18,680]],
  t3485:[['Perforante 85 mm BR-365','ke',140,792],['Explosivo 85 mm O-365','he',22,785]],
  is2:[['Perforante 122 mm BR-471','ke',201,795],['Explosivo 122 mm OF-471','he',45,790]],
  m3stuart:[['Perforante 37 mm M51','ke',53,884],['Explosivo 37 mm','he',4,790]],
  m4a1:[['Perforante 75 mm M61','ke',101,618],['Explosivo 75 mm M48','he',20,463]],
  m10:[['Perforante 3 in M62','ke',146,792],['Explosivo 3 in','he',20,800]],
  m4a3e8:[['Perforante 76 mm M62','ke',146,792],['Subcalibre 76 mm M93 HVAP','ke',180,1036],['Explosivo 76 mm','he',16,800]],
  m26:[['Perforante 90 mm M82','ke',182,808],['Subcalibre 90 mm T30E16','ke',230,1021],['Explosivo 90 mm','he',25,823]],
  matilda2:[['Perforante 2 lb (40 mm)','ke',64,792]],
  crusader3:[['Perforante 6 lb APCBC','ke',118,846],['Explosivo 6 lb','he',8,820]],
  cromwell:[['Perforante 75 mm M61','ke',101,618],['Explosivo 75 mm','he',20,463]],
  churchill7:[['Perforante 75 mm M61','ke',101,618],['Explosivo 75 mm','he',20,463]],
  firefly:[['Perforante 17 lb APCBC','ke',187,884],['Subcalibre 17 lb APDS','ke',264,1204],['Explosivo 17 lb','he',14,884]],
  nahuel:[['Perforante sólido 75 mm Krupp','ke',70,510],['Explosivo 75 mm (6 kg)','he',18,510],['Metralla 75 mm (295 balines)','he',8,510]],
  pak40:[['Perforante 75 mm','ke',143,790]],
  zis3:[['Perforante 76 mm','ke',85,662],['Explosivo 76 mm','he',18,680]],
  pdr6:[['Perforante 6 lb','ke',127,846]],
  at57us:[['Perforante 57 mm','ke',127,846]],
  bofors37:[['Perforante 37 mm','ke',60,800]]
});
const W2_KEYS=['pz3j','pz4f2','stug3g','pz4h','panther','tiger1','t70','t34','kv1','t3485','is2','m3stuart','m4a1','m10','m4a3e8','m26','matilda2','crusader3','cromwell','churchill7','firefly','nahuel','pak40','zis3','pdr6','at57us','bofors37'];
for(const k of W2_KEYS){ FC[k]={crew:VEH[k].seats.length}; OPTIC[k]=VEH[k].static?[3]:['tiger1','panther'].includes(k)?[2.5,5]:['firefly','m26','is2','t3485','m4a3e8','pz4h','stug3g','m10'].includes(k)?[3,6]:[2.5,4]; }
// Estabilizador (Sherman), lanzahumos donde lo tenían, cañón de carga lenta del IS-2
Object.assign(FC.m4a1,{stab:1}); Object.assign(FC.m4a3e8,{stab:1}); Object.assign(FC.firefly,{stab:0});
// ---- Argentina de posguerra (capítulo TAM, semana 1; pedido de Sebastián) ----
// Sherman Repotenciado: 120 Sherman Firefly convertidos entre 1977 y 1978 (crisis del Beagle) con el cañón de 105 mm L44/57 FTR
// de la Fábrica Militar de Río Tercero (copia del CN-105-57 francés) y motor diésel Poyaud 520 V8 de 450–500 CV: 48–50 km/h,
// 31,6 t en orden de combate, sin blindaje extra; 2 lanzahumos por lado, MAG coaxial, .50 arriba, canasto y tanque de 200 l
// atrás de la torre. Munición: carga hueca FMK-3 (360 mm, 800 m/s), explosiva FMK-1 y humo FMK-5.
// Fuente: Tank Encyclopedia, "Sherman Repotenciado" (https://tanks-encyclopedia.com/coldwar-argentina-sherman-repotenciado/).
{ const F=VEH.firefly;
  VEH.repot={nation:'ar',era:5,year:1978,br:5.0,cls:'medio',label:'Sherman Repotenciado',
    desc:'120 Sherman Firefly convertidos en el país en 1977–78, en plena crisis del Beagle: cañón de 105 mm de la Fábrica Militar de Río Tercero y motor diésel Poyaud de 500 CV. El blindaje es el de 1944.',
    camo:['#55573a','#4a4c33','#3b3d2a'],camoMode:'flat',   // verde oliva del Ejército Argentino
    maxF:13.6,maxR:4,turn:.8,trav:.8,reload:8,pen:360,hp:110,crewReal:4,seats:['driver','commander','gunner','loader'],diesel:1,mgc:7.62,
    armor:JSON.parse(JSON.stringify(F.armor)),
    m:Object.assign({},F.m,{gl:4.7,gr:.065,w2:Object.assign({},F.m.w2,{ins:'ar',rep:1,mb:0})})};   // mb:0: el freno doble lo dibuja repotGun
  AMMO_DEF.repot=[['Carga hueca FMK-3 105 mm','heat',360,800],['Explosivo FMK-1 105 mm','he',30]];
  FC.repot={crew:4}; OPTIC.repot=[3,6];   // sin dato del aumento de la mira nueva: el de la del Firefly
  if(NATIONS.ar&&NATIONS.ar.lineup&&!NATIONS.ar.lineup.includes('repot')) NATIONS.ar.lineup.unshift('repot'); }
// M4 Sherman repotenciado de Paraguay (ficción, `sherman`): pasa del modelo genérico de la v1 (torre redonda) al mismo modelo
// detallado del Repotenciado argentino, con la escarapela paraguaya y el telémetro de la ficción. Datos de juego sin cambios.
if(VEH.sherman&&VEH.repot) VEH.sherman.m=Object.assign({},VEH.repot.m,{w2:Object.assign({},VEH.repot.m.w2,{ins:'py',rf:1})});
GUN_ERA[3]={de:'pak40',ru:'zis3',uk:'pdr6',us:'at57us',ar:'bofors37'};
// Pendiente máxima (rad): el Churchill trepa como ninguno; los pesados alemanes y el IS-2, menos
Object.assign(VEH.tiger1,{climb:.5}); Object.assign(VEH.is2,{climb:.5}); Object.assign(VEH.matilda2,{climb:.5}); Object.assign(VEH.t34,{climb:.6}); Object.assign(VEH.t3485,{climb:.6});

/* ---- Segundo lote (Tiger II, Jagdpanther, Pz 38(t), BT-7, KV-2, SU-100, M18, M24, M36, Valentine, Comet, Achilles) ----
   Para sumar más: copiar una entrada parecida, ajustar medidas (L, W, H en metros), blindaje efectivo, cañón (AMMO_DEF) y la forma (m.w2),
   y agregar la clave a W2_KEYS2. La lista de los que faltan está en CLAUDE.md. */
Object.assign(VEH,{
  pz38t:{nation:'de',era:3,year:1939,br:3.0,cls:'ligero',label:'Panzer 38(t) Ausf. A',desc:'Tanque checoslovaco que Alemania se quedó en 1939: confiable, remachado y con el 37 mm KwK 38(t). Un tercio de los Panzer que invadieron Francia eran checos.',
    maxF:kmh2(42),maxR:2.8,turn:.85,trav:.9,reload:3.2,pen:41,hp:75,crewReal:4,seats:['driver','commander','gunner','mg1'],
    armor:{hull:{front:25,side:15,rear:15,top:8},turret:{front:25,side:15,rear:15,top:8}},camo:W2DEG,camoMode:'flat',mgc:7.92,
    m:{ww1:'w2',L:4.61,W:2.14,H:2.4,tz:.05,tw:1.45,th:.75,tl:1.6,gl:1.6,gr:.035,
      w2:{trW:.3,trH:.9,trF:.85,trR:.85,deck:1.55,glacis:.5,lowF:.45,nW:4,wR:.38,ret:2,tur:'bevel',ins:'de',bmg:.3,coax:0,det:'de',de:'pz38'}}},
  jagdpanther:{nation:'de',era:3,year:1944,br:6.0,cls:'cazatanques',label:'Jagdpanther',desc:'El mejor cazatanques de la guerra: el 88 mm L/71 del Tiger II sobre el chasis del Panther, con la casamata de una sola pieza inclinada a 55°. Rápido, bajo y mortal a dos kilómetros.',
    arc:.2,maxF:kmh2(46),maxR:2.8,turn:.65,trav:.5,reload:5.5,pen:234,hp:160,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:150,side:50,rear:40,top:25},turret:{front:150,side:50,rear:40,top:25}},camo:W2DE,camoMode:'w2de',mgc:7.92,
    m:{ww1:'w2',L:6.87,W:3.42,H:2.72,tz:1.25,tw:1.0,th:.6,tl:1.0,gl:4.7,gr:.06,
      w2:{trW:.66,trH:1.05,trF:1.0,trR:1.05,deck:1.75,glacis:1.6,lowF:.25,slope:.18,nW:8,wR:.43,inter:1,ret:0,tur:'none',case:{w:2.9,l:3.6,h:.95,z:-.2,taper:.32},mant:'round',mb:2,ins:'de',rearS:.5,det:'de',de:'jagdp'}}},
  tiger2:{nation:'de',era:3,year:1944,br:6.3,cls:'pesado',label:'Tiger II (Königstiger)',desc:'El "Tigre Real": 69 toneladas, 150 mm de frente inclinado y el 88 mm KwK 43 L/71, que perfora cualquier tanque aliado a cualquier distancia. Gasta muchísimo y se rompe seguido.',
    maxF:kmh2(41),maxR:2,turn:.45,trav:.45,reload:6.5,pen:234,hp:220,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],climb:.48,
    armor:{hull:{front:185,side:80,rear:80,top:40},turret:{front:185,side:80,rear:80,top:40}},camo:W2DE,camoMode:'w2de',mgc:7.92,
    m:{ww1:'w2',L:7.38,W:3.76,H:3.09,tz:-.1,tw:2.4,th:1.0,tl:3.2,gl:5.2,gr:.06,
      w2:{trW:.8,trH:1.1,trF:1.05,trR:1.05,deck:1.95,glacis:1.7,lowF:.25,slope:.2,nW:9,wR:.4,inter:1,ret:0,tur:'pan',cup:1,mant:'none',mb:2,ins:'de',bmg:.5,rearS:.5,coax:0,det:'de',de:'tiger2'}}},
  bt7:{nation:'ru',era:3,year:1937,br:3.0,cls:'ligero',label:'BT-7',desc:'El último de los "tanques rápidos" de Christie: 52 km/h con orugas, torre cilíndrica con el 45 mm 20-K. En 1941 había miles y casi todos se perdieron en los primeros meses.',
    maxF:kmh2(52),maxR:3.5,turn:.9,trav:.8,reload:3.4,pen:54,hp:75,crewReal:3,seats:['driver','commander','gunner'],climb:.52,
    armor:{hull:{front:22,side:13,rear:13,top:10},turret:{front:15,side:15,rear:15,top:10}},camo:W2RU,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:5.66,W:2.29,H:2.42,tz:.55,tw:1.68,th:.68,tl:2.1,gl:2.0,gr:.045,numZ:.22,
      w2:{trW:.27,trH:.95,trF:.94,trR:.94,deck:1.58,glacis:.85,lowF:.3,nW:4,wR:.41,chr:1,ret:0,tur:'cyl',bus:1,ins:'ru',coax:0,det:'ru',ru:'bt7'}}},
  kv2:{nation:'ru',era:3,year:1940,br:4.3,cls:'pesado',label:'KV-2',desc:'Un obús de 152 mm en una torre enorme sobre el chasis del KV-1. Pensado para romper búnkeres; contra tanques, un tiro bien puesto los desarma aunque no perfore. Carga lentísima y la torre gira despacio.',
    maxF:kmh2(34),maxR:1.8,turn:.5,trav:.25,reload:16,pen:72,hp:175,crewReal:6,seats:['driver','commander','gunner','loader','mg1','mg2'],
    armor:{hull:{front:75,side:75,rear:60,top:30},turret:{front:75,side:75,rear:75,top:30}},camo:W2RU,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:6.76,W:3.32,H:3.3,tz:.15,tw:2.25,th:1.5,tl:2.55,gl:2.4,gr:.125,
      w2:{trW:.7,trH:.95,trF:.95,trR:.9,deck:1.75,glacis:.9,rearS:.4,nW:6,wR:.3,ret:3,tur:'kv2',ins:'ru',bmg:.5,coax:0,det:'ru',ru:'kv2'}}},
  su100:{nation:'ru',era:3,year:1944,br:5.3,cls:'cazatanques',label:'SU-100',desc:'Cazatanques sobre el chasis del T-34 con el 100 mm D-10S, un cañón naval que perfora al Panther de frente. Casamata inclinada y cúpula de comandante con periscopios.',
    arc:.14,maxF:kmh2(50),maxR:3,turn:.75,trav:.5,reload:6.5,pen:212,hp:135,crewReal:4,seats:['driver','commander','gunner','loader'],
    armor:{hull:{front:110,side:52,rear:46,top:20},turret:{front:110,side:52,rear:46,top:20}},camo:W2RU,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:6.1,W:3.0,H:2.25,tz:1.45,tw:1.0,th:.6,tl:1.0,gl:4.4,gr:.055,
      w2:{trW:.55,trH:.95,trF:.9,trR:.95,deck:1.55,glacis:1.6,lowF:.25,slope:.24,sideH:.75,nW:5,wR:.41,chr:1,ret:0,tur:'none',case:{w:2.6,l:3.1,h:.75,z:.45,taper:.3},cup:1,cupX:-.8,ins:'ru',rearS:.6,det:'ru',ru:'su100'}}},
  m18:{nation:'us',era:3,year:1944,br:4.7,cls:'cazatanques',label:'M18 Hellcat',desc:'El blindado de orugas más rápido de la guerra: 80 km/h, con el 76 mm M1 en una torre abierta. Su doctrina: llegar primero, tirar y desaparecer. El blindaje es casi simbólico.',
    maxF:kmh2(80),maxR:4,turn:.9,trav:.9,reload:3.6,pen:146,hp:90,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:25,side:13,rear:13,top:8},turret:{front:25,side:13,rear:13,top:0}},camo:W2US,camoMode:'flat',mgc:12.7,
    m:{ww1:'w2',L:5.44,W:2.87,H:2.57,tz:.15,tw:2.2,th:.72,tl:2.3,gl:3.4,gr:.05,
      w2:{trW:.38,trH:.9,trF:.85,trR:.85,deck:1.6,glacis:1.2,lowF:.35,slope:.18,nW:5,wR:.33,ret:4,tur:'open',mant:'box',mb:1,ins:'us',coax:0,det:'us',us:'m18'}}},
  m24:{nation:'us',era:3,year:1944,br:4.3,cls:'ligero',label:'M24 Chaffee',desc:'El reemplazo del Stuart: el 75 mm liviano de los bombarderos B-25 en un tanque de 18 t con barras de torsión. Rápido, cómodo para la tripulación y con buena puntería.',
    maxF:kmh2(56),maxR:3.2,turn:.85,trav:1.0,reload:3.4,pen:101,hp:95,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:60,side:25,rear:19,top:13},turret:{front:38,side:25,rear:25,top:13}},camo:W2US,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:5.03,W:2.95,H:2.77,tz:.1,tw:2.0,th:.85,tl:2.2,gl:2.8,gr:.045,
      w2:{trW:.4,trH:.95,trF:.9,trR:.9,deck:1.7,glacis:1.1,lowF:.35,slope:.15,nW:5,wR:.33,ret:3,tur:'cast',cup:1,bus:1,ins:'us',bmg:.35,det:'us',us:'m24'}}},
  m36:{nation:'us',era:3,year:1944,br:5.3,cls:'cazatanques',label:'M36 Jackson',desc:'El cazatanques estadounidense con el 90 mm M3: el único que perforaba al Panther de frente a distancia. Torre abierta y fundida sobre el chasis del M10.',
    maxF:kmh2(48),maxR:2.8,turn:.7,trav:.45,reload:4.8,pen:182,hp:120,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:75,side:25,rear:19,top:10},turret:{front:76,side:32,rear:32,top:0}},camo:W2US,camoMode:'flat',mgc:12.7,
    m:{ww1:'w2',L:5.88,W:3.05,H:2.72,tz:-.1,tw:2.3,th:.85,tl:2.6,gl:4.3,gr:.055,
      w2:{trW:.42,trH:.95,trF:.85,trR:.95,deck:1.75,glacis:1.4,lowF:.35,slope:.22,nW:6,wR:.26,bog:1,ret:3,nose:'sher',tur:'open',mant:'box',mb:2,ins:'us',coax:0,det:'us',us:'m36'}}},
  valentine:{nation:'uk',era:3,year:1942,br:3.7,cls:'medio',label:'Valentine Mk IX',desc:'Tanque de infantería chico, barato y confiable: se hicieron más de 8000 y miles fueron a la URSS. El Mk IX lleva el 6 libras de 57 mm en una torre para dos.',
    maxF:kmh2(24),maxR:1.8,turn:.65,trav:.7,reload:3.4,pen:118,hp:115,crewReal:3,seats:['driver','commander','gunner'],
    armor:{hull:{front:65,side:60,rear:60,top:20},turret:{front:65,side:60,rear:60,top:20}},camo:['#c2b48a','#7a8a8e','#5a5a4e'],camoMode:'flat',mgc:7.92,
    m:{ww1:'w2',L:5.41,W:2.63,H:2.27,tz:.0,tw:1.6,th:.75,tl:1.8,gl:2.5,gr:.04,
      w2:{trW:.4,trH:.95,trF:.95,trR:.9,deck:1.55,glacis:.55,lowF:.45,nW:6,wR:.3,bog:1,ret:3,tur:'box',ins:'uk',coax:1,det:'uk',uk:'valentine'}}},
  comet:{nation:'uk',era:3,year:1944,br:5.3,cls:'medio',label:'Comet I',desc:'El mejor tanque británico de la guerra: el 77 mm HV (un 17 libras acortado) en un casco de Cromwell reforzado, con suspensión Christie y rodillos de retorno. Llegó a tiempo para cruzar el Rin.',
    maxF:kmh2(51),maxR:3.2,turn:.8,trav:.8,reload:4.2,pen:150,hp:135,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:76,side:43,rear:32,top:25},turret:{front:102,side:64,rear:57,top:25}},camo:W2UK,camoMode:'flat',mgc:7.92,
    m:{ww1:'w2',L:6.55,W:3.04,H:2.67,tz:.15,tw:2.1,th:.9,tl:2.5,gl:3.9,gr:.05,
      w2:{trW:.45,trH:1.05,trF:1.0,trR:1.0,deck:1.7,glacis:.45,lowF:.5,nW:5,wR:.42,chr:1,ret:4,tur:'box',cup:1,bus:1,ins:'uk',bmg:.4,det:'uk',uk:'comet'}}},
  achilles:{nation:'uk',era:3,year:1944,br:5.0,cls:'cazatanques',label:'Achilles (17 libras SP)',desc:'El M10 estadounidense rearmado por los británicos con el 17 libras: el contrapeso en la boca del cañón lo delata. Perfora al Panther de costado a cualquier distancia y de frente de cerca.',
    maxF:kmh2(48),maxR:2.8,turn:.7,trav:.4,reload:5.0,pen:187,hp:110,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:75,side:25,rear:19,top:10},turret:{front:57,side:25,rear:25,top:0}},camo:W2UK,camoMode:'flat',mgc:12.7,
    m:{ww1:'w2',L:6.83,W:3.05,H:2.57,tz:-.2,tw:2.3,th:.75,tl:2.5,gl:4.4,gr:.05,
      w2:{trW:.42,trH:.95,trF:.85,trR:.95,deck:1.75,glacis:1.4,lowF:.35,slope:.22,nW:6,wR:.26,bog:1,ret:3,nose:'sher',tur:'open',mant:'box',mb:1,ins:'uk',coax:0}}}
});
Object.assign(AMMO_DEF,{
  pz38t:[['Perforante 37 mm PzGr','ke',41,750],['Explosivo 37 mm','he',4,700]],
  jagdpanther:[['Perforante 88 mm PzGr 39/43','ke',234,1000],['Explosivo 88 mm','he',22,750]],
  tiger2:[['Perforante 88 mm PzGr 39/43','ke',234,1000],['Explosivo 88 mm','he',22,750]],
  bt7:[['Perforante 45 mm BR-240','ke',54,760],['Explosivo 45 mm','he',5,335]],
  kv2:[['Perforante 152 mm','ke',72,436],['Explosivo 152 mm OF-530','he',60,432]],
  su100:[['Perforante 100 mm BR-412','ke',212,895],['Explosivo 100 mm','he',30,900]],
  m18:[['Perforante 76 mm M62','ke',146,792],['Subcalibre 76 mm M93 HVAP','ke',180,1036],['Explosivo 76 mm','he',16,800]],
  m24:[['Perforante 75 mm M61','ke',101,619],['Explosivo 75 mm','he',20,463]],
  m36:[['Perforante 90 mm M82','ke',182,808],['Explosivo 90 mm','he',25,823]],
  valentine:[['Perforante 6 lb APCBC','ke',118,846],['Explosivo 6 lb','he',8,820]],
  comet:[['Perforante 77 mm APCBC','ke',149,785],['Subcalibre 77 mm APDS','ke',213,1035],['Explosivo 77 mm','he',14,785]],
  achilles:[['Perforante 17 lb APCBC','ke',187,884],['Subcalibre 17 lb APDS','ke',264,1204],['Explosivo 17 lb','he',14,884]]
});
const W2_KEYS2=['pz38t','jagdpanther','tiger2','bt7','kv2','su100','m18','m24','m36','valentine','comet','achilles'];
W2_KEYS.push(...W2_KEYS2);
for(const k of W2_KEYS2){ FC[k]={crew:VEH[k].seats.length}; OPTIC[k]=['tiger2','jagdpanther'].includes(k)?[3,6]:['su100','m36','comet','achilles','m18'].includes(k)?[3,6]:[2.5,4]; }

/* ---- Tercer lote: naciones nuevas de la 2ª Guerra ----
   Italia y Japón con Alemania (el Eje); Francia (1940 y la 2.ª División Blindada de 1944) y China nacionalista con los Aliados.
   Las voces de radio de estas naciones usan las de español hasta que haya grabaciones propias (LANG_OF en 05-audio.js). */
Object.assign(NATIONS,{
  it:{label:'Italia',desc:'L6/40, M13/40, Semovente 75/18 y P26/40.',lineup:['l640','m1340','sem7518','p40'],
      names:['Serg. Rossi','Cap. Bianchi','Ten. Colombo','Sold. Ricci','Serg. Marino'],camo:['#b5a47a','#9a8a62','#6e6448']},
  jp:{label:'Japón',desc:'Ha-Go, Chi-Ha, Chi-He y Chi-Nu.',lineup:['hago','chiha','chihe','chinu'],
      names:['Gunsō Tanaka','Gochō Suzuki','Shōi Nishi','Ittōhei Sato','Gunsō Ito'],camo:['#7a6e48','#5c6640','#8a7450']},
  cn:{label:'China',desc:'Vickers 6 toneladas, T-26, M3A3 Stuart y M4A4 Sherman.',lineup:['v6cn','t26cn','m3a3cn','m4a4cn'],
      names:['Sgto. Wang','Cabo Li','Tte. Zhang','Sold. Liu','Sgto. Chen'],camo:['#5d6444','#4a5236','#33392a']}
});
Object.assign(NAT_ERA[3],{
  it:{label:'Italia',names:['Serg. Rossi','Cap. Bianchi','Ten. Colombo','Sold. Ricci','Serg. Marino'],uni:['#8a7f5a','#746a4a','#4d4632'],helm:'ita'},
  jp:{label:'Japón',names:['Gunsō Tanaka','Gochō Suzuki','Shōi Nishi','Ittōhei Sato','Gunsō Ito'],uni:['#7d7650','#686240','#45412b'],helm:'jpn'},
  fr:{label:'Francia',names:['Sgt. Leclerc','Cpl. Dupont','Lt. de Gaulle','Sdt. Martin','Sgt. Bernard'],uni:['#76704c','#625c3e','#423e2b'],helm:'adrian'},
  cn:{label:'China',names:['Sgto. Wang','Cabo Li','Tte. Zhang','Sold. Liu','Sgto. Chen'],uni:['#6e7056','#5a5c46','#3c3d2e'],helm:'chn'}});
ERAS[3].sides=[['uk','ru','us','ar','fr','cn'],['de','it','jp']];
const W2IT=['#b5a47a','#9a8a62','#6e6448'], W2JP=['#7a6e48','#5c6640','#8a7450'], W2CN=['#5d6444','#4a5236','#33392a'], W2FR=['#7a7a52','#5d6a3c','#3d3326','#9a8a5e'];
Object.assign(VEH,{
  // ---- Italia ----
  l640:{nation:'it',era:3,year:1941,br:3.0,cls:'ligero',label:'L6/40',desc:'Tanque ligero italiano de reconocimiento con un cañón automático Breda de 20 mm. Chico, rápido y con blindaje fino: pelea de lejos y se va.',
    auto:{mag:8,rof:.24},maxF:kmh2(42),maxR:3,turn:.9,trav:1.0,reload:3.6,pen:30,hp:65,crewReal:2,seats:['driver','gunner'],
    armor:{hull:{front:30,side:15,rear:15,top:6},turret:{front:30,side:15,rear:15,top:6}},camo:W2IT,camoMode:'flat',mgc:8,
    m:{ww1:'w2',L:3.82,W:1.92,H:2.03,tz:.0,tw:1.25,th:.65,tl:1.4,gl:1.3,gr:.03,
      w2:{trW:.27,trH:.8,trF:.75,trR:.75,deck:1.3,glacis:.45,lowF:.45,nW:4,wR:.22,bog:1,ret:3,tur:'bevel',tx:.12,ins:'it',det:'it',it:'l6'}}},
  m1340:{nation:'it',era:3,year:1940,br:3.3,cls:'medio',label:'M13/40',desc:'El tanque medio italiano del desierto: remachado, con el 47/32 que perfora a los Crusader y a los Stuart. En Libia peleó contra la Matilda, que casi no podía perforar.',
    maxF:kmh2(30),maxR:2.2,turn:.7,trav:.8,reload:3.8,pen:45,hp:90,crewReal:4,seats:['driver','commander','gunner','mg1'],
    armor:{hull:{front:30,side:25,rear:25,top:15},turret:{front:42,side:25,rear:25,top:15}},camo:W2IT,camoMode:'flat',mgc:8,
    m:{ww1:'w2',L:4.92,W:2.2,H:2.37,tz:.1,tw:1.5,th:.75,tl:1.7,gl:1.6,gr:.04,
      w2:{trW:.3,trH:.85,trF:.8,trR:.85,deck:1.6,glacis:.6,lowF:.4,nW:8,wR:.2,bog:1,ret:3,tur:'bevel',ins:'it',bmg:.3,det:'it',it:'m13'}}},
  sem7518:{nation:'it',era:3,year:1941,br:3.7,cls:'cazatanques',label:'Semovente 75/18',desc:'Cañón de asalto sobre el chasis del M13: un obús corto de 75 mm con munición de carga hueca que perforaba a los Sherman y a los Grant de El Alamein. Bajo y difícil de ver.',
    arc:.2,maxF:kmh2(32),maxR:2.2,turn:.7,trav:.5,reload:4.8,pen:70,hp:95,crewReal:3,seats:['driver','commander','gunner'],
    armor:{hull:{front:50,side:25,rear:25,top:15},turret:{front:50,side:25,rear:25,top:15}},camo:W2IT,camoMode:'flat',mgc:8,
    m:{ww1:'w2',L:4.92,W:2.2,H:1.85,tz:1.0,tw:1.0,th:.6,tl:1.0,gl:1.5,gr:.05,
      w2:{trW:.3,trH:.85,trF:.8,trR:.85,deck:1.25,glacis:.5,lowF:.4,nW:8,wR:.2,bog:1,ret:3,tur:'none',case:{w:1.9,l:2.3,h:.6,z:.2,taper:.18,det:'it',it:'sem'},mant:'box',ins:'it'}}},
  p40:{nation:'it',era:3,year:1943,br:4.3,cls:'pesado',label:'P26/40',desc:'El "pesado" italiano: 75/34 y blindaje inclinado como el T-34. Llegó tarde: casi todos los que se hicieron los usaron los alemanes después del armisticio de 1943.',
    maxF:kmh2(40),maxR:2.6,turn:.7,trav:.7,reload:4.2,pen:90,hp:125,crewReal:4,seats:['driver','commander','gunner','loader'],
    armor:{hull:{front:75,side:45,rear:45,top:15},turret:{front:60,side:45,rear:45,top:15}},camo:W2IT,camoMode:'flat',mgc:8,
    m:{ww1:'w2',L:5.8,W:2.8,H:2.5,tz:.15,tw:1.9,th:.85,tl:2.2,gl:2.7,gr:.05,
      w2:{trW:.4,trH:.9,trF:.9,trR:.9,deck:1.7,glacis:1.0,lowF:.35,slope:.18,nW:8,wR:.22,bog:1,ret:3,tur:'pan',ins:'it',coax:1,det:'it',it:'p40'}}},
  // ---- Japón ----
  hago:{nation:'jp',era:3,year:1935,br:3.0,cls:'ligero',label:'Tipo 95 Ha-Go',desc:'El tanque ligero japonés más fabricado: 37 mm, 12 mm de blindaje y el comandante solo en la torre. Muy bueno en China y en la selva de Malasia; frente a los Stuart y Sherman, poco.',
    maxF:kmh2(45),maxR:3,turn:.9,trav:.9,reload:3.6,pen:35,hp:65,crewReal:3,seats:['driver','gunner','mg1'],
    armor:{hull:{front:12,side:12,rear:10,top:9},turret:{front:12,side:12,rear:12,top:9}},camo:W2JP,camoMode:'de',mgc:7.7,
    m:{ww1:'w2',L:4.38,W:2.07,H:2.28,tz:-.05,tw:1.3,th:.8,tl:1.5,gl:1.4,gr:.035,
      w2:{trW:.3,trH:.85,trF:.75,trR:.85,deck:1.5,glacis:.6,lowF:.45,nW:4,wR:.3,bog:1,ret:2,tur:'cyl',tx:-.12,ins:'jp',bmg:-.3,det:'jp',jp:'hago'}}},
  chiha:{nation:'jp',era:3,year:1942,br:3.3,cls:'medio',label:'Tipo 97 Chi-Ha Shinhoto',desc:'El Chi-Ha con la "torre nueva" (shinhoto) y el 47 mm Tipo 1, un cañón de alta velocidad que por fin perforaba al Stuart y al M3 Lee de costado.',
    maxF:kmh2(38),maxR:2.6,turn:.75,trav:.8,reload:3.6,pen:60,hp:90,crewReal:4,seats:['driver','commander','gunner','mg1'],
    armor:{hull:{front:25,side:20,rear:20,top:10},turret:{front:25,side:25,rear:25,top:10}},camo:W2JP,camoMode:'de',mgc:7.7,
    m:{ww1:'w2',L:5.52,W:2.33,H:2.38,tz:.05,tw:1.55,th:.8,tl:2.0,gl:2.2,gr:.04,
      w2:{trW:.33,trH:.9,trF:.85,trR:.9,deck:1.6,glacis:.6,lowF:.45,nW:6,wR:.28,bog:1,ret:4,tur:'bevel',bus:1,ins:'jp',bmg:-.3,det:'jp',jp:'chiha'}}},
  chihe:{nation:'jp',era:3,year:1942,br:3.7,cls:'medio',label:'Tipo 1 Chi-He',desc:'El Chi-Ha mejorado: soldado en vez de remachado, 50 mm de frente, motor más potente y radio. El 47 mm Tipo 1 perfora al Sherman solo de cerca y de costado.',
    maxF:kmh2(44),maxR:2.8,turn:.75,trav:.8,reload:3.6,pen:60,hp:100,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:50,side:25,rear:20,top:10},turret:{front:50,side:25,rear:25,top:10}},camo:W2JP,camoMode:'de',mgc:7.7,
    m:{ww1:'w2',L:5.73,W:2.33,H:2.38,tz:.05,tw:1.6,th:.85,tl:2.0,gl:2.3,gr:.04,
      w2:{trW:.33,trH:.9,trF:.85,trR:.9,deck:1.6,glacis:.7,lowF:.4,nW:6,wR:.28,bog:1,ret:3,tur:'box',cup:1,ins:'jp',bmg:-.3,det:'jp',jp:'chihe'}}},
  chinu:{nation:'jp',era:3,year:1944,br:4.3,cls:'medio',label:'Tipo 3 Chi-Nu',desc:'El tanque que Japón guardó para defender las islas: el cañón de campaña Tipo 90 de 75 mm en una torre grande, capaz de perforar al Sherman. Nunca llegó a combatir.',
    maxF:kmh2(39),maxR:2.6,turn:.7,trav:.6,reload:4.4,pen:90,hp:110,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:50,side:25,rear:20,top:12},turret:{front:50,side:25,rear:25,top:12}},camo:W2JP,camoMode:'de',mgc:7.7,
    m:{ww1:'w2',L:5.73,W:2.33,H:2.61,tz:.0,tw:1.95,th:1.0,tl:2.4,gl:2.8,gr:.05,
      w2:{trW:.33,trH:.9,trF:.85,trR:.9,deck:1.6,glacis:.7,lowF:.4,nW:6,wR:.28,bog:1,ret:3,tur:'box',cup:1,mant:'box',ins:'jp',bmg:-.3,det:'jp',jp:'chinu'}}},
  // ---- Francia ----
  h39:{nation:'fr',era:3,year:1939,br:3.0,cls:'ligero',label:'Hotchkiss H39',desc:'Tanque ligero de caballería con casco fundido de 40 mm y el 37 mm SA38 de cañón largo. Bien blindado para 1940, pero el comandante hace todo solo en la torre.',
    maxF:kmh2(36),maxR:2.4,turn:.75,trav:.6,reload:4.2,pen:40,hp:85,crewReal:2,seats:['driver','gunner'],
    armor:{hull:{front:40,side:40,rear:40,top:20},turret:{front:40,side:40,rear:40,top:20}},camo:W2FR,camoMode:'fr',mgc:7.5,
    m:{ww1:'w2',L:4.22,W:1.95,H:2.15,tz:.1,tw:1.25,th:.85,tl:1.35,gl:1.4,gr:.035,
      w2:{trW:.3,trH:.85,trF:.85,trR:.7,deck:1.3,glacis:.6,lowF:.4,nW:6,wR:.22,bog:1,ret:3,tur:'cast',cup:1,ins:'fr',det:'fr',fr:'h39'}}},
  s35f:{nation:'fr',era:3,year:1940,br:3.3,cls:'medio',label:'Somua S35 (1940)',desc:'El mejor tanque de mayo de 1940: casco fundido de 47 mm y el 47 mm SA35 que perforaba a cualquier Panzer. En Hannut y Gembloux frenó a la Wehrmacht por unos días.',
    maxF:kmh2(40),maxR:2.5,turn:.65,trav:.6,reload:4.5,pen:50,hp:110,crewReal:3,seats:['driver','commander','gunner'],
    armor:{hull:{front:47,side:40,rear:25,top:15},turret:{front:56,side:46,rear:46,top:20}},camo:W2FR,camoMode:'fr',mgc:7.5,
    m:{ww1:'w2',L:5.38,W:2.12,H:2.62,tz:-.1,tw:1.45,th:.95,tl:1.6,gl:1.6,gr:.045,
      w2:{trW:.33,trH:1.0,trF:.95,trR:.8,deck:1.55,glacis:.8,lowF:.45,nW:9,wR:.2,bog:1,ret:2,skirt:.7,tur:'cast',cup:1,ins:'fr',det:'fr',fr:'s35'}}},
  b1f:{nation:'fr',era:3,year:1940,br:3.7,cls:'pesado',label:'Char B1 bis (1940)',desc:'La fortaleza francesa: 60 mm de blindaje, 47 mm en la torre y un obús de 75 mm en el casco. En Stonne, el "Eure" del capitán Billotte destruyó 13 Panzer sin que lo perforaran.',
    maxF:kmh2(28),maxR:1.8,turn:.45,trav:.5,reload:4.8,pen:50,hp:150,crewReal:4,seats:['driver','commander','gunner','loader'],climb:.45,
    armor:{hull:{front:60,side:55,rear:55,top:25},turret:{front:56,side:46,rear:46,top:25}},camo:W2FR,camoMode:'fr',mgc:7.5,
    m:{ww1:'w2',L:6.37,W:2.5,H:2.79,tz:-.4,tw:1.4,th:.95,tl:1.55,gl:1.6,gr:.045,
      w2:{trW:.5,trH:1.55,trF:1.55,trR:1.4,chur:1,cover:1,deck:1.85,glacis:.35,lowF:.8,nW:8,wR:.22,bog:1,ret:0,tur:'cast',cup:1,ins:'fr',det:'fr',fr:'b1'}}},
  m4a2fr:{nation:'fr',era:3,year:1944,br:3.7,cls:'medio',label:'M4A2 Sherman (2.ª DB)',desc:'Los Sherman de la 2.ª División Blindada del general Leclerc, que entraron primero a París el 24 de agosto de 1944. Cada tanque llevaba un nombre: "Romilly", "Montmirail", "Champaubert".',
    maxF:kmh2(42),maxR:2.8,turn:.7,trav:.9,reload:3.8,pen:101,hp:125,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:90,side:38,rear:38,top:19},turret:{front:76,side:51,rear:51,top:25}},camo:W2US,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:5.94,W:2.62,H:2.74,tz:.0,tw:1.85,th:.85,tl:2.2,gl:2.8,gr:.05,
      w2:{trW:.42,trH:.95,trF:.85,trR:.95,deck:1.85,glacis:1.2,lowF:.35,slope:.06,nW:6,wR:.26,bog:1,ret:3,nose:'sher',tur:'cast',bus:1,ins:'fr',aa:1,bmg:.35}}},
  // ---- China nacionalista ----
  v6cn:{nation:'cn',era:3,year:1936,br:3.0,cls:'ligero',label:'Vickers 6 toneladas (China)',desc:'El Ejército Nacional Revolucionario compró 20 Vickers con el 47 mm corto. Pelearon en Shanghái en 1937 contra los japoneses y casi todos se perdieron.',
    maxF:kmh2(35),maxR:2.4,turn:.75,trav:.8,reload:4.0,pen:32,hp:70,crewReal:3,seats:['driver','commander','gunner'],
    armor:{hull:{front:13,side:13,rear:10,top:6},turret:{front:13,side:13,rear:13,top:6}},camo:W2CN,camoMode:'flat',mgc:7.92,
    m:{ww1:'w2',L:4.88,W:2.41,H:2.16,tz:.0,tw:1.55,th:.75,tl:1.8,gl:1.2,gr:.045,
      w2:{trW:.3,trH:.8,trF:.75,trR:.75,deck:1.4,glacis:.6,lowF:.45,nW:8,wR:.18,bog:1,ret:4,tur:'bevel',bus:1,ins:'cn',det:'cn'}}},
  t26cn:{nation:'cn',era:3,year:1938,br:3.0,cls:'ligero',label:'T-26 (China)',desc:'Los 82 T-26 que la URSS mandó a China en 1938: el 45 mm perforaba a cualquier tanque japonés. Formaron la 200.ª División, la primera blindada china.',
    maxF:kmh2(31),maxR:2.2,turn:.7,trav:.8,reload:3.6,pen:50,hp:75,crewReal:3,seats:['driver','commander','gunner'],
    armor:{hull:{front:15,side:15,rear:15,top:6},turret:{front:15,side:15,rear:15,top:6}},camo:W2CN,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:4.65,W:2.44,H:2.24,tz:-.05,tw:1.65,th:.75,tl:1.9,gl:1.8,gr:.04,
      w2:{trW:.3,trH:.8,trF:.8,trR:.75,deck:1.45,glacis:.6,lowF:.45,nW:8,wR:.18,bog:1,ret:4,tur:'cyl',bus:1,ins:'cn',coax:0,det:'ru',ru:'t26'}}},
  m3a3cn:{nation:'cn',era:3,year:1943,br:3.3,cls:'ligero',label:'M3A3 Stuart (China)',desc:'Stuart con casco inclinado del 1.er Grupo Provisional de Tanques chino-estadounidense, que peleó en la selva de Birmania en 1944 para reabrir el camino a China.',
    maxF:kmh2(58),maxR:3.2,turn:.9,trav:1.0,reload:3.0,pen:53,hp:85,crewReal:4,seats:['driver','commander','gunner','mg1'],
    armor:{hull:{front:51,side:25,rear:25,top:13},turret:{front:38,side:32,rear:32,top:13}},camo:W2CN,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:4.98,W:2.52,H:2.57,tz:-.1,tw:1.6,th:.85,tl:1.9,gl:1.7,gr:.035,
      w2:{trW:.3,trH:.85,trF:.75,trR:.9,deck:1.6,glacis:.9,lowF:.4,slope:.15,nW:4,wR:.3,bog:1,ret:2,tur:'bevel',bus:1,ins:'cn',aa:1,bmg:.3,det:'us',us:'stuart3'}}},
  m4a4cn:{nation:'cn',era:3,year:1944,br:3.7,cls:'medio',label:'M4A4 Sherman (China)',desc:'Los Sherman chinos de Birmania (1945): con ellos el Ejército chino de la India abrió la ruta de Ledo hasta Yunnan. El 75 mm destruía cualquier tanque japonés.',
    maxF:kmh2(40),maxR:2.8,turn:.7,trav:.9,reload:3.8,pen:101,hp:125,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:90,side:38,rear:38,top:19},turret:{front:76,side:51,rear:51,top:25}},camo:W2CN,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:6.06,W:2.62,H:2.74,tz:.0,tw:1.85,th:.85,tl:2.2,gl:2.8,gr:.05,
      w2:{trW:.42,trH:.95,trF:.85,trR:.95,deck:1.85,glacis:1.15,lowF:.35,slope:.1,nW:6,wR:.26,bog:1,ret:3,nose:'sher',tur:'cast',bus:1,ins:'cn',aa:1,bmg:.35}}},
  // ---- Antitanques ----
  at4732:{nation:'it',era:3,static:1,uses:1,br:3,cls:'cañón',label:'Cannone da 47/32',desc:'El antitanque y cañón de acompañamiento italiano.',
    maxF:0,maxR:0,turn:.25,trav:.4,reload:3.4,pen:50,hp:45,arc:.5,crewReal:4,seats:['gunner','loader','commander','driver'],
    armor:{hull:{front:5,side:2,rear:2,top:2},turret:{front:5,side:2,rear:2,top:2}},camo:W2IT,camoMode:'flat',mgc:8,
    m:{ww1:'gun',L:3.3,W:1.6,H:.9,wr:.4,wheels:0,tz:.4,tw:1.0,th:.6,tl:.4,gl:1.7,gr:.03}},
  at47jp:{nation:'jp',era:3,static:1,uses:1,br:3,cls:'cañón',label:'47 mm Tipo 1',desc:'El antitanque japonés de alta velocidad.',
    maxF:0,maxR:0,turn:.25,trav:.4,reload:3.4,pen:60,hp:45,arc:.5,crewReal:4,seats:['gunner','loader','commander','driver'],
    armor:{hull:{front:5,side:2,rear:2,top:2},turret:{front:5,side:2,rear:2,top:2}},camo:W2JP,camoMode:'flat',mgc:7.7,
    m:{ww1:'gun',L:3.4,W:1.7,H:.95,wr:.4,wheels:0,tz:.4,tw:1.0,th:.6,tl:.4,gl:2.4,gr:.035}},
  at47fr:{nation:'fr',era:3,static:1,uses:1,br:3,cls:'cañón',label:'47 mm SA 37',desc:'El antitanque francés de 1940, de los mejores de su tiempo.',
    maxF:0,maxR:0,turn:.25,trav:.4,reload:3.4,pen:60,hp:45,arc:.5,crewReal:4,seats:['gunner','loader','commander','driver'],
    armor:{hull:{front:5,side:2,rear:2,top:2},turret:{front:5,side:2,rear:2,top:2}},camo:W2FR,camoMode:'flat',mgc:7.5,
    m:{ww1:'gun',L:3.5,W:1.7,H:1.0,wr:.42,wheels:0,tz:.4,tw:1.0,th:.6,tl:.4,gl:2.4,gr:.035}},
  pak36cn:{nation:'cn',era:3,static:1,uses:1,br:3,cls:'cañón',label:'37 mm Pak 36 (China)',desc:'Los antitanques alemanes que compró China antes de la guerra.',
    maxF:0,maxR:0,turn:.25,trav:.4,reload:3,pen:40,hp:45,arc:.5,crewReal:4,seats:['gunner','loader','commander','driver'],
    armor:{hull:{front:5,side:2,rear:2,top:2},turret:{front:5,side:2,rear:2,top:2}},camo:W2CN,camoMode:'flat',mgc:7.92,
    m:{ww1:'gun',L:3.4,W:1.65,H:.85,wr:.4,wheels:0,tz:.4,tw:1.0,th:.6,tl:.4,gl:1.6,gr:.025}}
});
Object.assign(AMMO_DEF,{
  l640:[['Perforante 20 mm Breda','ke',30,830]],
  m1340:[['Perforante 47/32','ke',45,630],['Explosivo 47/32','he',6,250]],
  sem7518:[['Carga hueca 75/18 EP','heat',70,400],['Explosivo 75/18','he',18,450]],
  p40:[['Perforante 75/34','ke',90,700],['Explosivo 75/34','he',18,600]],
  hago:[['Perforante 37 mm Tipo 94','ke',35,575],['Explosivo 37 mm','he',4,575]],
  chiha:[['Perforante 47 mm Tipo 1','ke',60,810],['Explosivo 47 mm','he',6,810]],
  chihe:[['Perforante 47 mm Tipo 1','ke',60,810],['Explosivo 47 mm','he',6,810]],
  chinu:[['Perforante 75 mm Tipo 1','ke',90,680],['Explosivo 75 mm Tipo 90','he',18,680]],
  h39:[['Perforante 37 mm SA38','ke',40,700],['Explosivo 37 mm','he',3,600]],
  s35f:[['Perforante 47 mm SA35','ke',50,660],['Explosivo 47 mm','he',5,590]],
  b1f:[['Perforante 47 mm SA35','ke',50,660],['Obús de casco 75 mm','he',17,470]],
  m4a2fr:[['Perforante 75 mm M61','ke',101,618],['Explosivo 75 mm M48','he',20,463]],
  v6cn:[['Perforante 47 mm (3 libras)','ke',32,440],['Explosivo 47 mm','he',6,440]],
  t26cn:[['Perforante 45 mm BR-240','ke',50,760],['Explosivo 45 mm','he',5,335]],
  m3a3cn:[['Perforante 37 mm M51','ke',53,884],['Explosivo 37 mm','he',4,790]],
  m4a4cn:[['Perforante 75 mm M61','ke',101,618],['Explosivo 75 mm M48','he',20,463]],
  at4732:[['Perforante 47/32','ke',50,630]],
  at47jp:[['Perforante 47 mm','ke',60,810]],
  at47fr:[['Perforante 47 mm','ke',60,855]],
  pak36cn:[['Perforante 37 mm','ke',40,745]]
});
const W2_KEYS3=['l640','m1340','sem7518','p40','hago','chiha','chihe','chinu','h39','s35f','b1f','m4a2fr','v6cn','t26cn','m3a3cn','m4a4cn','at4732','at47jp','at47fr','pak36cn'];
W2_KEYS.push(...W2_KEYS3);
for(const k of W2_KEYS3){ FC[k]={crew:VEH[k].seats.length}; OPTIC[k]=VEH[k].static?[3]:['p40','chinu','m4a2fr','m4a4cn'].includes(k)?[2.5,5]:[2.5,4]; }
FC.l640.autoL=1; Object.assign(FC.m4a2fr,{stab:1}); Object.assign(FC.m4a4cn,{stab:1});
Object.assign(GUN_ERA[3],{it:'at4732',jp:'at47jp',fr:'at47fr',cn:'pak36cn'});
// Guerra Fría y actualidad: antitanque y antiaéreo de los puntos por nación (los que no figuran: M40 y Bofors)
GUN_ERA[5]={ar:'csr105',ctes:'csr105',chaco:'csr105',ru:'mt12'};
const AA_ERA5={ar:'rh202',ctes:'rh202',chaco:'rh202',de:'rh202',cl:'rh202',la:'rh202',ru:'zu23',cn:'zu23'};

/* ---- Apoyo (no se juegan ni aparecen en el árbol: support:1) ----
   Semiorugas que traen infantería a los puntos capturados y antiaéreos que defienden bases y puntos (ver refuerzos.js). */
Object.assign(VEH,{
  ht_de:{nation:'de',era:3,support:1,uses:1,br:3,cls:'ligero',label:'Sd.Kfz. 251 (semioruga)',desc:'El semioruga de los Panzergrenadier: lleva 10 soldados y una MG 34 con escudo.',
    troops:6,auto:{mag:50,rof:.08},maxF:kmh2(50),maxR:3,turn:.85,trav:1.2,reload:5,pen:12,hp:50,crewReal:2,seats:['driver','gunner'],
    armor:{hull:{front:14,side:8,rear:8,top:0},turret:{front:8,side:8,rear:8,top:0}},camo:W2DE,camoMode:'w2de',mgc:7.92,
    m:{ww1:'ht',L:5.8,W:2.1,H:1.75,tz:0,tw:.8,th:.5,tl:.4,gl:.9,gr:.02,ht:{ins:'de'}}},
  ht_al:{nation:'us',era:3,support:1,uses:1,br:3,cls:'ligero',label:'M3 Half-track',desc:'El semioruga aliado: lo usaron Estados Unidos, el Reino Unido y la URSS. Lleva un pelotón y una ametralladora pesada.',
    troops:6,auto:{mag:50,rof:.1},maxF:kmh2(64),maxR:3,turn:.85,trav:1.2,reload:5,pen:20,hp:50,crewReal:2,seats:['driver','gunner'],
    armor:{hull:{front:12,side:6,rear:6,top:0},turret:{front:6,side:6,rear:6,top:0}},camo:W2US,camoMode:'flat',mgc:12.7,
    m:{ww1:'ht',L:6.2,W:2.2,H:2.0,tz:0,tw:.8,th:.5,tl:.4,gl:1.1,gr:.025,ht:{ins:'us'}}},
  aa_de:{nation:'de',era:3,support:1,static:1,uses:1,br:3,cls:'cañón',label:'20 mm Flak 38',desc:'El antiaéreo liviano alemán: 20 mm automático, también terrible contra la infantería.',aa:1,elev:1.45,
    auto:{mag:20,rof:.12},maxF:0,maxR:0,turn:.25,trav:1.4,reload:4,pen:22,hp:40,crewReal:4,seats:['gunner','loader','commander','driver'],
    armor:{hull:{front:5,side:2,rear:2,top:2},turret:{front:6,side:2,rear:2,top:2}},camo:W2DEG,camoMode:'flat',mgc:7.92,
    m:{ww1:'aa',L:3,W:2,H:1.6,tz:0,tw:1,th:.6,tl:.4,gl:1.6,gr:.028}},
  aa_al:{nation:'uk',era:3,support:1,static:1,uses:1,br:3,cls:'cañón',label:'Bofors 40 mm',desc:'El antiaéreo aliado por excelencia, de fabricación sueca: 40 mm automático en cargadores de 4.',aa:1,elev:1.45,
    auto:{mag:8,rof:.5},maxF:0,maxR:0,turn:.25,trav:1.0,reload:3,pen:45,hp:45,crewReal:4,seats:['gunner','loader','commander','driver'],
    armor:{hull:{front:5,side:2,rear:2,top:2},turret:{front:6,side:2,rear:2,top:2}},camo:W2UK,camoMode:'flat',mgc:7.7,
    m:{ww1:'aa',L:3.2,W:2.2,H:1.8,tz:0,tw:1,th:.6,tl:.4,gl:2.2,gr:.035}}
});
Object.assign(AMMO_DEF,{ht_de:[['MG 34 perforante','ke',12,800]],ht_al:[['Browning 12,7 mm','ke',20,850]],aa_de:[['Explosivo 20 mm','he',6,900],['Perforante 20 mm','ke',22,830]],aa_al:[['Explosivo 40 mm','he',10,850],['Perforante 40 mm','ke',45,870]]});
// ---- Piezas de los puntos en la Guerra Fría y la actualidad (30/12/2026; rama «Apoyos»). Solo las usa la IA; modelos en tanda24.js ----
// Datos: Wikipedia, "Model 1968 recoilless gun" (4,2 m, 397 kg, 400 m/s, 200 mm), "M40 recoilless rifle" (3,4 m, 209,5 kg, 503 m/s), "MT-12"
// (caño de 6,3 m, 2,32 m de ancho, 1,6 m de alto, hasta 1.575 m/s), "ZU-23-2" y "Rheinmetall Rh 202" (el montaje doble que usó la Fuerza Aérea Argentina en Malvinas).
{ const chapaF={hull:{front:5,side:2,rear:2,top:2},turret:{front:5,side:2,rear:2,top:2}}, OL=['#5a5f45','#4a4f39','#33372a'], RU5=['#56603c','#47502f','#2f3520'], g=(o,m)=>Object.assign({era:5,static:1,uses:1,br:5,cls:'cañón',maxF:0,maxR:0,turn:.25,trav:.5,hp:50,crewReal:4,seats:['gunner','loader','commander','driver'],armor:JSON.parse(JSON.stringify(chapaF)),camo:OL,camoMode:'flat',mgc:7.62},o,{m:Object.assign({ww1:'gun',L:3.6,W:1.8,H:1.1,wr:.4,wheels:0,tz:0,tw:1,th:.6,tl:.4},m)});
  Object.assign(VEH,{
    csr105:g({nation:'ar',label:'Cañón sin retroceso Czekalski 105 mm',desc:'El antitanque argentino de Río Tercero, modelo 1968. Estuvo en Malvinas. Al tirar larga una nube de polvo para atrás.',reload:9,pen:200,rr:1.6},{gl:2.6,gr:.066}),
    m40rr:g({nation:'us',label:'Cañón sin retroceso M40 de 106 mm',desc:'El antitanque liviano más usado de Occidente, sobre su trípode. Al tirar larga una nube de polvo para atrás.',reload:8,pen:400,rr:1.1},{gl:2.2,gr:.06}),
    mt12:g({nation:'ru',label:'100 mm MT-12 Rapira',desc:'El antitanque soviético de ánima lisa: un caño de más de seis metros y flecha a 1.575 m/s.',reload:6,pen:215,arc:.47,trav:.35,hp:60,camo:RU5},{gl:4.9,gr:.07}),
    zu23:g({nation:'ru',support:1,aa:1,elev:1.5,auto:{mag:50,rof:.1},label:'ZU-23-2 de 23 mm',desc:'El antiaéreo doble soviético de 23 mm: liviano, simple y todavía en servicio en medio mundo.',trav:1.4,reload:5,pen:30,hp:45,camo:RU5},{ww1:'aa',gl:1.9,gr:.022}),
    rh202:g({nation:'de',support:1,aa:1,elev:1.45,auto:{mag:60,rof:.08},label:'Rheinmetall doble de 20 mm',desc:'El antiaéreo doble alemán que la Fuerza Aérea Argentina usó en Malvinas.',trav:1.4,reload:5,pen:32,hp:45},{ww1:'aa',gl:1.75,gr:.02})});
  Object.assign(AMMO_DEF,{csr105:[['Carga hueca 105 mm','heat',200,400]],m40rr:[['Carga hueca M344 106 mm','heat',400,503]],mt12:[['Flecha 100 mm','ke',215,1575],['Carga hueca 100 mm','heat',350,975]],
    zu23:[['Explosivo 23 mm','he',7,970],['Perforante 23 mm','ke',30,970]],rh202:[['Explosivo 20 mm','he',6,1044],['Perforante 20 mm','ke',32,1100]]});
  for(const k of ['csr105','m40rr','mt12','zu23','rh202']){ FC[k]={crew:4,autoL:VEH[k].aa?1:0}; OPTIC[k]=[VEH[k].aa?2:4]; } }
for(const k of ['ht_de','ht_al','aa_de','aa_al']){ FC[k]={crew:VEH[k].seats.length,autoL:1}; OPTIC[k]=[2]; }

/* ---- Antiaéreos autopropulsados (clase 'antiaéreo'): se investigan y compran como los tanques, en las naciones que los tuvieron.
   Tiran a los aviones (bombarderos y transportes con paracaidistas) y destrozan infantería y vehículos livianos. Los tubos suben casi vertical (elev). */
Object.assign(VEH,{
  wirbelwind:{nation:'de',era:3,year:1944,br:3.7,req:'pz4f2',cls:'antiaéreo',label:'Flakpanzer IV Wirbelwind',desc:'Chasis de Panzer IV con una torre abierta de nueve lados y el Flakvierling: cuatro cañones de 20 mm. Unos 100 fabricados para cubrir a las divisiones Panzer de los cazabombarderos aliados.',
    aa:1,elev:1.4,auto:{mag:80,rof:.05},maxF:kmh2(38),maxR:2.5,turn:.7,trav:1.6,reload:6,pen:40,hp:110,crewReal:5,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:80,side:30,rear:20,top:10},turret:{front:16,side:16,rear:16,top:0}},camo:W2DE,camoMode:'w2de',mgc:7.92,
    m:{ww1:'w2',L:5.92,W:2.88,H:2.76,tz:0,tw:1.9,th:.95,tl:1.9,gl:1.6,gr:.03,
      w2:{trW:.4,trH:.9,trF:.95,trR:.85,deck:1.7,glacis:.55,nW:8,wR:.24,bog:1,ret:4,tur:'open',mant:'none',ins:'de',bmg:.4,coax:0,aaN:4,aaSp:.2,det:'de',de:'flak4'}}},
  ostwind:{nation:'de',era:3,year:1944,br:4.0,cls:'antiaéreo',label:'Flakpanzer IV Ostwind',desc:'El sucesor del Wirbelwind: un 37 mm Flak 43 en torre abierta sobre el Panzer IV. Más alcance y un tiro que también perfora blindados livianos.',
    aa:1,elev:1.4,auto:{mag:8,rof:.24},maxF:kmh2(38),maxR:2.5,turn:.7,trav:1.3,reload:4,pen:60,hp:110,crewReal:6,seats:['driver','commander','gunner','loader','mg1'],
    armor:{hull:{front:80,side:30,rear:20,top:10},turret:{front:25,side:25,rear:25,top:0}},camo:W2DE,camoMode:'w2de',mgc:7.92,
    m:{ww1:'w2',L:5.92,W:2.88,H:2.9,tz:0,tw:2.0,th:1.0,tl:2.0,gl:2.6,gr:.04,
      w2:{trW:.4,trH:.9,trF:.95,trR:.85,deck:1.7,glacis:.55,nW:8,wR:.24,bog:1,ret:4,tur:'open',mant:'box',ins:'de',bmg:.4,coax:0,mb:1,det:'de',de:'flak4'}}},
  zsu37:{nation:'ru',era:3,year:1945,br:3.3,req:'t70',cls:'antiaéreo',label:'ZSU-37',desc:'El primer antiaéreo autopropulsado soviético: el automático de 37 mm 61-K en una casamata abierta sobre el chasis del SU-76M. Llegó en los últimos meses de la guerra.',
    aa:1,elev:1.45,auto:{mag:5,rof:.36},maxF:kmh2(45),maxR:3,turn:.85,trav:1.2,reload:3.5,pen:46,hp:75,crewReal:6,seats:['driver','commander','gunner','loader'],
    armor:{hull:{front:25,side:15,rear:15,top:7},turret:{front:15,side:10,rear:10,top:0}},camo:W2RU,camoMode:'flat',mgc:7.62,
    m:{ww1:'w2',L:4.97,W:2.75,H:2.18,tz:-.6,tw:2.1,th:.85,tl:2.1,gl:2.4,gr:.04,
      w2:{trW:.3,trH:.75,trF:.75,trR:.7,deck:1.3,glacis:.9,lowF:.25,nW:6,wR:.28,ret:3,tur:'open',mant:'none',ins:'ru',coax:0,mb:1,det:'ru',ru:'zsu37'}}},
  m16mgmc:{nation:'us',era:3,year:1943,br:3.0,req:'m3stuart',cls:'antiaéreo',label:'M16 MGMC',desc:'El semioruga M3 con el montaje Maxson M45: cuatro ametralladoras de 12,7 mm. Contra la infantería lo llamaban "la picadora de carne".',
    aa:1,elev:1.4,auto:{mag:200,rof:.035},maxF:kmh2(64),maxR:3,turn:.85,trav:1.8,reload:7,pen:22,hp:55,crewReal:5,seats:['driver','commander','gunner','loader'],
    armor:{hull:{front:12,side:6,rear:6,top:0},turret:{front:6,side:6,rear:6,top:0}},camo:W2US,camoMode:'flat',mgc:12.7,
    m:{ww1:'ht',L:6.17,W:2.16,H:2.34,tz:0,tw:.8,th:.5,tl:.4,gl:1.2,gr:.022,ht:{ins:'us',aa:1,m16:1}}},
  crusaderaa:{nation:'uk',era:3,year:1943,br:3.3,req:'crusader3',cls:'antiaéreo',label:'Crusader AA Mk II',desc:'Crusader con una torre abierta y dos Oerlikon de 20 mm. Preparados para el Día D; como los aliados dominaban el aire, muchos terminaron tirándole a la infantería.',
    aa:1,elev:1.4,auto:{mag:120,rof:.07},maxF:kmh2(42),maxR:3,turn:.8,trav:1.5,reload:6,pen:32,hp:95,crewReal:3,seats:['driver','commander','gunner'],
    armor:{hull:{front:51,side:28,rear:28,top:10},turret:{front:14,side:14,rear:14,top:0}},camo:W2UK,camoMode:'flat',mgc:7.7,
    m:{ww1:'w2',L:5.97,W:2.77,H:2.3,tz:.15,tw:1.8,th:.8,tl:1.8,gl:1.8,gr:.03,
      w2:{trW:.38,trH:1.0,trF:.95,trR:.95,deck:1.45,glacis:.6,nW:5,wR:.4,chr:1,ret:0,tur:'open',mant:'none',ins:'uk',coax:0,aaN:2,aaSp:.18,det:'uk',uk:'crusaderaa'}}},
  tase:{nation:'jp',era:3,year:1941,br:3.0,req:'hago',cls:'antiaéreo',label:'Tipo 98 Ta-Se',desc:'Prototipo japonés: el cañón automático de 20 mm Tipo 98 en un chasis liviano de Ke-Ni, con escudo y sin techo. Liviano, rápido y casi sin blindaje.',
    aa:1,elev:1.45,auto:{mag:20,rof:.14},maxF:kmh2(50),maxR:3,turn:.95,trav:1.4,reload:4,pen:30,hp:55,crewReal:4,seats:['driver','commander','gunner','loader'],
    armor:{hull:{front:16,side:12,rear:10,top:6},turret:{front:12,side:6,rear:6,top:0}},camo:W2JP,camoMode:'de',mgc:7.7,
    m:{ww1:'w2',L:4.1,W:2.12,H:2.1,tz:-.4,tw:1.6,th:.6,tl:1.5,gl:1.8,gr:.03,
      w2:{trW:.3,trH:.8,trF:.75,trR:.8,deck:1.4,glacis:.6,lowF:.45,nW:4,wR:.3,bog:1,ret:2,tur:'open',mant:'none',ins:'jp',coax:0,det:'jp',jp:'tase'}}}
});
Object.assign(AMMO_DEF,{
  wirbelwind:[['Explosivo 20 mm Sprgr','he',6,900],['Perforante 20 mm Pzgr 40','ke',40,1050]],
  ostwind:[['Explosivo 37 mm Sprgr','he',8,820],['Perforante 37 mm Pzgr 18','ke',60,770]],
  zsu37:[['Explosivo 37 mm OR-167','he',8,880],['Perforante 37 mm BR-167','ke',46,865]],
  m16mgmc:[['Browning 12,7 mm M2 perforante','ke',22,890]],
  crusaderaa:[['Explosivo 20 mm Oerlikon','he',5,830],['Perforante 20 mm Oerlikon','ke',32,830]],
  tase:[['Explosivo 20 mm Tipo 98','he',5,830],['Perforante 20 mm Tipo 98','ke',30,830]]});
const W2_AA=['wirbelwind','ostwind','zsu37','m16mgmc','crusaderaa','tase'];
W2_KEYS.push(...W2_AA);
for(const k of W2_AA){ FC[k]={crew:VEH[k].seats.length,autoL:1}; OPTIC[k]=[2,4]; }
// Antiaéreos fuera del juego por ahora (29/11/2026, pedido de Sebastián: "todavía estamos dedicados a tierra", sin aviones no tienen sentido):
// no se investigan, no se compran y los bots no los usan. Los datos quedan acá; para volver a activarlos, AA_OFF=false.
const AA_OFF=true, AA_GONE={};   // AA_GONE: los datos sacados, para devolver lo que pagó quien ya tenía uno (aaRefund, 08-progresion.js)
if(AA_OFF) for(const k of W2_AA){ AA_GONE[k]=VEH[k]; delete VEH[k]; const i=W2_KEYS.indexOf(k); if(i>=0) W2_KEYS.splice(i,1); }
// Aumento real de cada mira (Tank Encyclopedia y manuales de época): TZF alemanas 2,5× (Panther/Tiger I tardío 2,5/5×, Tiger II 3/6×), Sfl.ZF de los cazacarros 5×,
// soviéticas TMFD 2,5× y TSh 4×, M70 yanqui 3× y M71 de 5×/4×, británicas No. 30/33 1,9× y No. 50/43 3×
Object.assign(OPTIC,{pz3j:[2.5],pz4f2:[2.5],pz4h:[2.5],stug3g:[5],panther:[2.5,5],tiger1:[2.5,5],tiger2:[3,6],jagdpanther:[5],pz38t:[2.5],
  t70:[2.5],t34:[2.5],kv1:[2.5],kv2:[2.5],bt7:[2.5],t3485:[4],is2:[4],su100:[4],
  m3stuart:[3],m4a1:[3],m10:[3],m4a3e8:[5],m26:[4],m18:[3],m36:[3],m24:[5],
  matilda2:[1.9],crusader3:[1.9],valentine:[1.9],cromwell:[3],churchill7:[3],firefly:[3],comet:[3],achilles:[3]});
COST['antiaéreo']=140;
