/* ---------- Follaje (30/12/2026, pedido de Sebastián: "no veo diferencias en los árboles y vegetación") ----------
   Rehace las copas en TODAS las calidades: antes eran bolas lisas deformadas; ahora un corazón oscuro chico rodeado de ramitas de hojas caladas
   (hoja ancha), ramas caídas por pisos (pinos), hojas arqueadas (palmeras), matas (junco, tussac) y ramas peladas (árboles muertos). El tronco se
   ensancha abajo y se abre en ramas que entran en la copa. Las hojas se mueven apenas con el viento.
   Todo en una sola malla por especie (los mismos dibujos por cuadro que antes). Cada ramita va dos veces, una por lado, con la misma normal: con
   DoubleSide el Lambert daba vuelta la luz y la mitad de las hojas quedaba negra.
   Reemplaza `treeCrown` y envuelve `buildTrees`. Va después de vegetacion.js y antes de casas-relieve.js. */
(()=>{
  const CEL=256, COLS=4, FIL=2, WT={value:0};
  // atlas de hojas en gris (lo tiñe el color de cada árbol): 0 y 1 ramita de hoja ancha, 2 rama de pino, 3 hoja de palmera, 4 mata, 5 opaco
  const tex=(()=>{ const c=document.createElement('canvas'); c.width=CEL*COLS; c.height=CEL*FIL; const x=c.getContext('2d',{willReadFrequently:true}), R=mulberry0(77), rn=(a,b)=>a+R()*(b-a);
    const g=v=>{ v=clamp(v,40,255)|0; return `rgb(${v},${v},${v})`; };
    const hoja=(X,Y,l,w,a,v)=>{ x.save(); x.translate(X,Y); x.rotate(a); x.fillStyle=g(v); x.beginPath(); x.moveTo(0,0); x.quadraticCurveTo(l*.45,-w,l,0); x.quadraticCurveTo(l*.45,w,0,0); x.fill(); x.fillStyle=g(v*.82); x.beginPath(); x.moveTo(0,0); x.quadraticCurveTo(l*.45,w,l,0); x.fill(); x.restore(); };
    const celda=(i,f)=>{ x.save(); x.beginPath(); x.rect((i%COLS)*CEL,(i/COLS|0)*CEL,CEL,CEL); x.clip(); x.translate((i%COLS)*CEL,(i/COLS|0)*CEL); f(); x.restore(); };
    for(const i of [0,1]) celda(i,()=>{ const RM=[]; for(let k=0;k<9;k++){ const a=k/9*6.283+rn(-.3,.3), L=rn(70,112); RM.push([a,L]); x.strokeStyle=g(80); x.lineWidth=3; x.beginPath(); x.moveTo(128,128); x.lineTo(128+Math.cos(a)*L*.9,128+Math.sin(a)*L*.9); x.stroke(); }
      for(let p=0;p<3;p++) for(const [a,L] of RM) for(let k=0;k<13;k++){ const t=(k+R())/13, X=128+Math.cos(a)*L*t+rn(-13,13), Y=128+Math.sin(a)*L*t+rn(-13,13); hoja(X,Y,rn(13,22),rn(4.5,7.5),a+rn(-1.1,1.1),120+p*34+rn(-22,26)-Y*.12); } });
    celda(2,()=>{ x.strokeStyle=g(90); x.lineWidth=5; x.beginPath(); x.moveTo(0,128); x.lineTo(250,128); x.stroke(); // la rama sale del lado izquierdo hacia la derecha
      for(let p=0;p<2;p++) for(let k=0;k<26;k++){ const X=4+k*9.2, W=(1-X/262)*108+12; for(const s of [-1,1]){ const L=W*rn(.75,1.05), a=s*rn(.75,1.05); x.strokeStyle=g(110+p*60+rn(-20,30)); x.lineWidth=2.2; const ex=X+Math.cos(a)*L, ey=128+Math.sin(a)*L; x.beginPath(); x.moveTo(X,128); x.lineTo(ex,ey); x.stroke();
          for(let q=.15;q<1;q+=.075){ const qx=X+(ex-X)*q, qy=128+(ey-128)*q; for(const z of [-1,1]){ x.lineWidth=1.8; x.beginPath(); x.moveTo(qx,qy); x.lineTo(qx+Math.cos(a+z*.8)*9,qy+Math.sin(a+z*.8)*9); x.stroke(); } } } } });
    celda(3,()=>{ for(let k=0;k<44;k++){ const X=6+k*5.5, W=Math.sin(Math.min(1,.18+X/250)*Math.PI*.93)*100+10; for(const s of [-1,1]) hoja(X,128,W,4.6,s*rn(.85,1.15),150+rn(-35,60)); } x.strokeStyle=g(210); x.lineWidth=5; x.beginPath(); x.moveTo(0,128); x.lineTo(246,128); x.stroke(); });
    celda(4,()=>{ for(let k=0;k<60;k++){ const X=rn(70,186), H=rn(110,245), b=(X-128)*rn(.5,1.3); x.strokeStyle=g(110+k*1.8+rn(-20,20)); x.lineWidth=rn(3,6); x.beginPath(); x.moveTo(X,256); x.quadraticCurveTo(X+b*.3,256-H*.6,X+b,256-H); x.stroke(); } });
    celda(5,()=>{ x.fillStyle=g(150); x.fillRect(0,0,256,256); for(let k=0;k<900;k++) hoja(rn(-10,256),rn(-10,256),rn(12,20),rn(4,7),rn(0,6.28),rn(100,200)); });
    // sin borde oscuro: los píxeles vacíos llevan el gris de las hojas
    const D=x.getImageData(0,0,c.width,c.height), A=D.data; for(let i=0;i<A.length;i+=4) if(A[i+3]<128){ A[i]=A[i+1]=A[i+2]=170; }
    const F=new Uint8Array(A.length), w=c.width*4; for(let y=0;y<c.height;y++) F.set(A.subarray((c.height-1-y)*w,(c.height-y)*w),y*w);
    const t=new THREE.DataTexture(F,c.width,c.height,THREE.RGBAFormat); t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter; t.anisotropy=Math.min(4,ANISO); t.needsUpdate=true; return t; })();

  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  // junta triángulos sueltos: posición, normal, uv y sombra (color)
  function lote(){ const P=[],N=[],T=[],C=[]; const uvC=(i,u,v)=>[((i%COLS)+.012+u*.976)/COLS,1-((i/COLS|0)+.012+(1-v)*.976)/FIL];
    const L={ tri(p,n,uv,k){ for(let i=0;i<3;i++){ P.push(p[i].x,p[i].y,p[i].z); N.push(n[i].x,n[i].y,n[i].z); T.push(uv[i][0],uv[i][1]); C.push(k[i],k[i],k[i]); } },
      // cuadro a,b,c,d (u: a→b, v: a→d) visto de los dos lados con la misma normal
      quad(a,b,c,d,n,cel,k,u0=0,u1=1){ const U=[uvC(cel,u0,0),uvC(cel,u1,0),uvC(cel,u1,1),uvC(cel,u0,1)], K=Array.isArray(k)?k:[k,k,k,k], Nn=Array.isArray(n)?n:[n,n,n,n], q=[a,b,c,d];
        for(const [i,j,l] of [[0,1,2],[0,2,3],[0,2,1],[0,3,2]]) L.tri([q[i],q[j],q[l]],[Nn[i],Nn[j],Nn[l]],[U[i],U[j],U[l]],[K[i],K[j],K[l]]); },
      geo(g,cel,sombra){ const n=g.index?g.toNonIndexed():g, p=n.attributes.position, q=n.attributes.normal; for(let i=0;i<p.count;i++){ const y=V3(p.getX(i),p.getY(i),p.getZ(i)), k=sombra(y), uv=uvC(cel,(i%3)*.45+.02,((i*7)%5)*.2+.05); P.push(y.x,y.y,y.z); N.push(q.getX(i),q.getY(i),q.getZ(i)); T.push(uv[0],uv[1]); C.push(k,k,k); } },
      fin(){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); return g; } }; return L; }

  const tipo=(sp,S)=>{ if(['junco','tussac'].includes(sp)) return 'mata'; if(['pindo','palmera'].includes(sp)) return 'palma'; if(sp==='muerto') return 'seco'; if(sp==='tocon') return 'tocon'; return S.layers?'pino':'ancha'; };
  function ancha(L,sp,S,R,poco){ const rn=(a,b)=>a+R()*(b-a), b=S.crown(); b.computeBoundingSphere(); const r=b.boundingSphere.radius, A=V3(r*S.cs[0],r*S.cs[1],r*S.cs[2]), m=Math.cbrt(A.x*A.y*A.z), q=clamp(m*.8,.55,2.7);
    const area=4*Math.PI*(A.x*A.y+A.x*A.z+A.y*A.z)/3, n=Math.round(clamp(area/(q*q)*2.1,22,66)*(poco?.58:1)*(poco===2?.42:1)), gr=poco===2?1.42:1;
    // bultos: la copa no es un huevo; cada dirección sale más o menos
    const B=[]; for(let i=0;i<6;i++) B.push(V3(rn(-1,1),rn(-.5,.9),rn(-1,1)).normalize()); const bulto=d=>{ let k=.74; for(const e of B) k=Math.max(k,.74+.32*Math.pow(Math.max(0,d.dot(e)),5)); return k; };
    const c=new THREE.IcosahedronGeometry(poco===2?1.1:1,poco===2?0:1), p=c.attributes.position; for(let i=0;i<p.count;i++){ const d=V3(p.getX(i),p.getY(i),p.getZ(i)).normalize(), k=bulto(d)*(poco?.76:.68); p.setXYZ(i,d.x*A.x*k,d.y*A.y*k,d.z*A.z*k); } c.computeVertexNormals();
    { const N=c.attributes.normal; for(let i=0;i<p.count;i++){ const d=V3(p.getX(i)/A.x/A.x,p.getY(i)/A.y/A.y,p.getZ(i)/A.z/A.z).normalize(); N.setXYZ(i,d.x,d.y,d.z); } } L.geo(c,5,y=>.52+.26*(y.y/A.y*.5+.5));
    for(let i=0;i<n;i++){ const y=1-2*(i+.5)/n, h=Math.sqrt(1-y*y), a=i*2.39996+rn(-.25,.25), d=V3(Math.cos(a)*h,y,Math.sin(a)*h), k=bulto(d)*rn(.84,.98), o=V3(d.x*A.x*k,d.y*A.y*k,d.z*A.z*k), s=q*gr*rn(.8,1.2)*(d.y<-.4?.75:1);
      const nn=V3(d.x/A.x,d.y/A.y,d.z/A.z).normalize(), pl=nn.clone().add(V3(rn(-1,1),rn(-.7,.7),rn(-1,1))/*inclinada*/.multiplyScalar(.5)).normalize(), u=V3(rn(-1,1),rn(-1,1),rn(-1,1)).cross(pl).normalize().multiplyScalar(s*.5), v=pl.clone().cross(u);
      const lz=nn.clone().add(V3(0,.35,0)).normalize(), som=.68+.44*(d.y*.5+.5)+rn(-.08,.08), P=(x,z)=>o.clone().addScaledVector(u,x).addScaledVector(v,z);
      L.quad(P(-1,-1),P(1,-1),P(1,1),P(-1,1),lz,i&1,som); } }
  function pino(L,sp,S,R,poco){ const rn=(a,b)=>a+R()*(b-a), b=S.crown(); b.computeBoundingBox(); const bb=b.boundingBox, r=(bb.max.x-bb.min.x)/2, h=bb.max.y-bb.min.y, y0=-h/2, T=poco===2?4:poco?6:8, an=poco===2?1.5:1;
    const c=new THREE.ConeGeometry(r*.42,h*.96,7); L.geo(c,5,y=>.34+.2*((y.y-y0)/h));
    for(let t=0;t<T;t++){ const f=t/(T-.35), y=y0+h*(.05+.88*f), Rr=r*(1.08-f)*rn(.94,1.08)+.18, n=Math.max(poco===2?3:4,Math.round((poco===2?5:poco?6:7)-f*3)), a0=rn(0,6);
      for(let i=0;i<n;i++){ const a=a0+i/n*6.283+rn(-.12,.12), o=V3(0,y+Rr*.22,0), e=V3(Math.cos(a)*Rr,y-Rr*rn(.22,.4),Math.sin(a)*Rr), w=V3(-Math.sin(a),0,Math.cos(a)).multiplyScalar(Rr*.52*an), nn=V3(Math.cos(a)*.75,.75,Math.sin(a)*.75).normalize(), k=.62+.42*f;
        L.quad(o.clone().sub(w),e.clone().sub(w),e.clone().add(w),o.clone().add(w),nn,2,[k*.6,k*1.12,k*1.12,k*.6]); } }
    for(const a of [0,1.57]){ const w=V3(Math.cos(a),0,Math.sin(a)).multiplyScalar(r*.2); L.quad(V3(0,h*.3,0).sub(w),V3(0,h*.53,0).sub(w),V3(0,h*.53,0).add(w),V3(0,h*.3,0).add(w),V3(0,1,0),2,1); } }
  function palma(L,sp,S,R,poco){ const rn=(a,b)=>a+R()*(b-a), b=S.crown(); b.computeBoundingBox(); const r=(b.boundingBox.max.x-b.boundingBox.min.x)/2*1.12, n=poco===2?8:poco?10:14, SG=poco===2?2:4;
    for(let i=0;i<n;i++){ const a=i*2.39996, el=1.15-1.5*(i/n)+rn(-.1,.1), D=V3(Math.cos(a),0,Math.sin(a)), W=V3(-Math.sin(a),0,Math.cos(a)), pt=[]; let p=V3(0,sp==='pindo'?-.55:-.45,0), e=el; pt.push(p.clone()); for(let s=0;s<SG;s++){ p=p.clone().addScaledVector(D,Math.cos(e)*r/SG*1.15); p.y+=Math.sin(e)*r/SG*1.15; pt.push(p); e-=poco===2?1.04:.52; }
      const w=r*.2; for(let s=0;s<SG;s++){ const A=pt[s], B=pt[s+1], nn=B.clone().sub(A).cross(W).normalize(); if(nn.y<0) nn.negate(); nn.add(V3(0,.5,0)).normalize(); const k=.72+.3*(1-i/n);
        L.quad(A.clone().addScaledVector(W,-w),B.clone().addScaledVector(W,-w),B.clone().addScaledVector(W,w),A.clone().addScaledVector(W,w),nn,3,k,s/SG,(s+1)/SG); } }
    L.geo(new THREE.SphereGeometry(S.tr*1.5,6,5).translate(0,sp==='pindo'?-.6:-.5,0),5,()=>.5); }
  function mata(L,sp,S,R,poco){ const b=S.crown(); b.computeBoundingBox(); const bb=b.boundingBox, w=(bb.max.x-bb.min.x)*.75, y0=bb.min.y-.1, h=bb.max.y-y0, n=poco?3:4; for(let i=0;i<n;i++){ const a=i/n*Math.PI+R()*.3, u=V3(Math.cos(a)*w,0,Math.sin(a)*w), o=V3((R()-.5)*w*.4,y0,(R()-.5)*w*.4), up=V3(0,h*(.85+R()*.3),0);
      L.quad(o.clone().sub(u),o.clone().add(u),o.clone().add(u).add(up),o.clone().sub(u).add(up),V3(0,1,0),4,[.62,.62,1.05,1.05]); } }
  const palo=(a,b,r0,r1,s=5)=>{ const d=b.clone().sub(a), g=new THREE.CylinderGeometry(r1,r0,d.length(),s,1,true); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d.clone().normalize()))); const c=a.clone().add(b).multiplyScalar(.5); g.translate(c.x,c.y,c.z); return g; };
  function seco(L,sp,S,R){ const rn=(a,b)=>a+R()*(b-a); L.geo(palo(V3(0,-.35,0),V3(.18,1.3,.1),S.tr*.72,.03),5,()=>1.15); for(let i=0;i<8;i++){ const a=i*2.4+rn(-.3,.3), y=-2.7+i*.42, l=rn(.9,1.9)*(1-i*.05), A=V3(0,y,0), B=V3(Math.cos(a)*l,y+l*rn(.35,.8),Math.sin(a)*l); L.geo(palo(A,B,.075,.03,4),5,()=>1.1); const M=A.clone().lerp(B,.55); L.geo(palo(M,V3(M.x+Math.cos(a+.9)*l*.45,M.y+l*.4,M.z+Math.sin(a+.9)*l*.45),.035,.012,3),5,()=>1.05); } }

  const CC={}, HACE={ancha,pino,palma,mata,seco};
  const _tc=treeCrown; treeCrown=function(sp,S){ const t=tipo(sp,S); if(!HACE[t]) return _tc(sp,S); const poco=!!(typeof MOVIL!=='undefined'&&MOVIL)||gfx==='baja'||gfx==='retro', key=sp+(poco?'p':''); if(CC[key]) return CC[key].clone();
    const L=lote(); HACE[t](L,sp,S,mulberry0(sp.length*7919+sp.charCodeAt(0)*31+sp.charCodeAt(1)),poco); const g=L.fin(); if(t==='ancha') g.scale(1/S.cs[0],1/S.cs[1],1/S.cs[2]); CC[key]=g; return g.clone(); };

  // copa liviana para lo que está lejos (Baja y Media): menos ramitas y más grandes, unas 3 a 4 veces menos triángulos. Comparte posiciones y colores con la de cerca
  const LD={retro:45,baja:45,media:90}, LC={}; function lejos(sp,S){ if(LC[sp]) return LC[sp].clone(); const t=tipo(sp,S), L=lote(); HACE[t](L,sp,S,mulberry0(sp.length*7919+sp.charCodeAt(0)*31+sp.charCodeAt(1)),2); const g=L.fin(); if(t==='ancha') g.scale(1/S.cs[0],1/S.cs[1],1/S.cs[2]); LC[sp]=g; return g.clone(); }
  function aliviar(s,sp,S,t){ const d=LD[gfx]; if(!d||window.ALIVIAR===false) return; const cu=cullList.find(c=>c.o===s[1]); if(!cu||cu.lod) return;
    const tr=cullList.find(c=>c.o===s[0]); if(tr&&S.cy<2.2) tr.maxD=Math.min(tr.maxD,d+20);                          // el tronco de los arbustos queda adentro de la mata: de lejos no se ve
    if(t!=='ancha'&&t!=='pino'&&t!=='palma') return; const g=lejos(sp,S); g.scale(...S.cs); g.translate(0,S.cy,0); if(g.attributes.position.count>s[1].geometry.attributes.position.count*.75) return;
    const m=new THREE.InstancedMesh(g,s[1].material,s[1].count); m.instanceMatrix=s[1].instanceMatrix; m.instanceColor=s[1].instanceColor; m.customDepthMaterial=dep; m.castShadow=s[1].castShadow; m.receiveShadow=s[1].receiveShadow; m.frustumCulled=false; m.visible=false; m.userData.copa=1; m.raycast=()=>{}; worldGroup.add(m); cu.lod={m,d}; }

  const mat=()=>{ const m=new THREE.MeshLambertMaterial({color:0xffffff,map:tex,alphaTest:.42,vertexColors:true}); m.onBeforeCompile=viento; m.customProgramCacheKey=()=>'follaje'; return m; };
  const viento=sh=>{ sh.uniforms.uWT=WT;
    // a contraluz el sol atraviesa las hojas
    sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>',`#if defined(USE_FOG) && defined(CON_LUZ) && (NUM_DIR_LIGHTS > 0)
 { float cs=max(0.,dot(normalize(vec3(vFogP.xy,-vFogP.z)),directionalLights[0].direction)); gl_FragColor.rgb+=diffuseColor.rgb*vec3(1.1,1.15,.5)*directionalLights[0].color*cs*cs*cs*.55; }
#endif
#include <fog_fragment>`); sh.vertexShader='uniform float uWT;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
  { float fa=uWT+instanceMatrix[3].x*.21+instanceMatrix[3].z*.17; float am=.012*max(0.,position.y); transformed.x+=am*(sin(fa)+.5*sin(fa*2.7+position.z*1.3)); transformed.z+=am*.8*sin(fa*1.3+position.x); transformed.y+=.012*sin(fa*3.1+position.x*2.+position.z*2.); }
 #endif`); };
  const dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tex,alphaTest:.42});
  // tronco: más ancho abajo y, en los de hoja ancha, ramas que entran en la copa
  const TC={}; function tronco(sp,S){ if(TC[sp]) return TC[sp]; const t=tipo(sp,S), R=mulberry0(sp.length*31+sp.charCodeAt(0)), top=t==='ancha'?Math.max(S.th,S.cy-.1):S.th, r=S.tr, g=new THREE.CylinderGeometry(t==='ancha'?r*.5:r*.72,r*1.02,top,8,4); g.translate(0,top/2,0);
    const p=g.attributes.position; for(let i=0;i<p.count;i++){ const y=p.getY(i), k=1+.38*Math.pow(Math.max(0,1-y/Math.min(1.1,top*.45)),2), b=Math.sin(y*1.1+sp.length)*r*.28*Math.min(1,y/top*2); p.setX(i,p.getX(i)*k+(t==='palma'?b:b*.6)); p.setZ(i,p.getZ(i)*k); } const L=[g];
    let ax=2; if(t==='ancha'){ const b=S.crown(); b.computeBoundingSphere(); ax=b.boundingSphere.radius*S.cs[0]; }
    if(t==='ancha'&&top>1.5) for(let i=0;i<4;i++){ const a=i*1.7+R(), y=S.th*(.62+.1*i), l=S.cy*.34+R()*.4, lx=Math.min(l*.95,ax*.7); L.push(palo(V3(0,y,0),V3(Math.cos(a)*lx,Math.min(S.cy+.3,y+l),Math.sin(a)*lx),r*.42,r*.16)); }
    const o=THREE.BufferGeometryUtils.mergeBufferGeometries(L.map(x=>x.index?x.toNonIndexed():x)); o.computeVertexNormals(); return TC[sp]=o; }

  const _bt=buildTrees; buildTrees=function(){ const r=_bt.apply(this,arguments); for(const k in treeSets){ const s=treeSets[k], sp=k.split('@')[0], S=SPECIES[sp]; if(!S||s[1].userData.follaje) continue; const t=tipo(sp,S); if(!HACE[t]) continue; s[1].userData.follaje=1;
      s[1].material=mat(); s[1].customDepthMaterial=dep; if(t!=='seco'&&t!=='mata'&&!(LD[gfx]&&S.cy<2.2)) s[0].geometry=tronco(sp,S); s[0].material.color.set(sp==='abedul'?0xcfcabd:t==='palma'?0x7a6e5c:t==='seco'?0x4a4036:0x564a3c); aliviar(s,sp,S,t); }
    return r; };
  const _uf=updateFx; updateFx=function(dt){ WT.value=(WT.value+(dt||0)*1.15)%6283; return _uf.apply(this,arguments); };
  window.FOLLAJE={tex,WT,CC};
})();
