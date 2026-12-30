/* autos-danio.js — daño realista de los vehículos civiles (09/12/2026, pedido de Sebastián: "trabajemos en el realismo de los vehículos
   civiles cuando son aplastados o disparados, está muy infantil"; referencias de Sketchfab mirando las miniaturas desde su Chrome:
   "Crushed Car" y "Crushed Classic (Free Raw Scan)" de kryik1023 (aplastados), "Destroyed Car 06/07" de kryik1023 (chocados y baleados),
   "Burned car 01" de yaro.pro, "Burned-out Car 2" de kryik1023 y "Burnt Car wreck" de orphanrtg (incendiados); todo por código).
   Antes: al tocarlo un tanque o una bala el auto se ponía negro de golpe, se achataba entero (escala) y salían 5 bocanadas naranjas.
   Ahora (autos, camionetas, utilitarios, colectivos y camiones; carros y bicis siguen como antes):
   - La carrocería se subdivide la primera vez que se daña (triángulos de ≤ 22 cm) para poder abollarla de verdad.
   - TANQUE: primero lo empuja (se corre y gira según dónde le pegó, con la chapa hundida en el golpe) y después se le sube.
     El aplastado es progresivo: cada cuadro se hunde solo lo que queda debajo del tanque, más bajo bajo las orugas (~30 cm, el motor
     queda más alto) que bajo la panza (~50 cm), con la rampa de la oruga adelante; la chapa que baja se abre hacia afuera, se arruga y
     alguna chapa de los parantes queda levantada. Conserva la pintura (rayada), vidrios reventados que caen, sin fuego (6 % se prende).
   - AMETRALLADORA: cada bala deja su agujero donde pega (hasta 40); en los vidrios, astillas y el vidrio queda astillado (blancuzco).
     Al quedar fuera de servicio: 1–2 cubiertas pinchadas (se ladea) y 45 % empieza a humear el motor y se prende.
   - PERFORANTE: agujero de entrada grande con el borde pelado, sacudón, vidrios astillados; 35 % se prende a los 1,5–5 s.
   - EXPLOSIVO: revientan los vidrios, la chapa se hincha hacia afuera y se hunde del lado de la explosión, pedazos de chapa del color
     del auto, fuego en el acto (40 % la onda lo levanta y cae de costado o volcado, como antes en chatarra.js).
   - INCENDIO que avanza: empieza en el motor o en el habitáculo, crece en ~6 s, arde entero ~30 s y se apaga en ~60 s; humo negro alto,
     resplandor en la chapa; la pintura pasa de a poco al quemado de las referencias (óxido naranja, ceniza clara arriba, hollín en
     ventanas y pasaruedas, restos de pintura abajo); las cubiertas se queman y queda apoyado en las llantas; 30 % revienta el tanque
     de nafta a los 10–18 s (fogonazo y salto).
   - Autos estacionados (los de caja instanciados del núcleo): al romperse pasan a ser un auto de verdad del mismo color en el mismo
     lugar (lista local `LW`, cada PC los suyos, como los props) con todo lo de arriba.
   Online: el aplastado se ve en todas las PCs (cualquier auto destruido debajo de un tanque); empuje y destrucción los decide el anfitrión. */
