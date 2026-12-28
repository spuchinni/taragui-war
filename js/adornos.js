/* Calcomanías y accesorios del tanque (28/12/2026, Sebastián: "son muy dibujados, hacemos más realistas"). Va antes de diario.js, que los pone en el tanque.
     ADN.tex(k)       textura de la calcomanía: pintada a mano sobre el acero (yaguareté, naipe, calavera, rayo, estrella, Sol de Mayo, dados, trébol) y gastada
     ADN.foto(k)      foto para las tarjetas: la calcomanía sobre un pedazo de blindaje, o el accesorio en 3D
     ADN.saco/tronco/rama/bidon/eslabones   geometrías en metros, cada una con su material (ADN.M)
   Medidas reales: saco terrero lleno ~45×25×13 cm, bidón de 20 l (Wehrmacht-Einheitskanister) 47×34,5×16,5 cm; los eslabones son los de la oruga del propio tanque. */
(()=>{
  if(typeof THREE==='undefined') return;
  const rng=s=>()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  const cv=(w,h=w)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return [c,c.getContext('2d')]; };
  const CTX=(c,rep)=>{ const t=new THREE.CanvasTexture(c); if(typeof renderer!=='undefined') t.encoding=renderer.outputEncoding; t.anisotropy=4; if(rep) t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; };

  // ================= calcomanías (lienzo de 512, dibujadas en -1..1) =================
  const N=512, INK='#1b1a18', CRE='#ddd6c0';
  const el=(x,cx,cy,rx,ry,r=0)=>{ x.beginPath(); x.ellipse(cx,cy,rx,ry,r,0,7); };
  const poly=(x,P,cl=true)=>{ x.beginPath(); P.forEach((p,i)=>p.length===2?(i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])):p.length===4?x.quadraticCurveTo(...p):x.bezierCurveTo(...p)); if(cl) x.closePath(); };
  const both=(x,f)=>{ for(const s of [1,-1]){ x.save(); x.scale(s,1); f(s); x.restore(); } };
  const DIB={
    // cabeza de yaguareté rugiendo, a pincel: ocre, crema y negro
    yaguarete(x){ const R=rng(7);
      const head=()=>poly(x,[[0,-.74],[.3,-.76,.48,-.62],[.74,-.4,.76,-.08],[.8,.12,.68,.3],[.6,.52,.44,.66],[.3,.92,0,.94],[-.3,.92,-.44,.66],[-.6,.52,-.68,.3],[-.8,.12,-.76,-.08],[-.74,-.4,-.48,-.62],[-.3,-.76,0,-.74]]);
      both(x,()=>{ x.fillStyle=INK; el(x,.6,-.66,.25,.23,.5); x.fill(); x.fillStyle='#b9772f'; el(x,.585,-.63,.19,.17,.5); x.fill(); x.fillStyle='#e4d3ac'; el(x,.565,-.595,.115,.11,.5); x.fill(); });
      head(); x.lineWidth=.075; x.strokeStyle=INK; x.stroke(); const g=x.createRadialGradient(0,-.15,.1,0,.05,.95); g.addColorStop(0,'#d8983f'); g.addColorStop(.6,'#c07d30'); g.addColorStop(1,'#8a5320'); x.fillStyle=g; x.fill();
      x.save(); head(); x.clip();
      both(x,()=>{ x.fillStyle='#e6d8b4'; el(x,.62,.33,.2,.3,.35); x.fill(); x.fillStyle='rgba(230,216,180,.85)'; el(x,.33,-.33,.2,.075,-.28); x.fill();       // mejilla y ceja claras
        // rosetas: anillos cortados con centro más oscuro, más chicas hacia la frente
        for(const [a,b,r] of [[.68,-.22,.085],[.7,.0,.09],[.6,.17,.075],[.72,.22,.07],[.55,-.42,.07],[.4,-.53,.06],[.62,.42,.055],[.52,.55,.05]]){ x.fillStyle='#8f5a24'; el(x,a,b,r*.6,r*.5); x.fill(); x.fillStyle=INK; const n=5, a0=R()*6; for(let i=0;i<n;i++){ const q=a0+i*6.283/n; el(x,a+Math.cos(q)*r*.8,b+Math.sin(q)*r*.68,r*(.3+R()*.16),r*.24,q+1.57); x.fill(); } }
        x.fillStyle=INK; for(const [a,b,w,h,q] of [[.06,-.62,.028,.06,.1],[.17,-.58,.03,.055,.3],[.28,-.62,.03,.05,.5],[.07,-.48,.026,.055,.05],[.19,-.45,.028,.05,.35],[.3,-.47,.03,.042,.6],[.09,-.35,.022,.045,.1],[.44,.02,.028,.04,.4],[.5,-.1,.03,.04,.5],[.43,.12,.022,.035,.3]]){ el(x,a,b,w,h,q); x.fill(); } });
      x.restore();
      // tabique de la nariz
      poly(x,[[-.13,-.3],[-.1,0,-.17,.14],[0,.2,.17,.14],[.1,0,.13,-.3],[0,-.36,-.13,-.3]]); x.fillStyle='#dda04a'; x.fill();
      both(x,()=>{ x.strokeStyle='rgba(70,38,14,.8)'; x.lineWidth=.022; poly(x,[[.13,-.28],[.1,0,.17,.12]],false); x.stroke();
        // ojo: párpado negro que baja hacia la nariz, iris amarillo y brillo
        poly(x,[[.1,-.02],[.16,-.2,.33,-.24],[.46,-.25,.55,-.33],[.52,-.14,.4,-.08],[.24,-.04,.1,-.02]]); x.fillStyle=INK; x.fill();
        poly(x,[[.19,-.09],[.26,-.19,.42,-.21],[.38,-.09,.19,-.09]]); x.fillStyle='#e2c02c'; x.fill(); x.fillStyle=INK; el(x,.315,-.145,.034,.045); x.fill(); x.fillStyle='#fff'; el(x,.3,-.162,.011,.011); x.fill(); });
      // boca abierta con colmillos
      poly(x,[[-.4,.4],[0,.28,.4,.4],[.4,.66,.24,.8],[0,.9,-.24,.8],[-.4,.66,-.4,.4]]); x.fillStyle='#2a0d0b'; x.fill(); x.lineWidth=.03; x.strokeStyle=INK; x.stroke();
      poly(x,[[-.19,.78],[-.17,.56,0,.6],[.17,.56,.19,.78],[0,.88,-.19,.78]]); x.fillStyle='#a8463c'; x.fill(); x.strokeStyle='#6a211c'; x.lineWidth=.014; poly(x,[[0,.62],[0,.82]],false); x.stroke();
      // hocico
      both(x,()=>{ const g=x.createRadialGradient(.17,.26,.02,.2,.32,.26); g.addColorStop(0,'#f1e7cc'); g.addColorStop(1,'#cbb68a'); poly(x,[[0,.18],[.2,.08,.36,.2],[.47,.32,.38,.45],[.24,.54,.08,.45],[0,.42,0,.36]]); x.fillStyle=g; x.fill(); x.lineWidth=.022; x.strokeStyle=INK; x.stroke();
        x.fillStyle=INK; for(const [a,b] of [[.17,.27],[.25,.25],[.33,.27],[.16,.34],[.24,.33],[.33,.35],[.21,.4],[.29,.42]]){ el(x,a,b,.013,.013); x.fill(); }
        x.strokeStyle='rgba(240,234,216,.9)'; x.lineWidth=.011; for(const [a,b,c,d,e,f] of [[.3,.27,.6,.2,.86,.26],[.32,.33,.62,.32,.88,.42],[.3,.39,.56,.44,.8,.6]]){ x.beginPath(); x.moveTo(a,b); x.quadraticCurveTo(c,d,e,f); x.stroke(); }
        x.fillStyle='#efe6cd'; poly(x,[[.17,.47],[.29,.45],[.27,.6,.235,.69],[.18,.6,.17,.47]]); x.fill(); x.lineWidth=.012; x.strokeStyle=INK; x.stroke(); poly(x,[[.13,.81],[.23,.79],[.2,.7,.19,.63],[.14,.7,.13,.81]]); x.fill(); x.stroke();
        for(const a of [.03,.075,.12]){ poly(x,[[a-.02,.44],[a+.02,.44],[a,.49]]); x.fill(); } });
      poly(x,[[-.17,.12],[0,.06,.17,.12],[.14,.24,0,.29],[-.14,.24,-.17,.12]]); x.fillStyle='#7a3f34'; x.fill(); x.lineWidth=.022; x.strokeStyle=INK; x.stroke(); both(x,()=>{ x.fillStyle=INK; el(x,.075,.185,.04,.022,-.5); x.fill(); }); x.strokeStyle=INK; x.lineWidth=.02; poly(x,[[0,.28],[0,.42]],false); x.stroke(); },
    // naipe de la muerte: as de espadas, como los que pintaban y llevaban en Vietnam
    as(x){ x.save(); x.rotate(-.12); const rr=(a,b,w,h,r)=>{ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); };
      rr(-.62,-.9,1.24,1.8,.12); x.fillStyle=INK; x.fill(); rr(-.585,-.865,1.17,1.73,.095); x.fillStyle=CRE; x.fill();
      const pica=(cx,cy,s,f)=>{ x.save(); x.translate(cx,cy); x.scale(s,f?-s:s); x.fillStyle=INK; poly(x,[[0,-1],[.16,-.55,.62,-.28,.8,.06],[.95,.42,.62,.72,.12,.5],[.14,.78,.24,.92,.4,1],[-.4,1],[-.24,.92,-.14,.78,-.12,.5],[-.62,.72,-.95,.42,-.8,.06],[-.62,-.28,-.16,-.55,0,-1]]); x.fill(); x.restore(); };
      pica(0,0,.46); x.save(); x.scale(.17,.17); x.translate(0,.35); DIB._cal(x,CRE,INK); x.restore();
      for(const f of [0,1]){ x.save(); if(f) x.rotate(Math.PI); x.fillStyle=INK; x.font='900 .3px Georgia,"Times New Roman",serif'; x.textAlign='center'; x.textBaseline='alphabetic'; x.save(); x.translate(-.43,-.58); x.scale(1/100,1/100); x.font='900 30px Georgia,"Times New Roman",serif'; x.fillText('A',0,0); x.restore(); pica(-.43,-.44,.085); x.restore(); } x.restore(); },
    // cráneo de frente (se usa solo y adentro del as)
    _cal(x,c,k){ const sk=()=>poly(x,[[0,-.98],[.44,-.98,.72,-.72,.74,-.34],[.76,-.12,.66,.02,.6,.14],[.62,.3,.5,.36,.4,.38],[.38,.46,.38,.56,.34,.62],[.18,.68,-.18,.68,-.34,.62],[-.38,.56,-.38,.46,-.4,.38],[-.5,.36,-.62,.3,-.6,.14],[-.66,.02,-.76,-.12,-.74,-.34],[-.72,-.72,-.44,-.98,0,-.98]]);
      sk(); x.fillStyle=c; x.fill(); x.fillStyle=k; both(x,()=>{ poly(x,[[.12,-.02],[.1,-.26,.24,-.36,.38,-.34],[.56,-.32,.58,-.12,.5,.04],[.42,.16,.18,.14,.12,-.02]]); x.fill(); }); poly(x,[[0,.06],[.1,.18,.13,.28],[.05,.33,0,.24],[-.05,.33,-.13,.28],[-.1,.18,0,.06]]); x.fill();
      for(let i=-3;i<=3;i++) x.fillRect(i*.092-.012,.42,.024,.24); x.fillRect(-.34,.5,.68,.022); },
    calavera(x){ // tibias cruzadas y cráneo con mandíbula, blanco sobre sombra negra
      const hueso=(w,col)=>{ x.strokeStyle=x.fillStyle=col; x.lineCap='round'; for(const s of [1,-1]){ x.save(); x.translate(0,.42); x.rotate(s*.5); x.lineWidth=.13+w; x.beginPath(); x.moveTo(-.74,0); x.lineTo(.74,0); x.stroke(); for(const e of [-1,1]) for(const q of [-1,1]){ el(x,e*.8,q*.085,.105+w/2,.092+w/2,e*q*.4); x.fill(); } x.restore(); } };
      hueso(.08,INK); hueso(0,'#cfc8b3');
      x.save(); x.translate(0,-.1); x.scale(.82,.82);
      const mand=()=>poly(x,[[-.46,.34],[-.44,.7,-.3,.92],[0,1.04,.3,.92],[.44,.7,.46,.34],[0,.5,-.46,.34]]); mand(); x.lineWidth=.1; x.strokeStyle=INK; x.stroke(); x.fillStyle='#c4bca4'; x.fill();
      x.beginPath(); el(x,0,-.3,.78,.72); x.lineWidth=.1; x.stroke(); DIB._cal(x,CRE,INK);
      x.fillStyle=INK; x.fillRect(-.3,.665,.6,.05); for(let i=-3;i<=3;i++) x.fillRect(i*.088-.01,.7,.02,.15);
      const g=x.createRadialGradient(-.2,-.62,.1,0,-.3,.95); g.addColorStop(0,'rgba(255,252,240,.35)'); g.addColorStop(.55,'rgba(120,108,80,0)'); g.addColorStop(1,'rgba(70,58,38,.6)'); x.globalCompositeOperation='source-atop'; x.fillStyle=g; x.fillRect(-1.4,-1.4,2.8,3); x.globalCompositeOperation='source-over';
      x.strokeStyle='rgba(60,48,30,.75)'; x.lineWidth=.014; poly(x,[[.16,-.94],[.1,-.82],[.2,-.74],[.14,-.62],[.22,-.54]],false); x.stroke(); both(x,()=>{ poly(x,[[.42,.2],[.52,.16,.58,.1]],false); x.stroke(); }); x.restore(); },
    // rayo rojo sobre disco amarillo, como un parche de división
    rayo(x){ x.scale(.86,.86); el(x,0,0,.92,.92); x.fillStyle=INK; x.fill(); el(x,0,0,.87,.87); x.fillStyle='#cfa327'; x.fill(); el(x,0,0,.76,.76); x.lineWidth=.03; x.strokeStyle=INK; x.stroke();
      poly(x,[[.24,-.98],[-.5,.1],[-.08,.08],[-.3,.98],[.52,-.2],[.08,-.16]]); x.lineJoin='miter'; x.lineWidth=.12; x.strokeStyle=INK; x.stroke(); x.fillStyle='#a8261c'; x.fill(); poly(x,[[.18,-.8],[-.38,.03],[-.3,.03],[.13,-.62]]); x.fillStyle='rgba(235,130,95,.55)'; x.fill(); },
    // estrella dorada de esténcil: con los puentes del molde
    estrella(x){ const st=(r,q)=>{ x.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, k=i%2?r*q:r; x[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k); } x.closePath(); };
      x.strokeStyle='#c99a24'; x.lineWidth=.085; for(let i=0;i<5;i++){ const a=-Math.PI/2+i*Math.PI*.4; x.beginPath(); x.arc(0,0,.9,a+.09,a+Math.PI*.4-.09); x.stroke(); }
      st(.8,.382); const g=x.createLinearGradient(-.4,-.8,.4,.8); g.addColorStop(0,'#e0b43a'); g.addColorStop(1,'#b98a1e'); x.fillStyle=g; x.fill(); },
    // Sol de Mayo de la bandera: 32 rayos, uno recto y uno ondulado, con cara
    sol(x){ const C='#d29a22', K='#7a4c12'; x.lineJoin='round';
      for(let i=0;i<32;i++){ x.save(); x.rotate(i*Math.PI/16); x.fillStyle=C; x.strokeStyle=K; x.lineWidth=.012; if(i%2===0) poly(x,[[-.052,-.4],[0,-.95],[.052,-.4]]); else poly(x,[[-.05,-.4],[-.085,-.55,-.02,-.64],[.03,-.74,-.012,-.92],[.075,-.76,.03,-.62],[-.01,-.54,.05,-.4]]); x.fill(); x.stroke(); x.restore(); }
      el(x,0,0,.43,.43); const g=x.createRadialGradient(-.12,-.14,.03,0,0,.45); g.addColorStop(0,'#eabf4e'); g.addColorStop(1,'#bd8218'); x.fillStyle=g; x.fill(); x.lineWidth=.026; x.strokeStyle=K; x.stroke(); el(x,0,0,.385,.385); x.lineWidth=.01; x.stroke();
      both(x,()=>{ x.strokeStyle=K; x.lineWidth=.02; poly(x,[[.02,.07],[.06,-.05,.05,-.1],[.12,-.2,.26,-.15]],false); x.stroke(); x.fillStyle='#efe0b4'; poly(x,[[.08,-.055],[.155,-.12,.235,-.055],[.155,-.015,.08,-.055]]); x.fill(); x.lineWidth=.013; x.stroke(); x.fillStyle=K; el(x,.158,-.06,.028,.03); x.fill(); x.fillStyle='rgba(168,84,26,.4)'; el(x,.2,.08,.07,.05); x.fill(); });
      x.strokeStyle=K; x.lineWidth=.016; poly(x,[[-.05,.09],[0,.13,.05,.09]],false); x.stroke(); poly(x,[[-.11,.2],[0,.17,.11,.2],[0,.27,-.11,.2]]); x.fillStyle='#96431c'; x.fill(); x.stroke(); poly(x,[[-.06,.3],[0,.325,.06,.3]],false); x.stroke(); },
    dados(x){ // dos dados tirados, en perspectiva
      const dado=(cx,cy,s,r,F)=>{ x.save(); x.translate(cx,cy); x.rotate(r); x.scale(s,s); const A=[0,-1],B=[.87,-.5],C=[.87,.5],D=[0,1],E=[-.87,.5],G=[-.87,-.5],O=[0,0]; x.lineJoin='round'; poly(x,[A,B,C,D,E,G]); x.lineWidth=.2; x.strokeStyle=INK; x.stroke();
        const cara=(P,Q,S,col,n)=>{ poly(x,[P,Q,[Q[0]+S[0]-P[0],Q[1]+S[1]-P[1]],S]); x.fillStyle=col; x.fill(); x.lineWidth=.035; x.strokeStyle='#3a352b'; x.stroke(); x.save(); x.transform(Q[0]-P[0],Q[1]-P[1],S[0]-P[0],S[1]-P[1],P[0],P[1]); x.fillStyle=INK; const L={1:[[.5,.5]],2:[[.25,.25],[.75,.75]],3:[[.24,.24],[.5,.5],[.76,.76]],4:[[.26,.26],[.74,.26],[.26,.74],[.74,.74]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.28,.22],[.28,.5],[.28,.78],[.72,.22],[.72,.5],[.72,.78]]}[n]; for(const p of L){ el(x,p[0],p[1],.095,.095); x.fill(); } x.restore(); };
        cara(G,A,O,'#e6dfca',F[0]); cara(G,O,E,'#c3bba3',F[1]); cara(O,B,D,'#9d957e',F[2]); x.restore(); };
      dado(.36,-.34,.52,.22,[5,4,1]); dado(-.36,.36,.55,-.2,[6,2,3]); },
    trebol(x){ // trébol de cuatro hojas verde con filete claro
      const hoja=()=>poly(x,[[0,-.03],[-.1,-.26,-.5,-.34,-.46,-.66],[-.43,-.92,-.1,-.94,0,-.7],[.1,-.94,.43,-.92,.46,-.66],[.5,-.34,.1,-.26,0,-.03]]);
      const tallo=()=>poly(x,[[.03,.03],[.12,.5,.34,.9]],false); x.save(); x.translate(0,-.04); x.scale(.98,.98); x.lineCap='round'; x.lineJoin='round';
      x.strokeStyle=CRE; x.lineWidth=.2; tallo(); x.stroke(); for(let i=0;i<4;i++){ x.save(); x.rotate(i*Math.PI/2+Math.PI/4); hoja(); x.lineWidth=.12; x.stroke(); x.restore(); }
      x.strokeStyle='#2c5a2c'; x.lineWidth=.085; tallo(); x.stroke();
      for(let i=0;i<4;i++){ x.save(); x.rotate(i*Math.PI/2+Math.PI/4); hoja(); const g=x.createRadialGradient(0,-.55,.05,0,-.4,.6); g.addColorStop(0,'#4f8a42'); g.addColorStop(1,'#24502a'); x.fillStyle=g; x.fill(); x.strokeStyle='rgba(20,44,22,.8)'; x.lineWidth=.02; x.stroke(); x.strokeStyle='rgba(190,214,160,.55)'; x.lineWidth=.016; poly(x,[[0,-.1],[0,-.66]],false); x.stroke(); for(const s of [-1,1]) for(const q of [.3,.45]){ poly(x,[[0,-q],[s*.12,-q-.1,s*.24,-q-.24]],false); x.stroke(); } x.restore(); } x.restore(); }
  };
  // gastado: trazos de pincel, polvo, saltaduras y rayones que dejan ver la pintura del tanque
  function gastar(x,seed){ const R=rng(seed); x.setTransform(1,0,0,1,0,0); x.globalCompositeOperation='source-atop';
    for(let i=0;i<260;i++){ x.strokeStyle=R()<.5?'rgba(255,248,225,.05)':'rgba(40,30,16,.07)'; x.lineWidth=1+R()*3; const a=R()*N, b=R()*N, l=30+R()*90; x.beginPath(); x.moveTo(a,b); x.lineTo(a+l,b+(R()-.5)*10); x.stroke(); }
    for(let i=0;i<22;i++){ const a=R()*N, b=R()*N, r=30+R()*90, g=x.createRadialGradient(a,b,0,a,b,r), k=R()<.6?'120,98,62':'50,42,30'; g.addColorStop(0,`rgba(${k},.2)`); g.addColorStop(1,`rgba(${k},0)`); x.fillStyle=g; x.fillRect(a-r,b-r,2*r,2*r); }
    for(let i=0;i<16;i++){ const a=R()*N, b=R()*N*.6, l=60+R()*180, g=x.createLinearGradient(0,b,0,b+l); g.addColorStop(0,'rgba(70,50,28,.22)'); g.addColorStop(1,'rgba(70,50,28,0)'); x.fillStyle=g; x.fillRect(a,b,2+R()*5,l); }
    x.globalCompositeOperation='destination-out'; x.fillStyle='#000';
    for(let i=0;i<34;i++){ const a=R()*N, b=R()*N, n=3+(R()*9|0), s=2+R()*R()*9; for(let j=0;j<n;j++){ x.globalAlpha=.75+R()*.25; x.beginPath(); const q=a+(R()-.5)*s*4, w=b+(R()-.5)*s*3, k=s*(.3+R()*.7); for(let m=0;m<6;m++){ const e=m*1.047+R()*.6, h=k*(.5+R()*.7); x[m?'lineTo':'moveTo'](q+Math.cos(e)*h,w+Math.sin(e)*h); } x.fill(); } }
    x.lineCap='round'; for(let i=0;i<20;i++){ x.globalAlpha=.35+R()*.5; x.lineWidth=.7+R()*1.8; const a=R()*N, b=R()*N, e=R()<.7?(R()-.5)*.5:R()*3; const l=20+R()*90; x.beginPath(); x.moveTo(a,b); x.lineTo(a+Math.cos(e)*l,b+Math.sin(e)*l); x.stroke(); }
    const im=x.getImageData(0,0,N,N), D=im.data; for(let i=3;i<D.length;i+=4) if(D[i]){ const r=R(); if(r<.035) D[i]*=.25; else D[i]*=.94; } x.putImageData(im,0,0); x.globalAlpha=1; x.globalCompositeOperation='source-over'; }
  const CC={}, TX={};
  function lienzo(k){ if(CC[k]) return CC[k]; const [c,x]=cv(N); x.translate(N/2,N/2); x.scale(N*.485,N*.485); (DIB[k]||DIB.estrella)(x); gastar(x,k.length*977+k.charCodeAt(0)); return CC[k]=c; }
  const tex=k=>TX[k]||(TX[k]=CTX(lienzo(k)));

  // ================= materiales de los accesorios =================
  let MM=null; const M=()=>{ if(MM) return MM; const R=rng(19); let c,x;
    const S=(o,b)=>{ const m=new THREE.MeshStandardMaterial({roughness:.95,metalness:0,...o}); if(b){ m.bumpMap=b; m.bumpScale=o.bumpScale||.004; } return m; };
    // arpillera: trama de hilos gruesos con nudos y manchas de tierra
    [c,x]=cv(256); x.fillStyle='#8d7c58'; x.fillRect(0,0,256,256); for(let i=0;i<64;i++) for(let j=0;j<64;j++){ const v=(i+j)%2, k=.78+R()*.4; x.fillStyle=`rgb(${(v?168:128)*k|0},${(v?148:110)*k|0},${(v?106:76)*k|0})`; x.fillRect(i*4,j*4,v?4:3,v?3:4); }
    for(let i=0;i<40;i++){ x.fillStyle=`rgba(190,170,126,${.2+R()*.3})`; if(R()<.5) x.fillRect(0,R()*256,256,1.5); else x.fillRect(R()*256,0,1.5,256); } const bs=CTX(c,1); const [c2,x2]=cv(256); x2.drawImage(c,0,0);
    for(let i=0;i<14;i++){ const a=R()*256,b=R()*256,r=20+R()*50,g=x2.createRadialGradient(a,b,0,a,b,r); g.addColorStop(0,'rgba(74,56,34,.35)'); g.addColorStop(1,'rgba(74,56,34,0)'); x2.fillStyle=g; x2.fillRect(0,0,256,256); }
    const saco=S({map:CTX(c2,1),vertexColors:true},bs); saco.bumpScale=.006;
    // corteza: grietas largas y placas
    [c,x]=cv(256); x.fillStyle='#4d3d2c'; x.fillRect(0,0,256,256); for(let i=0;i<420;i++){ const a=R()*256,b=R()*256,w=4+R()*11,h=16+R()*46,k=R(); x.fillStyle=k<.45?'#6a5742':k<.8?'#574633':'#7d6b55'; for(const o of [-256,0,256]){ x.beginPath(); x.moveTo(a,b+o); x.quadraticCurveTo(a+w,b+o+h*.3,a+w*.7,b+o+h); x.quadraticCurveTo(a-w*.3,b+o+h*.8,a,b+o); x.fill(); } }
    for(let i=0;i<150;i++){ x.strokeStyle=`rgba(22,15,9,${.5+R()*.4})`; x.lineWidth=1+R()*2.6; let a=R()*256,b=R()*256; x.beginPath(); x.moveTo(a,b); for(let j=0;j<4;j++){ a+=(R()-.5)*9; b+=9+R()*13; x.lineTo(a,b); } x.stroke(); } for(let i=0;i<16;i++){ x.fillStyle='rgba(112,120,82,.3)'; el(x,R()*256,R()*256,5+R()*14,4+R()*9); x.fill(); }
    const bk=CTX(c,1), corteza=S({map:bk},bk); corteza.bumpScale=.02;
    // corte del tronco: anillos y rajaduras
    [c,x]=cv(128); x.fillStyle='#a5804f'; x.fillRect(0,0,128,128); for(let r=62;r>2;r-=2.2+R()*2.4){ x.strokeStyle=R()<.4?'rgba(92,60,30,.75)':'rgba(140,102,58,.7)'; x.lineWidth=.8+R()*1.3; el(x,64+(R()-.5)*2,64+(R()-.5)*2,r,r*.96,R()); x.stroke(); } x.strokeStyle='rgba(50,32,16,.8)'; for(let i=0;i<6;i++){ const a=R()*6.3; x.lineWidth=.6+R(); x.beginPath(); x.moveTo(64,64); x.lineTo(64+Math.cos(a)*(20+R()*34),64+Math.sin(a)*(20+R()*34)); x.stroke(); } x.lineWidth=7; x.strokeStyle='#3f3122'; el(x,64,64,61,61); x.stroke();
    const corte=S({map:CTX(c)});
    // ramo de hojas: tallo que se abre, hojas con nervadura en varios verdes y alguna seca
    [c,x]=cv(256); x.clearRect(0,0,256,256); x.lineCap='round'; const hoja=(a,b,q,l,w,col)=>{ x.save(); x.translate(a,b); x.rotate(q); x.fillStyle=col; x.beginPath(); x.moveTo(0,0); x.bezierCurveTo(l*.25,-w,l*.7,-w*.9,l,0); x.bezierCurveTo(l*.7,w*.9,l*.25,w,0,0); x.fill(); x.strokeStyle='rgba(205,210,150,.4)'; x.lineWidth=1.1; x.beginPath(); x.moveTo(2,0); x.lineTo(l*.92,0); x.stroke(); x.fillStyle='rgba(12,20,6,.24)'; x.beginPath(); x.moveTo(0,0); x.bezierCurveTo(l*.7,w*.9,l*.25,w,0,0); x.bezierCurveTo(l*.25,w,l*.7,w*.9,l,0); x.fill(); x.restore(); };
    const V=['#4c5a2a','#5b6a31','#3e4c25','#68733a','#55612c','#73703a','#7a6234']; const ramita=(a,b,q,n,l)=>{ for(let i=0;i<n;i++){ x.strokeStyle='#4a3a26'; x.lineWidth=Math.max(1.4,5*(1-i/n)); const a2=a+Math.cos(q)*l, b2=b+Math.sin(q)*l; x.beginPath(); x.moveTo(a,b); x.lineTo(a2,b2); x.stroke(); a=a2; b=b2; q+=(R()-.5)*.25; for(const s of [-1,1]) if(i>0||n<6) hoja(a,b,q+s*(.6+R()*.5),24+R()*18,7+R()*5,V[R()*V.length|0]); } hoja(a,b,q,32,9,V[R()*4|0]); };
    ramita(128,254,-1.57,10,21); for(const [b,q] of [[205,-2.35],[196,-.8],[150,-2.5],[142,-.62],[100,-2.2],[92,-.9]]) ramita(128,b,q,5,17);
    const hojas=S({map:CTX(c),alphaTest:.42,side:THREE.DoubleSide,roughness:.85,vertexColors:true}); hojas.onBeforeCompile=q=>{ q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 geometryNormal=normal;'); };   // la hoja se ilumina igual de los dos lados
    // chapa pintada: óxido en los bordes, rayones y chorreaduras de nafta
    const pint=(base,claro)=>{ const [c,x]=cv(256); x.fillStyle=base; x.fillRect(0,0,256,256); for(let i=0;i<1500;i++){ x.fillStyle=R()<.5?'rgba(0,0,0,.05)':'rgba(255,250,220,.045)'; const s=2+R()*9; x.fillRect(R()*256,R()*256,s,s); } for(let i=0;i<70;i++){ const a=R()*256,b=R()*256; x.fillStyle=R()<.5?'rgba(96,52,26,.75)':claro; for(let j=0;j<5;j++) x.fillRect(a+R()*8,b+R()*8,1+R()*3,1+R()*2); } x.strokeStyle=claro; for(let i=0;i<22;i++){ x.globalAlpha=.3+R()*.4; x.lineWidth=.6+R(); const a=R()*256,b=R()*256; x.beginPath(); x.moveTo(a,b); x.lineTo(a+(R()-.5)*70,b+(R()-.5)*36); x.stroke(); } x.globalAlpha=1; for(let i=0;i<12;i++){ const a=R()*256,g=x.createLinearGradient(0,0,0,170); g.addColorStop(0,'rgba(30,24,16,.4)'); g.addColorStop(1,'rgba(30,24,16,0)'); x.fillStyle=g; x.fillRect(a,0,2+R()*6,170); } return S({map:CTX(c,1),roughness:.62,metalness:.15}); };
    const lata=pint('#4d5138','rgba(150,146,124,.8)'), lata2=pint('#5c573c','rgba(160,152,126,.8)'), fierro=pint('#38352f','rgba(140,132,120,.7)'), oruga=pint('#5a4a3a','rgba(158,148,134,.8)'); oruga.roughness=.55; oruga.metalness=.3;
    const soga=S({color:0x8c7a58}), cable=S({color:0x3b3936,roughness:.5,metalness:.5});
    return MM={saco,corteza,corte,hojas,lata,lata2,fierro,oruga,soga,cable}; };

  // ================= geometrías =================
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  function rejilla(nu,nv,f,col){ const P=[],U=[],C=[],I=[]; for(let i=0;i<=nu;i++) for(let j=0;j<=nv;j++){ const q=f(i/nu,j/nv); P.push(q[0],q[1],q[2]); U.push(q[3],q[4]); if(col) C.push(q[5],q[5],q[5]); }
    for(let i=0;i<nu;i++) for(let j=0;j<nv;j++){ const a=i*(nv+1)+j,b=a+nv+1; I.push(a,a+1,b,b,a+1,b+1); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); if(col) g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setIndex(I); g.computeVertexNormals();
    // costura del tubo: la primera y la última fila comparten normal
    const n=g.attributes.normal; for(let i=0;i<=nu;i++){ const a=i*(nv+1),b=a+nv,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1; n.setXYZ(a,x/l,y/l,z/l); n.setXYZ(b,x/l,y/l,z/l); } return g; }
  // saco terrero: panza chata, extremos cosidos con la oreja aplastada y bultos de tierra (apoya en y=0)
  const _sg=[]; function sacoG(i){ i=i%5; if(_sg[i]) return _sg[i]; const R=rng(31+i*7), L=.225, H=.07, D=.122, p=[R()*6,R()*6,R()*6,R()*6];
    return _sg[i]=rejilla(18,16,(u,v)=>{ const t=u*2-1, e=Math.pow(Math.max(0,1-Math.pow(Math.abs(t),5)),.55), a=-v*6.2832, ca=Math.cos(a), sa=Math.sin(a), pw=(q,k)=>Math.sign(q)*Math.pow(Math.abs(q),k);
      const b=1+.05*Math.sin(t*5+p[0]+ca*2)+.04*Math.sin(t*9+p[1])*sa+.03*Math.sin(a*3+p[2]+t*4); const pl=.0025*Math.sin(a*11+p[3])*Math.pow(Math.abs(t),3); // frunces hacia la costura
      let y=pw(sa,.72)*(H*e*b+.006)+pl, z=pw(ca,.8)*(D*(.8+.2*e)*b)+pl; y=Math.max(y,-H*.72)+H*.72+(Math.abs(t)>.93?-.012:0); return [t*(L+.012)+(R()-.5)*.002,y,z,t*1.7,v*2,.72+.28*Math.min(1,y/.1)-.12*Math.pow(Math.abs(t),8)]; },1); }
  // tronco con corteza: un poco torcido, más fino en una punta, nudos
  function troncoG(L,r,s){ const R=rng(s), k=[R()*6,R()*6,R()*6], cx=t=>Math.sin(t*2+k[0])*.018, cy=t=>Math.sin(t*2.6+k[1])*.012, rr=(t,a)=>r*(1-.09*t)*(1+.05*Math.sin(a*2+k[2]+t*3)+.035*Math.sin(a*5+t*7)+.03*Math.sin(a*9-t*11));
    const g=rejilla(16,18,(u,v)=>{ const t=u*2-1,a=-v*6.2832,q=rr(t,a); return [t*L/2,cy(t)+Math.sin(a)*q,cx(t)+Math.cos(a)*q,v*3,u*L*1.6]; }), T=[];
    for(const e of [-1,1]){ const P=[e*L/2,cy(e),cx(e)],U=[.5,.5],I=[]; for(let j=0;j<=18;j++){ const a=-j/18*6.2832,q=rr(e,a); P.push(e*(L/2+.001),cy(e)+Math.sin(a)*q,cx(e)+Math.cos(a)*q); U.push(.5+Math.cos(a)*.49,.5+Math.sin(a)*.49); if(j) e>0?I.push(0,j+1,j):I.push(0,j,j+1); } const d=new THREE.BufferGeometry(); d.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); d.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); d.setIndex(I); d.computeVertexNormals(); T.push(d); }
    return {g,T}; }
  // mata de camuflaje: ramos curvos que salen de un punto; normales hacia arriba para que las hojas no queden negras
  function mataG(s,seed){ const R=rng(seed), L=[], n=17; for(let i=0;i<n;i++){ const an=i*2.4+R()*.6, inc=i<5?.3+R()*.35:.8+R()*.55, l=s*(.75+R()*.5), w=l*1.05, tw=(R()-.5)*1.1, sh=.75+R()*.35;
      const g=rejilla(4,2,(u,v)=>{ const q=inc+u*.75, h=Math.cos(inc)*l*u-u*u*l*.22, o=Math.sin(q)*l*u, e=(v-.5)*w*(.35+u*.65); const c=Math.cos(an),d=Math.sin(an), ex=e*Math.cos(tw), ey=e*Math.sin(tw)*.7; return [c*o-d*ex,Math.max(.01,h+ey+.015),d*o+c*ex,v,u,sh*(.62+.38*u)]; },1);
      const P=g.attributes.position,q=g.attributes.normal; for(let j=0;j<P.count;j++){ const v=V3(P.getX(j),P.getY(j)*.7+s*.55,P.getZ(j)).normalize(); q.setXYZ(j,v.x,v.y,v.z); } L.push(g); } return unirG(L); }
  // bidón de 20 l: cuerpo estampado con la X, costura al medio, tres asas y pico con tapa a palanca (base en y=0, frente +z)
  let _bd=null; function bidonG(){ if(_bd) return _bd; const w=.345,h=.405,d=.165,r=.045, s=new THREE.Shape(), a=-w/2+.012, b=.012, W2=w-.024, H2=h-.024; s.moveTo(a+r,b); s.lineTo(a+W2-r,b); s.quadraticCurveTo(a+W2,b,a+W2,b+r); s.lineTo(a+W2,b+H2-.1); s.lineTo(a+W2-.07,b+H2); s.lineTo(a+r,b+H2); s.quadraticCurveTo(a,b+H2,a,b+H2-r); s.lineTo(a,b+r); s.quadraticCurveTo(a,b,a+r,b);
    const L=[], ex=new THREE.ExtrudeGeometry(s,{depth:d-.03,bevelEnabled:true,bevelThickness:.015,bevelSize:.012,bevelSegments:3,curveSegments:5}); ex.translate(0,0,-(d-.03)/2); const u=ex.attributes.uv; for(let i=0;i<u.count;i++) u.setXY(i,u.getX(i)*2.4,u.getY(i)*2.2); L.push(ex.index?ex.toNonIndexed():ex);
    const bx=(sx,sy,sz,x,y,z,rz=0,rx=0)=>{ const g=new THREE.BoxGeometry(sx,sy,sz).toNonIndexed(); g.rotateX(rx); g.rotateZ(rz); g.translate(x,y,z); L.push(g); }, cy=(ra,l,x,y,z,rz=0,rx=0,n=12)=>{ const g=new THREE.CylinderGeometry(ra,ra,l,n).toNonIndexed(); g.rotateX(rx); g.rotateZ(rz); g.translate(x,y,z); L.push(g); };
    for(const z of [-1,1]){ for(const q of [-1,1]) bx(.29,.016,.012,0,.19,z*(d/2),q*.82); bx(.24,.012,.008,0,.055,z*d/2); bx(.24,.012,.008,0,.325,z*d/2); bx(.012,.27,.008,-.118,.19,z*d/2); bx(.012,.27,.008,.118,.19,z*d/2); }   // X y marco estampados
    bx(w+.006,.006,.008,0,.006,0); bx(.006,h-.12,.008,-w/2-.001,.2,0); bx(.006,h-.16,.008,w/2+.001,.18,0);                                                                   // costura
    for(const z of [-.045,0,.045]){ cy(.0085,.15,-.055,h+.03,z,Math.PI/2); for(const x of [-.13,.02]) cy(.0085,.035,x,h+.014,z); }                                          // tres asas
    cy(.027,.05,.118,h-.028,0,-.72); cy(.034,.016,.137,h-.006,0,-.72); bx(.012,.055,.02,.112,h+.012,0,-.9); return _bd=unirG(L); }
  function unirG(L){ const N2=L.map(g=>g.index?g.toNonIndexed():g), K=L[0].attributes.color?['position','normal','uv','color']:['position','normal','uv'], o=new THREE.BufferGeometry(); for(const k of K){ const s=k==='uv'?2:3; let n=0; for(const g of N2) n+=g.attributes[k].array.length; const A=new Float32Array(n); let p=0; for(const g of N2){ A.set(g.attributes[k].array,p); p+=g.attributes[k].array.length; } o.setAttribute(k,new THREE.BufferAttribute(A,s)); } o.computeBoundingSphere(); return o; }
  // eslabón de repuesto suelto (y = cara de afuera, x = ancho, z = a lo largo): dos tacos con garra, canal al medio con el diente guía, pernos con tuerca y orejas caladas
  const _es=new Map(); function eslabonG(w,p){ const k=w.toFixed(2)+'|'+p.toFixed(2); if(_es.has(k)) return _es.get(k); const L=[], bx=(a,b,c,x,y,z,rx=0)=>{ const g=new THREE.BoxGeometry(a,b,c).toNonIndexed(); g.rotateX(rx); g.translate(x,y,z); L.push(g); }, cy=(r,l,x,y,z,n=10)=>{ const g=new THREE.CylinderGeometry(r,r,l,n).toNonIndexed(); g.rotateZ(Math.PI/2); g.translate(x,y,z); L.push(g); };
    for(const s of [-1,1]){ const c=s*w*.27; bx(w*.4,.03,p*.66,c,.02,0); bx(w*.4,.03,p*.2,c,.045,0); for(const q of [-1,1]) bx(w*.4,.02,p*.09,c,.036,q*p*.24,q*.35); for(const q of [-1,1]) for(let i=0;i<3;i++) bx(w*.075,.034,p*.2,c+(i-1)*w*.15+(q>0?w*.0375:-w*.0375),.02,q*p*.4); bx(w*.035,.045,p*.8,s*w*.485,.022,0); }
    bx(w*.13,.016,p*.6,0,.012,0); bx(w*.035,.075,p*.4,0,.045,0,.06); bx(w*.035,.03,p*.26,0,.09,0);
    for(const q of [-1,1]){ cy(.0125,w*1.03,0,.02,q*p*.42); for(const s of [-1,1]) cy(.021,.014,s*w*.515,.02,q*p*.42,6); }
    const g=unirG(L); _es.set(k,g); return g; }
  // junta piezas por material y devuelve una malla por cada uno
  function lote(){ const B=new Map(); return { pon(g,m,mat){ const c=(g.index?g.toNonIndexed():g.clone()); c.applyMatrix4(mat); (B.get(m)||B.set(m,[]).get(m)).push(c); }, vacio:()=>!B.size, cierra(p){ const O=[]; for(const [m,L] of B){ const o=new THREE.Mesh(unirG(L),m); o.castShadow=o.receiveShadow=true; o.userData.adorno=1; p.add(o); O.push(o); } return O; } }; }
  const mat4=(p,q,s=1)=>new THREE.Matrix4().compose(p,q||new THREE.Quaternion(),typeof s==='number'?V3(s,s,s):s);
  // base de ejes para apoyar en una superficie: y = normal, x lo más parecido a `ref`
  const base=(n,ref)=>{ const x=ref.clone().addScaledVector(n,-ref.dot(n)).normalize(), z=x.clone().cross(n); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,n,z)); };
  const alambre=(P,r=.007,cl=true)=>{ const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P,cl),P.length*3,r,6,cl); return g; };

  // atado de troncos sobre y=0: dos o tres, con alambre en dos lugares
  function troncos(L,A,B,n){ const R=[.125,.108,.1], P=[[.125,0],[.112,.23],[.29,.118]]; for(let i=0;i<n;i++){ const T=troncoG(A*(i?.94-i*.03:1),R[i],5+i*11), m=mat4(V3((i-1)*.03,P[i][0],P[i][1]-(n>1?.1:0)),new THREE.Quaternion().setFromAxisAngle(V3(1,0,0),i*1.9)); L.pon(T.g,M().corteza,m); for(const d of T.T) L.pon(d,M().corte,m); }
    for(const s of [-1,1]) for(const e of [0,.018]){ const x=s*A*.3+e; const Q=n>2?[[-.004,-.1],[.03,-.225],[.15,-.238],[.3,-.165],[.41,-.03],[.38,.1],[.24,.225],[.1,.243],[.004,.15]]:n>1?[[-.002,-.1],[.04,-.215],[.16,-.232],[.25,-.13],[.236,.13],[.15,.24],[.04,.225],[.002,.13]]:[[-.002,0],[.03,-.1],[.125,-.133],[.22,-.1],[.26,0],[.22,.1],[.125,.133],[.03,.1]]; L.pon(alambre(Q.map(q=>V3(x,q[0],q[1]))),M().cable,mat4(V3(0,0,0))); } }
  // bidón en su portabidón: bandeja, dos planchuelas a la espalda y cincha; frente +z, espalda en z=0
  function bidon(L,m,alt){ const q=p=>m.clone().multiply(mat4(p)); L.pon(bidonG(),alt?M().lata2:M().lata,q(V3(0,.012,.1))); const f=(a,b,c,x,y,z)=>L.pon(new THREE.BoxGeometry(a,b,c),M().fierro,q(V3(x,y,z)));
    f(.37,.008,.2,0,.004,.1); f(.37,.045,.006,0,.026,.2); for(const s of [-1,1]){ f(.006,.045,.2,s*.185,.026,.1); f(.035,.3,.008,s*.12,.15,.006); f(.005,.03,.19,s*.178,.27,.1); } f(.36,.03,.005,0,.27,.193); f(.045,.045,.012,0,.27,.198); }

  // ================= fotos para las tarjetas =================
  const FT={}; let sc=null, cam=null, gr=null;
  function foto(k,oruga){ if(FT[k]!==undefined) return FT[k]; if(DIB[k]){ const [c,x]=cv(192); x.fillStyle='#555a3e'; x.fillRect(0,0,192,192); const R=rng(5); for(let i=0;i<900;i++){ x.fillStyle=R()<.5?'rgba(0,0,0,.06)':'rgba(255,250,220,.05)'; const s=2+R()*10; x.fillRect(R()*192,R()*192,s,s); } const g=x.createLinearGradient(0,0,192,192); g.addColorStop(0,'rgba(255,250,225,.16)'); g.addColorStop(1,'rgba(0,0,0,.3)'); x.fillStyle=g; x.fillRect(0,0,192,192); x.imageSmoothingQuality='high'; x.drawImage(lienzo(k),14,14,164,164); return FT[k]=c.toDataURL('image/jpeg',.9); }
    let rt=null; const old=renderer.getRenderTarget(), sa=renderer.shadowMap.autoUpdate, cc=new THREE.Color(), ca=renderer.getClearAlpha(); renderer.getClearColor(cc);
    try{ if(!sc){ sc=new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xeef3f8,0x5a5244,.8)); const a=new THREE.DirectionalLight(0xfff0d8,1.35); a.position.set(-3,4,3.5); sc.add(a); const b=new THREE.DirectionalLight(0xa8c4ff,.5); b.position.set(4,1.5,-2); sc.add(b); cam=new THREE.PerspectiveCamera(24,1,.05,20); }
      const g=new THREE.Group(), L=lote(); if(k==='sacos'){ let n=0; for(const [y,X] of [[0,[-.47,0,.47]],[.115,[-.24,.24]],[.23,[0]]]) for(const x of X) L.pon(sacoG(n),M().saco,mat4(V3(x,y,(n%2?.012:-.012)),new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),(n++%3-1)*.07))); }
      else if(k==='troncos') troncos(L,1.15,0,3); else if(k==='ramas') L.pon(mataG(.5,3),M().hojas,mat4(V3(0,0,0))); else if(k==='bidones'){ bidon(L,mat4(V3(-.21,0,0)),0); bidon(L,mat4(V3(.21,0,0)),1); }
      else{ const e=eslabonG(.42,.15); for(let i=0;i<4;i++) L.pon(e,M().oruga,mat4(V3((i-1.5)*.15,.21,0),new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(0,1,0),V3(0,0,1),V3(1,0,0))))); }
      L.cierra(g); const bx=new THREE.Box3().setFromObject(g), c=bx.getCenter(V3(0,0,0)), r=bx.getSize(V3(0,0,0)).length()/2; sc.add(g); const d=r/Math.sin(12*Math.PI/180)*(k==='ramas'?.62:.9); cam.position.set(c.x-d*.42,c.y+d*.36,c.z+d*.84); cam.lookAt(c);
      const T=256; rt=new THREE.WebGLRenderTarget(T,T); rt.texture.encoding=THREE.LinearEncoding; renderer.shadowMap.autoUpdate=false; renderer.setClearColor(0,0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc,cam); const px=new Uint8Array(T*T*4); renderer.readRenderTargetPixels(rt,0,0,T,T,px); sc.remove(g); g.traverse(o=>o.geometry&&o.geometry.dispose());
      const [q,x]=cv(T), im=x.createImageData(T,T), li=renderer.outputEncoding===THREE.sRGBEncoding; for(let y=0;y<T;y++) for(let i=0;i<T;i++){ const s=((T-1-y)*T+i)*4,e=(y*T+i)*4; for(let j=0;j<3;j++) im.data[e+j]=li?Math.round(255*Math.pow(px[s+j]/255,1/2.2)):px[s+j]; im.data[e+3]=px[s+3]; } x.putImageData(im,0,0); FT[k]=q.toDataURL(); }
    catch(e){ console.warn('adornos: foto',e); FT[k]=''; }
    finally{ renderer.setRenderTarget(old); renderer.setClearColor(cc,ca); renderer.shadowMap.autoUpdate=sa; if(rt) rt.dispose(); }
    return FT[k]; }
  window.ADN={tex,lienzo,foto,M,sacoG,troncos,mataG,bidon,eslabonG,lote,mat4,base,V3,unirG};
})();
