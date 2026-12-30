/* ---------- Relevo de tripulantes (30/12/2026, pedido de Sebastián: "lo solicité y nunca apareció", "que me marque la dirección y la distancia") ----------
   Antes: el soldado iba en línea recta y se trababa con la primera casa, podían elegir a un herido o a un rendido, y si moría en el camino no avisaba nadie.
   Ahora: · va el soldado sano más cercano (hasta 300 m) y si no hay ninguno sale uno del punto propio o la base más cercana;
          · rodea casas (astar de los tanques + pasos al costado si no avanza) y si no llega o lo matan se pide otro solo;
          · marca celeste sobre el soldado con el puesto y los metros; fuera de la pantalla, flecha en el borde (drawOverlay). En línea el invitado recibe `me.bo` = id del soldado.
   Envuelve callCrew, soldierThink, killInf y drawOverlay. Va después de infanteria2.js. El cambio de puesto entre tripulantes está en 09-combate.js (seatGap/takeSeat). */
(()=>{
  const COL='#7fd4ff', RUN=5, sano=P=>!P.dead&&!P.removed&&!isCiv(P)&&!P.wounded&&!P.surr&&!P.board&&!P.embark&&!P.medicFor&&!P.nest;
  const D=(P,t)=>Math.hypot(P.pos.x-t.pos.x,P.pos.z-t.pos.z), seatTxt=t=>{ const m=lostSeat(t); return m&&SEAT_ES[m.seat]||'tripulante'; };
  // un lugar libre alrededor del tanque; con `recta`, desde donde se llega sin rodear nada
  function ring(t,lo,hi,recta){ let r=null; for(let k=0;k<90;k++){ const a=Math.random()*6.283, d=lo+Math.random()*(hi-lo), x=t.pos.x+Math.sin(a)*d, z=t.pos.z+Math.cos(a)*d; if(!freeInf(x,z)||(recta&&!libre(x,z,t.pos.x,t.pos.z))) continue;
      r={x,z}; if(!los(eyeOf(t),new THREE.Vector3(x,heightAt(x,z)+1.5,z))) break; } return r; }
  function origen(t){ if(t.relF>0){ const g=ring(t,22,55,true)||ring(t,t.R+4,22,true); if(g) return g; } const mine=t.team===0?1:-1, L=zones.filter(Z=>Z.owner===mine).map(Z=>({x:Z.x,z:Z.z})), sp=W.sp&&W.sp[t.team]; if(sp) for(const s of sp) L.push({x:s.x,z:s.z});
    L.sort((a,b)=>Math.hypot(a.x-t.pos.x,a.z-t.pos.z)-Math.hypot(b.x-t.pos.x,b.z-t.pos.z));
    // si queda lejos, ya viene en camino: aparece a unos 170 m del tanque, del lado de la base, donde el jugador no lo ve salir
    if(L.length&&Math.hypot(L[0].x-t.pos.x,L[0].z-t.pos.z)>200){ const o=L[0]; let R=null; try{ if(nodes) R=astar(nearestNode(o.x,o.z),nearestNode(t.pos.x,t.pos.z)).map(n=>n.p); }catch(e){} if(!R||R.length<2){ R=[]; for(let k=0;k<1;k+=.02) R.push({x:o.x+(t.pos.x-o.x)*k,z:o.z+(t.pos.z-o.z)*k}); }
      const C=R.filter(p=>{ const d=Math.hypot(p.x-t.pos.x,p.z-t.pos.z); return d>150&&d<230&&freeInf(p.x,p.z)&&!infantry.some(P=>!P.dead&&P.team!==t.team&&!isCiv(P)&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<40)&&!tanks.some(e=>!e.dead&&e.team!==t.team&&Math.hypot(e.pos.x-p.x,e.pos.z-p.z)<70); }).reverse();
      const q=C.find(p=>!los(eyeOf(t),new THREE.Vector3(p.x,heightAt(p.x,p.z)+1.5,p.z)))||C[C.length-1]; if(q) L.unshift({x:q.x,z:q.z}); else { const g=ring(t,60,170); if(g) return g; } }
    for(const o of L) for(let k=0;k<24;k++){ const a=k*2.4, r=3+k*.8, x=o.x+Math.cos(a)*r, z=o.z+Math.sin(a)*r; if(Math.hypot(x-t.pos.x,z-t.pos.z)>t.R+6&&freeInf(x,z)) return {x,z}; }
    return null; }
  function pedir(t,no){ let best=null, bd=300; for(const P of infantry){ if(P===no||t.relF>0||P.team!==t.team||!sano(P)) continue; const d=D(P,t); if(d<bd){ bd=d; best=P; } }
    if(!best&&!tut){ const o=origen(t); if(o){ best=makePerson('rifle',t.team,o.x,o.z); best.armed=true; bd=D(best,t); } }
    if(!best){ tell(t,'No hay infantería cerca: andá a un punto de tu bando y quedate quieto','var(--enemy)'); return false; }
    best.board=t; best.goal=best.target=best.cover=best.fix=null; best.rel={t:0,min:1e9,mt:0,px:best.pos.x,pz:best.pos.z,pt:0,side:1}; t.boarding=best;
    tell(t,`Va un relevo (${seatTxt(t)}): está a ${Math.round(bd)} m`,'var(--ally)'); return true; }
  callCrew=function(t){
    if(!t.crewM.some(m=>!m.alive)){ tell(t,'La tripulación está completa','var(--paper)'); return; }
    const B=t.boarding; if(B&&!B.dead&&!B.removed&&infantry.includes(B)){ tell(t,`El relevo está en camino, a ${Math.round(D(B,t))} m`,'var(--paper)'); return; }
    t.boarding=null; pedir(t); };
  // línea recta sin casas en el medio
  function libre(ax,az,bx,bz){ const l=Math.hypot(bx-ax,bz-az), n=Math.ceil(l/1.5); if(l>70) return false; for(let i=1;i<n;i++){ const k=i/n; if((1-k)*l<3) break; if(!freeInf(ax+(bx-ax)*k,az+(bz-az)*k)) return false; } return true; }
  function suelta(P,t){ P.board=null; P.rel=null; if(t.boarding===P) t.boarding=null; }
  function va(P,dt){ const t=P.board, R=P.rel||(P.rel={t:0,min:1e9,mt:0,px:P.pos.x,pz:P.pos.z,pt:0,side:1});
    if(t.dead||!tanks.includes(t)||!t.crewM.some(m=>!m.alive)){ suelta(P,t); return; }
    const d=D(P,t); R.t+=dt; P.pose=0;
    if(d<t.R+1.2||(d<t.R+5&&(R.near=(R.near||0)+dt)>3)){ const m=lostSeat(t); m.alive=true; m.hp=70; t.hp=t.T.hp*t.crewM.reduce((a,x)=>a+Math.max(0,x.hp),0)/(t.crewM.length*100);
      tell(t,`Subió el relevo: ya tenés ${SEAT_ES[m.seat]||'tripulante'}`,'var(--ally)'); t.boarding=null; t.relF=0; P.removed=true; return; }
    if(Math.abs(t.speed)>4&&!(t._relAv>now)){ t._relAv=now+9; tell(t,'Frená: el relevo no te alcanza','var(--amber)'); }
    // ¿se acerca? si en 9 s no ganó 4 m estando el tanque quieto, va otro
    if(d<R.min-4){ R.min=d; R.mt=R.t; } else if(Math.abs(t.speed)>1){ R.min=d; R.mt=R.t; }
    if(R.t-R.mt>9){ suelta(P,t); t.relF=(t.relF||0)+1; pedir(t,P); return; }
    // camino
    if(!(R.chk>R.t)){ R.chk=R.t+.7; R.rect=libre(P.pos.x,P.pos.z,t.pos.x,t.pos.z);
      if(!R.rect&&(!R.path||Math.hypot(R.gx-t.pos.x,R.gz-t.pos.z)>14)){ R.gx=t.pos.x; R.gz=t.pos.z; R.path=null; try{ if(nodes) R.path=astar(nearestNode(P.pos.x,P.pos.z),nearestNode(t.pos.x,t.pos.z)).map(n=>n.p); }catch(e){} R.path=R.path||[];
        while(R.path.length>1&&Math.hypot(R.path[1].x-P.pos.x,R.path[1].z-P.pos.z)<Math.hypot(R.path[1].x-R.path[0].x,R.path[1].z-R.path[0].z)) R.path.shift(); } }
    let gx=t.pos.x, gz=t.pos.z; if(!R.rect&&R.path){ while(R.path.length&&Math.hypot(R.path[0].x-P.pos.x,R.path[0].z-P.pos.z)<3) R.path.shift(); if(R.path.length){ gx=R.path[0].x; gz=R.path[0].z; } }
    // trabado contra algo: unos pasos al costado, una vez para cada lado
    if((R.pt+=dt)>1){ if(Math.hypot(P.pos.x-R.px,P.pos.z-R.pz)<1.6&&!(R.dodge>R.t)){ R.dodge=R.t+1.6; R.side=-R.side; const a=Math.atan2(gx-P.pos.x,gz-P.pos.z)+R.side*1.45; R.dx=P.pos.x+Math.sin(a)*14; R.dz=P.pos.z+Math.cos(a)*14; } R.pt=0; R.px=P.pos.x; R.pz=P.pos.z; }
    if(R.dodge>R.t){ gx=R.dx; gz=R.dz; }
    walk(P,gx,gz,RUN,dt); }
  { const _st=soldierThink; soldierThink=function(P,dt){ if(P.board&&!P.wounded&&!P.surr&&!P.dead){ va(P,dt); return; } return _st.apply(this,arguments); }; }
  { const _k=killInf; killInf=function(P){ const t=P&&!P.dead?P.board:null, r=_k.apply(this,arguments); if(t&&P.dead){ P.board=null; if(t.boarding===P) t.boarding=null;
        if(!t.dead&&!net.guest){ tell(t,'Cayó el relevo en el camino: va otro','var(--enemy)'); t.relOtro=now+1.5; t.relF=(t.relF||0)+1; } } return r; }; }
  { const _u=updateInfantry; updateInfantry=function(){ const r=_u.apply(this,arguments); if(!net.guest) for(const t of tanks) if(t.relOtro&&now>t.relOtro){ t.relOtro=0; if(!t.dead&&!t.boarding&&t.crewM.some(m=>!m.alive)) pedir(t); } return r; }; }

  // ---------- marca ----------
  const v=new THREE.Vector3();
  function figura(x,y,s){ oc.beginPath(); oc.arc(x,y-4*s,3.4*s,0,7); oc.fill(); oc.beginPath(); oc.arc(x,y+6*s,6*s,Math.PI,0); oc.closePath(); oc.fill(); }
  function marca(){ const t=player, P=t&&!t.dead&&t.boarding; if(!P||P.dead||P.removed||state!=='play') return; const en=window.LANG==='en', d=Math.round(D(P,t)), m=lostSeat(t);
    const s=en?({gunner:'gunner',driver:'driver',loader:'loader',commander:'commander'}[m&&m.seat]||'crew'):(m&&SEAT_ES[m.seat]||'tripulante'), txt=`${en?'Relief':'Relevo'} · ${s}`, M=78;
    v.set(P.pos.x,P.pos.y+2.4,P.pos.z).applyMatrix4(camera.matrixWorldInverse); const front=v.z<-1; v.set(P.pos.x,P.pos.y+2.4,P.pos.z).project(camera);
    let x=(v.x+1)/2*innerWidth, y=(1-v.y)/2*innerHeight, ang=null;
    if(!(front&&x>M&&x<innerWidth-M&&y>M&&y<innerHeight-M)){ let dx=v.x, dy=-v.y; if(!front){ dx=-dx; dy=-dy; } if(Math.abs(dx)<1e-4&&Math.abs(dy)<1e-4) dy=1; const cx=innerWidth/2, cy=innerHeight/2, k=Math.min((cx-M-20)/Math.abs(dx||1e-6),(cy-M-50)/Math.abs(dy||1e-6)); x=cx+dx*k; y=cy+dy*k; ang=Math.atan2(dy,dx); }
    else y-=16;
    oc.save(); oc.textAlign='center'; oc.textBaseline='alphabetic'; oc.lineJoin='round'; oc.fillStyle='rgba(12,18,24,.8)'; oc.strokeStyle=COL; oc.lineWidth=2.5; oc.beginPath(); oc.arc(x,y,16,0,7); oc.fill(); oc.stroke(); oc.fillStyle=COL; figura(x,y,1);
    const a=ang===null?Math.PI/2:ang; oc.beginPath(); oc.moveTo(x+Math.cos(a)*27,y+Math.sin(a)*27); oc.lineTo(x+Math.cos(a+.42)*18,y+Math.sin(a+.42)*18); oc.lineTo(x+Math.cos(a-.42)*18,y+Math.sin(a-.42)*18); oc.fill();
    const yy=ang!==null&&Math.sin(ang)<-.5?y+42:y-38; oc.lineWidth=3.5; oc.strokeStyle='rgba(0,0,0,.85)';
    oc.font='700 14px "Saira Condensed",sans-serif'; oc.strokeText(txt,x,yy); oc.fillText(txt,x,yy); oc.font='800 18px "Saira Condensed",sans-serif'; oc.fillStyle='#fff'; oc.strokeText(d+' m',x,yy+17); oc.fillText(d+' m',x,yy+17); oc.restore(); }
  { const _d=drawOverlay; drawOverlay=function(){ const r=_d.apply(this,arguments); try{ marca(); }catch(e){} return r; }; }
})();
