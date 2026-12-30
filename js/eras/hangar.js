/* ---------- Garaje adentro de un hangar (17/12/2026, pedido de Sebastián: "quiero que nuestro hangar sea así, imitalo", con
   "hangar premium v 2" de kubasovmaks999 en Sketchfab de referencia, solo para mirar; todo por código) ----------
   Reemplaza la escena de base.js (la base al aire libre): una nave industrial de 120 × 64 m y 14 m de pared con:
   - piso de losetas de hormigón de 2 m con juntas, manchas y líneas amarillas, rejillas de las fosas de inspección y un par de vías;
   - columnas de perfil doble T con franjas amarillas y negras abajo, viga carrilera y un puente grúa amarillo con su gancho;
   - paredes de ladrillo abajo y chapa arriba, ventanales con luz del día, portones corredizos abiertos en las dos puntas (por ahí entra y
     se va el camión que trae los tanques nuevos), cabriadas de acero, lucernarios y lámparas colgadas;
   - cuadros grandes de tanques en la pared del fondo (pintados en canvas, sin marcas reales) y la bandera de la nación en el medio;
   - cajones y pilas de munición, estanterías, tambores, sacos terreros, un jeep, catres, cables tirados en el piso y matafuegos.
   El taller (taller.js), la Navidad (navidad.js) y el camión (camion.js) siguen igual: quedan adentro del hangar.
   La cámara del garaje no sale de la nave (`HANGAR.box`). */
