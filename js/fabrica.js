/* ---------- Cartel «En fábrica»: lo que está por llegar (2/1/2027, pedido de Sebastián: "quiero agregar al garage un cartel con las novedades que van llegando o por llegar,
   por ejemplo si estamos armando un tanque que diga tal día llega tal tanque, y si entran ahí que muestre más info y que vean cómo se está fabricando") ----------
   Cartel chico en el hangar (#fabC) que va rotando entre las novedades; al tocarlo, una ventana con la ficha, las etapas y la fabricación en 3D.
   PARA ACTUALIZAR: editar FAB, acá abajo. `etapa` = en cuál está ahora (0 es la primera); `fecha` = cuándo llega (null: «fecha a confirmar»; no poner una que no esté confirmada).
   Cuando sale al juego, se saca de la lista (la noticia va en novedades.js). Con la lista vacía no hay cartel.
   La fabricación usa el modelo de `modelo` (un tanque que ya está en el juego) y el renderer chico de las miniaturas (miniaturas.js): etapas 0 planos, 1 casco, 2 rodaje, 3 torreta, 4 pintura.
   `fabricaVer(id, etapa)` en la consola la abre. */
(()=>{
  const en=()=>window.LANG==='en', T2=(a,b)=>en()?b:a;
  const FAB=[
    {id:'ffa',tipo:'modo',n:['Modo todos contra todos','Free for all mode'],s:['Modo de juego nuevo','New game mode'],fecha:['6 de enero','January 6'],etapa:3,sale:+new Date(2027,0,6),
      d:['Sin equipos: cada tanque pelea solo. Treinta minutos en un mapa al azar y con el tanque que quieras. Gana el que más puntos suma; empieza contra bots.','No teams: every tank fights alone. Thirty minutes on a random map, with any tank you like. The highest score wins; it starts against bots.'],
      f:[['Munición','Limitada: hay que cuidar cada tiro','Ammo','Limited: make every shot count'],['Aviones','Cada 2 o 3 minutos tiran cajas: munición y repuestos, o tripulantes','Planes','Every 2 or 3 minutes they drop crates: ammo and spare parts, or crew']]},
    {id:'il',tipo:'nacion',n:['Israel','Israel'],s:['Nación nueva','New nation'],fecha:['6 de enero','January 6'],etapa:3,sale:+new Date(2027,0,6),
      d:['Empezó con tanques de otros países y los fue transformando a su manera, hasta fabricar el suyo: el Merkava.','It started with tanks from other countries and reworked them its own way, until it built its own: the Merkava.'],
      f:[['Los que llegan','Sherman, M-50, M-51, Tiran-5Sh, Sho’t Kal, Magach 6A y 6B, y Merkava Mk.1','Tanks on the way','Sherman, M-50, M-51, Tiran-5Sh, Sho’t Kal, Magach 6A and 6B, and Merkava Mk.1'],['Cómo se abre','Investigando el M4A3E8 «Easy Eight» de Estados Unidos','How to open it','Research the American M4A3E8 “Easy Eight”']]},
    {id:'ua',tipo:'nacion',n:['Ucrania','Ukraine'],s:['Nación nueva','New nation'],fecha:['18 de enero','January 18'],etapa:0,
      d:['En Járkov se fabricaron el T-34 y el T-64. De esa misma fábrica salió después el T-84 Oplot.','The T-34 and the T-64 were built in Kharkiv. The T-84 Oplot later came from that same factory.'],
      f:[['Los que estamos estudiando','T-64, T-72, T-80 y T-84 Oplot','Tanks we are looking at','T-64, T-72, T-80 and T-84 Oplot']]},
    {id:'p4g',tipo:'tanque',modelo:'pz4f2',n:['Panzer IV Ausf. G','Panzer IV Ausf. G'],s:['Alemania · tanque medio · 1942','Germany · medium tank · 1942'],fecha:null,etapa:0,
      d:['El Panzer IV que va entre el F2 y el H. Se fabricó de mayo de 1942 a junio de 1943: salieron unos 1.687.','The Panzer IV that goes between the F2 and the H. Built from May 1942 to June 1943: about 1,687 were completed.'],
      f:[['Cañón','75 mm KwK 40 L/43; los últimos, el L/48 más largo','Gun','75 mm KwK 40 L/43; the last ones, the longer L/48'],['Frente del casco','50 mm, y muchos con una plancha de 30 mm encima','Hull front','50 mm, many with an extra 30 mm plate'],['Peso','23,5 toneladas','Weight','23.5 tonnes'],['BR','entre 4.0 y 4.3','BR','between 4.0 and 4.3']]}
  ];
  const ET={tanque:[['Planos','Blueprints'],['Casco','Hull'],['Rodaje','Running gear'],['Torreta y cañón','Turret and gun'],['Pintura y prueba','Paint and testing']],modo:[['Idea','Idea'],['Reglas','Rules'],['Mapas y cajas','Maps and crates'],['Pruebas','Testing'],['Lanzamiento','Launch']],nacion:[['Lista de tanques','Tank list'],['Modelos','Models'],['Árbol y BR','Tree and BR'],['Pruebas','Testing'],['Lanzamiento','Launch']]};
  const TX=[['Se dibujan los planos y se juntan los datos reales.','Drawing the plans and gathering the real data.'],['Se sueldan las chapas del casco.','Welding the hull plates.'],['Se montan las ruedas y las orugas.','Fitting the wheels and tracks.'],['La grúa baja la torreta con el cañón.','The crane lowers the turret with its gun.'],['Se pinta y sale a probar.','It gets painted and goes out for testing.']];
  const fe=F=>F.fecha?T2(...F.fecha):T2('Fecha a confirmar','Date to be confirmed'), L0=()=>FAB.filter(F=>F.tipo!=='tanque'||VEH[F.modelo]);

  // ---- cartel del hangar ----
  // va debajo de lo que haya arriba a la izquierda (el logo cambia de alto cuando termina de cargar)
  function lugar(){ const b=$('fabC'), H=b&&b.parentNode; if(!b) return; const y=[...document.querySelectorAll('.hgTop > *')].map(x=>x.getBoundingClientRect()).filter(r=>r.height&&r.left<b.offsetWidth+12).map(r=>r.bottom); if(y.length) b.style.top=Math.round(Math.max(...y)-H.getBoundingClientRect().top+8)+'px'; }
  let iC=0, tC=0;
  const barra=F=>`<span class="eb">${ET[F.tipo].map((_,i)=>`<i class="${i<F.etapa?'ok':i===F.etapa?'ya':''}"></i>`).join('')}</span>`;
  function pinta(){ const c=$('fabC'), L=L0(); if(!c||!L.length) return; const F=L[iC%L.length];
    c.innerHTML=`<div class="ti">${T2('En fábrica','In the works')}</div>${F.tipo==='tanque'?miniHTML(F.modelo):`<div class="av">${F.tipo==='nacion'?BAN[F.id]:AV}</div>`}<b>${T2(...F.n)}</b><small>${fe(F)}</small>${barra(F)}<small class="et">${T2('Ahora','Now')}: ${T2(...ET[F.tipo][F.etapa])}</small>`; if(F.tipo==='tanque') miniPedir([F.modelo]); }
  for(let i=FAB.length;i--;) if(FAB[i].sale&&Date.now()>=FAB[i].sale) FAB.splice(i,1);   // lo que ya salió deja el cartel solo
  const BAN={il:'<svg viewBox="0 0 110 80" aria-hidden="true"><path fill="#fff" d="M0 0h110v80H0z"/><path fill="#0038b8" d="M0 8h110v12H0zM0 60h110v12H0z"/><path fill="none" stroke="#0038b8" stroke-width="2.6" d="M55 26l12.1 21H42.900zM55 54L42.900 33h24.200z"/></svg>',ua:'<svg viewBox="0 0 120 80" aria-hidden="true"><path fill="#0057b7" d="M0 0h120v40H0z"/><path fill="#ffd700" d="M0 40h120v40H0z"/></svg>'};
  const AV='<svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 20h60l22-12h8l-10 14 22 4v5H74L52 46h-9l8-15H20L10 37H4l6-11z" fill="#cfd6c4"/><path d="M88 42a12 9 0 0 1 24 0z" fill="#e8c46a"/><path d="M89 42l9 11M111 42l-9 11" stroke="#e8c46a" stroke-width="1.3"/><rect x="95" y="53" width="10" height="8" fill="#9a7440"/></svg>';
  { const _h=renderHangar; renderHangar=function(){ const r=_h.apply(this,arguments); try{ const H=document.querySelector('#panel .hg'); if(H&&PROG&&!PROG.train&&L0().length&&!$('fabC')){ const b=document.createElement('button'); b.id='fabC'; b.setAttribute('data-notr',''); b.title=T2('Ver cómo se está fabricando','See how it is being built'); b.onclick=()=>{ const L=L0(); abrir(L[iC%L.length].id); }; H.insertBefore(b,$('hgModal')); pinta(); lugar(); } }catch(e){ console.warn('fábrica',e); } return r; }; }
  setInterval(()=>{ if(!hangarOn()||document.hidden||!$('fabC')||S) return; lugar(); if(++tC>=7&&L0().length>1){ tC=0; iC++; pinta(); } },1000);

  // ---- ventana ----
  let S=null;   // {F, e: etapa que se ve, t, todo, cv}
  function cerrar(){ if(!S) return; const s=S; S=null; try{ fin3D(s); }catch(e){ console.warn('fábrica',e); } const b=$('hgModal'); if(b&&b.querySelector('.fabM')) b.innerHTML=''; }
  function abrir(id,e){ const L=L0(), F=L.find(x=>x.id===id)||L[0], box=$('hgModal'); if(!F||!box) return; cerrar(); S={F,e:e==null?F.etapa:e,t:0,todo:false};
    box.innerHTML=`<div class="hgM fabM" data-notr><button class="fx" id="fabX" aria-label="${T2('Cerrar','Close')}"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M3 3l14 14M17 3L3 17" stroke="currentColor" stroke-width="3"/></svg></button>
      ${L.length>1?`<div class="tb">${L.map(x=>`<button class="hgB${x===F?' sel':''}" data-id="${x.id}">${T2(...x.n)}</button>`).join('')}</div>`:''}
      <div class="fg"><div class="fv"><canvas width="560" height="315"></canvas><div class="cap"></div></div>
      <div class="fi"><h2>${T2(...F.n)}</h2><p class="s">${T2(...F.s)}</p><div class="fe">${T2('Llega','Arrives')}: <b>${fe(F)}</b></div><p>${T2(...F.d)}</p>${F.f.map(x=>`<div class="fd"><span>${T2(x[0],x[2])}</span><b>${T2(x[1],x[3])}</b></div>`).join('')}</div></div>
      <div class="ets">${ET[F.tipo].map((x,i)=>`<button data-e="${i}" class="${i<F.etapa?'ok':i===F.etapa?'ya':''}"><i></i>${T2(...x)}${i===F.etapa?`<small>${T2('estamos acá','we are here')}</small>`:''}</button>`).join('')}</div>
      <div class="bt">${F.tipo==='tanque'?`<button class="go" id="fabT">${T2('Ver la fabricación completa','Watch the whole build')}</button>`:''}<button class="go alt" id="fabN">${T2('Lo que ya llegó','What already arrived')}</button></div></div>`;
    S.cv=box.querySelector('canvas'); S.cap=box.querySelector('.cap');
    $('fabX').onclick=cerrar; $('fabN').onclick=()=>{ cerrar(); if(window.showNov) showNov(); }; if($('fabT')) $('fabT').onclick=()=>{ S.todo=true; S.e=0; S.t=0; marca(); };
    box.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>abrir(b.dataset.id)); box.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{ S.todo=false; S.e=+b.dataset.e; S.t=0; marca(); });
    marca(); last=performance.now(); const s=S; if(F.tipo==='tanque') setTimeout(()=>{ if(S===s) try{ ini3D(s); }catch(e){ console.warn('fábrica',e); } },60); requestAnimationFrame(loop); }
  window.fabricaVer=abrir;
  function marca(){ document.querySelectorAll('.fabM [data-e]').forEach(b=>b.classList.toggle('ve',+b.dataset.e===S.e)); const F=S.F; S.cap.textContent=F.tipo==='tanque'?T2(...TX[S.e]):''; S.cap.style.display=S.cap.textContent?'':'none'; }
  document.addEventListener('keydown',e=>{ if(S&&e.key==='Escape'){ e.stopPropagation(); cerrar(); } },true);
  let last=0;
  function loop(){ const s=S; if(!s) return; if(!hangarOn()||!s.cv.isConnected){ cerrar(); return; } requestAnimationFrame(loop); const n=performance.now(), dt=Math.min(.1,(n-last)/1000); last=n; s.t+=dt;
    try{ if(s.F.tipo==='modo') dib2D(s,n/1000); else if(s.F.tipo==='nacion') dibBan(s,n/1000); else if(s.M) dib3D(s,n/1000); }catch(e){ console.warn('fábrica',e); cerrar(); } }

  // ---- fabricación en 3D ----
  const DUR=4.6, cl=u=>u<0?0:u>1?1:u, ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
  function ini3D(s){ if(!miniInit()) return; const t=introTank(s.F.modelo), sc=new THREE.Scene(), cam=new THREE.PerspectiveCamera(30,560/315,.1,200); t.turret.rotation.y=0; sc.add(t.root); t.root.updateMatrixWorld(true);
    const B=new THREE.Box3().setFromObject(t.root), tor=new Set(), rod=new Set(); t.turret.traverse(o=>tor.add(o)); const mk=o=>o&&o.traverse&&o.traverse(x=>rod.add(x));
    for(const w of t.wheels||[]) mk(w.w); for(const k in t.trk||{}){ const v=t.trk[k]; if(v&&v.isObject3D) mk(v); } for(const K of t._tl||[]){ mk(K.band); mk(K.im); }
    const ms=[]; t.root.traverse(o=>{ if(!o.isMesh&&!o.isSprite&&!o.isLine&&!o.isPoints) return; if(!o.visible||!o.isMesh){ o.visible=false; return; }
      let g=tor.has(o)?'t':rod.has(o)?'r':'c'; if(g==='c'){ const b=new THREE.Box3().setFromObject(o), h=B.max.y-B.min.y; if((o.userData&&o.userData.tl)||(b.max.y<B.min.y+h*.42&&(b.min.x>B.max.x*.45||b.max.x<B.min.x*.45))) g='r'; } ms.push({o,g,m:o.material}); });
    const pl=new THREE.Plane(new THREE.Vector3(0,-1,0),0), pz=new THREE.Plane(new THREE.Vector3(0,0,1),0), pn=new THREE.Plane(new THREE.Vector3(0,0,-1),0);
    const mat=(c,P)=>new THREE.MeshPhongMaterial({color:c,flatShading:true,shininess:12,side:THREE.DoubleSide,clippingPlanes:P||null});
    s.P={pl,pz,pn,pr:mat(0x74321f),prY:mat(0x74321f,[pl]),prZ:mat(0x74321f,[pz]),ac:mat(0x4a4e4c),acZ:mat(0x4a4e4c,[pz]),gh:new THREE.MeshBasicMaterial({color:0xcfe2f2,wireframe:true,transparent:true,opacity:.022,depthWrite:false}),bl:new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.16,depthWrite:false})};
    // galpón: piso, rieles, pórtico con gancho, luces
    const G=new THREE.Group(), w=Math.max(4.4,(B.max.x-B.min.x)*.5+2.6), add=(x,y,z,X,Y,Z,c)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(x,y,z),new THREE.MeshLambertMaterial({color:c})); o.position.set(X,Y,Z); G.add(o); return o; };
    add(40,.1,40,0,-.05,0,0x4d4f4c); for(const x of [-w,w]){ add(.3,6,.3,x,3,0,0xc9a43a); add(.9,.12,30,x,.02,0,0x35382f); } add(w*2+.6,.45,.45,0,6,0,0xc9a43a); add(40,9,.3,0,4.5,-11,0x3b4237); for(let i=-4;i<5;i++) add(.25,9,.35,i*4,4.5,-10.9,0x2c3129);
    const hk=add(.5,.35,.5,0,5.6,0,0x2b2d2a), cb=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1,6),new THREE.MeshLambertMaterial({color:0x181a18})); G.add(cb); sc.add(G);
    sc.add(new THREE.HemisphereLight(0xe6edf2,0x3a342a,.75)); const d=new THREE.DirectionalLight(0xfff0d8,.95); d.position.set(6,10,8); sc.add(d); const wl=new THREE.PointLight(0x9fd0ff,0,9); sc.add(wl);
    const N=70, pg=new THREE.BufferGeometry(); pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3)); const pt=new THREE.Points(pg,new THREE.PointsMaterial({color:0xffd27a,size:.07,transparent:true})); pt.frustumCulled=false; sc.add(pt);
    Object.assign(s,{M:ms,sc,cam,T:t,B,G,hk,cb,wl,pt,sp:Array.from({length:N},()=>({l:0,p:new THREE.Vector3(),v:new THREE.Vector3()})),ty:t.turret.position.y}); }
  function fin3D(s){ if(!s.M) return; for(const q of s.M) q.o.material=q.m; s.T.turret.position.y=s.ty; mini.r.localClippingEnabled=false; mini.r.autoClear=true; mini.r.setClearColor(0x000000,0); for(const k in s.P) if(s.P[k].dispose) s.P[k].dispose(); s.T.root.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); s.G.traverse(o=>{ if(o.geometry){ o.geometry.dispose(); o.material.dispose(); } }); s.pt.geometry.dispose(); s.pt.material.dispose(); s.M=null; }
  function dib3D(s,n){ const {P,B,T}=s, r=mini.r; let u=s.t/DUR; if(u>1.25){ s.t=0; u=0; if(s.todo){ if(s.e<4) s.e++; else s.todo=false; marca(); } } u=ease(cl(u)); const e=s.e, h=B.max.y-B.min.y, lz=B.max.z-B.min.z;
    P.pl.constant=B.min.y+(e>1?h*2:h*1.05*u); P.pz.constant=-(B.max.z+.3-(lz+.6)*u); P.pn.constant=-P.pz.constant;
    const sube=e===3?(1-u)*2.3:0; T.turret.position.y=s.ty+sube;
    { const g=.8+Math.sin(n*.22)*.55; s.cam.position.set(Math.sin(g)*lz*1.8,h*1.1+1,Math.cos(g)*lz*1.8); } s.cam.lookAt(0,B.min.y+h*.5+(e===3?.5:0),0);
    const ve=(f,m)=>{ for(const q of s.M){ const x=f(q); q.o.visible=!!x; if(x) q.o.material=m||x; } };
    r.localClippingEnabled=true; r.autoClear=false; r.setClearColor(e===0?0x1e4f86:0x23271f,1); r.clear(); s.G.visible=e>0; s.pt.visible=false; s.wl.intensity=0;
    if(e===0){ const k=Math.floor(u*s.M.length); ve(q=>s.M.indexOf(q)<=k,P.bl); r.render(s.sc,s.cam); }
    else { // lo que falta, en líneas suaves; arriba, lo que ya está
      if(e===3){ const y=B.max.y+sube; s.hk.position.y=y+.35; s.hk.visible=s.cb.visible=u<.97; s.cb.scale.y=Math.max(.1,5.8-y-.35); s.cb.position.set(0,(5.8+y+.35)/2,0); } else { s.hk.visible=s.cb.visible=true; s.hk.position.y=5.3; s.cb.scale.y=.5; s.cb.position.set(0,5.6,0); }
      const chispa=e<4&&u<.98&&u>.01; if(chispa){ const w=s.w=s.w&&s.w.n>0?s.w:{n:8+Math.random()*14,p:new THREE.Vector3((Math.random()-.5)*(B.max.x-B.min.x)*.9,e===1?P.pl.constant:B.min.y+h*.25,e===2?-P.pz.constant:(Math.random()-.5)*lz*.8)}; w.n--; if(e===1) w.p.y=P.pl.constant; if(e===2) w.p.z=-P.pz.constant; if(e<3) s.wl.position.copy(w.p).add(new THREE.Vector3(0,.3,0)); s.wl.intensity=e<3?1.5+Math.random()*3:0; if(e<3) for(let i=0;i<3;i++){ const q=s.sp.find(q=>q.l<=0); if(q){ q.l=.5+Math.random()*.4; q.p.copy(w.p); q.v.set((Math.random()-.5)*3,1+Math.random()*2,(Math.random()-.5)*3); } } }
      const A=s.pt.geometry.attributes.position; s.sp.forEach((q,i)=>{ q.l-=.03; q.v.y-=.25; q.p.addScaledVector(q.v,.03); if(q.l>0&&q.p.y>0) A.setXYZ(i,q.p.x,q.p.y,q.p.z); else A.setXYZ(i,0,-9,0); }); A.needsUpdate=true; s.pt.visible=e<3;
      ve(q=>q.g==='c'?(e===1?P.prY:e===4?q.m:P.pr):q.g==='r'?(e===2?P.acZ:e>2?(e===4?q.m:P.ac):0):e===3?P.pr:e===4?q.m:0); 
      if(e===4&&u<.995){ // la pintura avanza de adelante hacia atrás: primero lo pintado recortado, después el resto en antióxido
        const ya=new Set(); for(const q of s.M) for(const m of [].concat(q.m)) ya.add(m); const g=[...ya].map(m=>[m,m.clippingPlanes]); g.forEach(([m])=>m.clippingPlanes=[P.pz]); r.render(s.sc,s.cam); g.forEach(([m,c])=>m.clippingPlanes=c);
        s.G.visible=false; P.pr.clippingPlanes=[P.pn]; P.ac.clippingPlanes=[P.pn]; ve(q=>q.g==='r'?P.ac:P.pr); r.render(s.sc,s.cam); P.pr.clippingPlanes=P.ac.clippingPlanes=null; }
      else { r.render(s.sc,s.cam); if(e<3||e===3){ s.G.visible=false; s.pt.visible=false; T.turret.position.y=s.ty; ve(q=>e===1||(e===2&&q.g!=='c')||(e===3&&q.g==='t'),P.gh); r.render(s.sc,s.cam); } } }
    s.cv.getContext('2d').drawImage(r.domElement,0,0,560,315); r.autoClear=true; r.localClippingEnabled=false; r.setClearColor(0x000000,0); }

  // ---- nación nueva: la bandera flameando en su mástil ----
  function dibBan(s,n){ const x=s.cv.getContext('2d'), W=560, H=315; if(!s.im){ s.im=new Image(); s.im.src='data:image/svg+xml,'+encodeURIComponent(BAN[s.F.id].replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="660" height="440" preserveAspectRatio="none" ')); }
    const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,'#6f93ab'); g.addColorStop(1,'#cfd8d4'); x.fillStyle=g; x.fillRect(0,0,W,H); x.fillStyle='#4a5138'; x.beginPath(); x.moveTo(0,290); x.quadraticCurveTo(200,262,560,286); x.lineTo(560,315); x.lineTo(0,315); x.fill(); x.fillStyle='#3a3d36'; x.fillRect(122,22,8,262); x.beginPath(); x.arc(126,20,7,0,7); x.fill();
    if(!s.im.complete||!s.im.naturalWidth) return; const fw=300, fh=196, iw=s.im.naturalWidth, ih=s.im.naturalHeight; for(let i=0;i<fw;i+=2){ const u=i/fw, f=u*7-n*4.2, y=Math.sin(f)*13*u; x.drawImage(s.im,u*iw,0,2/fw*iw,ih,130+i,34+y,2.6,fh); const l=Math.cos(f)*u; x.fillStyle=l>0?`rgba(255,255,255,${l*.16})`:`rgba(0,0,0,${-l*.26})`; x.fillRect(130+i,34+y,2,fh); } }

  // ---- el modo nuevo: un mapa visto de arriba, tanques de todos los colores y el avión que tira la caja ----
  function dib2D(s,n){ const x=s.cv.getContext('2d'), W=560, H=315; x.fillStyle='#3d4a32'; x.fillRect(0,0,W,H); x.strokeStyle='rgba(255,255,255,.07)'; x.lineWidth=1; x.beginPath(); for(let i=0;i<W;i+=35){ x.moveTo(i,0); x.lineTo(i,H); } for(let i=0;i<H;i+=35){ x.moveTo(0,i); x.lineTo(W,i); } x.stroke();
    x.strokeStyle='#8d8062'; x.lineWidth=11; x.beginPath(); x.moveTo(0,210); x.bezierCurveTo(170,120,330,290,560,120); x.stroke(); x.fillStyle='#59664a'; for(const [a,b,c] of [[90,80,34],[420,240,44],[300,60,26]]){ x.beginPath(); x.ellipse(a,b,c*1.4,c,0,0,7); x.fill(); } x.fillStyle='#77705f'; for(const [a,b] of [[190,90],[215,112],[350,190],[372,170],[120,240]]) x.fillRect(a,b,16,12);
    const C=['#e9534a','#6fb7e8','#ffd24a','#8fd16a','#c78be8','#ff9a4a','#f2f2f2'], X=280+Math.sin(Math.floor(n/9)*2.3)*130, Y=150+Math.cos(Math.floor(n/9)*1.7)*60, c=n%9;
    const Q=C.map((col,i)=>{ const f=n*.16+i*.9, px=280+Math.cos(f*(1+i*.07))*(110+i*19), py=158+Math.sin(f*1.3+i)*(50+i*11); return {col,px,py,a:Math.atan2(Math.cos(f*1.3+i)*(50+i*11)*1.3,-Math.sin(f*(1+i*.07))*(110+i*19))}; });
    Q.forEach((q,i)=>{ const o=Q[(i+1+Math.floor(n/2.3))%Q.length], b=Math.atan2(o.py-q.py,o.px-q.px), tt=(n*.9+i*.37)%2; x.save(); x.translate(q.px,q.py); x.rotate(q.a); x.fillStyle='#14160f'; x.fillRect(-11,-8,22,16); x.fillStyle=q.col; x.fillRect(-9,-5.5,18,11); x.restore(); x.save(); x.translate(q.px,q.py); x.rotate(b); x.fillStyle='#14160f'; x.fillRect(0,-1.5,15,3); x.beginPath(); x.arc(0,0,4,0,7); x.fill(); if(tt<.1){ x.fillStyle='#ffe6a0'; x.beginPath(); x.arc(18,0,6,0,7); x.fill(); } else if(tt<.35){ x.fillStyle='#ffe6a0'; x.fillRect(15+(tt-.1)*330,-1,12,2); } x.restore(); });
    if(c<8){ x.strokeStyle=`rgba(255,210,74,${.5+.3*Math.sin(n*6)})`; x.lineWidth=2.5; x.setLineDash([7,5]); x.beginPath(); x.arc(X,Y,27,0,7); x.stroke(); x.setLineDash([]); }
    if(c>1.9){ const k=cl((c-1.9)/3), z=1+(1-k)*1.4; x.fillStyle='rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(X+(1-k)*26,Y+(1-k)*30,10*z,6*z,0,0,7); x.fill(); x.fillStyle='#9a7440'; x.fillRect(X-7*z,Y-5*z,14*z,10*z); x.fillStyle='#e8d9a0'; x.fillRect(X-7*z,Y-1,14*z,2); if(k<1){ x.fillStyle='rgba(240,235,215,.85)'; x.beginPath(); x.arc(X,Y-13*z,13*z,Math.PI,0); x.fill(); } }
    if(c<4){ const px=-60+c/4*(W+120), py=Y+(px-X)*-.12; x.save(); x.translate(px,py); x.rotate(-.12); x.scale(1.25,1.25); for(const [o,f] of [[14,'rgba(0,0,0,.28)'],[0,'#cfd6c4']]){ x.fillStyle=f; x.save(); x.translate(-o,o*1.5); x.fillRect(-26,-4,50,8); x.fillRect(-4,-36,11,72); x.fillRect(-26,-13,7,26); x.restore(); } x.restore(); } }

  const st=document.createElement('style'); st.textContent=`
    #fabC{position:absolute;left:12px;top:70px;z-index:2;width:176px;padding:0 0 8px;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;color:#f0ead6;font:600 14px/1.2 'Saira Condensed',TWIco,system-ui,sans-serif;text-align:center;background:linear-gradient(180deg,rgba(56,60,42,.95),rgba(35,38,27,.95));border:1px solid #7d8261;border-radius:3px;box-shadow:0 3px 10px rgba(0,0,0,.45);overflow:hidden}
    #fabC:hover{border-color:#ffd24a} #fabC .ti{align-self:stretch;padding:4px 0;color:#1b1c14;font:800 15px 'Saira Condensed',TWIco,sans-serif;text-transform:uppercase;letter-spacing:.06em;background:repeating-linear-gradient(-45deg,#ffd24a 0 14px,#f0bf2e 14px 28px)}
    #fabC img.vmini,#fabC .av{width:132px;height:74px;object-fit:contain} #fabC .av svg{width:100%;height:100%} #fabC b{font-size:16px;color:#f4eed8;padding:0 6px} #fabC small{font-size:13px;color:#ffd98a} #fabC .et{color:#cfc9ae}
    .eb{display:flex;gap:3px;margin:3px 0 1px} .eb i{width:22px;height:6px;border:1px solid #a9a680;box-sizing:border-box} .eb i.ok{background:#8fd16a;border-color:#8fd16a} .eb i.ya{background:#ffd24a;border-color:#ffd24a;animation:fabY 1.1s ease-in-out infinite alternate} @keyframes fabY{to{opacity:.4}}
    #hgModal .fabM{width:min(940px,95vw);max-height:94vh;overflow:auto;box-sizing:border-box;text-align:left} .fabM .fx{position:absolute;right:8px;top:8px;width:34px;height:34px;background:none;border:0;color:#f0ead6;cursor:pointer;z-index:2} .fabM .tb{display:flex;gap:6px;margin:0 40px 10px 0;flex-wrap:wrap}
    .fabM .fg{display:flex;gap:16px} #hgModal .fabM .tb .sel{border-color:#ffd24a;color:#ffd24a} .fabM .fv{flex:1.45;min-width:0;position:relative;align-self:flex-start} .fabM canvas{display:block;width:100%;border:1px solid #14160f;border-radius:3px;background:#23271f} .fabM .cap{position:absolute;left:0;right:0;bottom:0;padding:6px 10px;background:rgba(10,11,8,.62);font-size:15px;color:#fff;text-align:center}
    .fabM .fi{flex:1;min-width:0;font-size:15px} .fabM h2{margin:0 0 2px;padding-right:30px} .fabM .fi p{margin:6px 0;font-size:15px;line-height:1.35} .fabM .fe{padding:5px 9px;background:rgba(255,210,74,.14);border-left:3px solid #ffd24a;margin:8px 0} .fabM .fd{padding:4px 0;border-top:1px solid rgba(255,255,255,.12)} .fabM .fd span{display:block;font-size:13px;opacity:.75} .fabM .fd b{font-weight:600}
    .fabM .ets{display:flex;gap:5px;margin:12px 0 4px} .fabM .ets button{flex:1;min-width:0;padding:7px 4px 6px;background:rgba(0,0,0,.25);border:1px solid #5f644a;border-radius:3px;color:#d9d3b4;font:700 14px/1.15 'Saira Condensed',TWIco,sans-serif;cursor:pointer} .fabM .ets i{display:block;height:5px;background:#1a1c13;margin:0 4px 5px} .fabM .ets .ok i{background:#8fd16a} .fabM .ets .ya i{background:#ffd24a} .fabM .ets small{display:block;color:#ffd24a;font-weight:600} .fabM .ets .ve{border-color:#f4eed8;color:#fff;background:rgba(255,255,255,.08)}
    .fabM .bt{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px} .fabM .bt .go{font-size:17px;padding:9px 18px;margin:0}
    body.llega #fabC,body.taller #fabC{display:none}
    @media (max-height:600px){#fabC{top:52px;width:128px} #fabC img.vmini,#fabC .av{width:96px;height:46px} #fabC b{font-size:13.5px} #fabC .et{display:none} #fabC .ti{font-size:12.5px;padding:2px 0}}
    @media (max-height:480px){#fabC{width:112px;padding-bottom:4px} #fabC img.vmini,#fabC .av{display:none} #hgModal .fabM{padding:10px 12px} .fabM .fv{flex:1} .fabM h2{font-size:20px} .fabM .fi{font-size:13px} .fabM .ets button{font-size:12px;padding:4px 2px} .fabM .bt .go{font-size:14px;padding:6px 12px}}`; document.head.appendChild(st);
})();
