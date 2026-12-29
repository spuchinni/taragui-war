/* ---------- Cimientos (30/12/2026, pedido de Sebastián: "vi edificios medio enterrados") ----------
   Los edificios se apoyan en el punto más alto del terreno que pisan (addBuilding, 04-mundo.js: base = ese punto − 1 m; pie = el más bajo − 1 m).
   Donde el terreno baja más de 0,9 m queda un hueco debajo de la pared: acá se rellena con un cimiento de piedra o cemento. Al derrumbarse el
   edificio, el cimiento se va y la base vuelve al pie, así los escombros quedan en el suelo. Va antes de casas-relieve.js y después de los que envuelven damageBuilding. */
(()=>{
  const CI=window.CIMIENTOS={ims:[]}, geo=new THREE.BoxGeometry(1,1,1), m=new THREE.Matrix4(), q=new THREE.Quaternion(), UP=new THREE.Vector3(0,1,0), c=new THREE.Color(), gris=new THREE.Color(0x6f6a60);
  const _fb=finalizeBuildings; finalizeBuildings=function(){ const L=bList, r=_fb.apply(this,arguments); CI.ims=[];
    const T=L.filter(b=>b.base-b.pie>.9&&b.w>1&&b.hp>0), C=new Map(), big=T.length>400; for(const b of T){ const k=big?Math.floor(b.x/320)+','+Math.floor(b.z/320):'0'; if(!C.has(k)) C.set(k,[]); C.get(k).push(b); }
    const mat=new THREE.MeshLambertMaterial({color:0xffffff});
    for(const A of C.values()){ const im=new THREE.InstancedMesh(geo,mat,A.length); let cx=0,cz=0,cy=0;
      A.forEach((b,i)=>{ const h=b.base+1.02-b.pie; im.setMatrixAt(i,m.compose(new THREE.Vector3(b.x,b.pie+h/2,b.z),q.setFromAxisAngle(UP,b.a),new THREE.Vector3(b.w+.14,h,b.d+.14))); im.setColorAt(i,c.set(b.wall).lerp(gris,.75)); b._cim=[im,i]; cx+=b.x; cz+=b.z; cy+=b.base; });
      cx/=A.length; cz/=A.length; cy/=A.length; im.castShadow=im.receiveShadow=true; im.frustumCulled=false; im.instanceMatrix.needsUpdate=im.instanceColor.needsUpdate=true; worldGroup.add(im); houseMeshes.push(im); CI.ims.push(im);
      if(big) cullAdd(im,cx,cy,cz,Math.max(...A.map(b=>Math.hypot(b.x-cx,b.z-cz,b.base-cy)+Math.max(b.w,b.d)))+4,0); }
    return r; };
  const saca=b=>{ if(!b||b.pie==null) return; if(b._cim){ const [im,i]=b._cim; im.setMatrixAt(i,m.makeScale(0,0,0)); im.instanceMatrix.needsUpdate=true; b._cim=null; } b.base=b.pie; };
  const _db=damageBuilding; damageBuilding=function(b,dmg,fromNet){ if(b&&b.hp>0&&isFinite(b.hp)&&b.hp-dmg<=0&&!(net.guest&&!fromNet)) saca(b); return _db.apply(this,arguments); };
  const _rb=ruinBuilding; ruinBuilding=function(b,col){ if(col) saca(b); return _rb.apply(this,arguments); };
})();
