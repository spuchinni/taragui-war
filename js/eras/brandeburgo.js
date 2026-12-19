/* ---------- Puerta de Brandeburgo (Berlín 1945), hecha por código ----------
   19/12/2026, pedido de Sebastián ("¿eso qué es?": las columnas salían como torres con ventanas y sin el dintel; "buscá en Sketchfab").
   Referencias solo para mirar: "Brandenburg Gate, Germany" de 3dfovea y "Brandenburg Gate" de CyArk.
   Medidas reales: 62,5 m de ancho, 11 m de fondo, 26 m con la cuadriga; 12 columnas dóricas estriadas de 15 m (6 por cara),
   6 muros transversales que dejan 5 pasos, arquitrabe, friso de triglifos y metopas, cornisa, ático con relieves y la cuadriga de cobre.
   Abril de 1945: piedra ennegrecida y picada por las esquirlas, la cuadriga oscura.
   Choque: los 6 muros con sus columnas en pierObs (el edificio "lm" del generador queda chiquito e invisible, indestructible). */
(function(){
  const S=(()=>{ let T=null; return ()=>{ if(T) return T; T={};
    const mk=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; try{ t.anisotropy=renderer.capabilities.getMaxAnisotropy(); }catch(e){} return t; };
    const grime=(x,w,h,k=1)=>{ for(let i=0;i<1400;i++){ const g=Math.random()*40|0; x.fillStyle=`rgba(${70+g},${62+g},${48+g},${.05*k})`; x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*3); }
      for(let i=0;i<26*k;i++){ const X=Math.random()*w, L=h*(.2+Math.random()*.7), g=x.createLinearGradient(0,0,0,L); g.addColorStop(0,'rgba(30,26,22,.28)'); g.addColorStop(1,'rgba(30,26,22,0)'); x.fillStyle=g; x.fillRect(X,Math.random()*h*.3,2+Math.random()*6,L); }   // hollín que chorrea
      for(let i=0;i<40*k;i++){ const X=Math.random()*w, Y=Math.random()*h, r=1.5+Math.random()*4; x.fillStyle='rgba(40,34,28,.55)'; x.beginPath(); x.arc(X,Y,r,0,7); x.fill(); x.fillStyle='rgba(235,225,205,.35)'; x.beginPath(); x.arc(X+r*.4,Y+r*.4,r*.6,0,7); x.fill(); } };   // esquirlas
    // sillares de 2 × 0,8 m (tile de 4 × 4 m)
    T.stone=mk(256,256,(x,w,h)=>{ x.fillStyle='#c9bea2'; x.fillRect(0,0,w,h);
      for(let r=0;r<5;r++){ const y0=r*51.2, off=(r%2)*64; for(let k=-1;k<3;k++){ const X=k*128+off, g=190+Math.random()*24|0; x.fillStyle=`rgb(${g+8},${g},${g-26})`; x.fillRect(X+1,y0+1,126,49); } }
      x.strokeStyle='rgba(70,62,50,.55)'; x.lineWidth=1.5; for(let r=0;r<=5;r++){ x.beginPath(); x.moveTo(0,r*51.2); x.lineTo(w,r*51.2); x.stroke(); }
      for(let r=0;r<5;r++){ const off=(r%2)*64; for(let k=0;k<3;k++){ x.beginPath(); x.moveTo(k*128+off,r*51.2); x.lineTo(k*128+off,r*51.2+51.2); x.stroke(); } }
      grime(x,w,h,1); });
    // friso dórico: 4 triglifos + 4 metopas por tile (tile = 7 m × 1,5 m)
    T.frieze=mk(512,96,(x,w,h)=>{ x.fillStyle='#c4b99c'; x.fillRect(0,0,w,h);
      for(let i=0;i<4;i++){ const X=i*128; x.fillStyle='#a99f84'; x.fillRect(X,0,48,h); x.fillStyle='rgba(50,44,36,.7)'; for(const g of [8,20,32]) x.fillRect(X+g+2,6,6,h-14);
        x.fillStyle='rgba(60,52,40,.35)'; x.fillRect(X+52,12,72,h-24); x.fillStyle='rgba(230,220,200,.35)'; for(let k=0;k<6;k++){ x.beginPath(); x.ellipse(X+70+Math.random()*36,30+Math.random()*36,6+Math.random()*8,9+Math.random()*10,Math.random(),0,7); x.fill(); } }   // relieves de las metopas
      x.fillStyle='rgba(40,34,28,.6)'; x.fillRect(0,h-5,w,5); grime(x,w,h,.6); });
    // relieve del ático (procesión de figuras, gastado): tile 22 m × 2,8 m
    T.relief=mk(512,64,(x,w,h)=>{ x.fillStyle='#bdb294'; x.fillRect(0,0,w,h); x.strokeStyle='rgba(60,52,40,.6)'; x.lineWidth=3; x.strokeRect(3,3,w-6,h-6);
      for(let i=0;i<30;i++){ const X=14+i*16.5; x.fillStyle='rgba(225,215,190,.6)'; x.fillRect(X,18,6,34); x.beginPath(); x.arc(X+3,14,4,0,7); x.fill(); x.fillStyle='rgba(70,60,46,.45)'; x.fillRect(X+6,22,3,28); }
      grime(x,w,h,.5); });
    T.stoneM=new THREE.MeshLambertMaterial({map:T.stone}); T.friezeM=new THREE.MeshLambertMaterial({map:T.frieze}); T.reliefM=new THREE.MeshLambertMaterial({map:T.relief});
    T.cuM=new THREE.MeshLambertMaterial({color:0x4f7a66}); T.darkM=new THREE.MeshLambertMaterial({color:0x2c2a26});
    return T; }; })();
  // uv según la posición (caras de arriba: x,z; costados: el eje horizontal y la altura), en metros / escala
  function wuv(g,su,sv){ g=g.index?g.toNonIndexed():g; const P=g.attributes.position, N=g.attributes.normal, uv=new Float32Array(P.count*2);
    for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i), nx=Math.abs(N.getX(i)), ny=Math.abs(N.getY(i)), nz=Math.abs(N.getZ(i));
      let u,v; if(ny>.7){ u=x/su; v=z/sv; } else if(nx>nz){ u=z/su; v=y/sv; } else { u=x/su; v=y/sv; } uv[i*2]=u; uv[i*2+1]=v; }
    g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); return g; }
  const ni=g=>{ g=g.index?g.toNonIndexed():g; if(!g.attributes.uv) g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2)); return g; };
  function bagOf(){ const L=[]; return { L, box(w,h,d,x,y,z,su=4,sv=4){ const g=new THREE.BoxGeometry(w,h,d); g.translate(x,y,z); L.push(wuv(g,su,sv)); },
      add(g,su=4,sv=4,keepUv){ L.push(keepUv?ni(g):wuv(g,su,sv)); },
      mesh(m){ if(!L.length) return null; const o=new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(L),m); o.castShadow=o.receiveShadow=true; return o; } }; }
  // columna dórica estriada (20 estrías), con éntasis
  function column(B,x,z,y0,H){ const g=new THREE.CylinderGeometry(.8,.92,H,60,8,true), P=g.attributes.position;
    for(let i=0;i<P.count;i++){ const X=P.getX(i), Z=P.getZ(i), Y=P.getY(i), a=Math.atan2(Z,X), r=Math.hypot(X,Z), t=(Y+H/2)/H;
      const ent=1+.035*Math.sin(Math.PI*Math.min(1,t*1.4)), fl=1-.055*Math.pow(Math.max(0,Math.cos(a*20)),.6); P.setX(i,Math.cos(a)*r*ent*fl); P.setZ(i,Math.sin(a)*r*ent*fl); }
    g.computeVertexNormals(); g.translate(x,y0+H/2,z); B.add(g,3,4);
    const e=new THREE.CylinderGeometry(1.02,.82,.45,28); e.translate(x,y0+H+.22,z); B.add(e,3,1);       // equino
    B.box(2.15,.42,2.15,x,y0+H+.66,z,3,1);                                                              // ábaco
    B.box(2.0,.35,2.0,x,y0-.17,z,3,1); }                                                                // plinto
  // ---- cuadriga (2.ª versión, 19/12/2026: "no se entiende lo que hay arriba") ----
  // pieza cilíndrica entre dos puntos
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  function seg(a,b,r1,r2,n=8){ const d=new THREE.Vector3().subVectors(b,a), L=d.length(), g=new THREE.CylinderGeometry(r2,r1,L,n); g.translate(0,L/2,0);
    g.applyMatrix4(new THREE.Matrix4().compose(a,new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d.normalize()),V3(1,1,1))); return g; }
  const ball=(x,y,z,sx,sy,sz)=>{ const g=new THREE.SphereGeometry(1,14,10); g.scale(sx,sy,sz); g.translate(x,y,z); return g; };
  // caballo a escala real (~2,6 m de largo, 1,9 de cruz), mirando a +z, cascos en y=0; rear = manos levantadas
  function horseG(rear,headTurn){ const L=[];
    L.push(ball(0,1.55,0,.6,.66,1.2), ball(0,1.62,.92,.58,.68,.6), ball(0,1.64,-.92,.62,.66,.62));            // cuerpo, pecho, anca
    const nb=V3(0,1.9,1.05), nt=V3(headTurn*.25,2.85,1.62); L.push(seg(nb,nt,.44,.27,10));                      // cuello arqueado
    { const g=new THREE.BoxGeometry(.12,.3,1.25); g.rotateX(-.95); g.translate(headTurn*.12,2.5,1.25); L.push(g); }   // crin
    const hb=V3(headTurn*.28,2.98,1.7), hm=V3(headTurn*.42,2.55,2.25); L.push(seg(hb,hm,.25,.14,10));               // cabeza
    L.push(ball(hm.x,hm.y,hm.z,.15,.13,.15));                                                                      // hocico
    for(const sx of [-1,1]){ const e=new THREE.ConeGeometry(.06,.22,6); e.translate(hb.x+sx*.11,hb.y+.2,hb.z-.05); L.push(e); }   // orejas
    for(const sx of [-1,1]){ const x=sx*.3;
      const hip=V3(x,1.45,-1.0), hock=V3(x,.62,-1.3), hh=V3(x,.02,-1.15); L.push(seg(hip,hock,.22,.12),seg(hock,hh,.09,.08),seg(hh,V3(x,0,-1.1),.1,.11));
      const sh=V3(x*.95,1.35,1.0);
      if(rear){ const kn=V3(x*.95,1.45,1.65), ft=V3(x*.95,.95,1.85); L.push(seg(sh,kn,.18,.11),seg(kn,ft,.09,.08),ball(ft.x,ft.y,ft.z,.1,.09,.1)); }
      else { const kn=V3(x*.95,.62,1.12), ft=V3(x*.95,0,1.12); L.push(seg(sh,kn,.18,.1),seg(kn,ft,.09,.09),seg(ft,V3(x*.95,0,1.15),.1,.11)); } }
    L.push(seg(V3(0,1.75,-1.45),V3(0,.95,-1.95),.12,.05));                                                         // cola
    if(rear) for(const g of L){ g.translate(0,0,1.1); g.rotateX(-.2); g.translate(0,0,-1.1); }                       // se para sobre las patas de atrás
    return L; }
  function quadriga(C,y){ // 4 caballos de frente (+z), carro detrás y la Victoria con alas y el asta
    [[-2.7,1,.1,.18],[-.9,0,.02,.05],[.9,0,-.02,-.05],[2.7,1,-.1,-.18]].forEach(([x,r,ht,yaw])=>{
      for(const g of horseG(!!r,ht)){ g.rotateY(yaw); g.translate(x,y,.6); C.add(g,1,1,true); } });
    for(const sx of [-1,1]){ C.add(seg(V3(sx*.5,y+1.05,-2.2),V3(sx*1.4,y+1.55,.2),.05,.05,6),1,1,true); }          // varas
    // carro de dos ruedas con el frente curvo
    { const g=new THREE.CylinderGeometry(1.05,1.05,1.4,18,1,true,-Math.PI*.55,Math.PI*1.1); g.translate(0,y+1.25,-2.4); C.add(g,1,1,true);
      const f=new THREE.BoxGeometry(2.1,.12,1.4); f.translate(0,y+.6,-2.7); C.add(f,1,1,true); }
    for(const sx of [-1,1]){ const t=new THREE.TorusGeometry(.78,.07,6,24); t.rotateY(Math.PI/2); t.translate(sx*1.15,y+.8,-2.7); C.add(t,1,1,true);
      for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; C.add(seg(V3(sx*1.15,y+.8,-2.7),V3(sx*1.15,y+.8+Math.sin(a)*.76,-2.7+Math.cos(a)*.76),.035,.035,5),1,1,true); } }
    // Victoria: túnica larga, torso, cabeza con corona, alas abiertas, brazo con el asta y el estandarte con la corona de laurel
    const vz=-2.6, vy=y+.66;
    { const g=new THREE.LatheGeometry([[0,0],[.55,0],[.5,.8],[.38,1.6],[.3,2.2],[.24,2.55],[0,2.6]].map(p=>new THREE.Vector2(p[0],p[1])),14); g.translate(0,vy,vz); C.add(g,1,1,true); }
    C.add(ball(0,vy+2.85,vz,.17,.2,.17),1,1,true);
    for(const sx of [-1,1]){ const sh=new THREE.Shape(); sh.moveTo(0,0); sh.bezierCurveTo(.5,.4,1.1,1.4,1.0,2.4); sh.lineTo(.7,2.1); sh.lineTo(.6,1.5); sh.lineTo(.35,1.0); sh.lineTo(.15,.5); sh.lineTo(0,0);
      const g=new THREE.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:false}); g.scale(sx,1,1); g.rotateY(sx*.5); g.translate(sx*.15,vy+1.9,vz-.25); C.add(g,1,1,true); }
    C.add(seg(V3(.28,vy+2.35,vz),V3(.75,vy+3.1,vz+.2),.07,.06),1,1,true);                                          // brazo
    C.add(seg(V3(.8,vy+1.2,vz+.25),V3(.8,vy+5.2,vz+.25),.045,.045,6),1,1,true);                                    // asta
    { const t=new THREE.TorusGeometry(.42,.07,6,18); t.translate(.8,vy+4.7,vz+.25); C.add(t,1,1,true);             // corona de laurel
      const cb=new THREE.BoxGeometry(.5,.12,.05); cb.translate(.8,vy+4.7,vz+.25); C.add(cb,1,1,true); const cv=new THREE.BoxGeometry(.12,.5,.05); cv.translate(.8,vy+4.7,vz+.25); C.add(cv,1,1,true);
      for(const sx of [-1,1]){ const w=new THREE.BoxGeometry(.45,.08,.12); w.rotateZ(sx*.5); w.translate(.8+sx*.25,vy+5.35,vz+.25); C.add(w,1,1,true); }   // águila arriba
      C.add(ball(.8,vy+5.3,vz+.25,.1,.14,.1),1,1,true); }
    C.add(seg(V3(-.28,vy+2.2,vz),V3(-.7,vy+1.8,vz+.9),.06,.05),1,1,true); }                                       // brazo con las riendas
  window.puertaBrandeburgo=function(cx,y,cz){
    const T=S(), grp=new THREE.Group(); grp.position.set(cx,y,cz); grp.userData.ruF=1; worldGroup.add(grp);   // ruF: ruinas.js no la tira
    const B=bagOf(), F=bagOf(), R=bagOf(), C=bagOf(), D=bagOf();
    const WW=3.0, XS=(()=>{ const a=5.65/2+WW/2, b=a+WW+3.8, c=b+WW+3.8; return [-c,-b,-a,a,b,c]; })(), ZC=4.75, Y0=.35, CH=13.4, TOP=Y0+CH+.87;   // TOP = arriba del ábaco (~14,6 m)
    for(const x of XS){ B.box(2.6,.35,11.4,x,.17,0,4,1);                                              // basamento de cada muro (los pasos quedan al ras)
      B.box(WW-.9,TOP-Y0,2*ZC-1.1,x,Y0+(TOP-Y0)/2,0);                                                  // muro transversal
      for(const sx of [-1,1]){ B.box(.12,.35,7,x+sx*(WW/2-.4),Y0+3.2,0,4,1); B.box(.12,.35,7,x+sx*(WW/2-.4),Y0+11.5,0,4,1); }   // impostas
      for(const sz of [-1,1]) column(B,x,sz*ZC,Y0,CH);
      for(const sx of [-1,1]){ const g=new THREE.BoxGeometry(.06,3.4,4.6); g.translate(x+sx*(WW/2-.42),Y0+6.5,0); R.add(g,4.6,3.4); } }   // relieves en los pasos
    const W=2*XS[5]+2.6, DPT=2*ZC+2.3;
    B.box(W,1.35,DPT,0,TOP+.67,0,4,4);                                                                // arquitrabe
    { const g=new THREE.BoxGeometry(W,1.55,DPT-.3); g.translate(0,TOP+1.35+.77,0); F.add(g,7,1.55); }  // friso
    const cz0=TOP+2.9; B.box(W+1.2,.28,DPT+1,0,cz0+.14,0,4,1); B.box(W+.8,.38,DPT+.7,0,cz0+.47,0,4,1);   // cornisa
    const at=cz0+.66; B.box(W-.4,1.9,DPT-.8,0,at+.95,0);                                               // ático
    { const g=new THREE.BoxGeometry(17,2.8,DPT-.3); g.translate(0,at+1.9+1.4,0); R.add(g,17,2.8); }   // ático central con relieves
    B.box(18,.3,DPT,0,at+1.9+2.8+.15,0,4,1);
    const qy=at+1.9+2.8+.3; B.box(12,.8,7.4,0,qy+.4,0,4,1); B.box(10,.6,6.4,0,qy+1.1,0,4,1);         // escalones de la cuadriga
    // cuadriga: 4 caballos, carro y la Victoria (~6 m con el asta); cobre con verdín
    const qb=qy+1.4; quadriga(C,qb);
    // alas laterales (Torhäuser): pórtico dórico chico a cada lado, como en 1945
    const xw=XS[5]+1.3+6.2;
    for(const sx of [-1,1]){ const x0=sx*xw; B.box(10.5,.3,15,x0,.15,0,4,1); B.box(7.2,7.2,11,x0+sx*1.2,.3+3.6,0);
      for(const sz of [-1,1]){ for(let i=0;i<4;i++){ const g=new THREE.CylinderGeometry(.36,.42,6.2,24); g.translate(x0-4.2*sx*0+(-4.05+i*2.7)*1,.3+3.1,sz*6.6); B.add(g,2,4); } }
      B.box(11,.9,15,x0,.3+6.2+.45,0,4,1); B.box(11.4,.3,15.4,x0,.3+7.1+.15,0,4,1);
      { const g=new THREE.CylinderGeometry(.01,1,1,4,1); g.rotateY(Math.PI/4); g.scale(11*.72,1.6,15*.72); g.translate(x0,.3+7.4+.8,0); B.add(g,4,2); }   // techo a cuatro aguas bajo
      pierObs.push({ob:{cx:cx+x0,cz,c:1,s:0,hw:5.4,hd:7.2},top:y+9}); }
    // escombros chicos al pie (abril de 1945)
    for(let i=0;i<26;i++){ const s=.3+Math.random()*.7, g=new THREE.BoxGeometry(s,s*.6,s*1.2); g.rotateY(Math.random()*3); g.rotateX(Math.random()*.6);
      const x=XS[i%6]+(Math.random()-.5)*5, z=(Math.random()<.5?-1:1)*(6.5+Math.random()*3); g.translate(x,s*.25,z); D.add(g,2,2); }
    for(const [b,m] of [[B,T.stoneM],[F,T.friezeM],[R,T.reliefM],[C,T.cuM],[D,T.stoneM]]){ const o=b.mesh(m); if(o){ grp.add(o); if(b!==D) houseMeshes.push(o); } }   // frenan los proyectiles
    // choque: cada muro con sus dos columnas
    for(const x of XS) pierObs.push({ob:{cx:cx+x,cz,c:1,s:0,hw:1.05,hd:ZC+.95},top:y+TOP+6});
    grp.updateMatrixWorld(true); if(typeof cullAdd==='function') try{ cullAdd(grp,cx,y+12,cz,40,1500); }catch(e){}
    return grp; };
})();
