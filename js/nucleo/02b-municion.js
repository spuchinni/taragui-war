/* ---------- Tipos reales de munición (27/12/2026, pedido de Sebastián: "poner el tipo de munición como son realmente y cómo funcionan") ----------
   `kind` (ke, heat, hesh, he) sigue siendo la familia: color del trazador, casilla, IA. Acá va el TIPO, que sale del nombre (o de A.t si se pone a mano):
     L   metros en que la perforación cae a 1/e (0 = no cae). Calibrado con la tabla del 17 libras: APCBC 187→126 mm y APDS 264→189 entre 100 y 2.000 m.
     ric coseno del ángulo desde el que rebota (.34 = 70° de inclinación).
     sl  exponente de la inclinación (1 = espesor en línea; la APCR sufre más las chapas inclinadas).
     in  cuánto rompe adentro (la que lleva carga explota adentro; las de núcleo fino dejan un agujero chico).
   Antes todas las cinéticas eran iguales: perdían un tercio al primer kilómetro y rebotaban a 75°. */
const AMMO_TY={
  ap:    {L:3000, ric:.34,sl:1,  in:.95,es:'perforante sólida (AP)',en:'solid shot (AP)',
    d:'Una bala maciza de acero. Perfora solo con la fuerza del golpe: pierde potencia con la distancia y rebota en los blindajes muy inclinados.',
    e:'A solid steel shot. It pierces by impact alone: it loses power with distance and bounces off steep plates.'},
  apcbc: {L:4800, ric:.29,sl:1,  in:1,  es:'perforante con capuchón (APCBC)',en:'capped shot (APCBC)',
    d:'Bala maciza con dos capuchones: uno blando que evita que se parta al chocar y otro en punta que corta el aire. Llega lejos con fuerza y muerde mejor los blindajes inclinados.',
    e:'Solid shot with two caps: a soft one so it does not shatter on impact, and a pointed one to cut the air. Keeps its power far away and bites sloped plates better.'},
  aphe:  {L:4600, ric:.31,sl:1,  in:1.2,es:'perforante con carga (APHE)',en:'explosive-filled shot (APHE)',
    d:'Bala de acero con una carga chica y espoleta en la cola: primero perfora y después explota adentro. Hace más daño a la tripulación que la maciza.',
    e:'Steel shot with a small charge and a base fuze: it pierces first and then explodes inside. Hurts the crew more than solid shot.'},
  apcr:  {L:2200, ric:.42,sl:1.3,in:.8, es:'subcalibre rígida (APCR)',en:'rigid sub-calibre (APCR)',
    d:'Núcleo fino y durísimo dentro de un cuerpo liviano que vuela entero. De cerca perfora muchísimo; de lejos pierde fuerza rápido y rebota fácil en los blindajes inclinados.',
    e:'A thin, very hard core inside a light body that flies in one piece. Huge penetration up close; it fades quickly with distance and bounces easily off slopes.'},
  apds:  {L:5700, ric:.29,sl:1,  in:.8, es:'subcalibre con casquillo (APDS)',en:'discarding sabot (APDS)',
    d:'Núcleo fino y duro envuelto en un casquillo que se suelta al salir del cañón. Va rapidísimo y casi no se frena. Perfora mucho, pero el agujero es chico y rompe menos adentro.',
    e:'A thin hard core in a sabot that falls away at the muzzle. Very fast and barely slows down. Pierces a lot, but the hole is small and it breaks less inside.'},
  apfsds:{L:15000,ric:.17,sl:1,  in:.9, es:'flecha (APFSDS)',en:'dart (APFSDS)',
    d:'Una flecha larga y pesada con aletas; el casquillo se suelta al salir. Casi no pierde fuerza con la distancia y casi no rebota.',
    e:'A long heavy dart with fins; the sabot falls away at the muzzle. It hardly loses power with distance and hardly ever bounces.'},
  heat:  {L:0,    ric:.17,sl:1,  in:1,  es:'carga hueca (HEAT)',en:'shaped charge (HEAT)',
    d:'Al tocar el blindaje explota y forma un chorro de metal que lo atraviesa. Perfora igual de cerca que de lejos; vuela más lento, así que hay que apuntar más alto.',
    e:'It explodes on contact and forms a jet of metal that goes through the plate. Same penetration at any range; it flies slower, so aim higher.'},
  hesh:  {L:0,    ric:.34,sl:0,  in:1,  es:'cabeza aplastable (HESH)',en:'squash head (HESH)',
    d:'Se aplasta contra el blindaje y explota: no lo perfora, le arranca esquirlas por dentro. No le importa la inclinación, pero sí el espesor.',
    e:'It squashes on the plate and explodes: no hole, but it knocks splinters off the inside. Slope does not matter, thickness does.'},
  he:    {L:0,    ric:0,  sl:1,  in:1,  es:'explosiva (HE)',en:'high explosive (HE)',
    d:'Mucha carga y pared fina: daña por la onda y las esquirlas. Para infantería, cañones, casas y blindados livianos; contra un tanque pesado corta orugas y poco más.',
    e:'Big charge, thin wall: damage by blast and splinters. For infantry, guns, buildings and light armour; against a heavy tank it cuts tracks and little else.'},
  shr:   {L:0,    ric:0,  sl:1,  in:.6, es:'metralla (balines)',en:'shrapnel (balls)',
    d:'Lleva cientos de balines que salen hacia adelante, como una escopeta gigante. Solo sirve contra infantería a la vista.',
    e:'It carries hundreds of balls that fly forward like a giant shotgun. Only useful against infantry in the open.'},
  mg:    {L:2000, ric:.34,sl:1,  in:1,  es:'bala perforante',en:'armour-piercing bullet',
    d:'Bala chica con núcleo de acero, en ráfagas. Solo atraviesa blindajes finos y de cerca.',
    e:'Small steel-cored bullet, fired in bursts. Only goes through thin plates up close.'}};
