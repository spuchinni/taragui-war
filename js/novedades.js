// Novedades (documento de diseño: "cada semana cierra con 3 líneas de qué cambió"). Va después de diario.js.
// Botón 📰 Novedades en el menú principal con un puntito mientras haya una novedad sin ver (tw2_nov = id de la última vista).
// Para sumar una semana: agregar una entrada ARRIBA de todo en NOV (id nuevo, fecha y las líneas en los dos idiomas).
// También pone el lema del juego en la portada del menú. Textos en los dos idiomas acá mismo (data-notr).
(function(){
  const EN=()=>window.LANG==='en';
  const LS=(k,v)=>{ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } };
  const NOV=[
    {id:'2026-12-27b',fecha:'27/12/2026',
     es:['🇺🇸 <b>M1 Abrams rehecho</b> con las medidas del plano: torre baja y larga con las mejillas en cuña, faldones por paños con la rueda motriz a la vista, rejillas del escape atrás, lanzafumígenos, cajones, barandas y canasto cargado. El «Alejandro» también estrena modelo.'],
     en:['🇺🇸 <b>M1 Abrams rebuilt</b> to the blueprint: long, low turret with wedge cheeks, panelled skirts with the drive sprocket showing, rear exhaust grilles, smoke launchers, stowage boxes, rails and a loaded bustle rack. The “Alejandro” gets the new model too.']},
    {id:'2026-12-26f',fecha:'26/12/2026',
     es:['🔥 <b>Tanques destruidos de verdad</b>: la pintura se quema de a poco y quedan óxido, hollín y ceniza; el casco se asienta y a veces pierde la oruga. Si explota la munición, la torre cae dada vuelta, de costado o apoyada sobre el casco, y se ve el agujero que deja. Vale para todos los tanques, y cada familia tiene su final más común.'],
     en:['🔥 <b>Proper tank wrecks</b>: paint burns away bit by bit, leaving rust, soot and ash; the hull settles and sometimes throws a track. If the ammo goes off, the turret lands upside down, on its side or slumped across the hull, and you can see the hole it left. It works for every tank, and each family has its most common ending.']},
    {id:'2026-12-27a',fecha:'27/12/2026',
     es:['💥 <b>Cañones rotos de verdad</b>, en todos los tanques: el tubo revienta y se abre en tiras enruladas, o se corta seco con el borde astillado; la otra mitad cae al suelo con su pintura. Si solo está dañado, queda quemado en el medio.'],
     en:['💥 <b>Properly broken guns</b> on every tank: the barrel bursts open into curled strips, or snaps off with a jagged edge; the other half drops to the ground with its own paint. If it is only damaged, it stays scorched in the middle.']},
    {id:'2026-12-26e',fecha:'26/12/2026',
     es:['🇩🇪 <b>Leopard 2A4 rehecho</b>: torre en cuña con la mira EMES 15 metida en su hueco, los 8 lanzafumígenos por lado, faldones pesados y ondulados, ventiladores del motor, eslabones de repuesto en el glacis y el cañón L44 con su largo real.'],
     en:['🇩🇪 <b>Leopard 2A4 rebuilt</b>: wedge turret with the EMES 15 sight set into its recess, 8 smoke launchers per side, heavy and wavy side skirts, engine fans, spare track links on the glacis and the L44 gun at its true length.']},
    {id:'2026-12-26d',fecha:'26/12/2026',
     es:['🚚 <b>Camión portatanques rehecho</b>: el que te trae cada tanque que desbloqueás ahora es un M1070 más fiel, con trompa y cabina nuevas, cuatro ejes, cuello de cisne con el auxilio y rampas altas atrás.'],
     en:['🚚 <b>Tank transporter rebuilt</b>: the truck that delivers every tank you unlock is now a more faithful M1070, with a new nose and cab, four axles, a gooseneck carrying the spare wheel and tall rear ramps.']},
    {id:'2026-12-26c',fecha:'26/12/2026',
     es:['🇦🇷 <b>TAM y TAM 2C-A2 rehechos</b>: chapa con cantos redondeados, ruedas dobles con bulones, faros, espejos, herramientas, lanzafumígenos, canasto cargado y la puerta de atrás. El TAM de serie ya no lleva faldones, como el de verdad: se ven las ruedas y la oruga completas.'],
     en:['🇦🇷 <b>TAM and TAM 2C-A2 rebuilt</b>: armour with rounded edges, bolted double wheels, headlights, mirrors, tools, smoke launchers, a loaded turret basket and the rear door. The production TAM no longer wears side skirts, just like the real one: you can see all the wheels and the whole track.']},
    {id:'2026-12-26b',fecha:'26/12/2026',
     es:['🎬 <b>Color de cine</b>: sombras con más detalle, arena y nieve que no encandilan, pasto con verde de verdad y un tono propio para cada clima. En Alta, el fuego y las explosiones resplandecen. Se puede apagar en Ajustes.'],
     en:['🎬 <b>Film-look colour</b>: more detail in the shadows, sand and snow that no longer glare, grass in a real green and a tone of its own for each weather. On High, fire and explosions glow. You can turn it off in Settings.']},
    {id:'2026-12-26a',fecha:'26/12/2026',
     es:['⚙️ <b>Orugas y ruedas que se ven girar</b>: los tanques cercanos llevan eslabones de verdad que recorren la oruga, con óxido, barro y metal gastado, y las ruedas tienen barro disparejo que gira con ellas.',
         '☀️ <b>Más luz real en los tanques</b>: el acero refleja el cielo del mapa y, en calidad Alta, las sombras cercanas son mucho más nítidas (Ajustes → Calidad gráfica).'],
     en:['⚙️ <b>Tracks and wheels you can see turning</b>: nearby tanks have real links running around the track, with rust, mud and worn metal, and the wheels carry uneven mud that spins with them.',
         '☀️ <b>More realistic light on tanks</b>: the steel reflects the sky of the map and, on High quality, nearby shadows are much sharper (Settings → Graphics quality).']},
    {id:'2026-12-19a',fecha:'19/12/2026',
     es:['💀 <b>Cámara de muerte como en War Thunder</b>: cuando te destruyen, la cámara gira alrededor de tu tanque, se da vuelta hacia el que te mató y vuela hasta él, que queda marcado en rojo con su nombre, su vehículo y la distancia. El tiro que te mató en rayos X sale al costado. Espacio o clic para saltearla.'],
     en:['💀 <b>War Thunder style kill cam</b>: when you are destroyed, the camera circles your tank, turns towards whoever killed you and flies to them, highlighted in red with their name, vehicle and distance. The X-ray of the killing shot shows at the side. Space or click to skip.']},
    {id:'2026-12-11b',fecha:'11/12/2026',
     es:['🎄 <b>Navidad en el garaje</b> (hasta el 6 de enero): de regalo, el árbol con luces, la guirnalda del galpón y los regalos. Con desafíos se ganan el muñeco de nieve, el hombre de jengibre, el duende, los bastones de caramelo, el reno, el trencito que da vueltas alrededor del árbol, el trineo y Papá Noel con su bolsa. Mirá tu avance en el botón «🎄 Navidad» del garaje; lo que ganes queda para las próximas fiestas.'],
     en:['🎄 <b>Christmas in the garage</b> (until January 6): the lit tree, the hangar string lights and the presents are a gift. Challenges unlock the snowman, the gingerbread man, the elf, the candy canes, the reindeer, the toy train circling the tree, the sleigh and Santa with his sack. Check your progress with the «🎄 Christmas» button in the garage; whatever you earn stays for next year.']},
    {id:'2026-12-11a',fecha:'11/12/2026',
     es:['🛣 <b>Calles de verdad en los mapas de Corrientes</b>: asfalto con bacheo y grietas, cordón y vereda de hormigón en los barrios (cortados en las esquinas) y calles parejas, sin ondas ni escalones en los cruces.',
         '🇦🇷 <b>Ruta Nacional 12</b>: dos carriles de 3,65 m con banquinas pavimentadas, líneas de borde blancas, doble línea amarilla, banquina de tierra, delineadores y carteles (RN 12, máxima 80 y aeropuerto).',
         '🚗 <b>Vehículos civiles</b>: ya no cambian de color al chocarlos o balearlos; solo se queman si se prenden fuego, y entonces quedan oscuros y oxidados. La ametralladora deja agujeros, pincha cubiertas y hace largar vapor al radiador, y un cañonazo a un auto ya destruido lo sigue rompiendo.',
         '🧱 <b>Nada se atraviesa</b>: autos y motos se aplastan, los camiones y colectivos frenan al tanque (si pesa mucho más, los corre despacio) y el acoplado del semi de ADA, las máquinas de la obra y los vehículos del predio de ADA chocan y se pueden destruir.'],
     en:['🛣 <b>Real streets on the Corrientes maps</b>: asphalt with patches and cracks, concrete curbs and sidewalks in the neighbourhoods (cut at the corners) and level streets, with no waves or steps at junctions.',
         '🇦🇷 <b>National Route 12</b>: two 3.65 m lanes with paved shoulders, white edge lines, double yellow centre line, dirt verge, delineators and signs (RN 12, 80 limit and airport).',
         '🚗 <b>Civilian vehicles</b>: they no longer change colour when rammed or shot; they only burn if they catch fire, and then turn dark and rusty. The machine gun leaves holes, punctures tyres and makes the radiator steam, and a shell on an already wrecked car keeps tearing it apart.',
         '🧱 <b>Nothing is see-through anymore</b>: cars and motorbikes get crushed, trucks and buses stop the tank (a much heavier tank pushes them slowly), and the ADA semi-trailer, the roadworks machines and the vehicles at the ADA yard collide and can be destroyed.']},
    {id:'2026-12-09f',fecha:'09/12/2026',
     es:['🚛 <b>Rescate en la Guerra Fría</b>: si te destruyen el motor en un mapa de la Guerra Fría, ahora también podés pedir rescate (H). Sale de tu base el vehículo de rescate, te engancha y te remolca al taller: el <b>Bergepanzer 2</b> sobre el Leopard 1 (Alemania, Brasil y Latinoamérica) el <b>VT-55A</b> sobre el T-55 (la URSS) o el <b>M88A1</b> de EE. UU. (los demás).'],
     en:['🚛 <b>Recovery in the Cold War</b>: if your engine gets destroyed on a Cold War map, you can now call for recovery (H) too. The recovery vehicle leaves your base, hooks you up and tows you to the workshop: the <b>Bergepanzer 2</b> on the Leopard 1 chassis (Germany, Brazil and Latin America) the <b>VT-55A</b> on the T-55 chassis (USSR) or the US <b>M88A1</b> (everyone else).']},
    {id:'2026-12-09e',fecha:'09/12/2026',
     es:['📡 <b>TAM 2C-A2</b>: alerta láser ELAWS. Si un tanque enemigo con telémetro te apunta, suena un pitido y aparece «ALERTA LÁSER» con flechas hacia cada amenaza. Ficha corregida con lo que tiene de verdad: miras COAPS-L con térmica y telémetro láser para el jefe y el apuntador, torre eléctrica estabilizada y faldones.',
         '🎯 <b>Desafío nuevo: la munición nacional en Magdalena</b> (junio de 2026). Con el TAM 2C-A2 y 16 disparos, como en la prueba de Fabricaciones Militares: salen 8 blancos de a uno entre 700 y 1.200 m y hay que acertarle a por lo menos 5.'],
     en:['📡 <b>TAM 2C-A2</b>: ELAWS laser warning. If an enemy tank with a rangefinder aims at you, it beeps and «LASER WARNING» shows up with arrows towards each threat. Data sheet fixed with what it really has: COAPS-L sights with thermal imaging and laser rangefinder for commander and gunner, stabilized electric turret and side skirts.',
         '🎯 <b>New challenge: the national ammunition at Magdalena</b> (June 2026). With the TAM 2C-A2 and 16 shots, as in the Fabricaciones Militares trial: 8 targets pop up one at a time between 700 and 1,200 m and you must hit at least 5.']},
    {id:'2026-12-09d',fecha:'09/12/2026',
     es:['🎖 <b>Desafíos del TAM</b>: en el garaje, con el TAM, el botón Desafíos trae dos pruebas de hechos reales. <b>El TAM en Plaza de Mayo</b> (1977): el prototipo se muestra a la gente; recorré la Avenida de Mayo a paso de desfile, rodeá la Pirámide y frená frente a la Casa Rosada.',
         '🌾 <b>Ejercicio Timbú</b> (Corrientes, 2019): en el Campo General Ávalos, contraataque del monte El Yaguareté a la estancia La Regalona, combustible en el punto logístico y tiro en El Limonal, tirando en movimiento con el cañón estabilizado.'],
     en:['🎖 <b>TAM challenges</b>: in the garage, with the TAM selected, the Challenges button brings two trials based on real events. <b>The TAM at Plaza de Mayo</b> (1977): the prototype is shown to the public; drive down Avenida de Mayo at parade pace, go round the Pirámide and stop in front of the Casa Rosada.',
         '🌾 <b>Exercise Timbú</b> (Corrientes, 2019): at the General Ávalos training ground, counterattack from the El Yaguareté woods to the La Regalona ranch, refuel at the logistics point and shoot at El Limonal on the move with the stabilized gun.']},
    {id:'2026-12-09c',fecha:'09/12/2026',
     es:['📜 <b>Historia del TAM</b>: en el garaje, con el TAM, el TAM 2C-A2 o el VCTP, el botón Historia cuenta cómo nació el Tanque Argentino Mediano, de los requisitos de 1973 y Thyssen-Henschel a TAMSE en Boulogne, Malvinas, la crisis de 1983 y los TAM 2C-A2 que recibió el Regimiento de Caballería de Tanques 8. Todo con fuentes.',
         '🇦🇷 <b>Línea argentina</b>: el TAM 2C-A2 ahora se investiga después del TAM (antes salía directo del Firefly).'],
     en:['📜 <b>TAM history</b>: in the garage, with the TAM, TAM 2C-A2 or VCTP selected, the History button tells how the Argentine Medium Tank was born, from the 1973 requirements and Thyssen-Henschel to TAMSE in Boulogne, the Falklands, the 1983 crisis and the TAM 2C-A2s delivered to the 8th Tank Cavalry Regiment. All with sources.',
         '🇦🇷 <b>Argentine line</b>: the TAM 2C-A2 is now researched after the TAM (it used to come straight after the Firefly).']},
    {id:'2026-12-09b',fecha:'09/12/2026',
     es:['🛠 <b>Guerra Fría: 19 vehículos más rehechos con modelos de referencia</b>: M60A1, Tiran, VCTP, Marder 1A3, Leopard 1, 1V y 1A5, Leopard 2A4, Centurion, Chieftain, M41, Scorpion, Sheridan, PT-76, M113, SK-105 y Patagón (con su torre oscilante), EE-9 Cascavel y Ru 251.',
         '🚗 <b>Autos que se rompen de verdad</b>: un tanque primero empuja el auto y después se le sube, y la chapa se hunde solo donde pasan las orugas; la ametralladora deja cada agujero y astilla los vidrios; el perforante lo atraviesa y el explosivo lo hincha y lo prende fuego. El incendio avanza: humo negro, la pintura se quema de a poco y queda sobre las llantas. Los autos estacionados también.',
         '💥 <b>Artillería en tu base</b>: cuatro cañones emplazados detrás del muro giran, alzan el tubo y disparan de verdad cuando pedís artillería, y el proyectil se ve volar. Si los destruyen, tu bando se queda sin artillería.',
         '✈ <b>Aeródromo</b>: detrás de cada base, fuera del mapa, hay una pista con hangares, torre y aviones. El bombardeo y el B-29 de la nuke despegan de ahí antes de ir al blanco.'],
     en:['🛠 <b>Cold War: 19 more vehicles rebuilt from reference models</b>: M60A1, Tiran, VCTP, Marder 1A3, Leopard 1, 1V and 1A5, Leopard 2A4, Centurion, Chieftain, M41, Scorpion, Sheridan, PT-76, M113, SK-105 and Patagón (with their oscillating turret), EE-9 Cascavel and Ru 251.',
         '🚗 <b>Cars that really break</b>: a tank first shoves the car and then climbs on it, crushing the body only where the tracks pass; machine-gun bullets leave every hole and crack the glass; AP goes through and HE bulges it and sets it on fire. The fire spreads: black smoke, the paint burns away and it ends up on its rims. Parked cars too.',
         '💥 <b>Artillery at your base</b>: four guns dug in behind the wall traverse, elevate and actually fire when you call artillery, and you can see the shell fly. If they are destroyed, your side has no artillery.',
         '✈ <b>Airfield</b>: behind each base, outside the map, there is a runway with hangars, a tower and planes. Air strikes and the nuke B-29 take off from there before heading to the target.']},
    {id:'2026-12-09',fecha:'09/12/2026',
     es:['🛠 <b>Nueve tanques rehechos con modelos de referencia</b>: el TAM y el TAM 2C-A2 (casco Marder con el glacis largo, faldones, torre en cuña, Wegmann y la mira panorámica del 2C), el M60A3 (torre "nariz de aguja", cúpula M19, reflector y canasto), el T-62M y el T-55AM (torre de domo con las cejas de blindaje, KTD-2, 902B y tambores atrás), el Sherman Repotenciado (105 mm con el freno doble grande y los silenciadores del Poyaud), el A7V (la caja que se cierra hacia arriba, en gris de campaña), el Mark I con el camuflaje Solomon de 1916 y la torre del Renault FT.'],
     en:['🛠 <b>Nine tanks rebuilt from reference models</b>: the TAM and TAM 2C-A2 (Marder hull with the long glacis, side skirts, wedge turret, Wegmann launchers and the 2C panoramic sight), the M60A3 ("needle nose" turret, M19 cupola, searchlight and basket), the T-62M and T-55AM (dome turret with the armour brows, KTD-2, 902B and rear drums), the Sherman Repotenciado (105 mm with the big double muzzle brake and the Poyaud mufflers), the A7V (the box that closes in towards the top, in field grey), the Mark I in the 1916 Solomon camouflage and the Renault FT turret.']},
    {id:'2026-12-08b',fecha:'08/12/2026',
     es:['🚛 <b>Rescate y taller de campaña</b> (2ª Guerra): si te destruyen el motor ya no se arregla en el campo. Podés pedir rescate (H): sale de tu base un Bergepanzer 38(t), un M31 o un SU-100 con grúa, te engancha y te remolca al taller, donde cambian el motor y salís como nuevo sin gastar una salida. Mientras te remolcan, la torre sigue tirando. O cambiá de tanque (J): ese vuelve a estar disponible en 90 s.',
         '⚔ <b>Asalto a las bases</b>: cuando tu bando tiene los tres puntos, la base enemiga queda expuesta. Destruí su taller (no pueden rescatar), su radio (sin artillería ni aviones) y su depósito de munición (no reponen): cada uno les saca tickets y si caen los tres, pierden. Las bases están defendidas con antitanques y ametralladoras, y si el enemigo recupera un punto, se cierran otra vez.'],
     en:['🚛 <b>Recovery and field workshop</b> (WWII): if your engine is destroyed it can no longer be fixed in the field. Call a recovery vehicle (H): a Bergepanzer 38(t), an M31 or an SU-100 crane vehicle leaves your base, hooks you up and tows you to the workshop, where they change the engine and you come out like new without spending a sortie. Your turret keeps firing while you are towed. Or switch tank (J): that one is available again in 90 s.',
         '⚔ <b>Base assault</b>: when your side holds all three points, the enemy base is exposed. Destroy its workshop (no recovery), its radio (no artillery or aircraft) and its ammo dump (no resupply): each one costs them tickets and if all three fall, they lose. Bases are defended by anti-tank guns and machine guns, and if the enemy retakes a point they close again.'],
     btn:{es:'▶ Probarlo en una práctica',en:'▶ Try it in a practice',fn:'practicaBase'}},
    {id:'2026-12-08',fecha:'08/12/2026',
     es:['Tanques de Estados Unidos rehechos, más parecidos a los de verdad: M24 Chaffee, M18 Hellcat, M26 Pershing, M4A3E8 "Easy Eight", M10 Wolverine y M36 Jackson (suspensiones, cascos, torres, cañones y estrellas nuevas).',
         'También los alemanes: Panzer 38(t), Panzer III J, Panzer IV F2 y H, StuG III G, Panther A, Tiger I, Jagdpanther y Tiger II.',
         'Y los soviéticos T-34 mod. 1941, T-34-85, SU-100 y KV-1. Además, cada base de despliegue ahora es una base militar: muro de sacos terreros (o gaviones en la Guerra Fría), alambre de púas, torres de vigilancia, carpas, galpón, combustible, red de camuflaje y la bandera de tu bando.'],
     en:['United States tanks remade, closer to the real ones: M24 Chaffee, M18 Hellcat, M26 Pershing, M4A3E8 "Easy Eight", M10 Wolverine and M36 Jackson (new suspensions, hulls, turrets, guns and stars).',
         'German tanks too: Panzer 38(t), Panzer III J, Panzer IV F2 and H, StuG III G, Panther A, Tiger I, Jagdpanther and Tiger II.',
         'And the Soviet T-34 mod. 1941, T-34-85, SU-100 and KV-1. Also, every deployment base is now a military base: sandbag wall (or gabions in the Cold War), barbed wire, watchtowers, tents, a hut, fuel, a camouflage net and your side\'s flag.']},
    {id:'2026-11-29',fecha:'29/11/2026',
     es:['Ahora tenés 2 tanques de reserva en cada nación, los dos de BR bajo: si te destruyen el primero, podés volver a salir con el otro. Los jugadores nuevos los reciben al terminar el entrenamiento.',
         'Los antiaéreos autopropulsados (Wirbelwind, Ostwind, ZSU-37, M16, Crusader AA y Ta-Se) salen del juego por ahora: mientras estemos dedicados a la guerra en tierra no tienen mucho sentido. Van a volver próximamente.',
         'Si habías comprado alguno, te devolvemos tus Yaguaretés. Y los PI que gastaste en investigarlo pasan al siguiente tanque de esa nación.'],
     en:['You now get 2 reserve tanks in every nation, both low BR: if your first one is destroyed, you can go back in with the other. New players get them when they finish the training.',
         'Self-propelled anti-aircraft vehicles (Wirbelwind, Ostwind, ZSU-37, M16, Crusader AA and Ta-Se) are out of the game for now: while we focus on ground warfare they don\'t make much sense. They\'ll be back soon.',
         'If you had bought one, we refunded your Yaguaretés. And the RP you spent researching it go to that nation\'s next tank.']},
    {id:'2026-11-25',fecha:'25/11/2026',
     es:['Mejoras: en el garaje elegís qué investigar de cada tanque (lanzahumos, 2ª y 3ª munición, reparación rápida, munición mejorada, control de tiro). La experiencia del tanque va a la que elegiste.',
         'Despliegue nuevo: mapa grande para elegir la base, la munición con la que salís y la ficha del tanque al pasar el mouse.',
         'Cada tanque sale como mucho 2 veces por partida (el Nahuel, 3).',
         'BT-7 y T-70 rehechos, más parecidos a los de verdad. Y el tanque que comprás al terminar la batalla llega en camión apenas volvés al menú.',
         'Tu progreso queda en la nube aunque no inicies sesión, y nunca se pisa con uno de menos batallas. En Ajustes → Recuperar progreso podés crear un código con PIN para recuperarlo en otro celular o compu sin poner tu mail.'],
     en:['Upgrades: in the garage you choose what to research for each tank (smoke, 2nd and 3rd ammo, fast repair, improved ammo, fire control). The tank\'s XP goes to the one you chose.',
         'New deployment screen: big map to pick your base, the ammo you carry and the tank card when you hover it.',
         'Each tank can deploy at most twice per match (the Nahuel, three times).',
         'BT-7 and T-70 remade, closer to the real ones. And the tank you buy at the end of a battle arrives by truck as soon as you go back to the menu.',
         'Your progress is saved in the cloud even if you don\'t sign in, and it is never overwritten by one with fewer battles. In Settings → Recover progress you can create a code with a PIN to recover it on another phone or PC without your email.']},
    {id:'2026-11-24',fecha:'24/11/2026',
     es:['Al terminar la batalla ya podés comprar el tanque que investigaste, sin salir de la partida. Y llega en camión al garaje cuando volvés, aunque lo hayas comprado en el árbol o en el resumen.',
         'Repaso de todos los tanques: faros, sirenas, antenas, barandas y otras piezas que quedaban en el aire ahora apoyan en la chapa (por ejemplo en el M4A1 Sherman). Los cañones del T-26, BT-5 y M2 llegan hasta la torre.',
         'Trincheras rehechas: paredes de tablones, chapa o tierra hasta el piso, piso de barro con pasarelas, bordo de tierra con sacos terreros seguidos. Antes casi no se veían.',
         'Todos los puntos de los mapas de campo y ciudad tienen trincheras: nido de ametralladora, pozo para el antitanque y una casamata (desde Entreguerras). Al capturar el punto se arman, y los refuerzos que pedís con B vuelven a manejar la ametralladora y el antitanque si el enemigo los destruyó.'],
     en:['When the battle ends you can now buy the tank you researched without leaving the match. And it arrives at your garage by truck when you go back, even if you bought it in the tree or in the summary.',
         'All tanks reviewed: headlights, sirens, antennas, rails and other parts that were floating now sit on the hull (for example on the M4A1 Sherman). The guns of the T-26, BT-5 and M2 now reach the turret.',
         'Trenches remade: walls of planks, corrugated iron or earth down to the floor, a mud floor with duckboards, and an earth parapet topped with continuous rows of sandbags. Before you could barely see them.',
         'Every capture point on the open-field and city maps now has trenches: a machine-gun nest, a pit for the anti-tank gun and a pillbox (from the interwar era on). They get manned when you capture the point, and the reinforcements you call with B take over the machine gun and the anti-tank gun again if the enemy destroyed them.']},
    {id:'2026-11-23',fecha:'23/11/2026',
     es:['Resumen de la batalla nuevo, estilo War Thunder: entra en una sola pantalla, con lo que ganaste arriba, la barra de lo que estás investigando, la experiencia de cada tanque que usaste y las mejoras que se desbloquearon.',
         'El garaje tiene oficina técnica: una mesa de dibujo con el plano del tanque que estás investigando. Y un taller en el galpón, con mecánicos, aparejo y banco de trabajo.',
         'Cuando terminás de investigar un tanque o uno sube de nivel, al volver al garaje lo ves: el plano nuevo en la mesa o la mejora instalada en el taller.',
         'KV-2 e IS-2 rehechos, más parecidos a los de verdad. Las calcomanías y los accesorios quedan pegados a la chapa.'],
     en:['New battle summary, War Thunder style: it fits on one screen, with your rewards on top, the bar of what you are researching, the experience of each tank you used and the upgrades you unlocked.',
         'The garage now has a design office: a drafting table with the blueprint of the tank you are researching. And a workshop in the hangar, with mechanics, a hoist and a workbench.',
         'When you finish researching a tank or one levels up, you see it back in the garage: the new blueprint on the table or the upgrade installed in the workshop.',
         'KV-2 and IS-2 remade, closer to the real ones. Stickers and accessories now sit on the armor.']},
    {id:'2026-11-19',fecha:'19/11/2026',
     es:['Los aviones de apoyo de la 2ª Guerra (ataque aéreo y P-47) suenan con un motor de caza a hélice grabado.','Las semiorugas (Sd.Kfz. 251, M3 y M16) suenan con motor de camión.','El mecánico que baja a reparar ahora suena: cadenas si arregla la oruga, herramientas si arregla el motor o el cañón.','B° Sor Asunta rehecho: casas de barrio con techo de chapa, de tejas o losa con parapeto, tanque de agua, antena, aire acondicionado y galería; frentes con tapial y reja, alambrado o muro, con portón.',
         'Postes de madera de la luz con cruceta, aisladores, transformador y farol de brazo que se prende de noche, cables con comba y acometidas a las casas; si se cae un poste, sus cables quedan en el suelo. Carteles con el nombre de las calles en las esquinas.',
         'Calles de tierra con huellas, charcos y cunetas; Las Margaritas de hormigón con juntas y cordón cuneta; veredas y entradas de autos.',
         'Vehículos nuevos en el tránsito de Corrientes: la Chevrolet C-10, el colectivo urbano con su cartel de línea y una moto clásica.',
         'Las casas de los mapas reales de Corrientes (Itatí, Laguna Brava, Paso de la Patria, el centro y los demás) también pasan a ser casas de barrio, con sus techos, tanques, rejas y cercos.',
         'Trincheras de la 1ª Guerra rehechas: parapeto de sacos terreros trabados, revestimiento de tablones y chapa acanalada, pasarelas de listones, cajones de munición, barriles y escaleras de asalto.',
         'Mapa Av. Independencia (Carrefour): el hipermercado con su galpón, el bloque del cine, la entrada vidriada, el estacionamiento con media sombras y el cartel. Mapa Aeropuerto: la terminal con el hall abovedado, la torre de control, la manga de viento y un avión de línea en la plataforma; el punto A pasa al frente de la terminal.',
         'Mapa Ruta 12 y Av. Independencia: el Monumento a la Virgen de Itatí en la rotonda (columna con las placas, "Virgen de Itatí, bendícenos" y la imagen con su manto celeste y la corona) y la cancha de Boca Unidos del B° 17 de Agosto, con la popular rojo y amarilla, la cabecera, la platea, los arcos y las torres de luz.',
         'Cada tanque nuevo llega a la base arriba de un transporte de tanques Oshkosh: frena, baja las rampas y el tanque baja marcha atrás hasta su lugar (tocá para saltear).',
         'M1 Abrams rehecho: casco más bajo, torre grande y chata con el frente muy inclinado, faldones que dejan ver la mitad de las ruedas, cesto de caños con bolsas y cajones, paneles de alivio en el techo y tapas del motor con rejillas.',
         'Arreglado: las paredes de los edificios salían llenas de puntitos en algunas placas de video (en todos los mapas).'],
     en:['WWII support planes (air strike and P-47) now sound like a real propeller fighter.','Half-tracks (Sd.Kfz. 251, M3 and M16) now sound like trucks.','The mechanic who climbs out to repair now makes sound: chains when fixing the track, tools when fixing the engine or the gun.','Sor Asunta neighborhood rebuilt: houses with corrugated metal, tiled or flat roofs with parapets, water tanks, TV antennas, air conditioners and porches; front walls with railings, chain-link or brick, with gates.',
         'Wooden power poles with crossarms, insulators, transformers and street lights that turn on at night, sagging wires and service drops to the houses; if a pole falls, its wires drop to the ground. Street name signs on the corners.',
         'Dirt streets with tire ruts, puddles and ditches; Las Margaritas paved in concrete with joints and curbs; sidewalks and driveways.',
         'New vehicles in Corrientes traffic: the Chevrolet C-10 pickup, the city bus with its route sign and a classic motorcycle.',
         'Houses on the real Corrientes maps (Itatí, Laguna Brava, Paso de la Patria, downtown and the rest) also become neighborhood houses, with their roofs, water tanks, railings and fences.',
         'WWI trenches rebuilt: interlocking sandbag parapets, plank and corrugated iron revetments, duckboards, ammo crates, barrels and assault ladders.',
         'Av. Independencia (Carrefour) map: the hypermarket with its big shed, the cinema block, glass entrance, shaded parking lot and sign. Airport map: the terminal with its vaulted hall, the control tower, a windsock and an airliner on the apron; point A moves to the front of the terminal.',
         'Ruta 12 & Av. Independencia map: the Our Lady of Itatí monument on the roundabout (plaque-covered column, "Virgen de Itatí, bendícenos" and the statue with her sky-blue mantle and crown) and the Boca Unidos ground in Barrio 17 de Agosto, with the red-and-yellow terrace, the end stand, the side stand, goals and floodlights.',
         'Every new tank now arrives at the base on an Oshkosh tank transporter: it stops, lowers the ramps and the tank backs down to its spot (click to skip).',
         'M1 Abrams rebuilt: lower hull, big flat turret with a steeply sloped front, side skirts that show the lower half of the wheels, tubular bustle rack with bags and boxes, blow-out panels on the roof and engine deck grilles.',
         'Fixed: building walls were covered in little dots on some graphics cards (on every map).']},
    {id:'2026-11-15',fecha:'15/11/2026',
     es:['La ametralladora MAG del TAM, TAM 2C, VCTP, SK-105 y Patagón suena con su grabación propia.','Grabaciones reales para los cañonazos lejanos de la artillería (4 distintos) y para la avioneta.','Vuelven las grabaciones reales del tanque en marcha (motor y orugas), la radio, el impacto en el blindaje y el rebote.','Sonidos nuevos: la escotilla cuando el mecánico baja a reparar y vuelve a subir, la ráfaga de los subfusiles (MP 40, PPSh, Thompson, Sten) y las orugas de los tanques que te pasan cerca.','Celular: el selector de tanques entra en la pantalla sin bajar, los carteles del entrenamiento son más chicos, el botón ☰ Menú (para abandonar) está siempre a mano y ya no se traba la 1ª batalla si cerrás el juego en el medio.','Puente General Belgrano rehecho: pilones en A de 84 m, obenques en abanico y defensas en el mapa del puente, y se ve de fondo desde la Costanera.','Intro nueva: un video de 41 s filmado con el juego, de la 1ª Guerra al TAM, el Puente General Belgrano y la nuke, con música de cuerno y tambores. Sale antes de la portada; desde la segunda vez se saltea con Esc.','Música nueva en el menú.',
         'Luces de freno en los tanques de la Guerra Fría y chirrido de los frenos al frenar (cada tanque con su tono).',
         'Manejo: frenos por tanque (la 1ª Guerra frena mal, la Guerra Fría con discos hidráulicos; los pesados frenan peor), soltar el acelerador deja rodar unos metros y la S frena; en marcha atrás la A lleva la cola a la izquierda, como un auto.',
         'Guerra Fría, segunda tanda: M1 Abrams, Leopard 2A4, Centurion, Chieftain, M113, M551 Sheridan, Scorpion, PT-76B, Marder 1A3, Ru 251, EE-9 Cascavel (con sus 6 ruedas y el bogie boomerang), Tiran-5Sh y el M3 Stuart paraguayo rehechos con el modelo detallado, comparados con modelos de Sketchfab.',
         'Guerra Fría: M60A1 y M60A3, Leopard 1A1, 1A5 y 1V, M41 uruguayo y T-62M rehechos con el modelo detallado (torre "nariz de aguja" del M60, faldones y manga térmica del Leopard, 90 mm Cockerill del M41UR, evacuador a un tercio del T-62).',
         'M10 Wolverine rehecho: torre abierta de verdad con los contrapesos "pico de pato", escudo grande del cañón de 3 pulgadas, la .50 atrás y los bulones del blindaje extra en el casco.',
         'Tripulación a la vista en las torres abiertas (M10, M18, M36 y los antiaéreos): apuntador, cargador y jefe; si cae uno, desaparece.',
         'Las ametralladoras de pivote se tiran desde afuera: en el Sherman, el IS-2, el TAM y otros, el tirador asoma de la escotilla mientras la usa. Y como está expuesto, lo pueden voltear la infantería, las ametralladoras y las esquirlas.',
         'Los soldados sostienen el arma de verdad: culata al hombro y codos doblados al apuntar, el arma cruzada al pecho al caminar y el lanzacohetes al hombro.',
         'Equipo con volumen: cantimplora con su vaso, pala en la funda, mochilas redondeadas y la marmita alemana.',
         'Vecinos sentados en los bancos de las plazas (leyendo o charlando) y grupitos conversando en las veredas; se levantan y escapan si se acerca un tanque o hay tiros.',
         'Mucho más fluido: cada tanque se dibuja en pocas piezas, como en War Thunder (las ruedas siguen girando y copiando los pozos), y cada soldado o civil en una sola pieza con huesos. En una batalla con humo y explosiones, menos de la mitad de trabajo para la placa de video.',
         'Con mucho humo en pantalla, el humo se dibuja a media resolución si en tu PC conviene (lo mide solo) y ahora se funde suave contra el suelo y las paredes.',
         'Más fluido en los combates: el humo, las explosiones, las esquirlas y las trazadoras se dibujan todos juntos (antes cada nube era un objeto aparte) y los cráteres ya no traban el cuadro. Se ve igual.',
         'Guerra Fría: ahora se puede pedir infantería (B): llega un M113 que baja la escuadra en el punto.',
         'Las animaciones de la artillería y del bombardeo salen en todos los mapas y épocas, también si entrás a la partida de otro.',
         'M10 Wolverine, segunda versión: escudo del cañón en cuña, contrapesos en pentágono atrás, la .50 bien alta en su pivote y el interior de la torre (recámara, munición, radio, mira, asientos).'],
     en:['The MAG machine gun on the TAM, TAM 2C, VCTP, SK-105 and Patagón has its own recording.','Real recordings for distant artillery fire (4 different ones) and the propeller plane.','The real recordings are back for the moving tank (engine and tracks), the radio, armor hits and ricochets.','New sounds: the hatch when the mechanic climbs out to repair and back in, submachine gun bursts (MP 40, PPSh, Thompson, Sten) and the tracks of tanks that pass close by.','Mobile: the tank picker fits on screen without scrolling, the training cards are smaller, the ☰ Menu button (to leave) is always at hand and the 1st battle no longer gets stuck if you close the game halfway.','General Belgrano Bridge rebuilt: 84 m A-shaped pylons, fan stay cables and pier fenders on the bridge map, and it shows in the distance from the Costanera.','New intro: a 41-second video filmed in the game, from WWI to the TAM, the General Belgrano Bridge and the nuke, with horn and drum music. It plays before the cover; from the second time on, Esc skips it.','New menu music.',
         'Brake lights on Cold War tanks and brake squeal when braking (each tank with its own pitch).',
         'Driving: brakes per tank (WWI tanks brake poorly, Cold War ones have hydraulic discs; heavies brake worse), releasing the throttle lets the tank roll a few metres and S brakes; in reverse, A swings the tail to the left, like a car.',
         'Cold War, second batch: M1 Abrams, Leopard 2A4, Centurion, Chieftain, M113, M551 Sheridan, Scorpion, PT-76B, Marder 1A3, Ru 251, EE-9 Cascavel (with its 6 wheels and boomerang bogie), Tiran-5Sh and the Paraguayan M3 Stuart rebuilt with the detailed model, compared against Sketchfab models.',
         'Cold War: M60A1 and M60A3, Leopard 1A1, 1A5 and 1V, Uruguayan M41 and T-62M rebuilt with the detailed model (M60 "needle nose" turret, Leopard skirts and thermal sleeve, M41UR Cockerill 90 mm, T-62 fume extractor one third from the muzzle).',
         'M10 Wolverine rebuilt: a real open-top turret with the "duckbill" counterweights, the big 3-inch gun shield, the .50 at the rear and the appliqué armor bosses on the hull.',
         'Visible crew in open-top turrets (M10, M18, M36 and the AA vehicles): gunner, loader and commander; if one is lost, he disappears.',
         'Pintle-mounted machine guns are fired from outside: on the Sherman, IS-2, TAM and others, the gunner pops out of the hatch while using it. Since he is exposed, infantry, machine guns and shrapnel can take him out.',
         'Soldiers hold their weapons properly: stock to the shoulder and bent elbows when aiming, weapon across the chest when walking, and the rocket launcher on the shoulder.',
         'Gear with volume: canteen with its cup, shovel in its cover, rounded packs and the German mess tin.',
         'Townsfolk sitting on park benches (reading or chatting) and small groups talking on the sidewalks; they get up and run if a tank comes close or shooting starts.',
         'Much smoother: each tank is drawn in a few pieces, like in War Thunder (the wheels still spin and follow the bumps), and each soldier or civilian in a single boned piece. In a battle with smoke and explosions, less than half the work for the graphics card.',
         'With lots of smoke on screen, smoke is drawn at half resolution when it helps on your PC (it measures by itself), and it now blends softly into the ground and walls.',
         'Smoother battles: smoke, explosions, debris and tracers are drawn together (each cloud used to be a separate object) and craters no longer stall the frame. Looks the same.',
         'Cold War: you can now call infantry (B): an M113 drops the squad at the point.',
         'The artillery and air strike animations play on every map and era, also when you join someone else\'s battle.',
         'M10 Wolverine, second version: wedge gun shield, pentagonal counterweights at the back, the .50 high on its pintle and the turret interior (breech, ammo, radio, sight, seats).']},
    {id:'2026-11-14b',fecha:'14/11/2026',
     es:['Aviones y cañones de cada país: apoyo aéreo con Ju 87 Stuka, Il-2, P-47, Typhoon y el Northrop 8A-2 argentino; paracaidistas en Ju 52, C-47, Dakota y Li-2; artillería con leFH 18, M-30, M2A1, 25 libras y los Schneider y Bofors argentinos.',
         'Cada ejército con sus armas y cascos: Kar98k, MP 40 y Stahlhelm; Mosin, PPSh y SSh-40; Garand, Thompson y M1; Lee-Enfield, Sten y Brodie; Mauser 1909 argentino. Y los civiles con poses más naturales.',
         'La animación de la artillería y del avión sale la primera vez que la pide tu equipo en cada partida, y una versión corta cuando la pide el enemigo.',
         'Arreglos de lo que reportaron: los postes del telégrafo, faroles, bancos e hidrantes no se veían (quedaban solo los cables en el aire). Postes nuevos, con crucetas, riostras, escalones y aisladores de campana.',
         'Semiorugas de los refuerzos rehechas: Sd.Kfz. 251 y M3 Half-track.',
         'Las animaciones de la artillería y el bombardeo ya no se cortan al tocar una tecla (tienen botón Saltear).',
         'Cuando cae un tripulante, un cartel explica qué pasa y cómo recuperarlo; en un punto propio se recupera aunque no haya infantería cerca.',
         'Las novedades se abren solas cuando hay algo nuevo.'],
     en:['Aircraft and guns for each country: air support with Ju 87 Stuka, Il-2, P-47, Typhoon and the Argentine Northrop 8A-2; paratroopers in Ju 52, C-47, Dakota and Li-2; artillery with leFH 18, M-30, M2A1, 25-pounder and the Argentine Schneider and Bofors.',
         'Each army with its own weapons and helmets: Kar98k, MP 40 and Stahlhelm; Mosin, PPSh and SSh-40; Garand, Thompson and M1; Lee-Enfield, Sten and Brodie; Argentine Mauser 1909. And more natural civilian poses.',
         'The artillery and air support animation plays the first time your team calls it in each battle, and a short version when the enemy does.',
         'Fixes from your reports: telegraph poles, street lamps, benches and hydrants were invisible (only the wires showed). New poles with crossarms, braces, steps and bell insulators.',
         'Reinforcement half-tracks rebuilt: Sd.Kfz. 251 and M3 Half-track.',
         'The artillery and air strike animations no longer stop when you press a key (they have a Skip button).',
         'When a crew member is down, a message explains what happens and how to get him back; in your own point you get crew back even with no infantry nearby.',
         'News opens by itself when there is something new.']},
    {id:'2026-11-14',fecha:'14/11/2026',
     es:['Capítulo TAM, semana 1: nuevo tanque argentino, el Sherman Repotenciado (1978), un Firefly con cañón de 105 mm de Río Tercero y motor diésel.',
         'Botón 📜 Historia con su historia y sus fuentes, del Sherman de 1946 a la crisis del Beagle.',
         'Por ahora está en la línea argentina de la Guerra Fría; la semana que viene esa línea se abre todo el año.'],
     en:['TAM chapter, week 1: a new Argentine tank, the Sherman Repotenciado (1978), a Firefly with a 105 mm gun from Río Tercero and a diesel engine.',
         '📜 History button with its story and sources, from the 1946 Shermans to the Beagle crisis.',
         'For now it is in the Argentine Cold War line; next week that line opens all year round.']},
    {id:'2026-11-13',fecha:'13/11/2026',
     es:['TaraWar ya está en itch.io: spuchinni.itch.io/tarawar.',
         'Abrimos el Discord del juego para armar partidas, avisar errores y proponer ideas (botón 👥 Discord en el menú).',
         'Botón 💬 Dar opinión: lo leo todo.'],
     en:['TaraWar is now on itch.io: spuchinni.itch.io/tarawar.',
         'The game\'s Discord is open: find battles, report bugs and suggest ideas (👥 Discord button in the menu).',
         '💬 Give feedback button: I read everything.']},
    {id:'2026-11-10b',fecha:'10/11/2026',
     es:['Capítulo Nahuel: la historia del primer tanque argentino, con fuentes (botón 📜 Historia en el garaje).',
         'Tres desafíos del Nahuel basados en hechos reales: el desfile del 9 de Julio de 1944, la marcha a San Miguel y la prueba de tiro de 1947 (botón 🎖 Desafíos).',
         'El cañón dañado ahora se ve: quemado, abollado y humeando.',
         'Cuando te queda poca munición, te explica cómo reponerla en un punto de tu bando.',
         'Apoyos: la artillería cuesta 150 puntos y el bombardeo 300; la radio dicta las coordenadas y la primera vez se ve la batería disparando y el bombardero llegando.'],
     en:['Nahuel chapter: the story of the first Argentine tank, with sources (📜 History button in the hangar).',
         'Three Nahuel challenges based on real events: the July 9, 1944 parade, the march to San Miguel and the 1947 firing trial (🎖 Challenges button).',
         'A damaged gun is now visible: burnt, dented and smoking.',
         'When you run low on ammo, you learn how to resupply at a point your side holds.',
         'Support: artillery costs 150 points and air strikes 300; the radio reads out the coordinates, and the first time you see the battery firing and the bomber coming in.']},
    {id:'2026-11-10',fecha:'10/11/2026',
     es:['Arrancamos de cero: se reinició el progreso de todos.',
         'Con 2 victorias después del entrenamiento se abre la Argentina con el Nahuel; después, cada 5 victorias elegís una nación nueva.'],
     en:['Fresh start: everyone\'s progress was reset.',
         'After the training, 2 wins unlock Argentina and the Nahuel; then every 5 wins you choose a new nation.']},
    {id:'2026-11-09',fecha:'9/11/2026',
     es:['Premio diario en ruleta: gira sola al entrar y vuelve a las 0 h.',
         'Primeras batallas: te enseña el punto débil de cada tanque y a usar la mira de lejos.',
         'La munición se desbloquea con el nivel del tanque y en el garaje elegís cuánta llevar.',
         'Cuando te destruyen, la cámara de muerte te muestra el tiro y quién fue. Un tanque nuevo ahora cuesta unas 5 batallas.',
         'La 1ª batalla va por pasos: un tanque cerca para aprender dónde pegar, otro lejos para la mira. Al terminar el entrenamiento (3 batallas) recibís tu primer tanque.'],
     en:['Daily reward wheel: spins on its own when you log in and resets at midnight.',
         'First battles: learn each tank\'s weak spot and how to use the sight at long range.',
         'Ammo unlocks with tank level, and in the garage you choose how much to carry.',
         'When you are destroyed, the death cam shows the shot and who fired it. A new tank now takes about 5 battles.',
         'The first battle goes step by step: a close tank to learn where to hit, a far one for the sight. After the training (3 battles) you get your first tank.']},
    {id:'2026-11-08',fecha:'8/11/2026',
     es:['Elegí tu primer tanque: Sherman, T-34 o Panzer IV, y a pelear en segundos.',
         'Batallas rápidas de 5 minutos (en el garaje podés volver a la batalla grande).',
         'Premio diario: girá la ruleta cada día y ganá Yaguaretés, calcomanías, accesorios o camuflajes. 14 días seguidos = tanque especial.',
         'Panzer IV con sus medidas reales y pintura más prolija en todos los tanques. Se puede jugar sin internet.',
         'TaraWar se enfoca en la 2ª Guerra y en los blindados argentinos: las demás épocas y países quedan guardados por ahora.'],
     en:['Pick your first tank: Sherman, T-34 or Panzer IV, and fight within seconds.',
         'Quick 5-minute battles (switch back to big battles in the garage).',
         'Daily reward: spin the wheel every day for Yaguaretés, stickers, gear or camouflage. 14 days in a row = a special tank.',
         'Panzer IV with real dimensions and cleaner paint on every tank. You can now play offline.',
         'TaraWar now focuses on World War II and Argentine armor: other eras and nations are stored for later.']}];
  const st=document.createElement('style'); st.textContent=`
    #novBox{position:fixed;inset:0;z-index:55;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.72);padding:12px}
    #novBox .card{width:min(640px,96vw);max-height:90vh;overflow:auto;background:rgba(18,20,24,.97);border:2px solid #ffd24a;border-radius:14px;padding:16px 20px;color:#fff;font:600 17px 'Saira Condensed',system-ui,sans-serif}
    #novBox h2{margin:0 0 8px;font:800 30px 'Saira Condensed',system-ui,sans-serif;color:#ffd24a;text-align:center}
    #novBox h3{margin:12px 0 4px;color:#cfc6b0;font-size:16px;letter-spacing:.06em} #novBox ul{margin:0;padding-left:20px} #novBox li{margin:4px 0;line-height:1.3}
    #novBox .novTry{display:block;margin:8px auto 2px;font-size:18px}
    #novBox .x{display:block;margin:14px auto 0;min-width:180px;font-size:20px}
    #novBox .nh{position:sticky;top:-16px;margin:-16px -20px 6px;padding:12px 52px 6px;background:rgba(18,20,24,.98);z-index:1;border-bottom:1px solid rgba(255,210,74,.25)}
    #novBox .nh h2{margin:0}
    #novBox .nx{position:absolute;right:10px;top:10px;width:38px;height:38px;border-radius:50%;border:1px solid #ffd24a;background:#26221a;color:#ffd24a;font:800 22px/1 system-ui;cursor:pointer}
    #novBox .nx:hover{background:#ffd24a;color:#111}
    #introL{display:none} .homeCopy{left:0;right:0;text-align:center;bottom:calc(2px + env(safe-area-inset-bottom,0px))}
    .homeBar{bottom:calc(26px + env(safe-area-inset-bottom,0px))!important}
    .novB{position:relative} .novB i{position:absolute;top:-2px;right:-10px;width:10px;height:10px;border-radius:50%;background:#ff4a36;box-shadow:0 0 0 2px #111}
    .homeTag{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(122px + env(safe-area-inset-bottom,0px));z-index:5;pointer-events:none;white-space:nowrap;
      font:700 20px 'Saira Condensed',system-ui,sans-serif;letter-spacing:.06em;color:#ffd24a;text-shadow:0 2px 6px #000,0 0 2px #000}
    body.movil .homeTag{font-size:14px;bottom:calc(100px + env(safe-area-inset-bottom,0px))}`;
  document.head.appendChild(st);
  const box=document.createElement('div'); box.id='novBox'; box.setAttribute('data-notr',''); document.body.appendChild(box);
  function showNov(){ const L=EN();
    // ✕ fija arriba a la derecha (no hace falta bajar hasta el final para cerrar), Esc o tocar afuera también cierran (22/11/2026, opinión de un jugador de itch.io)
    box.innerHTML=`<div class="card"><div class="nh"><h2>${L?'What\'s new':'Novedades'}</h2><button class="nx" id="novX2" title="${L?'Close':'Cerrar'}" aria-label="${L?'Close':'Cerrar'}">✕</button></div>${NOV.map(n=>`<h3>${n.fecha}</h3><ul>${(L?n.en:n.es).map(x=>`<li>${x}</li>`).join('')}</ul>${n.btn?`<button class="go novTry" data-fn="${n.btn.fn}">${L?n.btn.en:n.btn.es}</button>`:''}`).join('')}
      <button class="go alt x" id="novX">${L?'Close':'Cerrar'}</button></div>`;
    box.style.display='flex'; LS('tw2_nov',NOV[0].id);
    document.getElementById('novX').onclick=document.getElementById('novX2').onclick=closeNov;
    box.querySelectorAll('.novTry').forEach(b=>b.onclick=()=>{ const f=window[b.dataset.fn]; box.style.display='none'; if(typeof f==='function') f(); }); }
  function closeNov(){ if(box.style.display==='none') return; box.style.display='none'; if(state==='menu') mainMenu(); }
  box.addEventListener('click',e=>{ if(e.target===box) closeNov(); });
  document.addEventListener('keydown',e=>{ if(e.code==='Escape'&&box.style.display==='flex'){ e.preventDefault(); e.stopImmediatePropagation(); closeNov(); } },true);
  window.showNov=showNov;
  const _mm=mainMenu; mainMenu=function(){ const r=_mm.apply(this,arguments);
    const bar=document.querySelector('.homeBar'); if(!bar) return r;
    // menú liviano (pedido de Sebastián: "muy cargada"): Jugar, Campaña, Vehículos y Opciones. El Tutorial está en el garaje.
    const tb=document.getElementById('tutB'); if(tb) tb.style.display='none';
    // Novedades: link chico abajo, en lugar de "Ver la intro" (la intro hoy es la portada quieta y se encimaba con Opciones)
    const cp=document.querySelector('.homeCopy'); if(cp){ const b=document.createElement('button'); b.className='introL novB'; b.id='novB'; b.setAttribute('data-notr','');
      b.innerHTML=`📰 ${EN()?'News':'Novedades'}${LS('tw2_nov')!==NOV[0].id?'<i></i>':''}`; b.onclick=showNov; cp.prepend(b); }
    // lema: de qué se trata el juego (no tapa el tanque elegido de las primeras batallas: va más arriba)
    const t=document.createElement('div'); t.className='homeTag'; t.setAttribute('data-notr','');
    t.textContent=EN()?'Argentine armor, from the Nahuel to the TAM · made in Corrientes':'Los blindados argentinos, del Nahuel al TAM · hecho en Corrientes';
    $('panel').appendChild(t);
    // se abre sola al llegar al menú si hay una novedad sin ver (pedido de Sebastián), para todos (también el que recién llega),
    // esperando a que se vaya la portada y a que no haya otra caja abierta (ruleta del premio diario, etc.)
    // el que recién llega no la ve antes de su 1ª batalla (se le abría encima del entrenador)
    if(!novShown&&!autoT&&LS('tw2_nov')!==NOV[0].id){ let n=0; autoT=setInterval(()=>{ n++;
      if(state!=='menu'||!$('playB')){ n=0; return; }   // todavía en la portada o fuera del menú: espera (sigue mirando hasta que se pueda)
      const busy=[...document.querySelectorAll('#dayBox,#natPick,#tkPick,#giftBox,#opBox,#nahBox,#iosGuide')].some(e=>e&&getComputedStyle(e).display!=='none');
      // recién después del entrenamiento (3 batallas): antes se abría igual si el progreso todavía no estaba armado y demoraba la 1ª batalla
      if(!busy&&n>=3){ clearInterval(autoT); autoT=0; const bat=PROG?(typeof progBat==='function'?progBat(PROG):(PROG.stats&&PROG.stats.battles)||0):0, ready=PROG&&!PROG.train&&bat>=3;
        if(ready&&LS('tw2_nov')!==NOV[0].id&&state==='menu'){ novShown=true; showNov(); } } },500); }
    return r; };
  let autoT=0, novShown=false;
})();
