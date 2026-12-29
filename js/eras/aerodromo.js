/* ---------- Aeródromo de verdad (28/12/2026, pedido de Sebastián: "arreglar el aeródromo, que parezca tal… en algunos mapas la pista tiene en medio edificios o árboles") ----------
   Lo llama buildAirfield (apoyo-bases.js), que pone los hangares y el terreno. Acá: el lugar (`lugar`: se aleja del borde hasta que no pisa nada y limpia lo que sea decorado
   repetido) y todo lo demás. En coordenadas del aeródromo: x a lo largo de la pista, +z hacia el mapa. De +z a −z: césped, pista (z = 0), césped, calle de rodaje (z = −50), plataforma
   (−57…−105) y detrás hangares, torre, barracas, combustible y polvorín. Era 3: planchas perforadas (PSP), balizas, torre de control de la RAF, camión cisterna y bombas en el césped.
   Eras 4–5: asfalto con umbral, números, eje, zona de contacto y bordes; losas de hormigón con juntas, líneas amarillas, luces de pista y rodaje, PAPI, torre con cabina vidriada, radar y cerco. */
(()=>{
  const PI=Math.PI, cv=(w,h,f,rx,ry)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; if(rx) t.repeat.set(rx,ry); try{ t.anisotropy=renderer.capabilities.getMaxAnisotropy(); }catch(e){} return t; };
  const R=(a,b)=>a+Math.random()*(b-a), TX={}, tx=(k,f)=>TX[k]||(TX[k]=f());
  // ---------- lugar ----------
  const LX=500, Z0=-160, Z1=200;
  // t: distancia de la base al borde; devuelve a qué distancia de la base va el centro para no pisar casas ni árboles del mapa
  function lugar(B,bk,ra,t){ const c=Math.cos(ra), s=Math.sin(ra), P=[]; for(const b of (typeof buildings!=='undefined'?buildings:[])) if(b&&b.hp!==0) P.push([b.x,b.z,Math.max(b.w||8,b.d||8)*.7]); for(const q of (typeof trees!=='undefined'?trees:[])) P.push([q.x,q.z,6]);
    let D=t+240; for(;D<t+900;D+=20){ const cx=B.x+bk.x*D, cz=B.z+bk.z*D; if(!P.some(([x,z,r])=>{ const dx=x-cx, dz=z-cz, u=dx*c-dz*s, v=dx*s+dz*c; return Math.abs(u)<LX+r&&v>Z0-r&&v<Z1+r; })) break; } return D; }
  // el decorado de afuera (copias en espejo del mapa: casas, árboles, postes, cercos) que cae adentro se saca; `m` = matriz del aeródromo
  function limpiar(grp){ const inv=new THREE.Matrix4().copy(grp.matrixWorld).invert(), M=new THREE.Matrix4(), v=new THREE.Vector3(), Z=new THREE.Matrix4().makeScale(0,0,0); let n=0; worldGroup.updateMatrixWorld(true);
    worldGroup.traverse(o=>{ if(!o.isInstancedMesh||!o.count) return; const a=o.instanceMatrix.array; let ch=0; M.multiplyMatrices(inv,o.matrixWorld);
      for(let k=0;k<o.count;k++){ v.set(a[k*16+12],a[k*16+13],a[k*16+14]).applyMatrix4(M); if(Math.abs(v.x)<LX+6&&v.z>Z0-6&&v.z<Z1+6){ Z.setPosition(a[k*16+12],-900,a[k*16+14]); for(let e=0;e<16;e++) a[k*16+e]=Z.elements[e]; ch=1; n++; } }
      if(ch) o.instanceMatrix.needsUpdate=true; }); return n; }
  // talud: del borde del terreno propio baja al suelo de alrededor (antes era una pared oscura de 40 m)
  // En la montaña (29/12/2026, Paso Cristo Redentor): la meseta quedaba con un paredón gris liso de más de 100 m. Ahora baja como una ladera de roca y nieve, ancha e irregular, hasta el suelo real.
  function ladera(grp,y0){ const N=16, st=20, pts=[], pos=[], col=[], idx=[], v=new THREE.Vector3(), roca=new THREE.Color(0x8a6350), osc=new THREE.Color(0x5c4438), nieve=new THREE.Color(0xe6eaee), c=new THREE.Color();
    for(let x=-LX;x<LX;x+=st) pts.push([x,Z1,0,1]); for(let z=Z1;z>Z0;z-=st) pts.push([LX,z,1,0]); for(let x=LX;x>-LX;x-=st) pts.push([x,Z0,0,-1]); for(let z=Z0;z<Z1;z+=st) pts.push([-LX,z,-1,0]);
    const rd=(a0,b0)=>{ const a=a0+46*Math.sin(b0*.013+a0*.0067), b=b0+58*Math.sin(a0*.0091+2.1); return Math.sin(a*.031+b*.017)*.5+Math.sin(a*.071-b*.053+1.7)*.3+Math.sin(a*.17+b*.13+.4)*.2; }, n=pts.length;
    pts.forEach((p,i)=>{ let nx=0,nz=0; for(let k=-5;k<=5;k++){ const q=pts[(i+k+n)%n]; nx+=q[2]; nz+=q[3]; } const l=Math.hypot(nx,nz)||1; nx/=l; nz/=l;       // en las esquinas se abre en abanico
      const alt=(k)=>{ v.set(p[0]+nx*k,0,p[1]+nz*k).applyMatrix4(grp.matrixWorld); const y=heightAt(v.x,v.z); return isFinite(y)?y-y0:-6; };
      let W1=60; for(;W1<260&&-alt(W1)>W1*.62;W1+=10); W1*=1+.12*rd(i*14,3); const hO=alt(W1)-3;
      for(let j=0;j<=N;j++){ const f=j/N, x=p[0]+nx*W1*f, z=p[1]+nz*W1*f, s=Math.sin(f*Math.PI), e=f*.75+.25*f*f*(3-2*f); let y=-.06+(hO+.06)*e+s*rd(x*1.6,z*1.6)*Math.min(16,-hO*.16); if(j) y=Math.min(-.1,y); if(j&&j<N) y=Math.max(y,alt(W1*f)-2); pos.push(x,j?Math.min(y,-.1):-.06,z);
        const q=rd(x*2.3+f*40,z*2.3)+rd(x*7,z*6)*.45, sn=Math.max(0,Math.min(1,.5+q*1.5-s*.35)); c.copy(roca).lerp(osc,Math.max(0,Math.min(1,.4-q))).lerp(nieve,j<1?1:sn); col.push(c.r,c.g,c.b); } });
    for(let i=0;i<n;i++) for(let j=0;j<N;j++){ const a=i*(N+1)+j, b=((i+1)%n)*(N+1)+j; idx.push(a,a+1,b,b,a+1,b+1); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setIndex(idx); g.computeVertexNormals(); const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})); m.receiveShadow=true; grp.add(m); }
  function talud(grp,mat,y0){ if(W.nieveY){ ladera(grp,y0); return; } const pos=[], idx=[], uv=[], N=4, W1=70, pts=[]; const st=25; for(let x=-LX;x<LX;x+=st) pts.push([x,Z1,0,1]); for(let z=Z1;z>Z0;z-=st) pts.push([LX,z,1,0]); for(let x=LX;x>-LX;x-=st) pts.push([x,Z0,0,-1]); for(let z=Z0;z<Z1;z+=st) pts.push([-LX,z,-1,0]);
    // en las esquinas la normal es la diagonal, así el talud no queda abierto
    const v=new THREE.Vector3(); pts.forEach((p,i)=>{ const q=pts[(i+pts.length-1)%pts.length]; let nx=p[2]+(q[2]!==p[2]||q[3]!==p[3]?q[2]:0), nz=p[3]+(q[2]!==p[2]||q[3]!==p[3]?q[3]:0);
      const h=(k)=>{ v.set(p[0]+nx*k,0,p[1]+nz*k).applyMatrix4(grp.matrixWorld); let y=heightAt(v.x,v.z); return isFinite(y)?y-y0:-6; }; const hO=Math.max(-90,h(W1))-.6;
      for(let j=0;j<=N;j++){ const f=j/N, e=f*f*(3-2*f); pos.push(p[0]+nx*W1*f,Math.max(-.06+(hO+.06)*e,j===N?-999:Math.min(-.08,h(W1*f)+.05)),p[1]+nz*W1*f); uv.push(i*3,f*8.5); } });
    const n=pts.length; for(let i=0;i<n;i++) for(let j=0;j<N;j++){ const a=i*(N+1)+j, b=((i+1)%n)*(N+1)+j; idx.push(a,a+1,b,b,a+1,b+1); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); const m=new THREE.Mesh(g,mat); m.receiveShadow=true; grp.add(m); }

  // ---------- texturas ----------
  const asfalto=()=>tx('asf',()=>cv(256,256,(x,w,h)=>{ x.fillStyle='#5a5b5c'; x.fillRect(0,0,w,h); for(let i=0;i<5200;i++){ const g=72+Math.random()*46|0; x.fillStyle=`rgba(${g},${g},${g+1},.4)`; x.fillRect(R(0,w),R(0,h),1.6,1.6); }
      x.strokeStyle='rgba(28,28,28,.55)'; x.lineWidth=1.3; for(let k=0;k<4;k++){ let a=R(0,w), b=R(0,h); x.beginPath(); x.moveTo(a,b); for(let i=0;i<9;i++){ a+=R(-16,16); b+=R(-16,16); x.lineTo(a,b); } x.stroke(); } x.fillStyle='rgba(40,40,40,.5)'; x.fillRect(0,0,w,2); }));
  const losa=()=>tx('losa',()=>cv(256,256,(x,w,h)=>{ for(let i=0;i<4;i++) for(let j=0;j<4;j++){ const g=146+Math.random()*16|0; x.fillStyle=`rgb(${g},${g-3},${g-11})`; x.fillRect(i*64,j*64,64,64); } for(let i=0;i<2600;i++){ const g=110+Math.random()*70|0; x.fillStyle=`rgba(${g},${g},${g-6},.25)`; x.fillRect(R(0,w),R(0,h),2,2); }
      x.fillStyle='rgba(60,58,52,.8)'; for(let i=0;i<4;i++){ x.fillRect(i*64,0,1.6,h); x.fillRect(0,i*64,w,1.6); } for(let i=0;i<9;i++){ const r=R(5,16), a=R(0,w), b=R(0,h), q=x.createRadialGradient(a,b,0,a,b,r); q.addColorStop(0,'rgba(40,36,30,.4)'); q.addColorStop(1,'rgba(40,36,30,0)'); x.fillStyle=q; x.fillRect(a-r,b-r,2*r,2*r); } }));
  const goma=()=>tx('goma',()=>cv(1024,128,(x,w,h)=>{ for(let i=0;i<260;i++){ const e=i%2?R(90,260):R(w-260,w-90), z=64+(Math.random()+Math.random()-1)*34; x.fillStyle=`rgba(16,16,16,${R(.05,.2)})`; x.fillRect(e-R(0,70),z,R(40,170),R(1.5,3.5)); } }));
  const numero=n=>tx('n'+n,()=>cv(128,128,(x)=>{ x.fillStyle='#e8e6de'; x.font='bold 104px Arial,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(n,64,68,120); }));

  // ---------- todo lo que va sobre el terreno ----------
  function armar({grp,add,era,wall,concrete,steel,white,dark,glass,pspMat,flat,ov,wearTex,edgeTex,snow,desert,nPista}){ const mod=era>=4, box=(w,h,d,m,x,y,z,ry=0,c=true)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,ry,c), cyl=(r,r2,h,m,x,y,z,n=10,c=true)=>add(new THREE.CylinderGeometry(r,r2,h,n),m,x,y,z,0,c);
    const L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o)), capa=(m,k)=>{ m.polygonOffset=true; m.polygonOffsetFactor=-k; m.polygonOffsetUnits=-k*2; return m; };
    const rep=(t,a,b)=>{ const q=t.clone(); q.needsUpdate=true; q.repeat.set(a,b); return q; };
    const blanco=capa(L(0xe6e4dc),5), amar=capa(L(0xd8a92a),5), ol=L(0x4b5230), oliv2=L(0x3e452a), mad=L(0x6b5236), lona=L(0x6a6a48), sac=L(0x8a7c5a), rojo=L(0xb03a26), gomaN=L(0x1d1d1c), chapa=L(0x7d8278), vidr=L(0x4b6470,{emissive:0x0a1216});
    // -------- pista --------
    if(mod){ const A=(w,d)=>capa(L(0xf4f4f4,{map:rep(asfalto(),w/14,d/14)}),1), C=(w,d)=>capa(L(0xffffff,{map:rep(losa(),w/24,d/24)}),1);
      flat(620,58,capa(L(0xb9b6a8,{map:rep(asfalto(),44,4)}),1),0,.01,0); flat(600,45,A(600,45),0,.03,0).material.polygonOffsetFactor=-2; flat(600,24,capa(L(0xffffff,{map:goma(),transparent:true,depthWrite:false}),4),0,.035,0);
      flat(584,15,C(584,15),0,.02,-50); for(const x of [-284.5,-90,90,284.5]) flat(15,28,C(15,28),x,.02,-36); flat(300,48,C(300,48),-20,.02,-81);
      // pintura de pista
      for(const s of [-1,1]){ for(let k=0;k<6;k++) for(const q of [-1,1]) flat(24,1.8,blanco,s*281,.05,q*(3.2+k*3.1)); flat(1.6,45,blanco,s*298,.05,0); for(const q of [-1,1]) flat(34,5,blanco,s*170,.05,q*9);
        for(const [x,n] of [[222,3],[196,2],[140,1]]) for(const q of [-1,1]) for(let i=0;i<n;i++) flat(16,1.6,blanco,s*x,.05,q*(8+i*3));
        const N=flat(13,13,capa(L(0xffffff,{map:numero(nPista[s<0?0:1]),transparent:true}),6),s*254,.055,0); N.rotation.y=s<0?-PI/2:PI/2; flat(600,.9,blanco,0,.05,s*21.2); }
      for(let x=-225;x<=225;x+=30) flat(18,.7,blanco,x,.05,0);
      // rodaje: eje amarillo, puntos de espera y puestos de la plataforma
      flat(570,.3,amar,0,.045,-50); for(const x of [-284.5,-90,90,284.5]){ flat(.3,30,amar,x,.045,-35); for(const d of [0,.7]) flat(14,.28,amar,x,.045,-29-d); } for(const x of [-15,-130,100]){ flat(.3,34,amar,x,.045,-72); flat(9,.3,amar,x,.045,-86); }
      // luces: blancas de borde, azules de rodaje, verdes y rojas de cabecera, PAPI y aproximación
      const luz=(c)=>new THREE.MeshBasicMaterial({color:c}), lb=luz(0xfff3cf), la=luz(0x3f7dff), lv=luz(0x3cff7a), lr=luz(0xff4030); const foco=(m,x,z)=>{ cyl(.1,.13,.3,dark,x,.15,z,6,false); add(new THREE.SphereGeometry(.13,6,4),m,x,.34,z); };
      for(let x=-290;x<=290;x+=30) for(const q of [-1,1]) foco(lb,x,q*24); for(let x=-270;x<=270;x+=30){ if(Math.abs(Math.abs(x)-90)>10) foco(la,x,-41); } for(const s of [-1,1]) for(let z=-20;z<=20;z+=5) foco(s<0?lv:lr,s*302,z); for(let i=0;i<4;i++){ box(1.1,.35,.8,rojo,-190,.5,32+i*5,0,false); foco(i<2?lr:lb,-189.3,32+i*5); }
      for(let k=1;k<=5;k++){ box(.12,1,3.6,steel,-302-k*28,.9,0,0,false); for(const q of [-1,0,1]) add(new THREE.SphereGeometry(.14,6,4),lb,-302-k*28,1.5,q*1.5); }
    } else { const RW=40;
      flat(620,RW+26,ov(edgeTex(),1),0,.012,0); flat(600,RW,pspMat(600,RW),0,.03,0); flat(600,RW,ov(wearTex(),1),0,.032,0);
      flat(584,14,pspMat(584,14),0,.026,-50); for(const x of [-284.5,-90,90,284.5]) flat(14,28,pspMat(14,28),x,.024,-34); flat(300,48,pspMat(300,48),-20,.022,-81);
      flat(584,26,ov(edgeTex(),.8),0,.014,-50);
      for(const s of [-1,1]){ flat(.6,RW-4,blanco,s*297,.05,0); for(let k=0;k<6;k++) flat(12,1.3,blanco,s*286,.05,-15+k*6); const N=flat(12,12,capa(L(0xffffff,{map:numero(nPista[s<0?0:1]),transparent:true}),6),s*262,.055,0); N.rotation.y=s<0?-PI/2:PI/2; }
      for(let x=-225;x<=225;x+=45) flat(12,.6,blanco,x,.05,0);
      for(let k=-300;k<=300;k+=50) for(const q of [-1,1]){ const a=add(new THREE.ConeGeometry(.45,.75,4),(k/50)%2?rojo:white,k,.38,q*(RW/2+3)); a.rotation.y=PI/4; }   // balizas de borde
      for(const x of [-292,292]) for(const q of [-1,1]){ cyl(.05,.05,2.6,mad,x,1.3,q*27,5); box(.05,1.1,1.5,q>0?rojo:white,x,2.1,q*27); } }
    // -------- torre de control --------
    const G=(x,z,ry=0)=>{ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; grp.add(g); return (geo,m,a,b,c,r=0)=>{ const o=new THREE.Mesh(geo,m); o.position.set(a,b,c); o.rotation.y=r; o.castShadow=true; o.receiveShadow=true; g.add(o); return o; }; };
    const Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d), Cy=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n);
    { const t=G(150,-92); if(mod){ t(Bx(5.4,17,5.4),wall,0,8.5,0); t(Cy(4.6,3.2,1.6,8),wall,0,17.6,0); t(Cy(5,5,.35,8),dark,0,18.5,0); t(Cy(4.7,3.9,2.9,8),vidr,0,20.1,0); for(let k=0;k<8;k++){ const a=k/8*PI*2; const p=t(Bx(.16,3,.16),white,Math.sin(a)*4.3,20.1,Math.cos(a)*4.3,a); p.rotation.set(.27,a,0,'YXZ'); }
          t(Cy(5.3,5.3,.5,8),white,0,21.8,0); t(Cy(.05,.07,6,5),steel,1.4,25,0); t(Cy(.05,.07,4,5),steel,-1.4,24,.6); t(new THREE.SphereGeometry(1.1,12,8),white,0,23,-1.6); for(let y=3;y<16;y+=3.4) t(Bx(1.1,1.4,.1),vidr,0,y,2.73);
          t(Bx(26,4.6,11),wall,-17,2.3,0); t(Bx(26.6,.4,11.6),dark,-17,4.75,0); for(let k=0;k<7;k++) t(Bx(2.3,1.6,.1),vidr,-28+k*3.6,2.6,5.52); t(Bx(3,2.8,.12),dark,-6.4,1.4,5.52);
          t(Bx(2.2,6,2.2),steel,14,3,-6); const d=t(new THREE.SphereGeometry(3.1,10,8,0,PI*2,0,1.1),white,14,7.2,-6); d.rotation.x=1.2; }                                                              // radar
      else { t(Bx(10.5,3.4,9),wall,0,1.7,0); t(Bx(10.5,3.2,9),wall,0,5,0); t(Bx(13,.22,11.6),concrete,0,3.5,.4); t(Bx(10.9,.3,9.4),dark,0,6.75,0); t(Bx(4.2,2.2,4.2),vidr,0,8,0); t(Bx(4.7,.2,4.7),dark,0,9.2,0);                // "watch office" de dos pisos con balcón
          for(const x of [-3.4,0,3.4]) for(const y of [1.9,5.2]) t(Bx(2.1,1.5,.1),vidr,x,y,4.53); for(let k=-6;k<=6;k++){ t(Bx(.05,1,.05),steel,k,4.1,6.1); } t(Bx(12.9,.06,.06),steel,0,4.6,6.1); for(const s of [-1,1]){ t(Bx(.06,.06,5.5),steel,s*6.4,4.6,3.4); for(let k=0;k<5;k++) t(Bx(.05,1,.05),steel,s*6.4,4.1,1+k*1.2); }
          for(let k=0;k<9;k++) t(Bx(1.1,.12,.36),concrete,-6,.4*k+.3,-3.6+k*.42); t(Cy(.04,.06,7,5),steel,3,10,-2); for(let k=-7;k<=7;k++) t(Bx(1.02,.9,.6),sac,k*.98,.45,6.6); } }
    // -------- manga de viento sobre su círculo blanco y cuadro de señales --------
    { const t=G(-150,40); const c=t(new THREE.RingGeometry(5.6,6.4,28),blanco,0,.05,0); c.rotation.x=-PI/2; t(Cy(.08,.11,6.4,6),white,0,3.2,0); for(let k=0;k<4;k++){ const q=t(Cy(.55-.09*k,.46-.09*k,.85,10),k%2?white:L(0xff7a1a),.55+k*.82,6.1-k*.13,0); q.rotation.z=-(PI/2+.16); } }
    // -------- detrás de la plataforma: barracas, combustible, polvorín, vehículos --------
    const nissen=(x,z,L0,ry)=>{ const t=G(x,z,ry), g=new THREE.CylinderGeometry(3.2,3.2,L0,14,1,true,-PI/2,PI); g.rotateX(PI/2); g.rotateZ(PI/2); g.rotateZ(0); const o=t(g,chapaD,0,0,0); const e=new THREE.CircleGeometry(3.2,14,0,PI); for(const s of [-1,1]){ t(e,mad,0,0,s*L0/2,s>0?0:PI); t(Bx(1.3,2.1,.1),dark,0,1.05,s*(L0/2+.03)); for(const q of [-1,1]) t(Bx(.8,.8,.1),vidr,q*1.7,1.4,s*(L0/2+.03)); } t(Cy(.1,.1,1.2,6),steel,1.2,3.5,1.5); };
    const chapaD=L(mod?0x8a8e84:0x6e7260,{side:THREE.DoubleSide}); for(let k=0;k<4;k++) mod?(()=>{ const t=G(196+k*26,-122); t(Bx(20,4,9),wall,0,2,0); const q=t(new THREE.CylinderGeometry(.1,5.4,1.8,4,1),dark,0,4.9,0,PI/4); q.scale.set(2.05,1,.98); q.rotation.y=0; q.geometry=new THREE.BoxGeometry(9.8,.3,9.8); q.position.y=4.15; for(let i=0;i<5;i++) t(Bx(1.6,1.3,.1),vidr,-7.6+i*3.8,2.3,4.53); })():nissen(190+k*13,-120,14,0);
    { // tanques de combustible con terraplén
      const x0=-215, z0=-112; if(mod) for(let i=0;i<3;i++){ cyl(4,4,5.4,white,x0+i*10.5-10,2.7,z0,20); cyl(.4,4.05,.7,chapa,x0+i*10.5-10,5.75,z0,20); } else for(let i=0;i<4;i++){ const f=cyl(1.25,1.25,6,ol,x0-6+i*4.2,1.75,z0,14); f.rotation.x=PI/2; for(const q of [-2,2]) box(2.2,.8,.4,mad,x0-6+i*4.2,.4,z0+q); }
      const ber=L(new THREE.Color(desert?0xb59b6c:snow?0xd4dadd:0x5a6838)); for(const [w,d,x,z] of [[42,3,0,9],[42,3,0,-9],[3,21,-20,0],[3,21,20,0]]){ const g=new THREE.CylinderGeometry(.6,2.1,1.5,4,1); const o=add(g,ber,x0+x,.7,z0+z,PI/4,true); o.rotation.y=0; o.geometry=new THREE.BoxGeometry(w,1.2,d); o.position.y=.6; } }
    // polvorín: bombas apiladas entre muros de sacos
    { const x0=-268, z0=-112, bm=new THREE.CylinderGeometry(.24,.24,1.5,9), pn=new THREE.ConeGeometry(.24,.5,9); for(let k=0;k<3;k++){ for(const s of [-1,1]) box(.9,1.7,7,sac,x0+k*8+s*3.4,.85,z0); box(7.6,1.7,.9,sac,x0+k*8,.85,z0-3.6);
        for(let r=0;r<2;r++) for(let i=0;i<4-r;i++) for(const q of [-1,1]){ const x=x0+k*8-1.2+i*.62+r*.3, y=.3+r*.45, z=z0+q*1.2; const a=add(bm,ol,x,y,z,0,true); a.rotation.x=PI/2; const b=add(pn,ol,x,y,z+1,0,false); b.rotation.x=PI/2; } } }
    // camiones cisterna, tractores con carros de bombas, jeep y gente
    const camion=(x,z,ry,cist)=>{ const t=G(x,z,ry); t(Bx(2.2,.3,6.4),dark,0,.85,0); t(Bx(2.1,1.5,1.7),ol,0,1.75,2.1); t(Bx(1.9,.7,.06),vidr,0,2.05,2.97); t(Bx(1.7,1,1.2),ol,0,1.4,3.4); if(cist){ const c=t(Cy(1,1,3.9,14),mod?white:ol,0,1.95,-1.1); c.rotation.x=PI/2; t(Cy(.3,.3,.3,10),steel,0,3,-1.1); } else { t(Bx(2.2,.7,4),oliv2,0,1.35,-1.1); t(Bx(2.1,1.2,3.9),lona,0,2.2,-1.1); }
      for(const s of [-1,1]) for(const zz of [3,-1.2,-2.4]){ const w=t(Cy(.5,.5,.34,14),gomaN,s*1.02,.5,zz); w.rotation.z=PI/2; } };
    camion(-108,-96,-.5,1); camion(-100,-99,-.5,1); camion(118,-99,2.6,0); camion(124,-99,2.6,0); camion(176,-104,PI/2,0);
    const tractor=(x,z,ry)=>{ const t=G(x,z,ry); t(Bx(1.4,.8,2.4),mod?amar:ol,0,.85,0); t(Bx(1.2,.5,.5),dark,0,1.4,-.5); for(const s of [-1,1]) for(const zz of [.8,-.8]){ const w=t(Cy(.38,.38,.26,12),gomaN,s*.72,.38,zz); w.rotation.z=PI/2; }
      for(let k=1;k<=2;k++){ t(Bx(1.3,.14,2.2),steel,0,.5,-2.9*k); for(const s of [-1,1]) for(const zz of [.7,-.7]){ const w=t(Cy(.24,.24,.18,10),gomaN,s*.6,.24,-2.9*k+zz); w.rotation.z=PI/2; } for(const q of [-.32,.32]){ const b=t(Cy(.2,.2,1.6,9),ol,q,.8,-2.9*k); b.rotation.x=PI/2; } } };
    tractor(12,-92,.4); tractor(-150,-78,1.9);
    for(const [x,z] of [[-108,-100],[60,-103],[-20,-103],[84,-101]]){ for(let i=0;i<5;i++) cyl(.29,.29,.88,i%3?ol:rojo,x+(i%3)*.66,.44,z+(i/3|0)*.66,10); box(1.3,.9,.9,mad,x-1.8,.45,z,.2); }
    try{ for(const [x,z,r] of [[-18,-74,0],[-12,-73,2],[-126,-73,1],[104,-74,-1],[14,-88,2.4],[-98,-92,.4],[46,-100,PI],[-64,-100,2.8]]){ const pm=personMesh({team:grp.userData.team||0,kind:'crew'}).g; pm.position.set(x,0,z); pm.rotation.y=r; grp.add(pm); } }catch(e){}
    // -------- camino de atrás y cerco --------
    flat(560,6,mod?capa(L(0xffffff,{map:rep(asfalto(),40,.5)}),1):capa(L(desert?0xa88f62:0x75684a),1),0,.015,-142);
    if(mod){ const al=L(0x9aa09a), wr=new THREE.MeshBasicMaterial({color:0x8c928c,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}); for(let x=-480;x<=480;x+=12) for(const z of [-150,188]) box(.08,2.6,.08,al,x,1.3,z,0,false); for(const z of [-150,188]){ add(new THREE.PlaneGeometry(960,2.4),wr,0,1.2,z); box(960,.05,.05,al,0,2.5,z,0,false); } }
    else for(let x=-480;x<=480;x+=8) for(const z of [-150,188]) box(.12,1.4,.12,mad,x,.7,z,0,false); }
  window.PISTA={LX,Z0,Z1,lugar,limpiar,talud,armar};
})();
