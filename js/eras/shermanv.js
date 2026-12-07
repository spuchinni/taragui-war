/* ---------- Sherman V (M4A4) y Sherman Firefly VC rehechos (07/12/2026, pedido de Sebastián con "Sherman V (War Thunder)" y
   "Sherman Firefly (War Thunder)" de KojfDiscord en Sketchfab de referencia, CC BY; por código) ----------
   Los Sherman que compró la Argentina en 1946–48 eran ex británicos: sobre todo Sherman V (M4A4) y Firefly IC/VC. Envuelve buildW2 cuando
   M.w2.ref==='sh5' (Sherman V: sh_ar) o 'ffvc' (Firefly VC: firefly y ff_ar). Medidas del M4A4: 6,06 × 2,62 × 2,74 m.
   VVSS de 3 bogies con 2 ruedas de rayos, resorte de voluta y rodillo de retorno arriba y atrás, motriz adelante y tensora atrás; trompa
   redonda abulonada en 3 piezas, glacis soldado a 56° con las capotas del conductor y del ayudante (con la .30 en rótula), costados con
   las chapas extra soldadas, casco largo del M4A4 con la cubierta del motor (tapas, rejilla, bolsas y lona) y la popa con los filtros y
   el deflector del escape. Torre fundida redondeada con la mejilla engrosada, mantelete M34 con rotor y coaxial, escotilla partida con la
   .50 y el periscopio. Firefly: 17 libras largo con freno de boca, cajón de la radio atrás de la torre, escotilla del cargador, dos antenas,
   traba del cañón en la popa y eslabones de repuesto colgados en el glacis y los costados. */
