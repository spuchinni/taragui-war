/* aire.js — combate aéreo y daño por zonas de los aviones (17/12/2026, pedido de Sebastián: "que los aviones se enfrenten también cuando se
   cruzan y que cuando sean alcanzados por proyectiles, según el daño recibido y dónde, se vayan destruyendo y desplomando").
   DAÑO POR ZONAS (bombarderos/cazas de apoyo `planes` y transportes `transports`): cada impacto cae en una zona según dónde pegó (el punto del
   rayo pasado a coordenadas del avión: +z = adelante; si no hay punto, una zona al azar pesada por tamaño): motor (trompa), ala izquierda o
   derecha, cola o fuselaje. Cada zona tiene su vida y se va viendo:
   - motor tocado: humo negro; roto: fuego, el avión pierde velocidad y planea en picada larga hasta estrellarse;
   - ala tocada: vapor de combustible; a mitad de vida se desprende la puntera; rota: el ala se parte en el encastre (los triángulos de las
     mallas que quedan afuera se separan en una pieza que cae dando vueltas) y el avión entra en tirabuzón hacia ese lado;
   - cola rota: el avión cabecea y cae de punta, dando tumbos; con la cola tocada sale humo claro;
   - fuselaje (vida total de siempre, `P.hp`): al llegar a cero cae en llamas; un impacto grande (cañón) puede hacerlo estallar en el aire:
     bola de fuego, se desprenden las dos alas y la cola y el resto cae dando vueltas.
   Al tocar el suelo, como antes: explosión, cráter y daño a la infantería.
   COMBATE: cuando un avión del bombardeo tiene uno enemigo a menos de 650 m (otro bombardeo o un transporte), lo enfrenta: si ya soltó las bombas,
   vira hacia él (hasta 0,7 rad/s, alabeado) y tira ráfagas con trazadoras cuando lo tiene adelante (12°, < 480 m); antes de soltar las bombas
   solo tira si lo tiene adelante. Los transportes y bombarderos se defienden con el ametrallador de cola en cualquier dirección. Los impactos
   van a `wplaneHit` con un punto del avión, así cuentan las zonas. Se queda peleando hasta 14 s más. Solo el anfitrión (o sin red). */
