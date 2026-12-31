/* ---------- Cámara de muerte en el mundo (como War Thunder; 19/12/2026, pedido de Sebastián con el video "Complicado pero MORTAL") ----------
   Cuando te destruyen: primero la cámara gira alrededor de tu tanque destruido, después se pone detrás de él mirando hacia quien te mató
   y vuela hasta encuadrarlo. El que te mató queda resaltado en rojo, con un cartel encima (nombre, vehículo y distancia).
   Sirve para todas las muertes, en todos los mapas y con todos los vehículos: cañón, infantería, fuego, munición, hundido.
   Si no hay quién (artillería sin dueño, nuke, A-10, invitados online sin dato), solo gira alrededor del tanque.
   El recuadro de rayos X de hitcam.js (HC.kill) sigue saliendo, ahora abajo a la derecha para no tapar la vista.
   Espacio, Enter o clic lo saltean (va directo al despliegue). `killcamVer()` en la consola lo prueba con el tanque enemigo más cercano. */
const KC={on:false,t:0,dur:0,wreck:null,by:null,k:new THREE.Vector3(),a0:0,from:new THREE.Vector3(),look:new THREE.Vector3(),dist:0};
const kcTag=document.createElement('div'); kcTag.id='kcTag'; kcTag.innerHTML='<b></b><span></span><i></i>'; document.body.appendChild(kcTag);
const kcSkip=document.createElement('div'); kcSkip.id='kcSkip'; document.body.appendChild(kcSkip);
const kcEase=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function kcPos(B){ return B&&(B.pos||(B.g&&B.g.position))||null; }
function kcName(B){ if(!B) return ''; return B.inf?(B.name||(window.LANG==='en'?'Infantry':'Infantería')):(B.name||''); }
function kcLabel(B){ if(!B) return ''; if(B.inf) return window.LANG==='en'?'Infantry':(B.at?'Antitanque':'Infantería'); return B.T&&B.T.label||''; }
function killcamStart(t,by){
  if(!t||!t.isPlayer||!t.pos) return;
  if(!by&&KC.net&&KC.net.id===t.id&&performance.now()-KC.net.at<5000) by=kcNetBy(KC.net);   // invitado: quién fue lo avisa el anfitrión
  KC.net=null;
  // si no vino el que disparó, el último que te pegó en los últimos 15 s (fuego, munición que explota, hundido)
  let B=by; if(!B&&t.lastBy&&t.lastBy.team!==t.team&&now-(t.lastHitT||0)<15) B=t.lastBy;
  if(!B&&typeof HCK!=='undefined'&&HCK.hit&&HCK.hit.hit.object.userData.tank===t&&now-HCK.hit.at<15) B=HCK.hit.by;
  if(B&&(B===t||B.team===t.team||!kcPos(B))) B=null;
  if(B){ const p=kcPos(B), lim=typeof W!=='undefined'&&W.bx?Math.max(W.bx,W.bz)*2.5:3000; if(Math.hypot(p.x-t.pos.x,p.z-t.pos.z)>lim) B=null; }   // fuera del mapa: no se vuela
  KC.on=true; KC.t=0; KC.lift=0; KC.up=0; KC.chk=0; KC.pull=1; KC.wreck=t; KC.by=B; KC.dur=B?7.2:4.2; KC.done=false;
  KC.a0=(typeof camYaw==='number'?camYaw:0)+Math.PI;   // arranca de donde estaba mirando la cámara
  KC.cut=typeof scoped!=='undefined'&&scoped; KC.c0=camera.position.clone(); KC.l0=camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(12).add(KC.c0); KC.f0=camera.fov;   // desde la vista de afuera la cámara se desliza; desde la mira, corta
  if(typeof scoped!=='undefined'){ scoped=false; scopeOn=false; rightDown=false; mouseDown=false; }
  playerDeadT=Math.max(playerDeadT||0,KC.dur+.2);
  document.body.classList.add('killcam');
  kcSkip.textContent=window.LANG==='en'?'Space / click: skip':'Espacio o clic: saltear';
}
function killcamStop(){ if(!KC.on) return; KC.on=false; KC.by=null; KC.wreck=null; kcTag.style.display='none'; document.body.classList.remove('killcam');
  if(typeof HC!=='undefined'&&HC.kill) hcOff(); }   // el recuadro del tiro se va con la cámara: tapaba el mapa del despliegue
