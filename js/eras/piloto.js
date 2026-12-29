/* ---------- Cazas pilotados (30/12/2026, idea de Sebastián: "que el jugador tenga que pilotar", solo a mano, y que jueguen los antiaéreos) ----------
   Cuando un JUGADOR pide cazas (los bots siguen con el automático de cazas.js) el avión no llega solo: a los pocos segundos toma el mando hasta 32 s.
   Mouse = adónde va la trompa (como War Thunder: el avión la persigue) · clic o Fuego = cañones · clic derecho, Espacio o el botón de ametralladora = cohetes de a dos
   · W/S = más o menos motor · Esc = soltar el mando (el avión se va). El tanque queda quieto y le pueden pegar.
   Los antiaéreos (refuerzos.js) le tiran con adelanto: el proyectil tarda lo que tarda y pega solo si el avión sigue por ahí (aa), así que se esquiva virando.
   Si se estrella contra el suelo o una casa, o lo derriban, se pierde. Si el jugador muere antes de que llegue, se le devuelven los puntos.
   Online: cada uno vuela en su PC y manda posición y gatillo ('pil'); el anfitrión hace el daño y avisa a los demás ('x', k: pilQ pedido, pilN aparece, pilP posición,
   pilA tiro del antiaéreo, pilD derribado, pilE se va). P.pil = {id, own, net, f, am, rk, rt} en el avión de `planes`. PILOTO.probar() en la consola. */
