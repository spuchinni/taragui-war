// Aviones de apoyo de la 2ª Guerra rehechos (17/12/2026, pedido de Sebastián: "buscá esos modelos en Sketchfab y mejoralos";
// referencias de Sketchfab solo para mirar: "Republic P-47D Thunderbolt - Ski-U-Mah" de Panaristi, "Ju87 Stuka B2 Dive Bomber (T6+CK)"
// de lylecay, "Hawker Typhoon IB" de agnieszka e "Ilyushin Il-2 Sturmovik" de 42manako; del Northrop 8A-2 no hay modelo en Sketchfab
// (solo Gamma estilizados): se hizo con las medidas y las fotos del 8A-2 argentino: tren fijo con "pantalones", puesto ventral, Cyclone).
// Todo por código, con las medidas reales y las ayudas del A-10 (`window.AVK` de a10.js: secciones de superelipse y perfil NACA).
// Reemplaza makeP47, makeJu87, makeTyphoon, makeIl2 y makeNorthrop de aviones.js (y SUPPORT_PLANE, que usan el bombardeo y el aeródromo).
//  · Tren de aterrizaje de verdad, con rueda de cola: el avión se apoya sobre las ruedas, con la cola baja (antes no tenían tren y en
//    el aeródromo parecían flotar). Al carretear levanta la cola (de 16 a 36 m/s) y en el aire va derecho; el tren retráctil (P-47,
//    Typhoon, Il-2) se guarda a más de 15 m del suelo (el del Il-2 queda asomando de las góndolas, como el real). `userData.setGear`.
//  · Hélice con palas de verdad que gira (despacio en tierra, a fondo en vuelo; quieta en los estacionados, `userData.parked`).
//  · Pintura en texturas por código: arriba y abajo distintos, paneles, franjas e insignias que siguen la chapa.
// x+ = izquierda del piloto, z+ = trompa.
(function(){
  if(typeof THREE==='undefined'||!window.AVK) return;
  const {prm,sep,surf,decalOn,NACA,lathe,cylZ,L}=window.AVK;
  const TAU=Math.PI*2, D2R=Math.PI/180;
  const cv=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return [c,c.getContext('2d')]; };
  const tex=c=>{ const t=new THREE.CanvasTexture(c); t.anisotropy=4; return t; };
  const M=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{ const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.rotation.set(rx,ry,rz); g.add(o); return o; };
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const rod=(g,m,a,b,r=.04,s=6)=>{ const A=V3(...a), B=V3(...b), o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,A.distanceTo(B),s),m);
    o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V3(0,1,0),B.clone().sub(A).normalize()); g.add(o); return o; };
  const glassM=()=>new THREE.MeshStandardMaterial({color:0x6f8796,roughness:.06,metalness:.55,transparent:true,opacity:.45,fog:false,depthWrite:false});
  const DEC=t=>L(0xffffff,{map:t,transparent:true,alphaTest:.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const rng=seed=>{ let s=seed; return ()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296; };

  // ---------- ala / planos con perfil: uv.y de 0 a .5 = cara de arriba (borde de fuga → ataque), de .5 a 1 = cara de abajo ----------
  // estación = {s, le, c, o, t}; vert = deriva (s = altura, o = x)
  function panel(st,vert){ const N=10, prof=[]; for(let i=0;i<=N;i++) prof.push([1-(1-Math.cos(Math.PI*i/N))/2, 1]); for(let i=1;i<=N;i++) prof.push([(1-Math.cos(Math.PI*i/N))/2,-1]);
    const pos=[], uv=[], idx=[], R=prof.length;
    st.forEach((S,j)=>{ prof.forEach(([xc,sg],i)=>{ const z=S.le-xc*S.c, n=S.o+sg*NACA(xc)*S.t*S.c; if(vert) pos.push(n,S.s,z); else pos.push(S.s,n,z); uv.push(j/(st.length-1),i/(R-1)); }); });
    for(let j=0;j<st.length-1;j++) for(let i=0;i<R-1;i++){ const A=j*R+i, B=A+1, C=A+R, Dd=C+1; idx.push(A,B,C, B,Dd,C); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
    const p=g.attributes.position, v=k=>V3(p.getX(k),p.getY(k),p.getZ(k)), a=v(idx[6]), b=v(idx[7]), c=v(idx[8]);
    const nrm=new THREE.Vector3().crossVectors(b.clone().sub(a),c.clone().sub(a)), out=vert?V3(Math.sign(st[0].s||1)*0+1,0,0):V3(0,1,0);
    if(nrm.dot(out)<0){ const I=g.index.array; for(let k=0;k<I.length;k+=3){ const t=I[k+1]; I[k+1]=I[k+2]; I[k+2]=t; } }
    g.computeVertexNormals(); return g; }
  // ala de una mitad a partir de wingAt(x) = {le, c, y, t}; xs = estaciones (desde la raíz); puntas redondeadas
  function wingHalf(sd,W,xs,tip){ const st=xs.map(x=>{ const w=W(x); return {s:sd*x,le:w.le,c:w.c,o:w.y,t:w.t}; });
    const xe=xs[xs.length-1], we=W(xe); for(const [dx,k] of tip||[[.12,.72],[.2,.38],[.23,.12]]) st.push({s:sd*(xe+dx),le:we.le-we.c*(1-k)*.35,c:we.c*k,o:we.y+dx*.02,t:we.t*(.4+k*.6)});
    return panel(st,false); }
  const wingTop=(W,x,xc,up=1)=>{ const w=W(x); return w.y+up*(NACA(xc)*w.t*w.c+.012); };

  // ---------- texturas ----------
  const CACHE={};
  function lines(x,w,h,us,vs,a=.45){ x.strokeStyle=`rgba(30,32,30,${a})`; x.lineWidth=1.2;
    for(const u of us){ x.beginPath(); x.moveTo(u*w,0); x.lineTo(u*w,h); x.stroke(); } for(const v of vs){ x.beginPath(); x.moveTo(0,v*h); x.lineTo(w,v*h); x.stroke(); } }
  function grime(x,w,h,n,a,r){ for(let i=0;i<n;i++){ x.fillStyle=`rgba(${r()<.5?30:250},${r()<.5?32:250},${r()<.5?28:240},${a*r()})`; x.fillRect(r()*w,r()*h,2+r()*30,1+r()*5); } }
  // camuflaje en la zona (x0,y0,w,h): 'splinter' (astillado alemán), 'blob' (manchas), 'raf' (disruptivo inglés)
  function camo(x,kind,cols,X,Y,w,h,r){ x.save(); x.beginPath(); x.rect(X,Y,w,h); x.clip(); x.fillStyle=cols[0]; x.fillRect(X,Y,w,h);
    if(kind==='splinter'){ for(let i=0;i<14;i++){ x.fillStyle=cols[1+i%(cols.length-1)]; const cx=X+r()*w, cy=Y+r()*h, s=Math.max(w,h)*(.12+r()*.18); x.beginPath();
        x.moveTo(cx-s,cy-s*.3); x.lineTo(cx+s*(.3+r()*.6),cy-s*(.6+r()*.4)); x.lineTo(cx+s*(.8+r()*.4),cy+s*.4); x.lineTo(cx-s*(.4+r()*.4),cy+s*(.5+r()*.5)); x.closePath(); x.fill(); } }
    else { const n=kind==='raf'?14:18; for(let i=0;i<n;i++){ x.fillStyle=cols[kind==='raf'?i%cols.length:1+i%(cols.length-1)]; const cx=X+r()*w, cy=Y+r()*h, s=Math.min(w,h)*(kind==='raf'?.2:.22)*(.6+r()*.8); x.beginPath();
        for(let k=0;k<9;k++){ const a=k/9*TAU, q=s*(.6+r()*.5)*(kind==='raf'?1.6:1); x.lineTo(cx+Math.cos(a)*q*1.6,cy+Math.sin(a)*q); } x.closePath(); x.fill(); } }
    x.restore(); }
  // fuselaje: u = a lo largo (0 cola → 1 trompa), v = alrededor (0 abajo, .5 arriba, 1 abajo)
  function fusTex(key,o){ if(CACHE[key]) return CACHE[key]; const r=rng(o.seed||7), W=1024, H=256, [c,x]=cv(W,H);
    x.fillStyle=o.under; x.fillRect(0,0,W,H); const d0=o.split||.28;
    if(o.camo) camo(x,o.camo,o.cols,0,d0*H,W,(1-2*d0)*H,r); else { x.fillStyle=o.cols[0]; x.fillRect(0,d0*H,W,(1-2*d0)*H); }
    if(o.paint) o.paint(x,W,H);
    lines(x,W,H,o.ul||[.1,.2,.3,.4,.5,.6,.7,.8,.88],o.vl||[.2,.35,.65,.8],o.la);
    x.fillStyle='rgba(40,40,38,.3)'; for(let u=8;u<W;u+=16) for(const v of o.vl||[.2,.35,.65,.8]) x.fillRect(u,v*H-3,1.4,1.4);
    grime(x,W,H,700,o.gr||.06,r); return CACHE[key]=tex(c); }
  // alas: u = envergadura (0 raíz → 1 punta), v (0..1 arriba de fuga a ataque, 1..2 abajo de ataque a fuga; imagen 512 × 512)
  function wingTex(key,o){ if(CACHE[key]) return CACHE[key]; const r=rng(o.seed||11), W=512, H=512, [c,x]=cv(W,H);
    x.fillStyle=o.under; x.fillRect(0,H/2,W,H/2);
    for(const Y of o.both?[0,H/2]:[0]){ if(o.camo) camo(x,o.camo,o.cols,0,Y,W,H/2,r); else { x.fillStyle=o.cols[0]; x.fillRect(0,Y,W,H/2); } }   // both: derivas (camuflaje de los dos lados)
    if(o.paint) o.paint(x,W,H);
    x.strokeStyle='rgba(30,32,30,.5)'; x.lineWidth=1.4;
    for(const v of [.1,.2,.36,.64,.8,.9]){ x.beginPath(); x.moveTo(0,v*H); x.lineTo(W,v*H); x.stroke(); }
    for(let u=0;u<W;u+=56){ x.beginPath(); x.moveTo(u,0); x.lineTo(u,H); x.stroke(); }
    x.lineWidth=2.2; x.strokeStyle='rgba(20,22,20,.6)'; for(const v of [.12,.88]){ x.beginPath(); x.moveTo(0,v*H); x.lineTo(W,v*H); x.stroke(); }   // flaps y alerones
    for(const u of o.cuts||[.55]){ for(const [a,b] of [[0,.12],[.88,1]]){ x.beginPath(); x.moveTo(u*W,a*H); x.lineTo(u*W,b*H); x.stroke(); } }
    x.fillStyle='rgba(40,40,38,.35)'; x.fillRect(0,H*.48,W,H*.04);                                                                   // borde de ataque gastado
    grime(x,W,H,500,o.gr||.06,r); const t=tex(c); t.flipY=false; return CACHE[key]=t; }                                    // arriba de la imagen = v 0
  // insignias
  function insignia(kind){ if(CACHE['i'+kind]) return CACHE['i'+kind]; const [c,x]=cv(256,256), C=(col,R,cx=128,cy=128)=>{ x.fillStyle=col; x.beginPath(); x.arc(cx,cy,R,0,TAU); x.fill(); };
    const star=(R,col,cx=128,cy=128,k=.38)=>{ x.fillStyle=col; x.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, q=i%2?R*k:R; x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q); } x.closePath(); x.fill(); };
    if(kind==='us'){ c.height=128; const cx=128, cy=64, R=46; x.fillStyle='#22306a'; x.fillRect(cx-R*2.1,cy-R*.46,R*4.2,R*.92); x.fillStyle='#f2f2ee'; x.fillRect(cx-R*1.98,cy-R*.34,R*3.96,R*.68);
      C('#22306a',R,cx,cy); star(R*.95,'#f2f2ee',cx,cy); }
    else if(kind==='ru'){ star(124,'#f2f0e6',128,132,.4); star(110,'#a81818',128,132,.4); star(98,'#c41e1e',128,132,.4); }
    else if(kind==='rafC1'){ C('#d8b020',124); C('#22306a',110); C('#efeee6',66); C('#b8202a',44); }
    else if(kind==='rafB'){ C('#22306a',124); C('#b8202a',52); }
    else if(kind==='rafC'){ C('#22306a',124); C('#efeee6',82); C('#b8202a',50); }
    else if(kind==='de'){ x.fillStyle='#111'; x.fillRect(28,98,200,60); x.fillRect(98,28,60,200); x.fillStyle='#fff';
      x.fillRect(28,98,200,10); x.fillRect(28,148,200,10); x.fillRect(98,28,10,200); x.fillRect(148,28,10,200); x.fillStyle='#111'; x.fillRect(108,108,40,40);
      x.globalCompositeOperation='destination-out'; for(const [a,b] of [[0,0],[158,0],[0,158],[158,158]]) x.fillRect(a,b,98,98); x.globalCompositeOperation='source-over';
      x.fillStyle='#fff'; x.fillRect(28,98,70,10); x.fillRect(28,148,70,10); x.fillRect(158,98,70,10); x.fillRect(158,148,70,10); x.fillRect(98,28,10,70); x.fillRect(148,28,10,70); x.fillRect(98,158,10,70); x.fillRect(148,158,10,70);
      x.fillStyle='#111'; x.fillRect(38,108,180,40); x.fillRect(108,38,40,180); }
    else if(kind==='ar'){ C('#6cace4',124); C('#f6f6f2',82); C('#6cace4',40); }
    else if(kind==='flash'){ c.width=128; c.height=128; x.fillStyle='#b8202a'; x.fillRect(0,0,44,128); x.fillStyle='#efeee6'; x.fillRect(44,0,40,128); x.fillStyle='#22306a'; x.fillRect(84,0,44,128); }
    else if(kind==='arRud'){ c.width=128; c.height=128; x.fillStyle='#6cace4'; x.fillRect(0,0,128,128); x.fillStyle='#f6f6f2'; x.fillRect(43,0,42,128); }
    return CACHE['i'+kind]=tex(c); }
  function textTex(txt,col,font='bold 150px "Arial Black",Arial',w=512,h=256){ const k='t'+txt+col; if(CACHE[k]) return CACHE[k]; const [c,x]=cv(w,h);
    x.fillStyle=col; x.font=font; x.textAlign='center'; x.textBaseline='middle'; x.fillText(txt,w/2,h/2+8); return CACHE[k]=tex(c); }

  // ---------- piezas comunes ----------
  // hélice: palas con planta de verdad, paso y buje; devuelve el grupo que gira
  function propeller(g,x,y,z,R,n,{chord=.28,col=0x1c1c1c,tip=0xd8b830,spin,spinR=.3,spinL=.6,spinCol}={}){ const hub=new THREE.Group(); hub.position.set(x,y,z); g.add(hub);
    const bl=new THREE.Group(); hub.add(bl); const sh=new THREE.Shape(), w=chord/2;
    sh.moveTo(-w*.35,R*.12); sh.bezierCurveTo(-w*1.05,R*.35,-w*1.0,R*.75,-w*.55,R*.97); sh.quadraticCurveTo(0,R*1.02,w*.5,R*.96); sh.bezierCurveTo(w*.95,R*.7,w*.85,R*.3,w*.35,R*.12); sh.closePath();
    const bg=new THREE.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:false}); bg.translate(0,0,-.017);
    const bm=L(col), tm=L(tip);
    for(let i=0;i<n;i++){ const piv=new THREE.Group(); piv.rotation.z=i/n*TAU; bl.add(piv); const b=new THREE.Mesh(bg,bm); b.rotation.y=.42; piv.add(b);
      if(tip!=null){ const t=new THREE.Mesh(new THREE.BoxGeometry(chord*.7,R*.08,.05),tm); t.position.y=R*.93; t.rotation.y=.42; piv.add(t); }
      M(piv,new THREE.CylinderGeometry(.06,.07,R*.2,8),bm,0,R*.12,0); }
    M(bl,new THREE.ConeGeometry(spinR,spinL,18).rotateX(Math.PI/2),L(spinCol!=null?spinCol:col),0,0,spinL/2);
    M(bl,cylZ(spinR,spinR,.12,18),L(spinCol!=null?spinCol:col),0,0,-.05);
    const disc=M(hub,new THREE.CircleGeometry(R,28),new THREE.MeshBasicMaterial({color:0x222222,transparent:true,opacity:.14,side:THREE.DoubleSide,depthWrite:false,fog:false}),0,0,.03);
    disc.visible=false; return {bl,disc}; }
  const wheel=(g,x,y,z,r,w,tire,hubM,dk)=>{ M(g,new THREE.CylinderGeometry(r,r,w,20).rotateZ(Math.PI/2),tire,x,y,z); M(g,new THREE.TorusGeometry(r*.84,r*.17,6,20).rotateY(Math.PI/2),tire,x,y,z);
    M(g,new THREE.CylinderGeometry(r*.62,r*.62,w+.02,16).rotateZ(Math.PI/2),hubM,x,y,z); M(g,new THREE.CylinderGeometry(r*.2,r*.2,w+.05,8).rotateZ(Math.PI/2),dk,x,y,z); };
  // cabina: piloto (y ametrallador), hueco oscuro, burbuja o invernadero con marcos
  function pilot(g,y,z,col=0x4a3e30){ const h=new THREE.Group(); h.position.set(0,y,z); g.add(h);
    M(h,new THREE.SphereGeometry(.13,12,10),L(0x5a4630)); M(h,new THREE.BoxGeometry(.18,.05,.06),L(0x9aa0a0),0,.02,.11); M(h,new THREE.BoxGeometry(.38,.2,.26),L(col),0,-.24,-.02); return h; }
  function canopy(g,CS,z0,z1,fr,frames,glass){ M(g,surf(CS,z0,z1,22,0,Math.PI,18,0),glass).renderOrder=3;
    for(const z of frames){ const P=prm(CS,z), pts=[]; for(let i=0;i<=16;i++){ const [x,y]=sep(P,i/16*Math.PI,.01); pts.push(V3(x,y,z)); } M(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,.022,5),fr); }
    for(const a of [.05,Math.PI-.05,Math.PI/2]){ const pts=[]; for(let i=0;i<=12;i++){ const z=z0+(z1-z0)*i/12, P=prm(CS,z), [x,y]=sep(P,a,.01); pts.push(V3(x,y,z)); }
      M(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),18,a===Math.PI/2?.014:.022,5),fr); } }

  // ---------- apoyo en el suelo, actitud y tren ----------
  // suelo debajo del avión: el del mapa o, en el aeródromo (que está afuera del mapa, sobre su propio terreno), la altura de la pista
  const _inv=new THREE.Matrix4(), _q=new THREE.Vector3();
  function planeGround(x,z){ let h=-1e9; if(typeof heightAt==='function'){ try{ h=heightAt(x,z)||0; }catch(e){} }
    const AD=window.AERODROMO; if(AD) for(const tm of [0,1]){ const A=AD.get(tm); if(!A||!A.grp) continue; _inv.copy(A.grp.matrixWorld).invert(); _q.set(x,A.y0,z).applyMatrix4(_inv);
      if(Math.abs(_q.x)<500&&_q.z>-160&&_q.z<200) h=Math.max(h,A.y0); }
    return h; }
  window.planeGround=planeGround;
  window.AV2={panel,wingHalf,wingTop,rod,glassM,rig,insignia,pilot};
  // pivote = punto de contacto de las ruedas principales (y, z); th = ángulo de la cola baja (rad). El cuerpo se arma en `body` y se inclina
  // sobre ese punto: las ruedas principales y la de cola tocan el suelo a la vez. En el aire vuelve a 0 y el tren retráctil se guarda.
  function rig(g,body,{gy,gz,th,down,up,props,fuse}){
    const setTilt=k=>{ const a=-th*k; body.rotation.x=a; const c=Math.cos(a), s=Math.sin(a); body.position.set(0,gy-(gy*c-gz*s),gz-(gy*s+gz*c)); g.userData.tilt=k; };
    const setGear=v=>{ if(down) down.visible=!!v; if(up) up.visible=!v; g.userData.gearDown=!!v; };
    g.userData.setGear=setGear; g.userData.setTilt=setTilt; setGear(true); setTilt(1);
    // reloj del juego (`now`): no corre en pausa; el render de las sombras también llama a onBeforeRender (dt = 0: no se recalcula)
    const wp=new THREE.Vector3(), lp=new THREE.Vector3(); let last=null, sp=0, k=1;
    fuse.onBeforeRender=()=>{ const tn=typeof now==='number'?now:performance.now()/1000; if(last===null){ last=tn; g.getWorldPosition(lp); return; }
      const dt=Math.min(.25,tn-last); if(dt<=1e-4) return; last=tn; g.getWorldPosition(wp);
      const v=wp.distanceTo(lp)/dt; lp.copy(wp); sp+=(v-sp)*Math.min(1,dt*3);
      const sc=g.scale.y||1, hg=wp.y-planeGround(wp.x,wp.z)+gy*sc;                          // altura de las ruedas sobre el suelo
      const air=hg/sc>1.2;
      if(!g.userData.gearLock){ const dn=hg<15; if(dn!==g.userData.gearDown&&up) setGear(dn); }
      const want=air?0:1-Math.min(1,Math.max(0,(sp/sc-16)/20)); k+=(want-k)*Math.min(1,dt*(air?1.2:2)); if(Math.abs(k-g.userData.tilt)>1e-3) setTilt(k);
      const run=!g.userData.parked; for(const P of props){ const w=!run?0:sp>8||air?60:14; P.bl.rotation.z+=w*dt; P.disc.visible=w>30; } };
    return g; }

  // ================= P-47D-25 Thunderbolt (11,0 × 12,42 × 4,47 m) =================
  function makeP47(){ const g=new THREE.Group(), b=new THREE.Group(); g.add(b);
    const FS=[{z:-6.1,w:.05,h:.12,y:.36,p:2},{z:-5.5,w:.17,h:.32,y:.3,p:2.1},{z:-4.2,w:.33,h:.55,y:.2,p:2.2},{z:-2.6,w:.48,h:.78,y:.1,p:2.2},{z:-1.0,w:.6,h:.92,y:.02,p:2.2},
      {z:.6,w:.66,h:.98,y:-.02,p:2.2},{z:2.0,w:.69,h:.98,y:-.05,p:2.15},{z:3.2,w:.71,h:.95,y:-.07,p:2.1},{z:4.0,w:.72,h:.9,y:-.08,p:2},{z:4.4,w:.7,h:.86,y:-.08,p:2}];
    const fTop=z=>{ const P=prm(FS,z); return P.y+P.h; };
    const T=fusTex('p47f',{under:'#a3a9ae',cols:['#aab0b5'],split:.02,ul:[.08,.18,.28,.38,.47,.56,.65,.74,.82,.9],gr:.05,
      paint:(x,W,H)=>{ x.fillStyle='#4c4f33'; x.fillRect(.66*W,.43*H,.24*W,.14*H);                                                   // panel antirreflejo
        x.fillStyle='#b8202a'; x.fillRect(.965*W,0,.035*W,H); x.fillStyle='rgba(40,40,40,.25)'; x.fillRect(.5*W,.08*H,.12*W,.12*H); x.fillRect(.5*W,.8*H,.12*W,.12*H); } });
    const WT=wingTex('p47w',{under:'#a3a9ae',cols:['#aab0b5'],cuts:[.42,.72]}); const finM=L(0xffffff,{map:wingTex('p47wfin',Object.assign({},{under:'#a3a9ae',cols:['#aab0b5'],cuts:[.42,.72]},{both:1,paint:null}))});
    const skin=L(0xffffff,{map:T}), wingM=L(0xffffff,{map:WT}), dk=L(0x26282a), blk=L(0x121314), metal=L(0x7a7f84), tire=L(0x1a1b1c), hubM=L(0xa8adb2), red=L(0xb8202a), od=L(0x4c4f33),
      glass=glassM(), fr=L(0x9aa0a6);
    const fuse=M(b,surf(FS,-6.1,4.4,80,-Math.PI/2,Math.PI*1.5,36,0,true),skin);
    // capó: labio ovalado, motor R-2800 (dos hileras), toma del mentón partida, aletas de refrigeración
    M(b,new THREE.TorusGeometry(.64,.07,8,28).scale(1,1.22,1),red,0,-.08,4.42); M(b,cylZ(.6,.6,.05,24).scale(1,1.22,1),dk,0,-.08,4.3);
    for(let r=0;r<2;r++) for(let i=0;i<9;i++){ const a=(i+r*.5)/9*TAU; M(b,cylZ(.075,.075,.22,8),metal,Math.cos(a)*(.46-r*.06),-.08+Math.sin(a)*(.5-r*.06),4.33-r*.12); }
    M(b,new THREE.SphereGeometry(.3,14,10,0,TAU,0,Math.PI/2),metal,0,-.08,4.32,Math.PI/2);
    M(b,new THREE.BoxGeometry(.04,.32,.3),dk,0,-.75,4.32);                                                                            // divisor de la toma
    for(const sd of [1,-1]) for(let i=0;i<4;i++){ const a=sd>0?-.3+i*.22:Math.PI+.3-i*.22; M(b,new THREE.BoxGeometry(.04,.32,.3),skin,Math.cos(a)*.72,-.08+Math.sin(a)*.88,3.6,0,0,a); }
    // turbo: salidas de aire y la descarga abajo atrás
    for(const sd of [1,-1]){ M(b,new THREE.BoxGeometry(.04,.18,.5),dk,sd*.62,-.55,-.6); M(b,new THREE.BoxGeometry(.04,.14,.35),dk,sd*.55,-.7,1.6); }
    M(b,new THREE.BoxGeometry(.32,.06,.5),dk,0,-.98,-1.4);
    // cabina de burbuja
    const CS=[{z:-.25,w:.12,h:.02},{z:0,w:.36,h:.3},{z:.45,w:.43,h:.5},{z:.95,w:.44,h:.52},{z:1.35,w:.4,h:.44},{z:1.65,w:.34,h:.3},{z:1.85,w:.28,h:.08}].map(s=>Object.assign(s,{y:fTop(s.z)-.03,p:2.2}));
    M(b,surf(FS,-.2,1.8,10,Math.PI/2-.5,Math.PI/2+.5,8,.006),dk); pilot(b,fTop(.7)+.32,.7,0x6a5838);
    canopy(b,CS,-.25,1.85,fr,[1.48,1.85],glass); M(b,new THREE.BoxGeometry(.5,.22,.06),fr,0,fTop(1.62)+.12,1.62,-.5);
    M(b,new THREE.BoxGeometry(.02,.5,.2),L(0x9aa0a6),0,fTop(-2.6)+.2,-2.6,-.4);                                                        // antena
    // ala casi elíptica, 4 .50 por lado, bombas, HVAR
    const SPAN=6.21, Wf=x=>{ const f=Math.min(1,x/SPAN); return {le:1.55-.22*f*f,c:2.84*(1-.56*f*f),y:-.58+x*Math.tan(4.5*D2R),t:.15-f*.06}; };
    const xs=[0,.7,1.5,2.4,3.3,4.2,5.0,5.6,6.0];
    for(const sd of [1,-1]){ M(b,wingHalf(sd,Wf,xs,[[.12,.8],[.2,.55],[.25,.2]]),wingM);
      for(let i=0;i<4;i++){ const x=2.45+i*.3, w=Wf(x); M(b,cylZ(.022,.022,.55-i*.08,6),blk,sd*x,w.y-.02,w.le+.18-i*.04); }
      const st=Wf(5.3); M(b,new THREE.SphereGeometry(.05,8,6),sd>0?L(0xff2a2a,{emissive:0x661010}):L(0x2aff4a,{emissive:0x106620}),sd*6.2,st.y+.02,st.le-.6);
      // bomba de 500 lb en el pilón
      { const x=2.0, w=Wf(x), y=w.y-NACA(.4)*w.t*w.c; M(b,new THREE.BoxGeometry(.1,.2,.9),skin,sd*x,y-.1,w.le-1.0);
        M(b,lathe([[-.8,.05],[-.6,.18],[.2,.19],[.5,.15],[.7,.05]],12),od,sd*x,y-.42,w.le-1.0); M(b,cylZ(.19,.19,.04,12),L(0xc9a227),sd*x,y-.42,w.le-.6);
        for(let k=0;k<4;k++){ const f=M(b,new THREE.BoxGeometry(.01,.2,.26),od,sd*x,y-.42,w.le-1.75,0,0,k*Math.PI/2+Math.PI/4); f.geometry.translate(0,.12,0); } }
      // 3 HVAR en patas cortas
      for(let i=0;i<3;i++){ const x=3.7+i*.5, w=Wf(x), y=w.y-NACA(.4)*w.t*w.c; M(b,new THREE.BoxGeometry(.05,.14,.14),dk,sd*x,y-.06,w.le-.4); M(b,new THREE.BoxGeometry(.05,.14,.14),dk,sd*x,y-.06,w.le-1.3);
        M(b,cylZ(.065,.065,1.55,8),L(0x9a9c88),sd*x,y-.2,w.le-.95); M(b,new THREE.ConeGeometry(.065,.25,8).rotateX(Math.PI/2),L(0x3c3e33),sd*x,y-.2,w.le-.05);
        for(let k=0;k<4;k++){ const f=M(b,new THREE.BoxGeometry(.01,.12,.2),L(0x9a9c88),sd*x,y-.2,w.le-1.6,0,0,k*Math.PI/2); f.geometry.translate(0,.08,0); } }
      // insignias: ala izquierda arriba, derecha abajo
      const up=sd>0, x=4.6, w=Wf(x), d=M(b,new THREE.PlaneGeometry(2.3,1.15),DEC(insignia('us')),sd*x,wingTop(Wf,x,.3,up?1:-1),w.le-w.c*.45,up?-Math.PI/2:Math.PI/2,0,0);
      d.rotation.order='ZYX'; d.rotation.set(up?-Math.PI/2:Math.PI/2,0,sd*4.5*D2R);
      b.add(decalOn(FS,-3.3,-1.9,(sd>0?0:Math.PI)-.4,(sd>0?0:Math.PI)+.4,sd,insignia('us'))); }
    M(b,lathe([[-1.1,.05],[-.8,.25],[.6,.28],[1.0,.2],[1.2,.05]],14),L(0xa9aeb2),0,-1.38,.7);                                          // tanque ventral
    M(b,new THREE.BoxGeometry(.08,.3,1.0),skin,0,-1.08,.7);
    // cola: estabilizador elíptico y deriva con aleta dorsal y la franja roja del timón
    { const sw=x=>{ const f=Math.min(1,x/2.35); return {le:-4.85-.12*f*f,c:1.45*(1-.55*f*f),y:.32,t:.1}; };
      for(const sd of [1,-1]) M(b,wingHalf(sd,sw,[0,.6,1.2,1.8,2.15],[[.1,.6],[.16,.25]]),wingM); }
    { const st=[]; for(const [y,le,c] of [[.3,-3.3,2.85],[.6,-4.1,2.1],[1.0,-4.45,1.72],[1.5,-4.7,1.45],[2.0,-4.95,1.18],[2.3,-5.15,.92],[2.42,-5.33,.6]]) st.push({s:y,le,c,o:0,t:.1});
      M(b,panel(st,true),finM); }
    // tren: patas largas que se guardan hacia adentro, rueda de cola
    const down=new THREE.Group(); b.add(down); const GY=-2.3, GZ=1.5;
    for(const sd of [1,-1]){ const x=sd*2.36, w=Wf(2.25); wheel(down,x,GY+.43,GZ,.43,.24,tire,hubM,dk);
      rod(down,metal,[sd*2.25,w.y-.1,GZ-.25],[x-sd*.16,GY+.5,GZ],.07,8); rod(down,L(0xd0d4d6),[x-sd*.16,GY+.85,GZ],[x-sd*.16,GY+.48,GZ],.055,8);
      M(down,new THREE.BoxGeometry(.03,1.15,.55),skin,x+sd*.04,GY+1.15,GZ-.05,0,0,-sd*.1); M(down,new THREE.BoxGeometry(.03,.4,.7),skin,sd*1.2,w.y-.25,GZ-.4,0,0,sd*1.2); }
    { const tz=-5.2, ty=GY+(GZ-tz)*Math.tan(12*D2R); wheel(down,0,ty+.19,tz,.19,.12,tire,hubM,dk); rod(down,metal,[0,.05,tz+.2],[0,ty+.2,tz],.045,6); }
    const props=[propeller(b,0,-.08,4.6,2.0,4,{chord:.34,spinR:.28,spinL:.5,spinCol:0xb8202a})];
    b.traverse(o=>{ if(o.isMesh&&!o.material.transparent) o.castShadow=true; });
    return rig(g,b,{gy:GY,gz:GZ,th:12*D2R,down,up:new THREE.Group(),props,fuse}); }

  // ================= Hawker Typhoon Mk Ib (9,73 × 12,67 × 4,66 m) =================
  function makeTyphoon(){ const g=new THREE.Group(), b=new THREE.Group(); g.add(b);
    const FS=[{z:-5.35,w:.05,h:.1,y:.4,p:2},{z:-4.8,w:.15,h:.28,y:.34,p:2.1},{z:-3.5,w:.3,h:.5,y:.22,p:2.2},{z:-2.0,w:.45,h:.7,y:.1,p:2.3},{z:-.4,w:.55,h:.83,y:.02,p:2.4},
      {z:1.0,w:.6,h:.85,y:0,p:2.5},{z:2.2,w:.6,h:.8,y:.02,p:2.6},{z:3.2,w:.55,h:.66,y:.06,p:2.6},{z:3.85,w:.46,h:.52,y:.08,p:2.4}];
    const fTop=z=>{ const P=prm(FS,z); return P.y+P.h; }, U=z=>(z+5.35)/9.2;
    const T=fusTex('tyf',{under:'#a4a8a6',cols:['#4f5a3f','#727b76'],camo:'raf',split:.16,seed:31,
      paint:(x,W,H)=>{ x.fillStyle='#b8c6ae'; x.fillRect(U(-3.85)*W,0,.045*W,H);                                                       // franja "sky"
        for(let i=0;i<5;i++){ x.fillStyle=i%2?'#111':'#eeeeea'; x.fillRect(U(-2.95)*W+i*.022*W,0,.022*W,.26*H); x.fillRect(U(-2.95)*W+i*.022*W,.74*H,.022*W,.26*H); } } });   // franjas de invasión (solo abajo)
    const WT=wingTex('tyw',{under:'#a4a8a6',cols:['#4f5a3f','#727b76'],camo:'raf',seed:33,cuts:[.5,.75],
      paint:(x,W,H)=>{ x.fillStyle='#d8b020'; x.fillRect(.45*W,.47*H,.55*W,.035*H); for(let i=0;i<5;i++){ x.fillStyle=i%2?'#111':'#eeeeea'; x.fillRect(.17*W+i*.05*W,.5*H,.05*W,.5*H); } } }); const finM=L(0xffffff,{map:wingTex('tywfin',Object.assign({},{under:'#a4a8a6',cols:['#4f5a3f','#727b76'],camo:'raf',seed:33,cuts:[.5,.75],
      paint:(x,W,H)=>{ x.fillStyle='#d8b020'; x.fillRect(.45*W,.47*H,.55*W,.035*H); for(let i=0;i<5;i++){ x.fillStyle=i%2?'#111':'#eeeeea'; x.fillRect(.17*W+i*.05*W,.5*H,.05*W,.5*H); } } },{both:1,paint:null}))});
    const skin=L(0xffffff,{map:T}), wingM=L(0xffffff,{map:WT}), dk=L(0x232524), blk=L(0x111212), metal=L(0x6e7270), tire=L(0x1a1b1c), hubM=L(0x7b807c), glass=glassM(), fr=L(0x4f5a3f), sky=L(0xb8c6ae);
    const fuse=M(b,surf(FS,-5.35,3.85,76,-Math.PI/2,Math.PI*1.5,36,0,true),skin);
    // radiador del mentón (la "boca" del Typhoon)
    const RS=[{z:.6,w:.3,h:.04,y:-.68,p:2.5},{z:1.5,w:.46,h:.3,y:-.78,p:2.8},{z:2.6,w:.52,h:.4,y:-.74,p:3},{z:3.4,w:.5,h:.38,y:-.62,p:3},{z:3.82,w:.47,h:.36,y:-.56,p:3}];
    M(b,surf(RS,.6,3.82,24,-Math.PI/2,Math.PI*1.5,24,0,false),skin);
    { const P=prm(RS,3.82), sh=new THREE.Shape(); for(let i=0;i<=24;i++){ const [x,y]=sep(P,i/24*TAU,-.03); i?sh.lineTo(x,y-P.y):sh.moveTo(x,y-P.y); }
      M(b,new THREE.ShapeGeometry(sh),dk,0,P.y,3.8); M(b,new THREE.BoxGeometry(.9,.03,.05),metal,0,-.56,3.83); M(b,new THREE.BoxGeometry(.03,.68,.05),metal,0,-.56,3.83);
      for(let i=-3;i<=3;i++) M(b,new THREE.BoxGeometry(.012,.6,.03),L(0x3a3c3a),i*.12,-.56,3.79); }
    // escapes del Napier Sabre (4 por lado en dos hileras)
    for(const sd of [1,-1]) for(let r=0;r<2;r++) for(let i=0;i<4;i++) M(b,new THREE.BoxGeometry(.09,.07,.16),blk,sd*.55,.28-r*.24,2.15+i*.34,0,sd*.3,0);
    // burbuja
    const CS=[{z:-.55,w:.12,h:.02},{z:-.3,w:.33,h:.3},{z:.15,w:.4,h:.46},{z:.65,w:.4,h:.48},{z:1.05,w:.37,h:.4},{z:1.35,w:.3,h:.26},{z:1.55,w:.25,h:.06}].map(s=>Object.assign(s,{y:fTop(s.z)-.03,p:2.2}));
    M(b,surf(FS,-.5,1.5,10,Math.PI/2-.5,Math.PI/2+.5,8,.006),dk); pilot(b,fTop(.4)+.3,.4,0x3e3a30); canopy(b,CS,-.55,1.55,fr,[1.15,1.55],glass);
    M(b,new THREE.BoxGeometry(.02,.4,.16),metal,0,fTop(-2.2)+.18,-2.2,-.4);
    // ala gruesa: tramo central casi chato y exteriores con diedro, 2 Hispano por lado con camisa, 4 rieles de cohetes RP-3
    const KX=1.9, SPAN=6.33, Wf=x=>{ const y=-.45+Math.min(x,KX)*Math.tan(1*D2R)+Math.max(0,x-KX)*Math.tan(5.5*D2R), f=x/SPAN; return {le:1.3-.25*f*f,c:2.62-1.2*f,y,t:.19-f*.07}; };
    const xs=[0,.8,KX,2.8,3.7,4.6,5.4,5.95];
    for(const sd of [1,-1]){ M(b,wingHalf(sd,Wf,xs,[[.12,.78],[.22,.5],[.28,.18]]),wingM);
      for(const x of [2.35,2.85]){ const w=Wf(x); M(b,cylZ(.07,.06,.55,10),skin,sd*x,w.y,w.le+.22); M(b,cylZ(.028,.028,1.1,6),blk,sd*x,w.y,w.le+.7); }
      for(let i=0;i<4;i++){ const x=3.25+i*.55, w=Wf(x), y=w.y-NACA(.4)*w.t*w.c; M(b,new THREE.BoxGeometry(.04,.1,1.6),dk,sd*x,y-.06,w.le-.95);
        M(b,cylZ(.04,.04,1.35,6),L(0x8c8e7c),sd*x,y-.18,w.le-.95); M(b,cylZ(.085,.085,.42,10),L(0x5a5c46),sd*x,y-.18,w.le-.1); M(b,new THREE.SphereGeometry(.085,8,6),L(0x5a5c46),sd*x,y-.18,w.le+.11);
        for(let k=0;k<2;k++) M(b,new THREE.BoxGeometry(.01,.22,.2),L(0x8c8e7c),sd*x,y-.18,w.le-1.55,0,0,k*Math.PI/2); }
      const up=sd>0||true, x=4.4, w=Wf(x);
      for(const u of [1,-1]){ const d=M(b,new THREE.PlaneGeometry(1.4,1.4),DEC(insignia(u>0?'rafB':'rafC')),sd*x,wingTop(Wf,x,.3,u),w.le-w.c*.45); d.rotation.order='ZYX'; d.rotation.set(u>0?-Math.PI/2:Math.PI/2,0,sd*5.5*D2R); }
      b.add(decalOn(FS,-2.75,-1.75,(sd>0?0:Math.PI)-.55,(sd>0?0:Math.PI)+.55,sd,insignia('rafC1')));
      b.add(decalOn(FS,-1.65,-.65,(sd>0?0:Math.PI)-.3,(sd>0?0:Math.PI)+.45,sd,textTex('XP','#c8ccc4')));
      b.add(decalOn(FS,-4.7,-3.95,(sd>0?0:Math.PI)-.3,(sd>0?0:Math.PI)+.45,sd,textTex('K','#c8ccc4'))); }
    // cola
    { const sw=x=>{ const f=Math.min(1,x/2.25); return {le:-4.15-.2*f*f,c:1.38*(1-.45*f*f),y:.32,t:.1}; }; for(const sd of [1,-1]) M(b,wingHalf(sd,sw,[0,.6,1.2,1.7,2.05],[[.1,.55],[.16,.2]]),wingM); }
    { const st=[]; for(const [y,le,c] of [[.3,-3.5,1.9],[.6,-3.95,1.5],[1.0,-4.15,1.3],[1.5,-4.35,1.08],[1.85,-4.55,.85],[2.02,-4.75,.55]]) st.push({s:y,le,c,o:0,t:.1});
      M(b,panel(st,true),finM); for(const s of [1,-1]) M(b,new THREE.PlaneGeometry(.42,.55),DEC(insignia('flash')),s*.065,1.05,-4.25,0,s*Math.PI/2,0); }
    // tren ancho que se guarda hacia adentro, rueda de cola
    const down=new THREE.Group(); b.add(down); const GY=-2.25, GZ=1.25;
    for(const sd of [1,-1]){ const x=sd*2.0, w=Wf(1.95); wheel(down,x,GY+.45,GZ,.45,.24,tire,hubM,dk);
      rod(down,metal,[sd*1.95,w.y-.12,GZ],[x-sd*.15,GY+.5,GZ],.075,8); rod(down,L(0xc8ccc8),[x-sd*.15,GY+.9,GZ],[x-sd*.15,GY+.48,GZ],.055,8);
      M(down,new THREE.BoxGeometry(.03,1.1,.62),skin,x+sd*.05,GY+1.15,GZ,0,0,-sd*.08); M(down,new THREE.BoxGeometry(.03,.4,.75),skin,sd*1.0,w.y-.28,GZ-.1,0,0,sd*1.25); }
    { const tz=-4.6, ty=GY+(GZ-tz)*Math.tan(11.5*D2R); wheel(down,0,ty+.18,tz,.18,.12,tire,hubM,dk); rod(down,metal,[0,.12,tz+.25],[0,ty+.2,tz],.045,6); }
    const props=[propeller(b,0,.08,4.05,2.13,4,{chord:.3,spinR:.42,spinL:.7,spinCol:0xb8c6ae})];
    b.traverse(o=>{ if(o.isMesh&&!o.material.transparent) o.castShadow=true; });
    return rig(g,b,{gy:GY,gz:GZ,th:11.5*D2R,down,up:new THREE.Group(),props,fuse}); }

  // ================= Il-2M Shturmovik (11,6 × 14,6 × 4,2 m) =================
  function makeIl2(){ const g=new THREE.Group(), b=new THREE.Group(); g.add(b);
    const FS=[{z:-6.3,w:.05,h:.1,y:.4,p:2},{z:-5.5,w:.18,h:.3,y:.32,p:2.1},{z:-4,w:.35,h:.5,y:.22,p:2.2},{z:-2.4,w:.48,h:.66,y:.14,p:2.3},{z:-.8,w:.55,h:.78,y:.08,p:2.5},
      {z:.6,w:.58,h:.82,y:.05,p:2.7},{z:2.0,w:.58,h:.8,y:.02,p:2.9},{z:3.2,w:.55,h:.72,y:0,p:3.1},{z:4.2,w:.48,h:.6,y:0,p:3},{z:4.75,w:.38,h:.45,y:0,p:2.8}];
    const fTop=z=>{ const P=prm(FS,z); return P.y+P.h; }, U=z=>(z+6.3)/11.05;
    const T=fusTex('il2f',{under:'#90a8bc',cols:['#66713e','#3c4724','#525d36'],camo:'blob',split:.17,seed:51,
      paint:(x,W,H)=>{ x.fillStyle='#3c4a26'; x.fillRect(U(.9)*W,.3*H,U(4.75)*W-U(.9)*W,.4*H); } });                                   // bañera blindada más oscura
    const WT=wingTex('il2w',{under:'#90a8bc',cols:['#66713e','#3c4724','#525d36'],camo:'blob',seed:53,cuts:[.3,.62]}); const finM=L(0xffffff,{map:wingTex('il2wfin',Object.assign({},{under:'#90a8bc',cols:['#66713e','#3c4724','#525d36'],camo:'blob',seed:53,cuts:[.3,.62]},{both:1,paint:null}))});
    const skin=L(0xffffff,{map:T}), wingM=L(0xffffff,{map:WT}), dk=L(0x242622), blk=L(0x111211), metal=L(0x6c706a), tire=L(0x1a1b1c), hubM=L(0x6a7660), glass=glassM(), fr=L(0x4c5a2c), red=L(0xb81c1c);
    const fuse=M(b,surf(FS,-6.3,4.75,80,-Math.PI/2,Math.PI*1.5,36,0,true),skin);
    // toma de aire arriba de la trompa, radiador abajo, escapes del AM-38F, juntas del blindaje
    M(b,new THREE.BoxGeometry(.5,.2,1.1),skin,0,fTop(3.1)+.06,3.1); M(b,new THREE.BoxGeometry(.42,.12,.04),dk,0,fTop(3.65)+.07,3.66);
    M(b,new THREE.BoxGeometry(.7,.24,1.3),skin,0,-.82,.4); M(b,new THREE.BoxGeometry(.62,.16,.04),dk,0,-.82,1.06);
    for(const sd of [1,-1]){ for(let i=0;i<6;i++) M(b,new THREE.BoxGeometry(.1,.08,.18),blk,sd*.55,.2,3.0+i*.27,0,sd*.25,0);
      M(b,new THREE.BoxGeometry(.012,.5,.012),dk,sd*.585,0,2.1); M(b,new THREE.BoxGeometry(.012,.4,.012),dk,sd*.545,0,3.9); }
    // cabina alta del piloto y puesto del ametrallador con la UBT
    const CP=[{z:.95,w:.16,h:.02},{z:1.25,w:.36,h:.36},{z:1.6,w:.4,h:.5},{z:2.15,w:.4,h:.5},{z:2.45,w:.34,h:.36},{z:2.7,w:.24,h:.05}].map(s=>Object.assign(s,{y:fTop(s.z)-.03,p:3}));
    const CG=[{z:-.35,w:.1,h:.02},{z:-.15,w:.3,h:.24},{z:.35,w:.36,h:.36},{z:.9,w:.36,h:.38}].map(s=>Object.assign(s,{y:fTop(s.z)-.03,p:2.8}));
    M(b,surf(FS,-.4,2.6,12,Math.PI/2-.5,Math.PI/2+.5,8,.006),dk); pilot(b,fTop(1.8)+.3,1.8,0x5a4a32); pilot(b,fTop(.3)+.26,.3,0x5a4a32).rotation.y=Math.PI;
    canopy(b,CP,.95,2.7,fr,[1.25,1.6,2.15,2.45],glass); canopy(b,CG,-.35,.9,fr,[.35],glass);
    { const gg=new THREE.Group(); gg.position.set(0,fTop(-.1)+.35,-.1); b.add(gg); M(gg,cylZ(.04,.04,1.1,6),blk,0,0,-.55); M(gg,new THREE.BoxGeometry(.12,.14,.3),dk,0,-.05,-.05); M(gg,cylZ(.06,.05,.2,8),blk,0,0,-1.1); gg.rotation.x=-.25; }
    M(b,new THREE.BoxGeometry(.02,.5,.2),metal,0,fTop(2.85)+.2,2.85,-.35); rod(b,dk,[0,fTop(2.85)+.4,2.8],[0,1.85,-5.4],.008,3);          // mástil y cable de la antena
    // ala: centro recto con las góndolas, exteriores con flecha y diedro; VYa-23, ShKAS, 4 RS-82 por lado
    const KX=2.1, SPAN=7.3, Wf=x=>{ const o=Math.max(0,x-KX), f=o/(SPAN-KX); return {le:1.6-o*Math.tan(15*D2R),c:3.2-f*1.75,y:-.55+o*Math.tan(6*D2R),t:.16-f*.05}; };
    const xs=[0,1,KX,3.1,4.2,5.3,6.3,6.95];
    for(const sd of [1,-1]){ M(b,wingHalf(sd,Wf,xs,[[.12,.78],[.22,.5],[.28,.18]]),wingM);
      M(b,lathe([[-1.6,.06],[-1.0,.3],[.2,.4],[1.3,.38],[1.75,.15],[1.82,.03]],16),L(0x4c5732),sd*1.85,-.92,.0).scale.set(.9,1.1,1);            // góndola del tren
      { const x=2.65, w=Wf(x); M(b,cylZ(.06,.06,.5,8),skin,sd*x,w.y-.05,w.le+.15); M(b,cylZ(.03,.03,1.5,6),blk,sd*x,w.y-.05,w.le+.9); }
      { const x=3.2, w=Wf(x); M(b,cylZ(.016,.016,.4,5),blk,sd*x,w.y,w.le+.2); }
      for(let i=0;i<4;i++){ const x=3.6+i*.5, w=Wf(x), y=w.y-NACA(.4)*w.t*w.c; M(b,new THREE.BoxGeometry(.03,.08,1.3),dk,sd*x,y-.05,w.le-.85);
        M(b,cylZ(.041,.041,.85,8),L(0x7a7c70),sd*x,y-.14,w.le-.75); M(b,new THREE.ConeGeometry(.041,.18,8).rotateX(Math.PI/2),L(0x3a3c34),sd*x,y-.14,w.le-.24);
        for(let k=0;k<4;k++) M(b,new THREE.BoxGeometry(.01,.16,.16),L(0x7a7c70),sd*x,y-.14,w.le-1.15,0,0,k*Math.PI/4); }
      const x=5.2, w=Wf(x), d=M(b,new THREE.PlaneGeometry(1.3,1.3),DEC(insignia('ru')),sd*x,wingTop(Wf,x,.3,-1),w.le-w.c*.45); d.rotation.order='ZYX'; d.rotation.set(Math.PI/2,0,sd*6*D2R);
      b.add(decalOn(FS,-3.6,-2.6,(sd>0?0:Math.PI)-.5,(sd>0?0:Math.PI)+.5,sd,insignia('ru')));
      b.add(decalOn(FS,-1.9,-1.1,(sd>0?0:Math.PI)-.25,(sd>0?0:Math.PI)+.35,sd,textTex('10','#f0f0ea'))); }
    // cola
    { const sw=x=>{ const f=Math.min(1,x/2.35); return {le:-4.75-.15*f*f,c:1.48*(1-.4*f*f),y:.32,t:.1}; }; for(const sd of [1,-1]) M(b,wingHalf(sd,sw,[0,.7,1.4,1.95,2.2],[[.1,.55],[.16,.2]]),wingM); }
    { const st=[]; for(const [y,le,c] of [[.3,-4.0,2.1],[.6,-4.45,1.62],[1.0,-4.65,1.42],[1.4,-4.85,1.2],[1.75,-5.05,.92],[1.92,-5.25,.6]]) st.push({s:y,le,c,o:0,t:.1});
      M(b,panel(st,true),finM); for(const s of [1,-1]) M(b,new THREE.PlaneGeometry(.7,.7),DEC(insignia('ru')),s*.07,1.15,-5.15,0,s*Math.PI/2,0); }
    // tren que se guarda hacia atrás: abajo las patas; arriba las ruedas asoman de las góndolas
    const down=new THREE.Group(), up=new THREE.Group(); b.add(down,up); const GY=-2.1, GZ=1.4;
    for(const sd of [1,-1]){ const x=sd*1.85; wheel(down,x,GY+.43,GZ,.43,.22,tire,hubM,dk);
      for(const s of [1,-1]) rod(down,metal,[x+s*.14,-1.1,.8],[x+s*.14,GY+.45,GZ],.06,8);
      rod(down,metal,[x,-1.15,-.3],[x,GY+.9,GZ-.1],.045,6); M(down,new THREE.BoxGeometry(.03,.35,1.2),skin,x+sd*.38,-1.25,.4);
      wheel(up,x,-1.12,.25,.43,.22,tire,hubM,dk); }
    { const tz=-5.4, ty=GY+(GZ-tz)*Math.tan(12*D2R); wheel(down,0,ty+.17,tz,.17,.1,tire,hubM,dk); rod(down,metal,[0,.05,tz+.3],[0,ty+.2,tz],.045,6); }
    const props=[propeller(b,0,0,4.85,1.8,3,{chord:.32,tip:null,spinR:.36,spinL:.6,spinCol:0xb81c1c})];
    b.traverse(o=>{ if(o.isMesh&&!o.material.transparent) o.castShadow=true; });
    return rig(g,b,{gy:GY,gz:GZ,th:12*D2R,down,up,props,fuse}); }

  // ================= Ju 87 B-2 Stuka (11,1 × 13,8 × 4,0 m) =================
  function makeJu87(){ const g=new THREE.Group(), b=new THREE.Group(); g.add(b);
    const FS=[{z:-6.0,w:.05,h:.1,y:.4,p:2},{z:-5.3,w:.18,h:.28,y:.34,p:2.3},{z:-3.8,w:.36,h:.5,y:.25,p:2.6},{z:-2.0,w:.5,h:.68,y:.16,p:2.8},{z:-.4,w:.55,h:.78,y:.12,p:2.9},
      {z:1.2,w:.56,h:.8,y:.1,p:2.9},{z:2.5,w:.55,h:.76,y:.06,p:2.8},{z:3.6,w:.5,h:.66,y:.02,p:2.6},{z:4.4,w:.42,h:.54,y:0,p:2.4},{z:4.75,w:.32,h:.42,y:0,p:2.2}];
    const fTop=z=>{ const P=prm(FS,z); return P.y+P.h; }, U=z=>(z+6)/10.75;
    const T=fusTex('ju87f',{under:'#8fa6b6',cols:['#3c4733','#2c3627'],camo:'splinter',split:.13,seed:71,
      paint:(x,W,H)=>{ x.fillStyle='#d8b020'; x.fillRect(U(-3.75)*W,0,.045*W,H); x.fillRect(U(4.0)*W,0,(1-U(4.0))*W,.3*H); x.fillRect(U(4.0)*W,.7*H,(1-U(4.0))*W,.3*H); } });
    const WT=wingTex('ju87w',{under:'#8fa6b6',cols:['#3c4733','#2c3627'],camo:'splinter',seed:73,cuts:[.33,.6],
      paint:(x,W,H)=>{ x.fillStyle='#d8b020'; x.fillRect(.9*W,.5*H,.1*W,.5*H); } }); const finM=L(0xffffff,{map:wingTex('ju87wfin',Object.assign({},{under:'#8fa6b6',cols:['#3c4733','#2c3627'],camo:'splinter',seed:73,cuts:[.33,.6],
      paint:(x,W,H)=>{ x.fillStyle='#d8b020'; x.fillRect(.9*W,.5*H,.1*W,.5*H); } },{both:1,paint:null}))});
    const skin=L(0xffffff,{map:T}), wingM=L(0xffffff,{map:WT}), dk=L(0x232524), blk=L(0x111211), metal=L(0x676b66), tire=L(0x1a1b1c), glass=glassM(), fr=L(0x2c3627), bomb=L(0x4a5044), yel=L(0xd8b020);
    const fuse=M(b,surf(FS,-6.0,4.75,80,-Math.PI/2,Math.PI*1.5,36,0,true),skin);
    // radiador grande bajo el Jumo 211 y el enfriador de aceite arriba, escapes
    const RS=[{z:2.4,w:.34,h:.04,y:-.62,p:3},{z:3.0,w:.42,h:.3,y:-.72,p:3.2},{z:3.9,w:.44,h:.34,y:-.68,p:3.2},{z:4.35,w:.42,h:.32,y:-.6,p:3}];
    M(b,surf(RS,2.4,4.35,16,-Math.PI/2,Math.PI*1.5,24,0,false),skin);
    { const P=prm(RS,4.35), sh=new THREE.Shape(); for(let i=0;i<=24;i++){ const [x,y]=sep(P,i/24*TAU,-.03); i?sh.lineTo(x,y-P.y):sh.moveTo(x,y-P.y); } M(b,new THREE.ShapeGeometry(sh),dk,0,P.y,4.33);
      for(let i=0;i<6;i++) M(b,new THREE.BoxGeometry(.78,.012,.03),L(0x3a3c3a),0,-.82+i*.08,4.3); }
    M(b,new THREE.BoxGeometry(.36,.16,.5),skin,0,fTop(4.0)+.04,4.0); M(b,new THREE.BoxGeometry(.3,.1,.03),dk,0,fTop(4.25)+.05,4.26);
    for(const sd of [1,-1]) for(let i=0;i<6;i++) M(b,new THREE.BoxGeometry(.1,.07,.15),blk,sd*.5,.12,3.0+i*.25,0,sd*.3,0);
    // invernadero largo de dos plazas con la MG 15
    const CS=[{z:-1.25,w:.18,h:.02},{z:-1.0,w:.38,h:.3},{z:-.4,w:.42,h:.4},{z:.6,w:.42,h:.44},{z:1.5,w:.4,h:.42},{z:2.0,w:.32,h:.3},{z:2.3,w:.2,h:.04}].map(s=>Object.assign(s,{y:fTop(s.z)-.03,p:2.6}));
    M(b,surf(FS,-1.2,2.25,14,Math.PI/2-.5,Math.PI/2+.5,8,.006),dk); pilot(b,fTop(1.15)+.3,1.15,0x5a4a32); pilot(b,fTop(-.4)+.26,-.4,0x5a4a32).rotation.y=Math.PI;
    canopy(b,CS,-1.25,2.3,fr,[-.95,-.55,-.15,.25,.65,1.05,1.45,1.85],glass);
    { const gg=new THREE.Group(); gg.position.set(0,fTop(-1.0)+.3,-1.05); b.add(gg); M(gg,cylZ(.025,.025,.9,6),blk,0,0,-.45); M(gg,cylZ(.09,.09,.08,12),dk,0,-.06,0); gg.rotation.x=-.2; }
    M(b,new THREE.BoxGeometry(.03,.5,.22),metal,0,fTop(-1.6)+.18,-1.6,-.25); rod(b,dk,[0,fTop(-1.6)+.4,-1.65],[0,1.9,-5.25],.008,3);
    // ala de gaviota invertida, flaps "ala doble" de Junkers, frenos de picada, MG 17
    const KX=2.75, SPAN=6.9, Wf=x=>{ const o=Math.max(0,x-KX), f=o/(SPAN-KX); return {le:1.2-o*.05,c:2.6-f*1.15,y:-.45-Math.min(x,KX)*Math.tan(12*D2R)+o*Math.tan(8*D2R),t:.15-f*.05}; };
    const xs=[0,.6,1.4,2.2,KX,3.6,4.6,5.6,6.4];
    for(const sd of [1,-1]){ M(b,wingHalf(sd,Wf,xs,[[.1,.85],[.2,.6],[.27,.25]]),wingM);
      const fl=[]; for(const x of [.6,1.6,KX,3.8,5.0,6.2]){ const w=Wf(x); fl.push({s:sd*x,le:w.le-w.c-.06,c:.5,o:w.y-.12,t:.06}); } M(b,panel(fl,false),wingM);   // flap de ala doble
      for(const x of [1.2,2.4,3.6,4.8,6.0]){ const w=Wf(x); M(b,new THREE.BoxGeometry(.03,.14,.24),dk,sd*x,w.y-.08,w.le-w.c+.02); }
      { const w=Wf(4.3), y=w.y-NACA(.25)*w.t*w.c; M(b,new THREE.BoxGeometry(1.5,.03,.14),blk,sd*4.3,y-.12,w.le-.55,0,0,sd*8*D2R);
        for(const x of [3.7,4.9]) M(b,new THREE.BoxGeometry(.03,.12,.05),dk,sd*x,y-.06,w.le-.55); }
      { const x=3.3, w=Wf(x); M(b,cylZ(.018,.018,.3,5),blk,sd*x,w.y,w.le+.12); }
      for(const x of [4.2,5.0]){ const w=Wf(x), y=w.y-NACA(.4)*w.t*w.c; M(b,new THREE.BoxGeometry(.06,.1,.5),dk,sd*x,y-.05,w.le-.8);
        M(b,lathe([[-.55,.04],[-.4,.1],[.2,.1],[.4,.04]],10),bomb,sd*x,y-.2,w.le-.8); for(let k=0;k<2;k++) M(b,new THREE.BoxGeometry(.01,.18,.15),bomb,sd*x,y-.2,w.le-1.32,0,0,k*Math.PI/2); }
      for(const u of [1,-1]){ const x=5.3, w=Wf(x), d=M(b,new THREE.PlaneGeometry(1.2,1.2),DEC(insignia('de')),sd*x,wingTop(Wf,x,.3,u),w.le-w.c*.45); d.rotation.order='ZYX'; d.rotation.set(u>0?-Math.PI/2:Math.PI/2,0,sd*8*D2R); }
      b.add(decalOn(FS,-2.95,-1.85,(sd>0?0:Math.PI)-.5,(sd>0?0:Math.PI)+.5,sd,insignia('de')));
      b.add(decalOn(FS,-1.75,-1.2,(sd>0?0:Math.PI)-.25,(sd>0?0:Math.PI)+.35,sd,textTex('A5','#111')));
      b.add(decalOn(FS,-4.55,-3.95,(sd>0?0:Math.PI)-.25,(sd>0?0:Math.PI)+.35,sd,textTex('BK','#111'))); }
    // cola arriostrada
    { const sw=x=>{ const f=Math.min(1,x/2.6); return {le:-4.45-.08*f,c:1.3*(1-.25*f*f),y:.5,t:.1}; }; for(const sd of [1,-1]){ M(b,wingHalf(sd,sw,[0,.8,1.6,2.35],[[.1,.6],[.16,.25]]),wingM);
      rod(b,dk,[sd*.3,.0,-4.9],[sd*1.3,.48,-4.95],.025,5); } }
    { const st=[]; for(const [y,le,c] of [[.3,-3.7,2.2],[.6,-4.15,1.72],[1.0,-4.35,1.48],[1.5,-4.55,1.25],[1.8,-4.75,.95],[1.95,-4.95,.6]]) st.push({s:y,le,c,o:0,t:.1}); M(b,panel(st,true),finM); }
    // bomba SC 500 en la horquilla
    M(b,lathe([[-1.0,.06],[-.8,.2],[.4,.24],[.75,.18],[.95,.06]],14),bomb,0,-1.18,.9); M(b,cylZ(.24,.24,.04,12),yel,0,-1.18,1.3);
    for(let k=0;k<4;k++){ const f=M(b,new THREE.BoxGeometry(.01,.26,.36),bomb,0,-1.18,-.1,0,0,k*Math.PI/2+Math.PI/4); f.geometry.translate(0,.16,0); }
    for(const sd of [1,-1]) rod(b,dk,[sd*.12,-.8,1.4],[sd*.12,-1.15,.9],.025,5);
    // tren fijo carenado en el codo del ala, con la sirena "trompeta de Jericó"
    const down=new THREE.Group(); b.add(down); const GY=-2.62, GZ=1.15, gm=L(0x35402e);
    for(const sd of [1,-1]){ const x=sd*KX, w=Wf(KX), yb=w.y-NACA(.3)*w.t*w.c;
      wheel(down,x,GY+.42,GZ,.42,.2,tire,metal,dk);
      M(down,lathe([[-.75,.04],[-.5,.22],[0,.3],[.45,.26],[.7,.06]],14),gm,x,GY+.5,GZ).scale.set(.62,1.25,1);                              // carenado de la rueda
      const lh=yb-(GY+.7); M(down,new THREE.CylinderGeometry(.16,.22,lh,14),gm,x,(yb+GY+.7)/2,GZ+.02).scale.set(.5,1,1.8);               // pata carenada
      if(sd>0){ M(down,cylZ(.11,.12,.3,10),L(0x3c3e38),x,yb-.35,GZ+.45); const sp=new THREE.Group(); sp.position.set(x,yb-.35,GZ+.62); down.add(sp);
        for(let k=0;k<3;k++) M(sp,new THREE.BoxGeometry(.05,.2,.015),dk,0,0,0,0,0,k/3*TAU).geometry.translate(0,.1,0); } }
    { const tz=-5.3, ty=GY+(GZ-tz)*Math.tan(12*D2R); wheel(down,0,ty+.16,tz,.16,.1,tire,metal,dk); rod(down,metal,[0,.08,tz+.3],[0,ty+.18,tz],.05,6); }
    const props=[propeller(b,0,0,4.85,1.7,3,{chord:.32,tip:null,spinR:.32,spinL:.5,spinCol:0xd8b020})];
    b.traverse(o=>{ if(o.isMesh&&!o.material.transparent) o.castShadow=true; });
    return rig(g,b,{gy:GY,gz:GZ,th:12*D2R,down,up:null,props,fuse}); }

  // ================= Northrop 8A-2 argentino (9,65 × 14,55 × 3,66 m; 30 llegados en 1938) =================
  function makeNorthrop(){ const g=new THREE.Group(), b=new THREE.Group(); g.add(b);
    const FS=[{z:-5.4,w:.05,h:.1,y:.36,p:2},{z:-4.7,w:.17,h:.28,y:.3,p:2.1},{z:-3.3,w:.34,h:.48,y:.2,p:2.2},{z:-1.8,w:.48,h:.64,y:.12,p:2.3},{z:-.3,w:.57,h:.72,y:.06,p:2.3},
      {z:1.2,w:.6,h:.74,y:.03,p:2.3},{z:2.5,w:.63,h:.72,y:0,p:2.2},{z:3.2,w:.68,h:.7,y:0,p:2},{z:3.85,w:.68,h:.68,y:0,p:2}];
    const fTop=z=>{ const P=prm(FS,z); return P.y+P.h; };
    const T=fusTex('n8af',{under:'#5d6046',cols:['#5d6046'],split:.02,seed:91}), WT=wingTex('n8aw',{under:'#5d6046',cols:['#5d6046'],seed:93,cuts:[.4,.7],
      paint:(x,W,H)=>{ x.fillStyle='rgba(20,20,16,.55)'; for(let u=10;u<.62*W;u+=9) for(const v of [.04,.07,.93,.96]) { x.beginPath(); x.arc(u,v*H,2.2,0,TAU); x.fill(); } } }); const finM=L(0xffffff,{map:wingTex('n8awfin',Object.assign({},{under:'#5d6046',cols:['#5d6046'],seed:93,cuts:[.4,.7],
      paint:(x,W,H)=>{ x.fillStyle='rgba(20,20,16,.55)'; for(let u=10;u<.62*W;u+=9) for(const v of [.04,.07,.93,.96]) { x.beginPath(); x.arc(u,v*H,2.2,0,TAU); x.fill(); } } },{both:1,paint:null}))});   // flaps perforados
    const skin=L(0xffffff,{map:T}), wingM=L(0xffffff,{map:WT}), dk=L(0x232422), blk=L(0x111211), metal=L(0x6a6c66), tire=L(0x1a1b1c), glass=glassM(), fr=L(0x484b36), bomb=L(0x4a4c3e);
    const fuse=M(b,surf(FS,-5.4,3.85,72,-Math.PI/2,Math.PI*1.5,36,0,true),skin);
    // capó NACA del Cyclone con los cilindros
    M(b,new THREE.TorusGeometry(.64,.06,8,28),skin,0,0,3.85); M(b,cylZ(.6,.6,.05,24),dk,0,0,3.75);
    for(let i=0;i<9;i++){ const a=i/9*TAU; M(b,cylZ(.085,.085,.26,8),metal,Math.cos(a)*.45,Math.sin(a)*.45,3.8); } M(b,new THREE.SphereGeometry(.26,12,8,0,TAU,0,Math.PI/2),metal,0,0,3.78,Math.PI/2);
    for(const sd of [1,-1]) M(b,cylZ(.06,.06,.5,8),blk,sd*.55,-.45,2.9);
    // invernadero largo y el puesto ventral escalonado
    const CS=[{z:-1.9,w:.14,h:.02},{z:-1.6,w:.36,h:.26},{z:-.8,w:.42,h:.36},{z:.6,w:.43,h:.4},{z:1.5,w:.4,h:.38},{z:1.95,w:.3,h:.22},{z:2.2,w:.18,h:.04}].map(s=>Object.assign(s,{y:fTop(s.z)-.03,p:2.4}));
    M(b,surf(FS,-1.85,2.15,14,Math.PI/2-.5,Math.PI/2+.5,8,.006),dk); pilot(b,fTop(1.0)+.28,1.0,0x5a4a32); pilot(b,fTop(-1.0)+.24,-1.0,0x5a4a32).rotation.y=Math.PI;
    canopy(b,CS,-1.9,2.2,fr,[-1.45,-.95,-.45,.05,.55,1.05,1.55,1.95],glass);
    { const gg=new THREE.Group(); gg.position.set(0,fTop(-1.6)+.28,-1.6); b.add(gg); M(gg,cylZ(.022,.022,.8,6),blk,0,0,-.4); gg.rotation.x=-.2; }
    M(b,new THREE.BoxGeometry(.5,.2,.7),dk,0,-.7,-2.15); M(b,cylZ(.02,.02,.5,5),blk,0,-.72,-2.55);                                       // puesto ventral
    M(b,new THREE.BoxGeometry(.03,.42,.2),metal,0,fTop(2.4)+.18,2.4,-.3);
    // ala de borde de ataque con flecha y fuga recta; 2 .30 por lado; bombas; tren fijo con "pantalones"
    const SPAN=7.27, Wf=x=>{ const f=x/SPAN; return {le:1.6-x*Math.tan(9*D2R),c:3.0-1.65*f,y:-.5+x*Math.tan(6*D2R),t:.16-f*.06}; };
    const xs=[0,.8,1.8,2.8,3.8,4.8,5.8,6.6];
    for(const sd of [1,-1]){ M(b,wingHalf(sd,Wf,xs,[[.12,.78],[.22,.48],[.28,.15]]),wingM);
      for(const x of [2.6,2.9]){ const w=Wf(x); M(b,cylZ(.016,.016,.3,5),blk,sd*x,w.y,w.le+.1); }
      for(const x of [3.4,4.0]){ const w=Wf(x), y=w.y-NACA(.4)*w.t*w.c; M(b,new THREE.BoxGeometry(.06,.1,.5),dk,sd*x,y-.05,w.le-.9);
        M(b,lathe([[-.55,.04],[-.4,.11],[.2,.11],[.4,.04]],10),bomb,sd*x,y-.2,w.le-.9); for(let k=0;k<2;k++) M(b,new THREE.BoxGeometry(.01,.2,.16),bomb,sd*x,y-.2,w.le-1.42,0,0,k*Math.PI/2); }
      for(const u of [1,-1]){ const x=5.2, w=Wf(x), d=M(b,new THREE.PlaneGeometry(1.2,1.2),DEC(insignia('ar')),sd*x,wingTop(Wf,x,.3,u),w.le-w.c*.45); d.rotation.order='ZYX'; d.rotation.set(u>0?-Math.PI/2:Math.PI/2,0,sd*6*D2R); }
      b.add(decalOn(FS,-3.4,-2.5,(sd>0?0:Math.PI)-.45,(sd>0?0:Math.PI)+.45,sd,insignia('ar'))); }
    // cola con el timón celeste y blanco
    { const sw=x=>{ const f=Math.min(1,x/2.3); return {le:-4.35-.15*f*f,c:1.32*(1-.4*f*f),y:.28,t:.1}; }; for(const sd of [1,-1]) M(b,wingHalf(sd,sw,[0,.7,1.4,1.9,2.15],[[.1,.55],[.16,.2]]),wingM); }
    { const st=[]; for(const [y,le,c] of [[.3,-3.6,1.9],[.6,-4.0,1.5],[1.0,-4.2,1.3],[1.35,-4.38,1.08],[1.6,-4.56,.8],[1.7,-4.75,.5]]) st.push({s:y,le,c,o:0,t:.1});
      M(b,panel(st,true),finM); for(const s of [1,-1]) M(b,new THREE.PlaneGeometry(.62,1.15),DEC(insignia('arRud')),s*.065,1.0,-5.0,0,s*Math.PI/2,0); }
    const down=new THREE.Group(); b.add(down); const GY=-2.05, GZ=1.35, gm=L(0x5d6046);
    for(const sd of [1,-1]){ const x=sd*1.85, w=Wf(1.85), yb=w.y-NACA(.3)*w.t*w.c;
      wheel(down,x,GY+.38,GZ,.38,.18,tire,metal,dk);
      M(down,lathe([[-.85,.04],[-.55,.24],[0,.32],[.5,.28],[.8,.06]],14),gm,x,GY+.45,GZ-.05).scale.set(.6,1.2,1);
      const lh=yb-(GY+.6); M(down,new THREE.CylinderGeometry(.24,.32,lh,14),gm,x,(yb+GY+.6)/2,GZ-.08).scale.set(.48,1,1.75); }          // "pantalón"
    { const tz=-4.9, ty=GY+(GZ-tz)*Math.tan(11*D2R); wheel(down,0,ty+.15,tz,.15,.09,tire,metal,dk); rod(down,metal,[0,.05,tz+.25],[0,ty+.17,tz],.045,6); }
    const props=[propeller(b,0,0,4.0,1.55,3,{chord:.26,tip:0xd8b020,spinR:.22,spinL:.4,spinCol:0x8a8c84})];
    b.traverse(o=>{ if(o.isMesh&&!o.material.transparent) o.castShadow=true; });
    return rig(g,b,{gy:GY,gz:GZ,th:11*D2R,down,up:null,props,fuse}); }

  const MK={makeP47,makeTyphoon,makeIl2,makeJu87,makeNorthrop};
  for(const [k,f] of Object.entries(MK)) window[k]=f;
  const SP=window.SUPPORT_PLANE; if(SP){ Object.assign(SP,{de:makeJu87,it:makeJu87,jp:makeJu87,ru:makeIl2,us:makeP47,fr:makeP47,cn:makeP47,uk:makeTyphoon,ar:makeNorthrop}); }
  window.AVIONES2_INFO=()=>Object.fromEntries(Object.entries(MK).map(([k,f])=>{ const g=f(); let n=0, tri=0; g.traverse(o=>{ if(o.isMesh){ n++; const G=o.geometry; tri+=(G.index?G.index.count:G.attributes.position.count)/3; } });
    const bb=new THREE.Box3().setFromObject(g), s=bb.getSize(new THREE.Vector3()); return [k,{mallas:n,triangulos:Math.round(tri),largo:+s.z.toFixed(2),env:+s.x.toFixed(2),alto:+s.y.toFixed(2)}]; }));
})();
