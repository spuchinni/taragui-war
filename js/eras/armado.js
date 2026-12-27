/* ---------- Modelos listos antes de que salgan (28/12/2026, pedido de Sebastián: que no haya tirones cuando aparece un tanque) ----------
   La primera vez que se arma un tipo de tanque cuesta 4–6 veces más que las siguientes (geometrías compartidas, apoyo de piezas, texturas). Los tipos que la IA
   puede sacar en esta partida ya se saben (crews[].lineup): se arman de a uno, y se descartan, mientras el jugador está en la pantalla previa o eligiendo tanque.
   Además, si varios de la IA reaparecen juntos (después de una bomba grande) sale uno por cuadro. ARMADO.on=false apaga lo primero. */
const ARMADO={on:true,hechos:new Set(),n:0,ms:0};
(()=>{
  const id=(k,nat)=>k+'|'+nat;
  { const _mt=makeTank; makeTank=function(crew,key){ const t=_mt.apply(this,arguments); try{ ARMADO.hechos.add(id(key,crew&&crew.nation)); }catch(e){} return t; }; }
  function falta(){ for(const c of crews){ if(c.isPlayer||!c.lineup) continue; for(const k of c.lineup) if(VEH[k]&&!ARMADO.hechos.has(id(k,c.nation))) return [k,c]; } return null; }
  function paso(){ if(!ARMADO.on||document.hidden||!(state==='brief'||state==='deploy')) return; const f=falta(); if(!f) return; const [k,c]=f, t0=performance.now(); ARMADO.hechos.add(id(k,c.nation));
    try{ removeTank(makeTank({name:'',team:c.team,nation:c.nation,isPlayer:false},k,0,0,0,1e9)); }catch(e){ console.warn('armado',k,e); }   // con id propio: no gasta la numeración de la partida en línea
    ARMADO.n++; ARMADO.ms+=performance.now()-t0; }
  setInterval(paso,250);
  // uno por cuadro: updateBotCrews arma a todos los que están listos en la misma vuelta
  { const _ub=updateBotCrews;
    updateBotCrews=function(dt){ const L=crews.filter(c=>!c.isPlayer&&!c.peer&&!c.out&&(!c.tank||c.tank.dead)&&c.respawnT-dt<=0); for(const c of L.slice(1)) c.respawnT=dt+.03; return _ub.apply(this,arguments); }; }
})();
