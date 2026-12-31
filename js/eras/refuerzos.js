/* ---------- Puntos fortificados, refuerzos, antiaéreos y refugiados (pedidos de Sebastián) ----------
   - Al capturar un punto, el bando lo fortifica: nido de ametralladora con sacos terreros, un cañón antitanque y (2ª Guerra) un antiaéreo.
   - Después llegan refuerzos de infantería al punto: un avión de transporte que tira paracaidistas o un semioruga que baja a los soldados.
     Los dos se pueden destruir antes de que lleguen (el avión, con antiaéreos o con la ametralladora y el cañón de los tanques).
   - Antiaéreos (Flak 38, Bofors 40 mm) en las bases y en los puntos: les tiran a los aviones enemigos (bombarderos y transportes).
   - Refugiados: civiles, carros y bicicletas que salen de los pueblos y escapan hacia los costados del mapa.
   Todo lo decide el anfitrión (o la PC sin red); los invitados ven los tanques (semiorugas y antiaéreos) por la sincronización normal. */
const transports=[], chutes=[], fortProps=[], refPending=[];
const axisOf=team=>eraSide(W.era||3,teamNation(team))===1;
const baseOf=team=>{ const B=W.sp[team]; return {x:B.reduce((a,s)=>a+s.x,0)/B.length,z:B.reduce((a,s)=>a+s.z,0)/B.length}; };
// Un cañón (antitanque o antiaéreo) fijo, manejado por la IA, que no reaparece
// antiaéreos en toda época con ataque aéreo (30/12/2026: ahora los cazas los pilotea el jugador); los mapas reales no tienen W.era (Guerra Fría)
const aaEra=()=>W.era===3||((W.era||5)>=4&&RULE().sup.air);
const aaKey=team=>(W.era||5)===5&&typeof AA_ERA5!=='undefined'?AA_ERA5[teamNation(team)]||'aa_al':axisOf(team)?'aa_de':'aa_al';   // qué antiaéreo usa cada bando
function rfGun(team,key,x,z,h,label,fijo){ if(!key||!VEH[key]) return null; const nat=teamNation(team), c=newCrew(label,team,nat,false); c.lineup=[key]; c.gun=true;
  const p=fijo?{x,z}:findSpawnPos({x,z}); c.uses[key]=1; c.spawns=1; const t=makeTank(c,key,p.x,p.z,h); t.immuneT=0; c.tank=t; c.respawnT=1e9; crews.push(c); return t; }
const sandMat=new THREE.MeshLambertMaterial({color:0x9a8a64}), sandGeo=new THREE.BoxGeometry(.7,.28,.38);
function sandRing(x,z,r,open){ const g=new THREE.Group(), y=heightAt(x,z); scene.add(g); fortProps.push(g);
  for(let row=0;row<3;row++) for(let i=0;i<14;i++){ const a=i/14*Math.PI*2+(row%2)*.22; if(Math.abs(wrap(a-open))<.5) continue; const b=new THREE.Mesh(sandGeo,sandMat);
    b.position.set(x+Math.cos(a)*r,y+.14+row*.26,z+Math.sin(a)*r); b.rotation.y=-a+Math.PI/2+rand(-.1,.1); b.castShadow=b.receiveShadow=true; g.add(b); }
  return g; }
// Ametralladora pesada montada en el nido, según la nación: MG 34 en trípode (Alemania, Italia), Maxim con ruedas y escudo (URSS, China),
// Vickers enfriada por agua (Reino Unido, Francia) o Browning en trípode (EE. UU., Japón, Argentina)
const nestMat=new THREE.MeshLambertMaterial({color:0x2a2a28}), nestGreen=new THREE.MeshLambertMaterial({color:0x4a5236});
function nestMG(nat,x,z){ const g=new THREE.Group(), y=heightAt(x,z); g.position.set(x,y,z); scene.add(g); fortProps.push(g);
  const type=(W.era||5)===5?(['de','it','ar','cl'].includes(nat)?'mg34':'browning'):['ru','cn'].includes(nat)?'maxim':['uk','fr'].includes(nat)?'vickers':['de','it'].includes(nat)?'mg34':'browning';
  const top=new THREE.Group(); top.position.y=type==='maxim'?.55:.78; g.add(top);
  if(type==='maxim'){ for(const sx of [-.32,.32]){ const w=cyl(g,.24,.24,.06,sx,.24,-.15,12,nestMat); w.rotation.z=Math.PI/2; } box(g,.7,.05,.1,0,.24,-.15,nestMat); rod(g,[0,.24,-.15],[0,.08,-.9],nestMat,1.5);
    box(top,.5,.42,.03,0,.18,.32,nestGreen); }                                                                 // ruedas, cola y escudo
  else for(const [a,l] of [[0,.95],[2.3,.85],[-2.3,.85]]) rod(g,[0,top.position.y,0],[Math.sin(a)*l*.7,0,Math.cos(a)*l*.7],nestMat,1.4);   // trípode
  const jk=type==='maxim'||type==='vickers', len=type==='mg34'?1.1:1.0;
  box(top,.1,.14,.42,0,.05,-.05,nestMat);                                                                      // cajón de mecanismos
  if(jk){ const j=cyl(top,.065,.065,.62,0,.05,.45,10,type==='maxim'?nestGreen:nestMat); j.rotation.x=Math.PI/2; }  // camisa de agua
  const b=cyl(top,type==='mg34'?.03:.018,.018,len,0,.05,len/2+.12,8,nestMat); b.rotation.x=Math.PI/2;
  box(top,.04,.08,.2,0,-.02,-.33,nestMat); box(top,.12,.14,.2,.13,-.04,0,nestGreen);                            // empuñaduras y caja de munición
  box(g,.3,.2,.18,.45,.1,-.4,nestGreen); box(g,.3,.2,.18,.45,.3,-.4,nestGreen);                                // cajas de munición de repuesto
  return {g,top}; }
