/* ---------- La tripulación en el garaje (28/12/2026, pedidos de Sebastián) ----------
   Va después de hangar-vida.js (personas y poses) y antes de garaje.js. Rehecha el 28/12 ("los proyectiles no los agarra de la caja, el de
   arriba no se ve dónde lo pone, la caja no se vacía, tiene que estar la cantidad correspondiente al tanque y al salir a la batalla deberían
   entrar desde donde están, cada uno por donde le corresponde"):
   · TRIPGAR.trabajar(t): alrededor del tanque está la tripulación REAL (crewReal o crew), los mismos todo el tiempo. Uno saca los proyectiles
     del cajón y los pasa; el de arriba los recibe y los baja por la escotilla abierta; el cajón se vacía y va a buscar otro a la tarima.
     Con 3 o más hay uno ADENTRO que recibe cada proyectil y lo acomoda: en los cerrados baja con él por la escotilla; en los descubiertos lo
     pone en el estante, que arranca vacío y se va llenando (las mallas con userData.muni; `_hgArma` las deja sueltas solo en el hangar).
     Con 4 o más, uno carga combustible (tambor con bomba, manguera y varilla para medir). Los demás ajustan la oruga, el conductor asoma…
   · TRIPGAR.equipar(t): llegan caminando, equipan el tanque, forman y saludan. Se saltea con un toque o Esc.
   · TRIPGAR.subir(t): cada uno deja lo suyo, trepa desde donde está y entra por SU escotilla, que se cierra (la usa la salida, garaje.js).
   Las manos van con codo (armIK) al lugar exacto del proyectil o de la caja: `agarra` agacha a la persona lo justo para llegar.
   Las alturas salen de un mapa del techo del tanque (`mapa`, un solo recorrido de los triángulos) y las escotillas de HATS (las anotan los
   modelos) o, si no hay, de lo que sobresale del techo de la torre. */