const ammoTyOf=A=>{ const n=A.n||'', k=A.kind;
  if(k==='heat'||k==='hesh') return k; if(k==='he') return /balines/i.test(n)?'shr':'he';
  if(/APFSDS/.test(n)) return 'apfsds'; if(/APDS/.test(n)) return 'apds'; if(/HVAP|PzGr 40|T30E16|APCR/.test(n)) return 'apcr';
  if(/MG |Lewis|Hotchkiss|Vickers|Browning|DShK|DT 7|\.50|M2 12|Fusil/.test(n)) return 'mg';
  if(/APCBC|M51/.test(n)) return 'apcbc'; if(/ lb|libras|[Ss]ólido|Breda/.test(n)) return 'ap';                                         // británicas: macizas
  if(/PzGr|K\.Gr\.rot|M61|M62|M82|BR-|85 mm|100 mm|122 mm|152 mm|76 mm|47\/32|75\/34|Tipo|45 mm|75 mm|37 mm SA|47 mm SA/.test(n)) return 'aphe';
  return 'ap'; };
function ammoTy(A){ if(!A) return AMMO_TY.ap; if(!A.t||!AMMO_TY[A.t]) A.t=ammoTyOf(A); return AMMO_TY[A.t]; }
const ammoL=A=>{ const L=ammoTy(A).L; return L?(A.L||L):0; };
function ammoPen(A,d){ const L=ammoL(A); return L?A.pen*Math.exp(-Math.max(0,d-100)/L):A.pen; }                                      // A.pen = a 100 m
function ammoEff(A,armor,cos){ return armor/Math.pow(Math.max(cos,.2),ammoTy(A).sl); }
const ammoName=A=>ammoTy(A)[window.LANG==='en'?'en':'es'];
function ammoHow(A){ const y=ammoTy(A), en=window.LANG==='en', r=d=>Math.round(ammoPen(A,d)); return (en?y.e:y.d)+(y.L?(en?` <b>At 500 m: ${r(500)} mm · at 1,000 m: ${r(1000)} mm.</b>`:` <b>A 500 m: ${r(500)} mm · a 1.000 m: ${r(1000)} mm.</b>`):''); }

// hasta qué distancia pasa un blindaje derecho de `mm` (0 = no pasa, Infinity = a cualquiera)
function ammoAlcance(A,mm){ const L=ammoL(A); if(A.kind==='he'||A.pen<mm) return 0; if(!L) return Infinity; const d=100+L*Math.log(A.pen/Math.max(1,mm)); return d>3000?Infinity:Math.max(100,Math.round(d/50)*50); }
// tres rivales de la época con BR parecido, del menos al más blindado, para mostrar qué pasa cada munición
function ammoRivales(k){ const V=VEH[k]; if(!V) return []; const PF=(V.era||5)===3?(['de','it','jp'].includes(V.nation)?['us','uk','ru']:['de']):null, L=Object.keys(VEH).filter(r=>{ const O=VEH[r]; return O.nation!==V.nation&&(!PF||PF.includes(O.nation))&&(O.era||5)===(V.era||5)&&O.armor&&O.armor.hull&&O.armor.turret&&!O.support&&!O.static&&!O.special&&!O.aa&&!/^(aa_|ht_)/.test(r)&&Math.abs(O.br-V.br)<=1.35; })
    .sort((a,b)=>Math.abs(VEH[a].br-V.br)-Math.abs(VEH[b].br-V.br)||(a<b?-1:1)).slice(0,9).sort((a,b)=>VEH[a].armor.hull.front-VEH[b].armor.hull.front);
  const o=[]; for(const i of [0,(L.length-1)>>1,L.length-1]) if(L[i]&&!o.includes(L[i])) o.push(L[i]); return o; }
