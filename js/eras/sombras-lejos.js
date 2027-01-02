/* ---------- Sombras de lejos (30/12/2026, paso 6 del plan de gráficos) ----------
   La sombra del sol llegaba a 90 m y se cortaba; en Baja no había ninguna. Ahora casas, árboles y todo lo quieto (worldGroup: ahí adentro nada se mueve) se dibuja UNA vez en un
   mapa grande y se vuelve a dibujar solo cuando la cámara se corrió, cambió el sol o se derrumbó algo.
   · Media, Alta y Ultra: tercera luz negra (`sunL`) que solo presta su mapa; a los 90 m la sombra de siempre sigue con esta (twLejos, orugas-luz.js).
   · Baja: el propio `sun` usa el mapa fijo (radio 0 = 4 lecturas). Lo que se mueve (tanques, autos) lleva una mancha suave debajo, todas en un dibujo. Retro: nada.
   El mapa se dibuja dentro de renderer.shadowMap.render, que es el único momento en que three.js r128 deja hacerlo. Los árboles van con su versión liviana de lejos. */
const LEJOS={on:true,n:0,ms:0}; try{ LEJOS.on=localStorage.getItem('tw2_lejos')!=='no'; }catch(e){}
const sunL=new THREE.DirectionalLight(0x000000,0);
(()=>{
  const movil=typeof MOVIL!=='undefined'&&MOVIL, baja=()=>gfx==='baja', C=new THREE.Vector3(), D=new THREE.Vector3(), X=new THREE.Vector3(), Y=new THREE.Vector3(), P=new THREE.Vector3(), T=new THREE.Vector3();
  let cx=1e9, cz=1e9, cy=0, clave='', pide=0, ult=0, modo='';
  sunL.shadow.autoUpdate=false; scene.add(sunL); scene.add(sunL.target);
  const luz=()=>baja()?sun:sunL;
  function config(){ const k=gfx+(LEJOS.on?1:0); if(k===modo) return; const era=modo; modo=k; clave=''; const b=baja(), s=sun.shadow;
    sunL.castShadow=sunL.visible=LEJOS.on&&!!Q().sh; sun.castShadow=!!Q().sh||(b&&LEJOS.on);
    const pon=(sh,R,n,bias,nb)=>{ Object.assign(sh.camera,{left:-R,right:R,top:R,bottom:-R,near:1,far:900}); sh.camera.updateProjectionMatrix(); sh.bias=bias; sh.normalBias=nb; sh.radius=0; if(sh.mapSize.x!==n){ if(sh.map){ sh.map.dispose(); sh.map=null; } sh.mapSize.set(n,n); } };
    if(b){ LEJOS.R=movil?150:200; pon(s,LEJOS.R,movil?1024:2048,-.0005,.25); s.autoUpdate=false; }
    else { LEJOS.R=330; pon(sunL.shadow,330,2048,-.0006,.4);
      if(era.startsWith('baja')){ const n=Q().sh||1024; Object.assign(s.camera,{left:-90,right:90,top:90,bottom:-90,near:1,far:300}); s.camera.updateProjectionMatrix(); s.bias=-.0008; s.normalBias=0; s.radius=1; s.autoUpdate=!Q().sh; if(s.map){ s.map.dispose(); s.map=null; } s.mapSize.set(n,n); s.needsUpdate=true; }
      else if(!s.map&&Q().sh) s.mapSize.set(Q().sh,Q().sh); } }
  config(); { const _ag=applyGfx; applyGfx=function(){ const r=_ag.apply(this,arguments); modo=modo||'x'; const m=modo; modo=m.startsWith('baja')&&!baja()?m:m+'!'; config(); return r; }; }
  // el momento de dibujar: justo antes de las sombras de siempre
  const SM=renderer.shadowMap, _r=SM.render;
  function dibuja(cam){ const t0=performance.now(), L=luz(), R=LEJOS.R, off=[], prop=L===sun;
    for(const c of cullList){ const d=Math.hypot(c.s.center.x-cx,c.s.center.z-cz)-c.s.radius, v=d<R*1.25&&c.maxD>150, lod=c.lod&&c.lod.m; off.push(c.o,c.o.visible,null); c.o.visible=v&&!lod; if(lod){ off.push(lod,lod.visible,lod.castShadow); lod.visible=v; lod.castShadow=true; lod.receiveShadow=lod.userData.copa?!prop:false; } }
    if(typeof treeSets!=='undefined') for(const k in treeSets){ const t=treeSets[k][1]; if(t) t.receiveShadow=!prop; }   // la copa no se oscurece con su propia versión liviana
    if(prop){ P.copy(sun.position); T.copy(sun.target.position); }
    L.target.position.copy(C); L.position.copy(C).addScaledVector(D,450); L.updateMatrixWorld(); L.target.updateMatrixWorld(); L.shadow.needsUpdate=true;
    const ha=SM.autoUpdate; SM.autoUpdate=true;
    try{ _r.call(SM,[L],worldGroup,cam); }
    finally{ SM.autoUpdate=ha; L.shadow.needsUpdate=false; for(let i=0;i<off.length;i+=3){ off[i].visible=off[i+1]; if(off[i+2]!==null) off[i].castShadow=off[i+2]; }
      if(prop){ sun.position.copy(P); sun.target.position.copy(T); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); } }
    LEJOS.n++; LEJOS.ms=performance.now()-t0; }
  function toca(){ if(!LEJOS.on||!luz().castShadow||!worldGroup.children.length) return false; const t=performance.now(), menu=state==='menu'||state==='lobby', sp=(menu?WXS.dia:WX).sunPos||[40,90,25], k=(typeof builtKey!=='undefined'?builtKey:'')+'|'+sp;
    const lejos=Math.hypot(camera.position.x-cx,camera.position.z-cz)>LEJOS.R*.22;
    if(luz().shadow.map&&k===clave&&!lejos&&!(pide&&t>pide&&t-ult>1500)) return false;
    clave=k; if(pide&&t>pide) pide=0; ult=t; D.set(sp[0],sp[1],sp[2]).normalize(); cx=camera.position.x; cz=camera.position.z; cy=heightAt(cx,cz); if(!isFinite(cy)) cy=0; C.set(cx,cy,cz);
    // de a puntos enteros del mapa: el borde de la sombra no salta al volver a dibujarla
    const px=2*LEJOS.R/luz().shadow.mapSize.x; X.set(0,1,0).cross(D).normalize(); Y.copy(D).cross(X); const a=C.dot(X), b=C.dot(Y); C.addScaledVector(X,Math.round(a/px)*px-a).addScaledVector(Y,Math.round(b/px)*px-b); return true; }
  SM.render=function(ls,sc,cam){ if(sc===scene&&LEJOS.on) try{ if(toca()) dibuja(cam); }catch(e){ LEJOS.on=false; config(); console.warn('sombras de lejos',e&&e.stack||e); } const so=window.SOMBRA; if(so) so.m.visible=so.s.visible=true;
    try{ if(sc!==scene||!LEJOS.junta) return _r.apply(this,arguments); const nu=SM.needsUpdate; for(const L of ls){ SM.needsUpdate=nu; const f=(L===sun&&!baja()||L===sunN)&&(L.shadow.autoUpdate||L.shadow.needsUpdate)?aparta(L):null; try{ _r.call(SM,[L],sc,cam); }finally{ if(f) for(const o of f) o.visible=true; } } }
    finally{ if(so) so.m.visible=so.s.visible=false; } };
  // 31/12/2026, rendimiento: cada mapa de sombra dibujaba también los árboles, casas y tanques que caen fuera de él (las instancias no se recortan solas). Se esconden mientras dura
  LEJOS.junta=true; const A1=new THREE.Vector3(), A2=new THREE.Vector3(), A3=new THREE.Vector3();
  function aparta(L){ const R=L.shadow.camera.right+2, T=L.target.position, off=[]; A3.copy(L.position).sub(T).normalize(); A1.set(0,1,0).cross(A3).normalize(); A2.copy(A3).cross(A1); const tx=T.dot(A1), ty=T.dot(A2), fuera=(p,r)=>Math.abs(p.dot(A1)-tx)>R+r||Math.abs(p.dot(A2)-ty)>R+r;
    for(const c of cullList) if((c.o.visible||c.lod&&c.lod.m.visible)&&fuera(c.s.center,c.s.radius)){ if(c.o.visible){ c.o.visible=false; off.push(c.o); } if(c.lod&&c.lod.m.visible){ c.lod.m.visible=false; off.push(c.lod.m); } }
    for(const t of tanks) if(t.root&&t.root.visible&&fuera(t.root.position,9)){ t.root.visible=false; off.push(t.root); } return off; }
  // Baja: mancha debajo de tanques y autos
  const MX=80, mt=canvasTex(64,(x,n)=>{ const I=x.createImageData(n,n); for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const u=Math.abs(i/(n-1)*2-1), v=Math.abs(j/(n-1)*2-1), f=q=>{ q=Math.max(0,Math.min(1,(1-q)/.42)); return q*q*(3-2*q); }; I.data[(j*n+i)*4+3]=255*f(u)*f(v); } x.putImageData(I,0,0); });
  const pg=new THREE.PlaneBufferGeometry(1,1); pg.rotateX(-Math.PI/2);
  const im=new THREE.InstancedMesh(pg,new THREE.MeshBasicMaterial({color:0x05070a,map:mt,transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}),MX); im.frustumCulled=false; im.renderOrder=-1; im.count=0; im.visible=false; scene.add(im);
  LEJOS.man=im; const m4=new THREE.Matrix4(), V=new THREE.Vector3(), Z=new THREE.Vector3();
  function manchas(){ im.visible=baja()&&LEJOS.on&&(state==='play'||state==='spectate'||state==='end'||state==='deploy')&&!document.body.classList.contains('thermal'); if(!im.visible) return; let n=0; const f=scene.fog.far*.7, sp=WX.sunPos||[40,90,25], kx=-sp[0]/sp[1]*.35, kz=-sp[2]/sp[1]*.35;
    const pon=(o,w,l)=>{ if(n>=MX||!o||!o.visible||o.position.distanceTo(camera.position)>f) return; m4.compose(o.position,o.quaternion,V.set(w,1,l)); Z.set(0,.07,0).applyQuaternion(o.quaternion); m4.elements[12]+=Z.x+Math.max(-.7,Math.min(.7,kx)); m4.elements[13]+=Z.y; m4.elements[14]+=Z.z+Math.max(-.7,Math.min(.7,kz)); im.setMatrixAt(n++,m4); };
    for(const t of tanks) if(t.root&&t.T&&t.T.m) pon(t.root,t.T.m.W*2,t.T.m.L*1.55);
    for(const c of traffic){ const g=c.g, u=g&&g.userData; if(u&&u.V) pon(g,u.V.W*1.9,(u.len||4)*1.5); }
    im.count=n; im.instanceMatrix.needsUpdate=true; }
  { const _cu=cullUpdate; cullUpdate=function(){ const r=_cu.apply(this,arguments); try{ manchas(); }catch(e){ im.visible=false; if(!LEJOS.err){ LEJOS.err=e; console.warn('sombras de lejos',e); } } return r; }; }
  const otra=ms=>{ const t=performance.now()+ms; if(!pide||t>pide) pide=t; }; LEJOS.otra=otra;
  { const _db=damageBuilding; damageBuilding=function(b){ const v=b&&b.hp>0, r=_db.apply(this,arguments); if(v&&!(b.hp>0)) otra(1200); return r; }; }
  { const _rs=renderSettings; renderSettings=function(){ const r=_rs.apply(this,arguments), h=document.getElementById('gfxR'); if(!h) return r;
      const d=document.createElement('div'); d.innerHTML=`<label class="chk" data-notr><input type="checkbox" id="lejosC" ${LEJOS.on?'checked':''}> ${window.LANG==='en'?'Building and tree shadows (Low) and distant shadows':'Sombras de casas y árboles (Baja) y sombras de lejos'}</label>`;
      (h.nextElementSibling||h).after(d); d.querySelector('input').onchange=e=>{ LEJOS.on=e.target.checked; try{ localStorage.setItem('tw2_lejos',LEJOS.on?'si':'no'); }catch(x){} applyGfx(); }; return r; }; }
  { const _rb=ruinBuilding; ruinBuilding=function(){ const r=_rb.apply(this,arguments); otra(600); return r; }; }
  if(typeof snapTree==='function'){ const _st=snapTree; snapTree=function(){ const r=_st.apply(this,arguments); otra(2500); return r; }; }
  { const _bw=buildWorld; buildWorld=function(){ const r=_bw.apply(this,arguments); clave=''; return r; }; }
})();