// Época de la Guerra Fría y la actualidad (30/12/2026): los puntos también se fortifican, pero en ciudades de verdad. Busca, cerca de donde querría ponerlo, un
// lugar libre de `m` metros: sin casas ni agua, bastante plano, fuera de la calzada de los autos y lejos de lo que ya se armó. Si no hay, no se arma.
const fortMod=()=>(W.era||5)===5&&!tut&&!curSpecial;
function sitioFort(x,z,m,L,Z){ const calle=(a,b)=>!!W._roadAt&&W._roadAt(a,b)>200, inP=(a,b)=>(!W.boundary||inPoly(a,b,W.boundary))&&Math.abs(a)<W.bx-6&&Math.abs(b)<W.bz-6;
  const cerca=(a,b)=>!W._roadAt&&nodes?(()=>{ const n=nearestNode(a,b); return n&&n.nb.some(q=>{ const ux=q.p.x-n.p.x, uz=q.p.z-n.p.z, l=ux*ux+uz*uz||1, k=clamp(((a-n.p.x)*ux+(b-n.p.z)*uz)/l,0,1); return Math.hypot(a-n.p.x-ux*k,b-n.p.z-uz*k)<m+3.5; }); })():false;   // mapas sin plano de calles: lejos de por donde pasan los tanques
  for(const flojo of [false,true]) for(let i=0;i<90;i++){ const r=i*.42, a=i*2.4, X=x+Math.cos(a)*r, Q=z+Math.sin(a)*r; if(!inP(X,Q)||Math.hypot(X-Z.x,Q-Z.z)>Z.r*1.5+8||L.some(q=>Math.hypot(q.x-X,q.z-Q)<q.m+m+.8)) continue;
    if(!freeSpot(X,Q,m)||(W.deckNear&&W.deckNear(X,Q,m+2))) continue; if(!flojo&&(cerca(X,Q)||[[0,0],[m,0],[-m,0],[0,m],[0,-m]].some(([u,v])=>calle(X+u,Q+v)))) continue; if(flojo&&(calle(X,Q)||cerca(X,Q)&&m>2)) continue;
    const h=heightAt(X,Q); if([[m,0],[-m,0],[0,m],[0,-m]].some(([u,v])=>Math.abs(heightAt(X+u,Q+v)-h)>m*.42)) continue; if(tanks.some(t=>!t.dead&&Math.hypot(t.pos.x-X,t.pos.z-Q)<m+4)||traffic.some(C=>Math.hypot(C.x-X,C.z-Q)<m+3)) continue;
    const s={x:X,z:Q,m}; L.push(s); return s; }
  return null; }
