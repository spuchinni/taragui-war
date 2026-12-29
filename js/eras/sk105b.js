/* ---------- SK-105 Kürassier y Patagón rehechos con el perfil a escala (27/12/2026, sigue el paso 3 del realismo) ----------
   Referencias, solo para mirar: el perfil de "SK-105 in Ecuadorian Trial" (Tank Encyclopedia; 222 px por metro: da 5,58 m de casco, 7,8 con el cañón y 2,88 de alto
   con el reflector, como la ficha) y la foto del desfile argentino del mismo artículo; modelos de Sketchfab.
   Torre oscilante: abajo un anillo con dos muñones que gira (`tur`) y arriba todo lo demás, que sube y baja con el cañón (cuelga de G.gp, con el eje en los
   muñones); una lona con pliegues tapa la unión. x positiva = izquierda (conductor y jefe); el apuntador y el reflector van a la derecha.
   I.ref: skb · I.pat = 1: Patagón (torre de AMX-13 modernizada: sin reflector ni manga térmica, con telémetro láser). Vale también para sk_bo. */
(()=>{
  if(!window.DET3||!window.GF44||!DET3.cast) return;
  const {roadWheel,rbox,add,geo,pipe,bolts,weld,epis,shovel,bar,clamp,joinGun,roundPoly,cast}=DET3, polyMesh=(p,V,F,mat)=>{ const cen=L=>[0,1,2].map(k=>L.reduce((a,v)=>a+v[k],0)/L.length), all=cen(V);   // la normal de cada cara sale mirando para afuera del tramo
    return DET3.polyMesh(p,F.map(f=>{ const P=f.map(i=>V[i]), z=P.map(v=>v[2]), a=Math.min(...z), b=Math.max(...z), c=cen(P), o=b-a<1e-4?all:cen(V.filter(v=>v[2]>=a-1e-4&&v[2]<=b+1e-4)); return [P,c.map((v,k)=>v-o[k])]; }),mat,.012,1); }, {_steel,_rub,_cv,_wd,_red,lens}=DET3.M;
  const amb=new THREE.MeshLambertMaterial({color:0xd87a1a}), lona=new THREE.MeshLambertMaterial({color:0x4a4c38});
  const rx=(m,a)=>{ m.rotation.x=a; return m; }, rz=(m,a)=>{ m.rotation.z=a; return m; }, st=m=>{ m.userData.stand=1; return m; };
  const grp=(p,x,y,z)=>{ const g=st(new THREE.Group()); g.position.set(x,y,z); p.add(g); return g; };
  const ringG=(k,r,t,n=16)=>geo(k,()=>new THREE.TorusGeometry(r,t,8,n));
  const lift=(p,x,y,z,mat,a=0)=>{ const g=grp(p,x,y,z); g.rotation.y=a; pipe(g,[[-.09,0,0],[-.08,.055,0],[.08,.055,0],[.09,0,0]],.012,mat,{n:8,s:5}); return g; };

  function gearK(root,lkL,lkR,mat,o){ const {tx,tw,hb}=o, wy=.315, wR=.297, WZ=[1.72,.89,.15,-.6,-1.37], N=4, IZ=2.41, IY=.65, IR=.285, SZ=-2.44, SY=.67, SR=.25, RZ=[1.32,-.16,-1.66], RY=.8, RR=.135;
    const prof=[[IZ,IY+IR+.04],...RZ.map(z=>[z,RY+RR+.04]),[SZ,SY+SR+.05],[SZ-SR-.05,SY],[SZ+.12,SY-SR-.02],[WZ[N],0],[WZ[0],0],[IZ-.12,IY-IR-.03],[IZ+IR+.04,IY]];
    for(const s of [-1,1]){ const x=s*tx, q=(s>0?-1:1)*tw*.415, hol=(w,R,k)=>{ cyl(w,R*.8,R*.8,.012,0,q-Math.sign(q)*.004,0,30,mat).castShadow=false; const rg=add(w,geo('skw'+R,()=>new THREE.TorusGeometry(R*.8,.012,6,30)),mat,0,q,0); rg.rotation.x=Math.PI/2; const cb=cyl(w,R*.4,R*.44,.02,0,q,0,22,mat); cb.castShadow=false; for(let i=0;i<k;i++){ const a=(i+.5)/k*Math.PI*2, h=cyl(w,R*.095,R*.095,.012,Math.cos(a)*R*.6,q,Math.sin(a)*R*.6,12,darkMat); h.castShadow=false; } for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; cyl(w,.017,.017,.03,Math.cos(a)*R*.3,q*1.03,Math.sin(a)*R*.3,6,_steel).castShadow=false; } };
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.065);
      for(let k=0;k<24;k++) box(root,.05,.08,.06,x,.1,WZ[N]-.25+k*(WZ[0]-WZ[N]+.5)/23,darkMat).castShadow=false;
      WZ.forEach((z,i)=>{ const w=roadWheel(root,x,wy,z,wR,tw*.92,mat); hol(w,wR,10); for(const k of [-1,1]) cyl(w,wR*.17,wR*.2,.05,0,k*tw*.44,0,14,mat);
        const a=rbox(root,.09,.11,.46,s*(hb+.05),wy+.1,z+.2,mat,.03); a.rotation.x=.42; rz(cyl(root,.09,.1,.1,s*(hb+.03),wy+.2,z+.38,14,mat),Math.PI/2); rbox(root,.03,.2,.3,s*(hb+.015),wy+.2,z+.38,mat,.02); bolts(grp(root,0,0,0),[-.11,.11].flatMap(d=>[-.07,.07].map(y=>[s*(hb+.033),wy+.2+y,z+.38+d])),'x',.014);
        if(i===0||i===1||i===N) weld(root,[s*(hb+.07),wy+.12,z+.06],[s*(hb+.07),.93,z-(i===N?-.24:.18)],mat).scale.set(3.6,1,3.6); });
      for(const z of RZ){ const r=roadWheel(root,x,RY,z,RR,tw*.7,mat); cyl(r,.05,.05,tw*.74,0,0,0,12,mat); rz(cyl(root,.05,.06,.14,s*(hb+.05),RY,z,12,mat),Math.PI/2); }
      { const sp=wheel(root,x,SY,SZ,SR); sp.children[0].visible=false; for(const k of [-1,1]){ const y=k*tw*.29; cyl(sp,SR*.9,SR*.9,.035,0,y,0,26,mat); cyl(sp,SR*.5,SR*.62,.05,0,y+k*.03,0,18,mat);
          for(let i=0;i<12;i++){ const a=i/12*Math.PI*2, tt=new THREE.Mesh(_tgTooth,_steel); tt.position.set(Math.cos(a)*SR*.98,y,Math.sin(a)*SR*.98); tt.rotation.y=-a; tt.scale.set(.75,.14,.8); sp.add(tt); } for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; cyl(sp,.016,.016,.02,Math.cos(a)*SR*.74,y+k*.02,Math.sin(a)*SR*.74,6,_steel).castShadow=false; } }
        cyl(sp,SR*.3,SR*.3,tw*.78,0,0,0,12,mat); rz(cyl(root,.18,.23,.18,s*(hb+.06),SY,SZ,18,mat),Math.PI/2); }
      { const w=roadWheel(root,x,IY,IZ,IR,tw*.9,mat); hol(w,IR,10); cyl(w,IR*.18,IR*.18,tw*.98,0,0,0,14,mat); rx(rbox(root,.08,.11,.4,s*(hb+.05),IY+.02,IZ-.18,mat,.03),-.2); } } }

  function skb(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, pat=!!I.pat, W=M.W, deck=I.deck, tw=I.trW, tx=W/2-tw/2, hb=.84, eg=W/2;
    gearK(root,lkL,lkR,mat,{tx,tw,hb});
    // ---- casco: proa en cuña entre las orugas, techo y costados inclinados que tapan la oruga ----
    const zN=2.79, yN=.87, zG=1.62, Y=z=>yN+(zN-z)/(zN-zG)*(deck-yN), gA=Math.atan((deck-yN)/(zN-zG)), zR=-2.77;
    roundPoly(profMesh(root,[[zN,yN],[zG,deck],[-2.1,deck],[zR+.04,1.17],[zR,1.12],[zR+.05,.62],[zR+.3,.41],[2.33,.41],[zN-.01,yN-.05]],hb*2,0,mat),.02).userData.hullSide=1;
    weld(root,[-hb+.02,deck+.002,zG],[hb-.02,deck+.002,zG],mat);
    const G0=(x,z,y=0)=>{ const g=grp(root,x,Y(z)+y,z); g.rotation.x=gA; return g; };
    // borde de adentro y de afuera del costado a lo largo: [z, x y del canto de arriba, y del borde de afuera]
    const E=[[2.62,.86,1.14,1.1],[2.36,.86,1.2,1.14],[1.86,.9,1.31,1.175],[1.3,.93,deck,1.185],[-1.95,.93,deck,1.185],[-2.42,.9,1.255,1.16],[-2.72,.88,1.18,1.1]];
    for(const s of [-1,1]){ const V=[], F=[]; for(const [z,x,y,ye] of E){ const b=V.length; V.push([s*(x-.1),y,z],[s*x,y,z],[s*eg,ye,z],[s*eg,ye-.09,z],[s*(eg-.02),ye-.1,z],[s*(hb-.02),ye-.1,z]); if(b) for(let k=0;k<5;k++){ const q=[b-6+k,b-5+k,b+1+k,b+k]; F.push(s>0?q:q.slice().reverse()); } }
      F.push(s>0?[0,5,4,3,2,1]:[0,1,2,3,4,5]); const e=V.length-6; F.push(s>0?[e,e+1,e+2,e+3,e+4,e+5]:[e+5,e+4,e+3,e+2,e+1,e]); polyMesh(root,V,F,mat).userData.hullSide=1;
      // paños del costado inclinado: juntas, trabas, rejilla larga y ranuras
      const a=Math.atan2(deck-1.185,eg-.93), P=(z,u=0)=>{ const g=grp(root,s*((.93+eg)/2),(deck+1.185)/2,z); g.rotation.z=-s*a; return g; };
      for(const z of [1.28,.8,.2,-.56,-1.94]) weld(root,[s*.94,deck+.003,z],[s*(eg-.01),1.19,z],darkMat).scale.set(.7,1,.7);
      weld(root,[s*.93,deck+.002,1.3],[s*.93,deck+.002,-1.95],mat);
      for(const z of [1.05,-.02,-.36,-.85,-1.65]){ const g=P(z); for(const d of [-.1,.1]) rbox(g,.05,.016,.075,.07*s,.008,d,_steel,.006); rbox(g,.03,.02,.17,.07*s,.012,0,darkMat,.006); }
      { const g=P(.5); rbox(g,.3,.022,.54,0,.004,0,mat,.008); box(g,.24,.012,.48,0,.014,0,darkMat).castShadow=false; for(let i=0;i<16;i++) rz(box(g,.24,.01,.013,0,.022,-.225+i*.03,mat),0).castShadow=false; for(let i=0;i<7;i++) box(root,.012,.018,.035,s*(eg+.002),1.15,-.2+i*.055,darkMat).castShadow=false; }
      { const g=P(-1.25); rbox(g,.26,.02,.5,0,.004,0,mat,.008); bolts(g,[-.1,.1].flatMap(x=>[-.21,0,.21].map(z=>[x,.018,z])),'y',.014); }
      // guardabarros de adelante: chapa quebrada, faldón de goma; atrás, goma
      { const f=rbox(root,eg-.86,.03,.3,s*(eg+.86)/2,1.07,2.7,mat,.01); f.rotation.x=.42; st(f); st(rx(box(root,eg-.88,.26,.02,s*(eg+.87)/2,.92,2.82,_rub),-.12)); bolts(grp(root,0,0,0),[-.12,0,.12].map(d=>[s*((eg+.86)/2+d),1.03,2.835]),'z',.014);
        const r=rbox(root,eg-.86,.03,.16,s*(eg+.86)/2,1.06,-2.76,mat,.01); r.rotation.x=-.75; st(r); st(rx(box(root,eg-.88,.24,.02,s*(eg+.87)/2,.91,-2.81,_rub),.1)); }
      // faros en la cuña, con su visera de guerra encima; luz de giro ámbar y bocina con su defensa de caño; espejo
      { const g=grp(root,s*.62,Y(2.56)+.12,2.6); rx(cyl(g,.105,.07,.15,0,0,0,24,mat),Math.PI/2); rx(cyl(g,.112,.112,.03,0,0,.07,24,_steel),Math.PI/2); rx(cyl(g,.096,.096,.012,0,0,.084,22,lens),Math.PI/2); rbox(g,.05,.12,.06,0,-.1,-.03,mat,.015); rbox(g,.12,.05,.1,0,.13,-.01,mat,.015); pipe(g,[[0,0,-.07],[-s*.02,-.03,-.16],[-s*.02,-.07,-.24]],.012,_rub,{n:8,s:5}); }
      { const g=grp(root,s*.72,1.27,1.92); g.position.y=Math.max(Y(1.92),1.24); cyl(g,.035,.04,.05,s*.02,.03,0,12,mat); cyl(g,.032,.034,.055,s*.02,.08,0,12,amb); rx(cyl(g,.045,.04,.07,-s*.12,.08,0,14,darkMat),Math.PI/2); box(g,.02,.06,.02,-s*.12,.03,0,mat);
        pipe(g,[[s*.1,-.02,.1],[s*.1,.15,.09],[-s*.22,.15,.09],[-s*.22,-.03,.1]],.011,mat,{n:18,s:5}); for(const x of [.1,-.22]) weld(g,[s*x,.14,.09],[s*x,.0,-.05],mat); }
      { const m=grp(root,s*1.0,1.27,2.02); pipe(m,[[0,-.05,0],[0,.02,0],[s*.03,.1,0],[s*.04,.26,0]],.012,mat,{n:10,s:6}); const o=add(m,geo('skmi',()=>new THREE.SphereGeometry(.1,18,12)),darkMat,s*.05,.28,0); o.scale.set(1.25,.8,.3); const v=add(m,geo('skmv',()=>new THREE.CircleGeometry(.09,22)),lens,s*.05,.28,-.032); v.rotation.y=Math.PI; v.scale.set(1.2,.76,1); }
      // ganchos de remolque adelante y atrás
      for(const [z,y,d] of [[zN-.03,yN-.1,1],[zR+.02,.66,-1]]){ const h=grp(root,s*.62,y,z); rbox(h,.05,.17,.12,0,0,0,mat,.02); rz(cyl(h,.022,.022,.13,0,-.02,d*.05,10,_steel),Math.PI/2); const k=add(h,ringG('skg',.06,.018),_steel,0,-.08,d*.07); k.rotation.y=Math.PI/2; k.scale.y=1.3; } }
    // conductor (izquierda): tapa que corre y tres periscopios adelante
    { const g=grp(root,.44,deck,1.28); const k=add(g,geo('skt',()=>new THREE.CylinderGeometry(.27,.29,.05,30)),mat,0,.018,0); k.scale.z=.9; cyl(g,.05,.055,.075,-.3,.025,-.12,12,mat); rbox(g,.2,.035,.07,-.18,.045,-.1,mat,.012); lift(g,.03,.04,.02,_steel); for(const x of [-.23,0,.23]) epis(g,x,.03,.36-Math.abs(x)*.25,x*1.7,mat); }
    { const g=grp(root,-.42,deck,1.3); rbox(g,.62,.028,.42,0,.008,0,mat,.01); bolts(g,[-.27,0,.27].flatMap(x=>[-.17,.17].map(z=>[x,.024,z])),'y',.015); lift(g,0,.018,0,mat); }
    // traba del cañón para la marcha: dos patas, rebatida sobre la cuña
    { const g=G0(0,2.3,.045); for(const s of [-1,1]){ weld(g,[s*.42,.0,.33],[s*.07,.015,-.5],mat).scale.set(2.6,1,2.6); const f=grp(g,s*.43,-.015,.35); rbox(f,.13,.06,.09,0,0,0,mat,.015); rz(cyl(f,.024,.024,.16,0,.02,0,10,_steel),Math.PI/2); } const c=grp(g,0,.02,-.55); rbox(c,.2,.05,.1,0,0,0,mat,.02); const r=add(c,geo('skr',()=>new THREE.TorusGeometry(.1,.022,8,16,Math.PI)),mat,0,.0,-.05); r.rotation.x=-Math.PI/2; }
    { const g=G0(0,2.62); rbox(g,1.2,.05,.03,0,.02,0,mat,.008); lift(g,-.28,.0,-.14,mat); }
    // techo del motor: rejillas, tapas y la salida del escape
    { const g=grp(root,0,deck+.004,-1.4); for(const s of [-1,1]){ const c=grp(g,s*.44,0,-.12); rbox(c,.78,.026,.92,0,.004,0,mat,.01); box(c,.68,.012,.82,0,.014,0,darkMat).castShadow=false; for(let i=0;i<18;i++) rx(box(c,.68,.028,.011,0,.024,-.39+i*.0459,mat),.5).castShadow=false; for(const x of [-.17,.17]) box(c,.016,.03,.82,x,.026,0,mat); bolts(c,[-.365,.365].flatMap(x=>[-.43,0,.43].map(z=>[x,.02,z])),'y',.013); }
      const r=grp(root,0,(deck+1.17)/2+.006,(-2.1+zR)/2); r.rotation.x=-Math.atan((deck-1.17)/(-2.1-zR-.04)); rbox(r,1.5,.02,.42,0,.002,0,mat,.01); bolts(r,[-.7,-.25,.25,.7].flatMap(x=>[-.17,.17].map(z=>[x,.014,z])),'y',.015); for(const x of [-.5,.5]) lift(r,x,.01,0,mat); weld(root,[-hb,deck+.002,-2.1],[hb,deck+.002,-2.1],mat); }
    // popa: cable enrollado, luces, puerta, bidón y enganche
    { const g=grp(root,0,.9,zR-.0); g.rotation.x=.1; const L=[]; for(let i=0;i<=40;i++){ const a=i/40*Math.PI*2; L.push([Math.sin(a)*.42,.02+Math.sin(2*a)*.13,-.05-(i%2)*.004]); } pipe(g,L,.022,_steel,{n:80,s:6}); for(const x of [-.36,0,.36]) rbox(g,.05,.07,.05,x,.02,-.035,mat,.01);
      for(const s of [-1,1]){ const u=grp(root,s*.72,1.06,zR+.0); rbox(u,.2,.09,.07,0,0,0,darkMat,.015); rx(cyl(u,.034,.034,.012,-.045,0,-.04,12,_red),Math.PI/2); rx(cyl(u,.03,.03,.012,.045,0,-.04,12,amb),Math.PI/2); }
      const e=grp(root,0,.6,zR+.02); rbox(e,.22,.17,.12,0,0,0,mat,.02); rx(cyl(e,.04,.05,.16,0,0,-.1,14,_steel),Math.PI/2); rz(cyl(root,.055,.055,.24,.5,.98,zR-.02,14,_steel),Math.PI/2); }
    { const g=grp(root,0,0,0); shovel(g,-.62,deck+.03,-.55,mat); bar(g,.72,deck+.03,-.5,.9); }

    // ================= torre de abajo: anillo inclinado con dos muñones =================
    const tur=new THREE.Group(); tur.position.set(0,deck,M.tz); root.add(tur); const pv=.5, C=(k,f,b,y,n=44)=>Array.from({length:n},(_,i)=>{ const a=i/n*Math.PI*2, c=Math.cos(a), s=Math.sin(a); return [Math.sign(c)*Math.pow(Math.abs(c),.86)*k,typeof y==='function'?y(c,s):y,s*(s>0?f:b)]; });
    cyl(tur,.98,1.0,.06,0,-.0,0,40,darkMat); const rim=(c,s)=>.24+.3*Math.pow(Math.abs(c),1.7)-.03*Math.max(0,s);
    cast(tur,[C(1.04,1.0,.98,.02),C(1.045,1.0,.98,.06),C(1.0,.9,.92,.14),C(.965,.83,.88,(c,s)=>rim(c,s)*.8+.02),C(.94,.79,.85,rim),C(.86,.71,.77,rim),C(.8,.62,.7,.12)],mat).userData.turShell=1;
    for(let i=0;i<13;i++){ const a=.35+i*(Math.PI-.7)/12, c=Math.cos(a), s=Math.sin(a), k=rbox(tur,.05,.03,.018,c*.972,rim(c,s)*.8,s*.86,mat,.005); k.rotation.y=Math.PI/2-a; }
    for(const s of [-1,1]){ rz(cyl(tur,.17,.2,.09,s*.965,pv-.1,0,24,mat),Math.PI/2); rz(cyl(tur,.1,.1,.03,s*1.02,pv-.1,0,18,mat),Math.PI/2); bolts(tur,Array.from({length:6},(_,i)=>[s*1.015,pv-.1+Math.sin(i*1.047)*.14,Math.cos(i*1.047)*.14]),'x',.014);
      // tres lanzahumos por lado, con sus tapas, apuntando adelante y arriba
      const g=grp(tur,s*1.03,.27,-.1); rbox(g,.05,.14,.46,0,-.03,0,mat,.015); for(let i=0;i<3;i++){ const o=new THREE.Group(); o.position.set(s*.075,.02+.055*(1-i)*-1,.2-i*.17); o.rotation.order='YXZ'; o.rotation.y=s*.4; o.rotation.x=.95; g.add(o); cyl(o,.05,.05,.27,0,.05,0,16,mat); cyl(o,.057,.057,.02,0,.12,0,16,mat); cyl(o,.057,.057,.016,0,.19,0,16,mat); cyl(o,.04,.034,.05,0,-.1,0,12,_steel); } }
    cyl(tur,.05,.07,.09,-.72,.27,.62,14,mat); 

    // ================= parte de arriba: cuelga del eje de los muñones y se mueve con el cañón =================
    const G=gunMount(t,tur,0,pv+.05,0,M.gl,M.gr,mat,{shield:false}), gr=M.gr, up=new THREE.Group(); G.gp.add(up); G.bm.material=mat;   // y del eje del cañón = deck + ,55 = 1,915
    { // anillos a lo largo (z): medio ancho abajo, en el medio y arriba; alturas desde el eje del cañón
      const ext=pat?.14:0, S=[[1.02,.17,.17,.16,-.16,.0,.17],[.95,.23,.24,.2,-.2,.0,.2],[.72,.42,.46,.36,-.24,-.02,.235],[.4,.66,.71,.56,-.27,-.03,.285],[.12,.83,.87,.7,-.28,-.02,.33],[-.2,.87,.92,.78,-.28,.0,.335],[-.75,.87,.93,.8,-.27,.0,.335],[-1.0,.86,.92,.8,-.25,.02,.335],[-1.62-ext,.84,.9,.78,-.16,.05,.335],[-1.7-ext,.8,.86,.74,-.12,.05,.31]];
      cast(up,S.map(([z,b,m,a,y0,y1,y2])=>{ const R=[]; const h=[[0,y0],[b*.55,y0],[b*.9,y0+.03],[b,y0+.09],[m,y1],[m*.985,y1+(y2-y1)*.45],[a+.03,y2-.05],[a-.04,y2-.008],[a*.5,y2],[0,y2]]; for(const p of h) R.push([p[0],p[1],z]); for(let i=h.length-2;i>0;i--) R.push([-h[i][0],h[i][1],z]); return R; }),mat).userData.turShell=1;
      weld(up,[-.8,.337,-.95],[.8,.337,-.95],mat); weld(up,[-.76,.337,-.3],[.76,.337,-.3],mat);
      // tapas del cargador automático (dos tambores de seis) en el techo del cesto y puerta atrás
      const L=-1.32-ext*.5; for(const s of [-1,1]){ const c=grp(up,s*.4,.337,L); rbox(c,.64,.024,.5,0,.004,0,mat,.012); bolts(c,[-.28,.28].flatMap(x=>[-.2,.2].map(z=>[x,.018,z])),'y',.014); lift(c,s*.14,.012,0,mat); for(const z of [-.14,.14]) rz(cyl(c,.02,.02,.1,-s*.31,.02,z,10,mat),Math.PI/2).rotation.y=Math.PI/2; }
      const p=grp(up,0,.09,-1.71-ext); rbox(p,1.3,.3,.03,0,0,0,mat,.015); for(const x of [-.32,.32]){ rx(cyl(p,.12,.12,.02,x,0,-.02,22,mat),Math.PI/2); lift(rx(grp(p,x,0,-.03),-Math.PI/2),0,0,0,mat); }
      // tirantes y ganchos de estiba en los costados; mochila y bidón colgados a la derecha; caja a la izquierda
      for(const s of [-1,1]){ for(const y of [.2,.02]) for(let i=0;i<5;i++) rbox(up,.03,.025,.09,s*(.905-(y>.1?.03:0)),y,-.3-i*.3,mat,.008); pipe(up,[[s*.88,.24,-.85],[s*.96,.24,-.9],[s*.96,.24,-1.45],[s*.87,.24,-1.5]],.013,mat,{n:16,s:5}); }
      { const g=grp(up,-1.0,.03,-1.12); rbox(g,.13,.42,.34,0,0,0,_cv,.035); for(const a of [.75,-.75]) rx(box(g,.136,.34,.02,0,0,0,_cv),a).castShadow=false; lift(g,0,.2,0,_cv,Math.PI/2); for(const z of [-.09,.09]) rbox(g,.14,.44,.02,0,0,z,_steel,.004); }
      { const g=grp(up,-.99,.0,-.7); rbox(g,.16,.3,.36,0,0,0,_cv,.07); rbox(g,.165,.1,.34,0,.08,0,_cv,.03); }
      { const g=grp(up,.97,.06,-.62); g.rotation.x=.3; rbox(g,.1,.26,.36,0,0,0,mat,.015); rbox(g,.105,.27,.025,0,0,-.08,mat,.004); rbox(g,.105,.27,.025,0,0,.08,mat,.004); } rbox(up,.09,.03,.4,.93,-.06,-.62,mat,.008); }
    // morro que se afina, coaxial a la derecha, mira, y la funda de lona del cañón
    { const el=(z,r,h=r,y=0)=>Array.from({length:24},(_,i)=>{ const a=i/24*Math.PI*2; return [Math.cos(a)*r,y+Math.sin(a)*h,z]; });
      cast(up,[el(.86,.2),el(.98,.185),el(1.02,.165),el(1.12,.16)],mat); cast(G.barrel,[el(1.0,.15),el(1.03,.185),el(1.08,.175),el(1.13,.19,.2,-.01),el(1.2,.165),el(1.27,.18,.185,-.01),el(1.36,.16),el(1.44,.165),el(1.5,.14),el(1.57,.125)],lona); for(const z of [1.05,1.53]) rx(cyl(G.barrel,z<1.2?.187:.137,z<1.2?.187:.137,.02,0,0,z,24,_steel),Math.PI/2);
      const c=grp(up,-.3,-.05,.86); rx(cyl(c,.075,.095,.22,0,0,0,18,mat),Math.PI/2); rx(cyl(c,.09,.09,.04,0,0,.09,18,mat),Math.PI/2); rx(cyl(c,.042,.042,.012,0,0,.112,14,darkMat),Math.PI/2); rx(cyl(c,.018,.02,.12,0,0,.1,10,_steel),Math.PI/2);
      const v=grp(up,-.42,.15,.62); v.rotation.x=-.3; rx(cyl(v,.045,.05,.05,0,.02,0,14,mat),Math.PI/2); rx(cyl(v,.03,.03,.052,0,.02,.003,12,darkMat),Math.PI/2); rbox(v,.09,.09,.025,-.0,-.09,.03,mat,.01); weld(v,[0,.06,-.02],[-.01,.2,-.1],_steel);
      const h=add(up,ringG('sko',.055,.018),mat,.0,.235,.78); h.rotation.y=Math.PI/2; }
    // lona con pliegues entre las dos mitades: se frunce sobre los muñones
    { const R=[], n=44, tp=(c,s)=>-.1+.2*Math.pow(Math.abs(c),1.6)-.06*Math.max(0,s); const L=[[.86,.8,-.02],[.95,.9,0],[1.0,.93,-.045],[.975,.9,-.075],[1.01,.93,-.115],[.985,.9,-.15],[1.005,.9,-.195],[.95,.84,-.225],[.84,.72,-.23]];
      for(const [k,q,d] of L) R.push(Array.from({length:n},(_,i)=>{ const a=i/n*Math.PI*2, c=Math.cos(a), s=Math.sin(a), w=1+.012*Math.sin(a*9+d*40); return [Math.sign(c)*Math.pow(Math.abs(c),.86)*k*.96*w,tp(c,s)+d-.02,s*q*(s>0?.86:.94)*w]; })); st(cast(tur,R.map(r=>r.map(([x,y,z])=>[x,y+pv+.05,z])),lona)); }
    // tubo de 105 mm con manga térmica y su freno de boca achatado
    { const Z=(a,b,l,z,m=mat,s=24)=>rx(cyl(G.barrel,b,a,l,0,0,z,s,m),Math.PI/2), end=M.gl+.12, seg=(z0,z1,a,b,m)=>Z(gr*a,gr*b,z1-z0,(z0+z1)/2,m);
      if(!pat){ seg(1.5,2.6,1.86,1.8); seg(2.56,2.74,2.0,2.0); for(const z of [2.59,2.71]) seg(z-.012,z+.012,2.1,2.1,_steel); seg(2.72,end-.62,1.8,1.76); seg(end-.64,end-.6,1.76,1.3); for(const z of [1.95,3.3]) seg(z,z+.03,1.88,1.88,_steel); }
      else { seg(1.5,2.3,1.6,1.4); seg(2.28,end-.6,1.4,1.2); }
      seg(end-.62,end-.28,1.25,1.25); seg(end-.33,end-.27,1.25,1.6);
      const K=[[-.27,.105,.09],[-.24,.155,.105],[-.14,.17,.115],[-.02,.17,.115],[.0,.15,.1]].map(([z,w,h])=>Array.from({length:24},(_,i)=>{ const a=i/24*Math.PI*2, c=Math.cos(a), s=Math.sin(a); return [Math.sign(c)*Math.pow(Math.abs(c),.6)*w,Math.sign(s)*Math.pow(Math.abs(s),.6)*h,end+z]; })); cast(G.barrel,K,mat);
      for(const s of [-1,1]) for(const z of [-.19,-.08]) rbox(G.barrel,.012,.12,.06,s*.168,0,end+z,darkMat,.02); Z(gr*.95,gr*.95,.006,end+.004,darkMat); Z(gr*1.25,gr*1.25,.005,end+.001,_steel); }
    // ---- techo ----
    { const g=new THREE.Group(); g.position.set(.36,.3,-.26); up.add(g); // cúpula del jefe (izquierda) con siete visores y tapa redonda
      cyl(g,.35,.42,.12,0,.03,0,34,mat); cyl(g,.33,.35,.07,0,.12,0,34,mat); for(let k=0;k<7;k++){ const a=(k-3)*.72; epis(g,Math.sin(a)*.31,.11,Math.cos(a)*.31,a,mat); } const r=add(g,ringG('skc',.34,.02,34),mat,0,.165,0); r.rotation.x=Math.PI/2; const d=add(g,geo('skd',()=>new THREE.SphereGeometry(.3,26,8,0,Math.PI*2,0,Math.PI/2)),mat,0,.15,-.02); d.scale.y=.52; lift(g,0,.3,-.02,_steel); rbox(g,.14,.06,.1,0,.16,-.34,mat,.02);
      const b=rbox(g,.2,.13,.13,0,.15,.38,mat,.03); for(const x of [-.045,.045]) rx(cyl(b,.03,.03,.012,x,.005,.066,12,darkMat),Math.PI/2);
      mgMount(g,.36,.4,.16,{post:.28,cal:7.62,...MG_AA,seat:['commander']}); weld(g,[.3,.05,.13],[.36,.16,.16],_steel).scale.set(2.4,1,2.4); }
    { const g=new THREE.Group(); g.position.set(-.38,.33,pat?-.4:-.98); up.add(g); // apuntador (derecha): torreta en pirámide con la mira y el reflector grande encima
      if(pat){ cyl(g,.27,.32,.07,0,.03,0,30,mat); cyl(g,.24,.25,.04,0,.08,0,28,mat); lift(g,0,.1,0,_steel); epis(g,0,.03,.4,0,mat); epis(g,-.2,.03,.36,-.4,mat); const l=grp(G.gp,-.0,.27,.62); rbox(l,.26,.16,.34,0,.06,0,mat,.025); rbox(l,.2,.1,.02,0,.06,.172,_steel,.008); box(l,.15,.065,.012,0,.06,.182,lens); }
      else { const P=(w,z0,z1,y)=>[[-w,y,z1],[w,y,z1],[w,y,z0],[-w,y,z0]]; const V=[...P(.34,-.36,.36,.0),...P(.27,-.28,.25,.2)]; polyMesh(g,V,[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]],mat); bolts(g,[-.29,.29].flatMap(x=>[-.28,.28].map(z=>[x,.03,z])),'y',.013);
        for(const x of [-.14,.12]) epis(g,x,.02,.4,0,mat); rbox(g,.14,.09,.02,.1,.12,.312,mat,.01).rotation.x=-.5; lift(g,-.05,.2,-.18,mat); cyl(g,.13,.15,.06,0,.22,0,22,mat); rbox(g,.36,.03,.34,0,.26,0,mat,.01); for(const s of [-1,1]) weld(g,[s*.15,.23,-.1],[s*.15,.29,-.1],_steel).scale.set(2,1,2);
        const s=rbox(g,.52,.38,.52,0,.465,0,mat,.02); rbox(s,.5,.36,.012,0,0,.262,_steel,.006); box(s,.46,.32,.008,0,0,.27,darkMat); for(const y of [-.08,.08]) box(s,.46,.012,.01,0,y,.274,mat); box(s,.012,.36,.012,0,0,.274,mat); bolts(s,[-1,1].flatMap(x=>[-.2,0,.2].map(z=>[x*.262,.15,z])),'x',.011); lift(s,0,.19,0,mat); pipe(s,[[-.12,-.1,-.26],[-.12,-.18,-.33],[-.1,-.36,-.3],[-.1,-.45,-.22]],.018,_rub,{n:12,s:6}); } }
    { const g=new THREE.Group(); g.position.set(-.4,.325,-.18); up.add(g); cyl(g,.27,.29,.035,0,.01,0,32,mat); const d=cyl(g,.245,.255,.03,0,.035,0,32,mat); lift(g,0,.05,-.1,_steel); rbox(g,.12,.05,.08,-.0,.03,-.27,mat,.012); if(window.HATS) HATS(g,0,.05,0,.25); }   // tapa del apuntador: al lado de la del jefe, sobre el aro (atrás va el cargador automático, no entra nadie)
    for(const [x,z] of [[-.7,.1],[.72,-.72]]){ cyl(up,.045,.06,.08,x,.3,z,14,mat); cyl(up,.026,.038,.14,x,.4,z,12,darkMat); } H.antenna(t,up,-.7,.44,.1,2.2); st(cyl(up,.005,.009,1.9,.72,1.4,-.72,6,darkMat));
    if(I.ins==='ar'&&typeof arRoundel==='function') for(const s of [-1,1]){ const g=grp(up,s*.9,.13,.0); g.rotation.z=s*.36; g.rotation.y=s*.12; arRoundel(g,0,0,0,s>0?0:Math.PI,.42); }
    H.finish(t,M,I,tur,G,deck,{gy:pv+.05,cup:0,drvZ:1.28,glL:1.2}); t.topH=deck+(pat?1.25:1.55); joinGun(t); t.seatPos.driver=new THREE.Vector3(.44,deck-.5,1.25); }

  const D={L:5.58,W:2.5,tz:.38,tw:1.9,th:.88,tl:2.6,gr:.062,numZ:-.3};
  GF44.setM('sk105',{...D,H:2.5,gl:4.57},{deck:1.365,trW:.38,ref:'skb',pat:0});
  GF44.setM('patagon',{...D,H:2.55,gl:4.4},{deck:1.365,trW:.38,ref:'skb',pat:1});
  GF44.REFS.skb=skb;
})();
