/* navidad.js — adornos de Navidad en el garaje (11/12/2026, pedido de Sebastián: "solo para el hangar, no para los mapas; en esta
   época festiva regalar adornos navideños o que se desbloqueen con desafíos"; referencia de Sketchfab "Stylized Christmas Pack" de
   WillowBoxArt, copiado por código pieza por pieza: árbol con estrella, bolas rojas y doradas, moños, guirnalda de cuentas y luces,
   base de nieve; Papá Noel saludando; duende; hombre de jengibre; reno (con la nariz oscura); trineo rojo con asiento verde capitoné y
   patines dorados; muñeco de nieve con galera, bufanda y brazos de ramitas; bolsa de regalos; regalos y bolsitas; trencito con vías;
   bastones de caramelo; guirnalda de luces).
   - Temporada: del 1/12 al 6/1 (`?navidad=1` la fuerza). Fuera de temporada no se ve nada; lo ganado queda para las próximas fiestas.
   - Regalo: árbol, luces del galpón y regalos. El resto con desafíos que se suman batalla a batalla desde que empieza la temporada
     (`progressDaily` envuelto: victorias, tanques destruidos, puntos capturados, soldados abatidos, batallas jugadas).
   - Garaje: botón "🎄 Navidad" (con un punto si hay algo nuevo) → ventana con cada adorno (miniatura, cómo se gana, avance, mostrar u
     ocultar). La primera vez en la temporada se abre sola. Resumen de la batalla: tarjeta con lo que se desbloqueó.
   - En la escena del garaje (`baseScene` envuelto): el árbol detrás del tanque con el trencito dando vueltas, Papá Noel saludando y la
     bolsa a su lado, el muñeco, el hombre de jengibre y el duende en fila, el trineo con el reno a la izquierda, fuera del camino, bastones en las
     esquinas de la explanada y la guirnalda en la boca del galpón; las luces titilan (`hgRender` envuelto).
   `PROG.nav = {c:{wins,kills,caps,inf,bat}, off:{id:1}, nuevo:[], visto:1, temp:año}`. `navidadVer()` en la consola abre la ventana. */
