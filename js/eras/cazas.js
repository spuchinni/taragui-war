/* ---------- Apoyo aéreo barato: cazas en picada con cañones y cohetes (28/12/2026, pedido de Sebastián) ----------
   Es el mismo camino que el bombardeo (callAirstrike → airPass), pero ya están volando (no salen del aeródromo: aparecen a 1000 m y llegan en unos 13 s) y con `P.caza={ph,p}` en vez de bombas:
     ph 0 se acerca nivelado, desde 450 m baja hacia el blanco, ametralla (de 360 a 130 m) y tira 4 pares de cohetes (desde 290 m) · ph 2 levanta y se va (o pelea con otros aviones, aire.js).
   Busca hasta dos tanques enemigos a menos de 40 m del punto pedido; si no hay, tira al punto. Los antiaéreos lo pueden derribar como a cualquiera (refuerzos.js, aire.js).
   cazaMaker(país, época): P-47, Typhoon, Il-2, Northrop o Ju 87 (que en vez de cohetes tira con dos cañones de 37 mm, como el Ju 87 G) y, en la actualidad, A-10 o Pucará (Argentina).
   Quién lo pide, cuánto cuesta y cada cuánto: supOf / airInfo en mejoras.js. El daño lo hace solo el anfitrión (splash ya lo mira). */
