// Tomas del video de la intro (2.ª versión, con los tanques mejorados), sincronizadas con "War Horn and Drums" (18,15 s).
// Cada toma: mapa, clima, duración, setup (JS que corre en la página y arma actores + CAM) y los golpes de la música en tiempo de la toma.
// En la página: act(k,equipo,x,z,rumbo) pone un tanque manejado por guion (t.cine={th,st}); CAM() mueve la cámara con CAM_U (0→1) y CAM_T (s);
// ON_T(t) corre cada cuadro para los disparos y explosiones. ed = [inicio, fin] en el video final.
module.exports=[
 // --- cuerno (0–6 s): tomas lentas, una por época ---
 {id:'mk1',map:'somme',wx:'niebla',ed:[0,1.97],cap:'1916',grade:'old',setup:`(()=>{ const Z=spot(1,140); const t=act('mk1',0,Z.x,Z.z,0); t.cine.th=1;
   CAM=()=>{ const u=ease(CAM_U), p=rel(t,lerp(15,13,u),0,lerp(7,-1,u)); p.y=ground(p.x,p.z)+1.3; fov(36); camera.position.copy(p); camera.lookAt(rel(t,0,1.8,1.5)); }; return true; })()`},
 // rescate (09/12/2026, pedido de Sebastián: mostrar el remolque al taller): el Bergepanzer 38(t) se lleva un Panther con el motor roto
 {id:'remolque',map:'normandia',wx:'tarde',ed:[13.54,14.88],cap:'1944',setup:`(()=>{ const Z=spot(1,0,false,18); const rv=act('berge_de',1,Z.x,Z.z,.35); rv.cine.th=.32;
   const pz=act('panther',1,Z.x,Z.z,.35); pz.turretYaw=-.35; pz.turret.rotation.y=-.35;
   const gap=(VEH.panther.m.L+VEH.berge_de.m.L)/2+2.2, cab=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,1,6),new THREE.MeshLambertMaterial({color:0x2a2a26})); scene.add(cab);
   const place=()=>{ const s=Math.sin(rv.heading), c=Math.cos(rv.heading); const x=rv.pos.x-s*gap, z=rv.pos.z-c*gap; pz.pos.set(x,ground(x,z),z); pz.heading=rv.heading; pz.speed=rv.speed;
     pz.root.position.copy(pz.pos); pz.root.rotation.y=pz.heading;
     const a=rel(rv,0,.75,-VEH.berge_de.m.L/2-.1), b=rel(pz,0,.75,VEH.panther.m.L/2+.1), d=b.clone().sub(a); a.y=ground(a.x,a.z)+.75; b.y=ground(b.x,b.z)+.75;
     cab.position.copy(a).add(b).multiplyScalar(.5); cab.scale.set(1,a.distanceTo(b),1); cab.quaternion.setFromUnitVectors(V3(0,1,0),b.clone().sub(a).normalize()); };
   for(let i=0;i<40;i++){ frame(1/30); place(); }
   ON_T=s=>{ place(); if(Math.random()<.5){ const p=rel(pz,rand(-.5,.5),2.1,-2.4); puff(p,0x2b2824,rand(1.6,2.6),rand(1.2,2),2.2,.7); } };
   CAM=()=>{ const u=ease(CAM_U), m=rel(rv,0,0,-gap*.5), s=Math.sin(rv.heading), c=Math.cos(rv.heading), r=lerp(17,14.5,u), a=lerp(-.42,-.2,u);
     const p=V3(m.x+(c*Math.cos(a)+s*Math.sin(a))*r*0+Math.cos(rv.heading+a)*r, 0, m.z-Math.sin(rv.heading+a)*r); p.y=ground(p.x,p.z)+lerp(2.4,1.9,u);
     fov(36); camera.position.copy(p); camera.lookAt(m.x,m.y+1.4,m.z); }; return true; })()`},
 {id:'nahuel',map:'campomayo',wx:'tarde',ed:[11.85,13.54],cap:'Nahuel DL-43 · 1944',setup:`(()=>{ const Z=spot(1); const t=act('nahuel',0,Z.x,Z.z,1.2); t.cine.th=.8;
   CAM=()=>{ const u=CAM_U, p=rel(t,-9,0,lerp(-3,2,u)); p.y=ground(p.x,p.z)+1.6; fov(38); camera.position.copy(p); camera.lookAt(rel(t,0,1.4,.5)); }; return true; })()`},
 // --- tambores (6–16,3 s): cortes en los golpes ---
 {id:'tigerfire',map:'normandia',wx:'tarde',ed:[5.9,7.45],hits:[.12],setup:`(()=>{ const Z=spot(1,30,22); const t=act('tiger1',1,Z.x,Z.z,0); t.gunPivot.rotation.x=0;
   ON_T=s=>{ if(s>=.12&&!t._f){ t._f=1; shoot(t); } };
   CAM=()=>{ const u=CAM_U, p=rel(t,lerp(6.5,7.2,u),0,lerp(9,10,u)); p.y=t.pos.y+1.2; fov(40); camera.position.copy(p); camera.lookAt(rel(t,0,2,3.5)); }; return true; })()`},
 {id:'t34',map:'prokhorovka',wx:'dia',ed:[7.45,8.8],hits:[.42],setup:`(()=>{ const Z=spot(1); const t=act('t3485',0,Z.x,Z.z,0); t.cine.th=1; for(let i=0;i<20;i++){ t.speed=Math.min(t.T.maxF,9); }
   const c=V3(0,0,0).copy(rel(t,5.5,0,24)); c.y=ground(c.x,c.z)+.5;
   { const a=rel(t,-4,0,-2), g=rel(t,-4,0,70), b=rel(t,4.5,0,-6), h=rel(t,4.5,0,70); squad(0,'ru',a.x,a.z,g.x,g.z,4); squad(0,'ru',b.x,b.z,h.x,h.z,4); }   // infantería que corre con el tanque
   ON_T=s=>{ t.speed=Math.max(t.speed,Math.min(t.T.maxF,10)); if(s>=.42&&!t._f){ t._f=1; shoot(t); } };
   CAM=()=>{ fov(40); camera.position.copy(c); camera.lookAt(t.pos.x,t.pos.y+1.6,t.pos.z); }; return true; })()`},
 {id:'sherman',map:'normandia',wx:'tarde',ed:[8.8,9.9],hits:[.33],setup:`(()=>{ const Z=spot(1,-40); const t=act('m4a1',0,Z.x,Z.z,1.5); t.cine.th=.5;
   ON_T=s=>{ if(s>=.33&&!t._f){ t._f=1; const P=t.pos.clone(); P.y+=1.6; explode(P,'metal',1.5); destroy(t,null,true); try{ rackBlow(t); }catch(e){} } };
   CAM=()=>{ const u=CAM_U; const p=t._cp||(t._cp=rel(t,-4,0,17)); p.y=ground(p.x,p.z)+1.4; fov(40); camera.position.copy(p); camera.lookAt(t.pos.x,t.pos.y+1.5+u*1.2,t.pos.z); }; return true; })()`},
 {id:'arty',map:'alamein',wx:'dia',ed:[9.9,11.85],hits:[.05,.6,1.15,1.6],setup:`(()=>{ const Z=spot(1,90); const A=[act('pz4f2',1,Z.x,Z.z,0),act('pz3j',1,Z.x+12,Z.z-8,0),act('pz3j',1,Z.x-13,Z.z-6,0)]; A.forEach(t=>t.cine.th=.55);
   const C=V3(Z.x,ground(Z.x,Z.z),Z.z+12), H=[.05,.6,1.15,1.6].map(h=>({h,p:V3(C.x+rand(-22,22),0,C.z+rand(-6,22))}));
   ON_T=s=>{ for(const e of H) if(s>=e.h&&!e.d){ e.d=1; e.p.y=ground(e.p.x,e.p.z); boom(e.p); } };
   CAM=()=>{ const u=ease(CAM_U), a=2.25+u*.3, r=lerp(44,36,u); fov(44); camera.position.set(C.x+Math.sin(a)*r,C.y+lerp(7,5,u),C.z+Math.cos(a)*r); camera.lookAt(C.x,C.y+2,C.z); }; return true; })()`},
 {id:'tam',map:'itati',wx:'tarde',ed:[20.2,22.15],cap:'TAM · Argentina',setup:`(()=>{ const Z=spot(0,0,1); const t=act('tam',0,Z.x,Z.z,Math.PI); t.cine.th=.55;
   { const a=rel(t,-4.5,0,-2), g=rel(t,-4.5,0,60), c=rel(t,4.5,0,-5), h=rel(t,4.5,0,60); squad(0,'ar',a.x,a.z,g.x,g.z,4); squad(0,'ar',c.x,c.z,h.x,h.z,3); }   // infantería con el tanque
   CAM=()=>{ const u=ease(CAM_U), p=rel(t,lerp(5,7,u),0,lerp(17,21,u)); p.y=ground(p.x,p.z)+lerp(.8,2.2,u); fov(48); camera.position.copy(p); camera.lookAt(rel(t,0,lerp(7,10,u),-20)); }; return true; })()`},
 {id:'m60',map:'itati',wx:'tarde',ed:[22.15,23.84],hits:[.82],setup:`(()=>{ const Z=spot(1); const t=act('m60a3',1,Z.x,Z.z,0);
   ON_T=s=>{ if(s>=.82&&!t._f){ t._f=1; shoot(t); } };
   CAM=()=>{ const u=CAM_U, p=rel(t,lerp(-6,-5,u),0,lerp(9,7,u)); p.y=ground(p.x,p.z)+.9; fov(38); camera.position.copy(p); camera.lookAt(rel(t,0,1.8,1)); }; return true; })()`},
 {id:'tam2c',map:'itati',wx:'tarde',ed:[23.84,25.18],hits:[.31],setup:`(()=>{ const Z=spot(2); const t=act('tam2c',0,Z.x,Z.z,0);
   ON_T=s=>{ if(s>=.31&&!t._f){ t._f=1; shoot(t); } };
   CAM=()=>{ const u=CAM_U, p=rel(t,lerp(2.6,2.2,u),0,lerp(12,10,u)); p.y=t.pos.y+1.5; fov(30); camera.position.copy(p); camera.lookAt(rel(t,0,2,0)); }; return true; })()`},
 // --- 10,3 s más (pedido de Sebastián): la música repite los tambores (6–16,3 s) después de 16,3 s; los golpes caen 10,3 s más tarde ---
 // dos más de la 1ª Guerra (pedido de Sebastián): un Renault FT norteamericano en Saint-Mihiel y el A7V que dispara en el golpe grande
 {id:'ft',map:'stmihiel',wx:'niebla',ed:[1.97,3.82],cap:'Renault FT · 1918',grade:'old',setup:`(()=>{ const B=W.sp[0][0], Zc=zones[1], dx=Zc.x-B.x, dz=Zc.z-B.z, l=Math.hypot(dx,dz)||1, Z={x:B.x+dx/l*30,z:B.z+dz/l*30}; const t=act('ftus',0,Z.x,Z.z,Math.atan2(dx,dz)); t.cine.th=1;   // detrás de las líneas: sin trincheras
   { const a=rel(t,-3,0,-4), g=rel(t,-3,0,60); squad(0,'us',a.x,a.z,g.x,g.z,4); }
   CAM=()=>{ const u=CAM_U, p=rel(t,lerp(5.5,4.5,u),0,lerp(6,3,u)); p.y=ground(p.x,p.z)+.9; fov(40); camera.position.copy(p); camera.lookAt(rel(t,0,1.2,.5)); }; return true; })()`},
 {id:'a7v',map:'villers',wx:'niebla',ed:[3.82,5.42],hits:[.05],cap:'A7V · 1918',grade:'old',setup:`(()=>{ const Z=spot(1,-120,true); const t=act('a7v',1,Z.x,Z.z,0); t.cine.th=.5;
   ON_T=s=>{ if(s>=.05&&!t._f){ t._f=1; shoot(t); } };
   CAM=()=>{ const u=CAM_U, p=rel(t,lerp(7,8,u),0,lerp(11,12,u)); p.y=ground(p.x,p.z)+1.4; fov(40); camera.position.copy(p); camera.lookAt(rel(t,0,1.6,2)); }; return true; })()`},
 // --- cuerno otra vez (26,6–31,9 s): paracaidistas, civiles y el B-29 que llega sobre el Paraná ---
 {id:'para',map:'normandia',wx:'tarde',ed:[19.1,20.2],setup:`(()=>{ const Z=zones[1]; paraDrop(Z,0); const T=transports[transports.length-1]; if(!T) return false;
   for(let i=0;i<900&&T.left>5;i++){ REC=null; frame(1/30); }
   const O=spot(1,-30,true,22), C=V3(O.x,0,O.z); C.y=ground(C.x,C.z)+1.6; squad(0,'us',O.x-6,O.z-4,Z.x,Z.z,4);   // cámara en campo abierto (antes caía junto a una casa)
   CAM=()=>{ fov(52); camera.position.copy(C); const ch=chutes.filter(c=>!c.dead).map(c=>c.g.position); const tg=T.g.position.clone(); if(ch.length){ const m=V3(0,0,0); ch.forEach(p=>m.add(p)); m.multiplyScalar(1/ch.length); tg.lerp(m,.55); }
     const d=tg.sub(C), hz=Math.hypot(d.x,d.z); if(d.y>hz*1.4) d.y=hz*1.4; camera.lookAt(C.clone().add(d)); }; return true; })()`},
 {id:'panther',map:'normandia',wx:'tarde',ed:[14.88,16.3],hits:[.31],setup:`(()=>{ const Z=spot(1,60,true); const t=act('panther',1,Z.x,Z.z,-.6); t.cine.th=.5;
   ON_T=s=>{ if(s>=.31&&!t._f){ t._f=1; const P=t.pos.clone(); P.y+=1.8; explode(P,'metal',1.6); destroy(t,null,true); try{ rackBlow(t); }catch(e){} } };
   const c=rel(t,6,0,14); c.y=ground(c.x,c.z)+1.3;
   CAM=()=>{ fov(40); camera.position.copy(c); camera.lookAt(t.pos.x,t.pos.y+1.6+CAM_U*1.5,t.pos.z); }; return true; })()`},
 {id:'bastogne',map:'ardenas',wx:'nieve',ed:[16.3,17.75],hits:[.05],setup:`(()=>{ const Z=spot(1,0,true); const t=act('m4a3e8',0,Z.x,Z.z,1.2); t.cine.th=.6;
   ON_T=s=>{ if(s>=.05&&!t._f){ t._f=1; const P=rel(t,1.3,1.4,.5); explode(P,'metal',1.4); destroy(t,null,false); } };
   CAM=()=>{ const u=CAM_U, p=rel(t,-8,0,lerp(-2,2,u)); p.y=ground(p.x,p.z)+1.5; fov(42); camera.position.copy(p); camera.lookAt(rel(t,0,1.4,.5)); }; return true; })()`},
 {id:'bombardeo',map:'prokhorovka',wx:'dia',ed:[17.75,19.1],setup:`(()=>{ const Z=spot(1,150,true,30); const L=[act('t3485',0,Z.x,Z.z,0),act('t34',0,Z.x+9,Z.z-12,0),act('t3485',0,Z.x-8,Z.z-24,0)]; L.forEach(t=>t.cine.th=.6);
   const by=act('pz4h',1,Z.x+300,Z.z+300,0); by.root.visible=false; const P=V3(Z.x,0,Z.z-8); P.y=ground(P.x,P.z); airPass(by,P,V3(0,0,-1));
   const PLn=planes[planes.length-1]; for(let i=0;i<600&&PLn&&!PLn.drops[0].done;i++){ REC=null; frame(1/30); }
   for(let i=0;i<40;i++){ REC=null; frame(1/30); }
   const C=V3(Z.x+38,0,Z.z-55); C.y=ground(C.x,C.z)+4;
   CAM=()=>{ const u=CAM_U, PLx=planes[planes.length-1], pg=PLx&&PLx.g?PLx.g.position:null; fov(50); camera.position.set(C.x-u*4,C.y,C.z); const tg=V3(Z.x,P.y+5,Z.z-10); if(pg) tg.lerp(pg,.3); camera.lookAt(tg); }; return true; })()`},
 {id:'puente',map:'puente',wx:'tarde',ed:[25.18,26.6],cap:'Puente General Belgrano',setup:`(()=>{ const x0=-200, zc=2.5, L=[act('tam',0,x0,zc,Math.PI/2),act('tam2c',0,x0-15,zc,Math.PI/2),act('tam',0,x0-30,zc,Math.PI/2)];   // el tablero tiene ~8 m de ancho, a z≈0–5
   for(const t of L){ const d=W.deckAt?W.deckAt(t.pos.x,t.pos.z):null; if(d!=null){ t.pos.y=d; t.root.position.y=d; } t.cine.th=.6; }
   const A=osmGeo(osmData('puente'),...BELGRANO.p[0]);   // mirando hacia el pilón nuevo: los TAM van hacia él
   CAM=()=>{ const u=CAM_U, t=L[0], y=t.pos.y; fov(46); camera.position.set(t.pos.x-lerp(26,20,u),y+lerp(9,13,u),t.pos.z-lerp(34,30,u)); camera.lookAt(lerp(t.pos.x,A.x,.55),y+lerp(12,18,u),A.z); }; return true; })()`},
 {id:'artilleria',map:'costanera',wx:'tarde',ed:[26.6,27.95],hits:[.03,.45,.85,1.2],setup:`(()=>{ const Z=spot(1,0,false,8); const L=[act('t62m',1,Z.x,Z.z,Math.PI),act('t55',1,Z.x+3,Z.z+14,Math.PI),act('t62m',1,Z.x-3,Z.z+28,Math.PI)]; L.forEach(t=>t.cine.th=.5);
   const H=[.03,.45,.85,1.2].map((h,i)=>({h,p:V3(Z.x+rand(-12,12),0,Z.z+i*9+rand(-4,4))}));
   ON_T=s=>{ for(const e of H) if(s>=e.h&&!e.d){ e.d=1; e.p.y=ground(e.p.x,e.p.z); boom(e.p); } if(s>=.85&&!L[1]._f){ L[1]._f=1; destroy(L[1],null,true); } };
   const C=V3(Z.x+30,0,Z.z-26); C.y=ground(C.x,C.z)+9;
   CAM=()=>{ const u=CAM_U; fov(44); camera.position.set(C.x,C.y,C.z+u*4); camera.lookAt(Z.x,ground(Z.x,Z.z)+2,Z.z+12); }; return true; })()`},
 // civiles que escapan por la calle y soldados que van para el otro lado (pedido de Sebastián)
 {id:'civ',map:'itati',wx:'tarde',ed:[27.95,29.33],setup:`(()=>{ const Z=spot(1,0,false,6); const C=V3(Z.x,0,Z.z); C.y=ground(C.x,C.z);
   for(let i=0;i<12;i++){ const P=makePerson('civ',-1,C.x+rand(-5,5),C.z-7-rand(0,13)); P.flee=true; P.cower=0; P.goal={x:C.x+rand(-5,5),z:C.z+60}; P.noEmb=now+99; }
   squad(0,'ar',C.x+4,C.z+2,C.x+4,C.z-80,5);
   CAM=()=>{ const u=CAM_U; fov(46); camera.position.set(C.x+1,C.y+1.6,C.z+4-u*2); camera.lookAt(C.x,C.y+1.3,C.z-10); }; return true; })()`},
 // el B-29 llega bajo sobre el Paraná y pasa por arriba de un pilón del Puente General Belgrano (pedido de Sebastián: más largo lo del avión)
 {id:'approach',map:'puente',wx:'tarde',ed:[29.33,31.9],setup:`(()=>{ const A=osmGeo(osmData('puente'),...BELGRANO.p[0]); const y0=(W.deckAt&&W.deckAt(A.x,A.z+2))||42;
   const g=makeB29(); scene.add(g); CINE_OBJ.push(g); const v=110, alt=150, dir=V3(1,0,0); const start=V3(A.x-v*2.2,alt,A.z+18); g.position.copy(start); g.lookAt(start.clone().add(dir));
   ON_T=s=>{ g.position.copy(start).addScaledVector(dir,v*s); if(!g._s){ g._s=1; sfx('flyover',null,1.1,{near:true,rate:.75}); } };
   const C=V3(A.x+26,y0+3,A.z-22);
   CAM=()=>{ const u=CAM_U; fov(54); camera.position.copy(C); const tg=V3(A.x,y0+38,A.z).lerp(g.position,.55+u*.25); camera.lookAt(tg); }; return true; })()`},
 // --- cierre: la cámara sigue al B-29 cuando suelta la bomba (golpe de 16,99 s → 32,59 s) y la nuke estalla en el último golpe (17,95 s → 33,55 s) ---
 {id:'final',map:'itati',wx:'tarde',ed:[31.9,33.55],setup:`(()=>{ const Z=spot(0), H=Math.PI, dir=V3(0,0,-1); const L=[act('tam',0,Z.x,Z.z,H),act('tam2c',0,Z.x+8,Z.z+7,H),act('repot',0,Z.x-8,Z.z+8,H)]; L.forEach(t=>t.cine.th=0);   // quietos mientras se espera al avión (si no, la cámara terminaba adentro de una casa)
   { const a=rel(L[0],-4,0,-3), g=rel(L[0],-4,0,-80); squad(0,'ar',a.x,a.z,g.x,g.z,5); }
   const P=L[0].pos.clone().addScaledVector(dir,608); P.y=ground(P.x,P.z); nukeAt(L[0],P,dir); window._NK={P,dir,L,Z};
   const PL=()=>nuke&&nuke.plane; while(PL()&&!PL().dropped&&P.clone().sub(PL().g.position).setY(0).dot(dir)-PL().rel>PL().v*(1.6+20/30)){ REC=null; frame(1/30); }
   L.forEach(t=>t.cine.th=.3); ON_T=()=>{ if(nuke&&nuke.bomb) nuke.bomb.m.scale.setScalar(3); };   // la bomba un poco más grande para que se vea caer for(const P of infantry) if(!P.dead&&P.goal) P.pos.set(P.pos.x,P.pos.y,P.pos.z);
   window._dropT=null; const _on=ON_T; ON_T=s=>{ _on(s); if(nuke&&nuke.bomb&&_dropT==null) _dropT=s; };
   CAM=()=>{ const PLn=nuke&&nuke.plane; if(!PLn) return; const g=PLn.g.position, d=PLn.dir, sd=V3(d.z,0,-d.x);   // la cámara sigue al B-29 desde atrás y abajo, y baja la vista a la bomba
     fov(46); camera.position.copy(g).addScaledVector(d,-42).addScaledVector(sd,16).add(V3(0,-7,0));
     const look=g.clone().addScaledVector(d,12), B=nuke.bomb, k=_dropT==null?0:Math.min(1,(CAM_T-_dropT)/.45);
     camera.lookAt(B?look.lerp(B.m.position.clone().add(V3(0,-6,0)),k*.75):look); }; return true; })()`},   // sin mirar derecho para arriba
 // la bomba cae casi 3 s en silencio (la música termina en el golpe en que se suelta; pedido de Sebastián: "unos segundos antes de la explosión")
 {id:'caida',map:'itati',wx:'tarde',keep:1,ed:[33.55,36.5],setup:`(()=>{ if(!nuke||!nuke.bomb) return false; window.WARM=0; const N=window._NK;
   ON_T=()=>{ if(nuke&&nuke.bomb) nuke.bomb.m.scale.setScalar(3); };
   CAM=()=>{ const B=nuke.bomb; if(!B){ return; } const p=B.m.position, u=CAM_U; fov(lerp(48,40,u)); camera.position.set(p.x+lerp(10,16,u),p.y+lerp(5,24,u),p.z+lerp(-14,-26,u)); camera.lookAt(p.x,p.y-lerp(4,30,u),p.z+lerp(0,8,u)); }; return true; })()`},
 {id:'nuke',map:'itati',wx:'tarde',keep:1,ed:[36.5,41.35],logo:1,setup:`(()=>{ const N=window._NK; if(!N||!nuke) return false; window.WARM=0;
   const ttl=()=>{ const B=nuke.bomb; if(!B) return 0; const gh=ground(B.m.position.x,B.m.position.z)+30, y=B.m.position.y, vy=B.v.y; return (vy+Math.sqrt(Math.max(0,vy*vy+2*G*(y-gh))))/G; };
   for(let i=0;i<600&&(nuke.plane&&!nuke.plane.dropped||ttl()>.04);i++){ REC=null; frame(1/30); }
   if(nuke.plane){ try{ scene.remove(nuke.plane.g); if(nuke.plane.snd&&nuke.plane.snd.stop) nuke.plane.snd.stop(); }catch(e){} nuke.plane.g.visible=false; }   // el B-29 ya se fue: de lejos quedaba quieto sobre el hongo
   scene.children.forEach(o=>{ if(o.type==='Group'&&o.position.y>80&&o.children.length>100) o.visible=false; });
   const C=V3(N.Z.x-120,0,N.Z.z+70); C.y=ground(C.x,C.z)+45;   // de costado y alto: la basílica a la izquierda y el hongo sobre la ciudad
   CAM=()=>{ const u=ease(CAM_U); fov(46); camera.position.set(C.x-u*12,C.y+u*8,C.z+u*10); camera.lookAt(N.P.x,N.P.y+lerp(70,150,u),N.P.z); }; return true; })()`},
];
