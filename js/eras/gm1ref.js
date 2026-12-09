/* ---------- Mark I, Renault FT y A7V con las referencias de Sketchfab (09/12/2026, pedido de Sebastián: "mejoralos, buscá en la página que
   siempre sacamos y hacelos idénticos"; buscadas con la API desde su Chrome, solo para mirar; por código):
   "Mark I Male" de heska075 y "Day#72: Mark I" de juang3d, "Renault FT-17" de JesperLandin y "A7V 'Wotan' tank" de IvanKoliada.
   - Mark I: el camuflaje "Solomon" de 1916 (manchas grandes de arena, marrón, verde y gris con borde oscuro, como la referencia de
     heska075), escudos del 6 libras más grandes en las barbetas y la cola de ruedas con su cadena.
   - Renault FT: torre de 8 caras con los costados que se cierran arriba (antes un cilindro de 8 lados casi recto), el hongo de ventilación
     más grande, ranuras de visión en cada cara y la tronera abultada; bastidores de la oruga con las tapas de las ballestas.
   - A7V: la caja ya no es recta: los costados se cierran hacia el techo arriba de la línea de las ametralladoras, el frente y la popa caen
     en cuña hacia abajo (como "Wotan"), faldón bajo con remaches, juntas en las chapas, la cúpula con viseras y las persianas de los dos
     Daimler; gris de campaña con manchas apenas más claras, como la referencia. */
