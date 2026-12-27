/* ---------- TAM y TAM 2C-A2, 3.ª versión: cantos redondeados y piezas de verdad (26/12/2026) ----------
   Paso 3 del realismo (pedido de Sebastián con el video del T-90). Referencia: las fotos y el texto de "Tanque Argentino Mediano (TAM)" de
   Tank Encyclopedia (Cicalesi & Rivas; Mazarrasa; Fogliani), solo para mirar; todo por código. Lo que cambió respecto de gfria44.js:
   - El TAM de serie NO lleva faldones ("removed on the series TAM"): se ven los 3 rodillos y la oruga de arriba; en las puntas, los
     guardabarros triangulares. El 2C-A2 sigue con faldones.
   - Ruedas dobles con llanta hundida, bulones y maza; costados más inclinados con estiba (pala, pico, barreta, eslabones, cable con sus
     terminales) y la rejilla del escape a la derecha; tapa grande del motor en el glacis; faros con protector, espejos, traba del cañón.
   - Torre: techo que baja largo hacia el mantelete, caja de la mira del apuntador, 4 Wegmann en fila con su baranda, portañuela de vainas,
     canasto, bidones; popa con la puerta, el teléfono de infantería y las persianas de los radiadores.
   roundPoly(): redondea los cantos de un poliedro (casi) convexo. Cada cara se corre hacia adentro r y se vuelve a sacar por su normal; los
   huecos entre caras se rellenan con una franja curva y las esquinas con un casquete. El canto agarra la luz como en una chapa real. */