(()=>{
  const T2=(es,en)=>window.LANG==='en'?en:es, cl=u=>u<0?0:u>1?1:u, ease=u=>u*u*(3-2*u), HV=()=>window.HANGAR_VIDA, V3=(x,y,z)=>new THREE.Vector3(x,y,z), UP=V3(0,1,0), med=L=>{ L.sort((a,b)=>a-b); return L[L.length>>1]; };
  // ---------------- mapa de alturas del tanque (celdas de 4 cm) ----------------
  const CE=.04;
  // torre oscilante (SK-105, Patagón): la mitad de arriba cuelga del pivote del cañón, así que ahí el pivote sí es techo
  const osc=t=>{ let o=false; if(t.gunPivot) t.gunPivot.traverse(q=>{ if(q.userData.turShell) o=true; }); return o; };
  function mapa(t){ if(t._mapaG) return t._mapaG; const M=t.T.m, X=M.W/2+.6, Z=Math.max(M.L/2,3)+1, nx=Math.ceil(2*X/CE), nz=Math.ceil(2*Z/CE), H=new Float32Array(nx*nz), no=new Set([t.barrel,osc(t)?null:t.gunPivot,...(t.mgs||[]).map(m=>m&&m.base)]), m4=new THREE.Matrix4(), v=V3(0,0,0);
    const malla=(g,mw)=>{ const P=g.attributes.position, I=g.index, n=P.count, W=new Float32Array(n*3); for(let i=0;i<n;i++){ v.fromBufferAttribute(P,i).applyMatrix4(mw); W[i*3]=(v.x+X)/CE; W[i*3+1]=v.y; W[i*3+2]=(v.z+Z)/CE; }
      const q=I?I.count:n; for(let i=0;i<q;i+=3){ const a=(I?I.getX(i):i)*3, b=(I?I.getX(i+1):i+1)*3, c=(I?I.getX(i+2):i+2)*3, ax=W[a], az=W[a+2], bx=W[b], bz=W[b+2], cx=W[c], cz=W[c+2], d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz); if(Math.abs(d)<1e-6) continue;
        const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)), x1=Math.min(nx-1,Math.floor(Math.max(ax,bx,cx)-.5)), z0=Math.max(0,Math.ceil(Math.min(az,bz,cz)-.5)), z1=Math.min(nz-1,Math.floor(Math.max(az,bz,cz)-.5));
        for(let z=z0;z<=z1;z++) for(let x=x0;x<=x1;x++){ const px=x+.5, pz=z+.5, u=((bz-cz)*(px-cx)+(cx-bx)*(pz-cz))/d, w=((cz-az)*(px-cx)+(ax-cx)*(pz-cz))/d; if(u<-.001||w<-.001||u+w>1.001) continue; const y=u*W[a+1]+w*W[b+1]+(1-u-w)*W[c+1], k=z*nx+x; if(y>H[k]) H[k]=y; } } };
    t.root.updateMatrixWorld(true);
    (function walk(o){ if(!o||!o.visible||no.has(o)) return; const u=o.userData||{}; if(u.crewFig||o.isMesh&&(u.tank||u.decal||u.collider)) return;
      if(o.isMesh&&!o.isSkinnedMesh&&o.geometry&&o.geometry.attributes.position&&!(o.material&&(o.material.visible===false||o.material.transparent&&o.material.opacity<.3))){ if(o.isInstancedMesh){ if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if(o.geometry.boundingSphere.radius>.12) for(let i=0;i<o.count;i++){ o.getMatrixAt(i,m4); malla(o.geometry,m4.premultiply(o.matrixWorld)); } } else malla(o.geometry,o.matrixWorld); }
      for(const c of o.children) walk(c); })(t.root);
    const h=(x,z)=>{ const i=Math.floor((x+X)/CE), k=Math.floor((z+Z)/CE); return i<0||k<0||i>=nx||k>=nz?0:H[k*nx+i]; };
    return t._mapaG={h,alto:(x,z)=>med([h(x,z),h(x+.1,z),h(x-.1,z),h(x,z+.1),h(x,z-.1)])}; }
  const alto=(t,x,z)=>mapa(t).alto(x,z);
  // disco de radio r: altura del medio y cuánto varía
  const RINGS=[[0,0]]; for(const r of [.09,.18]) for(let i=0;i<8;i++) RINGS.push([Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r]);
  function disco(m,x,z,k=1){ const L=RINGS.map(q=>m.h(x+q[0]*k,z+q[1]*k)).sort((a,b)=>a-b); return {y:L[8],s:L[14]-L[2]}; }
  // cúpula o tapa redonda, aunque sea abombada: alturas parejas en cada aro (no entre el medio y el borde). y = arriba de todo, b = borde
  const AR=[.07,.14,.21]; function redondo(m,x,z){ let s=0, y=m.h(x,z), b=y; for(const r of AR){ const L=[]; for(let i=0;i<10;i++) L.push(m.h(x+Math.cos(i*.628)*r,z+Math.sin(i*.628)*r)); L.sort((a,b)=>a-b); s=Math.max(s,L[8]-L[1]); y=Math.max(y,L[8]); b=L[5]; } return {y,b,s:Math.max(s,(y-b)*.35)}; }
  const borde=(m,x,z,r)=>{ const L=[]; for(let i=0;i<10;i++) L.push(m.h(x+Math.cos(i*.628)*r,z+Math.sin(i*.628)*r)); return med(L); };
  const datos=t=>{ const M=t.T.m, tp=t.turret?t.turret.position:{z:0}; return {M,W:M.W/2,tz:tp.z||0,L:M.L}; };

  // ---------------- escotillas: {x,y,z,r}. TC jefe y apuntador, TL cargador, HD conductor, HC ayudante ----------------
  function escotillas(t){ if(t._escG) return t._escG; const R0={}; const m=mapa(t), D=datos(t), M=D.M, T=[], C=[], u=V3(0,0,0), abierta=!!(t.crewFig&&t.crewFig.some(c=>c.seat==='gunner')), tur=t.turret&&t.turret.children.length&&(M.tw||0)>.6;
    t.root.traverse(o=>{ const hs=o.userData.hats; if(!hs) return; if(u.set(0,1,0).transformDirection(o.matrixWorld).y<.75) return; let ent=false; for(let q=o;q;q=q.parent) if(q===t.turret) ent=true;
      for(const h of hs){ const w=o.localToWorld(V3(h[0],h[1],h[2])), d=disco(m,w.x,w.z), e={x:w.x,y:d.y,z:w.z,r:Math.max(.2,Math.min(.3,h[3])),o:'hats'}; if(d.y<.7) continue; const L=ent?T:C; if(!L.some(q=>Math.hypot(q.x-e.x,q.z-e.z)<.3)) L.push(e); } });
    // la parte de la torre que vuela por afuera del aro (el cesto de atrás: munición o cargador automático): ahí no se para nadie, se le verían las piernas por abajo
    const cxT=t.turret?t.turret.position.x:0, aro=(M.tw||0)*.42, ab0=V3(0,0,0), arr=V3(0,1,0), mT=[], fuera=(x,z)=>{ if(!tur||Math.hypot(x-cxT,z-D.tz)<=aro) return false; if(!mT.length) t.turret.traverse(o=>{ if(o.isMesh&&!o.isSkinnedMesh&&o.visible&&o.geometry.attributes.position&&!(o.userData.tank||o.userData.collider||o.userData.crewFig)) mT.push(o); });
      const y0=(M.deck||M.w2&&M.w2.deck||t.turret.position.y)-.05, h=new THREE.Raycaster(ab0.set(x,y0,z),arr,0,3).intersectObjects(mT,false)[0]; return !!h&&h.distance>.17; };
    { const q=T.filter(h=>!fuera(h.x,h.z)); if(q.length<T.length){ R0.fuera=T.length-q.length; T.length=0; T.push(...q); } }
    const tw=M.tw||D.W, tl=M.tl||D.L*.4, ry=t.turret?t.turret.rotation.y:0, cx=t.turret?t.turret.position.x:0, loc=(x,z)=>[cx+x*Math.cos(ry)+z*Math.sin(ry),D.tz-x*Math.sin(ry)+z*Math.cos(ry)];
    let TC=null, TL=null; const R=Object.assign(R0,{abierta});
    if(abierta){ const w=(sx)=>{ const [x,z]=loc(sx*tw*.24,-tl*.12); let y=0; for(let i=0;i<14;i++) y=Math.max(y,m.alto(x+Math.sign(sx)*i*.06,z)); return {x,y:Math.max(y,1.4),z,r:.3,ab:1}; }; TC=w(-1); TL=w(1); }
    else { if(tur){ if(T.length) TC=T.slice().sort((a,b)=>b.y+b.r*.6-a.y-a.r*.6)[0];
          else { let b=null; for(let lx=-tw*.42;lx<=tw*.42;lx+=.06) for(let lz=-tl*.45;lz<=tl*.3;lz+=.06){ const [x,z]=loc(lx,lz), d=redondo(m,x,z); if(d.s>.075||d.y<1||fuera(x,z)) continue; const bu=Math.min(.35,Math.max(0,d.y-borde(m,x,z,.44))), c=d.y+bu*2-d.s*2-Math.abs(lz)*.05; if(!b||c>b.c) b={c,x,y:d.y,z,r:.25,o:'cupula',f:d.y-d.b}; } TC=b; }
          if(TC){ TL=T.find(q=>q!==TC); if(!TL&&tw>1.35){ let b=null; const dx=TC.x-cx, s=Math.abs(dx)<.15?1:-Math.sign(dx); for(const ax of [.24,.18,.3,.12]) for(const dz of [0,-.15,.15,-.3,.3]){ const x=cx+s*tw*ax, z=TC.z+dz; if(Math.hypot(x-TC.x,z-TC.z)<.52||fuera(x,z)) continue; const d=disco(m,x,z), c=d.s*6+Math.abs(dz)*.5+Math.abs(ax-.24); if(d.y<TC.y-.75||d.s>.12) continue; if(!b||c<b.c) b={c,x,y:d.y,z,r:.24}; } TL=b; } } }
      if(!TC){ const q=C.filter(c=>c.z<D.L*.25).sort((a,b)=>b.y-a.y||Math.abs(a.z)-Math.abs(b.z))[0]; if(q) TC=q; else { let b=null; for(let x=-D.W*.55;x<=D.W*.55;x+=.08) for(let z=-D.L*.25;z<=D.L*.25;z+=.08){ const d=disco(m,x,z), c=d.y-d.s*5-Math.hypot(x+D.W*.3,z)*.12; if(d.y>.8&&(!b||c>b.c)) b={c,x,y:d.y,z,r:.25}; } TC=b; } } }
    if(!TC) TC={x:0,y:Math.max(1,alto(t,0,D.tz)),z:D.tz,r:.25}; R.TC=TC; R.TL=TL||TC;
    let F=C.filter(c=>c!==TC&&c.z>Math.max(0,D.tz-.2)&&c.y<TC.y+.05).sort((a,b)=>b.z-a.z).slice(0,2);
    if(!F.length){ for(const s of [-1,1]){ let b=null; for(let ax=.14;ax<=.34;ax+=.05) for(let z=D.L*.14;z<=D.L*.4;z+=.06){ const x=s*ax*M.W, d=disco(m,x,z), c=d.s*8+Math.abs(ax-.24)-(tur?0:d.y*.6); if(tur){ const ex=x-cx, ez=z-D.tz, lx=ex*Math.cos(ry)-ez*Math.sin(ry), lz=ex*Math.sin(ry)+ez*Math.cos(ry); if(d.y>TC.y-.45||Math.abs(lx)<tw/2+.1&&lz<tl/2+.12) continue; } if(d.s>.09||d.y<.75||d.y>TC.y-.12||borde(m,x,z,.34)>d.y+.12) continue; if(!b||c<b.c) b={c,x,y:d.y,z,r:.22}; } if(b) F.push(b); } }
    F.sort((a,b)=>a.x-b.x); R.HD=F[0]||TC; R.HC=F[1]||F[0]||R.TL; R.casco=!!F.length; return t._escG=R; }
  // dónde se para el que carga: guardabarros o techo del lado izquierdo, cerca de la escotilla, con piso para los dos pies y sin nada que lo atraviese
  const PIE=[]; for(const x of [-.14,-.05,.05,.14]) for(const z of [-.14,-.05,.05,.14]) PIE.push([x,z]);
  function lugarCarga(m,D,Hc){ let b=null; for(let x=D.W-.08;x>D.W*.2;x-=.07) for(let z=Hc.z-1.1;z<=Hc.z+1.1;z+=.1){ const y=m.alto(x,z); if(y<.6) continue; let ch=0, fi=0; for(const p of PIE){ const v=m.h(x+p[0],z+p[1])-y; if(v>.16) ch++; else if(v>-.1) fi++; } ch/=16; fi/=16; const dh=Math.hypot(x-Hc.x,z-Hc.z), al=Hc.y-y;
      const c=ch*5+(1-fi)*1.6+Math.max(0,.42-dh)*4+Math.max(0,dh-.75)*1.1+Math.max(0,al-1.15)*3+Math.max(0,-al)*2+(D.W-x)*.9+Math.max(0,y-1.6)*.9; if(!b||c<b.c) b={c,x,y,z,ch,fi}; } return b; }
  // tapa abierta encima del modelo: aro, agujero oscuro y tapa con bisagra
  const NEG=new THREE.MeshBasicMaterial({color:0x070605}), CG=new THREE.CylinderGeometry(1,1,1,22);
  function abrir(t,H,ya){ if(H.ab) return H; if(H.g){ H.ob=1; return H; } const g=new THREE.Group(), r=H.r, c=(sx,sy,y,m,p)=>{ const q=new THREE.Mesh(CG,m); q.scale.set(sx,sy,sx); q.position.y=y; q.castShadow=q.receiveShadow=true; (p||g).add(q); return q; };
      { const f=Math.min(.22,(H.f||0)+.03); c(r+.035,.05+f,.02-f/2,t.mat); } c(r-.01,.02,.04,NEG); const b=new THREE.Group(), s=Math.abs(H.x)>.12?Math.sign(H.x):0; b.position.set(0,.05,0); const ej=s>0?[-1,0]:s<0?[1,0]:[0,-1]; b.position.x=ej[0]*(r+.02); b.position.z=ej[1]*(r+.02); g.add(b); const l=c(r+.02,.045,.02,t.mat,b); l.position.x=-ej[0]*(r+.02); l.position.z=-ej[1]*(r+.02); const as=new THREE.Mesh(new THREE.TorusGeometry(.05,.011,6,14,Math.PI),t.mat); as.position.set(l.position.x,-.005,l.position.z); as.rotation.x=Math.PI; b.add(as);
      g.position.set(H.x,H.y,H.z); hg.sc.add(g); H.g=g; H.b=b; H.ej=ej; H.ob=1; H.a=ya?1:0; giraTapa(H); return H; }
  const giraTapa=H=>{ const a=1.9*ease(H.a); H.b.rotation.set(H.ej[1]*a,0,-H.ej[0]*a); };
  const stepTapas=(t,dt)=>{ const R=t._escG; if(!R) return; for(const k of ['TC','TL','HD','HC']){ const H=R[k]; if(!H.g||H.f===W.fr) continue; H.f=W.fr; const d=H.ob-H.a; if(d){ H.a+=Math.sign(d)*Math.min(Math.abs(d),dt*1.8); giraTapa(H); } } };
  const sacaTapas=t=>{ const R=t&&t._escG; if(R) for(const k of ['TC','TL','HD','HC']){ const H=R[k]; if(H.g){ if(H.g.parent) H.g.parent.remove(H.g); H.g=null; } } };

  // ---------------- cuerpo: manos en un punto del mundo ----------------
  const mira=(P,a,dt,v=7)=>{ let d=a-P.g.rotation.y; d=Math.atan2(Math.sin(d),Math.cos(d)); P.g.rotation.y+=d*Math.min(1,dt*v); return Math.abs(d); };
  const base=(P,dt,m,v)=>{ P.mode=m||'idle'; HV().pose(P,dt,v||0); };
  const L2W=(P,x,y,z)=>{ const a=P.g.rotation.y, c=Math.cos(a), s=Math.sin(a), g=P.g.position; return V3(g.x+x*c+z*s,g.y+y,g.z-x*s+z*c); };
  const pL=V3(-.6,-1,-.25), pR=V3(.6,-1,-.25), hl=V3(0,0,0), hr=V3(0,0,0), HOM=.186, ALC=.545;
  // manos en A (izquierda) y B (derecha): se agacha (cadera abajo y torso adelante) lo mínimo para llegar
  function manos(P,A,B,fijo){ const p=P.p, a=P.g.rotation.y, c=Math.cos(a), s=Math.sin(a), g=P.g.position, loc=w=>{ const x=w.x-g.x, z=w.z-g.z; return [x*c-z*s,w.y-g.y,x*s+z*c]; }, l=loc(A), r=loc(B);
    const en=(q,u,o)=>{ const y=q[1]-(.88-.4*u), e=1.05*u, k=Math.cos(e), n=Math.sin(e); o.set(q[0],y*k+q[2]*n,-y*n+q[2]*k); return o; };
    const dist=u=>{ en(l,u,hl); en(r,u,hr); return Math.max(Math.hypot(hl.x+HOM,hl.y-.56,hl.z),Math.hypot(hr.x-HOM,hr.y-.56,hr.z)); };
    let u=0; if(!fijo&&dist(0)>ALC){ let bu=0, bd=9, ok=-1; for(let i=1;i<=20;i++){ const d=dist(i/20); if(d<bd){ bd=d; bu=i/20; } if(d<=ALC){ ok=i/20; break; } } if(ok<0) u=bu; else { let a0=ok-.05, a1=ok; for(let i=0;i<6;i++){ const q=(a0+a1)/2; if(dist(q)<=ALC) a1=q; else a0=q; } u=a1; } }
    dist(u); if(u>0||!fijo){ p.hip.position.y=.88-.4*u; p.hip.rotation.x=1.05*u; if(window.PIERNAS&&!P.anda) PIERNAS(p,'pie'); }
    if(window.armIK){ armIK(p.armL,hl,pL); armIK(p.armR,hr,pR); } if(p.head&&!fijo){ const y=(hl.y+hr.y)/2-.75, z=Math.max(.15,(hl.z+hr.z)/2); p.head.rotation.x=Math.max(-.7,Math.min(.55,-Math.atan2(y,z))); } }
  // agarra algo centrado en C a lo largo de X (unitario), con las manos a ±h
  const _a=V3(0,0,0), _b=V3(0,0,0);
  function agarra(P,C,X,h,baja=0,fijo){ const a=P.g.rotation.y, s=X.x*Math.cos(a)-X.z*Math.sin(a)>=0?1:-1; _a.copy(C).addScaledVector(X,-s*h); _b.copy(C).addScaledVector(X,s*h); _a.y-=baja; _b.y-=baja; manos(P,_a,_b,fijo); }
  const ejeX=(P,s)=>{ const a=P.g.rotation.y; return V3(s*Math.cos(a),0,-s*Math.sin(a)); };

  // ---------------- andar y trepar ----------------
  function paso(P,x,z,v,dt){ const g=P.g.position, dx=x-g.x, dz=z-g.z, d=Math.hypot(dx,dz); if(d<.05) return true; const a=mira(P,Math.atan2(dx,dz),dt,9), q=Math.min(d,v*dt*(a>1?.35:1)); g.x+=dx/d*q; g.z+=dz/d*q; if(P.piso) g.y+=(P.piso(g.x,g.z)-g.y)*Math.min(1,dt*10); else g.y+=(0-g.y)*Math.min(1,dt*10); base(P,dt,'walk',v); return false; }
  // camino por el piso rodeando el tanque
  function ruta(D,x0,z0,x1,z1){ const X=D.W+.3, Z=D.L/2+.3, K=[[X+.35,Z+.35],[X+.35,-Z-.35],[-X-.35,-Z-.35],[-X-.35,Z+.35]], libre=(a,b)=>{ for(let i=1;i<30;i++){ const u=i/30, x=a[0]+(b[0]-a[0])*u, z=a[1]+(b[1]-a[1])*u; if(Math.abs(x)<X&&Math.abs(z)<Z) return false; } return true; }, A=[x0,z0], B=[x1,z1]; if(libre(A,B)) return [B];
    let m=null; const lon=L=>L.reduce((s,p,i)=>i?s+Math.hypot(p[0]-L[i-1][0],p[1]-L[i-1][1]):0,0), va=L=>{ for(let i=1;i<L.length;i++) if(!libre(L[i-1],L[i])) return; const d=lon(L); if(!m||d<m.d) m={d,L:L.slice(1)}; };
    for(let i=0;i<4;i++){ va([A,K[i],B]); for(const j of [1,3]){ const k=(i+j)%4; va([A,K[i],K[k],B]); va([A,K[i],K[k],K[(k+j)%4],B]); } } return m?m.L:[B]; }
  function camino(t,x0,y0,z0,x1,y1,z1){ const pts=[], N=12; for(let i=0;i<=N;i++){ const u=i/N, x=x0+(x1-x0)*u, z=z0+(z1-z0)*u; pts.push([x,i===0?y0:i===N?y1:alto(t,x,z),z]); } let L=0; pts.forEach((p,i)=>{ if(i) L+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1],p[2]-pts[i-1][2]); p[3]=L; }); return {pts,L}; }
  function trepar(P,C,s,dt,v=1.5){ const Q=C.pts; let i=1; while(i<Q.length-1&&Q[i][3]<s) i++; const a=Q[i-1], b=Q[i], u=cl((s-a[3])/Math.max(.001,b[3]-a[3])); P.g.position.set(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u); mira(P,Math.atan2(Q[Q.length-1][0]-Q[0][0],Q[Q.length-1][2]-Q[0][2]),dt);
    const sube=Math.abs(b[1]-a[1])>.22, p=P.p; base(P,dt,'walk',sube?0:v); if(sube){ P.ph+=dt*6; const k=Math.sin(P.ph)*.16, y=b[1]>a[1]?1.55:1.0; manos(P,L2W(P,-.2,y+k,.3),L2W(P,.2,y-k,.3),1); p.legL.rotation.x=-.8+k*3; p.legR.rotation.x=-.8-k*3; if(p.shinL){ p.shinL.rotation.x=1.1-k*3; p.shinR.rotation.x=1.1+k*3; } p.hip.rotation.x=.18; } return s>=C.L; }

  // ---------------- cosas: proyectil, cajón, tarima ----------------
  const MB=new THREE.MeshStandardMaterial({color:0xb8923e,metalness:.6,roughness:.35}), MP=new THREE.MeshStandardMaterial({color:0x3a3f36,roughness:.6}), MF=new THREE.MeshStandardMaterial({color:0xc9b23a,roughness:.6}), WD=new THREE.MeshLambertMaterial({color:0x5b6238}), PAL=new THREE.MeshLambertMaterial({color:0x6e5a3c}), SOGA=new THREE.MeshLambertMaterial({color:0xb09a6a});
  const caja=(p,w,h,d,x,y,z,m)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); b.position.set(x,y,z); b.castShadow=b.receiveShadow=true; p.add(b); return b; };
  // tamaño según el calibre del tanque; hasta 25 mm van cajas de cintas
  const CAL={m113:12.7,scorpion:76,chieftain:120,leo2a4:120,sheridan:152,pt76:76,t55:100,t55_pe:100,t62m:115,fk96:77,mk4f:7.7,whippet:7.7,pz1a:7.9};   // los que no lo dicen en el nombre de la munición; el resto de los modernos, 105
  function medida(k){ const c=(parseFloat(String(gunCal(VEH[k])||'').replace(',','.'))||CAL[k]||105)/1000; if(c<.03) return {cinta:1,c,r:.075,L:.3,fila:3,capas:1}; const r=Math.max(.022,c*.6), L=Math.max(.24,Math.min(.72,c*8.6)); return {c,r,L,fila:Math.max(2,Math.min(5,Math.floor(.46/(r*2.25)))),capas:2}; }
  function proyectil(q){ const g=new THREE.Group(); if(q.cinta){ caja(g,.13,.3,.17,0,0,0,WD); caja(g,.02,.14,.03,.075,0,0,MP); return g; } const h=q.L*.62, a=new THREE.Mesh(new THREE.CylinderGeometry(q.r*.93,q.r,h,16),MB), pr=new THREE.LatheGeometry([[q.r*.86,0],[q.r*.86,.3],[q.r*.7,.58],[q.r*.4,.84],[.001,1]].map(p=>new THREE.Vector2(p[0],p[1]*q.L*.4)),16), b=new THREE.Mesh(pr,MP), f=new THREE.Mesh(new THREE.CylinderGeometry(q.r*.875,q.r*.875,q.L*.03,16),MF), o=new THREE.Mesh(new THREE.CylinderGeometry(q.r*1.1,q.r*1.1,.012,16),MB);
    a.position.y=-q.L/2+h/2; b.position.y=-q.L/2+h; f.position.y=b.position.y+q.L*.08; o.position.y=-q.L/2+.006; g.add(a,b,f,o); g.traverse(m=>m.castShadow=true); return g; }
  const _q=new THREE.Quaternion(), nariz=(o,n)=>o.quaternion.setFromUnitVectors(UP,n);
  function cajon(q){ const g=new THREE.Group(), w=q.L+.12, d=q.fila*q.r*2.25+.1, h=q.capas*q.r*2.1+.09; caja(g,w,.03,d,0,.015,0,WD); for(const s of [-1,1]){ caja(g,w,h,.03,0,h/2,s*(d/2-.015),WD); caja(g,.03,h,d,s*(w/2-.015),h/2,0,WD); caja(g,.025,.03,.2,s*(w/2+.02),h*.72,0,SOGA); } for(const x of [-w*.32,w*.32]) for(const s of [-1,1]) caja(g,.06,h,.015,x,h/2,s*(d/2+.006),PAL);
    const tapa=new THREE.Group(); caja(tapa,w,.03,d+.02,0,0,0,WD); for(const x of [-w*.32,w*.32]) caja(tapa,.06,.015,d,x,.02,0,PAL); g.add(tapa); const T=[]; for(let c=0;c<q.capas;c++) for(let i=0;i<q.fila;i++){ const s=proyectil(q); s.position.set(0,.03+q.r*(1.05+c*2.05),(i-(q.fila-1)/2)*q.r*2.25); nariz(s,V3(-1,0,0)); if(q.cinta) s.rotation.set(0,Math.PI/2,Math.PI/2); g.add(s); T.push(s); }
    const o={g,T,n:T.length,w,d,h,tapa,abre(v){ if(v){ tapa.position.set(0,d*.5+.0,-d/2-.09); tapa.rotation.x=Math.PI/2-.2; } else { tapa.position.set(0,h+.015,0); tapa.rotation.x=0; } o.ab=v; },llena(){ T.forEach(s=>s.visible=true); o.n=T.length; }}; o.abre(false); return o; }

  // ---------------- la gente y los puestos ----------------
  const W={t:null,P:null,fr:0,T:0}, E={on:false};
  const conTrip=k=>typeof owned==='function'&&owned(k)&&trained(k)&&!(PROG&&PROG.train);
  const cuantos=k=>{ const V=VEH[k], n=V.crewReal||V.crew||(V.seats||[]).length||4; return Math.max(1,Math.min(n,gfx==='baja'||gfx==='retro'?6:18)); };
  const baston=v=>{ try{ const b=hg.sc.getObjectByName('bastones'); if(!b) return; if(!v){ b.userData.v=b.visible; b.visible=false; } else if(b.userData.v!=null){ b.visible=b.userData.v; b.userData.v=null; } }catch(e){} };   // los bastones de Navidad quedan delante de la cámara
  function noTrab(){ if(!W.P) return; for(const p of W.P){ if(p.g.parent) p.g.parent.remove(p.g); const s=p.g.userData.sk; if(s) s.geometry.dispose(); } for(const o of W.cosas) if(o.parent) o.parent.remove(o); sacaTapas(W.t); if(W.est) W.est.forEach(e=>e.ver(true)); W.est=null; W.P=W.t=null; W.sube=false; }
  // ---- estante de los descubiertos: cada proyectil del modelo se muestra cuando lo ponen ----
  function estante(t){ const M=new Map(); t.root.traverse(o=>{ const i=o.userData.muni; if(i!=null&&o.isMesh&&o.userData.noMerge){ let e=M.get(i); if(!e) M.set(i,e=[]); e.push(o); } }); if(!M.size) return null;
    return [...M.keys()].sort((a,b)=>a-b).map(i=>{ const L=M.get(i), B=new THREE.Box3(); L.forEach(o=>B.expandByObject(o)); const e={c:B.getCenter(V3(0,0,0)),l:B.max.z-B.min.z,lleno:false,ver(v){ e.lleno=v; L.forEach(o=>o.visible=v); }}; e.ver(false); return e; }); }
  // ---- combustible: tambor con bomba sobre un carrito, manguera y pico en la boca de carga del costado de atrás ----
  const ROJ=new THREE.MeshLambertMaterial({color:0x8c2a22}), NEGR=new THREE.MeshLambertMaterial({color:0x1b1c1d}), ACE=new THREE.MeshStandardMaterial({color:0x9aa0a4,metalness:.6,roughness:.4});
  function nafta(t,D,m,R){ let b=null; for(let z=-D.L*.46;z<-D.L*.1;z+=.08) for(let x=-D.W+.1;x<-D.W*.35;x+=.07){ const d=disco(m,x,z,.6); if(d.y<.7||d.y>R.TC.y-.12) continue; const c=d.s*6+(x+D.W)*1.6+Math.abs(z+D.L*.33)*.35+Math.max(0,d.y-1.75)*2; if(!b||c<b.c) b={c,x,y:d.y,z}; } if(!b) b={x:-D.W*.8,y:Math.max(.8,alto(t,-D.W*.8,-D.L*.25)),z:-D.L*.25};
    const g=new THREE.Group(), cil=(a,c,h,x,y,z,M,rx,rz,p)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(a,c,h,20),M); o.position.set(x,y,z); o.rotation.set(rx||0,0,rz||0); o.castShadow=o.receiveShadow=true; (p||g).add(o); return o; }, px=-D.W-.44, mano=V3(px+.36,Math.min(b.y+.16,1.62),b.z), tx=-D.W-1.55, tz=b.z-.55;
    // boca de carga abierta con su tapa
    cil(.085,.085,.05,b.x,b.y+.015,b.z,ACE); cil(.066,.066,.012,b.x,b.y+.038,b.z,NEGR); cil(.085,.085,.02,b.x+.17,b.y+.03,b.z-.05,t.mat,.12);
    // carrito, tambor y bomba con reloj
    const k=new THREE.Group(); k.position.set(tx,0,tz); g.add(k); caja(k,.72,.05,.72,0,.17,0,NEGR); for(const s of [-1,1]) for(const q of [-1,1]) cil(.09,.09,.05,s*.3,.09,q*.28,NEGR,0,Math.PI/2,k); cil(.29,.29,.88,0,.63,0,ROJ,0,0,k); for(const y of [.2,.49,.77,1.06]) cil(.3,.3,.025,0,y,0,ROJ,0,0,k); cil(.018,.018,.7,-.42,.55,.3,ACE,0,.12,k); cil(.018,.018,.7,-.42,.55,-.3,ACE,0,.12,k); cil(.016,.016,.62,-.46,.9,0,ACE,Math.PI/2,0,k);
    cil(.03,.03,.34,.08,1.24,0,ACE,0,0,k); caja(k,.2,.2,.18,.08,1.42,0,WD); const rel=cil(.075,.075,.02,.19,1.44,0,new THREE.MeshLambertMaterial({color:0xf0ecdc}),0,Math.PI/2,k), ag=caja(k,.004,.055,.008,.203,1.44,0,NEGR); ag.geometry.translate(0,.02,0);
    const lazo=new THREE.Mesh(new THREE.TorusGeometry(.2,.022,6,26),NEGR); lazo.position.set(.08,1.02,.32); lazo.visible=false; k.add(lazo);
    // manguera, pico y pistola
    const tubo=(P,q,M)=>{ const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(v=>V3(...v))),40,q,8),M); o.castShadow=o.receiveShadow=true; return o; }, ma=new THREE.Group(); g.add(ma);
    ma.add(tubo([[tx+.08,1.4,tz+.1],[tx+.12,1.2,tz+.34],[tx+.1,.3,tz+.5],[tx+.2,.03,tz+.85],[tx+.62,.03,tz+1.0],[px-.28,.05,b.z+.32],[px-.02,.5,b.z+.26],[mano.x-.13,mano.y-.22,b.z+.06],[mano.x-.05,mano.y-.03,b.z]],.021,NEGR),tubo([[mano.x-.07,mano.y-.03,b.z],[mano.x+.1,mano.y+.05,b.z],[b.x-.05,Math.max(b.y+.2,mano.y+.05),b.z],[b.x,b.y+.02,b.z]],.016,ACE)); caja(ma,.15,.07,.05,mano.x,mano.y+.01,b.z,ROJ); caja(ma,.1,.02,.03,mano.x,mano.y-.06,b.z,ACE);
    const va=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.75,8),ACE); va.visible=false; g.add(va); hg.sc.add(g); W.cosas.push(g); return {p:[px,b.z],mano,b,ag,va,ma,lazo,t:0,guarda(){ ma.visible=va.visible=false; lazo.visible=true; }}; }
  // ---- la oruga: el conductor la estira con una barreta en la punta, golpea los pernos con la maza y la repasa con la mano (30/12/2026, pedido de Sebastián) ----
  function cadena(p,D,b,zc){ const m0=(b.z+zc)/2, e=m0>D.L*.04?-1:1, x=D.W+.82, z1=e*D.L*.37; let z2=e*D.L*.37-e*1.35; if(Math.abs(z2-m0)<1.25) z2=z1-e*.55; const g=new THREE.Group(), cil=(q,a,c,h,y,M)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(a,c,h,10),M); o.position.y=y; o.castShadow=true; q.add(o); return o; }, ba=new THREE.Group(), mz=new THREE.Group();
    cil(ba,.017,.017,1.35,.675,ACE); const pu=cil(ba,.026,.012,.16,.05,ACE); pu.scale.z=.6; cil(mz,.017,.015,.85,.42,PAL); const ca=new THREE.Mesh(new THREE.BoxGeometry(.075,.075,.19),ACE); ca.position.y=.85; ca.castShadow=true; mz.add(ca); g.add(ba,mz); hg.sc.add(g); W.cosas.push(g);
    const sB=V3(x+.42,.02,z1-e*.5), sM=V3(x+.4,.04,z2-e*.1), Z=V3(0,0,1), pon=(o,a,d)=>{ o.position.copy(a); o.quaternion.setFromUnitVectors(UP,d); };
    p.puesto=[x,z1,-Math.PI/2]; p.cad={x,z1,z2,e,ba,mz,W:D.W,t:0,suelo(q){ if(q!=='b') pon(ba,sB,Z.clone().multiplyScalar(e)); if(q!=='m') pon(mz,sM,Z.clone().multiplyScalar(-e)); },pon}; p.cad.suelo(); }
  function trabajar(t,fuerza){ noTrab(); const k=t.key, H=HV(); if(!fuerza&&!conTrip(k)||t.T.static||t.T.support||!H||!H.V.root) return false; t.root.updateMatrixWorld(true); t._mapaG=t._escG=null; const D=datos(t), m=mapa(t), R=escotillas(t); if(R.TC.y<.75) return false;      // todavía se está armando: se reintenta
    const n=cuantos(k), P=[]; for(let i=0;i<n;i++){ const p=H.person('crew',VEH[k].nation); if(!p) break; const q=H.V.people.indexOf(p); if(q>=0) H.V.people.splice(q,1); H.V.root.remove(p.g); hg.sc.add(p.g); p.ph=i*2.1; p.q=[]; p.i=i; P.push(p); } if(!P.length) return false;
    Object.assign(W,{t,P,D,R,cosas:[],rep:null,quieto:false,apura:false,T:0,sube:false,est:null,naf:null}); const q=W.q=medida(k);
    // dónde se para el que carga: guardabarros o casco del costado izquierdo, cerca de la escotilla del cargador
    const Hc=W.H=R.TL.x>=R.TC.x||R.TL===R.TC?R.TL:R.TC; const b=lugarCarga(m,D,Hc);
    if(!b){ noTrabP(P); W.P=null; W.cosas=[]; return false; } W.best=b; const X0=Math.max(b.x+.8,D.W+.36), h0=Math.max(0,b.y+.32-1.82); W.h0=h0<.05?0:Math.min(.75,h0); W.X=V3(X0-.31,Math.min(W.h0+1.82,b.y+1.05),b.z); W.A={x:X0,z:b.z};
    // si la escotilla queda lejos, camina por arriba hasta ella
    // (con uno adentro no hace falta: se queda parado afuera y se lo alcanza por el borde; 30/12/2026, pedido de Sebastián)
    { const dx=b.x-Hc.x, dz=b.z-Hc.z, d=Math.hypot(dx,dz); if(n>2?!Hc.ab&&(d>1.37||Hc.y-b.y>1.4):d>.8||Hc.y-b.y>1.25){ let s=null; for(let a=0;a<16;a++) for(const r of [.48,.6]){ const x=Hc.x+Math.cos(a*.3927)*r, z=Hc.z+Math.sin(a*.3927)*r, y=m.alto(x,z), c=Math.abs(m.h(x+.1,z)-m.h(x-.1,z))*3+Math.abs(m.h(x,z+.1)-m.h(x,z-.1))*3+Math.max(0,Hc.y-y-.9)*4+Math.max(0,y-Hc.y)*2+Math.hypot(x-b.x,z-b.z)*.6; if(y>.6&&(!s||c<s.c)) s={c,x,y,z}; } if(s) W.cam=camino(t,b.x,b.y,b.z,s.x,s.y,s.z); else W.cam=null; } else W.cam=null; }
    W.tw=W.cam?W.cam.L/1.15:0; W.C=Math.max(6.9+2*W.tw,n>2?7.75+W.tw:0); W.c=null;
    // cajones: uno al lado del tanque y los otros en la tarima, lejos de donde gira el tanque
    const zc=b.z-.36-(q.fila*q.r*2.25+.1)/2, R0=Math.hypot(D.L/2,D.W)+.7; W.zc=zc; W.k1=cajon(q); W.k2=cajon(q); W.k1.g.position.set(X0,W.h0,zc); W.k1.abre(true); W.pal=[Math.max(X0+2,R0+.55),b.z-1.1]; const pz=new THREE.Group(); pz.position.set(W.pal[0],0,W.pal[1]); const pw=q.L+.3, pd=1.5; for(let i=0;i<5;i++) caja(pz,pw,.025,.2,0,.135,(i-2)*pd*.235,PAL); for(const x of [-pw*.42,0,pw*.42]) caja(pz,.09,.12,pd,x,.06,0,PAL);
    W.sitio=[W.pal[1]+pd*.27,W.pal[1]-pd*.27]; W.k2.g.position.set(W.pal[0],.15,W.sitio[0]); W.lib=1; hg.sc.add(W.k1.g,W.k2.g,pz); W.cosas.push(W.k1.g,W.k2.g,pz);
    if(W.h0){ const ta=new THREE.Group(), za=b.z+.32, zb=zc-W.k1.d/2-.08, l=za-zb, w=Math.max(.75,W.k1.w+.1); caja(ta,w,.04,l,X0,W.h0-.02,(za+zb)/2,PAL); for(const x of [-w/2+.05,w/2-.05]) for(const z of [za-.05,zb+.05]) caja(ta,.08,W.h0-.04,.08,X0+x,(W.h0-.04)/2,z,PAL); caja(ta,w,.09,.03,X0,W.h0-.08,za-.02,PAL); hg.sc.add(ta); W.cosas.push(ta); if(W.h0>.32){ const es=caja(ta,.3,W.h0/2,l*.5,X0+w/2+.16,W.h0/4,b.z-.05,PAL); es.castShadow=true; } }
    const plat=(x,z)=>W.h0&&Math.abs(x-X0)<.5&&z<b.z+.34&&z>zc-.4?W.h0:0; W.sh=proyectil(q); W.sh.visible=false; hg.sc.add(W.sh); W.cosas.push(W.sh);
    abrir(t,Hc,true); if(Hc.ab) W.bajo=.9; else W.bajo=.62;
    // puestos
    P.forEach((p,i)=>{ const g=p.g.position; p.rol=['pasa','carga','dentro','nafta','cadena','oruga','planilla','oruga2','mira','atras'][i]||'charla';
      if(n===1) p.rol='oruga'; if(p.rol==='pasa'){ p.puesto=[X0,b.z,-Math.PI/2]; p.piso=plat; } else if(p.rol==='carga'){ p.puesto=[b.x,b.z,Math.PI/2]; } else if(p.rol==='dentro'){ const f=W.cam?W.cam.pts[W.cam.pts.length-1]:[b.x,b.y,b.z], a=Hc.ab?Math.PI/2:Math.atan2(f[0]-Hc.x,f[2]-Hc.z); p.asoma=Hc.ab?{x:Hc.x-.06,y:Hc.y,z:Hc.z,r:.3,ab:1}:Hc; p.puesto=[p.asoma.x,p.asoma.z,a]; W.c=p; W.M=Hc.ab?V3((Hc.x+b.x)/2,Hc.y+.3,Hc.z*.6+b.z*.4):(r=>V3(Hc.x+Math.sin(a)*r,Hc.y+.34,Hc.z+Math.cos(a)*r))(W.cam?.3:Math.max(.3,Math.min(.62,Math.hypot(f[0]-Hc.x,f[2]-Hc.z)*.47))); if(Hc.ab) W.est=estante(t); }
      else if(p.rol==='nafta'){ W.naf=nafta(t,D,m,R); p.puesto=[W.naf.p[0],W.naf.p[1],Math.PI/2]; }
      else if(p.rol==='cadena'){ cadena(p,D,b,zc); abrir(t,R.HD,true); } else if(p.rol==='oruga'){ { const m0=(b.z+zc)/2, z=n>4?null:[.24,-.27,.36,-.4].map(f=>f*D.L).find(z=>Math.abs(z-m0)>1.5); p.puesto=z==null?[-D.W-.72,D.L*.2,Math.PI/2]:[D.W+.72,z,-Math.PI/2]; } p.llave=H.llave(p); } else if(p.rol==='oruga2'){ p.puesto=[-D.W-.72,-D.L*.06,Math.PI/2]; p.llave=H.llave(p); }
      else if(p.rol==='planilla'){ H.hold(p,'clip'); p.puesto=[-D.W*.15,D.L*.5+1.5,Math.PI]; p.pt=[p.puesto,[-D.W-1.5,D.L*.18,Math.PI/2],[-D.W-1.5,-D.L*.3,Math.PI/2],[-D.W-1.5,D.L*.18,Math.PI/2]]; p.k=0; p.w=5; }
      else if(p.rol==='conductor'){ if(R.casco&&R.HD.y>1.2){ p.asoma=R.HD; p.puesto=[R.HD.x,R.HD.z,0]; abrir(t,R.HD,true); } else p.puesto=[D.W*.55,D.L*.5+.75,Math.PI]; } else if(p.rol==='mira') p.puesto=[-D.W-.62,D.L*.02+1.3,Math.PI/2]; else if(p.rol==='atras') p.puesto=[.3,-D.L*.5-.75,0];
      else { const j=i-8, a=j*.63; p.puesto=[-D.W-3.1+Math.cos(a)*.9,-1+(j>9?2.4:0)+Math.sin(a)*.9,Math.atan2(-Math.cos(a),-Math.sin(a))]; }
      g.set(p.puesto[0],p.rol==='carga'?b.y:p.asoma?p.asoma.y-1.22:p.piso?p.piso(p.puesto[0],p.puesto[1]):0,p.puesto[1]); p.g.rotation.y=p.puesto[2]; });
    if(n===4&&P[3]){ const q=P[3], pn=q.puesto; cadena(q,D,b,zc); q.pc=q.puesto; q.puesto=q.pn=pn; }   // con cuatro, el del combustible y el de la oruga es el mismo: se turna
    return true; }
  const noTrabP=P=>P.forEach(p=>p.g.parent&&p.g.parent.remove(p.g));

  // ---- el ciclo del proyectil: P[0] lo saca del cajón y lo pasa; P[1] lo recibe y lo baja por la escotilla ----
  const reposo=P=>L2W(P,0,1.0,.17), pecho=P=>L2W(P,0,1.16,.33), mez=(a,b,u)=>a.clone().lerp(b,ease(cl(u)));
  function ciclo(dt){ const {P,q,k1,sh,H,X,D}=W, a=P[0], b=P[1], T0=W.T; W.T=Math.min(W.C,W.T+dt); const T=W.T, sg=(x,y)=>(T-x)/(y-x), hm=Math.min(.21,q.L*.3), tw=W.tw, i=k1.n-1, hay=T>=1.3?W.toma:i>=0;
    if(T0<1.3&&T>=1.3&&i>=0){ W.toma=true; k1.n--; k1.T[i].visible=false; } if(T<1.3) W.toma=false; const S=W.toma?W.S:(W.S=i>=0?k1.T[i].getWorldPosition(V3(0,0,0)):null);
    if(!S){ base(a,dt); base(b,dt); if(W.c) descC(dt); return; }
    // abajo
    const ya=T<1.75?Math.PI:-Math.PI/2; mira(a,ya,dt,6); a.g.position.y=W.h0; base(a,dt); let c; if(T<1.3) c=mez(reposo(a),S,sg(.45,1.2)); else if(T<2.05) c=mez(S,pecho(a),sg(1.35,2.05)); else if(T<3.55) c=mez(pecho(a),X,sg(2.45,3.15)); else c=mez(X,reposo(a),sg(3.6,4.2));
    const ea=ejeX(a,1); agarra(a,c,ea,T<1.3?hm:T>3.55?hm+.05*cl(sg(3.6,4.2)):hm,q.r*.75);
    const c2=c; let n=null, cs=null; if(hay&&T>=1.3&&T<3.45){ n=ea; cs=c2; }
    // arriba
    const lej=W.cam, ida=4.1, ph=4.35+tw, ir=lej?cl((T-ida)/tw):0, vu=lej?cl((T-(ph+1.75))/tw):0, k=ir*(1-vu); b.anda=lej&&k>0&&k<1; if(lej&&T>ida&&T<ph+1.75+tw){ if(k>0&&k<1) trepar(b,vu>0?(W.camV||(W.camV=alReves(lej))):lej,vu>0?vu*lej.L:ir*lej.L,dt); else { const f=k===1?lej.pts[lej.pts.length-1]:[W.best.x,W.best.y,W.best.z]; b.g.position.set(f[0],f[1],f[2]); mira(b,Math.atan2(H.x-f[0],H.z-f[2]),dt); base(b,dt); } }
    else { b.g.position.set(W.best.x,W.best.y,W.best.z); mira(b,T>3.85&&T<ph+1.75?Math.atan2(H.x-W.best.x,H.z-W.best.z):Math.PI/2,dt,6); base(b,dt); }
    const C=W.c, tc=T-ph; if(C) return conDentro(C,tc,dt,hay,n,cs,ea,hm);
    const arr=V3(H.x,H.y+.36,H.z), hon=V3(H.x,H.y-.12,H.z), bor=V3(H.x,H.y+.1,H.z), eb=ejeX(b,-1); let cb; if(T<3.45) cb=mez(reposo(b),X,sg(2.5,3.2)); else if(T<ph) cb=mez(X,pecho(b),sg(3.5,4.05)); else if(T<ph+.65) cb=mez(pecho(b),arr,sg(ph,ph+.6)); else if(T<ph+1.25) cb=mez(arr,hon,sg(ph+.65,ph+1.15)); else cb=mez(bor,reposo(b),sg(ph+1.3,ph+1.75));
    let nb=eb; const ti=ease(cl(sg(ph+.15,ph+.7))); if(ti>0) nb=eb.clone().multiplyScalar(1-ti).add(V3(0,-ti,0)).normalize(); const suelta=T>ph+1.2; agarra(b,cb,suelta?eb:nb,T<3.45?hm+.09:ti>0&&!suelta?Math.min(hm,.13):hm,ti>.5?0:q.r*.75);
    if(hay&&T>=3.45&&T<ph+1.3){ n=nb; cs=cb; if(T>ph+.65){ const u=cl(sg(ph+.65,ph+1.25)); if(T<ph+1.15) cs.y-=q.L*.3*u; else sh.visible=false, n=null; } }
    sh.visible=!!n; if(n){ sh.position.copy(cs); nariz(sh,n); } }
  // el de adentro: en reposo, con las manos en el borde
  function descC(dt){ const C=W.c, H=C.asoma, g=C.g.position; g.x+=(H.x-g.x)*Math.min(1,dt*6); g.z+=(H.z-g.z)*Math.min(1,dt*6); g.y+=(H.y-1.22-g.y)*Math.min(1,dt*6); mira(C,C.puesto[2],dt,6); base(C,dt,'look'); if(H.ab) agarra(C,L2W(C,0,1.3,.4),ejeX(C,1),.24,0,1); else { const y=H.y+.07-g.y; manos(C,L2W(C,-H.r-.05,y,.12),L2W(C,H.r+.05,y,.12),1); } }
  // de la mano del de arriba al de adentro, y de ahí a su lugar. tc = tiempo desde que se lo alcanza
  function conDentro(C,tc,dt,hay,n,cs,ea,hm){ const {q,sh,X,M,H}=W, b=W.P[1], T=W.T, eb=ejeX(b,-1), g=C.g.position, A=C.asoma, y0=A.y-1.22, un=(x,y)=>cl((tc-x)/(y-x));
    let cb; if(T<3.45) cb=mez(reposo(b),X,(T-2.5)/.7); else if(tc<0) cb=mez(X,pecho(b),(T-3.5)/.55); else if(tc<.95) cb=mez(pecho(b),M,un(0,.55)); else cb=mez(M,reposo(b),un(.95,1.4)); agarra(b,cb,eb,T<3.45?hm+.09:hm,q.r*.75); if(hay&&T>=3.45&&tc<.8){ n=eb; cs=cb; }
    // hueco libre del estante (descubiertos); lleno, sigue con los de abajo, en el piso de la torre
    if(tc<.1) W.hu=W.est&&W.est.find(e=>!e.lleno)||null; const e=W.hu; let P=null, N=null, ax=null;
    if(tc<.8){ descCpos(C,dt,y0); mira(C,C.puesto[2],dt,8); base(C,dt,'look'); const u=un(.05,.6); if(u>0){ P=mez(L2W(C,0,1.12,.3),M,u); agarra(C,P,ejeX(C,1),hm*.8,q.r*.75,A.ab?0:1); } else descManos(C); }
    else if(A.ab&&e){ const zf=e.c.z+e.l/2+.36, xf=e.c.x+(A.x-e.c.x)*.22, w=un(.85,1.6)*(1-un(2.45,3.1)), px=A.x+(xf-A.x)*ease(w), pz=A.z+(zf-A.z)*ease(w), v=Math.hypot(px-g.x,pz-g.z)/Math.max(dt,.001); g.set(px,y0,pz); const vu=tc>2.4; mira(C,vu?C.puesto[2]:tc<.95?C.puesto[2]:Math.PI,dt,vu?5:6); base(C,dt,v>.12?'walk':'idle',Math.min(1.2,v));
      if(tc<2.3){ const u=un(1.55,2.2), Z=V3(0,0,1); P=mez(tc<1.55?mez(M,L2W(C,0,1.05,.3),un(.85,1.25)):L2W(C,0,1.05,.3),e.c,u); const gi=ease(un(1.2,1.75)); N=ejeX(C,1).multiplyScalar(1-gi).addScaledVector(Z,gi).normalize(); const co=P.clone().addScaledVector(N,gi*q.L*.28), la=ejeX(C,1).multiplyScalar(q.r+.02+(1-gi)*.12); manos(C,co.clone().sub(la),co.clone().add(la)); if(tc>=2.2&&hay&&!e.lleno){ e.ver(true); } }
      else agarra(C,L2W(C,0,1.02,.26),ejeX(C,1),.2,0,1); }
    else { const w=un(1.15,2.0)*(1-un(2.6,3.3)), k=ease(w); if(A.ab){ descCpos(C,dt,y0); mira(C,tc>2.5?C.puesto[2]:C.puesto[2]+.9,dt,5); base(C,dt); if(tc<2.35){ P=mez(mez(M,L2W(C,0,1.05,.3),un(.85,1.25)),L2W(C,0,.34,.42),un(1.3,2.2)); agarra(C,P,ejeX(C,1),hm*.8,q.r*.5); if(tc>2.2) P=null; } else agarra(C,mez(L2W(C,0,.34,.42),L2W(C,0,1.05,.3),un(2.35,2.9)),ejeX(C,1),.2); }
      else { g.set(A.x,y0-.78*k,A.z); mira(C,C.puesto[2],dt); base(C,dt); if(tc<2.05){ const u=un(.85,1.25); P=mez(M,L2W(C,0,1.2,.15),u); N=ejeX(C,1).multiplyScalar(1-ease(u)).add(V3(0,ease(u),0)).normalize(); const la=ejeX(C,1); if(u>.5){ const d=la.multiplyScalar(q.r+.03); manos(C,P.clone().sub(d).add(V3(0,-.06,0)),P.clone().add(d).add(V3(0,.04,0)),1); } else agarra(C,P,la,hm*.8,q.r*.75,1); } else descManos(C); } }
    if(hay&&tc>=.8&&P&&!(e&&e.lleno)){ n=N||(ax=ejeX(C,1)); if(!N&&ax.dot(eb)<0) n=ax.negate(); cs=P; } if(hay&&tc>=.8&&N&&!A.ab&&n.y<.98&&n.dot(eb)<0){ n=n.clone(); n.x*=-1; n.z*=-1; }
    sh.visible=!!n&&!!cs; if(sh.visible){ sh.position.copy(cs); nariz(sh,n); } }
  const descCpos=(C,dt,y)=>{ const g=C.g.position, A=C.asoma, k=Math.min(1,dt*7); g.x+=(A.x-g.x)*k; g.z+=(A.z-g.z)*k; g.y+=(y-g.y)*k; }, descManos=C=>{ const H=C.asoma, y=H.y+.07-C.g.position.y; if(H.ab||y>1.5) agarra(C,L2W(C,0,1.12,.28),ejeX(C,1),.2,0,1); else manos(C,L2W(C,-H.r-.05,y,.12),L2W(C,H.r+.05,y,.12),1); };
  const alReves=C=>{ const p=C.pts.map(q=>q.slice()).reverse(); p.forEach(q=>q[3]=C.L-q[3]); return {pts:p,L:C.L}; };

  // ---- acciones en cola: cada una devuelve true al terminar ----
  const cargaCaja=(P,K)=>{ const c=L2W(P,0,.86,.2+K.d/2), a=P.g.rotation.y; K.g.position.copy(c); K.g.rotation.y=a; agarra(P,L2W(P,0,.95,.3),ejeX(P,1),Math.min(.3,K.w/2),0,1); };
  function va(P,x,z,v,K,ang){ let R=null, f=0; return dt=>{ if(!R) R=ruta(W.D,P.g.position.x,P.g.position.z,x,z); if(!f){ if(R.length&&paso(P,R[0][0],R[0][1],v,dt)) R.shift(); if(!R.length) f=1; } if(f) base(P,dt); if(K) cargaCaja(P,K); if(f){ if(ang==null) return true; const d=mira(P,ang,dt,8); if(K) cargaCaja(P,K); return d<.06; } return false; }; }
  function sube(P,x,y,z,v=2){ let C=null, s=0, G=null; const D=W.D; return dt=>{ if(!G){ if(P.g.position.y>.6&&P.rol==='carga'||P.arriba){ C=camino(W.t,P.g.position.x,P.g.position.y,P.g.position.z,x,y,z); G=1; } else { const l=P.g.position.x>=0?1:-1, z0=Math.max(-D.L*.4,Math.min(D.L*.4,z)); G=va(P,l*(D.W+.42),z0,2.5,null,-l*Math.PI/2); C=()=>camino(W.t,l*(D.W+.42),0,z0,x,y,z); } } if(typeof G==='function'){ if(!G(dt)) return false; G=1; } if(typeof C==='function') C=C(); s+=dt*v; P.arriba=1; return trepar(P,C,s,dt); }; }
  const ponCaja=(P,K,c,abre)=>{ let T=0, p0=null, ok=0; return dt=>{ T+=dt; base(P,dt); if(!p0) p0=K.g.position.clone(); const u=ease(cl(T/.6)), fin=V3(c[0],c[1],c[2]); if(!ok){ K.g.position.lerpVectors(p0,fin,u); K.g.rotation.y=P.g.rotation.y; agarra(P,V3(K.g.position.x-Math.sin(P.g.rotation.y)*K.d*.4,K.g.position.y+K.h*.75,K.g.position.z-Math.cos(P.g.rotation.y)*K.d*.4),ejeX(P,1),Math.min(.3,K.w/2)); if(T>=.7){ ok=1; K.g.rotation.y=0; if(abre!=null) K.abre(abre); } } else { agarra(P,mez(V3(c[0]-Math.sin(P.g.rotation.y)*K.d*.4,c[1]+K.h*.75,c[2]-Math.cos(P.g.rotation.y)*K.d*.4),reposo(P),(T-.7)/.4),ejeX(P,1),.24); } return T>1.1; }; };
  const tomaCaja=(P,K)=>{ let T=0, p0=null; return dt=>{ T+=dt; base(P,dt); if(!p0){ p0=K.g.position.clone(); K.abre(false); } const f=P.g.rotation.y, bo=V3(p0.x-Math.sin(f)*K.d*.4,p0.y+K.h*.75,p0.z-Math.cos(f)*K.d*.4); if(T<.5) agarra(P,mez(reposo(P),bo,T/.45),ejeX(P,1),Math.min(.3,K.w/2)); else { const u=(T-.5)/.6, c=L2W(P,0,.86,.2+K.d/2); K.g.position.copy(mez(p0,c,u)); agarra(P,mez(bo,L2W(P,0,.95,.3),u),ejeX(P,1),Math.min(.3,K.w/2)); } return T>1.1; }; };
  // la tarima se atiende desde los dos extremos: sitio 0 por +z y sitio 1 por −z
  function ladoT(j,K){ const dz=K.d/2+.36; return j?[W.pal[0],W.sitio[1]-dz,0]:[W.pal[0],W.sitio[0]+dz,Math.PI]; }
  // deja el cajón vacío en la tarima y, si trae, vuelve con el lleno
  function cambioCajon(P,trae){ const v=W.sube?2:1.35, K=W.k1, N=W.k2, j=W.lib, [xa,za,aa]=ladoT(j,K), [xb,zb,ab]=ladoT(1-j,N), X=W.pal[0]-W.q.L/2-.65, A=W.A, zF=W.zc+K.d/2+.36, Q=[];
    Q.push(dt=>{ base(P,dt); return mira(P,Math.PI,dt,8)<.06; },tomaCaja(P,K),va(P,X,za,v,K),va(P,xa,za,v,K,aa),ponCaja(P,K,[W.pal[0],.15,W.sitio[j]],false),dt=>{ K.llena(); return true; });
    if(trae) Q.push(va(P,X,za,v),va(P,X,zb,v),va(P,xb,zb,v,null,ab),tomaCaja(P,N),va(P,X,zb,v,N),va(P,A.x,A.z,v,N,Math.PI),ponCaja(P,N,[A.x,W.h0,W.zc],true),dt=>{ W.k1=N; W.k2=K; W.lib=1-j; W.T=0; return true; }); else Q.push(dt=>{ W.guardado=1; return true; },va(P,X,za,2.4)); return Q; }

  const ROL={
    oruga(P,dt){ P.g.position.y=0; mira(P,P.puesto[2],dt); base(P,dt,'aprieta'); }, mira(P,dt){ mira(P,P.puesto[2],dt); base(P,dt,'wrench'); }, atras(P,dt){ mira(P,P.puesto[2],dt); base(P,dt,'wrench'); }, charla(P,dt){ mira(P,P.puesto[2],dt); base(P,dt,'look'); },
    conductor(P,dt){ mira(P,P.puesto[2],dt); base(P,dt,P.asoma?'look':'wrench'); if(P.asoma){ const H=P.asoma, y=H.y+.07; manos(P,L2W(P,-H.r-.05,y-P.g.position.y,.12),L2W(P,H.r+.05,y-P.g.position.y,.12),1); P.p.head.rotation.y=Math.sin(P.ph*.4)*.6; } },
    dentro(P,dt){ descC(dt); },
    nafta(P,dt){ const N=W.naf, g=P.g.position; if(P.v){ if(!P.v(dt)) return; P.v=null; N.ma.visible=true; N.lazo.visible=false; } if(P.pn&&N.t>26){ N.guarda(); P.cad.t=0; P.rol='cadena'; P.v=va(P,P.pc[0],P.pc[1],1.5,null,-Math.PI/2); return; } g.x+=(N.p[0]-g.x)*Math.min(1,dt*6); g.z+=(N.p[1]-g.z)*Math.min(1,dt*6); g.y=0; mira(P,Math.PI/2,dt); base(P,dt); N.t+=dt; const c=N.t%26, b=N.b, m=N.mano; N.ag.rotation.x=-Math.min(c,18)/18*4.6;   // el reloj avanza mientras carga; después mide con la varilla
      if(c<18.6||c>25){ N.va.visible=false; manos(P,V3(m.x-.03,m.y-.05,m.z+.05),V3(m.x+.03,m.y-.01,m.z-.04)); if(Math.sin(P.ph*.5)>.7){ P.p.head.rotation.y=.75; P.p.head.rotation.x=.1; } }
      else { const u=c<20?1-Math.abs(c-19.3)/.7:c<21.5?0:1, y=b.y+.42+(c<20?.12*Math.max(0,u):c<21.5?-.16*Math.sin((c-20)/1.5*Math.PI):.2*ease(cl((c-21.5)/.6))), x=c<21.5?b.x:b.x+(m.x-.02-b.x)*ease(cl((c-21.5)/.8)); N.va.visible=true; N.va.position.set(x,y,b.z+.045); N.va.rotation.z=c>21.5?.5*ease(cl((c-21.5)/.8)):0; const h=V3(x-(c>21.5?.1:0),y+.22,b.z+.045); manos(P,V3(m.x-.03,m.y-.05,m.z+.05),h); } },
    cadena(P,dt){ const K=P.cad, g=P.g.position; if(P.v){ K.suelo(); if(!P.v(dt)) return; P.v=null; } g.y=0; const t0=K.t; K.t+=dt; const t=K.t, mano=(a,d,u)=>a.clone().addScaledVector(d,u);
      if(t<10){ mira(P,-Math.PI/2,dt); base(P,dt); K.suelo('b'); const c=t%2, u=c<1.25?ease(cl(c/1.25)):1-ease(cl((c-1.25)/.75)), en=ease(cl(t/.6))*ease(cl((10-t)/.5)), A=V3(K.W-.02,.5,K.z1), d=V3(.42,.8,K.e*(.42-.95*u)).normalize(); const pi=V3(K.x+.1,.75,K.z1).lerp(A,en), a=mano(pi,d,1.22), b=mano(pi,d,.88); K.pon(K.ba,pi,d); manos(P,K.e>0?b:a,K.e>0?a:b); }   // hace fuerza de un lado al otro
      else if(t<20){ if(t0<10) P.v=va(P,K.x,K.z2,1.1,null,-Math.PI/2); mira(P,-Math.PI/2,dt); base(P,dt); K.suelo('m'); const c=(t-10.6)%1.5, u=t<10.6?0:c<.85?ease(cl(c/.8)):c<1.02?1-cl((c-.85)/.17)**2:0, f=V3(K.W+.06,.52,K.z2), m=V3(K.x-.2,.98+.42*u,K.z2-.02), h=f.lerp(V3(K.x+.1,1.98,K.z2-.32),u), d=h.sub(m).normalize(); K.pon(K.mz,m,d); manos(P,mano(m,d,.06),mano(m,d,.06+.3)); }                             // golpes de maza
      else if(t<27){ mira(P,-Math.PI/2,dt); base(P,dt); K.suelo(); const z=K.z2+Math.sin((t-20)*.9)*.3; g.z+=(K.z2+Math.sin((t-20)*.9)*.12-g.z)*Math.min(1,dt*3); manos(P,V3(K.W+.1,.62,z-.16),V3(K.W+.1,.72+.05*Math.sin(t*3),z+.16)); }
      else { K.t=0; if(P.pn){ P.rol='nafta'; P.v=va(P,P.pn[0],P.pn[1],1.5,null,Math.PI/2); W.naf.t=0; } else P.v=va(P,K.x,K.z1,1.1,null,-Math.PI/2); } },
    planilla(P,dt){ const q=P.pt[P.k]; if(P.w>0){ P.w-=dt; mira(P,q[2],dt); base(P,dt,'clip'); if(P.w<=0) P.k=(P.k+1)%P.pt.length; } else { if(!P.v) P.v=va(P,q[0],q[1],1.05); if(P.v(dt)){ P.v=null; P.w=5+Math.random()*4; } } } }; ROL.oruga2=ROL.oruga;
  function stepGente(dt){ W.fr++; const P=W.P, a=P[0], b=P[1], c=W.c, par=b&&!a.q.length&&!b.q.length&&!(c&&c.q.length);
    if(par){ if(W.T<W.C) ciclo(Math.min(dt*(W.apura?2.4:1),.12)); else { base(a,dt); agarra(a,reposo(a),ejeX(a,1),.24); base(b,dt); mira(b,Math.PI/2,dt); agarra(b,reposo(b),ejeX(b,-1),.24); if(c) descC(dt); W.sh.visible=false; if(!W.quieto){ if(W.k1.n>0) W.T=0; else a.q.push(...cambioCajon(a,true)); } } }
    P.forEach((p,i)=>{ if(p.q.length){ p.anda=0; if(p.cad) p.cad.suelo(); while(p.q.length&&p.q[0](dt)){ p.q.shift(); if(p.q.length) break; } } else if(p===c){ if(!par) descC(dt); } else if(b&&i<2){ if(!par){ base(p,dt,i?'look':'idle'); if(i){ mira(p,Math.PI/2,dt); agarra(p,reposo(p),ejeX(p,-1),.24); } } } else (ROL[p.rol]||ROL.charla)(p,dt); });
    stepTapas(W.t,dt); }
  // vuelven a su puesto desde donde estén
  const alPuesto=P=>{ if(P.rol==='carga') P.q.push(sube(P,W.best.x,W.best.y,W.best.z),dt=>{ base(P,dt); return mira(P,Math.PI/2,dt)<.1; }); else if(P.asoma) P.q.push(sube(P,P.asoma.x,P.asoma.y,P.asoma.z),entra(P,P.asoma,1.22)); else P.q.push(va(P,P.puesto[0],P.puesto[1],2.3,null,P.puesto[2])); };
  // entrar por la escotilla H: baja con las manos en el aro. hasta = cuánto baja (1,85 = desaparece adentro)
  function entra(P,H,hasta=1.85){ let d=0; const x=H.x, z=H.z; return dt=>{ d+=dt*(d<.25?.9:1.7); const g=P.g.position; g.x+=(x-g.x)*Math.min(1,dt*12); g.z+=(z-g.z)*Math.min(1,dt*12); g.y=H.y-Math.min(d,hasta); mira(P,0,dt); base(P,dt); const y=H.y+.07-Math.max(0,d-1.15); if(d>.35) manos(P,L2W(P,-H.r-.03,y-g.y,.1),L2W(P,H.r+.03,y-g.y,.1),1); else agarra(P,L2W(P,0,1.0,.2),ejeX(P,1),.26,0,1); if(d<.5&&P.p.legL){ P.p.legL.rotation.x=-.5*Math.sin(d*6.28); } return d>=hasta; }; }

  // ---------------- subir: cada uno desde donde está, por su escotilla ----------------
  function subir(t,nat){ try{ if(!t||t.T.static||t.T.support) return null; if(E.on) finE(); if(!W.P||W.t!==t) if(!trabajar(t,true)) return null; const P=W.P, R=W.R, n=P.length; W.sube=true; W.apura=true; W.quieto=true; W.guardado=0; baston(0);
      const pu=n===1?['HD']:n===2?['HD','TC']:n===3?['HD','TC','TL']:n===4?['TC','TL','TL','HD']:['TC','TL','TL','HC','HD','TC','HC','TL']; P.forEach((p,i)=>{ p.H=p===W.c?p.asoma:R[pu[i]]||[R.TC,R.TL,R.HC,R.HD][i%4]; p.dentro=0; p.sale=0; });
      // orden de entrada en cada escotilla: el que guarda el cajón, último
      const cola=new Map(), ord=P.slice().sort((a,b)=>(b===W.c)-(a===W.c)||(a.rol==='pasa')-(b.rol==='pasa')||(a.rol==='planilla')-(b.rol==='planilla')||(b.g.position.y>.5)-(a.g.position.y>.5)); for(const p of ord){ const L=cola.get(p.H)||[]; L.push(p); cola.set(p.H,L); }
      const rap=n>8?1.5:1, o={listo:0,T:0,step(dt){ o.T+=dt; let d=0; for(const p of P){ if(p.dentro){ d++; continue; } if(p.sale) continue; const i=p.i; if((i<2||p===W.c)&&P[1]&&(W.T<W.C&&W.T>=1.3&&W.sh.visible||P[1].anda)) continue;   // termina de guardar el proyectil que tiene
              const L=cola.get(p.H), k=L.indexOf(p); if(k>0&&(n>6?!L[k-1].sale||o.T-L[k-1].ts<.95:L[k-1].sale<2)){ if(i===0&&P[1]&&!W.guardado&&!p.q.length&&!p.guarda){ p.guarda=1; p.q.push(...cambioCajon(p,false)); } continue; }
              if(i===0&&P[1]&&!p.guarda){ p.guarda=1; p.q.push(...cambioCajon(p,false)); } if(p.q.length&&i!==0) p.q.length=0; if(p.rol==='nafta'&&W.naf) W.naf.guarda(); p.sale=1; p.ts=o.T; abrir(t,p.H); if(p.llave&&p.llave.parent){ const l=p.llave; hg.sc.attach(l); l.position.y=.03; l.rotation.set(0,1,0); W.cosas.push(l); }
              const H=p.H; if(p.asoma===H) p.q.push(dt=>{ const g=p.g.position; g.y-=dt*1.3*rap; base(p,dt); manos(p,L2W(p,-H.r,Math.max(.8,H.y+.05-g.y),.1),L2W(p,H.r,Math.max(.8,H.y+.05-g.y),.1),1); p.sale=2; if(g.y<H.y-1.85){ fuera(p); return true; } return false; });
              else p.q.push(sube(p,H.x,H.y,H.z,2.3*rap),dt=>{ p.sale=2; return true; },entra(p,H),dt=>{ fuera(p); return true; }); }
            stepGente(dt*1.2); o.listo=d/n; for(const [H,L] of cola) if(L.every(p=>p.dentro)&&H.g) H.ob=0; if(d===n&&!o.fin0) o.fin0=o.T; return !(o.fin0&&o.T>o.fin0+.55)&&o.T<20; },fin(){ baston(1); noTrab(); }};
      const fuera=p=>{ p.dentro=1; p.g.visible=false; p.sale=3; }; if(P[1]&&W.T>=W.C) W.T=0; return o; }catch(e){ console.warn('tripulación al tanque',e); noTrab(); return null; } }

  // ---------------- equipar: llegan caminando, trabajan, forman y saludan ----------------
  const tag=document.createElement('div'); tag.setAttribute('data-notr',''); tag.style.cssText='position:fixed;left:50%;top:9%;transform:translateX(-50%);z-index:60;text-align:center;color:#fff;pointer-events:none;text-shadow:0 2px 6px #000,0 0 2px #000;display:none'; document.body.appendChild(tag);
  function equipar(t){ if(E.on||!t||t.T.static||!hangarOn()||!hg||hg.obj!==t||/\b(llega|taller)\b/.test(document.body.className)) return false; try{ if(!trabajar(t,true)) return false; const D=W.D, P=W.P; baston(0);
      P.forEach((p,i)=>{ p.g.position.set(D.W+7.6+(i%3)*1.0,0,D.L*.5+3.2-i*.8+(i>8?6:0)); p.g.rotation.y=-Math.PI/2; p.arriba=0; if(i===0&&P[1]){ const K=W.k1; K.abre(false); p.q.push(va(p,W.A.x,W.A.z,2.3,K,Math.PI),ponCaja(p,K,[W.A.x,W.h0,W.zc],true)); } else alPuesto(p); });
      Object.assign(E,{on:true,t,D,T:0,cp:hg.cam.position.clone(),cl:V3(0,D.M.H*.45,0),f:0});
      document.body.classList.add('llega'); tag.style.display='block'; tag.innerHTML=`<div style="font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#ffd47a">${T2('La tripulación equipa el tanque','The crew gets the tank ready')}</div><div style="font-size:30px;font-weight:800">${VEH[t.key].label}</div><div style="font-size:12px;opacity:.75;margin-top:4px">${T2('Tocá para saltear','Click to skip')}</div>`; return true; }
    catch(e){ console.warn('equipar',e); noTrab(); return false; } }
  function finE(){ if(!E.on) return; E.on=false; baston(1); document.body.classList.remove('llega'); tag.style.display='none'; W.quieto=W.apura=false; if(W.P) for(const p of W.P) if(E.f||p.q.length){ if(p.i===0&&p.q.length&&!E.f&&W.P[1]){ noTrab(); break; } p.q.length=0; if(!(p.rol==='carga'&&E.f)&&!p.asoma) alPuesto(p); else if(p.asoma&&!E.f){ p.g.position.set(p.asoma.x,p.asoma.y-1.22,p.asoma.z); p.g.rotation.y=p.puesto[2]; } } if(hg) hg.idle=0; }
  const FORMA=13, FIN=17;
  function stepE(dt){ const {t,D}=E; if(!hangarOn()||hg.obj!==t||!W.P){ finE(); return; } E.T+=dt; const T=E.T, forma=T>FORMA, P=W.P;
    if(T>FORMA-1.6&&!W.quieto) W.quieto=W.apura=true;
    if(forma&&!E.f&&(!P[1]||W.T>=W.C||!W.sh.visible)){ E.f=1; const F=P.filter(p=>p.rol!=='carga'&&!p.asoma); F.forEach((p,i)=>{ p.q.length=0; const x=D.W*.2+1.9-(i%6)*.95, z=D.L*.5+2.6-Math.floor(i/6)*.9; let s=0; p.v=null; p.q.push(va(p,x,z,2.4,null,.75),dt=>{ s+=dt; base(p,dt); mira(p,.75,dt); const u=cl(s/.35)*cl((FIN-.3-E.T)/.4); if(u>0&&!p.llave) armIK(p.p.armR,V3(.186,.02,.02).lerp(V3(.1,.93,.1),ease(u)),V3(1,-.2,.1)); return false; }); }); }
    stepGente(dt); const M=D.M, R=M.L*.8+4.6, a=forma?.62:1.02-.1*Math.sin(T*.3), rr=forma?R*1.05:R, k=Math.min(1,dt*1.5), w=innerWidth, h=innerHeight, c=hg.cam;
    E.cp.lerp(V3(Math.sin(a)*rr+.8,forma?2.3:3.2,Math.cos(a)*rr),k); E.cl.lerp(V3(forma?.6:1,M.H*.5,forma?D.L*.25:0),k); c.aspect=w/h; c.position.copy(E.cp); c.lookAt(E.cl); c.setViewOffset(w,h,0,h*.04,w,h); c.updateProjectionMatrix();
    if(T>FIN) finE(); }
  { const _r=hgRender; hgRender=function(dt){ if(E.on&&hg&&hg.obj){ try{ stepE(Math.min(dt,.1)); }catch(e){ console.warn('equipar',e); finE(); noTrab(); } if(E.on){ const sm=renderer.shadowMap.enabled; renderer.shadowMap.enabled=true; renderer.render(hg.sc,hg.cam); renderer.shadowMap.enabled=sm; return true; } } return _r.apply(this,arguments); }; }
  const skip=e=>{ if(E.on&&E.T>.4){ e.preventDefault(); e.stopPropagation(); finE(); } };
  document.addEventListener('pointerdown',skip,true); document.addEventListener('keydown',e=>{ if(e.key==='Escape') skip(e); },true);
  // ---- en el garaje, alrededor del tanque que se muestra (si es tuyo y tiene tripulación). Se esconden en las animaciones (camión, taller) ----
  { const _r=hgRender; let cad=0; hgRender=function(dt){ try{ if(hg&&hg.obj&&hangarOn()&&!E.on&&!W.sube){ const oc=/\b(llega|taller)\b/.test(document.body.className); if(hg.obj!==W.t){ if(W.P) noTrab(); if(!oc&&Math.hypot(hg.obj.root.position.x,hg.obj.root.position.z)<.1&&HV()&&HV().V.root&&!HV().V.want&&(W.no!==hg.obj||(cad+=dt)>.6)){ cad=0; W.no=trabajar(hg.obj)?null:hg.obj; } }
          if(W.P){ if(W.oc!==oc){ W.oc=oc; for(const p of W.P) p.g.visible=!oc; for(const o of W.cosas) o.visible=!oc; const R=W.R; for(const k of ['TC','TL','HD','HC']) if(R[k].g) R[k].g.visible=!oc; } if(!HV()||!HV().V.root) noTrab(); else if(!oc) stepGente(Math.min(dt||.016,.1)); } } }catch(e){ console.warn('equipar: trabajo',e); noTrab(); W.no=hg&&hg.obj; } return _r.apply(this,arguments); }; }
  { const _s=hgShow; hgShow=function(){ window._hgArma=1; try{ return _s.apply(this,arguments); }finally{ window._hgArma=0; } }; }
  // para revisar: de dónde sale cada escotilla y cuánto la tapa el modelo; dónde se para el que carga y si algo lo atraviesa
  const tapado=(m,H,k=.75)=>{ let n=0,c=0; for(let a=0;a<12;a++) for(const q of [.3,.65,1]){ n++; if(m.h(H.x+Math.cos(a*.524)*H.r*k*q,H.z+Math.sin(a*.524)*H.r*k*q)>H.y+.06) c++; } return c/n; };
  function auditar(t){ t._mapaG=t._escG=null; const m=mapa(t), R=escotillas(t), D=datos(t), Hc=R.TL.x>=R.TC.x||R.TL===R.TC?R.TL:R.TC, b=lugarCarga(m,D,Hc), f=v=>v.toFixed(2), q=H=>`${H.o||'?'}(${f(H.x)},${f(H.y)},${f(H.z)}) tap ${f(H.ab?0:tapado(m,H))}`; return `TC ${q(R.TC)} TL ${R.TL===R.TC?'=':q(R.TL)} HD ${R.HD===R.TC?'=':q(R.HD)} | ${b?`pie (${f(b.x)},${f(b.y)},${f(b.z)}) choca ${f(b.ch)} firme ${f(b.fi)} dh ${f(Math.hypot(b.x-Hc.x,b.z-Hc.z))} al ${f(Hc.y-b.y)}`:'SIN PIE'}`; }
  window.TRIPGAR={auditar,alto,mapa,escotillas,trabajar,subir,equipar,E,fin:finE,trabajo:W,noTrab};
})();
