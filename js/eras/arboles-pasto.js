/* ---------- Árboles partidos y pasto que se quema (pedido de Sebastián, 07/12/2026, tanda 2) ----------
   · Árboles: un cañonazo que pega en un árbol lo parte el 70 % de las veces (antes siempre lo volteaba entero): queda el
     tocón con astillas a la altura del impacto (0,8 m a la mitad del tronco) y la parte de arriba con la copa cae girando
     sobre el corte hacia donde iba el tiro, rebota y queda apoyada. 09-combate.js llama a `snapTree(tr,dx,dz,punto)`.
     El árbol instanciado se esconde (`tr.gone`) y se dibujan aparte el tocón y la copa caída.
   · Pasto quemado: una explosión grande (`blast` ≥ .3) sobre pasto (el de vegetacion.js) lo prende el 60 % de las veces y
     un tanque destruido que arde prende el de alrededor: un anillo de llamitas que se agranda 8–15 s hasta 2,5–4,5 m
     (6 m bajo un tanque) con humo claro, el pasto 3D de adentro queda negro y bajo (`grassField.burnt`) y al apagarse deja
     la mancha quemada en el suelo. Solo efectos (cada máquina los suyos).
   Envuelve `blast`, `updateArty` y `clearBattle`. Va después de vegetacion.js y vidrios-fuego.js. */
