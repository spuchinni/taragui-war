/* ---------- Animales, tanda 2 (pedido de Sebastián, 07/12/2026): estampida y reacciones ----------
   · Estampida: cuando un animal se asusta, los de su misma especie a ≤ 25 m salen todos para el mismo lado (lejos de la
     amenaza), y los grandes (vacas, cebúes, búfalos, caballos, camellos) levantan polvo al correr.
   · Caballos: antes de salir se encabritan 1,2 s (se paran de manos agitando las patas de adelante).
   · Perros: el 60 % no huye enseguida: con un tanque a 15–45 m se planta mirándolo y le ladra (ladrido sintetizado, da
     saltitos); recién con el tanque a menos de 15 m sale corriendo.
   · Animales grandes heridos: un tiro (no explosión ni aplastado) los deja rengos el 50 % de las veces: una pata dura, se
     bambolean y van a 40 % de la velocidad, con gotas de sangre; el segundo tiro los mata. Resta lo mismo que matarlos, una vez.
   Solo el anfitrión piensa. Envuelve `civThink`, `killInf` y `animInf`. Va después de animales.js y civiles2.js. */
(()=>{
  const BIG=['vaca','cebu','bufalo','caballo','camello'];
  const bloodD=new THREE.MeshBasicMaterial({color:0x5a0e0c});
  function threatDir(P){ let tx=0,tz=0;
    for(const n of noises) if(now-n.t<5&&Math.hypot(n.x-P.pos.x,n.z-P.pos.z)<n.r){ tx+=P.pos.x-n.x; tz+=P.pos.z-n.z; }
    for(const t of tanks) if(!t.dead&&t.pos.distanceTo(P.pos)<80){ tx+=(P.pos.x-t.pos.x)*2; tz+=(P.pos.z-t.pos.z)*2; }
    const L=Math.hypot(tx,tz); return L>.01?{x:tx/L,z:tz/L}:{x:Math.sin(rand(0,6.28)),z:Math.cos(rand(0,6.28))}; }
  function goalOn(P,d){ for(let k=0;k<6;k++){ const r=rand(35,55), x=P.pos.x+d.x*r+rand(-6,6), z=P.pos.z+d.z*r+rand(-6,6); if(freeInf(x,z)) return {x,z}; } return null; }

  function bark(p){ if(!AC||!extBus||!noiseBuf) return; if(SFX.perro&&SFX.perro.length){ const n=1+((Math.random()*3)|0), q=p.clone(); for(let i=0;i<n;i++) setTimeout(()=>sfx('perro',q,.7,{ref:13}),i*rand(260,420)); return; }
    const v=distVol(p,.35); if(v<.01) return; const t0=AC.currentTime, n=2+((Math.random()*2)|0);
    for(let i=0;i<n;i++){ const t=t0+i*rand(.22,.32), o=AC.createOscillator(), g=AC.createGain(), f=AC.createBiquadFilter();
      o.type='sawtooth'; o.frequency.setValueAtTime(rand(520,640),t); o.frequency.exponentialRampToValueAtTime(rand(260,320),t+.13);
      f.type='bandpass'; f.frequency.value=900; f.Q.value=1.4; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.015); g.gain.exponentialRampToValueAtTime(.001,t+.16);
      o.connect(f).connect(g).connect(extBus); o.start(t); o.stop(t+.18);
      const s=AC.createBufferSource(); s.buffer=noiseBuf; const nf=AC.createBiquadFilter(); nf.type='bandpass'; nf.frequency.value=1600; const ng=AC.createGain();
      ng.gain.setValueAtTime(v*.5,t); ng.gain.exponentialRampToValueAtTime(.001,t+.1); s.connect(nf).connect(ng).connect(extBus); s.start(t); s.stop(t+.12); } }

  { const _ct=civThink; civThink=function(P,dt){
      if(!P.animal) return _ct.apply(this,arguments);
      if(P.rear>now){ P.spd=0; return; }                                              // encabritado
      // perro que ladra
      if(P.animal==='perro'){ if(P.barker===undefined) P.barker=Math.random()<.6;
        if(P.barker){ let T=null,bd=45; for(const t of tanks){ if(t.dead) continue; const d=t.pos.distanceTo(P.pos); if(d<bd){ bd=d; T=t; } }
          if(T&&bd>15){ P.flee=false; P.goal=null; P.spd=0; P.heading=Math.atan2(T.pos.x-P.pos.x,T.pos.z-P.pos.z); P.barking=now;
            if((P._bkT=(P._bkT??rand(0,1))-dt)<=0){ P._bkT=rand(1.2,2.6); bark(P.pos); }
            if(bd<22&&Math.random()<dt*.8){ walk(P,P.pos.x-Math.sin(P.heading)*3,P.pos.z-Math.cos(P.heading)*3,2,dt); P.heading=Math.atan2(T.pos.x-P.pos.x,T.pos.z-P.pos.z); }   // retrocede un poco
            return; } } }
      const was=P.flee, ox=P.pos.x, oz=P.pos.z;
      const r=_ct.apply(this,arguments);
      if(P.flee&&!was&&!P.stamp){ const d=threatDir(P); P.goal=goalOn(P,d)||P.goal;
        if(P.animal==='caballo'&&Math.random()<.75){ P.rear=now+1.2; P.heading=Math.atan2(-d.x,-d.z); }
        for(const Q of infantry){ if(Q===P||Q.dead||Q.animal!==P.animal||Q.flee||Q.pos.distanceTo(P.pos)>25) continue;
          Q.flee=true; Q.stamp=true; Q.goal=goalOn(Q,d); Q.stampT=now+rand(0,.5);
          if(Q.animal==='caballo'&&Math.random()<.5){ Q.rear=now+rand(.9,1.4); Q.heading=Math.atan2(-d.x,-d.z); } } }
      if(!P.flee) P.stamp=false;
      if(P.limp){ P.pos.x=ox+(P.pos.x-ox)*.4; P.pos.z=oz+(P.pos.z-oz)*.4; P.spd*=.4;
        if((P.spd||0)>.3&&Math.random()<dt*1.5) debris(P.pos.clone().setY(P.pos.y+.6),1,bloodD,.6,.25); }
      if(BIG.includes(P.animal)&&P.flee&&(P.spd||0)>3&&camera&&P.pos.distanceTo(camera.position)<200&&Math.random()<dt*4)
        puff(P.pos.clone().setY(P.pos.y+.3).add(new THREE.Vector3(-Math.sin(P.heading)*1.2,0,-Math.cos(P.heading)*1.2)),W.dust||0x7a6a52,rand(1.6,2.6),rand(1.5,2.5),.5,.5);
      return r; }; }

  { const _ki=killInf; killInf=function(P,by,how){
      if(P&&P.animal&&!P.dead&&!net.guest){
        if(P.limp) return _ki.call(this,P,P._aw?null:by,how);
        if(BIG.includes(P.animal)&&(!how||how==='shot')&&Math.random()<.5){ P.limp=true; P.flee=true; P.goal=null;
          const crew=by&&by.crew&&!by.inf?by.crew:null; if(crew){ award(crew,'Animal herido',-20,-20); P._aw=1; }
          debris(P.pos.clone().setY(P.pos.y+(P.topH||1)*.6),4,bloodD,1.2,.3); return; } }
      return _ki.apply(this,arguments); }; }

  { const _ai=animInf; animInf=function(P,dt){ const r=_ai.apply(this,arguments);
      if(!P.animal||P.dead||!P.parts||!P.parts.legs) return r; const L=P.parts.legs, g=P.g;
      if(P.rear>now){ const u=1-(P.rear-now)/1.2, s=Math.sin(Math.PI*Math.min(1,u)); g.rotation.order='YXZ'; g.rotation.x=-.75*s; P.pos.y+=s*.55;
        if(L[0]) L[0].rotation.x=-.9*s+Math.sin(now*18)*.5*s; if(L[1]) L[1].rotation.x=-.9*s-Math.sin(now*18)*.5*s; }
      else if(g.rotation.x){ g.rotation.x*=Math.max(0,1-dt*8); if(Math.abs(g.rotation.x)<.01) g.rotation.x=0; }
      if(P.barking&&now-P.barking<.2&&P._bkT>(P._bkT|0)+.75) P.pos.y+=Math.abs(Math.sin(now*28))*.05;   // da saltitos al ladrar
      if(P.limp){ if(L[0]) L[0].rotation.x=0; g.rotation.order='YXZ'; g.rotation.z=Math.sin(P.bob*1.5)*.08*((P.spd||0)>.2?1:0); }
      return r; }; }
  window.animales2={bark};
})();