(()=>{
  if(typeof traffic==='undefined'||typeof vWreckLook!=='function') return;
  const R0=()=>Math.random();
  const hashR=n=>mulberry(((n|0)*2654435761)>>>0);
  const h3=(x,y,z)=>{ let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(z|0,1274126177)|0; h=Math.imul(h^(h>>>13),1103515245); return ((h^(h>>>16))>>>0)/4294967296; };   // con enteros: con senos, romper un auto trababa ~70 ms (≈1 millón por auto)
  const vn=(x,y,z)=>{ const ix=Math.floor(x), iy=Math.floor(y), iz=Math.floor(z), fx=x-ix, fy=y-iy, fz=z-iz, u=fx*fx*(3-2*fx), v=fy*fy*(3-2*fy), w=fz*fz*(3-2*fz);
    const L=(a,b,t)=>a+(b-a)*t, c=(i,j,k)=>h3(ix+i,iy+j,iz+k);
    return L(L(L(c(0,0,0),c(1,0,0),u),L(c(0,1,0),c(1,1,0),u),v),L(L(c(0,0,1),c(1,0,1),u),L(c(0,1,1),c(1,1,1),u),v),w); };
  const fb=(x,y,z)=>vn(x,y,z)*.55+vn(x*2.1,y*2.1,z*2.1)*.3+vn(x*4.7,y*4.7,z*4.7)*.15;
  const MC=new Map(), matOf=c=>{ let m=MC.get(c); if(!m){ m=new THREE.MeshLambertMaterial({color:c}); MC.set(c,m); } return m; };
  const isCart=V=>!V||V.two||V.k==='bike'||V.k==='cart'||V.k==='moto';
  const clamp1=x=>x<0?0:x>1?1:x;

  // ---------- subdividir (no indexada: posición, normal, color) ----------
  function subdiv(geo,maxL,cap){ const g=geo.index?geo.toNonIndexed():geo, names=Object.keys(g.attributes).filter(n=>g.attributes[n].itemSize<=4);
    const sz=names.map(n=>g.attributes[n].itemSize), src=names.map(n=>g.attributes[n].array), stride=sz.reduce((a,b)=>a+b,0), pi=names.indexOf('position');
    const po=sz.slice(0,pi).reduce((a,b)=>a+b,0), n=g.attributes.position.count;
    const getV=i=>{ const v=new Float32Array(stride); let o=0; for(let k=0;k<names.length;k++) for(let j=0;j<sz[k];j++) v[o++]=src[k][i*sz[k]+j]; return v; };
    const d2=(a,b)=>{ const x=a[po]-b[po], y=a[po+1]-b[po+1], z=a[po+2]-b[po+2]; return x*x+y*y+z*z; };
    const st=[], out=[], m2=maxL*maxL; for(let i=0;i+2<n;i+=3) st.push([getV(i),getV(i+1),getV(i+2)]); let tris=st.length;
    while(st.length){ const t=st.pop(), e0=d2(t[0],t[1]), e1=d2(t[1],t[2]), e2=d2(t[2],t[0]), k=e0>e1?(e0>e2?0:2):(e1>e2?1:2), e=[e0,e1,e2][k];
      if(e<=m2||tris>=cap){ out.push(t); continue; }
      const a=t[k], b=t[(k+1)%3], c=t[(k+2)%3], m=new Float32Array(stride); for(let j=0;j<stride;j++) m[j]=(a[j]+b[j])*.5;
      st.push([a,m,c],[m,b,c]); tris++; }
    const G=new THREE.BufferGeometry(), N=out.length*3;
    names.forEach((nm,k)=>{ const A=new Float32Array(N*sz[k]); let off=0; for(let q=0;q<k;q++) off+=sz[q]; let w=0;
      for(const t of out) for(const v of t) for(let j=0;j<sz[k];j++) A[w++]=v[off+j];
      G.setAttribute(nm,new THREE.BufferAttribute(A,sz[k])); });
    G.computeBoundingSphere(); return G; }

  // ---------- preparar el auto para dañarlo ----------
  const crackTex=(()=>{ const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'); x.fillStyle='rgba(40,52,60,.55)'; x.fillRect(0,0,256,256);
    const R=mulberry(91); for(let k=0;k<5;k++){ const cx=R()*256, cy=R()*256; x.strokeStyle='rgba(235,242,246,.85)'; x.lineWidth=1.1;
      for(let a=0;a<14;a++){ let px=cx, py=cy, an=a/14*6.28+R()*.3; x.beginPath(); x.moveTo(px,py); for(let s=0;s<6;s++){ px+=Math.cos(an)*(10+R()*18); py+=Math.sin(an)*(10+R()*18); an+=(R()-.5)*.5; x.lineTo(px,py); } x.stroke(); }
      x.lineWidth=.8; for(let r=8;r<70;r+=9+R()*10){ x.beginPath(); for(let a=0;a<=24;a++){ const an=a/24*6.28, rr=r*(.8+R()*.4); a?x.lineTo(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr):x.moveTo(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr); } x.stroke(); }
      x.fillStyle='rgba(240,245,248,.7)'; x.beginPath(); x.arc(cx,cy,5,0,7); x.fill(); }
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; })();
  const crazeMat=new THREE.MeshStandardMaterial({color:0xffffff,map:crackTex,roughness:.5,metalness:.1,transparent:true,depthWrite:false});
  function glassUV(geo){ const P=geo.attributes.position, N=geo.attributes.normal, A=new Float32Array(P.count*2);
    for(let i=0;i<P.count;i++){ const nx=Math.abs(N?N.getX(i):0), nz=Math.abs(N?N.getZ(i):1); const u=nx>nz?P.getZ(i):P.getX(i); A[i*2]=u*.55; A[i*2+1]=P.getY(i)*.55; }
    geo.setAttribute('uv',new THREE.BufferAttribute(A,2)); }
  const goneMat=new THREE.MeshBasicMaterial({color:0x0a0a0a,transparent:true,opacity:.18,depthWrite:false});
  const shardMat=new THREE.MeshStandardMaterial({color:0xc9dde6,roughness:.1,metalness:.5});
  const holeMat=new THREE.MeshBasicMaterial({color:0x0b0a09}), rimMatH=new THREE.MeshBasicMaterial({color:0x8a8d90});
  const holeGeo=new THREE.CircleGeometry(1,7), ringGeo=new THREE.RingGeometry(.75,1.15,8);
  const _v=new THREE.Vector3(), _w=new THREE.Vector3(), _q=new THREE.Quaternion(), _m=new THREE.Matrix4(), _s=new THREE.Vector3(), Z=new THREE.Vector3(0,0,1);
  function prep(C){ const g=C.g, u=g.userData; if(u._dmg) return u._dmg;
    let body=null, glass=null; g.children.forEach(o=>{ if(!o.isMesh||!o.geometry||!o.geometry.attributes.position) return;
      if(o.material===glassMat) glass=o; else if(o.material&&o.material.vertexColors&&!body) body=o; });
    const D=u._dmg={body,glass,holes:null,nh:0,tires:[],y0:null,c0:null,burnT:0,H:1.5,W:(u.V&&u.V.W)||1.8,L:u.len||4.6};
    if(body){ body.geometry=subdiv(body.geometry,.22,14000); if(body.material){ const pt=body.material.userData.pint; body.material=body.material.clone(); if(pt&&window.CARRO){ body.material.userData.pint=0; CARRO.pintura(body.material); } } u.mats=[body.material]; u.m=body.material;
      const P=body.geometry.attributes.position, CA=body.geometry.attributes.color; D.y0=new Float32Array(P.count); D.c0=CA?new Float32Array(CA.array):null;
      let ymin=1e9, ymax=-1e9; for(let i=0;i<P.count;i++){ const y=P.getY(i); D.y0[i]=y; if(y<ymin) ymin=y; if(y>ymax) ymax=y; } D.ymin=ymin; D.H=ymax-ymin||1.5;
      const V=u.V||{}, wr=V.wr||.32, wz=V.wz||[1.35,-1.35];
      if(CA) for(let i=0;i<P.count;i++){ const r=CA.getX(i), gg=CA.getY(i), b=CA.getZ(i), lum=(r+gg+b)/3, y=P.getY(i), z=P.getZ(i), x=P.getX(i);
        if(y>2*wr+.06||Math.abs(x)<D.W/2-.42) continue; let wi=-1; for(let k=0;k<wz.length;k++) if(Math.abs(z-wz[k])<wr*1.12) wi=k; if(wi<0) continue;
        if(lum<.14) D.tires.push(i,wi); }
      D.wr=wr; D.wz=wz; }
    if(glass){ glass.geometry=subdiv(glass.geometry,.3,4000); glassUV(glass.geometry); const P=glass.geometry.attributes.position; D.gy0=new Float32Array(P.count); for(let i=0;i<P.count;i++) D.gy0[i]=P.getY(i); }
    if(u._col==null&&body&&D.c0){ const P=body.geometry.attributes.position; let bi=0, by=-1e9; for(let i=0;i<P.count;i++){ const y=P.getY(i); if(y>by){ by=y; bi=i; } } u._col=new THREE.Color(D.c0[bi*3],D.c0[bi*3+1],D.c0[bi*3+2]).getHex(); }
    return D; }
  function commit(D,colors){ if(!D.body) return; const G=D.body.geometry; G.attributes.position.needsUpdate=true; if(colors&&G.attributes.color) G.attributes.color.needsUpdate=true;
    G.computeVertexNormals(); G.computeBoundingSphere(); if(D.glass){ const g2=D.glass.geometry; g2.attributes.position.needsUpdate=true; g2.computeVertexNormals(); g2.computeBoundingSphere(); } }
  const local=(C,wx,wz)=>{ const dx=wx-C.x, dz=wz-C.z, c=Math.cos(C.h), s=Math.sin(C.h); return [dx*c-dz*s, dx*s+dz*c]; };
  const world=(C,x,y,z)=>{ const c=Math.cos(C.h), s=Math.sin(C.h); return new THREE.Vector3(C.x+x*c+z*s, (C.g?C.g.position.y:heightAt(C.x,C.z))+y, C.z-x*s+z*c); };

  // ---------- vidrios ----------
  function glassBreak(C,how){ const D=prep(C); if(!D.glass||D.glassSt==='gone') return;
    const p=world(C,0,1.15,0), n=how==='he'?26:how==='crush'?18:how==='mg'?6:10;
    debris(p,n,shardMat,how==='he'?6:2.2,.35); if(window.vidriosFuego&&vidriosFuego.tinkle) vidriosFuego.tinkle(p,how==='mg'?3:10);
    if(how==='mg'||how==='ap'){ if(D.glassSt!=='craze'){ D.glass.material=crazeMat; D.glassSt='craze'; } }
    else { D.glass.material=goneMat; D.glassSt='gone'; } }

  // ---------- agujeros de bala y de perforante ----------
  const ray=new THREE.Raycaster();
  function hole(C,wp,dir,big){ const D=prep(C); if(!D.body) return false; const g=C.g; g.updateMatrixWorld(true);
    ray.set(_v.copy(wp).addScaledVector(dir,-1.6),dir); ray.far=4; const ts=[D.body]; if(D.glass) ts.push(D.glass);
    const h=ray.intersectObjects(ts,false)[0]; if(!h) return false;
    if(h.object===D.glass){ glassBreak(C,'mg'); return true; }
    if(!D.holes){ D.holes=new THREE.InstancedMesh(holeGeo,holeMat,80); D.holes.count=0; D.rims=new THREE.InstancedMesh(ringGeo,rimMatH,80); D.rims.count=0; g.add(D.holes); g.add(D.rims); }
    if(D.nh>=80) return true; const inv=_m.copy(g.matrixWorld).invert(), nw=h.face.normal.clone().transformDirection(h.object.matrixWorld), nl=nw.clone().transformDirection(inv);
    const pl=h.point.clone().addScaledVector(nw,.008).applyMatrix4(inv); _q.setFromUnitVectors(Z,nl);
    const r=big?rand(.15,.22):rand(.045,.065);   _m.compose(pl,_q,_s.set(r,r,r)); D.holes.setMatrixAt(D.nh,_m);   // más grandes: de lejos no se veían (11/12/2026)
    _m.compose(pl.addScaledVector(nl,-.003),_q,_s.set(r*(big?1.25:1.05),r*(big?1.25:1.05),r)); D.rims.setMatrixAt(D.nh,_m); D.nh++;
    D.holes.count=D.rims.count=D.nh; D.holes.instanceMatrix.needsUpdate=D.rims.instanceMatrix.needsUpdate=true; return true; }

  // ---------- deformaciones ----------
  // abollón local (empuje de un tanque, golpe de perforante): hunde la chapa cerca del punto en la dirección dada
  function dent(C,lx,ly,lz,dx,dz,depth,rad){ const D=prep(C); if(!D.body) return; const P=D.body.geometry.attributes.position, CA=D.body.geometry.attributes.color;
    for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i), d=Math.hypot(x-lx,(y-ly)*.8,z-lz); if(d>rad) continue;
      const k=(1-d/rad)**2*depth*(.7+.6*vn(x*7,y*7,z*7)); P.setXYZ(i,x+dx*k,y-k*.15,z+dz*k);
      if(CA&&k>.03&&D.c0){ const j=i*3, s=.86; CA.setXYZ(i,Math.min(CA.getX(i),D.c0[j]*s),Math.min(CA.getY(i),D.c0[j+1]*s),Math.min(CA.getZ(i),D.c0[j+2]*s)); } }   // oscurece una sola vez (antes ×0,85 cada cuadro de empuje: quedaba negro)
    commit(D,true); }
  // aplastado progresivo bajo el tanque t (devuelve true si cambió algo)
  const _pe=new THREE.Euler(), _pm=new THREE.Matrix4(), _pi=new THREE.Matrix4(), _pv=new THREE.Vector3();
  function crushStep(C,t){ const D=prep(C); if(!D.body) return false; const M=t.T&&t.T.m||{}, L=M.L||6.5, Wt=M.W||3.2, trw=(M.w2&&M.w2.trW)||Math.min(.62,Wt*.17), tx=Wt/2-trw/2;
    const [px,pz]=local(C,t.pos.x,t.pos.z), a=t.heading-C.h, sa=Math.sin(a), ca=Math.cos(a), Lh=L/2, eng=D.L/2-1.15;
    if(D.body&&D.body.geometry.attributes.color&&!D.cBase) D.cBase=new Float32Array(D.body.geometry.attributes.color.array);
    // pose (volcado o de costado, 17/12/2026, pedido de Sebastián: "si está volteado debería ser aplastado como está"; antes el aplastado
    // lo devolvía a la posición normal): se trabaja con cada vértice ya girado según la pose (alturas sobre el suelo) y se vuelve atrás
    const pz0=C._pose, posed=pz0&&(Math.abs(pz0.rz||0)>.3||Math.abs(pz0.rx||0)>.3);
    if(posed){ _pe.set(pz0.rx||0,0,pz0.rz||0,'YXZ'); _pm.makeRotationFromEuler(_pe); _pi.copy(_pm).invert(); }
    let ch=0; const FO=.95; const apply=(geo,isBody)=>{ const P=geo.attributes.position, CA=isBody?geo.attributes.color:null, Y0=posed?null:isBody?D.y0:D.gy0;
      for(let i=0;i<P.count;i++){ let x=P.getX(i), y=P.getY(i), z=P.getZ(i); const zl=z; if(posed){ _pv.set(x,y,z).applyMatrix4(_pm); x=_pv.x; y=_pv.y+(pz0.dy||0); z=_pv.z; }
        const rx=x-px, rz=z-pz, al=rx*sa+rz*ca; if(al>Lh+FO||al<-Lh-FO) continue;
        const la=rx*ca-rz*sa, ala=Math.abs(la); if(ala>Wt/2+FO) continue; const ol=Math.max(0,ala-Wt/2,al-Lh,-Lh-al);
        const ramp=Math.max(0,al-(Lh-1.05),-(al+(Lh-.8)))*.85;                                      // la oruga sube en las puntas
        const onTrk=Math.abs(ala-tx)<trw/2+.12, front=posed?0:zl>eng?.16:zl<-D.L/2+.7?.06:0;
        let yT=(onTrk?.3+front:.52+front*.5)+ramp+(vn(x*5,y*3,z*5)-.5)*.07; if(ol>0) yT+=((Y0?Y0[i]:y)-yT)*Math.pow(ol/FO,.8); if(y<=yT) continue;
        const c=y-yT, n1=vn(x*6+1,y*6,z*6)-.5, n2=vn(x*9,y*9+3,z*9)-.5, sx=x>=0?1:-1;
        let ny=yT+Math.min(c,.5)*.05+Math.abs(n2)*Math.min(c,.35)*.22, nx=x+sx*c*.16*(.6+n1), nz=z+n2*c*.07;
        if(isBody&&!posed&&D.y0[i]>D.ymin+D.H*.62&&Math.abs(x)>D.W/2-.28&&h3(Math.round(x*3),Math.round(z*2.5),7)>.8){ ny+=Math.min(c,.6)*.32; nx+=sx*c*.22; }   // chapa levantada
        if(posed){ _pv.set(nx,ny-(pz0.dy||0),nz).applyMatrix4(_pi); nx=_pv.x; ny=_pv.y; nz=_pv.z; }
        P.setXYZ(i,nx,ny,nz); ch++;
        if(CA&&D.cBase){ const k=clamp1((posed?Math.hypot(P.getX(i)-nx,P.getY(i)-ny,P.getZ(i)-nz)*2:D.y0[i]-ny)*.8), B=D.cBase, j=i*3; if(h3(Math.round(x*9),Math.round(y*9),Math.round(z*9))>.9){ const m=.35*k; CA.setXYZ(i,B[j]+(.62-B[j])*m,B[j+1]+(.62-B[j+1])*m,B[j+2]+(.6-B[j+2])*m); }
          else { const sc=1-.14*k; CA.setXYZ(i,B[j]*sc,B[j+1]*sc,B[j+2]*sc); } } } };
    apply(D.body.geometry,true); if(D.glass) apply(D.glass.geometry,false);
    // lo que no es carrocería ni vidrio (patentes, luces con textura, cartel del taxi): si queda debajo del tanque, se aplasta contra el piso
    if(!D.extra){ D.extra=[]; const skip=new Set([D.body,D.glass,D.holes,D.rims]); C.g.traverse(o=>{ if(o.isMesh&&!skip.has(o)) D.extra.push(o); }); }
    for(const o of D.extra){ if(!o.visible) continue; o.getWorldPosition(_v); const [ex,ez]=local(C,_v.x,_v.z), rx=ex-px, rz=ez-pz, al=rx*sa+rz*ca, la=rx*ca-rz*sa;
      if(Math.abs(al)<Lh&&Math.abs(la)<Wt/2+.2&&_v.y-C.g.position.y>.35) o.visible=false; }
    if(ch){ commit(D,true); if(!D.crushFx||now-D.crushFx>.35){ D.crushFx=now; const p=world(C,0,.6,0); puff(p,0x7a7266,rand(1.5,2.4),.9,1,.35); debris(p,3,shardMat,1.5,.3);
        if(typeof sfx==='function') sfx('metal',p,.45,{rate:rand(.42,.6)}); } }
    return ch>0; }
  // explosión: la chapa se hincha hacia afuera y se hunde del lado de la explosión
  function blastDeform(C,bx,bz){ const D=prep(C); if(!D.body) return; const P=D.body.geometry.attributes.position, [lx,lz]=bx!=null?local(C,bx,bz):[R0()-.5,R0()-.5], dl=Math.hypot(lx,lz)||1, ux=lx/dl, uz=lz/dl;
    const cy=D.ymin+D.H*.5;
    for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i), n=fb(x*2.5,y*2.5,z*2.5)-.45, ox=x, oy=y-cy, oz=z*.5, ol=Math.hypot(ox,oy,oz)||1;
      const face=(x*ux+z*uz)/(Math.hypot(x,z)||1), k=.05+.09*n;
      let nx=x+ox/ol*k, ny=y+oy/ol*k*.6, nz=z+oz/ol*k;
      if(face>.3){ const kk=(face-.3)*.22*(.6+n); nx-=ux*kk; nz-=uz*kk; }
      if(y>D.ymin+D.H*.7) ny+=Math.max(0,n)*.12;                                                     // techo que se infla
      P.setXYZ(i,nx,ny,nz); }
    commit(D,false); }
  // cubiertas que se queman/pinchan: k 0..1 achica la goma hacia la llanta
  function tireShrink(D,k,only){ if(!D.body||!D.tires.length) return; const P=D.body.geometry.attributes.position, wr=D.wr;
    if(!D.t0){ D.t0=new Float32Array(D.tires.length/2*3); for(let j=0;j<D.tires.length;j+=2){ const i=D.tires[j]; D.t0.set([P.getX(i),P.getY(i),P.getZ(i)],j/2*3); } }
    for(let j=0;j<D.tires.length;j+=2){ const i=D.tires[j], wi=D.tires[j+1]; if(only&&!only.includes(wi)) continue; const b=j/2*3, x=D.t0[b], y=D.t0[b+1], z=D.t0[b+2], wz=D.wz[wi];
      const dy=y-wr, dz=z-wz, f=1-.42*k; P.setXYZ(i,x*(1-.08*k),wr+dy*f-(wr*.42*k),wz+dz*f); }
    commit(D,false); }

  // ---------- pintura quemada (de las referencias) ----------
  const cR1=new THREE.Color(0x2e2520), cR2=new THREE.Color(0x5e3c26), cAsh=new THREE.Color(0x8f8a82), cSoot=new THREE.Color(0x141210), cUnder=new THREE.Color(0x17130f), cRim=new THREE.Color(0x4a4744), tc=new THREE.Color(), oc=new THREE.Color();
  function burntColors(D,seed){ if(!D.body||!D.c0) return null; const P=D.body.geometry.attributes.position, N=D.body.geometry.attributes.normal, out=new Float32Array(D.c0.length), wr=D.wr||.32;
    const tireSet=new Set(); for(let j=0;j<D.tires.length;j+=2) tireSet.add(D.tires[j]);
    for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i), t=(D.y0[i]-D.ymin)/D.H, ny=N?N.getY(i):0;
      oc.setRGB(D.c0[i*3],D.c0[i*3+1],D.c0[i*3+2]); const lum=(oc.r+oc.g+oc.b)/3;
      const r=fb(x*2.2+seed,y*2.2,z*2.2), r2=fb(x*5+seed*2,y*5,z*5), r3=vn(x*14,y*14,z*14);
      if(tireSet.has(i)) tc.copy(cAsh).multiplyScalar(.55+.3*r3);
      else if(t<.16) tc.copy(cUnder);
      else if(lum>.55&&y<wr*1.9&&Math.abs(x)>D.W/2-.4) tc.copy(cRim).multiplyScalar(.8+.4*r3);              // llantas
      else { tc.copy(cR1).lerp(cR2,clamp1(.2+1.1*(r-.3)));
        if(ny>.55||t>.72) tc.lerp(cAsh,clamp1((r2-.38)*2.6)*.85);                                             // ceniza en techo, capot y baúl
        let wh=9; for(const w of (D.wz||[])) wh=Math.min(wh,Math.hypot(z-w,y-wr)); if(wh<wr*1.7) tc.lerp(cSoot,clamp1((wr*1.7-wh)/(wr*.8))*.85);   // pasaruedas
        if(t>.5&&t<.7) tc.lerp(cSoot,.45*clamp1(1-r2*1.4));                                                   // marcos de las ventanas
        if(t>.18&&t<.5&&r>.5) tc.lerp(oc.multiplyScalar(.55),.8);                                            // restos de pintura abajo
        tc.multiplyScalar(.82+.36*r3); }
      out[i*3]=tc.r; out[i*3+1]=tc.g; out[i*3+2]=tc.b; }
    return out; }

  // ---------- incendio ----------
  const FIRES=new Set();
  function ignite(C,from,delay){ const D=prep(C); if(D.fire) return; D.fire={t0:now+(delay||0),from:from||'eng',boom:hashR(C.id+5)()<.3,boomT:10+hashR(C.id+6)()*8,done:false,lastC:-1};
    D.burnC=burntColors(D,hashR(C.id)()*20); if(D.body&&D.body.geometry.attributes.color) D.cNow=new Float32Array(D.body.geometry.attributes.color.array); FIRES.add(C); }
  function fireStep(C,dt){ const D=C.g&&C.g.userData._dmg, F=D&&D.fire; if(!F){ FIRES.delete(C); return; } const age=now-F.t0; if(age<0) return;
    const camD=camera.position.distanceTo(_w.set(C.x,camera.position.y,C.z)), near=camD<320;
    const I=age<6?(F.from==='he'?.6+.4*age/6:age/6):age<34?1:age<62?1-(age-34)/28:0;
    // humo del motor antes de prenderse del todo
    if(age<4&&F.from==='eng'&&near&&R0()<dt*6) puff(world(C,0,.95,D.L/2-.7),0x8a8580,rand(1,1.8),2.2,1.6,.4);
    // llamas
    if(I>0&&near){ const n=Math.min(6,Math.floor(I*dt*42+R0()));
      for(let k=0;k<n;k++){ const q=R0(); let p;
        if(age<5&&F.from==='eng') p=world(C,rand(-.6,.6),rand(.7,1.1),D.L/2-rand(.4,1.1));
        else if(q<.45) p=world(C,rand(-.6,.6),rand(.8,1.3),rand(-D.L*.25,D.L*.25));
        else if(q<.7) p=world(C,rand(-.6,.6),rand(.7,1.0),D.L/2-rand(.3,1.0));
        else if(q<.85) p=world(C,rand(-.6,.6),rand(.6,.9),-D.L/2+rand(.3,1.0));
        else { const w=(D.wz||[0])[(R0()*(D.wz||[0]).length)|0]; p=world(C,(R0()<.5?-1:1)*(D.W/2-.1),.3,w); }
        flameAt(p,.5+I*.8); }
      if(R0()<dt*4*I) puff(world(C,0,1.6,0),0x1b1917,rand(3,4.5)*(.6+I*.5),rand(4,6),3.2,.55); }
    if(age>=62&&age<150&&near&&R0()<dt*2*(1-(age-62)/88)) puff(world(C,0,1.0,0),0x3a3632,rand(2,3),5,1.8,.35);
    // resplandor en la chapa
    if(D.body&&D.body.material&&D.body.material.emissive){ const e=I*(.55+.45*Math.sin(now*17+C.id)*Math.sin(now*6.3)); D.body.material.emissive.setRGB(.11*e,.045*e,.01*e); }
    // pintura que se quema de a poco
    if(D.burnC&&D.c0){ const k=clamp1((age-4)/40); if(k-F.lastC>.04||(k>=1&&F.lastC<1)){ F.lastC=k; const CA=D.body.geometry.attributes.color, A=CA.array, cur=D.cNow||D.c0;
        for(let i=0;i<A.length;i++) A[i]=cur[i]+(D.burnC[i]-cur[i])*k; CA.needsUpdate=true; } }
    if(age>3&&D.glass&&D.glassSt!=='gone'){ D.glass.material=goneMat; D.glassSt='gone'; }
    // cubiertas quemadas: queda en las llantas
    if(age>8&&age<24){ const k=clamp1((age-8)/14); if(!F.tk||k-F.tk>.08){ F.tk=k; tireShrink(D,k); C._sink=Math.max(C._sink||0,D.wr*.42*k); } }
    // tanque de nafta
    if(F.boom&&age>F.boomT){ F.boom=false; const big=F.boomT<1, p=world(C,0,.6,-D.L/2+.8); for(let i=0;i<(big?14:6);i++) puff(p.clone().add(_v.set(rand(-1.5,1.5),rand(0,1.5),rand(-1.5,1.5))),R0()<.5?0xff7a1a:0xffc04a,rand(2.5,4)*(big?1.5:1),.7,2.5,1,true);
      if(typeof sfx==='function') sfx('expl',p,.55,{rate:1.3}); debris(p,8,matOf(0x2a2420),5,.5); C._hop={t:0}; }
    if(age>150){ F.done=true; FIRES.delete(C); if(D.body&&D.body.material&&D.body.material.emissive) D.body.material.emissive.setRGB(0,0,0); } }

  // ---------- qué pasa al quedar destruido ----------
  function wreckFx(C,cause){ const u=C.g.userData, D=prep(C), R=hashR(C.id+13); (u.riders||[]).forEach(r=>r.g.visible=false); C.burn=0;
    if(cause==='crush'){ glassBreak(C,'crush'); if(R()<.06) ignite(C,'eng',4+R()*6); }
    else if(cause==='mg'){ const w=[(R()*(D.wz||[0,1]).length)|0]; if(R()<.4) w.push((w[0]+1)%(D.wz||[0,1]).length); tireShrink(D,.55,w);
      C._tilt={rx:(w.includes(0)?.035:-.035),rz:(R()<.5?.03:-.03)}; C._sink=.05; glassBreak(C,'mg'); if(R()<.2) ignite(C,'eng',4+R()*8); }
    else if(cause==='ap'){ glassBreak(C,'ap'); const b=C._blast; if(b){ const dir=_w.set(C.x-b.x,0,C.z-b.z).normalize().clone(); hole(C,_v.set(b.x,C.g.position.y+.75,b.z).clone(),dir,true);
        const [lx,lz]=local(C,b.x,b.z), l=Math.hypot(lx,lz)||1; dent(C,lx/l*D.W*.5,.75,lz/l*D.L*.4,-lx/l,-lz/l,.12,.55); }
      // cañonazo perforante (pedido de Sebastián, 09/12/2026: con alto calibre tienen que volar por los aires o explotar)
      const q=R(); if(q<.3){ fuelBoom(C,D,R,.15); launch(C,D,R,5+R()*3); } else if(q<.6){ launch(C,D,R,3+R()*2.5); ignite(C,'eng',1.5+R()*3); } else { C._rock={t:0,a:.12}; if(R()<.5) launch(C,D,R,2.5+R()*2); } }
    else { glassBreak(C,'he'); blastDeform(C,C._blast&&C._blast.x,C._blast&&C._blast.z); const p=world(C,0,1,0), mat=matOf(u._col!=null?u._col:0x777777);
      debris(p,10,mat,6,.6); for(let i=0;i<5;i++) puff(p.clone().add(_v.set(rand(-1.2,1.2),rand(0,1),rand(-1.2,1.2))),R()<.5?0xff7a1a:0xffb03a,rand(2.2,3.6),.6,2.4,1,true);
      // explosivo: siempre explota (revienta el tanque de nafta en el acto) y casi siempre sale volando
      fuelBoom(C,D,R,0); if(R()<.85) launch(C,D,R,6.5+R()*4.5); } }
  // revienta el tanque de nafta: bola de fuego enseguida (antes era el 30 % a los 10–18 s)
  function fuelBoom(C,D,R,delay){ ignite(C,'he',0); const F=D.fire; if(F){ F.boom=true; F.boomT=delay; } }
  // lo levanta la onda o el impacto: sube según vy, gira en el aire y cae volcado o de costado (también los estacionados, `local`)
  function launch(C,D,R,vy){ if(C._pose) return; if(vMass(C)>6){ C._rock={t:0,a:.1}; C._hop={t:0}; return; }   // a un colectivo o un camión la onda no lo da vuelta
    const h=D.H||1.45, w=D.W||1.8, side=R()<.5, b=C._blast, away=b?Math.atan2(C.x-b.x,C.z-b.z):R()*6.28, T=Math.max(.9,2*vy/9.8), d=(vy*.45)*(.7+R()*.6);
    C._pose=side?{dy:w*.48,rx:0,rz:1.5*(R()<.5?1:-1)}:{dy:h*.86,rx:(R()-.5)*.1,rz:Math.PI};
    C._jump={t:0,vy,T,dx:Math.sin(away)*d,dz:Math.cos(away)*d,sp:(R()-.5)*(vy>6?5:2.5)}; }

  // ---------- reemplazos del núcleo ----------
  const _vw=vWreckLook;
  vWreckLook=function(C){ const u=C.g&&C.g.userData;
    // motos: se caen y conservan la pintura (antes quedaban negras/oxidadas al primer balazo); solo el explosivo las quema
    if(u&&u.V&&u.V.two&&u.V.k!=='bike'&&C._cause!=='he'){ (u.riders||[]).forEach(r=>r.g.visible=false); C.lay=1; C.burn=0; debris(world(C,0,.6,0),4,shardMat,2,.3); return; }
    if(!u||isCart(u.V)||C.id>=9e5) return _vw.apply(this,arguments);
    let cause=C._cause;
    if(!cause){ if(tanks.some(t=>!t.dead&&t.pos&&Math.hypot(t.pos.x-C.x,t.pos.z-C.z)<(t.R||3)+2.6)) cause='crush'; else if(C._seenLive) cause='he'; else return _vw.apply(this,arguments); }
    try{ wreckFx(C,cause); }catch(e){ console.warn('autos-danio',e); return _vw.apply(this,arguments); } };
  // wreckCar sin las 5 bocanadas naranjas (los efectos los pone wreckFx según la causa)
  const _wc=wreckCar;
  wreckCar=function(C,by,occupied){ const u=C.g&&C.g.userData; if(C.state===3||!u||isCart(u.V)) return _wc.apply(this,arguments);
    C.state=3; C.v=0; vWreckLook(C); if(occupied&&by&&by.crew&&!by.inf) award(by.crew,'Civil abatido',-50,-60); };
  // los tanques: primero empujan el auto (se corre y gira, abollado en el golpe) y después se le suben
  // ---------- vehículos pesados: no se aplastan (11/12/2026, pedido de Sebastián: "hay vehículos que el tanque los traspasa; todo lo que
  // tenga volumen se debe poder destruir, chocar o me tiene que detener en seco dependiendo de qué sea") ----------
  // masa en toneladas: hasta ~3 t se empujan y se aplastan (autos, camionetas, combis); los medianos (camiones, colectivos) se empujan
  // despacio si el tanque pesa mucho más y si no lo frenan; los pesados (semis cargados, cisternas) frenan en seco. El acoplado del semi
  // de ADA es otra caja (antes el tanque lo atravesaba: solo contaba el tractor).
  const VMASS={camion2:9,truck:9,miltruck:8,camion30:6,volcador:14,autobomba:14,recolector:14,colectivo:13,bus:13,bus30:9,tractor:4,semi:30,cisterna:32,semiada:30,jeep:2,van:2.4,combi:2.4,ambu:2.8,amb:2.8};
  const vMass=C=>{ const V=C.g&&C.g.userData.V||{}; return VMASS[V.k]||((C.len||4.6)>6.5?10:1.4); };
  const _tb=new THREE.Box3(), _tv=new THREE.Vector3(), _tq=new THREE.Quaternion(), _te=new THREE.Euler();
  function boxesOf(C){ const u=C.g.userData, V=u.V||{}, out=[{cx:C.x,cz:C.z,c:Math.cos(C.h),s:Math.sin(C.h),hw:(V.W||2.4)/2,hd:(C.len||8)/2}];
    if(u.trailer){ const tr=u.trailer; if(!tr.userData._lb){ const q=tr.quaternion.clone(), pp=tr.position.clone(), par=tr.parent; tr.parent=null; tr.position.set(0,0,0); tr.quaternion.identity(); tr.updateMatrixWorld(true);
        _tb.setFromObject(tr); tr.userData._lb={cx:(_tb.min.x+_tb.max.x)/2,cz:(_tb.min.z+_tb.max.z)/2,hw:(_tb.max.x-_tb.min.x)/2,hd:(_tb.max.z-_tb.min.z)/2}; tr.parent=par; tr.position.copy(pp); tr.quaternion.copy(q); tr.updateMatrixWorld(true); }
      const L=tr.userData._lb; tr.updateMatrixWorld(true); tr.getWorldQuaternion(_tq); _te.setFromQuaternion(_tq,'YXZ'); const h=_te.y; _tv.set(L.cx,0,L.cz).applyMatrix4(tr.matrixWorld);
      out.push({cx:_tv.x,cz:_tv.z,c:Math.cos(h),s:Math.sin(h),hw:L.hw,hd:L.hd}); }
    return out; }
  function heavyHit(t,C,mv,mt,dt){ const p=t.pos, fx=Math.sin(t.heading), fz=Math.cos(t.heading), dir=Math.sign(t.speed)||0, cr=t.cr||1.6; let hit=false;
    for(const B of boxesOf(C)){ if(Math.hypot(B.cx-p.x,B.cz-p.z)>B.hd+(t.co||2)+cr+1) continue;
      for(const k of [1,-1]){ const cx=p.x+fx*(t.co||2)*k, cz=p.z+fz*(t.co||2)*k, push=obPush(cx,cz,cr,{ob:B}); if(!push) continue; hit=true;
        const n=Math.hypot(push.x,push.z)||1, into=-(fx*push.x+fz*push.z)/n*dir, v=Math.abs(t.speed), ratio=mv/mt;
        if(into>.2&&ratio<.45&&v>.8){                                     // el tanque pesa mucho más: lo corre despacio (y se abolla)
          const sh=n*(1-ratio); C.x-=push.x*(1-ratio); C.z-=push.z*(1-ratio); C.h+=(R0()-.5)*sh*.08; C._shv=(C._shv||0)+sh; if(C.state<2) abandonCar(C);
          p.x+=push.x*ratio; p.z+=push.z*ratio;   t.speed*=1-Math.min(.6,ratio*dt*6);   // choque resuelto entero: antes el tanque se metía adentro y lo atravesaba
          if((C._dn||0)<.45){ const [lx,lz]=local(C,cx,cz), dl=Math.hypot(lx,lz)||1, D=prep(C); C._dn=(C._dn||0)+.02; dent(C,clamp(lx,-D.W/2,D.W/2),.9,clamp(lz,-D.L/2,D.L/2),-lx/dl,-lz/dl,.08,.9); }
          if(C.state!==3&&C._shv>4){ C._cause='crush'; C._heavy=1; wreckCar(C,t,C.state<2); } }
        else { p.x+=push.x; p.z+=push.z; if(into>0){ const hard=v>2.5&&!C._bump; t.speed*=hard?.15:1-Math.min(.95,into*dt*12);   // frena en seco
            if(hard){ C._bump=now; if(C.state<2) abandonCar(C); const D=prep(C), [lx,lz]=local(C,cx,cz), dl=Math.hypot(lx,lz)||1; dent(C,clamp(lx,-D.W/2,D.W/2),1,clamp(lz,-D.L/2,D.L/2),-lx/dl,-lz/dl,Math.min(.25,v*.03),1.1);
              glassBreak(C,'ap'); C._rock={t:0,a:Math.min(.08,v*.012)}; if(typeof sfx==='function') sfx('metal',world(C,0,1,0),.9,{rate:.4}); if(t.isPlayer) try{ shake=Math.max(shake,.6); }catch(e){} } } }
        if(C._bump&&now-C._bump>1.2) C._bump=0; } }
    return hit; }
  const _cc=crushCars;
  crushCars=function(t){ if(net.guest||!t||!t.pos) return;
    const mt=typeof tankMass==='function'?tankMass(t.T):35, dtH=Math.min(.1,now-(t._chT||now)); t._chT=now;
    for(const C of traffic){ if(!C.g) continue; const mv=vMass(C); if(mv<=3) continue; if(Math.hypot(C.x-t.pos.x,C.z-t.pos.z)>(C.len||8)/2+30) continue; heavyHit(t,C,mv,mt,dtH); }
    if(Math.abs(t.speed||0)<.5) return;
    const M=t.T&&t.T.m||{}, L=M.L||6.5, Wt=M.W||3.2, th=t.heading, sh=Math.sin(th), ch=Math.cos(th), v=t.speed, dt=Math.min(.1,now-(t._ccT||now)); t._ccT=now;
    for(const C of traffic){ const u=C.g&&C.g.userData; if(!u) continue; if(isCart(u.V)){ if(C.state!==3&&Math.hypot(C.x-t.pos.x,C.z-t.pos.z)<t.R+1.8){ C._cause='crush'; _wc(C,t,C.state<2); } continue; }
      if(vMass(C)>3) continue;
      const dx=C.x-t.pos.x, dz=C.z-t.pos.z; if(dx*dx+dz*dz>(L/2+4)**2) continue;
      const al=dx*sh+dz*ch, la=dx*ch-dz*sh, rel=C.h-th, e=Math.abs(Math.cos(rel))*(C.len||4.6)/2+Math.abs(Math.sin(rel))*.9, f=Math.abs(Math.sin(rel))*(C.len||4.6)/2+Math.abs(Math.cos(rel))*.9;
      if(Math.abs(la)>Wt/2+f-.15||Math.abs(al)>L/2+e-.2) continue;
      const ahead=v>0?al>L/2-.4:al<-L/2+.4;
      if(C.state!==3&&ahead&&(C._shv||0)<(Math.abs(v)>5?.5:1.6)){                                   // empuje
        if(C.state<2) abandonCar(C); const s=Math.abs(v)*dt*.92*Math.sign(v); C.x+=sh*s; C.z+=ch*s; C._shv=(C._shv||0)+Math.abs(s);
        C.h+=clamp(la/(Wt/2+f),-1,1)*Math.abs(s)*.35*(Math.cos(rel)*Math.sin(rel)>=0?1:-1);
        const [lx,lz]=local(C,t.pos.x+sh*(L/2)*Math.sign(v),t.pos.z+ch*(L/2)*Math.sign(v)), dl=Math.hypot(lx,lz)||1;
        const D=prep(C); if((C._dn||0)<.38){ const dd=Math.min(.06,Math.abs(s)*.25); C._dn=(C._dn||0)+dd; const ex=clamp(lx,-D.W/2,D.W/2), ez=clamp(lz,-D.L/2,D.L/2);
          dent(C,ex,.7,ez,-lx/dl,-lz/dl,dd*3,.75); if(!C._snd){ C._snd=1; glassBreak(C,'ap'); if(typeof sfx==='function') sfx('metal',world(C,0,.8,0),.6,{rate:.5}); } }
        continue; }
      if(C.state!==3){ C._cause='crush'; wreckCar(C,t,C.state<2); } } };
  // ametralladora sobre autos: cada bala deja su agujero (y astilla los vidrios); y los autos YA destruidos siguen recibiendo tiros
  // (11/12/2026, pedido de Sebastián: "con la ametralladora no produce mucho daño visible y si después le disparo un cañonazo no le hace nada":
  // el núcleo saltea los autos con state 3, así que el cañonazo lo atravesaba)
  const R1=()=>Math.random();
  function mgFx(C,p,dir){ const D=prep(C); hole(C,p,dir,false); C._mgN=(C._mgN||0)+1;
    debris(p,3,shardMat,1.6,.25);
    const [lx,lz]=local(C,p.x,p.z), ly=p.y-(C.g?C.g.position.y:heightAt(C.x,C.z));
    // tiro bajo cerca de una rueda: la cubierta se pincha (se baja de a poco)
    if(ly<(D.wr||.32)*2.2&&D.wz){ let wi=-1; D.wz.forEach((w,k)=>{ if(Math.abs(lz-w)<(D.wr||.32)*1.4) wi=k; }); if(wi>=0){ C._tp=C._tp||{}; C._tp[wi]=Math.min(.6,(C._tp[wi]||0)+.3); tireShrink(D,C._tp[wi],[wi]); C._sink=Math.max(C._sink||0,.02*Object.keys(C._tp).length); } }
    // tiro en la trompa: el radiador larga vapor; cada tanto una abolladura chica donde pega
    if(lz>D.L/2-1.3&&ly<1.1&&R1()<.5) puff(world(C,0,.9,D.L/2-.5),0xd8d8d4,rand(.8,1.4),1.6,1.2,.35);
    if(R1()<.7) dent(C,clamp(lx,-D.W/2,D.W/2),clamp(ly,.3,1.4),clamp(lz,-D.L/2,D.L/2),dir.x*Math.cos(C.h)-dir.z*Math.sin(C.h),dir.x*Math.sin(C.h)+dir.z*Math.cos(C.h),.06,.35); }
  function wreckOnRay(o,d,len){ const hz=d.x*d.x+d.z*d.z; if(hz<1e-6) return null; let best=null;
    const test=C=>{ if(!C.g||C.state!==3) return; const u=C.g.userData; if(!u||isCart(u.V)) return; const r=(C.len||4.6)/2;
      const sx=clamp(((C.x-o.x)*d.x+(C.z-o.z)*d.z)/hz,0,len), qx=o.x+d.x*sx, qz=o.z+d.z*sx, qy=o.y+d.y*sx, g=C.g.position.y;
      if(Math.hypot(qx-C.x,qz-C.z)<Math.min(r,2.4)&&qy>g-.6&&qy<g+2.2&&(!best||sx<best.s)) best={s:sx,C}; };
    for(const C of traffic) test(C); for(const C of LW) test(C); return best; }
  function postHit(C,p,dir,kind,by){ const D=prep(C), R=Math.random; if(!D.body) return;
    if(kind==='mg'){ mgFx(C,p,dir); C._wmg=(C._wmg||0)+1; if(!D.fire&&C._wmg>=16&&R()<.04) ignite(C,'eng',1); return; }
    C._blast={x:p.x-dir.x*2,z:p.z-dir.z*2}; const he=kind==='he'||kind==='hesh';
    if(he){ glassBreak(C,'he'); blastDeform(C,C._blast.x,C._blast.z); debris(p,8,matOf(u0(C)),6,.5);
      for(let i=0;i<4;i++) puff(p.clone().add(_v.set(rand(-1,1),rand(0,1),rand(-1,1))),R()<.5?0xff7a1a:0xffb03a,rand(2,3.2),.6,2.2,1,true);
      if(!D.fire) fuelBoom(C,D,R,0); if(!C._pose) launch(C,D,R,5+R()*4); else { C._hop={t:0}; C._rock={t:0,a:.15}; } }
    else { hole(C,p,dir,true); const [lx,lz]=local(C,C._blast.x,C._blast.z), l=Math.hypot(lx,lz)||1; dent(C,lx/l*D.W*.5,.75,lz/l*D.L*.4,-lx/l,-lz/l,.14,.6);
      dent(C,lx/l*D.W*.5,.95,lz/l*D.L*.4,-lx/l,-lz/l,.1,.8); glassBreak(C,'ap'); debris(p,8,matOf(u0(C)),5,.45); C._rock={t:0,a:.18}; C._hop={t:0};
      // cañonazo a un auto ya roto (antes casi no se notaba): 35 % revienta el tanque y vuela, si no salta y se prende
      const q=R(); if(q<.35){ if(!D.fire) fuelBoom(C,D,R,.1); if(!C._pose) launch(C,D,R,5+R()*3); } else { if(!C._pose&&R()<.5) launch(C,D,R,3+R()*2.5); if(!D.fire) ignite(C,'eng',.4+R()*1.5); } }
    if(typeof sfx==='function') sfx('metal',p,.7,{rate:rand(.5,.7)}); }
  const u0=C=>{ const u=C.g.userData; return u._col!=null?u._col:0x777777; };
  const _por=propsOnRay;
  propsOnRay=function(o,d,len,by,kind){ if(kind==='mg') for(const C of traffic) if(C.mgHp==null&&C.g&&C.state<3) C.mgHp=10+Math.max(0,vMass(C)-1.5)*4;   // un camión aguanta más balas
    const r=_por.apply(this,arguments); let res=r;
    try{ if(r>=0&&kind==='mg'){ const p=_v.copy(o).addScaledVector(d,r).clone(); let best=null, bd=4;
        for(const C of traffic){ if(!C.g||isCart(C.g.userData.V)) continue; const dd=Math.hypot(C.x-p.x,C.z-p.z); if(dd<bd){ bd=dd; best=C; } }
        if(best) mgFx(best,p,_w.copy(d).normalize().clone()); }
      const w=wreckOnRay(o,d,r>=0?r:len); if(w){ const p=o.clone().addScaledVector(d,w.s); postHit(w.C,p,d.clone().normalize(),kind,by); if(kind==='mg'||kind==='he'||kind==='hesh') res=w.s; }
    }catch(e){ if(!window._adErr2){ window._adErr2=1; console.warn('autos-danio tiro',e); } }
    return res; };

  // ---------- autos estacionados (props) → auto de verdad al romperse ----------
  const LW=[]; let shotKind=null;
  const _por2=propsOnRay; propsOnRay=function(o,d,len,by,kind){ shotKind=kind; try{ return _por2.apply(this,arguments); } finally{ shotKind=null; } };
  const SHAPES=['sedan','sedan','hatch','falcon','fiat600','pickup'].map(k=>VTYPES.findIndex(v=>v.k===k)).filter(i=>i>=0);
  const _kp=knockProp;
  knockProp=function(P,dx,dz){ if(!P||P.kind!=='car'||P.fallen||P.crushed||P._wr) return _kp.apply(this,arguments);
    try{ P._wr=1; P.crushed=true; P.gone=true; setPropMatrix(P);
      const ti=VTYPES[0]&&VTYPES[0].k==='sedan'?0:SHAPES[0], g=carMesh(ti<<4); scene.add(g); (g.userData.riders||[]).forEach(r=>r.g.visible=false);
      // repintar con el color del auto estacionado. Antes buscaba CAR_COL[0] (rojo del núcleo), pero el sedán de vehiculos3.js usa su propia
      // paleta (rojo 0xd8262a): no coincidía nada y todo auto estacionado roto quedaba rojo. Ahora la pintura = el color del vértice más alto (techo).
      const u=g.userData, nc=new THREE.Color(P.col); u._col=P.col;
      g.children.forEach(o=>{ const CA=o.isMesh&&o.material&&o.material.vertexColors&&o.geometry.attributes.color; if(CA){ const PA=o.geometry.attributes.position; let bi=0, by=-1e9;
          for(let i=0;i<PA.count;i++){ const y=PA.getY(i); if(y>by){ by=y; bi=i; } } const r0=CA.getX(bi), g0=CA.getY(bi), b0=CA.getZ(bi);
          for(let i=0;i<CA.count;i++) if(Math.abs(CA.getX(i)-r0)<.02&&Math.abs(CA.getY(i)-g0)<.02&&Math.abs(CA.getZ(i)-b0)<.02) CA.setXYZ(i,nc.r,nc.g,nc.b); CA.needsUpdate=true; }
        else if(o.isMesh&&u.mats&&u.mats.includes(o.material)&&o.material.color) o.material.color.copy(nc); });
      const C={id:800000+P.i,g,x:P.x,z:P.z,h:P.a||0,state:3,local:1,len:u.len,V:u.V}; LW.push(C);
      let tk=null, bd=1e9; for(const t of tanks){ if(t.dead||!t.pos) continue; const d=Math.hypot(t.pos.x-P.x,t.pos.z-P.z); if(d<bd){ bd=d; tk=t; } }
      const cause=P._byTank&&tk&&bd<(tk.R||3)+4?'crush':shotKind==='mg'?'mg':(shotKind&&shotKind!=='he'&&shotKind!=='hesh')?'ap':'he';
      if(cause!=='crush'){ C._blast={x:P.x-(dx||0)*2,z:P.z-(dz||0)*2}; }
      g.position.set(C.x,heightAt(C.x,C.z),C.z); g.rotation.y=C.h; wreckFx(C,cause);
    }catch(e){ console.warn('autos-danio prop',e); }
  };

  // ---------- vuelco al chocar un auto que quedó de costado (17/12/2026, pedido de Sebastián: "si está de costado y lo choco debería darse
  // vuelta dependiendo de dónde lo choco") ----------
  // Empujado de costado (contra el techo o contra el piso) rueda 90° sobre el canto de abajo: queda sobre las ruedas o patas arriba según el
  // lado. Empujado de punta, o ya volcado o sobre las ruedas, se aplasta como está.
  function rollCheck(C,t){ const p=C._pose; if(!p||Math.abs(Math.abs(p.rz||0)-1.5)>.35||Math.abs(t.speed||0)<1) return false; if(C._rollT&&now-C._rollT<1.2) return false;
    const a=t.heading-C.h, sg=Math.sign(t.speed), dx=Math.sin(a)*sg, dz=Math.cos(a)*sg;
    const M=t.T&&t.T.m||{}, L=M.L||6.5, ax=Math.sin(t.heading)*sg, az=Math.cos(t.heading)*sg, ahead=(C.x-t.pos.x)*ax+(C.z-t.pos.z)*az;
    if(ahead<L*.3) return false;                    // ya lo tiene abajo: se aplasta
    const Wt=M.W||3.2, lat=Math.abs((C.x-t.pos.x)*az-(C.z-t.pos.z)*ax); if(ahead>L/2+1.5||lat>Wt/2+1.6) return false;   // todavía no lo toca
    if(Math.abs(dx)<.45) return false;              // de punta: se aplasta como está
    const D=prep(C), s=Math.sign(dx), w=D.W||1.8, h=D.H||1.45, to=(p.rz||0)-s*Math.PI/2, up=Math.abs(to)<.6;
    const P1=up?{dy:0,rx:0,rz:0}:{dy:h*.86,rx:p.rx||0,rz:to>0?Math.PI:-Math.PI};
    const d=(w*.48+h*.43)*.9, c=Math.cos(C.h), sn=Math.sin(C.h);
    C._roll={t:0,T:.75,p0:{dy:p.dy,rx:p.rx||0,rz:p.rz},p1:P1,x0:C.x,z0:C.z,x1:C.x+s*d*c,z1:C.z-s*d*sn,bump:Math.max(0,Math.hypot(w*.5,h*.45)-Math.max(p.dy,P1.dy))};
    C._rollT=now; C._jump=null; C._tilt=null; t.speed*=.7;
    if(typeof sfx==='function') sfx('metal',world(C,0,.8,0),.8,{rate:.45}); debris(world(C,0,.6,0),4,shardMat,2,.3); return true; }
  function rollStep(C,dt){ const r=C._roll; if(!r) return; r.t+=dt; const k=Math.min(1,r.t/r.T), e=k*k*(3-2*k);
    C._pose={dy:r.p0.dy+(r.p1.dy-r.p0.dy)*e+r.bump*Math.sin(Math.PI*e),rx:r.p0.rx+(r.p1.rx-r.p0.rx)*e,rz:r.p0.rz+(r.p1.rz-r.p0.rz)*e};
    C.x=r.x0+(r.x1-r.x0)*e; C.z=r.z0+(r.z1-r.z0)*e;
    if(k>=1){ C._roll=null; C._pose=Math.abs(r.p1.rz)<.1?{dy:0,rx:0,rz:0}:r.p1; C._hop={t:0}; if(typeof sfx==='function') sfx('metal',world(C,0,.5,0),.7,{rate:.38}); }
    if(C.g){ const p=C._pose; C.g.position.set(C.x,heightAt(C.x,C.z)+p.dy,C.z); C.g.rotation.order='YXZ'; C.g.rotation.set(p.rx,C.h,p.rz); } }

  // ---------- cada cuadro ----------
  const _ut=updateTraffic;
  updateTraffic=function(dt){ const r=_ut.apply(this,arguments);
    try{
      const step=C=>{ const u=C.g&&C.g.userData; if(!u||isCart(u.V)) return; if(C.state<3){ C._seenLive=1; return; }
        if(C.local){ let jy=0, k=1; const p=C._pose;            // los estacionados no pasan por chatarra.js: vuelo y vuelco acá
          if(C._jump){ const J=C._jump; J.t+=dt; k=Math.min(1,J.t/J.T); jy=Math.max(0,J.vy*J.t-4.9*J.t*J.t); if(k<1){ C.x+=J.dx*dt/J.T; C.z+=J.dz*dt/J.T; if(J.sp) C.h+=J.sp*dt; } else C._jump=null; }
          C.g.position.set(C.x,heightAt(C.x,C.z)+(p?p.dy*k:0)+jy,C.z); C.g.rotation.order='YXZ'; C.g.rotation.set(p?p.rx*k:0,C.h,p?p.rz*k:0); }
        // aplastado progresivo: cualquier auto destruido que quede debajo de un tanque
        for(const t of tanks){ if(t.dead||!t.pos||Math.abs(t.speed||0)<.15) continue; const M=t.T&&t.T.m||{}; if(Math.hypot(t.pos.x-C.x,t.pos.z-C.z)>(M.L||6.5)/2+(C.len||4.6)/2+.5) continue;
          if(C._roll||C._heavy||vMass(C)>3) continue;
          if(rollCheck(C,t)) continue;
          if(crushStep(C,t)){ C._jump=null; C._tilt=null; } }
        rollStep(C,dt);
        if(!C.g) return; let oy=0;
        if(C._sink) oy-=C._sink;
        if(C._hop){ C._hop.t+=dt; const tt=C._hop.t; oy+=Math.max(0,2.2*tt-4.9*tt*tt); if(tt>.6) C._hop=null; }
        C.g.position.y+=oy;
        if(C._tilt&&!C._pose){ C.g.rotation.order='YXZ'; C.g.rotation.x=C._tilt.rx; C.g.rotation.z=C._tilt.rz; }
        if(C._rock){ C._rock.t+=dt; const tt=C._rock.t; if(tt>2) C._rock=null; else if(!C._pose){ C.g.rotation.order='YXZ'; C.g.rotation.z=C._rock.a*Math.exp(-tt*3)*Math.cos(tt*14); } } };
      for(const C of traffic) step(C); for(const C of LW) step(C);
      for(const C of [...FIRES]) fireStep(C,dt);
    }catch(e){ if(!window._adErr){ window._adErr=1; console.warn('autos-danio',e); } }
    return r; };
  // limpiar al terminar la batalla
  if(typeof clearBattle==='function'){ const _cb=clearBattle; clearBattle=function(){ for(const C of LW) if(C.g&&C.g.parent) C.g.parent.remove(C.g); LW.length=0; FIRES.clear(); return _cb.apply(this,arguments); }; }
  window.autosDanio={prep,hole,crushStep,ignite,wreckFx,LW,FIRES,info:()=>({fuego:FIRES.size,props:LW.length,danados:traffic.filter(c=>c.g&&c.g.userData._dmg).length})};
})();
