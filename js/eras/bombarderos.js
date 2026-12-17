/* ---------- Bombarderos de la nuke según la nación (17/12/2026, pedido de Sebastián: "sale siempre el B-29, deberían salir dependiendo de la nación")
   La nuke existe solo en la Guerra Fría (RULE().sup.nuke). Por código, con las medidas reales:
   · URSS → Tu-4 "Bull": la copia soviética del B-29 (con él se tiró la primera bomba soviética desde un avión, la RDS-3 de 1951). Es el mismo
     modelo con estrellas rojas, número de unidad en la trompa y metal desnudo.
   · Reino Unido → Avro Vulcan B.2 en blanco antidestello (así iban los bombarderos V con armas nucleares) con escarapelas pálidas: ala delta
     con el borde de ataque quebrado, 4 Olympus enterrados en la raíz (tomas y toberas), cabina con la burbuja chica, ampolla del apuntador abajo,
     sonda de reabastecimiento, deriva grande y tren alto (bogies de 8 ruedas y nariz doble).
   · Argentina, Latinoamérica y Brasil → English Electric Canberra B.62 (los de la Fuerza Aérea Argentina, desde 1970): ala recta, dos Avon en
     góndolas, cabina de burbuja corrida a la izquierda, nariz vidriada del bombardero, deriva redondeada, camuflaje gris y verde arriba,
     gris claro abajo, escarapelas y el timón celeste y blanco. También es el avión del bombardeo pedido de la Argentina en la Guerra Fría.
   · El resto → B-29 (el único que tiró bombas atómicas de verdad).
   Todos con bodega y compuertas (userData.setBay), la bomba adentro (userData.bomb) y tren que se guarda (rig de aviones2.js). */
