/* ---------- Cañón roto y cañón dañado, 2.ª versión (27/12/2026, pedido de Sebastián: "¿ese es el cañón roto?") ----------
   Antes: el resto del tubo quedaba rosado en los tanques claros (el quemado se mezclaba con la pintura), con la punta lisa, y lo que caía era
   un caño negro cualquiera. Ahora el tubo se corta de verdad, en cualquier tanque: se parten los triángulos de todas sus piezas por un borde
   desparejo; el resto queda con la boca abierta en chapas, el hueco negro y el hollín que se va aclarando hacia la torre, y el pedazo que cae
   es la otra mitad, con su pintura y su freno de boca.
   Dos roturas (fotos que pasó Sebastián): "burst", abierto en 3 a 5 tiras gruesas y enruladas, o cortado seco con la pared gruesa astillada;
   la elige t._crN, un número al azar por tanque. Referencias, solo para mirar (Sketchfab): "Burnt tank turret" de Ivanenko.PRO, "Wrecked tanks turret. Skybyn village" de Serhii Revenko y
   "Destroyed Russian tank T-72b" de 3dtomchuk: tubo gris negruzco con restos de pintura; el óxido, solo en lo abierto.
   Las piezas originales quedan escondidas en su lugar y vuelven al reparar. */
(()=>{
  const METAL=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}), DARK=new THREE.MeshBasicMaterial({color:0x050404});
  const sootOf=new WeakMap();   // material con hollín por vértice (uno por material original)
  function sootMat(m){ let c=sootOf.get(m); if(!c){ c=m.clone(); c.vertexColors=true; c.onBeforeCompile=m.onBeforeCompile; c.customProgramCacheKey=m.customProgramCacheKey; c.extensions=m.extensions; c.userData=m.userData; sootOf.set(m,c); } return c; }
  const smooth=(a,b,x)=>{ x=Math.min(1,Math.max(0,(x-a)/(b-a))); return x*x*(3-2*x); };

  // piezas del tubo pasadas al sistema del cañón: lista de triángulos (pos 3, normal 3, uv 2 por vértice)
  function parts(t){ const G=t.barrel, inv=new THREE.Matrix4(), m4=new THREE.Matrix4(), n3=new THREE.Matrix3(), v=new THREE.Vector3(), L=[]; G.updateMatrixWorld(true); inv.copy(G.matrixWorld).invert();
    const walk=o=>{ for(const c of o.children){ if(!c.visible||c.userData.tank||c.userData.roto||c.isInstancedMesh||c===t.muzzle) continue;
        const M=Array.isArray(c.material)?c.material[0]:c.material, P=c.isMesh&&c.geometry&&c.geometry.attributes.position;
        if(P&&M&&!M.isShaderMaterial&&M.visible!==false){ const g=c.geometry, N=g.attributes.normal, U=g.attributes.uv, I=g.index, n=I?I.count:P.count, V=new Float32Array(n*8); m4.multiplyMatrices(inv,c.matrixWorld); n3.getNormalMatrix(m4);
          for(let i=0;i<n;i++){ const k=I?I.getX(i):i; v.fromBufferAttribute(P,k).applyMatrix4(m4); V[i*8]=v.x; V[i*8+1]=v.y; V[i*8+2]=v.z; if(N){ v.fromBufferAttribute(N,k).applyMatrix3(n3).normalize(); V[i*8+3]=v.x; V[i*8+4]=v.y; V[i*8+5]=v.z; } if(U){ V[i*8+6]=U.getX(k); V[i*8+7]=U.getY(k); } }
          L.push({o:c,M,V}); }
        walk(c); } };
    walk(G); return L; }
  // corta por f(x,y,z)=0: devuelve [lo de f<0, lo de f>=0]
  function cut(V,f){ const A=[],B=[], T=[0,0,0], put=(D,a)=>{ for(let k=0;k<8;k++) D.push(a[k]); };
    for(let i=0;i<V.length;i+=24){ for(let k=0;k<3;k++) T[k]=f(V[i+k*8],V[i+k*8+1],V[i+k*8+2]);
      const s=[T[0]>=0,T[1]>=0,T[2]>=0]; if(s[0]===s[1]&&s[1]===s[2]){ const D=s[0]?B:A; for(let k=0;k<24;k++) D.push(V[i+k]); continue; }
      const p=[0,8,16].map(o=>Array.from(V.slice(i+o,i+o+8)));
      const u=s[0]===s[1]?2:s[0]===s[2]?1:0, a=p[u], b=p[(u+1)%3], c=p[(u+2)%3], ta=T[u], tb=T[(u+1)%3], tc=T[(u+2)%3], mix=(q,w,k)=>q.map((x,j)=>x+(w[j]-x)*k), ab=mix(a,b,ta/(ta-tb)), ac=mix(a,c,ta/(ta-tc)), S=s[u]?B:A, O=s[u]?A:B;
      put(S,a); put(S,ab); put(S,ac); put(O,ab); put(O,b); put(O,c); put(O,ab); put(O,c); put(O,ac); }
    return [A,B]; }
  // tramos cortos a lo largo del tubo para que el hollín tenga degradé; color por vértice
  function sooty(V,zs,soot,cx,cy){ let rest=V; const out=[]; for(const z of zs){ const [a,b]=cut(rest,(x,y,q)=>q-z); if(a.length) out.push(a); rest=b; if(!rest.length) break; } if(rest.length) out.push(rest);
    const n=out.reduce((s,a)=>s+a.length,0)/8, P=new Float32Array(n*3), N=new Float32Array(n*3), U=new Float32Array(n*2), C=new Float32Array(n*3); let i=0;
    for(const a of out) for(let k=0;k<a.length;k+=8,i++){ P.set([a[k],a[k+1],a[k+2]],i*3); N.set([a[k+3],a[k+4],a[k+5]],i*3); U.set([a[k+6],a[k+7]],i*2); C.set(soot(a[k+2],Math.atan2(a[k+1]-cy,a[k]-cx)),i*3); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3)); g.setAttribute('uv',new THREE.BufferAttribute(U,2)); g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.computeBoundingSphere(); return g; }
  // manchas: k=0 pintura limpia, k=1 hollín; algo de marrón óxido en lo más quemado
  const tint=(k,z,a,s)=>{ const n=Math.sin(z*9+a*2+s)*.5+Math.sin(z*23-a*3+s*2)*.3, q=Math.min(1,Math.max(0,k*(1.02+.16*n))), r=q>.75&&n>.35?.5:0, w=1-q; return [w+q*(.13+.13*r),w+q*(.115+.04*r),w+q*(.105)]; };

  function restore(t){ const S=t._cr; if(!S) return; for(const o of S.hid) o.visible=true; if(S.g){ t.barrel.remove(S.g); S.g.traverse(o=>{ if(o.geometry&&!o.userData.shared) o.geometry.dispose(); }); } t._cr=null; }
  const mesh=(p,g,m)=>{ const o=new THREE.Mesh(g,m); o.castShadow=o.receiveShadow=true; p.add(o); return o; };

  // Ametralladora (semiorugas, 29/12/2026): no tiene tubo de cañón. El caño y la camisa se doblan hacia un costado y abajo, con el acero pelado y
  // quemado; rota, además, se corta con la punta desgarrada, el arma queda caída sobre el montaje y el pedazo cae al suelo. Dañada: apenas torcida.
  function buildMG(t,broken,L){ if(!L.length) return; if(t._crN===undefined) t._crN=(Math.random()*1e6)|0; const G=t.barrel, rnd=mulberry0(t._crN+7), s=(t.id||1)*1.7, grp=new THREE.Group(); grp.userData.roto=1;
    let z1=-1e9; for(const p of L) for(let i=2;i<p.V.length;i+=8) z1=Math.max(z1,p.V[i]); if(!(z1>.3)) return;
    const zb=z1*(.42+rnd()*.08), C=z1*(.8+rnd()*.06), Lb=z1*.2, th=broken?.75+rnd()*.3:.16, fi=(rnd()<.5?-1:1)*(1.0+rnd()*.5), dx=Math.sin(fi), dy=-Math.cos(fi), kp=th/Lb, r=.02;   // fi: hacia dónde se dobla (0 = abajo)
    // dobla el espacio: hasta zb queda igual, un codo de largo Lb y después derecho
    const dobla=(x,y,z)=>{ if(z<=zb) return [x,y,z]; const q=x*dx+y*dy, a=Math.min(z-zb,Lb)*kp, R=1/kp, e=Math.max(0,z-zb-Lb), u=R-(R-q)*Math.cos(a)+Math.sin(a)*e, w=zb+(R-q)*Math.sin(a)+Math.cos(a)*e; return [x+(u-q)*dx,y+(u-q)*dy,w]; };
    const zs=[]; for(let i=0;i<=8;i++) zs.push(zb+Lb*i/8); zs.push((zb+Lb+C)/2); const f=(x,y,z)=>z-C-r*(.9*Math.sin(Math.atan2(y,x)*3+s)+.6*Math.sin(Math.atan2(y,x)*7+s*2));
    const S={hid:[],g:grp,broken}, F=[], quem=z=>smooth(z1*.12,z1*.42,z);
    // acero quemado: el material es casi negro y no se aclara multiplicando, así que las piezas del caño pasan a color propio
    const pon=(g,V,M,cur)=>{ const w=sooty(V,zs,z=>{ const k=quem(z), n=.85+.3*Math.sin(z*61+s)*Math.sin(z*23); return [mix1(.045,.30*n,k),mix1(.043,.235*n,k),mix1(.04,.18*n,k)]; },0,0), P=w.attributes.position; if(cur){ for(let i=0;i<P.count;i++){ const q=dobla(P.getX(i),P.getY(i),P.getZ(i)); P.setXYZ(i,q[0],q[1],q[2]); } w.computeVertexNormals(); w.computeBoundingSphere(); } return mesh(g,w,M); };
    // el caño va en una sola malla: suelto, las piezas chicas se apagan de lejos (rendimiento.js) y quedaba un hueco
    const quieto=new Map(), junta=(A,B)=>{ for(let i=0;i<B.length;i++) A.push(B[i]); }, XS=[], FS=[]; for(const p of L){ let V=p.V; if(broken){ const [A,D]=cut(V,f); V=A; junta(FS,D); } const [A,X]=cut(V,(x,y,z)=>z-z1*.16); if(A.length){ if(!quieto.has(p.M)) quieto.set(p.M,[]); junta(quieto.get(p.M),A); } junta(XS,X); S.hid.push(p.o); }
    for(const [M,A] of quieto) mesh(grp,sooty(A,[],()=>[1,1,1],0,0),sootMat(M)); if(XS.length) pon(grp,XS,METAL,1); if(FS.length) F.push(FS);
    if(broken){ // punta: tiritas de chapa abiertas alrededor del corte
      const P=[],K=[]; for(let i=0;i<5;i++){ const a=i/5*6.283+rnd(), h=.35+rnd()*.25, l=r*(2+rnd()*2.4), o=r*(.7+rnd()*1.3), at=(b,rr,z)=>dobla(Math.cos(b)*rr,Math.sin(b)*rr,z), A=at(a-h,r*.95,C-r),B=at(a+h,r*.95,C-r),D=at(a+h*.2,r+o,C+l),E=at(a,r+o*.4,C+l*.55); for(const v of [A,B,E,A,E,D,B,D,E]) P.push(...v); for(let k=0;k<9;k++) K.push(.4,.34,.29); }
      const e=new THREE.BufferGeometry(); e.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); e.setAttribute('color',new THREE.Float32BufferAttribute(K,3)); e.computeVertexNormals(); mesh(grp,e,METAL);
      if(!t._bentDone&&F.length){ t._bentDone=1; const pc=new THREE.Group(), zc=(C+z1)/2, inn=new THREE.Group(); inn.position.set(0,-.03,-zc); pc.add(inn); for(const V of F) pon(inn,V,METAL,0); G.updateMatrixWorld(true); G.localToWorld(pc.position.set(0,0,zc)); const e=new THREE.Euler().setFromQuaternion(G.getWorldQuaternion(pc.quaternion),'YXZ'); pc.rotation.set(0,e.y+rnd()-.5,0,'YXZ'); scene.add(pc);
        pc.addEventListener('removed',()=>pc.traverse(o=>o.geometry&&o.geometry.dispose())); shed.push({o:pc,t,v:new THREE.Vector3(rand(-1,1),rand(.8,1.6),rand(-1,1)),w:new THREE.Vector3(0,rand(-2,2),0),rest:false,age:0}); }
      t.barrel.rotation.x=.13; t.barrel.rotation.z=dx*.35; }
    for(const o of S.hid) o.visible=false; G.add(grp); t._cr=S; }
  const mix1=(a,b,k)=>a+(b-a)*k;

  function build(t,broken){ const G=t.barrel, bm=t.barrelMesh, L=parts(t), main=L.find(p=>p.o===bm); if(!main) return buildMG(t,broken,L); const r=t.T.m.gr||.05, cx=bm.position.x, cy=bm.position.y, s=(t.id||1)*1.7;
    let z0=1e9,z1=-1e9; for(let i=2;i<main.V.length;i+=8){ z0=Math.min(z0,main.V[i]); z1=Math.max(z1,main.V[i]); } const len=z1-z0; if(!(len>.1)) return;
    const grp=new THREE.Group(); grp.userData.roto=1; const S={hid:[],g:grp,broken};
    if(!broken){ const zm=z0+len*.52, soot=(z,a)=>tint(1-smooth(len*.1,len*.34,Math.abs(z-zm)),z,a,s), zs=[]; for(let i=1;i<14;i++) zs.push(z0+len*i/14);
      for(const p of L){ mesh(grp,sooty(p.V,zs,soot,cx,cy),sootMat(p.M)); S.hid.push(p.o); } }
    else { // dónde se corta: el tramo más fino cerca del medio, así no cae en el evacuador
      const rad=z=>{ let R=0; for(const p of L) for(let i=0;i<p.V.length;i+=24){ const V=p.V, a=V[i+2]-z, b=V[i+10]-z, c=V[i+18]-z; if((a<0)===(b<0)&&(b<0)===(c<0)) continue; for(const [j,k,u,w] of [[0,8,a,b],[8,16,b,c],[16,0,c,a]]) if((u<0)!==(w<0)){ const f=u/(u-w), d=Math.hypot(V[i+j]+(V[i+k]-V[i+j])*f-cx,V[i+j+1]+(V[i+k+1]-V[i+j+1])*f-cy); if(d<r*3.5&&d>R) R=d; } } return R||r; };
      let C=z0+len*.45, R=1e9, best=1e9; for(let i=0;i<=12;i++){ const z=z0+len*(.34+.26*i/12), q=rad(z), c=Math.max(q,rad(z-len*.035),rad(z+len*.035))*(1+Math.abs(i-6)*.012); if(c<best-1e-5){ best=c; C=z; R=q; } }
      // dos roturas, según el tanque: abierto en tiras enruladas (reventó) o cortado seco con el borde astillado (fotos que pasó Sebastián)
      if(t._crN===undefined) t._crN=(Math.random()*1e6)|0; const rnd=mulberry0(t._crN+7), burst=rnd()<.6, wall=R*.36, Lp=burst?Math.min(len*.17,R*(3.6+rnd()*1.8)):0, J=[]; for(let i=0;i<24;i++) J.push((rnd()-.5)*(burst?.35:.7)+(burst?0:.6*Math.sin(i/24*Math.PI*2+s)));
      const jag=a=>{ let q=((a/(Math.PI*2))%1+1)%1*24; const i=q|0; q-=i; return R*(J[i%24]*(1-q)+J[(i+1)%24]*q); }, f=(x,y,z)=>z-C-jag(Math.atan2(y-cy,x-cx)), zs=[]; for(let i=1;i<11;i++) zs.push(C-len*.42*(1-i/11)); const Cf=C+Lp*.8, ff=(x,y,z)=>z-Cf-jag(Math.atan2(y-cy,x-cx)), zf=[]; for(let i=1;i<7;i++) zf.push(Cf+len*.3*i/7);
      // cerca del corte el tubo se parte en 24 gajos, para que el borde siga los dientes
      const fine=(V,z,g)=>{ const [A,X]=cut(V,(x,y,q)=>q-z+R*2), [N,D]=cut(X,(x,y,q)=>q-z-R*2); let W=[N]; for(let i=0;i<12;i++){ const c=Math.cos(i*Math.PI/12), e=Math.sin(i*Math.PI/12), O=[]; for(const w of W) for(const k of cut(w,(x,y)=>(y-cy)*c-(x-cx)*e)) if(k.length) O.push(k); W=O; }
        const P=[A],Q=[D]; for(const w of W){ const [k,l]=cut(w,g); P.push(k); Q.push(l); } return [P.flat(),Q.flat()]; };
      const back=(z,a)=>tint(1-smooth(len*.06,len*.42,C-z),z,a,s), front=(z,a)=>tint(1-smooth(len*.02,len*.24,z-Cf),z,a,s+2), F=[];
      for(const p of L){ const A=fine(p.V,C,f)[0], B=fine(p.V,Cf,ff)[1]; if(A.length) mesh(grp,sooty(A,zs,back,cx,cy),sootMat(p.M)); if(B.length) F.push([B,p.M]); S.hid.push(p.o); }
      // metal roto: caras planas con color propio
      const metal=(g,Q)=>{ const P=[],K=[]; for(const [a,b,c,d,h] of Q) for(const tr of [[a,b,c],[a,c,d]]) for(const v of tr){ P.push(...v); K.push(...h); } const e=new THREE.BufferGeometry(); e.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); e.setAttribute('color',new THREE.Float32BufferAttribute(K,3)); e.computeVertexNormals(); return mesh(g,e,METAL); };
      const shade=(h,k)=>{ const q=k-.18+rnd()*.36; return h.map(x=>x*q); }, OUT=[.27,.2,.145], INN=[.2,.175,.15], EDGE=[.4,.36,.32];
      // borde con el grosor de la pared, astillado, y el hueco negro
      const lip=(g,z,dir)=>{ const K=24, rings=[], in_=R-wall; for(let i=0;i<K;i++){ const a=i/K*Math.PI*2, c=Math.cos(a), e=Math.sin(a), j=z+jag(a), at=(r,q)=>[cx+c*r,cy+e*r,q]; rings.push([at(R*.985,j),at(R-wall*(.3+rnd()*.3),j+dir*R*(rnd()-.6)*.25),at(in_*(.97+rnd()*.08),j-dir*R*rnd()*.4),at(in_*.97,z-dir*R*2.6)]); }
        const Q=[]; for(let i=0;i<K;i++){ const A=rings[i],B=rings[(i+1)%K]; for(let k=0;k<3;k++) Q.push([A[k],A[k+1],B[k+1],B[k],shade(k<2?EDGE:INN,1)]); } metal(g,Q);
        const d=mesh(g,new THREE.CircleGeometry(in_,16),DARK); d.position.set(cx,cy,z-dir*R*2.4); if(dir<0) d.rotation.y=Math.PI; d.castShadow=false; };
      lip(grp,C,1);
      if(burst){ const n=3+(rnd()*2.99|0), ws=[]; for(let i=0;i<n;i++) ws.push(.6+rnd()*.8); const tot=ws.reduce((x,y)=>x+y,0), Q=[]; let a0=rnd()*6.28;
        for(const w of ws){ const da=w/tot*Math.PI*2, am=a0+da/2; a0+=da; const c=Math.cos(am), e=Math.sin(am), SG=9, WD=4, H=da*R*.5, lg=Lp*(.6+rnd()*.55), bend=.8+rnd()*1.9, tw=(rnd()-.5)*.5, grid=[]; let rr=R*.985, z=C-R*.25, th=0;
          for(let i=0;i<=SG;i++){ const q=i/SG, row=[]; th=bend*Math.pow(q,1.25); if(i){ rr+=Math.sin(th)*lg/SG; z+=Math.cos(th)*lg/SG; } const ho=R/(1-.75*q), hw=Math.min(H,R*1.5)*(1-.22*q-(i?.06:0)), tk=wall*1.15*(1-.35*q);
            for(let j=0;j<=WD;j++){ const u=(j/WD*2-1), ph=u*(H*(1-q)+hw*q)/ho*(i?.96:1), jt=(j===0||j===WD)&&i?(rnd()-.5)*R*.16:0, lat=Math.sin(ph)*ho+jt, sag=(1-Math.cos(ph))*ho-lat*tw*q, ex=i===SG?rnd()*R*.8:0;
              const pt=k=>{ const o=rr-Math.cos(th)*(sag+k)+Math.sin(th)*ex, y=z+Math.sin(th)*(sag+k)+Math.cos(th)*ex; return [cx+c*o-e*lat,cy+e*o+c*lat,y]; }; row.push([pt(0),pt(tk)]); } grid.push(row); }
          for(let i=0;i<SG;i++){ for(let j=0;j<WD;j++){ const A=grid[i][j],B=grid[i][j+1],D=grid[i+1][j+1],E=grid[i+1][j]; Q.push([A[0],B[0],D[0],E[0],shade(OUT,1+i/SG*.35)],[A[1],E[1],D[1],B[1],shade(INN,.55+i/SG*.9)]); }
            for(const j of [0,WD]) Q.push([grid[i][j][0],grid[i+1][j][0],grid[i+1][j][1],grid[i][j][1],shade(EDGE,.85)]); }
          for(let j=0;j<WD;j++) Q.push([grid[SG][j][0],grid[SG][j+1][0],grid[SG][j+1][1],grid[SG][j][1],shade(EDGE,1)]); }
        metal(grp,Q); }
      // el pedazo que cae: la otra mitad entera
      if(!t._bentDone&&F.length){ t._bentDone=1; const pc=new THREE.Group(), zc=(Cf+z1)/2, inn=new THREE.Group(); inn.position.set(-cx,-cy+Math.max(0,R-.06),-zc); pc.add(inn); for(const [V,M] of F) mesh(inn,sooty(V,zf,front,cx,cy),sootMat(M)); lip(inn,Cf,-1);
        G.localToWorld(pc.position.set(cx,cy,zc)); G.getWorldQuaternion(pc.quaternion); const e=new THREE.Euler().setFromQuaternion(pc.quaternion,'YXZ'); pc.rotation.set(0,e.y,0,'YXZ'); scene.add(pc);
        pc.addEventListener('removed',()=>pc.traverse(o=>o.geometry&&o.geometry.dispose())); shed.push({o:pc,t,v:new THREE.Vector3(rand(-1,1),rand(.6,1.4),rand(-1,1)),w:new THREE.Vector3(0,rand(-.5,.5),0),rest:false,age:0}); } }
    for(const o of S.hid) o.visible=false; G.add(grp); t._cr=S; }

  setBarrelLook=function(t){ if(!t||!t.barrelMesh||!t.barrel) return; const b=t.mod&&(t.mod.barrel??100), want=b<=0?2:b<60?1:0; if((t._crS||0)===want) return;
    restore(t); t._crS=want; if(!want) t._bentDone=0; t.barrel.rotation.x=want===2?.025:0; t.barrel.rotation.z=0;
    if(want) try{ build(t,want===2); }catch(e){ console.warn('cañon-roto',e); restore(t); } };
})();
