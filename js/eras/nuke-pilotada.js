/* ---------- La nuke se pilota y se puede derribar (31/12/2026, idea de Sebastián) ----------
   El vuelo y la mira están en piloto.js (PI.nuke, vuelaN, soltarNuke). Acá: el paso del despegue al vuelo, los avisos, el cartel sobre el bombardero, el derribo y el precio.
   Derribada antes de soltar la bomba = no explota, la partida sigue y la próxima le cuesta más al que la pidió (nukeCost, 09-combate.js: 2.000, 2.500, 3.000), sin límite de veces. */
(()=>{
  const T=(a,b)=>window.LANG==='en'?b:a, nom=N=>N.nom||(N.nom=(N.plane&&N.plane.g.userData.nukeName)||'B-29');
  // ---- pedido: cada uno sabe qué hacer ----
  { const _c=callNuke; callNuke=function(by){ const ok=_c.apply(this,arguments); try{ const N=nuke; if(ok&&N&&N.plane){ N.t=1e9; const M=marks[marks.length-1]; if(M&&M.r===90){ N.marca=M; M.until=now+120; }
      const s=Math.round(N.ferry?N.ferry.T:0), n=nom(N), mia=by.isPlayer||by._pilP||net.guest&&by.name===(playerCrew&&playerCrew.name)&&player&&by.team===player.team;
      if(mia) banner(T(`${n} en camino`,`${n} on the way`),T(`En unos ${s} s tomás la mira: dejá el tanque a cubierto`,`You take the bombsight in about ${s} s: leave the tank in cover`),4);
      else if(player&&by.team===player.team) banner(T('¡Ataque nuclear aliado!','Friendly nuclear strike!'),T(`${by.name} manda un ${n}: que no lo derriben`,`${by.name} is sending a ${n}: keep it alive`),4);
      else banner(T('¡Ataque nuclear enemigo!','Enemy nuclear strike!'),T(`Derribá el ${n} antes de que suelte la bomba`,`Shoot down the ${n} before it drops the bomb`),5); } }catch(e){ console.warn('nuke',e); } return ok; }; }
  // ---- del despegue al vuelo, y el derribo ----
  { const _u=updateNuke; updateNuke=function(dt){ const r=_u.apply(this,arguments); try{ const N=nuke, PL=N&&N.plane; if(!PL) return r;
      if(!PL.P){ if(!net.guest&&(!N.ferry||N.ferry.done)) PILOTO.nuke(N); return r; }
      const P=PL.P; if(PL.dropped&&N.marca){ N.marca.until=N.t+1; N.marca=null; }
      if(P.down){ if(PL.dropped) N.plane=null; else cayo(N,P); } else if(!planes.includes(P)) N.plane=null; }catch(e){ if(!window._nkErr){ window._nkErr=1; console.warn('nuke',e&&e.stack||e); } } return r; }; }
  function cayo(N,P){ if(N.marca) N.marca.until=now; nuke=null; const by=N.by, c=net.guest?(P.pil&&P.pil.me?playerCrew:null):by.crew, mia=net.guest?!!c:by.isPlayer||by._pilP, al=player&&by.team===player.team; if(c) c.nkF=(c.nkF||0)+1;
    banner(T(`¡${nom(N)} derribado!`,`${nom(N)} shot down!`),T('La bomba no explotó','The bomb did not go off')+(mia&&c?' · '+T(`la próxima cuesta ${nukeCost(c).toLocaleString('es-AR')} puntos`,`the next one costs ${nukeCost(c).toLocaleString('en-US')} points`):''),4.5);
    feed(T(`Cayó el ${nom(N)}: no hubo ataque nuclear`,`The ${nom(N)} went down: no nuclear strike`),al?'var(--enemy)':'var(--ally)'); }
  // un cañonazo no lo voltea de una: es un bombardero de cuatro motores
  { const _w=wplaneHit; wplaneHit=function(P,dmg,by,pt){ return P&&P.nk?_w.call(this,P,dmg<=3?dmg*1.6:Math.min(dmg,59),by,pt):_w.apply(this,arguments); }; }
  // ---- cartel sobre el avión para todos los que no lo vuelan ----
  function cartel(){ const N=nuke, P=N&&N.plane&&N.plane.P; if(!P||P.down||N.plane.dropped||!player||PILOTO.on||(window.ARTILLERO&&ARTILLERO.on)||(window.CINE&&CINE.on)||!['play','spectate'].includes(state)) return;
    const al=P.by.team===player.team, col=al?'#8fe07a':'#ff6a4a', p=P.g.position, d=Math.round(p.distanceTo(camera.position)), w=innerWidth, h=innerHeight, q=project(p.clone().setY(p.y+5)), v=p.clone().applyMatrix4(camera.matrixWorldInverse); let x, y, f=false;
    if(q&&q.x>70&&q.x<w-70&&q.y>70&&q.y<h-90){ x=q.x; y=q.y-10; } else { f=true; const a=Math.atan2(v.x,Math.abs(v.z)<1?1:-v.z); x=Math.max(90,Math.min(w-90,w/2+(v.z>0?Math.sign(v.x||1):Math.sin(a))*w*.5)); y=v.z>0?h*.4:Math.max(110,Math.min(h*.4,q?q.y:h*.25)); }
    const o=oc; o.save(); o.textAlign='center'; o.lineWidth=3; o.strokeStyle='rgba(0,0,0,.7)'; const tx=(t,yy,n)=>{ o.font=`700 ${n}px "Saira Condensed",TWIco,sans-serif`; o.strokeText(t,x,yy); o.fillText(t,x,yy); };
    o.fillStyle=col; tx(al?T('PROTEGELO','PROTECT IT'):T('DERRIBALO','SHOOT IT DOWN'),y-22,17); tx(`${nom(N)} · ${d} m`,y-6,14); const k=Math.max(0,Math.min(1,P.hp/P.pil.hm)); o.fillStyle='rgba(0,0,0,.6)'; o.fillRect(x-36,y,72,6); o.fillStyle=col; o.fillRect(x-35,y+1,70*k,4);
    if(f){ const s=x<w/2?-1:1; o.beginPath(); o.moveTo(x+s*58,y-14); o.lineTo(x+s*46,y-22); o.lineTo(x+s*46,y-6); o.fill(); } o.restore(); }
  { const _d=drawOverlay; drawOverlay=function(){ const r=_d.apply(this,arguments); if(nuke) try{ cartel(); }catch(e){ if(!window._nkC){ window._nkC=1; console.warn('nuke cartel',e); } } return r; }; }
})();
