/* ---------- Asalto a las bases (08/12/2026, pedido de Sebastián: "una vez tomados los puntos debería habilitarse que podamos ir a destruir
   las bases enemigas o defender"; diseño charlado con él: solo con los tres puntos capturados, se cierra si el enemigo recupera al menos uno,
   bien fortificada, saca tickets y si caen todos los objetivos termina la partida) ----------
   Cada bando tiene su base principal (la primera de W.sp) con tres objetivos (bases-militares.js los arma en mallas propias):
     · Taller de campaña (galpón y pórtico): sin él no hay rescate ni taller (rescate.js).
     · Radio: sin ella el bando no puede pedir artillería ni bombardeo.
     · Depósito de munición: sin él los tanques de ese bando no reponen munición en los puntos.
   Cuando un bando tiene TODOS los puntos, la base enemiga queda expuesta: los objetivos reciben daño (cañón, artillería y bombas).
   Cada uno destruido saca 60 tickets; si caen los tres, el bando pierde. Si el enemigo recupera un punto, la base se cierra otra vez.
   Defensa: dos antitanques y dos nidos de ametralladora con su tirador en cada base, más el antiaéreo; se rearman mientras la base está cerrada.
   Los bots atacan los objetivos o vuelven a defender. Solo el anfitrión decide; los invitados ven el estado (mensaje 'x'). `asaltoInfo()` en la consola. */