(()=>{
  const Y=new THREE.Vector3(0,1,0);
  const woodM=new THREE.MeshLambertMaterial({color:0xb89a6a}), barkM=new THREE.MeshLambertMaterial({color:0x4a3826});
  const snaps=[], fires=[];

  function snapTree(tr,dx,dz,p){
    if(!tr||tr.fallen) return; const set=treeSets[tr.key||tr.sp], S=SPECIES[tr.sp];
    if(!set||!S||Math.random()>.7||tr.sp==='pindo'){ knockTree(tr,dx,dz); return; }
    const sc=tr.s, hsy=sc*tr.hs, th=S.th*hsy, h0=clamp(p?(p.y-tr.y):1.2,.8,Math.max(.9,th*.5));
    tr.fallen=true; tr.snapped=true; tr.gone=true; tr.t=1; tr.axis=new THREE.Vector3(0,1,0); setTreeMatrix(tr);
    // tocón con astillas
    const stump=new THREE.Group(); stump.position.set(tr.x,tr.y,tr.z);
    const sg=new THREE.CylinderGeometry(S.tr*.82*sc,S.tr*sc,h0,7); sg.translate(0,h0/2,0); const sm=new THREE.Mesh(sg,barkM); sm.castShadow=true; stump.add(sm);
    for(let i=0;i<6;i++){ const a=i/6*6.283+rand(-.3,.3), l=rand(.25,.6), b=new THREE.Mesh(new THREE.BoxGeometry(.06*sc,l,.05*sc),i%2?woodM:barkM);
      b.position.set(Math.cos(a)*S.tr*.6*sc,h0+l*.4,Math.sin(a)*S.tr*.6*sc); b.rotation.set(rand(-.35,.35),a,rand(-.35,.35)); stump.add(b); }
    scene.add(stump);
    // la parte de arriba: pivote en el corte
    const top=new THREE.Group(); top.position.set(tr.x,tr.y+h0,tr.z);
    const inner=new THREE.Group(); inner.rotation.y=tr.ry||0; top.add(inner);
    const tl=Math.max(.4,th-h0), tg=new THREE.CylinderGeometry(S.tr*.75*sc,S.tr*.82*sc,tl,7); tg.translate(0,tl/2,0);
    const tm=new THREE.Mesh(tg,barkM); tm.castShadow=true; inner.add(tm);
    const cmat=set[1].material.clone(); const col=new THREE.Color(); if(set[1].instanceColor){ set[1].getColorAt(tr.i,col); cmat.color.copy(col); }
    const cm=new THREE.Mesh(set[1].geometry,cmat); cm.scale.set(sc,hsy,sc); cm.position.y=-h0; cm.castShadow=true; inner.add(cm);
    let lmat=null; if(set[2]){ lmat=set[2].material.clone(); const lc=new THREE.Color(); if(set[2].instanceColor){ set[2].getColorAt(tr.i,lc); lmat.color.copy(lc); } else lmat.color.copy(col); const lm=new THREE.Mesh(set[2].geometry,lmat); lm.scale.copy(cm.scale); lm.position.y=-h0; inner.add(lm); }
    scene.add(top);
    const l=Math.hypot(dx,dz)||1, ax=new THREE.Vector3(dz/l,0,-dx/l);
    const reach=Math.max(th-h0,S.cy*hsy-h0), lie=Math.min(1.5,Math.PI/2-Math.atan2(h0,reach)+.12);
    snaps.push({stump,top,ax,a:0,w:0,lie,h0,bounce:0,t:0,cmat,lmat,geos:[sg,tg]});
    debris(new THREE.Vector3(tr.x,tr.y+h0,tr.z),10,woodM,4,.7); puff(new THREE.Vector3(tr.x,tr.y+h0,tr.z),0xb9a27c,1.4,.8,.5,.5); }
  window.snapTree=snapTree;
  // el árbol quebrado usa copias sueltas de la copa y las hojas: se ensayan antes de jugar (precompilar.js)
  (window.ENSAYO=window.ENSAYO||[]).push(()=>{ const r=[]; if(typeof treeSets!=='undefined') for(const k in treeSets) for(const i of [1,2]){ const t=treeSets[k][i]; if(t) r.push(new THREE.Mesh(t.geometry,t.material.clone())); } return r; });

  const _q=new THREE.Quaternion();
  function updSnaps(dt){ for(const s of snaps){ if(s.done) continue; s.t+=dt;
      s.w+=(1.5+5*Math.sin(s.a))*dt; s.a+=s.w*dt;
      if(s.a>=s.lie){ s.a=s.lie; if(s.bounce<1&&s.w>1.2){ s.w=-s.w*.22; s.bounce++; puff(s.top.position.clone(),W.dust||0x7a6a52,4,1.6,.8,.5); noise(s.top.position,40); } else { s.w=0; s.done=true; } }
      _q.setFromAxisAngle(s.ax,s.a); s.top.quaternion.copy(_q); } }

  // ---------- pasto que se quema ----------
  const GF=()=>window.grassField;
  function grassy(x,z){ const G=GF(); if(!G||!G.cell||!G.CS) return false; try{ return !!G.cell(Math.floor(x/G.CS),Math.floor(z/G.CS)); }catch(e){ return false; } }
  function grassFire(x,z,rmax){ if(!grassy(x,z)) return; for(const F of fires) if(Math.hypot(F.x-x,F.z-z)<F.rmax*.8) return;
    fires.push({x,z,r:.5,rmax,t:0,dur:rand(8,15),acc:0,acc2:0}); if(typeof groundDecal==='function') groundDecal('sc',x,z,.8); }
  function updFires(dt){ const G=GF(); let ch=false;
    for(let i=fires.length-1;i>=0;i--){ const F=fires[i]; F.t+=dt; const u=F.t/F.dur;
      if(u>=1){ if(typeof groundDecal==='function') groundDecal('sc',F.x,F.z,F.rmax*1.1); fires.splice(i,1); continue; }
      F.r=.5+(F.rmax-.5)*Math.min(1,u/.65); const live=u<.85;
      F.acc+=dt; if(live&&F.acc>.12&&camera.position.distanceTo(new THREE.Vector3(F.x,camera.position.y,F.z))<260){ F.acc=0;
        for(let k=0;k<3;k++){ const a=rand(0,6.283), rr=F.r*rand(.85,1.05), x=F.x+Math.cos(a)*rr, z=F.z+Math.sin(a)*rr; if(!grassy(x,z)) continue;
          flameAt(new THREE.Vector3(x,heightAt(x,z)+.05,z),.45); }
        if(Math.random()<.5){ const a=rand(0,6.283), x=F.x+Math.cos(a)*F.r, z=F.z+Math.sin(a)*F.r; puff(new THREE.Vector3(x,heightAt(x,z)+.4,z),0x8c8478,rand(1.5,2.5),rand(2,3),1.3,.35); } }
      F.acc2+=dt; if(G&&G.burnt&&F.acc2>.4){ F.acc2=0; const CS=G.CS, R=F.r;
        for(let a=Math.floor((F.x-R)/CS);a<=Math.floor((F.x+R)/CS);a++) for(let b=Math.floor((F.z-R)/CS);b<=Math.floor((F.z+R)/CS);b++){
          const cx=(a+.5)*CS, cz=(b+.5)*CS; if(Math.hypot(cx-F.x,cz-F.z)>R) continue; const k=a*100003+b; if(!G.burnt.has(k)){ G.burnt.add(k); ch=true; } } } }
    if(ch&&G&&G.last) G.last.set(1e9,1e9);                                   // que el pasto 3D se rearme
  }
  { const _b=blast; blast=function(p,big){ const r=_b.apply(this,arguments);
      try{ if((big||1)>=.3&&Math.random()<.6) grassFire(p.x,p.z,rand(2.5,4.5)*Math.min(1.5,big||1)); }catch(e){} return r; }; }
  function tankFires(){ for(const t of tanks){ if(!t.dead||!t.burn||t._gfire) continue; t._gfire=1; grassFire(t.pos.x,t.pos.z,(t.R||2.6)+3); } }

  { const _ua=updateArty; updateArty=function(dt){ _ua(dt); updSnaps(dt); updFires(dt); if((updateArty._tf=(updateArty._tf||0)+dt)>1){ updateArty._tf=0; tankFires(); } }; }
  { const _cb=clearBattle; clearBattle=function(){
      for(const s of snaps){ scene.remove(s.stump); scene.remove(s.top); s.cmat.dispose(); if(s.lmat) s.lmat.dispose(); s.geos.forEach(g=>g.dispose()); s.stump.traverse(o=>{ if(o.geometry&&o!==s.stump.children[0]) o.geometry.dispose(); }); }
      snaps.length=0; fires.length=0; return _cb.apply(this,arguments); }; }
  window.arbolesPasto={snaps,fires,grassFire};
})();
