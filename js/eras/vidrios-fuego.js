/* ---------- Vidrios que estallan y edificios que se prenden fuego (pedido de Sebastián, 07/12/2026, tanda 1) ----------
   · Vidrios: cada explosión (`blast`) revienta las ventanas de las caras de los edificios cercanos que miran hacia ella:
     caen vidrios brillantes desde la altura de cada piso con un tintineo (hasta 3 veces por edificio, `b._gl`).
   · Fuego: un impacto fuerte (≥25 de daño) en un edificio golpeado (vida < 70 %) puede prenderlo (18–40 %): llamas que
     salen por 2–4 ventanas, humo negro espeso por arriba durante 60–150 s, la pared se ennegrece y después queda
     humeando gris 2–3 minutos (también si se derrumba mientras arde). Sorteo con `mulberry0(b.i, golpes)`: como
     `damageBuilding` corre igual en el anfitrión y en los invitados, todos ven el mismo incendio.
   Solo efectos: el fuego no daña. Envuelve `blast`, `damageBuilding`, `updateArty` y `clearBattle`. Va después de materiales.js. */
(()=>{
  const glassMat=new THREE.MeshBasicMaterial({color:0xd6ecf2});
  const Y=new THREE.Vector3(0,1,0), _v=new THREE.Vector3();
  const fires=[];
  const ground=b=>b.base+1;                                         // el metro de abajo está enterrado
  const floorsY=b=>{ const L=[]; for(let y=ground(b)+1.6;y<b.top-.7&&L.length<8;y+=3) L.push(y); return L.length?L:[ground(b)+1.4]; };
  // punto de una cara del edificio (lado s: 0 +x, 1 −x, 2 +z, 3 −z; u = −.5….5 a lo largo de la cara), corrido `off` hacia afuera
  function facePt(b,s,u,y,off){ const ax=s<2, sg=(s%2)?-1:1, hw=b.w/2, hd=b.d/2;
    const lx=ax?sg*(hw+off):u*b.w, lz=ax?u*b.d:sg*(hd+off);
    return new THREE.Vector3(lx,0,lz).applyAxisAngle(Y,b.a).add(_v.set(b.x,y,b.z)); }
  const faceN=s=>new THREE.Vector3(s<2?((s%2)?-1:1):0,0,s<2?0:((s%2)?-1:1));

  function tinkle(p,n){ if(!AC||!extBus) return; const v=distVol(p,.32); if(v<.01) return; const t0=AC.currentTime;
    for(let i=0;i<n;i++){ const t=t0+Math.random()*.45, o=AC.createOscillator(), g=AC.createGain();
      o.type='triangle'; o.frequency.value=rand(2600,6800); g.gain.setValueAtTime(v*rand(.3,1),t); g.gain.exponentialRampToValueAtTime(.001,t+rand(.06,.22));
      o.connect(g).connect(extBus); o.start(t); o.stop(t+.25); }
    const s=AC.createBufferSource(); s.buffer=noiseBuf; const f=AC.createBiquadFilter(); f.type='highpass'; f.frequency.value=3500; const g=AC.createGain();
    g.gain.setValueAtTime(v*.8,t0); g.gain.exponentialRampToValueAtTime(.001,t0+.5); s.connect(f).connect(g).connect(extBus); s.start(t0); s.stop(t0+.5); }

  function shatter(p,big){ const R=9+9*Math.min(2.5,big); let snd=0;
    for(const b of buildings){ if(!b||b.hp<=0||b.box&&b.box.dead||(b._gl|0)>=3) continue;
      const dx=b.x-p.x, dz=b.z-p.z, rr=R+Math.max(b.w,b.d)/2; if(dx*dx+dz*dz>rr*rr) continue;
      // cara que mira a la explosión (en coordenadas del edificio)
      const l=new THREE.Vector3(p.x-b.x,0,p.z-b.z).applyAxisAngle(Y,-b.a);
      const s=Math.abs(l.x)/b.w>Math.abs(l.z)/b.d?(l.x>0?0:1):(l.z>0?2:3);
      const fp=facePt(b,s,0,p.y,0), dist=Math.hypot(fp.x-p.x,fp.z-p.z); if(dist>R) continue;
      if(Math.random()>1.15-dist/R) continue;
      b._gl=(b._gl|0)+1; const n=faceN(s).applyAxisAngle(Y,b.a), len=s<2?b.d:b.w;
      const panes=Math.max(2,Math.min(9,Math.round(len/3.5)));
      for(const y of floorsY(b)) for(let k=0;k<panes;k++){ if(Math.random()<.35) continue;
        const q=facePt(b,s,(k+.5)/panes-.5,y+rand(-.2,.3),.3);
        debris(q,4,glassMat,2.2,.32); debris(q.clone().addScaledVector(n,.6),2,glassMat,1.2,.25);
        if(Math.random()<.3) puff(q,0xeaf6ff,.5,.12,0,.9,true); }
      snd++; }
    if(snd) vidriosFuego.tinkle(p,8+snd*6); }

  { const _b=blast; blast=function(p,big){ const r=_b.apply(this,arguments); try{ shatter(p,big||1); }catch(e){} return r; }; }

  // ---------- fuego ----------
  function ignite(b,R){ if(b._fire) return;
    const sides=[0,1,2,3], ys=floorsY(b), spots=[];
    const n=2+Math.floor(R()*3);
    for(let i=0;i<n;i++){ const s=sides[Math.floor(R()*4)], y=ys[Math.floor(R()*ys.length)];
      spots.push({p:facePt(b,s,(R()-.5)*.75,y,.15),n:faceN(s).applyAxisAngle(Y,b.a),k:.7+R()*.6}); }
    const F={b,spots,t:0,dur:60+R()*90,smoke:130+R()*60,acc:0,acc2:0,top:new THREE.Vector3(b.x,b.top+.5,b.z)};
    b._fire=F; fires.push(F); char(b); }
  function char(b){ if(!wallsIM||!wallsIM.getColorAt||!wallsIM.instanceColor||b.hp<=0) return; const c=new THREE.Color(); wallsIM.getColorAt(b.i,c); c.lerp(new THREE.Color(0x2a2522),.45); wallsIM.setColorAt(b.i,c); wallsIM.instanceColor.needsUpdate=true; }

  { const _db=damageBuilding; damageBuilding=function(b,dmg,fromNet){
      const ok=b&&b.hp>0&&isFinite(b.hp)&&b.hp<1e6&&!(net.guest&&!fromNet);
      const r=_db.apply(this,arguments);
      if(ok){ b._hits=(b._hits|0)+1;
        if(b.hp>0&&b._fire) char(b);
        else if(b.hp>0&&!b._fire&&dmg>=25&&b.hp<b.max*.7){ const R=mulberry0(b.i*7919+b._hits*31+5), ch=b.hp<b.max*.35?.4:.18; if(R()<ch) ignite(b,R); } }
      return r; }; }

  function updFires(dt){ for(let i=fires.length-1;i>=0;i--){ const F=fires[i], b=F.b; F.t+=dt;
      const down=b.hp<=0||(b.box&&b.box.dead), g=ground(b);
      if(down&&!F.down){ F.down=1; F.t=Math.max(F.t,F.dur*.7); F.top.set(b.x,g+2,b.z); }
      const burning=F.t<F.dur, total=F.dur+F.smoke;
      if(F.t>total){ fires.splice(i,1); b._fire=null; continue; }
      const far=camera.position.distanceTo(F.top)>700; if(far) continue;
      F.acc+=dt; F.acc2+=dt;
      if(burning&&F.acc>.11){ F.acc=0;
        const fade=Math.min(1,F.t/4)*Math.min(1,(F.dur-F.t)/10);
        if(!down){ F.top.y=b.top+.5; for(const S of F.spots){ if(S.p.y>b.top-.4) continue;   // el piso se cayó (ruinas.js baja b.top)
            if(Math.random()<.8) flameAt(S.p.clone().addScaledVector(S.n,.3),1.5*S.k*fade);
            if(Math.random()<.3) puff(S.p.clone().addScaledVector(S.n,.4),0xff6a10,rand(2,3)*S.k*fade,.25,1,.35,true);
            if(Math.random()<.25) puff(S.p.clone().add(new THREE.Vector3(0,1.2,0)).addScaledVector(S.n,.6),0x1c1814,rand(1.2,2)*S.k,rand(2,3),2.4,.55); } }
        else for(let k=0;k<2;k++) flameAt(new THREE.Vector3(b.x+rand(-b.w,b.w)*.3,g+rand(.3,1.4),b.z+rand(-b.d,b.d)*.3),.9*fade); }
      const every=burning?.35:.9;
      if(F.acc2>every){ F.acc2=0; const k=burning?1:Math.max(.25,1-(F.t-F.dur)/F.smoke);
        const s=Math.max(b.w,b.d)*.35;
        puff(F.top.clone().add(new THREE.Vector3(rand(-s,s),rand(0,1),rand(-s,s))),burning?0x14110f:0x6a6560,(burning?rand(4,7):rand(3,5))*Math.min(1.6,.6+s*.15),rand(6,9),burning?rand(3.5,5):rand(2,3),(burning?.78:.5)*k); }
    } }
  { const _ua=updateArty; updateArty=function(dt){ _ua(dt); updFires(dt); }; }
  { const _cb=clearBattle; clearBattle=function(){ fires.length=0; return _cb.apply(this,arguments); }; }

  window.vidriosFuego={shatter,tinkle,ignite:b=>ignite(b,mulberry0(b.i+1)),fires};
})();
