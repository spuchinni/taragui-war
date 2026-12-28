/* apoyo-bases.js — artillería fija en las bases y aeródromo de donde salen los aviones (09/12/2026, pedido de Sebastián:
   "la artillería la podemos dejar fija en las bases? y ahora un aeródromo más alejado de las bases en las que van a salir el apoyo
   aéreo, bombardeo y nuke"; todo por código).
   BATERÍA: en la base principal de cada bando (la de W.sp[team][0]) 4 piezas emplazadas detrás del muro, cada una en su pozo de sacos
   terreros con cajones de munición y 3 artilleros (las piezas de apoyos.js: leFH 18, M-30, M2A1, 25 libras, Schneider/Bofors…).
   Chocan (pierObs). Al pedir artillería giran hacia el blanco, alzan el tubo según la distancia y disparan de a una (`gunFlash`
   reemplazado: fogonazo en la boca, humo, polvo, retroceso y el cañonazo con posición) y el proyectil vuela en arco hasta donde cae.
   La animación de la batería (apoyos.js) usa estas piezas. Una explosión cerca destruye la pieza (queda negra, ladeada y humeando);
   sin piezas vivas ese bando no puede pedir artillería.
   AERÓDROMO: fuera del mapa, detrás de la base principal de cada bando, si la época tiene aviones o nuke: pista de 600 m con
   marcas, calle de rodaje, plataforma con aviones estacionados del bando, 2 hangares, torre de control y manga de viento, sobre su
   propio terreno. Época 3: pista de chapas perforadas (PSP) sobre pasto; épocas 4–5: hormigón.
   - Bombardeo/apoyo aéreo: al pedirlo, un avión del mismo modelo carretea por la pista, despega, sube y vuela en curva hasta donde
     arranca la pasada (`ferry`); el avión del núcleo espera escondido hasta que llega y sigue él (con el sonido en el que vuela).
   - Nuke: el B-29 del núcleo carretea, despega del aeródromo del bando y sube a 150 m antes de seguir su ruta (la cuenta regresiva
     se alarga lo que tarda). */
