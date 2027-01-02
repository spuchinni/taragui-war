/* ---------- Tanques en pocas piezas (pedido de Sebastián: rendimiento "como War Thunder", sin bajar la calidad) ----------
   Cada tanque eran 185–320 piezas sueltas (una llamada de dibujo cada una, y otra para la sombra). Después de armarlo (makeTank):
   1) Lo fijo se une: las piezas del casco y de la torre que no se mueven ni las toca el juego se juntan en una malla por material
      (y por tamaño: las chicas aparte, así rendimiento.js las sigue apagando de lejos). Nada de lo que el juego mueve o cambia se toca:
      todo lo que cuelga de una propiedad del tanque (cañón, ruedas, ametralladoras con sus tiradores, tripulantes, antena, orugas,
      colisionadores, marcas) queda como estaba, igual que lo que es invisible.
   2) Ruedas: todas juntas en una malla articulada por material, con un hueso por rueda (`skinWheels`): siguen girando y copiando
      los pozos (las ruedas de verdad quedan invisibles y son las que mueve runningGear; el hueso las copia cada cuadro).
   3) Piezas que saltan con los impactos (danos.js): cada pieza unida queda anotada (`t._vp`); si le toca saltar, se crea suelta
      donde estaba y en la malla unida se achica a nada.
   Mismo aspecto: son las mismas piezas en el mismo lugar con el mismo material. */
