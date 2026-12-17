// A-10C Thunderbolt II rehecho (17/12/2026, pedido de Sebastián: "mejorame nuestro A-10, hacelo idéntico" con "A-10 Thunderbolt II - Free"
// de bohmerang en Sketchfab de referencia, solo para mirar; hecho por código con las medidas reales: 16,26 × 17,53 × 4,47 m).
// Reemplaza el makeA10 de aviones.js (se carga justo después, antes de precompilar.js, que lo reserva).
//  · Fuselaje por secciones de superelipse (casi cuadrado, trompa en punta con el GAU-8 de 7 caños abajo), burbuja con arcos,
//    piloto con casco, joroba detrás de la cabina, antenas.
//  · Ala recta baja: tramo central sin diedro con las góndolas del tren, tramos exteriores con 7° de diedro y puntas Hoerner caídas
//    con luces de navegación; perfil de ala de verdad (NACA de 4 cifras), flaps y alerones marcados en la textura.
//  · Dos TF34 en góndolas sobre pilones arriba atrás, con el labio de la toma, fan con palas que gira, cono y tobera.
//  · Estabilizador con las dos derivas en las puntas (código de cola "SP" y número), timones marcados.
//  · Pintura "Compass Ghost" gris claro con paneles y remaches en textura, boca de tiburón con ojos en la trompa (como la
//    referencia), estrellas de baja visibilidad en el fuselaje, ala izquierda arriba y derecha abajo.
//  · Cargas: LAU-105 con 2 AIM-9 (izquierda), pod ALQ-131 (derecha), Maverick en LAU-117 y GBU-12 de cada lado, pilones vacíos.
//  · Tren: abajo (puntal, ruedas) cuando está a menos de 15 m del suelo (aeródromo, plataforma), arriba en vuelo con las ruedas
//    asomando de las góndolas como el avión real. `userData.setGear(true|false)` lo fuerza.
// x+ = izquierda del piloto, z+ = trompa (igual que el modelo anterior; a10Strike lo escala ×1,5).
(function(){
  if(typeof THREE==='undefined') return;
  const TAU=Math.PI*2, D2R=Math.PI/180;
  const L=(c,o={})=>new THREE.MeshLambertMaterial(Object.assign({color:c,fog:false},o));
  const cv=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return [c,c.getContext('2d')]; };
  const tex=c=>{ const t=new THREE.CanvasTexture(c); t.anisotropy=4; return t; };
  const M=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{ const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.rotation.set(rx,ry,rz); g.add(o); return o; };
  const cylZ=(r0,r1,l,s=12)=>{ const g=new THREE.CylinderGeometry(r0,r1,l,s); g.rotateX(Math.PI/2); return g; };
  // cuerpo torneado a lo largo de z: [[z, radio]] de cola a trompa
  const lathe=(prof,seg=14)=>{ const g=new THREE.LatheGeometry(prof.map(([z,r])=>new THREE.Vector2(Math.max(r,.001),z)),seg); g.rotateX(Math.PI/2); return g; };

  // ---------- superficies por secciones ----------
  // sección = {z, w (medio ancho), h (medio alto), y (centro), p (exponente: 2 = elipse, más = más cuadrado), x (centro, opcional)}
  function prm(S,z){ let i=0; while(i<S.length-2&&z>S[i+1].z) i++; const a=S[Math.max(0,i-1)], b=S[i], c=S[i+1], d=S[Math.min(S.length-1,i+2)];
    const t=Math.min(1,Math.max(0,(z-b.z)/((c.z-b.z)||1))), t2=t*t, t3=t2*t;
    const cr=k=>{ const p0=a[k]??0, p1=b[k]??0, p2=c[k]??0, p3=d[k]??0; return .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3); };
    return {w:Math.max(cr('w'),.002),h:Math.max(cr('h'),.002),y:cr('y'),p:cr('p')||2,x:cr('x')}; }
  function sep(P,a,off=0){ const c=Math.cos(a), s=Math.sin(a), e=2/P.p; return [P.x+(P.w+off)*Math.sign(c)*Math.pow(Math.abs(c),e), P.y+(P.h+off)*Math.sign(s)*Math.pow(Math.abs(s),e)]; }
  // malla: z de z0 a z1 (nz pasos), ángulo de a0 a a1 (na pasos); triángulos hacia afuera; uv = (a lo largo, alrededor)
  function surf(S,z0,z1,nz,a0,a1,na,off=0,caps=false){
    const pos=[], uv=[], idx=[];
    for(let j=0;j<=nz;j++){ const z=z0+(z1-z0)*j/nz, P=prm(S,z);
      for(let i=0;i<=na;i++){ const a=a0+(a1-a0)*i/na, [x,y]=sep(P,a,off); pos.push(x,y,z); uv.push(j/nz,i/na); } }
    const R=na+1; for(let j=0;j<nz;j++) for(let i=0;i<na;i++){ const A=j*R+i, B=A+1, C=A+R, Dd=C+1; idx.push(A,B,C, B,Dd,C); }
    if(caps) for(const [j,s] of [[0,-1],[nz,1]]){ const z=z0+(z1-z0)*j/nz, P=prm(S,z), c=pos.length/3; pos.push(P.x,P.y,z); uv.push(j/nz,.5);
      for(let i=0;i<na;i++){ const A=j*R+i; if(s>0) idx.push(c,A,A+1); else idx.push(c,A+1,A); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx); g.computeVertexNormals(); return g; }
  // calca sobre la superficie: uv = (0..1 a lo largo de la imagen, 0..1 de abajo arriba) según el lado (sd = +1 izquierda, -1 derecha)
  function decalOn(S,z0,z1,a0,a1,sd,map,off=.012){ const g=surf(S,z0,z1,14,a0,a1,10,off), U=g.attributes.uv;
    for(let i=0;i<U.count;i++){ const u=U.getX(i), v=U.getY(i); U.setXY(i, sd>0?1-u:u, sd>0?v:1-v); }
    return new THREE.Mesh(g,L(0xffffff,{map,transparent:true,alphaTest:.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})); }

  // ---------- paneles con perfil de ala (ala, estabilizador, derivas) ----------
  // estación = {s (posición a lo largo de la envergadura), le (z del borde de ataque), c (cuerda), o (corrimiento normal: y en alas, x en derivas), t (espesor relativo)}
  const NACA=x=>5*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x*x*x-.1036*x*x*x*x);
  function panel(st,vert){ const N=10, prof=[]; for(let i=0;i<=N;i++) prof.push([1-(1-Math.cos(Math.PI*i/N))/2, 1]); for(let i=1;i<=N;i++) prof.push([(1-Math.cos(Math.PI*i/N))/2,-1]);
    const pos=[], uv=[], idx=[], R=prof.length;
    st.forEach((S,j)=>{ for(const [xc,sg] of prof){ const z=S.le-xc*S.c, n=S.o+sg*NACA(xc)*S.t*S.c; if(vert) pos.push(n,S.s,z); else pos.push(S.s,n,z); uv.push(j/(st.length-1),xc); } });
    for(let j=0;j<st.length-1;j++) for(let i=0;i<R-1;i++){ const A=j*R+i, B=A+1, C=A+R, Dd=C+1; idx.push(A,B,C, B,Dd,C); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
    // que el primer triángulo de la cara de arriba (o de afuera) mire hacia afuera; si no, se dan vuelta todos
    const p=g.attributes.position, v=k=>new THREE.Vector3(p.getX(k),p.getY(k),p.getZ(k)), a=v(idx[6]), b=v(idx[7]), c=v(idx[8]);
    const nrm=new THREE.Vector3().crossVectors(b.clone().sub(a),c.clone().sub(a)), out=vert?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);
    if(nrm.dot(out)<0){ const I=g.index.array; for(let k=0;k<I.length;k+=3){ const t=I[k+1]; I[k+1]=I[k+2]; I[k+2]=t; } }
    g.computeVertexNormals(); return g; }

  // ---------- texturas ----------
  let TX=null;
  function textures(){ if(TX) return TX;
    const rnd=(()=>{ let s=954; return ()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296; })();
    const grime=(x,w,h,n,a)=>{ for(let i=0;i<n;i++){ x.fillStyle=`rgba(${rnd()<.5?40:255},${rnd()<.5?45:255},${rnd()<.5?50:255},${a*rnd()})`; x.fillRect(rnd()*w,rnd()*h,2+rnd()*30,1+rnd()*6); } };
    // fuselaje: u (x de la imagen) = a lo largo (0 cola → 1 trompa), v = alrededor (0 abajo → .5 arriba → 1 abajo)
    let [c,x]=cv(1024,256); x.fillStyle='#e6e9eb'; x.fillRect(0,0,1024,256); grime(x,1024,256,900,.05);
    x.strokeStyle='rgba(60,66,72,.55)'; x.lineWidth=1.2;
    for(const u of [.08,.16,.23,.3,.37,.44,.5,.555,.61,.67,.72,.78,.83,.875,.92,.96]){ x.beginPath(); x.moveTo(u*1024,0); x.lineTo(u*1024,256); x.stroke(); }
    for(const v of [.18,.32,.42,.58,.68,.82]){ x.beginPath(); x.moveTo(0,v*256); x.lineTo(1024,v*256); x.stroke(); }
    for(let i=0;i<40;i++){ const u=rnd()*.9+.05, v=rnd(), w=8+rnd()*26, h=6+rnd()*16; x.strokeRect(u*1024,v*256,w,h); }          // tapas de acceso
    x.fillStyle='rgba(70,76,82,.35)'; for(let u=10;u<1024;u+=21) for(const v of [.18,.32,.42,.58,.68,.82]) for(let k=-1;k<=1;k+=2) x.fillRect(u,v*256+k*3,1.5,1.5);   // remaches
    x.fillStyle='rgba(40,44,48,.55)'; for(let i=0;i<14;i++){ const u=.4+rnd()*.5, v=.58+rnd()*.3; x.fillRect(u*1024,v*256,3+rnd()*6,1.5); }          // rótulos chicos
    x.fillStyle='#4a5055'; x.fillRect(.905*1024,.465*256,34,14);                                                                     // receptáculo de reabastecimiento
    x.fillStyle='rgba(40,44,48,.14)'; x.fillRect(.2*1024,0,90,256);                                                                // hollín de los motores
    const fus=tex(c);
    // alas y planos: u = envergadura, v = cuerda (0 borde de ataque → 1 borde de fuga)
    [c,x]=cv(512,256); x.fillStyle='#e6e9eb'; x.fillRect(0,0,512,256); grime(x,512,256,500,.05);
    x.strokeStyle='rgba(60,66,72,.6)'; x.lineWidth=1.4;
    for(const v of [.14,.3,.72]){ x.beginPath(); x.moveTo(0,v*256); x.lineTo(512,v*256); x.stroke(); }
    for(let u=0;u<512;u+=64){ x.beginPath(); x.moveTo(u,0); x.lineTo(u,256); x.stroke(); }
    x.lineWidth=2; x.strokeStyle='rgba(50,55,60,.7)'; x.beginPath(); x.moveTo(0,.74*256); x.lineTo(512,.74*256); x.stroke();      // bisagra de flaps/alerones/timones
    for(const u of [.33,.66]){ x.beginPath(); x.moveTo(u*512,.74*256); x.lineTo(u*512,256); x.stroke(); }
    x.fillStyle='rgba(55,60,66,.3)'; x.fillRect(0,0,512,.05*256);                                                                    // borde de ataque gastado
    const wingT=tex(c);
    // estrella de baja visibilidad (contorno oscuro)
    [c,x]=cv(256,128); { const cx=128, cy=64, R=44; x.fillStyle='#3d4348';
      x.save(); x.beginPath(); x.rect(cx-R*2,cy-R*.36,R*4,R*.72); x.arc(cx,cy,R,0,TAU); x.fill('nonzero'); x.restore();
      x.globalCompositeOperation='destination-out'; x.beginPath(); x.rect(cx-R*2+5,cy-R*.36+5,R*4-10,R*.72-10); x.arc(cx,cy,R-5,0,TAU); x.fill('nonzero');
      x.globalCompositeOperation='source-over'; x.fillStyle='#3d4348'; x.beginPath();
      for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?R*.36:R*.88; x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r); } x.closePath(); x.fill();
      x.globalCompositeOperation='destination-out'; x.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?R*.36-4:R*.88-6; x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r); } x.closePath(); x.fill(); }
    const star=tex(c);
    // boca de tiburón y ojo (la trompa a la izquierda de la imagen)
    [c,x]=cv(512,256); {
      const mouth=()=>{ x.beginPath(); x.moveTo(10,150); x.quadraticCurveTo(170,92,470,118); x.quadraticCurveTo(300,140,470,170); x.quadraticCurveTo(200,230,10,168); x.closePath(); };
      x.fillStyle='#b8202a'; mouth(); x.fill();
      x.fillStyle='#f4f4f0'; for(let i=0;i<11;i++){ const u=30+i*40; x.beginPath(); x.moveTo(u,128-i*.6+i*i*.02); x.lineTo(u+20,128-i*.6); x.lineTo(u+12,150); x.fill();
        x.beginPath(); x.moveTo(u+4,170+i*.4); x.lineTo(u+26,168+i*.3); x.lineTo(u+16,148); x.fill(); }
      x.lineWidth=7; x.strokeStyle='#15171a'; mouth(); x.stroke();
      x.fillStyle='#f4f4f0'; x.beginPath(); x.ellipse(250,62,46,22,-.12,0,TAU); x.fill(); x.lineWidth=6; x.stroke();
      x.fillStyle='#15171a'; x.beginPath(); x.ellipse(232,64,18,19,0,0,TAU); x.fill();
      x.beginPath(); x.moveTo(196,40); x.quadraticCurveTo(250,22,300,46); x.lineTo(300,36); x.quadraticCurveTo(250,10,190,32); x.fill(); }
    const shark=tex(c);
    // código de cola
    [c,x]=cv(256,256); { x.fillStyle='#3d4348'; x.font='bold 120px "Arial Black",Arial,sans-serif'; x.textAlign='center'; x.fillText('SP',128,118);
      x.font='bold 34px Arial,sans-serif'; x.fillText('AF 81',128,168); x.font='bold 60px Arial,sans-serif'; x.fillText('954',128,226);
      x.fillRect(40,8,176,4); }
    const code=tex(c);
    // "U.S. AIR FORCE" chico
    [c,x]=cv(256,32); x.fillStyle='#3d4348'; x.font='bold 22px Arial,sans-serif'; x.textAlign='center'; x.fillText('U.S. AIR FORCE',128,24); const usaf=tex(c);
    return TX={fus,wingT,star,shark,code,usaf}; }

  // ---------- medidas ----------
  // fuselaje (sección casi cuadrada; la joroba detrás de la cabina sube el centro)
  const FS=[
    {z:-8.0,w:.05,h:.08,y:.3,p:2},  {z:-7.4,w:.15,h:.22,y:.29,p:2.3}, {z:-6.3,w:.27,h:.34,y:.25,p:2.5}, {z:-5,w:.39,h:.45,y:.19,p:2.7},
    {z:-3.5,w:.5,h:.56,y:.12,p:2.9}, {z:-2,w:.62,h:.65,y:.06,p:3.1}, {z:-.5,w:.71,h:.76,y:.04,p:3.2}, {z:1,w:.76,h:.84,y:.06,p:3.3},
    {z:2.5,w:.78,h:.92,y:.12,p:3.3}, {z:3.6,w:.79,h:.92,y:.1,p:3.3}, {z:4.6,w:.79,h:.86,y:.05,p:3.3}, {z:5.6,w:.77,h:.8,y:.0,p:3.1},
    {z:6.4,w:.7,h:.7,y:-.04,p:2.9}, {z:7.1,w:.57,h:.56,y:-.09,p:2.7}, {z:7.65,w:.39,h:.37,y:-.13,p:2.5}, {z:8.0,w:.19,h:.18,y:-.15,p:2.3}, {z:8.15,w:.03,h:.03,y:-.16,p:2}];
  const fTop=z=>{ const P=prm(FS,z); return P.y+P.h; };
  // burbuja de la cabina (media superelipse sobre el lomo)
  const CS=[{z:3.5,w:.22,h:.02},{z:3.8,w:.42,h:.28},{z:4.3,w:.53,h:.56},{z:4.9,w:.57,h:.7},{z:5.6,w:.56,h:.66},{z:6.1,w:.5,h:.48},{z:6.5,w:.38,h:.22},{z:6.75,w:.2,h:.02}]
    .map(s=>Object.assign(s,{y:fTop(s.z)-.05,p:2.15}));
  const WY=-.5, WLE=1.75;                                                                   // ala: altura de la raíz y borde de ataque
  const DIH=7*D2R, XC=3.55, XT=8.55;                                                       // diedro del tramo exterior, fin del tramo central, punta
  const wingAt=x=>{ const ax=Math.abs(x); if(ax<=XC) return {y:WY,c:3.05,le:WLE,t:.17};
    const f=(ax-XC)/(XT-XC); return {y:WY+(ax-XC)*Math.tan(DIH),c:3.05-f*1.15,le:WLE-f*.12,t:.17-f*.04}; };
  const underW=(x,xc=.42)=>{ const W=wingAt(x); return W.y-NACA(xc)*W.t*W.c; };            // panza del ala en esa cuerda

  // ---------- armado ----------
  function build(){ const T=textures(), g=new THREE.Group();
    const skin=L(0xb2b9be,{map:T.fus}), wingM=L(0xb2b9be,{map:T.wingT}), grey=L(0x9aa1a6), dark=L(0x2b2f33), black=L(0x121416), metal=L(0x6c7277),
      glass=new THREE.MeshStandardMaterial({color:0x6f8796,roughness:.06,metalness:.55,transparent:true,opacity:.5,fog:false,depthWrite:false}),
      frame=L(0x8c9398), tire=L(0x1a1c1e), white=L(0xe8eae6), olive=L(0x5d6348), yel=L(0xc9a227), navR=L(0xff2a2a,{emissive:0x661010}), navG=L(0x2aff4a,{emissive:0x106620});
    // fuselaje
    const fuse=M(g,surf(FS,-8.0,8.15,90,-Math.PI/2,Math.PI*1.5,36,0,true),skin); fuse.userData.a10Body=1;
    // cabina: hueco oscuro, panel, asiento, piloto, burbuja y arcos
    M(g,surf(FS,3.75,6.55,12,Math.PI/2-.62,Math.PI/2+.62,10,.008),dark);
    M(g,new THREE.BoxGeometry(.62,.16,.3),dark,0,fTop(6.2)+.06,6.2);                           // visera del tablero
    M(g,new THREE.BoxGeometry(.44,.5,.16),dark,0,fTop(4.3)+.16,4.25);                           // respaldo del ACES II
    const head=new THREE.Group(); head.position.set(0,fTop(4.6)+.42,4.62); g.add(head);
    M(head,new THREE.SphereGeometry(.15,12,10),L(0x3b4046)); M(head,new THREE.SphereGeometry(.11,10,8,0,TAU,0,Math.PI/2),L(0x1c2024),0,-.02,.09,Math.PI/2).scale.set(1,1,.5);   // casco y visor
    M(head,new THREE.BoxGeometry(.36,.18,.24),L(0x4b5238),0,-.25,-.02);                         // hombros
    M(g,surf(CS,3.55,6.75,22,0,Math.PI,18,0),glass).renderOrder=3;
    for(const z of [6.32,4.15]){ const P=prm(CS,z), pts=[]; for(let i=0;i<=16;i++){ const [x,y]=sep(P,i/16*Math.PI,.012); pts.push(new THREE.Vector3(x,y,z)); }
      M(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,.03,5),frame); }
    for(const sd of [-1,1]){ const pts=[]; for(let z=3.6;z<=6.7;z+=.25){ const P=prm(CS,z), [x,y]=sep(P,sd>0?0:Math.PI,.01); pts.push(new THREE.Vector3(x,y,z)); }   // rieles de la burbuja
      M(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,.03,5),frame); }
    { const pts=[]; for(let z=6.32;z<=6.75;z+=.07){ const P=prm(CS,z); pts.push(new THREE.Vector3(0,P.y+P.h+.01,z)); } M(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),6,.025,5),frame); }
    // antenas y luces del lomo
    M(g,new THREE.BoxGeometry(.03,.32,.24),grey,0,fTop(2.2)+.14,2.2,-.25); M(g,new THREE.BoxGeometry(.03,.22,.2),grey,0,fTop(-.6)+.1,-.6,-.25);
    M(g,new THREE.BoxGeometry(.03,.2,.2),grey,0,-.78,1.0,.25); M(g,new THREE.SphereGeometry(.06,8,6),navR,0,fTop(-4.6)+.02,-4.6);
    // calcas del fuselaje
    for(const sd of [1,-1]){ const a=sd>0?0:Math.PI;
      g.add(decalOn(FS,5.75,8.06,a-1.15,a+.42,sd,T.shark,.01));                                       // boca de tiburón
      g.add(decalOn(FS,1.0,2.6,a-.35,a+.45,sd,T.star));                                               // estrella
      g.add(decalOn(FS,-1.2,.8,a+.38,a+.55,sd,T.usaf)); }
    // GAU-8: 7 caños con el soporte y la abrazadera, corrido a la izquierda
    { const gg=new THREE.Group(); gg.position.set(.06,-.4,7.95); g.add(gg); M(gg,cylZ(.13,.15,.5,14),dark,0,0,-.05);
      for(let i=0;i<7;i++){ const a=i/7*TAU; M(gg,cylZ(.026,.026,.6,6),black,Math.cos(a)*.08,Math.sin(a)*.08,.32); }
      M(gg,cylZ(.12,.12,.05,14),dark,0,0,.5); M(gg,cylZ(.055,.055,.2,8),black,0,0,.32); }
    // ala: tramo central y exteriores con la punta caída
    for(const sd of [1,-1]){ const st=[]; for(const x of [0,1.2,2.4,XC,4.6,5.6,6.6,7.6,8.25]){ const W=wingAt(x); st.push({s:sd*x,le:W.le,c:W.c,o:W.y,t:W.t}); }
      st.push({s:sd*8.48,le:WLE-.12,c:1.78,o:wingAt(8.4).y-.07,t:.1}, {s:sd*8.6,le:WLE-.18,c:1.55,o:wingAt(8.4).y-.2,t:.05}, {s:sd*8.64,le:WLE-.3,c:1.25,o:wingAt(8.4).y-.28,t:.015});
      const wm=M(g,panel(st,false),wingM);
      M(g,new THREE.SphereGeometry(.07,8,6),sd>0?navR:navG,sd*8.6,wingAt(8.4).y-.22,WLE-.3);
      M(g,new THREE.SphereGeometry(.05,8,6),white,sd*8.6,wingAt(8.4).y-.22,WLE-1.55);
      // góndolas del tren (abajo del ala, entre el tramo central y el exterior)
      const px=sd*2.45; M(g,lathe([[-1.55,.06],[-1.1,.25],[-.2,.34],[1.1,.36],[2.0,.3],[2.45,.14],[2.55,.02]],16),skin,px,WY-.42,0).scale.set(.95,1.2,1);
      M(g,new THREE.BoxGeometry(.06,.4,3.2),skin,px,WY-.18,.5);
      // estrella del ala: izquierda arriba, derecha abajo
      const W=wingAt(6.1), up=sd>0, sy=W.y+(up?1:-1)*(NACA(.45)*W.t*W.c+.012);
      const s=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.1),L(0xffffff,{map:T.star,transparent:true,alphaTest:.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));
      s.position.set(sd*6.1,sy,W.le-W.c*.45); s.rotation.order='ZYX'; s.rotation.set(up?-Math.PI/2:Math.PI/2,0,sd*DIH); g.add(s); }
    // motores TF34 sobre pilones
    const fans=[];
    for(const sd of [1,-1]){ const nx=sd*1.46, ny=1.02, eg=new THREE.Group(); eg.position.set(nx,ny,0); g.add(eg);
      M(eg,lathe([[-5.35,.4],[-5.1,.44],[-4.4,.55],[-3.6,.64],[-2.3,.665],[-1.85,.64],[-1.62,.6],[-1.55,.56],[-1.6,.52],[-1.8,.5]],24),skin);
      M(eg,cylZ(.5,.5,.06,24),black,0,0,-1.9); const fan=new THREE.Group(); fan.position.z=-1.86; eg.add(fan); fans.push(fan);
      M(fan,new THREE.ConeGeometry(.17,.3,14).rotateX(Math.PI/2),metal,0,0,.12);
      for(let i=0;i<18;i++){ const b=M(fan,new THREE.BoxGeometry(.075,.34,.015),metal,0,0,0,0,0,i/18*TAU); b.geometry.translate(0,.3,0); b.rotation.y=.45; b.rotation.order='ZYX'; }
      M(eg,lathe([[-5.38,.34],[-5.32,.38]],20),dark); M(eg,cylZ(.36,.36,.06,18),black,0,0,-5.28); M(eg,new THREE.ConeGeometry(.17,.55,14).rotateX(-Math.PI/2),dark,0,0,-5.35);
      M(eg,cylZ(.668,.668,.05,24),dark,0,0,-3.0);                                                // junta de la góndola
      // pilón entre la góndola y el fuselaje
      const pl=M(g,new THREE.BoxGeometry(.12,.62,2.5),skin,sd*.98,.62,-3.35,0,0,sd*.62); pl.userData.pylon=1; }
    g.userData.fans=fans;
    // estabilizador y derivas
    { const st=[]; for(const x of [-2.95,0,2.95]) st.push({s:x,le:-5.95,c:1.75,o:.36,t:.1}); M(g,panel(st,false),wingM); }
    for(const sd of [1,-1]){ const fx=sd*2.95, st=[];
      for(const [y,le,c] of [[-.72,-5.82,1.55],[-.5,-5.78,1.82],[.36,-5.74,2.05],[1.4,-5.86,1.95],[2.05,-5.96,1.8],[2.3,-6.06,1.6],[2.38,-6.2,1.3]]) st.push({s:y,le,c,o:fx,t:.09});
      M(g,panel(st,true),wingM);
      for(const s of [1,-1]){ const d=new THREE.Mesh(new THREE.PlaneGeometry(1.05,1.05),L(0xffffff,{map:T.code,transparent:true,alphaTest:.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));
        d.position.set(fx+s*.105,1.35,-6.55); d.rotation.y=s*Math.PI/2; g.add(d); }
      M(g,new THREE.SphereGeometry(.05,6,5),white,fx,2.3,-7.6); }
    // cargas bajo las alas: pilones en el tramo exterior
    const pylon=(x,z=WLE-1.35,len=1.5)=>{ const y=underW(x); M(g,new THREE.BoxGeometry(.09,.24,len),grey,x,y-.1,z,0,0,Math.sign(x)*DIH); return y-.22; };
    const aim9=(gg,x,y,z)=>{ M(gg,lathe([[-1.45,.06],[-1.3,.064],[1.2,.064],[1.35,.04],[1.42,.01]],10),white,x,y,z);
      for(const a of [0,1,2,3]){ const f=M(gg,new THREE.BoxGeometry(.01,.17,.22),white,x,y,z-1.22,0,0,a*Math.PI/2+Math.PI/4); f.geometry.translate(0,.1,0);
        const k=M(gg,new THREE.BoxGeometry(.01,.12,.18),white,x,y,z+.8,0,0,a*Math.PI/2+Math.PI/4); k.geometry.translate(0,.08,0); }
      M(gg,cylZ(.065,.065,.06,10),yel,x,y,z+.55); M(gg,new THREE.SphereGeometry(.035,8,6),dark,x,y,z+1.42); };
    for(const sd of [1,-1]){
      for(const x of [4.0,5.05,6.1,7.15]){ const y=pylon(sd*x);
        if(x===7.15&&sd>0){ M(g,new THREE.BoxGeometry(.38,.1,1.8),grey,sd*x,y-.03,WLE-1.3); aim9(g,sd*x+.26,y-.12,WLE-1.2); aim9(g,sd*x-.26,y-.12,WLE-1.2); }   // LAU-105 con 2 AIM-9
        else if(x===7.15){ M(g,lathe([[-1.6,.05],[-1.4,.16],[1.2,.17],[1.6,.06]],12),L(0x8a9196),sd*x,y-.2,WLE-1.3).scale.y=1.5; }                     // ALQ-131
        else if(x===5.05){ M(g,new THREE.BoxGeometry(.2,.1,1.9),grey,sd*x,y-.03,WLE-1.3); M(g,lathe([[-1.3,.07],[-1.2,.15],[1.0,.15],[1.2,.12],[1.27,.05]],12),olive,sd*x,y-.25,WLE-1.15);   // Maverick
          for(const a of [0,1,2,3]){ const f=M(g,new THREE.BoxGeometry(.01,.24,.5),olive,sd*x,y-.25,WLE-2.1,0,0,a*Math.PI/2+Math.PI/4); f.geometry.translate(0,.16,0); }
          M(g,new THREE.SphereGeometry(.13,10,8,0,TAU,0,Math.PI/2),L(0x2a3c48),sd*x,y-.25,WLE+.04,Math.PI/2); }
        else if(x===4.0){ M(g,lathe([[-1.45,.05],[-1.0,.14],[.6,.17],[1.0,.13],[1.3,.04]],12),olive,sd*x,y-.2,WLE-1.25); M(g,cylZ(.13,.13,.04,12),yel,sd*x,y-.2,WLE-.9);   // GBU-12
          M(g,cylZ(.05,.08,.4,8),olive,sd*x,y-.2,WLE-.05); for(const a of [0,1,2,3]){ const f=M(g,new THREE.BoxGeometry(.01,.2,.42),olive,sd*x,y-.2,WLE-2.4,0,0,a*Math.PI/2+Math.PI/4); f.geometry.translate(0,.14,0); } } }
      const y0=underW(sd*1.7); M(g,new THREE.BoxGeometry(.09,.18,1.3),grey,sd*1.7,y0-.07,WLE-1.3); }   // pilones del tramo central, vacíos
    M(g,new THREE.BoxGeometry(.1,.16,1.4),grey,0,-.78,.4);
    // tren de aterrizaje: abajo (en tierra) o guardado (en vuelo, con las ruedas asomando como el A-10 real)
    const down=new THREE.Group(), up=new THREE.Group(); g.add(down,up); const GY=-2.15;
    const wheel=(gp,x,y,z,r,w)=>{ M(gp,new THREE.CylinderGeometry(r,r,w,18).rotateZ(Math.PI/2),tire,x,y,z); M(gp,new THREE.CylinderGeometry(r*.6,r*.6,w+.02,14).rotateZ(Math.PI/2),grey,x,y,z);
      M(gp,new THREE.CylinderGeometry(r*.22,r*.22,w+.04,8).rotateZ(Math.PI/2),dark,x,y,z); };
    for(const sd of [1,-1]){ const px=sd*2.45, wz=.55;
      wheel(down,px,GY+.46,wz,.46,.3); M(down,new THREE.CylinderGeometry(.07,.08,1.15,8),metal,px-sd*.18,GY+1.05,wz-.05,.18); M(down,new THREE.CylinderGeometry(.04,.04,1.0,6),grey,px-sd*.18,GY+1.0,wz+.45,-.5);
      M(down,new THREE.BoxGeometry(.025,.4,1.2),grey,px+sd*.3,WY-.9,.3);                         // compuerta
      wheel(up,px-sd*.05,WY-.75,1.25,.46,.28); }
    { const nx=-.32, nz=5.45; wheel(down,nx,GY+.33,nz,.33,.22); M(down,new THREE.CylinderGeometry(.065,.07,1.35,8),metal,nx,GY+1.05,nz+.08,-.08);
      M(down,new THREE.CylinderGeometry(.03,.03,.9,6),grey,nx,GY+.95,nz-.4,.5); M(down,new THREE.BoxGeometry(.025,.32,.9),grey,nx-.2,-.98,nz+.1);
      M(down,new THREE.BoxGeometry(.025,.32,.9),grey,nx+.2,-.98,nz+.1); }
    up.visible=false;
    const setGear=v=>{ down.visible=!!v; up.visible=!v; g.userData.gearDown=!!v; }; g.userData.setGear=setGear; setGear(true);
    // en vuelo el tren se guarda solo (a más de 15 m del suelo); el fan gira
    const wp=new THREE.Vector3(); let last=0;
    fuse.onBeforeRender=()=>{ const now=performance.now(), dt=Math.min(.1,(now-last)/1000); last=now;
      for(const f of fans) f.rotation.z+=dt*(g.userData.gearDown?9:26);
      if(g.userData.gearLock||typeof heightAt!=='function') return; g.getWorldPosition(wp); let gh=0; try{ gh=window.planeGround?window.planeGround(wp.x,wp.z):(heightAt(wp.x,wp.z)||0); }catch(e){}
      const dn=wp.y-gh<15; if(dn!==g.userData.gearDown) setGear(dn); };
    g.traverse(o=>{ if(o.isMesh&&!o.material.transparent) o.castShadow=true; });
    g.userData.a10=1; return g; }

  window.makeA10=build;
  window.AVK={prm,sep,surf,decalOn,NACA,lathe,cylZ,L};                                   // ayudas para aviones2.js
  window.A10_INFO=()=>{ const g=build(); let n=0, tri=0; g.traverse(o=>{ if(o.isMesh){ n++; const G=o.geometry; tri+=(G.index?G.index.count:G.attributes.position.count)/3; } }); return {mallas:n,triangulos:Math.round(tri)}; };
})();