// Fortificar un punto recién capturado
function fortifyZone(Z,team){
  const M5=fortMod(); if(net.guest||(!RULE().guns&&!M5)) return; const F=Z.fort; if(F&&F.team===team&&((F.mg&&!F.mg.dead)||(F.gun&&!F.gun.dead)||(!F.mount&&F.rf&&!F.rf.dead))) return;
  if(M5&&F){ if(F.ring) scene.remove(F.ring); if(F.mount) scene.remove(F.mount.g); }                                          // en la ciudad hay poco lugar: se levanta lo del que lo perdió
  const eb=baseOf(1-team); let dx=eb.x-Z.x, dz=eb.z-Z.z; const L=Math.hypot(dx,dz)||1; dx/=L; dz/=L; let px=-dz, pz=dx; const nat=teamNation(team);
  // con la trinchera del punto (gm1-mapas.js, W.posts): se usa la que mira hacia la base enemiga, con su nido, su pozo y sus bahías
  const PO=postOf(Z,team); if(PO){ dx=0; dz=PO.s; px=-dz; pz=0; if(F&&F.mount&&F.post===PO) scene.remove(F.mount.g); }
  let mx=Z.x+dx*Z.r*.55+px*rand(-6,6), mz=Z.z+dz*Z.r*.55+pz*rand(-6,6); if(PO){ mx=PO.mg.x; mz=PO.mg.z; }
  const LS=[]; if(M5){ const q=sitioFort(mx,mz,1.9,LS,Z)||sitioFort(Z.x,Z.z,1.9,LS,Z); if(!q) return; mx=q.x; mz=q.z; }
  const ring=PO?null:sandRing(mx,mz,1.7,Math.atan2(-dz,-dx));                             // abierto hacia atrás (el de la trinchera ya tiene sus sacos)
  const AP=typeof apFuerte==='function'?apFuerte(team):7, hayM=!!(AP&1), hayC=!!(AP&2), hayA=!!(AP&4), hay2=!!(AP&8);   // apoyos-rama.js: lo que esa nación ya compró
  const mg=hayM?makePerson('hmg',team,mx-dx*.45,mz-dz*.45):null; if(mg){ mg.hold=true; mg.goal=null; mg.nest={x:mx-dx*.45,z:mz-dz*.45}; mg.noEmb=1e9; mg.heading=Math.atan2(dx,dz); if(mg.parts.wep) mg.parts.wep.visible=false; }
  const mount=hayM?nestMG(nat,mx+dx*.25,mz+dz*.25):null;
  const rf=makePerson('rifle',team,mx+px*1.2,mz+pz*1.2); rf.hold=true; rf.goal=null;
  const key=(typeof GUN_ERA!=='undefined'&&GUN_ERA[W.era||5]&&GUN_ERA[W.era||5][nat])||((W.era||5)===5?'m40rr':GUN_OF[nat]), h=Math.atan2(dx,dz);
  const pone=(k,x,z,m,l)=>{ if(!M5) return rfGun(team,k,x,z,h,l); const q=sitioFort(x,z,m,LS,Z)||sitioFort(Z.x,Z.z,m,LS,Z); return q?rfGun(team,k,q.x,q.z,h,l,true):null; };
  const gun=!hayC?null:PO?rfGun(team,key,PO.pit.x,PO.pit.z,h,`Antitanque del punto ${Z.id}`):pone(key,Z.x+dx*Z.r*.35-px*9,Z.z+dz*Z.r*.35-pz*9,2.6,`Antitanque del punto ${Z.id}`);
  const aa=hayA&&aaEra()?pone(aaKey(team),Z.x-dx*6+px*5,Z.z-dz*6+pz*5,2.4,`Antiaéreo del punto ${Z.id}`):null;
  const gun2=hayC&&hay2?pone(key,Z.x+dx*Z.r*.35+px*11,Z.z+dz*Z.r*.35+pz*11,2.6,`Segundo antitanque del punto ${Z.id}`):null;
  Z.fort={team,mg,rf,gun,gun2,aa,ring,mount,nx:mx-dx*.45,nz:mz-dz*.45,post:PO,key:hayC?key:null,bayP:[]};
  if(PO) for(let i=0;i<Math.min(2,PO.bays.length);i++){ const b=PO.bays[(i*3+1)%PO.bays.length], P=makePerson('rifle',team,b.x,b.z); toPost(P,Z.fort,b); } feed(`${NATIONS[nat].label} ${hayM||aa?'fortifica':'se atrinchera en'} el punto ${Z.id}${hayM||aa?': ':''}${[hayM?'ametralladora':'',gun?(gun2?'dos antitanques':'antitanque'):'',aa?'antiaéreo':''].filter(Boolean).join(', ').replace(/, ([^,]*)$/,' y $1')}`,team===0?'var(--ally)':'var(--enemy)');
}
// ---- Posiciones de la trinchera del punto (24/11/2026, pedido de Sebastián: "hacer funcionales las armas solicitando refuerzos") ----
// La trinchera de cada lado del punto (W.posts) tiene un nido de ametralladora, el pozo del antitanque y bahías para los fusileros.
// Al fortificar se arman; los refuerzos que llegan después (los que se piden con B, los paracaidistas y el semioruga que vienen solos)
// vuelven a armar lo que el enemigo destruyó: primero la ametralladora, después el antitanque y después las bahías vacías.
const postOf=(Z,team)=>{ const L=(W.posts||[]).filter(p=>p.id===Z.id); if(!L.length) return null; const s=Math.sign(baseOf(1-team).z-Z.z)||1; return L.find(p=>p.s===s)||L[0]; };
function toPost(P,F,b){ P.hold=true; P.goal=null; P.noEmb=1e9; P.post={x:b.x,z:b.z,t:now}; F.bayP.push(P); }
function manPost(P,Z,team){ const F=Z.fort; if(!F||F.team!==team||!F.post||P.dead||isCiv(P)) return false; const PO=F.post;
  if(F.mount&&(!F.mg||F.mg.dead)&&(!F.rf||F.rf.dead)){ F.rf=P; P.hold=true; P.goal=null; P.noEmb=1e9; P.post={x:F.nx,z:F.nz,mg:1}; return 'la ametralladora'; }
  if((!F.gun||F.gun.dead)&&!F.gunP&&F.key){ F.gunP=P; P.hold=true; P.goal=null; P.noEmb=1e9; P.post={x:PO.pit.x,z:PO.pit.z-PO.s*1.2,gun:1}; return 'el antitanque'; }
  F.bayP=F.bayP.filter(Q=>!Q.dead); const free=PO.bays.filter(b=>!F.bayP.some(Q=>Q.post&&Q.post.x===b.x&&Q.post.z===b.z));
  if(free.length&&F.bayP.length<4){ toPost(P,F,free[(Math.random()*free.length)|0]); return 'la trinchera'; }
  return false; }
function manArrivals(L,Z,team){ if(net.guest||!Z) return; const got=new Set(); for(const P of L){ const r=manPost(P,Z,team); if(r) got.add(r); }
  if(got.size) feed(`Los refuerzos ocupan ${[...got].join(', ')} del punto ${Z.id}`,team===0?'var(--ally)':'var(--enemy)'); }