(()=>{
  if(!window.GF44||!window.U44) return;
  const _steel=new THREE.MeshStandardMaterial({color:0x5a5650,roughness:.55,metalness:.55}), _rub=new THREE.MeshLambertMaterial({color:0x1d1c1a});
  const _cv=new THREE.MeshLambertMaterial({color:0x5c573f}), _wd=new THREE.MeshLambertMaterial({color:0x7a5c3a}), _red=new THREE.MeshLambertMaterial({color:0x7a1512});
  const lens=new THREE.MeshStandardMaterial({color:0x7fa0b0,roughness:.1,metalness:.7,emissive:0x0a1418});
  const rx=(m,a)=>{ m.rotation.x=a; return m; }, rz=(m,a)=>{ m.rotation.z=a; return m; }, st=m=>{ m.userData.stand=1; return m; };
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);

  // ---- cantos redondeados ----
  function roundPoly(m,r,seg=2){ const src=m.geometry.index?m.geometry.toNonIndexed():m.geometry, P=src.attributes.position, key=new Map(), vs=[], T=[];
    const id=i=>{ const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=Math.round(x*2e3)+','+Math.round(y*2e3)+','+Math.round(z*2e3); let v=key.get(k); if(v==null){ v=vs.length; vs.push(V(x,y,z)); key.set(k,v); } return v; };
    const a=V(),b=V();
    for(let i=0;i<P.count;i+=3){ const t=[id(i),id(i+1),id(i+2)]; if(t[0]===t[1]||t[1]===t[2]||t[0]===t[2]) continue; const n=a.subVectors(vs[t[1]],vs[t[0]]).cross(b.subVectors(vs[t[2]],vs[t[0]])).clone(), ar=n.length(); if(ar<1e-7) continue; T.push({t,n:n.divideScalar(ar),ar}); }
    // caras = triángulos vecinos en el mismo plano
    const E=new Map(); T.forEach((q,i)=>{ q.g=i; for(let k=0;k<3;k++){ const u=q.t[k],w=q.t[(k+1)%3],h=u<w?u+'_'+w:w+'_'+u; let e=E.get(h); if(!e) E.set(h,e={u:Math.min(u,w),w:Math.max(u,w),f:[]}); e.f.push(i); } });
    const root=i=>{ while(T[i].g!==i) i=T[i].g; return i; };
    for(const e of E.values()) if(e.f.length===2&&T[e.f[0]].n.dot(T[e.f[1]].n)>.9985) T[root(e.f[1])].g=root(e.f[0]);
    const G=new Map(); T.forEach((q,i)=>{ q.r=root(i); let n=G.get(q.r); if(!n) G.set(q.r,n=V()); n.addScaledVector(q.n,q.ar); }); for(const n of G.values()) n.normalize();
    const VG=vs.map(()=>new Set()); for(const q of T) for(const v of q.t) VG[v].add(q.r);
    // cuánto entra cada vértice: n·d = −r para todas sus caras (mínimos cuadrados)
    const D=vs.map((v,i)=>{ const M=new THREE.Matrix3(), e=[1e-4,0,0,0,1e-4,0,0,0,1e-4], s=V(); for(const g of VG[i]){ const n=G.get(g), c=[n.x,n.y,n.z]; for(let p=0;p<3;p++) for(let q=0;q<3;q++) e[p*3+q]+=c[p]*c[q]; s.addScaledVector(n,-r); }
      M.fromArray(e).invert(); s.applyMatrix3(M); if(s.length()>r*3) s.setLength(r*3); return s.add(v); });
    const pos=[],nor=[],uv=[]; const put=(p,n,g)=>{ pos.push(p.x,p.y,p.z); nor.push(n.x,n.y,n.z);
      if(Math.abs(g.y)>.5) uv.push(p.z*.3,(p.y+1.5-Math.abs(p.x))*.3); else if(Math.abs(g.x)>=Math.abs(g.z)) uv.push(p.z*.3,p.y*.3); else uv.push(p.x*.3,p.y*.3); };
    const at=(v,n)=>D[v].clone().addScaledVector(n,r), c1=V(), c2=V(), nn=V();
    const tri=(p,np,q,nq,s,ns,g)=>{ c1.subVectors(q,p); c2.subVectors(s,p); nn.copy(np).add(nq).add(ns); if(c1.cross(c2).dot(nn)<0){ const x=q,y=nq; q=s; nq=ns; s=x; ns=y; } put(p,np,g); put(q,nq,g); put(s,ns,g); };
    const mix=(n1,n2,k)=>n1.clone().lerp(n2,k).normalize();
    for(const q of T){ const n=G.get(q.r); tri(at(q.t[0],n),n,at(q.t[1],n),n,at(q.t[2],n),n,n); }
    for(const e of E.values()){ if(e.f.length!==2) continue; const g1=T[e.f[0]].r, g2=T[e.f[1]].r; if(g1===g2) continue; const n1=G.get(g1), n2=G.get(g2);
      for(let k=0;k<seg;k++){ const x=mix(n1,n2,k/seg), y=mix(n1,n2,(k+1)/seg), p=at(e.u,x),q=at(e.w,x),s=at(e.w,y),o=at(e.u,y); tri(p,x,q,x,s,y,n1); tri(p,x,s,y,o,y,n1); } }
    vs.forEach((v,i)=>{ const L=[...VG[i]].map(g=>G.get(g)); if(L.length<3) return; const A=V(); L.forEach(n=>A.add(n)); A.normalize(); const X=L[0].clone().addScaledVector(A,-L[0].dot(A)).normalize(), Y=A.clone().cross(X);
      L.sort((p,q)=>Math.atan2(p.dot(Y),p.dot(X))-Math.atan2(q.dot(Y),q.dot(X))); const c=at(i,A);
      L.forEach((n,k)=>{ const o=L[(k+1)%L.length]; for(let j=0;j<seg;j++){ const x=mix(n,o,j/seg), y=mix(n,o,(j+1)/seg); tri(c,A,at(i,x),x,at(i,y),y,A); } }); });
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.computeBoundingSphere();
    m.geometry=g; return m; }
  window.roundPoly=roundPoly;

  // ---- ayudas ----
  // caja de cantos redondeados liviana: 44 triángulos (rboxGeo usa más de 300 y acá hay más de cien cajas); el canto se ve curvo por las normales
  const _rb=new Map(); function rbox(p,w,h,d,x,y,z,mat,r=.03,uz=0){ r=Math.min(r,w*.45,h*.45,d*.45); const k=[w,h,d,r,uz].map(v=>v.toFixed(3)).join(); let g=_rb.get(k);
    if(!g){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d)); roundPoly(m,r,1); g=m.geometry; if(uz){ const U=g.attributes.uv; for(let i=0;i<U.count;i++) U.setXY(i,U.getX(i)+uz,U.getY(i)+.3); } _rb.set(k,g); } const o=new THREE.Mesh(g,mat); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; p.add(o); return o; }
  const _g=new Map(), geo=(k,f)=>{ let g=_g.get(k); if(!g) _g.set(k,g=f()); return g; };
  const add=(p,g,m,x=0,y=0,z=0)=>{ const o=new THREE.Mesh(g,m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; p.add(o); return o; };
  // caño curvo por puntos (barandas, cables, canastos)
  function pipe(p,pts,r,mat,o={}){ const c=new THREE.CatmullRomCurve3(pts.map(q=>V(...q)),!!o.closed,'catmullrom',o.t??.12); return add(p,new THREE.TubeGeometry(c,o.n||pts.length*3,r,o.s||6,!!o.closed),mat); }
  // tuerca sin tapa de abajo (nadie la ve): las acostadas llevan las dos tapas porque pueden mirar para cualquier lado
  const nut=(a,b,h,n,two)=>geo('nut'+[a,b,h,n,two?1:0].map(v=>v.toFixed(4)).join(),()=>{ const P=[],at=(r,y,i)=>[Math.cos(i/n*6.2832)*r,y,Math.sin(i/n*6.2832)*r]; for(let i=0;i<n;i++){ const A=at(b,-h/2,i),B=at(b,-h/2,i+1),C=at(a,h/2,i+1),D=at(a,h/2,i); P.push(...A,...C,...B,...A,...D,...C,0,h/2,0,...C,...D); if(two) P.push(0,-h/2,0,...A,...B); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2)); g.computeVertexNormals(); return g; });
  function bolts(p,L,ax,r=.02,mat=_steel){ const g=ax==='y'?nut(r,r*1.15,.022,6):nut(r,r*1.15,.022,5,1); for(const [x,y,z] of L){ const b=add(p,g,mat,x,y,z); b.castShadow=false; if(ax==='x') b.rotation.z=Math.PI/2; else if(ax==='z') b.rotation.x=Math.PI/2; } }
  function weld(p,a,b,mat){ const d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]), c=cyl(p,.011,.011,d.length(),(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,5,mat); c.castShadow=false; c.quaternion.setFromUnitVectors(V(0,1,0),d.normalize()); return c; }
  function epis(p,x,y,z,a,mat){ const g=rbox(p,.17,.11,.12,x,y,z,mat,.025); g.rotation.y=a; box(g,.125,.05,.012,0,.008,.058,lens); return g; }

  // ---- rueda doble del Marder: goma, llanta hundida, 8 bulones, maza con tapa ----
  function roadWheel(root,x,y,z,r,tw,mat){ const w=wheel(root,x,y,z,r); w.children[0].visible=false; const k=r.toFixed(2)+tw, h=tw*.42;
    const P=(L)=>L.map(([a,b])=>new THREE.Vector2(a*r,b*h));
    add(w,geo('gom'+k,()=>new THREE.LatheGeometry(P([[.8,.95],[.96,.95],[1,.84],[1,.2],[.8,.12],[.8,-.12],[1,-.2],[1,-.84],[.96,-.95],[.8,-.95]]).reverse(),20)),_rub);
    add(w,geo('lla'+k,()=>new THREE.LatheGeometry(P([[.0,.98],[.18,.96],[.23,.62],[.42,.5],[.62,.42],[.74,.9],[.82,.98],[.82,-.98],[.74,-.9],[.62,-.42],[.23,-.62],[.18,-.96],[0,-.98]]).reverse(),20)),mat);
    for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; { const q=x>0?-1:1, b=add(w,nut(.017,.02,.03,5),mat,Math.cos(a)*r*.36,q*h*.6,Math.sin(a)*r*.36); if(q<0) b.rotation.x=Math.PI; b.castShadow=false; } }
    for(const q of [-1,1]) cyl(w,r*.1,r*.12,.03,0,q*h*1.02,0,8,mat); return w; }
  function gear(root,lkL,lkR,mat,o){ const {tx,tw,hb,wy,wR,WZ,SZ,SY,SR,IZ,IY,IR,RZ,RY,RR}=o, N=WZ.length-1, fr=SZ>IZ, F=fr?[SZ,SY,SR]:[IZ,IY,IR], B=fr?[IZ,IY,IR]:[SZ,SY,SR], prof=[[F[0],F[1]+F[2]+.05]]; RZ.forEach(z=>prof.push([z,RY+RR+.045]));
    prof.push([B[0],B[1]+B[2]+.04],[B[0]-B[2]-.04,B[1]],[B[0]+.12,B[1]-B[2]-.02],[WZ[N],0],[WZ[0],0],[F[0]-.12,F[1]-F[2]-.03],[F[0]+F[2]+.04,F[1]]);
    for(const s of [-1,1]){ const x=s*tx; trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.07);
      for(let k=0;k<28;k++){ const z=WZ[N]-.25+k*(WZ[0]-WZ[N]+.5)/27; const d=box(root,.05,.08,.07,x,.1,z,darkMat); d.castShadow=false; }
      WZ.forEach((z,i)=>{ roadWheel(root,x,wy,z,wR,tw,mat); const a=rbox(root,.1,.12,.56,s*(hb+.07),wy+.13,z+.22,mat,.03); a.rotation.x=-.42; cyl(root,.09,.1,.12,s*(hb+.05),wy+.24,z+.43,12,mat).rotation.z=Math.PI/2;   // brazo y cubo de la barra de torsión
        if(i<2||i>N-2){ rx(cyl(root,.045,.045,.34,s*(hb+.11),wy+.42,z+.12,8,_steel),.6); rx(cyl(root,.055,.055,.18,s*(hb+.11),wy+.5,z+.17,8,mat),.6); } });                                                                        // amortiguador
      for(const z of RZ){ const w=wheel(root,x,RY,z,RR); w.children[0].visible=false; for(const q of [-1,1]){ cyl(w,RR,RR,tw*.24,0,q*tw*.27,0,14,_rub); cyl(w,RR*.72,RR*.72,.02,0,q*tw*.4,0,12,mat); } cyl(w,RR*.35,RR*.35,tw*.86,0,0,0,8,mat); rbox(root,.14,.12,.1,s*(hb+.08),RY,z,mat,.02); }
      { const sp=wheel(root,x,SY,SZ,SR); sp.children[0].visible=false; for(const q of [-1,1]){ const y=q*tw*.3; cyl(sp,SR*.9,SR*.9,.035,0,y,0,24,mat); cyl(sp,SR*.62,SR*.7,.05,0,y+q*.03,0,20,mat);
          for(let i=0;i<12;i++){ const a=i/12*Math.PI*2, tt=new THREE.Mesh(_tgTooth,_steel); tt.position.set(Math.cos(a)*SR,y,Math.sin(a)*SR); tt.rotation.y=-a; tt.scale.set(.8,.14,.8); sp.add(tt); if(i%2) cyl(sp,.018,.018,.03,Math.cos(a)*SR*.52,y+q*.06,Math.sin(a)*SR*.52,5,mat); } }
        cyl(sp,SR*.3,SR*.3,tw*.78,0,0,0,12,mat); cyl(root,.19,.24,.22,s*(hb+.09),SY,SZ,16,mat).rotation.z=Math.PI/2; }                                                                                                       // motriz y mando final
      { const w=roadWheel(root,x,IY,IZ,IR,tw,mat); const a=rbox(root,.09,.11,.44,s*(hb+.06),IY+.04,IZ+(fr?.22:-.22),mat,.03); a.rotation.x=fr?.3:-.3; } } }

  // ---- herramientas (z a lo largo, acostadas sobre la chapa) ----
  const clamp=(p,x,y,z,mat)=>{ box(p,.05,.07,.045,x,y,z,mat); };
  function shovel(p,x,y,z,mat){ rx(cyl(p,.02,.02,.95,x,y,z,7,_wd),Math.PI/2); const b=rbox(p,.025,.2,.27,x,y,z+.6,_steel,.01); clamp(p,x,y,z-.3,mat); clamp(p,x,y,z+.3,mat); box(p,.03,.13,.03,x,y,z-.49,_wd); }
  function pick(p,x,y,z,mat){ rx(cyl(p,.022,.026,.85,x,y,z,7,_wd),Math.PI/2); pipe(p,[[x,y-.24,z+.36],[x,y-.1,z+.43],[x,y+.1,z+.43],[x,y+.24,z+.36]],.022,_steel,{n:8,s:5}); clamp(p,x,y,z-.2,mat); clamp(p,x,y,z+.2,mat); }
  function bar(p,x,y,z,l){ rx(cyl(p,.016,.016,l,x,y,z,6,_steel),Math.PI/2); }

  function tam(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, c2=I.ref==='tam2c', L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW;
    const sw=W/2-.03, tx=W/2-tw/2-.05, hb=tx-tw/2-.05, fy=1.18, ins=.27, tilt=Math.atan(ins/(deck-fy));
    gear(root,lkL,lkR,mat,{tx,tw,hb,wy:.345,wR:.335,WZ:[1.98,1.19,.4,-.39,-1.18,-1.97],SZ:2.8,SY:.7,SR:.3,IZ:-2.83,IY:.64,IR:.28,RZ:[1.58,0,-1.58],RY:.95,RR:.1});
    // ---- casco ----
    const zN=zf-.08, yN=fy-.04, gA=13.6*Math.PI/180, zG=zN-(deck-yN)/Math.tan(gA), ht=sw-ins;
    roundPoly(profMesh(root,[[zN,fy-.02],[zr+.1,fy-.02],[zr+.02,fy-.2],[zr+.02,.54],[zr+.34,.42],[zf-.8,.42],[zf-.02,.84],[zN+.02,yN]],hb*2,0,mat),.03);
    const RT=(z,b,h,y0,y1)=>[[-b,y0,z],[b,y0,z],[h,y1,z],[-h,y1,z]];
    const hull=fixWindingBT(loftBT(root,[RT(zN,sw-.12,sw-.15,fy-.05,yN+.03),RT(zN-.5,sw,sw-.1,fy-.05,yN+.03+.5*Math.tan(gA)),RT(zG,sw,ht,fy-.05,deck),RT(zr+.3,sw,ht,fy-.05,deck),RT(zr+.02,sw-.02,ht+.13,fy-.05,fy+.16)],mat,true));
    roundPoly(hull,.035); hull.userData.hullSide=1;
    const gp=(u,h=0)=>({y:yN+(deck-yN)*u+h*Math.cos(gA),z:zN-(zN-zG)*u+h*Math.sin(gA)});
    const G0=(x,u,h=0)=>{ const p=gp(u,h), g=new THREE.Group(); g.position.set(x,p.y,p.z); g.rotation.x=gA; root.add(st(g)); return g; };        // grupo apoyado en el glacis (z hacia la trompa)
    // tapa grande del motor (todo el lado derecho se abre): chapa apenas levantada, bisagras, manijas y rejilla de aire
    { const g=G0(-.52,.55,.004); rbox(g,1.42,.03,1.5,0,0,0,mat,.012); for(const x of [-.5,.5]){ const h=rz(cyl(g,.03,.03,.2,x,.03,-.75,8,mat),Math.PI/2); box(g,.2,.02,.12,x,.02,-.68,mat); }
      bolts(g,[-.62,-.2,.2,.62].map(x=>[x,.022,.66]).concat([-.62,.62].flatMap(x=>[-.3,.2].map(z=>[x,.022,z]))),'y');
      box(g,.86,.012,.5,-.1,.018,-.3,darkMat); for(let i=0;i<8;i++){ const b=box(g,.84,.028,.028,-.1,.03,-.51+i*.06,mat); b.rotation.x=.5; b.castShadow=false; }
      for(const x of [-.38,.3]) pipe(g,[[x-.09,.01,.36],[x-.08,.06,.36],[x+.08,.06,.36],[x+.09,.01,.36]],.011,_steel,{n:8,s:5}); }
    // conductor a la izquierda: brazola, tapa abovedada, 3 periscopios; adelante, el rompeolas de nervios
    { const g=G0(.76,.86,0); g.rotation.x=gA*.35; cyl(g,.36,.4,.07,0,.03,0,28,mat); const d=add(g,geo('dom',()=>new THREE.SphereGeometry(.34,24,7,0,Math.PI*2,0,Math.PI/2)),mat,0,.06,-.02); d.scale.y=.2; box(g,.16,.05,.1,0,.07,-.38,mat);
      pipe(g,[[-.09,.11,-.05],[-.08,.17,-.05],[.08,.17,-.05],[.09,.11,-.05]],.012,_steel,{n:8,s:5}); for(const a of [-.6,0,.6]) epis(g,Math.sin(a)*.43,.07,Math.cos(a)*.43,a,mat);
      if(c2){ const c=rbox(g,.2,.16,.2,.3,.12,.52,mat,.03); box(c,.12,.09,.012,0,0,.1,lens); }
      const n=G0(.76,.5,.004); rbox(n,.86,.02,.62,0,0,0,mat,.008); for(let i=0;i<5;i++) rbox(n,.82,.035,.035,0,.025,-.24+i*.12,mat,.012); }
    // traba del cañón, plegada sobre el glacis
    { const g=G0(.16,.3,.02); for(const s of [-1,1]){ weld(g,[s*.19,.03,.32],[s*.05,.06,-.24],mat).scale.set(2.2,1,2.2); rbox(g,.09,.05,.12,s*.19,.015,.34,mat,.015); } const r=add(g,new THREE.TorusGeometry(.1,.024,6,14,Math.PI*1.1),mat,0,.06,-.32); r.rotation.x=-Math.PI/2; rbox(g,.18,.05,.06,0,.06,-.22,mat,.015); }
    // rompeolas chico, faros con protector, espejos, luces de posición, ganchos, cadena de la trompa
    for(const s of [-1,1]){ const p=gp(.05,0), g=new THREE.Group(); g.position.set(s*(sw-.36),p.y,p.z); root.add(st(g));
      rbox(g,.34,.05,.2,0,.02,0,mat,.015); const f=rx(cyl(g,.095,.075,.15,-s*.03,.15,.02,16,mat),Math.PI/2); rx(cyl(g,.083,.083,.012,-s*.03,.15,.1,16,lens),Math.PI/2); rx(cyl(g,.1,.1,.02,-s*.03,.15,.088,16,_steel),Math.PI/2);
      rbox(g,.08,.09,.09,s*.12,.1,.03,darkMat,.015); box(g,.05,.03,.012,s*.12,.115,.078,_red);
      pipe(g,[[-.17,.03,.1],[-.17,.27,.12],[.0,.31,.12],[.17,.27,.12],[.17,.03,.1]],.013,mat,{n:18}); pipe(g,[[0,.31,.12],[0,.3,-.02],[0,.04,-.08]],.013,mat,{n:8});
      pipe(g,[[s*.2,.02,-.06],[s*.24,.26,-.04],[s*.3,.46,-.02]],.011,_steel,{n:8,s:5}); const m=rx(cyl(g,.085,.085,.03,s*.31,.52,-.02,16,mat),Math.PI/2); rx(cyl(g,.075,.075,.006,s*.31,.52,-.037,16,lens),Math.PI/2);
      const h=new THREE.Group(); h.position.set(s*.62,.7,zf-.12); root.add(st(h)); rbox(h,.05,.2,.2,-.06,0,0,mat,.02); rbox(h,.05,.2,.2,.06,0,0,mat,.02); rz(cyl(h,.03,.03,.2,0,0,.05,10,_steel),Math.PI/2); const k=add(h,geo('gri',()=>new THREE.TorusGeometry(.075,.019,8,16)),_steel,0,-.07,.09); k.rotation.y=Math.PI/2; k.scale.y=1.25;
      // guardabarros: chapa inclinada adelante, faldilla triangular que tapa la motriz, goma
      const u=rbox(root,tw+.1,.025,.42,s*tx,fy-.13,zf-.05,mat,.01); u.rotation.x=.55; st(u); st(rx(box(root,tw+.06,.24,.018,s*tx,fy-.34,zf+.13,_rub),-.12));
      st(profMesh(root,[[zN-.02,fy-.02],[zN+.05,fy-.12],[zN+.02,fy-.34],[zN-.42,fy-.36],[zN-1.25,fy-.05],[zN-1.25,fy-.02]],.03,s*(sw-.012),mat)); st(rbox(root,.05,.035,1.28,s*(sw-.005),fy-.035,zN-.62,mat,.012));
      st(profMesh(root,[[zr+.72,fy-.02],[zr+.72,fy-.06],[zr+.42,fy-.3],[zr-.02,fy-.36],[zr-.02,fy-.02]],.03,s*(sw-.012),mat)); st(rx(box(root,tw+.06,.26,.018,s*tx,fy-.42,zr-.05,_rub),.1)); st(rx(rbox(root,tw+.08,.025,.3,s*tx,fy-.16,zr,mat,.01),-.9)); }
    bolts(root,[-.8,-.4,0,.4,.8].map(x=>[x,yN-.1,zN+.03]),'z',.022); weld(root,[-hb,yN-.02,zN+.02],[hb,yN-.02,zN+.02],mat);
    // ---- costados: todo cuelga de un grupo inclinado como la chapa (x hacia afuera, y hacia arriba) ----
    for(const s of [-1,1]){ const g=new THREE.Group(); g.position.set(s*(sw+.004),fy,0); g.rotation.z=s*tilt; root.add(st(g)); const X=d=>s*d, hh=(deck-fy)/Math.cos(tilt);
      for(let i=0;i<13;i++){ const b=rbox(g,.03,.05,.09,X(.01),.02,zf-1.35-i*.4,mat,.01); b.castShadow=false; }                                                                // grapas del borde
      pipe(g,[[X(.05),.12,1.62],[X(.05),.13,1.2],[X(.05),.09,.4],[X(.05),.13,-.6],[X(.05),.09,-1.5],[X(.05),.12,-2.0]],.021,_steel,{n:30,t:.5,s:7});                             // cable de remolque
      for(const [z,d] of [[1.7,1],[-2.08,-1]]){ const e=add(g,geo('oj',()=>new THREE.TorusGeometry(.055,.02,8,16)),_steel,X(.05),.12,z+d*.05); e.rotation.y=Math.PI/2; rx(cyl(g,.032,.024,.16,X(.05),.12,z-d*.07,8,_steel),Math.PI/2); }
      for(const z of [1.2,.4,-.6,-1.5]) clamp(g,X(.03),.11,z,mat);
      if(s>0){ // izquierda: pala, pico, barreta, manijas y eslabones de repuesto
        shovel(g,X(.05),.32,.72,mat); pick(g,X(.05),.3,-.42,mat); bar(g,X(.04),.21,.5,1.5);
        rbox(g,.05,.04,.95,X(.02),hh-.13,-1.65,mat,.012); for(let i=0;i<5;i++){ const k=rbox(g,.06,.2,.15,X(.045),hh-.24,-1.27-i*.18,_steel,.015); box(k,.03,.05,.1,X(.035),0,0,darkMat); }
        pipe(g,[[X(0),.2,1.36],[X(.09),.22,1.36],[X(.09),.36,1.36],[X(0),.38,1.36]],.013,mat,{n:12,s:5}); }
      else { // derecha: escape con su rejilla de malla y el soporte de grilletes; caja de herramientas y bidón
        const e=rbox(g,.09,.3,.62,X(.02),.25,.98,mat,.025); box(g,.012,.22,.5,X(.068),.25,.98,darkMat); for(let i=0;i<11;i++){ const b=box(g,.012,.22,.012,X(.076),.25,.75+i*.046,_steel); b.castShadow=false; } for(let i=0;i<5;i++){ const b=box(g,.012,.012,.5,X(.078),.16+i*.045,.98,_steel); b.castShadow=false; }
        bolts(g,[.72,1.24].flatMap(z=>[.14,.36].map(y=>[X(.068),y,z])),'x'); rbox(g,.06,.2,.42,X(.02),.24,1.58,mat,.015); for(const z of [1.5,1.66]){ const k=add(g,geo('gr2',()=>new THREE.TorusGeometry(.05,.017,7,14,Math.PI*1.4)),_steel,X(.07),.25,z); k.rotation.y=Math.PI/2; }
        rbox(g,.17,.26,.72,X(.08),.29,-.5,mat,.03); for(const z of [-.75,-.25]) box(g,.02,.07,.05,X(.17),.36,z,_steel); bar(g,X(.04),.3,-1.55,1.1); clamp(g,X(.03),.3,-1.2,mat); clamp(g,X(.03),.3,-1.9,mat); }
      // 2C-A2: faldones con bulones y bisagras
      if(c2) for(let i=0;i<7;i++){ const l=.74, z=zN-1.0-i*(l+.015); if(z-l/2<zr+.35) break; const p=st(rbox(root,.055,.56,l,s*(sw+.05),fy-.3,z,mat,.018,z*.3)); bolts(p,[-.3,.3].flatMap(a=>[-.2,.2].map(b=>[s*.03,b,a])),'x',.022); for(const a of [-.2,.2]) rbox(p,.05,.1,.09,-0,.3,a,mat,.015); } }
    // ---- techo ----
    { const g=st(new THREE.Group()); g.position.set(0,deck,0); root.add(g); for(const s of [-1,1]) weld(g,[s*(ht-.06),.002,zG-.1],[s*(ht-.06),.002,zr+.4],mat);
      for(const x of [-.72,.72]){ rbox(g,.52,.035,.5,x,.012,zr+.6,mat,.012); box(g,.44,.01,.42,x,.032,zr+.6,darkMat); for(let i=0;i<6;i++){ const b=box(g,.42,.02,.03,x,.04,zr+.43+i*.068,mat); b.rotation.x=.5; b.castShadow=false; } }
      for(const [x,z] of [[ht-.16,.95],[-(ht-.16),.95],[ht-.2,-2.2],[-(ht-.2),-2.2]]){ rz(cyl(g,.05,.055,.03,x,.01,z,12,mat),0); }
      if(c2){ const a=rbox(g,.62,.34,.46,-.86,.17,zr+.62,mat,.04); for(let i=0;i<5;i++) box(a,.5,.02,.03,0,.175,-.16+i*.08,darkMat); } }
    // ---- popa: puerta con marco, persianas de los radiadores, teléfono, luces, tambores ----
    { const zp=zr+.0, y0=.62, y1=fy-.02; const d=st(rbox(root,.74,y1-y0,.05,-.05,(y0+y1)/2,zp,mat,.02)); pipe(d,[[-.4,-.28,.0],[-.4,.28,0],[.4,.28,0],[.4,-.28,0]],.018,mat,{closed:1,n:24}); for(const y of [-.17,.17]) rz(cyl(d,.028,.028,.14,.4,y,-.03,8,mat),0); pipe(d,[[-.28,-.07,-.03],[-.28,-.06,-.09],[-.28,.06,-.09],[-.28,.07,-.03]],.012,_steel,{n:8,s:5});
      for(const s of [-1,1]){ const g=st(new THREE.Group()); g.position.set(s*.74,.86,zp); root.add(g); rbox(g,.36,.5,.05,0,0,0,mat,.015); for(let i=0;i<8;i++){ const b=box(g,.32,.03,.03,0,-.2+i*.057,-.035,mat); b.rotation.x=-.6; b.castShadow=false; } box(g,.32,.46,.01,0,0,-.024,darkMat);
        const q=st(new THREE.Group()); q.position.set(s*(sw-.22),fy+.02,zp-.01); root.add(q); rbox(q,.18,.1,.08,0,0,0,mat,.02); rx(cyl(q,.034,.034,.02,-.04,0,-.045,10,_red),Math.PI/2); rx(cyl(q,.03,.03,.02,.045,0,-.045,10,lens),Math.PI/2);
        const h=st(new THREE.Group()); h.position.set(s*.52,.56,zp-.03); root.add(h); rbox(h,.05,.16,.18,-.055,0,0,mat,.02); rbox(h,.05,.16,.18,.055,0,0,mat,.02); const k=add(h,geo('gri',()=>new THREE.TorusGeometry(.075,.019,8,16)),_steel,0,-.05,-.08); k.rotation.y=Math.PI/2;
        // tambor de 200 l en su cuna
        const T=st(new THREE.Group()); T.position.set(s*.66,deck-.02,zr-.24); root.add(T); const b=rz(add(T,geo('tmb',()=>{ const P=[[0,.44],[.24,.44],[.25,.46],[.285,.46],[.285,.16],[.3,.145],[.285,.13],[.285,-.13],[.3,-.145],[.285,-.16],[.285,-.46],[.25,-.46],[.24,-.44],[0,-.44]].map(q=>new THREE.Vector2(q[0],q[1])).reverse(); return new THREE.LatheGeometry(P,24); }),mat),Math.PI/2);
        for(const x of [-.3,.3]){ rz(cyl(T,.295,.295,.035,x,0,0,24,_steel),Math.PI/2); box(T,.05,.07,.06,x,.3,0,_steel); pipe(T,[[x,-.05,.36],[x,-.33,.3],[x,-.33,-.08],[x,-.22,-.24]],.024,mat,{n:12}); } rz(cyl(T,.035,.035,.03,s*.47,.14,.05,10,_steel),Math.PI/2); }
      const f=st(rbox(root,.2,.26,.12,.52,fy+.2,zp+.02,mat,.025)); box(f,.12,.16,.01,0,0,-.062,darkMat); pipe(f,[[.04,-.06,-.06],[.1,-.16,-.1],[.02,-.24,-.07],[-.05,-.13,-.05]],.009,_rub,{n:12,s:5}); }                    // teléfono de infantería

    // ---- torre ----
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const th=M.th, hw=M.tw/2, hl=M.tl/2, ym=th*.34;
    const R0=[[-hw*.72,-hl*.94],[hw*.72,-hl*.94],[hw*.84,-hl*.5],[hw*.82,hl*.02],[hw*.3,hl*.86],[-hw*.3,hl*.86],[-hw*.82,hl*.02],[-hw*.84,-hl*.5]];
    const R1=[[-hw*.84,-hl],[hw*.84,-hl],[hw,-hl*.52],[hw*.97,hl*.02],[hw*.37,hl],[-hw*.37,hl],[-hw*.97,hl*.02],[-hw,-hl*.52]];
    const R2=[[-hw*.68,-hl*.9],[hw*.68,-hl*.9],[hw*.79,-hl*.52],[hw*.76,-hl*.02],[hw*.44,hl*.44],[-hw*.44,hl*.44],[-hw*.76,-hl*.02],[-hw*.79,-hl*.52]];
    const ring=(R,y)=>R.map(([x,z])=>[x,y,z]); const shell=fixWindingBT(loftBT(tur,[ring(R0,.03),ring(R1,ym),ring(R2,th)],mat,true)); roundPoly(shell,.035); shell.userData.turShell=1;
    cyl(tur,hw*.8,hw*.84,.07,0,.0,-.1,40,darkMat);
    const top=(x,z)=>{ const z0=hl*.44; return z<=z0?th:th-(z-z0)/(hl-z0)*(th-ym); };                                                                                                       // alto del techo (baja hacia el mantelete)
    // mantelete: caja redondeada con funda de lona, coaxial, orificio de la mira
    const gy=th*.4, G=gunMount(t,tur,0,gy,hl*.93,M.gl,M.gr,mat,{shield:false}), gr=M.gr;
    { const c=rz(cyl(G.gp,.21,.21,.7,0,0,-.04,20,mat),Math.PI/2); rbox(G.gp,.66,.42,.34,0,0,.06,mat,.09); rx(cyl(G.gp,.15,.2,.2,0,0,.3,20,mat),Math.PI/2); rx(cyl(G.gp,.165,.165,.03,0,0,.36,20,_steel),Math.PI/2);
      rx(cyl(G.gp,.034,.034,.07,.25,.02,.25,10,mat),Math.PI/2); rx(cyl(G.gp,.017,.017,.24,.25,.02,.34,8,darkMat),Math.PI/2); bolts(G.gp,[[-.27,.15,.235],[.27,.15,.235],[-.27,-.15,.235],[.27,-.15,.235]],'z'); }
    // tubo pintado: refuerzo cónico, evacuador con abrazaderas, manga térmica en el 2C, boca con reborde
    G.bm.material=mat; const Z=(r1,r2,l,z,m=mat,s=20)=>rx(cyl(G.barrel,r2,r1,l,0,0,z,s,m),Math.PI/2), ev=M.gl*.56;                                                                       // r1 = atrás, r2 = adelante
    Z(gr*1.45,gr*1.25,1.1,.85); Z(gr*1.3,gr*1.72,.12,ev-.4); Z(gr*1.75,gr*1.75,.68,ev); Z(gr*1.72,gr*1.2,.14,ev+.41); for(const z of [-.3,.3]){ Z(gr*1.84,gr*1.84,.045,ev+z,_steel); }
    if(c2) for(const [a,b] of [[1.42,ev-.47],[ev+.5,M.gl-.02]]){ Z(gr*1.36,gr*1.36,b-a,(a+b)/2,mat); for(let z=a+.02;z<b;z+=.44) Z(gr*1.45,gr*1.45,.04,z,_steel); }
    Z(gr*1.12,gr*1.12,.14,M.gl+.06,mat); Z(gr*.72,gr*.72,.006,M.gl+.134,darkMat);
    // mira del apuntador: caja blindada con visera sobre la chapa inclinada (derecha)
    { const z=hl*.44, g=new THREE.Group(); g.position.set(-hw*.47,th-.02,z); tur.add(g); rbox(g,.44,.34,.56,0,.13,0,mat,.035); rbox(g,.5,.035,.6,0,.31,.02,mat,.014); box(g,.32,.2,.012,0,.13,.284,darkMat); box(g,.26,.14,.012,0,.13,.29,lens);
      bolts(g,[-.17,.17].flatMap(y=>[-.18,.18].map(q=>[-.225,.13+y*.6,q])),'x'); pipe(g,[[-.07,.33,-.1],[-.06,.38,-.1],[.06,.38,-.1],[.07,.33,-.1]],.011,_steel,{n:8,s:5}); }
    // cúpula del jefe (derecha) con 8 episcopios y escotilla abovedada; anteojo PERI adelante
    { const x=-hw*.4, z=-hl*.24; cyl(tur,.42,.46,.1,x,th+.04,z,30,mat); cyl(tur,.35,.37,.16,x,th+.14,z,30,mat); for(let i=0;i<8;i++){ const a=(i+.5)/8*Math.PI*2; epis(tur,x+Math.sin(a)*.385,th+.14,z+Math.cos(a)*.385,a,mat); }
      const d=add(tur,geo('dom',()=>new THREE.SphereGeometry(.34,24,7,0,Math.PI*2,0,Math.PI/2)),mat,x,th+.21,z); d.scale.y=.26; pipe(tur,[[x-.1,th+.28,z],[x-.09,th+.34,z],[x+.09,th+.34,z],[x+.1,th+.28,z]],.012,_steel,{n:8,s:5}); rbox(tur,.2,.07,.12,x,th+.2,z-.37,mat,.02);
      if(!c2){ cyl(tur,.1,.12,.14,x+.05,th+.06,z+.62,16,mat); const p=rbox(tur,.17,.2,.19,x+.05,th+.21,z+.62,mat,.04); box(p,.11,.1,.012,0,.02,.095,lens); } }
    // cargador (izquierda): escotilla, aro con la MAG
    { const x=hw*.4, z=-hl*.2; cyl(tur,.38,.41,.06,x,th+.02,z,28,mat); const d=add(tur,geo('dom',()=>new THREE.SphereGeometry(.34,24,7,0,Math.PI*2,0,Math.PI/2)),mat,x,th+.05,z); d.scale.y=.16; rbox(tur,.18,.06,.12,x,th+.05,z-.39,mat,.02); epis(tur,x,th+.07,z+.47,0,mat);
      const r=add(tur,geo('aro',()=>new THREE.TorusGeometry(.45,.021,7,36)),_steel,x,th+.13,z); r.rotation.x=Math.PI/2; for(let i=0;i<4;i++){ const a=i*Math.PI/2+.7; cyl(tur,.015,.015,.12,x+Math.cos(a)*.45,th+.07,z+Math.sin(a)*.45,6,_steel); }
      mgMount(tur,x,th+.48,z+.45,{post:.32,...MG_AA,seat:['loader','commander']}); }
    // costados de la torre: Wegmann en fila con baranda, portañuela, manijas, bidones, rollo
    for(const s of [-1,1]){ const a=Math.atan2(hw*.98-hw*.78,th-ym), g=new THREE.Group(); g.position.set(s*hw*.985,ym,-hl*.52); g.rotation.z=s*a; tur.add(g); const X=d=>s*d;                          // grupo apoyado en la chapa de arriba
      rbox(g,.16,.03,.8,X(.08),.22,.16,mat,.01); for(let i=0;i<4;i++){ const z=-.13+i*.195, c=new THREE.Group(); c.position.set(X(.1),.3,z); c.rotation.order='YXZ'; c.rotation.y=s*.5; c.rotation.x=.85; g.add(c); cyl(c,.045,.045,.2,0,.0,0,14,mat); cyl(c,.052,.052,.03,0,.1,0,14,mat); cyl(c,.036,.036,.006,0,.118,0,12,darkMat); cyl(c,.05,.035,.06,0,-.12,0,12,_steel); }
      pipe(g,[[X(.01),.12,-.28],[X(.19),.2,-.28],[X(.21),.38,-.26],[X(.21),.4,.16],[X(.21),.38,.58],[X(.19),.2,.6],[X(.01),.12,.6]],.013,mat,{n:30});
      pipe(g,[[X(0),.1,-.72],[X(.07),.11,-.71],[X(.07),.11,-.42],[X(0),.1,-.4]],.012,mat,{n:12,s:5});
      if(s>0){ const h=new THREE.Group(); h.position.set(X(.01),.24,.98); g.add(h); rz(cyl(h,.15,.16,.035,0,0,0,24,mat),Math.PI/2); rbox(h,.03,.06,.12,X(.01),0,-.18,mat,.01); bolts(h,[0,1,2,3,4,5].map(i=>[X(.022),Math.sin(i*1.047)*.12,Math.cos(i*1.047)*.12]),'x',.014); }
      else { const r=rx(cyl(g,.075,.075,.5,X(.07),.22,1.0,14,_cv),Math.PI/2); for(const z of [.84,1.16]) rx(cyl(g,.08,.08,.03,X(.07),.22,z,14,_wd),Math.PI/2); }
      const rr=arRoundel(g,X(.012),.13,s>0?.72:.72,s>0?0:Math.PI,.42); }
    H.liftEyes(tur,[[hw*.6,th-.03,hl*.2],[-hw*.6,th-.03,hl*.2],[hw*.58,th-.03,-hl*.8],[-hw*.58,th-.03,-hl*.8]]);
    // techo: extractor, tapa trasera con bulones, soldaduras, antenas con su base
    { const v=add(tur,geo('hon',()=>new THREE.SphereGeometry(.12,16,6,0,Math.PI*2,0,Math.PI/2)),mat,.02,th,-hl*.58); v.scale.y=.7; cyl(tur,.08,.08,.05,.02,th+.01,-hl*.58,14,mat); rbox(tur,.95,.022,.34,0,th+.004,-hl*.77,mat,.008); bolts(tur,[-.42,-.14,.14,.42].flatMap(x=>[-.12,.12].map(z=>[x,th+.018,-hl*.77+z])),'y',.016);
      for(const s of [-1,1]) weld(tur,[s*hw*.44,th+.002,hl*.42],[s*hw*.74,th+.002,-hl*.02],mat); H.antenna(t,tur,hw*.6,th,-hl*.84,2.4); for(const s of [-1,1]){ cyl(tur,.05,.065,.05,s*hw*.6,th+.01,-hl*.84,12,mat); cyl(tur,.03,.04,.12,s*hw*.6,th+.08,-hl*.84,10,darkMat); } cyl(tur,.009,.012,2.1,-hw*.6,th+1.15,-hl*.84,5,darkMat); }
    // canasto con lonas, bolsos, bidones y una red enrollada
    { const bk=c2?.62:.42, z0=-hl*.93, zb=-hl-bk, y0=th*.24, y1=th*.8, bw=hw*(c2?.86:.76); for(const y of [y0,y1,(y0+y1)/2]) pipe(tur,[[-bw,y,z0],[-bw,y,zb+.06],[-bw+.06,y,zb],[bw-.06,y,zb],[bw,y,zb+.06],[bw,y,z0]],y===y1||y===y0?.019:.011,mat,{n:30,s:6});
      const nb=c2?9:6; for(let i=0;i<nb;i++){ const x=-bw+.05+i*(2*bw-.1)/(nb-1); weld(tur,[x,y0,zb],[x,y1,zb],mat); weld(tur,[x,y0,zb],[x,y0,z0+.05],mat); }
      const zc=(z0+zb)/2-.03; rbox(tur,bw*.62,.26,bk*.62,-bw*.5,y0+.15,zc,_cv,.09); const l=rz(cyl(tur,.12,.12,bw*.8,bw*.42,y0+.14,zc-.04,14,_cv),Math.PI/2); for(const x of [.2,.62]) rz(cyl(tur,.127,.127,.03,bw*x,y0+.14,zc-.04,14,darkMat),Math.PI/2);
      const n=rz(cyl(tur,.1,.1,bw*1.1,-bw*.1,y0+.36,zc,12,mat),Math.PI/2);
      for(const x of [bw*.88]){ const j=rbox(tur,.13,.34,.3,x,y0+.19,zc+.02,mat,.03); box(j,.04,.04,.16,0,.19,0,_steel); } }
    if(c2){ const px=-hw*.62, pz=-hl*.62; cyl(tur,.09,.12,.4,px,th+.2,pz,18,mat); const hd=rbox(tur,.38,.34,.38,px,th+.55,pz,mat,.06); box(hd,.26,.16,.012,0,.03,.19,darkMat); box(hd,.11,.12,.014,-.06,.03,.192,lens); box(hd,.08,.08,.014,.07,.03,.192,lens); rbox(hd,.05,.24,.26,.2,0,0,mat,.02);   // COAPS
      cyl(tur,.014,.014,.4,hw*.12,th+.2,-hl*.86,6,_steel); cyl(tur,.05,.05,.05,hw*.12,th+.42,-hl*.86,12,mat);                                                                                      // estación meteorológica
      for(const s of [-1,1]) { const e=rbox(tur,.12,.1,.1,s*hw*.66,th+.04,hl*.02,mat,.025); box(e,.07,.05,.012,0,.005,.05,lens); } }                                                              // detectores láser del ELAWS
    H.finish(t,M,I,tur,G,deck,{gy,cup:1,drvZ:zf-.9,glL:1.1,engF:1});
    joinGun(t); t.seatPos.driver=V3(.76,deck-.5,zf-1.1); t.seatPos.engine=V3(-.6,deck*.55,zf-1.2); t.seatPos.trans=V3(0,.7,zf-.35); t.seatPos.mg1=V3(.76,deck-.5,zf-1.1);
  }
  // El cañón se mueve aparte y fusion.js no lo une: acá se juntan sus piezas por material. La mitad de adelante va en otra malla con
  // position.z > gl/2, porque setBarrelLook (danos.js) esconde lo que está ahí cuando el tubo se rompe.
  function joinGun(t){ if(window.FUSION===false||!window.mergePartsTW) return; const gl=t.T.m.gl;
    for(const R of [t.gunPivot,t.barrel]){ const S=new Map(), half=R===t.barrel; for(const o of [...R.children]){ if(!o.isMesh||o===t.barrelMesh||!o.visible||o.children.length||o.userData.tank) continue; o.updateMatrix(); const f=half&&o.position.z>gl*.5, k=o.material.uuid+f; let G=S.get(k); if(!G) S.set(k,G={f,mat:o.material,L:[]}); G.L.push(o); }
      for(const G of S.values()){ if(G.L.length<2) continue; const z=G.f?gl*.75:0, off=new THREE.Matrix4().makeTranslation(0,0,-z); const m=add(R,mergePartsTW(G.L.map(o=>({g:o.geometry,m:off.clone().multiply(o.matrix)}))),G.mat,0,0,z); for(const o of G.L) R.remove(o); m.userData.merged=1; } } }
  window.DET3={gear,roadWheel,rbox,add,geo,pipe,bolts,weld,epis,shovel,pick,bar,clamp,joinGun,roundPoly,M:{_steel,_rub,_cv,_wd,_red,lens}};   // ayudas para los próximos tanques
  GF44.REFS.tam=GF44.REFS.tam2c=tam; for(const k of ['tam','tam2c']) GF44.setM(k,{},{trW:.46});
})();