(()=>{
  const _b=buildW2;
  buildW2=function(t,M,mat,root,lkL,lkR){ const r=M&&M.w2&&M.w2.ref; if(r!=='sh5'&&r!=='ffvc') return _b.apply(this,arguments); return sherman(t,M,mat,root,lkL,lkR,r==='ffvc'); };
  const lens=new THREE.MeshStandardMaterial({color:0xd8dcd0,roughness:.15,metalness:.6,emissive:0x141410});
  const _cv=new THREE.MeshLambertMaterial({color:0x6e6a4a}), _bag=new THREE.MeshLambertMaterial({color:0x8a7a52}), _wd=new THREE.MeshLambertMaterial({color:0x6b5236});
  const ring=(z,h,y0,y1)=>[[-h,y0,z],[h,y0,z],[h,y1,z],[-h,y1,z]];
  const half=(r,h)=>{ const g=new THREE.CylinderGeometry(r,r,h,18,1,false,-Math.PI/2,Math.PI); g.rotateZ(Math.PI/2); return g; };

  function sherman(t,M,mat,root,lkL,lkR,ff){ shTurMG.t=t;
    const loft=window.loftBT, fixW=window.fixWindingBT;
    const I=M.w2, L=M.L, W=M.W, zf=L/2, zr=-L/2, deck=I.deck, tw=I.trW, tx=W/2-tw/2, hb=.8, sw=W/2-.04, fy=1.02;
    // ---- VVSS de 3 bogies ----
    const wy=.29, wR=.255, BZ=[1.45,-.15,-1.75], SZ=2.5, SY=.68, SR=.31, IZ=-2.62, IY=.42, IR=.29, RY=.84, RR=.1;
    const WZ=[]; for(const b of BZ) WZ.push(b+.29,b-.29);
    const prof=[[SZ,SY+SR+.04],[BZ[0]-.3,RY+RR+.04],[BZ[2]-.3,RY+RR+.04],[IZ,IY+IR+.04],[IZ-IR-.04,IY],[IZ+.1,IY-IR-.02],[WZ[5],0],[WZ[0],0],[SZ-.12,SY-SR-.03],[SZ+SR+.04,SY]];
    for(const s of [-1,1]){ const x=s*tx;
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.06);
      for(let k=0;k<20;k++){ const z=WZ[5]-.2+k*(WZ[0]-WZ[5]+.4)/19; box(root,.07,.05,.07,x,.09,z,darkMat); }
      for(const z of WZ){ const w=dWheel(root,x,wy,z,wR,mat,{rim:.8,holes:6}); for(const dx of [-.1,.1]) cyl(w,wR*.86,wR*.86,.07,0,dx,0,16,darkMat); cyl(w,wR*.25,wR*.25,.42,0,0,0,8,mat); }
      for(const zc of BZ){
        rbox(root,.36,.36,.42,x,.6,zc,mat,.04); cyl(root,.09,.11,.26,x+s*.06,.48,zc,10,darkMat);                        // caja del bogie y resorte
        for(const dz of [-1,1]){ const a=box(root,.08,.09,.36,x+s*.2,.4,zc+dz*.17,darkMat); a.rotation.x=dz*.55; }
        box(root,.16,.1,.18,x,RY-.1,zc-.3,darkMat); const r=dWheel(root,x,RY,zc-.3,RR,mat,{rim:.7}); r.scale.y=.8;        // rodillo de retorno arriba y atrás
        box(root,.05,.36,.36,s*(hb+.02),.66,zc,darkMat); }
      sprocketT(root,x,SY,SZ,SR,13,mat); { const h=cyl(root,.18,.22,.22,s*(hb+.08),SY,SZ,12,mat); h.rotation.z=Math.PI/2; }
      { const w=dWheel(root,x,IY,IZ,IR,mat,{rim:.8,holes:6}); cyl(w,IR*.3,IR*.3,.36,0,0,0,10,mat); }
      { const a=box(root,.08,.08,.45,s*(hb+.05),IY+.1,IZ+.25,darkMat); a.rotation.x=.4; }
    }
    // ---- casco bajo y trompa redonda en 3 piezas ----
    profMesh(root,[[2.45,fy],[zr+.15,fy],[zr,fy-.12],[zr,.46],[zr+.35,.38],[2.2,.38],[2.6,.5]],hb*2,0,mat);
    const nz=2.55, ny=.72, nr=.36;
    { const n=new THREE.Mesh(half(nr,hb*2-.04),mat); n.position.set(0,ny,nz); n.castShadow=true; root.add(n);
      for(const x of [-hb+.03,-.3,.3,hb-.03]){ const f=new THREE.Mesh(half(nr+.03,.06),mat); f.position.set(x,ny,nz); root.add(f);
        for(let i=0;i<7;i++){ const a=-Math.PI/2+i*Math.PI/6, b=cyl(root,.02,.02,.08,x,ny+Math.sin(a)*(nr+.015),nz+Math.cos(a)*(nr+.015),5,darkMat); b.rotation.z=Math.PI/2; } }
      for(const sx of [-1,1]){ const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.75); k.position.set(sx*.55,.5,nz+.3); k.rotation.y=Math.PI/2; root.add(k); } }
    // ---- casco alto soldado: glacis a 56°, costados sobre las orugas, cubierta, popa ----
    const zA=nz+.02, yA=ny+nr, zG=zA-(deck-yA)/Math.tan(34*Math.PI/180), zR=zr+.35, yE=deck-.18;
    fixW(loft(root,[ring(zA,sw-.06,fy-.02,yA),ring(zG,sw,fy-.02,deck),ring(zR,sw,fy-.02,deck),ring(zr+.02,sw,fy+.04,yE)],mat,true));
    const gA=Math.atan2(deck-yA,zA-zG), gp=(u,h=0)=>({y:yA+(deck-yA)*u+h*Math.cos(gA),z:zA-(zA-zG)*u+h*Math.sin(gA)});
    box(root,sw*2+.02,.04,.05,0,deck-.01,zG-.02,darkMat);
    // capotas del conductor (izq.) y del ayudante (der.), periscopios, .30 en rótula a la derecha
    for(const sx of [1,-1]){ const p=gp(.82,.08), c=rbox(root,.58,.26,.5,sx*.46,p.y+.04,p.z+.05,mat,.08); c.rotation.x=-gA*.35;
      box(root,.5,.05,.55,sx*.46,deck+.03,zG-.38,mat); const pr=rbox(root,.12,.1,.14,sx*.46,deck+.1,zG-.28,mat,.02); box(pr,.09,.03,.02,0,.01,.075,lens); }
    { const p=gp(.55,.02), r=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),mat); r.scale.z=.6; r.position.set(-.48,p.y,p.z); root.add(r);
      mgMount(root,-.48,p.y,p.z+.05,{ball:.11,mat,yaw:[-.42,.42],pitch:[-.2,.26],len:.42,seat:['mg1','codriver']}); }
    for(const sx of [-1,1]){ const p=gp(.12,.05), g=new THREE.Group(); g.position.set(sx*.95,p.y,p.z); root.add(g);                 // faros con protector
      const f=cyl(g,.08,.07,.12,0,.06,.03,12,mat); f.rotation.x=Math.PI/2; cyl(g,.06,.06,.01,0,.06,.095,12,lens).rotation.x=Math.PI/2;
      const gd=new THREE.Mesh(new THREE.TorusGeometry(.13,.014,4,12,Math.PI),darkMat); gd.position.set(0,.06,.06); g.add(gd); }
    // chapas extra soldadas en los costados (sobre las estibas de munición)
    for(const [sx,z,w] of [[-1,.95,.95],[1,.4,.9],[-1,.4,.9]]){ const a=rbox(root,.035,.5,w,sx*(sw+.018),deck-.32,z,mat,.01); a.userData.stand=1; }
    // ---- cubierta del motor (casco largo del M4A4): tapas, rejilla, bolsas, lona ----
    { box(root,1.4,.03,.85,0,deck+.015,-1.05,mat); box(root,.02,.035,.85,0,deck+.03,-1.05,darkMat); for(const sx of [-1,1]) box(root,.08,.04,.06,sx*.35,deck+.04,-.68,darkMat);
      box(root,1.6,.03,.8,0,deck+.015,-2.05,darkMat); for(let i=0;i<7;i++) box(root,1.5,.03,.03,0,deck+.035,-1.72-i*.11,mat);
      for(const sx of [-1,1]){ const c=cyl(root,.08,.08,.06,sx*.85,deck+.03,-1.3,10,darkMat); }
      if(!ff){ for(const [x,z] of [[.55,-1.5],[-.5,-1.55],[.05,-1.5]]){ const b=rbox(root,.42,.24,.48,x,deck+.13,z,_bag,.08); b.rotation.y=x*.3; }
        const l=cyl(root,.13,.13,1.4,0,deck+.13,-2.15,10,_cv); l.rotation.z=Math.PI/2; }
      else { const tl=new THREE.Group(); tl.position.set(0,deck,zr+.25); root.add(tl);                                              // traba del cañón
        for(const sx of [-1,1]){ const a=box(tl,.05,.62,.05,sx*.13,.3,0,darkMat); a.rotation.z=sx*.12; } const y=box(tl,.32,.08,.12,0,.6,0,darkMat); } }
    // ---- popa: filtros de aire, deflector del escape, ganchos, luces ----
    { const zp=zr+.02;
      for(const sx of [-1,1]){ const c=cyl(root,.16,.16,.4,sx*.62,fy-.12,zp-.05,14,mat); c.rotation.x=Math.PI/2.4;
        const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.7); k.position.set(sx*.4,.5,zr-.02); k.rotation.y=Math.PI/2; root.add(k);
        const l=rbox(root,.1,.08,.06,sx*.95,yE-.06,zp-.02,darkMat,.015); box(l,.07,.04,.01,0,0,-.035,new THREE.MeshLambertMaterial({color:0x8a1a12,emissive:0x2a0604})); }
      const d=box(root,1.3,.04,.32,0,fy-.02,zp-.17,mat); d.rotation.x=-.5; box(root,1.0,.3,.03,0,yE-.25,zp,mat); }
    // herramientas sobre la cubierta, a los costados
    for(const sx of [-1,1]){ const h=cyl(root,.022,.022,1.3,sx*(sw-.08),deck+.03,-.25,6,_wd); h.rotation.x=Math.PI/2; box(root,.06,.04,.3,sx*(sw-.08),deck+.03,-.95,darkMat); }
    // Firefly: eslabones de repuesto colgados en el glacis y los costados
    if(ff){ const lk=(p,x,y,z,ry,rx)=>{ const b=box(p,.42,.06,.14,x,y,z,darkMat); b.rotation.order='YXZ'; b.rotation.y=ry; b.rotation.x=rx; b.userData.stand=1; return b; };
      for(let r=0;r<4;r++) for(let c=0;c<3;c++){ const p=gp(.18+r*.14,.035); lk(root,-.75+c*.45+(c>0?.0:0),p.y,p.z,0,-gA+Math.PI/2); }
      for(const sx of [-1,1]) for(let c=0;c<14;c++){ const z=1.45-c*.17; if(z<-.9) break;
        const b=box(root,.05,.34,.13,sx*(sw+.035),deck-.3,z,darkMat); b.userData.stand=1; box(root,.06,.03,.13,sx*(sw+.04),deck-.3,z,mat).userData.stand=1; } }
    // ---- torre fundida redondeada ----
    const tur=new THREE.Group(); tur.position.set(I.tx||0,deck,M.tz); root.add(tur);
    const th=M.th, hw=M.tw/2, hl=M.tl/2;
    const plan=[]; for(let i=0;i<22;i++){ const a=i/22*Math.PI*2, c=Math.cos(a), s=Math.sin(a), e=.62;
      let z=Math.sign(c)*Math.pow(Math.abs(c),e)*hl, x=Math.sign(s)*Math.pow(Math.abs(s),e)*hw; if(c>0) x*=1-.18*c; plan.push([x,z]); }
    const trr=(y,k,dz=0)=>plan.map(([x,z])=>[x*k,y,z*k+dz]);
    fixW(loft(tur,[trr(0,1),trr(th*.5,1),trr(th*.85,.9,-.03),trr(th,.74,-.06)],mat,false));
    cyl(tur,hw*.88,hw*.92,.08,0,-.02,0,22,darkMat);
    { const ch=rbox(tur,.06,th*.55,.7,-hw*.93,th*.42,hl*.25,mat,.03); ch.rotation.y=-.18; }                                       // mejilla engrosada
    // escotilla del jefe con la .50, periscopio, ventilador, antenas
    { const hx=-hw*.35, hz=-hl*.35; cyl(tur,.36,.38,.09,hx,th+.0,hz,16,mat); for(const sx of [-1,1]) box(tur,.32,.04,.6,hx+sx*.16,th+.07,hz,mat); box(tur,.02,.05,.6,hx,th+.08,hz,darkMat);
      mgMount(tur,hx+.32,th+.42,hz-.05,{post:.36,cal:12.7,...MG_AA,seat:['commander','loader']});
      const p=rbox(tur,.12,.12,.14,hw*.35,th+.02,hl*.25,mat,.02); box(p,.09,.03,.02,0,.02,.075,lens);
      const v=new THREE.Mesh(new THREE.SphereGeometry(.1,10,6,0,Math.PI*2,0,Math.PI/2),mat); v.position.set(hw*.3,th-.02,-hl*.35); tur.add(v);
      cyl(tur,.04,.05,.06,hw*.55,th*.7,-hl*.8,8,darkMat); t.ant=cyl(tur,.01,.01,2.0,hw*.55,th*.7+1.0,-hl*.8,4,darkMat);
      if(ff){ cyl(tur,.3,.32,.07,hw*.38,th,-hl*.05,14,mat); box(tur,.5,.03,.04,hw*.38,th+.05,-hl*.05,darkMat);                          // escotilla del cargador
        const rb=rbox(tur,.85,.42,.55,0,th*.55,-hl-.22,mat,.03); box(tur,.7,.03,.03,0,th*.78,-hl-.5,darkMat);                         // cajón de la radio
        cyl(tur,.04,.05,.06,-.3,th*.78,-hl-.35,8,darkMat); cyl(tur,.01,.01,2.0,-.3,th*.78+1.0,-hl-.35,4,darkMat); } }
    // mantelete M34 con rotor y coaxial
    const gy=th*.46, G=gunMount(t,tur,0,gy,hl*.86,M.gl,M.gr,mat,{shield:false});
    { const r=cyl(G.gp,.24,.24,1.0,0,0,-.08,18,mat); r.rotation.z=Math.PI/2; }
    rbox(G.gp,.95,.5,.12,0,0,.1,mat,.05); rbox(G.gp,.3,.28,.18,0,0,.22,mat,.06);
    { const c=cyl(G.gp,.022,.022,.26,.32,0,.28,6,darkMat); c.rotation.x=Math.PI/2; cyl(G.gp,.045,.045,.08,.32,0,.18,8,mat).rotation.x=Math.PI/2; }
    box(G.gp,.07,.07,.08,-.3,.12,.18,darkMat);
    if(ff){ const s=cyl(G.barrel,M.gr*1.5,M.gr*1.6,.6,0,0,.45,10,darkMat); s.rotation.x=Math.PI/2;                                     // refuerzo y freno de boca del 17 libras
      const mb=cyl(G.barrel,M.gr*1.8,M.gr*1.8,.28,0,0,M.gl+.02,10,darkMat); mb.rotation.x=Math.PI/2;
      for(const sx of [-1,1]) box(G.barrel,.03,.1,.14,sx*M.gr*1.8,0,M.gl+.02,darkMat); }
    else { const m=cyl(G.barrel,M.gr*1.15,M.gr*1.15,.06,0,0,M.gl+.1,10,darkMat); m.rotation.x=Math.PI/2; }
    t.turret=tur; t.gunPivot=G.gp; t.barrel=G.barrel; t.muzzle=G.muzzle; t.coax=G.coax; t.barrelMesh=G.bm;
    collider(tur,M.tw,th,M.tl,0,th/2,0,t,'turret');
    collider(root,W-.1,deck-.3,L,0,(deck+.3)/2,0,t,'hull');
    t.hTop=deck; t.topH=deck+th+.15; t.aimH=deck*.7; t.glL=1.2;
    const tp=(x,y,z)=>(sd,T)=>{ const c=Math.cos(T.turretYaw), sn=Math.sin(T.turretYaw); return V3((I.tx||0)+x*c+z*sn,deck+y,M.tz-x*sn+z*c); };
    t.seatPos={driver:V3(.46,deck-.45,1.8),gunner:tp(-.3,th*.3,.05),commander:tp(-.3,th*.5,-.35),loader:tp(.35,th*.3,0),
      mg1:V3(-.46,deck-.45,1.8),mg2:V3(-.46,deck-.45,1.7),engine:V3(0,deck*.6,-1.6),trans:V3(0,.7,zf-.4),
      ammo:V3(.6,deck*.45,.4),breech:tp(0,gy,.1)};
  }
})();