// van caminando a su puesto; al llegar se quedan (el del antitanque vuelve a poner en servicio la pieza)
function updPosts(dt){ if(net.guest) return; for(const Z of zones||[]){ const F=Z.fort; if(!F||!F.post) continue;
    for(const P of [...F.bayP,F.gunP,F.rf].filter(Boolean)){ if(P.dead||!P.post||P.nest) continue; P.cover=null; P.goal=null; P.hold=true; P.advT=9;
      if(Math.hypot(P.pos.x-P.post.x,P.pos.z-P.post.z)>1.1&&!(P.post.t&&now-P.post.t>20)){ walk(P,P.post.x,P.post.z,3.4,dt); continue; }   // si en 20 s no llegó (lo traba algo), se queda donde está
      if(P.post.mg) continue;                                                                                   // el de la ametralladora lo maneja el bucle del nido
      if(P.post.gun){ F.gunP=null; if(F.team===teamOfZone(Z)){ F.gun=rfGun(F.team,F.key,F.post.pit.x,F.post.pit.z,F.post.h,`Antitanque del punto ${Z.id}`);
          if(F.gun) feed(`El antitanque del punto ${Z.id} vuelve a tirar`,F.team===0?'var(--ally)':'var(--enemy)'); } removeInf(P); continue; }
      P.nest={x:P.post.x,z:P.post.z}; P.heading=F.post.s>0?0:Math.PI; } } }
const teamOfZone=Z=>Z.owner===1?0:Z.owner===-1?1:-1;
// el que va a su puesto se cubre en su puesto (si no, la búsqueda de cobertura lo llevaba a otro lado y nunca llegaba)
{ const _cp=coverPoint; coverPoint=function(P,th){ if(P.post&&!P.dead) return {x:P.post.x,z:P.post.z}; return _cp(P,th); }; }
function onZoneCaptured(Z,team){ if(net.guest) return; fortifyZone(Z,team);
  if(W.era===3&&now>(Z.refT||0)){ Z.refT=now+100; refPending.push({Z,team,t:now+rand(8,16)}); } }

// ---- Refuerzos ----
// Pedir infantería (pedido de Sebastián): con la tecla se abre el mapa, elegís un punto y llega un semioruga o paracaidistas,
// igual que los refuerzos que llegan solos al capturar. Cuesta puntos (los mismos que se usan para sacar tanques) y tiene espera.
const INF_COST=150, INF_CD=60;
// 2ª Guerra: semioruga o paracaidistas. Guerra Fría (pedido de Sebastián): llega un M113 con la escuadra y la baja en el punto.
const infOK=()=>typeof W!=='undefined'&&W&&!net.guest&&((W.era===3&&!!RULE().guns&&!!VEH.ht_de&&!!VEH.ht_al)||((W.era||5)===5&&!!VEH.m113));
function callInfantry(by,p){ const c=by.crew; if(!c||!infOK()||!p||!zones.length) return false;
  if((c.infCD||0)>0||c.sp<INF_COST) return false;
  let Z=null, best=1e18; for(const z of zones){ const d=(z.x-p.x)**2+(z.z-p.z)**2; if(d<best){ best=d; Z=z; } }
  c.sp-=INF_COST; c.infCD=INF_CD; if(c.isPlayer) $('spT').textContent=c.sp;
  sendReinforcements(Z,by.team);
  if(by.isPlayer) banner('Infantería pedida',(W.era||5)===5?`Un M113 la lleva al punto ${Z.id}`:`Va al punto ${Z.id}: un semioruga o paracaidistas`,2.5);
  return true; }
function sendReinforcements(Z,team){ if((W.era||5)===5) return apcConvoy(Z,team); if(Math.random()<.5) paraDrop(Z,team); else halfTrack(Z,team); }
function halfTrack(Z,team){ const nat=teamNation(team), key=axisOf(team)?'ht_de':'ht_al', B=W.sp[team][(Math.random()*W.sp[team].length)|0], c=newCrew(`Semioruga (${NATIONS[nat].label})`,team,nat,false);
  c.lineup=[key]; c.gun=true; const p=findSpawnPos(B), t=makeTank(c,key,p.x,p.z,Math.atan2(Z.x-p.x,Z.z-p.z)); c.uses[key]=1; c.spawns=1; c.tank=t; c.respawnT=1e9; crews.push(c);
  t.convoyZ=Z; t.convoyT=now; t.goal=null; feed(`Un semioruga lleva infantería al punto ${Z.id}`,team===0?'var(--ally)':'var(--enemy)'); }
// Guerra Fría: el M113 sale de la base con 4 soldados (y uno más con el jefe), va derecho al punto y los baja (misma lógica del convoy)
function apcConvoy(Z,team){ const nat=teamNation(team), key='m113', B=W.sp[team][(Math.random()*W.sp[team].length)|0], c=newCrew(`M113 (${(NATIONS[nat]&&NATIONS[nat].label)||nat})`,team,nat,false);
  c.lineup=[key]; c.gun=true; const p=findSpawnPos(B), t=makeTank(c,key,p.x,p.z,Math.atan2(Z.x-p.x,Z.z-p.z)); c.uses[key]=1; c.spawns=1; c.tank=t; c.respawnT=1e9; crews.push(c);
  t.troops=Math.max(t.troops||0,5); t.convoyZ=Z; t.convoyT=now; t.goal=null; feed(`Un M113 lleva infantería al punto ${Z.id}`,team===0?'var(--ally)':'var(--enemy)'); return t; }
