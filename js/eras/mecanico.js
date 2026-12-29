/* ---------- El tripulante que baja a reparar (29/12/2026) ----------
   Antes caminaba en línea recta desde el centro del tanque y atravesaba la carrocería. Ahora sale por una escotilla (se abre la tapa), pisa
   el borde del casco, salta al costado, da la vuelta caminando por afuera hasta el daño, trabaja y, antes de que termine la reparación,
   vuelve por el mismo camino y se mete. Si el arreglo sigue en otro lado (cañón → oruga), va caminando y no se teletransporta.
   Va después de escotillas.js (usa openHatch) y de rodillas.js. Reemplaza mechSync de 09-combate.js; las poses de trabajo son las suyas.
   Si se cancela la reparación vuelve corriendo y se mete (`huye`); el tanque no lo espera: si arranca rápido con él en el suelo, desaparece.
   Las posiciones van en coordenadas del tanque, así sirve en cuesta y para los tanques de otros jugadores. */
(()=>{
  const T_SUBE=.9, T_PISA=.5, T_BAJA=.6, VEL=2.5, V=(x,y,z)=>new THREE.Vector3(x,y,z), cl=v=>v<0?0:v>1?1:v, su=u=>u*u*(3-2*u);
  // recorrido alrededor del tanque: rectángulo de medio ancho a y medio largo b; s = distancia desde la esquina de atrás a la derecha
  const vuelta=(a,b)=>4*(a+b);
  function punto(s,a,b){ const P=vuelta(a,b); s=((s%P)+P)%P; if(s<2*b) return [-a,-b+s]; s-=2*b; if(s<2*a) return [-a+s,b]; s-=2*a; if(s<2*b) return [a,b-s]; s-=2*b; return [a-s,-b]; }
  function donde(x,z,a,b){ const dx=a-Math.abs(x), dz=b-Math.abs(z), cx=Math.max(-a,Math.min(a,x)), cz=Math.max(-b,Math.min(b,z));
    if(Math.abs(dx)<=Math.abs(dz)) return x<0?cz+b:2*b+2*a+(b-cz); return z>0?2*b+cx+a:4*b+2*a+(a-cx); }
  const corto=(d,P)=>{ d=((d%P)+P)%P; return d>P/2?d-P:d; };

  // ametralladora de los semiorugas: está arriba y al medio, se arregla parado al costado y no adelante del motor
  { const _ms=mechSpot; mechSpot=function(t){ const S=_ms(t); return S.face===Math.PI&&armaMG(t)?{lx:t.T.m.W/2+.7,lz:.5,face:-Math.PI/2,kneel:0}:S; }; }
  // altura del modelo (en coordenadas del tanque) en cada punto [x,z]: un solo recorrido de los triángulos, sin rayos (con rayos tardaba más de 100 ms)
  const _m=new THREE.Matrix4(), _i=new THREE.Matrix4(); let _w=new Float32Array(3e4);
  function alturas(t,Q){ const H=new Float32Array(Q.length), no=new Set([t.barrel,t.gunPivot,...(t.mgs||[]).map(q=>q&&q.base)]), n=Q.length; let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9; for(const q of Q){ x0=Math.min(x0,q[0]); x1=Math.max(x1,q[0]); z0=Math.min(z0,q[1]); z1=Math.max(z1,q[1]); }
    t.root.updateMatrixWorld(true); _i.copy(t.root.matrixWorld).invert();
    (function anda(o){ if(!o||!o.visible||no.has(o)) return; const u=o.userData||{}; if(u.crewFig||o.isMesh&&(u.tank||u.decal||u.collider)) return;
      if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&o.geometry&&o.geometry.attributes.position&&!(o.material&&(o.material.visible===false||o.material.transparent&&o.material.opacity<.3))){
        const P=o.geometry.attributes.position, I=o.geometry.index, c=P.count, e=_m.multiplyMatrices(_i,o.matrixWorld).elements, il=P.isInterleavedBufferAttribute; if(_w.length<c*3) _w=new Float32Array(c*3); const W=_w, A=P.array;
        for(let i=0,k=0;i<c;i++,k+=3){ const x=il?P.getX(i):A[k], y=il?P.getY(i):A[k+1], z=il?P.getZ(i):A[k+2]; W[k]=e[0]*x+e[4]*y+e[8]*z+e[12]; W[k+1]=e[1]*x+e[5]*y+e[9]*z+e[13]; W[k+2]=e[2]*x+e[6]*y+e[10]*z+e[14]; }
        const q=I?I.count:c, J=I?I.array:null; for(let i=0;i+2<q;i+=3){ const a=(J?J[i]:i)*3, b=(J?J[i+1]:i+1)*3, d=(J?J[i+2]:i+2)*3, ax=W[a], bx=W[b], cx=W[d]; if(ax<x0&&bx<x0&&cx<x0||ax>x1&&bx>x1&&cx>x1) continue; const az=W[a+2], bz=W[b+2], cz=W[d+2]; if(az<z0&&bz<z0&&cz<z0||az>z1&&bz>z1&&cz>z1) continue;
          const D=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz); if(Math.abs(D)<1e-7) continue; for(let r=0;r<n;r++){ const px=Q[r][0]-cx, pz=Q[r][1]-cz, g=((bz-cz)*px+(cx-bx)*pz)/D; if(g<-.001) continue; const h=((cz-az)*px+(ax-cx)*pz)/D; if(h<-.001||g+h>1.001) continue; const y=g*W[a+1]+h*W[b+1]+(1-g-h)*W[d+1]; if(y>H[r]) H[r]=y; } } }
      for(const c of o.children) anda(c); })(t.root); return H; }

  // por dónde sale: la escotilla de verdad más a mano (HATS) o, si no hay, el techo de la torre o del casco; en los descubiertos, por arriba del costado
  const NP=10;
  function salida(t,S){ const E=window.escotillas, M=t.T.m, W=M.W||3, L=M.L||6, lado=S.lx<0?-1:1, abierto=!!(t.crewFig&&t.crewFig.some(c=>c.seat==='gunner'))||M.ww1==='ht', tur=t.turret&&!t.turretOff?t.turret:null, u=V(); let h=null;
    t.root.updateMatrixWorld(true); const loc=(ob,x,z)=>t.root.worldToLocal(ob.localToWorld(V(x,0,z)));
    if(!abierto) t.root.traverse(o=>{ const hs=o.userData.hats; if(!hs) return; let en=false; for(let q=o;q;q=q.parent) if(q===t.turret) en=true; if(en&&!tur||u.set(0,1,0).transformDirection(o.matrixWorld).y<.7) return;
        for(const k of hs){ const l=t.root.worldToLocal(o.localToWorld(V(k[0],k[1],k[2]))), c=Math.abs(l.x-lado*W*.3)+Math.abs(l.z-S.lz)*.25; if(l.y>.7&&(!h||c<h.c)) h={c,ob:en?tur:t.root,l,r:Math.max(.2,Math.min(.3,k[3]||.25))}; } });
    if(!h){ const tw=M.tw||W*.8, ob=!abierto&&tur&&tur.children.length&&tw>.9?tur:t.root; h={ob,l:ob===tur?loc(tur,lado*tw*.2,-(M.tl||L*.45)*.1):V(lado*W*.24,0,-L*.08),r:.26}; }
    const l=h.l, z=Math.max(-L*.4,Math.min(L*.4,l.z)), bx=lado*W*.45, ax=lado*(W/2+.7), Q=[[l.x,l.z],[l.x+.14,l.z],[l.x-.14,l.z],[l.x,l.z+.14],[l.x,l.z-.14]];
    for(let i=0;i<=NP;i++) Q.push([l.x+(bx-l.x)*i/NP,l.z+(z-l.z)*i/NP]); for(let i=0;i<=NP;i++) Q.push([bx+(ax-bx)*i/NP,z]);
    let y; const H=alturas(t,Q), y0=[H[0],H[1],H[2],H[3],H[4]].sort((a,b)=>a-b)[2], pas=k=>{ const R=[]; for(let i=0;i<=NP;i++) R.push(Math.max(H[k+i],H[k+Math.max(0,i-1)],H[k+Math.min(NP,i+1)])); return R; };
    y=y0>.7?y0:Math.max(1.1,t.hTop||M.H||1.6); h.pA=pas(5); h.pB=pas(6+NP); if(abierto) y=Math.max(.9,...h.pA); h.pA[0]=y; h.b=V(bx,Math.max(.6,h.pA[NP]),z); h.pB[0]=h.b.y; const wl=t.root.localToWorld(V(l.x,y,l.z)); h.p=h.ob.worldToLocal(wl.clone()); h.g=null; h.lado=lado; h.z=z;
    if(!abierto&&y0>.7&&E&&E.openHatch){ const n=V((H[2]-H[1])/.28,1,(H[4]-H[3])/.28); if(Math.abs(n.x)>.5||Math.abs(n.z)>.5) n.set(0,1,0); n.normalize().transformDirection(t.root.matrixWorld).transformDirection(_i.copy(h.ob.matrixWorld).invert()); h.g=E.openHatch(t,h.ob,{p:h.p,n},h.r); }
    return h; }
  const perfil=(R,k)=>{ const f=k*NP, i=Math.min(NP-1,f|0); return R[i]+(R[i+1]-R[i])*(f-i); };
  function cierra(t,m){ const g=m.h&&m.h.g; if(!g) return; if(g.parent) g.parent.remove(g); if(t._hatches) t._hatches=t._hatches.filter(q=>q!==g); m.h.g=null; }
  function saca(t){ const m=t.mech; if(!m) return; cierra(t,m); scene.remove(m.g); t.mech=null; }

  function poseAire(p,k){ p.hip.position.y=.88; p.hip.rotation.x=.25; p.legL.rotation.x=-.7*k; p.legR.rotation.x=-.15*k; if(p.knee){ p.shinL.rotation.x=.9*k; p.shinR.rotation.x=.6*k; } p.armL.rotation.x=-.5-.7*k; p.armR.rotation.x=-.4; }
  function crea(t){ const P=personMesh({kind:'crew',team:t.team,nat:t.crew&&t.crew.nation}); P.g.userData.mech=true; scene.add(P.g); if(P.parts.wep) P.parts.wep.visible=false;
    const tb=new THREE.Group(); box(tb,.42,.18,.2,0,.09,0,toolMat); box(tb,.3,.04,.04,0,.22,0,darkMat); P.g.add(tb); P.tool=tb;
    P.h=salida(t,mechSpot(t)); P.f='sube'; P.T=0; P.ry=P.h.lado*Math.PI/2; t.mechA=0; return P; }

  mechSync=function(t){ const want=t.repairT>0&&!t.dead;
    if(!want){ const m=t.mech; if(!m) return; const piso=m.f==='camina'||m.f==='trabaja';
      // cancelada (o terminada sin que llegara): vuelve corriendo y se mete. Si el tanque arranca rápido con él en el suelo, no lo sigue por el aire: se quita
      if(t.dead||(m.f==='entra'&&m.T>=T_SUBE)||m.f==='sube'&&m.T<.25||piso&&Math.abs(t.speed||0)>5){ saca(t); return; }
      if(!m.huye){ m.huye=m.vuelve=1; if(m.f==='sube'){ m.f='entra'; m.T=Math.max(0,T_SUBE-m.T); } else if(m.f==='pisa'){ m.f='mete'; m.T=Math.max(0,T_PISA-m.T); } } }
    else if(t.mech&&t.mech.huye){ const m=t.mech; m.huye=m.vuelve=0; }    // volvió a pedir la reparación mientras corría
    if(!t.mech) t.mech=crea(t);
    const m=t.mech, g=m.g, p=m.parts, M=t.T.m, S=mechSpot(t), h=m.h, dt=m.t0===undefined?0:Math.min(.1,Math.max(0,now-m.t0)); m.t0=now; const V0=m.huye?5.2:VEL; m.T+=dt*(m.huye?1.5:1); t.mechA+=dt*9;
    const a=(M.W||3)/2+.7, b=(M.L||6)/2+.78, P=vuelta(a,b), pie=donde(h.lado*a,h.z,a,b), aqui=()=>{ const [x,z]=punto(m.s,a,b); return [x,z]; };
    const enSuelo=(x,z)=>{ const c=Math.cos(t.heading), s=Math.sin(t.heading), X=t.pos.x+x*c+z*s, Z=t.pos.z-x*s+z*c; return V(X,heightAt(X,Z),Z); };
    const esc=()=>h.ob.localToWorld(h.p.clone()), bor=()=>t.root.localToWorld(h.b.clone()), sue=()=>enSuelo(h.lado*a,h.z);
    // el salto nunca pasa por debajo del modelo: si la curva queda más abajo que el techo en ese punto, pisa arriba
    const salto=(A,B,k,al,R,inv)=>{ const q=su(k); g.position.lerpVectors(A,B,q); { const e=inv?1-Math.pow(1-k,2.6):Math.pow(k,2.6); g.position.y=A.y+(B.y-A.y)*e+al*Math.sin(Math.PI*k); }   // sube primero y avanza después (al bajar, al revés)
      const l=t.root.worldToLocal(g.position.clone()), y=perfil(R,inv?1-q:q)+.02; if(l.y<y&&y>.5){ l.y=y; g.position.copy(t.root.localToWorld(l)); } poseAire(p,Math.sin(Math.PI*k)); };
    // cuándo tiene que volver: lo que falta de arreglo alcanza justo para el camino (solo si se sabe el tiempo: los tanques ajenos online no lo mandan)
    if(!m.vuelve&&t.repairMax>1&&t.repairT<t.repairMax){ const d=m.s===undefined?0:Math.abs(corto(pie-m.s,P)), rit=1+.6*Math.min(3,t.engN||0); if(t.repairT/rit<d/VEL+T_SUBE+T_PISA+T_BAJA+.35&&(m.f==='camina'||m.f==='trabaja')) m.vuelve=1; }
    let rumbo=h.lado*Math.PI/2; p.hip.rotation.y=0; m.tool.position.set(.28,.62,.05); m.tool.visible=true; g.rotation.x=0;
    if(m.f==='sube'||m.f==='entra'){ const ida=m.f==='sube', k=cl(m.T/T_SUBE), q=ida?k:1-k; g.position.copy(esc()); g.position.y-=1.5*(1-su(q)); p.hip.position.y=.88; p.hip.rotation.x=0; p.legL.rotation.x=p.legR.rotation.x=0; if(window.PIERNAS) PIERNAS(p,'pie'); p.armL.rotation.x=p.armR.rotation.x=-2.3*(1-q)-.3; m.tool.visible=q>.6;
      g.visible=ida||k<1; if(k>=1){ if(ida){ m.f='pisa'; m.T=0; } else if(want&&!m.vuelve){ m.f='sube'; m.T=0; } } }
    else if(m.f==='pisa'){ const k=cl(m.T/T_PISA); salto(esc(),bor(),k,.18,h.pA); if(k>=1){ m.f='baja'; m.T=0; } }
    else if(m.f==='baja'){ const k=cl(m.T/T_BAJA); salto(bor(),sue(),k,.3,h.pB); if(k>=1){ m.f='camina'; m.T=0; m.s=pie; } }
    else if(m.f==='trepa'){ const k=cl(m.T/T_BAJA); salto(sue(),bor(),k,.35,h.pB,1); rumbo+=Math.PI; if(k>=1){ m.f='mete'; m.T=0; } }
    else if(m.f==='mete'){ const k=cl(m.T/T_PISA); salto(bor(),esc(),k,.2,h.pA,1); rumbo+=Math.PI; if(k>=1){ m.f='entra'; m.T=0; } }
    else { const meta=m.vuelve?pie:donde(S.lx,S.lz,a,b), d=corto(meta-m.s,P), paso=V0*dt;
      if(Math.abs(d)>.03){ m.f='camina'; const o=aqui(); m.s+=Math.abs(d)<=paso?d:Math.sign(d)*paso; const n=aqui(), dx=n[0]-o[0], dz=n[1]-o[1]; rumbo=Math.hypot(dx,dz)>1e-5?Math.atan2(dx,dz):m.ry; m.bob=(m.bob||0)+dt*(m.huye?12:7);
        const w=Math.sin(m.bob); g.position.copy(enSuelo(n[0],n[1])); p.hip.position.y=.88; p.hip.rotation.x=m.huye?.28:.1; p.legL.rotation.x=w*.6; p.legR.rotation.x=-w*.6; if(window.PIERNAS) PIERNAS(p,'anda',V0,m.bob,m.huye?12:7); p.armL.rotation.x=-.2-w*.4; p.armR.rotation.x=-.25; }
      else if(m.vuelve){ m.f='trepa'; m.T=0; rumbo=m.ry; g.position.copy(sue()); }
      else { m.f='trabaja'; const n=aqui(); g.position.copy(enSuelo(n[0],n[1])); rumbo=S.face;
        if(S.kneel){ p.hip.position.y=.5; p.hip.rotation.x=.55; p.legL.rotation.x=-1.3; p.legR.rotation.x=-.4; if(window.PIERNAS) PIERNAS(p,'rod'); p.armR.rotation.x=-1.5+Math.sin(t.mechA)*.7; p.armL.rotation.x=-1.0+Math.sin(t.mechA*.5)*.15; m.tool.position.set(-.45,0,.25); }
        else { p.hip.position.y=.88; p.hip.rotation.x=.35; p.legL.rotation.x=-.15; p.legR.rotation.x=.1; if(window.PIERNAS) PIERNAS(p,'arma'); p.armR.rotation.x=-1.9+Math.sin(t.mechA)*.45; p.armL.rotation.x=-1.7+Math.cos(t.mechA*.8)*.25; m.tool.position.set(-.5,0,.15); } } }
    { let d=rumbo-m.ry; d=Math.atan2(Math.sin(d),Math.cos(d)); m.ry+=d*Math.min(1,dt*10); } g.rotation.y=t.heading+m.ry;
    if(m.f!=='trabaja') t._toolT=now+.2;                                 // las herramientas suenan solo cuando trabaja
  };
  // si lo matan arriba del tanque o en el aire, el cuerpo queda en el suelo al costado (no flotando cuando el tanque se va)
  { const _mk=mechKill; mechKill=function(t){ const m=t.mech; if(m){ if(m.f==='sube'||m.f==='entra') return; cierra(t,m); if(m.f!=='camina'&&m.f!=='trabaja'){ const M=t.T.m, x=m.h.lado*((M.W||3)/2+.9), z=m.h.z, c=Math.cos(t.heading), s=Math.sin(t.heading); m.g.position.set(t.pos.x+x*c+z*s,0,t.pos.z-x*s+z*c); m.g.position.y=heightAt(m.g.position.x,m.g.position.z); } } return _mk.apply(this,arguments); }; }
  { const _rt=removeTank; removeTank=function(t){ if(t&&t.mech) cierra(t,t.mech); return _rt.apply(this,arguments); }; }
  { const _d=destroy; destroy=function(t){ if(t&&t.mech) cierra(t,t.mech); return _d.apply(this,arguments); }; }
  window.MECANICO={punto,donde,vuelta};
})();
