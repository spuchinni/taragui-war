/* ---------- Rodillas y tobillos (27/12/2026; va después de civiles2.js, última en tocar la animación de a pie) ----------
   La animación de siempre balancea la pierna entera. Acá se la reemplaza por pasos de verdad: cada pie apoya, queda quieto en el suelo
   mientras el cuerpo avanza y vuelve por el aire, y la rodilla se dobla sola (dos huesos en el plano de la marcha, con el pie a nivel).
   Agachado, rodilla en tierra, en cuclillas y cuerpo a tierra también apoyan los pies donde van. Sentados, heridos y muertos tienen lo suyo. */
(()=>{
  const L1=.43, L2=.37, T2=Math.PI*2, cl=(v,a,b)=>v<a?a:v>b?b:v;
  // pierna S: pie (tobillo) en y,z del piso, con la cadera a hy e inclinada lean; paso = cabeceo del pie
  function leg(p,k,hy,lean,y,z,tilt,abre){ const L=p['leg'+k], S=p['shin'+k], F=p['foot'+k]; const dy=y-hy; let d=Math.hypot(dy,z); d=cl(d,.12,L1+L2-.004);
    const th=Math.atan2(z,-dy), a=Math.acos(cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)), g=Math.acos(cl((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1));
    L.rotation.set(-(th+a)-lean,0,(k==='L'?-1:1)*(abre||0)); S.rotation.set(Math.PI-g,0,0); F.rotation.set(tilt-(lean+L.rotation.x+S.rotation.x),0,0); }
  const _t={y:0,z:0,r:0};
  function paso(f,A,h,run){ f-=Math.floor(f); if(f<.5){ const u=f*2; _t.z=A*(1-2*u); _t.y=.08+(u>.72?(u-.72)*.28:0); _t.r=u>.72?(u-.72)*1.9:u<.12?-(.12-u)*2:0; }
    else { const s=(f-.5)*2, e=s*s*(3-2*s); _t.z=-A+2*A*e; _t.y=.08+Math.sin(Math.PI*Math.pow(s,.75))*h+(s<.2?(.2-s)*.35:0); _t.r=s<.6?.55*(1-s/.6)+.12:-.24*(s-.6)/.4; } return _t; }
  function piernas(P,dt){ const p=P.parts; if(!p||!p.knee||P.dead||P.fall||P.sit||P.pose===5||!p.hip) return; const spd=P.spd||0, hip=p.hip, lean=hip.rotation.x, k=Math.min(1,dt*9);
    if(P.pose===2){ const s=spd>.1?Math.sin(P.bob):0; for(const [K,q,sg] of [['L',1,-1],['R',-1,1]]){ const b=Math.max(0,s*q)*.9; p['leg'+K].rotation.set((1.5-lean)-b*.8,0,sg*(.16+b*.3)); p['shin'+K].rotation.set(b*1.3,0,0); p['foot'+K].rotation.set(1.05,0,0); } return; }   // cuerpo a tierra: piernas hacia atrás, reptando
    const mv=spd>.2, hy=hip.position.y; P._mv=(P._mv??0)+((mv?1:0)-(P._mv??0))*k; const m=P._mv, A=cl(spd*Math.PI/(P.rate||1.5+spd*2.2)*.5,.1,.5), h=.07+Math.min(.2,spd*.045);
    for(const [K,o,sg] of [['L',0,-1],['R',.5,1]]){ const f=(P.bob||0)/T2-.75+o; let y=.08, z=.0+sg*.03, r=0, ab=.03;
      if(P.pose===1){ if(K==='L'){ z=.27; } else { z=-.33; y=.115; r=1.05; } ab=.07; } else if(P.pose===3){ z=.06; ab=.28; r=.1; } else if(P.pose===4){ z=sg*.1; ab=.05; }
      else if(P.armed&&!mv){ z=sg===-1?.12:-.1; ab=.06; }                                                                             // de pie con el arma: un pie adelante
      if(m>.01){ const t=paso(f,A,h); y+=(t.y-y)*m; z+=(t.z-z)*m; r+=(t.r-r)*m; }
      leg(p,K,hy,lean,y,z,r,ab); }
    if(mv&&P.pose===0) hip.position.y=hy; const s=Math.sin((P.bob||0)); hip.rotation.y+=((mv&&P.kind==='civ'?s*.07:0)-hip.rotation.y)*k; }
  const _ai=animInf; animInf=function(P,dt){ const r=_ai.apply(this,arguments); if(P.kind!=='dog') try{ piernas(P,dt); }catch(e){} return r; };
  // al caer: primero se doblan las rodillas y después quedan flojas
  if(typeof animFall==='function'){ const _af=animFall; animFall=function(P,dt){ const r=_af.apply(this,arguments), F=P.fall, p=P.parts; if(!F||!p||!p.knee) return r; const kt=F.knee?.35:0, u=cl((F.t-kt)/.55,0,1), e=u*u*(3-2*u), k0=F.knee?cl(F.t/kt,0,1):0;
      if(F.kL===undefined){ F.kL=.1+Math.random()*.7; F.kR=.05+Math.random()*.5; } p.shinL.rotation.x=k0*1.9*(1-e)+F.kL*e; p.shinR.rotation.x=k0*1.9*(1-e)+F.kR*e; p.legL.rotation.x-=F.kL*.45*e; p.legR.rotation.x-=F.kR*.45*e; p.footL.rotation.x=p.footR.rotation.x=.5*e; return r; }; }
  // para los que mueven las piernas por su cuenta (tripulantes, mecánicos, pasajeros): 'sit' dobla la rodilla según el muslo,
  // 'rod' rodilla en tierra, 'pie' parado y 'anda' camina (bob = fase, rate = cuánto avanza la fase por segundo)
  window.PIERNAS=(p,m,spd,bob,rate)=>{ if(!p||!p.knee||!p.hip) return;
    if(m==='sit'){ for(const K of 'LR'){ const x=p['leg'+K].rotation.x; p['shin'+K].rotation.x=cl(-x-p.hip.rotation.x*.5,0,1.5); p['foot'+K].rotation.x=0; } return; }
    piernas({parts:p,armed:m==='arma',spd:m==='anda'?spd:0,pose:m==='rod'?1:0,bob:bob||0,rate,_mv:m==='anda'?1:0},1); };
})();