(()=>{
  const SKIP=new Set(['target','infT','lastBy','crew','T','by','embark','board','killer','root','_lod','_fu','_vp','path','goal']);
  function refsOf(t){ const S=new Set(), seen=new Set();
    const visit=(v,d)=>{ if(!v||typeof v!=='object'||seen.has(v)) return; seen.add(v);
      if(v.isObject3D){ S.add(v); return; } if(v.isMaterial||v.isTexture||v.isBufferGeometry||v.isVector3||v.isColor||v.isQuaternion) return;
      if(d>=3) return; if(Array.isArray(v)){ for(const x of v) visit(x,d+1); return; }
      const pr=Object.getPrototypeOf(v); if(pr!==Object.prototype&&pr!==null) return;
      for(const k in v) visit(v[k],d+1); };
    for(const k in t){ if(SKIP.has(k)) continue; visit(t[k],0); }
    return S; }
  const LODR=typeof LOD_R!=='undefined'?LOD_R:.28;
  const _m=new THREE.Matrix4(), _inv=new THREE.Matrix4(), _n3=new THREE.Matrix3(), _v=new THREE.Vector3(), _s=new THREE.Vector3(), _sph=new THREE.Sphere();
  const okMesh=o=>o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.visible&&!o.children.length&&o.material&&!Array.isArray(o.material)&&o.geometry&&o.geometry.attributes&&o.geometry.attributes.position&&
    !(o.userData&&(o.userData.tank||o.userData.mark||o.userData.noMerge||o.userData.merged||o.userData.skW||o.userData.crewFig))&&!o.material.isShaderMaterial&&!o.morphTargetInfluences;
  // junta las partes {g, m (matriz respecto de la raíz)} en una geometría indexada con posición, normal y uv
  function mergeParts(parts){ let nv=0, ni=0; for(const p of parts){ const g=p.g, c=g.attributes.position.count; nv+=c; ni+=g.index?g.index.count:c; }
    const pos=new Float32Array(nv*3), nor=new Float32Array(nv*3), uv=new Float32Array(nv*2), idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
    let vo=0, io=0;
    for(const p of parts){ const g=p.g, P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv, c=P.count; p.start=vo; p.count=c;
      _n3.getNormalMatrix(p.m); const flip=p.m.determinant()<0;
      for(let i=0;i<c;i++){ _v.fromBufferAttribute(P,i).applyMatrix4(p.m); pos[(vo+i)*3]=_v.x; pos[(vo+i)*3+1]=_v.y; pos[(vo+i)*3+2]=_v.z;
        if(N){ _v.fromBufferAttribute(N,i).applyMatrix3(_n3).normalize(); nor[(vo+i)*3]=_v.x; nor[(vo+i)*3+1]=_v.y; nor[(vo+i)*3+2]=_v.z; }
        if(U){ uv[(vo+i)*2]=U.getX(i); uv[(vo+i)*2+1]=U.getY(i); } }
      if(g.index){ const I=g.index; for(let i=0;i<I.count;i+=3){ const a=I.getX(i),b=I.getX(i+1),d=I.getX(i+2); idx[io++]=vo+a; if(flip){ idx[io++]=vo+d; idx[io++]=vo+b; } else { idx[io++]=vo+b; idx[io++]=vo+d; } } }
      else for(let i=0;i<c;i+=3){ idx[io++]=vo+i; if(flip){ idx[io++]=vo+i+2; idx[io++]=vo+i+1; } else { idx[io++]=vo+i+1; idx[io++]=vo+i+2; } }
      vo+=c; }
    const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.BufferAttribute(pos,3)); G.setAttribute('normal',new THREE.BufferAttribute(nor,3));
    G.setAttribute('uv',new THREE.BufferAttribute(uv,2)); G.setIndex(new THREE.BufferAttribute(idx,1)); G.computeBoundingSphere(); G.computeBoundingBox(); return G; }
  // Pintura proyectada (28/12/2026): las UV de cada pieza venían de su caja o su torno y el camuflaje salía estirado en rayas (más del 60 % de la
  // superficie en el TAM y el Abrams). Acá se recalculan por la posición en el casco o la torre, 1 vuelta = 3,3 m: costados y techo comparten
  // u=z y v=y∓x (así la mancha dobla el borde sin cortarse y nunca se estira más de 1,4), el frente y la cola usan x,y. Cada triángulo elige
  // por su normal; los vértices de dos clases se duplican. Actualiza start/count de las piezas (las usa shedParts).
  // M (opcional): lleva la geometría al casco o la torre solo para elegir la pintura; los vértices no se mueven.
  function pintar(G,parts,M){ let P=G.attributes.position.array, N=G.attributes.normal.array; const nv=P.length/3, I=G.index.array;
    if(M){ P=P.slice(); N=N.slice(); _n3.getNormalMatrix(M); for(let i=0;i<nv;i++){ _v.fromArray(P,i*3).applyMatrix4(M).toArray(P,i*3); _v.fromArray(N,i*3).applyMatrix3(_n3).toArray(N,i*3); } }
     map=new Int32Array(nv*5).fill(-1), src=[], cls=[], out=new Array(I.length), K=.3;
    let pi=0, lim=parts[0].start+parts[0].count, st=0; const fin=()=>{ parts[pi].start=st; parts[pi].count=src.length-st; st=src.length; };
    for(let i=0;i<I.length;i+=3){ const a=I[i], b=I[i+1], c=I[i+2]; while(a>=lim){ fin(); pi++; lim+=parts[pi].count; }
      const ax=P[a*3],ay=P[a*3+1],az=P[a*3+2], ux=P[b*3]-ax,uy=P[b*3+1]-ay,uz=P[b*3+2]-az, wx=P[c*3]-ax,wy=P[c*3+1]-ay,wz=P[c*3+2]-az;
      let nx=uy*wz-uz*wy, ny=uz*wx-ux*wz, nz=ux*wy-uy*wx; const l=Math.hypot(nx,ny,nz)||1; nx/=l; ny/=l; nz/=l;
      if(nx*N[a*3]+ny*N[a*3+1]+nz*N[a*3+2]<0){ nx=-nx; ny=-ny; nz=-nz; }
      const k=nz>.75||nz<-.75?0:nx<-.25?(ny<-.25?2:1):(nx>.25&&ny<-.25?4:3);
      for(let j=0;j<3;j++){ const v=I[i+j], q=v*5+k; if(map[q]<0){ map[q]=src.length; src.push(v); cls.push(k); } out[i+j]=map[q]; } }
    fin(); for(pi++;pi<parts.length;pi++){ parts[pi].start=src.length; parts[pi].count=0; }
    const n=src.length, uv=new Float32Array(n*2);
    for(let i=0;i<n;i++){ const s=src[i]*3, k=cls[i], x=P[s], y=P[s+1], z=P[s+2];
      uv[i*2]=(k===0?x+(z>0?.4:1.7):k===1||k===2?z+1.3:z)*K; uv[i*2+1]=(k===0?y:k===1||k===4?y+x:y-x)*K; }
    for(const a in G.attributes){ if(a==='uv') continue; const A=G.attributes[a], w=A.itemSize, o=A.array, q=new o.constructor(n*w); for(let i=0;i<n;i++) for(let j=0;j<w;j++) q[i*w+j]=o[src[i]*w+j]; G.setAttribute(a,new THREE.BufferAttribute(q,w,A.normalized)); }
    G.setAttribute('uv',new THREE.BufferAttribute(uv,2)); G.userData.pint=1;
    G.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(out):new Uint16Array(out),1)); return G; }
  window.mergePartsTW=mergeParts;   // la usa tam3.js para juntar las piezas del cañón
  // lo que no se unió (cañón, mantelete, escotillas que se abren): la misma pintura, según dónde está en la torre o el casco
  function pintarSueltas(t){ const L=[]; t.root.updateMatrixWorld(true);
    (function walk(o,R){ if(o===t.turret) R=o; if(o.userData.wheelReal||o.userData.tank||o.userData.mark) return; const m=o.material, g=o.geometry;
      if(o.isMesh&&m&&!Array.isArray(m)&&m.map&&(m.map===t.mat.map||m.map===t.mud.map)&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!g.userData.pint&&g.attributes.normal&&!g.morphAttributes.position) L.push([o,R]);
      for(const c of o.children) walk(c,R); })(t.root,t.root);
    for(const [o,R] of L){ const g=o.geometry.clone(), n=g.attributes.position.count; if(g.attributes.position.isInterleavedBufferAttribute) continue; if(!g.index) g.setIndex([...Array(n).keys()]); g.clearGroups();
      _m.copy(R.matrixWorld).invert().multiply(o.matrixWorld); pintar(g,[{start:0,count:n}],_m); g.computeBoundingSphere(); o.geometry=g; } }
  function radiusOf(o){ const g=o.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); o.getWorldScale(_s); return g.boundingSphere.radius*Math.max(_s.x,_s.y,_s.z); }
  // 30/12/2026, rendimiento: los colores lisos (acero, madera, goma, luces, insignias) eran una malla por color y por tipo de sombra: ahora van juntos con el color en el vértice
  const LISO={}, _col=new THREE.Color(); function liso(m){ if(window.LISOS===false||m.map||m.vertexColors||m.transparent||m.alphaTest||m.alphaMap||m.normalMap||m.bumpMap||m.envMap||m.flatShading||m.polygonOffset||m.wireframe||!m.depthWrite||!m.depthTest||m.visible===false||Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')||!m.emissive||m.emissive.getHex()||(m.userData&&Object.keys(m.userData).length)) return null;
    let k, f; if(m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial){ const ac=m.roughness>.4&&m.roughness<.72&&m.metalness>.3&&m.metalness<.66, r=ac?.55:m.roughness, e=ac?.5:m.metalness; k='S'+r+'|'+e+'|'+m.side; f=()=>new THREE.MeshStandardMaterial({roughness:r,metalness:e,side:m.side,vertexColors:true}); }
    else if(m.isMeshLambertMaterial){ k='L'+m.side; f=()=>new THREE.MeshLambertMaterial({side:m.side,vertexColors:true}); } else return null;
    return LISO[k]||(LISO[k]=f()); }
  function pintaLisos(geo,parts){ const col=new Uint8Array(geo.attributes.position.count*3); for(const p of parts){ _col.copy(p.mat.color); const a=Math.round(_col.r*255), b=Math.round(_col.g*255), c=Math.round(_col.b*255); for(let i=p.start;i<p.start+p.count;i++){ col[i*3]=a; col[i*3+1]=b; col[i*3+2]=c; } } geo.setAttribute('color',new THREE.BufferAttribute(col,3,true)); }
  // 1) lo fijo de una raíz (casco o torre)
  function fuseRoot(t,R,refs,vp,som){ R.updateMatrixWorld(true); _inv.copy(R.matrixWorld).invert(); const groups=new Map(), take=[];
    const walk=o=>{ for(const c of o.children){ if(refs.has(c)||c===t.turret) continue; if(c.userData&&(c.userData.tank||c.userData.mark||c.userData.noMerge)) continue; if(!c.visible) continue;
        if(okMesh(c)) take.push(c); else if(!c.isMesh||c.children.length) walk(c); } };
    walk(R);
    for(const o of take){ const r=radiusOf(o), det=r<LODR, li=liso(o.material), sb=som&&(!o.castShadow||frente(o)), key=sb?(li||o.material).uuid+'|s'+(det?1:0):li?li.uuid+'|'+(det?1:0)+(det||o.castShadow?1:0):o.material.uuid+'|'+(det?1:0)+(det&&o.material===t.mat||o.castShadow?1:0)+(o.receiveShadow?1:0);
      let G=groups.get(key); if(!G){ G={mat:li||o.material,li,cs:o.castShadow,rs:o.receiveShadow,det,parts:[]}; groups.set(key,G); } if(sb){ G.cs=false; if(o.castShadow) som.push({g:o.geometry,m:new THREE.Matrix4().multiplyMatrices(_inv,o.matrixWorld)}); } else G.cs=G.cs||o.castShadow; G.rs=G.rs||o.receiveShadow;
      G.parts.push({g:o.geometry,m:new THREE.Matrix4().multiplyMatrices(_inv,o.matrixWorld),r,o,mat:o.material}); }
    let made=0;
    for(const G of groups.values()){ const pin=G.mat===t.mat||G.mat===t.mud; if(G.parts.length<2&&!pin) continue;
      const geo=pin?pintar(mergeParts(G.parts),G.parts):mergeParts(G.parts), M=new THREE.Mesh(geo,G.mat);
      if(G.li) pintaLisos(geo,G.parts); M.castShadow=G.cs; M.receiveShadow=G.rs; M.userData.merged=1; geo.userData.partes=G.parts.map(p=>p.start); if(G.det) M.userData.lodDet=1; R.add(M); made++;
      for(const p of G.parts){ p.o.parent&&p.o.parent.remove(p.o); if(p.r>=.06&&p.r<=.9){ _sph.copy(p.g.boundingSphere).applyMatrix4(p.m); vp.push({R,g:p.g,mat:p.mat,m:p.m,mesh:M,start:p.start,count:p.count,c:_sph.center.clone(),r:p.r}); } } }
    return made; }
  // 2) ruedas: todas en una malla articulada por material (un hueso por rueda, como en War Thunder). La rueda de verdad queda invisible
  //    y sigue siendo la que mueven runningGear (giro y pozos): cada cuadro el hueso copia su posición, giro y escala.
  //    Materiales: el skinning necesita su propia copia (r128): la del camuflaje es por tanque y copia el brillo (inmune, térmica) cada cuadro.
  const SKC=new Map();
  function skMat(t,m){ if(m===t.mat||m===t.mud){ const c=m.clone(); c.skinning=true; c.onBeforeCompile=m.onBeforeCompile; c.extensions=m.extensions; c.userData=m.userData; if(typeof wheelDirt==='function') wheelDirt(c,m); (t._skM||(t._skM=[])).push([m,c]); return c; }
    let c=SKC.get(m); if(!c){ c=m.clone(); c.skinning=true; c.onBeforeCompile=m.onBeforeCompile; c.extensions=m.extensions; c.userData=m.userData; if(typeof wheelDirt==='function') wheelDirt(c,m); SKC.set(m,c); } return c; }
  function skinWheels(t){ const R=t.root, W=(t.wheels||[]).filter(w=>w.w&&w.w.parent===R&&w.w.visible); if(W.length<2) return null;
    R.updateMatrixWorld(true); _inv.copy(R.matrixWorld).invert(); const groups=new Map(), bones=[], LS=[];
    W.forEach((w,bi)=>{ const b=new THREE.Bone(); b.position.copy(w.w.position); b.quaternion.copy(w.w.quaternion); b.scale.copy(w.w.scale); R.add(b); bones.push(b);
      w.w.traverse(o=>{ if(!o.isMesh||!o.material||Array.isArray(o.material)||!o.geometry||!o.geometry.attributes.position) return;
        let vis=true; for(let p=o;p&&p!==R;p=p.parent) if(!p.visible) vis=false; if(!vis) return;
        const li=liso(o.material), sb=conSom()&&(!o.castShadow||frente(o)), key=(li||o.material).uuid+'|'+(sb?'s':o.castShadow?1:0); let G=groups.get(key); if(!G){ G={mat:li||o.material,li,cs:!sb&&o.castShadow,parts:[]}; groups.set(key,G); }
        const p={g:o.geometry,m:new THREE.Matrix4().multiplyMatrices(_inv,o.matrixWorld),bi,mat:o.material}; G.parts.push(p); if(sb&&o.castShadow) LS.push(p); }); });
    R.updateMatrixWorld(true); const sk=new THREE.Skeleton(bones), meshes=[];
    for(const G of groups.values()){ const geo=G.mat===t.mat||G.mat===t.mud?pintar(mergeParts(G.parts),G.parts):mergeParts(G.parts), n=geo.attributes.position.count, si=new Uint16Array(n*4), sw=new Float32Array(n*4);
      for(const p of G.parts) for(let k=p.start;k<p.start+p.count;k++){ si[k*4]=p.bi; sw[k*4]=1; }
      // aWh: posición en el plano de la rueda (eje = y local), borde = 1: la usa el barro que gira con ella (orugas-luz.js)
      const wh=new Float32Array(n*2), P0=geo.attributes.position; for(const p of G.parts){ const o=W[p.bi].w, r=o.userData.whR||W[p.bi].r||1; _m.copy(o.matrixWorld).invert().multiply(R.matrixWorld);
        for(let k=p.start;k<p.start+p.count;k++){ _v.fromBufferAttribute(P0,k).applyMatrix4(_m); wh[k*2]=_v.x/r; wh[k*2+1]=_v.z/r; } }
      geo.userData.partes=G.parts.map(p=>p.start); geo.setAttribute('aWh',new THREE.BufferAttribute(wh,2));
      geo.setAttribute('skinIndex',new THREE.BufferAttribute(si,4)); geo.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));
      if(G.li) pintaLisos(geo,G.parts); const M=new THREE.SkinnedMesh(geo,skMat(t,G.mat)); M.castShadow=G.cs; M.receiveShadow=true; M.userData.skW=1; M.frustumCulled=false; R.add(M); M.bind(sk); meshes.push(M); }
    for(const w of W){ w.w.visible=false; w.w.userData.wheelReal=1; w.w._ocu=1; }
    return {bones,W,meshes,sk,L:LS}; }
  // 31/12/2026, rendimiento: la sombra de cada tanque eran ~30 dibujos por mapa. Lo unido del casco, lo de la torre y las ruedas van cada uno en una sola malla que solo existe
  // para la sombra (userData.som): su material se prende únicamente mientras se dibujan las sombras (sombras-lejos.js). Se comparte entre tanques iguales.
  const SOM=window.SOMBRA={on:true,m:new THREE.MeshLambertMaterial(),s:new THREE.MeshLambertMaterial({skinning:true}),cache:new Map()}; SOM.m.visible=SOM.s.visible=false; SOM.m.userData.c0=SOM.s.userData.c0=1;   // c0: hangar-real.js no los cambia por los suyos
  const conSom=()=>SOM.on&&typeof LEJOS!=='undefined', frente=o=>o.castShadow&&o.material.side===THREE.FrontSide;
  function malla(t,R,k,sk,arma){ let G=SOM.cache.get(k); if(!G){ G=arma(); G.computeBoundingSphere(); SOM.cache.set(k,G); if(SOM.cache.size>90) SOM.cache.delete(SOM.cache.keys().next().value); }
    const M=sk?new THREE.SkinnedMesh(G,SOM.s):new THREE.Mesh(G,SOM.m); M.castShadow=true; M.receiveShadow=false; M.userData.som=1; M.raycast=()=>{}; R.add(M); if(sk){ M.frustumCulled=false; M.bind(sk); } }
  const cuenta=L=>{ let n=0; for(const p of L) n+=p.g.attributes.position.count; return n; };
  function sombra(t,R,L){ if(L.length) malla(t,R,[t.key,R===t.root?0:1,L.length,cuenta(L)].join('|'),null,()=>{ const G=mergeParts(L.map(p=>({g:p.g,m:p.m}))); G.deleteAttribute('uv'); G.deleteAttribute('normal'); return G; }); }
  function sombraRuedas(t,sk,L){ if(L.length) malla(t,t.root,[t.key,'r',L.length,cuenta(L)].join('|'),sk,()=>{ const Q=L.map(p=>({g:p.g,m:p.m})), G=mergeParts(Q), n=G.attributes.position.count, si=new Uint8Array(n*4), sw=new Float32Array(n*4); Q.forEach((q,i)=>{ for(let k=q.start;k<q.start+q.count;k++){ si[k*4]=L[i].bi; sw[k*4]=1; } }); G.deleteAttribute('uv'); G.deleteAttribute('normal'); G.setAttribute('skinIndex',new THREE.BufferAttribute(si,4)); G.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4)); return G; }); }
  function skinSync(t){ const S=t._fu&&t._fu.sk; if(!S) return; for(let i=0;i<S.W.length;i++){ const o=S.W[i].w, b=S.bones[i]; b.position.copy(o.position); b.quaternion.copy(o.quaternion); b.scale.copy(o.scale); }
    if(t._skM) for(const [m,c] of t._skM){ c.emissive.copy(m.emissive); c.color.copy(m.color); c.opacity=m.opacity; } }
  function fuse(t){ if(!t||!t.root||t._fu) return; const t0=performance.now();
    try{ const refs=refsOf(t), vp=[]; refs.delete(t.root);
      const s0=conSom()?[]:null, s1=conSom()?[]:null; let made=fuseRoot(t,t.root,refs,vp,s0);
      if(t.turret&&t.turret!==t.root){ refs.delete(t.turret); made+=fuseRoot(t,t.turret,refs,vp,s1); refs.add(t.turret); }
      // ametralladoras y soportes que se mueven: cada parte móvil, junta
      for(const M of t.mgs||[]) for(const g of [M&&M.pg,M&&M.yg]) if(g&&g.isObject3D&&!g.isMesh) made+=fuseRoot(t,g,refs,vp);
      if(t.gunPivot&&t.gunPivot!==t.turret&&t.gunPivot!==t.root&&!t.gunPivot.isMesh) made+=fuseRoot(t,t.gunPivot,refs,vp);
      const sk=skinWheels(t); pintarSueltas(t);
      if(s0){ sombra(t,t.root,s0); if(t.turret&&t.turret!==t.root) sombra(t,t.turret,s1); if(sk) sombraRuedas(t,sk.sk,sk.L); } t._fu={sk,ms:performance.now()-t0,made}; t._vp=vp; t._lod=null; }
    catch(e){ console.warn('fusion',e); t._fu={err:1}; } }
  { const _tf=tankFX; tankFX=function(t){ const r=_tf.apply(this,arguments); try{ skinSync(t); }catch(e){} return r; }; }
  const _mt=makeTank; makeTank=function(){ const t=_mt.apply(this,arguments);
    try{ if(t.T&&t.T.m&&t.T.m.ww1==='w2'&&typeof snapSides==='function') snapSides(t,t.root,t.T.m,t.T.m.w2); }catch(e){ console.warn('snapSides',e); }   // otra pasada con todo ya puesto (insignias y piezas que suman otros archivos después de buildW2)
    try{ if(typeof apoyarPiezas==='function') apoyarPiezas(t); }catch(e){ console.warn('apoyar',e); }   // piezas en el aire: se apoyan en la chapa antes de unir (apoyar.js)
    try{ if(typeof pegarPiezas==='function') pegarPiezas(t); }catch(e){ console.warn('pegar',e); }   // las chicas que quedaron a unos centímetros (pegado.js)
    try{ if(window.FUSION!==false) fuse(t); }catch(e){ console.warn('fusion',e); } return t; };
  window.fuseTank=fuse; window.ruedasSync=skinSync;
  // 2/1/2027, rendimiento: las texturas de huesos de las ruedas se subían a la placa de a una en medio del dibujo (en las Apple puede cortar el cuadro; es una sospecha).
  // Ahora se suben todas juntas antes de empezar, y la de un tanque que no movió ninguna rueda no se vuelve a subir. HUESOS_RUEDAS.on=false lo apaga.
  const HR=window.HUESOS_RUEDAS={on:true,sub:0};
  function quietas(sk){ const _u=sk.update; let M0=null; sk.update=function(){ const t=this.boneTexture, v=t?t.version:0; _u.call(this); const M=this.boneMatrices; if(t&&HR.on&&M0&&M0.length===M.length){ let i=0; while(i<M.length&&Math.abs(M[i]-M0[i])<1e-5) i++; if(i===M.length){ t.version=v; return; } } if(!M0||M0.length!==M.length) M0=new Float32Array(M.length); M0.set(M); }; }
  { const _o=scene.onBeforeRender; scene.onBeforeRender=function(r){ _o.apply(this,arguments); if(!HR.on||typeof tanks==='undefined'||!r.capabilities.floatVertexTextures) return; const f=r.info.render.frame; HR.sub=0;
      for(const t of tanks){ const S=t._fu&&t._fu.sk&&t._fu.sk.sk; if(!S||!t.root.visible) continue; if(!S._q){ S._q=1; quietas(S); } if(!S.boneTexture) continue; const v=S.boneTexture.version; if(S.frame!==f){ S.update(); S.frame=f; } if(S.boneTexture.version!==v) HR.sub++; r.initTexture(S.boneTexture); } }; }

  // ---- rendimiento.js: las mallas unidas chicas siguen siendo "detalle"; las ruedas de verdad de cerca y la copia de lejos ----
  if(typeof lodScan==='function'){
    lodScan=function(t){ const det=[], big=[]; t.root.updateMatrixWorld(true);
      t.root.traverse(o=>{ if(!o.isMesh||!o.geometry||(o.userData&&o.userData.tank)) return; if(o._cs0===undefined) o._cs0=o.castShadow; if(o.userData.som){ big.push(o); return; }
        if(o.userData.merged||o.userData.skW){ (o.userData.lodDet?det:big).push(o); return; } (radiusOf(o)<LODR||o.userData.lodDet?det:big).push(o); });
      t._lod={det,big,t:5,lv:-1}; }; }
  // ---- danos.js: piezas que saltan, también las que quedaron unidas ----
  if(typeof shedParts==='function'){ const _sp=shedParts, wp=new THREE.Vector3();
    shedParts=function(t,pW,big){ if(!t||!t._vp||!t._vp.length) return _sp.apply(this,arguments);
      if(t.dead&&!big) return; if(Math.random()>(big?.55:.3)) return;
      const cand=[]; t.root.updateMatrixWorld(true);
      for(const p of t._vp){ if(p.gone) continue; wp.copy(p.c).applyMatrix4(p.R.matrixWorld); if(wp.y-t.pos.y<.8||wp.distanceTo(pW)>(big?1.5:1.0)) continue; cand.push(p); }
      const n=Math.min(cand.length,big?(Math.random()<.5?2:1):1);
      for(let i=0;i<n;i++){ const p=cand.splice((Math.random()*cand.length)|0,1)[0]; p.gone=true;
        const o=new THREE.Mesh(p.g,p.mat); o.castShadow=true; _m.multiplyMatrices(p.R.matrixWorld,p.m); _m.decompose(o.position,o.quaternion,o.scale); scene.add(o);
        const P=p.mesh.geometry.attributes.position, x=P.getX(p.start), y=P.getY(p.start), z=P.getZ(p.start);   // en la malla unida se achica a un punto
        for(let k=p.start;k<p.start+p.count;k++) P.setXYZ(k,x,y,z); P.needsUpdate=true;
        const out=o.position.clone().sub(t.pos).setY(0).normalize();
        shed.push({o,t,v:out.multiplyScalar(rand(2,4.5)).add(new THREE.Vector3(0,rand(2.5,5.5),0)),w:new THREE.Vector3(rand(-6,6),rand(-6,6),rand(-6,6)),rest:false,age:0}); } }; }
})();
