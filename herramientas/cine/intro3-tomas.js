// Intro, 3.ª versión (27/12/2026, pedido de Sebastián: "un nuevo video de intro, siempre terminando con la nuke que ahora la mejoramos").
// Mismos tiempos de corte y golpes que intro2-tomas.js, así la pista de sonido (música "War Horn and Drums" + efectos) sigue sincronizada.
// Idea: del garaje a la guerra. Las municiones y el tanque que sale por el portón, la 1ª Guerra, la 2ª, la Guerra Fría en Corrientes y la bomba.
// gar:1 = toma en el galpón (window.SC/CM: escena y cámara propias que usa filmar3.js).
const GAR=k=>`introEnd(); PROG.train=0; state='menu'; menuScreen='hangar'; chosenNation=VEH['${k}'].nation; hgSel='${k}'; hgShow('${k}',chosenNation); hgRender(1/30); const t=hg.obj; window.SC=hg.sc; window.CM=new THREE.PerspectiveCamera(40,16/9,.05,400);
  document.body.classList.remove('llega'); const M=t.T.m; const roll=ds=>{ if(t.trk){ const k=ds*.42, f=(m,q)=>{ if(m&&m.map) m.map.offset.x=(m.map.offset.x+q)%1; }; f(t.trk.sideP,k); f(t.trk.sideN,-k); f(t.trk.top,k); } for(const w of t.wheels||[]) w.w.rotation.y+=ds/w.r; };
  const cam=(f,p,l)=>{ CM.fov=f; CM.position.copy(p); CM.lookAt(l); CM.updateProjectionMatrix(); CM.updateMatrixWorld(); };`;
