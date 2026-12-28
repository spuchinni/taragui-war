/* ---------- 1.ª Guerra rehecha, 1.ª tanda (28/12/2026; usa T5, T7, T8, T10, T12, T15 y T19) ----------
   Los romboides ingleses (Mark I, Mark IV macho y hembra, Mark V, el de EE. UU. y el Beutepanzer), el Renault FT y el Whippet.
   Referencias, solo para mirar: los perfiles a escala de Tank Encyclopedia medidos con una regla en metros y vistas de Sketchfab.
   z del casco (0 = centro, + = adelante), y desde el piso, x positiva = izquierda.
   Va después de gm1ref.js: envuelve buildWW1 y despacha antes que los constructores viejos (que quedan para los demás). */
(()=>{
  if(!window.T19||typeof buildWW1!=='function') return;
  const {rbox,add,geo,pipe,bolts,weld,joinGun,cast}=DET3, {_steel,_rub,_wd}=DET3.M, {grp,lift,rx,st,ns}=HORST2, {prisma,cinta,anillo,chapas,tubo,gancho,negro}=T5, {wheel,disco}=T7, {cilX,cilZ,motriz}=T8, {circ}=T10, {fila,remX,remY,remZ,ranura}=T12, {sobre,oxido}=T15, {deCaja,caja,visor,puerta,tapa,viga}=T19;
  const madera=new THREE.MeshLambertMaterial({color:0x6a5236}), herrumbre=new THREE.MeshLambertMaterial({color:0x5a3a2a});
  // ---- ayudas de la época ----
  // cantos redondeados con la pintura sin estirar en los techos anchos (la fórmula de siempre es simétrica en x: de un borde al otro daba siempre el mismo punto)
  const roundPoly=(m,r,seg)=>{ DET3.roundPoly(m,r,seg); const g=m.geometry, P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv; for(let i=0;i<U.count;i++) if(Math.abs(N.getY(i))>.5) U.setXY(i,P.getX(i)*.3+.5,P.getZ(i)*.3); return m; };
  const unir=m=>{ if(!window.fundir) return; m.yg.traverse(c=>{ if(c.isMesh){ c.castShadow=c.material!==_steel; c.receiveShadow=true; } }); fundir(m.pg); fundir(m.yg,[m.pg]); };
  // puntos cada d metros sobre un contorno cerrado
  const cada=(P,d)=>{ const S=[0]; for(let i=1;i<=P.length;i++){ const a=P[i-1], b=P[i%P.length]; S.push(S[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1])); } const L=S[P.length], n=Math.round(L/d), R=[]; let j=0; for(let k=0;k<n;k++){ const s=k/n*L; while(S[j+1]<s) j++; const f=(s-S[j])/((S[j+1]-S[j])||1), a=P[j], b=P[(j+1)%P.length]; R.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]); } return R; };
  // tramo del contorno entre z0 y z1 (franjas pintadas y refuerzos que siguen la forma del bastidor)
  const recorte=(P,z0,z1)=>{ const c=(Q,k,m)=>{ const R=[]; for(let i=0;i<Q.length;i++){ const a=Q[i], b=Q[(i+1)%Q.length], A=(a[0]-k)*m>=0, B=(b[0]-k)*m>=0; if(A) R.push(a); if(A!==B){ const f=(k-a[0])/(b[0]-a[0]); R.push([k,a[1]+(b[1]-a[1])*f]); } } return R; }; return c(c(P,z0,1),z1,-1); };
  const altos=(P,z)=>{ const Y=[]; for(let i=0;i<P.length;i++){ const a=P[i], b=P[(i+1)%P.length]; if((a[0]-z)*(b[0]-z)<=0&&a[0]!==b[0]) Y.push(a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0])); } return [Math.min(...Y),Math.max(...Y)]; };
  // números pintados a mano (blancos), apoyados en el costado
  const LT=new Map(), letra=(txt,col)=>{ const k=txt+col; let m=LT.get(k); if(m) return m; const c=document.createElement('canvas'); c.width=256; c.height=96; const x=c.getContext('2d'); x.fillStyle=col; x.font='bold 84px "Arial Narrow",Arial,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(txt,128,52,250); x.globalCompositeOperation='destination-out'; for(let i=0;i<260;i++){ const q=(i*7919)%25600; x.globalAlpha=.5; x.fillRect(q%256,(q/256|0),1+i%3,1+i%2); } const T=new THREE.CanvasTexture(c); T.anisotropy=4; m=new THREE.MeshLambertMaterial({map:T,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}); LT.set(k,m); return m; };
  const pinta=(p,txt,x,y,z,s,h,col='#e4dfd0')=>{ const m=new THREE.Mesh(geo('t22p'+h,()=>new THREE.PlaneGeometry(h*256/96,h)),letra(txt,col)); m.position.set(x,y,z); m.rotation.y=s*Math.PI/2; m.userData.stand=1; m.receiveShadow=true; p.add(m); return m; };
  // ametralladoras: Lewis (camisa gorda) y Hotchkiss (aletas)
  const lewis=(p,L)=>{ cilZ(p,.052,.052,L,0,0,L/2+.04,20,_steel); for(let i=0;i<4;i++) cilZ(p,.056,.056,.012,0,0,.08+i*(L-.06)/3,20,_steel); cilZ(p,.04,.052,.05,0,0,L+.06,20,_steel); ns(cilZ(p,.028,.028,.006,0,0,L+.087,14,negro)); };
  const hotch=(p,L)=>{ cilZ(p,.028,.034,.2,0,0,.12,16,_steel); for(let i=0;i<7;i++) cilZ(p,.042,.042,.012,0,0,.14+i*.024,18,_steel); cilZ(p,.015,.018,L-.2,0,0,.2+(L-.2)/2,14,_steel); cilZ(p,.024,.02,.06,0,0,L,14,_steel); cilZ(p,.012,.012,.26,0,-.045,.18,10,_steel); ns(cilZ(p,.01,.01,.006,0,0,L+.032,10,negro)); };
  // rótula: aro abulonado y bocha
  const rotula=(p,R,mat)=>{ cast(p,[[R*1.45,-.02],[R*1.45,.02],[R*1.3,.045],[R*1.0,.05],[R*.96,.02]].map(([r,z])=>circ(30,a=>[Math.cos(a)*r,Math.sin(a)*r,z])),mat); bolts(p,circ(8,a=>[Math.cos(a+.2)*R*1.24,Math.sin(a+.2)*R*1.24,.046]),'z',.012); };
  const bocha=(p,R,mat)=>add(p,geo('t22b'+R,()=>new THREE.SphereGeometry(R,26,16)),mat);
  const mgRot=(t,p,x,y,z,face,mat,o)=>{ const g=grp(p,x,y,z); g.rotation.y=face; rotula(g,.12,mat); const m=mgMount(g,0,0,.0,{ball:.115,mat,yaw:o.yaw,pitch:[-.3,.3],len:o.len||.5,seat:o.seat,box:false}); bocha(m.pg,.117,mat); const q=grp(m.pg,0,0,.08); (o.arma||lewis)(q,(o.len||.5)-.08); unir(m); return m; };
  const cadena=(p,A,B,flecha,mat,n)=>{ const E=geo('t22e',()=>new THREE.TorusGeometry(.028,.008,6,12).scale(1,1.5,1)), P=[]; for(let i=0;i<=n;i++){ const f=i/n; P.push(new THREE.Vector3(A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f-Math.sin(f*Math.PI)*flecha,A[2]+(B[2]-A[2])*f)); } for(let i=0;i<n;i++){ const m=add(p,E,mat); m.position.lerpVectors(P[i],P[i+1],.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),P[i+1].clone().sub(P[i]).normalize()); if(i%2) m.rotateY(Math.PI/2); ns(m); } };
  const maza=(root,x,y,z,r,q0,mat)=>{ const w=wheel(root,x,y,z,r); cyl(w,r,r,.05,0,q0*.0,0,34,mat); cyl(w,r*.55,r*.6,.05,0,q0*.04,0,28,mat); cyl(w,r*.2,r*.26,.05,0,q0*.08,0,18,_steel); for(const a of circ(8,a=>a)) ns(cyl(w,.016,.016,.03,Math.cos(a)*r*.78,q0*.035,Math.sin(a)*r*.78,6,_steel)); for(const a of circ(6,a=>a)) ns(cyl(w,.012,.012,.02,Math.cos(a)*r*.4,q0*.07,Math.sin(a)*r*.4,6,_steel)); return w; };

  // =================================== Mark I / IV / V ===================================
  const OR=[[2.5,2.1],[1.7,2.21],[.5,2.25],[-.8,2.24],[-1.75,2.06],[-2.6,1.66],[-3.4,1.17],[-3.85,.85],[-4.02,.55],[-3.9,.28],[-3.5,.13],[-2.2,.04],[-.6,0],[.9,0],[1.6,.1],[2.4,.35],[3.1,.72],[3.75,1.14],[4.0,1.42],[3.98,1.72],[3.75,1.92],[3.3,2.0]];
  const SM=chaikin(OR,2), FR=insetPoly(SM,.105), RI=insetPoly(SM,.19), RN=insetPoly(SM,.33);
  function rombo(t,M,mat,root,lkL,lkR){ shTurMG.t=t;
    const v=M.var, fem=v==='mk4f', mk1=v==='mk1', mk5=v==='mk5', beute=v==='beute', us=t.T.nation==='us', hw=M.W/2, X=hw-.005, cw=.785;
    for(const s of [-1,1]){ const x=s*(hw-.275), q0=s>0?-1:1, xo=s*X;
      const f=profMesh(root,FR,.53,x,mat); f.userData.hullSide=1; trackLoop(root,OR,.54,x,s>0?lkR:lkL,sideTrkMat,.1);
      bolts(root,cada(RI,.125).map(([z,y])=>[xo+s*.004,y,z]),'x',.015); bolts(root,cada(RI,.25).map(([z,y])=>[s*(cw-.0),y,z]).filter(p=>p[2]>2.9||p[2]<-3.2),'x',.015);
      // tapajuntas verticales con dos hileras y remaches de la viga de abajo
      for(const [z,a] of [[-3.3,.1],[-2.62,.12],[-1.8,.12],[-.93,.13],[2.15,.13],[2.88,.12]]){ const [y0,y1]=altos(RI,z); prisma(root,recorte(RI,z-a/2,z+a/2),xo-s*.01,xo+s*.012,mat); const n=Math.round((y1-y0)/.12); for(const q of [-.028,.028]) remX(root,n,[xo+s*.014,y0+.05,z+q],[xo+s*.014,y1-.05,z+q],.013); }
      remX(root,24,[xo+s*.003,2.06,1.55],[xo+s*.003,2.06,-.75],.013); remX(root,14,[xo+s*.003,.44,-1.0],[xo+s*.003,.44,-3.2],.013); remX(root,20,[xo+s*.003,.33,1.4],[xo+s*.003,.33,-.85],.013);
      // riel de los rodillos: pestaña que sigue el borde de abajo y ejes asomando de a pares
      { const B=RN.filter(([z,y])=>y<1.15&&z>-3.3&&z<3.35).sort((a,b)=>a[0]-b[0]); pipe(root,B.filter((_,i)=>i%3===0||i===B.length-1).map(([z,y])=>[xo+s*.008,y,z]),.018,mat,{n:70,s:6}); B.filter((_,i)=>i%2===0).forEach(([z,y])=>{ const r=wheel(root,xo-s*.01,y-.065,z,.05); cyl(r,.04,.045,.05,0,q0*.012,0,14,_steel); cyl(r,.018,.018,.03,0,q0*.045,0,6,_steel); }); }
      // tensor de la oruga en la punta del cuerno, por fuera y por dentro
      for(const e of [1,-1]){ const g=grp(root,e>0?xo:s*(cw-.0),1.55,3.62); g.rotation.x=.42; const k=e*s; rbox(g,.05,.17,.44,k*.015,0,0,mat,.012); rbox(g,.04,.1,.3,k*.045,0,.03,mat,.01); cilX(g,.05,.05,.07,k*.06,0,.1,18,_steel); cilX(g,.028,.028,.05,k*.1,0,.1,6,_steel); cilZ(g,.02,.02,.2,k*.05,0,-.16,10,_steel); bolts(g,[-.19,-.06,.19].flatMap(z=>[-.062,.062].map(y=>[k*.045,y,z])),'x',.013); }
      // mazas de la transmisión
      maza(root,xo+s*.02,.58,-3.62,.15,q0,mat); maza(root,xo+s*.02,.82,-3.12,.14,q0,mat); if(!fem) cilX(root,.17,.18,.03,xo+s*.012,1.2,-1.18,34,mat); else { cilX(root,.18,.185,.03,xo+s*.012,1.2,-1.05,34,mat); maza(root,xo+s*.02,.97,-1.35,.15,q0,mat); } bolts(root,circ(8,a=>[xo+s*.03,1.2+Math.cos(a)*.14,(fem?-1.05:-1.18)+Math.sin(a)*.14]),'x',.012);
      rbox(root,.03,.1,.34,xo+s*.012,.72,-.78,mat,.01);
      if(mk5){ const g=grp(root,xo,1.3,-1.36); g.visible=true; rbox(g,.04,.62,.66,s*.005,0,0,mat,.012); ns(rbox(g,.02,.54,.58,s*.02,0,0,negro,.004)); for(let i=0;i<9;i++) rbox(g,.045,.014,.58,s*.028,-.24+i*.06,0,mat,.003).rotation.z=s*.55; }
      // franjas blanca, roja y blanca de los cuernos
      if((v==='mk4'||mk5||fem)&&!beute) for(const [a,b,m] of [[3.62,4.2,_wMat],[3.26,3.62,_rMat],[2.94,3.26,_wMat]]) prisma(root,recorte(FR,a,b),xo-s*.01,xo+s*.0035,m);
      if(beute){ ironCross(root,xo+s*.012,1.35,2.5,0,1.05); ironCross(root,xo+s*.012,1.15,-2.2,0,1.05); }
      else pinta(root,mk1?'C15':fem?'F102':us?'301':mk5?'J 14':'F56',xo+s*.017,mk1?1.72:1.62,mk1?3.45:-2.2,s,mk1?.2:.34); }
    // casco del medio: techo, plano de adelante, mentón y panza
    { const H=[[1.8,2.17],[2.8,1.97],[3.36,1.5],[3.3,1.36],[2.0,.42],[-2.9,.42],[-3.35,.75],[-3.35,1.18],[-2.95,1.48],[-1.68,2.12],[-1.3,2.17]]; roundPoly(prisma(root,H,-cw,cw,mat),.012).userData.hullSide=1;
      const k=.47/.56, g=sobre(root,0,1.735,3.08,k), L=Math.hypot(.47,.56); remY(g,13,[-.72,.004,-L/2+.06],[.72,.004,-L/2+.06],.014); remY(g,13,[-.72,.004,L/2-.05],[.72,.004,L/2-.05],.014); for(const s of [-1,1]) remY(g,6,[s*.73,.004,-L/2+.1],[s*.73,.004,L/2-.1],.014);
      { const h=grp(root,.0,1.5,3.36); rbox(h,.26,.12,.05,0,0,.0,mat,.012); for(const s of [-1,1]) rbox(h,.03,.13,.14,s*.06,0,.06,mat,.012); cilX(h,.022,.022,.2,0,0,.1,12,_steel); bolts(h,[-.1,.1].flatMap(a=>[-.035,.035].map(b=>[a,b,.03])),'z',.012); }
      const d=sobre(root,0,1.8,-2.32,-.64/1.27); for(const z of [-.62,.0,.62]) remY(d,12,[-.72,.004,z],[.72,.004,z],.013); rbox(d,.9,.03,.5,0,.012,-.3,mat,.02); for(let i=0;i<8;i++) ns(rbox(d,.8,.014,.035,0,.032,-.5+i*.058,i%2?mat:negro,.003)); 
      for(const s of [-1,1]) remY(root,26,[s*.73,2.174,1.7],[s*.73,2.174,-1.25],.013); for(const z of [1.3,.4,-.5]) remY(root,12,[-.66,2.174,z],[.66,2.174,z],.013); }
    // cabina
    { const C=[[2.78,1.9],[2.78,2.49],[2.75,2.52],[2.04,2.52],[1.84,2.17],[1.84,1.9]]; roundPoly(prisma(root,C,-.74,.74,mat),.01);
      remZ(root,13,[-.69,2.47,2.784],[.69,2.47,2.784],.013); remZ(root,13,[-.69,2.02,2.784],[.69,2.02,2.784],.013); for(const s of [-1,1]){ remZ(root,4,[s*.7,2.08,2.784],[s*.7,2.42,2.784],.013); remX(root,6,[s*.744,2.47,2.68],[s*.744,2.47,2.1],.013); remX(root,4,[s*.744,2.2,2.72],[s*.744,2.44,2.72],.013); remY(root,6,[s*.69,2.524,2.7],[s*.69,2.524,2.1],.012); const w=grp(root,s*.744,2.36,2.4); w.rotation.y=s*Math.PI/2; rbox(w,.18,.08,.02,0,0,.004,mat,.01); ranura(w,0,0,.016,.12);
        // visores: marco, tapa levantada con bisagras y ranura
        const g=grp(root,s*.42,2.27,2.785); rbox(g,.36,.27,.03,0,0,0,mat,.014); ns(rbox(g,.27,.15,.012,0,-.015,.014,negro,.005)); const q=grp(g,0,.105,.03); q.rotation.x=-.42; rbox(q,.32,.22,.022,0,-.105,.0,mat,.03); ranura(q,0,-.11,.013,.17); for(const a of [-.1,.1]){ cilX(g,.017,.017,.07,a,.11,.028,12,mat); rbox(q,.03,.12,.012,a,-.07,.015,mat,.004); } weld(g,[.14,-.1,.015],[.14,-.06,.1],_steel); bolts(g,[-.15,.15].flatMap(a=>[-.11,.11].map(b=>[a,b,.016])),'z',.011); }
      mgRot(t,root,0,2.2,2.79,0,mat,{yaw:[-.7,.7],seat:['commander'],len:.52,arma:mk1?hotch:lewis});
      const h=grp(root,0,2.52,2.4); tapa(h,.56,.46,mat); }
    // techo: tapa redonda, ventilación, escape y silenciador
    { const g=grp(root,-.38,2.17,.62); cyl(g,.25,.27,.05,0,.02,0,34,mat); cyl(g,.2,.21,.05,0,.06,0,30,mat); lift(g,0,.085,0,_steel); bolts(g,circ(12,a=>[Math.cos(a)*.235,.047,Math.sin(a)*.235]),'y',.011); }
    if(!mk5) roundPoly(prisma(root,[[-.18,2.15],[-.55,2.44],[-.62,2.44],[-.8,2.15]],-.3,.3,mat),.01);
    if(!mk1){ const y=2.33, x0=.34, z1=mk5?1.4:1.65, z0=mk5?.42:.32; cilZ(root,.095,.095,z1-z0,x0,y,(z1+z0)/2,28,herrumbre); for(const z of [z0+.06,z1-.12]){ cilZ(root,.102,.102,.04,x0,y,z,28,mat); rbox(root,.05,.14,.04,x0,y-.12,z,mat,.006); } cilZ(root,.05,.05,.2,x0,y,z1+.02,16,herrumbre);
      pipe(root,mk5?[[x0,y,z0],[x0+.42,2.3,.2],[x0+.42,2.28,-1.2],[x0+.42,2.12,-1.9],[x0+.42,1.62,-2.75]]:[[x0,y,z0],[x0+.02,2.32,-.6],[x0+.1,2.24,-1.6],[x0+.2,1.95,-2.35],[x0+.2,1.62,-2.75]],.036,herrumbre,{n:50,s:12});
      if(!mk5) { const P=[[-1.5,2.0],[-1.52,2.38],[-1.62,2.4],[-2.4,2.03],[-2.4,1.6],[-1.8,1.9]]; prisma(root,P,-.42,.28,mat); for(const s of [-.425,.285]) remX(root,7,[s,2.34,-1.58],[s,1.98,-2.35],.011); const g=grp(root,-.07,2.2,-1.51); ns(rbox(g,.56,.26,.02,0,0,.012,negro,.004)); for(let i=0;i<5;i++) rbox(g,.56,.012,.04,0,-.1+i*.05,.02,mat,.003).rotation.x=.5; } }
    else for(const [x,z] of [[.4,.75],[.4,-.2],[-.1,-.95]]){ cilX(root,.05,.05,.2,x,2.26,z,16,herrumbre); cyl(root,.045,.045,.12,x,2.2,z,14,herrumbre); }
    if(!mk1){ // tanque de nafta blindado entre los cuernos de atrás
      const P=[[-3.3,.62],[-3.3,1.34],[-3.72,1.28],[-3.82,1.16],[-3.82,.72],[-3.72,.62]]; roundPoly(prisma(root,P,-.74,.74,mat),.014); remZ(root,12,[-.68,1.12,-3.824],[.68,1.12,-3.824],.013); remZ(root,12,[-.68,.76,-3.824],[.68,.76,-3.824],.013); for(const x of [-.4,.4]){ rbox(root,.09,.62,.02,x,.95,-3.826,mat,.005); cyl(root,.055,.06,.05,x,1.34,-3.5,20,mat); } for(const s of [-1,1]) gancho(root,s*.62,.55,-3.36,-1,mat);
      // rieles de la viga sobre postes, y la viga de desatasco con sus cadenas
      const xr=.8, R=mk5?[[3.12,2.0],[2.82,2.44],[-1.3,2.56],[-2.25,2.1],[-3.1,1.34]]:[[3.3,1.98],[2.78,2.6],[0,2.6],[-1.5,2.46],[-2.45,2.06],[-3.05,1.36]];
      for(const s of [-1,1]){ for(let i=0;i<R.length-1;i++){ viga(root,[s*xr,R[i][1],R[i][0]],[s*xr,R[i+1][1],R[i+1][0]],.07,.022,mat); viga(root,[s*(xr+.028),R[i][1]-.025,R[i][0]],[s*(xr+.028),R[i+1][1]-.025,R[i+1][0]],.014,.06,mat); } for(const z of mk5?[1.0,-.35]:[1.2,0,-1.55]){ const [,y1]=altos(FR,z), yr=(()=>{ for(let i=0;i<R.length-1;i++) if(z<=R[i][0]&&z>=R[i+1][0]) return R[i][1]+(R[i+1][1]-R[i][1])*(z-R[i][0])/(R[i+1][0]-R[i][0]); })(); rbox(root,.05,yr-y1+.06,.05,s*xr,(yr+y1)/2-.03,z,mat,.006); rbox(root,.03,.12,.14,s*xr,yr-.05,z,mat,.006); } }
      const zb=fem?-.75:.2, yb=mk5?2.69:fem?2.72:2.77; { const g=grp(root,0,yb,zb); g.rotation.x=fem?.1:0; rbox(g,2.5,.26,.3,0,0,0,madera,.02); for(const s of [-1,1]){ rbox(g,.24,.272,.312,s*1.14,0,0,mat,.012); rbox(g,.06,.272,.312,s*.62,0,0,_steel,.008); bolts(g,[-.07,.07].flatMap(a=>[1.08,1.2].map(b=>[s*b,a,.158])),'z',.013); cadena(g,[s*.95,-.1,.15],[s*1.04,-.42,.7],.05,_steel,11); cadena(g,[s*.95,-.1,-.15],[s*1.04,-.44,-.62],.05,_steel,11); } } }
    else { // Mark I: techo de malla contra granadas y la cola de dos ruedas para doblar
      const z0=-1.0, z1=2.95, yb=2.32, yc=2.86, xe=1.22, tej=new THREE.MeshBasicMaterial({color:0x4a4a3e,wireframe:true}), L=Math.hypot(xe,yc-yb), an=Math.atan2(yc-yb,xe);
      viga(root,[0,yc,z0],[0,yc,z1],.05,.05,madera); for(const s of [-1,1]){ viga(root,[s*xe,yb,z0],[s*xe,yb,z1],.06,.05,madera); const m=new THREE.Mesh(geo('t22m',()=>new THREE.PlaneGeometry(L,z1-z0,18,56)),tej); m.rotation.order='ZXY'; m.rotation.z=-s*an; m.rotation.x=-Math.PI/2; m.position.set(s*xe/2,(yb+yc)/2+.01,(z0+z1)/2); m.userData.stand=1; root.add(m); }
      for(const z of [z0,z0+(z1-z0)/4,(z0+z1)/2,z0+(z1-z0)*.75,z1]){ for(const s of [-1,1]) viga(root,[0,yc,z],[s*xe,yb,z],.045,.045,madera); viga(root,[-xe,yb,z],[xe,yb,z],.045,.045,madera); viga(root,[0,yb,z],[0,yc,z],.045,.045,madera); }
      for(const s of [-1,1]) for(const z of [z0,(z0+z1)/2-.02,z1]){ const [,y1]=altos(FR,z); viga(root,[s*.82,y1-.05,z],[s*.82,yb,z],.045,.045,_steel); }
      const g=grp(root,0,.66,-5.1); cilX(g,.045,.045,1.5,0,0,0,18,_steel); for(const s of [-1,1]){ viga(g,[s*.5,.0,0],[s*.3,.02,1.8],.1,.13,mat); const w=wheel(root,s*.68,.66,-5.1,.65); disco(w,'t22c',.65,0,1,.05,[[.9,1],[1,1],[1,-1],[.9,-1],[.9,1]],_steel,44); cyl(w,.12,.12,.22,0,0,0,22,_steel); for(const a of circ(12,a=>a)){ const r=cyl(w,.024,.03,.5,Math.cos(a)*.34,0,Math.sin(a)*.34,8,madera); r.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.cos(a),0,Math.sin(a))); } cyl(w,.06,.07,.05,0,(s>0?-1:1)*.13,0,16,_steel); }
      rbox(g,1.1,.12,.1,0,.03,.55,mat,.01); rbox(g,.9,.1,.08,0,.03,1.25,mat,.01); viga(g,[0,.05,.55],[0,.55,1.95],.06,.06,_steel); cilX(g,.07,.07,1.2,0,.0,1.72,20,mat); for(const s of [-1,1]){ const c=grp(g,s*.3,.32,1.1); c.rotation.x=.9; for(let i=0;i<12;i++) ns(add(c,geo('t22r',()=>new THREE.TorusGeometry(.045,.01,6,14)),_steel,0,-.22+i*.04,0)).rotation.x=Math.PI/2; cyl(c,.014,.014,.95,0,.02,0,8,_steel); }
      { const p=grp(root,0,.98,-3.355); p.rotation.y=Math.PI; puerta(p,.62,.42,mat); } for(const s of [-1,1]) gancho(root,s*.62,.6,-3.36,-1,mat); }
    if(mk5){ // segunda cabina con el techo pintado de blanco y rojo, y ametralladora hacia atrás
      roundPoly(prisma(root,[[-.4,2.1],[-.4,2.48],[-1.28,2.48],[-1.3,2.36],[-1.64,2.34],[-1.64,2.0]],-.72,.72,mat),.01); for(const [z,m] of [[-.55,_wMat],[-.83,_rMat],[-1.11,_wMat]]) rbox(root,1.4,.006,.27,0,2.484,z,m,.002); for(const s of [-1,1]){ remX(root,8,[s*.724,2.43,-.45],[s*.724,2.43,-1.24],.012); const w=grp(root,s*.724,2.3,-.8); w.rotation.y=s*Math.PI/2; visor(w,.26,.13,mat); } { const w=grp(root,0,2.36,-.4); visor(w,.3,.13,mat); } mgRot(t,root,0,2.17,-1.65,Math.PI,mat,{yaw:[-.7,.7],seat:['mg3'],len:.46,arma:hotch}); }
    // ---- barbetas ----
    const S={}, end=M.gl+.12;
    for(const s of [-1,1]){ const g=grp(root,s*hw,0,0), an=(P,y)=>P.map(([d,z])=>[s*d,y,z]);
      if(!fem){ const F=[[0,1.46],[.5,1.42],[.82,1.1],[.82,.12],[0,-.56]], B=[[0,1.3],[.2,1.24],[.36,1.0],[.36,.2],[0,-.42]], gy=1.6;
        roundPoly(chapas(g,[an(B,.5),an(F,1.02),an(F,1.27)],mat),.008); roundPoly(chapas(g,[an(F,1.94),an(F,2.0)],mat),.008); const W=[[0,.5],[.82,.5],[.82,.12],[0,-.56]]; roundPoly(chapas(g,[an(W,1.25),an(W,1.95)],mat),.006);
        prisma(g,[[.62,1.26],[.62,1.95],[.48,1.95],[.48,1.26]],s*.8,s*.822,mat);
        // remaches: bordes de arriba y de abajo de la abertura, esquinas y chapas inclinadas
        for(const y of [1.97,1.22,1.06]) for(let i=0;i<F.length-1;i++){ const a=F[i], b=F[i+1], n=Math.max(2,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.11)); const nx=(a[1]-b[1]), nz=(b[0]-a[0]), l=Math.hypot(nx,nz); const o=[s*nx/l*.004,nz/l*.004]; bolts(g,fila(n,[s*a[0]+o[0],y,a[1]+o[1]],[s*b[0]+o[0],y,b[1]+o[1]]),Math.abs(nx)>Math.abs(nz)?'x':'z',.013); }
        remX(g,6,[s*.826,1.32,.2],[s*.826,1.9,.2],.013); remX(g,6,[s*.826,1.32,.55],[s*.826,1.9,.55],.013); remX(g,8,[s*.826,1.62,.24],[s*.826,1.62,.24],.001);
        // cara de atrás: puerta y ametralladora en rótula
        const fa=Math.atan2(.68,-.82), P=(f,y,e=0)=>[s*(.82*(1-f)+Math.sin(fa)*e),y,.12-.68*f+Math.cos(fa)*e]; { const q=grp(g,...P(.62,1.5)); q.rotation.y=s*fa; puerta(q,.42,.72,mat,s); cilZ(q,.02,.02,.05,-s*.13,0,.06,10,_steel); rbox(q,.14,.022,.022,-s*.08,0,.075,_steel,.006); }
        mgRot(t,g,...P(.2,1.66),s*fa,mat,{yaw:s>0?[-.95,.7]:[-.7,.95],seat:[s>0?'mg1':'mg2'],len:.5,arma:hotch});
        { const q=grp(g,s*.823,1.78,.32); q.rotation.y=s*Math.PI/2; rbox(q,.2,.07,.02,0,0,.004,mat,.008); ranura(q,0,0,.016,.13); lift(g,s*.6,2.004,.4,_steel); }
        rbox(g,.05,.05,2.05,s*.03,.5,.5,mat,.008);
        collider(g,M.spW,1.3,1.9,s*M.spW/2,1.3,.45,t,'turret');
        const G=gunMount(t,g,s*.38,gy,.94,M.gl,M.gr,mat,{shield:false}), Rd=.43;
        // escudo redondo que gira con el cañón, con su ranura vertical
        cast(G.mount,[[Rd-.01,-.35],[Rd,-.34],[Rd,.34],[Rd-.01,.35]].map(([r,y])=>circ(44,a=>[Math.sin(a)*r,y,Math.cos(a)*r])),mat); { const q=grp(G.mount,0,0,Rd-.012); rbox(q,.3,.62,.03,0,0,0,mat,.012); ns(rbox(q,.17,.5,.01,0,0,.014,negro,.004)); for(const k of [-1,1]) remZ(q,6,[k*.12,-.27,.018],[k*.12,.27,.018],.011); const w=grp(G.mount,Math.sin(-s*.5)*Rd,.12,Math.cos(-s*.5)*Rd); w.rotation.y=-s*.5; rbox(w,.12,.1,.02,0,0,0,mat,.008); ranura(w,0,0,.012,.07); }
        rbox(G.gp,.15,.24,.12,0,0,Rd-.03,mat,.05); tubo(G,[[.2,Rd+.14,.095,.09,mat],[Rd+.12,end-.03,mk1?.074:.08,mk1?.066:.074,mat],[end-.05,end,mk1?.075:.084,mk1?.075:.084,mat],[end,end+.004,.03,.03,negro]],26); if(window.fundir) fundir(G.mount,[G.gp]);
        G.mount.rotation.y=s*.55; S[s]=G; }
      else { // hembra: barbeta baja con dos tambores (la Lewis de adelante es la principal, la de atrás va por su cuenta) y puertas abajo
        const D=.5, F=[[0,1.62],[.3,1.6],[D,1.4],[D,-.24],[.3,-.44],[0,-.46]], W=[[0,1.1],[D,1.1],[D,.06],[0,.06]];
        roundPoly(chapas(g,[an(F.map(([d,z])=>[d*.72,z]),1.12),an(F,1.2),an(F,1.33)],mat),.007); roundPoly(chapas(g,[an(F,1.89),an(F,2.02)],mat),.007); roundPoly(chapas(g,[an(W,1.3),an(W,1.92)],mat),.006);
        for(const y of [1.97,1.27]) remX(g,14,[s*(D+.004),y,1.36],[s*(D+.004),y,-.2],.013); for(const z of [1.02,.6,.14]) remX(g,5,[s*(D+.004),1.38,z],[s*(D+.004),1.86,z],.013); for(const z of [.83,.36]){ const q=grp(g,s*(D+.004),1.72,z); q.rotation.y=s*Math.PI/2; rbox(q,.2,.07,.02,0,0,.0,mat,.008); ranura(q,0,0,.013,.14); }
        // puertas bajas de dos hojas, al ras
        for(const [z,l] of [[1.02,1],[.16,-1]]){ const q=grp(g,s*.004,.8,z); q.rotation.y=s*Math.PI/2; rbox(q,.8,.58,.03,0,0,0,mat,.02); for(const e of [-1,1]) remZ(q,8,[-.36,e*.25,.018],[.36,e*.25,.018],.012); for(const y of [-.17,.17]){ rbox(q,.18,.05,.02,-s*l*.3,y,.022,mat,.006); cyl(q,.018,.018,.1,-s*l*.39,y,.025,10,mat); } rbox(q,.14,.024,.024,s*l*.27,0,.035,_steel,.006); }
        rbox(g,.05,.04,2.05,s*.02,.47,.59,mat,.006);
        collider(g,M.spW,.9,1.9,s*M.spW/2,1.55,.58,t,'turret');
        const tambor=(p)=>{ cast(p,[[.235,-.31],[.245,-.3],[.245,.3],[.235,.31]].map(([r,y])=>circ(34,a=>[Math.sin(a)*r,y,Math.cos(a)*r])),mat); const q=grp(p,0,0,.238); ns(rbox(q,.11,.34,.012,0,0,.004,negro,.004)); for(const k of [-1,1]) remZ(q,5,[k*.085,-.22,-.005],[k*.085,.22,-.005],.01); };
        const G=gunMount(t,g,s*.255,1.61,1.345,M.gl,M.gr,mat,{shield:false}); tambor(G.mount); bocha(G.gp,.1,mat).position.z=.17; { const q=grp(G.barrel,0,0,.2); lewis(q,end-.29); } if(window.fundir) fundir(G.mount,[G.gp]); G.mount.rotation.y=s*.55; S[s]=G;
        const m=mgMount(g,s*.255,1.61,-.18,{mat,face:s*2.3,yaw:s>0?[-1.0,.95]:[-.95,1.0],pitch:[-.3,.3],len:.6,seat:[s>0?'mg1':'mg2'],box:false}); tambor(m.yg); bocha(m.pg,.1,mat).position.z=.17; lewis(grp(m.pg,0,0,.2),.44); unir(m); } }
    t.sponsons=S; t.spSide=1; useGun(t,S[1]);
    collider(root,M.W,2.2,8.0,0,1.1,0,t,'hull'); collider(root,1.48,.36,.94,0,2.34,2.31,t,'hull'); if(mk5) collider(root,1.44,.34,1.2,0,2.3,-1.0,t,'hull');
    t.hTop=2.2; t.topH=2.9; t.aimH=1.4; t.glL=1.2;
    t.seatPos={driver:V3(-.35,1.75,2.3),commander:V3(.35,1.75,2.3),
      gunner:(sd)=>V3(sd*(hw+.35),1.3,.75),loader:(sd)=>V3(sd*(hw-.2),1.2,.2),mg1:(sd)=>V3(-sd*(hw+.3),1.3,.6),mg2:V3(0,1.35,-1.6),mg3:V3(0,1.6,-1.2),
      gear1:V3(-.45,1.1,-2.6),gear2:V3(.45,1.1,-2.6),mech1:V3(0,1.1,-2.4),engine:V3(0,1.1,-.6),trans:V3(0,.85,-2.9),ammo:(sd)=>V3(sd*.45,1.0,1.0),ammo2:(sd)=>V3(-sd*.45,1.0,-.2),
      breech:(sd)=>V3(sd*(hw+.4),1.3,.95)};
    for(const s of [1,-1]){ useGun(t,S[s]); joinGun(t); } useGun(t,S[1]); }

  // =================================== Renault FT ===================================
  function ftn(t,M,mat,root,lkL,lkR){ const us=t.T.nation==='us', deck=1.5, tz=M.tz, hb=.5, tx=.7;
    const prof=[[1.62,1.27],[1.2,1.23],[.4,1.14],[-.6,1.02],[-1.3,.92],[-1.62,.83],[-1.79,.62],[-1.74,.38],[-1.5,.17],[-1.15,.04],[-.85,0],[1.0,0],[1.35,.08],[1.78,.17],[2.08,.4],[2.2,.7],[2.1,1.02],[1.88,1.21]];
    for(const s of [-1,1]){ const x=s*tx, q0=s>0?-1:1, xo=s*.79; trackLoop(root,prof,.34,x,s>0?lkR:lkL,sideTrkMat,.06);
      // tensora grande de adelante: llanta de chapa, disco de madera con gajos y maza
      { const R=.5, w=wheel(root,x,.7,1.64,R); disco(w,'ftl',R,0,1,.1,[[.88,1],[1,1],[1,-1],[.88,-1],[.88,1]],mat,54); disco(w,'ftd',R,0,1,.045,[[0,1],[.9,1],[.9,-1],[0,-1]],mat,50); for(const a of circ(8,a=>a)){ const m=rbox(w,R*.68,.012,.02,Math.cos(a)*R*.53,q0*.05,Math.sin(a)*R*.53,mat,.003); m.rotation.y=-a; } cyl(w,R*.8,R*.83,.012,0,q0*.048,0,46,mat); cyl(w,.09,.11,.12,0,q0*.07,0,24,mat); cyl(w,.05,.05,.05,0,q0*.15,0,16,_steel); for(const a of circ(16,a=>a+.1)) ns(cyl(w,.011,.011,.02,Math.cos(a)*R*.93,q0*.1,Math.sin(a)*R*.93,6,_steel)); for(const a of circ(6,a=>a)) ns(cyl(w,.012,.012,.02,Math.cos(a)*R*.27,q0*.056,Math.sin(a)*R*.27,6,_steel)); }
      motriz(root,x,.52,-1.44,.3,q0,mat,{sep:.1,nd:16,ds:1.1,lleno:1}); cilX(root,.09,.11,.05,s*(tx+.12),.52,-1.44,24,mat); cilX(root,.2,.2,.2,s*(hb+.06),.52,-1.44,30,mat);
      // viga compuesta de abajo, con sus carros de rodillos
      { const V=[[-1.62,.6],[-1.5,.66],[-1.32,.6],[-1.05,.42],[1.05,.42],[1.38,.52],[2.02,.6],[2.02,.46],[1.6,.4],[1.05,.2],[-1.05,.2],[-1.4,.36]]; prisma(root,V,s*.6,s*.79,mat); for(const y of [.4,.22]) rbox(root,.035,.03,2.12,s*.8,y,0,mat,.006); remX(root,17,[xo+s*.004,.345,-1.0],[xo+s*.004,.345,1.0],.012); remX(root,17,[xo+s*.004,.27,-1.0],[xo+s*.004,.27,1.0],.012); for(const z of [-.75,-.05,.65]){ rbox(root,.17,.03,.24,s*.7,.435,z,mat,.008); bolts(root,[-.08,.08].map(d=>[s*.74,.455,z+d]),'y',.012); }
        for(let i=0;i<9;i++){ const z=-.98+i*.245, w=wheel(root,x,.135,z,.09); for(const q of [-1,1]) cyl(w,.09,.09,.035,0,q*.075,0,22,_steel); cyl(w,.045,.045,.22,0,0,0,14,mat); }
        for(const z of [-.74,0,.74]) rbox(root,.025,.1,.62,s*.79,.18,z,mat,.02); }
      // tensor: tijera, varilla roscada y tuerca
      viga(root,[s*.8,.6,1.05],[s*.8,.7,1.64],.035,.09,mat); viga(root,[s*.8,.5,1.3],[s*.8,.6,2.06],.05,.05,mat); cilX(root,.06,.06,.06,s*.82,.7,1.64,20,_steel); cilZ(root,.022,.022,.55,s*.8,.62,.86,12,_steel); for(const z of [.66,.78]) cilZ(root,.045,.045,.03,s*.8,.62,z,6,_steel);
      // riel de los rodillos de retorno con su pivote atrás y resorte adelante
      { viga(root,[s*.72,.79,-1.05],[s*.72,1.0,1.0],.05,.075,mat); cilX(root,.045,.045,.14,s*.72,.785,-1.03,16,_steel); viga(root,[s*.72,.4,-1.0],[s*.72,.79,-1.04],.06,.1,mat); for(let i=0;i<6;i++){ const z=-.85+i*.345, y=.81+(z+1.05)*.1024+.085, w=wheel(root,x,y,z,.055); cyl(w,.055,.055,.2,0,0,0,18,_steel); rbox(root,.03,.1,.05,s*.755,y-.03,z,mat,.008); }
        const c=grp(root,s*.72,.68,.55); for(let i=0;i<9;i++) ns(add(c,geo('ftr',()=>new THREE.TorusGeometry(.06,.014,7,18)),_steel,0,-.2+i*.047,0)).rotation.x=Math.PI/2; cyl(c,.026,.026,.5,0,0,0,12,_steel); for(const y of [-.23,.21]) cyl(c,.08,.08,.03,0,y,0,20,mat); viga(root,[s*.72,.42,.98],[s*.72,1.02,.98],.07,.09,mat); cilX(root,.05,.05,.24,s*.61,.62,.98,16,mat); cilX(root,.05,.05,.24,s*.61,.62,-.95,16,mat); } }
    // casco angosto: proa, puertas del conductor y cubierta del motor
    const C=[[1.02,1.24],[1.72,.9],[1.79,.72],[1.68,.42],[1.3,.32],[-1.5,.32],[-1.86,.56],[-1.86,1.18],[-1.74,1.24],[-.72,1.42],[.6,1.42]]; roundPoly(prisma(root,C,-hb,hb,mat),.012).userData.hullSide=1;
    const f0=[[.27,1.1],[.53,.78],[.58,.5],[.58,-.42],[.44,-.74]], f1=[[.24,1.0],[.5,.7],[.565,.46],[.565,-.4],[.42,-.7]], cas=roundPoly(caja(root,f0,f1,1.02,deck,mat),.01); delete cas.userData.turShell; cas.userData.cas=1; cas.userData.hullSide=1;
    { const f=deCaja(root,f0,f1,1.02,deck); { const v=f(-1,1,.5,.5); rbox(v,.42,.2,.03,0,.06,0,mat,.02); ranura(v,0,.06,.017,.24); for(const x of [-.13,.13]) cilX(v,.016,.016,.07,x,.165,.012,10,mat); bolts(v,[-.18,.18].map(x=>[x,-.12,.004]),'z',.011); }
      for(const s of [-1,1]){ { const v=f(0,s,.5,.62); rbox(v,.2,.09,.02,0,0,.002,mat,.01); ranura(v,0,0,.014,.13); for(const y of [-.2,.13]) bolts(v,fila(4,[-.17,y,.004],[.17,y,.004]),'z',.011); } for(const [i,w] of [[1,.24],[2,.84],[3,.3]]){ const v=f(i,s,.5,.5); for(const y of [-.19,.19]) bolts(v,fila(Math.max(2,Math.round(w/.11)),[-w/2,y,.004],[w/2,y,.004]),'z',.011); } }
      const k=.34/.7, g=sobre(root,0,1.07,1.37,k), L=Math.hypot(.34,.7); for(const s of [-1,1]){ rbox(g,.42,.026,.62,s*.225,.008,.02,mat,.012); for(const z of [-.18,.2]){ cilZ(g,.018,.018,.12,s*.44,.024,z,12,mat); rbox(g,.12,.012,.05,s*.37,.026,z,mat,.004); } remY(g,6,[s*.05,.022,-.24],[s*.05,.022,.28],.01); rbox(g,.09,.05,.05,s*.12,.035,-.1,mat,.012); ns(rbox(g,.06,.018,.004,s*.12,.037,-.073,negro,.001)); }
      rbox(root,.9,.02,.02,0,.86,1.74,mat,.004); remZ(root,8,[-.44,.74,1.79],[.44,.74,1.79],.012); remZ(root,8,[-.42,.5,1.72],[.42,.5,1.72],.012); for(const s of [-1,1]) gancho(root,s*.32,.56,1.78,1,mat);
      for(const s of [-1,1]){ remX(root,18,[s*(hb+.003),1.18,-.8],[s*(hb+.003),.95,-1.8],.011); remX(root,26,[s*(hb+.003),.72,1.4],[s*(hb+.003),.72,-1.2],.011); remX(root,6,[s*(hb+.003),.6,-1.8],[s*(hb+.003),1.12,-1.8],.011); } }
    // cubierta: persianas, tapas, silenciador a la derecha y cajón de herramientas a la izquierda
    { const k=-.18/1.02, g=sobre(root,0,1.33,-1.23,k); for(const s of [-1,1]){ rbox(g,.4,.022,.66,s*.215,.008,.04,mat,.012); lift(g,s*.3,.018,.2,_steel); for(const z of [-.18,.24]) cilZ(g,.016,.016,.09,s*.42,.02,z,10,mat); for(let i=0;i<5;i++) ns(rx(rbox(g,.26,.012,.045,s*.215,.028,-.2+i*.06,mat,.003),.5)); } rbox(g,.03,.03,.9,0,.018,0,mat,.006); { const c=grp(g,0,.02,-.42); cyl(c,.07,.08,.05,0,.02,0,22,mat); lift(c,0,.045,0,_steel); }
      const e=grp(root,-.64,1.27,-.98); cilZ(e,.085,.085,.62,0,0,0,28,herrumbre); for(const z of [-.24,.24]){ cilZ(e,.092,.092,.03,0,0,z,28,mat); rbox(e,.12,.03,.03,.07,-.03,z,mat,.004); } pipe(e,[[0,0,.3],[.02,.0,.42],[.13,-.02,.46]],.035,herrumbre,{n:14,s:12}); cilZ(e,.03,.03,.45,0,.02,-.5,14,herrumbre); ns(cilZ(e,.022,.022,.006,0,.02,-.726,10,negro));
      const b=grp(root,.655,1.2,-1.0); rbox(b,.24,.26,.7,0,0,0,mat,.012); rbox(b,.26,.02,.72,0,.13,0,mat,.005); for(const z of [-.22,.22]){ rbox(b,.02,.09,.05,.128,.08,z,_steel,.005); rbox(b,.26,.02,.05,0,.143,z,mat,.004); } lift(b,.126,-.02,0,_steel).rotation.z=-Math.PI/2; }
    { // popa: puerta de la manivela y cola para cruzar trincheras
      const q=grp(root,0,.95,-1.862); q.rotation.y=Math.PI; rbox(q,.6,.36,.02,0,0,.003,mat,.012); cilZ(q,.07,.08,.03,0,-.05,.02,22,mat); cilZ(q,.025,.025,.06,0,-.05,.04,6,_steel); bolts(q,[-.26,0,.26].flatMap(x=>[-.15,.15].map(y=>[x,y,.016])),'z',.012);
      for(const s of [-1,1]){ prisma(root,[[-1.78,.36],[-2.2,.35],[-2.52,.5],[-2.76,.92],[-2.7,.95],[-2.42,.66],[-2.1,.6],[-1.84,.72]],s*.32-.012,s*.32+.012,mat); viga(root,[s*.32,1.1,-1.84],[s*.32,.9,-2.68],.03,.045,mat); } cinta(root,[[-1.95,.345],[-2.2,.34],[-2.4,.42],[-2.55,.53],[-2.67,.72],[-2.78,.94]],-.35,.35,mat,.02); for(const y of [.6,.8]) rbox(root,.64,.03,.03,0,y,y<.7?-2.45:-2.6,mat,.006); }
    // torre octogonal remachada con hongo
    const tur=grp(root,0,deck,tz), th=M.th||.6, n=8, An=(r,y)=>Array.from({length:n},(_,i)=>{ const a=(i+.5)/n*Math.PI*2; return [Math.sin(a)*r,y,Math.cos(a)*r]; });
    cyl(tur,.62,.62,.05,0,.005,0,48,mat); const tm=roundPoly(chapas(tur,[An(.635,.02),An(.5,.6)],mat),.008); tm.userData.cas=1; const ap=.924, tan=(.635-.5)*ap/.58, ra=y=>(.635-(y-.02)/.58*.135)*ap;
    for(let i=0;i<n;i++){ const a=i*Math.PI/4, g=grp(tur,Math.sin(a)*ra(.31),.31,Math.cos(a)*ra(.31)); g.rotation.order='YXZ'; g.rotation.y=a; g.rotation.x=-Math.atan(tan); const w=.44; for(const [y,k] of [[-.25,1],[.25,.86]]) bolts(g,fila(5,[-w*k/2,y,.004],[w*k/2,y,.004]),'z',.011); for(const s of [-1,1]) bolts(g,fila(5,[s*.205,-.2,.004],[s*.175,.2,.004]),'z',.011); if(i===1||i===7||i===2||i===6){ rbox(g,.17,.06,.016,0,.1,.004,mat,.007); ranura(g,0,.1,.013,.11); } }
    { const g=grp(tur,0,.6,0); cyl(g,.47,.48,.02,0,0,0,40,mat); cast(g,[[.21,0],[.21,.1],[.2,.11]].map(([r,y])=>circ(34,a=>[Math.cos(a)*r,y,Math.sin(a)*r])),mat); for(const a of circ(5,a=>a)){ const q=grp(g,Math.sin(a)*.21,.055,Math.cos(a)*.21); q.rotation.y=a; ranura(q,0,0,.0,.12); } cast(g,[[.24,.115],[.265,.12],[.26,.14],[.2,.19],[.1,.222],[.02,.23]].map(([r,y])=>circ(34,a=>[Math.cos(a)*r,y,Math.sin(a)*r])),mat); cyl(g,.03,.03,.03,0,.24,0,14,_steel); bolts(g,circ(16,a=>[Math.cos(a)*.42,.012,Math.sin(a)*.42]),'y',.011); }
    { const g=grp(tur,0,.3,-ra(.3)); g.rotation.y=Math.PI; g.rotation.x=0; const q=grp(g,0,0,0); q.rotation.x=-Math.atan(tan); for(const s of [-1,1]){ rbox(q,.19,.42,.024,s*.1,0,.006,mat,.012); for(const y of [-.14,.14]){ cyl(q,.015,.015,.08,s*.195,y,.018,10,mat); rbox(q,.08,.035,.012,s*.15,y,.022,mat,.004); } } rbox(q,.1,.022,.02,.02,0,.028,_steel,.005); }
    const gy=.32, gz=.36, G=gunMount(t,tur,0,gy,gz,M.gl,M.gr,mat,{shield:false}), end=M.gl+.12, zf=ra(gy)-gz;
    { const m=grp(tur,0,gy,ra(gy)); m.rotation.x=-Math.atan(tan); rbox(m,.36,.36,.05,0,0,.006,mat,.02); bolts(m,[-.15,0,.15].flatMap(x=>[-.15,.15].map(y=>[x,y,.032])),'z',.012); ns(rbox(m,.24,.24,.01,0,0,.03,negro,.02)); }
    bocha(G.gp,.13,mat).position.z=zf-.06; rbox(G.gp,.22,.22,.05,0,0,zf+.05,mat,.03); cilZ(G.gp,.02,.022,.09,.075,.055,zf+.1,14,_steel); ns(cilZ(G.gp,.013,.013,.004,.075,.055,zf+.146,10,negro)); tubo(G,[[zf,zf+.16,.05,.044,mat],[zf+.14,end-.05,.036,.032,mat],[end-.05,end,.036,.036,mat],[end,end+.004,.0185,.0185,negro]],24); cilZ(G.barrel,.03,.03,.2,0,-.066,zf+.15,16,mat); G.coax.position.set(-.1,0,zf+.1);
    if(us) for(const s of [-1,1]) pinta(root,'1377',s*.503,.95,-.3,s,.16); else for(const s of [-1,1]){ const g=grp(tur,Math.sin(s*2.356)*(ra(.33)+.012),.33,Math.cos(s*2.356)*(ra(.33)+.012)); g.rotation.order='YXZ'; g.rotation.y=s*2.356-Math.PI/2; const q=grp(g,0,0,0); q.rotation.z=Math.atan(tan); st(iwInsignia(q,'fr',0,0,0,0,.55)); }
    t.turret=tur; t.gunPivot=G.gp; t.barrel=G.barrel; t.muzzle=G.muzzle; t.coax=G.coax; t.barrelMesh=G.bm;
    collider(tur,1.14,.6,1.14,0,.3,0,t,'turret'); collider(root,1.74,1.25,4.0,0,.63,.2,t,'hull'); collider(root,1.14,.5,1.7,0,1.27,.15,t,'hull');
    t.hTop=deck; t.topH=2.45; t.aimH=1.1; t.glL=.6;
    const tp=(x,y,z)=>(sd,T)=>{ const c=Math.cos(T.turretYaw), sn=Math.sin(T.turretYaw); return V3(x*c+z*sn,deck+y,M.tz-x*sn+z*c); };
    t.seatPos={driver:V3(0,.95,1.2),gunner:tp(0,.25,0),engine:V3(0,.9,-1.25),trans:V3(0,.6,-1.6),ammo:V3(.3,.75,.35),breech:tp(0,.32,.3)}; joinGun(t); }

  // =================================== Medium A Whippet ===================================
  // chapa del costado con ventanas (los vertederos del barro), extruida en x
  const placa=(p,P,H,x0,x1,mat)=>{ const sh=new THREE.Shape(P.map(([z,y])=>new THREE.Vector2(z,y))); for(const h of H) sh.holes.push(new THREE.Path(h.map(([z,y])=>new THREE.Vector2(z,y)))); const g=new THREE.ExtrudeGeometry(sh,{depth:Math.abs(x1-x0),bevelEnabled:false}); g.rotateY(-Math.PI/2); g.translate(Math.max(x0,x1),0,0); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*.3,uv.getY(i)*.3); g.computeVertexNormals(); const m=add(p,g,mat); m.receiveShadow=true; return m; };
  function whip(t,M,mat,root,lkL,lkR){ const tx=1.05, xo=1.3, xi=.8;
    const OW=[[2.65,1.27],[2.0,1.32],[1.0,1.27],[0,1.2],[-1.2,1.08],[-2.3,.95],[-2.85,.78],[-3.04,.5],[-2.92,.25],[-2.4,.12],[-1.4,.03],[-.5,0],[.6,0],[1.4,.12],[2.1,.27],[2.7,.52],[3.0,.8],[2.98,1.1]], SW=chaikin(OW,2), FW=insetPoly(SW,.09), RW=insetPoly(SW,.16);
    const H=[[[2.06,.68],[2.06,.84],[1.86,.97],[1.8,1.07],[1.22,1.03],[1.2,.55],[1.26,.52]],[[1.07,.5],[1.07,.88],[.92,.9],[.84,1.0],[.42,.97],[.41,.46],[.46,.43]],[[.28,.46],[.28,.84],[.12,.85],[.02,.96],[-.4,.92],[-.41,.45],[-.36,.42]],[[-.55,.46],[-.55,.79],[-.7,.8],[-.78,.89],[-1.22,.86],[-1.24,.48],[-1.18,.45]]];
    for(const s of [-1,1]){ const x=s*tx, q0=s>0?-1:1; trackLoop(root,OW,.52,x,s>0?lkR:lkL,sideTrkMat,.085);
      placa(root,FW,H,s*(xo-.05),s*xo,mat).userData.hullSide=1; profMesh(root,FW,.26,s*(xi+.13),mat);
      profMesh(root,recorte(FW,2.06,3.2),.3,s*1.12,mat); profMesh(root,recorte(FW,-3.2,-1.24),.3,s*1.12,mat); for(const [a,b] of [[1.06,1.2],[.28,.41],[-.55,-.41]]) profMesh(root,recorte(FW,a,b),.3,s*1.12,mat);
      profMesh(root,FW.map(([z,y])=>[z,Math.min(y,.43)]).filter((p,i,A)=>!i||p[1]!==.43||A[i-1][1]!==.43||(A[(i+1)%A.length][1]!==.43)),.3,s*1.12,mat);
      // rampas para que caiga el barro, con sus mandiles
      for(const h of H){ const z0=Math.min(...h.map(p=>p[0])), z1=Math.max(...h.map(p=>p[0])), g=grp(root,s*1.13,.72,(z0+z1)/2); g.rotation.z=-s*.95; rbox(g,.62,.02,z1-z0-.01,0,0,0,mat,.004); for(let i=0;i<4;i++) rbox(g,.6,.012,.012,0,.014,(i+.5)/4*(z1-z0)-(z1-z0)/2,mat,.003); }
      // remaches del borde, de las columnas y chapas de refuerzo
      bolts(root,cada(RW,.115).map(([z,y])=>[s*(xo+.004),y,z]),'x',.013); for(const z of [2.14,1.135,.345,-.48,-1.32]) for(const q of [-.035,.035]){ const [y0,y1]=altos(RW,z+q); remX(root,Math.round((y1-y0)/.1),[s*(xo+.004),y0+.06,z+q],[s*(xo+.004),y1-.05,z+q],.012); }
      for(const [z,y] of [[2.0,1.03],[1.0,.97],[.22,.93],[-.62,.87]]){ rbox(root,.02,.16,.3,s*(xo+.006),y+.06,z,mat,.006); bolts(root,[-.1,0,.1].flatMap(a=>[-.045,.045].map(b=>[s*(xo+.018),y+.06+b,z+a])),'x',.012); }
      // rodillos con el eje a la vista, tapas de la transmisión y tensor
      { const L=[]; for(let z=-1.9;z<=2.3;z+=.262){ const [y0]=altos(FW,z); L.push([z,y0+.1]); } L.forEach(([z,y],i)=>{ const w=wheel(root,s*(xo+.005),y,z,.075); cyl(w,.07,.075,.03,0,q0*.01,0,20,mat); cyl(w,.028,.034,.04,0,q0*.035,0,12,_steel); for(const a of circ(4,a=>a)) ns(cyl(w,.009,.009,.012,Math.cos(a)*.05,q0*.028,Math.sin(a)*.05,6,_steel)); }); pipe(root,L.filter((_,i)=>i%2===0).map(([z,y])=>[s*(xo+.01),y+.12,z]),.016,mat,{n:30,s:6}); }
      maza(root,s*(xo+.02),.74,-1.9,.18,q0,mat); cilX(root,.19,.195,.025,s*(xo+.01),.62,-1.52,36,mat); bolts(root,circ(10,a=>[s*(xo+.026),.62+Math.cos(a)*.155,-1.52+Math.sin(a)*.155]),'x',.012); maza(root,s*(xo+.02),.55,-2.6,.14,q0,mat);
      for(const e of [1,-1]){ const g=grp(root,s*(e>0?xo:xi),.88,2.5); g.rotation.x=.08; const k=e*s; rbox(g,.04,.2,.54,k*.012,0,0,mat,.01); rbox(g,.05,.11,.34,k*.035,0,.03,mat,.01); cilX(g,.05,.05,.06,k*.06,0,.1,18,_steel); cilX(g,.026,.026,.05,k*.1,0,.1,6,_steel); cilZ(g,.02,.02,.2,k*.045,0,-.18,10,_steel); bolts(g,[-.23,0,.23].flatMap(z=>[-.08,.08].map(y=>[k*.034,y,z])),'x',.012); }
      for(const [a,b,m] of [[2.8,3.2,_wMat],[2.5,2.8,_rMat],[2.2,2.5,_wMat]]) prisma(root,recorte(FW,a,b),s*(xo-.01),s*(xo+.003),m); pinta(root,'A277',s*.972,1.66,-.96,s,.3);
      // cadenas de los vertederos
      for(const [a,b] of [[2.1,1.13],[1.13,.34],[.34,-.48],[-.48,-1.3]]) cadena(root,[s*(xo+.03),1.02+a*.04,a],[s*(xo+.03),1.02+b*.04,b],.12,_steel,20); }
    // casco entre las orugas y capó largo
    const hb=.81; roundPoly(prisma(root,[[2.55,1.28],[2.95,.98],[2.92,.7],[2.2,.36],[-2.3,.36],[-2.75,.62],[-2.75,1.02],[-2.35,1.3]],-hb,hb,mat),.012).userData.hullSide=1;
    { const X=.72; roundPoly(prisma(root,[[2.72,1.24],[2.36,1.58],[2.22,1.65],[-.1,1.65],[-.1,1.2],[2.72,1.2]],-X,X,mat),.01).userData.hullSide=1; roundPoly(prisma(root,[[2.2,1.63],[2.2,1.84],[2.16,1.87],[.12,1.87],[.12,1.63]],-X+.05,X-.05,mat),.01); prisma(root,[[.16,1.6],[.16,1.862],[-.14,2.0],[-.14,1.6]],-X+.05,X-.05,mat);
      const k=.34/.36, g=sobre(root,0,1.41,2.54,k); rbox(g,1.1,.02,.36,0,.006,0,mat,.01); remY(g,12,[-.66,.004,-.21],[.66,.004,-.21],.012); remY(g,12,[-.66,.004,.21],[.66,.004,.21],.012); for(const s of [-1,1]){ const c=grp(root,s*.42,1.6,2.33); cyl(c,.06,.07,.08,0,.03,0,22,mat); cyl(c,.035,.035,.03,0,.085,0,6,_steel); }
      remZ(root,12,[-.72,1.02,2.93],[.72,1.02,2.93],.013); for(const s of [-1,1]) gancho(root,s*.5,.84,2.93,1,mat);
      for(const z of [1.95,1.65,1.35,.85,.4]) remY(root,9,[-.6,1.874,z],[.6,1.874,z],.011); for(const s of [-1,1]){ remY(root,20,[s*.63,1.874,2.12],[s*.63,1.874,.2],.011); remX(root,24,[s*(X+.003),1.61,2.2],[s*(X+.003),1.61,-.05],.012);
        for(const z of [2.0,1.65,1.22]){ const q=grp(root,s*X,1.44,z); for(let i=0;i<4;i++) rbox(q,.09,.014,.23,s*.035,-.09+i*.058,0,mat,.004).rotation.z=-s*.6; for(const e of [-1,1]) rbox(q,.07,.26,.014,s*.03,.0,e*.118,mat,.004); }
        // tapas del motor con bisagras y manija
        for(const z of [1.12,.32]){ rbox(root,.02,.12,.2,s*(X-.045),1.82,z,mat,.008); rbox(root,.16,.02,.2,s*(X-.13),1.878,z,mat,.006); cilZ(root,.02,.02,.2,s*(X-.045),1.876,z,12,mat); } { const a=s*(X-.046); pipe(root,[[a,1.76,.98],[a+s*.05,1.76,.98],[a+s*.05,1.76,.5],[a,1.76,.5]],.014,_steel,{n:20,s:7}); } 
        // silenciador al costado
        const e=grp(root,s*(X+.1),1.52,.5); cilZ(e,.075,.075,.7,0,0,0,26,herrumbre); for(const z of [-.28,.28]){ cilZ(e,.082,.082,.03,0,0,z,26,mat); rbox(e,.1,.03,.03,-s*.06,.02,z,mat,.004); } pipe(e,[[0,0,.34],[0,-.01,.46],[-s*.1,-.06,.5]],.036,herrumbre,{n:14,s:12}); pipe(e,[[0,0,-.34],[0,.05,-.46],[s*.02,.1,-.5]],.03,herrumbre,{n:12,s:12}); } }
    // casamata alta de atrás, con los cantos cortados y techo a cuatro aguas bajas
    const A=[[.62,-.12],[.96,-.5],[.96,-1.42],[.6,-1.84]], y1=z=>2.6, cs=roundPoly(caja(root,A,A,1.24,2.52,mat),.01); delete cs.userData.turShell; cs.userData.cas=1; cs.userData.hullSide=1;
    { roundPoly(caja(root,A,[[.4,-.52],[.5,-.7],[.5,-1.16],[.38,-1.32]],2.51,2.72,mat),.01).userData.turShell=0; const f=deCaja(root,A,A,1.24,2.52), W=[.54,.92,.55]; rbox(root,1.98,.06,1.0,0,1.27,-.96,mat,.01);
      const orla=(q,w)=>{ for(const y of [-.57,.57]) bolts(q,fila(Math.max(3,Math.round(w/.11)),[-w/2+.04,y,.004],[w/2-.04,y,.004]),'z',.012); for(const e of [-1,1]) bolts(q,fila(10,[e*(w/2-.05),-.5,.004],[e*(w/2-.05),.5,.004]),'z',.012); };
      orla(f(-1,1,.5,.5),1.24); orla(f(9,1,.5,.5),1.2); for(const s of [-1,1]) for(let i=0;i<3;i++){ const q=f(i,s,.5,.5); orla(q,W[i]); if(i!==1){ rbox(q,.2,.08,.018,0,.36,.004,mat,.008); ranura(q,0,.36,.015,.13); } }
      { const v=f(-1,1,.24,.74); visor(v,.3,.16,mat); } { const q=f(9,1,.5,.36); puerta(q,.58,.76,mat); rbox(q,.18,.024,.024,-.16,0,.06,_steel,.006); ranura(q,.0,.26,.045,.16); }
      const h=grp(root,0,2.72,-.93); tapa(h,.52,.44,mat); remY(root,5,[-.36,2.722,-.64],[.36,2.722,-.64],.011); }
    // popa: plano inclinado, tapa del diferencial y cajón
    for(const s of [-1,1]){ prisma(root,[[-1.6,1.24],[-2.25,1.3],[-2.42,1.26],[-2.42,1.0],[-1.6,1.1]],s*.82,s*.86,mat); gancho(root,s*.5,.8,-2.75,-1,mat); } rbox(root,1.3,.34,.42,0,1.42,-2.12,mat,.02); rbox(root,1.32,.02,.44,0,1.59,-2.12,mat,.006); for(const x of [-.4,.4]) rbox(root,.05,.09,.02,x,1.55,-2.34,_steel,.005); remZ(root,11,[-.7,.95,-2.753],[.7,.95,-2.753],.012);
    // las cuatro Hotchkiss: tira la de la tronera que mira hacia el blanco (sponsonAim más abajo)
    const T={}, PT=[[-.2,-.1,0],[.985,-1.05,Math.PI/2],[.0,-1.86,Math.PI],[-.985,-1.05,-Math.PI/2]], gy=2.22;
    PT.forEach(([x,z,a],i)=>{ const b=grp(root,x,gy,z); b.rotation.y=a; rotula(b,.15,mat); const G=gunMount(t,root,x,gy,z,M.gl,M.gr,mat,{shield:false}); G.mount.rotation.y=a; bocha(G.gp,.15,mat); G.bm.scale.x=G.bm.scale.z=.4; const q=grp(G.barrel,0,0,.13); hotch(q,M.gl-.02); G.coax.position.set(0,.03,.3); G.ang=a; T[i]=G; });
    t.sponsons=T; t.casa=[0,1,2,3]; t.spSide=0; for(const i of [3,2,1,0]){ useGun(t,T[i]); joinGun(t); }
    collider(root,M.W,1.25,M.L-.1,0,.63,0,t,'hull'); collider(root,1.44,.65,2.8,0,1.55,1.3,t,'hull'); collider(root,1.92,1.35,1.7,0,1.92,-.98,t,'turret');
    t.hTop=2.6; t.topH=3.0; t.aimH=1.3; t.glL=1.2;
    t.seatPos={driver:V3(-.4,1.7,-.6),commander:V3(.4,1.8,-1.3),gunner:V3(0,1.6,-.95),mg1:V3(.5,1.6,-1.4),engine:V3(0,1.2,1.4),trans:V3(0,.75,-2.2),ammo:V3(0,1.0,-1.3),breech:V3(0,2.1,-.6)}; }

  // Casamata con varias troneras: apunta la que queda más cerca del blanco (con un poco de demora para cambiar) y las otras vuelven a su frente
  { const _sa=sponsonAim, vuelta=a=>Math.atan2(Math.sin(a),Math.cos(a)); sponsonAim=function(t){ if(!t.casa) return _sa(t); const S=t.sponsons, y=t.turretYaw; if(Math.abs(vuelta(y-S[t.spSide].ang))>.95){ let b=t.spSide, m=9; for(const i of t.casa){ const d=Math.abs(vuelta(y-S[i].ang)); if(d<m){ m=d; b=i; } } t.spSide=b; }
      for(const i of t.casa){ const G=S[i], act=i===t.spSide, want=act?clamp(vuelta(y-S[i].ang),-.95,.95):0; G.mount.rotation.y=G.ang+(act?want:(G.mount.rotation.y-G.ang)*.92); G.gp.rotation.x=act?-t.gunPitch:G.gp.rotation.x*.9; } useGun(t,S[t.spSide]); }; }

  // ---- registro ----
  const D=(k,o)=>{ if(VEH[k]&&VEH[k].m) Object.assign(VEH[k].m,o); };
  D('mk1',{gl:1.74,spW:.82}); for(const k of ['mk4m','mk5','mk5us','beute4']) D(k,{gl:1.08,spW:.82}); D('mk4f',{gl:.62,spW:.5}); for(const k of ['ft17','ftus']) D(k,{gl:.52,gr:.03}); D('whippet',{gl:.62,gr:.03});
  const R={rhombo:rombo,ft:ftn,whippet:whip}; window.WW1N=R;
  const _bw=buildWW1; buildWW1=function(t,M,mat){ const f=M&&R[M.ww1]; if(!f) return _bw.apply(this,arguments); const [lkL,lkR]=ww1Tracks(t,M.ww1); t.ant=null; t.ww1=M.ww1; return f(t,M,mat,t.root,lkL,lkR); };
  window.T22={cada,recorte,altos,pinta,lewis,hotch,rotula,bocha,mgRot,cadena,maza,placa,madera,herrumbre,roundPoly};   // ayudas para la tanda que sigue
})();