// El semioruga va derecho al punto (en vez de elegir otro) hasta bajar a los soldados
// (con grafo de calles, como en las ciudades y los mapas reales de la Guerra Fría, va por las calles con A*: derecho se trababa en las casas)
{ const _pickGoal=pickGoal; pickGoal=function(t){ if(t.convoyZ&&!t.dismounted){ const Z=t.convoyZ, gx=Z.x+rand(-Z.r*.3,Z.r*.3), gz=Z.z+rand(-Z.r*.3,Z.r*.3);
      if(nodes){ try{ t.path=astar(nearestNode(t.pos.x,t.pos.z),nearestNode(gx,gz)).map(n=>n.p.clone()); t.goal=t.path[t.path.length-1]; if(t.goal) return; }catch(e){} }
      t.path=null; t.goal=new THREE.Vector3(gx,0,gz); return; } _pickGoal(t); }; }
// Avión de transporte (Ju 52 / C-47): fuselaje, alas, tres o dos motores
function transportMesh(axis){ const g=new THREE.Group(), m=new THREE.MeshLambertMaterial({color:axis?0x4f5440:0x5a5a40}), dk=darkMat;
  const f=cyl(g,1.1,.8,18,0,0,0,10,m); f.rotation.x=Math.PI/2; const n=cyl(g,.2,1.1,2.4,0,0,10.2,10,m); n.rotation.x=Math.PI/2;
  box(g,28,.3,3.2,0,-.3,1.5,m); box(g,9,.22,1.8,0,.4,-8.2,m); box(g,.25,3.2,2.2,0,1.8,-8.4,m);
  for(const sx of axis?[-6,0,6]:[-5,5]){ const e=cyl(g,.6,.6,2.2,sx,sx?-.2:0,sx?2.6:11.2,8,dk); e.rotation.x=Math.PI/2; }
  const hit=new THREE.Mesh(new THREE.BoxGeometry(28,3,20),new THREE.MeshBasicMaterial({visible:false})); g.add(hit); return {g,hit}; }
function paraDrop(Z,team){ const axis=axisOf(team), B=baseOf(team); let dx=Z.x-B.x, dz=Z.z-B.z; const L=Math.hypot(dx,dz)||1; dx/=L; dz/=L;
  const M=transportMesh(axis), alt=Math.max(heightAt(Z.x,Z.z),heightAt(B.x,B.z))+120, start=new THREE.Vector3(Z.x-dx*1100,alt,Z.z-dz*1100);
  M.g.position.copy(start); M.g.lookAt(start.clone().add(new THREE.Vector3(dx,0,dz))); scene.add(M.g);
  const P={g:M.g,hit:M.hit,dir:new THREE.Vector3(dx,0,dz),v:62,team,Z,hp:90,left:6,dropT:0,life:45,snd:movingLoop(SFX.plane&&SFX.plane.length?'plane':'prop',2.8,{rate:.8,start:rand(0,15),ref:90})};
  M.hit.userData.wplane=P; civHits.push(M.hit); transports.push(P);
  feed(`Paracaidistas en camino al punto ${Z.id}`,team===0?'var(--ally)':'var(--enemy)'); }
const canopyGeo=new THREE.SphereGeometry(3.2,12,6,0,Math.PI*2,0,Math.PI/2.2), canopyMat=[new THREE.MeshLambertMaterial({color:0xe8e4d8,side:THREE.DoubleSide}),new THREE.MeshLambertMaterial({color:0x6b6a48,side:THREE.DoubleSide})];
function dropChute(T){ const p=T.g.position.clone().addScaledVector(T.dir,-6); p.y-=2; const g=new THREE.Group(); g.position.copy(p); scene.add(g);
  const kind=T.left===4?'at':T.left===2?'hmg':'rifle', man=personMesh({kind,team:T.team,nat:teamNation(T.team)}); man.parts.legL.rotation.x=.2; man.parts.legR.rotation.x=-.1; man.parts.armL.rotation.x=man.parts.armR.rotation.x=-2.8; g.add(man.g);
  const c=new THREE.Mesh(canopyGeo,canopyMat[T.team===0?0:1]); c.position.y=6.2; c.scale.y=.6; g.add(c);
  const can=[c]; for(const [x,z] of [[2.8,0],[-2.8,0],[0,2.8],[0,-2.8]]) can.push(rod(g,[0,1.6,0],[x,6.2,z],darkMat,1.2));
  chutes.push({g,kind,team:T.team,Z:T.Z,vy:-14,open:0,ph:rand(0,6),man,can}); T.left--; }
// Un paracaidista alcanzado en el aire (civiles.js: tiros y explosiones): el paracaídas se rasga y cae como peso muerto
function chuteHit(C,by){ if(C.dead) return; C.dead=true; C.by=by||null; C.can.forEach((o,i)=>{ if(i) o.visible=false; else { o.scale.set(.5,.35,.3); o.rotation.z=1.2; o.position.y=3; } });
  C.man.parts.armL.rotation.x=C.man.parts.armR.rotation.x=-.4; C.man.parts.hip.rotation.x=.6; if(by&&by.isPlayer) hitMsg('Baja: paracaidista','var(--amber)'); }
// Daño a un avión (bombardero o transporte): con muchos impactos se incendia y cae
function wplaneHit(P,dmg,by){ if(net.guest||P.down) return; P.hp-=dmg; puff(P.g.position.clone(),0x4a4440,2.5,1.2,0,.7);
  if(P.hp<=0){ P.down=true; P.vy=0; P.killer=by||null; const team=P.team??(P.by&&P.by.team); feed(`${by&&by.name?by.name:'El antiaéreo'} derribó un avión ${team===0?'aliado':'enemigo'}`,team===0?'var(--enemy)':'var(--ally)');
    if(by&&by.crew&&by.team!==team&&!by.inf) addSP(by,40,50,'Avión derribado'); } }