// una casa entre a y b: a qué distancia de a (0 = libre). Se tira desde el tanque hacia la cámara, así también se nota si la cámara quedó adentro de una casa
function kcWall(a,b){ if(typeof houseMeshes==='undefined') return 0; const d=b.clone().sub(a), L=d.length(); if(L<1) return 0; ray.set(a,d.multiplyScalar(1/L)); ray.far=L; const h=ray.intersectObjects(houseMeshes,false); ray.far=Infinity; return h.length?Math.max(.1,h[0].distance):0; }
function killcamCam(dt){
  const t=KC.wreck; KC.t+=dt; const T=KC.t, L=t.T&&t.T.m&&t.T.m.L||6;
  const Wc=t.pos.clone(); Wc.y+=(t.topH||2)*.6;
  const r=Math.max(9,L*1.9), hUp=4.2;
  // fase 1: giro lento alrededor del tanque destruido
  const a=KC.a0+T*.38, orb=new THREE.Vector3(Wc.x+Math.sin(a)*r, Wc.y+hUp, Wc.z+Math.cos(a)*r);
  // con una casa pegada, el giro se cierra y sube en lugar de meterse adentro
  if(T<3.1){ const h=kcWall(Wc,orb), want=h?clamp((h-.8)/orb.distanceTo(Wc),.12,1):1; KC.pull+=(want-KC.pull)*Math.min(1,dt*(want<KC.pull?14:2)); }
  orb.x=Wc.x+(orb.x-Wc.x)*KC.pull; orb.z=Wc.z+(orb.z-Wc.z)*KC.pull; orb.y+=(1-KC.pull)*7;
  let cp=orb, look=Wc.clone(), B=KC.by, kp=kcPos(B);
  if(B&&kp){
    KC.k.copy(kp); KC.k.y+=B.inf?1.2:((B.topH||2)*.6);
    const K=KC.k, d=new THREE.Vector3(K.x-Wc.x,0,K.z-Wc.z), dist=d.length(); KC.dist=dist; if(dist>.1) d.multiplyScalar(1/dist); else d.set(0,0,1);
    const behind=Wc.clone().addScaledVector(d,-r*.85); behind.y=Wc.y+hUp+1.5;   // detrás de tu tanque, mirando al que te mató
    const LB=B.inf?2:(B.T&&B.T.m&&B.T.m.L||6), near=Math.min(dist*.55,14+LB*2.2);
    const fin=K.clone().addScaledVector(d,-near); fin.y=K.y+Math.max(3.5,near*.28);
    if(T>2.2&&typeof bannerT!=='undefined'&&bannerT>0){ bannerT=0; $('banner').style.opacity=0; }   // el aviso de "Vehículo destruido" se encimaba con el cartel
    if(T<2.2){ cp=orb; look=Wc.clone(); KC.from.copy(orb); }
    else if(T<3.1){ const u=kcEase((T-2.2)/.9); cp=KC.from.clone().lerp(behind,u); look=Wc.clone().lerp(K,u); }
    else { const u=kcEase((T-3.1)/2.4); cp=behind.clone().lerp(fin,u); cp.y+=Math.sin(u*Math.PI)*Math.min(40,dist*.12); look=K.clone(); }   // vuela en arco hasta el que te mató
    // resaltado del que te mató (el bucle de tanques pone el emisivo cada cuadro: esto va después)
    if(!B.inf&&B.mat&&T>2.2){ const k=.35+.25*Math.sin(now*7); B.mat.emissive.setRGB(k,k*.12,k*.08); if(B.mud) B.mud.emissive.copy(B.mat.emissive); }
  }
  // la cámara no se mete en el suelo ni en las casas
  // si una casa tapa al que te mató, la cámara sube. Baja solo si más abajo también se ve: antes subía y bajaba sin parar y temblaba
  if(B&&kp&&T>2.2){ KC.chk-=dt; if(KC.chk<=0){ KC.chk=.15; const at=u=>kcWall(KC.k,new THREE.Vector3(cp.x,cp.y+u,cp.z)); if(at(KC.up)) KC.up=Math.min(60,KC.up+7); else if(KC.up>0&&!at(KC.up-7)) KC.up-=7; }
    KC.lift+=(KC.up-KC.lift)*Math.min(1,dt*4); }
  cp.y+=KC.lift;
  const gy=typeof hAtY==='function'?hAtY(cp.x,cp.z,cp.y):heightAt(cp.x,cp.z); if(cp.y<gy+2) cp.y=gy+2;
  { const u=KC.cut?1:kcEase(T/.7); if(u<1){ cp.lerpVectors(KC.c0,cp,u); look.lerpVectors(KC.l0,look,u); } camera.fov=KC.f0+(52-KC.f0)*u; }
  camera.position.copy(cp); camera.lookAt(look); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);   // sin esto `project` usa la matriz del cuadro anterior y el cartel queda corrido
  // cartel sobre el que te mató
  if(B&&kp&&T>2.6){ const p=KC.k.clone(); p.y+=B.inf?.9:1.3; p.project(camera);
    if(p.z<1&&Math.abs(p.x)<1.1&&Math.abs(p.y)<1.1){ kcTag.style.display='block'; kcTag.style.left=((p.x+1)/2*innerWidth)+'px'; kcTag.style.top=((1-p.y)/2*innerHeight)+'px';
      kcTag.querySelector('b').textContent=(window.LANG==='en'?'Destroyed by ':'Te destruyó ')+kcName(B);
      { const lb=kcLabel(B); kcTag.querySelector('span').textContent=lb&&!kcName(B).includes(lb)?lb:''; } kcTag.querySelector('i').textContent=Math.round(KC.dist)+' m'; }
    else kcTag.style.display='none'; }
  else kcTag.style.display='none';
  if(T>=KC.dur){ killcamStop(); playerDeadT=Math.min(playerDeadT,.05); }
}
// enganches
{ const _ds=destroy; destroy=function(t,by){ const mine=!!(t&&t.isPlayer&&!t.dead); const r=_ds.apply(this,arguments);
    if(mine&&t.dead&&state==='play'&&!tut?.range) try{ killcamStart(t,by); }catch(e){ console.warn('cámara de muerte',e); } return r; }; }
{ const _nk=netKill; netKill=function(t){ const mine=t===player&&!t.dead; const r=_nk.apply(this,arguments);
    if(mine&&state==='play') try{ killcamStart(t,null); }catch(e){ console.warn('cámara de muerte',e); } return r; }; }
{ const _up=updatePlayer; updatePlayer=function(dt){ _up.apply(this,arguments);
    if(KC.on){ const ps=state==='paused'||state==='lesson'; if((state!=='play'&&!ps)||!player||player!==KC.wreck||!player.dead) killcamStop(); else killcamCam(ps?0:dt); } }; }   // con el menú o un cartel abierto queda quieta y después sigue
{ const _cb=clearBattle; clearBattle=function(){ killcamStop(); return _cb.apply(this,arguments); }; }
{ const _od=openDeploy; openDeploy=function(){ killcamStop(); return _od.apply(this,arguments); }; }
// en línea (31/12/2026): el invitado no sabía quién lo había destruido y la cámara solo giraba. El anfitrión se lo avisa
{ const _ds=destroy; destroy=function(t,by){ const was=t&&t.dead, r=_ds.apply(this,arguments);
    try{ if(net.host&&t&&!was&&t.dead&&t.crew&&t.crew.peer){ let B=by||(t.lastBy&&now-(t.lastHitT||0)<15?t.lastBy:null); const p=kcPos(B), c=net.conns.find(q=>q.peer===t.crew.peer&&q.open);
      if(c&&B&&p&&B!==t&&B.team!==t.team) c.send({t:'x',k:'kc',id:t.id,b:B.id,inf:B.inf?1:0,at:B.at?1:0,n:B.name,l:B.T&&B.T.label,p:[p.x,p.y,p.z]}); } }catch(e){ console.warn('cámara de muerte',e); } return r; }; }
