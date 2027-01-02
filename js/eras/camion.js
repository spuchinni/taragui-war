/* ---------- Tanque nuevo que llega en camión (pedido de Sebastián, 20/11/2026, con el "Oshkosh M1070 HET M1A1 Abrams" de Sketchfab de referencia) ----------
   Cada vez que un tanque pasa a ser tuyo (comprado, regalado por el entrenamiento, el premio diario, una nación nueva…), la primera vez que
   aparece en el garaje no está ahí: llega por la explanada arriba de un transporte de tanques Oshkosh M1070 + semirremolque M1000 (hecho por
   código), frena, baja las rampas, el tanque baja marcha atrás, gira en el lugar hasta su lugar y el camión se va. Tocar/clic o Esc lo saltea.
   Solo para tanques desbloqueados mientras jugás (PROG.llegaPend): los que ya tenías no vuelven a llegar (ver sync, 22/11/2026). */
(()=>{
  const S=()=>document.getElementById('llegaBox');
  { const st=document.createElement('style'); st.textContent='body.llega .hg>*:not(canvas){opacity:0!important;pointer-events:none!important;transition:opacity .4s} body.llega .hgHint{display:none}'; document.head.appendChild(st); }
  const M=c=>new THREE.MeshLambertMaterial({color:c});
  const MAT={tan:M(0xaa9d82),oli:M(0x5d6343),dark:M(0x2c2c2a),tire:M(0x1e1e1d),rim:M(0x6b6a60),glass:new THREE.MeshLambertMaterial({color:0x1c262c,emissive:0x070c0f}),
    steel:M(0x6f706a),red:new THREE.MeshBasicMaterial({color:0x8a1a12}),amber:new THREE.MeshBasicMaterial({color:0xd08a1a}),lens:new THREE.MeshBasicMaterial({color:0xe8e4cc})};
  const bx=(p,w,h,d,x,y,z,m)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); b.position.set(x,y,z); b.castShadow=b.receiveShadow=true; p.add(b); return b; };
  const cy=(p,r,len,x,y,z,m,seg=14,axis='z')=>{ const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,seg),m); if(axis==='z') c.rotation.x=Math.PI/2; else if(axis==='x') c.rotation.z=Math.PI/2; c.position.set(x,y,z); c.castShadow=true; p.add(c); return c; };
  // ---- el equipo: tractor M1070 (8x8, 9,1 × 2,59 m) + semirremolque M1000 (5 ejes, 40 ruedas, piso de 3,66 m de ancho) ----
  // Origen = centro del piso del semirremolque, a la altura del piso (DECK). Adelante = +x.
  // ---- logo de ADA Logística (pedido de Sebastián, 26/11/2026): calco azul con las letras de su logo redibujadas en un canvas ----
  // 26/12/2026 (Sebastián: "sacale el fondo azul, dejá solo el logo blanco"): el camión usa adaTex(1) = solo las letras blancas, sin fondo ni flechas
  let ADA_TEX=null, ADA_W=null;
  function adaTex(solo){ if(solo?ADA_W:ADA_TEX) return solo?ADA_W:ADA_TEX; const c=document.createElement('canvas'); c.width=solo?640:1024; c.height=512; const g=c.getContext('2d');
    const rr=(x,y,w,h,r)=>{ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); };
    if(!solo){ rr(6,6,1012,500,46); g.fillStyle='#1f4f9e'; g.fill(); g.lineWidth=10; g.strokeStyle='#e9eef5'; g.stroke(); }
    // letras del logo (A sin travesaño, D cuya base se une a la pata de la primera A), coordenadas del logo original 683 × 398
    g.save(); g.translate(70,52); g.scale(.78,.78); g.translate(-235,-117); g.fillStyle='#fff';
    g.beginPath(); g.moveTo(235,515); g.lineTo(298,117); g.lineTo(390,117); g.lineTo(448,458); g.lineTo(585,458); g.quadraticCurveTo(612,458,612,430);
    g.lineTo(612,205); g.quadraticCurveTo(612,172,580,172); g.lineTo(548,172); g.lineTo(548,418); g.lineTo(482,418); g.lineTo(482,117); g.lineTo(605,117);
    g.quadraticCurveTo(678,117,678,190); g.lineTo(678,440); g.quadraticCurveTo(678,515,605,515); g.lineTo(390,515); g.lineTo(342,222); g.lineTo(295,515); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(700,515); g.lineTo(765,117); g.lineTo(855,117); g.lineTo(918,515); g.lineTo(857,515); g.lineTo(808,222); g.lineTo(760,515); g.closePath(); g.fill(); g.restore();
    g.fillStyle='#fff'; g.font='700 74px Arial,sans-serif'; g.textAlign='left'; g.fillText('LOGÍSTICA',72,468);
    // flechas >> como las de su página
    g.fillStyle='#5aa8ff'; if(!solo) for(const x of [780,870]){ g.beginPath(); g.moveTo(x,150); g.lineTo(x+40,150); g.lineTo(x+110,240); g.lineTo(x+40,330); g.lineTo(x,330); g.lineTo(x+70,240); g.closePath(); g.fill(); }
    const t=new THREE.CanvasTexture(c); t.anisotropy=4; if(typeof renderer!=='undefined'&&renderer) t.encoding=renderer.outputEncoding===THREE.sRGBEncoding?THREE.sRGBEncoding:t.encoding;
    if(solo) return ADA_W=new THREE.MeshLambertMaterial({map:t,transparent:true,emissive:0x3a3a3a});
    ADA_TEX=new THREE.MeshLambertMaterial({map:t,transparent:true}); return ADA_TEX; }
  function adaDecal(p,w,x,y,z,side){ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*.8),adaTex(1)); m.position.set(x,y,z); if(side<0) m.rotation.y=Math.PI; p.add(m); return m; }
  const DECK=1.05, DL=11.2, RAMP=2.5, REAR=-DL/2, TKX=DL/2+2.9;
  // ---- 26/12/2026 (pedido de Sebastián: "quiero que este camión sea el que traiga los tanques", "M1070 Heavy Equipment Transport" de SpatialNeglect en
  // Sketchfab, solo para mirar; por código): 1 eje adelante + 3 atrás, trompa angosta con guardabarros en cuña, cabina con parabrisas inclinado, cuello de
  // cisne arqueado con el auxilio y las barandas, piso con ranuras y rampas altas caladas. Todo unido por material (bake): pocas llamadas de dibujo.
  const canvasTex=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4;
    if(typeof renderer!=='undefined'&&renderer) t.encoding=renderer.outputEncoding===THREE.sRGBEncoding?THREE.sRGBEncoding:t.encoding; return t; };
  const RM={};
  function rigMats(col){ if(RM[col]) return RM[col];
    const grime=canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#f4f2ee'; g.fillRect(0,0,w,h); let s=7; const r=()=>(s=(s*16807)%2147483647)/2147483647;   // polvo, chorreaduras y rayones suaves
      for(let i=0;i<260;i++){ g.fillStyle=`rgba(${r()<.5?'60,50,38':'255,250,235'},${.02+r()*.05})`; const q=4+r()*26; g.beginPath(); g.ellipse(r()*w,r()*h,q,q*(.4+r()),r()*3,0,7); g.fill(); }
      for(let i=0;i<34;i++){ g.fillStyle=`rgba(70,56,40,${.05+r()*.08})`; g.fillRect(r()*w,r()*h,1+r()*2,20+r()*70); }
      for(let i=0;i<40;i++){ g.strokeStyle=`rgba(50,44,36,${.1+r()*.15})`; g.beginPath(); const x=r()*w,y=r()*h; g.moveTo(x,y); g.lineTo(x+r()*16-8,y+r()*8-4); g.stroke(); } });
    const mesh=canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#17160f'; g.fillRect(0,0,w,h); g.fillStyle=col==='tan'?'#a8966f':'#565c3e'; for(let i=0;i<=12;i++){ g.fillRect(i*w/12-4,0,8,h); g.fillRect(0,i*h/12-3,w,6); } });
    const c=MAT[col].color.clone(); return RM[col]={P:new THREE.MeshLambertMaterial({color:c,map:grime}),P2:new THREE.MeshLambertMaterial({color:c.clone().multiplyScalar(.8),map:grime}),grille:new THREE.MeshLambertMaterial({map:mesh})}; }
  // sólido entre anillos de puntos [x,y,z] (caras planas); da vuelta las caras si quedaron para adentro
  function loft(p,rings,m){ const n=rings[0].length, T=[]; const tri=(a,b,c)=>T.push(a,b,c);
    for(let i=0;i<rings.length-1;i++) for(let j=0;j<n;j++){ const a=rings[i][j],b=rings[i][(j+1)%n],c=rings[i+1][(j+1)%n],d=rings[i+1][j]; tri(a,b,c); tri(a,c,d); }
    const A=rings[0], B=rings[rings.length-1]; for(let j=1;j<n-1;j++){ tri(A[0],A[j+1],A[j]); tri(B[0],B[j],B[j+1]); }
    let v=0; for(let i=0;i<T.length;i+=3){ const [a,b,c]=[T[i],T[i+1],T[i+2]]; v+=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]); }
    if(v<0) for(let i=0;i<T.length;i+=3){ const q=T[i+1]; T[i+1]=T[i+2]; T[i+2]=q; }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(T.flat(),3)); g.computeVertexNormals();
    const N=g.attributes.normal, uv=[]; T.forEach((q,i)=>{ const nx=Math.abs(N.getX(i)),ny=Math.abs(N.getY(i)),nz=Math.abs(N.getZ(i)); uv.push(...(ny>nx&&ny>nz?[q[0]*.5,q[2]*.5]:nx>nz?[q[2]*.5,q[1]*.5]:[q[0]*.5,q[1]*.5])); });
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); const o=new THREE.Mesh(g,m); p.add(o); return o; }
  // perfil [x,y] con espesor de z0 a z1
  function prof(p,pts,z0,z1,m){ const sh=new THREE.Shape(pts.map(q=>new THREE.Vector2(q[0],q[1]))), g=new THREE.ExtrudeGeometry(sh,{depth:z1-z0,bevelEnabled:false}); g.translate(0,0,z0); const o=new THREE.Mesh(g,m); p.add(o); return o; }
  function pipe(p,pts,r,m){ for(let i=0;i<pts.length-1;i++){ const a=new THREE.Vector3(...pts[i]), b=new THREE.Vector3(...pts[i+1]), d=b.clone().sub(a), l=d.length();
      const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l+r,7),m); c.position.copy(a).addScaledVector(d,.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()); p.add(c); } }
  // une lo que cuelga de g en una malla por material
  function bake(g){ g.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(), by=new Map();
    g.traverse(o=>{ if(o.isMesh){ if(!by.has(o.material)) by.set(o.material,[]); by.get(o.material).push(o); } });
    const out=[]; by.forEach((L,m)=>{ const G=L.map(o=>{ const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(); q.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)); return q; });
      const n=G.reduce((s,q)=>s+q.attributes.position.count,0), geo=new THREE.BufferGeometry();
      for(const [k,z] of [['position',3],['normal',3],['uv',2]]){ const a=new Float32Array(n*z); let i=0; for(const q of G){ a.set(q.attributes[k].array,i); i+=q.attributes[k].count*z; } geo.setAttribute(k,new THREE.BufferAttribute(a,z)); }
      G.forEach(q=>q.dispose()); L.forEach(o=>o.geometry.dispose()); const o=new THREE.Mesh(geo,m); o.castShadow=o.receiveShadow=true; out.push(o); });
    while(g.children.length) g.remove(g.children[0]); out.forEach(o=>g.add(o)); return g; }
  // rueda (eje en z, cara de afuera = +z): goma con hombros redondos y tacos, llanta hundida y maza
  function wheelGeo(r,w,rim,big){ const g=new THREE.Group(), h=w/2, ri=r*.6;
    const t=new THREE.Mesh(new THREE.LatheGeometry([[ri,-h*.8],[r*.8,-h],[r*.93,-h*.93],[r*.985,-h*.7],[r*.985,h*.7],[r*.93,h*.93],[r*.8,h],[ri,h*.8]].map(q=>new THREE.Vector2(q[0],q[1])),30),MAT.tire); t.rotation.x=Math.PI/2; g.add(t);
    const nt=big?26:20; for(let i=0;i<nt;i++){ const a=i/nt*Math.PI*2; for(const s of [-1,1]){ const b=bx(g,r*.045,r*.13,h*.86,Math.cos(a+s*.06)*r*.985,Math.sin(a+s*.06)*r*.985,s*h*.47,MAT.tire); b.rotation.order='ZYX'; b.rotation.z=a+s*.06; b.rotation.x=s*.35; } }
    for(const s of [-1,1]){ const f=new THREE.Mesh(new THREE.LatheGeometry([[ri*1.02,h*.84],[ri*.93,h*.84],[ri*.86,h*.45],[ri*.6,big?h*.5:h*.3],[.001,big?h*.5:h*.3]].map(q=>new THREE.Vector2(q[0],q[1])),24),rim); f.rotation.x=s*Math.PI/2; g.add(f);
      if(big){ const q=bx(g,ri*.72,ri*.72,.06,0,0,s*h*.55,rim); q.rotation.z=.0; const q2=bx(g,ri*.5,ri*.5,.05,0,0,s*h*.68,rim); q2.rotation.z=0; cy(g,ri*.17,.06,0,0,s*h*.82,MAT.dark,10); }
      else cy(g,ri*.36,h*.5,0,0,s*h*.45,MAT.rim,10);
      for(let i=0;i<10;i++){ const a=(i+.5)/10*Math.PI*2; cy(g,r*.03,.05,Math.cos(a)*ri*.72,Math.sin(a)*ri*.72,s*h*(big?.56:.38),MAT.dark,6); } }
    return bake(g); }
  function buildRig(col){ const rig=new THREE.Group(), W=[], ramps=[], {P,P2,grille}=rigMats(col);
    const put=(p,tpl,x,y,z,r)=>{ const g=tpl.clone(); g.position.set(x,y,z); p.add(g); W.push({g,r}); };
    // ======== semirremolque M1000 ========
    const tr=new THREE.Group(), trW=new THREE.Group(); rig.add(tr,trW); const F=DL/2;
    bx(tr,DL,.12,3.5,0,-.09,0,P2);
    for(const s of [-1,1]){                                                                                       // dos huellas de chapa con ranuras largas y la canaleta del medio
      for(let i=0;i<5;i++){ const x=REAR+DL/10+i*DL/5; bx(tr,DL/5-.03,.05,1.28,x,-.025,s*1.02,P);
        for(const z of [.72,1.32]) bx(tr,1.3,.012,.13,x,.004,s*z,MAT.dark); }
      loft(tr,[REAR,F].map(x=>[[x,0,s*1.66],[x,0,s*1.83],[x,-.2,s*1.83],[x,-.36,s*1.7],[x,-.36,s*1.6]]),P);         // larguero de afuera, chaflán abajo
      for(let i=0;i<13;i++){ const x=REAR+.5+i*.85; bx(tr,.2,.07,.05,x,-.1,s*1.84,P2); bx(tr,.1,.03,.1,x,.005,s*1.74,MAT.dark); }
      for(let i=0;i<4;i++) bx(tr,.05,.07,.02,REAR+1.2+i*2.9,-.14,s*1.87,MAT.amber); }
    bx(tr,DL,.03,.62,0,-.035,0,P); for(let i=0;i<9;i++) bx(tr,.5,.012,.2,REAR+.9+i*1.18,-.015,0,MAT.dark);
    for(let i=0;i<12;i++) bx(tr,.1,.2,3.3,REAR+.5+i*.93,-.22,0,P2);                                                // travesaños
    prof(tr,[[REAR+.1,-.12],[F,-.12],[F,-.62],[F-1.4,-.72],[REAR+1,-.55]],-.42,.42,P2);                           // viga central
    const tw=wheelGeo(.42,.3,MAT.rim,false);
    for(let a=0;a<5;a++){ const x=REAR+.95+a*1.42; for(const s of [-1,1]){ cy(tr,.07,1.0,x,-.6,s*1.32,MAT.dark,8); bx(tr,.34,.34,.2,x,-.4,s*.78,P2); cy(tr,.09,.45,x+.28,-.42,s*.7,MAT.steel,8,'y');
        for(const z of [.98,1.32+.0,1.66]) if(z!==1.32) put(trW,tw,x,-.62,s*z,.42); } }
    for(const s of [-1,1]){ loft(tr,[[REAR,0],[REAR-.12,-.12]].map(([x,y])=>[[x,y,s*.35],[x,y,s*1.83],[x,-.42,s*1.83],[x,-.42,s*.35]]),P);      // cola
      bx(tr,.05,.14,.34,REAR-.13,-.27,s*.62,MAT.red); bx(tr,.05,.14,.14,REAR-.13,-.27,s*.9,MAT.amber); cy(tr,.06,1.1,REAR-.02,-.02,s*1.15,MAT.steel,10); }
    // esquinas de adelante: cajones, patas de apoyo
    for(const s of [-1,1]){ loft(tr,[[F-.02,1.83],[F+.55,1.5]].map(([x,z])=>[[x,.02,s*.5],[x,.02,s*z],[x,-.38,s*z],[x,-.38,s*.5]]),P); bx(tr,.75,.42,.5,F-.55,-.52,s*1.5,P); bx(tr,.6,.03,.42,F-.55,-.3,s*1.5,MAT.dark);
      bx(tr,.18,.62,.18,F+.12,-.42,s*1.3,P2); bx(tr,.34,.06,.34,F+.12,-.75,s*1.3,MAT.steel); }
    // cuello de cisne: dos vigas arqueadas con tapa, cilindros, auxilio y barandas
    { const K=[[F-.1,-.55],[F-.1,.0],[F+.35,.2],[F+.85,.62],[F+1.35,.88],[F+2.0,.97],[F+3.0,.9],[F+3.75,.74],[F+3.75,.52],[F+3.0,.52],[F+2.1,.5],[F+1.5,.4],[F+1.0,.1],[F+.5,-.45]];
      for(const s of [-1,1]) prof(tr,K,s>0?.42:-.68,s>0?.68:-.42,P);
      const top=[[F-.1,.0],[F+.35,.2],[F+.85,.62],[F+1.35,.88],[F+2.0,.97],[F+3.0,.9],[F+3.75,.74]]; prof(tr,[...top,...top.slice().reverse().map(q=>[q[0],q[1]-.09])],-.43,.43,P2);
      bx(tr,.9,.06,1.3,F+3.05,.5,0,MAT.steel); bx(tr,.16,.3,1.5,F+3.75,.62,0,P);
      for(const s of [-1,1]){ pipe(tr,[[F+.3,-.3,s*.95],[F+.95,.1,s*.85]],.09,P); pipe(tr,[[F+.95,.1,s*.85],[F+1.5,.45,s*.75]],.055,MAT.steel); bx(tr,.18,.16,.4,F+1.5,.48,s*.72,P2);
        pipe(tr,[[F+.55,.0,s*.9],[F+.55,1.75,s*.9],[F+.72,1.92,s*.9],[F+1.38,1.92,s*.9],[F+1.55,1.75,s*.9],[F+1.55,.55,s*.9]],.032,P); bx(tr,.12,.12,.3,F+1.55,.55,s*.8,P2);
        for(let i=0;i<6;i++) if(i!==2) cy(tr,.03,.03,F+1.5+i*.4,.72,s*.69,MAT.dark,6); }
      const sp=wheelGeo(.42,.3,MAT.rim,false); sp.position.set(F+1.02,1.2,0); sp.rotation.set(0,0,0); tr.add(sp); bx(tr,.7,.08,.36,F+1.05,.76,0,P2).rotation.z=.6; bx(tr,.5,.34,.5,F+2.2,1.08,0,P2); cy(tr,.13,.7,F+2.7,1.03,0,MAT.dark,12); }
    // rampas altas y caladas
    for(const s of [-1,1]){ const h=new THREE.Group(); h.position.set(REAR-.12,0,s*1.15); rig.add(h); const r=new THREE.Group(); h.add(r); const w=.92;
      for(const z of [-w/2,w/2]) prof(r,[[0,.02],[-RAMP+.25,.02],[-RAMP,-.05],[-RAMP+.1,-.1],[-.5,-.2],[0,-.14]],z-.035,z+.035,P);
      for(const z of [-.3,.3]) bx(r,RAMP-.15,.05,.24,-RAMP/2,-.02,z,P);
      for(let i=0;i<11;i++){ bx(r,.09,.07,w,-.15-i*.22,-.03,0,P); bx(r,.03,.03,.26,-.26-i*.22,.02,.3,P2); bx(r,.03,.03,.26,-.26-i*.22,.02,-.3,P2); }
      bx(r,.3,.05,w,-RAMP+.17,-.02,0,P); bake(r); ramps.push(h); }
    // ======== tractor M1070 (8x8: 1 eje adelante, 3 atrás) ========
    const tk=new THREE.Group(), tkW=new THREE.Group(); tk.position.set(TKX,0,0); tkW.position.copy(tk.position); rig.add(tk,tkW);
    const big=wheelGeo(.67,.44,P,true), AX=[-1.55,-.02,1.51,5.3], WY=-.38;
    for(const x of AX){ cy(tk,.1,2,x,WY,0,MAT.dark,8); cy(tk,.24,.4,x,WY,0,MAT.dark,12); for(const s of [-1,1]) put(tkW,big,x,WY,s*1.06,.67); }
    for(const s of [-1,1]){ bx(tk,8.5,.3,.12,2.0,-.02,s*.44,P2); bx(tk,3.6,.1,.2,0,-.3,s*.62,MAT.dark); }                                        // bastidor y balancines
    bx(tk,1.3,.08,1.2,-.05,.32,0,MAT.dark); cy(tk,.5,.1,-.05,.42,0,MAT.steel,20,'y'); bx(tk,.2,.3,1.7,-2.2,-.05,0,P);                              // quinta rueda y cola
    for(const s of [-1,1]){ bx(tk,.05,.14,.3,-2.32,-.02,s*.65,MAT.red); prof(tk,[[-2.3,.05],[-2.2,.36],[-1.9,.4],[-1.9,.34],[-2.14,.3],[-2.24,.05]],s>0?.85:-1.28,s>0?1.28:-.85,P); }
    // atrás de la cabina: plataforma, malacates, tanque de combustible, escalera, barandas, escape y baliza
    bx(tk,.95,.08,2.3,2.35,.3,0,P2); for(const s of [-1,1]){ cy(tk,.27,.62,2.15,.62,s*.42,MAT.dark,14); cy(tk,.36,.05,2.15,.62,s*.75,P,16); cy(tk,.36,.05,2.15,.62,s*.09,P,16);
      pipe(tk,[[2.62,.3,s*1.2],[2.62,1.95,s*1.2],[2.62,2.05,s*1.1],[2.62,2.05,s*.45],[2.62,1.95,s*.38],[2.62,.3,s*.38]],.03,P);
      cy(tk,.3,1.0,3.1,-.18,s*1.0,P,18,'x'); for(const x of [2.8,3.4]) cy(tk,.31,.05,x,-.18,s*1.0,MAT.dark,18,'x');
      for(let i=0;i<4;i++) bx(tk,.42,.04,.16,2.42,-.62+i*.27,s*1.24,P); for(const x of [2.22,2.62]) bx(tk,.04,1.0,.06,x,-.2,s*1.24,P); }
    cy(tk,.12,1.5,2.72,1.35,-.95,MAT.dark,12,'y'); cy(tk,.075,.5,2.72,2.3,-.95,MAT.steel,10,'y'); cy(tk,.13,.1,2.72,2.55,-.95,MAT.dark,12,'y');
    cy(tk,.02,.35,2.75,2.1,.95,MAT.dark,6,'y'); cy(tk,.08,.14,2.75,2.33,.95,MAT.amber,12,'y');
    // cabina: caja con el parabrisas inclinado y los costados que se cierran un poco arriba
    const R4=(y,x0,x1,z,c)=>[[x0,y,-z],[x1-c,y,-z],[x1,y,-z+c],[x1,y,z-c],[x1-c,y,z],[x0,y,z]];
    loft(tk,[R4(.12,2.85,4.98,1.24,.06),R4(1.2,2.85,4.98,1.27,.1),R4(2.06,2.9,4.5,1.15,.1),R4(2.16,3.0,4.36,1.05,.1)],P);
    { const an=Math.atan2(.48,.86); for(const s of [-1,1]){ const g=bx(tk,.03,.8,.98,4.765,1.62,s*.52,MAT.glass); g.rotation.z=an; const wb=bx(tk,.02,.5,.025,4.86,1.52,s*.55,MAT.dark); wb.rotation.set(s*.5,0,an); 
        bx(tk,.05,.05,2.1,4.97,1.24,0,P2);
        const sa=-s*Math.atan2(.12,.86), gl=(x0,x1,y0,y1)=>{ const o=bx(tk,x1-x0,y1-y0,.03,(x0+x1)/2,(y0+y1)/2,s*(1.275-((y0+y1)/2-1.2)*.14),MAT.glass); o.rotation.x=sa; };
        // ventanilla de la puerta con el frente inclinado y la chica de atrás
        const dz=y=>s*(1.282-(y-1.2)*.14); loft(tk,[0,-.03].map(d=>[[3.72,1.3],[4.78,1.3],[4.45,1.94],[3.72,1.94]].map(q=>[q[0],q[1],dz(q[1])+s*d])),MAT.glass);
        gl(3.08,3.42,1.36,1.92);
        for(const x of [3.62,4.86]) bx(tk,.018,1.02,.012,x,.68,s*1.262,MAT.dark); bx(tk,1.24,.018,.012,4.24,.18,s*1.25,MAT.dark); bx(tk,.2,.05,.04,3.78,1.1,s*1.28,MAT.dark);   // puerta y manija
        for(const y of [.4,.95]) bx(tk,.08,.12,.04,4.9,y,s*1.262,P2);
        bx(tk,.55,.05,.2,4.2,-.12,s*1.2,P2); bx(tk,.45,.05,.2,4.2,-.45,s*1.24,P2); for(const x of [4.0,4.4]) bx(tk,.04,.55,.04,x,-.2,s*1.27,P2);                  // estribos
        pipe(tk,[[4.78,1.05,s*1.27],[4.95,1.05,s*1.55],[4.95,1.9,s*1.55],[4.6,1.95,s*1.18]],.018,MAT.dark); bx(tk,.06,.5,.24,4.92,1.5,s*1.56,P2); bx(tk,.01,.44,.19,4.885,1.5,s*1.56,MAT.steel); } }
    loft(tk,[[2.14,3.25,4.15,.52],[2.36,3.3,4.1,.48],[2.4,3.4,4.0,.4]].map(([y,a,b,z])=>[[a,y,-z],[b,y,-z],[b,y,z],[a,y,z]]),P2); bx(tk,.02,.13,.8,4.13,2.27,0,MAT.dark);        // aire acondicionado
    for(const s of [-1,1]) cy(tk,.025,.02,3.1,2.18,s*.8,MAT.dark,8,'y');
    // trompa: angosta adelante, se abre hacia la cabina; parrilla de malla
    const nose=(x,z,y0,y1,c)=>[[x,y0,-z],[x,y1-c,-z],[x,y1,-z+c],[x,y1,z-c],[x,y1-c,z],[x,y0,z]];
    loft(tk,[nose(4.9,1.2,.1,1.22,.1),nose(5.6,.95,.05,1.14,.12),nose(6.42,.68,-.12,1.02,.14),nose(6.5,.62,-.1,.96,.14)],P);
    bx(tk,.03,.92,1.08,6.505,.4,0,grille); for(const z of [-.57,.57]) bx(tk,.06,1.0,.06,6.51,.4,z,P); for(const y of [-.08,.88]) bx(tk,.06,.06,1.2,6.51,y,0,P);
    for(const s of [-1,1]){ cy(tk,.05,.05,5.55,1.17,s*.45,MAT.dark,8,'y'); bx(tk,.16,.04,.05,5.9,1.12,s*.3,P2);
      // guardabarros en cuña con el pasarruedas
      const arc=[]; for(let i=0;i<=10;i++){ const a=Math.PI*(.06+.88*i/10); arc.push([5.3+Math.cos(a)*.84,WY+Math.sin(a)*.84]); }
      prof(tk,[[4.42,.12],[4.42,.62],[5.7,.6],[6.3,.42],[6.42,.3],[6.42,-.2],[6.2,-.3],...arc,[4.46,-.3]],s>0?.6:-1.3,s>0?1.3:-.6,P);
      bx(tk,.06,.32,.44,6.43,.1,s*.94,P2); cy(tk,.12,.06,6.47,.12,s*.88,MAT.dark,16,'x'); cy(tk,.1,.07,6.48,.12,s*.88,MAT.lens,16,'x'); bx(tk,.05,.12,.12,6.46,.14,s*1.1,MAT.amber); }
    bx(tk,.24,.32,2.45,6.52,-.32,0,P); bx(tk,.1,.16,.9,6.67,-.32,0,P2); for(const s of [-1,1]) bx(tk,.5,.2,.14,6.25,-.3,s*.44,P2); for(const s of [-1,1]){ const h=new THREE.Mesh(new THREE.TorusGeometry(.09,.03,6,12),MAT.steel); h.position.set(6.7,-.36,s*.72); tk.add(h); cy(tk,.07,.05,6.65,-.3,s*1.05,MAT.dark,12,'x'); }
    bake(tr); bake(tk);
    // logo de ADA en las puertas de la cabina y en los costados del cuello de cisne
    for(const sd of [-1,1]){ adaDecal(tk,.74,4.02,.68,sd*1.278,sd); adaDecal(tr,.5,F+2.3,.74,sd*.69,sd); }
    return {rig,W,ramps};
  }
  // ---- animación ----
  const L={on:false};
  const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2, out=u=>1-Math.pow(1-u,3), cl=u=>Math.max(0,Math.min(1,u));
  function sndLoop(name,vol,rate){ if(typeof AC==='undefined'||!AC||!SFX[name]||!SFX[name].length) return null;
    const s=AC.createBufferSource(); s.buffer=SFX[name][0]; s.loop=true; s.playbackRate.value=rate||1; const g=AC.createGain(); g.gain.value=0;
    s.connect(g).connect(master); s.start(0,.3); return {s,g,set(v,r){ g.gain.setTargetAtTime(v,AC.currentTime,.25); if(r) s.playbackRate.setTargetAtTime(r,AC.currentTime,.3); },
      stop(){ try{ g.gain.setTargetAtTime(0,AC.currentTime,.3); s.stop(AC.currentTime+1.5); }catch(e){} }}; }
  function start(t,k){
    if(L.on) finish(true); L.cp=null;
    const H=hg, T=t.T.m, len=T.L||7, R=buildRig('tan');
    // dónde para: el tanque, marcha atrás por las rampas, tiene que terminar en (0,0,0)
    const xT=(len/2)-REAR+RAMP+len/2+.8, xStop=xT, x0=xStop-95;
    H.sc.add(R.rig); R.rig.position.set(x0,DECK,0);
    H.sc.remove(t.root); R.rig.add(t.root); t.root.position.set(0,0,0); t.root.rotation.set(0,Math.PI/2,0);       // arriba del piso, mirando para adelante
    t.turret.rotation.y=0; t.gunPivot.rotation.x=0;
    document.body.classList.add('llega');
    L.hid=[]; H.sc.children.forEach(o=>{ const p=o.position; if(o.isMesh&&p.z>2&&p.x>3&&p.x<30&&p.y<6&&o.visible){ o.visible=false; L.hid.push(o); } });   // carpa y sacos entre la cámara y el camión
    Object.assign(L,{on:true,txa:null,u3:0,t,k,R,x0,xStop,xT,len,time:0,truck:sndLoop('truck',.0,.8),eng:null,prevX:x0});
    if(L.truck) L.truck.set(.55,1);
    const nm=(VEH[k]&&VEH[k].label)||k, en=window.LANG==='en';
    let b=S(); if(!b){ b=document.createElement('div'); b.id='llegaBox'; b.setAttribute('data-notr',''); document.body.appendChild(b); }
    b.innerHTML=`<div class="llT"> ${en?'Your new tank has arrived':'¡Llegó tu tanque nuevo!'}</div><div class="llN">${nm}</div><div class="llS">${en?'Click to skip':'Tocá para saltear'}</div>`;
    b.style.cssText='position:fixed;left:50%;top:9%;transform:translateX(-50%);z-index:60;text-align:center;color:#fff;font-family:inherit;pointer-events:none;text-shadow:0 2px 6px #000,0 0 2px #000;transition:opacity .6s;opacity:1';
    b.querySelector('.llT').style.cssText='font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#ffd47a';
    b.querySelector('.llN').style.cssText='font-size:30px;font-weight:800;margin-top:2px';
    b.querySelector('.llS').style.cssText='font-size:12px;opacity:.75;margin-top:4px';
  }
  const DUR={come:6.2,ramp:1.4,down:4.2,turn:1.8,go:4.5};
  const T0=t=>t.T.m.wheeled?0:t.T.m.W*.42;
  function finish(skip){ if(!L.on) return; const t=L.t, H=hg; L.on=false;
    if(t&&t.root.parent) t.root.parent.remove(t.root); if(H&&t&&hg.obj===t){ H.sc.add(t.root); t.root.position.set(0,0,0); t.root.rotation.set(0,0,0); t.turret.rotation.y=-.25; t.gunPivot.rotation.x=-.05; }
    if(L.R&&L.R.rig.parent) L.R.rig.parent.remove(L.R.rig);
    if(L.R) L.R.rig.traverse(o=>{ if(o.isMesh&&o.geometry) o.geometry.dispose(); });
    if(L.truck) L.truck.stop(); if(L.eng) L.eng.stop(); L.truck=L.eng=null;
    if(H){ H.yaw=.32; H.pitch=.17; H.idle=0; }
    document.body.classList.remove('llega'); (L.hid||[]).forEach(o=>o.visible=true); L.hid=[];
    if(t&&hg&&hg.obj===t){ const k=L.k; setTimeout(()=>{ if(!L.on&&hangarOn()&&hg.obj===t&&!(window.pedirTrip&&pedirTrip(k))&&!skip&&window.TRIPGAR) TRIPGAR.equipar(t); },60); }   // llegó: hay que entrenar a su tripulación
    const b=S(); if(b){ b.style.opacity=0; setTimeout(()=>{ if(!L.on&&b.parentNode) b.remove(); },700); } }
  function step(dt){ const t=L.t, R=L.R; if(!hg||hg.obj!==t||!hangarOn()){ finish(true); return; }
    L.time+=dt; const T=L.time; let u, rx=R.rig.position.x;
    const t1=DUR.come, t2=t1+DUR.ramp, t3=t2+DUR.down, t4=t3+DUR.turn, t5=t4+DUR.go;
    // 1) llega y frena
    if(T<t1){ u=out(T/t1); rx=L.x0+(L.xStop-L.x0)*u; if(L.truck) L.truck.set(.25+.35*(1-u),.65+.35*(1-u)); }
    else if(T<t4) rx=L.xStop;
    else { u=cl((T-t4)/DUR.go); rx=L.xStop+u*u*90; if(L.truck) L.truck.set(.5,.7+u*.5); }
    const dx=rx-R.rig.position.x; R.rig.position.x=rx; for(const w of R.W) w.g.rotation.z-=dx/w.r;
    // 2) bajan las rampas (y suben antes de irse)
    const down=Math.asin(Math.min(.98,DECK/RAMP)), rr=T<t1?0:T<t2?ease((T-t1)/DUR.ramp):T<t4?1:1-cl((T-t4)/.9);
    for(const h of R.ramps) h.rotation.z=(1-rr)*(-Math.PI/2)+rr*down;                                             // paradas → apoyadas en el suelo
    // 3) el tanque baja marcha atrás, 4) gira en el lugar
    if(T>=t2&&T<t4){ if(!L.eng){ L.eng=sndLoop('drive',0,.8); if(L.eng) L.eng.set(.45,.9); if(R.rig.children.includes(t.root)){ R.rig.remove(t.root); hg.sc.add(t.root); } }
      const xs=L.xStop, xe=0, u2=ease(cl((T-t2)/DUR.down)), x=xs+(xe-xs)*u2;                                                       // centro del tanque en el mundo
      const rearW=xs+REAR, hFor=xx=>DECK*cl((xx-(rearW-RAMP))/RAMP), xb=x-L.len/2*.85, xf=x+L.len/2*.85, yb=hFor(xb), yf=hFor(xf);
      const u3=ease(cl((T-t3)/DUR.turn)); if(window.garajeRueda) garajeRueda(t,x-(L.txa??x),T>t3?Math.PI/2*((L.u3||0)-u3)*T0(t):0); L.txa=x; L.u3=T>t3?u3:0;   // 28/12/2026: orugas y ruedas giran al bajar y al girar
      t.root.position.set(x,(yb+yf)/2,0); const pit=Math.atan2(yf-yb,xf-xb);
      t.root.rotation.set(0,0,0); t.root.rotation.order='YXZ'; t.root.rotation.y=Math.PI/2*(1-u3); t.root.rotation.x=-pit*(1-u3);
      t.turret.rotation.y=-.25*u3; if(T>t3&&L.eng) L.eng.set(.35,.7); }
    if(T>=t4&&L.eng){ L.eng.stop(); L.eng=null; if(t.root.parent!==hg.sc){ t.root.parent&&t.root.parent.remove(t.root); hg.sc.add(t.root); } t.root.position.set(0,0,0); t.root.rotation.set(0,0,0); t.turret.rotation.y=-.25; }
    // cámara: sigue al camión cuando llega, al tanque cuando baja, y se acerca a la toma de siempre
    // llega: de costado y lejos para ver el equipo entero (~21 m); baja: más cerca del tanque; al final, la toma del garaje
    const H=hg, w=innerWidth, h=innerHeight, mid=rx+4.3, tx=t.root.position.x;
    const P=T<t2?[mid+4,5.5,25,mid,1.8]:T<t3?[tx+7,4.4,17,tx+1.5,1.5]:T<t4?[tx+6,4,15,tx,1.4]:[7,4.4,15,0,1.3];
    if(!L.cp){ L.cp=new THREE.Vector3(P[0],P[1],P[2]); L.cl=new THREE.Vector3(P[3],P[4],0); }
    const k=T<t1*.92?1:Math.min(1,dt*1.8); L.cp.lerp(new THREE.Vector3(P[0],P[1],P[2]),k); L.cl.lerp(new THREE.Vector3(P[3],P[4],0),k);
    H.cam.aspect=w/h; H.cam.position.copy(L.cp); H.cam.lookAt(L.cl); H.cam.setViewOffset(w,h,0,h*.04,w,h); H.cam.updateProjectionMatrix();
    if(T>t5) finish(false);
    return true; }
  // engancha el render del garaje: mientras llega el camión, la cámara es la de la animación
  { const _r=hgRender; hgRender=function(dt){ if(L.on&&hg&&hg.obj){ const ok=step(Math.min(dt,.1)); if(L.on&&ok){
        if(baseScene.flag&&!baseScene.flag.userData.still) baseScene.flag.rotation.y=Math.sin(performance.now()*.0011)*.25;
        const sm=renderer.shadowMap.enabled; renderer.shadowMap.enabled=true; renderer.render(hg.sc,hg.cam); renderer.shadowMap.enabled=sm; return true; } }
      return _r.apply(this,arguments); }; }
  // saltear: clic, toque o Esc en el garaje
  const skip=e=>{ if(L.on&&hangarOn()&&L.time>.4){ finish(true); if(e&&e.type==='keydown') e.stopPropagation(); } };
  document.addEventListener('pointerdown',skip,true); document.addEventListener('keydown',e=>{ if(e.key==='Escape') skip(e); },true);
  // ¿cuándo llega? (22/11/2026, pedido de Sebastián: "debe ser cuando se desbloquea un tanque nuevo, no cuando voy al hangar")
  // Antes salía para todo tanque tuyo que no estuviera en PROG.llego, y si esa lista se desfasaba (progreso que llega de la nube, de otro aparato…)
  // el camión traía tanques que ya tenías cada vez que entrabas al garaje. Ahora: los que tenés al cargar el progreso son la base; solo un tanque
  // que pasa a ser tuyo mientras jugás (comprado, regalado, premio) queda "en camino" (PROG.llegaPend) y el camión lo trae la primera vez que el
  // garaje lo muestra: en el acto si lo compraste ahí, o la próxima vez que entrás si lo ganaste en otra pantalla.
  // 24/11/2026 (pedido de Sebastián: "no salió la animación del tanque llegando en el camión"): (1) comprar marca el tanque en camino en el acto
  // (buyTank envuelto), sin depender de comparar listas; (2) lo que está en camino se guarda también fuera de PROG (enCamino), porque la nube
  // reemplaza el objeto PROG al juntar progresos y la marca se perdía; (3) al entrar al garaje, si hay un tanque en camino de esa nación y época,
  // el garaje lo elige solo (antes había que seleccionarlo: si lo compraste en el árbol o en el resumen, el camión no salía).
  let base=null, baseP=null; const enCamino=new Set();
  const llegaOk=k=>VEH[k]&&!VEH[k].support&&!(PROG.loan&&!PROG.loan.done&&PROG.loan.k===k);
  const marcar=k=>{ (PROG.llegaPend=PROG.llegaPend||{})[k]=1; enCamino.add(k); };
  window.camionTrae=k=>{ if(!PROG||!owned(k)||!llegaOk(k)) return; if(base) base.add(k); marcar(k); };                       // los premios del entrenamiento (primeras.js)
  const caja=()=>!!(PROG&&PROG.cajaPend);                                                                            // con las cajas sin abrir, el camión espera
  function sync(){ if(!PROG) return; const own=PROG.owned||{};
    if(PROG!==baseP||!base){ baseP=PROG; base=new Set(Object.keys(own));                                     // progreso nuevo (al cargar, otra cuenta, la nube): base sin animar
      for(const k in (PROG.llegaPend||{})) enCamino.add(k);
      for(const k of enCamino) if(own[k]&&llegaOk(k)) (PROG.llegaPend=PROG.llegaPend||{})[k]=1;                // lo que ya estaba en camino sigue en camino
      return; }
    for(const k in own) if(!base.has(k)){ base.add(k); if(llegaOk(k)) marcar(k); } }
  { const _sp=saveProg; saveProg=function(){ try{ sync(); }catch(e){} return _sp.apply(this,arguments); }; }
  { const _l=loadProg; loadProg=function(){ const r=_l.apply(this,arguments); try{ sync(); }catch(e){} return r; }; }
  { const _b=buyTank; buyTank=function(k){ const r=_b.apply(this,arguments);
      try{ if(r&&PROG&&llegaOk(k)){ sync(); if(base) base.add(k); marcar(k); saveProg(); } }catch(e){ console.warn('camión',e); } return r; }; }
  const pendHere=()=>{ if(!PROG||!PROG.llegaPend||caja()) return null; const G=garageOf(chosenNation);
    return Object.keys(PROG.llegaPend).find(k=>VEH[k]&&owned(k)&&G.includes(k))||null; };
  { const _hs=hgShow; hgShow=function(key){ _hs.apply(this,arguments);
      try{ if(!PROG||!hg||!hg.obj||!key||!VEH[key]||PROG.train||caja()) return; sync();
        if(owned(key)&&PROG.llegaPend&&PROG.llegaPend[key]){ delete PROG.llegaPend[key]; enCamino.delete(key); saveProg(); start(hg.obj,key); return; }
        const k=hangarOn()&&!L.on&&pendHere();
        if(k&&k!==key) setTimeout(()=>{ if(hangarOn()&&!L.on&&PROG.llegaPend&&PROG.llegaPend[k]){ hgSel=k; renderHangar(); } },0); }catch(e){ console.warn('camión',e); } }; }
  // si quedó otro en camino (los dos del entrenamiento), sale apenas se va el primero; espera a que se cierre la ventana de la tripulación
  const libre=()=>hangarOn()&&!L.on&&!document.hidden&&!document.querySelector('#hgModal > *,#mdFloat.on,#guia')&&!/\b(llega|taller)\b/.test(document.body.className);
  let lib=0; setInterval(()=>{ try{ const k=libre()&&pendHere(); lib=k?lib+1:0; if(lib>=2){ lib=0; hgSel=k; renderHangar(); } }catch(e){ console.warn('camión',e); } },700);
  window.camionFalta=()=>!!pendHere();                                                                               // la guía (guia.js) espera a que lleguen todos
  { const st=document.createElement('style'); st.textContent='body.llega #tallerBox{opacity:0!important}'; document.head.appendChild(st); }   // el cartel del taller espera a que se vaya el camión
  // 25/11/2026 (pedido de Sebastián: "terminé la partida, compré un tanque y no salió el camión"): después de la batalla "Salir de la partida"
  // vuelve a la portada del menú y de ahí "Jugar ahora" va derecho a otra batalla, así que el garaje nunca se mostraba. Ahora, si hay un tanque
  // en camino de la época, el menú abre el garaje de su nación con ese tanque y el camión lo trae en el acto.
  { const _mm=mainMenu; let busy=false; mainMenu=function(){ const r=_mm.apply(this,arguments);
      try{ if(busy||window.irInicio||!PROG||PROG.train||caja()||state!=='menu'||L.on) return r; sync();
        // 27/11/2026 (Sebastián: "el botón de inicio no va al inicio"): solo tanques que el garaje puede mostrar (nación visible, en su garaje);
        // antes uno que no se podía mostrar quedaba en camino para siempre y cada vuelta a la portada rebotaba al garaje
        const NV=typeof lineNations==='function'?lineNations():null;
        const k=Object.keys(PROG.llegaPend||{}).find(k=>VEH[k]&&owned(k)&&llegaOk(k)&&(!NV||NV.includes(VEH[k].nation))&&garageOf(VEH[k].nation).includes(k));   // línea única: cualquier rango
        if(k&&!(menuScreen==='hangar'&&hgSel===k)&&(menuScreen==='hangar'||document.body.classList.contains('home'))){
          busy=true; chosenNation=VEH[k].nation; hgSel=k; menuScreen='hangar'; try{ _mm.call(this); }finally{ busy=false; } } }catch(e){ console.warn('camión',e); }
      return r; }; }
  { const _sb=startBattle; startBattle=function(){ try{ if(L.on) finish(true); }catch(e){} return _sb.apply(this,arguments); }; }   // si arranca una batalla, el camión se saltea (no queda el cartel)
  window.adaTex=adaTex;                                                                                              // lo usa ada.js (galpón de ADA en el mapa del aeropuerto)
  window.camionRig=buildRig;                                                                                         // para mirar el camión desde la consola
  window.llegaCamion=k=>{ if(hg&&hg.obj) start(hg.obj,k||hgSel); };                                                 // para probar desde la consola
})();
