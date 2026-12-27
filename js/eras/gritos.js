/* ---------- Gritos y órdenes (27/12/2026, pedido de Sebastián: "la gente gritando cuando escapan, los soldados gritando órdenes") ----------
   Mira la infantería 5 veces por segundo y hace sonar los cambios (no toca la IA, así que anda igual como invitado online):
   · Civiles que empiezan a escapar o siguen corriendo: grito de mujer u hombre (los chicos no gritan). Con 5 o más corriendo cerca, gentío de fondo.
   · Soldados: orden corta en su idioma según lo que pasa (tanque enemigo, a cubierto, fuego, avancen, médico). Uno por bando a la vez. Solo grabaciones de personas (inglés, alemán y ruso en parte).
   · Heridos y muertos: quejido. En CrazyGames (PEGI 12) no.
   · Vacas, ovejas y caballos cuando se espantan.
   Archivos: snd/ y voz/orden/<idioma>_<número>.mp3, armados con herramientas/sonidos/voces.py. */
(function(){
  Object.assign(SND_FILES,{gritof:3,gritom:3,dolor:12,gentio:2,vidrioc:3,vidriog:4,perro:2,vaca:2,oveja:2,caballo:1});
  const LG={us:['us'],uk:['us'],de:['de'],ru:['ru']}, ORDS={us:[0,1,2,3,4,5,6],de:[0,6],ru:[3,6]};   // solo voces de personas: las demás naciones callan hasta tener grabación
  const AVANCEN=0, CUBRANSE=1, TANQUE=2, FUEGO=3, MEDICO=4, SUELO=5, VAMOS=6, asked={};
  const natOf=tm=>{ const t=tanks.find(o=>o.team===tm&&o.crew&&o.crew.nation); return t?t.crew.nation:(tm===0?allyNation:foeNation); };
  function load(l){ if(asked[l]) return; asked[l]=1; for(const i of ORDS[l]){ const k='ord_'+l+'_'+i; SFX[k]=[]; sndFetch(`voz/orden/${l}_${i}.mp3`).then(ab=>AC.decodeAudioData(ab)).then(b=>SFX[k].push(b)).catch(()=>{}); } }
  const S={t:0,civ:0,crowd:0,ord:[0,0],hurt:0,ani:0,n:0}; let ids=0;
  const mouth=P=>P.pos.clone().setY(P.pos.y+1.5);
  function order(P,i,d,urg){ if(d>140||now<S.ord[P.team]) return false; const L=LG[natOf(P.team)]; if(!L) return false;
    const l=L[P._gid%L.length];   // sin la frase justa, bajo fuego apuran a moverse
    if(!ORDS[l].includes(i)&&(i===CUBRANSE||i===SUELO)) i=VAMOS; if(!ORDS[l].includes(i)) return false; load(l); if(!sfx('ord_'+l+'_'+i,mouth(P),.95,{ref:15,maxD:220})) return false;
    S.ord[P.team]=now+(urg?rand(1.8,3):rand(3.5,7)); S.n++; return true; }
  function tick(){
    const quiet=typeof PLATAFORMA!=='undefined'&&PLATAFORMA.id==='crazygames', cam=camera.position; let run=0, cx=0, cz=0;
    for(const P of infantry){ const d=P.pos.distanceTo(cam), first=P._gid==null; if(first) P._gid=ids++;
      const dead=!!P.dead, flee=!!P.flee, civ=isCiv(P);
      if(dead){ if(!P._gd){ P._gd=1; if(!first&&!quiet&&!P.animal&&P.kind!=='dog'&&!P.child&&d<130&&now>S.hurt&&(!civ||!P.female)){ S.hurt=now+.35; sfx('dolor',mouth(P),.75,{ref:11}); } } continue; }
      if(civ){ const start=flee&&!P._gf; P._gf=flee; if(!flee||d>170) continue;
        if(P.animal||P.kind==='dog'){ const k={vaca:'vaca',toro:'vaca',ternero:'vaca',oveja:'oveja',cabra:'oveja',caballo:'caballo'}[P.animal];
          if(k&&start&&now>S.ani&&Math.random()<.6){ S.ani=now+rand(1.2,2.5); sfx(k,mouth(P),.7,{ref:14,rate:P.animal==='ternero'?1.25:1}); } continue; }
        if(d<100){ run++; cx+=P.pos.x; cz+=P.pos.z; } if(P.child) continue;
        if(P._gs==null) P._gs=now+rand(.1,start?.9:5);
        if(now>P._gs&&now>S.civ&&d<130&&!(P.cower>now)){ P._gs=now+rand(5,12); if(Math.random()<.65){ S.civ=now+rand(.45,1.3); sfx(P.female?'gritof':'gritom',mouth(P),.8,{ref:13}); S.n++; } }
        continue; }
      // soldados
      const w=!!P.wounded, th=!!P.threat, sup=P.supT>now, tg=!!P.target;
      if(first){ P._gw=w; P._gt=th; P._gp=sup; P._gg=tg; continue; }
      if(w){ if(!P._gw){ if(!quiet&&d<130&&now>S.hurt){ S.hurt=now+.35; sfx('dolor',mouth(P),.8,{ref:11}); } }
        else if(P._callAnim>now&&P._callAnim!==P._gc){ P._gc=P._callAnim; order(P,MEDICO,d,1); } }   // junto con el cartel "¡Médico!" (heridos.js)
      else if(!P.embark||P._ge){
        if(th&&!P._gt) order(P,Math.random()<.7?TANQUE:CUBRANSE,d,1);
        else if(sup&&!P._gp) order(P,Math.random()<.5?SUELO:CUBRANSE,d,1);
        else if(tg&&!P._gg&&P.kind!=='sniper') order(P,FUEGO,d);
        else if(!tg&&!th&&!sup&&(P.spd||0)>1&&Math.random()<.012) order(P,natOf(P.team)==='ru'||Math.random()<.5?VAMOS:AVANCEN,d); }
      else order(P,VAMOS,d);
      P._gw=w; P._gt=th; P._gp=sup; P._gg=tg; P._ge=!!P.embark; }
    if(run>=5&&now>S.crowd){ const p=new THREE.Vector3(cx/run,0,cz/run); p.y=heightAt(p.x,p.z)+1.5; S.crowd=now+rand(7,10); sfx('gentio',p,Math.min(.85,.35+run*.05),{ref:22}); }
  }
  { const _u=updateInfantry; updateInfantry=function(dt){ const r=_u.apply(this,arguments);
      if(AC&&(state==='play'||state==='spectate')&&(S.t-=dt)<=0){ S.t=.2; for(const tm of [0,1]){ const L=LG[natOf(tm)]; if(L) L.forEach(load); if(S.ord[tm]>now+10) S.ord[tm]=0; } for(const k of ['civ','crowd','hurt','ani']) if(S[k]>now+12) S[k]=0; try{ tick(); }catch(e){ console.warn('gritos',e); } }
      return r; }; }
  // Vidrios: grabaciones en lugar del tintineo sintético (que queda para mientras cargan)
  if(window.vidriosFuego){ const syn=vidriosFuego.tinkle; let tC=0,tG=0;
    vidriosFuego.tinkle=function(p,n){ if(!AC) return; const big=n>8, k=big?'vidriog':'vidrioc'; if(!SFX[k]||!SFX[k].length) return syn(p,n);
      const t=AC.currentTime; if(big?t<tG:t<tC) return; if(big) tG=t+.12; else tC=t+.14;
      const N=big?Math.min(3,1+Math.floor((n-8)/8)):1; for(let i=0;i<N;i++) setTimeout(()=>sfx(k,p.clone(),big?.95-i*.2:.55,{ref:big?20:12,rate:rand(.9,1.12)}),i*rand(90,240)); }; }
  window.gritosDbg=S;
})();
