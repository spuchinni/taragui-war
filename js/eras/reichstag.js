/* ---------- Reichstag (Berlín, abril de 1945), hecho por código ----------
   19/12/2026, pedido de Sebastián ("¿y este qué es?": salía como un bloque de departamentos con una media esfera verde encima).
   Referencias solo para mirar: "Prewar Reichstag" de ulyssemauger y "Reichstag (low poly)" de vonBerlichingen (Sketchfab).
   Real: 137 × 94 m; acá a la escala del mapa (96 × 62 m, ~0,7). Piedra arenisca, planta baja almohadillada, dos pisos de ventanales
   en arco entre pilastras, 4 torres cuadradas en las esquinas con remates, pórtico de 6 columnas corintias con frontón y la
   inscripción "DEM DEUTSCHEN VOLKE" (1916) sobre una escalinata, pabellones en el medio de los costados y la cúpula de hierro y
   vidrio que en 1945 era solo el esqueleto (incendio de 1933 y bombardeos). Hollín, impactos, escombros y sacos terreros.
   El frente mira a -z (hacia el centro del mapa). Choque: bloques en pierObs; las mallas van a houseMeshes. Indestructible. */
(function(){
  let T=null;
  const mk=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; try{ t.anisotropy=renderer.capabilities.getMaxAnisotropy(); }catch(e){} return t; };
  const R=Math.random;
  function stone(x,w,h,base){ x.fillStyle=base||'#b3a789'; x.fillRect(0,0,w,h);
    for(let i=0;i<2200;i++){ const g=R()*50|0; x.fillStyle=`rgba(${120+g},${110+g},${88+g},.13)`; x.fillRect(R()*w,R()*h,1+R()*3,1+R()*2); }
    x.strokeStyle='rgba(70,62,48,.22)'; x.lineWidth=1; for(let y=0;y<h;y+=10){ x.beginPath(); x.moveTo(0,y+.5); x.lineTo(w,y+.5); x.stroke(); for(let X=(y/10%2)*14;X<w;X+=28){ x.beginPath(); x.moveTo(X+.5,y); x.lineTo(X+.5,y+10); x.stroke(); } } }
  function soot(x,w,h,n){ for(let i=0;i<n;i++){ const X=R()*w, L=h*(.15+R()*.5), Y=R()*h, g=x.createLinearGradient(0,Y,0,Y-L); g.addColorStop(0,'rgba(28,24,20,.5)'); g.addColorStop(1,'rgba(28,24,20,0)'); x.fillStyle=g; x.fillRect(X,Y-L,8+R()*24,L); } }
  function pits(x,w,h,n){ for(let i=0;i<n;i++){ const X=R()*w, Y=R()*h, r=1+R()*3.5; x.fillStyle='rgba(55,48,38,.65)'; x.beginPath(); x.arc(X,Y,r,0,7); x.fill(); x.fillStyle='rgba(215,205,180,.3)'; x.beginPath(); x.arc(X+r*.4,Y+r*.4,r*.45,0,7); x.fill(); } }
  function mats(){ if(T) return T; T={};
    // fachada: 2 tramos de 7 m × 21 m (256 × 384 px; 18,3 px/m)
    const PX=256/14, PY=384/21, yy=m=>384-m*PY;
    T.fac=mk(256,384,(x,w,h)=>{ stone(x,w,h);
      for(let m=.7;m<5.5;m+=.7){ x.fillStyle='rgba(60,52,40,.45)'; x.fillRect(0,yy(m)-1,w,2.2); }                            // almohadillado de la planta baja
      const band=(a,b,c)=>{ x.fillStyle=c||'#c3b898'; x.fillRect(0,yy(b),w,(b-a)*PY); x.fillStyle='rgba(50,42,30,.5)'; x.fillRect(0,yy(a)-2,w,2); x.fillStyle='rgba(255,245,220,.25)'; x.fillRect(0,yy(b),w,1.5); };
      band(5.5,6.2); band(13,13.8); band(19.4,21,'#bdb293');
      for(let X=0;X<w;X+=7){ x.fillStyle='rgba(0,0,0,.35)'; for(let k=0;k<w;k+=6) x.fillRect(k,yy(19.6),3,4); }             // dentículos
      for(const b of [0,1]){ const cx=(b*7+3.5)*PX;
        for(const px of [b*7, b*7+7]){ const X=px*PX; x.fillStyle='#bfb495'; x.fillRect(X-8,yy(19.4),16,(19.4-6.2)*PY); x.fillStyle='rgba(60,50,36,.35)'; x.fillRect(X+7,yy(19.4),2,(19.4-6.2)*PY);
          x.fillStyle='#cdc2a2'; x.fillRect(X-10,yy(13.6),20,10); x.fillRect(X-11,yy(19.4),22,12); }                           // pilastras con capiteles
        const win=(x0,y0,ww,hh,arch,broken)=>{ const X=cx-ww/2*PX, Y=yy(y0+hh), W=ww*PX, H=hh*PY;
          x.fillStyle='#c8bd9d'; x.beginPath(); if(arch){ x.moveTo(X-5,yy(y0)); x.lineTo(X-5,Y+W/2); x.arc(cx,Y+W/2,W/2+5,Math.PI,0); x.lineTo(X+W+5,yy(y0)); } else x.rect(X-5,Y-5,W+10,H+5); x.fill();
          x.fillStyle=broken?'#0d0b09':'#1c1a18'; x.beginPath(); if(arch){ x.moveTo(X,yy(y0)); x.lineTo(X,Y+W/2); x.arc(cx,Y+W/2,W/2,Math.PI,0); x.lineTo(X+W,yy(y0)); } else x.rect(X,Y,W,H); x.fill();
          if(!broken){ x.strokeStyle='rgba(70,62,52,.9)'; x.lineWidth=2; x.beginPath(); x.moveTo(cx,Y+(arch?2:0)); x.lineTo(cx,yy(y0)); x.moveTo(X,Y+H*.45); x.lineTo(X+W,Y+H*.45); x.stroke();
            for(let i=0;i<3;i++){ x.fillStyle='rgba(120,140,150,.25)'; x.fillRect(X+R()*W*.7,Y+R()*H*.7,4+R()*8,4+R()*10); } }
          x.fillStyle='#cfc4a4'; x.fillRect(X-8,yy(y0)-1,W+16,5);                                                                // alféizar
          const g=x.createLinearGradient(0,Y,0,Y-H*1.4); g.addColorStop(0,'rgba(22,18,14,.65)'); g.addColorStop(1,'rgba(22,18,14,0)'); x.fillStyle=g; x.fillRect(X-4,Y-H*1.4,W+8,H*1.4); };  // hollín del incendio
        win(0,1.6,1.7,2.6,true,b===1);
        win(0,7.2,2.7,5.2,true,b===0);
        win(0,14.6,2.2,3.8,false,false);
        const X=cx-1.6*PX, Y=yy(18.9); x.fillStyle='#c9be9e'; x.beginPath(); x.moveTo(X,Y); x.lineTo(cx,Y-14); x.lineTo(X+3.2*PX,Y); x.fill();  // frontoncito sobre la ventana
      }
      soot(x,w,h,10); pits(x,w,h,70);
      x.fillStyle='rgba(20,16,12,.9)'; x.beginPath(); x.ellipse(10.6*PX,yy(11),22,30,.3,0,7); x.fill(); x.fillStyle='rgba(150,138,112,.8)'; x.lineWidth=3; x.strokeStyle='rgba(150,138,112,.8)'; x.stroke();  // boquete de cañonazo
    });
    T.stone=mk(256,256,(x,w,h)=>{ stone(x,w,h); pits(x,w,h,40); soot(x,w,h,6); });
    T.col=mk(128,256,(x,w,h)=>{ x.fillStyle='#bcb092'; x.fillRect(0,0,w,h); for(let i=0;i<16;i++){ x.fillStyle='rgba(60,52,38,.35)'; x.fillRect(i*8,0,2,h); x.fillStyle='rgba(255,245,220,.18)'; x.fillRect(i*8+3,0,2,h); } pits(x,w,h,25); soot(x,w,h,3); });   // fuste estriado
    T.ins=mk(1024,96,(x,w,h)=>{ stone(x,w,h,'#c2b796'); x.fillStyle='#2e2618'; x.font='bold 54px "Times New Roman",serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('DEM   DEUTSCHEN   VOLKE',w/2,h/2+3); pits(x,w,h,25); });
    T.roof=mk(128,128,(x,w,h)=>{ x.fillStyle='#4c524c'; x.fillRect(0,0,w,h); for(let y=0;y<h;y+=8){ x.fillStyle='rgba(20,24,22,.4)'; x.fillRect(0,y,w,1); } for(let i=0;i<300;i++){ x.fillStyle=`rgba(${R()<.5?90:30},${R()<.5?100:34},${R()<.5?92:32},.25)`; x.fillRect(R()*w,R()*h,2+R()*6,1+R()*3); } });
    T.bal=mk(128,32,(x,w,h)=>{ x.fillStyle='#bdb193'; x.fillRect(0,0,w,h); x.fillStyle='#1e1b17'; for(let X=4;X<w;X+=12){ x.beginPath(); x.ellipse(X+4,h/2+2,2.6,9,0,0,7); x.fill(); } x.fillStyle='#c8bd9d'; x.fillRect(0,0,w,6); x.fillRect(0,h-5,w,5); });
    const L=t=>new THREE.MeshLambertMaterial({map:t});
    T.facM=L(T.fac); T.stM=L(T.stone); T.colM=L(T.col); T.insM=L(T.ins); T.roofM=L(T.roof);
    T.balM=new THREE.MeshLambertMaterial({map:T.bal,transparent:false});
    T.ironM=new THREE.MeshLambertMaterial({color:0x2b2a27}); T.glassM=new THREE.MeshLambertMaterial({color:0x37434a,side:THREE.DoubleSide});
    T.darkM=new THREE.MeshLambertMaterial({color:0x15130f}); T.sandM=new THREE.MeshLambertMaterial({color:0x8b7d60}); T.flagM=new THREE.MeshLambertMaterial({color:0xb81d16,side:THREE.DoubleSide});
    T.bronzeM=new THREE.MeshLambertMaterial({color:0x50574a});
    return T; }
  function wuv(g,su,sv,y0=0){ g=g.index?g.toNonIndexed():g; const P=g.attributes.position, N=g.attributes.normal, uv=new Float32Array(P.count*2);
    for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i), nx=Math.abs(N.getX(i)), ny=Math.abs(N.getY(i)), nz=Math.abs(N.getZ(i));
      let u,v; if(ny>.7){ u=x/su; v=z/su; } else if(nx>nz){ u=z/su; v=(y-y0)/sv; } else { u=x/su; v=(y-y0)/sv; } uv[i*2]=u; uv[i*2+1]=v; }
    g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); return g; }
  const bag=(du=8,dv=8)=>{ const L=[]; return { L, add(g,su=du,sv=dv,y0=0){ L.push(wuv(g,su,sv,y0)); }, box(w,h,d,x,y,z,su,sv,y0){ const g=new THREE.BoxGeometry(w,h,d); g.translate(x,y,z); this.add(g,su,sv,y0); },
    raw(g){ g=g.index?g.toNonIndexed():g; if(!g.attributes.uv) g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2)); L.push(g); },
    mesh(m){ if(!L.length) return null; const o=new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(L),m); o.castShadow=o.receiveShadow=true; return o; } }; };

  window.reichstag=function(cx,y,cz){
    const M=mats(), grp=new THREE.Group(); grp.position.set(cx,y,cz); grp.userData.ruF=1; worldGroup.add(grp);
    const F=bag(14,21), S=bag(6,6), C=bag(), I=bag(), RF=bag(6,6), BL=bag(3,1.2), IR=bag(), GL=bag(), D=bag(), SB=bag(), BZ=bag();
    const W=96, Dp=62, H=21, hw=W/2, hd=Dp/2, TW=15, TH=30;
    // --- cuerpo, techo y balaustrada ---
    F.box(W-2*TW+2,H,Dp,0,H/2,0);                                                       // largo entre torres (frente y fondo)
    F.box(W,H,Dp-2*TW+2,0,H/2,0);                                                       // costados entre torres
    S.box(W-.6,.5,Dp-.6,0,H+.25,0); RF.box(W-3,1.6,Dp-3,0,H+.9,0);                       // cornisa y techo bajo
    for(const [w,d,x,z] of [[W-2*TW,1,0,-hd+.6],[W-2*TW,1,0,hd-.6],[1,Dp-2*TW,-hw+.6,0],[1,Dp-2*TW,hw-.6,0]]) BL.box(w,1.3,d,x,H+1.15,z,3,1.3,H+.5);
    // --- torres de las esquinas ---
    for(const sx of [-1,1]) for(const sz of [-1,1]){ const x=sx*(hw-TW/2+1.5), z=sz*(hd-TW/2+1.5);
      F.box(TW,H,TW,x,H/2,z);
      S.box(TW+.8,.6,TW+.8,x,H+.3,z);
      F.box(TW-1,TH-H,TW-1,x,H+(TH-H)/2,z,14,21,H-6.2);                                  // piso alto de la torre (vuelve a mostrar los ventanales)
      S.box(TW+.6,.8,TW+.6,x,TH+.4,z); RF.box(TW-2,2.5,TW-2,x,TH+2,z);
      for(const a of [-1,1]) for(const b of [-1,1]){ const px=x+a*(TW/2-.4), pz=z+b*(TW/2-.4);    // pináculos
        S.box(1.4,2.2,1.4,px,TH+1.9,pz); const g=new THREE.ConeGeometry(.65,3.2,4); g.rotateY(Math.PI/4); g.translate(px,TH+4.6,pz); S.add(g); }
      const g=new THREE.CylinderGeometry(.06,.06,6,4); g.translate(x,TH+6,z); IR.raw(g); }
    // --- pabellones del medio en los costados y atrás ---
    for(const sx of [-1,1]){ F.box(2.4,H+2.5,24,sx*(hw+1.2),(H+2.5)/2,0); S.box(3,.6,25,sx*(hw+1.2),H+2.8,0);
      const sh=new THREE.Shape(); sh.moveTo(-12.5,0); sh.lineTo(12.5,0); sh.lineTo(0,4.2); sh.closePath(); const g=new THREE.ExtrudeGeometry(sh,{depth:2.6,bevelEnabled:false}); g.rotateY(Math.PI/2); g.translate(sx*(hw+1.2)-1.3,H+3.1,0); S.add(g); }
    F.box(30,H+2.5,2.4,0,(H+2.5)/2,hd+1.2); S.box(31,.6,3,0,H+2.8,hd+1.2);
    // --- pórtico del frente (-z) ---
    const PW=34, PD=8, PZ=-hd-PD/2, PH=4.6;
    S.box(PW+6,PH,PD+2,0,PH/2,PZ-1);                                                     // podio
    for(let k=0;k<9;k++){ const d=.55; S.box(PW+2,PH-k*d*.92,d*1.3,0,(PH-k*d*.92)/2,-hd-PD-2-k*d*1.3-.6); }   // escalinata
    for(const sx of [-1,1]) S.box(3.5,PH+.9,13,sx*(PW/2+1.5),(PH+.9)/2,-hd-PD-6.5);          // muros de los costados de la escalinata
    const CY=PH, CH=14.4;
    for(let i=0;i<6;i++){ const x=-15+i*6, z=-hd-PD+1;
      const g=new THREE.CylinderGeometry(.82,.95,CH,16,1); g.translate(x,CY+CH/2,z);
      const uv=new Float32Array(g.attributes.position.count*2); const P=g.attributes.position; for(let k=0;k<P.count;k++){ uv[k*2]=(Math.atan2(P.getZ(k)-z,P.getX(k)-x)/Math.PI*.5+.5)*2; uv[k*2+1]=(P.getY(k)-CY)/CH; } g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); C.raw(g);
      S.box(2.3,.7,2.3,x,CY+.35,z);                                                     // basa
      const cap=new THREE.CylinderGeometry(1.3,.85,1.5,8,1); cap.translate(x,CY+CH+.75,z); S.add(cap); S.box(2.6,.4,2.6,x,CY+CH+1.7,z); }   // capitel
    // pilastras en la pared de atrás del pórtico
    for(let i=0;i<6;i++) S.box(1.6,CH,.6,-15+i*6,CY+CH/2,-hd-.3);
    const EY=CY+CH+1.9;
    S.box(PW+1,1.4,PD+.6,0,EY+.7,PZ+.1);                                                // arquitrabe
    S.box(PW+1.6,1.7,PD+1,0,EY+2.25,PZ+.1);                                             // friso
    { const g=new THREE.PlaneGeometry(PW-2,1.5); g.rotateY(Math.PI); g.translate(0,EY+2.25,-hd-PD-.42); const o=new THREE.Mesh(g,M.insM); grp.add(o); houseMeshes.push(o); }   // "DEM DEUTSCHEN VOLKE"
    S.box(PW+2.4,.8,PD+1.6,0,EY+3.5,PZ+.1);                                             // cornisa
    { const sh=new THREE.Shape(); sh.moveTo(-PW/2-1.2,0); sh.lineTo(PW/2+1.2,0); sh.lineTo(0,6); sh.closePath();
      const g=new THREE.ExtrudeGeometry(sh,{depth:PD+1.2,bevelEnabled:false}); g.translate(0,EY+3.9,-hd-PD-.6); S.add(g);       // frontón
      const t=new THREE.Shape(); t.moveTo(-PW/2+.8,.6); t.lineTo(PW/2-.8,.6); t.lineTo(0,5.1); t.closePath(); const g2=new THREE.ExtrudeGeometry(t,{depth:.3,bevelEnabled:false}); g2.translate(0,EY+3.9,-hd-PD-.85); D.raw(g2);   // tímpano (hundido y en sombra)
      for(const sx of [-1,1]){ const g4=new THREE.BoxGeometry(PW/2+2.4,.5,PD+1.8); g4.rotateZ(-sx*Math.atan2(6,PW/2+1.2)); g4.translate(sx*(PW/4+.6),EY+3.9+3.1,PZ+.1); S.add(g4); } }   // cornisas inclinadas
    // ático del pórtico con el grupo escultórico (simplificado) y estatuas en las esquinas
    const statue=(x,yb,z,s)=>{ BZ.box(1.4*s,.5*s,1.2*s,x,yb+.25*s,z); const b=new THREE.CylinderGeometry(.35*s,.6*s,2*s,7); b.translate(x,yb+1.5*s,z); BZ.raw(b);
      const h=new THREE.SphereGeometry(.32*s,7,5); h.translate(x,yb+2.8*s,z); BZ.raw(h); const a=new THREE.BoxGeometry(.18*s,1.6*s,.18*s); a.rotateZ(.5); a.translate(x+.5*s,yb+2.6*s,z); BZ.raw(a); };
    for(const sx of [-1,1]){ S.box(2.2,1.8,2.2,sx*(PW/2+.6),EY+4.8,PZ-2); statue(sx*(PW/2+.6),EY+5.7,PZ-2,1.25); }
    S.box(4,2.4,3,0,EY+11,PZ); statue(0,EY+12.2,PZ,1.5);
    // estatuas sobre las torres (esquinas del frente) y la bandera roja del 30 de abril
    for(const sx of [-1,1]) statue(sx*(hw-TW/2+1.5),TH+3.2,-(hd-TW/2+1.5),1.6);
    { const px=-(hw-TW/2+1.5)+3, pz=-(hd-TW/2+1.5)-3; const g=new THREE.CylinderGeometry(.07,.08,7,5); g.translate(px,TH+6.6,pz); IR.raw(g);
      const fg=new THREE.PlaneGeometry(3,1.9,6,1); const P=fg.attributes.position; for(let k=0;k<P.count;k++){ const u=P.getX(k)+1.5; P.setZ(k,Math.sin(u*1.8)*.25*u/3); } fg.translate(1.5,0,0); fg.translate(px,TH+9.1,pz);
      const f=new THREE.Mesh(fg,M.flagM); grp.add(f); }
    // --- cúpula: tambor cuadrado y el esqueleto de hierro ---
    const DY=H+1.6, DR=14.5, DH=15;
    F.box(30,5.2,30,0,DY+2.6,0,14,21,DY-13.8);
    S.box(31,.6,31,0,DY+5.4,0);
    for(const a of [-1,1]) for(const b of [-1,1]){ S.box(4.5,8.5,4.5,a*13.5,DY+4.25,b*13.5); const g=new THREE.ConeGeometry(2.4,3,4); g.rotateY(Math.PI/4); g.translate(a*13.5,DY+10,b*13.5); S.add(g); }
    { const g=new THREE.CylinderGeometry(DR+.8,DR+1,1.6,32,1,true); g.translate(0,DY+6.4,0); S.add(g); }
    const DB=DY+7.2, prof=t=>({r:DR*Math.pow(Math.cos(t*Math.PI/2),.85)+2.8*t, y:DH*Math.sin(t*Math.PI/2)});
    const NR=16;
    for(let i=0;i<NR;i++){ const a=i/NR*Math.PI*2, pts=[]; for(let k=0;k<=10;k++){ const p=prof(k/10); pts.push(new THREE.Vector3(Math.cos(a)*p.r,DB+p.y,Math.sin(a)*p.r)); }
      IR.raw(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,i%2?.16:.3,4,false)); }
    const lv=[0,.18,.36,.54,.72,.86,1];
    for(const t of lv){ const p=prof(t), g=new THREE.TorusGeometry(p.r,t===0||t===1?.32:.14,4,40); g.rotateX(Math.PI/2); g.translate(0,DB+p.y,0); IR.raw(g); }
    // vidrios que quedaron (pocos y sueltos)
    const rnd=mulberry0?mulberry0(1945430):Math.random;
    for(let j=0;j<lv.length-1;j++) for(let i=0;i<NR;i++){ if(rnd()>.17) continue; const a0=i/NR*Math.PI*2, a1=(i+1)/NR*Math.PI*2, p0=prof(lv[j]), p1=prof(lv[j+1]);
      const v=[[Math.cos(a0)*p0.r,DB+p0.y,Math.sin(a0)*p0.r],[Math.cos(a1)*p0.r,DB+p0.y,Math.sin(a1)*p0.r],[Math.cos(a1)*p1.r,DB+p1.y,Math.sin(a1)*p1.r],[Math.cos(a0)*p1.r,DB+p1.y,Math.sin(a0)*p1.r]];
      const cut=rnd()<.5?.55:1; const q=[v[0],v[1],v[1].map((c,k)=>c+(v[2][k]-c)*cut),v[0].map((c,k)=>c+(v[3][k]-c)*cut*(.4+rnd()*.6))];
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([...q[0],...q[1],...q[2],...q[0],...q[2],...q[3]]),3)); g.computeVertexNormals(); GL.raw(g); }
    // linterna
    { const top=DB+DH, r=2.9; for(let i=0;i<8;i++){ const a=i/8*Math.PI*2, g=new THREE.BoxGeometry(.22,4,.22); g.translate(Math.cos(a)*r,top+2,Math.sin(a)*r); IR.raw(g); }
      const g=new THREE.TorusGeometry(r,.2,4,24); g.rotateX(Math.PI/2); g.translate(0,top+4,0); IR.raw(g);
      for(let i=0;i<8;i++){ const a=i/8*Math.PI*2, pts=[new THREE.Vector3(Math.cos(a)*r,top+4,Math.sin(a)*r),new THREE.Vector3(Math.cos(a)*r*.5,top+5.6,Math.sin(a)*r*.5),new THREE.Vector3(0,top+6.6,0)]; IR.raw(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),5,.12,4,false)); }
      const sp=new THREE.CylinderGeometry(.04,.12,3.4,4); sp.translate(0,top+8.2,0); IR.raw(sp); }
    // el piso de adentro de la cúpula, quemado (se ve por el esqueleto)
    { const g=new THREE.CircleGeometry(DR,24); g.rotateX(-Math.PI/2); g.translate(0,DB+.05,0); D.raw(g); }
    // --- escombros, sacos terreros y barricada ---
    const rr=(a,b)=>a+rnd()*(b-a);
    const chunk=(x,z,s)=>{ const g=new THREE.BoxGeometry(s*rr(.6,1.4),s*rr(.4,.9),s*rr(.6,1.3)); g.rotateY(rr(0,3)); g.rotateX(rr(-.5,.5)); g.translate(x,s*.3,z); S.add(g); };
    for(let i=0;i<70;i++){ const side=i%4, t=rr(-.48,.48); let x,z; if(side<2){ x=t*W; z=(side?1:-1)*(hd+rr(.5,4)); if(!side&&Math.abs(x)<PW/2+4) continue; } else { z=t*Dp; x=(side===2?-1:1)*(hw+rr(.5,4)); if(Math.abs(z)<13) x+=Math.sign(x)*2.4; } chunk(x,z,rr(.5,1.6)); }
    for(let i=0;i<5;i++){ const x=rr(-12,12); for(let k=0;k<3;k++) chunk(x+rr(-2,2),-hd-PD-rr(2,6),rr(.4,1.1)); }   // cascotes en la escalinata
    for(const sx of [-1,1]) for(let row=0;row<3;row++) for(let k=0;k<7;k++){ const g=new THREE.BoxGeometry(.85,.32,.5); g.translate(sx*(PW/2-3)-sx*k*.8+(row%2)*.4,PH+.16+row*.31,-hd-PD+3.2); SB.raw(g); }   // sacos entre las columnas
    for(let k=0;k<9;k++) for(let row=0;row<2;row++){ const g=new THREE.BoxGeometry(.85,.32,.5); g.translate(-6+k*1.5+(row%2)*.4,.16+row*.31,-hd-PD-15); g.rotateY(0); SB.raw(g); }       // barricada al pie
    for(const [b,m] of [[F,M.facM],[S,M.stM],[C,M.colM],[RF,M.roofM],[BL,M.balM],[IR,M.ironM],[GL,M.glassM],[D,M.darkM],[SB,M.sandM],[BZ,M.bronzeM]]){ const o=b.mesh(m); if(o){ grp.add(o); if(m!==M.glassM) houseMeshes.push(o); } }
    // choque
    pierObs.push({ob:{cx,cz,c:1,s:0,hw:hw+.5,hd:hd+.5},top:y+H+12});
    pierObs.push({ob:{cx,cz:cz+PZ-3,c:1,s:0,hw:PW/2+3.2,hd:PD/2+3.5},top:y+EY+10});
    for(const sx of [-1,1]) pierObs.push({ob:{cx:cx+sx*(hw-TW/2+1.5),cz,c:1,s:0,hw:TW/2+.3,hd:hd+1.8},top:y+TH+5});
    pierObs.push({ob:{cx,cz:cz-hd-PD-6.5,c:1,s:0,hw:PW/2+3.5,hd:6.5},top:y+PH+1});
    grp.updateMatrixWorld(true); if(typeof cullAdd==='function') try{ cullAdd(grp,cx,y+20,cz,70,2600); }catch(e){}
    return grp; };
})();