(()=>{
  if(typeof THREE==='undefined'||!window.AVK||!window.AV2||typeof makeB29!=='function') return;
  const {prm,surf,decalOn,cylZ}=window.AVK, TAU=Math.PI*2;
  const L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const P=(c,map,o)=>new THREE.MeshPhongMaterial(Object.assign({color:c,map,specular:0x3a3e42,shininess:28},o||{}));
  const M=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{ const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.rotation.set(rx,ry,rz); o.castShadow=true; g.add(o); return o; };
  const cv=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return [c,c.getContext('2d')]; };
  const TX={}, tx=(k,w,h,fn,o)=>{ if(TX[k]) return TX[k]; const [c,x]=cv(w,h); fn(x,w,h); const t=new THREE.CanvasTexture(c); t.anisotropy=4; if(o&&o.flip===false) t.flipY=false; TX[k]=t; return t; };
  const rng=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296;
  const lines=(x,w,h,us,vs,a)=>{ x.strokeStyle=`rgba(40,44,46,${a||.35})`; x.lineWidth=1.2; for(const u of us){ x.beginPath(); x.moveTo(u*w,0); x.lineTo(u*w,h); x.stroke(); } for(const v of vs){ x.beginPath(); x.moveTo(0,v*h); x.lineTo(w,v*h); x.stroke(); } };
  const glass=()=>window.AV2.glassM();
  const plane=(w,h,mat)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
  const decalM=t=>L(0xffffff,{map:t,transparent:true,alphaTest:.2,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  // bodega con dos compuertas que se abren hacia los costados, y la bomba adentro
  function bay(g,w,L0,y,z,col){ const doors=[], dm=L(col,{side:THREE.DoubleSide}); M(g,new THREE.BoxGeometry(w,.6,L0),L(0x2b2d30,{side:THREE.DoubleSide}),0,y+.3,z);
    for(const sd of [-1,1]){ const h=new THREE.Group(); h.position.set(sd*w/2,y,z); g.add(h); M(h,new THREE.BoxGeometry(w/2,.04,L0-.1),dm,-sd*w/4,0,0); doors.push({h,sd}); }
    let bomb=null; if(typeof makeFatMan==='function'){ bomb=makeFatMan(); bomb.scale.setScalar(Math.min(.62,w/2.6)); bomb.position.set(0,y+.25,z); g.add(bomb); }
    return {doors,bomb}; }
  function bayAPI(G,B){ G.userData.bay=B.doors[0]&&B.doors[0].h; G.userData.bomb=B.bomb; G.userData.bayT=0;
    G.userData.setBay=t=>{ G.userData.bayT=t; for(const D of B.doors) D.h.rotation.z=D.sd*t*1.3; }; }
  // tren: patas, ruedas y compuertas en `down`; tapas cerradas en `up`
  const tire=L(0x1b1c1e), hubM=L(0xa9aeb3), strutM=L(0x8a9096), chrome=L(0xd6dbe0), dk=L(0x2c2e30);
  function wheel(p,x,y,z,r,w){ M(p,new THREE.CylinderGeometry(r,r,w,20),tire,x,y,z,0,0,Math.PI/2); for(const s of [-1,1]) M(p,new THREE.CylinderGeometry(r*.55,r*.55,.02,14),hubM,x+s*w/2,y,z,0,0,Math.PI/2); }
  const rod=(...a)=>window.AV2.rod(...a);
  function finish(G,b,gy,down,up,fuse){ down.traverse(o=>{ if(o.isMesh) o.castShadow=true; });
    window.AV2.rig(G,b,{gy,gz:0,th:0,down,up,props:[],fuse}); G.userData.b29v3=1; G.traverse(o=>{ if(o.isMesh&&!o.material.transparent) o.castShadow=true; }); return G; }

  // ================= Tu-4: el B-29 con las marcas soviéticas =================
  const redStar=()=>tx('redStar',256,128,(x,w,h)=>{ const cx=128, cy=64, R=58; const star=(r,col)=>{ x.fillStyle=col; x.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, q=i%2?r*.4:r; x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q); } x.closePath(); x.fill(); };
    star(R,'#ffffff'); star(R-7,'#b8141c'); });
  const sovNum=()=>tx('sovNum',256,64,(x)=>{ x.fillStyle='#b8141c'; x.font='bold 50px Arial'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('15',128,34); });
  function makeTu4(){ const G=makeB29(); const inner=G.children[0]||G;
    G.traverse(o=>{ if(!o.isMesh||!o.material||!o.material.map||!o.material.transparent) return; const im=o.material.map.image; if(!im) return;
      if(im.width===256&&im.height===128){ o.material=o.material.clone(); o.material.map=redStar(); }                     // estrellas → estrella roja
      else if(im.width===256&&im.height===64){ o.material=o.material.clone(); o.material.map=redStar(); o.scale.y=2; } });   // matrícula de la deriva → estrella roja
    // número de la unidad en la trompa
    for(const sd of [-1,1]){ const d=plane(1.2,.3,decalM(sovNum())); d.position.set(sd*1.47,.5,9.5); d.rotation.y=sd*Math.PI/2; inner.add(d); }
    G.userData.nukeName='Tu-4'; return G; }

  // ================= Avro Vulcan B.2 (30,45 × 33,83 × 8,0 m) =================
  function makeVulcan(){ const G=new THREE.Group(), b=new THREE.Group(); G.add(b);
    const white=P(0xf1f2ef,tx('vulF',1024,256,(x,w,h)=>{ x.fillStyle='#f1f2ef'; x.fillRect(0,0,w,h); lines(x,w,h,[.1,.22,.34,.46,.58,.7,.8,.88,.95],[.25,.5,.75],.18);
      x.fillStyle='rgba(60,60,58,.18)'; x.fillRect(.97*w,0,.03*w,h); x.fillStyle='#27292b'; x.fillRect(.985*w,0,.015*w,h); }));   // la punta del radar oscura
    const wingT=tx('vulW',1024,256,(x,w,h)=>{ x.fillStyle='#f1f2ef'; x.fillRect(0,0,w,h); lines(x,w,h,[.15,.3,.45,.6,.75,.9],[.1,.25,.4,.5,.6,.75,.9],.16);
      x.strokeStyle='rgba(40,44,46,.5)'; x.lineWidth=2; for(const v of [.06,.94]){ x.beginPath(); x.moveTo(.15*w,v*h); x.lineTo(w,v*h); x.stroke(); }            // elevones
      for(const u of [.42,.7]){ x.beginPath(); x.moveTo(u*w,0); x.lineTo(u*w,.07*h); x.moveTo(u*w,.93*h); x.lineTo(u*w,h); x.stroke(); } },{flip:false});
    const wingM=P(0xffffff,wingT), dkM=L(0x2a2c2e), gl=glass();
    const FS=[{z:-15.4,w:.2,h:.25,y:.35},{z:-14.2,w:.7,h:.8,y:.25},{z:-9,w:1.05,h:1.15,y:.15},{z:0,w:1.2,h:1.35,y:.1},{z:6,w:1.15,h:1.3,y:.05},{z:10,w:1.02,h:1.18,y:.05},{z:12.6,w:.8,h:.92,y:0},{z:14.4,w:.42,h:.48,y:-.05},{z:15.3,w:.06,h:.08,y:-.05}];
    const fuse=M(b,surf(FS,-15.4,15.3,70,-Math.PI/2,Math.PI*1.5,30,0,true),white);
    // cabina: burbuja chica sobre el lomo, vidrios del frente, ampolla del apuntador abajo, sonda de reabastecimiento
    { const c=M(b,new THREE.SphereGeometry(.62,16,10,0,TAU,0,Math.PI/2),gl,0,1.0,10.6); c.scale.set(1,.55,1.8); c.renderOrder=3;
      M(b,new THREE.BoxGeometry(1.1,.32,.05),dkM,0,.95,11.75,-.7); const bl=M(b,new THREE.SphereGeometry(.42,12,8,0,TAU,Math.PI/2,Math.PI/2),gl,0,-1.02,10.2); bl.scale.z=1.8;
      M(b,cylZ(.05,.05,2.2,8),dkM,0,.25,16.2); }
    // ala delta: borde de ataque quebrado (B.2), borde de fuga casi recto, raíz gruesa
    const LE=f=>f<.34?4.4-f*12:f<.78?.32-(f-.34)*17.5:-7.38-(f-.78)*10, Wf=x=>{ const f=Math.min(1,Math.max(0,(x-.8)/16.1)), le=LE(f), te=-14.2+f*1.6; return {le,c:le-te,y:-.25-f*.05,t:.14-f*.07}; };
    const xs=[0,.8,1.8,3,4.5,6,7.5,9,10.5,12,13.5,15,16.1,16.6];
    const wings=[]; for(const sd of [-1,1]){ const m=M(b,window.AV2.wingHalf(sd,Wf,xs,[[.12,.7],[.2,.35]]),wingM); wings.push(m); }
    // tomas de los Olympus en la raíz (dos por lado) y toberas atrás
    for(const sd of [-1,1]) for(const xx of [1.6,2.9]){ const w=Wf(xx); M(b,new THREE.BoxGeometry(1.05,.62,.5),dkM,sd*xx,w.y-.02,w.le-.55); M(b,new THREE.BoxGeometry(1.2,.08,.6),white,sd*xx,w.y+.31,w.le-.5); M(b,new THREE.BoxGeometry(1.2,.08,.6),white,sd*xx,w.y-.35,w.le-.5);
      M(b,cylZ(.46,.5,1.1,16),dkM,sd*(xx-.15),w.y-.1,-14.2); M(b,cylZ(.36,.36,.06,14),L(0x0e0e0e),sd*(xx-.15),w.y-.1,-14.78); }
    // deriva grande en flecha con el cono del radar de cola
    { const st=[]; for(const [s,le,c] of [[1.0,-4.2,9.4],[2.4,-7.2,7.2],[3.6,-9.6,5.0],[4.7,-11.4,3.0],[5.0,-11.9,2.4]]) st.push({s,le,c,o:0,t:.09});
      M(b,window.AV2.panel(st,true),white); M(b,cylZ(.3,.2,1.4,12),dkM,0,1.5,-15.9);
      for(const sd of [-1,1]){ const fl=plane(1.3,.9,decalM(window.AV2.insignia('flash'))); fl.position.set(sd*.2,3.0,-10.8); fl.rotation.y=sd*Math.PI/2; b.add(fl); } }
    // escarapelas pálidas tipo D arriba y abajo de cada ala
    const pale=tx('paleRaf',256,256,(x)=>{ const C=(c,r)=>{ x.fillStyle=c; x.beginPath(); x.arc(128,128,r,0,TAU); x.fill(); }; C('#9cb4d0',120); C('#e8a8a8',55); });
    for(const sd of [-1,1]) for(const up of [1,-1]){ const xx=11, w=Wf(xx), d=plane(2.6,2.6,decalM(pale)); d.position.set(sd*xx,w.y+up*(w.t*w.c*.22+.03),w.le-w.c*.45); d.rotation.x=-up*Math.PI/2; b.add(d); }
    // bodega
    const B=bay(b,1.5,7,-1.28,-2,0xe9eae6); bayAPI(G,B);
    // tren: nariz doble con pata larga, principales con bogie de 8 ruedas
    const GY=-3.25, down=new THREE.Group(), up=new THREE.Group(); b.add(down,up);
    { const z=9.4; for(const dx of [-.3,.3]) wheel(down,dx,GY+.48,z,.48,.28); rod(down,strutM,[0,-1.1,z-.2],[0,GY+.6,z],.11,8); rod(down,chrome,[0,GY+1.4,z+.05],[0,GY+.55,z],.08,8);
      for(const s of [-1,1]){ const d=M(down,new THREE.BoxGeometry(.03,1.0,1.9),white,s*.45,-1.55,z-.6); d.rotation.z=s*.12; } M(up,new THREE.BoxGeometry(.8,.03,1.9),white,0,-1.15,z-.6); }
    for(const sd of [-1,1]){ const x=sd*6.2, z=-4.2, ay=GY+.55; M(down,new THREE.BoxGeometry(.18,.16,3.0),strutM,x,ay+.2,z);
      for(const dz of [-1.1,-.37,.37,1.1]) for(const dx of [-.32,.32]) wheel(down,x+dx,ay,z+dz,.55,.24);
      rod(down,strutM,[x,-.55,z+.6],[x,ay+.25,z],.16,10); rod(down,chrome,[x,ay+1.3,z+.15],[x,ay+.25,z],.11,8); rod(down,strutM,[x,-.55,z-1.6],[x,ay+.9,z-.1],.08,6);
      for(const s2 of [-1,1]){ const d=M(down,new THREE.BoxGeometry(.04,1.2,3.4),wingM,x+s2*.6,-1.1,z-.4); d.rotation.z=s2*.2; } M(up,new THREE.BoxGeometry(1.2,.04,3.4),wingM,x,-.5,z-.4); }
    G.userData.nukeName='Vulcan'; return finish(G,b,GY,down,up,wings[0]); }

  // ================= English Electric Canberra B.62 (19,96 × 19,51 × 4,77 m) =================
  function makeCanberra(){ const G=new THREE.Group(), b=new THREE.Group(); G.add(b); const r=rng(62);
    const camo=(x,X,Y,w,h)=>{ x.fillStyle='#7d8484'; x.fillRect(X,Y,w,h); x.fillStyle='#4f5a3a'; for(let i=0;i<14;i++){ const cx=X+r()*w, cy=Y+r()*h, s=Math.min(w,h)*(.25+r()*.3); x.beginPath(); for(let k=0;k<9;k++){ const a=k/9*TAU, q=s*(.6+r()*.5); x.lineTo(cx+Math.cos(a)*q*1.7,cy+Math.sin(a)*q); } x.closePath(); x.fill(); } };
    const fT=tx('canF',1024,256,(x,w,h)=>{ x.fillStyle='#c4c9cb'; x.fillRect(0,0,w,h); camo(x,0,.3*h,w,.4*h); lines(x,w,h,[.12,.25,.4,.55,.68,.8,.9],[.3,.7],.25);
      x.fillStyle='#202224'; x.fillRect(.985*w,0,.015*w,h); });
    const wT=tx('canW',512,256,(x,w,h)=>{ camo(x,0,0,w,h/2); x.fillStyle='#c4c9cb'; x.fillRect(0,h/2,w,h/2); lines(x,w,h,[.2,.4,.6,.8],[.08,.25,.5,.75,.92],.25);
      x.strokeStyle='rgba(30,32,30,.5)'; x.lineWidth=2; for(const v of [.07,.93]){ x.beginPath(); x.moveTo(0,v*h); x.lineTo(w,v*h); x.stroke(); } },{flip:false});
    const skin=P(0xffffff,fT), wingM=P(0xffffff,wT), dkM=L(0x26282a), gl=glass();
    const FS=[{z:-10.2,w:.18,h:.22,y:.25},{z:-9,w:.5,h:.6,y:.18},{z:-5,w:.86,h:.9,y:.05},{z:0,w:.98,h:1.0,y:0},{z:4,w:.98,h:1.0,y:0},{z:7,w:.9,h:.92,y:-.03},{z:8.6,w:.72,h:.74,y:-.06},{z:9.5,w:.4,h:.42,y:-.08},{z:9.9,w:.06,h:.06,y:-.08}];
    const fuse=M(b,surf(FS,-10.2,8.6,60,-Math.PI/2,Math.PI*1.5,28,0,true),skin);
    // nariz vidriada del bombardero, cabina de burbuja corrida a la izquierda, piloto
    { const n=M(b,surf(FS,8.6,9.9,10,-Math.PI/2,Math.PI*1.5,24,0,true),gl); n.renderOrder=3;
      for(const z of [8.9,9.3]){ const P2=prm(FS,z); const t=new THREE.TorusGeometry(1,.012,4,24); t.scale(P2.w,P2.h,1); M(b,t,dkM,0,P2.y,z); }
      const c=M(b,new THREE.SphereGeometry(.55,16,10,0,TAU,0,Math.PI/2),gl,.18,.88,5.6); c.scale.set(1,.85,1.5); c.renderOrder=3; window.AV2.pilot(b,.95,5.7); }
    // ala recta con el borde de ataque en flecha adentro de las góndolas
    const Wf=x=>{ const f=Math.min(1,Math.max(0,(x-.9)/8.85)); const le=f<.42?2.6-f*1.9:1.8-(f-.42)*.9; const c=f<.42?6.0-f*3.3:4.6-(f-.42)*3.2; return {le,c,y:-.15+f*.12,t:.12-f*.03}; };
    const xs=[0,.9,2,3.2,4.6,6,7.4,8.6,9.75];
    const wings=[]; for(const sd of [-1,1]) wings.push(M(b,window.AV2.wingHalf(sd,Wf,xs,[[.1,.7],[.18,.35]]),wingM));
    // góndolas de los Avon: toma con el cono, góndola larga, tobera
    const nac=[{z:-4.8,w:.25,h:.25,y:0},{z:-3.8,w:.55,h:.6,y:0},{z:-1,w:.72,h:.78,y:0},{z:2,w:.75,h:.8,y:0},{z:3.2,w:.66,h:.7,y:0},{z:3.6,w:.6,h:.64,y:0}];
    for(const sd of [-1,1]){ const x=sd*4.6, w=Wf(4.6); const g2=new THREE.Group(); g2.position.set(x,w.y-.05,0); b.add(g2);
      M(g2,surf(nac,-4.8,3.6,30,-Math.PI/2,Math.PI*1.5,20,0,false),skin); M(g2,cylZ(.5,.5,.1,16),dkM,0,0,3.5); M(g2,new THREE.ConeGeometry(.24,.6,12),L(0x3a3c3e),0,0,3.6,Math.PI/2);
      M(g2,cylZ(.3,.26,.6,12),dkM,0,0,-4.9); }
    // empenaje: estabilizador con diedro y deriva redondeada; timón celeste y blanco
    { for(const sd of [-1,1]){ const st=[]; for(const [s,le,c] of [[0,-6.2,3.3],[1.5,-6.6,2.8],[3.2,-7.4,1.9],[3.8,-7.9,1.2]]) st.push({s:sd*s,le,c,o:.55+s*.1,t:.09}); M(b,window.AV2.panel(st,false),wingM); }
      const st=[]; for(const [s,le,c] of [[.6,-5.2,4.2],[1.6,-6.2,3.4],[2.6,-7.2,2.7],[3.4,-8.2,1.8],[3.75,-9.0,.9]]) st.push({s,le,c,o:0,t:.09}); M(b,window.AV2.panel(st,true),skin);
      for(const sd of [-1,1]){ const rd=plane(1.1,2.4,decalM(window.AV2.insignia('arRud'))); rd.position.set(sd*.11,1.9,-9.0); rd.rotation.y=sd*Math.PI/2; b.add(rd); } }
    // escarapelas: arriba y abajo de las alas, costados del fuselaje
    for(const sd of [-1,1]) for(const up of [1,-1]){ const xx=7.2, w=Wf(xx), d=plane(1.3,1.3,decalM(window.AV2.insignia('ar'))); d.position.set(sd*xx,w.y+up*(w.t*w.c*.22+.03),w.le-w.c*.45); d.rotation.x=-up*Math.PI/2; b.add(d); }
    for(const sd of [1,-1]){ const a=sd>0?0:Math.PI; b.add(decalOn(FS,-5.6,-4.0,a-.75,a+.75,sd,window.AV2.insignia('ar'))); }
    // bodega
    const B=bay(b,1.25,4.6,-.96,.4,0xc4c9cb); bayAPI(G,B);
    // tren: nariz doble, principales simples entre la góndola y el fuselaje
    const GY=-2.0, down=new THREE.Group(), up=new THREE.Group(); b.add(down,up);
    { const z=6.6; for(const dx of [-.18,.18]) wheel(down,dx,GY+.33,z,.33,.18); rod(down,strutM,[0,-.85,z-.2],[0,GY+.45,z],.07,8);
      for(const s of [-1,1]){ const d=M(down,new THREE.BoxGeometry(.02,.6,1.1),skin,s*.3,-1.1,z-.4); d.rotation.z=s*.12; } M(up,new THREE.BoxGeometry(.55,.02,1.1),skin,0,-.95,z-.4); }
    for(const sd of [-1,1]){ const x=sd*2.9, z=.2; wheel(down,x,GY+.5,z,.5,.3); rod(down,strutM,[x,-.4,z+.2],[x,GY+.55,z],.09,8); rod(down,chrome,[x,GY+1.0,z+.05],[x,GY+.55,z],.06,8);
      const d=M(down,new THREE.BoxGeometry(.04,.8,1.5),wingM,x+sd*.45,-.8,z); d.rotation.z=sd*.25; M(up,new THREE.BoxGeometry(.8,.03,1.5),wingM,x,-.3,z); }
    G.userData.nukeName='Canberra B.62'; return finish(G,b,GY,down,up,wings[0]); }

  window.makeTu4=makeTu4; window.makeVulcan=makeVulcan; window.makeCanberra=makeCanberra;
  const NUKE_BY={ru:makeTu4,uk:makeVulcan,ar:makeCanberra,la:makeCanberra,br:makeCanberra};
  window.NUKE_BOMBER=NUKE_BY;
  // el núcleo llama a makeB29() sin saber de quién es: callNuke deja la nación y makeB29 elige
  const _mk=window.makeB29;
  window.makeB29=function(){ const nat=window._nukeNat, f=nat&&NUKE_BY[nat]; if(f&&!arguments.length){ window._nukeNat=null; try{ return f(); }catch(e){ console.warn('bombarderos:',e); } } return _mk.apply(this,arguments); };
  const natOfBy=by=>(by&&by.crew&&by.crew.nation)||(by&&by.T&&by.T.nation)||(by&&typeof teamNation==='function'?teamNation(by.team):null)||(by&&by.team===0?allyNation:foeNation);
  const _cn=callNuke; callNuke=function(by){ window._nukeNat=natOfBy(by); try{ return _cn.apply(this,arguments); }finally{ window._nukeNat=null; } };
  // bombardeo pedido en la Guerra Fría: la Argentina con Canberra (como en Malvinas); el resto sigue con el A-10
  window.SUPPORT_PLANE5=Object.assign(window.SUPPORT_PLANE5||{},{ar:makeCanberra});
  window.BOMBARDEROS_INFO=()=>{ const o={}; for(const [k,f] of Object.entries({tu4:makeTu4,vulcan:makeVulcan,canberra:makeCanberra})){ const g=f(); let n=0,tri=0; g.traverse(m=>{ if(m.isMesh){ n++; const gg=m.geometry; tri+=(gg.index?gg.index.count:gg.attributes.position.count)/3; } }); const bb=new THREE.Box3().setFromObject(g), s=bb.getSize(new THREE.Vector3()); o[k]={mallas:n,tri:Math.round(tri),largo:+s.z.toFixed(1),ancho:+s.x.toFixed(1),alto:+s.y.toFixed(1)}; } return o; };
})();