// Caída en llamas: devuelve true cuando tocó el suelo
function planeFall(P,dt){ P.vy=(P.vy||0)-G*dt*.7; P.g.position.addScaledVector(P.dir,P.v*.75*dt); P.g.position.y+=P.vy*dt; P.g.rotateX(dt*.25); P.g.rotateZ(dt*.6);
  P.ft=(P.ft||0)-dt; if(P.ft<=0){ P.ft=.08; puff(P.g.position.clone(),0x2a2622,rand(3,5),3,1.2,.75); puff(P.g.position.clone(),0xff8a30,2.2,.4,0,1,true); }
  const q=P.g.position, gh=heightAt(q.x,q.z); if(q.y>gh+1) return false;
  const pt=q.clone().setY(gh); blast(pt,2); addCrater(pt,6,1.8); infBlast(pt,12,P.killer); boom(distVol(pt,1),2,250); return true; }
function unhit(P){ if(!P.hit) return; const j=civHits.indexOf(P.hit); if(j>=0) civHits.splice(j,1); }
// Los bombarderos del ataque aéreo también se pueden derribar
// (el avión sale unos segundos después de pedirlo: airPass en 09-combate.js)
{ const _ap=airPass; airPass=function(by,point,dir){ const n=planes.length; _ap(by,point,dir);
    if(planes.length>n){ const P=planes[planes.length-1], hit=new THREE.Mesh(new THREE.BoxGeometry(14,2.5,11),new THREE.MeshBasicMaterial({visible:false})); P.g.add(hit); P.hit=hit; P.hp=60; P.team=by.team; hit.userData.wplane=P; civHits.push(hit); } }; }

// ---- Antiaéreos ----
function aaTargets(team){ const L=[]; for(const P of planes) if(!P.down&&P.by&&P.by.team!==team) L.push({P,pos:P.g.position,vel:P.nk&&P.nk.vi&&!P.pil.aut?P.dir.clone().multiplyScalar(P.v).add(new THREE.Vector3(P.nk.vi.x,0,P.nk.vi.z)):P.dir.clone().multiplyScalar(P.v)});
  for(const P of transports) if(!P.down&&P.team!==team) L.push({P,pos:P.g.position,vel:P.dir.clone().multiplyScalar(P.v)}); return L; }
function updateAA(t,dt){
  const L=aaTargets(t.team); let best=null,bd=1e9; for(const o of L){ const d=o.pos.distanceTo(t.pos); if(d<bd&&d<(o.P.nk?2200:750)){bd=d;best=o;} }
  t.aaBusy=!!best; if(!best) return;
  const A=ammoOf(t), v=A.v||850, lead=best.pos.clone().addScaledVector(best.vel,bd/v);
  const err=aimAt(t,lead,dt); t.aaT=(t.aaT||0)-dt; if(err>.12||t.aaT>0) return;
  if(t.mz2&&t.muzzle) t.muzzle.position.x*=-1;   // los dobles tiran una vez con cada caño
  t.aaT=t.T.auto?Math.max(.11,t.T.auto.rof)*rand(.9,1.4):.3; t.root.updateMatrixWorld(true);
  const o=t.muzzle.getWorldPosition(new THREE.Vector3()), end=lead.clone().add(new THREE.Vector3(rand(-1,1),rand(-1,1),rand(-1,1)).multiplyScalar(4+(best.P.nk?Math.min(bd,650)*.014:bd*.02)));
  tracer(o,end,0xffd27a); puff(o,0xffb050,.8,.08,0,1,true); if(!sfx('mgshot',o,.5,{rate:t.key==='aa_al'?.55:.8,maxD:900})) boom(distVol(o,.06),.05,1500);
  if(t.T.pen>30) puff(end,0x2a2622,rand(2.5,3.5),1.8,.3,.8);                                      // 40 mm: nubecitas negras
  if(best.P.pil&&window.PILOTO){ PILOTO.aa(best.P,o,end,bd/v,t.T.pen>30?24:10,t); return; }   // avión pilotado: el proyectil llega más tarde y se puede esquivar
  if(Math.random()<clamp(.2-bd/4500,.04,.18)) wplaneHit(best.P,t.T.pen>30?24:10,t,Math.random()<.6?end:null); }
{ const _ai=updateAI; updateAI=function(t,dt){ if(t.T.aa&&t.aaBusy) return; return _ai(t,dt); }; }