module.exports=[
 // --- cuerno: el garaje y la 1ª Guerra ---
 {id:'g1',gar:1,ed:[0,1.97],setup:`(()=>{ ${GAR('tam')} t.turret.rotation.y=0; const g=new THREE.Group(), A=VEH.tam.ammo; hg.sc.add(g);
   const brass=new THREE.MeshStandardMaterial({color:0xc08a3c,metalness:.3,roughness:.32,emissive:0x1c1204});
   for(let i=0;i<9;i++){ const S=mun3D(A[i%3],.105,PINT[(ammoTy(A[i%3]),A[i%3].t)]), r=.058, hc=.6, q=new THREE.Group(); const cs=new THREE.Mesh(new THREE.LatheGeometry([[.0001,0],[r*1.13,0],[r*1.13,.012],[r*1.02,.02],[r,hc*.82],[r*.92,hc*.92],[r*.92,hc]].map(p=>new THREE.Vector2(...p)),36),brass); cs.castShadow=true; q.add(cs); S.g.position.y=hc-S.L*(A[i%3].kind==='heat'?.24:.08); q.add(S.g); q.position.set(2.6+(i%2)*.03,.02,M.L/2+3.6-i*.36); g.add(q); }
   CAM=()=>{ hg.sc.children.forEach(o=>{ if(o.type==='Group'&&o.children.some(c=>c.isSprite)) o.visible=false; }); const u=ease(CAM_U); cam(34,V3(lerp(3.75,3.45,u),lerp(.62,.95,u),lerp(M.L/2+4.9,M.L/2+3.7,u)),V3(lerp(2.3,.9,u),lerp(.62,1.0,u),lerp(M.L/2+2.4,M.L/2-.6,u))); }; return true; })()`},
 {id:'g2',gar:1,ed:[1.97,3.82],setup:`(()=>{ ${GAR('tam')} t.turret.rotation.y=0; t.gunPivot.rotation.x=-.04; let x=-30, v=5; t.root.rotation.y=-Math.PI/2;
   ON_T=()=>{ v+=3/30; const ds=v/30; x-=ds; t.root.position.set(x,0,0); roll(ds); };
   CAM=()=>{ const u=CAM_U; cam(44,V3(x+lerp(10.5,11.5,u),lerp(1.5,2.3,u),lerp(4.4,3.4,u)),V3(x-6,1.7,-.4)); }; return true; })()`},
 {id:'ww1',map:'villers',wx:'niebla',ed:[3.82,5.42],cap:'1918',grade:'old',setup:`(()=>{ const Z=spot(1,-120,true); const t=act('mk5' in VEH?'mk5':'mk1',0,Z.x,Z.z,.2); t.cine.th=1; const o=act('ft17',0,Z.x+9,Z.z-9,.2); o.cine.th=1;
   { const a=rel(t,-5,0,-3), g=rel(t,-5,0,60), b=rel(t,5,0,-2), h=rel(t,5,0,60); squad(0,'uk',a.x,a.z,g.x,g.z,5); squad(0,'uk',b.x,b.z,h.x,h.z,4); }
   const H=[{h:.05,p:rel(t,9,0,5)},{h:.75,p:rel(t,-13,0,-4)}]; ON_T=s=>{ for(const e of H) if(s>=e.h&&!e.d){ e.d=1; e.p.y=ground(e.p.x,e.p.z); boom(e.p); } };
   const c=rel(t,2.6,0,17); c.y=ground(c.x,c.z)+.75; CAM=()=>{ fov(38); camera.position.copy(c); camera.lookAt(rel(t,0,1.7,0)); }; return true; })()`},
 // --- tambores: 2ª Guerra ---
 // el tiro visto desde el proyectil: sale del Tiger y la cámara viaja al lado
 {id:'bala',map:'normandia',wx:'tarde',ed:[5.9,7.45],hits:[.12],cap:'1944',setup:`(()=>{ const Z=spot(1,30,22); const t=act('tiger1',1,Z.x,Z.z,0); t.gunPivot.rotation.x=0;
   const A=VEH.tiger1.ammo[0], S=mun3D(A,.088,PINT[(ammoTy(A),A.t)]), q=new THREE.Group(); S.g.rotation.x=Math.PI/2; q.add(S.g); q.scale.setScalar(1.9); q.visible=false; scene.add(q); CINE_OBJ.push(q);
   const L=new THREE.PointLight(0xffb060,0,14); let m0=null, d=0;
   ON_T=s=>{ if(s>=.12&&!t._f){ t._f=1; m0=t.muzzle.getWorldPosition(V3(0,0,0)); shoot(t); q.visible=true; q.position.copy(m0); }
     if(m0){ const w=s-.12; d=w<.16?w*14:2.24+(w-.16)*17; q.position.set(m0.x+Math.sin(t.heading)*d,m0.y+Math.sin(w*3)*.05,m0.z+Math.cos(t.heading)*d); q.rotation.y=t.heading; q.rotation.z=s*16; } };
   CAM=()=>{ const s=CAM_T, b=m0?q.position:t.muzzle.getWorldPosition(V3(0,0,0)), k=ease(Math.min(1,s/1.3)), sn=Math.sin(t.heading), cs=Math.cos(t.heading), R=lerp(3.1,1.05,k), a=lerp(.55,2.2,k);
     const f=Math.cos(a)*-R, r=Math.sin(a)*R; fov(lerp(46,40,k)); camera.position.set(b.x+cs*r-sn*f*1,b.y+lerp(.35,.16,k),b.z-sn*r-cs*f*1); camera.lookAt(b.x+sn*lerp(-1.2,.15,k),b.y,b.z+cs*lerp(-1.2,.15,k)); }; return true; })()`},
 {id:'t34',map:'prokhorovka',wx:'dia',ed:[7.45,8.8],hits:[.42],cap:'T-34-85',setup:`(()=>{ const Z=spot(1,150,true,30); const t=act('t3485',0,Z.x,Z.z,0), o=act('t34',0,Z.x+8,Z.z-10,0), p2=act('t3485',0,Z.x-9,Z.z-15,0); for(const q of [t,o,p2]) q.cine.th=1;
   ON_T=s=>{ for(const q of [t,o,p2]) q.speed=Math.max(q.speed,Math.min(q.T.maxF,11)); if(s>=.42&&!t._f){ t._f=1; shoot(t); } };
   CAM=()=>{ const u=CAM_U, p=rel(t,lerp(2.9,3.6,u),0,lerp(7.6,9.4,u)); p.y=ground(p.x,p.z)+.85; fov(50); camera.position.copy(p); camera.lookAt(rel(t,0,1.55,0)); }; return true; })()`},
 {id:'panther',map:'normandia',wx:'tarde',ed:[8.8,9.9],hits:[.33],setup:`(()=>{ const Z=spot(1,60,true); const t=act('panther',1,Z.x,Z.z,-.75); t.cine.th=.5;
   ON_T=s=>{ if(s>=.33&&!t._f){ t._f=1; const P=t.pos.clone(); P.y+=1.8; explode(P,'metal',1.6); destroy(t,null,true); try{ rackBlow(t); }catch(e){} } };
   const c=rel(t,5,0,12); c.y=ground(c.x,c.z)+1; CAM=()=>{ const u=CAM_U; fov(44); camera.position.copy(c); camera.lookAt(t.pos.x,t.pos.y+1.6+u*2,t.pos.z); }; return true; })()`},
 {id:'arty',map:'alamein',wx:'dia',ed:[9.9,11.85],hits:[.05,.6,1.15,1.6],setup:`(()=>{ const Z=spot(1,90); const A=[act('pz4f2',1,Z.x,Z.z,0),act('pz3j',1,Z.x+11,Z.z-9,0),act('pz3j',1,Z.x-12,Z.z-8,0),act('pz4f2',1,Z.x+3,Z.z-22,0)]; A.forEach(t=>t.cine.th=.7);
   const H=[.05,.6,1.15,1.6].map((h,i)=>({h,p:V3(Z.x+[13,-8,7,-15][i],0,Z.z+[4,9,14,2][i])}));
   ON_T=s=>{ for(const e of H) if(s>=e.h&&!e.d){ e.d=1; e.p.y=ground(e.p.x,e.p.z); boom(e.p); } };
   CAM=()=>{ const u=ease(CAM_U), a=2.6-u*.45, r=lerp(30,24,u), y=ground(Z.x,Z.z); fov(46); camera.position.set(Z.x+Math.sin(a+1)*r,y+lerp(9,4,u),Z.z+8-Math.cos(a)*r); camera.lookAt(Z.x,y+1.4,Z.z-2+u*4); }; return true; })()`},
 // la oruga de cerca: ruedas y eslabones girando
 {id:'oruga',map:'campomayo',wx:'tarde',ed:[11.85,13.54],cap:'Nahuel DL-43 · Argentina',setup:`(()=>{ const Z=spot(1); const t=act('nahuel',0,Z.x,Z.z,1.2); t.cine.th=.9;
   CAM=()=>{ const u=ease(CAM_U), p=rel(t,lerp(-3.4,-5.6,u),0,lerp(-1.6,4.6,u)); p.y=ground(p.x,p.z)+lerp(.55,1.15,u); fov(lerp(40,44,u)); camera.position.copy(p); camera.lookAt(rel(t,0,lerp(.7,1.45,u),lerp(.6,.9,u))); }; return true; })()`},
 {id:'is2',map:'berlin',wx:'lluvia',ed:[13.54,14.88],cap:'Berlín · 1945',setup:`(()=>{ const Z=spot(1,0,false,9); const t=act('is2' in VEH?'is2':'t3485',0,Z.x,Z.z,0); t.cine.th=.6;
   { const a=rel(t,-3.4,0,-1), g=rel(t,-3.4,0,60), b=rel(t,3.4,0,-4), h=rel(t,3.4,0,60); squad(0,'ru',a.x,a.z,g.x,g.z,4); squad(0,'ru',b.x,b.z,h.x,h.z,4); }
   CAM=()=>{ const u=CAM_U, p=rel(t,lerp(4,3.2,u),0,lerp(14,12,u)); p.y=ground(p.x,p.z)+1.1; fov(40); camera.position.copy(p); camera.lookAt(rel(t,-.4,1.8,0)); }; return true; })()`},
 {id:'tiger2',map:'normandia',wx:'tarde',ed:[14.88,16.3],hits:[.31],setup:`(()=>{ const Z=spot(2,30,true); const t=act('tiger2' in VEH?'tiger2':'tiger1',1,Z.x,Z.z,.5); t.cine.th=.4;
   ON_T=s=>{ if(s>=.31&&!t._f){ t._f=1; const P=t.pos.clone(); P.y+=1.8; explode(P,'metal',1.6); destroy(t,null,true); try{ rackBlow(t); }catch(e){} } };
   const c=rel(t,-7,0,12); c.y=ground(c.x,c.z)+1.5; CAM=()=>{ fov(44); camera.position.copy(c); camera.lookAt(t.pos.x,t.pos.y+1.7+CAM_U*1.8,t.pos.z); }; return true; })()`},
 {id:'nieve',map:'ardenas',wx:'nieve',ed:[16.3,17.75],hits:[.05],setup:`(()=>{ const Z=spot(1,0,true); const t=act('m10',0,Z.x,Z.z,1.2), o=act('m4a3e8',0,Z.x-14,Z.z-7,1.2); t.cine.th=.7; o.cine.th=.7; const h=rel(t,5,0,7);
   ON_T=s=>{ if(s>=.05&&!t._f){ t._f=1; h.y=ground(h.x,h.z); boom(h); } };
   CAM=()=>{ const u=CAM_U, p=rel(t,lerp(-6.2,-5,u),0,lerp(5.5,7,u)); p.y=ground(p.x,p.z)+2.1; fov(44); camera.position.copy(p); camera.lookAt(rel(t,.4,1.5,-.6)); }; return true; })()`},
 {id:'bombardeo',map:'prokhorovka',wx:'dia',ed:[17.75,19.1],setup:`(()=>{ const Z=spot(1,150,true,30); const L=[act('t3485',0,Z.x,Z.z,0),act('t34',0,Z.x+9,Z.z-12,0),act('t3485',0,Z.x-8,Z.z-24,0)]; L.forEach(t=>t.cine.th=.6);
   const by=act('pz4h',1,Z.x+300,Z.z+300,0); by.root.visible=false; const P=V3(Z.x,0,Z.z-8); P.y=ground(P.x,P.z); airPass(by,P,V3(0,0,-1));
   const PLn=planes[planes.length-1]; for(let i=0;i<600&&PLn&&!PLn.drops[0].done;i++){ REC=null; frame(1/30); }
   for(let i=0;i<40;i++){ REC=null; frame(1/30); }
   const C=V3(Z.x-24,0,Z.z-44); C.y=ground(C.x,C.z)+1.8;
   CAM=()=>{ const u=CAM_U, PLx=planes[planes.length-1], pg=PLx&&PLx.g?PLx.g.position:null; fov(54); camera.position.set(C.x,C.y+u*.6,C.z); const tg=V3(Z.x,P.y+5,Z.z-10); if(pg) tg.lerp(pg,.28); camera.lookAt(tg); }; return true; })()`},
 {id:'para',map:'normandia',wx:'tarde',ed:[19.1,20.2],setup:`(()=>{ const Z=zones[1]; paraDrop(Z,0); const T=transports[transports.length-1]; if(!T) return false;
   for(let i=0;i<900&&T.left>5;i++){ REC=null; frame(1/30); }
   let P0=null, D0=null;   // sigue siempre al mismo paracaidista
   CAM=()=>{ fov(50); const ch=chutes.filter(c=>!c.dead).map(c=>c.g.position), m=V3(0,0,0); ch.forEach(p=>m.add(p)); if(ch.length) m.multiplyScalar(1/ch.length); else m.copy(T.g.position);
     const d=T.g.position.clone().sub(m).setY(0).normalize(), top=P0||(P0=ch.reduce((a,p)=>p.y>a.y?p:a,ch[0]||m)), e=D0||(D0=d.clone()), u=CAM_U; camera.position.set(top.x-e.x*13-e.z*(7+u*3),top.y+3.5,top.z-e.z*13+e.x*(7+u*3)); camera.lookAt(top.x+e.x*6,top.y+.5,top.z+e.z*6); }; return true; })()`},
 // --- Guerra Fría en Corrientes ---
 {id:'tam',map:'itati',wx:'dia',ed:[20.2,22.15],cap:'TAM · Itatí, Corrientes',setup:`(()=>{ const Z=spot(0,0,1); const t=act('tam',0,Z.x,Z.z,Math.PI), o=act('tam',0,Z.x+7,Z.z+10,Math.PI); t.cine.th=.6; o.cine.th=.6;
   { const a=rel(t,-4.5,0,-2), g=rel(t,-4.5,0,60); squad(0,'ar',a.x,a.z,g.x,g.z,4); }
   CAM=()=>{ const u=ease(CAM_U), p=rel(t,lerp(4.2,-4.6,u),0,lerp(12,13,u)); p.y=ground(p.x,p.z)+lerp(.7,1.5,u); fov(50); camera.position.copy(p); camera.lookAt(rel(t,0,lerp(4,6,u),-10)); }; return true; })()`},
 {id:'leo',map:'costanera',wx:'dia',ed:[22.15,23.84],hits:[.82],cap:'Costanera de Corrientes',setup:`(()=>{ const Z=spot(1,0,false,10); const t=act('leopard1',1,Z.x,Z.z,Math.PI);
   ON_T=s=>{ if(s>=.82&&!t._f){ t._f=1; shoot(t); } };
   CAM=()=>{ const u=CAM_U, p=rel(t,lerp(5.2,4.2,u),0,lerp(9.5,8,u)); p.y=ground(p.x,p.z)+1.1; fov(42); camera.position.copy(p); camera.lookAt(rel(t,0,1.7,.6)); }; return true; })()`},
 {id:'abrams',map:'rotonda',wx:'tarde',ed:[23.84,25.18],hits:[.31],cap:'M1 Abrams',setup:`(()=>{ const Z=spot(1,0,false,10); const t=act('abrams',1,Z.x,Z.z,0);
   ON_T=s=>{ if(s>=.31&&!t._f){ t._f=1; shoot(t); } };
   CAM=()=>{ const u=CAM_U, p=rel(t,lerp(-3,-3.8,u),0,lerp(10.5,11.5,u)); p.y=ground(p.x,p.z)+.9; fov(38); camera.position.copy(p); camera.lookAt(rel(t,.4,1.7,1)); }; return true; })()`},
 {id:'puente',map:'puente',wx:'tarde',ed:[25.18,26.6],cap:'Puente General Belgrano',setup:`(()=>{ const x0=-200, zc=2.5, L=[act('tam',0,x0,zc,Math.PI/2),act('tam2c',0,x0-15,zc,Math.PI/2),act('tam',0,x0-30,zc,Math.PI/2),act('tam',0,x0-45,zc,Math.PI/2)];
   for(const t of L){ const d=W.deckAt?W.deckAt(t.pos.x,t.pos.z):null; if(d!=null){ t.pos.y=d; t.root.position.y=d; } t.cine.th=.7; }
   const A=osmGeo(osmData('puente'),...BELGRANO.p[0]);
   CAM=()=>{ const u=ease(CAM_U), t=L[0], y=t.pos.y; fov(50); camera.position.set(t.pos.x+lerp(16,24,u),y+lerp(3,16,u),t.pos.z+lerp(6,22,u)); camera.lookAt(lerp(t.pos.x-14,t.pos.x-22,u),y+1,t.pos.z); }; return true; })()`},
 {id:'artilleria',map:'costanera',wx:'tarde',ed:[26.6,27.95],hits:[.03,.45,.85,1.2],setup:`(()=>{ const Z=spot(1,0,false,8); const L=[act('t62m',1,Z.x,Z.z,Math.PI),act('t55',1,Z.x+3,Z.z+14,Math.PI),act('t62m',1,Z.x-3,Z.z+28,Math.PI)]; L.forEach(t=>t.cine.th=.5);
   const H=[.03,.45,.85,1.2].map((h,i)=>({h,p:V3(Z.x+[8,-7,6,-9][i],0,Z.z+[3,12,15,26][i])}));
   ON_T=s=>{ for(const e of H) if(s>=e.h&&!e.d){ e.d=1; e.p.y=ground(e.p.x,e.p.z); boom(e.p); } if(s>=.85&&!L[1]._f){ L[1]._f=1; destroy(L[1],null,true); } };
   const C=V3(Z.x+6,0,Z.z-17); C.y=ground(C.x,C.z)+1.6; CAM=()=>{ fov(46); camera.position.set(C.x,C.y+CAM_U*.8,C.z); camera.lookAt(Z.x,ground(Z.x,Z.z)+2,Z.z+8); }; return true; })()`},
 {id:'civ',map:'centro',wx:'tarde',ed:[27.95,29.33],setup:`(()=>{ const Z=spot(1,0,false,5); const C=V3(Z.x,0,Z.z); C.y=ground(C.x,C.z);
   for(let i=0;i<14;i++){ const P=makePerson('civ',-1,C.x+rand(-5,5),C.z-6-rand(0,14)); P.flee=true; P.cower=0; P.goal={x:C.x+rand(-5,5),z:C.z+60}; P.noEmb=now+99; }
   squad(0,'ar',C.x+4,C.z+2,C.x+4,C.z-80,5);
   CAM=()=>{ const u=CAM_U; fov(46); camera.position.set(C.x-1,C.y+1.5,C.z+4-u*2); camera.lookAt(C.x,C.y+1.4,C.z-10); }; return true; })()`},
 {id:'approach',map:'puente',wx:'tarde',ed:[29.33,31.9],setup:`(()=>{ const A=osmGeo(osmData('puente'),...BELGRANO.p[0]); const y0=(W.deckAt&&W.deckAt(A.x,A.z+2))||42;
   const g=makeB29(); g.userData.setGear(false); g.userData.setTilt(0); scene.add(g); CINE_OBJ.push(g); const v=62, dir=V3(1,0,0), start=V3(A.x-170,y0+66,A.z+24); g.position.copy(start); g.lookAt(start.clone().add(dir));
   ON_T=s=>{ g.position.copy(start).addScaledVector(dir,v*s); if(!g._s){ g._s=1; sfx('flyover',null,1.1,{near:true,rate:.75}); } };   // la cámara vuela delante del B-29, con el puente y el río atrás
   CAM=()=>{ const u=ease(CAM_U), p=g.position; fov(46); camera.position.set(p.x+lerp(44,30,u),p.y+lerp(9,-5,u),p.z+lerp(30,20,u)); camera.lookAt(p.x-lerp(4,-3,u),p.y-lerp(6,0,u),p.z); }; return true; })()`},
 // --- cierre ---
 {...require('./intro2-tomas.js').find(T=>T.id==='final'),setup:require('./intro2-tomas.js').find(T=>T.id==='final').setup.replace('nukeAt(L[0],P,dir);',"nukeAt(L[0],P,dir); { const o=nuke.plane.g, g=makeB29(); g.userData.setGear(false); g.userData.setTilt(0); g.position.copy(o.position); g.quaternion.copy(o.quaternion); scene.remove(o); scene.add(g); nuke.plane.g=g; }").replace('setScalar(3)','setScalar(1.5)')   // la Argentina tira con el Canberra: acá va el B-29 de la toma anterior
   .replace('g).addScaledVector(d,-42).addScaledVector(sd,16).add(V3(0,-7,0))','g).addScaledVector(d,lerp(34,22,CAM_U)).addScaledVector(sd,17).add(V3(0,-9,0))').replace('addScaledVector(d,12), B','addScaledVector(d,1), B')},
 {id:'caida',map:'itati',wx:'tarde',keep:1,ed:[33.55,36.5],setup:`(()=>{ if(!nuke||!nuke.bomb) return false; window.WARM=0;
   ON_T=()=>{ if(nuke&&nuke.bomb) nuke.bomb.m.scale.setScalar(1.5); };   // la cámara cae pegada a la bomba, mirando el pueblo
   CAM=()=>{ const B=nuke.bomb; if(!B) return; const p=B.m.position, u=ease(CAM_U); fov(lerp(46,54,u)); camera.position.set(p.x+lerp(6,3.4,u),p.y+lerp(2.4,9,u),p.z+lerp(8,5.5,u)); camera.lookAt(p.x,p.y-lerp(.6,1.6,u),p.z); }; return true; })()`},
 // la nuke nueva: arranca encima de los techos y sube con el hongo
 {id:'nuke',map:'itati',wx:'tarde',keep:1,ed:[36.5,41.35],logo:1,setup:require('./intro2-tomas.js').find(T=>T.id==='nuke').setup.replace(/const C=V3\(N\.Z\.x-120[\s\S]*$/,`const C=V3(N.P.x-470,0,N.P.z+285); C.y=ground(C.x,C.z)+26;
   CAM=()=>{ const s=CAM_T, u=ease(CAM_U), k=Math.max(0,1-s/1.6)*2.2; fov(lerp(40,52,u)); camera.position.set(C.x-u*70+Math.sin(s*47)*k,C.y+u*46+Math.sin(s*61)*k,C.z+u*40); camera.lookAt(N.P.x,N.P.y+lerp(70,175,u),N.P.z); camera.far=6000; camera.updateProjectionMatrix(); }; return true; })()`)},
];
