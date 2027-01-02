/* ---------- M1 Abrams «AJRM»: tanque homenaje (pedido de Sebastián, 22/11/2026) ----------
   Versión del Abrams de juguete que le regaló su amigo Alejandro (sacada del video que pasó): gris azulado con manchas blancas y gris
   oscuro y cuadraditos "digitales", orugas negras, luces de atrás violetas, rollos atrás en la popa y freno de boca en el cañón.
   Argentina, Guerra Fría (época 5). Mismos números que el M1 Abrams (como los tanques especiales de diario.js), fuera del árbol:
   se gana solo en la ruleta del premio diario (2/1/2027; antes se regalaba). En lugar de las cruces del juguete lleva escarapelas argentinas
   y el nombre AJRM (27/12/2026; antes decía el nombre completo) a los costados de la torre. Va después de diario.js. */
(()=>{
  if(!VEH.abrams) return;
  const K='abr_ale', B=VEH.abrams;
  const ES='M1 Abrams «AJRM»';
  VEH[K]={...B,nation:'ar',era:5,special:1,br:B.br||10.3,year:1980,label:ES,
    desc:'Tanque homenaje a AJRM, que regaló el Abrams de juguete en el que está inspirado: camuflaje digital gris azulado, escarapelas argentinas y sus iniciales en la torre. Mismos números que el M1 Abrams.',
    camo:['#66758a','#e4e8ec','#363d48'],camoMode:'jug',
    m:Object.assign({},B.m,{w2:Object.assign({},B.m.w2,{jug:1})})};
  if(typeof AMMO_DEF!=='undefined'&&AMMO_DEF.abrams) AMMO_DEF[K]=AMMO_DEF.abrams;
  if(typeof FC!=='undefined'&&FC.abrams) FC[K]={...FC.abrams};
  if(typeof OPTIC!=='undefined'&&OPTIC.abrams) OPTIC[K]=OPTIC.abrams;
  if(typeof MG_CAL!=='undefined') MG_CAL[K]=MG_CAL.abrams||12.7;

  // ---- pintura del juguete: base gris azulado, manchas blancas con su sombra gris oscuro y cuadraditos sueltos ----
  const paint=(x,s)=>{ const [b,w,d]=VEH[K].camo; x.fillStyle=b; x.fillRect(0,0,s,s);
    const blob=(cx,cy,r,col)=>{ x.fillStyle=col; x.beginPath(); for(let j=0;j<10;j++){ const a=j/10*Math.PI*2, rr=r*rand(.6,1.1); x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.7); } x.closePath(); x.fill(); };
    for(let i=0;i<12;i++){ const cx=Math.random()*s, cy=Math.random()*s, r=rand(34,72);
      blob(cx+r*.45,cy+r*.25,r*.75,d);                                                                   // la mancha oscura asoma al costado
      blob(cx,cy,r,w); }
    const q=10;                                                                                         // "pixeles" del camuflaje digital
    for(let i=0;i<50;i++){ const X=Math.floor(Math.random()*s/q)*q, Y=Math.floor(Math.random()*s/q)*q, n=1+(Math.random()*3|0);
      x.fillStyle=Math.random()<.55?w:d; for(let k=0;k<n;k++) x.fillRect(X+k*q*(Math.random()<.5?1:0),Y+k*q*(Math.random()<.5?1:0),q,q); }
    for(let i=0;i<10;i++){ x.fillStyle='#c9ced4'; x.fillRect(Math.random()*s,Math.random()*s,rand(18,40),5); }   // rayitas blancas de las chapas del juguete
    speckle(x,s,s,1800,['#000000','#ffffff','#2a2f38'],1,2.2); };
  if(typeof _vehCamo!=='undefined'&&typeof canvasTex==='function') _vehCamo[K]=[canvasTex(512,paint),canvasTex(512,mudPaint(paint))];

  // ---- el nombre en la torre ----
  let nameMat=null;
  const nameMatOf=()=>{ if(nameMat) return nameMat; const c=document.createElement('canvas'); c.width=512; c.height=96; const x=c.getContext('2d');
    x.font='bold 70px "Arial Black", Arial, sans-serif'; x.textAlign='center'; x.textBaseline='middle';
    x.lineWidth=8; x.strokeStyle='rgba(30,34,40,.85)'; x.strokeText('AJRM',256,52); x.fillStyle='#eef1f4'; x.fillText('AJRM',256,52);
    const t=new THREE.CanvasTexture(c); t.anisotropy=4;
    return nameMat=new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}); };
  const purple=new THREE.MeshBasicMaterial({color:0x8a3cff});
  const rollM=new THREE.MeshLambertMaterial({color:0x5c6a7e});

  // lo que tiene de más el del juguete; lo llama abrams2.js (27/12/2026: antes envolvía DET.abr)
  window.ABR_JUG=function(root,tur,G,M,I,mat,{deck,zr,q}){ const hw=M.W/2, iw2=2.14, th=M.th;
    for(const sx of [-1,1]){ const l=rbox(root,.24,.14,.06,sx*(hw-.41),1.32,zr+.24,darkMat,.02); box(l,.18,.08,.02,0,0,-.035,purple); }   // luces violetas del juguete
    // dos rollos acanalados sobre la popa (en el juguete van atrás de todo)
    for(const k of [0,1]){ const z=zr+.45+k*.31, c=cyl(root,.14,.14,iw2*.78,0,deck+.15,z,12,rollM); c.rotation.z=Math.PI/2;
      for(let r=-3;r<=3;r++){ const g=cyl(root,.15,.15,.04,r*iw2*.11,deck+.15,z,12,darkMat); g.rotation.z=Math.PI/2; } }
    for(const sx of [-1,1]){
      const p=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.22),nameMatOf()); p.position.set(sx*1.735,th*.66,q(-1.28)); p.rotation.y=sx*(Math.PI/2+.05); p.userData.stand=1; tur.add(p);   // sobre las barandas del cajón de atrás
      w2Insignia(tur,'ar',sx*1.735,th*.66,q(-.13),sx>0?0:Math.PI,.55); }
    // freno de boca grueso como el del juguete
    const gl=M.gl, r=M.gr; for(const dz of [0,.16]){ const c=cyl(G.barrel,r*2.1,r*2.1,.1,0,0,gl-.08-dz,12,mat); c.rotation.x=Math.PI/2; } };

  // ---- solo sale en la ruleta del premio diario (2/1/2027, pedido de Sebastián: antes se regalaba a todos) ----
  // PROG.ajrmR = lo ganó. Al que lo tenía regalado se le saca; sus mejoras y su tripulación quedan guardadas por si lo gana.
  const ar=()=>!PROG.train&&(!PROG.lockN||(PROG.openN||[]).includes('ar'));
  const quita=()=>{ if(!PROG||!PROG.owned||!PROG.unlocked||PROG.ajrmR||!(PROG.owned[K]||PROG.unlocked[K])) return; delete PROG.owned[K]; delete PROG.unlocked[K];
    for(const n in PROG.garage||{}){ const g=PROG.garage[n], i=Array.isArray(g)?g.indexOf(K):-1; if(i<0) continue; g.splice(i,1); if(!g.length){ const k=vehLine('ar').find(k=>owned(k)&&trained(k)); if(k) g.push(k); } } };
  window.ajrmPuede=()=>!!PROG&&!PROG.ajrmR&&ar();
  window.ajrmGana=()=>{ PROG.ajrmR=1; if(!PROG.owned[K]&&!PROG.regaloAle) (PROG.sinT=PROG.sinT||{})[K]=1; PROG.unlocked[K]=PROG.owned[K]=1; saveProg(); return ES; };   // solo los de reserva traen tripulación. No entra solo en la fila: llevaría las batallas a BR 10
  const _load=loadProg; loadProg=function(){ const r=_load.apply(this,arguments); quita(); return r; };
  const _save=saveProg; saveProg=function(){ quita(); return _save.apply(this,arguments); };
})();
