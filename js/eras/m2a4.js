/* ---------- M2A4 rehecho (07/12/2026, pedido de Sebastián con "Light Tank M2A4 (War Thunder)" de KojfDiscord en Sketchfab de referencia:
   "ni se parece, hacelo idéntico"; por código, el modelo no se baja) ----------
   Envuelve buildIW cuando M.iw.ref==='m2a4'. Medidas: 4,43 × 2,47 × 2,49 m (proporciones medidas en la vista de costado de la referencia).
   Tren VVSS: 2 bogies por lado con 2 ruedas de rayos con goma, resorte de voluta en el soporte y rodillo de retorno encima;
   motriz alta adelante y tensora de rayos atrás a la misma altura. Casco: trompa redonda de la transmisión abulonada en 3 piezas,
   glacis inclinado con las viseras del conductor y del ayudante (con la .30 en rótula a la derecha), superestructura ancha que pasa por
   encima de las orugas con las esquinas del frente achaflanadas y una .30 fija en cada una, guardabarros adelante con faros y
   guardamatas en arco, caja del motor más alta atrás con rejillas, filtros de aire redondos a los costados de la popa.
   Torre alta de 8 caras con troneras de visión, techo plano con escotilla, mantelete redondo del 37 mm M5 con la camisa del
   recuperador abajo y la coaxial, y la .30 antiaérea en su poste atrás a la izquierda. Antena en la esquina de la caja del motor. */