(()=>{
  if(typeof wplaneHit!=='function'||typeof planeFall!=='function') return;
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z), RND=(a,b)=>a+Math.random()*(b-a);
  const ZN=['eng','wL','wR','tail','fus'];
  // tamaño del avión (sin la caja de impacto) en sus coordenadas
  function dims(P){ if(P._dm) return P._dm; const g=P.g; g.updateMatrixWorld(true); const inv=g.matrixWorld.clone().invert(), b=new THREE.Box3(), tb=new THREE.Box3();
    g.traverse(o=>{ if(!o.isMesh||o===P.hit||!o.geometry) return; if(!o.geometry.boundingBox) o.geometry.computeBoundingBox(); tb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv); b.union(tb); });
    if(b.isEmpty()) b.set(V3(-7,-1,-5),V3(7,1.5,5)); return P._dm={b,span:Math.max(Math.abs(b.min.x),Math.abs(b.max.x)),zf:b.max.z,zb:b.min.z}; }
  function zones(P){ if(P.zn) return P.zn; const H=Math.max(40,P.hp||60); return P.zn={eng:H*.45,wL:H*.5,wR:H*.5,tail:H*.4,fus:H,m:{eng:H*.45,wL:H*.5,wR:H*.5,tail:H*.4}}; }
  function zoneOf(P,pt){ const D=dims(P);
    if(!pt){ const r=Math.random(); return r<.22?'eng':r<.47?'wL':r<.72?'wR':r<.86?'tail':'fus'; }
    const q=P.g.worldToLocal(pt.clone()), L=D.zf-D.zb;
    if(Math.abs(q.x)>Math.max(1.3,D.span*.2)&&q.z>D.zb+L*.3) return q.x>0?'wL':'wR';
    if(q.z>D.zf-L*.2) return 'eng'; if(q.z<D.zb+L*.22) return 'tail'; return 'fus'; }
  // posición del mundo de una zona (para humo, fuego y para apuntar)
  function zoneW(P,z){ const D=dims(P), L=D.zf-D.zb, sd=z==='wL'?1:-1;
    const q=z==='eng'?V3(0,0,D.zf-L*.08):z==='tail'?V3(0,.3,D.zb+L*.1):z==='fus'?V3(0,0,D.zb+L*.5):V3(sd*D.span*.55,0,D.zb+L*.6);
    return P.g.localToWorld(q); }

  // ---- separar parte de las mallas (puntera o ala entera) en una pieza que cae ----
  const PIECES=[];
  function cutOff(P,test,vel){ const g=P.g; g.updateMatrixWorld(true); const inv=g.matrixWorld.clone().invert(), piece=new THREE.Group(); let n=0;
    const meshes=[]; g.traverse(o=>{ if(o.isMesh&&o!==P.hit&&o.visible&&o.geometry&&o.geometry.attributes.position) meshes.push(o); });
    const A=V3(0,0,0), B=V3(0,0,0), C=V3(0,0,0), M=new THREE.Matrix4();
    for(const m of meshes){ let geo=m.geometry; if(geo.index) geo=geo.toNonIndexed(); const pos=geo.attributes.position, cnt=pos.count; if(cnt<3) continue;
      M.multiplyMatrices(inv,m.matrixWorld); const keep=[], cut=[];
      for(let i=0;i<cnt;i+=3){ A.fromBufferAttribute(pos,i).applyMatrix4(M); B.fromBufferAttribute(pos,i+1).applyMatrix4(M); C.fromBufferAttribute(pos,i+2).applyMatrix4(M);
        (test((A.x+B.x+C.x)/3,(A.y+B.y+C.y)/3,(A.z+B.z+C.z)/3)?cut:keep).push(i); }
      if(!cut.length) continue;
      const sub=idx=>{ const G=new THREE.BufferGeometry(); for(const k in geo.attributes){ const at=geo.attributes[k], s=at.itemSize, arr=new at.array.constructor(idx.length*3*s);
          let w=0; for(const i of idx) for(let v=0;v<3;v++) for(let c=0;c<s;c++) arr[w++]=at.array[(i+v)*s+c]; G.setAttribute(k,new THREE.BufferAttribute(arr,s,at.normalized)); } return G; };
      m.geometry=sub(keep); const pm=new THREE.Mesh(sub(cut),m.material); pm.matrixAutoUpdate=true; M.decompose(pm.position,pm.quaternion,pm.scale); piece.add(pm); n+=cut.length; }
    if(!n) return null; piece.position.copy(g.position); piece.quaternion.copy(g.quaternion); piece.updateMatrixWorld(true); scene.add(piece);
    PIECES.push({g:piece,v:(vel||V3(0,0,0)).clone(),w:V3(RND(-3,3),RND(-2,2),RND(-4,4)),t:0,fire:RND(0,1)<.6}); return piece; }
  const fwd=P=>V3(0,0,1).applyQuaternion(P.g.quaternion);
  function loseWing(P,sd,frac){ const D=dims(P), x0=frac?D.span*frac:Math.max(1.2,D.span*.17), L=D.zf-D.zb;
    const vel=fwd(P).multiplyScalar((P.v||80)*.8).add(V3(0,-2,0)), zMin=D.zb+L*.28;
    cutOff(P,(x,y,z)=>x*sd>x0&&z>zMin,vel);
    puff(zoneW(P,sd>0?'wL':'wR'),0xffa040,3,.25,0,1,true); debris(zoneW(P,sd>0?'wL':'wR'),6,darkMat,6,.5); }
  function loseTail(P){ const D=dims(P), L=D.zf-D.zb; cutOff(P,(x,y,z)=>z<D.zb+L*.16,fwd(P).multiplyScalar((P.v||80)*.7)); }

  // ---- impacto ----
  const _wh=wplaneHit;
  wplaneHit=function(P,dmg,by,pt){ if(!P||P.baseObj||P.sv||!P.g||(typeof net!=='undefined'&&net.guest)) return _wh.apply(this,arguments);
    if(P.down){ return; }
    const Z=zones(P), z=zoneOf(P,pt); let kill=null;
    if(z!=='fus'){ const before=Z[z]; Z[z]-=dmg; const m=Z.m[z];
      if((z==='wL'||z==='wR')&&before>m*.5&&Z[z]<=m*.5&&Z[z]>0) loseWing(P,z==='wL'?1:-1,.62);             // se va la puntera
      if(Z[z]<=0&&before>0) kill=z==='eng'?'eng':z==='tail'?'tail':z; }
    if(dmg>=60&&(P.hp-dmg*.6<=0||Math.random()<.18)) kill='boom';                                            // cañonazo: puede estallar en el aire
    if(kill) P.hp=Math.min(P.hp,dmg*.6);                                                                     // que lo derribe el original (feed y puntos)
    const r=_wh.call(this,P,kill?dmg:dmg*.6,by,pt);
    if(P.down&&!P.fall){ P.fall=kill||(Z.eng<Z.m.eng*.3?'eng':Z.wL<Z.m.wL*.3?'wL':Z.wR<Z.m.wR*.3?'wR':Z.tail<Z.m.tail*.3?'tail':'fus'); startFall(P); }
    return r; };
  function startFall(P){ P.fv=fwd(P).multiplyScalar(P.v||80); P.ft=0; P.spin=0; const F=P.fall;
    if(F==='wL'||F==='wR'){ loseWing(P,F==='wL'?1:-1,0); P.spin=(F==='wL'?1:-1)*RND(2.2,3.4); }
    else if(F==='tail'){ loseTail(P); }
    else if(F==='boom'){ const p=P.g.position.clone(); for(let k=0;k<4;k++) puff(p.clone().add(V3(RND(-4,4),RND(-2,2),RND(-4,4))),0xff9a30,RND(5,8),.5,0,1,true);
      puff(p,0x1e1a16,10,4,1.5,.8); debris(p,14,darkMat,14,.6); try{ boom(distVol(p,.9),1.2,300); }catch(e){}
      loseWing(P,1,0); loseWing(P,-1,0); loseTail(P); P.fv.multiplyScalar(.5); P.spin=RND(-2,2); } }
  // ---- caída según lo que se rompió ----
  const _pf=planeFall;
  planeFall=function(P,dt){ if(!P.fall) return _pf.apply(this,arguments); const g=P.g, F=P.fall; P.ft+=dt;
    if(F==='eng'){ P.fv.multiplyScalar(1-dt*.06); P.fv.y-=9.8*dt*.32; g.rotateX(dt*.07); g.rotateZ(dt*.12); }
    else if(F==='wL'||F==='wR'){ P.fv.multiplyScalar(1-dt*.18); P.fv.y-=9.8*dt*.9; g.rotateZ(P.spin*dt); g.rotateX(dt*.5); g.rotateY(P.spin*dt*.25); }
    else if(F==='tail'){ P.fv.multiplyScalar(1-dt*.12); P.fv.y-=9.8*dt*.95; g.rotateX(dt*(P.ft<1.5?1.1:2.4)); g.rotateZ(dt*.6); }
    else if(F==='boom'){ P.fv.multiplyScalar(1-dt*.4); P.fv.y-=9.8*dt; g.rotateX(dt*1.8); g.rotateZ(P.spin*dt); }
    else { P.fv.multiplyScalar(1-dt*.1); P.fv.y-=9.8*dt*.6; g.rotateX(dt*.25); g.rotateZ(dt*.6); }
    g.position.addScaledVector(P.fv,dt);
    P.fx=(P.fx||0)-dt; if(P.fx<=0){ P.fx=.07; const src=F==='wL'||F==='wR'?zoneW(P,F):F==='tail'?zoneW(P,'fus'):zoneW(P,'eng');
      puff(src,0x2a2622,RND(3,5),3,1.2,.75); puff(src,0xff8a30,2.2,.35,0,1,true); }
    const q=g.position, gh=heightAt(q.x,q.z); if(q.y>gh+1) return false;
    const pt=q.clone().setY(gh); blast(pt,2); addCrater(pt,6,1.8); infBlast(pt,12,P.killer); boom(distVol(pt,1),2,250); return true; };
  // ---- humo de las zonas tocadas mientras vuela, y piezas que caen ----
  function smoke(P,dt){ if(!P.zn||P.down) return; P._sm=(P._sm||0)-dt; if(P._sm>0) return; P._sm=.09; const Z=P.zn, M=Z.m;
    if(Z.eng<M.eng*.75) puff(zoneW(P,'eng'),Z.eng<M.eng*.35?0x1e1c1a:0x3a3632,RND(1.6,2.6),2.2,.4,.6);
    if(Z.eng<M.eng*.35&&Math.random()<.5) puff(zoneW(P,'eng'),0xff8a30,1.2,.2,0,1,true);
    for(const w of ['wL','wR']) if(Z[w]<M[w]*.8) puff(zoneW(P,w),Z[w]<M[w]*.4?0x2a2622:0xd8d8d2,RND(1.2,2),1.6,.2,.45);
    if(Z.tail<M.tail*.6) puff(zoneW(P,'tail'),0x8a8680,1.4,1.4,.2,.4); }
  function stepPieces(dt){ for(let i=PIECES.length-1;i>=0;i--){ const S=PIECES[i]; S.t+=dt; S.v.multiplyScalar(1-dt*.5); S.v.y-=9.8*dt; S.g.position.addScaledVector(S.v,dt);
      S.g.rotation.x+=S.w.x*dt; S.g.rotation.y+=S.w.y*dt; S.g.rotation.z+=S.w.z*dt;
      if(S.fire&&S.t<6){ S.ft=(S.ft||0)-dt; if(S.ft<=0){ S.ft=.12; puff(S.g.position.clone(),0x2a2622,2.2,2,.6,.6); } }
      const p=S.g.position, gh=heightAt(p.x,p.z); if(p.y<gh+.3||S.t>40){ if(p.y<gh+.3){ debris(p.clone().setY(gh+.5),5,darkMat,4,.5); puff(p.clone().setY(gh+.5),0x8a7a62,3,1.5,.6,.6); }
        scene.remove(S.g); PIECES.splice(i,1); } } }

  // ---- combate entre aviones ----
  const teamOf=P=>P.team??(P.by&&P.by.team);
  const fighter=P=>!!(P.drops);                                         // los del bombardeo/apoyo (cazabombarderos); los transportes no
  const allPl=()=>{ const L=[]; for(const P of planes) if(!P.down&&P.g&&P.g.visible!==false&&!P._hold) L.push(P); if(typeof transports!=='undefined') for(const P of transports) if(!P.down&&P.g) L.push(P); return L; };
  const tmpT=V3(0,0,0);
  function shoot(P,T,from,cone,chance,dmg,col){ const to=T.g.position.clone().add(V3(RND(-6,6),RND(-2,2),RND(-6,6)));
    tracer(from,to,col); P._sf=(P._sf||0)+1; if(P._sf%3===0) try{ sfx('mgshot',from,.35,{rate:.9,maxD:700}); }catch(e){}
    if(Math.random()<chance){ const D=dims(T), q=V3(RND(-D.span,D.span)*.8,RND(-.3,.6),RND(D.zb,D.zf)); const pt=T.g.localToWorld(q);
      debris(pt,2,sparkMat,3,.4); wplaneHit(T,dmg,P.by||null,pt); } }
  function dogfight(dt){ if(typeof net!=='undefined'&&net.guest) return; const L=allPl(); if(L.length<2) return;
    for(const P of L){ const tm=teamOf(P); let best=null, bd=650; for(const T of L){ if(T===P||teamOf(T)===tm) continue; const d=T.g.position.distanceTo(P.g.position); if(d<bd){ bd=d; best=T; } }
      if(!best){ P._df=0; continue; }
      const p=P.g.position, to=tmpT.copy(best.g.position).sub(p), d=to.length(); to.normalize(); const dir=P.dir, cosA=dir.dot(to);
      if(P.pil) continue;                                                                    // el pilotado tira solo cuando aprieta el jugador
      if(fighter(P)){ const free=!P.drops.some(x=>!x.done)&&!(P.caza&&P.caza.ph<2);
        if(free){ P._dfT=(P._dfT||0)+dt; if(P._dfT<14){ P.life=Math.max(P.life,3);                                       // vira hacia el enemigo
            const yw=Math.atan2(dir.x,dir.z), yt=Math.atan2(to.x,to.z); let dy=((yt-yw+Math.PI*3)%(Math.PI*2))-Math.PI; const tr=Math.max(-.7,Math.min(.7,dy*1.5))*dt;
            const ny=yw+tr, cp=Math.max(-.35,Math.min(.35,Math.asin(Math.max(-1,Math.min(1,dir.y)))+Math.max(-.25,Math.min(.25,(to.y-dir.y)))*dt));
            dir.set(Math.sin(ny)*Math.cos(cp),Math.sin(cp),Math.cos(ny)*Math.cos(cp)).normalize();
            P._bank=(P._bank||0)+((-Math.max(-1,Math.min(1,dy*1.2)))-(P._bank||0))*Math.min(1,dt*3);
            P.g.rotation.order='YXZ'; P.g.rotation.set(-cp,ny,P._bank);
            const gh=heightAt(p.x,p.z); if(p.y<gh+40) dir.y=Math.max(dir.y,.15); } }
        P._gt=(P._gt||0)-dt;
        if(cosA>.978&&d<480&&P._gt<=0){ P._gt=.085; const fw=dir.clone(), sd=V3(-fw.z,0,fw.x), D=dims(P);
          for(const s of [-1,1]){ const o=p.clone().addScaledVector(sd,s*D.span*.4).addScaledVector(fw,2); shoot(P,best,o,0,.3*(1-d/520),window.makeA10&&(W.era||5)>=5?12:4,tm===0?0xffd080:0xff9a70); } } }
      else if(d<380){ P._gt=(P._gt||0)-dt; if(P._gt<=0){ P._gt=.16; const D=dims(P), o=P.g.localToWorld(V3(0,.8,D.zb+1.5)); shoot(P,best,o,0,.12*(1-d/400),3,tm===0?0xffd080:0xff9a70); } } } }

  const _ua=updateArty;
  updateArty=function(dt){ const r=_ua.apply(this,arguments);
    try{ dogfight(dt); for(const P of planes) smoke(P,dt); if(typeof transports!=='undefined') for(const P of transports) smoke(P,dt); stepPieces(dt); }catch(e){ if(!window._aireErr){ window._aireErr=1; console.warn('aire',e); } }
    return r; };
  const _cb=clearBattle; clearBattle=function(){ for(const S of PIECES) scene.remove(S.g); PIECES.length=0; return _cb.apply(this,arguments); };
  window.AIRE={zones,zoneOf,loseWing,pieces:PIECES,info:()=>({aviones:allPl().map(P=>({team:teamOf(P),hp:P.hp|0,zn:P.zn&&ZN.map(z=>z+':'+(P.zn[z]|0)).join(' ')})),piezas:PIECES.length})};
})();
