/* ---------- Artillería dirigida (30/12/2026, idea de Sebastián: "que el jugador tenga que pilotar o dirigir") ----------
   Cuando un JUGADOR pide artillería mira la zona desde arriba, como el observador: el mouse mueve la cruz (adónde se ordena tirar), clic = tiro de prueba (2),
   clic derecho o Espacio = andanada. La batería tira corrida: err es un desvío de 22 a 42 m que no se sabe hasta ver caer una prueba; después el círculo rojo marca
   dónde va a caer de verdad. El proyectil tarda VUELO s: a lo que se mueve hay que adelantarle. A los DUR s, con Esc o si llega el avión, sale la andanada donde esté la cruz.
   El tanque queda quieto y le pueden pegar. Los bots siguen con la automática (callArtillery en 09-combate.js).
   Online decide el anfitrión: SES guarda el pedido de cada tripulación; el invitado manda {t:'art',k:'p'|'t',x,z}; a todos les llega 'x' artQ (pedido) y artT (tiros [x,z,demora]).
   by._man===3 = pedido dirigido (piloto.js usa 1 y 2). */
(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), T=(a,b)=>window.LANG==='en'?b:a, cl=(v,a,b)=>Math.max(a,Math.min(b,v)), wr=a=>((a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
  const DUR=40, VUELO=4, LEJOS=85, NV=by=>typeof apLv==='function'?apLv(by,'ar'):1,   // nivel de la artillería (rama Apoyos): 1 proyectil más por nivel, más juntos desde el 3 y de mayor calibre en el 5
    N=by=>(W.era<=2?11:8)+NV(by)-1, DISP=by=>(W.era<=2?11:8)*(NV(by)>=3?.72:1);
  const A=window.ARTILLERO={on:false}; let S=null; const SES=new Map();
  const manual=by=>!!by&&!net.guest&&!!by.crew&&(by.isPlayer||!!by.net&&!!by.crew.peer||!!by._pilP);

  // ---- pedido ----
  { const _c=callArtillery; callArtillery=function(by,point){ if(!manual(by)) return _c.apply(this,arguments); const a0=arty.length, q0=supQ.length; by._man=3; let ok=false; try{ ok=_c.apply(this,arguments); }finally{ by._man=0; }
      if(!ok) return ok; arty.length=a0; supQ.length=q0; const M=marks[marks.length-1]; if(M) M.until=now+DUR+8;
      const a=Math.random()*Math.PI*2, d=rand(22,42), Z={by,point:point.clone(),ex:Math.cos(a)*d,ez:Math.sin(a)*d,pr:2,t0:now,x:point.x,z:point.z}; SES.set(by.crew,Z);
      if(by.isPlayer||by._pilP) abre(point,Z); return ok; }; }
  { const _s=supNet; supNet=function(k,by,p){ if(k==='arty'&&by&&by._man===3){ if(net.host&&p) for(const c of net.conns) if(c.ready&&c.open) c.send({t:'x',k:'artQ',x:p.x,z:p.z,team:by.team,name:by.name,me:by.crew&&c.peer===by.crew.peer?1:0}); return; } return _s.apply(this,arguments); }; }
  function tiros(L,by,g){ for(const [x,z,d] of L) arty.push({t:now+d,p:V(x,heightAt(x,z),z),by,g}); for(let i=0;i<Math.min(4,L.length);i++) setTimeout(()=>{ try{ if(!(window.BATERIA&&BATERIA.has(by.team))) sfx('thump',null,.35,{rate:rand(.55,.75)}); }catch(e){} },i*260+200); }
  // orden al anfitrión: 'p' prueba, 't' andanada
  function orden(Z,k,x,z){ if(!Z||Z.fin) return; const dx=x-Z.point.x, dz=z-Z.point.z, d=Math.hypot(dx,dz), f=d>LEJOS?LEJOS/d:1; x=Z.point.x+dx*f; z=Z.point.z+dz*f; let L; if(k==='p'){ if(Z.pr<1||now<(Z.nx||0)) return; Z.pr--; Z.nx=now+1; L=[[x+Z.ex+rand(-2,2),z+Z.ez+rand(-2,2),VUELO]]; }
    else { Z.fin=1; SES.delete(Z.by.crew); const n=N(Z.by), s=DISP(Z.by); L=[]; for(let i=0;i<n;i++) L.push([x+Z.ex+rand(-s,s),z+Z.ez+rand(-s,s),VUELO+i*.38]); }
    const g=k!=='p'&&NV(Z.by)>=5?1:0; tiros(L,Z.by,g); if(net.host) for(const c of net.conns) if(c.ready&&c.open) c.send({t:'x',k:'artT',team:Z.by.team,l:L.map(q=>q.map(v=>+v.toFixed(2))),me:c.peer===Z.by.crew.peer&&!Z.by.isPlayer?1:0,p:k==='p'?1:0,g,o:[x,z]});
    if(S&&S.Z===Z) sale(L,k==='p',x,z); }
  function manda(k){ if(!S||S.fin) return; if(k==='p'&&(S.pr<1||now<S.nx)) return; if(k==='p'){ S.pr--; S.nx=now+1; } else S.fin=now+VUELO+N(player)*.38+1.6; if(net.guest) hostSend({t:'art',k,x:+S.x.toFixed(2),z:+S.z.toFixed(2)}); else orden(S.Z,k,S.x,S.z); }
  // lo que salió: guarda la prueba para mostrar el desvío cuando cae
  function sale(L,prueba,ox,oz){ if(!S) return; if(prueba) S.vol.push({x:L[0][0],z:L[0][1],ox,oz,t:now+L[0][2]}); else S.lv=now+VUELO; }

  // ---- vista ----
  function abre(point,Z){ if(window.PILOTO&&PILOTO.on||!player||player.dead) return Z&&orden(Z,'t',point.x,point.z); if(artyPick) artyMap(false);
    const d=V(point.x-player.pos.x,0,point.z-player.pos.z); if(d.lengthSq()<1) d.set(0,0,1); d.normalize(); const q=V(point.x,heightAt(point.x,point.z)+2,point.z);
    let b=null; for(let k=0;k<12;k++){ const o=(k%2?1:-1)*Math.ceil(k/2)*Math.PI/6, f=d.clone().applyAxisAngle(V(0,1,0),o), x=point.x-f.x*105, z=point.z-f.z*105, y=Math.max(q.y+118,alturaVista(x,z,q)), c=y-q.y+Math.abs(o)*14; if(!b||c<b.c-1e-6) b={c,f,p:V(x,y,z)}; if(!k&&y<=q.y+119) break; }
    S={Z,P:point.clone(),x:point.x,z:point.z,f:b.f,c:b.p,t:0,cy:camYaw,cp:camPitch,ly:camYaw,rd:rightDown,pr:2,nx:0,vol:[],caidas:[],err:null,tn:player,far:camera.far,look:q.clone()};
    A.on=true; scopeOn=false; scoped=false; mouseDown=false; S.md=true; camPitch=0; document.body.classList.add('pil'); if(!document.pointerLockElement&&!freeAim&&state==='play') try{ lock(); }catch(e){} }
  function cierra(){ if(!A.on) return; if(!S.fin) manda('t'); A.on=false; document.body.classList.remove('pil'); camera.far=S.far; camera.fov=60; camera.updateProjectionMatrix(); camYaw=S.cy; camPitch=S.cp; mouseDown=false; rightDown=S.rd; scopeOn=false; const c=$('pilH'); c.getContext('2d').clearRect(0,0,c.width,c.height); S=null; }
  A.cierra=cierra;
  { const _u=updatePlayer; updatePlayer=function(dt){ if(!A.on) return _u.apply(this,arguments);
      const md=mouseDown, rd=rightDown, kk={}, cy=camYaw, cp=camPitch; for(const k in keys){ kk[k]=keys[k]; keys[k]=false; } mouseDown=false; rightDown=false; camYaw=S.cy; camPitch=S.cp;
      try{ _u.apply(this,arguments); }finally{ for(const k in kk) keys[k]=kk[k]; mouseDown=md; rightDown=rd; }
      if(player!==S.tn||!player||player.dead||state!=='play') return cierra();
      const D=wr(cy-S.ly), K=52; S.ly=camYaw=S.cy; camPitch=0; S.t+=dt; const f=S.f, mv=(D||cp)&&!S.fin; if(mv){ const r=-D*K, u=cp*K; S.x+=-f.z*r+f.x*u; S.z+=f.x*r+f.z*u; const dx=S.x-S.P.x, dz=S.z-S.P.z, L=Math.hypot(dx,dz); if(L>LEJOS){ S.x=S.P.x+dx/L*LEJOS; S.z=S.P.z+dz/L*LEJOS; } }
      const mg=!!(kk[binds.mg]||kk.Space); if(md&&!S.md) manda('p'); S.md=md; if((mg&&!S.mg)||(S.r1!==undefined&&rd!==S.r1)) manda('t'); S.mg=mg; S.r1=rd; if(!S.fin&&S.t>DUR) manda('t');
      for(let i=S.vol.length-1;i>=0;i--){ const q=S.vol[i]; if(now<q.t) continue; S.vol.splice(i,1); const e=[q.x-q.ox,q.z-q.oz]; S.err=S.err?[(S.err[0]+e[0])/2,(S.err[1]+e[1])/2]:e; S.caidas.push({x:q.x,z:q.z,t:now,e}); S.sh=.6; }
      if(S.fin&&now>S.fin) return cierra(); if(S.lv&&now>S.lv&&now<S.lv+3.4) S.sh=Math.max(S.sh||0,.35);
      const er=S.fin&&S.err?S.err:[0,0], tx=S.P.x+(S.x+er[0]-S.P.x)*.5, tz=S.P.z+(S.z+er[1]-S.P.z)*.5; S.look.lerp(V(tx,heightAt(tx,tz),tz),1-Math.exp(-dt*4)); S.sh=Math.max(0,(S.sh||0)-dt*1.4); const j=S.sh*.5;
      camera.position.set(S.c.x+Math.sin(S.t*.5)*1.6+rand(-j,j),S.c.y+Math.sin(S.t*.8)*.8+rand(-j,j),S.c.z+Math.cos(S.t*.4)*1.6); camera.lookAt(S.look); camera.fov=innerWidth<innerHeight*1.2?64:48; camera.far=Math.max(S.far,2000); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }; }
  { const _ua=updateArty; updateArty=function(){ const r=_ua.apply(this,arguments); if(!net.guest&&SES.size) for(const [c,Z] of SES) if(now-Z.t0>DUR+8||(!Z.by.isPlayer&&!Z.by._pilP&&Z.by.dead)) orden(Z,'t',Z.x,Z.z); return r; }; }
  { const _f=frame; frame=function(){ if(A.on&&state!=='play'&&state!=='paused'&&state!=='lesson') cierra(); return _f.apply(this,arguments); }; }
  { const _c=clearBattle; clearBattle=function(){ if(A.on){ S.fin=1; cierra(); } SES.clear(); return _c.apply(this,arguments); }; }
  let sk=0; const sal=()=>{ sk=performance.now(); cierra(); };
  { const _p=pauseOpen; pauseOpen=function(){ if(A.on){ sal(); return; } if(performance.now()-sk<600) return; return _p.apply(this,arguments); }; }
  document.addEventListener('keydown',e=>{ if(!A.on||state!=='play') return; if(e.code==='Escape'){ e.stopImmediatePropagation(); if(e.cancelable) e.preventDefault(); if(!e.repeat) sal(); return; }
    if(e.code===binds.mg||e.code==='Space') keys[e.code]=true; e.stopImmediatePropagation(); if(e.cancelable&&!['F5','F11','F12'].includes(e.code)) e.preventDefault(); },true);

  // ---- tablero ----
  function tablero(){ const hc=$('pilH'), w=innerWidth, h=innerHeight, r=Math.min(2,devicePixelRatio||1); if(!hc||!S) return; if(hc.width!==(w*r|0)||hc.height!==(h*r|0)){ hc.width=w*r|0; hc.height=h*r|0; } const g=hc.getContext('2d'); g.setTransform(r,0,0,r,0,0); g.clearRect(0,0,w,h);
    const mv=typeof MOVIL!=='undefined'&&MOVIL, AM='#ffd24a', RJ='#ff6a4a', BL='#efe7d2', VD='#8fe07a', F=(n,b=700)=>{ g.font=`${b} ${n}px "Saira Condensed",TWIco,sans-serif`; }, tx=(t,x,y,c,al='center')=>{ g.textAlign=al; g.lineWidth=3; g.strokeStyle='rgba(0,0,0,.65)'; g.strokeText(t,x,y); g.fillStyle=c; g.fillText(t,x,y); };
    g.lineJoin='round'; const m=mv?10:26, sg=h*.09, cx=w/2; const gr=g.createRadialGradient(cx,h/2,h*.5,cx,h/2,Math.hypot(w,h)*.56); gr.addColorStop(0,'rgba(8,10,8,0)'); gr.addColorStop(1,'rgba(8,10,8,.6)'); g.fillStyle=gr; g.fillRect(0,0,w,h);
    if(!mv){ g.strokeStyle='rgba(239,231,210,.6)'; g.lineWidth=2; g.beginPath(); for(const [x,y,a,b] of [[m,m,1,1],[w-m,m,-1,1],[w-m,h-m,-1,-1],[m,h-m,1,-1]]){ g.moveTo(x+a*sg,y); g.lineTo(x,y); g.lineTo(x,y+b*sg); } g.stroke(); }
    const aro=(x,z,R,col,lw,dash)=>{ g.setLineDash(dash||[]); for(const [c,l] of [['rgba(0,0,0,.55)',lw+2],[col,lw]]){ g.strokeStyle=c; g.lineWidth=l; g.beginPath(); let n=0; for(let i=0;i<=36;i++){ const a=i/36*Math.PI*2, X=x+Math.cos(a)*R, Z=z+Math.sin(a)*R, q=project(V(X,heightAt(X,Z)+.4,Z)); if(q) n++?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y); } g.stroke(); } g.setLineDash([]); }, pt=(x,z)=>project(V(x,heightAt(x,z)+.4,z));
    let hay=0; const R=DISP(player)+7, bx=S.x+(S.err?S.err[0]:0), bz=S.z+(S.err?S.err[1]:0);
    for(const t of tanks){ if(t.dead) continue; const mio=t===player, foe=t.team!==player.team; const d=Math.hypot(t.pos.x-S.P.x,t.pos.z-S.P.z); if(d>230) continue; const q=project(V(t.pos.x,t.pos.y+1.2,t.pos.z)); if(!q) continue; const col=foe?RJ:VD, z=mio?16:13; if(foe&&Math.hypot(t.pos.x-bx,t.pos.z-bz)<R) hay=1;
      g.strokeStyle=col; g.lineWidth=2; g.beginPath(); for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ g.moveTo(q.x+a*z,q.y+b*z*.5); g.lineTo(q.x+a*z,q.y+b*z); g.lineTo(q.x+a*z*.5,q.y+b*z); } g.stroke(); if(mio){ F(13); tx(T('TU TANQUE','YOUR TANK'),q.x,q.y-z-5,VD); } }
    for(const c of S.caidas){ const q=pt(c.x,c.z); if(q&&now-c.t<9){ g.strokeStyle=BL; g.lineWidth=2.5; g.beginPath(); g.moveTo(q.x-7,q.y-7); g.lineTo(q.x+7,q.y+7); g.moveTo(q.x+7,q.y-7); g.lineTo(q.x-7,q.y+7); g.stroke(); F(14); tx(T('CAYÓ ACÁ','IT LANDED HERE'),q.x,q.y+24,BL); } }
    if(S.err) aro(bx,bz,R,hay?RJ:'#ff9a6a',hay?3.4:2.4,S.fin?null:[9,6]); const c=pt(S.x,S.z);
    if(c&&!S.fin){ if(S.err){ const q=pt(bx,bz); if(q){ g.setLineDash([3,5]); g.strokeStyle='rgba(255,210,74,.6)'; g.lineWidth=1.5; g.beginPath(); g.moveTo(c.x,c.y); g.lineTo(q.x,q.y); g.stroke(); g.setLineDash([]); } } for(const [k,l] of [['rgba(0,0,0,.6)',5],[AM,2.4]]){ g.strokeStyle=k; g.lineWidth=l; g.beginPath(); g.arc(c.x,c.y,9,0,6.3); for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ g.moveTo(c.x+a*13,c.y+b*13); g.lineTo(c.x+a*26,c.y+b*26); } g.stroke(); } }
    // renglón del observador
    const u=S.caidas[S.caidas.length-1]; let s, col=AM; if(S.fin) s=now<S.fin-N(player)*.38-1.6?T('Andanada en camino','Barrage on the way'):T('¡Impacto!','Impact!'); else if(S.vol.length) s=T(`Tiro de prueba en camino: ${Math.max(1,Math.ceil(S.vol[0].t-now))} s`,`Ranging shot on the way: ${Math.max(1,Math.ceil(S.vol[0].t-now))} s`);
    else if(u&&now-u.t<6){ const a=u.e[0]*S.f.x+u.e[1]*S.f.z, b=-u.e[0]*S.f.z+u.e[1]*S.f.x, n=Math.abs; s=[n(a)>2?`${Math.round(n(a))} m ${a>0?T('largo','long'):T('corto','short')}`:'',n(b)>2?`${Math.round(n(b))} m ${b>0?T('a la derecha','to the right'):T('a la izquierda','to the left')}`:''].filter(Boolean).join(T(' y ',' and ')); s=T('Cayó ','It landed ')+s; }
    else s=S.err?T('Llevá el círculo rojo al blanco y ordená la andanada','Move the red circle onto the target and order the barrage'):T('Poné la cruz en el blanco y mandá un tiro de prueba','Put the cross on the target and fire a ranging shot');
    F(mv?17:22,800); tx(s,cx,h*(mv?.24:.1),col); if(S.t<9&&!S.fin){ F(mv?13:16); tx(mv?T('Deslizá: mover la cruz · Fuego: tiro de prueba · Ametralladora: andanada','Swipe: move the cross · Fire: ranging shot · Machine gun: barrage'):T('Mouse: mover la cruz · Clic: tiro de prueba · Clic derecho o Espacio: andanada · Esc: andanada y volver','Mouse: move the cross · Click: ranging shot · Right click or Space: barrage · Esc: barrage and back'),cx,h*(mv?.24:.1)+(mv?20:26),BL); }
    const y0=h-(mv?16:40); F(mv?15:19); tx(`${T('Pruebas','Ranging')} ${S.pr}`,cx-150,y0,S.pr?BL:'rgba(239,231,210,.5)'); const n=N(player); for(let i=0;i<n;i++){ const x=cx-n*5.5+i*11+5; g.fillStyle=S.fin?'rgba(239,231,210,.22)':AM; g.beginPath(); g.moveTo(x,y0-17); g.quadraticCurveTo(x+4,y0-11,x+4,y0-7); g.lineTo(x+4,y0+1); g.lineTo(x-4,y0+1); g.lineTo(x-4,y0-7); g.quadraticCurveTo(x-4,y0-11,x,y0-17); g.fill(); }
    tx(`${Math.max(0,Math.ceil(DUR-S.t))} s`,cx+120,y0,DUR-S.t<8?RJ:BL); const hp=cl(player.hp/player.T.hp,0,1); F(mv?13:15); tx(`${T('Tu tanque','Your tank')} ${Math.round(hp*100)}%`,cx+205,y0,hp>.6?VD:hp>.3?AM:RJ); }
  { const _d=drawOverlay; drawOverlay=function(){ const r=_d.apply(this,arguments); if(A.on) try{ tablero(); }catch(e){ if(!A.err){ A.err=e; console.warn('artillero',e&&e.stack||e); } } return r; }; }

  // ---- red ----
  const nu=v=>typeof v==='number'&&isFinite(v);
  { const _h=hostData; hostData=function(conn,d){ if(!d||d.t!=='art') return _h.apply(this,arguments); conn.lastT=performance.now(); const Z=conn.crew&&SES.get(conn.crew); if(Z&&nu(d.x)&&nu(d.z)&&(d.k==='p'||d.k==='t')){ if(d.k==='p'){ Z.x=d.x; Z.z=d.z; } orden(Z,d.k,d.x,d.z); } }; }
  { const _n=window.netExt; window.netExt=function(d){ if(!d||(d.k!=='artQ'&&d.k!=='artT')) return _n&&_n(d); if(!net.guest) return; const tm=(d.team?1:0)^net.swap;
      if(d.k==='artQ'){ if(!nu(d.x)||!nu(d.z)) return; const p=V(d.x,heightAt(d.x,d.z),d.z), n=String(d.name||'').slice(0,24); markZone(p,13,0xffb43c,now+DUR+8); feed(T(`${n} pidió artillería`,`${n} called artillery`),tm===0?'var(--amber)':'var(--enemy)'); if(d.me) abre(p,null); return; }
      if(!Array.isArray(d.l)) return; const L=d.l.slice(0,16).filter(q=>Array.isArray(q)&&q.length===3&&q.every(nu)); if(!L.length) return; tiros(L,{team:tm,name:'',pos:V(0,0,0),crew:{}},d.g?1:0); if(d.me&&S&&Array.isArray(d.o)) sale(L,!!d.p,+d.o[0]||0,+d.o[1]||0); }; }
  Object.defineProperty(A,'S',{get:()=>S});
})();
