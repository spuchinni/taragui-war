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
  // si no vino el que disparó, el último que te pegó en los últimos 15 s (fuego, munición que explota, hundido)
  let B=by; if(!B&&t.lastBy&&t.lastBy.team!==t.team&&now-(t.lastHitT||0)<15) B=t.lastBy;
  if(!B&&typeof HCK!=='undefined'&&HCK.hit&&now-HCK.hit.at<15) B=HCK.hit.by;
  if(B&&(B===t||B.team===t.team||!kcPos(B))) B=null;
  if(B){ const p=kcPos(B), lim=typeof W!=='undefined'&&W.bx?Math.max(W.bx,W.bz)*2.5:3000; if(Math.hypot(p.x-t.pos.x,p.z-t.pos.z)>lim) B=null; }   // fuera del mapa: no se vuela
  KC.on=true; KC.t=0; KC.lift=0; KC.wreck=t; KC.by=B; KC.dur=B?7.2:4.2; KC.done=false;
  KC.a0=(typeof camYaw==='number'?camYaw:0)+Math.PI;   // arranca de donde estaba mirando la cámara
  if(typeof scoped!=='undefined'){ scoped=false; scopeOn=false; rightDown=false; mouseDown=false; }
  playerDeadT=Math.max(playerDeadT||0,KC.dur+.2);
  document.body.classList.add('killcam');
  kcSkip.textContent=window.LANG==='en'?'Space / click: skip':'Espacio o clic: saltear';
}
function killcamStop(){ if(!KC.on) return; KC.on=false; KC.by=null; KC.wreck=null; kcTag.style.display='none'; document.body.classList.remove('killcam'); }
function killcamCam(dt){
  const t=KC.wreck; KC.t+=dt; const T=KC.t, L=t.T&&t.T.m&&t.T.m.L||6;
  const Wc=t.pos.clone(); Wc.y+=(t.topH||2)*.6;
  const r=Math.max(9,L*1.9), hUp=4.2;
  // fase 1: giro lento alrededor del tanque destruido
  const a=KC.a0+T*.38, orb=new THREE.Vector3(Wc.x+Math.sin(a)*r, Wc.y+hUp, Wc.z+Math.cos(a)*r);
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
  if(B&&kp&&T>2.2&&typeof houseMeshes!=='undefined'){ const to=KC.k.clone().sub(cp), L2=to.length(); ray.set(cp,to.normalize()); ray.far=L2-2;
    const hit=ray.intersectObjects(houseMeshes,false).length>0; ray.far=Infinity; KC.lift=clamp((KC.lift||0)+(hit?28:-10)*dt,0,60); }   // si una casa tapa al que te mató, la cámara sube
  else KC.lift=0; cp.y+=KC.lift||0;
  const gy=typeof hAtY==='function'?hAtY(cp.x,cp.z,cp.y):heightAt(cp.x,cp.z); if(cp.y<gy+2) cp.y=gy+2;
  camera.position.copy(cp); camera.lookAt(look); camera.fov=52; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);   // sin esto `project` usa la matriz del cuadro anterior y el cartel queda corrido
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
    if(KC.on){ if(state!=='play'||!player||player!==KC.wreck||!player.dead) killcamStop(); else killcamCam(dt); } }; }
{ const _cb=clearBattle; clearBattle=function(){ killcamStop(); return _cb.apply(this,arguments); }; }
{ const _od=openDeploy; openDeploy=function(){ killcamStop(); return _od.apply(this,arguments); }; }
// saltear
function kcSkipNow(e){ if(!KC.on||state!=='play') return; KC.t=KC.dur; playerDeadT=0; killcamStop(); if(e){ e.preventDefault(); e.stopPropagation(); } }
addEventListener('keydown',e=>{ if(KC.on&&KC.t>.8&&(e.code==='Space'||e.code==='Enter')) kcSkipNow(e); },true);
addEventListener('mousedown',e=>{ if(KC.on&&KC.t>.8&&e.button===0) kcSkipNow(e); },true);
addEventListener('touchstart',e=>{ if(KC.on&&KC.t>.8) kcSkipNow(); },{capture:true,passive:true});
// prueba en la consola: te destruye el enemigo vivo más cercano
window.killcamVer=function(){ if(!player||player.dead) return 'Sin tanque vivo'; let B=null,bd=1e9;
  for(const o of tanks) if(!o.dead&&o.team!==player.team&&!o.T.static&&o.root&&o.root.visible){ const d=o.pos.distanceTo(player.pos); if(d<bd){ bd=d; B=o; } }
  player.immuneT=0; player.crewM.forEach(m=>{ m.alive=false; m.hp=0; }); destroy(player,B,false); return B?`${B.name} (${B.T.label}) a ${Math.round(bd)} m`:'sin enemigos'; };
window.KILLCAM=KC;
// 28/12/2026: si la batalla terminaba en medio de la cámara de destrucción, el cartel "Espacio o clic: saltear" quedaba en el menú
{ const _cb=clearBattle; clearBattle=function(){ killcamStop(); return _cb.apply(this,arguments); }; const _m=mainMenu; mainMenu=function(){ killcamStop(); return _m.apply(this,arguments); }; const _s=summary; summary=function(){ killcamStop(); return _s.apply(this,arguments); }; }
