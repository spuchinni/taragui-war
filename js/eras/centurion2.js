/* ---------- Centurion Mk.10 rehecho con el perfil a escala (27/12/2026, sigue el paso 3 del realismo) ----------
   Referencias, solo para mirar: el perfil "Centurion AVRE" de Tank Encyclopedia (mismo casco y torre; ~225 px por metro) y dos modelos de Sketchfab del Mk 5/1
   (de frente: anchos de torre, cajas y casco). El Mk.10 lleva el L7 de 105 mm con su extractor de humos y los faldones de tres paños.
   x positiva = izquierda (cargador); el conductor y el apuntador van a la derecha, el jefe atrás a la derecha. I.ref: cent2 (también reemplaza a `cent`). */
(()=>{
  if(!window.DET3||!window.GF44||!DET3.cast) return;
  const {roadWheel,rbox,add,geo,pipe,bolts,weld,epis,shovel,pick,bar,clamp,joinGun,roundPoly,cast}=DET3, {_steel,_rub,_cv,_wd,_red,lens}=DET3.M;
  const polyMesh=(p,V,F,mat)=>{ const cen=L=>[0,1,2].map(k=>L.reduce((a,v)=>a+v[k],0)/L.length), o=cen(V); return DET3.polyMesh(p,F.map(f=>{ const P=f.map(i=>V[i]), c=cen(P); return [P,c.map((v,k)=>v-o[k])]; }),mat,.012,1); };
  const lona=new THREE.MeshLambertMaterial({color:0x5a5a42});
  const rx=(m,a)=>{ m.rotation.x=a; return m; }, rz=(m,a)=>{ m.rotation.z=a; return m; }, st=m=>{ m.userData.stand=1; return m; }, ns=m=>{ m.castShadow=false; return m; };
  const grp=(p,x,y,z)=>{ const g=st(new THREE.Group()); g.position.set(x,y,z); p.add(g); return g; };
  const lift=(p,x,y,z,mat,a=0,w=.09)=>{ const g=grp(p,x,y,z); g.rotation.y=a; pipe(g,[[-w,0,0],[-w+.01,.05,0],[w-.01,.05,0],[w,0,0]],.011,mat,{n:8,s:5}); return g; };
  // caja de estiba: tapa con reborde, dos trabas y manija
  const caja=(p,x,y,z,w,h,d,mat,s)=>{ const g=grp(p,x,y,z); rbox(g,w,h,d,0,0,0,mat,.02); rbox(g,w+.02,.03,d+.015,0,h/2-.02,0,mat,.01); for(const k of [-.32,.32]){ rbox(g,.022,.085,.05,s*(w/2+.008),h/2-.07,d*k,_steel,.006); } const m=lift(g,s*(w/2+.004),h*.02,0,mat,Math.PI/2,.07); m.rotation.z=-s*Math.PI/2; m.rotation.y=0; m.rotation.order='ZYX'; return g; };

  function gearC(root,lkL,lkR,mat,o){ const {tx,tw,hb,wR=.425,wy=.445,WZ=[2.42,1.49,.45,-.49,-1.46,-2.4],IZ=3.4,IY=.93,IR=.36,SZ=-3.27,SY=.92,SR=.335,RZ=[2.62,1.5,.5,-.55,-1.55,-2.72],RY=1.17,RR=.125,disco=0}=o, N=5;   // también la usa el Chieftain (chieftain2.js)
    const prof=[[IZ-.05,IY+IR+.05],...RZ.map(z=>[z,RY+RR+.05]),[SZ,SY+SR+.06],[SZ-SR*.75,SY+SR*.7],[SZ-SR-.06,SY],[SZ-.1,SY-SR-.02],[WZ[N]-.12,.0],[WZ[0]+.12,.0],[IZ+.1,IY-IR-.04],[IZ+IR+.05,IY],[IZ+IR*.7,IY+IR*.78]];
    for(const s of [-1,1]){ const x=s*tx, q=(s>0?-1:1)*tw*.415, face=(w,R)=>{ // cara de la rueda: disco hondo, dos escalones, corona de bulones y tapa de la maza
        ns(cyl(w,R*.79,R*.79,.012,0,q-Math.sign(q)*.012,0,24,mat)); for(const [r,t,d] of [[.79,.018,.004],[.6,.012,-.002]]) rx(add(w,geo('cew'+r+'|'+R,()=>new THREE.TorusGeometry(R*r,t,4,24)),mat,0,q+Math.sign(q)*d,0),Math.PI/2);
        ns(cyl(w,R*.36,R*.4,.03,0,q,0,26,mat)); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; ns(cyl(w,.021,.021,.026,Math.cos(a)*R*.5,q,Math.sin(a)*R*.5,5,_steel)); }
        ns(cyl(w,R*.2,R*.23,.075,0,q+Math.sign(q)*.02,0,20,mat)); ns(cyl(w,.024,.024,.02,0,q+Math.sign(q)*.06,0,8,_steel)); };
      trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.075);
      for(let k=0;k<34;k++) ns(box(root,.055,.1,.07,x,.13,WZ[N]-.3+k*(WZ[0]-WZ[N]+.6)/33,darkMat));
      WZ.forEach((z,i)=>{ const w=roadWheel(root,x,wy,z,wR,tw*.92,mat); face(w,wR);
        // suspensión Horstmann: un bogie cada dos ruedas, con sus brazos y el paquete de resortes echado entre ellas
        if(i%2===0){ const zm=(z+WZ[i+1])/2; rbox(root,.13,.3,.34,s*(hb+.03),wy+.25,zm,mat,.04); rz(cyl(root,.11,.13,.12,s*(hb+.09),wy+.24,zm,18,mat),Math.PI/2); rx(cyl(root,.075,.075,.62,s*(hb+.07),wy+.02,zm,14,_steel),Math.PI/2);
          for(const zz of [z,WZ[i+1]]){ weld(root,[s*(hb+.07),wy+.24,zm],[s*(hb+.07),wy,zz],mat).scale.set(5,1,5); } bolts(grp(root,0,0,0),[-.12,.12].flatMap(d=>[-.1,.1].map(y=>[s*(hb+.1),wy+.25+y,zm+d])),'x',.018); } });
      for(const z of RZ){ for(const k of [-1,1]) rz(cyl(root,RR,RR,.13,x+k*tw*.22,RY,z,18,_rub),Math.PI/2); ns(rz(cyl(root,.055,.055,tw*.7,x,RY,z,10,mat),Math.PI/2)); rz(cyl(root,.055,.07,.16,s*(hb+.06),RY,z,12,mat),Math.PI/2); }
      // rueda tensora de adelante y rueda motriz de atrás: rayos y corona, abiertas entre medio
      for(const [z,y,R,mot] of [[IZ,IY,IR,0],[SZ,SY,SR,1]]){ const sp=wheel(root,x,y,z,R); sp.children[0].visible=false; for(const k of [-1,1]){ const yy=k*tw*.3; const rim=add(sp,geo('cer'+R,()=>new THREE.TorusGeometry(R*.88,.032,5,26)),mat,0,yy,0); rim.rotation.x=Math.PI/2; cyl(sp,R*.34,R*.42,.07,0,yy+k*.02,0,22,mat); ns(cyl(sp,R*.2,R*.22,.05,0,yy+k*.06,0,18,mat));
            const n=mot?12:9; if(disco&&!mot){ if((k>0)===(s<0)){ cyl(sp,R*.84,R*.84,.02,0,yy,0,26,mat); for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; ns(cyl(sp,R*.12,R*.12,.006,Math.cos(a)*R*.62,yy+k*.012,Math.sin(a)*R*.62,12,darkMat)); } } } else for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, b=box(sp,R*.54,.03,mot?.03:.045,Math.cos(a)*R*.62,yy,Math.sin(a)*R*.62,mat); b.rotation.y=-a; }
            if(mot) for(let i=0;i<14;i++){ const a=i/14*Math.PI*2, tt=new THREE.Mesh(_tgTooth,_steel); tt.position.set(Math.cos(a)*R*.99,yy,Math.sin(a)*R*.99); tt.rotation.y=-a; tt.scale.set(.85,.16,.85); sp.add(tt); }
            if((k>0)===(s<0)) for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; ns(cyl(sp,.014,.014,.02,Math.cos(a)*R*.29,yy+k*.058,Math.sin(a)*R*.29,6,_steel)); } }
          cyl(sp,R*.24,R*.24,tw*.8,0,0,0,14,mat); if(mot) rz(cyl(root,.24,.3,.2,s*(hb+.06),y,z,22,mat),Math.PI/2); else { rz(cyl(root,.09,.11,.2,s*(hb+.07),y,z,16,mat),Math.PI/2); rbox(root,.1,.18,.42,s*(hb+.03),y+.02,z-.2,mat,.04); } } } }

  function cent2(t,M,mat,root,lkL,lkR){ const H=U44, I=M.w2, W=M.W, deck=I.deck, tw=I.trW, tx=1.32, hb=1.0, eg=W/2, fy=1.52, tz=M.tz;
    gearC(root,lkL,lkR,mat,{tx,tw,hb});
    // ---- casco: frente en pendiente larga, cara de abajo corta y vuelta para atrás, costados derechos entre las orugas ----
    const zN=3.72, yN=1.06, zG=2.5, zR=-3.62, yE=1.87, Y=z=>yN+(zN-z)/(zN-zG)*(deck-yN), gA=Math.atan((deck-yN)/(zN-zG));
    roundPoly(profMesh(root,[[zN,yN],[zG,deck],[-.98,deck],[-1.06,yE],[zR+.12,yE],[zR,1.36],[zR+.1,.98],[zR+.62,.52],[3.0,.52],[zN-.02,yN-.06]],hb*2,0,mat),.02).userData.hullSide=1;
    const G0=(x,z,y=0)=>{ const g=grp(root,x,Y(z)+y,z); g.rotation.x=gA; return g; };
    weld(root,[-hb+.02,deck+.002,zG],[hb-.02,deck+.002,zG],mat); weld(root,[-hb+.02,yN,zN],[hb-.02,yN,zN],mat); for(const s of [-1,1]) weld(root,[s*(hb-.005),yN,zN-.01],[s*(hb-.005),deck,zG],mat);
    for(const s of [-1,1]){ const mx=s*(hb+eg)/2, fw=eg-hb;
      // guardabarros: chapa a lo largo, punta de adelante quebrada hacia abajo y la de atrás levantada
      rbox(root,fw+.02,.025,6.38,mx,fy-.012,-.13,mat,.006); { const L=Math.hypot(.78,.24), g=grp(root,mx,fy-.13,3.43); g.rotation.x=Math.atan(.24/.78); rbox(g,fw+.02,.025,L,0,0,0,mat,.006); for(const d of [-.2,.1]) rbox(g,.03,.05,L*.92,d,.02,0,mat,.008); const b=st(box(g,fw-.02,.2,.018,0,-.1,L/2,_rub)); b.rotation.x=-.2; }
      for(const z of [2.9,1.9,.6,-.8,-2.1,-3.0]) weld(root,[s*(hb+.01),fy-.2,z],[s*(eg-.08),fy-.03,z],mat).scale.set(2,1,2);
      // faldón en tres paños, con su bisel, soportes y la ventanita redonda para engrasar
      const fal=(P,z0)=>{ const V=[], n=P.length; for(const xx of [eg-.012,eg+.012]) for(const [z,y] of P) V.push([s*xx,y,z]); const F=[P.map((_,i)=>i),P.map((_,i)=>n+i)]; for(let i=0;i<n;i++) F.push([i,(i+1)%n,n+(i+1)%n,n+i]); polyMesh(root,V,F,mat).userData.hullSide=1; };
      fal([[3.8,1.3],[3.02,.655],[1.01,.655],[1.01,fy],[3.07,fy]]); fal([[.995,.655],[-.965,.655],[-.965,fy],[.995,fy]]); fal([[-.98,.655],[-1.08,.655],[-3.32,1.41],[-3.32,fy],[-.98,fy]]);
      for(const [a,b] of [[[3.78,1.29],[3.02,.665]],[[3.02,.663],[1.02,.663]],[[.99,.663],[-.96,.663]],[[-1.08,.663],[-3.3,1.41]]]) weld(root,[s*(eg+.012),a[1],a[0]],[s*(eg+.012),b[1],b[0]],mat).scale.set(.9,1,.9);
      { const c=rz(cyl(root,.125,.125,.012,s*(eg+.016),.96,.96,26,mat),Math.PI/2); ns(c); const r=add(root,geo('cefv',()=>new THREE.TorusGeometry(.125,.008,6,28)),darkMat,s*(eg+.02),.96,.96); r.rotation.y=Math.PI/2; rbox(root,.02,.035,.035,s*(eg+.022),.97,.84,_steel,.008); }
      for(const z of [2.9,1.95,1.12,.88,0,-.84,-1.1,-2.1,-3.1]){ rbox(root,.03,.05,.09,s*(eg+.014),fy-.035,z,mat,.008); ns(rz(cyl(root,.016,.016,.02,s*(eg+.035),fy-.035,z,6,_steel),Math.PI/2)); }
      // cajas de estiba sobre el guardabarros (tres por lado) y silenciador con su chapa calada
      for(const [a,b] of [[2.36,1.19],[1.17,-.42],[-.44,-1.0]]) caja(root,mx+s*.0,fy+.115,(a+b)/2,fw-.05,.225,a-b-.02,mat,s);
      for(const [a,b] of [[-1.1,-2.08],[-2.16,-3.2]]){ const L=a-b, z=(a+b)/2, g=grp(root,mx,fy+.13,z); const c=rx(add(g,geo('cesl'+L.toFixed(2),()=>new THREE.CylinderGeometry(.16,.16,L,22)),mat,0,0,0),Math.PI/2); c.scale.x=1.15; for(const k of [-1,1]) rx(cyl(g,.165,.165,.03,0,0,k*(L/2-.02),22,_steel),Math.PI/2).scale.x=1.15; for(const k of [-.25,.25]){ rx(cyl(g,.166,.166,.035,0,0,k*L,22,darkMat),Math.PI/2).scale.x=1.15; rbox(g,.34,.12,.05,0,-.09,k*L,mat,.01); } }
      { const e=pipe(root,[[mx,fy+.13,-3.2],[mx,fy+.15,-3.34],[mx,fy+.17,-3.46]],.055,_steel,{n:10,s:12}); ns(rx(cyl(root,.045,.045,.01,mx,fy+.171,-3.462,14,darkMat),Math.PI/2)); }
      // faros dobles en el frente con su defensa de caño, luz de giro y ganchos de remolque
      { const g=grp(root,s*.74,Y(2.78)+.17,2.82); rbox(g,.34,.03,.12,0,-.1,0,mat,.01); rbox(g,.05,.12,.05,0,-.14,0,mat,.012); for(const x of [-.095,.095]){ rx(cyl(g,.088,.06,.12,x,0,0,22,mat),Math.PI/2); rx(cyl(g,.094,.094,.025,x,0,.06,22,_steel),Math.PI/2); rx(cyl(g,.08,.08,.01,x,0,.074,20,lens),Math.PI/2); }
        pipe(g,[[-.21,-.2,.1],[-.21,.13,.12],[.21,.13,.12],[.21,-.2,.1]],.012,mat,{n:20,s:6}); for(const x of [-.21,.21]) weld(g,[x,.1,.11],[x,-.02,-.12],mat); }
      { const h=grp(root,s*.72,yN-.12,zN-.02); rbox(h,.07,.22,.16,0,0,0,mat,.03); rz(cyl(h,.03,.03,.17,0,-.03,.05,12,_steel),Math.PI/2); const k=add(h,geo('ceg',()=>new THREE.TorusGeometry(.055,.018,8,16)),_steel,0,-.11,.09); k.rotation.y=Math.PI/2; k.scale.y=1.35; const b=grp(root,s*.72,.98,zR-.0); rbox(b,.07,.2,.14,0,0,0,mat,.03); rz(cyl(b,.03,.03,.17,0,-.02,-.05,12,_steel),Math.PI/2); }
      // dos ruedas de auxilio echadas sobre el frente (como en las fotos), con su bulón al medio
      { const g=G0(s*.44,3.17,.075), R=.39; const tr=add(g,geo('cerg',()=>new THREE.TorusGeometry(R-.055,.062,12,40)),_rub,0,.02,0); tr.rotation.x=Math.PI/2; cyl(g,R-.1,R-.1,.09,0,.0,0,34,mat); for(const [r,h] of [[.72,.075],[.5,.055]]){ const k=add(g,geo('cert'+r,()=>new THREE.TorusGeometry(R*r,.014,6,32)),mat,0,h-.02,0); k.rotation.x=Math.PI/2; } ns(cyl(g,R*.34,R*.34,.012,0,.05,0,24,darkMat)); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; ns(cyl(g,.018,.018,.02,Math.cos(a)*R*.6,.052,Math.sin(a)*R*.6,6,_steel)); } rbox(g,.34,.03,.07,0,.07,0,mat,.01); cyl(g,.035,.035,.06,0,.09,0,6,_steel); } }
    // ---- puesto del conductor (derecha): dos puertas y periscopios; adelante a la izquierda, tapa de munición ----
    { const g=grp(root,-.48,deck,2.0); for(const s of [-1,1]){ rbox(g,.32,.035,.44,s*.165,.018,0,mat,.012); for(const z of [-.13,.13]) rx(cyl(g,.022,.022,.09,s*.325,.035,z,10,mat),Math.PI/2); lift(g,s*.09,.03,-.05,mat,Math.PI/2,.06); epis(g,s*.165,.03,.15,0,mat); } bolts(g,[-.27,-.06,.06,.27].flatMap(x=>[-.18].map(z=>[x,.037,z])),'y',.014); }
    { const g=grp(root,.5,deck,2.02); rbox(g,.62,.026,.5,0,.01,0,mat,.012); bolts(g,[-.26,0,.26].flatMap(x=>[-.2,.2].map(z=>[x,.026,z])),'y',.015); lift(g,0,.02,0,mat); const v=grp(root,.0,deck,2.28); cyl(v,.11,.13,.07,0,.03,0,20,mat); ns(cyl(v,.09,.09,.012,0,.07,0,18,darkMat)); }
    // traba del cañón para la marcha, rebatida atrás (el cañón viaja mirando para atrás)
    { const g=grp(root,0,yE+.17,-3.18); for(const s of [-1,1]) weld(g,[s*.3,-.12,-.16],[s*.07,.03,.2],mat).scale.set(2.6,1,2.6); const r=add(g,geo('cetr',()=>new THREE.TorusGeometry(.11,.024,8,18,Math.PI)),mat,0,.03,.22); r.rotation.x=-Math.PI/2; for(const s of [-1,1]) rbox(g,.1,.07,.08,s*.3,-.13,-.17,mat,.02); }
    // ---- techo del motor: tapas con rejas inclinadas (dos filas), marco y tapa de atrás levantada ----
    { const g=grp(root,0,yE,-2.2); for(const s of [-1,1]){ for(const [z,d,h] of [[.62,.86,.035],[-.42,1.12,.075]]){ const c=grp(g,s*.48,h,z); rbox(c,.9,h*2+.01,d,0,-h/2,0,mat,.012); ns(box(c,.78,.012,d-.14,0,.022+h*.0,0,darkMat)); const n=Math.round((d-.16)/.06); for(let i=0;i<n;i++) ns(rx(box(c,.78,.045,.013,0,.03,-(d-.16)/2+(i+.5)*(d-.16)/n,mat),.55)); for(const x of [-.4,0,.4]) box(c,.02,.05,d-.12,x,.03,0,mat); bolts(c,[-.425,.425].flatMap(x=>[-1,0,1].map(k=>[x,.02,k*(d/2-.04)])),'y',.015); lift(c,s*.0,.05,d/2-.05,mat); } }
      rbox(root,1.9,.05,.3,0,yE+.02,-3.32,mat,.015); for(const x of [-.7,-.25,.25,.7]) lift(root,x,yE+.04,-3.36,mat); }
    // popa inclinada: tapas de acceso, luces, cartel de convoy, teléfono de infantería y gancho
    { const a=Math.atan(.12/.51), g=grp(root,0,1.62,zR+.055); g.rotation.x=a; for(const s of [-1,1]){ const c=rbox(g,.82,.36,.025,s*.45,0,0,mat,.012); bolts(g,[-.36,0,.36].flatMap(x=>[-.14,.14].map(y=>[s*.45+x,y,-.018])),'z',.015); const l=grp(g,s*.86,.1,-.03); rbox(l,.12,.13,.06,0,0,0,darkMat,.015); rx(cyl(l,.032,.032,.012,0,.028,-.034,12,_red),Math.PI/2); }
      const p=rbox(g,.3,.3,.14,.78,-.32,-.06,mat,.02); rbox(p,.26,.26,.02,0,0,-.075,mat,.01); rbox(p,.03,.05,.03,-.1,0,-.09,_steel,.006); const e=grp(root,0,1.12,zR-.0); rbox(e,.3,.22,.12,0,0,0,mat,.025); rx(cyl(e,.05,.065,.2,0,0,-.11,16,_steel),Math.PI/2); const k=add(e,geo('ceen',()=>new THREE.TorusGeometry(.07,.022,8,16)),_steel,0,0,-.24); k.rotation.y=Math.PI/2; }
    // cable de remolque sobre el guardabarros derecho y herramientas
    { pipe(root,[[-hb-.05,deck+.03,-.95],[-hb-.03,deck+.035,0],[-hb-.03,deck+.035,1.4],[-hb+.02,deck+.03,2.3]],.018,_steel,{n:40,s:6}); shovel(root,hb+.08,fy+.255,1.45,mat); bar(root,hb+.1,fy+.255,.3,1.1); if(pick) pick(root,hb+.14,fy+.25,-.72,mat); }

    // ================= torre: fundida, frente en pendiente, techo que baja adelante y cajas a los costados =================
    const tur=new THREE.Group(); tur.position.set(0,deck,tz); root.add(tur); const T=y=>y-deck, gy=T(2.2), gz=1.05;
    cyl(tur,1.09,1.12,.09,0,.02,0,48,darkMat);
    { // anillos por altura [y, medio ancho adelante, medio ancho máximo, z del frente, z de atrás, redondeo]
      const ring=(y,wf,wm,zf,zb,wb)=>{ const P=[[wf*.55,zf],[wf*.86,zf-.02],[wf,zf-.12],[(wf+wm)/2+.015,(zf*.62)],[wm,zf*.2],[wm,-.2],[wm*.985,zb*.55],[wb,zb*.88],[wb*.93,zb*.98],[wb*.6,zb]], R=[]; for(const [x,z] of P) R.push([x,T(typeof y==='function'?y(z):y),z]); for(let i=P.length-1;i>=0;i--) R.push([-P[i][0],T(typeof y==='function'?y(P[i][1]):y),P[i][1]]); return R; };
      const bz=-1.72+.02, bus=y=>z=>z<-1.0?Math.max(y,2.12+(z<-1.6?.02:0)):y;      // el alero de atrás no baja hasta el casco
      const top=z=>z>.52?2.755-(z-.52)*.37:2.755+Math.max(0,.52-z)*.02;                 // techo: cae adelante hasta el mantelete
      cast(tur,[ring(1.79,.78,.98,1.02,-1.16,.7),ring(1.86,.82,1.02,1.1,-1.2,.74),ring(2.02,.84,1.05,1.14,-1.25,.76),ring(2.12,.85,1.06,1.15,-1.36,.8),ring(2.16,.85,1.06,1.15,bz-.0,.84),ring(2.4,.82,1.02,1.12,bz-.02,.84),ring(z=>Math.min(2.6,top(z)-.03),.78,.96,1.08,bz,.8),ring(z=>top(z)-.01,.72,.88,1.02,bz+.06,.74),ring(z=>top(z)+.012,.5,.6,.8,bz+.3,.5)],mat).userData.turShell=1; }
    for(const s of [-1,1]) weld(tur,[s*.8,T(2.63),.86],[s*.93,T(2.66),-1.3],mat);
    // mantelete: hueco del frente con lona fruncida, marco abulonado, coaxial (izquierda) y mira (derecha)
    const G=gunMount(t,tur,0,gy,gz,M.gl,M.gr,mat,{shield:false}), gr=M.gr; G.bm.material=mat;
    { const fr=(k,z,q=0)=>Array.from({length:36},(_,i)=>{ const a=i/36*Math.PI*2, c=Math.cos(a), s=Math.sin(a), w=1+q*Math.sin(a*7); return [Math.sign(c)*Math.pow(Math.abs(c),.62)*k[0]*w,k[2]+Math.sign(s)*Math.pow(Math.abs(s),.68)*k[1]*w,z]; });
      const R=[fr([.7,.33,0],.02),fr([.7,.335,0],.1),fr([.67,.32,0],.14,.014),fr([.7,.335,-.012],.2,-.016),fr([.66,.315,-.018],.27,.018),fr([.68,.32,-.025],.33,-.018),fr([.62,.295,-.028],.4,.02),fr([.52,.26,-.025],.47,-.018),fr([.36,.21,-.018],.525,.02),fr([.21,.175,-.008],.57,-.02),fr([.15,.145,0],.63,.015),fr([.16,.15,0],.67,0),fr([.13,.13,0],.73,0),fr([.112,.112,0],.77,0)];
      cast(G.gp,R,lona); const m=cast(tur,[fr([.76,.37,0],gz-.02),fr([.76,.37,0],gz+.05),fr([.72,.345,0],gz+.07)].map(r=>r.map(([x,y,z])=>[x,y+gy,z])),mat); bolts(tur,Array.from({length:22},(_,i)=>{ const a=i/22*Math.PI*2, c=Math.cos(a), s=Math.sin(a); return [Math.sign(c)*Math.pow(Math.abs(c),.62)*.74,gy+Math.sign(s)*Math.pow(Math.abs(s),.68)*.358,gz+.066]; }),'z',.015);
      rx(cyl(G.gp,.122,.122,.025,0,0,.75,24,_steel),Math.PI/2);
      const v=grp(G.gp,-.36,.02,.47); rbox(v,.24,.24,.12,0,0,0,mat,.02); rbox(v,.27,.03,.16,0,.13,.03,mat,.01); rbox(v,.18,.16,.02,0,0,.062,darkMat,.006); ns(box(v,.13,.1,.01,0,.0,.074,lens)); const c=grp(G.gp,.3,.03,.5); rx(cyl(c,.055,.065,.16,0,0,0,16,mat),Math.PI/2); rx(cyl(c,.02,.02,.26,0,0,.1,12,darkMat),Math.PI/2); }
    // cañón L7 de 105 mm: tubo que se afina, extractor de humos a mitad de camino y collar de la boca
    { const Z=(a,b,l,z,m=mat,s=26)=>rx(cyl(G.barrel,b,a,l,0,0,z,s,m),Math.PI/2), end=M.gl+.12, seg=(z0,z1,a,b,m)=>Z(gr*a,gr*b,z1-z0,(z0+z1)/2,m), e0=1.98, e1=2.74;
      seg(.7,e0+.02,1.6,1.42); seg(e0,e0+.07,1.42,1.95); seg(e0+.06,e1-.06,2.02,2.02); seg(e1-.07,e1,1.95,1.36); for(const z of [e0+.1,e1-.1]) seg(z-.012,z+.012,2.1,2.1,_steel); rbox(G.barrel,.1,.05,.5,0,gr*2.0,(e0+e1)/2,mat,.01);
      seg(e1-.01,end-.2,1.34,1.16); seg(end-.21,end-.17,1.16,1.5); seg(end-.18,end-.02,1.5,1.5); seg(end-.03,end,1.5,1.36); Z(gr*.78,gr*.78,.006,end+.004,darkMat); Z(gr*1.0,gr*1.0,.005,end+.001,_steel); }
    // cajas de estiba de la torre: techo inclinado hacia afuera; dos por lado
    for(const s of [-1,1]){ for(const [a,b,c0] of [[.76,-.28,1.02],[-.56,-1.52,1.0]]){ const f=a>0, xi=.86, xo=f?1.28:1.24, y0=T(2.14), y1=T(2.44), y2=T(2.58), V=[]; for(const [z,o] of [[a,xo-(f?.09:.04)],[a-.1,xo],[b+(f?.0:.14),xo],[b,f?xo:xo-.14]]) V.push([s*xi,y0,z],[s*o,y0,z],[s*o,y1,z],[s*(o-.17),y2,z],[s*xi,y2,z]); const F=[[0,1,2,3,4],[15,16,17,18,19]]; for(let k=0;k<3;k++) for(let i=0;i<5;i++){ const q=(i+1)%5; F.push([k*5+i,k*5+q,k*5+5+q,k*5+5+i]); } polyMesh(tur,V,F,mat).userData.turShell=1;
        const m=(a+b)/2; for(const d of [-.24,.24]){ rbox(tur,.02,.09,.05,s*(xo+.008),y1-.05,m+d,_steel,.006); rz(rbox(tur,.09,.016,.05,s*(xo-.07),y1+.065,m+d,_steel,.005),-s*.7); } weld(tur,[s*(xo+.003),y1-.01,a-.12],[s*(xo+.003),y1-.01,b+.15],darkMat).scale.set(.6,1,.6); if(f) weld(tur,[s*(xo+.004),y0+.02,m],[s*(xo+.004),y1-.01,m],darkMat).scale.set(.6,1,.6); }
      // puerta redonda para tirar vainas (izquierda) y rollo de cable de campaña (derecha), entre las cajas
      { const g=grp(tur,s*1.055,T(2.24),-.42); if(s>0){ rz(cyl(g,.15,.16,.05,0,0,0,26,mat),Math.PI/2); rz(cyl(g,.12,.12,.02,s*.03,0,0,24,mat),Math.PI/2); rbox(g,.05,.05,.18,.02,.17,0,mat,.012); } else { rz(cyl(g,.12,.12,.12,-.02,0,0,24,_rub),Math.PI/2); for(const k of [-.07,.05]) rz(cyl(g,.15,.15,.012,k,0,0,26,mat),Math.PI/2); } }
      // seis lanzahumos por lado, de a tres, apuntando adelante y afuera
      { const g=grp(tur,s*.93,T(2.3),.86); rbox(g,.05,.32,.16,0,0,0,mat,.015); for(let r=0;r<3;r++) for(let c=0;c<2;c++){ const o=new THREE.Group(); o.position.set(s*.045,.1-r*.1,.05-c*.1); o.rotation.order='YXZ'; o.rotation.y=s*.55; o.rotation.x=1.25; g.add(o); cyl(o,.04,.04,.2,0,.04,0,14,mat); cyl(o,.046,.046,.018,0,.13,0,14,_steel); ns(cyl(o,.03,.03,.01,0,.142,0,12,darkMat)); } }
      for(const [z,y] of [[.62,2.73],[-1.28,2.69]]) lift(tur,s*.78,T(y),z,mat,Math.PI/2,.08); }
    // canasto de atrás: marco de caño, malla y bultos; tapa redonda en el alero
    { const z0=-1.7, z1=-2.28, w=.84, y0=T(2.14), y1=T(2.66); for(const y of [y0,(y0+y1)/2,y1]) pipe(tur,[[w,y,z0+.02],[w,y,z1+.12],[w-.12,y,z1],[-w+.12,y,z1],[-w,y,z1+.12],[-w,y,z0+.02]],.014,mat,{n:44,s:6}); for(const [x,z] of [[w,z0-.18],[-w,z0-.18],[w-.05,z1+.04],[-w+.05,z1+.04],[.42,z1],[0,z1],[-.42,z1]]) weld(tur,[x,y0,z],[x,y1,z],mat).scale.set(1.8,1,1.8);
      for(let i=1;i<9;i++) ns(weld(tur,[-w+i*w*2/9,y0,z0],[-w+i*w*2/9,y0,z1],mat)); for(const z of [z0-.2,z0-.4]) ns(weld(tur,[-w,y0,z],[w,y0,z],mat));
      const g=grp(tur,0,y0+.012,(z0+z1)/2); const r=rz(cyl(g,.13,.13,.9,-.28,.13,.05,18,_cv),Math.PI/2); for(const x of [-.5,-.06]) rz(cyl(g,.134,.134,.03,x,.13,.05,18,_rub),Math.PI/2); rbox(g,.42,.3,.34,.45,.15,.0,_cv,.05); rbox(g,.43,.07,.35,.45,.24,.0,_cv,.03); rbox(g,.2,.3,.15,.12,.16,-.12,mat,.02);
      for(const s of [-1,1]) pipe(tur,[[s*(w+.06),y0-.0,z0-.02],[s*(w+.06),y1+.12,z0-.04],[s*(w+.06),y1+.12,z0-.42],[s*(w+.06),y0+.02,z0-.44]],.017,mat,{n:30,s:6}); }
    // ---- techo: cúpula del jefe (derecha), dos puertas del cargador (izquierda), ventilador, periscopio del apuntador, antenas ----
    { const g=grp(tur,-.38,T(2.77),-.42); cyl(g,.46,.52,.1,0,.0,0,40,mat); cyl(g,.42,.45,.09,0,.08,0,40,mat); for(let k=0;k<7;k++){ const a=(k-3)*.6+Math.PI*0; epis(g,Math.sin(a)*.38,.08,Math.cos(a)*.38,a,mat); }
      const b=rbox(g,.24,.13,.14,0,.17,.3,mat,.025); for(const x of [-.055,.055]) ns(box(b,.085,.075,.012,x,.0,.072,lens)); rbox(b,.27,.02,.17,0,.075,.01,mat,.006); for(const s of [-1,1]){ const d=rbox(g,.29,.04,.42,s*.15,.15,-.08,mat,.02); d.rotation.z=-s*.08; for(const z of [-.12,.1]) rx(cyl(d,.02,.02,.08,s*.14,.02,z,10,mat),Math.PI/2); } lift(g,.12,.18,-.08,_steel,Math.PI/2,.06);
      mgMount(g,.34,.12,.2,{post:.24,cal:7.62,...MG_AA,seat:['commander']}); weld(g,[.3,.1,.14],[.34,.14,.2],_steel).scale.set(2.4,1,2.4); }
    { const g=grp(tur,.42,T(2.775),-.3); rbox(g,.62,.035,.62,0,0,0,mat,.015); for(const s of [-1,1]){ rbox(g,.27,.035,.52,s*.14,.03,0,mat,.014); for(const z of [-.17,.17]) rx(cyl(g,.022,.022,.1,s*.285,.045,z,10,mat),Math.PI/2); lift(g,s*.06,.045,.12,mat,Math.PI/2,.05); } epis(g,0,.02,.42,0,mat); }
    { const g=grp(tur,.36,T(2.7),.5); rbox(g,.2,.09,.18,0,.03,0,mat,.03); epis(tur,-.36,T(2.72),.46,0,mat); const s=grp(tur,-.52,T(2.68),.7); cyl(s,.05,.065,.05,0,.02,0,16,mat); const p=grp(tur,-.62,T(2.74),.35); weld(p,[0,0,0],[0,.17,0],mat).scale.set(2,1,2); const k=add(p,geo('cemi',()=>new THREE.SphereGeometry(.045,14,10)),mat,0,.2,0); rx(cyl(p,.036,.036,.012,0,.2,.04,14,darkMat),Math.PI/2); const v=grp(tur,.0,T(2.775),-1.05); cyl(v,.17,.2,.05,0,.01,0,26,mat); const h=add(v,geo('cevh',()=>new THREE.SphereGeometry(.17,22,8,0,Math.PI*2,0,Math.PI/2)),mat,0,.03,0); h.scale.y=.4; }
    // reflector redondo al costado izquierdo del mantelete, con su cable
    if(!I.noSL){ const g=grp(tur,.66,T(2.62),1.14); rx(cyl(g,.215,.185,.27,0,0,0,34,mat),Math.PI/2); rx(cyl(g,.228,.228,.03,0,0,.13,34,_steel),Math.PI/2); rx(cyl(g,.2,.2,.012,0,0,.142,32,lens),Math.PI/2); rx(cyl(g,.15,.185,.06,0,0,-.16,30,mat),Math.PI/2); for(const s of [-1,1]) weld(g,[s*.17,-.06,-.02],[s*.1,-.27,-.12],mat).scale.set(3,1,3); rbox(g,.3,.05,.14,0,-.28,-.12,mat,.015); pipe(g,[[0,.02,-.19],[.05,.16,-.32],[-.05,.13,-.55],[-.08,.12,-.72]],.014,_rub,{n:24,s:6}); }
    for(const [x,z] of [[.74,-.86],[-.74,.02]]){ cyl(tur,.05,.07,.07,x,T(2.72),z,16,mat); cyl(tur,.028,.04,.12,x,T(2.81),z,12,darkMat); } H.antenna(t,tur,.74,T(2.85),-.86,2.2); st(cyl(tur,.005,.009,1.8,-.74,T(3.74),.02,6,darkMat));
    H.finish(t,M,I,tur,G,deck,{gy,cup:0,drvZ:2.0,glL:1.3}); t.topH=deck+1.25; joinGun(t); t.seatPos.driver=new THREE.Vector3(-.48,deck-.5,2.0); }

  GF44.setM('centurion',{L:7.56,W:3.39,H:3.0,tz:.34,tw:2.5,th:1.0,tl:2.9,gl:4.42,gr:.0675,numZ:-.1},{deck:1.76,trW:.61,ref:'cent2'});
  if(VEH.centurion){ VEH.centurion.elevMax=20; VEH.centurion.depr=10; }
  window.HORST2={gearC,polyMesh,lona,grp,lift,caja,rx,rz,st,ns};
  GF44.REFS.cent2=GF44.REFS.cent=cent2;
})();
