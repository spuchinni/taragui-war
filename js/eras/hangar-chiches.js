/* ---------- Chiches del hangar (28/12/2026, pedido de Sebastián: "habrá que mejorar el hangar del inicio y sus chiches") ----------
   Todo por código, fuera del lugar del tanque (radio 9) y del paso del camión y de la salida (z ±12 en las puntas):
   · Banco de trabajo con morsa, piezas y tablero de herramientas; carro de herramientas con cajones; taladro de pie; pizarrón con el plan del día.
   · Junto a la grúa: carro de soldadura con los dos tubos y manguera; caballetes con dos cañones de repuesto; rollo de oruga y ruedas apiladas.
   · Motor V12 en su soporte, compresor, zorra hidráulica con cajones, tacho con trapos, escalera de tijera.
   · Dos ventiladores grandes que giran en la pared, reloj con la hora real, rayos de luz que entran por los lucernarios, manchas de aceite y huellas de oruga.
   Se funde en pocas mallas (`fundir`); solo se mueven los ventiladores y las agujas. */
(()=>{
  if(typeof THREE==='undefined'||typeof baseScene!=='function'||!window.HANGAR) return;
  const L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})), PI=Math.PI;
  const M={red:L(0xa52a20),dk:L(0x26282a),st:L(0x949a9e),wood:L(0x8a6a44),wood2:L(0x6e5232),ol:L(0x4f5634),yel:L(0xd8a71e),bl:L(0x2f5a7a),br:L(0xb08a3c),rub:L(0x1c1d1f),gry:L(0x6b7074),wh:L(0xe6e2d6),pap:L(0xefe9d6),bot:L(0x3f6b4a),bot2:L(0x7a2f28)};
  const add=(g,geo,m,x,y,z,rx,ry,rz)=>{ const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.rotation.set(rx||0,ry||0,rz||0); o.castShadow=o.receiveShadow=true; g.add(o); return o; };
  const B=(g,w,h,d,x,y,z,m,rx,ry,rz)=>add(g,new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz), C=(g,a,b,h,x,y,z,m,rx,ry,rz,n)=>add(g,new THREE.CylinderGeometry(a,b,h,n||12),m,x,y,z,rx,ry,rz);
  const tubo=(g,P,r,m)=>add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p))),24,r,6),m,0,0,0);
  const cv=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); return new THREE.CanvasTexture(c); };
  const gr=(R,x,z,ry)=>{ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry||0; R.add(g); return g; };

  function banco(R,x,z,ry){ const g=gr(R,x,z,ry); B(g,3.2,.09,.85,0,.92,0,M.wood); for(const sx of [-1,1]) for(const sz of [-1,1]) B(g,.1,.88,.1,sx*1.48,.44,sz*.34,M.wood2); B(g,3,.05,.7,0,.28,0,M.wood2); B(g,.9,.42,.6,-.95,.66,0,M.bl); for(let i=0;i<3;i++) B(g,.3,.03,.03,-.95,.55+i*.13,.32,M.st);
    // morsa
    B(g,.22,.1,.3,1.15,1.01,.2,M.dk); B(g,.24,.16,.08,1.15,1.12,.12,M.gry); B(g,.24,.16,.08,1.15,1.12,.34,M.gry); C(g,.018,.018,.34,1.15,1.08,.5,M.st,PI/2); C(g,.01,.01,.24,1.15,1.08,.64,M.st,0,0,PI/2);
    // piezas: engranaje, pistones, lata, planos
    C(g,.17,.17,.06,.25,1.0,.05,M.st,0,0,0,20); C(g,.05,.05,.1,.25,1.04,.05,M.dk); for(let i=0;i<12;i++){ const a=i/12*PI*2; B(g,.04,.06,.04,.25+Math.cos(a)*.185,1,.05+Math.sin(a)*.185,M.st,0,-a); } for(let i=0;i<3;i++) C(g,.055,.055,.12,-.1-i*.15,1.03,-.15,M.gry);
    B(g,.62,.008,.42,-.75,.972,.12,M.pap,0,.15); C(g,.06,.06,.15,.72,1.04,-.2,M.red); C(g,.02,.02,.3,-.35,.985,.28,M.wood,0,.4,PI/2); B(g,.1,.05,.05,-.21,.99,.34,M.dk,0,.4);
    // tablero con las herramientas colgadas
    B(g,3.2,1.25,.05,0,1.75,-.45,L(0x5a6a5c)); B(g,3.3,.05,.09,0,2.4,-.44,M.wood2); const H=(px,py,f)=>f(px,py);
    for(let i=0;i<7;i++){ const h=.24+i*.05; B(g,.035,h,.015,-1.4+i*.15,2.2-h/2,-.415,M.st); add(g,new THREE.TorusGeometry(.03,.011,5,10,PI*1.5),M.st,-1.4+i*.15,2.2-h-.02,-.415); }
    for(let i=0;i<3;i++){ C(g,.015,.015,.4,-.15+i*.18,1.98,-.41,M.wood); B(g,.15,.06,.06,-.15+i*.18,2.16,-.41,M.dk); } add(g,new THREE.TorusGeometry(.17,.014,6,24),M.st,.62,2.0,-.41); B(g,.34,.02,.02,1.05,2.12,-.41,M.wood,0,0,.3); B(g,.42,.12,.008,1.05,1.98,-.41,M.st,0,0,.1);
    for(let i=0;i<5;i++) C(g,.014,.014,.22,-1.3+i*.12,1.5,-.41,i%2?M.red:M.yel); for(let i=0;i<4;i++) C(g,.06,.06,.1,.35+i*.24,1.42,-.4,i%2?M.br:M.gry,PI/2);
    C(g,.012,.012,.6,.95,1.2,-.36,M.dk); C(g,.07,.13,.14,.95,1.55,-.24,M.red,.9); }
  function carro(R,x,z,ry){ const g=gr(R,x,z,ry); B(g,.95,.8,.5,0,.56,0,M.red); for(let i=0;i<5;i++){ B(g,.88,.012,.02,0,.28+i*.15,.255,M.dk); B(g,.4,.025,.03,0,.23+i*.15,.265,M.st); } B(g,.98,.05,.54,0,.98,0,M.dk); for(const sx of [-1,1]) for(const sz of [-1,1]) C(g,.07,.07,.05,sx*.38,.07,sz*.18,M.rub,0,0,PI/2);
    C(g,.018,.018,.5,.58,.88,0,M.st,PI/2); C(g,.05,.05,.16,-.3,1.09,.05,M.bot); B(g,.3,.05,.14,.1,1.03,0,M.st,0,.4); C(g,.012,.012,.35,.2,1.02,.15,M.st,0,.3,PI/2); }
  function taladro(R,x,z,ry){ const g=gr(R,x,z,ry); B(g,.5,.1,.7,0,.05,0,M.dk); C(g,.06,.06,1.7,0,.95,-.18,M.st); B(g,.36,.05,.36,0,.95,.1,M.gry); B(g,.26,.42,.62,0,1.75,.02,M.bot); C(g,.05,.03,.3,0,1.42,.16,M.st); C(g,.012,.008,.2,0,1.2,.16,M.st); for(let i=0;i<3;i++) C(g,.01,.01,.3,.18,1.7,.12,M.st,i*2.09); C(g,.1,.1,.22,0,2.05,-.2,M.dk); }
  function soldar(R,x,z,ry){ const g=gr(R,x,z,ry); B(g,.75,.05,.45,0,.16,0,M.dk); for(const s of [-1,1]){ C(g,.15,.15,.06,s*.42,.16,.1,M.rub,0,0,PI/2,16); C(g,.02,.02,1.2,s*.33,.75,-.2,M.dk,-.12); } C(g,.02,.02,.68,0,1.33,-.27,M.dk,0,0,PI/2);
    for(const [sx,m,h] of [[-.18,M.bl,1.25],[.18,M.bot2,1.05]]){ C(g,.13,.13,h,sx,.2+h/2,0,m,0,0,0,16); add(g,new THREE.SphereGeometry(.13,14,8,0,PI*2,0,PI/2),m,sx,.2+h,0); C(g,.03,.03,.14,sx,.38+h,0,M.br); C(g,.05,.05,.03,sx+.06,.42+h,.06,M.wh,PI/2); C(g,.05,.05,.03,sx-.05,.42+h,.06,M.wh,PI/2); } add(g,new THREE.TorusGeometry(.28,.02,6,20,PI*1.1),M.dk,0,.9,.06);
    tubo(g,[[-.18,1.5,.1],[-.5,1.1,.35],[-.35,.35,.6],[.2,.05,.9],[.9,.03,1.1],[1.6,.03,.8]],.014,M.red); tubo(g,[[.18,1.3,.1],[.55,1,.4],[.4,.3,.65],[.5,.04,1],[1.1,.03,1.25],[1.6,.03,.9]],.014,M.bl); }
  function canones(R,x,z,ry){ const g=gr(R,x,z,ry); for(const sx of [-1.5,1.4]){ B(g,.12,.12,1.5,sx,.78,0,M.wood); for(const s of [-1,1]) for(const q of [-1,1]) B(g,.09,.86,.09,sx+q*.2,.4,s*.55,M.wood2,0,0,q*.42); }
    for(const [zz,r,m,l] of [[-.35,.085,M.ol,4.6],[.3,.065,M.gry,4]]){ C(g,r*.8,r,l,.2,.86+r,zz,m,0,0,PI/2,16); C(g,r*1.35,r*1.35,.5,.2+l/2-.3-l+.55,.86+r,zz,m,0,0,PI/2,16); B(g,.34,r*3.2,r*3.2,.2-l/2-.12,.86+r,zz,M.st); C(g,r*1.45,r*1.45,.32,.2+l/2+.1,.86+r,zz,m,0,0,PI/2,16); C(g,r*.55,r*.55,.02,.2+l/2+.27,.86+r,zz,M.dk,0,0,PI/2,12); } }
  function orugas(R,x,z,ry){ const g=gr(R,x,z,ry); let a=0, r=.16; for(let i=0;i<46;i++){ B(g,.5,.05,.15,0,.62+Math.sin(a)*r,Math.cos(a)*r,i%2?M.dk:M.gry,-a-PI/2); a+=.17/r; r+=.0092; }                                                 // rollo de oruga
    for(let i=0;i<9;i++) B(g,.5,.05,.15,0,.03,.6+i*.17,i%2?M.dk:M.gry);
    for(const [px,pz,n] of [[1.15,-.1,3],[2.05,.15,2]]) for(let i=0;i<n;i++){ C(g,.4,.4,.2,px,.11+i*.22,pz,M.rub,0,0,0,24); C(g,.31,.31,.21,px,.112+i*.22,pz,M.ol,0,0,0,24); C(g,.1,.1,.24,px,.12+i*.22,pz,M.st); } }
  function compresor(R,x,z,ry){ const g=gr(R,x,z,ry); C(g,.26,.26,1.15,0,.5,0,M.bl,0,0,PI/2,18); for(const s of [-1,1]){ add(g,new THREE.SphereGeometry(.26,14,10),M.bl,s*.57,.5,0); C(g,.14,.14,.06,s*.4,.14,.24,M.rub,PI/2); } B(g,.36,.3,.3,-.2,.9,0,M.dk); C(g,.09,.09,.24,-.2,1.13,0,M.gry); C(g,.17,.17,.05,.18,.95,.14,M.dk,PI/2,0,0,18); C(g,.12,.12,.36,.25,.92,-.02,M.gry,PI/2); C(g,.05,.05,.03,.5,.8,.12,M.wh,PI/2);
    tubo(g,[[.6,.6,.1],[.9,.3,.3],[1.1,.03,.7],[.7,.03,1.2],[1.4,.03,1.5],[2.1,.03,1.1]],.017,M.yel); }
  function zorra(R,x,z,ry){ const g=gr(R,x,z,ry); for(const s of [-1,1]) B(g,.16,.07,1.25,s*.2,.1,.2,M.yel); B(g,.6,.24,.2,0,.2,-.5,M.yel); C(g,.025,.025,1.15,0,.75,-.72,M.dk,-.35); add(g,new THREE.TorusGeometry(.12,.02,6,16),M.dk,0,1.32,-.92,-.35); for(let i=0;i<3;i++) B(g,.9,.03,.12,0,.16,-.15+i*.45,M.wood);
    for(const [px,py,pz] of [[-.24,.34,0],[.24,.34,0],[-.24,.34,.55],[.24,.34,.55],[0,.67,.25]]){ B(g,.42,.3,.48,px,py,pz,M.ol); B(g,.44,.03,.5,px,py+.12,pz,M.dk); } }
  function escalera(R,x,z,ry){ const g=gr(R,x,z,ry); for(const s of [-1,1]) for(const q of [-1,1]) B(g,.06,2.1,.05,s*.24,1.03,q*.38,M.yel,-q*.33); for(let i=0;i<6;i++) B(g,.46,.03,.09,0,.3+i*.31,.62-i*.105,M.st); B(g,.5,.05,.2,0,2.03,0,M.dk); }
  function pizarron(R,x,z,ry){ const g=gr(R,x,z,ry), t=cv(512,320,(c,w,h)=>{ c.fillStyle='#24372e'; c.fillRect(0,0,w,h); c.strokeStyle='rgba(255,255,255,.06)'; for(let i=0;i<40;i++){ c.beginPath(); c.moveTo(Math.random()*w,Math.random()*h); c.lineTo(Math.random()*w,Math.random()*h); c.stroke(); }
        c.fillStyle='#eef0e6'; c.font='bold 34px "Comic Sans MS",cursive'; c.fillText('TALLER · HOY',28,48); c.font='24px TWIco,"Comic Sans MS",cursive'; ['1. Montar torre (grúa)','2. Motor: cambiar bujías','3. Tensar orugas','4. Cargar munición'].forEach((q,i)=>{ c.fillText((i<2?' ':'– ')+q,30,96+i*36); });
        c.strokeStyle='#ffe28a'; c.lineWidth=3; c.strokeRect(330,214,130,40); c.strokeRect(360,190,64,24); c.beginPath(); c.moveTo(424,202); c.lineTo(490,202); c.stroke(); for(let i=0;i<5;i++){ c.beginPath(); c.arc(343+i*26,264,11,0,7); c.stroke(); } });
    B(g,2.3,1.5,.06,0,1.75,0,M.wood2); const p=add(g,new THREE.PlaneGeometry(2.15,1.34),L(0xffffff,{map:t}),0,1.75,.035); p.castShadow=false; for(const s of [-1,1]) B(g,.07,2.5,.07,s*1.05,1.25,-.06,M.wood2,s*0); B(g,2.1,.05,.14,0,.98,.07,M.wood2); B(g,.12,.04,.05,.5,1.02,.08,M.wh); }
  function motorV(R,x,z,ry){ const g=gr(R,x,z,ry); for(const s of [-1,1]){ B(g,.09,.09,1.9,s*.42,.1,0,M.yel); for(const q of [-1,1]) B(g,.08,.75,.08,s*.42,.46,q*.7,M.yel); } for(const q of [-1,1]) B(g,.92,.08,.09,0,.1,q*.9,M.yel);
    B(g,.6,.5,1.55,0,.95,0,M.gry); for(const s of [-1,1]){ B(g,.3,.36,1.45,s*.32,1.3,0,L(0x55605a),0,0,-s*.6); B(g,.26,.09,1.47,s*.45,1.48,0,M.st,0,0,-s*.6); for(let i=0;i<6;i++) C(g,.04,.04,.22,s*.58,1.16,-.6+i*.24,L(0x6a4630),0,0,PI/2,8); C(g,.07,.07,1.5,s*.7,1.16,0,L(0x6a4630),PI/2); } for(const q of [-.4,.4]) C(g,.18,.18,.17,0,1.66,q,M.st,0,0,0,16); C(g,.29,.29,.08,0,.95,-.84,M.st,PI/2,0,0,22); C(g,.16,.16,.07,0,.88,.84,M.dk,PI/2); C(g,.09,.09,.07,.2,1.14,.84,M.dk,PI/2);
    B(g,.7,.05,.9,.05,.03,.1,L(0x1e1a14)); }
  let fans=[], hr=null, mn=null, ray=null;
  function ventilador(R,x,y,z){ const g=new THREE.Group(); g.position.set(x,y,z); g.userData.noMerge=1; R.add(g); const fij=new THREE.Group(); g.add(fij); add(fij,new THREE.TorusGeometry(1.05,.09,8,32),M.dk,0,0,0); B(fij,2.3,2.3,.05,0,0,-.18,M.gry); C(fij,.98,.98,.06,0,0,-.14,M.rub,PI/2,0,0,28); for(let i=0;i<4;i++) B(fij,2.05,.025,.025,0,0,.16,M.st,0,0,i*PI/4); fundir(fij);
    const h=new THREE.Group(); g.add(h); C(h,.16,.16,.2,0,0,0,M.st,PI/2); for(let i=0;i<5;i++){ const a=i/5*PI*2; B(h,.26,.8,.025,Math.cos(a+PI/2)*.52,Math.sin(a+PI/2)*.52,0,M.st,0,.55,a).rotation.order='ZYX'; } fundir(h); fans.push(h); }
  function reloj(R,x,y,z){ const g=new THREE.Group(); g.position.set(x,y,z); g.userData.noMerge=1; R.add(g); C(g,.62,.62,.1,0,0,0,M.dk,PI/2,0,0,32); const t=cv(256,256,(c)=>{ c.fillStyle='#f3efe2'; c.fillRect(0,0,256,256); c.translate(128,128); c.fillStyle='#1c1c1c'; c.font='bold 34px Arial'; c.textAlign='center'; c.textBaseline='middle'; for(let i=1;i<=12;i++){ const a=i/12*PI*2-PI/2; c.fillText(i,Math.cos(a)*96,Math.sin(a)*96); } for(let i=0;i<60;i++){ const a=i/60*PI*2; c.fillRect(Math.cos(a)*119-1.5,Math.sin(a)*119-1.5,3,3); } });
    add(g,new THREE.CircleGeometry(.56,32),L(0xffffff,{map:t}),0,0,.055); const ag=(w,l)=>{ const q=new THREE.Group(); q.position.z=.07; B(q,w,l,.012,0,l/2-.05,0,M.dk); g.add(q); return q; }; hr=ag(.05,.32); mn=ag(.032,.47); }
  function luces(R){ const t=cv(64,256,(c,w,h)=>{ const g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,'rgba(255,244,214,.75)'); g.addColorStop(.6,'rgba(255,244,214,.22)'); g.addColorStop(1,'rgba(255,244,214,0)'); c.fillStyle=g; c.fillRect(0,0,w,h); const s=c.createLinearGradient(0,0,w,0); s.addColorStop(0,'rgba(0,0,0,1)'); s.addColorStop(.3,'rgba(0,0,0,0)'); s.addColorStop(.7,'rgba(0,0,0,0)'); s.addColorStop(1,'rgba(0,0,0,1)'); c.globalCompositeOperation='destination-out'; c.fillStyle=s; c.fillRect(0,0,w,h); });
    const m=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}), g=new THREE.Group(); g.userData.noMerge=1; ray=m;
    for(let x=-54;x<=54;x+=12) for(const ry of [0,PI/2]){ const q=new THREE.Mesh(new THREE.PlaneGeometry(6.4,17),m); q.position.set(x+1.6,9,-17); q.rotation.set(0,ry,.16,'YXZ'); q.renderOrder=5; g.add(q); } R.add(g); if(window.fundir){ g.userData.noMerge=0; fundir(g); } }
  function manchas(R){ const t=cv(128,128,(c)=>{ for(let i=0;i<26;i++){ const x=64+(Math.random()-.5)*60, y=64+(Math.random()-.5)*60, r=6+Math.random()*22, g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba(38,32,22,.085)'); g.addColorStop(1,'rgba(24,20,14,0)'); c.fillStyle=g; c.fillRect(0,0,128,128); } }), m=new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
    const G=[], p=(w,h,x,z,r)=>{ const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); q.rotation.set(-PI/2,0,r); q.position.set(x,.02,z); q.receiveShadow=true; G.push(q); }; for(const [w,x,z] of [[3.4,.5,-1.6],[2.2,-1.6,1.6],[2.6,4.6,-3.4],[3,-22,-8],[3.6,37,9.5],[2.4,-12,8],[2.6,16,6],[3,-37,8],[2,8,-13],[2.4,26,-9]]) p(w,w*.8,x,z,Math.random()*6);
    const h=cv(64,256,(c)=>{ c.clearRect(0,0,64,256); for(let y=0;y<256;y+=16){ c.fillStyle=`rgba(40,36,30,${.16+Math.random()*.14})`; c.fillRect(4,y,56,9); } }); h.wrapT=THREE.RepeatWrapping; h.repeat.set(1,12); const mh=new THREE.MeshLambertMaterial({map:h,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
    for(const z of [-1.25,1.25]){ const q=new THREE.Mesh(new THREE.PlaneGeometry(.5,52),mh); q.rotation.set(-PI/2,0,PI/2); q.position.set(-33,.018,z); q.receiveShadow=true; G.push(q); } const g=new THREE.Group(); G.forEach(q=>g.add(q)); R.add(g); }
  function armar(sc){ const R=new THREE.Group(); R.name='chiches'; sc.add(R); fans=[];
    banco(R,4,-15.2,0); taladro(R,7.2,-15.3,0); carro(R,1.4,-13.6,.5); pizarron(R,-1.5,-16,.12); motorV(R,9.6,-13.4,.5);
    soldar(R,-24.3,-6.7,.4); canones(R,-29.5,-4.4,.12); orugas(R,-14.2,-14.6,-.35); escalera(R,-26.6,-13.2,.9);
    compresor(R,29.4,13.8,.5); zorra(R,12.6,13.6,2.3); carro(R,33.6,4.6,-.6);
    luces(R); manchas(R); for(const x of [-12,12]) ventilador(R,x,11.15,-35.75); reloj(R,0,10.6,-35.6);
    if(window.fundir) fundir(R); return R; }
  { const _bs=baseScene; baseScene=function(){ const sc=_bs.apply(this,arguments); try{ armar(sc); }catch(e){ console.warn('hangar: chiches',e); } return sc; }; }
  { const _r=hgRender; hgRender=function(dt){ for(const h of fans) h.rotation.z-=Math.min(dt||0,.1)*2.4; if(hr){ const d=new Date(), m=d.getMinutes()+d.getSeconds()/60; mn.rotation.z=-m/60*PI*2; hr.rotation.z=-((d.getHours()%12)+m/60)/12*PI*2; } return _r.apply(this,arguments); }; }
  window.HANGAR.chiches=armar;
})();
