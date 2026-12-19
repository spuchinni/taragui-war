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
    T.cuM=new THREE.MeshLambertMaterial({color:0x3e5247}); T.darkM=new THREE.MeshLambertMaterial({color:0x2c2a26});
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
  // caballo de la cuadriga (cobre), mirando a +z; rear = patas de adelante levantadas
  function horse(C,x,z,y,rear,turn){ const G=new THREE.Group(); G.position.set(x,y,z); G.rotation.y=turn;
    const add=(geo,px,py,pz,rx=0,ry=0,rz=0)=>{ const m=new THREE.Mesh(geo); m.position.set(px,py,pz); m.rotation.set(rx,ry,rz); G.add(m); };
    const body=new THREE.SphereGeometry(1,14,10); body.scale(.55,.62,1.25); add(body,0,1.85,0,rear?-.28:-.05);
    const neck=new THREE.CylinderGeometry(.28,.42,1.3,10); add(neck,0,2.55+(rear?.25:0),1.05,-.6);
    const head=new THREE.BoxGeometry(.34,.42,.95); add(head,0,3.15+(rear?.35:0),1.55,-.95);
    const mane=new THREE.BoxGeometry(.1,.45,1.1); add(mane,0,2.85+(rear?.25:0),.8,-.6);
    for(const sx of [-.28,.28]){ const lb=new THREE.CylinderGeometry(.14,.1,1.55,8); add(lb,sx,.85,-.85,.1);   // patas de atrás
      const lf=new THREE.CylinderGeometry(.13,.09,1.5,8); if(rear) add(lf,sx,2.0,1.35,1.35); else add(lf,sx,.85,.9,-.08); }
    const tail=new THREE.CylinderGeometry(.08,.16,1.2,6); add(tail,0,1.55,-1.45,.5);
    G.updateMatrixWorld(true); G.children.forEach(m=>{ const g=m.geometry.clone(); g.applyMatrix4(m.matrixWorld); C.add(g,1,1,true); }); }
  window.puertaBrandeburgo=function(cx,y,cz){
    const T=S(), grp=new THREE.Group(); grp.position.set(cx,y,cz); worldGroup.add(grp);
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
    // cuadriga: carro, Victoria con su asta y 4 caballos (oscurecida por la guerra)
    const qb=qy+1.4;
    { const g=new THREE.BoxGeometry(1.8,1.3,1.6); g.translate(0,qb+.65,-.9); C.add(g,1,1,true);
      for(const sx of [-1,1]){ const w=new THREE.CylinderGeometry(.75,.75,.15,16); w.rotateZ(Math.PI/2); w.translate(sx*1,qb+.75,-1.1); C.add(w,1,1,true); }
      const vb=new THREE.CylinderGeometry(.32,.55,2.2,10); vb.translate(0,qb+2.3,-1.1); C.add(vb,1,1,true);
      const vh=new THREE.SphereGeometry(.28,10,8); vh.translate(0,qb+3.6,-1.1); C.add(vh,1,1,true);
      for(const sx of [-1,1]){ const wg=new THREE.BoxGeometry(.08,1.3,.9); wg.rotateZ(sx*.4); wg.translate(sx*.55,qb+3,-1.35); C.add(wg,1,1,true); }   // alas
      const st=new THREE.CylinderGeometry(.05,.05,3.4,6); st.translate(.55,qb+3.9,-.95); C.add(st,1,1,true);
      const wr=new THREE.TorusGeometry(.45,.08,6,16); wr.translate(.55,qb+5.7,-.95); C.add(wr,1,1,true); }
    [[-2.2,1,0,.08],[-.75,0,0,0],[.75,0,0,0],[2.2,1,0,-.08]].forEach(([x,r,_,t])=>horse(C,x,.9,qb-.05,!!r,t));
    for(const g of C.L){ g.translate(0,-qb,0); g.scale(1.55,1.55,1.55); g.translate(0,qb,0); }   // la cuadriga mide ~5 m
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
    for(const [b,m] of [[B,T.stoneM],[F,T.friezeM],[R,T.reliefM],[C,T.cuM],[D,T.stoneM]]){ const o=b.mesh(m); if(o) grp.add(o); }
    // choque: cada muro con sus dos columnas
    for(const x of XS) pierObs.push({ob:{cx:cx+x,cz,c:1,s:0,hw:1.05,hd:ZC+.95},top:y+TOP+6});
    grp.updateMatrixWorld(true); if(typeof cullAdd==='function') try{ cullAdd(grp,cx,y+12,cz,40,1500); }catch(e){}
    return grp; };
})();
