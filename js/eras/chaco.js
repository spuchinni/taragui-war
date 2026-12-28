/* ---------- La Guerra del Chaco (1932–1935): los tanques bolivianos y su capítulo de campaña (28/12/2026, pedido de Sebastián) ----------
   Bolivia compró a Vickers-Armstrongs en 1932 tres tanques de 6 toneladas: dos tipo B (matrículas VAE 446 y 447, cañón de 47 mm y ametralladora)
   y uno tipo A (VAE 532, dos torrecitas con ametralladora), más dos tanquetas Carden-Loyd. Paraguay no tuvo tanques: los paró con artillería,
   fosos, minas y monte. Fue la primera guerra de tanques de Sudamérica.
   · Segunda batalla de Nanawa (4–9/7/1933): ataque boliviano al fortín; el 447 quedó fuera de combate. Victoria paraguaya.
   · Campo Vía (10–11/12/1933): el 446 y el tipo A quedaron encerrados en el camino Zenteno–Saavedra y los tomó el RC 7 "San Martín".
   Fuentes: tanks-encyclopedia.com/vickers-mark-e-bolivian-service, en.wikipedia.org (Tank warfare in the Chaco War, Second Battle of Nanawa,
   Campo Vía pocket). Medidas y blindaje: 4,55 × 2,32 × 2,21 m, 7,3 t, 90 hp, 31 km/h, 6–15 mm (el tipo A, llevado a 17 mm).
   Va después de latinoamerica.js (copiaVeh y la bandera `bo`). Los modelos: `vicb` y `dosTorres` en tanda15.js. */