(()=>{
  // ---- pintura "Solomon" del Mark I ----
  const _wp=ww1Paint;
  ww1Paint=function(cols,mode){ if(mode!=='sol') return _wp.apply(this,arguments); const base=_wp(cols,'flat');
    return (x,s)=>{ base(x,s); const P=[[.08,.12,1],[.55,.05,2],[.3,.45,3],[.8,.4,1],[.1,.75,2],[.5,.8,3],[.85,.85,2],[.6,.55,1],[.25,.95,1]];
      for(const [u,v,k] of P){ const cx=u*s, cy=v*s, pts=[]; for(let j=0;j<9;j++){ const a=j/9*Math.PI*2, r=s*(.1+Math.random()*.12); pts.push([cx+Math.cos(a)*r*1.4,cy+Math.sin(a)*r*.8]); }
        x.fillStyle=cols[k%cols.length]; x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p)); x.closePath(); x.fill();
        x.strokeStyle='rgba(30,26,20,.75)'; x.lineWidth=4; x.stroke(); }
      x.globalAlpha=.25; for(let i=0;i<50;i++){ x.fillStyle='#5a4a32'; x.beginPath(); x.ellipse(Math.random()*s,s*.7+Math.random()*s*.3,8+Math.random()*30,4+Math.random()*10,0,0,7); x.fill(); } x.globalAlpha=1; }; };
  if(VEH.mk1){ VEH.mk1.camo=['#8f8262','#5c4a32','#4f5a3a','#9d9a86']; VEH.mk1.camoMode='sol'; }
  if(VEH.a7v){ VEH.a7v.camo=['#787c76','#6d716b','#858981','#5f625d']; VEH.a7v.camoMode='flat'; }

  const _bw=buildWW1;
  buildWW1=function(t,M,mat){ if(M&&M.ww1==='a7v'){ const [lkL,lkR]=ww1Tracks(t,'a7v'); t.ant=null; t.ww1='a7v'; return a7v(t,M,mat,t.root,lkL,lkR); }
    const r=_bw.apply(this,arguments); try{ if(M&&M.ww1==='rhombo'&&M.var==='mk1') mk1(t,M,mat); else if(M&&M.ww1==='ft') ft(t,M,mat); }catch(e){ console.warn('gm1ref:',e); } return r; };

  const loft=(...a)=>window.loftBT(...a), fixW=m=>window.fixWindingBT(m), st=m=>{ m.userData.stand=1; return m; };
  const _wd=new THREE.MeshLambertMaterial({color:0x6b5236});

  // ---- Mark I: escudos del 6 libras, cadena de la cola ----
  function mk1(t,M,mat){ const S=t.sponsons; if(!S) return;
    for(const sd of [1,-1]){ const G=S[sd]; const sh=new THREE.Mesh(new THREE.SphereGeometry(.36,14,10,0,Math.PI*2,0,Math.PI/2),mat); sh.rotation.x=Math.PI/2; sh.scale.set(1,.42,1); sh.position.z=.02; G.gp.add(sh);
      const c=cyl(G.barrel,M.gr*1.5,M.gr*1.6,.5,0,0,.38,10,darkMat); c.rotation.x=Math.PI/2; }
    const root=t.root; for(const s of [-1,1]){ const p=[]; for(let i=0;i<=8;i++){ const f=i/8; p.push(new THREE.Vector3(s*.62,1.25-.4*Math.sin(f*Math.PI)*.3-f*.15,-3.6-f*1.2)); }
      const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),16,.02,4,false),darkMat); root.add(m); } }

  // ---- Renault FT: torre de 8 caras que se cierra arriba, hongo, ranuras ----
  function ft(t,M,mat){ const tur=t.turret; if(!tur) return;
    const old=tur.children.find(c=>c.geometry&&c.geometry.type==='CylinderGeometry'&&c.geometry.parameters.radialSegments===8&&c.geometry.parameters.height>.6); if(old) old.visible=false;
    const n=8, ring=(y,r)=>{ const p=[]; for(let i=0;i<n;i++){ const a=(i+.5)/n*Math.PI*2; p.push([Math.sin(a)*r,y,Math.cos(a)*r]); } return p; };
    fixW(loft(tur,[ring(0,.58),ring(.12,.585),ring(.66,.5),ring(.72,.47)],mat,true)).userData.turShell=1;
    const mush=new THREE.Mesh(new THREE.SphereGeometry(.26,12,6,0,Math.PI*2,0,Math.PI/2),mat); mush.position.y=.86; mush.scale.y=.55; tur.add(mush);
    cyl(tur,.16,.18,.12,0,.78,0,10,mat); cyl(tur,.27,.27,.03,0,.86,0,12,darkMat);
    for(let i=0;i<n;i++){ const a=(i+.5)/n*Math.PI*2; if(Math.abs(Math.cos(a))>.9&&Math.cos(a)>0) continue; const fg=new THREE.Group(); fg.rotation.y=a; tur.add(fg);
      const sl=box(fg,.16,.025,.03,0,.5,.535,darkMat); sl.rotation.x=-.12; for(const y of [.16,.62]) for(const x of [-.15,0,.15]){ const r=cyl(fg,.02,.022,.03,x,y,y<.4?.59:.505,5,mat); r.rotation.x=Math.PI/2-.12; } }
    { const b=new THREE.Mesh(new THREE.SphereGeometry(.2,12,8,0,Math.PI*2,0,Math.PI/2),mat); b.rotation.x=Math.PI/2; b.scale.set(1.15,.55,1); b.position.set(0,.42,.52); tur.add(b); }
    const root=t.root; for(const s of [-1,1]) for(const z of [-1.1,-.1,.9]){ const c=box(root,.05,.2,.5,s*.94,.86+z*.095,z,mat); c.rotation.x=-.095; st(c); } }

  // ======================= A7V =======================
  function a7v(t,M,mat,root,lkL,lkR){
    const prof=[[2.6,.85],[-2.6,.85],[-3.02,.45],[-2.7,0],[2.7,0],[3.02,.45]];
    for(const s of [-1,1]){ trackLoop(root,prof,.5,s*1.05,s>0?lkR:lkL,sideTrkMat,.1); for(let i=0;i<8;i++) wheel(root,s*1.05,.2,-2.3+i*.66,.16); }
    // caja: anillos horizontales apilados (planta octogonal con las esquinas achaflanadas): abajo cuña, faja vertical, arriba se cierra
    const RG=(y,hx,hz,c)=>[[-hx+c,y,hz],[hx-c,y,hz],[hx,y,hz-c],[hx,y,-hz+c],[hx-c,y,-hz],[-hx+c,y,-hz],[-hx,y,-hz+c],[-hx,y,hz-c]];
    const yB=.55, y1=1.25, y2=1.95, yT=2.55;
    const body=fixW(loft(root,[RG(yB,1.5,3.05,.25),RG(y1,1.53,3.67,.32),RG(y2,1.53,3.67,.32),RG(yT,1.2,2.95,.3)],mat,true)); body.userData.hullSide=1;
    const kS=(1.53-1.2)/(yT-y2), aS=Math.atan(kS), kE=(3.67-2.95)/(yT-y2), aE=Math.atan(kE), kL=(3.67-3.05)/(y1-yB), aL=Math.atan(kL);
    // faldón bajo, remaches, juntas de las chapas en la faja vertical y en la parte que se cierra
    for(const s of [-1,1]){ const xo=s*1.53;
      st(box(root,.06,.36,6.0,s*1.5,.42,0,mat)); rivetsLine(root,[s*1.535,.52,-2.9],[s*1.535,.52,2.9],22,'x',mat);
      rivetsLine(root,[xo+s*.02,y1+.06,-3.3],[xo+s*.02,y1+.06,3.3],26,'x',mat); rivetsLine(root,[xo+s*.02,y2-.06,-3.3],[xo+s*.02,y2-.06,3.3],26,'x',mat);
      for(const z of [-2.4,-1.3,1.25,2.35]){ st(box(root,.025,y2-y1,.09,xo+s*.012,(y1+y2)/2,z,mat)); rivetsLine(root,[xo+s*.03,y1+.12,z],[xo+s*.03,y2-.12,z],5,'x',mat);
        const j=st(box(root,.025,(yT-y2)/Math.cos(aS),.09,s*(1.53-(1.53-1.2)/2)+s*.012,(y2+yT)/2,z*(1-.1),mat)); j.rotation.z=s*aS; }
      for(const z of [1.8,-1.6]) ballMG(root,s*1.56,1.62,z,s*Math.PI/2,mat);                    // dos Maxim por costado
      hDoor(root,xo+s*.02,1.48,-.2,s*Math.PI/2,.62,.62,mat);                                     // puerta lateral
      { const c=new THREE.Group(); c.position.set(s*(1.53-(1.53-1.2)*.45)+s*.02,y2+(yT-y2)*.45,.9); c.rotation.z=s*aS; root.add(c); ironCross(c,0,0,0,0,1.0); }
      towHook(root,s*.95,.85,3.15,0,mat); towHook(root,s*.95,.85,-3.15,Math.PI,mat);
      for(const z of [-2.7,2.7]){ const e=new THREE.Mesh(new THREE.TorusGeometry(.07,.02,5,10),darkMat); e.position.set(s*1.0,yT+.06,z*.98); root.add(e); } }
    // frente: tronera del 57 mm en la faja vertical con su marco, viseras; popa: dos Maxim y la puerta
    for(const x of [-.7,.7]) ballMG(root,x,1.62,-3.69,Math.PI,mat);
    rivetsLine(root,[-1.2,y2-.06,3.69],[1.2,y2-.06,3.69],10,'z',mat); rivetsLine(root,[-1.2,y1+.06,3.69],[1.2,y1+.06,3.69],10,'z',mat);
    rivetsLine(root,[-1.2,y2-.06,-3.69],[1.2,y2-.06,-3.69],10,'z',mat); rivetsLine(root,[-1.2,y1+.06,-3.69],[1.2,y1+.06,-3.69],10,'z',mat);
    { const c=new THREE.Group(); c.position.set(0,y2+(yT-y2)*.5,3.67-(3.67-2.95)*.5+.02); c.rotation.x=aE; root.add(c); ironCross(c,0,0,0,Math.PI/2,.75); }
    // cúpula del conductor y del comandante, con viseras y escotillas
    const cup=new THREE.Group(); cup.position.set(0,yT,.3); root.add(cup);
    fixW(loft(cup,[RG(0,.82,.98,.12),RG(.48,.8,.95,.12),RG(.66,.72,.86,.12)],mat,true));
    slits(cup,3,0,.42,.97,0,.2); slits(cup,3,0,.42,-.97,0,.2); for(const s of [-1,1]) slits(cup,2,s*.81,.42,0,Math.PI/2,.25);
    for(const sx of [-.42,.42]){ const vz=visor(cup,sx,.34,.97,0,.3,.18,mat,.3); vz.rotation.x=-.1; }
    for(const sx of [-.36,.36]){ box(cup,.5,.05,.55,sx,.68,-.12,mat); box(cup,.1,.03,.03,sx,.72,-.12,darkMat); }
    rivetsLine(cup,[-.7,.62,.86],[.7,.62,.86],8,'y',mat); rivetsLine(cup,[-.7,.62,-.86],[.7,.62,-.86],8,'y',mat);
    louvres(root,1.3,.7,7,0,yT+.02,-2.0,mat); louvres(root,1.3,.6,6,0,yT+.02,1.8,mat);           // persianas de los dos Daimler
    for(const sx of [-1,1]){ const e=cyl(root,.07,.07,.5,sx*.85,yT+.2,-2.5,8,darkMat); }          // escapes
    const G=gunMount(t,root,0,1.6,3.62,M.gl,M.gr,mat,{shR:.3}); useGun(t,G);
    box(root,.95,.08,.08,0,1.95,3.7,mat); box(root,.95,.08,.08,0,1.25,3.7,mat); for(const s of [-1,1]) box(root,.08,.7,.08,s*.47,1.6,3.7,mat);   // marco de la tronera
    collider(root,3.06,2.6,7.34,0,1.4,0,t,'hull'); collider(root,1.4,.9,.5,0,1.65,3.55,t,'turret');
    t.hTop=2.6; t.topH=3.4; t.aimH=1.6; t.glL=.6;
    t.seatPos={driver:V3(-.3,2.75,.3),commander:V3(.3,2.85,.4),gunner:V3(0,1.6,3.0),loader:V3(.45,1.4,2.6),mg1:V3(-1.25,1.6,1.8),mg2:V3(1.25,1.6,1.8),mg3:V3(-1.25,1.6,-1.6),mg4:V3(1.25,1.6,-1.6),
      mech1:V3(-.55,1.05,0),mech2:V3(.55,1.05,0),engine:V3(0,1.0,-.1),trans:V3(0,.8,-.7),ammo:V3(0,1.0,2.0),ammo2:V3(0,1.0,-2.1),breech:V3(0,1.6,3.25)};
  }
})();