(()=>{
  if(typeof THREE==='undefined'||typeof baseScene!=='function') return;
  const qs=new URLSearchParams(location.search);
  const season=()=>{ if(qs.get('navidad')==='1') return true; if(qs.get('navidad')==='0') return false; const d=new Date(), m=d.getMonth(), dd=d.getDate(); return m===11||(m===0&&dd<=6); };
  const tempYear=()=>{ const d=new Date(); return d.getMonth()===0?d.getFullYear()-1:d.getFullYear(); };
  const ITEMS=[
    {id:'arbol',n:'Árbol de Navidad',reg:1},
    {id:'luces',n:'Guirnalda de luces en el galpón',reg:1},
    {id:'regalos',n:'Regalos al pie del árbol',reg:1},
    {id:'muneco',n:'Muñeco de nieve',t:'wins',need:2},
    {id:'galleta',n:'Hombre de jengibre',t:'kills',need:8},
    {id:'duende',n:'Duende',t:'caps',need:5},
    {id:'bastones',n:'Bastones de caramelo',t:'bat',need:6},
    {id:'reno',n:'Reno',t:'inf',need:15},
    {id:'tren',n:'Trencito alrededor del árbol',t:'caps',need:15},
    {id:'trineo',n:'Trineo',t:'kills',need:20},
    {id:'noel',n:'Papá Noel con su bolsa',t:'wins',need:6},
  ];
  const TXT={wins:n=>`Ganá ${n} batallas`,kills:n=>`Destruí ${n} tanques`,caps:n=>`Capturá ${n} puntos`,bat:n=>`Jugá ${n} batallas`,inf:n=>`Abatí ${n} soldados`};
  const UNIT={wins:'victorias',kills:'tanques',caps:'puntos',bat:'batallas',inf:'soldados'};
  function st(){ if(!PROG) return null; let N=PROG.nav; if(!N||N.temp!==tempYear()){ const keep=N&&N.got||{}; N=PROG.nav={temp:tempYear(),c:{wins:0,kills:0,caps:0,inf:0,bat:0},off:N&&N.off||{},got:keep,nuevo:[],visto:0}; }
    for(const I of ITEMS) if(I.reg) N.got[I.id]=1; return N; }
  const owned=(N,I)=>!!(N.got[I.id]||(I.t&&(N.c[I.t]|0)>=I.need));

  // ================= modelos (todo por código) =================
  const MC={}, P=(c,sh=30,em)=>{ const k=c+'|'+sh+'|'+(em||0); return MC[k]||(MC[k]=new THREE.MeshPhongMaterial({color:c,shininess:sh,emissive:em||0,specular:0x333333})); };
  const B=(c)=>MC['b'+c]||(MC['b'+c]=new THREE.MeshBasicMaterial({color:c}));
  function K(g){ const add=(geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{ const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.rotation.set(rx,ry,rz); o.castShadow=true; o.receiveShadow=true; g.add(o); return o; };
    return { add, g,
      sph:(r,m,x,y,z,sx=1,sy=1,sz=1,seg=16)=>{ const o=add(new THREE.SphereGeometry(r,seg,Math.max(8,seg*.75|0)),m,x,y,z); o.scale.set(sx,sy,sz); return o; },
      cyl:(rt,rb,h,m,x,y,z,rx=0,ry=0,rz=0,seg=16)=>add(new THREE.CylinderGeometry(rt,rb,h,seg),m,x,y,z,rx,ry,rz),
      cone:(r,h,m,x,y,z,rx=0,ry=0,rz=0,seg=16)=>add(new THREE.ConeGeometry(r,h,seg),m,x,y,z,rx,ry,rz),
      tor:(R,r,m,x,y,z,rx=0,ry=0,rz=0,arc=Math.PI*2)=>add(new THREE.TorusGeometry(R,r,8,24,arc),m,x,y,z,rx,ry,rz),
      box:(w,h,d,m,x,y,z,rx=0,ry=0,rz=0)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz),
      tube:(pts,r,m,seg=24,cl=false)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),cl),seg,r,8,cl),m),
      lathe:(pts,m,x=0,y=0,z=0,seg=20)=>add(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg),m,x,y,z) }; }
  // cara de juguete: ojos negros con brillo, cejas y mejillas
  function eyes(k,y,z,dx,r,front){ for(const s of [-1,1]){ k.sph(r,P(0x111111,80),s*dx,y,z,1,1.15,.6); k.sph(r*.32,B(0xffffff),s*dx+r*.35,y+r*.35,z+r*.45); } }
  const stripeTex=(a,b,n=6,diag=1)=>{ const c=document.createElement('canvas'); c.width=64; c.height=64; const x=c.getContext('2d'); x.fillStyle=a; x.fillRect(0,0,64,64); x.fillStyle=b;
    for(let i=-2;i<n*2;i++){ x.beginPath(); const w=64/n; x.moveTo(i*w*2,0); x.lineTo(i*w*2+w,0); x.lineTo(i*w*2+w-64*diag,64); x.lineTo(i*w*2-64*diag,64); x.fill(); }
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; };
  let _caneTex=null; const caneMat=()=>MC.cane||(MC.cane=new THREE.MeshPhongMaterial({map:(_caneTex=_caneTex||stripeTex('#f6f2ec','#d0182a',4,.7)),shininess:70}));
  let _legTex=null; const legMat=()=>MC.leg||(MC.leg=new THREE.MeshPhongMaterial({map:(_legTex=_legTex||(()=>{ const c=document.createElement('canvas'); c.width=8; c.height=64; const x=c.getContext('2d'); for(let i=0;i<8;i++){ x.fillStyle=i%2?'#f4efe6':'#c62828'; x.fillRect(0,i*8,8,8); } const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; })()),shininess:20}));
  function bow(k,m,x,y,z,s=1,ry=0){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; g.scale.setScalar(s); k.g.add(g); const kk=K(g);
    kk.tor(.09,.035,m,-.09,0,0,0,0,.5); kk.tor(.09,.035,m,.09,0,0,0,0,-.5); kk.sph(.045,m,0,0,0); kk.box(.04,.14,.02,m,-.04,-.1,0,0,0,.35); kk.box(.04,.14,.02,m,.04,-.1,0,0,0,-.35); return g; }
  function candyCane(k,x,y,z,s=1,ry=0){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; g.scale.setScalar(s); k.g.add(g); const kk=K(g), pts=[];
    for(let i=0;i<=8;i++) pts.push([0,i*.16,0]); for(let i=1;i<=10;i++){ const a=i/10*Math.PI; pts.push([-.24+Math.cos(a)*.24,1.28+Math.sin(a)*.24,0]); }
    const t=kk.tube(pts,.075,caneMat(),48); t.material.map.repeat.set(10,1); return g; }

  // ---- árbol ----
  function arbol(){ const g=new THREE.Group(), k=K(g), H=4.6, y0=.62, rAt=y=>Math.max(.12,1.78*(1-(y-y0)/(H-y0-.25)));
    { const geo=new THREE.SphereGeometry(1.9,24,8,0,Math.PI*2,0,Math.PI/2); const P0=geo.attributes.position; for(let i=0;i<P0.count;i++){ const x=P0.getX(i), z=P0.getZ(i); P0.setY(i,P0.getY(i)*(.85+.3*Math.sin(x*5)*Math.cos(z*4))); } geo.computeVertexNormals();
      const s=k.add(geo,P(0xf3f6f8,10),0,0,0); s.scale.y=.13; }
    k.cyl(.2,.26,.8,P(0x6d4325,5),0,.4,0);
    // 31/12/2026: ramas con agujas (las hojas de follaje.js) en vez de conos lisos
    const F=window.FOLLAJE; if(F){ const R0=mulberry(77), rn=(a,b)=>a+R0()*(b-a), P1=[],N1=[],U1=[],C1=[], V3=(x,y,z)=>new THREE.Vector3(x,y,z), uv=(u,v)=>[(2.012+u*.976)/4,1-(.012+(1-v)*.976)/2];
      const rama=(o,e,w,nn,k)=>{ const Q=[[o.clone().sub(w),0,0,.42],[e.clone().sub(w),1,0,1],[e.clone().add(w),1,1,1],[o.clone().add(w),0,1,.42]]; for(const I of [[0,1,2,0,2,3],[2,1,0,3,2,0]]) for(const i of I){ const q=Q[i]; P1.push(q[0].x,q[0].y,q[0].z); N1.push(nn.x,nn.y,nn.z); U1.push(...uv(q[1],q[2])); const c=q[3]*k; C1.push(.2*c,.46*c,.19*c); } };
      for(let t=0;t<17;t++){ const f=t/16, y=y0+.05+f*(H-y0-.25), r=rAt(y)*rn(.98,1.1)+.1, n=Math.round(15-f*8); for(let i=0;i<n;i++){ const a=i/n*6.283+t*1.3+rn(-.14,.14), q=r*rn(.85,1.08), c=Math.cos(a), s=Math.sin(a), up=rn(.1,.2), o=V3(c*.04,y+q*up+.1,s*.04), e=V3(c*q,y-q*rn(.08,.24),s*q), w=V3(-s,rn(-.25,.25),c).multiplyScalar(q*.3+.09); rama(o,e,w,V3(c*.7,.72,s*.7).normalize(),rn(.8,1.25)*(.85+f*.3)); } }
      for(const a of [0,1.05,2.1]) rama(V3(0,H-.55,0),V3(0,H+.12,0),V3(Math.cos(a),0,Math.sin(a)).multiplyScalar(.16),V3(0,1,0),1.1);
      const G1=new THREE.BufferGeometry(); for(const [k0,A,n] of [['position',P1,3],['normal',N1,3],['uv',U1,2],['color',C1,3]]) G1.setAttribute(k0,new THREE.Float32BufferAttribute(A,n)); const mt=new THREE.MeshLambertMaterial({map:F.tex,alphaTest:.4,vertexColors:true,userData:{c0:1}}), me=new THREE.Mesh(G1,mt); me.castShadow=true; me.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:F.tex,alphaTest:.4}); g.add(me);
      k.cone(.62,H-y0-.5,P(0x16301a,2),0,y0+(H-y0-.5)/2,0); }
    else for(let i=0;i<8;i++){ const yb=y0+i*.46, r=rAt(yb)+.06, h=.95, geo=new THREE.ConeGeometry(r,h,22,2); const Q=geo.attributes.position;   // ramas en capas con puntas que caen
      for(let j=0;j<Q.count;j++){ const y=Q.getY(j), x=Q.getX(j), z=Q.getZ(j), a=Math.atan2(z,x), tip=.5+.5*Math.cos(a*11);
        if(y<-h/2+.01){ Q.setXYZ(j,x*(1+.1*tip),y-.04-.12*tip,z*(1+.1*tip)); } else if(y<.01) { Q.setXYZ(j,x*(1+.05*tip),y,z*(1+.05*tip)); } } geo.computeVertexNormals();
      k.add(geo,P(i%2?0x24702c:0x1d6226,8),0,yb+h/2,0,0,i*.37,0); }
    { const sh=new THREE.Shape(); for(let i=0;i<10;i++){ const a=Math.PI/2+i*Math.PI/5, r=i%2?.13:.32; i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r); } sh.closePath();
      const geo=new THREE.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2}); geo.center(); k.add(geo,P(0xffc21a,90,0x553800),0,H+.18,0); }
    // guirnalda de cuentas doradas y luces en espiral
    const helix=(ph,n,step,fn)=>{ for(let i=0;i<n;i++){ const t=i/n, y=y0+.35+t*(H-y0-.7), a=ph+t*Math.PI*2*3.2, r=rAt(y)*.88+.04; fn(Math.cos(a)*r,y-.12,Math.sin(a)*r,i); } };
    { const n=150, im=new THREE.InstancedMesh(new THREE.SphereGeometry(.038,6,4),P(0xf2b320,90,0x332200),n), m4=new THREE.Matrix4(); helix(0,n,0,(x,y,z,i)=>{ m4.makeTranslation(x,y,z); im.setMatrixAt(i,m4); }); g.add(im); }
    { const n=70, im=new THREE.InstancedMesh(new THREE.SphereGeometry(.05,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),n), m4=new THREE.Matrix4(), cols=[0xffd54a,0xff5a4a,0x5ad06a,0x4aa8ff,0xfff3d0];
      helix(1.6,n,0,(x,y,z,i)=>{ m4.makeTranslation(x*1.02,y+.05,z*1.02); im.setMatrixAt(i,m4); im.setColorAt(i,new THREE.Color(cols[i%5])); }); g.add(im); g.userData.lights=im; g.userData.lcol=cols; }
    // bolas rojas y doradas, moños rojos y adornitos
    const R=mulberry(1225); for(let i=0;i<26;i++){ const y=y0+.3+R()*(H-y0-1), a=R()*6.28, r=rAt(y)*.9+.06, gold=i%3===0;
      k.sph(.1+R()*.05,P(gold?0xe8ad1c:0xc81e24,100),Math.cos(a)*r,y-.15,Math.sin(a)*r); }
    for(let i=0;i<7;i++){ const y=y0+.5+i*.47, a=i*2.1+.6, r=rAt(y)*.88+.05; bow(k,P(0xd0202a,40),Math.cos(a)*r,y-.12,Math.sin(a)*r,.75,-a+Math.PI/2); }
    { const a=.9, y=1.6, r=rAt(y)*.9+.08; const s=new THREE.Group(); s.position.set(Math.cos(a)*r,y-.2,Math.sin(a)*r); s.rotation.y=-a+Math.PI/2; g.add(s); const kk=K(s);   // media
      kk.box(.12,.22,.08,P(0xc81e24,30),0,0,0); kk.box(.18,.08,.08,P(0xc81e24,30),.03,-.12,0); kk.box(.15,.06,.09,P(0xf4f4f0,10),0,.12,0); }
    candyCane(k,Math.cos(2.4)*1.05,1.9,Math.sin(2.4)*1.05,.22,.5);
    { const a=4.2, y=2.4, r=rAt(y)*.9+.08; const s=new THREE.Group(); s.position.set(Math.cos(a)*r,y-.15,Math.sin(a)*r); g.add(s); const kk=K(s);   // gorrito de Papá Noel
      kk.cone(.08,.18,P(0xc81e24,30),0,.08,0,0,0,.3); kk.tor(.08,.025,P(0xf4f4f0,10),0,0,0,Math.PI/2); kk.sph(.03,P(0xf4f4f0,10),.05,.17,0); }
    return g; }
  // ---- regalos y bolsitas ----
  function regalo(k,x,z,w,h,d,cb,cr,ry=0){ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; k.g.add(g); const kk=K(g), mb=P(cb,25), mr=P(cr,40);
    kk.box(w,h,d,mb,0,h/2,0); kk.box(w+.012,h+.012,d*.16,mr,0,h/2,0); kk.box(w*.16,h+.012,d+.012,mr,0,h/2,0); kk.box(w+.02,h*.12,d+.02,mb,0,h-.01,0); bow(kk,mr,0,h+.07,0,Math.min(w,d)*1.4); return g; }
  function bolsa(k,x,z,col,ry=0){ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; k.g.add(g); const kk=K(g);
    kk.box(.42,.5,.2,P(col,20),0,.25,0); for(const s of [-1,1]) kk.tor(.08,.012,P(0xf4f0e6,10),s*.1,.52,0,0,0,0,Math.PI);
    for(let i=0;i<3;i++) kk.box(.16,.14,.02,P(0xf8f8f4,5),-.08+i*.08,.55,(i-1)*.04,0,0,(i-1)*.4); kk.box(.1,.07,.005,P(0xf5e9c8,5),.15,.3,.105,0,0,.3); return g; }
  function regalos(){ const g=new THREE.Group(), k=K(g);
    regalo(k,-1.1,2.25,.32,.26,.32,0x2e9c43,0xf2c21b,.3); regalo(k,-.55,2.45,.55,.38,.5,0xd82a2a,0x2e9c43,-.2); regalo(k,.1,2.5,.5,.5,.5,0xf3f3ef,0x2e9c43,.15);
    regalo(k,.75,2.35,.5,.45,.5,0xf2c21b,0xd0202a,-.4); regalo(k,1.4,2.0,.46,.42,.46,0xf3f3ef,0xd0202a,.5);
    bolsa(k,-1.6,1.7,0xd82a2a,.8); bolsa(k,1.9,1.35,0x2e9c43,-.7); bolsa(k,2.1,.5,0xf2b51b,-1.2);
    regalo(k,-2.1,.9,.4,.32,.36,0xd82a2a,0xf2c21b,1.1); return g; }
  // ---- guirnalda de luces en la boca del galpón ----
  // guirnalda de luces en guirnaldas colgadas de la pared del fondo del hangar (hangar.js), sobre la bandera y los cuadros
  function luces(){ const g=new THREE.Group(), k=K(g), x0=-30, x1=30, sw=6, cz=-35.35, y0=9.25, f=(x)=>{ const u=((x-x0)%sw)/sw; return y0-Math.sin(u*Math.PI)*.9; }, pts=[];
    for(let x=x0;x<=x1+1e-6;x+=.25) pts.push([x,f(x),cz]);
    k.tube(pts,.02,P(0x1f3a1f,5),480); const n=150, im=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),n), m4=new THREE.Matrix4(), cols=[0xff4a3a,0x4ad05a,0xffcf3a,0x3a9cff,0xfff0d0];
    for(let i=0;i<n;i++){ const x=x0+(i+.5)/n*(x1-x0); m4.makeTranslation(x,f(x)-.1,cz+.06); im.setMatrixAt(i,m4); im.setColorAt(i,new THREE.Color(cols[i%5])); }
    g.add(im); g.userData.lights=im; g.userData.lcol=cols; return g; }
  // ---- Papá Noel saludando ----
  function noel(){ const g=new THREE.Group(), k=K(g), red=P(0xc81e24,25), fur=P(0xf6f4ef,5), blk=P(0x1b1b1d,40), skin=P(0xf2c3a0,15), gold=P(0xf2b320,90);
    for(const s of [-1,1]){ k.sph(.17,blk,s*.2,.13,.06,1,.75,1.35); k.cyl(.12,.13,.22,red,s*.19,.33,0); }
    k.sph(.55,red,0,.86,0,1,1.02,.92); k.tor(.5,.09,fur,0,.45,0,Math.PI/2); k.box(.16,.62,.12,fur,0,.82,.47,.15);
    k.cyl(.555,.555,.13,blk,0,.74,0,0,0,0,24); k.box(.22,.18,.06,gold,0,.74,.53); k.box(.12,.09,.07,blk,0,.74,.535);
    k.cyl(.12,.15,.35,red,-.55,.88,0,0,0,-.6); k.tor(.13,.04,fur,-.66,.72,0,0,0,-.6+Math.PI/2); k.sph(.11,blk,-.72,.64,.02);   // brazo bajo
    { const a=new THREE.Group(); a.position.set(.48,1.08,0); g.add(a); const kk=K(a); kk.cyl(.11,.14,.42,red,.12,.16,0,0,0,-.55); kk.tor(.12,.04,fur,.24,.34,0,Math.PI/2,0,-.55); kk.sph(.12,blk,.3,.46,0,.9,1.1,.8); kk.sph(.05,blk,.21,.5,0); g.userData.arm=a; }   // brazo que saluda
    k.sph(.27,skin,0,1.48,0); k.sph(.06,P(0xf09a8a,20),0,1.47,.27);
    for(const [x,y,z,r] of [[0,1.27,.17,.21],[-.15,1.32,.14,.15],[.15,1.32,.14,.15],[-.21,1.43,.06,.12],[.21,1.43,.06,.12],[0,1.18,.12,.15]]) k.sph(r,fur,x,y,z);
    for(const s of [-1,1]) k.sph(.1,fur,s*.09,1.4,.24,1.2,.55,.6); for(const s of [-1,1]) k.sph(.06,P(0xf4a0a0,10),s*.15,1.5,.21,1,.7,.4);
    eyes(k,1.56,.23,.085,.035); for(const s of [-1,1]) k.box(.08,.025,.02,fur,s*.085,1.62,.24,0,0,s*-.15);
    k.tor(.27,.07,fur,0,1.66,0,Math.PI/2+.12);
    { const pts=[[0,1.66,0],[0,1.86,-.02],[.06,2.0,-.08],[.2,2.02,-.12],[.32,1.9,-.12]]; const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),16,1,8);
      const Q=geo.attributes.position, C=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));
      for(let i=0;i<Q.count;i++){ const v=new THREE.Vector3(Q.getX(i),Q.getY(i),Q.getZ(i)); let bt=0,bd=9; for(let s=0;s<=20;s++){ const d=C.getPoint(s/20).distanceTo(v); if(d<bd){ bd=d; bt=s/20; } }
        const c=C.getPoint(bt), r=.27*(1-bt)+.03; v.sub(c).normalize().multiplyScalar(r).add(c); Q.setXYZ(i,v.x,v.y,v.z); } geo.computeVertexNormals(); k.add(geo,red); k.sph(.09,fur,.34,1.86,-.12); }
    return g; }
  function bolsaNoel(){ const g=new THREE.Group(), k=K(g), red=P(0xc8262a,25), gold=P(0xe8b020,60);
    { const geo=new THREE.SphereGeometry(.55,20,14); const Q=geo.attributes.position; for(let i=0;i<Q.count;i++){ const x=Q.getX(i), y=Q.getY(i), z=Q.getZ(i); const f=1+.08*Math.sin(x*9)*Math.cos(z*7)+(y>.2?-.45*(y-.2)/.35:0)+(y<-.3?.08:0); Q.setXYZ(i,x*f,Math.max(y,-.42),z*f); } geo.computeVertexNormals(); k.add(geo,red,0,.44,0).scale.y=1.05; }
    k.cyl(.17,.24,.18,red,0,1.05,0); k.tor(.18,.035,gold,0,.98,0,Math.PI/2); k.tube([[.12,.98,.12],[.2,.8,.25],[.22,.62,.3]],.025,gold,12); k.cone(.05,.12,gold,.22,.55,.3);
    regalo(k,-.06,0,.2,.2,.2,0xd0202a,0xf2c21b,.4).position.y=1.08; regalo(k,.08,0,.16,.16,.16,0x2e9c43,0xd0202a,-.3).position.set(.1,1.1,-.06); candyCane(k,-.1,1.0,.02,.35,-.6).rotation.z=.25; g.scale.setScalar(.8); return g; }
  // ---- muñeco de nieve ----
  function muneco(){ const g=new THREE.Group(), k=K(g), w=P(0xf8fafc,20), coal=P(0x1a1a1c,40), red=P(0xd0202a,15), brn=P(0x6a4426,5);
    k.sph(.56,w,0,.52,0); k.sph(.42,w,0,1.25,0); k.sph(.33,w,0,1.86,0);
    for(let i=0;i<3;i++) k.sph(.045,coal,0,1.06+i*.17,.41-i*.02);
    eyes(k,1.93,.28,.1,.045); k.cone(.06,.32,P(0xf28322,20),0,1.86,.45,Math.PI/2);
    for(let i=0;i<5;i++){ const a=-.7+i*.35; k.sph(.025,coal,Math.sin(a)*.18,1.74-Math.cos(a)*.05,.29); }
    k.tor(.31,.09,red,0,1.56,0,Math.PI/2); k.box(.16,.45,.06,red,.17,1.33,.3,.2,0,.15); k.box(.14,.38,.06,red,.06,1.32,.33,.15,0,-.1);
    k.cyl(.36,.36,.04,coal,0,2.13,0); k.cyl(.22,.24,.38,coal,0,2.33,0); k.cyl(.245,.245,.08,red,0,2.18,0);
    for(const s of [-1,1]) k.sph(.06,P(0x2e8b3a,20),.17+s*.04,2.22,.17,1.2,.4,.7); k.sph(.03,red,.17,2.24,.2); k.sph(.03,red,.21,2.25,.18);
    for(const s of [-1,1]){ k.tube([[s*.38,1.3,0],[s*.68,1.5,0],[s*.92,1.72,.02]],.025,brn,10); k.tube([[s*.7,1.52,0],[s*.86,1.52,.04]],.018,brn,6); k.tube([[s*.82,1.64,0],[s*.86,1.84,0]],.016,brn,6); }
    return g; }
  // ---- hombre de jengibre ----
  function galleta(){ const g=new THREE.Group(), k=K(g), sh=new THREE.Shape();
    sh.moveTo(-.18,0); sh.lineTo(-.34,0); sh.quadraticCurveTo(-.44,.02,-.38,.14); sh.lineTo(-.22,.55); sh.lineTo(-.48,.62); sh.quadraticCurveTo(-.6,.7,-.48,.8); sh.lineTo(-.18,.86);
    sh.absarc(0,1.06,.25,Math.PI*1.3,-Math.PI*.3,true); sh.lineTo(.48,.8); sh.quadraticCurveTo(.6,.7,.48,.62); sh.lineTo(.22,.55); sh.lineTo(.38,.14); sh.quadraticCurveTo(.44,.02,.34,0); sh.lineTo(.18,0); sh.lineTo(0,.36); sh.closePath();
    const geo=new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3,curveSegments:16}); geo.translate(0,.05,-.06);
    k.add(geo,P(0xa65f2c,15)); const ic=P(0xf8f6f0,30), zf=.13;
    const zig=(x0,y0,x1,y1,n=5)=>{ const pts=[]; for(let i=0;i<=n;i++){ const t=i/n, nx=-(y1-y0), ny=x1-x0, l=Math.hypot(nx,ny)||1, o=(i%2?.035:-.035); pts.push([x0+(x1-x0)*t+nx/l*o,y0+(y1-y0)*t+ny/l*o,zf]); } k.tube(pts,.018,ic,n*4); };
    zig(-.5,.72,-.44,.86); zig(.5,.72,.44,.86); zig(-.42,.12,-.3,.06); zig(.42,.12,.3,.06);
    for(let i=0;i<3;i++) k.sph(.04,ic,0,.36+i*.13,zf);
    eyes(k,1.12,zf+.01,.08,.04); k.tube([[-.1,1.0,zf],[0,.95,zf],[.1,1.0,zf]],.016,ic,8); for(const s of [-1,1]) k.sph(.045,P(0xf08a8a,10),s*.15,1.0,zf-.01,1,.8,.4);
    { const m=P(0xd0202a,40); k.cone(.06,.12,m,-.07,.78,zf,0,0,Math.PI/2); k.cone(.06,.12,m,.07,.78,zf,0,0,-Math.PI/2); k.sph(.035,m,0,.78,zf+.01); }
    g.scale.setScalar(1.15); return g; }
  // ---- duende ----
  function duende(){ const g=new THREE.Group(), k=K(g), grn=P(0x2a9a3a,20), red=P(0xc81e24,20), skin=P(0xf2c3a0,15), blk=P(0x1b1b1d,40), gold=P(0xf2b320,80);
    for(const s of [-1,1]){ k.sph(.09,grn,s*.1,.07,.06,1,.6,1.6); k.tube([[s*.1,.07,.18],[s*.1,.14,.26],[s*.1,.2,.24]],.03,grn,8); k.sph(.035,red,s*.1,.21,.23);
      const l=k.cyl(.06,.065,.32,legMat(),s*.1,.27,0); l.material.map.repeat.set(1,3); }
    k.lathe([[0,.4],[.27,.4],[.24,.5],[.19,.62],[.17,.75],[0,.78]],grn,0,0,0); k.cyl(.205,.205,.06,blk,0,.56,0); k.box(.1,.08,.03,gold,0,.56,.2);
    for(let i=0;i<8;i++){ const a=i/8*6.28; k.cone(.05,.1,red,Math.cos(a)*.24,.38,Math.sin(a)*.24,Math.PI); }
    for(const s of [-1,1]){ k.cyl(.05,.06,.26,grn,s*.21,.62,0,0,0,s*.35); k.sph(.05,skin,s*.27,.5,0); }
    k.tor(.15,.04,red,0,.78,0,Math.PI/2); k.sph(.2,skin,0,.95,0); for(const s of [-1,1]) k.cone(.05,.18,skin,s*.21,1.0,0,0,0,s*-1.2);
    eyes(k,.98,.17,.07,.03); k.sph(.03,P(0xf0a080,10),0,.93,.2); k.tube([[-.05,.88,.17],[0,.86,.18],[.05,.88,.17]],.01,P(0x7a2a1a,10),6);
    for(const s of [-1,1]) k.sph(.05,P(0x7a4a26,10),s*.12,1.08,.1,1,.6,.8);
    k.cyl(.21,.21,.06,red,0,1.08,0); k.tube([[0,1.1,0],[0,1.3,-.02],[.03,1.45,-.08],[.12,1.5,-.14]],.12,grn,16).scale.set(1,1,1); k.sph(.05,gold,.14,1.48,-.15);
    g.scale.setScalar(1.1); return g; }
  // ---- reno (nariz oscura) ----
  function reno(){ const g=new THREE.Group(), k=K(g), brn=P(0x8a5530,15), lt=P(0xe6c9a2,10), dk=P(0x3a2416,20), ant=P(0x6e4a2c,10), red=P(0xc81e24,25), gold=P(0xf2b320,90);
    k.sph(.46,brn,0,.66,0,.85,.8,1.15); k.sph(.33,lt,0,.58,.14,.8,.75,1.05);
    for(const [x,z] of [[-.2,.3],[.2,.3],[-.2,-.3],[.2,-.3]]){ k.cyl(.09,.08,.34,brn,x,.2,z); k.cyl(.095,.095,.08,dk,x,.04,z); }
    k.sph(.1,lt,0,.8,-.5); k.cyl(.15,.19,.34,brn,0,1.0,.3,.45);
    k.sph(.3,brn,0,1.36,.45); k.sph(.15,lt,0,1.27,.66,1.1,.85,1); k.sph(.06,dk,0,1.31,.8);
    eyes(k,1.45,.7,.11,.05); for(const s of [-1,1]){ k.cone(.06,.2,brn,s*.22,1.58,.4,0,0,s*-1.2); k.sph(.035,lt,s*.24,1.58,.42); }
    for(const s of [-1,1]){ k.tube([[s*.1,1.62,.44],[s*.18,1.82,.42],[s*.3,2.0,.36],[s*.36,2.16,.3]],.03,ant,12); k.tube([[s*.21,1.86,.42],[s*.35,1.93,.48]],.024,ant,6); k.tube([[s*.29,1.99,.37],[s*.4,2.07,.3]],.022,ant,6); k.tube([[s*.26,1.94,.38],[s*.24,2.1,.44]],.022,ant,6); }
    k.tor(.17,.04,red,0,1.2,.36,Math.PI/2-.4); k.sph(.07,gold,0,1.08,.5); return g; }
  // ---- trineo ----
  function trineo(){ const g=new THREE.Group(), k=K(g), red=P(0xc81e24,40), gold=P(0xf2b320,90), grn=P(0x2a8a3c,15);
    const sh=new THREE.Shape(); sh.moveTo(-1.3,.45); sh.lineTo(1.0,.45); sh.quadraticCurveTo(1.45,.5,1.45,.95); sh.quadraticCurveTo(1.45,1.35,1.2,1.4); sh.quadraticCurveTo(1.0,1.42,1.05,1.2); sh.quadraticCurveTo(1.15,1.05,.9,.95); sh.lineTo(-.6,.95); sh.lineTo(-1.0,1.55); sh.quadraticCurveTo(-1.35,1.6,-1.35,1.25); sh.closePath();
    for(const s of [-1,1]){ const geo=new THREE.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2}); const m=k.add(geo,red,s*.62,0,0,0,-Math.PI/2,0); m.position.x=s*.62+(s<0?-.04:.04); }
    k.box(1.26,.08,2.4,red,0,.48,-.1); k.box(1.26,.42,.1,red,0,.7,.98);
    k.box(1.18,.62,.18,grn,0,1.12,-.95,-.25); for(let i=0;i<3;i++) for(let j=0;j<2;j++) k.sph(.03,gold,-.4+i*.4,.98+j*.26,-.85+j*-.07);
    k.box(1.18,.18,.8,grn,0,.62,-.6); for(let i=0;i<3;i++) k.sph(.03,gold,-.4+i*.4,.72,-.6);
    for(const s of [-1,1]){ const x=s*.66; k.tube([[x,.48,-1.3],[x,.7,-1.05],[x,.97,-.62],[x,.96,.9],[x,1.15,1.06],[x,1.38,1.2]],.035,gold,40);
      k.tube([[x,.06,-1.45],[x,.04,-1.0],[x,.04,1.2],[x,.18,1.55],[x,.42,1.6],[x,.46,1.4],[x,.32,1.35]],.04,gold,48);
      for(const z of [-.9,0,.9]) k.cyl(.025,.025,.42,gold,x,.25,z); }
    return g; }
  // ---- trencito y vías ----
  function tren(){ const g=new THREE.Group(), k=K(g), R=2.75, steel=P(0x9aa0a6,60), tie=P(0x6a5a4a,5);
    for(const s of [-1,1]) k.tor(R+s*.09,.016,steel,0,.05,0,Math.PI/2);
    for(let i=0;i<60;i++){ const a=i/60*6.28; k.box(.06,.025,.3,tie,Math.cos(a)*R,.025,Math.sin(a)*R,0,-a,0); }
    const car=(fn)=>{ const c=new THREE.Group(); g.add(c); fn(K(c)); return c; }, red=P(0xc81e24,50), grn=P(0x2a8a3c,30), gold=P(0xf2b320,90), blk=P(0x1b1b1d,40), yel=P(0xf2c21b,30);
    const wheels=(kk,n,col)=>{ for(let i=0;i<n;i++) for(const s of [-1,1]){ kk.cyl(.055,.055,.03,col,s*.1,.06,-.12+i*(.24/(n-1||1)),0,0,Math.PI/2); kk.cyl(.02,.02,.035,gold,s*.1,.06,-.12+i*(.24/(n-1||1)),0,0,Math.PI/2); } };
    const loco=car(kk=>{ kk.box(.22,.06,.5,blk,0,.1,0); kk.cyl(.085,.085,.32,red,0,.2,.06,Math.PI/2); kk.cyl(.088,.088,.02,gold,0,.2,.0,Math.PI/2); kk.cyl(.088,.088,.02,gold,0,.2,.16,Math.PI/2);
      kk.cyl(.03,.045,.1,blk,0,.32,.16); kk.sph(.04,gold,0,.29,.06); kk.box(.2,.2,.16,grn,0,.24,-.14); kk.box(.24,.03,.2,red,0,.355,-.14); kk.cone(.07,.06,red,0,.1,.26,Math.PI/2+.4,0,0,4); wheels(kk,3,red); });
    const w1=car(kk=>{ kk.box(.2,.12,.34,red,0,.15,0); kk.box(.22,.02,.36,gold,0,.215,0); kk.box(.06,.06,.06,P(0x2e9c43,20),-.04,.25,-.06); kk.box(.06,.07,.06,P(0xf3f3ef,20),.05,.25,.05); kk.box(.05,.05,.05,yel,-.03,.24,.08); wheels(kk,2,red); });
    const w2=car(kk=>{ kk.box(.2,.16,.4,grn,0,.17,0); kk.box(.23,.025,.43,yel,0,.265,0); for(let i=0;i<3;i++) for(const s of [-1,1]) kk.box(.005,.05,.07,P(0xf5e3a0,10),s*.101,.19,-.12+i*.12); kk.box(.21,.02,.41,gold,0,.1,0); wheels(kk,2,red); });
    g.userData.train={R,cars:[loco,w1,w2],a:0}; return g; }
  function bastones(){ const g=new THREE.Group(), k=K(g); candyCane(k,-4.9,0,5.4,1.15,.4); candyCane(k,4.9,0,5.4,1.15,-.4+Math.PI); candyCane(k,-4.9,0,-13.2,1.0,.8); return g; }

  const BUILD={arbol,luces,regalos,noel:()=>{ const g=new THREE.Group(); const n=noel(); g.add(n); const b=bolsaNoel(); b.position.set(.95,0,.2); g.add(b); g.userData.arm=n.userData.arm; return g; },muneco,galleta,duende,reno,trineo,tren,bastones};
  // ubicación en la base (el tanque está en el origen; la cámara empieza del lado +x +z)
  const TREE=[-8.2,-9.2], FACE=.9;
  const PLACE={arbol:[TREE[0],TREE[1],0],regalos:[TREE[0],TREE[1],.3],tren:[TREE[0],TREE[1],0],luces:[0,0,0],bastones:[0,0,0],
    noel:[-3.9,-10.8,FACE-.25],muneco:[6.4,-9.4,FACE-.5],galleta:[4.1,-10.9,FACE-.3],duende:[2.2,-10.4,FACE-.15],reno:[-13.2,-5.9,Math.PI/2],trineo:[-16.6,-5.9,Math.PI/2]   /* 28/12/2026: al costado del camino por donde sale el tanque y llega el camión */};

  // ================= escena del garaje =================
  const NAV={G:null,groups:{},t:0};
  const _bs=baseScene; baseScene=function(){ const sc=_bs.apply(this,arguments); try{ const G=new THREE.Group(); G.name='navidad';
      for(const I of ITEMS){ const o=BUILD[I.id](), p=PLACE[I.id]; o.name=I.id; o.position.set(p[0],0,p[1]); o.rotation.y=p[2]; o.visible=false; G.add(o); NAV.groups[I.id]=o; }
      sc.add(G); NAV.G=G; sync(); }catch(e){ console.warn('navidad',e); } return sc; };
  Object.defineProperty(baseScene,'flag',{get:()=>_bs.flag,set:v=>{ _bs.flag=v; }});   // base.js escribe y lee baseScene.flag (la bandera)
  function sync(){ const N=st(), on=season(); for(const I of ITEMS){ const o=NAV.groups[I.id]; if(o) o.visible=!!(on&&N&&owned(N,I)&&!N.off[I.id]); } }
  NAV.sync=sync;
  // animación: trencito, luces que titilan y Papá Noel que saluda
  const _tc=new THREE.Color();
  function tick(dt){ if(!NAV.G) return; NAV.t+=dt; const t=NAV.t;
    for(const id of ['arbol','luces']){ const o=NAV.groups[id]; if(!o||!o.visible) continue; const im=o.userData.lights, cols=o.userData.lcol; if(!im) continue;
      for(let i=0;i<im.count;i++){ const f=.35+.65*Math.max(0,Math.sin(t*2.2+i*1.7)); _tc.setHex(cols[i%cols.length]).multiplyScalar(f); im.setColorAt(i,_tc); } im.instanceColor.needsUpdate=true; }
    const tr=NAV.groups.tren; if(tr&&tr.visible){ const T=tr.userData.train; T.a+=dt*.32; T.cars.forEach((c,i)=>{ const a=T.a-i*.15; c.position.set(Math.cos(a)*T.R,0,Math.sin(a)*T.R); c.rotation.y=-a; }); }
    const nl=NAV.groups.noel; if(nl&&nl.visible&&nl.userData.arm) nl.userData.arm.rotation.z=Math.sin(t*3.2)*.35-.1; }
  if(typeof hgRender==='function'){ const _hr=hgRender; hgRender=function(dt){ try{ tick(Math.min(.1,dt||.016)); }catch(e){} return _hr.apply(this,arguments); }; }

  // ================= desafíos =================
  let lastNew=[];
  if(typeof progressDaily==='function'){ const _pd=progressDaily; progressDaily=function(v,nat){ const r=_pd.apply(this,arguments);
      try{ if(season()){ const N=st(); if(N){ const before=ITEMS.filter(I=>owned(N,I)).map(I=>I.id);
          N.c.wins+=v.wins|0; N.c.kills+=v.kills|0; N.c.caps+=v.caps|0; N.c.inf+=v.inf|0; N.c.bat+=1;
          lastNew=ITEMS.filter(I=>owned(N,I)&&!before.includes(I.id)).map(I=>I.id); for(const I of ITEMS) if(owned(N,I)) N.got[I.id]=1;   /* queda para las próximas fiestas */ N.nuevo=[...new Set((N.nuevo||[]).concat(lastNew))]; saveProg(); sync(); } } }catch(e){ console.warn('navidad',e); }
      return r; }; }
  if(typeof summary==='function'){ const _sm=summary; summary=function(){ lastNew=[]; const r=_sm.apply(this,arguments);
      try{ if(lastNew.length){ const L=document.querySelector('.wtsL'); if(L) L.insertAdjacentHTML('afterbegin',`<div class="wcard navW"><h3> Adornos de Navidad</h3>${lastNew.map(id=>{ const I=ITEMS.find(x=>x.id===id); return `<div class="wrow"><img class="navTh" src="${thumb(id)}" alt=""><div class="wtx"><b>${I.n}</b><span class="wnew">¡Desbloqueado!</span><br><small>Ya está en tu garaje</small></div></div>`; }).join('')}</div>`); } }catch(e){ console.warn('navidad',e); }
      return r; }; }

  // ================= miniaturas =================
  const TH={};
  function thumb(id){ if(TH[id]) return TH[id]; try{ const S=96, sc=new THREE.Scene(); sc.background=new THREE.Color(0x1d2733); sc.add(new THREE.HemisphereLight(0xffffff,0x445566,.9)); const d=new THREE.DirectionalLight(0xffffff,.8); d.position.set(3,5,4); sc.add(d);
      let o; if(id==='luces'){ o=new THREE.Group(); const kk=K(o); const cols=[0xff4a3a,0x4ad05a,0xffcf3a,0x3a9cff,0xfff0d0]; kk.tube([[-1,.6,0],[-.5,.35,0],[0,.3,0],[.5,.35,0],[1,.6,0]],.02,P(0x1f3a1f,5),20); for(let i=0;i<9;i++){ const x=-.9+i*.225; kk.sph(.07,B(cols[i%5]),x,.32+Math.pow(x,2)*.28-.07,0); } }
      else if(id==='tren'){ o=tren(); o.children.filter(c=>c.isMesh).forEach(c=>o.remove(c)); o.userData.train.cars.forEach((c,i)=>c.position.set(0,0,-i*.42)); }
      else if(id==='bastones'){ o=new THREE.Group(); candyCane(K(o),0,0,0,1,0); } else if(id==='regalos'){ o=regalos(); o.position.set(0,0,-1.8); const w=new THREE.Group(); w.add(o); o=w; } else o=BUILD[id]();
      sc.add(o); const bb=new THREE.Box3().setFromObject(o), c=bb.getCenter(new THREE.Vector3()), sz=bb.getSize(new THREE.Vector3()), R=Math.max(sz.x,sz.y,sz.z)*.95;
      const cam=new THREE.PerspectiveCamera(35,1,.01,100); cam.position.set(c.x+R*.9,c.y+R*.45,c.z+R*1.5); cam.lookAt(c);
      const rt=new THREE.WebGLRenderTarget(S,S), old=renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(sc,cam); const px=new Uint8Array(S*S*4); renderer.readRenderTargetPixels(rt,0,0,S,S,px); renderer.setRenderTarget(old); rt.dispose();
      const cv=document.createElement('canvas'); cv.width=cv.height=S; const x=cv.getContext('2d'), im=x.createImageData(S,S); for(let y=0;y<S;y++) im.data.set(px.subarray((S-1-y)*S*4,(S-y)*S*4),y*S*4); x.putImageData(im,0,0);
      return TH[id]=cv.toDataURL(); }catch(e){ return ''; } }

  // ================= ventana y botón del garaje =================
  const css=document.createElement('style'); css.textContent=`
    #navBox{position:fixed;inset:0;z-index:72;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6)}
    #navBox .card{width:min(760px,96vw);max-height:92vh;overflow:auto;background:rgba(16,22,28,.97);border:2px solid #c9a24a;border-radius:10px;padding:14px 18px;color:#efe7d2;font:500 15px 'Saira Condensed',TWIco,system-ui,sans-serif}
    #navBox h2{margin:0 0 4px;color:#f2c94c;font:800 26px 'Saira Condensed',TWIco,system-ui,sans-serif} #navBox .s{color:#cfc6b0;font-size:14px;margin:0 0 10px}
    #navBox .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}
    #navBox .it{background:rgba(255,255,255,.05);border:1px solid rgba(239,231,210,.15);border-radius:6px;padding:6px;text-align:center;position:relative}
    #navBox .it.lk img{filter:grayscale(1) brightness(.45)} #navBox .it img{width:96px;height:96px;border-radius:4px}
    #navBox .it b{display:block;font-size:14px;line-height:1.1;margin:3px 0} #navBox .it small{color:#cfc6b0;font-size:12.5px}
    #navBox .bar{height:5px;background:rgba(255,255,255,.12);border-radius:3px;margin:4px 6px 2px;overflow:hidden} #navBox .bar i{display:block;height:100%;background:#4caf50}
    #navBox .nw{position:absolute;top:4px;right:4px;background:#d0202a;color:#fff;font-size:11px;padding:1px 5px;border-radius:3px}
    #navBox label{font-size:13px;display:inline-flex;gap:4px;align-items:center;cursor:pointer;margin-top:3px} #navBox .row{display:flex;justify-content:flex-end;margin-top:10px}
    .navTh{width:56px;height:56px;border-radius:4px;margin-right:8px} #hgNav .dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#e53935;margin-left:5px;vertical-align:middle}`;
  document.head.appendChild(css);
  const box=document.createElement('div'); box.id='navBox'; document.body.appendChild(box);
  function open(){ const N=st(); if(!N) return; const nuevo=new Set(N.nuevo||[]);
    box.innerHTML=`<div class="card"><h2> Adornos de Navidad</h2><p class="s">Para decorar tu garaje hasta el 6 de enero. Los tres primeros son de regalo; el resto se gana jugando (cuenta desde que empezó la temporada). Lo que desbloquees queda guardado para las próximas fiestas.</p>
      <div class="grid">${ITEMS.map(I=>{ const ok=owned(N,I), have=I.t?Math.min(I.need,N.c[I.t]|0):0;
        return `<div class="it ${ok?'':'lk'}">${nuevo.has(I.id)?'<span class="nw">Nuevo</span>':''}<img src="${thumb(I.id)}" alt=""><b>${I.n}</b>${I.reg?'<small>Regalo de Navidad</small>':`<small>${TXT[I.t](I.need)}</small><div class="bar"><i style="width:${have/I.need*100}%"></i></div><small>${have} / ${I.need} ${UNIT[I.t]}</small>`}
          ${ok?`<br><label><input type="checkbox" data-id="${I.id}" ${N.off[I.id]?'':'checked'}> Mostrar</label>`:''}</div>`; }).join('')}</div>
      <div class="row"><button class="go" id="navX">Cerrar</button></div></div>`;
    box.style.display='flex'; N.nuevo=[]; N.visto=1; saveProg(); dot();
    box.querySelectorAll('input[data-id]').forEach(c=>c.onchange=()=>{ if(c.checked) delete N.off[c.dataset.id]; else N.off[c.dataset.id]=1; saveProg(); sync(); });
    box.querySelector('#navX').onclick=()=>{ box.style.display='none'; }; box.onclick=e=>{ if(e.target===box) box.style.display='none'; }; }
  window.navidadVer=open; window.NAVIDAD={ITEMS,season,st,sync,thumb,NAV};
  function dot(){ const b=document.getElementById('hgNav'); if(!b) return; const N=st(); b.innerHTML=' Navidad'+(N&&(N.nuevo||[]).length?'<span class="dot"></span>':''); }
  if(typeof renderHangar==='function'){ const _rh=renderHangar; renderHangar=function(){ const r=_rh.apply(this,arguments);
      try{ if(season()&&PROG&&!PROG.train){ const ref=document.getElementById('hgRange')||document.getElementById('hgTut'); if(ref&&!document.getElementById('hgNav')){ ref.insertAdjacentHTML('afterend','<button class="hgB" id="hgNav" title="Adornos de Navidad para tu garaje"></button>'); document.getElementById('hgNav').onclick=open; } dot(); } sync(); }catch(e){}
      return r; }; }
  // la primera vez en la temporada (con el entrenamiento terminado) la ventana se abre sola en el garaje
  if(typeof hgShow==='function'){ const _hs=hgShow; hgShow=function(){ const r=_hs.apply(this,arguments);
      try{ sync(); const N=st(); if(season()&&N&&!N.visto&&!PROG.train) setTimeout(function ab(){ if(hangarOn()&&(typeof LISTO!=='undefined'&&!LISTO.fin||document.querySelector('#gusta,#aviso')||(o=>o&&getComputedStyle(o).display!=='none')(document.getElementById('opBox')))){   /* espera a que se cierre el cartel de opiniones: se tapaban */
         setTimeout(ab,1200); return; } if(document.body.classList.contains('llega')||document.body.classList.contains('taller')||box.style.display==='flex') return; if(typeof hangarOn==='function'&&!hangarOn()) return; open(); },1800); }catch(e){}
      return r; }; }
})();