(()=>{
  const _b=buildIW;
  buildIW=function(t,M,mat,root,lkL,lkR){ if(!(M&&M.iw&&M.iw.ref==='m2a4')) return _b.apply(this,arguments); return m2a4(t,M,mat,root,lkL,lkR); };
  const lens=new THREE.MeshStandardMaterial({color:0xd8dcd0,roughness:.15,metalness:.6,emissive:0x141410});
  const red=new THREE.MeshLambertMaterial({color:0x8a1a12,emissive:0x2a0604});
  const _wd=new THREE.MeshLambertMaterial({color:0x6b5236}), _cv=new THREE.MeshLambertMaterial({color:0x55553a});
  const arc=(r,tb)=>new THREE.TorusGeometry(r,tb,5,14,Math.PI);
  const half=(r,h)=>{ const g=new THREE.CylinderGeometry(r,r,h,18,1,false,-Math.PI/2,Math.PI); g.rotateZ(Math.PI/2); return g; };   // medio cilindro a lo ancho, mirando adelante

  function m2a4(t,M,mat,root,lkL,lkR){ shTurMG.t=t;
    const loft=window.loftBT, fixW=window.fixWindingBT;
    const I=M.iw, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=1.0, hb=.8, sw=1.2, fy=1.03;   // hb = casco bajo entre orugas, sw = superestructura, fy = encima de la oruga
    // ---- tren de rodaje VVSS ----
    const wy=.3, wR=.25, BZ=[1.025,-.67], WZ=[1.37,.68,-.32,-1.02], SZ=1.88, SY=.66, SR=.3, IZ=-1.72, IY=.64, IR=.29, RY=.86, RR=.09;
    const prof=[[SZ,SY+SR+.05],[BZ[0],RY+RR+.05],[BZ[1],RY+RR+.05],[IZ,IY+IR+.05],[IZ-IR-.05,IY],[IZ+.12,IY-IR-.02],[WZ[3],0],[WZ[0],0],[SZ-.12,SY-SR-.02],[SZ+SR+.05,SY]];
    for(const s of [-1,1]){ const x=s*tx;
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.05);
      for(let k=0;k<18;k++){ const z=WZ[3]-.2+k*(WZ[0]-WZ[3]+.4)/17; box(root,.06,.045,.06,x,.07,z,darkMat); }       // dientes guía
      for(const z of WZ){ const w=dWheel(root,x,wy,z,wR,mat,{rim:.78,holes:6}); cyl(w,wR*.3,wR*.3,.36,0,0,0,10,mat); cyl(w,wR*.13,wR*.13,.39,0,0,0,6,darkMat); }
      for(const zc of BZ){                                                                                                      // soporte del bogie con el resorte de voluta
        for(const dx of [-.12,.12]) box(root,.03,.3,.34,x+dx,.66,zc,mat);
        box(root,.27,.05,.36,x,.8,zc,mat); cyl(root,.085,.1,.22,x,.62,zc,10,darkMat);
        for(const dz of [-1,1]){ const a=box(root,.07,.08,.4,x+s*.15,.44,zc+dz*.17,darkMat); a.rotation.x=dz*.5; }       // brazos de las ruedas
        const r=dWheel(root,x,RY,zc,RR,mat,{rim:.7}); r.scale.y=.75;                                                          // rodillo de retorno
        box(root,.05,.42,.3,s*(hb+.03),.68,zc,mat); }                                                                         // chapa de fijación al casco
      sprocketT(root,x,SY,SZ,SR,13,mat); { const h=cyl(root,.16,.2,.22,s*(hb+.06),SY,SZ,12,mat); h.rotation.z=Math.PI/2; }  // motriz y caja del mando final
      { const w=dWheel(root,x,IY,IZ,IR,mat,{rim:.82,holes:6}); cyl(w,IR*.32,IR*.32,.34,0,0,0,10,mat); }                     // tensora de rayos
      { const a=box(root,.08,.08,.4,s*(hb+.05),IY,IZ+.2,darkMat); a.rotation.x=.1; }
    }
    // ---- casco bajo y trompa redonda de la transmisión (3 piezas abulonadas) ----
    profMesh(root,[[1.95,fy],[zr+.05,fy],[zr,fy-.1],[zr,.42],[zr+.35,.36],[1.6,.36],[1.95,.45]],hb*2,0,mat);
    const nz=1.95, ny=.68, nr=.33;
    { const n=new THREE.Mesh(half(nr,hb*2-.06),mat); n.position.set(0,ny,nz); n.castShadow=n.receiveShadow=true; root.add(n);
      for(const x of [-hb+.04,-.28,.28,hb-.04]){ const f=new THREE.Mesh(half(nr+.025,.05),mat); f.position.set(x,ny,nz); f.castShadow=true; root.add(f);
        for(let i=0;i<7;i++){ const a=-Math.PI/2+i*Math.PI/6, b=cyl(root,.018,.018,.07,x,ny+Math.sin(a)*(nr+.01),nz+Math.cos(a)*(nr+.01),5,darkMat); b.rotation.z=Math.PI/2; } }
      for(const sx of [-1,1]){ const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.65); k.position.set(sx*.5,.45,nz+.26); k.rotation.y=Math.PI/2; root.add(k); } }
    // ---- superestructura: glacis, esquinas achaflanadas, costados sobre las orugas ----
    const zA=2.0, yA=ny+nr+.04, zG=1.45, zC=1.22, zB=-1.98, zE=-2.12, yb=fy-.02;
    const ring=(z,h,y0,y1)=>[[-h,y0,z],[h,y0,z],[h,y1,z],[-h,y1,z]];
    fixW(loft(root,[ring(zA,.78,yb,yA),ring(zG,.92,yb,deck),ring(zC,sw,yb,deck),ring(zB,sw,yb,deck),ring(zE,sw,yb+.06,deck-.14)],mat,true));
    for(const sx of [-1,1]){ rivetsRow(root,sx*(sw+.004),deck-.06,zB+.25,zC-.05,13); rivetsRow(root,sx*(sw+.004),yb+.06,zB+.25,zC-.05,13); }
    box(root,1.84,.03,.05,0,deck-.01,zG-.02,darkMat);
    // glacis: viseras del conductor (izq.) y del ayudante (der.), .30 en rótula a la derecha, escotillas en el techo
    const gA=Math.atan2(deck-yA,zA-zG), gp=(u,h=0)=>({y:yA+(deck-yA)*u+h*Math.cos(gA),z:zA-(zA-zG)*u+h*Math.sin(gA)});
    for(const sx of [1,-1]){ const x=sx*.4;
      { const p=gp(.62,.03), v=rbox(root,.36,.2,.06,x+(sx>0?0:.1),p.y,p.z,mat,.02); v.rotation.x=-(Math.PI/2-gA); box(v,.26,.035,.02,0,.03,.035,darkMat); }
      const h=rbox(root,.56,.08,.5,x,deck+.035,zG-.32,mat,.03); box(h,.46,.02,.02,0,.045,-.2,darkMat);
      for(const dx of [-.18,.18]) box(root,.05,.04,.08,x+dx,deck+.05,zG-.6,darkMat); }
    { const p=gp(.35,.02), r=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),mat); r.scale.z=.6; r.position.set(-.32,p.y,p.z); root.add(r);
      mgMount(root,-.32,p.y,p.z+.05,{ball:.11,mat,yaw:[-.42,.42],pitch:[-.2,.26],len:.42,seat:['mg1','codriver']}); }
    for(let i=0;i<6;i++){ const p=gp(.08+i*.17,.005), b=cyl(root,.02,.02,.02,.0,p.y,p.z,5,darkMat); b.rotation.x=gA; }
    // .30 fijas en las esquinas achaflanadas (tiran derecho)
    for(const sx of [-1,1]){ const x=sx*1.06, y=yb+.28, z=(zG+zC)/2+.03, a=Math.atan2(sw-.92,zG-zC);
      const b=cyl(root,.075,.085,.08,x,y,z,10,mat); b.rotation.order='YXZ'; b.rotation.y=sx*a; b.rotation.x=Math.PI/2;
      mgMount(root,x,y,z+.04,{yaw:[0,0],pitch:[-.05,.08],len:.34,box:false,seat:['driver','mg1','codriver']}); }
    // guardabarros de adelante y de atrás, faros con guardamatas
    for(const s of [-1,1]){ const x=s*1.02, fw=tw+.18, fzA=2.08;
      box(root,fw,.03,fzA-zC+.02,x,fy,(fzA+zC)/2,mat);
      { const dz=.24, dy=fy-.8, b=box(root,fw,.03,Math.hypot(dz,dy),x,(fy+.78)/2,fzA+dz/2,mat); b.rotation.x=Math.atan2(dy,dz); }
      { const b=box(root,fw,.03,.24,x,fy-.08,zE-.08,mat); b.rotation.x=-.65; }
      box(root,.02,.07,fzA-zC,x+s*(fw/2+.01),fy-.02,(fzA+zC)/2,mat);
      const g=new THREE.Group(); g.position.set(s*1.0,fy+.02,1.82); root.add(g);
      box(g,.05,.12,.05,0,.06,0,darkMat); const f=cyl(g,.1,.085,.14,0,.18,.03,12,mat); f.rotation.x=Math.PI/2; const l=cyl(g,.08,.08,.01,0,.18,.105,12,lens); l.rotation.x=Math.PI/2;
      const gd=new THREE.Mesh(arc(.22,.016),darkMat); gd.position.set(0,.04,.04); gd.rotation.y=Math.PI/2; g.add(gd);          // guardamatas en arco
      const gd2=new THREE.Mesh(arc(.22,.016),darkMat); gd2.position.set(0,.04,.04); g.add(gd2);
      cyl(root,.035,.035,.07,s*.86,fy+.035,2.02,6,darkMat); }                                                               // luz de marcha
    // costados: herramientas (pico, pala, barreta) y cable
    for(const s of [-1,1]){ const x=s*(sw+.03);
      { const h=cyl(root,.022,.022,1.1,x,yb+.3,-.6,6,_wd); h.rotation.x=Math.PI/2; box(root,.03,.05,.3,x,yb+.3,-1.17,darkMat); }
      { const h=cyl(root,.02,.02,.9,x,yb+.15,.45,6,_wd); h.rotation.x=Math.PI/2; box(root,.025,.18,.22,x,yb+.15,.98,darkMat); }
      { const c=cyl(root,.018,.018,1.5,x,deck-.12,-.35,5,darkMat); c.rotation.x=Math.PI/2; }
      for(const z of [-1.05,-.15,.75]) box(root,.04,.06,.04,x-s*.01,yb+.3,z,darkMat); }
    // ---- caja del motor (más alta que la cubierta del compartimento de combate) ----
    const eT=deck+.33, eZ0=-.78, eZ1=zB+.02;
    fixW(loft(root,[ring(eZ0,.93,deck-.02,eT-.03),ring(eZ0-.05,.93,deck-.02,eT),ring(eZ1+.06,.93,deck-.02,eT),ring(eZ1,.93,deck-.02,eT-.06)],mat,true));
    box(root,1.4,.03,.75,0,eT+.01,-1.05,darkMat); for(let i=0;i<7;i++) box(root,1.3,.03,.03,0,eT+.03,-.74-i*.1,mat);              // rejilla de entrada
    for(const sx of [-1,1]){ rbox(root,.36,.035,.42,sx*.6,eT+.012,-1.68,mat,.012); cyl(root,.06,.06,.05,sx*.6,eT+.03,-1.68,10,darkMat); }   // tapas y tapones
    box(root,1.86,.03,.04,0,eT-.02,eZ0+.01,darkMat);
    for(const sx of [-1,1]) for(const z of [-.95,-1.45]) box(root,.03,.12,.06,sx*.945,eT-.1,z,darkMat);                         // bisagras
    // filtros de aire redondos a los costados de la popa
    for(const sx of [-1,1]){ const c=cyl(root,.17,.17,.12,sx*(sw+.06),yb+.33,-1.68,16,mat); c.rotation.z=Math.PI/2;
      cyl(root,.18,.18,.02,sx*(sw+.12),yb+.33,-1.68,16,darkMat).rotation.z=Math.PI/2; cyl(root,.05,.05,.03,sx*(sw+.135),yb+.33,-1.68,8,mat).rotation.z=Math.PI/2;
      for(const dy of [-.13,.13]) box(root,.14,.03,.03,sx*(sw+.06),yb+.33+dy,-1.68,darkMat); }
    // popa: puerta, luces, ganchos, silenciador
    { box(root,1.1,.42,.03,0,yb+.2,zE-.005,mat); for(const dx of [-.45,.45]) box(root,.07,.05,.05,dx,yb+.34,zE-.02,darkMat);
      for(const sx of [-1,1]){ const l=rbox(root,.1,.08,.06,sx*.6,deck-.3,zE+.02,darkMat,.015); box(l,.07,.04,.01,0,0,-.035,red);
        const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.65); k.position.set(sx*.5,.5,zr-.02); k.rotation.y=Math.PI/2; root.add(k); }
      const ms=cyl(root,.1,.1,1.0,0,.66,zr+.08,10,darkMat); ms.rotation.z=Math.PI/2; for(const dx of [-.3,.3]) box(root,.05,.18,.06,dx,.78,zr+.12,darkMat); }
    // antena en la esquina de adelante a la izquierda de la caja del motor
    cyl(root,.05,.06,.08,.8,eT+.04,eZ0-.1,8,darkMat);
    const ant=new THREE.Group(); ant.position.set(.8,eT+.08,eZ0-.1); ant.rotation.x=-.5; root.add(ant); cyl(ant,.008,.012,1.9,0,.95,0,4,darkMat); t.ant=ant;
    // lona enrollada atrás de la torre
    { const r=cyl(root,.11,.11,1.2,0,deck+.11,-.55,10,_cv); r.rotation.z=Math.PI/2; for(const dx of [-.38,.38]) cyl(root,.115,.115,.03,dx,deck+.11,-.55,10,darkMat).rotation.z=Math.PI/2; }
    // ---- torre alta de 8 caras ----
    const tur=new THREE.Group(); tur.position.set(I.tx||0,deck,M.tz); root.add(tur);
    const th=M.th, hw=M.tw/2, hl=M.tl/2, plan=[[-.46,1],[.46,1],[1,.52],[1,-.5],[.56,-1],[-.56,-1],[-1,-.5],[-1,.52]].map(([x,z])=>[x*hw,z*hl]);
    const tr=(y,k)=>plan.map(([x,z])=>[x*k,y,z*k]);
    fixW(loft(tur,[tr(0,1),tr(th*.9,.96),tr(th,.93)],mat,true));
    cyl(tur,hw*.95,hw*.98,.08,0,-.02,0,20,darkMat);                                                                              // collar del aro
    for(let i=1;i<8;i++){ const [x0,z0]=plan[i], [x1,z1]=plan[(i+1)%8], fx=(x0+x1)/2*.975, fz=(z0+z1)/2*.975, n=Math.atan2(fx,fz);
      const p=box(tur,.22,.04,.025,fx+Math.sin(n)*.012,th*.66,fz+Math.cos(n)*.012,darkMat); p.rotation.y=n;                     // tronera de visión
      if(i%2===0){ const q=cyl(tur,.05,.05,.03,fx+Math.sin(n)*.014,th*.34,fz+Math.cos(n)*.014,8,darkMat); q.rotation.order='YXZ'; q.rotation.y=n; q.rotation.x=Math.PI/2; } }
    // techo: escotilla partida, ventilador, periscopio
    { const hz=-.15; box(tur,.62,.04,.52,.05,th+.02,hz,mat); box(tur,.02,.045,.52,.05,th+.04,hz,darkMat); for(const dx of [-.2,.3]) box(tur,.06,.04,.08,dx,th+.05,hz-.28,darkMat);
      cyl(tur,.09,.1,.06,-.36,th+.03,-.38,10,mat); const p=rbox(tur,.1,.12,.12,-.3,th+.08,.32,mat,.02); box(p,.08,.04,.02,0,.02,.065,lens); }
    // mantelete redondo del 37 mm M5 con la camisa del recuperador abajo y la coaxial
    const gy=th*.52, G=gunMount(t,tur,0,gy,hl*.93,M.gl,M.gr,mat,{shield:false});
    { const r=cyl(G.gp,.2,.2,.6,0,0,-.03,16,mat); r.rotation.z=Math.PI/2; for(const sx of [-1,1]) cyl(G.gp,.205,.205,.03,sx*.3,0,-.03,16,darkMat).rotation.z=Math.PI/2; }
    rbox(G.gp,.34,.26,.2,0,0,.16,mat,.06);
    { const s=cyl(G.gp,.058,.064,.4,0,-.1,.4,10,mat); s.rotation.x=Math.PI/2; cyl(G.gp,.066,.066,.04,0,-.1,.6,10,darkMat).rotation.x=Math.PI/2; }
    { const c=cyl(G.gp,.02,.02,.2,-.2,-.02,.3,6,darkMat); c.rotation.x=Math.PI/2; box(G.gp,.08,.08,.1,-.2,-.02,.2,mat); }
    box(G.gp,.06,.06,.08,.18,.07,.2,darkMat);                                                                                    // mira telescópica
    { const m=cyl(G.barrel,.045,.045,.06,0,0,M.gl+.1,10,darkMat); m.rotation.x=Math.PI/2; }                                     // refuerzo de la boca
    // .30 antiaérea en su poste atrás a la izquierda
    cyl(tur,.05,.06,.05,hw*.45,th+.02,-hl*.72,8,darkMat);
    mgMount(tur,hw*.45,th+.46,-hl*.72,{post:.4,...MG_AA,seat:['commander','loader']});
    t.turret=tur; t.gunPivot=G.gp; t.barrel=G.barrel; t.muzzle=G.muzzle; t.coax=G.coax; t.barrelMesh=G.bm;
    collider(tur,M.tw,th,M.tl,0,th/2,0,t,'turret');
    collider(root,W-.1,deck-.3,L,0,(deck+.3)/2,0,t,'hull');
    t.hTop=deck; t.topH=deck+th+.15; t.aimH=deck*.7; t.glL=.6;
    const tp=(x,y,z)=>(sd,T)=>{ const c=Math.cos(T.turretYaw), sn=Math.sin(T.turretYaw); return V3((I.tx||0)+x*c+z*sn,deck+y,M.tz-x*sn+z*c); };
    t.seatPos={driver:V3(.4,deck-.45,1.25),gunner:tp(.15,th*.35,0),commander:tp(-.15,th*.5,-.2),loader:tp(-.2,th*.35,-.05),
      mg1:V3(-.4,deck-.45,1.25),mg2:V3(-.4,deck-.45,1.15),engine:V3(0,deck*.6,-1.4),trans:V3(0,.66,zf-.4),
      ammo:V3(.5,deck*.5,M.tz),breech:tp(0,gy,.1)};
  }
})();
