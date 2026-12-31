/* ---------- Apoyos solo a cubierto (30/12/2026, idea de Sebastián) ----------
   Mientras dirigís la artillería o pilotás, tu tanque queda quieto y solo: por eso se piden únicamente si ningún tanque enemigo lo ve. "Ver" = la misma línea de vista y el
   mismo alcance que usan los bots, con un piso de 120 m (los(), 12-ia.js): tapan casas, lomas, ruinas, árboles y humo. Se mira al pedir y otra vez al elegir el lugar; después, si te encuentran, te pueden destruir.
   No corre en entrenamiento, prácticas ni campo de pruebas (tut), ni para los bots, ni para la infantería (no se dirige); la nuke también (nukeNo, 09-combate.js). En línea decide el anfitrión (16-online.js).
   Expuesto: el botón se apaga con un ojo rojo (clase `exp`); se mira un enemigo por vez, cada 60 ms, para no trabar. */
(()=>{
  const T=(a,b)=>window.LANG==='en'?b:a, p=new THREE.Vector3();
  function ve(o,t){ if(o.dead||o.team===t.team||o.T.support||o.rescue||o.swapped) return false; const fg=WX.fog||W.fog||[150,460], fo=(fg[0]+fg[1])/2, v0=Math.min(380,fo*1.15), vr=o.T.thermal||(t.firedT||-9)>now-3?v0:Math.max(Math.min(v0,120),Math.min(v0*(WX.see||1),fo));   // piso: con niebla los bots ven a 42 m, pero a esa distancia una persona te ve igual
   
    if(o.pos.distanceTo(t.pos)>vr) return false; const e=eyeOf(o); if(los(e,eyeOf(t))) return true; p.set(t.pos.x,t.pos.y+(t.aimH||1.4),t.pos.z); return los(e,p); }
  window.aCubierto=t=>!!tut||!tanks.some(o=>ve(o,t));
  const aviso=()=>hitMsg(T('Un enemigo te ve: ponete a cubierto para pedir apoyo','An enemy can see you: get behind cover to call support'),'var(--enemy)');
  { const _k=supKey; supKey=function(k){ if((k==='arty'||k==='air')&&artyPick!==k&&player&&supCan(player,k)&&listo(k)&&!aCubierto(player)){ aviso(); return; } return _k.apply(this,arguments); }; }
  { const _f=artyFire; artyFire=function(){ const k=artyPick||'arty'; if(k!=='inf'&&player&&!player.dead&&!aCubierto(player)){ artyMap(false); aviso(); return; } return _f.apply(this,arguments); }; }
  function listo(k){ const c=playerCrew; if(!c) return false; if(k==='arty') return c.artyCD<=0&&c.sp>=ARTY_COST; const A=airInfo(player); return !!RULE().sup.air&&A.cd<=0&&c.sp>=A.cost; }   // si falta otra cosa, el juego avisa eso primero
  // el ojo en el botón
  let i=0, prox=0, de=null; const vio=new Map(), st=document.createElement('style');
  st.textContent='#ammoSlots .as.exp .ic{opacity:.5;border-color:#ff5a48} #ammoSlots .as.exp .ic:after{content:"";position:absolute;inset:0;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath d=\'M2 12c3-5 6.5-7 10-7s7 2 10 7c-3 5-6.5 7-10 7s-7-2-10-7z\' fill=\'%23200\' stroke=\'%23ff5a48\' stroke-width=\'2\'/%3E%3Ccircle cx=\'12\' cy=\'12\' r=\'3.2\' fill=\'%23ff5a48\'/%3E%3C/svg%3E") center/62% no-repeat}';
  document.head.appendChild(st);
  { const _u=updateAmmoBar; updateAmmoBar=function(t){ const r=_u.apply(this,arguments); if(t!==player||tut) return r; if(de!==t){ de=t; vio.clear(); }
      const L=['arty','air'].filter(k=>supCan(t,k)&&listo(k)); if(RULE().sup.nuke&&!nuke&&t.crew&&t.crew.sp>=nukeCost(t.crew)) L.push('nuke'); if(L.length&&tanks.length&&now>=prox){ prox=now+.06; const o=tanks[i++%tanks.length]; if(o!==t&&ve(o,t)) vio.set(o,now); else vio.delete(o); for(const q of vio.keys()) if(q.dead||!tanks.includes(q)) vio.delete(q); }
      const E=$('ammoSlots')._els; if(E) for(const k of L) if(vio.size&&E[k]&&E[k].el._c==='as'){ E[k].el._c='as exp'; E[k].el.className='as exp'; }
      return r; }; }
})();
