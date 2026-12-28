/* ---------- La tripulación en el garaje (28/12/2026, pedido de Sebastián) ----------
   "Cuando escojamos tripulación que haya una animación de la tripulación yendo al tanque y equipándolo; al salir a la batalla, que muestre
   cuando suben y ahí se marcha a ella." Va después de hangar-vida.js (personas y poses) y antes de garaje.js.
   · TRIPGAR.equipar(t): vienen caminando desde el taller con munición, herramientas y la planilla; uno le pasa los proyectiles al que está
     arriba de la torre, otro revisa las orugas, otro controla; al final forman al frente del tanque. ~12 s, se saltea con un toque o Esc.
     Sale al entrenar la tripulación de un tanque nuevo, al mejorarla y la primera vez que tocás "Listo" con cada tanque.
   · TRIPGAR.subir(t): corren al tanque, trepan por el costado y entran por las escotillas; lo usa la salida a la misión (garaje.js).
   La altura del tanque bajo los pies se mide con rayos sobre la malla (sirve para todos los modelos). */
(()=>{
  const T2=(es,en)=>window.LANG==='en'?en:es, cl=u=>u<0?0:u>1?1:u, ease=u=>u*u*(3-2*u), HV=()=>window.HANGAR_VIDA;
  const rc=new THREE.Raycaster(), dn=new THREE.Vector3(0,-1,0), v0=new THREE.Vector3();
  // altura de lo que hay en (x,z): el tanque (sin antenas ni caños: se toma el más alto de un pie de 24 cm salvo puntas) o el piso
  const visto=o=>{ for(let q=o;q&&q!==hg.sc;q=q.parent) if(!q.visible||q.userData&&(q.userData.crewFig||q.userData.decal||q.userData.tank)&&q!==E.t&&q.isMesh) return false; return !(o.material&&o.material.visible===false); };
  function alto(t,x,z){ const L=[]; for(const [a,b] of [[0,0],[.12,0],[-.12,0],[0,.12],[0,-.12]]){ rc.set(v0.set(x+a,9,z+b),dn); rc.far=9; const h=rc.intersectObject(t.root,true).find(q=>visto(q.object)); L.push(h?h.point.y:0); } L.sort((a,b)=>a-b); return L[2]; }
  const nMax=t=>Math.max(2,Math.min(4,(t.crewM||[]).length||4));
  function gente(t,nat,n){ const H=HV(); if(!H||!H.V.root||!H.person) return null; const L=[]; for(let i=0;i<n;i++){ const P=H.person('crew',nat); if(!P) break; const q=H.V.people.indexOf(P); if(q>=0) H.V.people.splice(q,1); H.V.root.remove(P.g); hg.sc.add(P.g); P.ph=i*1.7; L.push(P); } if(L.length) baston(0); return L.length?L:null; }
  const baston=v=>{ try{ const b=hg.sc.getObjectByName('bastones'); if(!b) return; if(!v) b.userData.v=b.visible; b.visible=v?b.userData.v!==false&&b.userData.v:false; }catch(e){} };   // los bastones de Navidad quedan delante de la cámara
  const sacar=L=>{ baston(1); for(const P of L) if(P.g.parent) P.g.parent.remove(P.g); };
  const mira=(P,a,dt)=>{ let d=a-P.g.rotation.y; d=Math.atan2(Math.sin(d),Math.cos(d)); P.g.rotation.y+=d*Math.min(1,dt*8); };
  // un paso hacia (x,z) por el piso; true al llegar
  function ir(P,x,z,v,dt){ const g=P.g.position, dx=x-g.x, dz=z-g.z, d=Math.hypot(dx,dz); if(d<.06) return true; const q=Math.min(d,v*dt); g.x+=dx/d*q; g.z+=dz/d*q; mira(P,Math.atan2(dx,dz),dt); P.mode='walk'; HV().pose(P,dt,v); return false; }
  // trepar: del costado al destino por arriba del tanque. C = {pts:[[x,y,z]…]} medido una vez
  function camino(t,x0,z0,x1,z1){ t.root.updateMatrixWorld(true); const pts=[], N=9; let y=0; for(let i=0;i<=N;i++){ const u=i/N, x=x0+(x1-x0)*u, z=z0+(z1-z0)*u; y=alto(t,x,z); pts.push([x,y,z]); }
    let L=0; pts.forEach((p,i)=>{ if(i) L+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1],p[2]-pts[i-1][2]); p[3]=L; }); return {pts,L}; }
  function trepar(P,C,s,dt){ const Q=C.pts; let i=1; while(i<Q.length-1&&Q[i][3]<s) i++; const a=Q[i-1], b=Q[i], u=cl((s-a[3])/Math.max(.001,b[3]-a[3])); P.g.position.set(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u); mira(P,Math.atan2(Q[Q.length-1][0]-Q[0][0],Q[Q.length-1][2]-Q[0][2]),dt);
    const sube=b[1]-a[1]>.25, p=P.p; P.mode='walk'; HV().pose(P,dt,sube?0:1.5);
    if(sube&&p.legL){ P.ph+=dt*7; const k=Math.sin(P.ph); p.armL.rotation.x=-2.3+k*.5; p.armR.rotation.x=-2.3-k*.5; p.legL.rotation.x=-.75+k*.6; p.legR.rotation.x=-.75-k*.6; if(p.torso) p.torso.rotation.x=.25; } }
  const datos=t=>{ const M=t.T.m, tp=t.turret?t.turret.position:{x:0,z:0}; return {M,W:M.W/2,tz:tp.z||0,L:M.L}; };

  // ---- subir ----
  function subir(t,nat){ try{ if(!t||t.T.static||t.T.support) return null; const D=datos(t), P=gente(t,nat,nMax(t)); if(!P) return null;
      const G=P.map((p,i)=>{ const con=i===0&&P.length>1, zi=con?D.L*.22:D.tz+[0,.15,-.75,.75][i], x0=D.W+.42, hx=con?.42:[0,.36,-.36,.1][i], hz=con?D.L*.24:D.tz+[0,-.12,-.18,.3][i];
        p.g.position.set(D.W+3.6+i*.55,0,D.L*.42+1.4-i*.95); p.g.rotation.y=-Math.PI/2; return {p,e:0,s:0,w:i*.32,x0,zi,C:camino(t,x0,zi,hx,hz),d:0}; });
      const o={listo:0,T:0,step(dt){ o.T+=dt; let n=0; for(const g of G){ if(g.e===3){ n++; continue; } if(g.w>0){ g.w-=dt; HV().pose(g.p,dt,0); continue; }
            if(g.e===0){ if(ir(g.p,g.x0,g.zi,2.6,dt)) g.e=1; } else if(g.e===1){ g.s+=dt*2.1; trepar(g.p,g.C,g.s,dt); if(g.s>=g.C.L) g.e=2; }
            else { g.d+=dt*1.9; const q=g.C.pts[g.C.pts.length-1]; g.p.mode='idle'; HV().pose(g.p,dt,0); g.p.g.position.y=q[1]-g.d; if(g.d>1.75){ g.e=3; g.p.g.visible=false; } } }
          o.listo=n/G.length; return n<G.length&&o.T<12; },fin(){ sacar(P); }}; return o; }catch(e){ console.warn('tripulación al tanque',e); return null; } }

  // ---- equipar ----
  const E={on:false}; const tag=document.createElement('div'); tag.setAttribute('data-notr',''); tag.style.cssText='position:fixed;left:50%;top:9%;transform:translateX(-50%);z-index:60;text-align:center;color:#fff;pointer-events:none;text-shadow:0 2px 6px #000,0 0 2px #000;display:none'; document.body.appendChild(tag);
  const MB=new THREE.MeshStandardMaterial({color:0xb8923e,metalness:.6,roughness:.35}), MP=new THREE.MeshStandardMaterial({color:0x3a3f36,roughness:.6});
  function proyectil(){ const g=new THREE.Group(), a=new THREE.Mesh(new THREE.CylinderGeometry(.05,.055,.5,14),MB), b=new THREE.Mesh(new THREE.ConeGeometry(.048,.24,14),MP); b.position.y=.37; g.add(a,b); g.traverse(o=>o.castShadow=true); return g; }
  function equipar(t){ if(E.on||!t||t.T.static||!hangarOn()||!hg||hg.obj!==t||/\b(llega|taller)\b/.test(document.body.className)) return false; let P=null; try{ const k=t.key, nat=VEH[k].nation, D=datos(t); P=gente(t,nat,4); if(!P||P.length<4){ if(P) sacar(P); return false; }
      const H=HV(); H.hold(P[0],'crate'); H.hold(P[1],'wrench'); H.hold(P[2],'clip');
      P.forEach((p,i)=>{ p.g.position.set(D.W+9.5+i*.9,0,D.L*.5+3.5-i*1.1); p.g.rotation.y=-Math.PI/2; });
      const x0=D.W+.42, C=camino(t,x0,D.tz-.8,D.W*.45,D.tz-.2), pile=new THREE.Group(); for(let i=0;i<3;i++){ const q=proyectil(); q.position.set(D.W+1.35+i*.2,.25,D.tz+.75); pile.add(q); } pile.visible=false; hg.sc.add(pile); const sh=proyectil(); sh.visible=false; hg.sc.add(sh);
      Object.assign(E,{on:true,t,P,D,C,T:0,st:[0,0,0,0],s:0,pile,sh,n:0,ct:0,cp:hg.cam.position.clone(),cl:new THREE.Vector3(0,D.M.H*.45,0)});
      document.body.classList.add('llega'); tag.style.display='block'; tag.innerHTML=`<div style="font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#ffd47a">${T2('La tripulación equipa el tanque','The crew gets the tank ready')}</div><div style="font-size:30px;font-weight:800">${VEH[k].label}</div><div style="font-size:12px;opacity:.75;margin-top:4px">${T2('Tocá para saltear','Click to skip')}</div>`; return true; }
    catch(e){ console.warn('equipar',e); if(P) sacar(P); return false; } }
  function finE(){ if(!E.on) return; E.on=false; sacar(E.P); for(const o of [E.pile,E.sh]) if(o.parent) o.parent.remove(o); document.body.classList.remove('llega'); tag.style.display='none'; if(hg){ hg.idle=0; } }
  const FORMA=8.6, FIN=12.2;
  function stepE(dt){ const {t,P,D,C}=E, H=HV(); if(!hangarOn()||hg.obj!==t){ finE(); return; } E.T+=dt; const T=E.T, forma=T>FORMA, x0=D.W+.42;
    const fila=i=>[D.W*.2+1.9-i*.95,D.L*.5+2.6+i*.15];
    P.forEach((p,i)=>{ if(forma&&i!==3){ if(p.carry==='crate') p.carry=null; const [fx,fz]=fila(i); if(ir(p,fx,fz,2.2,dt)){ mira(p,.75,dt); p.mode='idle'; H.pose(p,dt,0); if(p.p.armR){ const u=cl((T-FORMA-2)/.4)*cl((FIN-.3-T)/.4); p.p.armR.rotation.x=-2.2*u; p.p.armR.rotation.z=-.5*u; } } return; }   // forman y saludan
      if(i===0){ // munición: deja el cajón y pasa los proyectiles para arriba
        if(!E.st[0]){ if(ir(p,x0+.75,D.tz+.35,1.9,dt)){ E.st[0]=1; p.carry=null; E.pile.visible=true; for(const c of [...p.p.torso.children]) if(c.type==='Group') { p.p.torso.remove(c); c.position.set(D.W+1.55,.17,D.tz+.75); c.scale.setScalar(1.25); E.pile.add(c); } } }
        else { mira(p,-Math.PI/2,dt); p.mode='idle'; H.pose(p,dt,0); if(E.st[3]>=2&&E.n<3){ E.ct+=dt; const u=E.ct/1.25, a=ease(cl(u)); E.sh.visible=true; p.p.armL.rotation.x=p.p.armR.rotation.x=-.7-1.7*a; const up=P[3].g.position; E.sh.position.set(D.W+.95+(up.x+.3-D.W-.95)*a,.95+(up.y+.85-.95)*a,D.tz+.35+(up.z-D.tz-.35)*a); E.sh.rotation.z=.9*(1-a); if(u>=1){ E.n++; E.ct=0; if(E.pile.children[0]&&E.n<=3) E.pile.children[E.n-1].visible=false; } } else E.sh.visible=false; } }
      else if(i===1){ if(!E.st[1]){ if(ir(p,D.W+.62,-D.L*.2,2,dt)) E.st[1]=1; } else { mira(p,-Math.PI/2,dt); p.mode='weld'; H.pose(p,dt,0); p.p.armR.rotation.x=-1.1+Math.sin(p.ph*4)*.35; } }          // ajusta la oruga
      else if(i===2){ if(!E.st[2]){ if(ir(p,D.W+1.5,D.L*.5+.9,1.7,dt)) E.st[2]=1; } else { mira(p,-2.3,dt); p.mode='clip'; H.pose(p,dt,0); } }                                                       // controla
      else { if(!E.st[3]){ if(ir(p,C.pts[0][0],C.pts[0][2],2.6,dt)) E.st[3]=1; } else if(E.st[3]===1){ E.s+=dt*2; trepar(p,C,E.s,dt); if(E.s>=C.L) E.st[3]=2; }                                          // arriba: recibe y guarda
        else { mira(p,Math.PI/2,dt); p.mode=forma?'look':'work'; H.pose(p,dt,0); } } });
    if(forma) E.sh.visible=false;
    const M=D.M, R=M.L*.8+4.6, a=forma?.62:1.02-.1*Math.sin(T*.3), rr=forma?R*1.05:R, k=Math.min(1,dt*1.5), W=innerWidth, h=innerHeight, c=hg.cam;
    E.cp.lerp(new THREE.Vector3(Math.sin(a)*rr+.8,forma?2.3:3.2,Math.cos(a)*rr),k); E.cl.lerp(new THREE.Vector3(forma?.6:1,M.H*.5,forma?D.L*.25:0),k); c.aspect=W/h; c.position.copy(E.cp); c.lookAt(E.cl); c.setViewOffset(W,h,0,h*.04,W,h); c.updateProjectionMatrix();
    if(T>FIN) finE(); }
  { const _r=hgRender; hgRender=function(dt){ if(E.on&&hg&&hg.obj){ try{ stepE(Math.min(dt,.1)); }catch(e){ console.warn('equipar',e); finE(); } if(E.on){ const sm=renderer.shadowMap.enabled; renderer.shadowMap.enabled=true; renderer.render(hg.sc,hg.cam); renderer.shadowMap.enabled=sm; return true; } } return _r.apply(this,arguments); }; }
  const skip=e=>{ if(E.on&&E.T>.4){ e.preventDefault(); e.stopPropagation(); finE(); } };
  document.addEventListener('pointerdown',skip,true); document.addEventListener('keydown',e=>{ if(e.key==='Escape') skip(e); },true);
  window.TRIPGAR={subir,equipar,E,fin:finE};
})();