(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), EN=()=>window.LANG==='en', T=(a,b)=>EN()?b:a, cl=(v,a,b)=>Math.max(a,Math.min(b,v)), wr=a=>((a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
  const DUR=32, AMMO=200, RKT=8, VEL=100, C0=[];                                    // 200 tiros = 9 s de gatillo
  const PI=window.PILOTO={on:false,P:null}; let S=null, seq=1; const AAQ=[], K={};
  const dirOf=(y,p)=>V(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p));
  const byId=id=>planes.find(P=>P.pil&&P.pil.id===id);

  // ---- pedido ----
  const manual=by=>!!by&&!net.guest&&!!by.crew&&(by.isPlayer||!!by.net&&!!by.crew.peer||!!by._pilP);
  { const _c=callAirstrike; callAirstrike=function(by,point){ const m=manual(by)&&airInfo(by).caza; if(by) by._man=m; const ok=_c.apply(this,arguments); if(by&&m&&ok){ by._airCine=0;
      try{ const M=marks[marks.length-1]; if(M) M.until=now+AIR_DELAY+DUR; }catch(e){} if(by.isPlayer||by._pilP) aviso(); } else if(by) by._man=false; return ok; }; }
  const aviso=()=>banner(T('Cazas en camino','Fighters on the way'),T('En unos segundos tomás el mando de uno: dejá el tanque a cubierto','You take the controls in a few seconds: leave the tank in cover'),3.5);
  { const _s=supNet; supNet=function(k,by,p){ if(k==='caza'&&by&&by._man){ if(net.host&&p) for(const c of net.conns) if(c.ready&&c.open) c.send({t:'x',k:'pilQ',x:p.x,z:p.z,team:by.team,name:by.name,me:by.crew&&c.peer===by.crew.peer?1:0}); return; } return _s.apply(this,arguments); }; }
  // el avión sale: queda en manos del que lo pidió
  { const _a=airPass; airPass=function(by,point,dir){ if(!by||!by._man) return _a.apply(this,arguments); by._man=false;
      const c=by.crew, solo=by.isPlayer||by._pilP, vivo=solo?player&&!player.dead&&(state==='play'||state==='paused')&&!PI.on:!by.dead&&net.conns.some(q=>q.peer===c.peer&&q.open);
      if(!vivo){ const A=airInfo(by); c.sp+=A.cost; c[A.f]=0; if(solo) hitMsg(T('Los cazas se volvieron: te devolvieron los puntos','The fighters turned back: points refunded'),'var(--paper)'); return; }
      const P=nuevo(by,point,dir); if(!P) return; P.hp=90; const s=P.pil, p=P.g.position; s.net=!solo;
      if(net.host) for(const q of net.conns) if(q.ready&&q.open) q.send({t:'x',k:'pilN',id:s.id,team:by.team,name:by.name,nat:c.nation,x:point.x,z:point.z,p:[p.x,p.y,p.z],d:[P.dir.x,P.dir.y,P.dir.z],me:!solo&&q.peer===c.peer?1:0});
      if(solo) toma(P,point); }; 
    function nuevo(by,point,dir,id,pos){ const n=planes.length; by._ak='caza'; by._airCine=0; _a(by,point,dir); if(planes.length<=n) return null; const P=planes[planes.length-1], p=P.g.position;
      const b=(W.bx||700)+250, bz=(W.bz||700)+250; if(pos) p.set(...pos); else { p.copy(point).addScaledVector(dir,-820); p.x=cl(p.x,-b,b); p.z=cl(p.z,-bz,bz); let g=-1e9; const u=V(point.x-p.x,0,point.z-p.z), L=u.length()||1; u.multiplyScalar(1/L); for(let s=0;s<Math.min(L,600);s+=30) g=Math.max(g,heightAt(p.x+u.x*s,p.z+u.z*s)); p.y=g+130; P.dir.copy(u); }
      P.v=VEL; P.life=DUR+6; P.pil={id:id||seq++,f:false,am:AMMO,rk:0,rt:0,cd:0,gt:0,gn:0,tp:p.clone(),td:P.dir.clone(),seen:now,roll:0,yaw:Math.atan2(P.dir.x,P.dir.z)}; P.caza.g37=CAZAS.g37(P); P.caza.n=0; return P; }
    PI.nuevo=nuevo; }

  // ---- tomar y soltar el mando ----
  function toma(P,point){ const s=P.pil, d=P.dir; s.own=true; if(artyPick) artyMap(false);
    S={P,t:0,yaw:Math.atan2(d.x,d.z),pit:0,ay:Math.atan2(d.x,d.z),ap:-.04,wy:0,wp:0,cy:camYaw,cp:camPitch,ly:camYaw,rd:rightDown,sc:scopeOn,mg:false,point:point.clone(),tn:player,far:camera.far,out:0,msg:'',sh:0,flak:0,st:0,gs:0};
    PI.on=true; PI.P=P; scopeOn=false; scoped=false; mouseDown=false; camPitch=0; for(const k in K) K[k]=false; document.body.classList.add('pil');
    if(P.snd){ const L=P.snd; P.snd={set:q=>L.set(camera.position.clone().add(q.clone().sub(camera.position).multiplyScalar(14))),stop:()=>L.stop()}; }   // desde adentro no tapa todo lo demás
    if(!document.pointerLockElement&&!freeAim&&state==='play') try{ lock(); }catch(e){} }
  function suelta(){ if(!PI.on) return; const P=S.P; PI.on=false; PI.P=null; document.body.classList.remove('pil'); camera.far=S.far; camera.fov=60; camera.updateProjectionMatrix(); camYaw=S.cy; camPitch=S.cp; mouseDown=false; rightDown=S.rd; scopeOn=false; hx.clearRect(0,0,hc.width,hc.height);
    if(P.pil&&!P.down&&planes.includes(P)){ if(net.guest) hostSend({t:'pil',id:P.pil.id,e:1}); else avisa({k:'pilE',id:P.pil.id}); seVa(P); } S=null; }
  function seVa(P){ if(!P.pil) return; P.pil=null; P.v=105; P.life=8; P.caza.tg=[]; P.caza.ph=2; P.caza.roll=0; P.caza.yaw=Math.atan2(P.dir.x,P.dir.z); }
  const avisa=(m,ex)=>{ if(net.host) netAll(Object.assign({t:'x'},m),ex); };
  function cae(P,choque){ if(P.down) return; if(net.guest){ if(P.pil&&!P.pil.dn){ P.pil.dn=1; hostSend({t:'pil',id:P.pil.id,dn:1}); } return; }
    P.hp=0; P.down=true; P.vy=0; P.killer=null; if(choque) feed(EN()?`${P.by.name} crashed the plane`:`${P.by.name} estrelló el avión`,P.by.team===0?'var(--enemy)':'var(--ally)'); }

  // ---- dónde pega un tiro: suelo, casa, tanque o avión enemigo ----
  function pega(P,o,d,max){ const c=[]; let end=max, hit=null; const ex=o.x+d.x*max, ez=o.z+d.z*max, x0=Math.min(o.x,ex)-2, x1=Math.max(o.x,ex)+2, z0=Math.min(o.z,ez)-2, z1=Math.max(o.z,ez)+2;
    const ry=new THREE.Ray(o,d), q=V(0,0,0); let s=0; for(;s<max;s+=6){ if(o.y+d.y*s<heightAt(o.x+d.x*s,o.z+d.z*s)) break; } if(s<max){ for(let i=0;i<6;i++){ s-=1; if(o.y+d.y*s>=heightAt(o.x+d.x*s,o.z+d.z*s)) break; } end=s; hit={k:'suelo'}; }
    for(const B of buildings){ if(!(B.hp>0)||!B.box||B.box.max.x<x0||B.box.min.x>x1||B.box.max.z<z0||B.box.min.z>z1) continue; if(ry.intersectBox(B.box,q)){ const L=q.distanceTo(o); if(L<end&&L>1){ end=L; hit={k:'casa',b:B}; } } }
    const tm=P.by.team; for(const t of tanks){ if(t.dead||t.team===tm) continue; const c0=t.pos.clone(); c0.y+=1.2; const L=c0.sub(o).dot(d); if(L<5||L>end+4) continue; if(c0.copy(o).addScaledVector(d,L).distanceTo(V(t.pos.x,t.pos.y+1.2,t.pos.z))<2.6){ end=Math.min(end,L); hit={k:'tanque',t}; } }
    const av=[...planes,...(typeof transports!=='undefined'?transports:[])]; for(const A of av){ if(A===P||A.down||A._hold||!A.g||(A.team??(A.by&&A.by.team))===tm) continue; const L=A.g.position.clone().sub(o).dot(d); if(L<5||L>end) continue; if(q.copy(o).addScaledVector(d,L).distanceTo(A.g.position)<5.5){ end=L; hit={k:'avion',a:A}; } }
    return hit?Object.assign(hit,{p:o.clone().addScaledVector(d,end),L:end}):null; }

  // ---- armas (en todas las PCs; el daño solo en el anfitrión) ----
  function armas(P,dt){ const s=P.pil, C=P.caza, p=P.g.position, d=P.dir, sd=V(-d.z,0,d.x).normalize();
    if(s.f&&s.am>0){ s.gt-=dt; s.sn=(s.sn||0)-dt; if(s.sn<=0){ s.sn=.4; try{ gau8Sound(p.clone(),.42); }catch(e){} }
      let k=0; while(s.gt<=0&&k++<6&&s.am>0){ s.gt+=.045; s.am--; s.gn++; s.gs=-(s.gs||1); const o=p.clone().addScaledVector(d,5).addScaledVector(sd,s.gs*1.9), dd=d.clone().add(V(rand(-1,1),rand(-1,1),rand(-1,1)).multiplyScalar(.0055)).normalize(), H=pega(P,p.clone().addScaledVector(d,5),dd,900);
        const h=H?H.p:o.clone().addScaledVector(dd,900); tracer(o,h,0xffd080); if(!H) continue; if(s.gn%2) a10Crack(h);
        if(H.k==='avion'){ debris(h,2,sparkMat,3,.4); if(!net.guest) wplaneHit(H.a,5,P.by,h); continue; }
        if(H.k==='suelo'){ puff(h,W.dust||0xb6a27f,rand(1.2,2.2),rand(.5,.9),1.2,.55); if(s.gn%3===0) debris(h,2,dirtMat,4,.5); } else debris(h,3,sparkMat,3,.4);
        if(!net.guest&&s.gn%2===0){ infBlast(h,2.4,P.by); if(H.t&&!(H.t.immuneT>0)&&H.t.T.armor.hull.top<=25) damage(H.t,4,P.by,false); if(H.b&&H.b.hp>0) damageBuilding(H.b,3); } } } else s.gt=Math.max(0,s.gt-dt);
    s.cd-=dt; if(s.rt>s.rk&&s.cd<=0){ const H=pega(P,p.clone(),d.clone().normalize(),1400), q=H?H.p:p.clone().addScaledVector(d,900); s.cd=.09; s.rk++; C.n=s.rk; CAZAS.launch(P,C,q); } }

  // ---- vuelo ----
  const adentro=(p,b)=>{ if(p.x<b.min.x-1||p.x>b.max.x+1||p.z<b.min.z-1||p.z>b.max.z+1) return false; const o=b.ob; if(!o) return true; const x=p.x-o.cx, z=p.z-o.cz; return Math.abs(x*o.c-z*o.s)<o.hw+1&&Math.abs(x*o.s+z*o.c)<o.hd+1; };
  function step(P,dt){ const s=P.pil, p=P.g.position;
    if(s.own) vuela(P,dt); else { s.tp.addScaledVector(s.td,P.v*dt); p.addScaledVector(P.dir,P.v*dt); p.lerp(s.tp,Math.min(1,dt*6)); P.dir.lerp(s.td,Math.min(1,dt*8)).normalize(); if(!net.guest&&now-s.seen>4){ avisa({k:'pilE',id:s.id}); seVa(P); return; } }
    const y=Math.atan2(P.dir.x,P.dir.z), yr=wr(y-s.yaw)/Math.max(dt,1e-3); s.yaw=y; s.roll+=(cl(-yr*1.5,-1.25,1.25)-s.roll)*Math.min(1,dt*3.5); P.g.rotation.order='YXZ'; P.g.rotation.set(-Math.asin(cl(P.dir.y,-1,1)),y,s.roll);
    armas(P,dt); if(P.pil&&(s.own||net.host)){ s.nt=(s.nt||0)-dt; if(s.nt<=0&&net.on){ s.nt=.08; const m={id:s.id,p:[+p.x.toFixed(1),+p.y.toFixed(1),+p.z.toFixed(1)],d:[+P.dir.x.toFixed(3),+P.dir.y.toFixed(3),+P.dir.z.toFixed(3)],v:P.v|0,f:s.f?1:0,r:s.rt};
        if(net.guest) hostSend(Object.assign({t:'pil'},m)); else avisa(Object.assign({k:'pilP',h:P.hp|0},m)); } } }
  function vuela(P,dt){ const s=P.pil, p=P.g.position, D=wr(camYaw-S.ly), up=camPitch; S.ly=camYaw=S.cy; camPitch=0; if(s.dn) return;
    S.ay=wr(S.ay+D); S.ap=cl(S.ap+up,-1.15,.85); S.ay=wr(S.yaw+cl(wr(S.ay-S.yaw),-1.3,1.3)); const alt=p.y-heightAt(p.x,p.z); if(alt>420) S.ap=Math.min(S.ap,0);
    const gas=K.w?1:K.s?-1:0, vt=VEL+gas*(gas>0?30:28)-P.dir.y*25; P.v+=cl(vt-P.v,-22*dt,22*dt);
    const R=.95*Math.pow(VEL/P.v,.6); S.wy+=(cl(wr(S.ay-S.yaw)*2.6,-R,R)-S.wy)*Math.min(1,dt*5); S.wp+=(cl((S.ap-S.pit)*2.8,-.8,.8)-S.wp)*Math.min(1,dt*5);
    S.yaw=wr(S.yaw+S.wy*dt); S.pit=cl(S.pit+S.wp*dt,-1.2,.9); P.dir.copy(dirOf(S.yaw,S.pit)); p.addScaledVector(P.dir,P.v*dt);
    s.f=S.fire&&s.am>0;
    // peligro de estrellarse, límites del mapa y choques
    const t1=1.5*P.v; S.lev=false; for(const k of [.5,1]){ if(p.y+P.dir.y*t1*k<heightAt(p.x+P.dir.x*t1*k,p.z+P.dir.z*t1*k)+7) S.lev=true; }
    const fx=Math.max(0,Math.abs(p.x)-(W.bx||700),Math.abs(p.z)-(W.bz||700)); S.lejos=S.t>9&&fx>260; S.out=S.lejos?S.out+dt:0;
    if(alt<2.2) return cae(P,true); for(const B of buildings) if(B.hp>0&&B.box&&p.y<B.box.max.y+.6&&adentro(p,B.box)){ if(!net.guest) damageBuilding(B,220); return cae(P,true); } }
  PI.step=step;

  // ---- antiaéreos: el proyectil llega después; pega si el avión está ahí ----
  PI.aa=(P,o,end,t,dmg,by)=>{ AAQ.push({P,end:end.clone(),t:now+t,dmg,by}); if(P.pil&&P.pil.own) S.flak=now; if(net.host&&P.pil&&!P.pil.own){ const c=net.conns.find(q=>P.by.crew&&q.peer===P.by.crew.peer), r=v=>[v.x|0,v.y|0,v.z|0]; if(c&&c.open) c.send({t:'x',k:'pilA',o:r(o),e:r(end),g:dmg>15?1:0}); } };
  function aaTick(){ for(let i=AAQ.length-1;i>=0;i--){ const q=AAQ[i]; if(now<q.t) continue; AAQ.splice(i,1); const P=q.P; if(P.down||!planes.includes(P)) continue; const L=P.g.position.distanceTo(q.end); if(L<(q.dmg>15?8.5:6)) wplaneHit(P,q.dmg*(q.dmg>15?.8:1),q.by,Math.random()<.6?P.g.position.clone().add(V(rand(-5,5),0,rand(-4,4))):null); if(P.pil&&P.pil.own&&S&&L<22) S.sh=Math.max(S.sh,.5*(1-L/22)); } }

  // ---- cuadro: mando, cámara y tablero ----
  { const _u=updatePlayer; updatePlayer=function(dt){ if(!PI.on) return _u.apply(this,arguments);
      const md=mouseDown, rd=rightDown, kk={}, cy=camYaw, cp=camPitch; for(const k in keys){ kk[k]=keys[k]; keys[k]=false; } mouseDown=false; rightDown=false; const ax=window.T&&window.T.ax; camYaw=S.cy; camPitch=S.cp;
      try{ _u.apply(this,arguments); }finally{ for(const k in kk) keys[k]=kk[k]; mouseDown=md; rightDown=rd; camYaw=cy; camPitch=cp; }
      const b=binds; K.w=!!(kk[b.fwd]||kk.ArrowUp); K.s=!!(kk[b.back]||kk.ArrowDown); S.fire=md; const mg=!!(kk[b.mg]||kk.Space), s=S.P.pil;
      if(s&&((mg&&!S.mg)||rd!==S.r1)&&S.r1!==undefined&&!S.P.down&&s.rt<RKT) s.rt=Math.min(RKT,s.rt+2); S.mg=mg; S.r1=rd;
      S.t+=dt; const P=S.P, p=P.g.position;
      if(player!==S.tn||!player||player.dead||state!=='play') return suelta();
      if(P.down||(s&&s.dn)){ if(!S.fin){ S.fin=now; S.cp0=(S.cam||P.g.position.clone().add(V(0,12,-25))).clone(); } if(now-S.fin>2.6) return suelta(); }
      else if(!P.pil||!planes.includes(P)||S.t>DUR||S.out>5) return suelta();
      const a=dirOf(S.ay,S.ap); S.sh=Math.max(0,S.sh-dt*1.2); if(s&&s.f&&s.am>0) S.sh=Math.max(S.sh,.12); if(P.hp<(S.hp??90)) S.sh=.8; S.hp=P.hp;
      if(S.fin){ camera.position.copy(S.cp0); camera.position.y=Math.max(camera.position.y,heightAt(S.cp0.x,S.cp0.z)+4); camera.lookAt(p); }
      else { const f=a.clone().lerp(P.dir,.35).normalize(), c=p.clone().addScaledVector(f,-17); c.y+=4.4; c.y=Math.max(c.y,heightAt(c.x,c.z)+2); const j=S.sh*.35; c.x+=rand(-j,j); c.y+=rand(-j,j); camera.position.copy(c); (S.cam||(S.cam=V(0,0,0))).copy(c); camera.lookAt(c.addScaledVector(a,400)); }
      camera.fov=62; camera.far=Math.max(S.far,2600); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }; }
  { const _ua=updateArty; updateArty=function(dt){ const r=_ua.apply(this,arguments); try{ aaTick(); if(net.host) for(const P of planes) if(P.pil&&P.down&&!P.pil.av){ P.pil.av=1; avisa({k:'pilD',id:P.pil.id}); } }catch(e){ if(!PI.err){ PI.err=e; console.warn('piloto',e&&e.stack||e); } } return r; }; }
  { const _f=frame; frame=function(){ if(PI.on&&state!=='play'&&state!=='paused'&&state!=='lesson') suelta(); return _f.apply(this,arguments); }; }
  { const _c=clearBattle; clearBattle=function(){ if(PI.on) suelta(); AAQ.length=0; return _c.apply(this,arguments); }; }

  // ---- teclas: solo las del avión; Esc suelta el mando ----
  let sk=0; const sal=()=>{ sk=performance.now(); suelta(); };
  { const _p=pauseOpen; pauseOpen=function(){ if(PI.on){ sal(); return; } if(performance.now()-sk<600) return; return _p.apply(this,arguments); }; }
  document.addEventListener('keydown',e=>{ if(!PI.on||state!=='play') return; if(e.code==='Escape'){ e.stopImmediatePropagation(); if(e.cancelable) e.preventDefault(); if(!e.repeat) sal(); return; }
    if([binds.fwd,binds.back,binds.mg,'ArrowUp','ArrowDown','Space'].includes(e.code)){ keys[e.code]=true; } e.stopImmediatePropagation(); if(e.cancelable&&e.code!=='F5'&&e.code!=='F11'&&e.code!=='F12') e.preventDefault(); },true);

  // ---- tablero ----
  const st=document.createElement('style'); st.textContent=`#pilH{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;display:none} body.pil #pilH{display:block} body.pil .hud,body.pil #ov,body.pil #ammobar,body.pil #scope,body.pil #hcBox,body.pil #weakMk,body.pil #radioBox{visibility:hidden!important}`; document.head.appendChild(st);
  const hc=document.createElement('canvas'), hx=hc.getContext('2d'); hc.id='pilH'; document.body.appendChild(hc);
  function tablero(){ const w=innerWidth, h=innerHeight, r=Math.min(2,devicePixelRatio||1); if(hc.width!==(w*r|0)||hc.height!==(h*r|0)){ hc.width=w*r|0; hc.height=h*r|0; } const g=hx; g.setTransform(r,0,0,r,0,0); g.clearRect(0,0,w,h); if(!S) return;
    const P=S.P, p=P.g.position, s=P.pil||{am:0,rt:RKT}, mv=typeof MOVIL!=='undefined'&&MOVIL, F=(n,b=700)=>{ g.font=`${b} ${n}px "Saira Condensed",TWIco,sans-serif`; }, tx=(t,x,y,c,al='center')=>{ g.textAlign=al; g.lineWidth=3; g.strokeStyle='rgba(0,0,0,.65)'; g.strokeText(t,x,y); g.fillStyle=c; g.fillText(t,x,y); };
    g.lineJoin='round'; const AM='#ffd24a', RJ='#ff6a4a', BL='#efe7d2';
    if(S.fin){ F(34,800); tx(P.killer?T('¡TE DERRIBARON!','SHOT DOWN!'):T('AVIÓN PERDIDO','PLANE LOST'),w/2,h*.3,RJ); return; }
    const puestos=[], libre=(x,y)=>{ if(puestos.some(q=>Math.abs(q[0]-x)<58&&Math.abs(q[1]-y)<16)) return false; puestos.push([x,y]); return true; };   // las distancias no se pisan
    { const c=project(p.clone().addScaledVector(P.dir,600)); if(c) puestos.push([c.x+30,c.y+16],[c.x,c.y]); }
    // enemigos: antiaéreos (rombo), el resto entre corchetes
    for(const t of tanks.slice().sort((a,b)=>(b.T.aa?1:0)-(a.T.aa?1:0))){ if(t.dead||t===player) continue; const d=t.pos.distanceTo(p), foe=t.team!==P.by.team; if(!foe||d>950) continue; const aa=t.T.aa; if(!aa&&!(t.spottedT>0||t.visP||d<520)) continue; const q=project(V(t.pos.x,t.pos.y+1.3,t.pos.z)); if(!q) continue; const z=cl(2600/d,7,26); g.strokeStyle=aa?AM:RJ; g.lineWidth=2;
      g.beginPath(); if(aa){ g.moveTo(q.x,q.y-z); g.lineTo(q.x+z,q.y); g.lineTo(q.x,q.y+z); g.lineTo(q.x-z,q.y); g.closePath(); } else for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ g.moveTo(q.x+a*z,q.y+b*z*.5); g.lineTo(q.x+a*z,q.y+b*z); g.lineTo(q.x+a*z*.5,q.y+b*z); } g.stroke(); F(13); if(libre(q.x,q.y-z-5)) tx((aa?'AA ':'')+Math.round(d)+' m',q.x,q.y-z-5,aa?AM:RJ); }
    { const q=project(V(S.point.x,heightAt(S.point.x,S.point.z)+3,S.point.z)), d=S.point.distanceTo(p); if(q&&d>120&&S.t<14){ g.fillStyle=BL; g.beginPath(); g.moveTo(q.x,q.y); g.lineTo(q.x-7,q.y-13); g.lineTo(q.x+7,q.y-13); g.fill(); F(15); tx(`${T('OBJETIVO','TARGET')} ${Math.round(d)} m`,q.x,q.y-19,BL); } }
    { const q=project(V(player.pos.x,player.pos.y+3,player.pos.z)); if(q){ F(13); tx(`${T('TU TANQUE','YOUR TANK')} ${Math.round(player.hp/player.T.hp*100)}%`,q.x,q.y,'#8fe07a'); } }
    // mira: círculo = adónde llevás la trompa; cruz = dónde pega ahora
    { const q=project(p.clone().addScaledVector(dirOf(S.ay,S.ap),500)); if(q){ g.strokeStyle='rgba(239,231,210,.9)'; g.lineWidth=2; g.beginPath(); g.arc(q.x,q.y,13,0,6.3); g.stroke(); }
      const H=pega(P,p.clone(),P.dir.clone().normalize(),900), c=project(H?H.p:p.clone().addScaledVector(P.dir,900)); if(c){ const on=H&&(H.k==='tanque'||H.k==='avion'), col=on?RJ:H&&H.L<480?AM:BL; g.strokeStyle='rgba(0,0,0,.6)'; for(const lw of [4,2]){ g.lineWidth=lw; if(lw===2) g.strokeStyle=col; g.beginPath(); for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ g.moveTo(c.x+a*5,c.y+b*5); g.lineTo(c.x+a*19,c.y+b*19); } g.stroke(); } if(H){ F(13); tx(Math.round(H.L)+' m',c.x+24,c.y+18,col,'left'); } } }
    // datos
    const y0=h-(mv?16:26), cx=w/2; F(mv?15:19); const L=Math.max(0,DUR-S.t); tx(`${Math.round(P.v*3.6)} km/h`,cx-215,y0,BL); tx(`${Math.max(0,Math.round(p.y-heightAt(p.x,p.z)))} m`,cx-125,y0,S.lev?RJ:BL); tx(`${T('Cañones','Cannons')} ${Math.round(s.am/AMMO*100)}%`,cx-15,y0,s.am?BL:RJ);
    for(let i=0;i<RKT;i++){ const x=cx+72+i*11, u=i<RKT-s.rt; g.fillStyle=u?AM:'rgba(239,231,210,.22)'; g.beginPath(); g.moveTo(x,y0-15); g.lineTo(x+3,y0-10); g.lineTo(x+3,y0+1); g.lineTo(x-3,y0+1); g.lineTo(x-3,y0-10); g.fill(); } tx(`${Math.ceil(L)} s`,cx+190,y0,L<6?RJ:BL);
    const hp=cl(P.hp/90,0,1); g.fillStyle='rgba(0,0,0,.5)'; g.fillRect(cx-90,y0-34,180,7); g.fillStyle=hp>.6?'#8fe07a':hp>.3?AM:RJ; g.fillRect(cx-89,y0-33,178*hp,5);
    if(S.t<7&&!mv){ F(17); tx(T('Mouse: rumbo · Clic: cañones · Clic derecho o Espacio: cohetes · W/S: motor · Esc: volver al tanque','Mouse: steer · Click: cannons · Right click or Space: rockets · W/S: throttle · Esc: back to the tank'),cx,h*.14,BL); } else if(S.t<7){ F(15); tx(T('Deslizá a la derecha: rumbo · Fuego: cañones · Ametralladora: cohetes','Swipe on the right: steer · Fire: cannons · Machine gun: rockets'),cx,h*.27,BL); }
    F(30,800); const pk=Math.sin(now*14)>-.3; if(S.lev&&pk) tx(T('¡LEVANTÁ!','PULL UP!'),cx,h*.36,RJ); else if(S.lejos) tx(T('Volvé al combate','Return to the battle'),cx,h*.3,AM); else if(now-S.flak<1.2){ F(20,800); tx(T('ANTIAÉREOS: ¡VIRÁ!','FLAK: BREAK!'),cx,h*(mv?.36:.24),AM); } }
  { const _d=drawOverlay; drawOverlay=function(){ const r=_d.apply(this,arguments); if(PI.on) try{ tablero(); }catch(e){ if(!PI.err){ PI.err=e; console.warn('piloto',e&&e.stack||e); } } return r; }; }

  // ---- red ----
  const nums=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(v=>typeof v==='number'&&isFinite(v));
  function pose(P,d){ const s=P.pil; if(nums(d.p,3)&&nums(d.d,3)){ const q=V(...d.p); if(!net.guest&&q.distanceTo(s.tp)>90) return; s.tp.copy(q); const u=V(...d.d); if(u.lengthSq()>.01) s.td.copy(u.normalize()); } P.v=cl(+d.v||VEL,60,150); s.f=!!d.f; s.rt=cl(d.r|0,s.rt,RKT); s.seen=now; }
  { const _h=hostData; hostData=function(conn,d){ if(!d||d.t!=='pil') return _h.apply(this,arguments); conn.lastT=performance.now(); const P=byId(d.id|0), c=conn.crew; if(!P||!P.pil.net||!c||!P.by.crew||P.by.crew!==c||P.down) return;
      if(d.dn) cae(P,true); else if(d.e){ avisa({k:'pilE',id:P.pil.id},conn.peer); seVa(P); } else pose(P,d); }; }
  { const _n=window.netExt; window.netExt=function(d){ if(!d||typeof d.k!=='string'||d.k.slice(0,3)!=='pil') return _n&&_n(d); if(!net.guest) return; const tm=(d.team?1:0)^net.swap;
      if(d.k==='pilQ'){ const p=V(+d.x||0,0,+d.z||0); p.y=heightAt(p.x,p.z); markZone(p,14,0xff8a2a,now+AIR_DELAY+DUR); const n=String(d.name||'').slice(0,24); feed(EN()?`${n} called in fighters`:`${n} pidió cazas`,tm===0?'var(--amber)':'var(--enemy)'); if(d.me) aviso(); return; }
      if(d.k==='pilN'){ if(!nums(d.p,3)||!nums(d.d,3)) return; const p=V(+d.x||0,0,+d.z||0), dir=V(...d.d).normalize(); p.y=heightAt(p.x,p.z); const by={team:tm,name:String(d.name||'').slice(0,24),pos:p.clone(),isPlayer:false,crew:{sp:0,nation:NATIONS[d.nat]?d.nat:undefined}}; const P=PI.nuevo(by,p,dir,d.id|0,d.p); if(!P) return; P.hp=90; if(d.me){ if(player&&!player.dead&&state==='play'&&!PI.on) toma(P,p); else { hostSend({t:'pil',id:P.pil.id,e:1}); seVa(P); } } return; }
      if(d.k==='pilA'){ if(!nums(d.o,3)||!nums(d.e,3)) return; const o=V(...d.o), e=V(...d.e); tracer(o,e,0xffd27a); if(d.g) puff(e,0x2a2622,rand(2.5,3.5),1.8,.3,.8); if(S){ S.flak=now; const L=S.P.g.position.distanceTo(e); if(L<22) S.sh=Math.max(S.sh,.5*(1-L/22)); } return; }
      const P=byId(d.id|0); if(!P) return; if(d.k==='pilP'){ P.hp=+d.h||0; if(!P.pil.own) pose(P,d); } else if(d.k==='pilD'){ P.hp=0; P.down=true; P.vy=0; P.killer=P.pil.dn?null:{team:1-P.by.team}; } else if(d.k==='pilE'&&!P.pil.own) seVa(P); }; }

  // en la consola: PILOTO.probar() pide unos cazas gratis sobre el enemigo más cercano
  PI.probar=()=>{ if(!player||player.dead||net.guest) return; const e=tanks.filter(t=>!t.dead&&t.team!==player.team).sort((a,b)=>a.pos.distanceTo(player.pos)-b.pos.distanceTo(player.pos))[0], p=(e?e.pos:player.pos.clone().add(V(0,0,200))).clone(), dir=p.clone().sub(player.pos).setY(0).normalize(); player._man=1; airPass(player,p,dir); return PI.on; };
  Object.defineProperty(PI,'S',{get:()=>S});
})();
