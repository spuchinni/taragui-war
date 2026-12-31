/* Garaje (27/12/2026, pedidos de Sebastián). Va después de hangar-vida.js.
   1) "¡A la batalla!": el tanque que está en pantalla gira, sale por el portón (el del camino al frente) y ese es el tanque con el que arrancás:
      la primera salida no vuelve a preguntar; después de que te destruyen sale el despliegue de siempre. Se saltea con un toque o Esc.
   2) Lugares: 3 de entrada; el 4º y el 5º se compran con Yaguaretés, por nación (GAR_PRECIO y PROG.slotN en 08-progresion.js).
   3) Los tanques descubiertos están sin tripulación en el garaje (suben cuando sale a la misión).
   4) Al lado del tanque, sus municiones en 3D. Al pasar el puntero sale la ficha con la animación (#amTip); tocarlas abre Munición. */
(()=>{
  const T2=(es,en)=>window.LANG==='en'?en:es, ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2, cl=u=>u<0?0:u>1?1:u;
  const natN=()=>window.tr?tr(NATIONS[chosenNation].label):NATIONS[chosenNation].label;
  const busy=()=>/\b(llega|taller)\b/.test(document.body.className);

  // ---- 3) tripulación ----
  const crewShow=(t,on)=>{ (t.crewFig||[]).forEach(c=>{ if(c&&c.P&&c.P.g) c.P.g.visible=on; }); t.root.traverse(o=>{ if(o.isMesh&&o.userData.crewFig) o.visible=on; }); };

  // ---- 4) municiones al lado ----
  let ST=null;
  // ficha con la animación: solo mientras el puntero está arriba de una munición (27/12/2026, Sebastián: "que solo ahí salga la descripción, no fija")
  const tip=document.createElement('div'); tip.id='amTip'; tip.setAttribute('data-notr',''); document.body.appendChild(tip);
  function tipOff(){ if(!ST||ST.hov==null) return; const q=ST.qs[ST.hov]; if(q) q.scale.divideScalar(1.12); ST.hov=null; tip.style.display='none'; tip.innerHTML=''; renderer.domElement.style.cursor=''; }
  function tipOn(i,X,Y){ if(ST.hov!==i){ tipOff(); ST.hov=i; ST.qs[i].scale.multiplyScalar(1.12); const k=ST.k, V=VEH[k], A=V.ammo[i], y=ammoTy(A), lk=owned(k)&&typeof ammoUnlocked==='function'&&!ammoUnlocked(k,i), rv=ammoRivales(k)[1]||ammoRivales(k)[0]; let h='';
      if(rv){ const a=VEH[rv].armor; h=`<div class="r">${T2('Contra','Against')} ${VEH[rv].label}: `+[[T2('frente','front'),a.hull.front],[T2('torre','turret'),a.turret.front],[T2('costado','side'),a.hull.side]].map(([n,m])=>{ const q=ammoAlcance(A,m); return `<b class="${q?'si':'no'}">${n} ${q?'':''}</b>`; }).join(' ')+'</div>'; }
      tip.innerHTML=`<canvas></canvas><h4>${lk?' ':''}${A.n} <em>${A.pen} mm</em></h4><small>${ammoName(A)}</small><p>${T2(y.d,y.e)}</p>${h}<small class="c">${T2('Tocala para ver todo y elegir la carga','Click it for details and to choose your load')}</small>`;
      tip.style.display='block'; munAnim(tip.querySelector('canvas'),A,V.era); renderer.domElement.style.cursor='pointer'; }
    const w=tip.offsetWidth, h=tip.offsetHeight; tip.style.left=Math.max(8,Math.min(innerWidth-w-8,X-w/2))+'px'; tip.style.top=Math.max(8,Y-h-34>8?Y-h-34:Math.min(innerHeight-h-8,Y+30))+'px'; }
  function standOff(){ if(!ST) return; tipOff(); if(ST.g.parent) ST.g.parent.remove(ST.g); ST.g.traverse(o=>{ if(o.geometry&&!o.isSprite) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } }); ST=null; }
  function stand(t,k){ standOff(); const V=VEH[k], L=(V&&V.ammo||[]).slice(0,4); if(!L.length||V.support) return; const M=V.m, g=new THREE.Group(), qs=[], hit=[];
    const cal=(parseFloat(String(gunCal(V)||'').replace(',','.'))||(M.gr||.075)*1000)/1000, wood=new THREE.MeshStandardMaterial({color:0x7a6240,roughness:.9}), brass=new THREE.MeshStandardMaterial({color:0xb8923e,metalness:.6,roughness:.35});
    const W=L.length*1.6; for(let i=0;i<5;i++){ const b=new THREE.Mesh(new THREE.BoxGeometry(W,.05,.13),wood); b.position.set(-W/2,.2,(i-2)*.17); b.castShadow=b.receiveShadow=true; g.add(b); } for(const x of [.1,W/2,W-.1]){ const b=new THREE.Mesh(new THREE.BoxGeometry(.12,.17,.8),wood); b.position.set(-x,.09,0); b.castShadow=true; g.add(b); }
    L.forEach((A,i)=>{ const S=mun3D(A,cal), hc=cal*(cal<.05?5.5:6), H=S.L*.92+hc, k2=Math.max(.85,Math.min(1.3,H*1.4))/H, q=new THREE.Group(), r=cal*.56;
      const cs=new THREE.Mesh(new THREE.LatheGeometry([[.0001,0],[r*1.12,0],[r*1.12,cal*.12],[r*1.02,cal*.16],[r,hc*.8],[r*.93,hc*.92],[r*.93,hc],[.0001,hc]].map(p=>new THREE.Vector2(p[0],p[1])),28),brass); cs.castShadow=true; q.add(cs); S.g.position.y=hc-S.L*.08; q.add(S.g);
      q.scale.set(k2*1.35,k2,k2*1.35); q.position.set(-W+.8+i*1.6,.225,0); g.add(q); qs.push(q);
      const hb=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.7,.5),new THREE.MeshBasicMaterial({visible:false})); hb.position.set(q.position.x,.95,0); hb.userData.am=i; g.add(hb); hit.push(hb); });
    const K=.68, R=Math.max(8,M.L*1.45+4.5), lf=.35, nr=R*.39, sy=Math.sin(.9), cy=Math.cos(.9), c0=W/2*K;                      // delante del tanque, de frente a la cámara de entrada (giro .9): el lugar libre entre los cuadros
    g.scale.setScalar(K); g.rotation.y=.9; g.position.set(sy*nr-cy*lf+cy*c0,0,cy*nr+sy*lf-sy*c0);
    hg.sc.add(g); ST={g,k,hit,qs,hov:null}; }
  { const rc=new THREE.Raycaster(); let dn=null; const cv=renderer.domElement;
    cv.addEventListener('pointerdown',e=>{ dn=[e.clientX,e.clientY]; });
    const pick=e=>{ hg.cam.updateMatrixWorld(); rc.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),hg.cam); return rc.intersectObjects(ST.hit)[0]; };
    cv.addEventListener('pointermove',e=>{ if(!ST||e.pointerType==='touch') return; if(!hangarOn()||busy()||e.buttons||$('hgModal')&&$('hgModal').firstChild){ tipOff(); return; } const h=pick(e); if(h) tipOn(h.object.userData.am,e.clientX,e.clientY); else tipOff(); });
    cv.addEventListener('pointerleave',tipOff); setInterval(()=>{ if(ST&&ST.hov!=null&&(!hangarOn()||busy())) tipOff(); },300);
    cv.addEventListener('pointerup',e=>{ if(!dn||!ST||!hangarOn()||busy()||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6) return; const h=pick(e); tipOff(); if(h&&window.hgAmmoVer&&hgSel===ST.k) hgAmmoVer(h.object.userData.am); }); }
  { const _hs=hgShow; hgShow=function(key){ const o=hg&&hg.obj, r=_hs.apply(this,arguments);
      try{ if(hg&&hg.obj&&(hg.obj!==o||!ST||ST.k!==key)){ crewShow(hg.obj,false); stand(hg.obj,key); } }catch(e){ console.warn('garaje',e); } return r; }; }

  // ---- 2) lugares ----
  { const _rh=renderHangar; renderHangar=function(){ const r=_rh.apply(this,arguments); try{ const R=document.querySelector('.hgRow'), sep=R&&R.querySelector('.hgSep'); if(sep&&!R.querySelector('button.hgLu')){
        const G=garageOf(chosenNation), n=garMax(), c=GAR_PRECIO[n+1]; let h=''; for(let i=G.length;i<n;i++) h+=`<button class="hgLu vac" data-libre><b>${i+1}</b>${T2('Lugar libre','Free slot')}</button>`; if(c) h+=`<button class="hgLu" id="slBuy" title="${T2('Comprar un lugar más: llevás un tanque más a cada batalla','Buy one more slot: take one more tank to every battle')}"><b>${n+1}</b>${T2('Sumar lugar','Add slot')}<small> ${c.toLocaleString('es-AR')}</small></button>`; for(let i=n+1;i<GAR_TOPE;i++) h+=`<button class="hgLu cerr" disabled><b>${i+1}</b></button>`;   // siempre los mismos lugares: la bandeja no queda despareja
        sep.insertAdjacentHTML('beforebegin',h.replace(/<button /g,'<button data-notr ')); R.querySelectorAll('[data-libre]').forEach(b=>b.onclick=()=>window.arbolHangar&&arbolHangar.abrir(chosenNation));
        const B=document.getElementById('slBuy'); if(B) B.onclick=()=>{ const box=$('hgModal'), ok=(PROG.yp||0)>=c;
          box.innerHTML=`<div class="hgM" data-notr><h2>${T2(`Lugar ${n+1} del garaje`,`Garage slot ${n+1}`)}</h2><p class="s">${T2(`Con un lugar más llevás ${n+1} tanques a cada batalla con ${natN()}: los lugares se compran por nación. Cuesta <b>${ypTxt(c)}</b> y tenés <b>${ypTxt(PROG.yp||0)}</b>.`,`One more slot lets you take ${n+1} tanks to every battle with ${natN()}: slots are bought per nation. It costs <b>${ypTxt(c)}</b> and you have <b>${ypTxt(PROG.yp||0)}</b>.`)}</p>
            <button class="go" id="slOk" ${ok?'':'disabled'}>${ok?T2('Comprar','Buy'):T2('No te alcanza','Not enough')}</button><button class="go alt" id="slNo">${T2('Cancelar','Cancel')}</button></div>`;
          $('slNo').onclick=()=>{ box.innerHTML=''; }; $('slOk').onclick=()=>{ if(buySlot()) renderHangar(); }; }; } }catch(e){ console.warn('lugares',e); } return r; }; }

  // ---- 1) salida a la misión ----
  const S={on:false}; let ini=null;
  const roll=(t,ds,gira)=>{ const dP=ds-(gira||0), dN=ds+(gira||0);                             // gira = lo que avanza cada oruga al girar en el lugar (x+ para atrás, x− para adelante)
    if(t.trk){ const f=(m,q)=>{ if(m&&m.map) m.map.offset.x=(m.map.offset.x+q*.42)%1; }; f(t.trk.sideP,dP); f(t.trk.sideN,-dN); f(t.trk.top,ds||dP); } for(const w of t.wheels||[]) w.w.rotation.y+=(w.w.position.x>0?dP:dN)/w.r;
    if(window.ruedasSync) ruedasSync(t); const f0=(t._tl||[]).map(K=>K.ph); eslab(t);
    if(f0.length) t._tl.forEach((K,i)=>{ const w=f0[i]+(K.band.position.x>0?dP:dN); if(Math.abs(K.ph-w)>1e-4){ K.ph=w; if(K.im.visible){ K.last=w; trkLinksPose(K); } } }); };   // la textura puede ser una sola: al girar en el lugar cada oruga va para su lado   // 29/12/2026: lo que se ve son la malla con huesos y los eslabones, que en batalla mueve tankFX: acá no se movían
  const eslab=t=>{ if(t&&t.trk&&t.root&&typeof trkLinksDe==='function') trkLinksDe(t,ORUGAS_LUZ.links&&Q().sh>0); };
  { const _r=hgRender; hgRender=function(){ try{ if(hg&&hg.obj&&!hg.obj._tl) eslab(hg.obj); }catch(e){ console.warn('eslabones',e); hg.obj._tl=[]; } return _r.apply(this,arguments); }; }
  window.garajeRueda=roll;
  function snd(){ try{ if(!AC||!SFX.drive||!SFX.drive.length) return null; const s=AC.createBufferSource(), g=AC.createGain(); s.buffer=SFX.drive[0]; s.loop=true; g.gain.value=0; s.connect(g).connect(master); s.start(); return {set(v,r){ g.gain.setTargetAtTime(v,AC.currentTime,.2); s.playbackRate.setTargetAtTime(r,AC.currentTime,.25); },stop(){ g.gain.setTargetAtTime(0,AC.currentTime,.25); s.stop(AC.currentTime+1.2); }}; }catch(e){ return null; } }
  const veil=document.createElement('div'); veil.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:65;display:none'; document.body.appendChild(veil);
  // de la salida al mapa: negro (detrás de los carteles de la sala) hasta que la partida dibuja su primer cuadro; antes se volvía a ver el tanque en el garaje
  const neg=document.createElement('div'); neg.id='salidaNeg'; neg.style.cssText='position:fixed;inset:0;background:#000;display:none'; { const o=document.getElementById('overlay'); o.parentNode.insertBefore(neg,o); }
  { const st=document.createElement('style'); st.textContent='body.saliendo .hg,body.saliendo #amTip{display:none!important} body.saliendo:not(.deploy) #overlay{background:none!important}'; document.head.appendChild(st); }
  let negT=0; const negOff=()=>{ negT=0; neg.style.display='none'; document.body.classList.remove('saliendo'); };
  function negOn(){ neg.style.display='block'; document.body.classList.add('saliendo'); const id=negT=performance.now(); let n=0; const ve=()=>{ if(negT!==id) return; if(!['menu','lobby'].includes(state)) n++; if(n>=3||performance.now()-id>45000) return negOff(); requestAnimationFrame(ve); }; requestAnimationFrame(ve); }
  { const _rh=renderHangar; renderHangar=function(){ if(negT) negOff(); return _rh.apply(this,arguments); }; } { const _mm=mainMenu; mainMenu=function(){ if(negT) negOff(); return _mm.apply(this,arguments); }; }
  const tag=document.createElement('div'); tag.setAttribute('data-notr',''); tag.style.cssText='position:fixed;left:50%;top:9%;transform:translateX(-50%);z-index:60;text-align:center;color:#fff;pointer-events:none;text-shadow:0 2px 6px #000,0 0 2px #000;display:none'; document.body.appendChild(tag);
  function end(){ if(!S.on) return; S.on=false; negOn(); if(S.cr){ S.cr.fin(); S.cr=null; } clearTimeout(S.to); if(S.snd) S.snd.stop(); const t=S.t; t.root.position.set(0,0,0); t.root.rotation.set(0,0,0); t.turret.rotation.y=-.25; crewShow(t,false); if(ST) ST.g.visible=true;
    document.body.classList.remove('llega'); tag.style.display='none'; veil.style.display='none'; const f=S.cb; S.cb=null; if(f) setTimeout(f,60); }   // 60 ms: que el negro se llegue a dibujar antes de armar el mapa (traba la pantalla)
  window.salidaMision=cb=>{ if(S.on) return;
    if(!hangarOn()||!PROG||PROG.train||busy()){ ini=null; cb(); return; }
    if(!owned(hgSel)){ const G=garageOf(chosenNation); if(!G.length){ cb(); return; } hgSel=G.find(trained)||G[0]; renderHangar(); }                  // mirabas uno que no tenés: sale el primero del garaje
    { const G=garRef(chosenNation); if(!G.includes(hgSel)){ if(G.length>=garMax()) G.shift(); G.push(hgSel); saveProg(); } }
    if(owned(hgSel)&&window.pedirTrip&&pedirTrip(hgSel)) return;                                                                          // sin tripulación no sale
    if(!hg||!hg.obj||busy()){ ini=hgSel; cb(); return; }
    const t=hg.obj; ini=hgSel; Object.assign(S,{on:true,t,cb,T:0,t0:0,x:0,v:0,cp:hg.cam.position.clone(),cl:new THREE.Vector3(0,t.T.m.H*.45,0),snd:snd(),to:setTimeout(end,32000)});
    S.cr=window.TRIPGAR?TRIPGAR.subir(t,VEH[ini].nation):null; if(!S.cr) crewShow(t,true); if(ST) ST.g.visible=false; document.body.classList.add('llega'); veil.style.display='block'; veil.style.opacity=0; tag.style.display='block';
    tag.innerHTML=`<div style="font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#ffd47a">${T2('Sale a la misión','Off to the mission')}</div><div style="font-size:30px;font-weight:800">${VEH[ini].label}</div><div style="font-size:12px;opacity:.75;margin-top:4px">${T2('Tocá para saltear','Click to skip')}</div>`; };
  function step(dt){ const t=S.t, M=t.T.m; if(!hangarOn()||hg.obj!==t){ end(); return; } 
    if(S.cr){ S.t0=(S.t0||0)+dt; if(S.cr.step(dt)){ const C=hg.cam, k=Math.min(1,dt*1.6), R=M.L*.75+4.2; S.cp.lerp(new THREE.Vector3(R*.95,3.3,R*.72),k); S.cl.lerp(new THREE.Vector3(.4,M.H*.55,0),k);
        if(S.cr.listo>.5&&S.snd) S.snd.set(.22,.62); C.aspect=innerWidth/innerHeight; C.position.copy(S.cp); C.lookAt(S.cl); C.setViewOffset(innerWidth,innerHeight,0,innerHeight*.04,innerWidth,innerHeight); C.updateProjectionMatrix(); return; }
      S.cr.fin(); S.cr=null; crewShow(t,true); }
    S.T+=dt; const T=S.T, TG=1.7, a=ease(cl((T-.35)/TG)), yaw=-Math.PI/2*a, w=innerWidth, h=innerHeight;
    if(M.wheeled) S.v=Math.min(15,S.v+(T>.4?5:0)*dt); else if(T>.35+TG) S.v=Math.min(15,S.v+4.2*dt);
    const y0=t.root.rotation.y; t.root.rotation.y=yaw; t.turret.rotation.y=-.25*(1-a); t.gunPivot.rotation.x=-.05*(1-a);
    const ds=S.v*dt; t.root.position.x+=Math.sin(yaw)*ds; t.root.position.z=M.wheeled?t.root.position.z+Math.cos(yaw)*ds:0; roll(t,ds,M.wheeled?0:(yaw-y0)*M.W*.42);
    t.root.rotation.x=T>.35+TG&&S.v<9?-.018*Math.sin(cl((T-2.05)/.7)*Math.PI):0;                                                     // cabecea al arrancar
    if(S.snd) S.snd.set(.35+.25*cl(S.v/10),.75+.5*cl(S.v/14));
    const x=t.root.position.x, z=t.root.position.z, far=x<-46, P=T<.35+TG*.6?S.cp:new THREE.Vector3(Math.max(-43,x+M.L*1.15+4),3.6,z+4.6), k=Math.min(1,dt*(far?1.2:2.2));
    S.cp.lerp(P,k); S.cl.lerp(new THREE.Vector3(x-(a>.9?3:0),1.5,z),Math.min(1,dt*4)); const C=hg.cam; C.aspect=w/h; C.position.copy(S.cp); C.lookAt(S.cl); C.setViewOffset(w,h,0,h*.04,w,h); C.updateProjectionMatrix();
    veil.style.opacity=cl((-x-66)/14); if(x<-82) end(); }
  { const _r=hgRender; hgRender=function(dt){ if(S.on&&hg&&hg.obj){ step(Math.min(dt,.2)); if(S.on){ const sm=renderer.shadowMap.enabled; renderer.shadowMap.enabled=true; renderer.render(hg.sc,hg.cam); renderer.shadowMap.enabled=sm; return true; } }
      if(ST&&!S.on) ST.g.visible=!busy(); return _r.apply(this,arguments); }; }
  const skip=e=>{ if(S.on&&S.T+S.t0>.4){ e.preventDefault(); e.stopPropagation(); end(); } };
  document.addEventListener('pointerdown',skip,true); document.addEventListener('keydown',e=>{ if(e.key==='Escape') skip(e); },true);
  // la primera salida es con el tanque que salió del garaje, sin volver a elegir
  { const _od=openDeploy; openDeploy=function(){ const k=ini, c=playerCrew; if(k&&c&&!curSpecial&&!tut&&!c.spawns&&c.lineup.includes(k)&&available(c,k)){ ini=null; selKey=k; selSp=0; $('panel').classList.remove('dp'); const r=_od.apply(this,arguments); doDeploy(); if(state==='play'&&typeof lock==='function') try{ lock(); }catch(e){} return r; } ini=null; return _od.apply(this,arguments); }; }
  { const _mm=mainMenu; mainMenu=function(){ if(!S.on) ini=null; return _mm.apply(this,arguments); }; }
  window.garajeInfo=()=>({on:S.on,sube:!!S.cr,T:S.T,ini,st:ST&&ST.hit.length,x:S.t&&S.t.root.position.x});
})();