(()=>{
  const OBJ_HP={taller:420,radio:260,muni:320}, OBJ_LBL={taller:'Taller de campaña',radio:'Radio',muni:'Depósito de munición'}, TK_OBJ=60;
  const ON=()=>typeof W!=='undefined'&&W&&window.ASALTO_ON!==false&&!(typeof tut!=='undefined'&&tut&&(tut.range||tut.tam));   // todas las épocas y mapas (17/12/2026; antes solo la 2ª Guerra)
  const A={open:[false,false],obj:[[],[]],key:null,def:[[],[]],defT:0,msgT:0};
  window.ASALTO=A;
  const own=team=>team===0?1:-1;
  const allMine=team=>zones&&zones.length>0&&zones.every(Z=>Z.owner===own(team));
  const alive=team=>A.obj[team].filter(O=>!O.dead);
  const deadK=(team,k)=>A.obj[team].some(O=>O.k===k&&O.dead);
  window.baseObjDead=deadK;
  const hitMat=new THREE.MeshBasicMaterial({visible:false}), burnt=new THREE.MeshLambertMaterial({color:0x1e1b18});

  // ---- armado al empezar la batalla (cuando ya hay bandos) ----
  function setup(){ A.obj=[[],[]]; A.open=[false,false]; A.def=[[],[]]; A.key=W; if(!ON()||typeof basesList!=='function'||!W.sp) return;
    const BL=basesList();
    for(const b of BL){ let tm=-1; for(const k of [0,1]) if((W.sp[k]||[]).some(q=>Math.hypot(q.x-b.B.x,q.z-b.B.z)<6)) tm=k; if(tm>=0) b.B.team=tm; }
    for(const team of [0,1]){ const S=W.sp[team]&&W.sp[team][0]; if(!S) continue;
      const b=BL.find(b=>Math.hypot(S.x-b.B.x,S.z-b.B.z)<6&&b.obj&&Object.keys(b.obj).length)||BL.find(b=>b.B.team===team&&b.obj&&Object.keys(b.obj).length); if(!b) continue;
      for(const k of ['taller','radio','muni']){ const o=b.obj[k]; if(!o) continue; o.dead=false;
        const O={k,team,b,o,x:o.x,z:o.z,gy:o.gy,hp:OBJ_HP[k],max:OBJ_HP[k],dead:false,baseObj:true,label:OBJ_LBL[k]};
        const s=k==='taller'?[7,4,9]:k==='radio'?[3,9,3]:[6,2.2,5]; const hit=new THREE.Mesh(new THREE.BoxGeometry(...s),hitMat);
        hit.position.set(o.x,o.gy+s[1]/2,o.z); hit.rotation.y=b.B.a; hit.userData.wplane=O; scene.add(hit); civHits.push(hit); O.hit=hit; A.obj[team].push(O); }
      A.obj[team].b=b; }
    if(!net.guest) for(const team of [0,1]) defend(team); }
  // defensa fija de la base: antitanques a los costados de la salida y los nidos de ametralladora con su tirador
  function defend(team){ const b=A.obj[team].b; if(!b||!RULE().guns) return; const B=b.B, c=Math.cos(B.a), s=Math.sin(B.a), W2=(x,z)=>({x:B.x+x*c+z*s,z:B.z-x*s+z*c});
    const nat=teamNation(team), key=(typeof GUN_ERA!=='undefined'&&GUN_ERA[W.era]&&GUN_ERA[W.era][nat])||GUN_OF[nat], D=A.def[team];
    D.forEach((d,i)=>{ if(d&&!d.dead) return;
      if(i<2){ const p=W2(i?13:-13,10); D[i]=rfGun(team,key,p.x,p.z,B.a,'Antitanque de la base'); }
      else { const r=(i===2?-1:1)*68*Math.PI/180, p=W2(Math.sin(r)*31.4,Math.cos(r)*31.4); const P=makePerson('hmg',team,p.x,p.z); P.hold=true; P.goal=null; P.nest={x:p.x,z:p.z}; P.noEmb=1e9; P.heading=B.a+r*.3; D[i]=P; } });
    if(!D.length){ for(let i=0;i<4;i++) D.push(null); defend(team); return; }
    for(let i=0;i<3;i++){ const O=A.obj[team][i%Math.max(1,A.obj[team].length)]; if(!O) break; const P=makePerson('rifle',team,O.x+rand(-4,4),O.z+rand(-4,4)); P.hold=true; P.goal=null; } }

  // ---- daño a los objetivos ----
  function objHit(O,dmg,by){ if(O.dead||net.guest) return;
    if(!A.open[O.team]){ if(by&&by.isPlayer&&now>A.msgT){ A.msgT=now+3; hitMsg('La base enemiga está cerrada: primero capturá los tres puntos','var(--paper)'); } return; }
    if(by&&by.team===O.team) return;
    O.hp-=dmg; debris(new THREE.Vector3(O.x,O.gy+1.5,O.z),4,dirtMat,4,.8);
    if(by&&by.crew&&!by.inf){ addSP(by,6,8); if(by.isPlayer) hitMsg(`${O.label}: ${Math.max(0,Math.round(100*O.hp/O.max))} %`,'var(--amber)'); }
    if(O.hp<=0) objDie(O,by); else sync(); }
  function objDie(O,by,quiet){ O.dead=true; O.hp=0; O.o.dead=true; O.fireT=70; if(O.hit){ const i=civHits.indexOf(O.hit); if(i>=0) civHits.splice(i,1); scene.remove(O.hit); }
    const p=new THREE.Vector3(O.x,O.gy+1,O.z);
    for(const m of O.o.meshes){ m.material=burnt; m.scale.y=.38; m.position.y=O.gy*.62; }
    if(!quiet){ try{ explode(p,'ground'); for(let i=0;i<10;i++) puff(p.clone().add(new THREE.Vector3(rand(-4,4),rand(0,5),rand(-4,4))),0xff8a30,rand(4,8),.6,1,1,true); debris(p,14,dirtMat,9,1.4); boom(distVol(p,1),2,400); if(typeof addCrater==='function') addCrater(p,5,1.4); }catch(e){} }
    if(!net.guest){ tickets[O.team]-=TK_OBJ; if(by&&by.crew&&by.team!==O.team) addSP(by,150,200,'Objetivo destruido'); }
    const mine=O.team===0; feed(`${mine?'¡Destruyeron':'Destruimos'} ${O.k==='radio'?'la radio':O.k==='muni'?'el depósito de munición':'el taller'} de ${mine?'nuestra':'la'} base${mine?'!':''}`,mine?'var(--enemy)':'var(--ally)');
    if(playerCrew) banner(mine?`¡Perdimos ${O.label.toLowerCase()==='radio'?'la radio':O.k==='muni'?'el depósito':'el taller'}!`:`${O.label} destruido`,
      O.k==='radio'?(mine?'Sin radio: no podemos pedir artillería ni aviones':'El enemigo ya no puede pedir artillería ni aviones'):O.k==='muni'?(mine?'Sin depósito: no se repone munición en los puntos':'El enemigo ya no repone munición'):(mine?'Sin taller: no hay rescate':'El enemigo ya no puede rescatar tanques'),3);
    if(!net.guest){ sync(); if(!alive(O.team).length){ feed(`¡Cayó la base ${O.team===0?'aliada':'enemiga'}!`,O.team===0?'var(--enemy)':'var(--ally)'); tickets[O.team]=Math.min(tickets[O.team],0); if(tut&&tut.prac) pracWin(); else checkEnd(); } } }
  const _wh=wplaneHit;
  wplaneHit=function(P,dmg,by){ if(P&&P.baseObj){ objHit(P,dmg*(by&&by.T&&by.T.auto?.5:1),by); return; } return _wh.apply(this,arguments); };
  const _bl=blast;
  blast=function(p,big){ const r=_bl.apply(this,arguments); if(!net.guest&&p&&big>=.3) for(const team of [0,1]) for(const O of A.obj[team]){ if(O.dead) continue; const d=Math.hypot(p.x-O.x,p.z-O.z), R=5+7*big; if(d<R) objHit(O,(big>=1?70:28)*big*(1-d/R*.6),null); } return r; };

  // ---- efectos: sin radio no hay apoyo; sin depósito no se repone munición ----
  const _ca=callArtillery; callArtillery=function(by){ if(by&&deadK(by.team,'radio')){ if(by.isPlayer) tell(by,'La radio de la base fue destruida: no hay artillería','var(--enemy)'); return false; } return _ca.apply(this,arguments); };
  const _cs=callAirstrike; callAirstrike=function(by){ if(by&&deadK(by.team,'radio')){ if(by.isPlayer) tell(by,'La radio de la base fue destruida: no hay aviones','var(--enemy)'); return false; } return _cs.apply(this,arguments); };
  const _tf=tankFX; tankFX=function(t){ const stop=t&&t.ammoCount&&!t.dead&&deadK(t.team,'muni'); const a=stop?t.ammoCount.slice():null, mb=stop?[t.mgBelt,t.mgBelts]:null; const r=_tf.apply(this,arguments);
    if(stop){ t.ammoCount=a; t.mgBelt=mb[0]; t.mgBelts=mb[1]; if(t.resupply){ t.resupply=false; if(t.isPlayer&&now>(t.noAmmoMsg||0)){ t.noAmmoMsg=now+8; tell(t,'El depósito de munición de la base fue destruido: no se repone','var(--enemy)'); } } } return r; };

  // ---- abrir y cerrar las bases cada segundo ----
  let tk=0;
  function tick(dt){ if(!ON()) return; if(A.key!==W) setup(); if(!zones||!zones.length) return;
    if(!net.guest){ for(const team of [0,1]){ const foe=1-team, should=allMine(foe)&&alive(team).length>0;
        if(should!==A.open[team]){ A.open[team]=should; const mine=team===0, en=window.LANG==='en';
          if(should){ feed(mine?'¡El enemigo tiene los tres puntos: nuestra base quedó expuesta!':'¡Tenemos los tres puntos: la base enemiga quedó expuesta!',mine?'var(--enemy)':'var(--ally)');
            if(playerCrew&&!(tut&&tut.prac&&tut.phase!=='asalto')) banner(mine?'¡Atacan nuestra base!':'¡Base enemiga expuesta!',mine?'Recuperá un punto para cerrarla o volvé a defender el taller, la radio y el depósito':'Destruí el taller, la radio y el depósito de munición',4); }
          else feed(mine?'Recuperamos un punto: nuestra base está a salvo':'El enemigo recuperó un punto: su base se cerró',mine?'var(--ally)':'var(--enemy)');
          sync(); } }
      A.defT-=dt; if(A.defT<=0){ A.defT=60; for(const team of [0,1]) if(!A.open[team]) defend(team); } }
    for(const team of [0,1]) for(const O of A.obj[team]) if(O.dead&&O.fireT>0){ O.fireT-=dt; O.ft=(O.ft||0)-dt; if(O.ft<=0){ O.ft=.35; const q=new THREE.Vector3(O.x+rand(-2,2),O.gy+rand(.5,1.5),O.z+rand(-2,2)); puff(q,0xff7a2a,rand(1.5,2.5),.5,1.5,1,true); puff(q.setY(q.y+2),0x2a2622,rand(3,5),2.5,3,.6); } }
    hud(); }
  // ---- invitados: el anfitrión manda el estado ----
  function sync(){ if(!net.host) return; try{ netAll({t:'x',k:'asalto',open:A.open,o:A.obj.map(L=>L.map(O=>[O.k,Math.round(O.hp),O.dead?1:0]))}); }catch(e){} }
  window.netExt=(window.netExt||(()=>{}));
  { const _ne=window.netExt; window.netExt=function(d){ if(d&&d.k==='asalto'){ if(A.key!==W) setup(); const sw=net.swap?1:0;
        A.open=[!!d.open[0^sw],!!d.open[1^sw]]; (d.o||[]).forEach((L,team)=>{ const T=team^sw; (L||[]).forEach(([k,hp,dd])=>{ const O=A.obj[T].find(o=>o.k===k); if(!O) return; O.hp=hp; if(dd&&!O.dead) objDie(O,null); }); }); return; }
      return _ne.apply(this,arguments); }; }

  // ---- bots: atacar los objetivos o volver a defender ----
  const objPos=O=>new THREE.Vector3(O.x,O.gy+1.5,O.z);
  const _pg=pickGoal;
  pickGoal=function(t){ if(!ON()||t.rescue||t.T.static||t.T.support) return _pg.apply(this,arguments); const foe=1-t.team;
    if(A.open[foe]&&Math.random()<.6){ const L=alive(foe); if(L.length){ L.sort((a,b)=>Math.hypot(a.x-t.pos.x,a.z-t.pos.z)-Math.hypot(b.x-t.pos.x,b.z-t.pos.z)); const O=L[0];
        const a=Math.atan2(t.pos.x-O.x,t.pos.z-O.z)+rand(-.5,.5), d=rand(45,90), x=O.x+Math.sin(a)*d, z=O.z+Math.cos(a)*d; t.objT=O;
        if(nodes){ try{ t.path=astar(nearestNode(t.pos.x,t.pos.z),nearestNode(x,z)).map(n=>n.p.clone()); t.goal=t.path[t.path.length-1]; return; }catch(e){} }
        t.path=null; t.goal=new THREE.Vector3(x,0,z); return; } }
    t.objT=null;
    if(A.open[t.team]&&Math.random()<.5){ const L=alive(t.team); if(L.length){ const O=L[(Math.random()*L.length)|0], x=O.x+rand(-25,25), z=O.z+rand(-25,25);
        if(nodes){ try{ t.path=astar(nearestNode(t.pos.x,t.pos.z),nearestNode(x,z)).map(n=>n.p.clone()); t.goal=t.path[t.path.length-1]; return; }catch(e){} }
        t.path=null; t.goal=new THREE.Vector3(x,0,z); return; } }
    return _pg.apply(this,arguments); };
  const _ai=updateAI;
  updateAI=function(t,dt){ const r=_ai.apply(this,arguments); if(!ON()||t.rescue||t.towed||t.shop||t.dead) return r;
    const O=t.objT; if(!O||O.dead||!A.open[O.team]||(t.target&&!t.target.dead)) return r;
    const p=objPos(O), d=Math.hypot(p.x-t.pos.x,p.z-t.pos.z); if(d>260) return r;
    if(d<120&&t.goal){ t.goal=null; t.path=null; }                                                      // se queda tirándole
    const he=t.T.ammo.findIndex(a=>a.kind==='he'||a.kind==='hesh'); if(he>=0) t.ammoIdx=he;
    const err=aimAt(t,p,dt,t.eY*.4,t.eP*.4);
    if(t.reloadT<=0&&err<.03&&Math.abs(t.speed)<3&&los(eyeOf(t),p)) fireGun(t);
    return r; };

  // ---- HUD: estado de las bases y marcas sobre los objetivos ----
  /* ---- íconos de los objetivos (trazos propios en 24×24: sirven como SVG en el HUD y como Path2D en el canvas) ---- */
  const ICO={
    taller:'M14.5 3.5a5 5 0 0 0-5.6 6.7L3.3 15.8a1.8 1.8 0 0 0 0 2.6l2.3 2.3a1.8 1.8 0 0 0 2.6 0l5.6-5.6a5 5 0 0 0 6.7-5.6l-3 3-3.2-.8-.8-3.2z',
    radio:'M12 10v11 M8.5 21h7 M9.6 21 12 11.5 14.4 21 M10.3 17h3.4 M8.6 4.6a4.8 4.8 0 0 0 0 6.8 M15.4 4.6a4.8 4.8 0 0 1 0 6.8 M5.8 1.8a8.8 8.8 0 0 0 0 12.4 M18.2 1.8a8.8 8.8 0 0 1 0 12.4 M12 7.2v1.6',
    muni:'M5 21h6 M5.6 21V11.2C5.6 7.8 8 3.5 8 3.5s2.4 4.3 2.4 7.7V21 M5.6 16.5h4.8 M13 21h6 M13.6 21V11.2c0-3.4 2.4-7.7 2.4-7.7s2.4 4.3 2.4 7.7V21 M13.6 16.5h4.8',
    ataque:'M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 1 0 0-15 M12 1.5v5 M12 17.5v5 M1.5 12h5 M17.5 12h5 M12 11v2',
    defensa:'M12 2.5 4.5 5.5v6c0 4.6 3.2 8.4 7.5 10 4.3-1.6 7.5-5.4 7.5-10v-6z M9 12l2.2 2.2L15.5 10',
    roto:'M5 5l14 14 M19 5 5 19' };
  const svgI=(k,col,px)=>`<svg viewBox="0 0 24 24" width="${px||16}" height="${px||16}" fill="none" stroke="${col||'currentColor'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px">${ICO[k].split(' M').map((d,i)=>`<path d="${i?'M'+d:d}"/>`).join('')}</svg>`;
  const P2={}; const p2=k=>P2[k]||(P2[k]=new Path2D(ICO[k]));
  function drawIco(c,k,x,y,size,col){ c.save(); c.translate(x-size/2,y-size/2); c.scale(size/24,size/24); c.lineCap='round'; c.lineJoin='round';
    c.strokeStyle='rgba(0,0,0,.85)'; c.lineWidth=4.6; c.stroke(p2(k)); c.strokeStyle=col; c.lineWidth=2.2; c.stroke(p2(k)); c.restore(); }
  window.objIconSVG=svgI;
  const hb=document.createElement('div'); hb.id='baseT'; document.body.appendChild(hb);
  const st=document.createElement('style'); st.textContent=`#baseT{position:fixed;left:50%;top:86px;transform:translateX(-50%);z-index:6;display:none;pointer-events:none;background:rgba(18,20,24,.82);border-radius:8px;padding:3px 12px;
      font:700 15px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#fff;white-space:nowrap;text-shadow:0 1px 2px #000} #baseT .e{color:#ffb39f} #baseT .a{color:#a8e08a} #baseT>div{display:flex;align-items:center;gap:6px;line-height:22px} #baseT em{font-style:normal;margin-right:6px;letter-spacing:.3px;text-transform:uppercase;font-size:13px} #baseT .o{display:inline-flex;align-items:center;gap:4px;color:#fff;margin-left:8px} #baseT .o.x{opacity:.6} #baseT i{display:inline-block;width:38px;height:5px;background:rgba(255,255,255,.18);border-radius:2px;overflow:hidden} #baseT i b{display:block;height:100%;background:currentColor} #baseT .a i b{background:#a8e08a} #baseT .e i b{background:#ff8f78}
    body.movil #baseT{top:54px;font-size:12px} body.menu #baseT{display:none!important}`; document.head.appendChild(st);
  let hsig='';
  // 19/12/2026 (pedido de Sebastián: "quedó la base enemiga y ya terminó la partida"): hud() solo corre durante la partida, así que al terminar se esconde acá
  { const _f=finish; finish=function(){ hb.style.display='none'; hsig=''; return _f.apply(this,arguments); }; }
  { const _m=mainMenu; mainMenu=function(){ hb.style.display='none'; hsig=''; return _m.apply(this,arguments); }; }
  function hud(){ const show=['play','spectate'].includes(state)&&(A.open[0]||A.open[1]);
    if(!show){ if(hsig){ hsig=''; hb.style.display='none'; } return; }
    const L=team=>A.obj[team].map(O=>O.dead?`<span class="o x">${svgI(O.k,'#8a8f96',15)}<s>${O.label}</s></span>`:`<span class="o">${svgI(O.k,null,15)}${O.label} <i><b style="width:${Math.round(100*O.hp/O.max)}%"></b></i></span>`).join('');
    const h=(A.open[1]?`<div class="a">${svgI('ataque',null,16)}<em>Base enemiga</em>${L(1)}</div>`:'')+(A.open[0]?`<div class="e">${svgI('defensa',null,16)}<em>¡Atacan tu base!</em>${L(0)}</div>`:'');
    if(h!==hsig){ hsig=h; hb.innerHTML=h; } hb.style.display='block'; }
  const _do=drawOverlay;
  drawOverlay=function(){ const r=_do.apply(this,arguments); try{ if(!['play','spectate'].includes(state)) return r;
      const used=[]; for(const team of [0,1]){ if(!A.open[team]) continue; for(const O of A.obj[team]){ if(O.dead) continue; const s=project(new THREE.Vector3(O.x,O.gy+(O.k==='radio'?10:7),O.z)); if(!s) continue;
          let [sx,sy]=Array.isArray(s)?s:[s.x,s.y]; const col=team===0?'#7fd36a':'#ff6a4a';
          for(let k=0;k<4&&used.some(u=>Math.abs(u[0]-sx)<124&&Math.abs(u[1]-sy)<62);k++) sx+=(k%2?-1:1)*(k+1)*128; used.push([sx,sy]);   // si se enciman, el siguiente va al costado
          const pp=player&&!player.dead?player.pos:camera.position, d=Math.round(Math.hypot(pp.x-O.x,pp.z-O.z)), f=O.hp/O.max;
          // placa: rombo oscuro con borde del color del bando, el ícono adentro, nombre, barra de vida y distancia
          oc.save(); oc.translate(sx,sy-14); oc.rotate(Math.PI/4); oc.fillStyle='rgba(14,16,20,.82)'; oc.strokeStyle=col; oc.lineWidth=2; oc.beginPath(); oc.rect(-13,-13,26,26); oc.fill(); oc.stroke(); oc.restore();
          drawIco(oc,O.k,sx,sy-14,20,col);
          oc.textAlign='center'; oc.font='700 13px "Saira Condensed",sans-serif'; oc.lineWidth=3; oc.strokeStyle='rgba(0,0,0,.85)'; oc.fillStyle='#fff';
          oc.strokeText(O.label.toUpperCase(),sx,sy+16); oc.fillText(O.label.toUpperCase(),sx,sy+16);
          oc.fillStyle='rgba(0,0,0,.65)'; oc.fillRect(sx-22,sy+21,44,5); oc.fillStyle=col; oc.fillRect(sx-21,sy+22,42*Math.max(0,f),3);
          oc.font='600 12px "Saira Condensed",sans-serif'; oc.fillStyle='rgba(255,255,255,.85)'; oc.strokeText(`${d} m`,sx,sy+38); oc.fillText(`${d} m`,sx,sy+38); } } }catch(e){} return r; };

  let last=0; const _fr=frame;
  frame=function(){ const r=_fr.apply(this,arguments); const n=performance.now()/1000, dt=Math.min(.5,n-(last||n)); last=n; tk+=dt;
    if(tk>.25&&['play','deploy','spectate','paused','lesson'].includes(state)){ try{ tick(tk); }catch(e){ console.warn('asalto',e); } tk=0; } return r; };
  const _cb=clearBattle;
  clearBattle=function(){ for(const L of A.obj) for(const O of L) if(O.hit){ const i=civHits.indexOf(O.hit); if(i>=0) civHits.splice(i,1); scene.remove(O.hit); }
    A.obj=[[],[]]; A.open=[false,false]; A.def=[[],[]]; A.key=null; hb.style.display='none'; hsig=''; return _cb.apply(this,arguments); };
  window.asaltoInfo=()=>({abierta:A.open,objetivos:A.obj.map(L=>L.map(O=>({k:O.k,hp:Math.round(O.hp),muerto:O.dead}))),defensa:A.def.map(D=>D.map(d=>d?(d.dead?'':''):'-'))});
  window.asaltoAbrir=(team=1)=>{ zones.forEach(Z=>{ Z.cap=team===1?100:-100; Z.owner=team===1?1:-1; Z.mat.color.set(team===1?0x8fd16a:0xff5a3c); }); };   // para probar: todos los puntos de un bando

  /* ================= práctica: rescate + asalto (botón en Novedades) ================= */
  const pbox=document.createElement('div'); pbox.id='pracBox'; pbox.setAttribute('data-notr',''); document.body.appendChild(pbox);
  const ps=document.createElement('style'); ps.textContent=`#pracBox{position:fixed;inset:0;z-index:58;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6)}
    #pracBox .card{width:min(560px,94vw);background:rgba(18,20,24,.97);border:2px solid #ffd24a;border-radius:14px;padding:16px 20px;color:#fff;font:600 17px 'Saira Condensed',TWIco,system-ui,sans-serif}
    #pracBox h2{margin:0 0 8px;color:#ffd24a;font:800 28px 'Saira Condensed',TWIco,system-ui,sans-serif;text-align:center} #pracBox p{margin:6px 0;line-height:1.3} #pracBox .row{display:flex;gap:10px;justify-content:center;margin-top:12px}
    body.movil #pracBox .card{zoom:.65}`; document.head.appendChild(ps);
  function card(title,html,btns){ pbox.innerHTML=`<div class="card"><h2>${title}</h2>${html}<div class="row">${btns.map((b,i)=>`<button class="go${i?' alt':''}" data-i="${i}">${b[0]}</button>`).join('')}</div></div>`;
    pbox.style.display='flex'; if(document.pointerLockElement) document.exitPointerLock(); const s0=state; if(state==='play') state='lesson';
    pbox.querySelectorAll('button').forEach(b=>b.onclick=()=>{ pbox.style.display='none'; if(state==='lesson') state=s0==='lesson'?'play':s0; const f=btns[+b.dataset.i][1]; if(f) f(); try{ if(state==='play'&&typeof lock==='function') lock(); }catch(e){} }); }
  function pracKey(){ if(!PROG) loadProg(); const okE=k=>VEH[k]&&VEH[k].era===3&&!VEH[k].support;
    for(const n of [chosenNation,'us','ru','de','uk']){ try{ const g=(garageOf(n)||[]).filter(okE); if(g.length) return [n,g[0]]; }catch(e){} }
    return ['us','m4a1']; }
  function practicaBase(){ const [n,key]=pracKey(); chosenNation=n; curEra=3; applyEraNations(3); battleBR=null;
    startBattle(false,'alamein',null,true); battleBR=null;
    tut={prac:1,resc:1,range:0,phase:'motor',key,d:[],t:0};
    // pocos tanques: dos aliados y tres enemigos que no reaparecen
    let na=0, ne=0; for(const t of tanks.slice()){ if(t.T.static||t.T.support||t.crew.isPlayer) continue; if(t.team===0?na++<2:ne++<3) { t.crew.out=true; continue; } t.crew.out=true; removeTank(t); }
    crews.forEach(c=>{ if(!c.isPlayer&&!c.gun) c.out=true; });
    zones.forEach(Z=>{ Z.cap=100; Z.owner=1; Z.mat.color.set(0x8fd16a); });
    playerCrew.lineup=[key]; playerCrew.sp=400;
    const sp=W.sp[0][0]; player=spawnCrew(playerCrew,key,sp); tut.sp=sp;
    { const l=Math.hypot(sp.x,sp.z)||1, q=findSpawnPos({x:sp.x-sp.x/l*140,z:sp.z-sp.z/l*140}); player.pos.x=q.x; player.pos.z=q.z; player.heading=Math.atan2(-sp.x,-sp.z); }   // 140 m adelante de la base
    camYaw=player.heading; camPitch=.02; camDist=14; state='play'; $('overlay').style.display='none'; document.body.classList.remove('deploy','menu','home'); document.body.classList.add('tut');
    { const b=$('tutbox'); if(b) b.innerHTML='<b>Práctica: rescate y asalto</b>Esc → Abandonar para volver'; }
    updateHud(); setTimeout(()=>{ if(tut&&tut.prac) card('Práctica: rescate y asalto a la base',`<p>Tu bando ya tiene los tres puntos, así que la <b>base enemiga está expuesta</b>.</p><p>Primero vas a ver qué pasa cuando te rompen el motor; después, a destruir la base.</p>`,[['¡Vamos!',null]]); },600); }
  window.practicaBase=practicaBase;
  function pracWin(){ tut.phase='fin'; setTimeout(()=>card('¡Base enemiga destruida!',`<p>Así se gana también una partida: con los tres puntos, la base enemiga queda expuesta y si caen el taller, la radio y el depósito, el enemigo pierde.</p><p>Ojo: si el enemigo recupera un punto, su base se cierra otra vez.</p>`,[['Volver al menú',()=>{ clearBattle(); mainMenu(); }]]),1500); }
  { const _ut=updateTutorial; updateTutorial=function(dt){ if(!(tut&&tut.prac)) return _ut.apply(this,arguments);
      if(!player||state!=='play') return; tut.t+=dt; if(tut.phase!=='fin') tickets[0]=tickets[1]=400;
      if(player.dead){ tut.respT=(tut.respT||0)+dt; if(tut.respT>3){ tut.respT=0; removeTank(player); player=spawnCrew(playerCrew,tut.key,tut.sp); } return; }
      zones.forEach(Z=>{ if(Z.owner!==1){ Z.cap=100; Z.owner=1; Z.mat.color.set(0x8fd16a); } });       // en la práctica los puntos no se pierden
      if(tut.phase==='motor'&&tut.t>8&&!player.grave){ player.mod.engine=0; player.engT=20; tut.phase='espera'; }
      if(tut.phase==='espera'&&player.grave&&!tut.said1){ tut.said1=1; card('¡Te rompieron el motor!',`<p>Con el <b>motor destruido</b> la tripulación no lo puede arreglar en el campo. Tenés dos opciones:</p>
          <p> <b>Pedir rescate (${keyName(binds.rescue)})</b>: sale un vehículo de rescate de tu base (en la 2ª Guerra, el Bergepanzer 38(t) alemán, el M31 aliado o un T-34 sin torre), te engancha y te remolca al taller de campaña. Mientras tanto la torre sigue tirando. En el taller cambian el motor y salís como nuevo. <b>No gastás una salida</b>.</p>
          <p> <b>Cambiar de tanque (${keyName(binds.swapTank)})</b>: vas al despliegue con otro tanque y este vuelve a estar disponible en 90 s.</p><p>Ahora pedí el rescate.</p>`,[['Entendido',null]]); }
      if(tut.phase==='espera'&&tut.rescDone){ tut.phase='asalto'; card('Ahora, a la base enemiga',`<p>Con los <b>tres puntos</b> capturados la base enemiga queda expuesta. Tiene tres objetivos marcados en la pantalla:</p>
          <p>${svgI('taller','#ffd24a')} <b>Taller</b>: sin él no pueden rescatar tanques. ${svgI('radio','#ffd24a')} <b>Radio</b>: sin ella no pueden pedir artillería ni aviones. ${svgI('muni','#ffd24a')} <b>Depósito de munición</b>: sin él no reponen munición.</p>
          <p>Cada uno destruido le saca tickets; si caen los tres, pierden. Está defendida con antitanques y ametralladoras. Usá munición explosiva.</p>`,[['¡Al ataque!',null]]); } }; }
})();