{ // los sin retroceso largan el gas para atrás: llamarada y nube de polvo
const _f=fireGun; fireGun=function(t){ const r=_f.apply(this,arguments); if(r&&t.T.rr&&t.barrel) try{ const d=t.barrel.getWorldDirection(new THREE.Vector3()), p=t.barrel.getWorldPosition(new THREE.Vector3()).addScaledVector(d,-t.T.rr); puff(p.clone().addScaledVector(d,-.6),0xffb060,1.6,.09,0,1,true); for(let i=0;i<5;i++){ const q=p.clone().addScaledVector(d,-1-i*1.1); q.y=Math.max(q.y-.15*i,heightAt(q.x,q.z)+.4); puff(q,0xa89878,1.2+i*.5,1.3+i*.2,.35,.6); } }catch(e){} return r; }; }
// ---- Refugiados: civiles y vehículos que salen de los pueblos hacia los costados del mapa ----
const REF_VEH=['cart','cart','bike','bike','truck'].map(k=>VTYPES.findIndex(v=>v.k===k));
function spawnRefugees(){
  if(net.guest||!buildings.length||RULE().civ) return; const nP=10+((Math.random()*6)|0), nV=4;
  const edge=x=>{ const s=x<0?-1:1; return s*(W.bx-4); };
  for(let i=0;i<nP;i++){ const B=buildings[(Math.random()*buildings.length)|0]; const x=B.x+rand(-1,1)*(B.w/2+3), z=B.z+rand(-1,1)*(B.d/2+3); if(!freeInf(x,z)) continue;
    const P=makePerson(Math.random()<.12?'dog':'civ',-1,x,z); P.flee=true; P.refugee=true; P.goal={x:edge(x),z:z+rand(-60,60),door:true};
    if(P.kind!=='civ') continue; refCarry(P);
    if(Math.random()<.35&&freeInf(x+.8,z)){ window._kidNext=1; const C=makePerson('civ',-1,x+.8,z); C.g.scale.setScalar(rand(.55,.68)); C.child=true; C.flee=true; C.refugee=true; C.goal={...P.goal,x:P.goal.x+.8}; } }
  for(let i=0;i<nV;i++){ const B=buildings[(Math.random()*buildings.length)|0], ti=REF_VEH[i%REF_VEH.length]; if(ti<0) continue;
    const ci=(ti<<4)|((Math.random()*16)|0), g=carMesh(ci), V=VTYPES[ti]; scene.add(g); const x=B.x+B.w/2+4, z=B.z;
    traffic.push({id:++carSeq,g,S:null,dir:1,k:0,v:0,vmax:rand(V.v[0],V.v[1])*.8,state:5,ci,x,z,h:0,len:g.userData.len,V,ref:{x:edge(x)*1.02,z:z+rand(-40,40)}}); }
}
// Lo que se llevan: una valija, un atado de ropa o una bolsa al hombro
const refCarryM=[0x4a3626,0x6a4e30,0x2a2a2a,0x8a7a5a,0xb8a888,0x5a3a3a].map(c=>new THREE.MeshLambertMaterial({color:c}));
function refCarry(P){ const A=P.parts&&P.parts.armR; if(!A) return; const r=Math.random();
  if(r<.5){ const m=new THREE.Mesh(PG.suitcase,refCarryM[(Math.random()*3)|0]); m.position.set(0,-.62,0); A.add(m); }
  else if(r<.85){ const m=new THREE.Mesh(PG.bundle,refCarryM[3+((Math.random()*3)|0)]); m.position.set(0,-.72,0); m.scale.set(1,.8,1.1); A.add(m); } }
function updateRefugeeCars(dt){
  for(let i=traffic.length-1;i>=0;i--){ const C=traffic[i]; if(!C.ref||C.state!==5) continue;
    if(noises.some(n=>now-n.t<2&&Math.hypot(n.x-C.x,n.z-C.z)<Math.min(n.r,40))||tanks.some(t=>!t.dead&&Math.hypot(t.pos.x-C.x,t.pos.z-C.z)<18)){ C.state=0; abandonCar(C); continue; }
    const dx=C.ref.x-C.x, dz=C.ref.z-C.z, d=Math.hypot(dx,dz); if(d<6){ scene.remove(C.g); traffic.splice(i,1); continue; }
    C.v+=clamp(C.vmax-C.v,-dt*6,dt*1.5); C.h=wrap(C.h+clamp(wrap(Math.atan2(dx,dz)-C.h),-dt*.8,dt*.8)); C.x+=Math.sin(C.h)*C.v*dt; C.z+=Math.cos(C.h)*C.v*dt; } }

// ---- Arranque, cuadro por cuadro y limpieza ----
function initRefuerzos(){ if(net.guest) return;
  if(aaEra()) for(const team of [0,1]){ const B=baseOf(team), eb=baseOf(1-team), h=Math.atan2(eb.x-B.x,eb.z-B.z); rfGun(team,aaKey(team),B.x+rand(-20,20),B.z+(team?-1:1)*rand(25,40),h,'Antiaéreo de la base'); }
  if(W.era<=3) spawnRefugees(); }