(function(){
  if(typeof THREE==='undefined'||typeof baseScene!=='function') return;
  const HX=60, ZB=-36, ZF=28, WH=14, RIDGE=19.5, ZM=(ZB+ZF)/2;          // medio largo, fondo, frente, alto de pared, cumbrera
  const DOOR=[-10.5,10.5,11.5];                                          // portones de las puntas: z de a z y alto
  const COLS=[]; for(let x=-54;x<=54;x+=12) COLS.push(x);
  const rnd=(()=>{ let s=20261217; return ()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296; })();
  const cv=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return [c,c.getContext('2d')]; };
  const T=(c,rx=1,ry=1)=>{ const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); t.anisotropy=8; return t; };
  const L=(c,o={})=>new THREE.MeshLambertMaterial(Object.assign({color:c},o));
  const B=(w,h,d,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{ const g=new THREE.BoxGeometry(w,h,d); g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz))); g.translate(x,y,z); return g; };
  const C=(r0,r1,h,x=0,y=0,z=0,rx=0,rz=0,s=10)=>{ const g=new THREE.CylinderGeometry(r0,r1,h,s); g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,0,rz))); g.translate(x,y,z); return g; };
  // une geometrías (posición, normal, uv) en una sola
  function merge(list){ const gs=list.map(g=>g.index?g.toNonIndexed():g); let n=0; for(const g of gs) n+=g.attributes.position.count;
    const P=new Float32Array(n*3), N=new Float32Array(n*3), U=new Float32Array(n*2); let o=0;
    for(const g of gs){ const c=g.attributes.position.count; P.set(g.attributes.position.array,o*3); N.set(g.attributes.normal.array,o*3); if(g.attributes.uv) U.set(g.attributes.uv.array,o*2); o+=c; }
    const r=new THREE.BufferGeometry(); r.setAttribute('position',new THREE.BufferAttribute(P,3)); r.setAttribute('normal',new THREE.BufferAttribute(N,3)); r.setAttribute('uv',new THREE.BufferAttribute(U,2)); return r; }

  // ================= texturas =================
  let TX=null;
  function textures(){ if(TX) return TX; TX={};
    // piso: 8 × 8 m (losetas de 2 m)
    let [c,x]=cv(1024,1024); x.fillStyle='#b9bbb6'; x.fillRect(0,0,1024,1024);
    for(let i=0;i<4;i++) for(let j=0;j<4;j++){ const v=rnd()*18-9; x.fillStyle=`rgb(${183+v},${186+v},${180+v})`; x.fillRect(i*256,j*256,256,256);
      for(let k=0;k<160;k++){ const a=rnd()*.06; x.fillStyle=rnd()<.5?`rgba(80,80,74,${a})`:`rgba(255,255,250,${a})`; x.fillRect(i*256+rnd()*256,j*256+rnd()*256,2+rnd()*18,1+rnd()*4); } }
    for(let k=0;k<7;k++){ const g=x.createRadialGradient(0,0,0,0,0,1); g.addColorStop(0,'rgba(70,64,52,.11)'); g.addColorStop(1,'rgba(70,64,52,0)');   // manchas de aceite
      x.save(); x.translate(rnd()*1024,rnd()*1024); x.scale(20+rnd()*60,14+rnd()*40); x.fillStyle=g; x.beginPath(); x.arc(0,0,1,0,7); x.fill(); x.restore(); }
    x.strokeStyle='rgba(70,72,68,.75)'; x.lineWidth=3; for(let i=0;i<=4;i++){ x.beginPath(); x.moveTo(i*256,0); x.lineTo(i*256,1024); x.moveTo(0,i*256); x.lineTo(1024,i*256); x.stroke(); }
    x.strokeStyle='rgba(255,255,255,.25)'; x.lineWidth=1; for(let i=0;i<=4;i++){ x.beginPath(); x.moveTo(i*256+3,0); x.lineTo(i*256+3,1024); x.moveTo(0,i*256+3); x.lineTo(1024,i*256+3); x.stroke(); }
    x.strokeStyle='rgba(60,60,56,.35)'; x.lineWidth=1.2; for(let k=0;k<18;k++){ let px=rnd()*1024, py=rnd()*1024; x.beginPath(); x.moveTo(px,py); for(let s=0;s<6;s++){ px+=rnd()*30-15; py+=rnd()*30-15; x.lineTo(px,py); } x.stroke(); }   // fisuras
    TX.floor=T(c,15,8);
    // rejilla de las fosas
    [c,x]=cv(128,128); x.fillStyle='#3a3530'; x.fillRect(0,0,128,128); x.fillStyle='#1c1a18'; for(let i=0;i<8;i++) for(let j=0;j<8;j++) x.fillRect(i*16+3,j*16+3,10,10);
    x.fillStyle='rgba(120,90,60,.25)'; for(let k=0;k<60;k++) x.fillRect(rnd()*128,rnd()*128,3,3); TX.grate=T(c,1,1);
    // franjas amarillas y negras
    [c,x]=cv(128,128); x.fillStyle='#d6a81c'; x.fillRect(0,0,128,128); x.fillStyle='#17171a'; for(let i=-2;i<4;i++){ x.beginPath(); x.moveTo(i*64,128); x.lineTo(i*64+32,128); x.lineTo(i*64+160,0); x.lineTo(i*64+128,0); x.fill(); }
    x.fillStyle='rgba(60,50,30,.25)'; for(let k=0;k<200;k++) x.fillRect(rnd()*128,rnd()*128,2,2); TX.haz=T(c,1,1);
    // ladrillo (4 × 2 m)
    [c,x]=cv(512,256); x.fillStyle='#6d6a62'; x.fillRect(0,0,512,256);
    for(let r=0;r<16;r++) for(let i=-1;i<17;i++){ const v=rnd()*26-13; x.fillStyle=`rgb(${128+v},${70+v*.6},${52+v*.5})`; x.fillRect(i*32+(r%2)*16+1.5,r*16+1.5,29,13); }
    x.fillStyle='rgba(30,30,30,.18)'; x.fillRect(0,200,512,56); TX.brick=T(c,1,1);
    // chapa acanalada (2 × 2 m)
    [c,x]=cv(256,256); for(let i=0;i<256;i++){ const s=Math.sin(i/256*Math.PI*2*10); const v=118+s*16; x.fillStyle=`rgb(${v},${v+6},${v+2})`; x.fillRect(i,0,1,256); }
    x.fillStyle='rgba(90,70,50,.16)'; for(let k=0;k<70;k++) x.fillRect(rnd()*256,rnd()*256,1+rnd()*3,8+rnd()*60); x.fillStyle='rgba(40,40,40,.4)'; x.fillRect(0,0,256,2); TX.corr=T(c,1,1);
    // ventanal: marcos de acero y vidrio con luz
    [c,x]=cv(256,128); const gg=x.createLinearGradient(0,0,0,128); gg.addColorStop(0,'#eef4f8'); gg.addColorStop(1,'#b8c8d2'); x.fillStyle=gg; x.fillRect(0,0,256,128);
    x.fillStyle='rgba(255,255,255,.35)'; for(let k=0;k<6;k++){ x.save(); x.translate(rnd()*256,0); x.rotate(.5); x.fillRect(0,-20,8+rnd()*14,200); x.restore(); }
    x.fillStyle='#3d4246'; for(let i=0;i<=8;i++) x.fillRect(i*32-2,0,4,128); for(let j=0;j<=4;j++) x.fillRect(0,j*32-2,256,4);
    x.fillStyle='rgba(60,70,60,.35)'; for(let k=0;k<5;k++) x.fillRect((rnd()*8|0)*32+2,(rnd()*4|0)*32+2,28,28); TX.win=T(c,1,1);
    // madera de los cajones con estarcido
    const crate=(lbl,col,dark)=>{ const [c,x]=cv(256,256); x.fillStyle=col; x.fillRect(0,0,256,256);
      for(let i=0;i<5;i++){ const v=rnd()*20-10; x.fillStyle=`rgba(${dark?0:120+v},${dark?0:80+v},0,.12)`; x.fillRect(0,i*52,256,50); x.fillStyle='rgba(0,0,0,.35)'; x.fillRect(0,i*52+50,256,2); }
      x.strokeStyle=dark?'#2e3324':'#5b4128'; x.lineWidth=16; x.strokeRect(8,8,240,240); x.beginPath(); x.moveTo(16,16); x.lineTo(240,240); x.stroke();
      x.fillStyle=dark?'#d9c25a':'rgba(30,30,30,.75)'; x.font='bold 40px Arial,sans-serif'; x.textAlign='center'; x.fillText(lbl,128,118); x.font='bold 22px Arial,sans-serif'; x.fillText(dark?'75 MM':'FRÁGIL',128,156);
      return T(c,1,1); };
    TX.cr=[crate('TW-43','#a07c4c',0),crate('N° 7','#94714a',0),crate('MUN.','#55603e',1),crate('TW-17','#4d5838',1)];
    // cuadros de tanques (óleo en canvas, sin marcas)
    TX.post=[0,1,2,3,4,5].map(poster); TX.port=portada();
    TX.cot=(()=>{ const [c,x]=cv(64,64); x.fillStyle='#6b6a48'; x.fillRect(0,0,64,64); x.fillStyle='rgba(0,0,0,.15)'; for(let i=0;i<64;i+=4) x.fillRect(i,0,1,64); return T(c,1,1); })();
    return TX; }
  // la imagen de portada del juego, enmarcada (30/12/2026, pedido de Sebastián)
  function portada(){ const [c,x]=cv(1200,800), t=new THREE.CanvasTexture(c); t.anisotropy=8; const marco=()=>{ x.strokeStyle='#4a321b'; x.lineWidth=36; x.strokeRect(18,18,1164,764); x.strokeStyle='#d8b15c'; x.lineWidth=6; x.strokeRect(38,38,1124,724); };
    x.fillStyle='#3a3128'; x.fillRect(0,0,1200,800); marco(); const im=new Image(); im.onload=()=>{ x.drawImage(im,34,34,1132,732); marco(); t.needsUpdate=true; }; im.src=window.LANG==='en'?'img/portada-en.jpg':'img/portada-nueva.jpg'; return t; }
  // cuadro: cielo, tierra y un tanque de perfil (casco, torre, cañón, orugas) con trazos de pintura y marco
  function poster(i){ const [c,x]=cv(512,384), P=[['#c9b48a','#8a6a3c','#4f5a3a'],['#9fb4c4','#6c6a52','#4a5340'],['#d9a86a','#8c5a34','#5a5b3c'],['#b7c2b2','#5f6a4c','#3f4a38'],['#e0c79a','#a07842','#6a6240'],['#a7b8c6','#7a7660','#59604a']][i];
    const sk=x.createLinearGradient(0,0,0,250); sk.addColorStop(0,P[0]); sk.addColorStop(1,'#efe3c6'); x.fillStyle=sk; x.fillRect(0,0,512,384);
    for(let k=0;k<12;k++){ x.fillStyle=`rgba(255,255,255,${.08+rnd()*.12})`; x.beginPath(); x.ellipse(rnd()*512,40+rnd()*120,40+rnd()*80,10+rnd()*16,0,0,7); x.fill(); }
    x.fillStyle=P[1]; x.beginPath(); x.moveTo(0,260); for(let s=0;s<=8;s++) x.lineTo(s*64,250+Math.sin(s*1.7+i)*12); x.lineTo(512,384); x.lineTo(0,384); x.fill();
    for(let k=0;k<300;k++){ x.fillStyle=`rgba(${rnd()<.5?40:200},${rnd()<.5?30:170},20,.12)`; x.fillRect(rnd()*512,250+rnd()*134,4+rnd()*12,2+rnd()*3); }
    // humo
    for(let k=0;k<8;k++){ x.fillStyle=`rgba(90,85,75,${.12+rnd()*.15})`; x.beginPath(); x.arc(360+rnd()*120,120+rnd()*90,24+rnd()*30,0,7); x.fill(); }
    // tanque
    const s=.9+((i*37)%5)*.06, cx=230+(i%2)*40, gy=290, L=260*s, H=48*s, tur=i%3;
    x.save(); x.translate(cx,gy); if(i%2) x.scale(-1,1);
    x.fillStyle='#2a2a24'; x.beginPath(); x.moveTo(-L/2,0); x.lineTo(L/2,0); x.quadraticCurveTo(L/2+18,-H*.35,L/2-6,-H*.7); x.lineTo(-L/2+6,-H*.7); x.quadraticCurveTo(-L/2-18,-H*.35,-L/2,0); x.fill();   // oruga
    x.fillStyle='#3d3d34'; for(let w=0;w<6;w++){ x.beginPath(); x.arc(-L/2+20+w*(L-40)/5,-H*.32,H*.26,0,7); x.fill(); }
    x.fillStyle=P[2]; x.beginPath(); x.moveTo(-L/2-8,-H*.7); x.lineTo(L/2+20,-H*.7); x.lineTo(L/2-10,-H*1.35); x.lineTo(-L/2+10,-H*1.35); x.fill();                 // casco
    x.beginPath(); if(tur===0){ x.moveTo(-L*.18,-H*1.35); x.lineTo(L*.2,-H*1.35); x.quadraticCurveTo(L*.22,-H*2.05,0,-H*2.1); x.quadraticCurveTo(-L*.2,-H*2.1,-L*.18,-H*1.35); }
    else if(tur===1){ x.moveTo(-L*.2,-H*1.35); x.lineTo(L*.16,-H*1.35); x.lineTo(L*.13,-H*2.0); x.lineTo(-L*.24,-H*2.0); }
    else { x.moveTo(-L*.26,-H*1.35); x.lineTo(L*.18,-H*1.35); x.lineTo(L*.08,-H*1.95); x.lineTo(-L*.2,-H*1.95); } x.fill();
    x.fillRect(L*.15,-H*1.72,L*(tur===2?.55:.45),H*.12); x.fillRect(L*(tur===2?.66:.56),-H*1.76,L*.05,H*.2);                                              // cañón y freno
    x.fillStyle='rgba(255,240,200,.25)'; x.fillRect(-L/2+10,-H*1.33,L-30,H*.08); x.restore();
    if(i===1||i===4){ x.fillStyle='rgba(255,200,80,.85)'; x.beginPath(); x.arc(cx+(i%2?-1:1)*(L*.64),gy-H*1.67,12,0,7); x.fill(); }                     // fogonazo
    for(let k=0;k<2500;k++){ x.fillStyle=`rgba(${rnd()<.5?0:255},${rnd()<.5?0:240},${rnd()<.5?0:200},.05)`; x.fillRect(rnd()*512,rnd()*384,3,1); }          // pinceladas
    const vg=x.createRadialGradient(256,192,120,256,192,330); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(40,25,10,.45)'); x.fillStyle=vg; x.fillRect(0,0,512,384);
    x.strokeStyle='#5a3e22'; x.lineWidth=18; x.strokeRect(9,9,494,366); x.strokeStyle='#c9a45a'; x.lineWidth=3; x.strokeRect(19,19,474,346);
    const t=new THREE.CanvasTexture(c); t.anisotropy=8; return t; }

  // ================= nave =================
  function build(sc){ const X=textures(), H=new THREE.Group(); H.name='hangar'; sc.add(H);
    const mesh=(geo,mat,o={})=>{ const m=new THREE.Mesh(geo,mat); m.receiveShadow=o.rs!==false; m.castShadow=!!o.cs; H.add(m); return m; };
    const steel=L(0x5d6266), yel=L(0xd2a21e), dark=L(0x2a2c2e), conc=L(0x8f8f88), red=L(0xb4231c);
    // piso y lo de afuera
    { const f=mesh(new THREE.PlaneGeometry(HX*2,ZF-ZB),L(0x9d9e98,{map:X.floor,userData:{k:'suelo'}})); f.rotation.x=-Math.PI/2; f.position.set(0,0,ZM); }
    { const o=mesh(new THREE.PlaneGeometry(1600,1600),L(0x7b7d6c)); o.rotation.x=-Math.PI/2; o.position.y=-.03;
      for(const s of [-1,1]){ const a=mesh(new THREE.PlaneGeometry(70,30),L(0x8c8c84)); a.rotation.x=-Math.PI/2; a.position.set(s*(HX+35),-.01,0); } }
    // líneas del piso: lugar del tanque, pasillos y bordes
    { const G=[], w=.16; const ln=(x0,z0,x1,z1)=>{ const l=Math.hypot(x1-x0,z1-z0); G.push(B(l,.012,w,(x0+x1)/2,.012,(z0+z1)/2,0,-Math.atan2(z1-z0,x1-x0))); };
      ln(-7,-6,7,-6); ln(-7,6,7,6); ln(-7,-6,-7,6); ln(7,-6,7,6);                                   // rectángulo del tanque
      for(const z of [-13,13]) ln(-HX+2,z,HX-2,z); for(const x of [-30,30]) ln(x,-13,x,13); ln(-HX+2,-33,HX-2,-33); ln(-HX+2,25,HX-2,25);
      for(const x of [-42,-18,18,42]){ ln(x,-33,x,-13); ln(x,13,x,25); }
      mesh(merge(G),new THREE.MeshLambertMaterial({color:0xb99a34,polygonOffset:true,polygonOffsetFactor:-1,userData:{k:'linea'}}));
      const hz=new THREE.MeshLambertMaterial({map:X.haz,polygonOffset:true,polygonOffsetFactor:-1,userData:{k:'linea'}}), HG=[];                  // esquinas del lugar del tanque
      for(const [x,z] of [[-7,-6],[7,-6],[-7,6],[7,6]]){ HG.push(B(2.4,.014,.5,x-Math.sign(x)*1.2+Math.sign(x)*.25,.013,z,0,0)); HG.push(B(.5,.014,2.4,x,.013,z-Math.sign(z)*1.2+Math.sign(z)*.25)); }
      const hm=mesh(merge(HG),hz); X.haz.repeat.set(1,1); }
    // fosas de inspección con rejilla y borde pintado, vías
    { const gm=L(0xffffff,{map:X.grate}), RG=[], EG=[]; X.grate.repeat.set(1,1);
      for(const [x,z,l] of [[-36,9,22],[36,9,22],[-36,-19,18],[36,-19,18],[0,19,30]]){ const g=new THREE.PlaneGeometry(l,1.6); const u=g.attributes.uv; for(let i=0;i<u.count;i++) u.setXY(i,u.getX(i)*l/1.6,u.getY(i)); g.rotateX(-Math.PI/2); g.translate(x,.015,z); RG.push(g);
        EG.push(B(l+.6,.03,.22,x,.016,z-.92),B(l+.6,.03,.22,x,.016,z+.92),B(.22,.03,2.06,x-l/2-.2,.016,z),B(.22,.03,2.06,x+l/2+.2,.016,z)); }
      mesh(merge(RG),gm); mesh(merge(EG),new THREE.MeshLambertMaterial({map:X.haz})); }
    { const RG=[]; for(const z of [-9.7,-8.3]) RG.push(B(HX*2,.07,.09,0,.035,z)); const r=mesh(merge(RG),L(0x7d7b76));
      const SG=[]; for(let x=-HX+1;x<HX;x+=1.4) SG.push(B(.22,.012,2.3,x,.008,-9)); mesh(merge(SG),L(0x6a625a)); }
    // columnas: doble T con franjas abajo, zapata, ménsula y viga carrilera
    { const CG=[], HG2=[], ZG=[];
      for(const z of [ZB+1.2,ZF-1.2]) for(const x of COLS){ const s=z<0?1:-1;
        CG.push(B(.62,WH+1,.06,x,(WH+1)/2,z-.28),B(.62,WH+1,.06,x,(WH+1)/2,z+.28),B(.06,WH+1,.56,x,(WH+1)/2,z));        // alas y alma
        CG.push(B(.62,.5,1.4,x,11.6,z+s*.5),B(.3,.62,.3,x,12.15,z+s*1.0));                                                // ménsula
        HG2.push(B(.7,1.8,.66,x,.9,z)); ZG.push(B(1.1,.18,1.1,x,.09,z)); }
      for(const z of [ZB+1.2,ZF-1.2]){ const s=z<0?1:-1; CG.push(B(HX*2,.7,.3,0,12.8,z+s*1.0),B(HX*2,.06,.06,0,13.18,z+s*1.0)); }
      mesh(merge(CG),steel,{cs:false}); const hm=mesh(merge(HG2),new THREE.MeshLambertMaterial({map:X.haz})); mesh(merge(ZG),conc);
      // matafuegos en algunas columnas
      const FG=[]; for(const x of [-30,6,42]) for(const z of [ZB+1.2,ZF-1.2]){ const s=z<0?1:-1; FG.push(C(.13,.13,.62,x+.45,1.5,z+s*.38,0,0,10),C(.05,.07,.12,x+.45,1.86,z+s*.38)); }
      mesh(merge(FG),red); }
    // puente grúa: dos vigas cajón amarillas sobre las carrileras, carro y gancho
    { const x0=-22, CR=[], zc0=ZB+2.2, zc1=ZF-2.2, len=zc1-zc0;
      CR.push(B(.8,1.1,len+1.4,x0-1.1,13.6,ZM),B(.8,1.1,len+1.4,x0+1.1,13.6,ZM),B(3.4,.8,1.6,x0,13.4,zc0),B(3.4,.8,1.6,x0,13.4,zc1),B(2.4,.9,2.0,x0,14.45,ZM-6));
      const cm=mesh(merge(CR),yel); const HB=[]; for(let k=0;k<len;k+=1.2) HB.push(B(.9,.05,.9,x0-1.1,14.18,zc0+k+.6,0,0,0));
      const ch=[]; for(let i=0;i<4;i++) ch.push(C(.03,.03,6.5,x0+(i%2?.12:-.12),10.6,ZM-6+(i>1?.12:-.12)));
      ch.push(B(1.0,.35,.5,x0,7.25,ZM-6)); ch.push(new THREE.TorusGeometry(.32,.08,6,12,Math.PI*1.5).translate(0,0,0).rotateY(Math.PI/2).translate(x0,6.75,ZM-6));
      mesh(merge(ch),dark,{cs:true});
      const st=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.5),new THREE.MeshLambertMaterial({map:X.haz})); st.position.set(x0-1.52,13.6,ZM); st.rotation.y=-Math.PI/2; H.add(st); }
    // paredes: ladrillo abajo, chapa arriba, ventanales
    const brickM=L(0xffffff,{map:X.brick,userData:{k:'ladrillo'}}), corrM=L(0xffffff,{map:X.corr,userData:{k:'chapa'}}), winM=new THREE.MeshBasicMaterial({map:X.win,userData:{luz:1}});
    const wall=(len,y0,y1,mat,rep)=>{ const g=new THREE.PlaneGeometry(len,y1-y0), u=g.attributes.uv; for(let i=0;i<u.count;i++) u.setXY(i,u.getX(i)*len/rep[0],u.getY(i)*(y1-y0)/rep[1]); g.translate(0,(y0+y1)/2,0); return g; };
    const side=(geo,x,z,ry)=>{ geo.rotateY(ry); geo.translate(x,0,z); return geo; };
    { const BG=[], CG2=[], WG=[];
      for(const [z,ry] of [[ZB,0],[ZF,Math.PI]]){ BG.push(side(wall(HX*2,0,3.2,null,[4,2]),0,z,ry)); CG2.push(side(wall(HX*2,3.2,9.6,null,[2,2]),0,z,ry),side(wall(HX*2,12.9,WH,null,[2,2]),0,z,ry));
        for(let i=0;i<10;i++){ const x=-HX+6+i*12; WG.push(side(wall(9.6,9.6,12.9,null,[9.6,3.3]),x,z+(ry?-.02:.02),ry)); CG2.push(side(wall(2.4,9.6,12.9,null,[2,2]),x+6,z,ry)); } }
      // puntas con los portones abiertos
      for(const sx of [-1,1]){ const ry=sx<0?Math.PI/2:-Math.PI/2, x=sx*HX;
        const seg=(z0,z1,y0,y1,mat)=>{ const g=wall(z1-z0,y0,y1,null,mat===0?[4,2]:[2,2]); g.rotateY(ry); g.translate(x,0,(z0+z1)/2); (mat===0?BG:CG2).push(g); };
        seg(ZB,DOOR[0],0,3.2,0); seg(DOOR[1],ZF,0,3.2,0); seg(ZB,DOOR[0],3.2,WH,1); seg(DOOR[1],ZF,3.2,WH,1); seg(DOOR[0],DOOR[1],DOOR[2],WH,1);
        // hastial hasta la cumbrera
        { const sh=new THREE.Shape(); sh.moveTo(ZB,WH); sh.lineTo(ZM,RIDGE); sh.lineTo(ZF,WH); sh.lineTo(ZB,WH); const g=new THREE.ShapeGeometry(sh); const u=g.attributes.uv, p=g.attributes.position;
          for(let i=0;i<p.count;i++) u.setXY(i,p.getX(i)/2,p.getY(i)/2); const m=new THREE.Matrix4().makeRotationY(sx<0?Math.PI/2:-Math.PI/2); const q=new THREE.BufferGeometry().copy(g);
          const P=q.attributes.position; for(let i=0;i<P.count;i++){ const zz=P.getX(i), yy=P.getY(i); P.setXYZ(i,x,yy,zz); } if(sx>0){ const I=q.index.array; for(let k=0;k<I.length;k+=3){ const t=I[k+1]; I[k+1]=I[k+2]; I[k+2]=t; } } q.computeVertexNormals(); CG2.push(q); }
        // hojas del portón corridas a los costados, riel arriba
        for(const s of [-1,1]){ const g=wall(10,0,DOOR[2]+.3,null,[2,2]); g.rotateY(ry); g.translate(x+sx*.45,0,s*(DOOR[1]+5.2)); CG2.push(g);
          const g2=g.clone(); g2.rotateY(Math.PI); g2.translate(2*(x+sx*.45),0,0); CG2.push(g2); }
        CG2.push(B(.25,.3,ZF-ZB,x+sx*.5,DOOR[2]+.5,ZM));
        // franjas en el marco del portón
        const fr=[]; for(const z of DOOR.slice(0,2)) fr.push(B(.35,DOOR[2],.35,x,DOOR[2]/2,z)); fr.push(B(.35,.6,DOOR[1]-DOOR[0]+.35,x,DOOR[2]+.3,0)); mesh(merge(fr),new THREE.MeshLambertMaterial({map:X.haz})); }
      mesh(merge(BG),brickM).userData.muro=1; const cw=mesh(merge(CG2),corrM); cw.userData.muro=1; cw.material.side=THREE.DoubleSide; mesh(merge(WG),winM,{rs:false});
      // zócalo de hormigón
      mesh(merge([B(HX*2,.35,.2,0,.17,ZB+.1),B(HX*2,.35,.2,0,.17,ZF-.1)]),conc); }
    // techo: chapas, cabriadas, correas y lucernarios
    { const hw=(ZF-ZB)/2, sl=Math.hypot(hw,RIDGE-WH), ang=Math.atan2(RIDGE-WH,hw), RG=[], SG=[];
      for(const s of [-1,1]){ const g=wall(HX*2,0,sl,null,[2,2]); g.translate(0,-sl/2,0); g.rotateX(s<0?Math.PI/2+ang:-(Math.PI/2+ang));
        if(s<0) g.rotateY(Math.PI); g.translate(0,(WH+RIDGE)/2,ZM+s*hw/2); RG.push(g);
        for(let x=-HX+6;x<HX;x+=12){ const sg=new THREE.PlaneGeometry(7,4.2); sg.rotateX(Math.PI/2); sg.rotateX(s*ang); sg.translate(x,RIDGE-(RIDGE-WH)*.35-.12,ZM+s*hw*.35); SG.push(sg); } }
      const rm=mesh(merge(RG),L(0x8a8f8f,{map:X.corr,side:THREE.DoubleSide,emissive:0x2e3234,userData:{k:'techo'}}),{rs:false}); rm.userData.muro=1; mesh(merge(SG),new THREE.MeshBasicMaterial({color:0xe9f2f7,side:THREE.DoubleSide,userData:{luz:1}}),{rs:false});
      // cabriadas
      const TG=[]; const bar=(z0,y0,z1,y1,t=.22)=>{ const l=Math.hypot(z1-z0,y1-y0); TG.push(B(.22,t,l,0,(y0+y1)/2,(z0+z1)/2,-Math.atan2(y1-y0,z1-z0),0,0)); };
      bar(ZB+1,WH-.2,ZF-1,WH-.2,.3); bar(ZB+1,WH-.2,ZM,RIDGE-.5,.3); bar(ZM,RIDGE-.5,ZF-1,WH-.2,.3);
      for(let i=1;i<8;i++){ const z=ZB+1+i*(ZM-ZB-1)/8, y=WH-.2+(RIDGE-.5-WH+.2)*i/8; bar(z,WH-.2,z,y,.14); if(i<8) bar(z,WH-.2,ZB+1+(i+1)*(ZM-ZB-1)/8,WH-.2+(RIDGE-.5-WH+.2)*(i+1)/8,.12);
        const z2=ZF-1-i*(ZF-1-ZM)/8; bar(z2,WH-.2,z2,y,.14); bar(z2,WH-.2,ZF-1-(i+1)*(ZF-1-ZM)/8,WH-.2+(RIDGE-.5-WH+.2)*(i+1)/8,.12); }
      const tgeo=merge(TG), tm=new THREE.InstancedMesh(tgeo,steel,COLS.length); COLS.forEach((x,i)=>{ tm.setMatrixAt(i,new THREE.Matrix4().makeTranslation(x,0,0)); }); H.add(tm);
      const PG=[]; for(let k=0;k<=6;k++){ for(const s of [-1,1]){ const f=k/6, z=ZM+s*(hw-1)*f, y=RIDGE-.5-(RIDGE-.5-WH+.2)*f+.25; PG.push(B(HX*2,.18,.12,0,y,z)); } } mesh(merge(PG),steel,{rs:false});
      // caños y conducto a lo largo de la pared del fondo
      const DG=[C(.35,.35,HX*2,0,10.3,ZB+.8,0,Math.PI/2,14),C(.12,.12,HX*2,0,9.6,ZB+.5,0,Math.PI/2,8),C(.12,.12,HX*2,0,9.3,ZF-.5,0,Math.PI/2,8)];
      for(let x=-HX+4;x<HX;x+=6) DG.push(B(.08,.7,.8,x,9.9,ZB+.55));
      mesh(merge(DG),L(0x7a7f80)); }
    // lámparas colgadas
    { const LG=[], BG2=[]; for(const x of COLS) for(const z of [ZM-14,ZM,ZM+14]){ const y=RIDGE-1-Math.abs(z-ZM)*.15, ly=11.8;
        LG.push(C(.015,.015,y-ly-.2,x,(y+ly+.2)/2,z,0,0,4),new THREE.ConeGeometry(.6,.45,14,1,true).translate(x,ly,z)); BG2.push(new THREE.CircleGeometry(.45,12).rotateX(Math.PI/2).translate(x,ly-.21,z)); }
      const lm=mesh(merge(LG),L(0x3c4446,{side:THREE.DoubleSide}),{rs:false}); mesh(merge(BG2),new THREE.MeshBasicMaterial({color:0xfff3d6,userData:{luz:2}}),{rs:false}); }
    // cuadros y bandera en la pared del fondo
    { const fx=[-42,-24,24,42,-30,30], fz=[ZB+.12,ZB+.12,ZB+.12,ZB+.12,ZF-.12,ZF-.12];
      fx.forEach((x,i)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(i===1?10.8:9,i===1?7.2:6.75),i===1?new THREE.MeshPhongMaterial({map:X.port,emissive:0xffffff,emissiveMap:X.port,emissiveIntensity:.3,shininess:12,specular:0x222222}):new THREE.MeshLambertMaterial({map:X.post[i]})); m.position.set(x,i===1?5:6.2,fz[i]); if(fz[i]>0) m.rotation.y=Math.PI; H.add(m); m.userData.cuadro=1;
        const lamp=B(1.6,.12,.3,x,9.75,fz[i]+(fz[i]>0?-.35:.35)); mesh(lamp,dark); });
      const f=new THREE.Mesh(new THREE.PlaneGeometry(8.4,5.6),new THREE.MeshLambertMaterial({color:0xffffff})); f.position.set(0,6.4,ZB+.14); H.add(f); baseScene.flag=f; f.userData.still=1;
      mesh(merge([B(9.2,.18,.14,0,9.3,ZB+.22),B(9.2,.12,.12,0,3.5,ZB+.22)]),dark); }
    // utilería: cajones, munición, estanterías, tambores, sacos, jeep, catres, cables
    props(H,X); try{ frente(H,mesh); }catch(e){ console.warn('frente',e); }
    return H; }

  // Pared del frente (30/12/2026): estaba vacía. Letrero pintado, apliques con su charco de luz, casilleros, orugas de repuesto colgadas, ruedas, tablero y banco
  function frente(H,mesh){ const Z=ZF-.14, en=window.LANG==='en', st=[], ol=[], ne=[], mad=[], gris=[], roj=[], cla=[];
    // letrero en la chapa, gastado
    { const [c,x]=cv(1024,256); x.fillStyle='#d9d2bd'; x.textAlign='center'; x.textBaseline='middle'; x.font='800 92px "Saira Condensed",Arial,sans-serif'; x.fillText(en?'ARMOURED WORKSHOP':'TALLER DE BLINDADOS',512,72,1000); x.font='800 104px "Saira Condensed",Arial,sans-serif'; x.fillText(en?'BAY 2':'NAVE 2',512,188); x.globalCompositeOperation='destination-out'; for(let i=0;i<1500;i++){ x.globalAlpha=rnd()*.7; x.fillRect(rnd()*1024,rnd()*256,1+rnd()*5,1+rnd()*14); }
      const m=new THREE.Mesh(new THREE.PlaneGeometry(10.6,2.65),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),color:0x8f8a7c,transparent:true,opacity:.8,depthWrite:false,userData:{luz:1}})); m.position.set(0,7.7,Z); m.rotation.y=Math.PI; m.userData.muro=1; H.add(m); }
    // apliques: brazo, pantalla y luz sobre la pared
    { const [c,x]=cv(128,128), im=x.createImageData(128,128); for(let j=0;j<128;j++) for(let i=0;i<128;i++){ const v=j/127, u=(i-63.5)/63.5, an=.16+.8*Math.sqrt(v), q=Math.max(0,1-(u/an)**2), k=q*q*Math.min(1,v*9)*Math.pow(1-v,1.3)*.85, o=(j*128+i)*4; im.data[o]=255*k; im.data[o+1]=205*k; im.data[o+2]=135*k; im.data[o+3]=255; } x.putImageData(im,0,0); const LZ=[], FO=[];
      for(const X0 of [-48,-36,-24,-12,0,12,24,36,48]){ const q=X0+6*0; if(Math.abs(Math.abs(q)-30)<4) continue; ne.push(B(.05,.05,.7,q,5.75,Z-.35),C(.07,.07,.06,q,5.75,Z-.05,Math.PI/2,0,10),new THREE.ConeGeometry(.34,.3,16,1,true).translate(q,5.58,Z-.72)); FO.push(new THREE.SphereGeometry(.09,10,8).translate(q,5.46,Z-.72)); LZ.push(new THREE.PlaneGeometry(6.4,5.6).rotateY(Math.PI).translate(q,2.95,Z+.02)); }
      mesh(merge(FO),new THREE.MeshBasicMaterial({color:0xffe9c0,userData:{luz:2}}),{rs:false}); const m=mesh(merge(LZ),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,userData:{luz:1}}),{rs:false}); m.userData.muro=1; }
    // casilleros
    for(let i=0;i<9;i++){ const x=-21.4+i*.78; if(Math.abs(x+18)<.55) continue; const a=i===3||i===6?.5:0; ol.push(B(.74,2.05,.55,x,1.1,Z-.32)); (i%4===2?gris:ol).push(B(.68,1.9,.03,x-(a?Math.sin(a)*-.05:0),1.12,Z-.61)); for(let k=0;k<4;k++) ne.push(B(.34,.02,.012,x,1.78+k*.055,Z-.63)); ne.push(B(.03,.14,.03,x+.26,1.12,Z-.635)); }
    for(const x of [-20.8,-16.2]) cla.push(B(.5,.3,.4,x,2.28,Z-.32)); cla.push(C(.17,.19,.2,-19.4,2.23,Z-.32,0,0,12));   // cajas y un casco arriba
    // orugas de repuesto colgadas de una viga, en curva
    { st.push(B(6.2,.16,.16,17.6,3.75,Z-.5)); for(const x of [14.6,20.6]) st.push(B(.14,3.8,.14,x,1.9,Z-.5),B(.5,.08,1,x,.05,Z-.5));
      for(let t=0;t<5;t++){ const x=15.4+t*1.1, n=11+(t*7)%4; for(let i=0;i<n;i++){ const y=3.6-i*.245; ne.push(B(.52,.2,.07,x,y,Z-.62),B(.46,.05,.05,x,y,Z-.68)); st.push(C(.028,.028,.6,x,y-.12,Z-.62,0,Math.PI/2,6)); } ne.push(B(.52,.07,.24,x,3.86,Z-.52)); } }
    // ruedas de rodaje apoyadas y apiladas
    { const rueda=(x,y,z,rx,ry)=>{ const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,0,'YXZ')).setPosition(x,y,z); for(const [r,h,L0,q] of [[.44,.24,ne,20],[.36,.26,ol,20],[.13,.34,st,12]]){ const g=new THREE.CylinderGeometry(r,r,h,q); g.applyMatrix4(m); L0.push(g); } for(let k=0;k<6;k++){ const g=new THREE.CylinderGeometry(.045,.045,.275,8); g.translate(Math.cos(k*1.047)*.24,0,Math.sin(k*1.047)*.24); g.applyMatrix4(m); ne.push(g); } };
      for(let i=0;i<6;i++) rueda(-46.2+i*.95,.43,Z-.42,Math.PI/2-.22,0); for(let i=0;i<3;i++) for(let k=0;k<3-i%2;k++) rueda(-40.2+i*1.05,.14+k*.27,Z-1.1,0,k); for(let i=0;i<4;i++) rueda(38+i*.95,.43,Z-.42,Math.PI/2-.22,0); }
    // banco con tablero de herramientas
    { const x=8.4; mad.push(B(4.4,.1,.95,x+1.6,1,Z-.6),B(4.4,.06,.8,x+1.6,.3,Z-.6),B(4.4,1.5,.05,x+1.6,2.2,Z-.06)); for(const a of [-.45,3.65]) for(const b of [-.2,-1]) mad.push(B(.1,1,.1,x+a,.5,Z+b));
      for(let i=0;i<7;i++){ const X1=x-.2+i*.6, h=.4+((i*5)%4)*.13; st.push(B(.045,h,.03,X1,2.62-h/2,Z-.11)); (i%3===1?roj:st).push(i%2?B(.17,.1,.04,X1,2.62,Z-.11):new THREE.TorusGeometry(.065,.022,6,12).translate(X1,2.62,Z-.11)); }
      ol.push(B(.34,.2,.24,x+.1,1.16,Z-.75),B(.12,.22,.34,x+.1,1.3,Z-.8)); roj.push(B(.62,.3,.34,x+2.9,1.2,Z-.55)); cla.push(C(.1,.1,.24,x+1.7,1.17,Z-.6,0,0,12),C(.1,.1,.24,x+1.95,1.17,Z-.5,0,0,12)); st.push(C(.14,.14,.1,x+1.1,1.1,Z-.7,0,0,14),C(.05,.05,.5,x+1.15,1.1,Z-.6,0,1.3,8)); }
    // manguera de incendio y tablero eléctrico con su caño
    { roj.push(B(1.1,1.1,.26,-10.4,1.9,Z-.13)); cla.push(new THREE.TorusGeometry(.33,.09,8,20).translate(-10.4,1.9,Z-.3)); gris.push(B(.9,1.3,.25,-26,2,Z-.13),B(.5,.7,.2,-25,2.3,Z-.1)); st.push(C(.035,.035,6.6,-26,5.9,Z-.08),C(.035,.035,6.9,-25,6,Z-.08)); }
    for(const [G,c] of [[st,0x7e8386],[ol,0x59633f],[ne,0x232527],[mad,0x8a6a44],[gris,0x8b9193],[roj,0xa8261d],[cla,0xb9ab86]]) mesh(merge(G),L(c),{cs:true}); }

  function props(H,X){ const red=L(0xb4231c);
    const real=window.HANGAR_REAL&&HANGAR_REAL.on(), crM=X.cr.map(t=>new THREE.MeshLambertMaterial({map:t})), BOX=new THREE.BoxGeometry(1,1,1);
    const pile=[[],[],[],[]], keep=(x,z)=>!(Math.abs(x)<9&&Math.abs(z)<8)&&!(x>-14&&x<1&&z<-23)&&!(x<-9&&x>-18&&z>-17&&z<-9)&&!(Math.abs(z)<12&&Math.abs(x)>48)&&!(x>-12&&x<-3&&z>-12&&z<-6);
    const stack=(x,z,ry,nx,nz,ny,k)=>{ for(let a=0;a<nx;a++) for(let b=0;b<nz;b++){ const hgt=ny-((a+b)%2&&ny>1?1:0); for(let c=0;c<hgt;c++){ const s=k<2?[1.2,.8,.9]:[1.0,.5,.6];
          const lx=(a-(nx-1)/2)*s[0]*1.04, lz=(b-(nz-1)/2)*s[2]*1.06, px=x+Math.cos(ry)*lx+Math.sin(ry)*lz, pz=z-Math.sin(ry)*lx+Math.cos(ry)*lz; if(!keep(px,pz)) continue;
          pile[(k+c)%2+(k<2?0:2)].push([px,s[1]/2+c*s[1],pz,ry+(rnd()-.5)*.12,s]); } } };
    for(const [x,z,ry,nx,nz,ny,k] of [[-52,-31,0,4,2,3,0],[-46,-32,.1,3,2,2,2],[-34,-32,0,3,1,2,0],[-20,-31.5,0,2,2,3,2],[8,-32,0,3,2,2,1],[14,-31,.05,4,1,3,2],[28,-32,0,3,2,3,0],[34,-31,0,2,2,2,2],
      [50,-30,Math.PI/2,3,2,3,1],[-55,-20,Math.PI/2,3,2,2,0],[54,-19,Math.PI/2,2,2,3,2],[-52,22,0,4,2,2,0],[-40,23,0,3,1,3,2],[12,23,0,2,2,2,1],[26,22.5,0,3,2,2,2],[46,23,0,4,2,3,0],[54,17,Math.PI/2,3,2,2,2],
      [-24,-17,.3,2,2,2,2],[20,-18,-.2,2,1,2,0],[-18,17,.2,2,2,1,2]]) stack(x,z,ry,nx,nz,ny,k);
    pile.forEach((L2,i)=>{ if(!L2.length) return; if(real){ HANGAR_REAL.cajones(H,L2,i); return; } const im=new THREE.InstancedMesh(BOX,crM[i],L2.length), o=new THREE.Object3D();
      L2.forEach((p,j)=>{ o.position.set(p[0],p[1],p[2]); o.rotation.set(0,p[3],0); o.scale.set(...p[4]); o.updateMatrix(); im.setMatrixAt(j,o.matrix); }); im.castShadow=im.receiveShadow=true; H.add(im); });
    // estanterías con cajas
    { const ES=[[],[],[],[]], LT=[], BI=[]; const RG=[], KG=[], rk=(x,z,ry)=>{ const G=[], K=[]; for(const sx of [-1,1]) for(const sz of [-1,1]) G.push(B(.08,4.2,.08,sx*1.9,2.1,sz*.55));
        for(let i=0;i<4;i++){ const y=.25+i*1.25; if(real){ for(let k=0;k<4;k++){ const q=rnd(); if(q<.5){ const h=.4+rnd()*.35, a=ry+(rnd()-.5)*.16, lx=-1.38+k*.93, c=Math.cos(ry), s=Math.sin(ry); (ES[q<.17?0:q<.3?1:q<.42?2:3]).push([x+c*lx,y+.03+h/2,z-s*lx,a,[.6+rnd()*.22,h,.62+rnd()*.2]]); } else if(q<.68) for(let n=0;n<5;n++) LT.push([x+Math.cos(ry)*(-1.6+k*.93+(n%3)*.21),y+.17,z-Math.sin(ry)*(-1.6+k*.93)+(n>2?.24:0)]); else if(q<.86) for(let n=0;n<3;n++) BI.push([x+Math.cos(ry)*(-1.62+k*.93+n*.2),y+.27,z-Math.sin(ry)*(-1.62+k*.93),ry]); } }
          G.push(B(3.9,.05,1.2,0,y,0),B(3.9,.12,.05,0,y+.06,.58),B(3.9,.12,.05,0,y+.06,-.58));
          if(!real) for(let k=0;k<4;k++) if(rnd()<.78){ const w=.5+rnd()*.35, h=.35+rnd()*.5; K.push(B(w,h,.7+rnd()*.3,-1.4+k*.95,y+.03+h/2,0,0,(rnd()-.5)*.2,0)); } }
        const m=new THREE.Matrix4().makeRotationY(ry).setPosition(x,0,z); for(const g of G){ g.applyMatrix4(m); RG.push(g); } for(const g of K){ g.applyMatrix4(m); KG.push(g); } };
      for(const x of [-8,-2,40,46]) rk(x,-34.4,0); for(const x of [-6,0,6]) rk(x,26.6,Math.PI);
      for(const [G,c] of [[RG,0x2f5a7a],[KG,0xa98a5c]]) if(G.length){ const m=new THREE.Mesh(merge(G),L(c)); m.castShadow=m.receiveShadow=true; H.add(m); }
      ES.forEach((q,i)=>{ if(q.length) HANGAR_REAL.cajones(H,q,i); }); const O=new THREE.Object3D();
      if(LT.length){ const im=new THREE.InstancedMesh(merge([C(.09,.09,.26,0,0,0,0,0,14),C(.095,.095,.02,0,.12,0,0,0,14),C(.095,.095,.02,0,-.12,0,0,0,14)]),L(0xffffff),LT.length), co=[0x6d7480,0x8a3a2a,0x4f5b3e,0xb8923c]; LT.forEach((p,i)=>{ O.position.set(...p); O.rotation.set(0,i,0); O.updateMatrix(); im.setMatrixAt(i,O.matrix); im.setColorAt(i,new THREE.Color(co[(i/5|0)%4])); }); im.castShadow=im.receiveShadow=true; H.add(im); }
      if(BI.length){ const im=new THREE.InstancedMesh(merge([B(.16,.44,.34),B(.03,.05,.24,0,.25,0),C(.03,.03,.07,0,.24,.13,.5,0,8),B(.17,.03,.28,0,.08,0,.78,0,0),B(.17,.03,.28,0,.08,0,-.78,0,0)]),L(0x4d5735),BI.length); BI.forEach((p,i)=>{ O.position.set(p[0],p[1],p[2]); O.rotation.set(0,p[3],0); O.updateMatrix(); im.setMatrixAt(i,O.matrix); }); im.castShadow=im.receiveShadow=true; H.add(im); } }
    // tambores
    { const pos=[]; for(const [x,z,n] of [[-57,-8,6],[57,15,5],[-14,22,4],[52,-26,6],[-50,-26,4]]) for(let i=0;i<n;i++) pos.push([x+(i%3)*.68,.45+(i>=3?.9:0),z+((i/3|0)%2)*.1+(i%2)*.0]);
      const geo=new THREE.CylinderGeometry(.3,.3,.9,14), cols=[0x4f5b3e,0x2d5070,0x8a3a2a];
      cols.forEach((c,k)=>{ const P=pos.filter((p,i)=>i%3===k); const im=new THREE.InstancedMesh(geo,L(c),P.length), m=new THREE.Matrix4(); P.forEach((p,i)=>{ m.makeTranslation(...p); im.setMatrixAt(i,m); }); im.castShadow=im.receiveShadow=true; H.add(im); }); }
    // sacos terreros
    { const g=new THREE.SphereGeometry(.42,8,5); g.scale(1.45,.55,.8); const P=[];
      const bags=(x,z,n,ry,rows)=>{ for(let r=0;r<rows;r++) for(let i=0;i<n-r%2;i++){ const lx=(i-(n-1)/2+(r%2)*.5)*1.15; P.push([x+Math.cos(ry)*lx,.22+r*.4,z-Math.sin(ry)*lx,ry]); } };
      bags(-44,-22,6,0,3); bags(38,18,5,.4,2); bags(-30,18,4,-.2,2);
      const im=new THREE.InstancedMesh(g,L(0xb7a57c),P.length), o=new THREE.Object3D(); P.forEach((p,i)=>{ o.position.set(p[0],p[1],p[2]); o.rotation.set(0,p[3],0); o.updateMatrix(); im.setMatrixAt(i,o.matrix); }); im.castShadow=im.receiveShadow=true; H.add(im); }
    // jeep
    if(real&&window.VEH30&&VEH30.I_CAM!=null&&typeof carMesh==='function'){ const o=carMesh((VEH30.I_CAM<<4)|2), g=new THREE.Group(); g.position.set(-25,0,-24.5); g.rotation.y=.55; g.userData.sk=1; g.add(o); o.traverse(q=>{ if(q.isMesh) q.castShadow=q.receiveShadow=true; }); H.add(g); try{ g.updateMatrixWorld(true); if(window.fundir) fundir(g); }catch(e){} }   // camión de verdad en vez del jeep de cajas
    else { const j=new THREE.Group(); j.position.set(-24,0,-24); j.rotation.y=.55; H.add(j); const ol=L(0x4f5634), tire=L(0x1d1d1d), J=[], T2=[];
      J.push(B(1.6,.55,3.3,0,.85,0),B(1.5,.36,1.1,0,1.28,1.05),B(1.66,.06,.06,0,1.25,1.65),B(1.7,.08,3.4,0,.6,0));
      for(const s of [-1,1]) J.push(B(.32,.08,.9,s*.78,1.04,1.1),B(.32,.08,.9,s*.78,1.04,-1.2),B(.05,.65,.05,s*.7,1.5,.5));
      J.push(B(1.4,.05,.05,0,1.83,.5),B(1.4,.6,.05,0,1.55,.5,-.1),B(1.4,.08,1.3,0,1.07,-.6),B(.5,.45,.12,0,1.0,-1.72));
      for(const [x,z] of [[-.75,1.05],[.75,1.05],[-.75,-1.05],[.75,-1.05]]) T2.push(C(.38,.38,.28,x,.38,z,0,Math.PI/2,14)); T2.push(C(.38,.38,.24,0,1.05,-1.78,Math.PI/2,0,14));
      for(const [g,m] of [[merge(J),ol],[merge(T2),tire]]){ const o=new THREE.Mesh(g,m); o.castShadow=o.receiveShadow=true; j.add(o); }
      const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.5),new THREE.MeshLambertMaterial({color:0x8fa4b0,transparent:true,opacity:.45})); gl.position.set(0,1.55,.52); gl.rotation.x=-.1; j.add(gl); }
    // catres, banco, carrito de herramientas
    { const CG=[], MG=[]; for(const [x,z,ry] of [[-38,-28,0],[-36,-28,0],[22,-27,.1]]){ const m=new THREE.Matrix4().makeRotationY(ry).setPosition(x,0,z);
        const a=[B(.8,.06,1.9,0,.45,0)], b=[]; for(const sx of [-1,1]) for(const sz of [-1,1]) b.push(B(.05,.45,.05,sx*.36,.22,sz*.88)); a.push(B(.6,.12,.3,0,.53,-.7));
        a.forEach(g=>{ g.applyMatrix4(m); MG.push(g); }); b.forEach(g=>{ g.applyMatrix4(m); CG.push(g); }); }
      const c1=new THREE.Mesh(merge(MG),new THREE.MeshLambertMaterial({map:X.cot})), c2=new THREE.Mesh(merge(CG),L(0x3c3f3a)); for(const o of [c1,c2]){ o.castShadow=o.receiveShadow=true; H.add(o); } }
    { const t=new THREE.Group(); t.position.set(10,0,-11.6); t.rotation.y=-.3; H.add(t); const G=[B(.9,.7,.5,0,.55,0),B(.94,.04,.54,0,.92,0),B(.6,.04,.04,0,1.1,-.25)], W=[];
      for(const s of [-1,1]){ G.push(B(.04,.24,.04,s*.3,1.0,-.25)); for(const z of [-.18,.18]) W.push(C(.08,.08,.06,s*.42,.1,z,0,Math.PI/2,10)); }
      const a=new THREE.Mesh(merge(G),red), b=new THREE.Mesh(merge(W),L(0x1d1d1d)); for(const o of [a,b]){ o.castShadow=true; t.add(o); } }
    // proyectiles parados al lado del lugar del tanque
    { const g=merge([C(.055,.055,.55,0,.275,0,0,0,10),C(.055,.012,.28,0,.69,0,0,0,10)]); const P=[]; for(let i=0;i<10;i++) P.push([9.4+(i%5)*.15,0,-4+(i/5|0)*.15]);
      const im=new THREE.InstancedMesh(g,L(0xb08a3c),P.length), m=new THREE.Matrix4(); P.forEach((p,i)=>{ m.makeTranslation(...p); im.setMatrixAt(i,m); }); im.castShadow=true; H.add(im); }
    // cables tirados en el piso
    { const TG=[]; for(const pts of [[[-18,-34],[-14,-20],[-9,-12],[-4,-7.5]],[[18,-34],[16,-24],[12,-12],[6,-7]],[[-36,26],[-30,18],[-20,12],[-10,8]],[[33,-34],[28,-22],[24,-14]],[[44,26],[36,15],[30,6],[26,-2]]]){
        const c=new THREE.CatmullRomCurve3(pts.map(([x,z],i)=>new THREE.Vector3(x+(i%2?rnd()*5-2.5:rnd()*2-1),.02,z+(i%2?rnd()*4-2:0)))); TG.push(new THREE.TubeGeometry(c,48,.022,5)); }
      const m=new THREE.Mesh(merge(TG),L(0x34342f)); m.receiveShadow=true; H.add(m); }
    // cartelitos de seguridad
    { const [c,x]=cv(256,128); x.fillStyle='#f0d23a'; x.fillRect(0,0,256,128); x.fillStyle='#111'; x.fillRect(6,6,244,116); x.fillStyle='#f0d23a'; x.fillRect(12,12,232,104);
      x.fillStyle='#111'; x.font='bold 30px Arial,sans-serif'; x.textAlign='center'; x.fillText('¡ATENCIÓN!',128,58); x.font='bold 22px Arial,sans-serif'; x.fillText('PUENTE GRÚA',128,92);
      const m=new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c)}); for(const [px,pz,ry] of [[-30,ZB+.6,0],[18,ZB+.6,0],[-18,ZF-.6,Math.PI]]){ const s=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.8),m); s.position.set(px+.0,2.4,pz+(ry?-.12:.12)); s.rotation.y=ry; H.add(s); } }
  }

  // ================= escena =================
  baseScene=function(){
    const sc=new THREE.Scene(); sc.background=new THREE.Color(0xc7d3dc); sc.fog=new THREE.Fog(0xc7d3dc,110,420);
    sc.add(new THREE.HemisphereLight(0xe6edf2,0x5e5a52,.55)); sc.add(new THREE.AmbientLight(0xfff4e0,.16));
    // luz de los lucernarios: de arriba, apenas inclinada; sombras solo alrededor del tanque
    const sun=new THREE.DirectionalLight(0xfff3df,.78); sun.position.set(9,40,7); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:80}); sun.shadow.bias=-.0006; sc.add(sun);
    const fill=new THREE.DirectionalLight(0xdfe8f0,.28); fill.position.set(-30,12,-20); sc.add(fill);                     // luz de los portones
    build(sc); return sc; };
  window.HANGAR={box:{x:HX-2.5,z0:ZB+2.5,z1:ZF-2,y:10.6},build};

  // ================= cámara del garaje: no sale de la nave =================
  hgRender=function(dt){
    const H=hgInit(); if(!H.obj) return false;
    H.idle+=dt; if(H.idle>10&&!H.drag) H.yaw+=dt*.1;
    const M=H.obj.T.m, R=Math.max(8,M.L*1.45+4.5)*H.zoom, w=innerWidth, h=innerHeight, cp=Math.cos(H.pitch), b=HANGAR.box;
    let x=Math.sin(H.yaw)*R*cp, y=Math.max(.4,Math.sin(H.pitch)*R+1.2), z=Math.cos(H.yaw)*R*cp;
    x=Math.max(-b.x,Math.min(b.x,x)); z=Math.max(b.z0,Math.min(b.z1,z)); y=Math.min(b.y,y);
    H.cam.aspect=w/h; H.cam.position.set(x,y,z); H.cam.lookAt(0,M.H*.45,0);
    H.cam.setViewOffset(w,h,w>900?w*.1:0,h*.06,w,h); H.cam.updateProjectionMatrix();
    const sm=renderer.shadowMap.enabled; renderer.shadowMap.enabled=true; renderer.render(H.sc,H.cam); renderer.shadowMap.enabled=sm; return true; };
})();
