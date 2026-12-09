// Desafíos del TAM (capítulo TAM, semana 3, pedido de Sebastián): dos pruebas sacadas de hechos reales, sin enemigos de países vecinos.
//  1) plaza: 1977, el prototipo del TAM se presenta al público en Plaza de Mayo. Tank Encyclopedia ("Tanque Argentino Mediano") lo ubica
//     el 25 de Mayo de 1977 en Plaza de Mayo; EcuRed y otras fuentes hablan del desfile del 9 de Julio de ese año: el juego lo dice.
//     Recorrer la Avenida de Mayo a paso de desfile (10–20 km/h), sin salirse del carril, rodear la Pirámide y frenar frente a la Casa Rosada.
//  2) timbu: noviembre de 2019, ejercicio "Timbú" de la II Brigada Blindada en el Campo de Instrucción General Ávalos (Corrientes), con
//     el RC Tan 1 «Coronel Brandsen», el 6 y el 7. Fuente: Ejército Argentino, argentina.gob.ar/node/179682 (19/11/2019): contraataque
//     desde el monte El Yaguareté hasta la estancia La Regalona, punto logístico adelantado para cargar combustible y tiro de los tanques
//     en el polígono El Limonal. En El Limonal se tira en movimiento: el cañón del TAM está estabilizado (Tank Encyclopedia).
// Mapas propios "plazamayo" (ciudad del generador con la Casa Rosada, el Cabildo, la Catedral y la Pirámide de Mayo) y "avalos"
// (campo correntino), los dos fuera de la rotación (FOCO.hideMaps). Se juegan con el TAM (hay que tenerlo).
// Premio la primera vez: PI para la Argentina y Yaguaretés; estrellas en PROG.desafios[id] (mismo lugar que los del Nahuel).
(function(){
  const EN=()=>window.LANG==='en', T2=(es,en)=>EN()?en:es;
  // ---------------- mapas ----------------
  const BA={walls:[0xd8ccb4,0xcfc2a6,0xe2d8c2,0xbfb49c,0xd4c6ae,0xc8bca8],roofs:[0x6a6a66,0x5e5e5a,0x74706a,0x80786c]};
  const m_=c=>new THREE.MeshLambertMaterial({color:c});
  WW1_CFG.plazamayo={seed:1977.5,era:5,label:'Plaza de Mayo (Buenos Aires, 1977)',desc:'La Avenida de Mayo, el Cabildo, la Catedral, la Pirámide de Mayo y la Casa Rosada.',
    bx:175,bz:155,sky:0xb4c6d6,fog:[200,640],ground:['#7a776e','#727068','#827e74','#6c6a62'],grass:.08,craters:0,crR:[1,2],front:60,noTrench:1,noRoads:1,posts:0,churn:0,deadTrees:0,
    village:{x:0,z:0,n:0,r:4,...BA},
    woods:[{x:-14,z:9,r:3,n:4,sp:['palmera']},{x:14,z:9,r:3,n:4,sp:['palmera']},{x:-14,z:-9,r:3,n:4,sp:['palmera']},{x:14,z:-9,r:3,n:4,sp:['palmera']}],
    city:{x0:-700,x1:700,z0:-700,z1:700,bw:104,bd:104,street:16,lot:16,h:[13,26],ruin:0,col:0,open:.03,...BA,pave:'#5e5c58',curb:'#a29c90',
      av:[[-760,0,-118,0,30]],skip:[[-55,0,70],[55,0,70]],
      lm:[{x:182,z:0,w:30,d:124,h:16,wall:0xd79a8c,roof:0x6a6662,pad:6,parts:[[0,0,30,124,16],[-2,0,22,26,20],[0,-50,30,24,18],[0,50,30,24,18]],     // Casa Rosada
           extra:y=>{ const m=m_(0xd79a8c), w=m_(0xeee2d4), d=m_(0x3c3a36);
             for(const dz of [-6,-2,2,6]) cyl(worldGroup,.6,.6,8,165,y+4,dz,10,w);                                   // columnas del pórtico central
             box(worldGroup,2,2.4,16,165,y+9.2,0,w); box(worldGroup,1,5,6,166,y+2.5,0,d);                           // dintel y puerta
             for(let dz=-56;dz<=56;dz+=8){ if(Math.abs(dz)<10) continue; box(worldGroup,.3,2.4,1.6,166.9,y+5,dz,d); box(worldGroup,.3,2.4,1.6,166.9,y+11,dz,d); }   // ventanas
             box(worldGroup,3,.5,14,165.8,y+7.6,0,w); }},                                                             // balcón
          {x:-152,z:-74,w:16,d:52,h:11,wall:0xf0ece2,roof:0xb0503a,pad:6,parts:[[0,0,16,52,11],[0,0,9,9,22]],              // Cabildo
           extra:y=>{ const w=m_(0xf0ece2), d=m_(0x3c3a36);
             for(let dz=-22;dz<=22;dz+=5.5){ box(worldGroup,.3,3.6,3,-143.8,y+2,-74+dz,d); box(worldGroup,.3,3.2,3,-143.8,y+7,-74+dz,d); }   // arcos de las dos galerías
             box(worldGroup,6,4,6,-152,y+24,-74,w); cyl(worldGroup,0,2.6,3,-152,y+27.5,-74,8,m_(0xb0503a)); }},       // torre y su remate
          {x:-96,z:92,w:56,d:64,h:19,wall:0xe4dccc,roof:0x6a6e70,pad:6,                                               // Catedral
           extra:y=>{ const w=m_(0xe4dccc);
             for(let i=0;i<12;i++) cyl(worldGroup,.95,1.05,15,-96-22+i*4,y+7.5,57,12,w);                               // las 12 columnas
             const g=new THREE.Shape(); g.moveTo(-25,0); g.lineTo(25,0); g.lineTo(0,7); g.lineTo(-25,0);
             const p=new THREE.Mesh(new THREE.ExtrudeGeometry(g,{depth:3,bevelEnabled:false}),w); p.position.set(-96,y+15,56); worldGroup.add(p);
             box(worldGroup,52,1.4,4,-96,y+15,57.5,w);
             const dm=new THREE.Mesh(new THREE.SphereGeometry(10,16,8,0,Math.PI*2,0,Math.PI/2),m_(0x6a7a72)); dm.position.set(-96,y+21,100); worldGroup.add(dm);
             cyl(worldGroup,10,10,4,-96,y+19,100,16,w); }},
          {x:0,z:0,w:4.4,d:4.4,h:3,wall:0xf2eee6,roof:0xf2eee6,pad:2,hp:1e9,                                          // Pirámide de Mayo
           extra:y=>{ const w=m_(0xf2eee6); cyl(worldGroup,1.3,1.7,12,0,y+9,0,4,w).rotation.y=Math.PI/4; cyl(worldGroup,0,1.3,2.2,0,y+16.1,0,4,w).rotation.y=Math.PI/4;
             cyl(worldGroup,.35,.45,2.6,0,y+18.5,0,8,m_(0xe8e4dc)); box(worldGroup,9,.5,9,0,y+.25,0,m_(0xbab4a8)); }}]},
    zones:[{id:'A',x:-120,z:0,r:12,label:'Avenida de Mayo'},{id:'B',x:-8,z:0,r:14,label:'Plaza de Mayo'},{id:'C',x:30,z:30,r:12,label:'Paseo Colón'}]};
  WW1_CFG.avalos={seed:2019.11,era:5,label:'Campo General Ávalos (Corrientes)',desc:'Campo de instrucción de la II Brigada Blindada en el sur de Corrientes: pastizal, montes de espinillo y algarrobo, palmares de pindó y estancias.',
    bx:175,bz:155,sky:0xb2c8d8,fog:[220,700],ground:['#7f9a4a','#748f44','#8aa452','#6b8540'],grass:1,craters:0,crR:[1,2],front:60,noTrench:1,posts:0,churn:0,deadTrees:0,
    hills:[{x:-110,z:80,r:40,h:1.5},{x:120,z:-40,r:45,h:1.8}],
    village:{x:10,z:-8,n:6,ruin:0,r:12,name:'Estancia La Regalona',walls:['#f0ece2','#e8e2d4','#f4f0e6'],roofs:['#a24a32','#8e4430','#b0583c']},
    woods:[{x:-30,z:-138,r:16,n:40,sp:['espinillo','algarrobo','pindo']},{x:-70,z:-40,r:18,n:40,sp:['espinillo','espinillo','algarrobo']},
      {x:70,z:-110,r:16,n:30,sp:['pindo','espinillo']},{x:-120,z:120,r:20,n:40,sp:['algarrobo','espinillo']},{x:130,z:100,r:18,n:36,sp:['pindo','pindo','espinillo']}],
    zones:[{id:'A',x:0,z:-120,r:14,label:'Monte El Yaguareté'},{id:'B',x:10,z:-8,r:14,label:'Estancia La Regalona'},{id:'C',x:-85,z:55,r:14,label:'Polígono El Limonal'}]};
  WW1_CFG.magdalena={seed:2026.6,era:5,label:'Polígono de Magdalena (Buenos Aires)',desc:'Campo de tiro del Ejército junto al Río de la Plata: pampa baja, talares y bañados.',
    bx:175,bz:155,sky:0xb8c8d6,fog:[260,820],ground:['#86a050','#7a9448','#90aa5a','#72893f'],grass:1,craters:0,crR:[1,2],front:60,noTrench:1,posts:0,churn:0,deadTrees:0,
    village:{x:-30,z:-150,n:4,ruin:0,r:10,name:'Torre de control del polígono',walls:['#e8e4da','#dcd6c8'],roofs:['#6a6e70','#7a7268']},
    woods:[{x:-150,z:60,r:22,n:40,sp:['espinillo','algarrobo']},{x:150,z:40,r:20,n:36,sp:['espinillo']},{x:-120,z:150,r:18,n:30,sp:['espinillo','algarrobo']},{x:130,z:150,r:18,n:30,sp:['espinillo']}],
    zones:[{id:'A',x:-60,z:-110,r:12,label:'Línea de tiro'},{id:'B',x:0,z:40,r:14,label:'Blancos'},{id:'C',x:60,z:120,r:12,label:'Talar'}]};
  for(const k of ['plazamayo','avalos','magdalena']){ const C=ww1Big(WW1_CFG[k]);
    WORLDS[k]={key:k,label:C.label,desc:C.desc,era:5,ww1:true,bx:C.bx,bz:C.bz,sky:C.sky,fog:C.fog,dust:k==='plazamayo'?0x7a746a:0x8a7a5a,cfg:C,h:(x,z)=>ww1Sample(WORLDS[k],x,z),zones:C.zones,
      spawns:{0:[{label:'Base oeste',x:-90,z:-C.spawnZ},{label:'Base este',x:90,z:-C.spawnZ}],1:[{label:'Retaguardia oeste',x:-90,z:C.spawnZ},{label:'Retaguardia este',x:90,z:C.spawnZ}]}};
    WORLDS[k].wxs=['dia']; if(typeof FOCO!=='undefined'&&!FOCO.hideMaps.includes(k)) FOCO.hideMaps.push(k); }

  // ---------------- desafíos ----------------
  const DES=[
    {id:'plaza',date:T2('1977','1977'),t:T2('El TAM en Plaza de Mayo','The TAM at Plaza de Mayo'),
     ctx:T2('1977. El prototipo del TAM, recién llegado de Alemania, se muestra por primera vez a la gente: por la Avenida de Mayo, frente al Cabildo y la Catedral, hasta la Casa Rosada. Tank Encyclopedia lo ubica en Plaza de Mayo el 25 de Mayo; otras fuentes dicen que fue en el desfile del 9 de Julio de ese año.',
            '1977. The TAM prototype, just arrived from Germany, is shown to the public for the first time: down Avenida de Mayo, past the Cabildo and the Cathedral, up to the Casa Rosada. Tank Encyclopedia places it at Plaza de Mayo on May 25; other sources say it was the July 9 parade that year.'),
     goal:T2('Andá a paso de desfile, entre 10 y 20 km/h, sin salirte del carril. Rodeá la Pirámide de Mayo y frená sobre la marca frente a la Casa Rosada.',
             'Drive at parade pace, between 10 and 20 km/h, without leaving the lane. Go round the Pirámide de Mayo and stop on the mark in front of the Casa Rosada.')},
    {id:'timbu',date:T2('Noviembre de 2019','November 2019'),t:T2('Ejercicio Timbú, Corrientes','Exercise Timbú, Corrientes'),
     ctx:T2('Campo de Instrucción General Ávalos, Corrientes. La II Brigada Blindada, con el Regimiento de Caballería de Tanques 1 «Coronel Brandsen», cierra el año: una fuerza de tarea de más de 600 soldados y 80 vehículos contraataca desde el monte El Yaguareté hasta la estancia La Regalona, carga combustible en un punto logístico adelantado y termina tirando con los TAM en el polígono El Limonal.',
            'General Ávalos training ground, Corrientes. The 2nd Armored Brigade, with the 1st Tank Cavalry Regiment «Coronel Brandsen», closes the year: a task force of over 600 troops and 80 vehicles counterattacks from the El Yaguareté woods to the La Regalona ranch, refuels at a forward logistics point and ends with TAM gunnery at the El Limonal range.'),
     goal:T2('1) Llegá a la estancia La Regalona y destruí los blancos. 2) Pará en el punto logístico a cargar combustible. 3) En El Limonal, destruí los blancos tirando en movimiento: el cañón del TAM está estabilizado.',
             '1) Reach the La Regalona ranch and destroy the targets. 2) Stop at the logistics point to refuel. 3) At El Limonal, destroy the targets while moving: the TAM\'s gun is stabilized.')},
    {id:'magda',need:'tam2c',date:T2('Junio de 2026','June 2026'),t:T2('La munición nacional en Magdalena','The national ammunition at Magdalena'),
     ctx:T2('Polígono de Magdalena, Buenos Aires. Fabricaciones Militares termina las pruebas de su munición de 105 mm TP (HESH), hecha en el país, con 16 disparos de tanques TAM y TAM 2C-A2, para armar la tabla balística. Cuatro meses después, los TAM 2C-A2 la usaron tirando en Brasil, en el ejercicio combinado Arandú 2026.',
            'Magdalena range, Buenos Aires. Fabricaciones Militares finishes testing its locally made 105 mm TP (HESH) round with 16 shots from TAM and TAM 2C-A2 tanks, to build the ballistic table. Four months later, the TAM 2C-A2s fired it in Brazil, in the combined exercise Arandú 2026.'),
     goal:T2('Tenés 16 disparos. Salen 8 blancos, de a uno, entre 700 y 1.200 m, y cada uno queda 30 s: medí la distancia con el telémetro láser y acertales a por lo menos 5.',
             'You have 16 shots. 8 targets appear one at a time, between 700 and 1,200 m, and each stays 30 s: range them with the laser rangefinder and hit at least 5.')}];
  const byId=id=>DES.find(d=>d.id===id), rec=()=>{ PROG.desafios=PROG.desafios||{}; return PROG.desafios; };
  const TANK=()=>owned('tam')?'tam':owned('tam2c')?'tam2c':null, NEED=D=>D.need?(owned(D.need)?D.need:null):TANK();
  { const st=document.createElement('style'); st.textContent='body.tamdes #counts{display:none}'; document.head.appendChild(st); }   // sin "aliados contra…": es un ejercicio
  const dbox=document.getElementById('desBox')||(()=>{ const b=document.createElement('div'); b.id='desBox'; b.setAttribute('data-notr',''); document.body.appendChild(b); return b; })();
  const mk=document.getElementById('desMk');
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);

  function list(){ const R=rec(), k=TANK();
    dbox.innerHTML=`<div class="card"><h2>🎖 ${T2('Desafíos del TAM','TAM challenges')}</h2><div class="sub">${T2('Hechos reales de 1977, 2019 y 2026. Se juegan con el TAM y el TAM 2C-A2.','Real events from 1977, 2019 and 2026. Played with the TAM and the TAM 2C-A2.')}</div>
      ${DES.map(d=>`<div class="it"><div><b>${d.t}</b><small>${d.date} · ${d.goal}</small></div><span class="st">${stars(R[d.id]||0)}</span><button class="go" data-d="${d.id}" ${NEED(d)?'':'disabled'}>${T2('Jugar','Play')}</button></div>`).join('')}
      ${k?'':`<p style="color:#ff9a7a">${T2('Necesitás el TAM.','You need the TAM.')}</p>`}${owned('tam2c')?'':`<p style="color:#cfc6b0">${T2('La munición nacional se juega con el TAM 2C-A2.','The national ammunition challenge needs the TAM 2C-A2.')}</p>`}
      <div class="row"><button class="go alt" id="desHist">📜 ${T2('Historia del TAM','TAM history')}</button>${window.desafiosNahuel?`<button class="go alt" id="desNah">🎖 ${T2('Desafíos del Nahuel','Nahuel challenges')}</button>`:''}<button class="go alt" id="desX">${T2('Cerrar','Close')}</button></div></div>`;
    dbox.style.display='flex';
    dbox.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{ dbox.style.display='none'; start(b.dataset.d); });
    document.getElementById('desX').onclick=()=>{ dbox.style.display='none'; };
    document.getElementById('desHist').onclick=()=>{ if(window.tankHist) tankHist('tam'); };
    const n=document.getElementById('desNah'); if(n) n.onclick=()=>window.desafiosNahuel(); }
  window.desafiosTAM=list;
  // garaje: con un tanque de la familia TAM, el botón Desafíos abre los del TAM
  const _rh=renderHangar; renderHangar=function(){ const r=_rh.apply(this,arguments);
    try{ const b=document.getElementById('hgDes'); if(b&&typeof hgSel!=='undefined'&&/^(tam|tam2c|vctp|repot)$/.test(hgSel)) b.onclick=list; }catch(e){}
    return r; };

  // ---------------- utilidades ----------------
  const V3=THREE.Vector3;
  function pathPts(pts){ const P=[]; for(let i=0;i<pts.length-1;i++){ const [ax,az]=pts[i], [bx,bz]=pts[i+1], n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/6));
      for(let j=0;j<n;j++){ const x=ax+(bx-ax)*j/n, z=az+(bz-az)*j/n; P.push(new V3(x,heightAt(x,z),z)); } }
    const L=pts[pts.length-1]; P.push(new V3(L[0],heightAt(L[0],L[1]),L[1])); let acc=0; P[0].s=0; for(let i=1;i<P.length;i++){ acc+=P[i].distanceTo(P[i-1]); P[i].s=acc; } P.len=acc; return P; }
  function nearest(P,p,hint){ let best=0,bd=1e9; const i0=hint==null?1:Math.max(1,Math.floor(hint/6)-8), i1=hint==null?P.length-1:Math.min(P.length-1,i0+40);
    for(let i=i0;i<=i1;i++){ const a=P[i-1], b=P[i], dx=b.x-a.x, dz=b.z-a.z, l=dx*dx+dz*dz; let k=l?((p.x-a.x)*dx+(p.z-a.z)*dz)/l:0; k=clamp(k,0,1);
      const d=Math.hypot(p.x-a.x-dx*k,p.z-a.z-dz*k); if(d<bd){ bd=d; best=a.s+(b.s-a.s)*k; } } return {s:best,d:bd}; }
  const deco=[];
  let flagTex=null; function flagMat(){ if(!flagTex){ const c=document.createElement('canvas'); c.width=96; c.height=64; const g=c.getContext('2d');
      g.fillStyle='#74acdf'; g.fillRect(0,0,96,64); g.fillStyle='#fff'; g.fillRect(0,21,96,22); g.fillStyle='#f6b40e'; g.beginPath(); g.arc(48,32,7,0,7); g.fill(); flagTex=new THREE.CanvasTexture(c); }
    return new THREE.MeshLambertMaterial({map:flagTex,side:THREE.DoubleSide}); }
  const poleMat=new THREE.MeshLambertMaterial({color:0xd8d2c4});
  function flag(x,z,a,h){ const g=new THREE.Group(), y=heightAt(x,z), H=h||5; const pole=new THREE.Mesh(new THREE.CylinderGeometry(.05,.07,H,6),poleMat); pole.position.y=H/2; g.add(pole);
    const f=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.05),flagMat()); f.position.set(.8,H-.6,0); g.add(f); g.position.set(x,y,z); g.rotation.y=a; scene.add(g); deco.push(g); }
  function ring(x,z,r,col){ const m=new THREE.Mesh(new THREE.RingGeometry(r-.6,r,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));
    m.rotation.x=-Math.PI/2; m.position.set(x,heightAt(x,z)+.25,z); scene.add(m); deco.push(m); return m; }
  // gente mirando el desfile: dos mallas instanciadas (cuerpo y cabeza), quieta, solo decoración
  function crowd(spots){ const n=spots.length; if(!n) return; const body=new THREE.InstancedMesh(new THREE.CylinderGeometry(.22,.26,1.25,6),new THREE.MeshLambertMaterial({color:0xffffff}),n),
      head=new THREE.InstancedMesh(new THREE.SphereGeometry(.15,6,4),new THREE.MeshLambertMaterial({color:0xffffff}),n), M=new THREE.Matrix4(), c=new THREE.Color();
    const cloth=[0x2e3a56,0x6a4a3a,0x8a8a86,0x3a5a3a,0xc8c0b0,0x5a3a4a,0x2a2a2a,0x74acdf,0xa04a3a,0xd8cfa8], skin=[0xe0b896,0xc89a78,0xa87a5a,0xf0ccaa];
    spots.forEach(([x,z],i)=>{ const y=heightAt(x,z), s=.9+Math.random()*.2; M.makeScale(s,s,s).setPosition(x,y+.62*s,z); body.setMatrixAt(i,M); body.setColorAt(i,c.setHex(cloth[(Math.random()*cloth.length)|0]));
      M.makeScale(s,s,s).setPosition(x,y+1.4*s,z); head.setMatrixAt(i,M); head.setColorAt(i,c.setHex(skin[(Math.random()*skin.length)|0])); });
    for(const m of [body,head]){ m.instanceMatrix.needsUpdate=true; if(m.instanceColor) m.instanceColor.needsUpdate=true; scene.add(m); deco.push(m); } }
  function clearDeco(){ for(const g of deco) scene.remove(g); deco.length=0; if(mk) mk.style.display='none'; }
  function marker(p,txt){ if(!mk) return; if(!p){ mk.style.display='none'; return; } const v=p.clone().setY(p.y+3).project(camera); let x=(v.x+1)/2*innerWidth, y=(1-v.y)/2*innerHeight;
    if(v.z>1){ x=innerWidth-x; y=innerHeight-24; } x=clamp(x,30,innerWidth-30); y=clamp(y,60,innerHeight-30);
    mk.style.left=x+'px'; mk.style.top=y+'px'; if(mk._t!==txt){ mk._t=txt; mk.innerHTML=`<i></i>${txt}`; } mk.style.display='block'; }
  function placeAt(t,x,z,h){ t.pos.set(x,heightAt(x,z),z); if(h!=null) t.heading=h; t.speed=0; if(t.root){ t.root.position.copy(t.pos); t.root.rotation.y=t.heading; } }
  const FOES=()=>['t55','t62m'].filter(k=>VEH[k]);
  function target(x,z,h,key){ const c=newCrew(T2('Blanco','Target'),1,'ru',false); c.out=true; crews.push(c); const t=spawnCrew(c,key,{label:'',x,z}); t.dummy=true; t.immuneT=0; placeAt(t,x,z,h); t.target0=1; return t; }
  const clock=s=>`${Math.floor(Math.max(0,s)/60)}:${String(Math.max(0,Math.floor(s))%60).padStart(2,'0')}`;

  // ---------------- arranque ----------------
  function start(id){ const D=byId(id), key=D&&NEED(D); if(!D||!key) return; if(!PROG) loadProg();
    clearDeco(); curEra=5; applyEraNations(5); chosenNation='ar'; battleBR=null; startBattle(false,{plaza:'plazamayo',timbu:'avalos',magda:'magdalena'}[id],null,true); battleBR=null;
    tut={desafio:id,tam:1,t0:null,phase:'intro',shots:0};
    infantry.slice().forEach(removeInf); infantry.length=0; tanks.slice().forEach(removeTank);
    crews=[playerCrew]; playerCrew.sp=400; playerCrew.lineup=[key];
    let S;
    if(id==='plaza'){ const P=pathPts([[-660,0],[-120,0],[-60,-4],[-34,-24],[0,-34],[34,-24],[48,-6],[60,0],[150,0]]); tut.P=P; tut.end=new V3(150,heightAt(150,0),0);
      for(let x=-640;x<-130;x+=30) for(const sd of [-1,1]) flag(x,sd*13,Math.PI/2,5);                                           // banderas a los costados de la avenida
      const sp=[]; for(let x=-620;x<-130;x+=1.6) for(const sd of [-1,1]) for(let r=0;r<3;r++) if(Math.random()<.7) sp.push([x+Math.random()*.8,sd*(15.5+r*1.1+Math.random()*.4)]);
      for(let a=0;a<Math.PI*2;a+=.02) for(let r=0;r<2;r++) if(Math.random()<.55){ const R=58+r*1.2; const x=Math.cos(a)*R*1.6, z=Math.sin(a)*R*.95; if(x>95||Math.abs(z)<18) continue; sp.push([x,z]); }
      crowd(sp);
      { const m=new THREE.MeshLambertMaterial({color:0xe8e2d4}), b=new THREE.Mesh(new THREE.BoxGeometry(5,2.2,22),m); b.position.set(162,heightAt(162,0)+1.1,0); scene.add(b); deco.push(b);   // palco
        const c=new THREE.Mesh(new THREE.BoxGeometry(5.4,.3,22.4),new THREE.MeshLambertMaterial({color:0x74acdf})); c.position.set(162,heightAt(162,0)+3.6,0); scene.add(c); deco.push(c);
        for(const dz of [-10,10]) flag(160,dz,0,7); }
      tut.endR=ring(150,0,3,0xffd24a); ring(150,0,1.2,0xffd24a);
      tut.inT=0; tut.totT=0; tut.outT=0; S={x:-660,z:0,h:Math.PI/2}; tut.limit=420; }
    if(id==='timbu'){ const F=FOES();
      tut.stage=0; tut.limit=600;
      tut.obj=new V3(0,0,-80); tut.obj.y=heightAt(0,-80); tut.objR=ring(0,-80,14,0xffd24a);
      tut.log=new V3(-260,0,-210); tut.log.y=heightAt(-260,-210);
      tut.lane=pathPts([[-430,-40],[-430,520]]);
      for(let z=-20;z<=500;z+=60) for(const sd of [-1,1]) flag(-430+sd*12,z,0,4);
      tut.tg1=null; tut.tg3=null; tut.refuel=0;
      S={x:0,z:-600,h:0}; }
    if(id==='magda'){ tut.limit=420; tut.max=16; tut.i=-1; tut.hits=0; tut.wait=3;
      tut.seq=[[760,-.18],[880,.22],[700,.05],[1000,-.3],[1120,.12],[950,.32],[1200,-.08],[1060,-.22]];
      for(let x=-40;x<=40;x+=10) flag(x,-492,0,4); tut.lineR=ring(0,-500,6,0x7ce07c); S={x:0,z:-500,h:0}; }
    player=spawnCrew(playerCrew,key,{label:'',x:S.x,z:S.z}); placeAt(player,S.x,S.z,S.h);
    if(id==='magda'&&player.ammoCount&&player.ammoCount[2]>0) player.ammoIdx=2;   // la HESH, si está desbloqueada
    camYaw=player.heading; camPitch=.02; camDist=14; $('overlay').style.display='none'; document.body.classList.remove('deploy','menu','home'); document.body.classList.add('tut','tamdes');
    { const b=document.getElementById('tutbox'); if(b){ b._t=''; b.innerHTML=`<b>🎖 ${D.t}</b>${D.goal}`; } }
    try{ const h=player.heading; camera.position.set(player.pos.x-Math.sin(h)*14,player.pos.y+5,player.pos.z-Math.cos(h)*14); camera.lookAt(player.pos.x+Math.sin(h)*20,player.pos.y+1,player.pos.z+Math.cos(h)*20); }catch(e){}
    state='lesson'; intro(D); updateHud(); }
  window.startDesafioTAM=start;
  function intro(D){ dbox.innerHTML=`<div class="card"><h2>${D.t}</h2><div class="sub">${D.date}</div><p>${D.ctx}</p><p><b style="color:#ffd24a">${T2('Objetivo','Goal')}:</b> ${D.goal}</p>
      <div class="row"><button class="go" id="desGo">${T2('¡Adelante!','Go!')}</button><button class="go alt" id="desQuit">${T2('Volver','Back')}</button></div></div>`;
    dbox.style.display='flex';
    document.getElementById('desGo').onclick=()=>{ dbox.style.display='none'; tut.phase='run'; tut.t0=now; state='play'; lock(); };
    document.getElementById('desQuit').onclick=()=>{ dbox.style.display='none'; clearBattle(); mainMenu(); }; }
  function end(win,why,nStars){ if(!tut||tut.phase==='end') return; const id=tut.desafio, D=byId(id); tut.phase='end'; state='lesson'; if(mk) mk.style.display='none';
    let extra=''; if(win){ const R=rec(), first=!R[id]; R[id]=Math.max(R[id]||0,nStars||1);
      if(first){ const rp=500, yp=3000; try{ addRP('ar',rp); }catch(e){} PROG.yp=(PROG.yp||0)+yp; extra=`<p>${T2('Premio por cumplirlo la primera vez','First-time reward')}: <b>+${rp} PI</b> ${T2('y','and')} <b>+🐆 ${yp.toLocaleString('es-AR')}</b></p>`; }
      saveProg(); }
    dbox.innerHTML=`<div class="card"><h2>${win?T2('¡Desafío cumplido!','Challenge complete!'):T2('Desafío fallido','Challenge failed')}</h2><div class="sub">${D.t}</div>
      ${win?`<p style="text-align:center;font-size:30px" class="st">${stars(nStars||1)}</p>`:''}<p style="text-align:center">${why}</p>${extra}
      <div class="row"><button class="go" id="desAgain">${T2('Reintentar','Retry')}</button><button class="go alt" id="desBack">${T2('Volver al garaje','Back to hangar')}</button></div></div>`;
    dbox.style.display='flex'; if(document.pointerLockElement) document.exitPointerLock();
    document.getElementById('desAgain').onclick=()=>{ dbox.style.display='none'; clearBattle(); start(id); };
    document.getElementById('desBack').onclick=()=>{ dbox.style.display='none'; clearBattle(); mainMenu(); }; }
  { const _cb=clearBattle; clearBattle=function(){ const d=tut&&tut.tam; clearDeco(); document.body.classList.remove('tamdes'); const o=_cb.apply(this,arguments); if(d){ menuScreen='hangar'; tut=null; } return o; }; }

  // ---------------- lógica ----------------
  const _ut=updateTutorial; updateTutorial=function(dt){ if(!(tut&&tut.tam)) return _ut.apply(this,arguments);
    if(!player||state!=='play'||tut.phase!=='run') return;
    tickets[0]=tickets[1]=400;
    const el=s=>{ const b=document.getElementById('tutbox'); if(b&&b._t!==s){ b._t=s; b.innerHTML=s; } };
    const id=tut.desafio, D=byId(id), tt=now-tut.t0, left=tut.limit-tt, kmh=Math.abs(player.speed)*3.6;
    if(id==='plaza'){ const P=tut.P, q=nearest(P,player.pos,tut.sPl); tut.sPl=q.s; const lane=q.d<6, band=kmh>=10&&kmh<=20, dEnd=Math.hypot(player.pos.x-tut.end.x,player.pos.z-tut.end.z);
      const fin=q.s>P.len-40;
      if(tt>6&&!fin){ tut.totT+=dt; if(band&&lane) tut.inT+=dt; }
      tut.outT=lane?0:tut.outT+dt;
      const pct=Math.round(tut.inT/Math.max(1,tut.totT)*100);
      el(`<b>🎖 ${D.t}</b>${T2('Velocidad','Speed')}: <span style="color:${band?'#7ce07c':'#ff8a6a'}">${Math.round(kmh)} km/h</span> (10–20) · ${T2('a paso de desfile','at parade pace')} ${pct}%${lane?'':` · <b style="display:inline;color:#ff8a6a">${T2('¡volvé al carril!','back to the lane!')} ${Math.ceil(6-tut.outT)} s</b>`}${fin?` · ${T2('a la marca','to the mark')}: ${dEnd.toFixed(1)} m`:''}`);
      marker(fin?tut.end:P[Math.min(P.length-1,Math.floor(q.s/6)+8)],fin?T2('Casa Rosada · frená acá','Casa Rosada · stop here'):T2('Recorrido','Route'));
      if(tut.outT>6) return end(false,T2('Te saliste del recorrido delante de todo el público.','You left the route in front of the whole crowd.'));
      if(player.pos.x>tut.end.x+12) return end(false,T2('Te pasaste del palco: el tanque tenía que frenar frente a la Casa Rosada.','You overshot the stand: the tank had to stop in front of the Casa Rosada.'));
      if(fin&&kmh<.8&&dEnd<10){ tut.stopT=(tut.stopT||0)+dt; if(tut.stopT>1.2){ const s=pct>=88&&dEnd<2.5?3:pct>=70&&dEnd<5?2:1;
          return end(true,T2(`Desfilaste a paso el ${pct}% del recorrido y frenaste a ${dEnd.toFixed(1)} m de la marca.`,`You kept parade pace for ${pct}% of the route and stopped ${dEnd.toFixed(1)} m from the mark.`),s); } } else tut.stopT=0;
      if(left<=0) return end(false,T2('Se acabó el tiempo.','Time is up.')); }
    if(id==='timbu'){ const st=tut.stage;
      if(st===0){ const d=Math.hypot(player.pos.x-tut.obj.x,player.pos.z-tut.obj.z);
        el(`<b>🎖 1/3 · ${T2('Contraataque','Counterattack')}</b>${T2('Llegá a la estancia La Regalona','Reach the La Regalona ranch')} · ${Math.round(d)} m · ⏱ ${clock(left)}`);
        marker(tut.obj,`${T2('Estancia La Regalona','La Regalona ranch')} · ${Math.round(d)} m`);
        if(d<14){ tut.stage=1; tut.objR.material.color.setHex(0x7ce07c); const F=FOES(), eye=eyeOf(player);
          tut.tg1=[[-90,260],[40,330],[150,240]].map(([x,z],i)=>{ for(let tr=0;tr<8&&!los(eye,new V3(x,heightAt(x,z)+1.2,z));tr++) x+=(i-1||1)*25; return target(x,z,Math.PI,F[i%F.length]); });
          hitMsg(T2('¡Objetivo intermedio tomado! Fuerza de ejercicio adelante: destruí los blancos','Intermediate objective taken! Exercise force ahead: destroy the targets'),'#ffd24a'); } }
      if(st===1){ const live=tut.tg1.filter(t=>!t.dead);
        el(`<b>🎖 1/3 · ${T2('Contraataque','Counterattack')}</b>${T2('Blancos','Targets')}: ${3-live.length} / 3 · ${T2('disparos','shots')} ${tut.shots} · ⏱ ${clock(left)}`);
        if(live.length) marker(live[0].pos,`${T2('Blanco','Target')} · ${Math.round(live[0].pos.distanceTo(player.pos))} m`);
        else { tut.stage=2; tut.logR=ring(tut.log.x,tut.log.z,9,0xffd24a); hitMsg(T2('¡Bien! Ahora al punto logístico adelantado','Good! Now to the forward logistics point'),'#7ce07c'); } }
      if(st===2){ const d=Math.hypot(player.pos.x-tut.log.x,player.pos.z-tut.log.z), inside=d<9&&kmh<1;
        if(inside){ tut.refuel+=dt; player.hp=Math.min(player.T.hp,player.hp+player.T.hp*.1*dt); }
        el(`<b>🎖 2/3 · ${T2('Punto logístico','Logistics point')}</b>${inside?`${T2('Cargando combustible y mantenimiento','Refueling and field maintenance')} ${Math.min(100,Math.round(tut.refuel/6*100))}%`:`${T2('Pará adentro del círculo','Stop inside the circle')} · ${Math.round(d)} m`} · ⏱ ${clock(left)}`);
        marker(tut.log,`${T2('Punto logístico','Logistics point')} · ${Math.round(d)} m`);
        if(tut.refuel>=6){ tut.stage=3; tut.logR.material.color.setHex(0x7ce07c); tut.laneR=ring(-430,-40,9,0xffd24a); hitMsg(T2('¡Tanque cargado! Al polígono El Limonal','Tank refueled! On to the El Limonal range'),'#7ce07c'); } }
      if(st===3){ const q=nearest(tut.lane,player.pos), onLane=q.d<12;
        if(!tut.tg3&&onLane&&q.s<60){ const F=FOES(), eye=eyeOf(player); tut.tg3=[];
          [[160,620],[260,760],[360,880],[460,700]].forEach(([dz,dx],i)=>{ let x=-430+dx, z=-40+dz; for(let tr=0;tr<8;tr++){ if(Math.abs(x)<W.bx-25&&los(eye,new V3(x,heightAt(x,z)+1.2,z))) break; x-=40; }
            tut.tg3.push(target(Math.min(x,W.bx-25),z,-Math.PI/2,F[i%F.length])); });
          tut.laneR.material.color.setHex(0x7ce07c); hitMsg(T2('¡Blancos en El Limonal! Tirá sin frenar','Targets at El Limonal! Fire without stopping'),'#ffd24a'); }
        const live=tut.tg3?tut.tg3.filter(t=>!t.dead):null;
        el(`<b>🎖 3/3 · ${T2('Tiro en El Limonal','El Limonal gunnery')}</b>${tut.tg3?`${T2('Blancos','Targets')}: ${4-live.length} / 4 · ${T2('disparos','shots')} ${tut.shots} · ${kmh>=8?`<span style="color:#7ce07c">${T2('en movimiento','moving')}</span>`:`<span style="color:#ff8a6a">${T2('¡no frenes! (8 km/h o más)','keep moving! (8 km/h or more)')}</span>`}`:T2('Entrá a la pista marcada con banderas','Enter the lane marked with flags')} · ⏱ ${clock(left)}`);
        if(live&&live.length) marker(live[0].pos,`${T2('Blanco','Target')} · ${Math.round(live[0].pos.distanceTo(player.pos))} m`); else if(!tut.tg3) marker(tut.lane[0],T2('Polígono El Limonal','El Limonal range'));
        if(live&&!live.length){ const s=tut.shots<=10&&tt<330?3:tut.shots<=15&&tt<450?2:1;
          return end(true,T2(`Ejercicio cumplido en ${clock(tt)} con ${tut.shots} disparos. Tripulación certificada.`,`Exercise complete in ${clock(tt)} with ${tut.shots} shots. Crew certified.`),s); } }
      if(left<=0) return end(false,T2('Se acabó el tiempo del ejercicio.','The exercise ran out of time.')); }
    if(id==='magda'){ const cur=tut.cur;
      if(cur&&(cur.dead||now-tut.tShow>30)){ if(cur.dead) tut.hits++; else { hitMsg(T2('Blanco perdido: se bajó a los 30 s','Target lost: it went down after 30 s'),'#ff8a6a'); removeTank(cur); }
        tut.cur=null; tut.wait=2.5; }
      if(!tut.cur){ tut.wait-=dt; const done=tut.i>=tut.seq.length-1||tut.shots>=tut.max;
        if(done&&tut.wait<=0){ const h=tut.hits; if(h<5) return end(false,T2(`Acertaste ${h} de 8 blancos: hacían falta 5 para la tabla balística.`,`You hit ${h} of 8 targets: 5 were needed for the ballistic table.`));
          return end(true,T2(`Acertaste ${h} de 8 blancos con ${tut.shots} disparos. Tabla balística lista.`,`You hit ${h} of 8 targets with ${tut.shots} shots. Ballistic table done.`),h===8&&tut.shots<=10?3:h>=7?2:1); }
        if(!done&&tut.wait<=0){ tut.i++; const [d,a]=tut.seq[tut.i], F=FOES(), eye=eyeOf(player); let x=player.pos.x+Math.sin(a)*d, z=player.pos.z+Math.cos(a)*d;
          for(let tr=0;tr<6&&!los(eye,new V3(x,heightAt(x,z)+1.2,z));tr++){ x+=(a>0?-1:1)*30; }
          tut.cur=target(clamp(x,-W.bx+25,W.bx-25),clamp(z,-W.bz+25,W.bz-25),Math.PI,F[tut.i%F.length]); tut.tShow=now; hitMsg(`${T2('Blanco','Target')} ${tut.i+1} / 8`,'#ffd24a'); } }
      const c=tut.cur, rem=c?Math.max(0,30-(now-tut.tShow)):0;
      el(`<b>🎖 ${D.t}</b>${T2('Blancos','Targets')}: ${tut.hits} / 8 · ${T2('disparos','shots')} ${tut.shots} / ${tut.max}${c?` · ${T2('se baja en','goes down in')} ${Math.ceil(rem)} s`:''}`);
      if(c) marker(c.pos,`${T2('Blanco','Target')} ${tut.i+1}`); else marker(null);
      if(tut.shots>=tut.max&&c&&!c.dead&&now-(tut.lastShotT||0)>4){ tut.i=tut.seq.length-1; removeTank(c); tut.cur=null; tut.wait=0; }
      if(left<=0) return end(false,T2('Se acabó el tiempo.','Time is up.')); }
  };
  // cualquier impacto de cañón en un blanco lo destruye; en El Limonal solo vale tirando en movimiento
  { const _a=hitTank; hitTank=function(by,hit,dir,pen,kind){ const t=hit&&hit.object&&hit.object.userData.tank;
      if(tut&&tut.tam&&by&&by.isPlayer&&kind==='shell'&&t&&t.target0&&!t.dead){
        if(tut.desafio==='timbu'&&tut.stage===3&&!by._mv){ hitMsg(T2('Tiro no válido: en El Limonal se tira en movimiento','Shot not valid: at El Limonal you fire on the move'),'#ff8a6a'); return; }
        try{ hitMark(hit,1,'Penetración',dir); }catch(e){} destroy(t,by,false); return; }
      return _a.apply(this,arguments); }; }
  { const _fg=fireGun; fireGun=function(t){ if(t&&t.isPlayer) t._mv=Math.abs(t.speed)*3.6>=8; if(tut&&tut.tam&&tut.desafio==='magda'&&t&&t.isPlayer&&tut.shots>=tut.max){ hitMsg(T2('No quedan disparos de prueba','No test rounds left'),'#ff8a6a'); return false; } const r=_fg.apply(this,arguments); if(tut&&tut.tam&&t&&t.isPlayer&&r!==false){ tut.shots++; tut.lastShotT=now; } return r; }; }
})();
