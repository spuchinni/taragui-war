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
    { const g=new THREE.PlaneGeometry(1000,360); g.rotateX(-Math.PI/2); add(g,L,0,-.05,20);
      for(const [w,x,z,ry] of [[1000,0,200,0],[1000,0,-160,0],[360,500,20,Math.PI/2],[360,-500,20,Math.PI/2]]) add(new THREE.PlaneGeometry(w,40),skirt,x,-20,z,ry); }
    // pista, calle de rodaje y conexiones
    if(era>=4){ const rt=runTex().clone(); rt.needsUpdate=true; rt.repeat.set(1,6); const m=new THREE.MeshLambertMaterial({map:rt}); const g=new THREE.PlaneGeometry(600,32); g.rotateX(-Math.PI/2);
      const uv=g.attributes.uv; for(let i=0;i<uv.count;i++){ const u=uv.getX(i), v=uv.getY(i); uv.setXY(i,v,u); } add(g,m,0,.03,0);
      for(const sx of [-1,1]) for(let k=0;k<8;k++) add(new THREE.BoxGeometry(18,.02,1.6),white,sx*284,.05,-12+k*3.4);                                     // umbrales
      const tw=new THREE.PlaneGeometry(520,15); tw.rotateX(-Math.PI/2); add(tw,concrete,0,.02,48);
      for(const sx of [-1,1]){ const c=new THREE.PlaneGeometry(15,34); c.rotateX(-Math.PI/2); add(c,concrete,sx*250,.02,28); } }
    else { const pt=pspTex().clone(); pt.needsUpdate=true; pt.repeat.set(60,3); const m=new THREE.MeshLambertMaterial({map:pt}); const g=new THREE.PlaneGeometry(600,30); g.rotateX(-Math.PI/2); add(g,m,0,.03,0);
      const mk2=new THREE.MeshLambertMaterial({color:0xd8d0b0}); for(let k=-300;k<=300;k+=40) for(const sz of [-1,1]) add(new THREE.ConeGeometry(.35,.7,4),mk2,k,.35,sz*17); }
    const apz=82; { const a=new THREE.PlaneGeometry(220,52); a.rotateX(-Math.PI/2); add(a,era>=4?concrete:new THREE.MeshLambertMaterial({color:0x7d7458}),0,.025,apz); }
    // hangares del otro lado de la pista, con la boca hacia la pista
    const hang=[]; for(const hx of [-70,40]){ const h=new THREE.Group(); h.position.set(hx,0,-62); grp.add(h); const R2=13, Lh=34;
      const arc=new THREE.Mesh(new THREE.CylinderGeometry(R2,R2,Lh,18,1,true,-Math.PI/2,Math.PI),new THREE.MeshLambertMaterial({color:era>=4?0x7c8278:0x6d6a52,side:THREE.DoubleSide})); arc.rotation.x=Math.PI/2; h.add(arc); arc.castShadow=true;
      const back=new THREE.Mesh(new THREE.CircleGeometry(R2,18,0,Math.PI),steel); back.position.z=-Lh/2; back.rotation.y=Math.PI; h.add(back);
      // adentro oscuro (al fondo) y dos portones corredizos en la boca (17/12/2026: el avión sale del hangar)
      const fr=new THREE.Mesh(new THREE.CircleGeometry(R2*.96,18,0,Math.PI),dark); fr.position.z=-Lh/2+.4; h.add(fr);
      const flo=new THREE.Mesh(new THREE.PlaneGeometry(R2*2-.4,Lh-.6).rotateX(-Math.PI/2),dark); flo.position.y=.03; h.add(flo);
      const dm=new THREE.MeshLambertMaterial({color:era>=4?0x6c7268:0x5e5b46,side:THREE.DoubleSide}), doors=[];
      for(const sd of [-1,1]){ const dg=new THREE.Group(); dg.position.set(0,0,Lh/2+.15); h.add(dg);
        const pn=new THREE.Mesh(new THREE.CircleGeometry(R2,10,sd<0?Math.PI/2:0,Math.PI/2),dm); dg.add(pn);
        for(let k=1;k<4;k++){ const rib=new THREE.Mesh(new THREE.BoxGeometry(.12,R2*Math.sqrt(1-(k/4)**2)*.98,.12),dark); rib.position.set(sd*R2*k/4,R2*Math.sqrt(1-(k/4)**2)*.49,.08); dg.add(rib); }
        doors.push({g:dg,sd}); }
      hang.push({x:hx,z:-62,mouth:-62+Lh/2,doors,open:0,want:0,R:R2});
      const ap2=new THREE.PlaneGeometry(30,26); ap2.rotateX(-Math.PI/2); const m2=new THREE.Mesh(ap2,era>=4?concrete:new THREE.MeshLambertMaterial({color:0x7d7458})); m2.position.set(0,.02,Lh/2+13); h.add(m2); }
    // torre de control, manga de viento, tanques de combustible
    { const tw=new THREE.Group(); tw.position.set(140,0,apz+18); grp.add(tw); const b1=new THREE.Mesh(new THREE.BoxGeometry(5,9,5),wall); b1.position.y=4.5; tw.add(b1); b1.castShadow=true;
      const cab=new THREE.Mesh(new THREE.BoxGeometry(6.4,2.6,6.4),glass); cab.position.y=10.3; tw.add(cab); const roof=new THREE.Mesh(new THREE.BoxGeometry(7.4,.4,7.4),dark); roof.position.y=11.8; tw.add(roof);
      const bl=new THREE.Mesh(new THREE.BoxGeometry(14,4,7),wall); bl.position.set(-9,2,0); tw.add(bl); const ant=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,6,4),steel); ant.position.y=15; tw.add(ant); }
    { const ws=new THREE.Group(); ws.position.set(-160,0,30); grp.add(ws); const pp=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,6,6),white); pp.position.y=3; ws.add(pp);
      const sock=new THREE.Mesh(new THREE.ConeGeometry(.6,3.2,10,1,true),new THREE.MeshLambertMaterial({color:0xff7a1a,side:THREE.DoubleSide})); sock.rotation.z=Math.PI/2+.25; sock.position.set(1.7,5.6,0); ws.add(sock); }
    { const fm=new THREE.MeshLambertMaterial({color:0x8a8e86}); for(let i=0;i<3;i++){ const f=add(new THREE.CylinderGeometry(2,2,6,14),fm,-190+i*6,1.9,apz+30,0,true); f.rotation.z=Math.PI/2; } }
    // aviones estacionados del bando, con la trompa hacia la pista
    const parked=[]; const mk=planeMaker(team); if(mk) for(let i=0;i<3;i++){ try{ const p=mk(); p.userData.parked=1; const bb=new THREE.Box3().setFromObject(p); p.position.set(-30+i*30,-bb.min.y+.05,apz+4); p.rotation.y=Math.PI; grp.add(p); parked.push(p); }catch(e){} }
    cullAdd(grp,cx,y0+5,cz,560,2600);
    const lw=(x,z,y=0)=>new THREE.Vector3(x,y,z).applyMatrix4(grp.matrixWorld); grp.updateMatrixWorld(true);
    return {team,grp,y0,ra,cx,cz,lw,apz,hang}; }
  function planeMaker(team){ const era=W.era||5, nat=natOf(team), axis=['de','it','jp'].includes(nat), SP=window.SUPPORT_PLANE||{};
    return era>=5?window.makeA10:(SP[nat]||(axis?SP.de:SP.us)); }

  // ---------- vuelos desde el aeródromo ----------
  // ruta: carreteo acelerando por la pista, despegue y subida, curva hasta el punto de entrada (posición y rumbo dados)
  function flightPath(A,end,endDir,o){ const lw=A.lw, dirs=[1,-1]; let best=null;
    for(const s of dirs){ const st=lw(-s*280,0,0), en=lw(s*300,0,0), rd=en.clone().sub(st).setY(0).normalize(); const sc=rd.dot(end.clone().sub(en).setY(0).normalize()); if(!best||sc>best.sc) best={st,rd,sc,s}; }
    const pts=[], ts=[]; let t=0, v=0, p=best.st.clone(); p.y=A.y0+o.gy; const dt=.05; let H=null, tOut=0;
    // salida del hangar (17/12/2026, pedido de Sebastián: "que los aviones salgan del hangar, que se vea completa la animación"): se abren los portones,
    // rueda derecho hasta la pista, gira 90° y arranca el carreteo desde ahí (el hangar del lado que deja más pista por delante)
    if(o.hang&&A.hang&&A.hang.length){ const s=best.s; H=A.hang.slice().sort((a,b)=>s*(a.x-b.x))[0]; const y=A.y0+o.gy, r=8, zT=-r, push=q=>{ pts.push(q); ts.push(t); t+=dt; };
      for(let k=0;k<Math.round(o.doorT/dt);k++) push(lw(H.x,H.z).setY(y));                                  // esperando que abran
      let z=H.z, vv=0; while(z<zT){ vv=Math.min(7,vv+1.6*dt); z=Math.min(zT,z+vv*dt); push(lw(H.x,z).setY(y)); }   // sale rodando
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
    const g=mk(); scene.add(g); const bb=new THREE.Box3().setFromObject(g);
    const F={by,point:point.clone(),dir,g,t0:now,endDir:dir,yaw:null,done:false,P:null,path:flightPath(A,end,dir,{gy:-bb.min.y+.05,acc:16,vLift:45,climb0:24,tc:3,v:130,vMin:70,minT:AIR_DELAY+.4,hang:1,doorT:2.6})};
    F.T=F.path.T; F.A=A; FERRY.push(F);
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
  callAirstrike=function(by,point){ const ok=_cs.apply(this,arguments); try{ if(ok&&by&&by.pos) launchStrike(by,point); }catch(e){ console.warn('aeródromo',e); } return ok; };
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
        const path=flightPath(A,start,PL.dir.clone(),{gy:-(bb.min.y-PL.g.position.y)+1.6,acc:8,vLift:46,climb0:55,tc:5,v:150,vMin:150});
        N.ferry={t0:now,path,T:path.T,endDir:PL.dir.clone(),yaw:null,start}; N.t+=path.T; } }catch(e){ console.warn('aeródromo nuke',e); }
    return ok; };
  const _un=updateNuke;
  updateNuke=function(dt){ const N=nuke, F=N&&N.ferry, PL=N&&N.plane; if(F&&PL&&!F.done) PL.g.position.copy(F.start); const r=_un.apply(this,arguments);
    try{ if(F&&PL&&nuke===N&&!F.done){ const t=now-F.t0, a=pathAt(F,t); F.yaw=orient(PL.g,a.p,a.q,F.yaw,dt,0,.7);   // el B-29 cargado: hasta 40° if(PL.snd) PL.snd.set(PL.g.position);
        if(t>=F.T){ F.done=true; PL.g.position.copy(F.start); PL.g.rotation.set(0,0,0); PL.g.lookAt(F.start.clone().add(PL.dir)); delete PL.g.userData._or; } } }catch(e){ console.warn('nuke ferry',e); }
    return r; };

  // ---------- limpiar ----------
  const _cb=clearBattle; clearBattle=function(){ for(const F of FERRY) scene.remove(F.g); for(const S of SHELLS) scene.remove(S.m); clearAll(); return _cb.apply(this,arguments); };
  const _bw=buildWorld; buildWorld=function(){ clearAll(); return _bw.apply(this,arguments); };
  window.AERODROMO={get:tm=>AERO[tm],ferries:FERRY,ensure,info:()=>({bateria:[0,1].map(t=>BAT[t]?BAT[t].guns.filter(g=>g.alive).length:0),aerodromo:[0,1].map(t=>!!AERO[t]),vuelos:FERRY.length})};
})();