(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), RK=[];
  const AX=n=>['de','it','jp'].includes(n);
  window.cazaMaker=(nat,era)=>{ if(era>=5) return nat==='ar'&&window.makePucara||window.makeA10; const S=window.SUPPORT_PLANE||{}; return S[nat]||(AX(nat)?S.de:S.us)||window.makeA10; };
  const body=new THREE.CylinderGeometry(.07,.07,1.5,8); body.rotateX(Math.PI/2); body._keep=1; const nose=new THREE.ConeGeometry(.1,.34,8); nose.rotateX(Math.PI/2); nose.translate(0,0,.9); nose._keep=1; const fins=new THREE.BoxGeometry(.42,.02,.24); fins.translate(0,0,-.65); fins._keep=1;
  const rM=new THREE.MeshLambertMaterial({color:0x6a6e5a});
  function rocket(){ const g=new THREE.Group(); g.add(new THREE.Mesh(body,rM),new THREE.Mesh(nose,darkMat),new THREE.Mesh(fins,rM)); const f=new THREE.Mesh(fins,rM); f.rotation.z=Math.PI/2; g.add(f); return g; }
  const natOf=P=>(P.by&&P.by.crew&&P.by.crew.nation)||(typeof teamNation==='function'&&P.by?teamNation(P.by.team):'');
  function launch(P,C,aim){ const s=C.n%2?1:-1, d=P.dir, sd=V(-d.z,0,d.x).normalize(), o=P.g.position.clone().addScaledVector(sd,s*3.4).addScaledVector(d,2); o.y-=.8;
    const e=C.g37?2.6:3.6, q=aim.clone().add(V((rand(-1,1)+rand(-1,1))*e*.5,0,(rand(-1,1)+rand(-1,1))*e*.5)); q.y=heightAt(q.x,q.z)+.6;
    const v=q.clone().sub(o), L=v.length(), sp=C.g37?620:250; v.multiplyScalar(1/L);
    if(C.g37){ tracer(o,q,0xffc060); puff(o.clone().addScaledVector(d,3),0xffc070,1.6,.1,0,1,true); try{ sfx('cannon',o,.5,{rate:1.5,ref:60}); }catch(e){} RK.push({o,q,v,sp,L,t:0,by:P.by,g37:1}); }
    else { const m=rocket(); m.position.copy(o); m.lookAt(q); scene.add(m); puff(o.clone(),0xffb050,1.8,.12,0,1,true); puff(o.clone().addScaledVector(d,-2),0xd8d4cc,2.2,.7,.2,.5); whoosh(o); RK.push({m,o,q,v,sp,L,t:0,by:P.by,sm:0}); } }
  // soplido del cohete: ruido filtrado que baja de tono
  function whoosh(p){ if(typeof AC==='undefined'||!AC||typeof noiseBuf==='undefined') return; const d=p.distanceTo(camera.position), v=clamp(1-d/900,0,1)*.4; if(v<.02) return; const t0=AC.currentTime+Math.min(1.5,d/343);
    const n=AC.createBufferSource(); n.buffer=noiseBuf; n.loop=true; const f=AC.createBiquadFilter(); f.type='bandpass'; f.Q.value=.7; f.frequency.setValueAtTime(2600,t0); f.frequency.exponentialRampToValueAtTime(500,t0+1); const g=AC.createGain(); g.gain.setValueAtTime(.0001,t0); g.gain.exponentialRampToValueAtTime(v,t0+.05); g.gain.exponentialRampToValueAtTime(.0005,t0+1.05); n.connect(f).connect(g).connect(master); n.start(t0); n.stop(t0+1.1); }
  window.cazaStep=function(P,dt){ if(P.pil&&window.PILOTO){ PILOTO.step(P,dt); return; } const C=P.caza, p=P.g.position, d=P.dir; if(P._hold) return;
    if(!C.tg){ C.g37=(W.era||5)<5&&AX(natOf(P)); C.n=0; C.rt=0; C.gt=0; C.yaw=Math.atan2(d.x,d.z); C.roll=0;
      C.tg=tanks.filter(t=>!t.dead&&P.by&&t.team!==P.by.team&&Math.hypot(t.pos.x-C.p.x,t.pos.z-C.p.z)<40).sort((a,b)=>a.pos.distanceTo(C.p)-b.pos.distanceTo(C.p)).slice(0,2); }
    const T1=C.tg[0], T2=C.tg[1]; for(const T of [T1,T2]) if(T&&!T.dead) (T._cz||(T._cz=V(0,0,0))).copy(T.pos);
    const A1=T1?T1._cz:C.p, A2=T2?T2._cz:A1, aim=A1.clone().lerp(A2,T2&&C.n>=4?.5:0), to=aim.clone().sub(p), dh=Math.hypot(to.x,to.z), pas=to.x*d.x+to.z*d.z<0, gh=heightAt(p.x,p.z);
    if(C.ph===0){ const w=to.normalize(); w.y=dh>450?Math.max(0,(gh+55-p.y)*.01):Math.max(w.y,-.34); d.lerp(w,Math.min(1,dt*1.5)).normalize();
      if(dh<360&&!C.g){ C.g=1; try{ gau8Sound(p.clone(),1.7,natOf(P),P); }catch(e){} }
      if(dh<360&&dh>125){ const k=clamp((360-dh)/170,0,1); C.gt-=dt; if(C.gt<=0){ C.gt=.045; const f=V(d.x,0,d.z).normalize(), h=aim.clone().addScaledVector(f,-48*(1-k)+rand(-2.5,2.5)); h.x+=rand(-2.2,2.2); h.z+=rand(-2.2,2.2); h.y=heightAt(h.x,h.z);
          const sd=V(-f.z,0,f.x); C.gs=-(C.gs||1); tracer(p.clone().addScaledVector(d,5).addScaledVector(sd,C.gs*1.9),h,0xffd080); C.gn=(C.gn||0)+1; if(C.gn%2) a10Crack(h); puff(h,W.dust||0xb6a27f,rand(1.2,2.2),rand(.5,.9),1.2,.55); if(C.gn%3===0) debris(h,2,dirtMat,4,.5);
          if(!net.guest&&C.gn%3===0){ infBlast(h,2.4,P.by); for(const t of C.tg) if(!t.dead&&!(t.immuneT>0)&&t.pos.distanceTo(h)<4.5&&t.T.armor.hull.top<=25) damage(t,3,P.by,false); } } }
      if(dh<290&&C.n<8){ C.rt-=dt; if(C.rt<=0){ C.rt=.075; launch(P,C,T2&&C.n>=4?A2:A1); C.n++; } }
      if(dh<120||pas||p.y<gh+16) C.ph=2; }
    else { const y=p.y<gh+90?.42:.06; d.y+=(y-d.y)*Math.min(1,dt*1.8); if(p.y<gh+13) d.y=Math.max(d.y,.12); d.normalize(); }
    { const f=Math.hypot(d.x,d.z)||1; let k=0; for(const s of [60,130,210]){ if(C.ph===0&&s>dh-40) break; k=Math.max(k,(heightAt(p.x+d.x/f*s,p.z+d.z/f*s)+20-p.y)/s); } if(k>0&&d.y<k){ d.y+=(Math.min(.8,k)-d.y)*Math.min(1,dt*5); d.normalize(); } }   // un cerro adelante: levanta antes de llegar
    p.addScaledVector(d,P.v*dt); if(p.y<gh+9) p.y=gh+9;
    const yaw=Math.atan2(d.x,d.z), yr=((yaw-C.yaw+Math.PI*3)%(Math.PI*2)-Math.PI)/Math.max(dt,1e-3); C.yaw=yaw; C.roll+=(Math.max(-.8,Math.min(.8,-yr*1.2))-C.roll)*Math.min(1,dt*3); P.g.rotation.order='YXZ'; P.g.rotation.set(-Math.asin(clamp(d.y,-1,1)),yaw,C.roll); };
  function step(dt){ for(let i=RK.length-1;i>=0;i--){ const R=RK[i]; R.t+=dt; const s=Math.min(R.L,R.t*R.sp*(R.g37?1:Math.min(1,.45+R.t))), q=R.o.clone().addScaledVector(R.v,s);
      if(R.m){ R.m.position.copy(q); R.sm-=dt; if(R.sm<=0){ R.sm=.035; puff(q.clone().addScaledVector(R.v,-1.2),0xd6d2c8,.9,.8,.15,.5); puff(q.clone().addScaledVector(R.v,-.9),0xffa040,.6,.06,0,1,true); } }
      if(s>=R.L){ if(R.m) scene.remove(R.m); RK.splice(i,1); const h=R.q.clone().setY(heightAt(R.q.x,R.q.z)); blast(h,R.g37?.45:.75); if(!R.g37) addCrater(h,1.8,.45); splash(h,R.by,R.g37?5:7.5,R.g37?PW.g37:PW.rk,R.g37?50:110); } } }
  const PW={rk:.32,g37:.27}; window.CAZAS={PW,RK,launch,natOf,g37:P=>(W.era||5)<5&&AX(natOf(P))};
  const _ua=updateArty; updateArty=function(dt){ const r=_ua.apply(this,arguments); try{ step(dt); }catch(e){ if(!window._czErr){ window._czErr=1; console.warn('cazas',e); } } return r; };
  const _cb=clearBattle; clearBattle=function(){ for(const R of RK) if(R.m) scene.remove(R.m); RK.length=0; return _cb.apply(this,arguments); };
})();