(()=>{
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const natOf=team=>{ const t=tanks.find(o=>o.team===team&&o.crew&&o.crew.nation); return t?t.crew.nation:(team===0?allyNation:foeNation); };
  const mainBase=team=>{ const S=W.sp&&W.sp[team]&&W.sp[team][0]; if(!S||typeof basesList!=='function') return null; let best=null, bd=1e9;
    for(const b of basesList()){ const d=Math.hypot(b.B.x-S.x,b.B.z-S.z); if(d<bd){ bd=d; best=b; } } return best&&bd<60?best:null; };
  const toW=(B,x,z)=>{ const c=Math.cos(B.a), s=Math.sin(B.a); return {x:B.x+x*c+z*s, z:B.z-x*s+z*c}; };
  const inPlay=(x,z,m)=>Math.abs(x)<(W.bx||700)-m&&Math.abs(z)<(W.bz||700)-m;
  const gAt=(x,z)=>{ const u=W.under?W.under(x,z,-1e4):null; return u!=null?u:heightAt(x,z); };
  const mats={}; const M=()=>{ if(mats.bag) return mats;
    mats.bag=new THREE.MeshLambertMaterial({color:0x8a7c5a}); mats.box=new THREE.MeshLambertMaterial({color:0x5a5a38}); mats.shell=new THREE.MeshLambertMaterial({color:0x7a6a3a});
    mats.dk=new THREE.MeshLambertMaterial({color:0x222220}); mats.burnt=new THREE.MeshLambertMaterial({color:0x1d1b19});
    return mats; };

  // =================================== BATERÍA ===================================
  const BAT={0:null,1:null}; let builtFor=null;
  function buildBattery(team){ const b=mainBase(team); if(!b||typeof gunPiece!=='function') return null; M();
    const B=b.B, nat=natOf(team), grp=new THREE.Group(); scene.add(grp); const guns=[];
    const CAND=[]; for(const zz of [-50,-44,-58,-24,-66,-16]) for(const sh of [0,18,-18,36,-36,55,-55]) CAND.push([zz,sh]);
    // pendiente del pozo (17/12/2026: en el Paso Cristo Redentor las piezas y los sacos quedaban en el aire en la ladera)
    const slope=(x,z)=>{ let lo=1e9, hi=-1e9; for(let a=0;a<6.28;a+=.785){ const h=gAt(x+Math.sin(a)*4.5,z+Math.cos(a)*4.5); lo=Math.min(lo,h); hi=Math.max(hi,h); } return hi-lo; };
    for(const pass of [1.2,2.5,1e9]) { if(guns.length) break; for(const [zz,sh] of CAND){ guns.length=0; let ok=true; const pos=[];
      for(let i=0;i<4;i++){ const lx=(i-1.5)*10+sh, p=toW(B,lx,zz); if(!inPlay(p.x,p.z,6)||(W.deckNear&&W.deckNear(p.x,p.z,8))||(typeof freeSpot==='function'&&!freeSpot(p.x,p.z,3))||slope(p.x,p.z)>pass){ ok=false; break; } pos.push({lx,p}); }
      if(!ok) continue;
      for(const {lx,p} of pos){ const g=gunPiece(nat,guns.length), y=gAt(p.x,p.z); g.position.set(p.x,y,p.z); g.rotation.y=B.a; grp.add(g);
        // pozo de sacos terreros abierto adelante, cajones y vainas
        const pit=new THREE.Group(); pit.position.copy(g.position); pit.rotation.y=B.a; grp.add(pit);
        for(let a=-150;a<=150;a+=20){ if(Math.abs(a)<35) continue; const r=a*Math.PI/180, R=4.2; const s=new THREE.Mesh(new THREE.BoxGeometry(2.2,.5,.8),mats.bag); s.position.set(Math.sin(r)*R,.25,Math.cos(r)*R-.8); s.rotation.y=r; pit.add(s);
          const s2=s.clone(); s2.position.y=.72; s2.scale.set(.92,.9,.92); pit.add(s2); }
        for(const [x,z] of [[-2.4,-3.2],[2.6,-2.9]]){ const c=new THREE.Mesh(new THREE.BoxGeometry(.9,.42,.5),mats.box); c.position.set(x,.21,z); c.rotation.y=Math.random(); pit.add(c);
          const c2=c.clone(); c2.position.y=.63; pit.add(c2); }
        for(let k=0;k<5;k++){ const v=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.45,6),mats.shell); v.rotation.z=Math.PI/2; v.rotation.y=Math.random()*3; v.position.set(rand(-1.5,1.5),.06,rand(-2.6,-1.6)); pit.add(v); }
        try{ for(const [x,z] of [[-1.3,-1.4],[1.2,-1.8],[.4,-2.6]]){ const pm=personMesh({team,kind:'crew'}).g; pm.position.set(x,0,z); pm.rotation.y=Math.PI+rand(-.5,.5); g.add(pm); } }catch(e){}
        // cada saco, cajón, vaina y artillero apoyado en el suelo de verdad (no a la altura del centro de la pieza)
        pit.updateMatrixWorld(true); g.updateMatrixWorld(true); const wv=new THREE.Vector3();
        for(const ch of pit.children){ ch.getWorldPosition(wv); ch.position.y+=gAt(wv.x,wv.z)-y; }
        for(const ch of g.children) if(ch.userData&&ch.userData.person!==undefined||ch.type==='Group'&&ch!==g.userData.pv){ ch.getWorldPosition(wv); const d=gAt(wv.x,wv.z)-y; if(Math.abs(d)<3) ch.position.y+=d; }
        // la pieza se inclina con la ladera (ruedas y mástil apoyados)
        { const c=Math.cos(B.a), s=Math.sin(B.a), hf=gAt(p.x+s*2,p.z+c*2), hb=gAt(p.x-s*2,p.z-c*2), hl=gAt(p.x+c*1.2,p.z-s*1.2), hr=gAt(p.x-c*1.2,p.z+s*1.2);
          g.rotation.order='YXZ'; g.rotation.x=-Math.atan2(hf-hb,4)*.9; g.rotation.z=Math.atan2(hl-hr,2.4)*.9; g.position.y=y-.05; }
        const c=Math.cos(B.a), s=Math.sin(B.a); pierObs.push({ob:{cx:p.x,cz:p.z,c,s,hw:1.3,hd:2.4},top:y+1.6,base:1,_bat:1});
        guns.push({g,pit,alive:true,lastT:-9,rec:0,yaw:B.a,el:.62,tYaw:B.a,tEl:.62,x:p.x,z:p.z,y}); }
      break; } }
    if(!guns.length){ scene.remove(grp); return null; }
    try{ if(window.fundir) for(const G of guns){ const u=G.g.userData; fundir(G.pit); fundir(G.g,[u.pv]); if(u.pv) fundir(u.pv,[u.br].filter(Boolean)); if(u.br&&u.br.isGroup) fundir(u.br); } }catch(e){ console.warn('fundir batería',e); }   // fluidez.js
    cullAdd(grp,B.x,gAt(B.x,B.z)+2,B.z,60,1300);
    return {team,grp,guns,B,nat,cx:guns.reduce((a,g)=>a+g.x,0)/guns.length,cz:guns.reduce((a,g)=>a+g.z,0)/guns.length}; }
  function ensure(){ if(builtFor===W||!W.sp||!W.sp[0]||!W.sp[1]||typeof basesList!=='function'||!basesList().length) return; builtFor=W;
    for(const tm of [0,1]){ try{ BAT[tm]=buildBattery(tm); }catch(e){ console.warn('batería',e); BAT[tm]=null; } }
    for(const tm of [0,1]){ try{ AERO[tm]=buildAirfield(tm); }catch(e){ console.warn('aeródromo',e); AERO[tm]=null; } } }
  function clearAll(){ for(const tm of [0,1]){ const B=BAT[tm]; if(B){ scene.remove(B.grp); } BAT[tm]=null; const A=AERO[tm]; if(A){ scene.remove(A.grp); } AERO[tm]=null; }
    for(let i=pierObs.length-1;i>=0;i--) if(pierObs[i]._bat) pierObs.splice(i,1); SHELLS.length=0; FERRY.length=0; builtFor=null; }

  // disparo de una pieza y proyectil en vuelo
  const SHELLS=[], shGeo=new THREE.CylinderGeometry(.06,.07,.5,6); shGeo.rotateX(Math.PI/2);
  function fireGun(Bt,target,flight){ let G=null; for(const g of Bt.guns) if(g.alive&&(!G||g.lastT<G.lastT)) G=g; if(!G) return false;
    const dx=target.x-G.x, dz=target.z-G.z, d=Math.hypot(dx,dz); G.yaw=G.tYaw=Math.atan2(dx,dz); G.el=G.tEl=Math.min(1.05,.32+d/2600); G.lastT=now; G.rec=1;
    G.g.rotation.y=G.yaw; const ud=G.g.userData; ud.pv.rotation.x=-G.el; G.g.updateMatrixWorld(true);
    const mz=ud.mz.clone(); ud.pv.localToWorld(mz);
    puff(mz.clone(),0xffa040,3.4,.22,0,1,true); puff(mz.clone(),0xfff0c0,1.9,.12,0,1,true);
    for(let j=0;j<4;j++) puff(mz.clone().add(V3(rand(-1,1),rand(0,1),rand(-1,1))),0x8a8378,rand(2.5,4),rand(1.8,2.8),1.2,.65);
    for(let j=0;j<3;j++) puff(V3(G.x+rand(-3,3),G.y+.4,G.z+rand(-3,3)),W.dust||0x9a8a6a,rand(2.5,4),rand(1,1.8),.5,.5);
    try{ if(!sfx('cannon',mz,1.1,{rate:rand(.62,.74),ref:40})) boom(.4,1,300); }catch(e){}
    if(gunGlow) gunGlow.intensity=Math.max(gunGlow.intensity,WX&&WX.night?.4:.1);
    const m=new THREE.Mesh(shGeo,mats.dk); m.position.copy(mz); scene.add(m);
    const T=V3(target.x,heightAt(target.x,target.z),target.z); SHELLS.push({m,a:mz.clone(),b:T,t0:now,dur:flight,H:Math.max(25,d*.2)});
    return true; }
  function stepBat(dt){ for(const tm of [0,1]){ const Bt=BAT[tm]; if(!Bt) continue;
      for(const G of Bt.guns){ const ud=G.g.userData; if(G.rec>0){ G.rec=Math.max(0,G.rec-dt*1.2); const a=1-G.rec; ud.br.position.z=ud.brZ-.6*(a<.06?a/.06:G.rec/.94); }
        if(!G.alive&&now<G.smk+150&&Math.random()<dt*2) puff(V3(G.x,G.y+1.2,G.z),0x2a2826,rand(1.5,2.5),3,1.6,.45); } }
    for(let i=SHELLS.length-1;i>=0;i--){ const S=SHELLS[i], k=Math.min(1,(now-S.t0)/S.dur), p=S.a.clone().lerp(S.b,k); p.y+=4*S.H*k*(1-k);
      const k2=Math.min(1,k+.01), q=S.a.clone().lerp(S.b,k2); q.y+=4*S.H*k2*(1-k2); S.m.position.copy(p); S.m.lookAt(q);
      if(k>=1){ scene.remove(S.m); SHELLS.splice(i,1); } } }
  function killGun(G){ if(!G.alive) return; G.alive=false; G.smk=now; G.g.traverse(o=>{ if(o.isMesh&&o.material){ o.material=mats.burnt; } });
    G.g.rotation.z=rand(-.25,.25); G.g.rotation.x=rand(-.08,.08); G.g.userData.pv.rotation.x=-.05; debris(V3(G.x,G.y+1,G.z),10,mats.burnt,5,.6); }

  const _gf=gunFlash;
  gunFlash=function(team,target){ ensure(); const Bt=BAT[team]; if(Bt&&Bt.guns.some(g=>g.alive)){ try{ if(fireGun(Bt,target,3.2)) return; }catch(e){ console.warn('batería',e); } } return _gf.apply(this,arguments); };
  const _ca=callArtillery;
  callArtillery=function(by,point){ ensure(); const Bt=by&&BAT[by.team];
    if(Bt&&!Bt.guns.some(g=>g.alive)){ if(by.isPlayer&&typeof banner==='function') banner(typeof EN==='function'&&EN()?'No artillery':'Sin artillería',typeof EN==='function'&&EN()?'Your base battery was destroyed':'La batería de tu base fue destruida',2.5); return false; }
    return _ca.apply(this,arguments); };
  const _bl=blast;
  blast=function(p,k){ const r=_bl.apply(this,arguments); try{ for(const tm of [0,1]){ const Bt=BAT[tm]; if(!Bt) continue; for(const G of Bt.guns){ if(!G.alive) continue;
        const d=Math.hypot(G.x-p.x,G.z-p.z); if(d<2.5+2.2*(k||1)) killGun(G); } } }catch(e){} return r; };
  window.BATERIA={get:tm=>BAT[tm],has:tm=>!!(BAT[tm]&&BAT[tm].guns.some(g=>g.alive)),ensure};

  // =================================== AERÓDROMO ===================================
  const AERO={0:null,1:null};
  const runTex=(()=>{ let t=null; return ()=>{ if(t) return t; const c=document.createElement('canvas'); c.width=64; c.height=512; const x=c.getContext('2d');
      x.fillStyle='#46484a'; x.fillRect(0,0,64,512); for(let i=0;i<900;i++){ const g=60+Math.random()*30|0; x.fillStyle=`rgba(${g},${g},${g+2},.35)`; x.fillRect(Math.random()*64,Math.random()*512,2,2); }
      x.fillStyle='#e8e8e2'; x.fillRect(30,40,4,150); x.fillRect(30,300,4,150); x.fillRect(2,0,3,512); x.fillRect(59,0,3,512);
      x.fillStyle='rgba(20,20,20,.25)'; for(let i=0;i<14;i++) x.fillRect(18+Math.random()*28,Math.random()*512,3,30+Math.random()*60);
      t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; }; })();
  const pspTex=(()=>{ let t=null; return ()=>{ if(t) return t; const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d');
      x.fillStyle='#5d5f52'; x.fillRect(0,0,128,128); x.fillStyle='#2e3a26'; for(let j=0;j<8;j++) for(let i=0;i<4;i++){ x.beginPath(); x.arc(16+i*32+(j%2)*16,8+j*16,4.5,0,7); x.fill(); }
      x.strokeStyle='rgba(30,30,25,.6)'; for(let j=0;j<8;j++){ x.beginPath(); x.moveTo(0,j*16); x.lineTo(128,j*16); x.stroke(); }
      t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; }; })();
  // 19/12/2026, pedido de Sebastián ("medio fea la pista"): PSP a escala real (planchas de 0,38 m con agujeros, juntas trabadas), desgaste
  // con marcas de ruedas y barro, banquinas de pasto pisado, pasto con manchas y franjas de corte, calles de rodaje y árboles al fondo.
  const pspTex2=(()=>{ let t=null; return ()=>{ if(t) return t; const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d');
      for(let i=0;i<8;i++){ const g=74+Math.random()*14|0; x.fillStyle=`rgb(${g},${g+3},${g-10})`; x.fillRect(i*32,0,32,256);              // una plancha por columna (u = a lo largo de la pista)
        x.fillStyle='rgba(255,255,240,.07)'; x.fillRect(i*32+3,0,2,256); x.fillRect(i*32+27,0,2,256);                                     // nervios
        for(let k=0;k<16;k++){ const cy=8+k*16+((i%2)?8:0), cx=i*32+16;
          x.fillStyle='rgba(190,190,170,.18)'; x.beginPath(); x.arc(cx-.8,cy-.8,4.6,0,7); x.fill();                                         // reborde del agujero
          x.fillStyle='#2c2e1c'; x.beginPath(); x.arc(cx,cy,3.4,0,7); x.fill();                                                          // pasto/tierra abajo
          if(Math.random()<.35){ x.fillStyle='rgba(62,84,34,.85)'; x.fillRect(cx-1.5,cy-1.5,3,3); } }
        x.fillStyle='rgba(20,20,14,.75)'; x.fillRect(i*32,0,1.5,256); const sj=(i%2)?128:0; x.fillRect(i*32,sj,32,1.5); }               // juntas trabadas
      for(let i=0;i<60;i++){ x.fillStyle=`rgba(${Math.random()<.5?110:60},${Math.random()<.5?70:55},30,.10)`; x.fillRect(Math.random()*256,Math.random()*256,2+Math.random()*10,6+Math.random()*30); }   // óxido
      t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; try{ t.anisotropy=renderer.capabilities.getMaxAnisotropy(); }catch(e){} return t; }; })();
  const pspMat=(w,d,ang)=>{ const t=pspTex2().clone(); t.needsUpdate=true; t.repeat.set(w/3,d/3); if(ang) t.rotation=ang; return new THREE.MeshLambertMaterial({map:t}); };
  const wearTex=(()=>{ let t=null; return ()=>{ if(t) return t; const c=document.createElement('canvas'); c.width=2048; c.height=128; const x=c.getContext('2d');
      for(let i=0;i<220;i++){ const z=64+(Math.random()-.5)*(Math.random()<.7?40:90), L=60+Math.random()*400; x.fillStyle=`rgba(18,16,12,${.05+Math.random()*.12})`; x.fillRect(Math.random()*2048,z,L,1.5+Math.random()*2.5); }   // ruedas
      for(let i=0;i<90;i++){ const e=Math.random()<.6, z=e?(Math.random()<.5?Math.random()*22:128-Math.random()*22):Math.random()*128, r=6+Math.random()*30;
        const gr=x.createRadialGradient(0,0,0,0,0,r); gr.addColorStop(0,`rgba(${70+Math.random()*16|0},${60+Math.random()*12|0},42,${.14+Math.random()*.2})`); gr.addColorStop(1,'rgba(70,60,42,0)');
        x.save(); x.translate(Math.random()*2048,z); x.scale(2.5,1); x.fillStyle=gr; x.beginPath(); x.arc(0,0,r,0,7); x.fill(); x.restore(); }   // barro
      for(const ex of [0,2048-140]) { const gr=x.createLinearGradient(ex,0,ex+140,0); gr.addColorStop(ex?0:1,'rgba(25,22,15,0)'); gr.addColorStop(ex?1:0,'rgba(25,22,15,.35)'); x.fillStyle=gr; x.fillRect(ex,0,140,128); }   // cabeceras más gastadas
      t=new THREE.CanvasTexture(c); return t; }; })();
  const edgeTex=(()=>{ let t=null; return ()=>{ if(t) return t; const c=document.createElement('canvas'); c.width=1024; c.height=64; const x=c.getContext('2d');
      for(let i=0;i<5000;i++){ const v=Math.random(), z=Math.abs(v-.5)*2, a=Math.max(0,.55-.55*z*z+(Math.random()-.5)*.25); const b=Math.random()<.5;
        x.fillStyle=b?`rgba(105,88,58,${a})`:`rgba(60,72,38,${a*.8})`; x.fillRect(Math.random()*1024,v*64,2+Math.random()*8,1+Math.random()*3); }
      t=new THREE.CanvasTexture(c); return t; }; })();
  function buildAirfield(team){ const R=RULE&&RULE().sup||{}; if(!R.air&&!R.nuke) return null; const b=mainBase(team); if(!b) return null;
    const B=b.B, era=W.era||(W.osm?5:3), bk={x:-Math.sin(B.a),z:-Math.cos(B.a)};                                    // hacia atrás de la base
    let t=0; for(;t<3000;t+=20){ const x=B.x+bk.x*t, z=B.z+bk.z*t; if(!inPlay(x,z,0)) break; }
    const D=t+240, cx=B.x+bk.x*D, cz=B.z+bk.z*D, ra=B.a;                                                             // pista paralela al borde del mapa
    // a la altura del punto más alto del terreno que queda debajo (si el mapa sigue más allá del borde), así nada lo tapa
    let y0=heightAt(B.x+bk.x*(t-10),B.z+bk.z*(t-10)); { const c=Math.cos(ra), sn=Math.sin(ra); for(let u=-500;u<=500;u+=25) for(let v=-160;v<=200;v+=20){ const wx=cx+u*c+v*sn, wz=cz-u*sn+v*c; const h=heightAt(wx,wz); if(isFinite(h)&&h>y0) y0=h; } }
    y0+=.15;
    const grp=new THREE.Group(); grp.position.set(cx,y0,cz); grp.rotation.y=ra; scene.add(grp);                    // local: x = a lo largo de la pista, +z = hacia el mapa
    const add=(geo,mat,x,y,z,ry=0,cast=false)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.rotation.y=ry; m.castShadow=cast; m.receiveShadow=true; grp.add(m); return m; };
    const gc=W.dust===0xc8b48a?0xcab38a:W.dust===0xd8dde0?0xe2e6e8:era>=4?0x6f7a4a:0x657447;
    const gtex=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,128,128);
      for(let i=0;i<500;i++){ const g=200+Math.random()*55|0; x.fillStyle=`rgba(${g},${g},${g},.5)`; x.beginPath(); x.arc(Math.random()*128,Math.random()*128,1+Math.random()*5,0,7); x.fill(); }
      for(let i=0;i<120;i++){ x.fillStyle='rgba(120,110,90,.18)'; x.fillRect(Math.random()*128,Math.random()*128,1+Math.random()*3,1+Math.random()*3); }
      const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(120,44); return t; })();
    const L=new THREE.MeshLambertMaterial({color:new THREE.Color(gc).multiplyScalar(.82),map:gtex}), concrete=new THREE.MeshLambertMaterial({color:0x8d8b84}), steel=new THREE.MeshLambertMaterial({color:0x6a6e66}),
      white=new THREE.MeshLambertMaterial({color:0xe6e4dc}), dark=new THREE.MeshLambertMaterial({color:0x2a2a28}), glass=new THREE.MeshLambertMaterial({color:0x6a8a96,emissive:0x111a1e}),
      wall=era>=4?concrete:new THREE.MeshLambertMaterial({color:0xa89a7a}), skirt=new THREE.MeshLambertMaterial({color:new THREE.Color(gc).multiplyScalar(.85).getHex(),side:THREE.DoubleSide});
    // terreno propio de 1000 × 360 m con faldón que baja (para que no se vea flotando donde el mapa no tiene suelo)
    { const g=new THREE.PlaneGeometry(1000,360,125,45); g.rotateX(-Math.PI/2); const P=g.attributes.position, col=new Float32Array(P.count*3), ph=[Math.random()*9,Math.random()*9,Math.random()*9];
      for(let i=0;i<P.count;i++){ const x=P.getX(i), z=P.getZ(i)+20;
        let v=1+.07*Math.sin(x*.021+ph[0])*Math.sin(z*.033+ph[1])+.05*Math.sin(x*.0063+z*.011+ph[2])+(Math.random()-.5)*.06;
        if(Math.abs(z)<60) v+=((Math.floor((z+60)/10)%2)?.035:-.035)*(1-Math.abs(z)/60);                                       // franjas de corte junto a la pista
        col[i*3]=v*(1+(Math.random()-.5)*.04); col[i*3+1]=v; col[i*3+2]=v*.97; }
      g.setAttribute('color',new THREE.BufferAttribute(col,3)); L.vertexColors=true; add(g,L,0,-.05,20);
      for(const [w,x,z,ry] of [[1000,0,200,0],[1000,0,-160,0],[360,500,20,Math.PI/2],[360,-500,20,Math.PI/2]]) add(new THREE.PlaneGeometry(w,40),skirt,x,-20,z,ry); }
    // pista, calle de rodaje y conexiones
    if(era>=4){ const rt=runTex().clone(); rt.needsUpdate=true; rt.repeat.set(1,6); const m=new THREE.MeshLambertMaterial({map:rt}); const g=new THREE.PlaneGeometry(600,32); g.rotateX(-Math.PI/2);
      const uv=g.attributes.uv; for(let i=0;i<uv.count;i++){ const u=uv.getX(i), v=uv.getY(i); uv.setXY(i,v,u); } add(g,m,0,.03,0);
      for(const sx of [-1,1]) for(let k=0;k<8;k++) add(new THREE.BoxGeometry(18,.02,1.6),white,sx*284,.05,-12+k*3.4);                                     // umbrales
      const tw=new THREE.PlaneGeometry(520,15); tw.rotateX(-Math.PI/2); add(tw,concrete,0,.02,48);
      for(const sx of [-1,1]){ const c=new THREE.PlaneGeometry(15,34); c.rotateX(-Math.PI/2); add(c,concrete,sx*250,.02,28); } }
    else { const RW=40, flat=(w,d,m,x,y,z)=>{ const g=new THREE.PlaneGeometry(w,d); g.rotateX(-Math.PI/2); return add(g,m,x,y,z); };
      const ov=(map,op)=>new THREE.MeshLambertMaterial({map,transparent:true,depthWrite:false,opacity:op,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
      flat(620,RW+26,ov(edgeTex(),1),0,.012,0);                                                                                   // banquinas de pasto pisado
      flat(600,RW,pspMat(600,RW),0,.03,0);                                                                                       // planchas
      flat(600,RW,ov(wearTex(),1),0,.032,0);                                                                                     // ruedas, barro y cabeceras gastadas
      for(const sx of [-1,1]){ flat(RW-4,.45,white,sx*296,.04,0); for(let k=0;k<6;k++) flat(10,1.2,white,sx*286,.04,-15+k*6); }   // umbral pintado
      flat(15,36,pspMat(15,36),-110,.028,RW/2+18); flat(15,36,pspMat(15,36),110,.028,RW/2+18);                                    // calles de rodaje a la plataforma
      const mk2=new THREE.MeshLambertMaterial({color:0xd8d0b0}), mk3=new THREE.MeshLambertMaterial({color:0xb83a2a});
      for(let k=-300;k<=300;k+=50) for(const sz of [-1,1]){ const b=add(new THREE.BoxGeometry(.35,.5,.9),(k/50)%2?mk3:mk2,k,.25,sz*(RW/2+2.5)); b.rotation.y=.05; } }   // balizas de borde
    const apz=82; { const a=new THREE.PlaneGeometry(220,52); a.rotateX(-Math.PI/2); add(a,era>=4?concrete:pspMat(220,52),0,.025,apz); }
    // hangares del otro lado de la pista, con la boca hacia la pista. 17/12/2026, 2.ª versión (pedido de Sebastián: "el hangar está incompleto";
    // la chapa curva estaba girada para abajo y quedaba enterrada): hangar tipo J de la RAF copiado de "j type hanger" de ElectricLeo en Sketchfab
    // (solo para mirar; por código): techo en arco rebajado de chapa acanalada con costillas, paredes laterales de ladrillo/hormigón con pilastras
    // y ventanas altas, fondo con ventanales, dintel reticulado sobre la boca, frontón de chapa y 3 hojas corredizas por lado que se apilan afuera,
    // sobre rieles y brazos que salen de la boca.
    const HT=(()=>{ const mk=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; };
      const roofC=era>=4?[118,124,116]:[104,108,86];
      const corr=mk(64,64,(x,w,h)=>{ for(let i=0;i<w;i++){ const v=.78+.22*Math.sin(i/w*Math.PI*2*4); x.fillStyle=`rgb(${roofC.map(c=>c*v|0)})`; x.fillRect(i,0,1,h); }
        for(let k=0;k<40;k++){ x.fillStyle=`rgba(${Math.random()<.5?60:150},${Math.random()<.5?50:110},30,.12)`; x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,4+Math.random()*20); } });
      const brick=mk(128,128,(x,w,h)=>{ if(era>=4){ x.fillStyle='#9a978e'; x.fillRect(0,0,w,h); x.strokeStyle='rgba(60,60,58,.35)'; for(let y=0;y<h;y+=32){ x.beginPath(); x.moveTo(0,y); x.lineTo(w,y); x.stroke(); } for(let i=0;i<300;i++){ x.fillStyle=`rgba(40,40,40,${Math.random()*.08})`; x.fillRect(Math.random()*w,Math.random()*h,3,3); } return; }
        x.fillStyle='#6b5a4a'; x.fillRect(0,0,w,h); for(let r=0;r<16;r++) for(let c=0;c<5;c++){ const g=150+Math.random()*40|0; x.fillStyle=`rgb(${g},${g*.55|0},${g*.42|0})`; x.fillRect(c*26+(r%2)*13-13,r*8+1,24,6); } });
      const brickS=brick.clone(); brickS.needsUpdate=true; brick.repeat.set(5,1.4); brickS.repeat.set(1/6.8,1/5); return {corr,brick,brickS}; })();
    const HM={roof:new THREE.MeshLambertMaterial({map:HT.corr,side:THREE.DoubleSide}), wall:new THREE.MeshLambertMaterial({map:HT.brick}), wallS:new THREE.MeshLambertMaterial({map:HT.brickS}), frame:new THREE.MeshLambertMaterial({color:era>=4?0x50544e:0x3f4234}),
      door:new THREE.MeshLambertMaterial({map:HT.corr,color:era>=4?0xd8dcd4:0xc8c4a8,side:THREE.DoubleSide}), inner:new THREE.MeshLambertMaterial({color:0x34332e,side:THREE.BackSide}), win:new THREE.MeshLambertMaterial({color:0x5f7a86,emissive:0x0c1418}),
      floor:new THREE.MeshLambertMaterial({color:0x4a4a46}), lamp:new THREE.MeshBasicMaterial({color:0xfff2c8}), sign:new THREE.MeshLambertMaterial({color:0xe8e4d8})};
    const hang=[]; for(const hx of [-70,40]){ const h=new THREE.Group(); h.position.set(hx,0,-62); grp.add(h);
      const HW=15, WH=7, RISE=6, Lh=34, Z0=-Lh/2, Z1=Lh/2, DH=9, arcY=x=>WH+RISE*Math.sqrt(Math.max(0,1-(x/HW)**2));
      const box=(w,hh,d,m,x,y,z,ry=0)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),m); o.position.set(x,y,z); o.rotation.y=ry; o.castShadow=true; o.receiveShadow=true; h.add(o); return o; };
      // techo en arco (x = 15 cos t, y = 7 + 6 sen t) con la chapa acanalada a lo largo de la curva
      { const N=24, pos=[], uv=[], idx=[]; for(let i=0;i<=N;i++){ const t=i/N*Math.PI, x=HW*1.01*Math.cos(t), y=WH+RISE*1.01*Math.sin(t); for(const [z,v] of [[Z0-.6,0],[Z1+.6,1]]){ pos.push(x,y,z); uv.push(i/N*9,v*(Lh/6)); } }
        for(let i=0;i<N;i++){ const a=i*2; idx.push(a,a+1,a+2, a+1,a+3,a+2); }
        const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
        const rf=new THREE.Mesh(g,HM.roof); rf.castShadow=true; h.add(rf); const inn=new THREE.Mesh(g,HM.inner); inn.scale.set(.985,.985,.99); inn.position.y=.08; h.add(inn);
        // costillas del arco por afuera
        for(let k=0;k<=8;k++){ const z=Z0+k*Lh/8, pts=[]; for(let i=0;i<=16;i++){ const t=i/16*Math.PI; pts.push(new THREE.Vector3(HW*1.03*Math.cos(t),WH+RISE*1.03*Math.sin(t),z)); }
          const r=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.14,4),HM.frame); h.add(r); }
        // lucernarios a lo largo del lomo
        for(const s of [-1,1]){ const t=Math.PI/2+s*.32, x=HW*1.035*Math.cos(t), y=WH+RISE*1.035*Math.sin(t); for(let k=0;k<4;k++){ const sl=box(2.2,.06,4.2,HM.win,x,y,Z0+4.2+k*8.5); sl.rotation.z=-s*.42; } } }
      // paredes laterales de ladrillo con pilastras y ventanas altas
      for(const s of [-1,1]){ const wl=box(.5,WH,Lh,HM.wall,s*HW,WH/2,0); wl.material=HM.wall;
        for(let k=0;k<=8;k++) box(.9,WH+.2,.7,HM.wall,s*(HW+.35),WH/2,Z0+k*Lh/8);
        for(let k=0;k<8;k++) box(.08,1.3,3.0,HM.win,s*(HW+.27),WH-1.6,Z0+(k+.5)*Lh/8);
        box(.7,.35,Lh+.6,HM.frame,s*(HW+.1),WH+.1,0); }                                                                          // canaleta
      // fondo: pared baja de ladrillo + frontón de chapa con ventanales
      { const sh=new THREE.Shape(); sh.moveTo(-HW,0); sh.lineTo(HW,0); for(let i=0;i<=20;i++){ const t=i/20*Math.PI, x=HW*Math.cos(t); sh.lineTo(x,arcY(x)); } sh.closePath();
        const bw=new THREE.Mesh(new THREE.ShapeGeometry(sh),HM.wallS); bw.position.z=Z0-.25; bw.rotation.y=Math.PI; h.add(bw); const bi=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshLambertMaterial({color:0x3a3934})); bi.position.z=Z0+.05; h.add(bi);
        for(let k=-3;k<=3;k++) box(2.6,2.2,.08,HM.win,k*3.6,WH+1.6,Z0-.32); box(1.6,2.4,.1,HM.frame,-9,1.2,Z0-.32); }
      // boca: dintel reticulado y frontón de chapa sobre la puerta
      { const LW=HW+4.5; box(LW*2,.9,.6,HM.frame,0,DH+.45,Z1+.2); box(LW*2,.18,.5,HM.frame,0,DH-.05,Z1+.2);
        for(let k=-8;k<=8;k++){ const d=box(.12,.95,.12,HM.frame,k*LW/8.6,DH+.45,Z1+.5); d.rotation.z=(k%2?1:-1)*.7; }
        const sh=new THREE.Shape(), xs=HW*Math.sqrt(1-((DH+.9-WH)/RISE)**2); sh.moveTo(-xs,DH+.9); sh.lineTo(xs,DH+.9); for(let i=0;i<=20;i++){ const x=xs-2*xs*i/20; sh.lineTo(x,arcY(x)); } sh.closePath();
        const gb=new THREE.Mesh(new THREE.ShapeGeometry(sh),HM.door); gb.position.z=Z1+.15; h.add(gb); const gi=gb.clone(); gi.rotation.y=Math.PI; gi.position.z=Z1+.1; h.add(gi);
        box(6,.9,.1,HM.sign,0,DH+2.1,Z1+.22);
        for(const s of [-1,1]){ box(.5,DH,.6,HM.wall,s*(HW-.1),DH/2,Z1); for(const y of [.12,DH-.1]) box(LW-HW+.6,.16,.16,HM.frame,s*(HW+(LW-HW)/2),y,Z1+.9);   // rieles que salen de la boca
          box(.22,DH,.22,HM.frame,s*LW,DH/2,Z1+.9); rod2(s); } }
      function rod2(s){ const LW=HW+4.5, o=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,Math.hypot(LW-HW,DH),5),HM.frame); o.position.set(s*(HW+(LW-HW)/2),DH/2,Z1+.9); o.rotation.z=s*Math.atan2(LW-HW,DH); h.add(o); }
      // adentro: piso, lámparas, banco, tambores, escalera
      { const flo=new THREE.Mesh(new THREE.PlaneGeometry(HW*2-.6,Lh-.4).rotateX(-Math.PI/2),HM.floor); flo.position.y=.04; flo.receiveShadow=true; h.add(flo);
        for(let k=0;k<4;k++) for(const x of [-6,6]){ const l=new THREE.Mesh(new THREE.ConeGeometry(.5,.4,10,1,true),HM.frame); l.position.set(x,WH+RISE-1.6,Z0+5+k*8); h.add(l); const b=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),HM.lamp); b.position.set(x,WH+RISE-1.8,Z0+5+k*8); h.add(b); }
        box(4,1,1,new THREE.MeshLambertMaterial({color:0x5a4430}),-HW+1.2,.5,Z0+3,Math.PI/2);
        for(let k=0;k<5;k++){ const d=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.9,10),new THREE.MeshLambertMaterial({color:[0x3c4a2c,0x7a2a1c,0x3c4a2c][k%3]})); d.position.set(HW-1+(k%2)*.7,.45,Z0+2+k*.7); h.add(d); }
        const ld=box(.6,4,.12,HM.frame,HW-1.2,2,Z0+10); ld.rotation.x=.2; }
      // 3 hojas corredizas por lado (cada una corre distinto y quedan apiladas afuera, sobre los brazos)
      const doors=[];
      for(const sd of [-1,1]) for(let i=0;i<3;i++){ const dg=new THREE.Group(); dg.userData.noMerge=1; const w=HW/3, x0=sd*(w*i+w/2); dg.position.set(0,0,Z1+.55+i*.28); h.add(dg);
        const lf=new THREE.Mesh(new THREE.BoxGeometry(w+.1,DH-.25,.12),HM.door); lf.position.set(x0,(DH-.25)/2+.1,0); lf.castShadow=true; dg.add(lf);
        for(const y of [.3,DH/2,DH-.55]){ const b=new THREE.Mesh(new THREE.BoxGeometry(w+.12,.18,.16),HM.frame); b.position.set(x0,y,0); dg.add(b); }
        for(const xx of [-w/2,w/2]){ const b=new THREE.Mesh(new THREE.BoxGeometry(.16,DH-.25,.16),HM.frame); b.position.set(x0+xx,(DH-.25)/2+.1,0); dg.add(b); }
        const wn=new THREE.Mesh(new THREE.BoxGeometry(w*.6,.9,.14),HM.win); wn.position.set(x0,DH-1.6,0); dg.add(wn);
        doors.push({g:dg,sd:sd*(HW-w*i)/(HW*1.02)}); }
      hang.push({x:hx,z:-62,mouth:-62+Z1,doors,open:0,want:0,R:HW});
      const ap2=new THREE.PlaneGeometry(38,26); ap2.rotateX(-Math.PI/2); const m2=new THREE.Mesh(ap2,era>=4?concrete:pspMat(38,26)); m2.position.set(0,.02,Z1+13); h.add(m2); }
    // torre de control, manga de viento, tanques de combustible
    { const tw=new THREE.Group(); tw.position.set(140,0,apz+18); grp.add(tw); const b1=new THREE.Mesh(new THREE.BoxGeometry(5,9,5),wall); b1.position.y=4.5; tw.add(b1); b1.castShadow=true;
      const cab=new THREE.Mesh(new THREE.BoxGeometry(6.4,2.6,6.4),glass); cab.position.y=10.3; tw.add(cab); const roof=new THREE.Mesh(new THREE.BoxGeometry(7.4,.4,7.4),dark); roof.position.y=11.8; tw.add(roof);
      const bl=new THREE.Mesh(new THREE.BoxGeometry(14,4,7),wall); bl.position.set(-9,2,0); tw.add(bl); const ant=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,6,4),steel); ant.position.y=15; tw.add(ant); }
    { const ws=new THREE.Group(); ws.position.set(-160,0,30); grp.add(ws); const pp=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,6,6),white); pp.position.y=3; ws.add(pp);
      const sock=new THREE.Mesh(new THREE.ConeGeometry(.6,3.2,10,1,true),new THREE.MeshLambertMaterial({color:0xff7a1a,side:THREE.DoubleSide})); sock.rotation.z=Math.PI/2+.25; sock.position.set(1.7,5.6,0); ws.add(sock); }
    { const fm=new THREE.MeshLambertMaterial({color:0x8a8e86}); for(let i=0;i<3;i++){ const f=add(new THREE.CylinderGeometry(2,2,6,14),fm,-190+i*6,1.9,apz+30,0,true); f.rotation.z=Math.PI/2; } }
    // aviones estacionados del bando, con la trompa hacia la pista
    const parked=[]; const mk=planeMaker(team); if(mk) for(let i=0;i<3;i++){ try{ const p=mk(); p.userData.parked=1; const bb=new THREE.Box3().setFromObject(p); p.position.set(-30+i*30,-bb.min.y+.05,apz+4); p.rotation.y=Math.PI; grp.add(p); parked.push(p); }catch(e){} }
    if(W.dust!==0xc8b48a){ const snow=W.dust===0xd8dde0, N=150, tg=new THREE.ConeGeometry(1,1,7); tg.translate(0,.5,0);
      const tm=new THREE.MeshLambertMaterial({color:snow?0x3c4a3a:0x2f4526}), im=new THREE.InstancedMesh(tg,tm,N), M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), V=new THREE.Vector3();
      for(let i=0;i<N;i++){ const far=i<N*.55, x=-490+Math.random()*980, z=far?-150+Math.random()*12:186+Math.random()*12, h=7+Math.random()*8, r=2.2+Math.random()*1.8;
        V.set(x,0,z); S.set(r,h,r); M.compose(V,Q,S); im.setMatrixAt(i,M); }
      im.castShadow=false; im.receiveShadow=true; grp.add(im);
      const N2=90, bg=new THREE.IcosahedronGeometry(1,1); bg.translate(0,1,0); const bm=new THREE.MeshLambertMaterial({color:snow?0x55584e:0x3d5a2c,flatShading:true}), ib=new THREE.InstancedMesh(bg,bm,N2);
      const tr=new THREE.InstancedMesh(new THREE.CylinderGeometry(.25,.35,1,5).translate(0,.5,0),new THREE.MeshLambertMaterial({color:0x4a3a2a}),N2);
      for(let i=0;i<N2;i++){ const far=i<N2*.55, x=-490+Math.random()*980, z=far?-148+Math.random()*14:184+Math.random()*14, r=3+Math.random()*2.5, h=3+Math.random()*2;
        V.set(x,h-.5,z); S.set(r,r*.9,r); M.compose(V,Q,S); ib.setMatrixAt(i,M); V.set(x,0,z); S.set(1,h,1); M.compose(V,Q,S); tr.setMatrixAt(i,M); }
      grp.add(ib); grp.add(tr); }
    try{ if(window.fundir){ for(const p of parked) fundir(p); for(const h of hang) for(const d of h.doors) fundir(d.g); fundir(grp,parked); } }catch(e){ console.warn('fundir aeródromo',e); }   // fluidez.js
    cullAdd(grp,cx,y0+5,cz,560,2600);
    const lw=(x,z,y=0)=>new THREE.Vector3(x,y,z).applyMatrix4(grp.matrixWorld); grp.updateMatrixWorld(true);
    return {team,grp,y0,ra,cx,cz,lw,apz,hang}; }
  function planeMaker(team){ const era=W.era||5, nat=natOf(team), axis=['de','it','jp'].includes(nat), SP=window.SUPPORT_PLANE||{};
    return era>=5?((window.SUPPORT_PLANE5||{})[nat]||window.makeA10):(SP[nat]||(axis?SP.de:SP.us)); }

  // ---------- vuelos desde el aeródromo ----------
  // ruta: carreteo acelerando por la pista, despegue y subida, curva hasta el punto de entrada (posición y rumbo dados)
  function flightPath(A,end,endDir,o){ const lw=A.lw, dirs=[1,-1]; let best=null;
    for(const s of dirs){ const st=lw(-s*280,0,0), en=lw(s*300,0,0), rd=en.clone().sub(st).setY(0).normalize(); const sc=rd.dot(end.clone().sub(en).setY(0).normalize()); if(!best||sc>best.sc) best={st,rd,sc,s}; }
    const pts=[], ts=[]; let t=0, v=0, p=best.st.clone(); p.y=A.y0+o.gy; const dt=.05; let H=null, tOut=0;
    // salida del hangar (17/12/2026, pedido de Sebastián: "que los aviones salgan del hangar, que se vea completa la animación"): se abren los portones,
    // rueda derecho hasta la pista, gira 90° y arranca el carreteo desde ahí (el hangar del lado que deja más pista por delante)
    if(o.hang&&A.hang&&A.hang.length){ const s=best.s; H=A.hang.slice().sort((a,b)=>s*(a.x-b.x))[0]; const y=A.y0+o.gy, r=8, zT=-r, push=q=>{ pts.push(q); ts.push(t); t+=dt; };
      const z0=o.z0!=null?o.z0:H.z; for(let k=0;k<Math.round(o.doorT/dt);k++) push(lw(H.x,z0).setY(y));              // esperando que abran (o.z0: arranca delante del hangar)
      let z=z0, vv=0; while(z<zT){ vv=Math.min(7,vv+1.6*dt); z=Math.min(zT,z+vv*dt); push(lw(H.x,z).setY(y)); }   // sale rodando
      tOut=t; const L=Math.PI/2*r; for(let d=vv*dt;d<L;d+=vv*dt){ const a=d/r; push(lw(H.x+s*(r-r*Math.cos(a)),zT+r*Math.sin(a)).setY(y)); }   // gira a la pista
      p=lw(H.x+s*r,0); p.y=y; v=vv; best.rd=lw(s,0).sub(lw(0,0)).setY(0).normalize(); }
    const tRoll=t;
    while(v<o.vLift){ v+=o.acc*dt; p.addScaledVector(best.rd,v*dt); t+=dt; pts.push(p.clone()); ts.push(t); }
    // subida derecho acelerando de vLift a la velocidad de la curva (antes la velocidad saltaba de golpe de ~47 a ~120 m/s al terminar la subida)
    const lift=p.clone(), tc=o.tc||4, t0=t, Ls=Math.min(300,Math.max(180,lift.distanceTo(end)*.25)), P3=end.clone().addScaledVector(endDir,-Ls);   // termina con un tramo recto: se nivela antes de la pasada
    const curve=vc=>{ const c1=lift.clone().addScaledVector(best.rd,(o.vLift+vc)/2*tc); c1.y=lift.y+o.climb0;
      const P0=c1, d=P0.distanceTo(P3), cl=Math.max(d*.45,Math.min(420,d*.8)), P1=P0.clone().addScaledVector(best.rd,cl), P2=P3.clone().addScaledVector(endDir,-cl); P1.y=P0.y+(P3.y-P0.y)*.55; P2.y=P3.y-(P3.y-P0.y)*.05;   // brazos largos: virajes abiertos; sube parejo
      const bz=f=>{ const a=1-f; return P0.clone().multiplyScalar(a*a*a).addScaledVector(P1,3*a*a*f).addScaledVector(P2,3*a*f*f).addScaledVector(P3,f*f*f); };
      let len=0, prev=P0; const N=120, S=[0]; for(let k=1;k<=N;k++){ const q=bz(k/N); len+=q.distanceTo(prev); prev=q; S.push(len); } return {c1,bz,len:len,N,S,lenT:len+Ls}; };
    let vc=o.v, C=curve(vc); if(o.minT){ const left=o.minT-t0-tc; if(left>0){ vc=Math.max(o.vMin,Math.min(o.v,C.lenT/left)); C=curve(vc); } }
    const nC=Math.ceil(tc/dt), acc=(vc-o.vLift)/tc, Lc=(o.vLift+vc)/2*tc;
    for(let k=1;k<=nC;k++){ const tt=k/nC*tc, f=(o.vLift*tt+.5*acc*tt*tt)/Lc, q=lift.clone().lerp(C.c1,f); q.y=lift.y+o.climb0*f*f; pts.push(q); t+=dt; ts.push(t); }
    // curva (Bézier cúbica) hasta la entrada, a velocidad de crucero
    const {bz,len,N,S}=C, tb=len/vc; for(let k=1;k<=Math.ceil(tb/dt);k++){ const want=len*k/Math.ceil(tb/dt); let j=1; while(j<N&&S[j]<want) j++; const f=(j-1+(want-S[j-1])/Math.max(1e-6,S[j]-S[j-1]))/N; pts.push(bz(Math.min(1,f))); t+=dt; ts.push(t); }
    { const Pe=pts[pts.length-1].clone(), n=Math.ceil(Ls/vc/dt); for(let k=1;k<=n;k++){ pts.push(Pe.clone().addScaledVector(endDir,Ls*k/n)); t+=dt; ts.push(t); } }
    return {pts,ts,T:t,H,tOut,tRoll,tLift:t0}; }
  function pathAt(F,t){ const {pts,ts}=F.path; if(t>=F.path.T) return {p:pts[pts.length-1],q:pts[pts.length-1].clone().add(F.endDir),i:pts.length-1}; let i=Math.max(0,Math.min(pts.length-2,Math.floor(t/.05)));
    const p=pts[i].clone().lerp(pts[i+1],Math.max(0,Math.min(1,(t-ts[i])/(.05)))); return {p,q:pts[Math.min(pts.length-1,i+3)],i}; }
  // orientación (09/12/2026, pedido de Sebastián: "las maniobras son muy irreales"): antes el alabeo era -yr*.9 cuadro a cuadro (giraba casi plano,
  // derrapando, y temblaba). Ahora el ladeo es el de un viraje coordinado, atan(v·ω/g) hasta 50° (40° el B-29), suavizado, sin ladeo rodando por la pista, y la
  // trompa sube un poco al rotar para despegar y en la subida.
  function orient(g,p,q,prevYaw,dt,pitchUp,maxB){ const S=g.userData._or||(g.userData._or={yr:0,roll:0,v:0,pp:null,pi:0}), h=Math.max(dt,1e-3);
    if(S.pp){ const vv=S.pp.distanceTo(p)/h; if(vv<400) S.v+=(vv-S.v)*Math.min(1,h*4); } S.pp=(S.pp||new THREE.Vector3()).copy(p); g.position.copy(p);
    const d=q.clone().sub(p); if(d.lengthSq()<1e-4) return prevYaw;
    const yaw=Math.atan2(d.x,d.z), path=Math.atan2(d.y,Math.hypot(d.x,d.z)), yr=prevYaw==null?0:((yaw-prevYaw+Math.PI*3)%(Math.PI*2)-Math.PI)/h;
    S.yr+=(yr-S.yr)*Math.min(1,h*4); const air=path>.004||S.v>45;
    const mb=maxB||.96, bank=air?Math.max(-mb,Math.min(mb,Math.atan(S.v*S.yr/9.8))):0; S.roll+=(-bank-S.roll)*Math.min(1,h*3);
    const aoa=air?Math.min(.1,.04+Math.max(0,path)*.6):0; S.pi+=(aoa-S.pi)*Math.min(1,h*2);
    g.rotation.order='YXZ'; g.rotation.set(-(path+S.pi+(pitchUp||0)),yaw,S.roll); return yaw; }

  const FERRY=[];
  function launchStrike(by,point){ ensure(); const A=AERO[by.team]; if(!A) return; const mk=planeMaker(by.team); if(!mk) return;
    const dir=V3(point.x-by.pos.x,0,point.z-by.pos.z); if(dir.lengthSq()<1) dir.set(0,0,1); dir.normalize();
    const end=point.clone().addScaledVector(dir,-420); end.y=heightAt(point.x,point.z)+65;
    const g=window.fundirAvion?fundirAvion(mk()):mk(); scene.add(g); const bb=new THREE.Box3().setFromObject(g);
    const F={by,point:point.clone(),dir,g,t0:now,endDir:dir,yaw:null,done:false,P:null,path:flightPath(A,end,dir,{gy:-bb.min.y+.05,acc:16,vLift:45,climb0:24,tc:3,v:130,vMin:70,minT:AIR_DELAY+.4,hang:1,doorT:2.6})};
    F.T=F.path.T; F.A=A; FERRY.push(F);
    // el cartel y las bengalas, con lo que tarda de verdad (antes decía 13 s y desde el aeródromo son unos 30)
    { const M=marks[marks.length-1], tt=F.T+420/105; if(M&&Math.hypot(M.p.x-point.x,M.p.z-point.z)<1) M.until=Math.max(M.until,now+tt+4); if(by.isPlayer) banner('Bombardeo pedido',`El avión está en camino: llega en unos ${Math.round(tt)} s`,2.5); }
    const H=F.path.H; if(H){ H.want=1; F.H=H; g.position.copy(F.path.pts[0]); g.rotation.set(0,A.ra,0); F.yaw=A.ra; }
    // la animación entera para tu bando (antes empezaba cuando el avión ya estaba en el aire): portones, salida, carreteo, despegue y llegada
    // (apoyos.js envuelve callAirstrike por fuera de este archivo y marca by._airCine después: se mira en el primer cuadro, stepFerry)
  }
  function hangarCine(F){ const A=F.A, H=F.path.H, PT=F.path, gh=heightAt(F.point.x,F.point.z); let last=null, lp=null;
    APCINE.start({dur:PT.T+4.6,title:window.LANG==='en'?'✈ Air support takes off':'✈ Despega el apoyo aéreo',upd:(k,t,c)=>{ const pp=F.g.position;
      if(t<PT.tOut+1){ const cp=A.lw(H.x+27,H.mouth+24); cp.y=A.y0+5.5; c.position.copy(cp); c.lookAt(pp.clone().setY(pp.y+1.5)); last=cp; }
      else if(t<PT.tLift+2.5){ const fw=new THREE.Vector3(Math.sin(F.yaw||0),0,Math.cos(F.yaw||0));
        if(!lp){ lp=pp.clone().addScaledVector(fw,95).add(A.lw(0,34).sub(A.lw(0,0))); lp.y=A.y0+3; } c.position.copy(lp); c.lookAt(pp); last=lp; }
      else if(t<PT.T){ const fw=new THREE.Vector3(Math.sin(F.yaw||0),0,Math.cos(F.yaw||0)), sd=new THREE.Vector3(-fw.z,0,fw.x);
        const want=pp.clone().addScaledVector(fw,-34).addScaledVector(sd,14).setY(pp.y+6), f=Math.min(1,(t-PT.tLift-2.5)/1.5), e=f*f*(3-2*f);
        const p=last&&f<1?last.clone().lerp(want,e):want; c.position.copy(p); c.lookAt(pp.clone().addScaledVector(fw,20)); if(f>=1) last=null; }
      else { const w=F.point.clone().addScaledVector(F.dir,-110).addScaledVector(new THREE.Vector3(-F.dir.z,0,F.dir.x),55); w.y=gh+30;
        if(!last) last=c.position.clone(); const f=Math.min(1,(t-PT.T)/1.4), e=f*f*(3-2*f); c.position.copy(last.clone().lerp(w,e)); c.lookAt(new THREE.Vector3(F.point.x,gh+4,F.point.z)); } } }); }
  const _cs=callAirstrike;
  callAirstrike=function(by,point){ const ok=_cs.apply(this,arguments); try{ if(ok&&by&&by.pos&&!airInfo(by).caza) launchStrike(by,point); }   // los cazas ya están en el aire (cazas.js)
    catch(e){ console.warn('aeródromo',e); } return ok; };
  const _ap=airPass;
  airPass=function(by,point,dir){ const n=planes.length, r=_ap.apply(this,arguments);
    try{ if(planes.length>n){ const P=planes[planes.length-1], F=FERRY.find(f=>!f.P&&f.by===by&&f.point.distanceTo(point)<1);
        if(F&&!F.done){ F.P=P; P._ferry=F; P._hold=true; P._start=P.g.position.clone(); P.g.visible=false; } else if(F){ F.P=P; scene.remove(F.g); FERRY.splice(FERRY.indexOf(F),1); } } }catch(e){ console.warn('aeródromo',e); }
    return r; };
  function stepDoors(dt){ for(const tm of [0,1]){ const A=AERO[tm]; if(!A||!A.hang) continue; for(const H of A.hang){ if(Math.abs(H.open-H.want)<1e-3) continue;
      H.open+=Math.sign(H.want-H.open)*Math.min(Math.abs(H.want-H.open),dt/2.4); const e=H.open*H.open*(3-2*H.open); for(const D of H.doors) D.g.position.x=D.sd*e*H.R*1.02; } } }
  function stepFerry(dt){ stepDoors(dt); for(let i=FERRY.length-1;i>=0;i--){ const F=FERRY[i], t=now-F.t0, a=pathAt(F,t);
      if(!F._cq){ F._cq=1; const by=F.by; try{ if(F.H&&by&&by._airCine===1&&window.APCINE&&APCINE.ok(1)&&!APCINE.on){ by._airCine=0; hangarCine(F); } }catch(e){ console.warn('aeródromo cine',e); } }
      if(F.H&&t>F.path.tOut+8&&!F._shut){ F._shut=1; if(!FERRY.some(o=>o!==F&&o.H===F.H&&now-o.t0<o.path.tOut+8)) F.H.want=0; }
      F.yaw=orient(F.g,a.p,a.q,F.yaw,dt,0,.87);   // cazas y bombarderos de apoyo: hasta 50°
      if(t>=F.T){ F.done=true; if(F.P){ const P=F.P; P._hold=false; P.g.visible=true; P.g.position.copy(P._start); scene.remove(F.g); FERRY.splice(i,1); }
        else if(t>F.T+30){ scene.remove(F.g); FERRY.splice(i,1); } } } }
  const _ua=updateArty;
  updateArty=function(dt){ ensure(); const r=_ua.apply(this,arguments);
    try{ stepBat(dt); stepFerry(dt);
      for(const P of planes){ if(!P._hold) continue; P.g.position.copy(P._start); P.life+=dt; P.g.visible=false; if(P.snd&&P._ferry) P.snd.set(P._ferry.g.position); } }catch(e){ if(!window._abErr){ window._abErr=1; console.warn('apoyo-bases',e); } }
    return r; };

  // ---------- nuke: el B-29 sale del aeródromo ----------
  const _cn=callNuke;
  callNuke=function(by){ const ok=_cn.apply(this,arguments);
    try{ ensure(); const N=nuke, A=ok&&by&&AERO[by.team]; if(N&&N.plane&&A){ const PL=N.plane, bb=new THREE.Box3().setFromObject(PL.g);
        // más ágil (09/12/2026, pedido de Sebastián: "la nuke se pone muy lenta"): de pedirla a la detonación eran ~33 s (carreteo de 14 s a 4,2 m/s²);
        // ahora carretea a 8 m/s² hasta 46 m/s (~6 s), sube 5 s, vuela a 150 m/s hasta la ruta y la ruta arranca 4 s más cerca del blanco (~24 s en total; la subida se reparte, sin trepar a 50 m/s)
        const SH=4; PL.g.position.addScaledVector(PL.dir,PL.v*SH); N.t-=SH; const start=PL.g.position.clone();
        // sale del hangar (17/12/2026, pedido de Sebastián: "sale de cualquier lado y no de un hangar"): si entra por el portón (hasta 28 m de envergadura,
        // el Vulcan y el Canberra) arranca adentro con los portones abriéndose; el B-29 y el Tu-4 (43 m) esperan en la plataforma delante del hangar
        let span=43; { const g0=PL.g, q=g0.quaternion.clone(); g0.quaternion.identity(); g0.updateMatrixWorld(true); const b2=new THREE.Box3().setFromObject(g0); span=b2.max.x-b2.min.x; g0.quaternion.copy(q); g0.updateMatrixWorld(true); }
        const inside=span<=28, mouth=A.hang&&A.hang.length?A.hang[0].mouth:-45;
        const path=flightPath(A,start,PL.dir.clone(),{gy:-(bb.min.y-PL.g.position.y)+(PL.g.userData.b29v3?0:1.6),acc:8,vLift:46,climb0:55,tc:5,v:150,vMin:150,hang:1,doorT:inside?2.6:1.2,z0:inside?null:mouth+16});
        if(path.H&&inside) path.H.want=1;
        N.ferry={t0:now,path,T:path.T,endDir:PL.dir.clone(),yaw:path.H?A.ra:null,start,H:inside?path.H:null}; N.t+=path.T;
        if(path.pts.length){ PL.g.position.copy(path.pts[0]); PL.g.rotation.set(0,A.ra,0); } } }catch(e){ console.warn('aeródromo nuke',e); }
    return ok; };
  const _un=updateNuke;
  updateNuke=function(dt){ const N=nuke, F=N&&N.ferry, PL=N&&N.plane; if(F&&PL&&!F.done) PL.g.position.copy(F.start); const r=_un.apply(this,arguments);
    try{ if(F&&PL&&nuke===N&&!F.done){ const t=now-F.t0, a=pathAt(F,t); F.yaw=orient(PL.g,a.p,a.q,F.yaw,dt,0,.7);   // el B-29 cargado: hasta 40° if(PL.snd) PL.snd.set(PL.g.position);
        if(F.H&&!F._shut&&t>F.path.tOut+8){ F._shut=1; if(!FERRY.some(o=>o.H===F.H&&now-o.t0<o.path.tOut+8)) F.H.want=0; }
        if(t>=F.T){ F.done=true; PL.g.position.copy(F.start); PL.g.rotation.set(0,0,0); PL.g.lookAt(F.start.clone().add(PL.dir)); delete PL.g.userData._or; } } }catch(e){ console.warn('nuke ferry',e); }
    return r; };

  // ---------- limpiar ----------
  const _cb=clearBattle; clearBattle=function(){ for(const F of FERRY) scene.remove(F.g); for(const S of SHELLS) scene.remove(S.m); clearAll(); return _cb.apply(this,arguments); };
  const _bw=buildWorld; buildWorld=function(){ clearAll(); return _bw.apply(this,arguments); };
  window.AERODROMO={get:tm=>AERO[tm],ferries:FERRY,ensure,info:()=>({bateria:[0,1].map(t=>BAT[t]?BAT[t].guns.filter(g=>g.alive).length:0),aerodromo:[0,1].map(t=>!!AERO[t]),vuelos:FERRY.length})};
})();