function kcNetBy(d){ const B=d.inf?netInf.get(d.b):netTanks.get(d.b); if(B&&kcPos(B)) return d.inf?{inf:true,at:d.inf&&d.arm,name:d.n,team:-9,get pos(){ return B.pos; }}:B;
  const p=(d.p||[]).map(Number); return p.length===3&&p.every(isFinite)?{inf:!!d.inf,at:d.arm,name:d.n,team:-9,pos:new THREE.Vector3(...p),T:{label:d.l}}:null; }
{ const _n=window.netExt; window.netExt=function(d){ if(!d||d.k!=='kc') return _n&&_n(d); if(!net.guest) return;
    KC.net={id:d.id,b:d.b,inf:!!d.inf,arm:!!d.at,n:String(d.n||'').slice(0,24),l:String(d.l||'').slice(0,40),p:Array.isArray(d.p)?d.p:[],at:performance.now()};
    if(KC.on&&!KC.by&&KC.wreck&&KC.wreck.id===d.id&&KC.t<2){ KC.by=kcNetBy(KC.net); KC.net=null; if(KC.by){ KC.dur=7.2; playerDeadT=Math.max(playerDeadT,KC.dur-KC.t+.2); } } }; }
// saltear
function kcSkipNow(e){ if(!KC.on||state!=='play') return; KC.t=KC.dur; playerDeadT=0; killcamStop(); if(e){ e.preventDefault(); e.stopPropagation(); } }
// morir con Espacio (ametralladora) o el botón de tiro apretado la cortaba: no vale la tecla repetida y el clic recién a los 1,5 s
addEventListener('keydown',e=>{ if(KC.on&&KC.t>.8&&!e.repeat&&(e.code==='Space'||e.code==='Enter')) kcSkipNow(e); },true);
addEventListener('mousedown',e=>{ if(KC.on&&KC.t>1.5&&e.button===0) kcSkipNow(e); },true);
addEventListener('touchstart',e=>{ if(KC.on&&KC.t>1.5) kcSkipNow(); },{capture:true,passive:true});
// prueba en la consola: te destruye el enemigo vivo más cercano
window.killcamVer=function(){ if(!player||player.dead) return 'Sin tanque vivo'; let B=null,bd=1e9;
  for(const o of tanks) if(!o.dead&&o.team!==player.team&&!o.T.static&&o.root&&o.root.visible){ const d=o.pos.distanceTo(player.pos); if(d<bd){ bd=d; B=o; } }
  player.immuneT=0; player.crewM.forEach(m=>{ m.alive=false; m.hp=0; }); destroy(player,B,false); return B?`${B.name} (${B.T.label}) a ${Math.round(bd)} m`:'sin enemigos'; };
window.KILLCAM=KC;
// 28/12/2026: si la batalla terminaba en medio de la cámara de destrucción, el cartel "Espacio o clic: saltear" quedaba en el menú
{ const _cb=clearBattle; clearBattle=function(){ killcamStop(); return _cb.apply(this,arguments); }; const _m=mainMenu; mainMenu=function(){ killcamStop(); return _m.apply(this,arguments); }; const _s=summary; summary=function(){ killcamStop(); return _s.apply(this,arguments); }; }