(()=>{
  if(typeof copiaVeh!=='function'||!VEH.v6cn||!NATIONS.la) return;
  // camuflaje boliviano: manchas grandes ocre, verde oscuro y rojo ladrillo con borde negro, también en las ruedas
  // (la textura se repite: las manchas que cruzan un borde siguen del otro lado)
  const CAMO={camo:['#7d6830','#3a4632','#64301f','#6e5c2c'],camoMode:'bo'};
  { const _wp=ww1Paint; ww1Paint=function(cols,mode){ if(mode!=='bo') return _wp.apply(this,arguments); const base=_wp(cols,'flat');
      return (x,s)=>{ base(x,s); const n=5; for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const k=(i+j*2)%5; if(k===0||k===3) continue;   // 2 de cada 5 lugares quedan ocre
          const cx=(i+.5+(Math.random()-.5)*.5+(j%2)*.5)/n*s, cy=(j+.5+(Math.random()-.5)*.4)/n*s, m=11, P=[]; for(let q=0;q<m;q++){ const a=q/m*Math.PI*2, r=s/n*(.5+Math.random()*.32); P.push([Math.cos(a)*r*1.15,Math.sin(a)*r*.85]); }
          for(const ox of [-s,0,s]) for(const oy of [-s,0,s]){ const X=cx+ox, Y=cy+oy; if(X<-s*.3||X>s*1.3||Y<-s*.3||Y>s*1.3) continue; x.beginPath();
            for(let q=0;q<m;q++){ const A=P[q], B=P[(q+1)%m], mx=X+(A[0]+B[0])/2, my=Y+(A[1]+B[1])/2; if(!q){ const Z=P[m-1]; x.moveTo(X+(Z[0]+A[0])/2,Y+(Z[1]+A[1])/2); } x.quadraticCurveTo(X+A[0],Y+A[1],mx,my); }
            x.closePath(); x.fillStyle=cols[k===2?1:k===4?1:2]; x.fill(); x.strokeStyle='rgba(20,17,13,.85)'; x.lineWidth=s/130; x.stroke(); } }
        x.globalAlpha=.2; for(let i=0;i<40;i++){ x.fillStyle='#6a553a'; x.beginPath(); x.ellipse(Math.random()*s,Math.random()*s,6+Math.random()*24,3+Math.random()*9,0,0,7); x.fill(); } x.globalAlpha=1; }; }; }
  copiaVeh('v6_bo','v6cn','la','bo',{label:'Vickers 6 toneladas tipo B (Bolivia)',era:2,year:1932,br:2.3,maxF:kmh2(31),mgc:7.65,...CAMO,
    desc:'Los primeros tanques de Sudamérica en combate: Bolivia compró dos con cañón de 47 mm y pelearon en la Guerra del Chaco, a más de 40 °C. El 447 quedó en Nanawa y el 446 lo capturó Paraguay en Campo Vía.'});
  copiaVeh('v6a_bo','v6cn','la','bo',{label:'Vickers 6 toneladas tipo A (Bolivia)',era:2,year:1932,br:2.0,maxF:kmh2(31),mgc:7.65,pen:14,hp:62,auto:{mag:50,rof:.12},reload:4,arc:2.15,arcC:.75,...CAMO,
    armor:{hull:{front:17,side:13,rear:10,top:6},turret:{front:17,side:13,rear:13,top:6}},
    desc:'El tipo A tiene dos torrecitas con una ametralladora cada una: vos manejás la izquierda y el jefe la derecha. Bolivia compró uno solo; Paraguay lo capturó en 1933 y lo devolvió en los años 90. Está en el Colegio Militar de La Paz.'});
  { const V=VEH.v6a_bo, w=V.m.w2; Object.assign(V.m,{tw:.8,th:.54,tl:.8,gl:.24,gr:.02,tz:.02,H:2.05,numZ:-.05}); Object.assign(w,{dos:1,tx:.432});
    AMMO_DEF.v6a_bo=[['Vickers 7,65 mm perforante','ke',14,840]]; V.ammo=AMMO_DEF.v6a_bo.map(([n,kind,pen,v])=>({n,kind,pen,v,sc:.16}));
    FC.v6a_bo=Object.assign({},FC.v6cn,{autoL:1}); V.autoL=1; }

  // Entreguerras: en esa época "Latinoamérica" es Bolivia; Paraguay aparece solo como rival de la campaña
  Object.assign(NAT_ERA[2],{la:{label:'Bolivia',names:['Sgto. Mamani','Cabo Quispe','Tte. Rojas','Sold. Condori','Sgto. Vargas'],uni:['#8a7a52','#746643','#4f452e']},
    py:{label:'Paraguay',names:['Sgto. Benítez','Cabo Ayala','Tte. Giménez','Sold. Duarte','Sgto. Cáceres'],uni:['#6a6a48','#56573a','#393a27']}});
  Object.assign(GUN_ERA[2],{la:'c75',py:'c75'});   // los dos ejércitos tenían Schneider de 75 mm

  // ---- el mapa del cerco de Campo Vía ----
  WW1_CFG.chaco2={seed:1933.9,era:2,label:'Campo Vía (1933)',desc:'10 de diciembre de 1933: dos divisiones bolivianas quedan cercadas en el monte del Chaco. La única salida es la picada que va del fortín Zenteno a Saavedra, y la caballería paraguaya ya la cortó.',
    bx:175,bz:155,sky:0xcfc6ae,fog:[100,350],ground:['#8f6e4b','#7d5f40','#9a7a53','#725538'],grass:1,craters:25,crR:[1,2.2],front:56,tw:[1.3,1.3],td:1.3,wire:[0,1],trenchSides:[1],churn:.05,deadTrees:4,
    village:{x:0,z:95,n:5,ruin:.3,r:15,name:'Camino a Saavedra',sz:.65,hz:.55,walls:[0xa8845e,0x9a7a56],roofs:[0x8a7a52,0x7a6a48]},
    woods:[...[-78,-34,10,54,98].flatMap((z,j)=>[-126,-82,-38,38,82,126].map((x,i)=>({x:x+(j%2?6:-6),z:z+(i%2?8:-6),r:Math.abs(x)<50?32:40,n:Math.abs(x)<50?42:50,dead:.04,sp:i%3?['quebracho','espinillo','quebracho']:['espinillo','quebracho']})))],
    zones:[{id:'A',x:-80,z:5,r:18,label:'Pajonal'},{id:'B',x:0,z:95,r:19,label:'Camino a Saavedra'},{id:'C',x:85,z:10,r:18,label:'Cañadón'}]};
  { const k='chaco2', C=ww1Big(WW1_CFG[k]); WORLDS[k]={key:k,label:C.label,desc:C.desc,era:2,ww1:true,bx:C.bx,bz:C.bz,sky:C.sky,fog:C.fog,dust:0x9a7a55,cfg:C,h:(x,z)=>ww1Sample(WORLDS[k],x,z),zones:C.zones,
      spawns:{0:[{label:'Base oeste',x:-90,z:-C.spawnZ},{label:'Base este',x:90,z:-C.spawnZ}],1:[{label:'Retaguardia oeste',x:-90,z:C.spawnZ},{label:'Retaguardia este',x:90,z:C.spawnZ}]}}; }

  // ---- el capítulo (los tanques los presta la campaña: son de una nación que se abre más tarde) ----
  const lu={0:['v6_bo','v6a_bo'],1:['v6_bo']}, plu=['v6_bo','v6a_bo'];   // Paraguay no tenía tanques (nFoe 0): defienden sus cañones y su infantería
  CAMPAIGN.splice(CAMPAIGN.findIndex(c=>c.era===2),0,{era:2,title:'La Guerra del Chaco',anios:'1932–1935',presta:1,missions:[
    {id:'nanawa',date:'4 de julio de 1933',title:'Nanawa',map:'chaco',ally:'la',foe:'py',plu,lu,nAlly:2,nFoe:0,guns:[1,4],squads:[4,6],tickets:[400,400],wx:'dia',
      ctx:'El general Kundt lanza a unos 7.000 bolivianos contra el fortín Nanawa, defendido por el coronel Luis Irrazábal. Por primera vez en Sudamérica atacan tanques: los Vickers de 6 toneladas y las tanquetas Carden-Loyd. Las trincheras, la artillería y el calor los frenan; uno de los Vickers queda destruido frente al fortín.',
      goal:'Tomá el fortín Nanawa y sostenelo un minuto. Acá Bolivia perdió: abrí el camino por las picadas, callá los cañones Schneider y no te separes de la infantería.',
      tip:'Un impacto directo de 75 mm te destruye. Paraguay no tiene tanques: buscá primero sus cañones, atacalos desde el costado y usá las ametralladoras contra las trincheras.',
      obj:{type:'take',zones:['B'],hold:60,time:1080}},
    {id:'campovia',date:'10 de diciembre de 1933',title:'Campo Vía: romper el cerco',map:'chaco2',ally:'la',foe:'py',plu,lu,nAlly:1,nFoe:0,guns:[0,4],squads:[3,6],tickets:[300,400],wx:'dia',
      ctx:'El coronel Estigarribia cierra el cerco sobre dos divisiones bolivianas. Los dos Vickers que quedan intentan salir por el camino de Zenteno a Saavedra, pero lo encuentran cortado por la caballería del regimiento San Martín. Pelean unas dos horas y los capturan. Unos 7.000 bolivianos caen prisioneros.',
      goal:'Hacé lo que ese día no se pudo: llegá con tu tanque hasta el camino a Saavedra antes de que se cierre el cerco.',
      tip:'La picada del medio es el camino más corto y el más vigilado. El monte te tapa, pero también esconde a los cañones: avanzá de a poco y tirá primero.',
      obj:{type:'reach',zone:'B',time:900}}]});
})();