function updRefuerzos(dt){
  for(let i=refPending.length-1;i>=0;i--){ const R=refPending[i]; if(now<R.t) continue; refPending.splice(i,1); if(!net.guest&&R.Z.owner===(R.team===0?1:-1)) sendReinforcements(R.Z,R.team); }
  for(const t of tanks){ if(t.dead) continue; if(t.T.aa&&!net.guest&&!t.isPlayer&&!(t.crew&&t.crew.peer)) updateAA(t,dt);
    if(t.convoyZ&&!t.dismounted){ const Z=t.convoyZ, threat=(t.target&&!t.target.dead&&t.target.pos.distanceTo(t.pos)<220)||t.hp<t.T.hp*.65;   // si lo atacan, baja a la escuadra antes de que lo destruyan
      if(Math.hypot(t.pos.x-Z.x,t.pos.z-Z.z)<Z.r+10||now-t.convoyT>120||threat){ t.dismounted=true; t.speed=0; dismount(t); } } }
  for(let i=transports.length-1;i>=0;i--){ const T=transports[i];
    if(T.down){ if(planeFall(T,dt)){ if(T.snd) T.snd.stop(); scene.remove(T.g); unhit(T); transports.splice(i,1); } continue; }
    T.g.position.addScaledVector(T.dir,T.v*dt); T.life-=dt; if(T.snd) T.snd.set(T.g.position);
    const rel=T.g.position.clone().sub(new THREE.Vector3(T.Z.x,T.g.position.y,T.Z.z)), along=rel.dot(T.dir);
    if(T.left>0&&along>-T.Z.r*1.2){ T.dropT-=dt; if(T.dropT<=0){ T.dropT=.45; dropChute(T); } }
    if(T.life<=0){ if(T.snd) T.snd.stop(); scene.remove(T.g); unhit(T); transports.splice(i,1); } }
  for(let i=chutes.length-1;i>=0;i--){ const C=chutes[i]; if(C.dead){ C.vy-=9.8*dt; C.g.rotation.x+=dt*.8; } else C.vy=Math.min(-4.5,C.vy+dt*12); C.ph+=dt; C.g.position.y+=C.vy*dt; C.g.position.x+=Math.sin(C.ph*.7)*dt*1.2; C.g.rotation.z=Math.sin(C.ph)*.08;
    const q=C.g.position, gh=heightAt(q.x,q.z); if(q.y>gh+.2) continue;
    scene.remove(C.g); chutes.splice(i,1); const P=makePerson(C.kind,C.team,q.x,q.z); if(C.dead){ killInf(P,C.by,C.vy<-14?'blast':'shot'); continue; } P.noEmb=now+90; const a=rand(0,6.28), r=rand(0,C.Z.r*.6); P.goal={x:C.Z.x+Math.cos(a)*r,z:C.Z.z+Math.sin(a)*r}; manArrivals([P],C.Z,C.team); }
  updPosts(dt);
  updateRefugeeCars(dt);
  // el ametralladorista se queda en el nido y gira el arma; si cae, el fusilero toma su lugar
  for(const Z of zones||[]){ const F=Z.fort; if(!F||!F.mount) continue; let M=F.mg;
    if((!M||M.dead)&&F.rf&&!F.rf.dead&&!net.guest){ M=F.mg=F.rf; F.rf=null; M.kind='hmg'; M.name=INF_KIND.hmg; M.nest={x:F.nx,z:F.nz}; M.noEmb=1e9; M.hold=true; if(M.parts.wep) M.parts.wep.visible=false; }
    if(!M||M.dead) continue; if(Math.hypot(M.pos.x-F.nx,M.pos.z-F.nz)>1.2){ if(net.guest) continue; walk(M,F.nx,F.nz,3,dt); continue; }
    const h=M.heading, G=F.mount.g.position; M.cover=null; M.goal=null; M.pose=1; F.mount.top.rotation.y=h;     // el arma gira en el trípode y él la sigue por detrás
    F.nx=G.x-Math.sin(h)*.75; F.nz=G.z-Math.cos(h)*.75; M.pos.x=F.nx; M.pos.z=F.nz; M.nest.x=F.nx; M.nest.z=F.nz; }
}
function clearRefuerzos(){ transports.forEach(T=>{ scene.remove(T.g); if(T.snd) T.snd.stop(); unhit(T); }); transports.length=0; chutes.forEach(C=>scene.remove(C.g)); chutes.length=0;
  fortProps.forEach(g=>scene.remove(g)); fortProps.length=0; refPending.length=0; for(const Z of zones||[]){ Z.fort=null; Z.refT=0; } }
// Al bajar la infantería, el semioruga queda vacío
{ const _dm=dismount; dismount=function(t){ const n0=infantry.length, r=_dm(t); if(r!==false&&t.seated) t.seated.forEach(g=>g.visible=false);
    if(r!==false&&t.convoyZ) manArrivals(infantry.slice(n0).filter(P=>P.team===t.team),t.convoyZ,t.team); return r; }; }
// Con un antiaéreo la cámara sube casi vertical (para seguir a los aviones)
const camMaxP=()=>player&&!player.dead&&player.T.aa?1.25:.6;
// Mira de adelanto para el jugador con antiaéreo: un círculo donde va a estar cada avión enemigo cuando llegue el tiro
{ const _ov=drawOverlay; drawOverlay=function(){ _ov(); if(state!=='play'||!player||player.dead||!player.T.aa) return;
    const v=ammoOf(player).v||850; oc.strokeStyle='#ffd27a'; oc.lineWidth=1.5;
    for(const o of aaTargets(player.team)){ const d=o.pos.distanceTo(player.pos); if(d>1100) continue;
      const s=project(o.pos.clone().addScaledVector(o.vel,d/v)), s0=project(o.pos.clone()); if(!s) continue;
      oc.beginPath(); oc.arc(s.x,s.y,9,0,Math.PI*2); oc.stroke(); oc.beginPath(); oc.moveTo(s.x-4,s.y); oc.lineTo(s.x+4,s.y); oc.moveTo(s.x,s.y-4); oc.lineTo(s.x,s.y+4); oc.stroke();
      if(s0){ oc.setLineDash([3,4]); oc.beginPath(); oc.moveTo(s0.x,s0.y); oc.lineTo(s.x,s.y); oc.stroke(); oc.setLineDash([]); }
      oc.fillStyle='#ffd27a'; oc.fillText(`${Math.round(d)} m`,s.x,s.y-14); } }; }
