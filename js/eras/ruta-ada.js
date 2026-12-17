/* ---------- Ruta 12: semis de ADA en el tránsito y obra vial frente al aeropuerto (10/12/2026, pedido de Sebastián) ----------
   Todo por código, con referencias solo para mirar:
   · Tractor: "Animated European Semi Truck" de misterbean en RenderHub (cabina europea de techo alto, azul, parrilla negra de listones,
     faros LED, luces en el techo, paragolpes negro con escalones, espejos dobles, deflectores, tanques de aluminio, quinta rueda,
     guardabarros traseros sobre las duales). Sin marca.
   · Semirremolque de 3 ejes con barandas grises y lona azul con el logo de ADA Logística (el de camion.js redibujado en la lona).
   · Obra vial (Sketchfab): "Caterpillar 140H Motor Grader" de arxwizard, "Road Roller" de thesidekick, "Hitachi excavator" de thesidekick
     y "Hyundai HL975A Wheel loader" de thesidekick; sin marcas.
   `rutaADA.cab(K,o)` arma la cabina (la usa también el chasis del predio en ada.js). Adelante = +z. */
(()=>{
  const MC=new Map(), M=(c,o)=>{ const k=c+'|'+(o?JSON.stringify(o):''); let m=MC.get(k); if(!m){ m=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})); MC.set(k,m); } return m; };
  const LB=c=>{ const k='b'+c; let m=MC.get(k); if(!m){ m=new THREE.MeshBasicMaterial({color:c}); MC.set(k,m); } return m; };
  const GLS=()=>(typeof glassMat!=='undefined'?glassMat:M(0x1d2a33));
  // juego de primitivas que manda cada geometría a un destino (malla suelta en un grupo, o el juntador de ada.js)
  function Kit(sink,mtx){ const K={
    add(g,m){ if(mtx) g.applyMatrix4(mtx); sink(g,m); },
    box(w,h,d,x,y,z,m,rx,ry,rz){ const g=new THREE.BoxGeometry(w,h,d); if(rz) g.rotateZ(rz); if(rx) g.rotateX(rx); if(ry) g.rotateY(ry); g.translate(x,y,z); K.add(g,m); },
    cyl(rt,rb,h,x,y,z,m,seg=12,rx,rz,open,t0,tl){ const g=new THREE.CylinderGeometry(rt,rb,h,seg,1,!!open,t0||0,tl||Math.PI*2); if(rz) g.rotateZ(rz); if(rx) g.rotateX(rx); g.translate(x,y,z); K.add(g,m); },
    wx(r,w,x,y,z,m,seg=14){ K.cyl(r,r,w,x,y,z,m,seg,0,Math.PI/2); },                          // cilindro con el eje en x (ruedas, rodillos)
    wz(r,l,x,y,z,m,seg=12){ K.cyl(r,r,l,x,y,z,m,seg,Math.PI/2); },                            // con el eje en z (tanques)
    // perfil de costado (z, y) extruido de ancho w centrado en x
    ext(pts,w,x,m,bev){ const sh=new THREE.Shape(); pts.forEach(([u,v],i)=>i?sh.lineTo(u,v):sh.moveTo(u,v)); sh.closePath();
      const b=bev||0, g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.02,w-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:6});
      g.rotateY(-Math.PI/2); g.translate(x+(w-2*b)/2,0,0); g.computeVertexNormals(); K.add(g,m); },
    // corte (x, y) extruido a lo largo de z, de z0 a z1
    sec(pts,z0,z1,m,curve){ const sh=new THREE.Shape(); pts.forEach((p,i)=>{ if(p.q) sh.quadraticCurveTo(p.q[0],p.q[1],p.x,p.y); else i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]); }); sh.closePath();
      const g=new THREE.ExtrudeGeometry(sh,{depth:Math.abs(z1-z0),bevelEnabled:false,curveSegments:curve||6}); g.translate(0,0,Math.min(z0,z1)); K.add(g,m); },
    tube(a,b,r,m,seg=6){ const A=new THREE.Vector3(...a), B=new THREE.Vector3(...b), d=B.clone().sub(A), L=d.length(); const g=new THREE.CylinderGeometry(r,r,L,seg);
      g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()))); g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2); K.add(g,m); },
    // rueda de camión: cubierta, llanta con aro y buje (dual = dos cubiertas)
    wheel(x,y,z,r,w,rim,dual){ const sd=Math.sign(x)||1; for(const o of dual?[0,-(w+.04)]:[0]){ const xx=x+sd*o; K.wx(r,w,xx,y,z,M(0x17181a),18); K.wx(r*.97,w*.7,xx,y,z,M(0x26272a),18); }
      K.wx(r*.6,.03,x+sd*(w/2+.005),y,z,rim||M(0xb9bdc1),16); K.wx(r*.3,.05,x+sd*(w/2+.02),y,z,M(0x5a5e62),10); K.wx(r*.12,.08,x+sd*(w/2+.04),y,z,M(0x8a8e92),8);
      for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; K.box(.025,.04,.04,x+sd*(w/2+.03),y+Math.cos(a)*r*.22,z+Math.sin(a)*r*.22,M(0xd0d3d6)); } }
  }; return K; }
  const toGroup=G=>(g,m)=>{ const me=new THREE.Mesh(g,m); me.castShadow=true; me.receiveShadow=true; G.add(me); };

  // ================= cabina europea de techo alto (como la de la referencia) =================
  // o: {zF: frente, col: color, W: ancho}; piso a 1,15 m, techo a 3,95 m; eje delantero en zF-1,38
  function cab(K,o){ const zF=o.zF||0, W=o.W||2.48, col=M(o.col||0x1f4fa8), blk=M(0x151618), dk=M(0x2c2f33), gry=M(0x5d6166), led=LB(0xf4f6ff), amb=LB(0xffa22a), red=LB(0xd0241c);
    const P=[[0,1.12],[.07,1.2],[.08,2.02],[.02,2.24],[-.26,3.08],[-.33,3.2],[-.47,3.84],[-.62,3.95],[-2.22,3.95],[-2.3,3.86],[-2.3,1.12]];
    K.ext(P.map(([u,v])=>[zF+u,v]),W,0,col,.05);
    // parrilla negra de listones, faja azul arriba con el emblema
    K.box(W-.42,.86,.06,0,1.6,zF+.11,blk); for(let i=0;i<6;i++) K.box(W-.55,.045,.05,0,1.25+i*.135,zF+.15,dk);
    K.box(W-.6,.06,.05,0,2.03,zF+.11,gry); K.cyl(.09,.09,.04,0,2.13,zF+.08,M(0xcfd3d6),14,Math.PI/2);
    // esquinas negras de la trompa (deflectores) y parantes
    for(const sd of [-1,1]){ K.box(.08,1.0,.32,sd*(W/2-.02),1.6,zF-.05,blk); K.box(.07,.95,.12,sd*(W/2-.05),2.65,zF-.15,blk,-.3); }
    // parabrisas tumbado, visera
    K.box(W-.28,.86,.05,0,2.66,zF-.11,GLS(),-.3); K.box(W-.2,.07,.3,0,3.2,zF-.36,blk);
    // paragolpes negro: faros LED en las puntas, antinieblas, escalón del medio, labio de abajo
    K.box(W+.02,.5,.42,0,.86,zF-.06,dk); K.box(W-.1,.12,.3,0,.56,zF-.02,blk); K.box(.9,.06,.28,0,1.04,zF+.12,blk);
    for(const sd of [-1,1]){ K.box(.56,.17,.05,sd*.88,1.0,zF+.15,led); K.box(.5,.03,.05,sd*.88,1.11,zF+.15,amb); K.box(.16,.1,.05,sd*.95,.72,zF+.15,led);
      K.box(.3,.06,.24,sd*(W/2-.2),.62,zF+.1,blk); }                                              // escalones de las puntas
    // luces del techo: barra blanca adelante y marcadores naranjas
    for(let i=-2;i<=2;i++) K.box(.22,.09,.12,i*.34,3.99,zF-.72,led); for(const sd of [-1,1]) K.box(.1,.07,.08,sd*1.05,3.99,zF-.68,amb);
    K.box(.8,.06,.6,0,3.98,zF-1.5,dk);                                                           // escotilla
    for(const sd of [-1,1]){ const x=sd*(W/2+.005);
      K.box(.03,.74,.9,x,2.67,zF-.82,GLS());                                                     // ventanilla de la puerta
      K.box(.025,.42,.25,x,2.62,zF-.28,GLS());                                                   // ventanita de adelante
      K.box(.028,2.0,.03,x,2.2,zF-1.31,dk); K.box(.028,.03,1.0,x,1.22,zF-.82,dk);                 // juntas de la puerta
      K.box(.04,.05,.18,x+sd*.02,2.02,zF-1.18,gry);                                              // manija
      // espejos: brazo desde el parante y dos espejos
      K.tube([sd*(W/2),2.95,zF-.3],[sd*(W/2+.36),3.0,zF-.12],.025,blk); K.tube([sd*(W/2),2.3,zF-.3],[sd*(W/2+.36),2.35,zF-.12],.025,blk);
      K.box(.09,.55,.25,sd*(W/2+.4),2.68,zF-.1,blk); K.box(.08,.24,.22,sd*(W/2+.38),2.22,zF-.1,blk);
      // escalones de la puerta, deflector de atrás, guardabarros delantero
      K.box(.3,.05,.62,sd*(W/2-.15),.62,zF-.95,blk); K.box(.3,.05,.62,sd*(W/2-.15),.98,zF-.95,blk); K.box(.04,.5,.66,sd*(W/2-.02),.8,zF-.95,dk);
      K.box(.05,1.85,.55,sd*(W/2+.02),2.95,zF-2.12,col); K.box(.03,1.85,.05,sd*(W/2+.04),2.95,zF-1.86,dk);
      K.cyl(.68,.68,.5,sd*(W/2-.24),.53,zF-1.38,blk,16,0,Math.PI/2,true,0,Math.PI); }
    // parte de atrás de la cabina: tomas de aire y mangueras roja y amarilla al semi
    K.box(1.4,1.6,.12,0,2.0,zF-2.36,dk); K.cyl(.1,.1,1.3,-.55,1.9,zF-2.42,M(0x2a2d31),8);
  }


  // ================= ploteo de ADA (10/12/2026, fotos de la Fiat Strada que pasó Sebastián: "ese es el ploteo de ADA"; todas las unidades son blancas) =================
  // Blanco, faja azul abajo con una línea roja encima, el logo azul (letras ADA + "Logística Regional del Nea") sobre el blanco, teléfono y provincias en blanco
  // sobre el azul, "www.adalogistica.com" en azul y flechitas rojas y azules. Texturas en canvas, cacheadas.
  const AZ='#1d4fa0', RJ='#d9242b';
  function adaLogo(g,cx,cy,h,col,sub,sa){ const s=h/398; g.save(); g.translate(cx-683*s/2,cy-398*s/2); g.scale(s,s); g.translate(-235,-117); g.fillStyle=col;
    g.beginPath(); g.moveTo(235,515); g.lineTo(298,117); g.lineTo(390,117); g.lineTo(448,458); g.lineTo(585,458); g.quadraticCurveTo(612,458,612,430);
    g.lineTo(612,205); g.quadraticCurveTo(612,172,580,172); g.lineTo(548,172); g.lineTo(548,418); g.lineTo(482,418); g.lineTo(482,117); g.lineTo(605,117);
    g.quadraticCurveTo(678,117,678,190); g.lineTo(678,440); g.quadraticCurveTo(678,515,605,515); g.lineTo(390,515); g.lineTo(342,222); g.lineTo(295,515); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(700,515); g.lineTo(765,117); g.lineTo(855,117); g.lineTo(918,515); g.lineTo(857,515); g.lineTo(808,222); g.lineTo(760,515); g.closePath(); g.fill(); g.restore();
    g.fillStyle=col; g.textAlign='center'; g.textBaseline='top';
    if(sub){ g.font=`${Math.round(h*.2)}px Arial,sans-serif`; g.fillText('Logística Regional del Nea',cx,cy+h*.56); }
    if(sa){ g.font=`${Math.round(h*.13)}px Arial,sans-serif`; g.fillText('S.A.',cx+683*s/2+h*.08,cy+h*.36); } }
  const chev=(g,x,y,h,col,dir)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(x,y); g.lineTo(x+h*.45*dir,y+h/2); g.lineTo(x,y+h); g.lineTo(x+h*.22*dir,y+h); g.lineTo(x+h*.67*dir,y+h/2); g.lineTo(x+h*.22*dir,y); g.closePath(); g.fill(); };
  const PC={}, pmat=(k,w,h,fn)=>PC[k]||(PC[k]=(()=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); fn(g,w,h);
    const t=new THREE.CanvasTexture(c); t.anisotropy=8; return new THREE.MeshLambertMaterial({map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,alphaTest:.02}); })());
  // costado de la camioneta (Strada doble cabina: 4,5 × 0,67 m desde la cola; ruedas en ±1,35): fl = el frente queda a la izquierda de la imagen
  function plotStrada(fl){ return pmat('str'+fl,2048,306,(g,w,h)=>{ const px=w/4.5, X=x=>fl?(2.26-x)*px:(x+2.24)*px, Y=y=>h-(y-.33)*h/.67;
      g.fillStyle=AZ; g.fillRect(0,Y(.66),w,Y(.36)-Y(.66)); g.fillStyle=RJ; g.fillRect(0,Y(.71),w,Y(.66)-Y(.71));
      // la faja sube un poco hacia la cola (como la foto)
      g.fillStyle=RJ; g.beginPath(); g.moveTo(X(-2.24),Y(.76)); g.lineTo(X(-1.6),Y(.71)); g.lineTo(X(-2.24),Y(.71)); g.fill();
      adaLogo(g,X(.72),Y(.84),(Y(.74)-Y(.9)),AZ,true,false);
      g.fillStyle='#fff'; g.textAlign='left'; g.textBaseline='middle'; const fs=Math.round(h*.075); g.font=`bold ${fs}px Arial,sans-serif`;
      const tx=X(fl?1.05:.38); g.fillText('TEL. 3794 62-4903',tx,Y(.61)); g.font=`bold ${Math.round(fs*.9)}px Arial,sans-serif`;
      g.fillText('Corrientes  /  Chaco',tx,Y(.545)); g.fillText('Formosa  /  Misiones',tx,Y(.485)); g.fillText('Santa Fé',tx+fs*3.2,Y(.425));
      g.fillStyle=AZ; g.font=`bold ${Math.round(h*.075)}px Arial,sans-serif`; g.textAlign='center'; g.fillText('www.adalogistica.com',X(-1.55),Y(.79));
      const d=fl?-1:1; for(const [x,y,c] of [[.95,.93,AZ],[.62,.9,RJ],[.25,.94,AZ],[-.05,.91,RJ],[-.42,.95,AZ],[-.62,.9,RJ],[-.82,.93,RJ],[-.98,.88,AZ],[1.12,.89,AZ]]) chev(g,X(x),Y(y),h*.07,c,d);
      // huecos de las ruedas (que se vean los guardabarros negros)
      g.globalCompositeOperation='destination-out'; for(const x of [-1.35,1.35]){ g.beginPath(); g.arc(X(x),Y(.34),.47*px,0,Math.PI*2); g.fill(); } g.globalCompositeOperation='source-over'; }); }
  const plotHood=()=>pmat('hood',512,300,(g,w,h)=>{ adaLogo(g,w*.47,h*.38,h*.5,AZ,true,true); });
  const plotTail=()=>pmat('tail',512,290,(g,w,h)=>{ g.fillStyle='#f4f5f3'; g.fillRect(0,0,w,h);
      g.fillStyle=RJ; g.fillRect(0,h*.58,w,h*.08); g.fillStyle=AZ; g.fillRect(0,h*.66,w,h*.34);
      adaLogo(g,w*.78,h*.24,h*.2,AZ,true,false); g.fillStyle=AZ; g.font=`bold ${Math.round(h*.065)}px Arial,sans-serif`; g.textAlign='left'; g.textBaseline='middle'; g.fillText('www.adalogistica.com',w*.04,h*.5);
      g.fillStyle='#d8dbde'; g.fillRect(w*.38,h*.33,w*.22,h*.04);
      g.fillStyle='#fff'; g.font=`bold ${Math.round(h*.075)}px Arial,sans-serif`; g.fillText('TEL. 3794 62-4903',w*.05,h*.75);
      g.font=`bold ${Math.round(h*.06)}px Arial,sans-serif`; g.fillText('Corrientes / Chaco / Formosa / Misiones / Santa Fé',w*.05,h*.88); });
  const plotFront=()=>pmat('front',512,128,(g,w,h)=>{ g.fillStyle=AZ; g.fillRect(0,h*.45,w,h*.55); g.fillStyle=RJ; g.fillRect(0,h*.2,w*.24,h*.25); g.fillRect(w*.76,h*.2,w*.24,h*.25);
      g.fillStyle='#16171a'; g.beginPath(); g.moveTo(w*.22,0); g.lineTo(w*.78,0); g.lineTo(w*.72,h*.8); g.lineTo(w*.28,h*.8); g.closePath(); g.fill();
      g.fillStyle='#2a2c30'; for(let i=1;i<6;i++) g.fillRect(w*.27,h*i*.13,w*.46,h*.03); });
  // camiones: costado de la cabina (puerta, 2 × 1,2 m desde el piso de la cabina) y el logo arriba del parabrisas
  function plotCab(fl){ return pmat('cab'+fl,1024,614,(g,w,h)=>{ const X=f=>fl?f*w:(1-f)*w;   // f: 0 = frente, 1 = atrás
      g.fillStyle=AZ; g.fillRect(0,h*.66,w,h*.34); g.fillStyle=RJ; g.fillRect(0,h*.6,w,h*.06);
      adaLogo(g,X(.42),h*.28,h*.3,AZ,true,false);
      g.fillStyle='#fff'; g.textBaseline='middle'; g.textAlign='center'; g.font=`bold ${Math.round(h*.085)}px Arial,sans-serif`; g.fillText('TEL. 3794 62-4903',X(.42),h*.75);
      g.font=`bold ${Math.round(h*.06)}px Arial,sans-serif`; g.fillText('Corrientes / Chaco / Formosa / Misiones / Santa Fé',X(.45),h*.88);
      const d=fl?1:-1; for(const [f,y,c] of [[.8,.1,AZ],[.86,.2,RJ],[.92,.08,RJ],[.95,.3,AZ],[.82,.4,RJ]]) chev(g,X(f),h*y,h*.07,c,d); }); }
  const plotRoof=()=>pmat('roof',512,200,(g,w,h)=>{ adaLogo(g,w/2,h*.4,h*.55,AZ,true,false); });
  // calcos de la cabina europea en un grupo (adelante = +z, frente en zF)
  function cabDecals(G,zF,W){ for(const sd of [-1,1]){ const m=new THREE.Mesh(new THREE.PlaneGeometry(2.0,1.2),plotCab(sd>0)); m.position.set(sd*(W/2+.012),1.75,zF-1.25); m.rotation.y=sd*Math.PI/2; G.add(m); }
    { const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.74),plotRoof()); m.position.set(0,3.52,zF-.36); m.rotation.x=-.22; G.add(m); } return G; }

  // ================= tractor 4x2 (chasis, tanques, quinta rueda, ejes) =================
  function tractor(K,o){ const zF=o.zF, K5=o.k5, blk=M(0x151618), dk=M(0x2c2f33), alu=M(0xc4c8cc), red=LB(0xd0241c), amb=LB(0xffa22a);
    cab(K,{zF,col:o.col,W:2.48});
    const zA=zF-1.38, zR=zA-3.7;
    for(const sd of [-1,1]) K.box(.12,.3,zF-zR+1.0,sd*.46,.98,(zF-.2+zR-.8)/2,blk);              // largueros
    for(const sd of [-1,1]){ K.box(.42,.5,1.5,sd*.98,.86,zA-1.55,alu); K.box(.44,.06,1.52,sd*.98,1.12,zA-1.55,M(0x9ea3a8));   // tanques de aluminio
      K.box(.04,.46,1.4,sd*1.2,.86,zA-1.55,M(0xd8dcdf)); for(const z of [-1.0,-2.1]) K.box(.46,.52,.05,sd*.98,.86,zA+z,blk);
      K.box(.06,.36,1.4,sd*1.22,.62,zR+1.45,blk); }                                             // faldón negro entre tanque y rueda
    K.box(.5,.42,.6,.98,.86,zR+1.5,blk);                                                          // caja de baterías
    K.box(1.55,.14,1.3,0,1.27,K5,M(0x6e7378)); K.box(.5,.1,.5,0,1.36,K5-.45,M(0x2c2f33));       // quinta rueda
    for(const sd of [-1,1]){ K.cyl(.72,.72,.66,sd*.9,.53,zR,blk,16,0,Math.PI/2,true,Math.PI*.05,Math.PI*.9);   // guardabarros de las duales
      K.box(.6,.5,.03,sd*.9,.45,zR-.78,blk); K.box(.1,.16,.04,sd*1.05,.98,zR-.98,red); K.box(.1,.08,.04,sd*.9,.98,zR-.98,amb); }
    K.box(2.3,.12,.12,0,.62,zR-.95,blk);
    K.wheel(-1.06,.53,zA,.53,.32,null,false); K.wheel(1.06,.53,zA,.53,.32,null,false);
    K.wheel(-1.07,.53,zR,.53,.3,M(0x8f9397),true); K.wheel(1.07,.53,zR,.53,.3,M(0x8f9397),true);
  }

  // ================= textura de la lona de ADA (azul, con el logo grande) =================
  let LT=null, LTR=null;
  function lonaCanvas(w,h,full){ const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d');
    g.fillStyle='#1f4f9e'; g.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=w/40){ g.fillStyle='rgba(8,25,60,.22)'; g.fillRect(i,0,w/160,h); g.fillStyle='rgba(150,190,240,.12)'; g.fillRect(i+w/110,0,w/300,h); }   // pliegues
    for(let i=w/26;i<w;i+=w/13){ g.fillStyle='rgba(230,230,215,.85)'; g.fillRect(i,h*.04,2,h*.92); }                                         // sogas
    g.fillStyle='rgba(255,255,255,.95)'; g.fillRect(0,h-6,w,4);
    const S=h/560*(full?1:.8), ox=full?w*.06:w*.5-245*S, oy=h*.08;
    // letras del logo (A sin travesaño, D unida a la primera A): mismo trazado que camion.js
    g.save(); g.translate(ox,oy); g.scale(S*.78,S*.78); g.translate(-235,-117); g.fillStyle='#ffffff';
    g.beginPath(); g.moveTo(235,515); g.lineTo(298,117); g.lineTo(390,117); g.lineTo(448,458); g.lineTo(585,458); g.quadraticCurveTo(612,458,612,430);
    g.lineTo(612,205); g.quadraticCurveTo(612,172,580,172); g.lineTo(548,172); g.lineTo(548,418); g.lineTo(482,418); g.lineTo(482,117); g.lineTo(605,117);
    g.quadraticCurveTo(678,117,678,190); g.lineTo(678,440); g.quadraticCurveTo(678,515,605,515); g.lineTo(390,515); g.lineTo(342,222); g.lineTo(295,515); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(700,515); g.lineTo(765,117); g.lineTo(855,117); g.lineTo(918,515); g.lineTo(857,515); g.lineTo(808,222); g.lineTo(760,515); g.closePath(); g.fill(); g.restore();
    g.fillStyle='#5aa8ff'; for(const x of [560,650]){ const X=ox+x*S*.78, Y=oy; g.beginPath(); g.moveTo(X,Y+40*S); g.lineTo(X+40*S,Y+40*S); g.lineTo(X+110*S,Y+150*S); g.lineTo(X+40*S,Y+260*S); g.lineTo(X,Y+260*S); g.lineTo(X+70*S,Y+150*S); g.closePath(); g.fill(); }
    g.fillStyle='#fff'; g.font=`700 ${Math.round(70*S)}px Arial,sans-serif`; g.textAlign='left'; g.fillText('LOGÍSTICA',ox,oy+390*S);
    if(full){ g.font=`italic 700 ${Math.round(80*S)}px Arial,sans-serif`; g.fillStyle='#ffffff'; g.fillText('Logística Regional del Nea',w*.42,h*.38);
      g.font=`700 ${Math.round(56*S)}px Arial,sans-serif`; g.fillStyle='#cfe2ff'; g.fillText('Corrientes · Chaco · Formosa · Misiones · Santa Fe',w*.42,h*.58);
      g.fillStyle='#ffffff'; g.fillText('www.adalogistica.com   ·   Tel. 3794 62-4903',w*.42,h*.76); }
    const t=new THREE.CanvasTexture(c); t.anisotropy=8; return t; }
  const lonaMat=()=>LT||(LT=new THREE.MeshLambertMaterial({map:lonaCanvas(4096,560,true)}));
  const lonaRearMat=()=>LTR||(LTR=new THREE.MeshLambertMaterial({map:lonaCanvas(512,560,false)}));

  // ================= semirremolque de 3 ejes con barandas y lona (origen = perno rey) =================
  const TF=1.05, TL=13.6, TR=TF-TL, TAX=[TR+1.3,TR+2.61,TR+3.92];
  function trailer(K,keep){ const blk=M(0x151618), dk=M(0x2c2f33), bar=M(0xb4b6b1), barD=M(0x7b7e80), lona=M(0x1f4f9e), red=LB(0xd0241c), amb=LB(0xffa22a), wht=M(0xeeeeea), rdm=M(0xc8241c);
    const zc=(TF+TR)/2;
    K.box(2.5,.18,TL,0,1.38,zc,dk); for(const sd of [-1,1]) K.box(.16,.42,TL-.4,sd*.45,1.12,zc,blk);   // piso y vigas
    K.box(2.52,.14,TL,0,1.26,zc,blk);                                                                  // borde del piso
    for(const sd of [-1,1]){ K.box(.1,.9,.1,sd*.62,.8,TF-2.0,M(0x5a5e62)); K.box(.3,.04,.3,sd*.62,.35,TF-2.0,M(0x5a5e62)); K.box(.04,.04,1.2,sd*.62,.9,TF-2.3,M(0x5a5e62)); }   // patas de apoyo
    for(const sd of [-1,1]){ K.box(.06,.12,TL-6.5,sd*1.2,.85,TF-4.6,M(0x9ea3a8)); for(let z=TF-1.5;z>TR+5;z-=1.6) K.box(.05,.38,.06,sd*1.2,1.0,z,M(0x9ea3a8)); }   // defensas laterales
    // barandas: paneles con nervios y postes cada 1,36 m
    const BY0=1.47, BH=1.0;
    for(const sd of [-1,1]){ K.box(.05,BH,TL-.1,sd*1.23,BY0+BH/2,zc,bar); for(let i=0;i<4;i++) K.box(.06,.05,TL-.1,sd*1.25,BY0+.12+i*.25,zc,barD);
      for(let z=TF-.05;z>=TR;z-=1.36) K.box(.08,BH+.05,.09,sd*1.26,BY0+BH/2,z,barD); }
    K.box(2.5,BH+1.5,.06,0,BY0+(BH+1.5)/2,TF-.03,bar);                                                 // frente
    K.box(2.48,BH,.06,0,BY0+BH/2,TR+.03,bar); for(const sd of [-1,1]) K.box(.08,BH+.05,.09,sd*.6,BY0+BH/2,TR+.01,barD);   // compuertas de atrás
    // lona: costados rectos y techo redondeado
    const y0=BY0+BH, y1=3.62, yt=3.98;
    K.sec([[-1.25,y0],[1.25,y0],[1.25,y1],{q:[1.2,yt],x:0,y:yt},{q:[-1.2,yt],x:-1.25,y:y1}],TR+.05,TF-.08,lona,8);
    // calcos de la lona (no se hornean): costados con el logo grande, atrás el logo
    for(const sd of [-1,1]){ const m=new THREE.Mesh(new THREE.PlaneGeometry(TL-.2,y1-y0+.05),lonaMat()); m.position.set(sd*1.258,(y0+y1)/2,zc); m.rotation.y=sd*Math.PI/2; keep.push(m); }
    { const m=new THREE.Mesh(new THREE.PlaneGeometry(2.46,y1-y0),lonaRearMat()); m.position.set(0,(y0+y1)/2,TR+.04); m.rotation.y=Math.PI; keep.push(m); }
    // ejes, guardabarros, paragolpes con franjas, luces
    for(const z of TAX){ K.wheel(-1.07,.53,z,.53,.3,M(0xa6aaae),true); K.wheel(1.07,.53,z,.53,.3,M(0xa6aaae),true); K.box(1.6,.12,.14,0,.53,z,blk); }
    for(const sd of [-1,1]){ K.box(.62,.04,3.9,sd*.9,1.12,(TAX[0]+TAX[2])/2,blk); K.box(.6,.5,.03,sd*.9,.6,TR+.75,blk); }
    K.box(2.3,.16,.12,0,.66,TR+.3,wht); for(let i=-3;i<=3;i+=2) K.box(.3,.17,.13,i*.32,.66,TR+.3,rdm);
    for(const sd of [-1,1]){ K.box(.24,.14,.05,sd*1.0,1.12,TR-.03,red); K.box(.12,.1,.05,sd*.74,1.12,TR-.03,amb); K.box(.08,.08,.05,sd*1.23,3.5,TR-.03,red); }
    for(let z=TF-1.5;z>TR+1;z-=2.2) for(const sd of [-1,1]) K.box(.03,.06,.1,sd*1.27,1.3,z,amb);     // marcadores laterales
  }

  // ================= el semi de ADA para el tránsito =================
  const ZF=8.7, K5=ZF-1.38-3.7+.35;                                                                 // frente del tractor y perno rey (para que el conjunto quede centrado)
  const VSEMI={k:'semiada',c5:1,n:'Semi de ADA',W:2.55,wr:.53,wz:[],v:[10,14]};
  VTYPES.push(VSEMI); const I_SEMI=VTYPES.length-1;
  function buildSemiADA(ci){ const g=new THREE.Group(), tr=new THREE.Group(), keep=[];
    tractor(Kit(toGroup(g)),{zF:ZF,k5:K5,col:0xf2f3f1});
    trailer(Kit(toGroup(tr)),keep); keep.forEach(m=>tr.add(m)); tr.position.z=K5; g.add(tr);
    // logo de ADA en las puertas
    const dg=cabDecals(new THREE.Group(),ZF,2.48); g.add(dg); const dk=[dg];
    const ud={riders:[],V:VSEMI,len:ZF-(K5+TR),trailer:tr,ada:1};
    const r=rider(g,1.55,ZF-1.15,.62); r.g.position.x=-.55; ud.riders.push(r);
    g.userData=ud; bakeVehicle(g,new Set([tr,...dk,r.g])); const bodyT=ud.m;
    tr.userData={}; bakeVehicle(tr,new Set(keep)); ud.mats=[bodyT,tr.userData.m]; ud.m=bodyT;
    // la ventana de la puerta (para abandonar el vehículo): igual que los demás
    const door=new THREE.Mesh(new THREE.BoxGeometry(.06,.9,1.0),M(0xf2f3f1)); door.position.set(1.26,1.75,ZF-.82); door.visible=false; g.add(door); ud.door=door; ud.mats.push(door.material);
    g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); return g; }
  const _cm=carMesh;
  carMesh=function(ci){ const V=VTYPES[ci>>4]; if(V&&V.c5) return buildSemiADA(ci); return _cm.apply(this,arguments); };
  VMIX.push(I_SEMI);                                                                                 // en otros mapas aparece de vez en cuando

  // ---- el semi se articula: el semirremolque sigue al perno rey ----
  const wrapA=a=>{ while(a>Math.PI) a-=Math.PI*2; while(a<-Math.PI) a+=Math.PI*2; return a; };
  function articulate(C){ const u=C.g.userData, tr=u.trailer; if(!tr) return;
    const s=Math.sin(C.h), c=Math.cos(C.h), kx=C.x+s*K5, kz=C.z+c*K5, Lt=-TAX[1];
    if(C._rx==null||C._rz==null||Math.hypot(C._rx-kx,C._rz-kz)>Lt*1.6){ C._rx=kx-s*Lt; C._rz=kz-c*Lt; }
    let vx=kx-C._rx, vz=kz-C._rz; const d=Math.hypot(vx,vz)||1; vx/=d; vz/=d; C._rx=kx-vx*Lt; C._rz=kz-vz*Lt;
    let rel=wrapA(Math.atan2(vx,vz)-C.h); if(Math.abs(rel)>2){ rel=0; C._rx=kx-s*Lt; C._rz=kz-c*Lt; } rel=Math.max(-1.25,Math.min(1.25,rel));
    tr.rotation.y=C.lay?0:rel; }

  // ---- tránsito: en el mapa de la Ruta 12 salen semis de ADA por la ruta y se quedan en ella; en la obra, todos bajan la velocidad ----
  const isRuta=S=>S&&S.t===1;
  function spawnADA(n){ if(net.guest) return; const segs=streetSegs.filter(S=>isRuta(S)&&Math.hypot(S.bx-S.ax,S.bz-S.az)>15&&inMapXZ(S.ax,S.az)&&inMapXZ(S.bx,S.bz)); if(!segs.length) return;
    for(let i=0;i<n;i++){ const S=segs[(i*7919+((Math.random()*segs.length)|0))%segs.length], ci=(I_SEMI<<4)|((Math.random()*16)|0), g=carMesh(ci), V=VTYPES[I_SEMI]; scene.add(g);
      traffic.push({id:++carSeq,g,S,dir:Math.random()<.5?1:-1,k:Math.random(),v:0,vmax:rand(V.v[0],V.v[1]),state:0,ci,x:0,z:0,h:0,len:g.userData.len,V,ada:1}); } }
  const _st=spawnTraffic;
  spawnTraffic=function(n){ const r=_st.apply(this,arguments); try{ if(W&&W._rutaADA&&RULE().civ) spawnADA(W._rutaADA.n||6); }catch(e){ console.warn('ruta-ada',e); } return r; };
  const _ns=nextSeg;
  nextSeg=function(C){ if(!(C.ada||(C.g&&C.g.userData.ada))||!isRuta(C.S)) return _ns.apply(this,arguments);
    const E=C.dir>0?{x:C.S.bx,z:C.S.bz}:{x:C.S.ax,z:C.S.az}, cand=[];
    for(const S of streetSegs){ if(S===C.S||!isRuta(S)) continue; if(Math.hypot(S.ax-E.x,S.az-E.z)<7&&inMapXZ(S.bx,S.bz)) cand.push([S,1]); else if(Math.hypot(S.bx-E.x,S.bz-E.z)<7&&inMapXZ(S.ax,S.az)) cand.push([S,-1]); }
    if(!cand.length){ // se acaba la ruta: si nadie mira aparece en otro tramo de la ruta, si no pega la vuelta
      const far=!camera||Math.hypot(camera.position.x-C.x,camera.position.z-C.z)>180, R=streetSegs.filter(S=>isRuta(S)&&S!==C.S&&inMapXZ(S.ax,S.az)&&inMapXZ(S.bx,S.bz));
      if(far&&R.length){ C.S=R[(Math.random()*R.length)|0]; C.dir=Math.random()<.5?1:-1; C.k=C.dir>0?0:1; C._rx=null; }
      else { C.dir=-C.dir; C.k=C.dir>0?0:1; C._rx=null; } return; }
    // sigue derecho: el tramo que menos gira
    const dx=(C.S.bx-C.S.ax)*C.dir, dz=(C.S.bz-C.S.az)*C.dir; let best=null, bd=-9;
    for(const [S,d] of cand){ const ex=(S.bx-S.ax)*d, ez=(S.bz-S.az)*d, k=(dx*ex+dz*ez)/((Math.hypot(dx,dz)*Math.hypot(ex,ez))||1); if(k>bd){ bd=k; best=[S,d]; } }
    C.S=best[0]; C.dir=best[1]; C.k=C.dir>0?0:1; };
  const _ut=updateTraffic;
  updateTraffic=function(dt){ const O=W&&W._obra;
    if(O&&!net.guest) for(const C of traffic){ if(C.state>1) continue; if(C._vm==null) C._vm=C.vmax; const d=Math.hypot(C.x-O.x,C.z-O.z); C.vmax=d<O.R?Math.min(C._vm,d<O.R*.6?4.5:7):C._vm; }
    const r=_ut.apply(this,arguments); for(const C of traffic) if(C.g.userData.trailer) articulate(C); return r; };

  // ---- minimapa: los semis de ADA (rectángulo azul con borde blanco) y la obra (rombo naranja) ----
  const _dm=drawMinimap;
  drawMinimap=function(){ const r=_dm.apply(this,arguments); try{ if(!W||!(W._rutaADA||W._obra)) return r; const S=400, k=S/(Math.max(W.bx,W.bz)*2+20), tx=x=>S/2-x*k, tz=z=>S/2-z*k;
      for(const C of traffic){ if(!C.g.userData.ada||C.state===3) continue; mc.save(); mc.translate(tx(C.x),tz(C.z)); mc.rotate(-C.h+Math.PI);
        mc.fillStyle='#2f6fe0'; mc.strokeStyle='#fff'; mc.lineWidth=1.6; mc.beginPath(); mc.rect(-3.2,-9,6.4,18); mc.fill(); mc.stroke(); mc.fillStyle='#fff'; mc.fillRect(-3.2,-9,6.4,3.4); mc.restore(); }
      const O=W._obra; if(O){ mc.save(); mc.translate(tx(O.x),tz(O.z)); mc.fillStyle='#ff8a1a'; mc.strokeStyle='#111'; mc.lineWidth=2; mc.beginPath(); mc.moveTo(0,-9); mc.lineTo(9,0); mc.lineTo(0,9); mc.lineTo(-9,0); mc.closePath(); mc.fill(); mc.stroke();
        mc.fillStyle='#111'; mc.fillRect(-1.2,-4.5,2.4,5.5); mc.fillRect(-1.2,2.4,2.4,2.2); mc.restore(); }
    }catch(e){} return r; };

  // ================= máquinas viales (adelante = +z, origen en el suelo) =================
  const Y=0xe9b01c, OR=0xe8601c;
  function seatMan(K,x,y,z){ const vest=M(0xd8f21c), skin=M(0xb98a64), helmet=M(0xf2f2ee), pants=M(0x2a3242);
    K.box(.42,.5,.3,x,y+.3,z,vest); K.box(.4,.16,.45,x,y,z+.18,pants); K.cyl(.11,.11,.2,x,y+.68,z,skin,10); K.cyl(.12,.14,.1,x,y+.82,z,helmet,10); K.box(.12,.32,.1,x-.24,y+.3,z+.15,vest); K.box(.12,.32,.1,x+.24,y+.3,z+.15,vest); }
  function cabin(K,x,y0,z,w,h,d,col,roofC){ const g=GLS(), c=M(col), r=M(roofC||col);
    K.box(w,.12,d,x,y0+.06,z,c); K.box(w+.12,.1,d+.16,x,y0+h,z,r);
    for(const sx of [-1,1]) for(const sz of [-1,1]) K.box(.07,h,.07,x+sx*(w/2-.035),y0+h/2,z+sz*(d/2-.035),c);
    for(const sx of [-1,1]) K.box(.02,h-.24,d-.14,x+sx*(w/2-.03),y0+h/2+.02,z,g); for(const sz of [-1,1]) K.box(w-.14,h-.24,.02,x,y0+h/2+.02,z+sz*(d/2-.03),g);
    K.box(w*.6,.03,.04,x,y0+h*.42,z+d/2-.01,c); K.cyl(.07,.08,.12,x-w/3,y0+h+.11,z-d/4,LB(0xffa22a),10); }   // baliza
  const tyre=(K,x,y,z,r,w,rim)=>{ K.wx(r,w,x,y,z,M(0x1a1b1d),20); K.wx(r*.62,w+.02,x,y,z,M(rim||Y),14); K.wx(r*.2,w+.06,x,y,z,M(0x2a2b2d),8);
    for(let k=0;k<10;k++){ const a=k/10*Math.PI*2; K.box(w+.01,.05,r*.24,x,y+Math.cos(a)*r*.93,z+Math.sin(a)*r*.93,M(0x101113),a); } };

  // motoniveladora tipo 140H: 6 ruedas, bastidor en cuello de cisne, cuchilla en el centro, cabina sobre el tándem, motor atrás, escarificador
  function grader(){ const G=new THREE.Group(), K=Kit(toGroup(G)), y=M(Y), blk=M(0x1b1c1e), st=M(0x8d9296), dk=M(0x3a3d41);
    K.ext([[4.55,.95],[4.55,1.45],[3.95,1.95],[-1.0,1.95],[-1.0,1.4],[3.6,1.4],[4.1,.95]],.5,0,y,.03);   // bastidor
    K.box(2.35,.62,.16,0,.6,4.75,y); K.box(.5,.4,.4,0,.85,4.5,y);                                        // empujador delantero
    K.box(2.3,.14,.5,0,1.08,4.1,blk);                                                                    // eje delantero
    for(const sd of [-1,1]){ tyre(K,sd*1.08,.66,4.1,.66,.42); K.box(.2,.4,.2,sd*.9,1.12,4.1,y); }
    // barra de tiro y corona, cuchilla curva cruzada (~30°)
    K.box(.25,.18,3.2,0,.92,2.4,y); K.cyl(.95,.95,.12,0,.8,.5,dk,24);
    { const bg=new THREE.CylinderGeometry(.4,.4,3.7,14,1,true,Math.PI*.6,Math.PI*.8); bg.rotateZ(Math.PI/2); bg.rotateY(.5); bg.translate(0,.55,.75); K.add(bg,y);
      const eg=new THREE.BoxGeometry(3.7,.1,.06); eg.rotateY(.5); eg.translate(.06,.2,.68); K.add(eg,st); }
    for(const sd of [-1,1]){ K.tube([sd*.4,1.95,1.2],[sd*1.55,.9,.4+sd*.85],.06,st); K.tube([sd*.4,1.95,1.2],[sd*1.0,1.45,.9],.1,y); }   // cilindros de levante
    // tándem trasero y ruedas
    for(const sd of [-1,1]){ K.box(.32,.6,2.0,sd*1.0,.8,-2.6,y); tyre(K,sd*1.22,.66,-1.85,.66,.42); tyre(K,sd*1.22,.66,-3.35,.66,.42); }
    K.box(1.8,.55,2.9,0,1.1,-2.6,blk);
    // cabina sobre el tándem
    K.box(1.9,.5,1.8,0,1.7,-1.1,y); cabin(K,0,1.95,-1.1,1.9,1.75,1.8,Y,0xf0eee6); seatMan(K,0,2.2,-1.1);
    // motor atrás: capó escalonado, rejillas, escape y prefiltro
    K.box(1.85,1.15,2.3,0,1.6,-3.2,y); K.box(1.65,.3,2.1,0,2.3,-3.25,y); K.box(1.7,.85,.06,0,1.55,-4.36,blk);
    for(let i=0;i<5;i++) K.box(1.6,.05,.07,0,1.22+i*.16,-4.39,dk);
    K.cyl(.07,.07,.9,.55,2.75,-2.6,blk,8); K.cyl(.13,.13,.35,-.5,2.6,-2.5,blk,10);
    // escarificador atrás
    K.box(1.9,.22,.3,0,.95,-4.75,y); for(const x of [-.7,0,.7]){ K.box(.12,.7,.14,x,.55,-4.8,blk); K.box(.12,.1,.3,x,.22,-4.72,st); }
    for(const sd of [-1,1]){ K.box(.18,.1,.08,sd*.7,1.85,4.67,LB(0xf4f6ff)); K.box(.12,.1,.05,sd*.85,1.6,-4.4,LB(0xd0241c)); }
    return G; }

  // rodillo compactador de un cilindro: tambor adelante en su yugo, articulación, cuerpo con motor y cabina, dos ruedas grandes atrás
  function roller(){ const G=new THREE.Group(), K=Kit(toGroup(G)), y=M(Y), blk=M(0x1b1c1e), st=M(0x9aa0a6), dk=M(0x3a3d41);
    const drum=new THREE.Group(), KD=Kit(toGroup(drum)); KD.wx(.78,2.1,0,0,0,st,24); KD.wx(.5,2.14,0,0,0,dk,16); for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; KD.box(2.12,.04,.08,0,Math.cos(a)*.74,Math.sin(a)*.74,M(0x7b8187),a); }
    drum.position.set(0,.78,1.95); G.add(drum); G.userData.drum=drum;
    for(const sd of [-1,1]){ K.box(.14,1.1,1.25,sd*1.16,.9,1.95,y); K.box(.16,.3,.3,sd*1.16,.78,1.95,blk); }
    K.box(2.48,.32,1.2,0,1.6,1.95,y); K.box(2.48,.2,.12,0,1.4,2.58,blk); for(let i=0;i<5;i++) K.box(.42,.21,.13,-1.0+i*.5,1.4,2.59,M(i%2?0xe9b01c:0x1b1c1e));   // franjas
    K.box(2.3,.08,.1,0,.3,2.72,st); K.box(2.3,.08,.1,0,.3,1.18,st);                                     // raspadores
    K.box(.9,.6,.9,0,1.1,.95,blk);                                                                       // articulación
    // cuerpo trasero: chasis, capó del motor con rejillas, cabina
    K.box(1.8,.55,3.6,0,.95,-1.45,blk); K.ext([[.5,1.2],[.5,1.85],[-2.3,1.95],[-3.15,1.75],[-3.25,1.2]],1.9,0,y,.05);
    for(const sd of [-1,1]) for(let i=0;i<4;i++) K.box(.04,.05,.8,sd*.97,1.42+i*.1,-2.4,blk);
    K.cyl(.06,.06,.9,.6,2.3,-1.8,blk,8);
    K.box(1.75,.35,1.4,0,1.45,-.05,y); cabin(K,0,1.62,-.1,1.7,1.65,1.45,Y,0xf0eee6); seatMan(K,0,1.95,-.1);
    for(const sd of [-1,1]) tyre(K,sd*.95,.78,-1.55,.78,.58);
    for(const sd of [-1,1]){ K.box(.6,.1,.95,sd*.95,1.6,-1.55,y); K.box(.16,.1,.05,sd*.7,1.62,-3.3,LB(0xd0241c)); }
    return G; }

  // excavadora sobre orugas: tren inferior, superestructura que gira con la cabina a la izquierda, contrapeso, pluma, brazo y balde
  function excavator(){ const G=new THREE.Group(), K=Kit(toGroup(G)), o=M(OR), blk=M(0x1b1c1e), dk=M(0x3a3d41), st=M(0x7c8288);
    for(const sd of [-1,1]){ K.ext([[2.25,.15],[2.45,.5],[2.25,.9],[-2.25,.9],[-2.45,.5],[-2.25,.15]],.62,sd*1.3,blk,.03);
      for(let z=-1.7;z<=1.7;z+=.56) K.wx(.2,.66,sd*1.3,.25,z,dk,10); K.box(.5,.12,3.9,sd*1.3,.95,0,dk);
      for(let z=-2.3;z<=2.3;z+=.26) K.box(.66,.06,.1,sd*1.3,.1,z,M(0x26272a)); }
    K.box(1.9,.55,2.4,0,.7,0,dk); K.cyl(.85,.85,.3,0,1.1,0,blk,20);
    const up=new THREE.Group(); up.position.y=1.25; G.add(up); const KU=Kit(toGroup(up));
    KU.box(2.5,.85,3.0,0,.5,-.35,o); KU.box(2.5,.12,3.0,0,.06,-.35,blk);
    { const g=new THREE.CylinderGeometry(1.25,1.25,.95,24,1,false,Math.PI/2,Math.PI); g.scale(1,1,.55); g.translate(0,.48,-1.85); KU.add(g,o); }   // contrapeso redondeado
    KU.box(1.4,.35,1.4,.45,1.08,-1.2,o); for(let i=0;i<4;i++) KU.box(.9,.03,.06,.45,1.27,-1.6+i*.25,blk);   // capó del motor
    KU.cyl(.07,.07,.5,.95,1.4,-1.0,blk,8);
    cabin(KU,-.72,.92,.6,1.0,1.75,1.65,OR,0xf4f2ec); seatMan(KU,-.72,1.25,.55);
    KU.box(.5,.5,.6,.55,1.0,1.0,o);
    // pluma (sube y baja), brazo y balde
    const boom=new THREE.Group(); boom.position.set(.35,1.15,1.15); up.add(boom); const KB=Kit(toGroup(boom));
    KB.box(.42,.55,3.0,0,.55,1.4,o,-.35); KB.box(.42,.5,2.6,0,1.45,3.9,o,.35);
    KB.tube([0,-.2,.2],[0,.8,1.7],.09,st); KB.cyl(.13,.13,.42,0,0,0,blk,10,0,Math.PI/2);
    const arm=new THREE.Group(); arm.position.set(0,1.0,5.05); boom.add(arm); const KA=Kit(toGroup(arm));
    KA.box(.34,.42,2.9,0,-.25,1.2,o,.9); KA.tube([0,.4,-.4],[0,.2,1.0],.07,st);
    const bk=new THREE.Group(); bk.position.set(0,-1.55,2.0); arm.add(bk); const KK=Kit(toGroup(bk));
    KK.ext([[0,0],[.6,-.15],[.9,-.75],[.45,-1.05],[0,-.7]],.95,0,M(0x4a4d51),.02); for(const x of [-.35,-.12,.12,.35]) KK.box(.08,.1,.2,x,-1.05,.5,st);
    G.userData={up,boom,arm,bk}; return G; }

  // pala cargadora articulada: bastidor de adelante con los brazos y el balde, cabina y motor atrás, 4 ruedas grandes
  function loader(){ const G=new THREE.Group(), K=Kit(toGroup(G)), y=M(Y), blk=M(0x1b1c1e), dk=M(0x3a3d41), st=M(0x7c8288);
    for(const sd of [-1,1]){ tyre(K,sd*1.05,.82,1.6,.82,.62); tyre(K,sd*1.05,.82,-1.9,.82,.62); K.box(.7,.08,1.2,sd*1.05,1.72,-1.9,y); }
    K.box(1.3,.8,2.0,0,1.15,1.3,y); K.box(.8,.7,.8,0,1.2,.05,blk);
    K.ext([[-.3,.75],[-.3,2.0],[-3.0,2.25],[-3.75,1.95],[-3.85,.75]],1.9,0,y,.05);                    // cuerpo con el motor
    K.box(2.2,.65,.5,0,1.2,-3.95,blk); for(let i=0;i<4;i++) K.box(1.5,.05,.05,0,1.9+i*.1,-3.55,blk);
    K.cyl(.07,.07,.8,.55,2.6,-2.6,blk,8); cabin(K,0,1.95,-.85,1.65,1.75,1.55,Y,0xf0eee6); seatMan(K,0,2.25,-.85);
    for(const sd of [-1,1]) K.box(.15,.1,.05,sd*.8,1.4,-4.21,LB(0xd0241c));
    const arms=new THREE.Group(); arms.position.set(0,2.0,.7); G.add(arms); const KA=Kit(toGroup(arms));
    for(const sd of [-1,1]) KA.box(.24,.4,2.9,sd*.68,-.35,1.35,M(0x2c3a52),.42);                       // brazos (azul oscuro)
    KA.box(1.6,.3,.3,0,-.45,1.5,M(0x2c3a52)); KA.tube([0,.2,0],[0,-.5,1.6],.11,st);
    const bk=new THREE.Group(); bk.position.set(0,-1.45,2.7); arms.add(bk); const KK=Kit(toGroup(bk));
    KK.ext([[-.2,.7],[.2,.95],[1.25,.05],[1.25,-.05],[-.1,-.05],[-.35,.2]],2.9,0,M(0x8a8e92),.03);
    for(const sd of [-1,1]) KK.ext([[-.2,.7],[.2,.95],[1.25,.05],[-.1,-.05]],.06,sd*1.45,M(0x8a8e92));
    G.userData={arms,bk}; return G; }

  // ================= la obra vial frente al aeropuerto =================
  function signTex(lines,bg,fg,diamond){ const c=document.createElement('canvas'); c.width=256; c.height=256; const x=c.getContext('2d');
    if(diamond){ x.translate(128,128); x.rotate(Math.PI/4); x.fillStyle=bg; x.fillRect(-88,-88,176,176); x.lineWidth=8; x.strokeStyle=fg; x.strokeRect(-80,-80,160,160); x.setTransform(1,0,0,1,0,0); }
    else { x.fillStyle=bg; x.fillRect(0,0,256,256); x.lineWidth=10; x.strokeStyle=fg; x.strokeRect(8,8,240,240); }
    x.fillStyle=fg; x.textAlign='center'; x.textBaseline='middle'; const fs=diamond?26:34; x.font=`900 ${fs}px Arial,sans-serif`; lines.forEach((l,i)=>x.fillText(l,128,128+(i-(lines.length-1)/2)*fs*1.15));
    const t=new THREE.CanvasTexture(c); t.anisotropy=4; return new THREE.MeshLambertMaterial({map:t,transparent:true}); }
  function stripeMat(){ const c=document.createElement('canvas'); c.width=128; c.height=32; const x=c.getContext('2d'); x.fillStyle='#f4f4f0'; x.fillRect(0,0,128,32);
    x.fillStyle='#e8501a'; for(let i=-32;i<160;i+=32){ x.beginPath(); x.moveTo(i,32); x.lineTo(i+16,32); x.lineTo(i+32,0); x.lineTo(i+16,0); x.closePath(); x.fill(); } return new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c)}); }

  function osmObraRuta(o){ const D=o.D; if(!D||!D.calles||!D.nombres) return; const iR=D.nombres.indexOf('Ruta Nacional 12');
    const lines=D.calles.filter(r=>r[0]===1&&(iR<0||r[4]===iR)).map(r=>{ const p=[]; for(let i=5;i<r.length;i+=2) p.push([osmW(D,r[i]),osmZ(r[i+1])]); return p; });
    if(!lines.length) return;
    W._rutaADA={n:6};
    const A=W._aero||{x:1021,z:-491};
    // punto de la ruta más cercano a la terminal
    let best=null; for(const L of lines) for(let i=0;i<L.length-1;i++){ const [ax,az]=L[i], [bx,bz]=L[i+1], dx=bx-ax, dz=bz-az, l2=dx*dx+dz*dz||1, t=Math.max(0,Math.min(1,((A.x-ax)*dx+(A.z-az)*dz)/l2)), px=ax+dx*t, pz=az+dz*t, d=Math.hypot(A.x-px,A.z-pz);
      if(!best||d<best.d){ const L1=Math.sqrt(l2); best={d,x:px,z:pz,tx:dx/L1,tz:dz/L1}; } }
    const th=Math.atan2(best.tx,best.tz), cs=Math.cos(th), sn=Math.sin(th);
    // local +x del grupo = (cos θ, -sin θ); del lado de la terminal (s = ±1)
    const s=((A.x-best.x)*cs-(A.z-best.z)*sn)>0?1:-1;
    const at=(lx,lz)=>[best.x+s*lx*cs+lz*sn, best.z-s*lx*sn+lz*cs];
    const gy=(lx,lz)=>{ const [X,Z]=at(lx,lz); return heightAt(X,Z); };
    W._obra={x:best.x,z:best.z,R:200,th,s,at};
    const {Bag,block,clearOut}=window.HITO||{};
    if(clearOut) clearOut((x,z,r)=>{ const dx=x-best.x, dz=z-best.z, lz=dx*sn+dz*cs, lx=s*(dx*cs-dz*sn); return lx>5-r*.3&&lx<30+r*.3&&Math.abs(lz)<150+r*.3; });
    const ROOT=new THREE.Group(); worldGroup.add(ROOT);
    const place=(obj,lx,lz,yaw,dy)=>{ const [X,Z]=at(lx,lz); obj.position.set(X,heightAt(X,Z)+(dy||0),Z); obj.rotation.y=th+(s<0?-yaw:yaw); ROOT.add(obj); return obj; };
    // --- lo fijo: conos, caballetes, carteles, tierra, zanja, obrador, banderilleros, volcador ---
    const SB=Bag?Bag():null; const items=new THREE.Group(); ROOT.add(items);
    const KS=Kit((g,m)=>SB?SB.add(g,m):items.add(new THREE.Mesh(g,m)));
    const put=(lx,lz,yaw,fn)=>{ const [X,Z]=at(lx,lz), y=heightAt(X,Z), a=th+(s<0?-yaw:yaw); const m=new THREE.Matrix4().makeRotationY(a).setPosition(X,y,Z); fn(Kit((g,mm)=>{ g.applyMatrix4(m); SB?SB.add(g,mm):items.add(new THREE.Mesh(g,mm)); })); };
    const orange=M(0xf05a14), wht=M(0xf4f4f0), blk=M(0x1b1c1e), wood=M(0x9a7a52), dirt=M(0x7a5a3a), dirtD=M(0x4e3a26), stripe=stripeMat(), post=M(0x8d9296);
    const cone=K=>{ K.box(.42,.05,.42,0,.025,0,blk); K.cyl(.035,.17,.72,0,.41,0,orange,10); K.cyl(.08,.11,.14,0,.48,0,wht,10); K.cyl(.12,.145,.1,0,.28,0,wht,10); };
    for(let lz=-130;lz<=130;lz+=8){ const taper=Math.abs(lz)>105?(Math.abs(lz)-105)/25:0; put(6.5+taper*3,lz,0,cone); }
    const sawhorse=K=>{ K.box(2.2,.32,.06,0,.95,0,stripe); K.box(2.2,.32,.06,0,.45,0,stripe); for(const x of [-.95,.95]){ K.box(.06,1.05,.06,x,.52,.18,wood); K.box(.06,1.05,.06,x,.52,-.18,wood); } K.cyl(.08,.08,.12,-.9,1.18,0,LB(0xffa22a),8); };
    for(const lz of [-108,108]) put(8.2,lz,Math.PI/2,sawhorse);
    const sign=(mat,w,h,diamond)=>K=>{ K.box(.08,2.3,.08,0,1.15,-.04,post); const g=new THREE.PlaneGeometry(w,h); g.translate(0,2.0,0); K.add(g,mat); const b=new THREE.PlaneGeometry(w,h); b.rotateY(Math.PI); b.translate(0,2.0,-.01); K.add(b,M(0x9a9ea2)); };
    const sTrab=signTex(['HOMBRES','TRABAJANDO'],'#f28c18','#111',true), sDesp=signTex(['OBRA EN','CONSTRUCCIÓN','DESPACIO'],'#f28c18','#111',false), sVel=signTex(['MÁXIMA','40','km/h'],'#ffffff','#c8201a',false);
    for(const d of [-1,1]){ const lz0=d*200, yaw=d>0?0:Math.PI;
      const sx=(d>0?-7.6:7.6)*s; put(sx,lz0,yaw,sign(sTrab,1.3,1.3,true)); put(sx,lz0-d*60,yaw,sign(sDesp,1.4,1.4)); put(sx,lz0-d*110,yaw,sign(sVel,1.0,1.0)); }
    // tierra removida, zanja y banquina raspada
    // franjas que siguen el suelo (banquina raspada y zanja)
    const strip=(lx0,lx1,lz0,lz1,mat,dy)=>{ const nz=Math.max(2,Math.ceil((lz1-lz0)/4)), nx=3, pos=[], idx=[];
      for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++){ const [X,Z]=at(lx0+(lx1-lx0)*i/nx,lz0+(lz1-lz0)*j/nz); pos.push(X,heightAt(X,Z)+dy,Z); }
      for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ const a=j*(nx+1)+i, b=a+1, c=a+nx+1, d=c+1; idx.push(a,c,b,b,c,d); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals();
      if(g.attributes.normal.getY(0)<0){ idx.reverse(); g.setIndex(idx); g.computeVertexNormals(); }
      const m=new THREE.Mesh(g,mat); m.receiveShadow=true; ROOT.add(m); return m; };
    strip(6.2,15,-75,75,M(0x8a6a48,{polygonOffset:true,polygonOffsetFactor:-2}),.04);
    strip(18.4,20.6,-51,-5,M(0x3e2e1e,{polygonOffset:true,polygonOffsetFactor:-3}),.06);
    const mound=(r,h)=>K=>{ const g=new THREE.SphereGeometry(r,14,8,0,Math.PI*2,0,Math.PI/2); g.scale(1,h/r,1.4); K.add(g,dirt); };
    put(18,-2,.3,mound(3.2,2.0)); put(22,-30,0,mound(1.6,.9)); put(22,-42,.5,mound(1.4,.8));
    // obrador (contenedor) con cartel
    // obrador: grupo propio con choque (17/12/2026: los tanques lo atravesaban)
    { const og=new THREE.Group(), K2=Kit(toGroup(og)); K2.box(6.0,2.6,2.4,0,1.4,0,M(0xe8e4da)); K2.box(6.1,.1,2.5,0,2.75,0,M(0xb8b4aa)); K2.box(.9,2.0,.05,1.5,1.1,1.21,M(0x6a6e72)); K2.box(1.2,.8,.05,-1.4,1.7,1.21,GLS());
      for(const x of [-2.6,2.6]) K2.box(.2,.15,2.4,x,.08,0,blk); for(let i=0;i<5;i++) K2.box(.04,2.3,.02,-2.4+i*1.2,1.35,1.215,M(0xc8c4ba));
      place(og,24,38,Math.PI/2); if(window.solidVeh) solidVeh(og,{mass:60,name:'obrador'}); }
    // banderilleros (PARE / SIGA) y peones con pala
    const man=(paddle)=>K=>{ const vest=M(0xd8f21c), pants=M(0x2a3242), skin=M(0xb98a64), hel=M(0xf2f2ee);
      for(const x of [-.12,.12]) K.box(.15,.85,.18,x,.43,0,pants); K.box(.48,.6,.28,0,1.17,0,vest); K.box(.5,.06,.3,0,1.1,0,M(0xc8c8c0)); K.cyl(.11,.11,.22,0,1.6,0,skin,10); K.cyl(.13,.15,.12,0,1.75,0,hel,10);
      K.box(.12,.55,.12,-.31,1.1,0,vest);
      if(paddle){ K.box(.12,.12,.5,.3,1.35,.2,vest); K.box(.04,1.2,.04,.3,1.3,.45,blk); const g=new THREE.CircleGeometry(.3,8); g.rotateZ(Math.PI/8); g.translate(.3,1.95,.47); K.add(g,paddle); }
      else { K.box(.12,.55,.12,.31,1.1,.05,vest); K.tube([.35,.9,.25],[.05,.2,.6],.025,wood); K.box(.24,.04,.3,.02,.15,.68,post); } };
    const pare=M(0xd0241c), siga=M(0x2aa84a);
    put(7.2,-112,Math.PI,man(pare)); put(7.2,112,0,man(siga));
    for(const [lx,lz] of [[20.5,-22],[20.8,-34],[16,8]]) put(lx,lz,-Math.PI/2+.4,man(null));
    if(SB) SB.meshes(items).forEach(m=>osmHitoMs.push(m));
    // volcador estacionado (el de vehiculos4) junto a la pala
    if(window.VEH4&&VEH4.volc!=null){ const v=carMesh((VEH4.volc<<4)|0); (v.userData.riders||[]).forEach(r=>r.g.visible=false); place(v,17.2,22,Math.PI); if(window.solidVeh) solidVeh(v,{mass:14,name:'volcador'}); }
    // --- máquinas que se mueven ---
    const R=window.rutaADA||{}, gr=place((R.grader||grader)(),10.2,-40,0), ro=place((R.roller||roller)(),11.8,30,0), ex=place((R.excavator||excavator)(),15.5,-30,0), lo=place((R.loader||loader)(),14.5,8,Math.PI*.95);
    if(window.solidVeh){ solidVeh(gr,{mass:16,name:'motoniveladora'}); solidVeh(ro,{mass:12,name:'rodillo'}); solidVeh(ex,{mass:22,name:'excavadora'}); solidVeh(lo,{mass:18,name:'pala cargadora'}); }
    W._obraAnim={t:0,place,gr:{g:gr,lz:-40,d:1,ph:0},ro:{g:ro,lz:30,d:1},ex,lo:{g:lo,ph:0},th,s,at};
    hookObra();
  }
  // ---- animación: la motoniveladora va y viene por la banquina, el rodillo compacta, la excavadora carga, la pala levanta el balde ----
  function obraTick(dt){ const A=W&&W._obraAnim; if(!A||!A.gr.g.parent) return; if(!['play','deploy','spectate','end','brief'].includes(state)) return; dt=Math.min(dt,.1);
    if(camera&&Math.hypot(camera.position.x-W._obra.x,camera.position.z-W._obra.z)>650) return;
    // con un tanque cerca o tiros, paran
    const calm=!tanks.some(t=>!t.dead&&Math.hypot(t.pos.x-W._obra.x,t.pos.z-W._obra.z)<70)&&!noises.some(n=>now-n.t<4&&Math.hypot(n.x-W._obra.x,n.z-W._obra.z)<120);
    if(!calm) return; A.t+=dt;
    const mv=(o,lx,sp,lo,hi,yaw0)=>{ if(o.g.userData.svDead) return 0; o.lz+=o.d*sp*dt; if(o.lz>hi){ o.lz=hi; o.d=-1; } if(o.lz<lo){ o.lz=lo; o.d=1; } A.place(o.g,lx,o.lz,yaw0); return o.d*sp*dt; };
    const spin=(g,d,r)=>{ const w=g.userData.wheels; if(w) w.forEach(x=>x.rotation.x+=d/r); };
    spin(A.gr.g,mv(A.gr,10.2,1.6,-70,60,0),.66);
    const dr=mv(A.ro,11.8,1.2,10,55,0); A.ro.g.userData.drum.rotation.x+=dr/.76; spin(A.ro.g,dr,.78);
    if(!A.ex.userData.svDead){ const u=A.ex.userData, c=(Math.sin(A.t*.45)+1)/2; u.up.rotation.y=.25+c*1.2; u.boom.rotation.x=-.3+Math.sin(A.t*.9)*.15; u.arm.rotation.x=-.4+Math.sin(A.t*.9+1)*.4; u.bk.rotation.x=-.3+Math.sin(A.t*.9+2)*.65; if(u.sync) u.sync(); }
    if(!A.lo.g.userData.svDead){ const u=A.lo.g.userData, c=(Math.sin(A.t*.35)+1)/2; u.arms.rotation.x=-c*.75; u.bk.rotation.x=c*.55-.1; if(u.sync) u.sync(); }
  }
  let hooked=false;
  function hookObra(){ if(hooked||typeof frame!=='function') return; hooked=true; const _f=frame; frame=function(dt){ const r=_f.apply(this,arguments); try{ obraTick(dt); }catch(e){} return r; }; }

  window.rutaADA={cab,cabDecals,plotStrada,plotHood,plotTail,plotFront,adaLogo,Kit,M,trailer,tractor,grader,roller,excavator,loader,buildSemiADA,lonaMat,I_SEMI};
  window.osmObraRuta=osmObraRuta;
})();
