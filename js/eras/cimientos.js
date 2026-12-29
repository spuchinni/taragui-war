/* ---------- Cimientos (30/12/2026, pedido de Sebastián: "vi edificios medio enterrados") ----------
   Los edificios se apoyan en el punto más alto del terreno que pisan (addBuilding, 04-mundo.js: base = ese punto − 1 m; pie = el más bajo − 1 m).
   Donde el terreno baja más de 0,9 m queda un hueco debajo de la pared: acá se rellena con un cimiento de piedra o cemento. Al derrumbarse el
   edificio, el cimiento se va y la base vuelve al pie, así los escombros quedan en el suelo. Las puertas que quedan altas llevan escalones (30/12/2026). Va antes de casas-relieve.js y después de los que envuelven damageBuilding. */
(()=>{
  const CI=window.CIMIENTOS={ims:[]}, geo=new THREE.BoxGeometry(1,1,1), m=new THREE.Matrix4(), q=new THREE.Quaternion(), UP=new THREE.Vector3(0,1,0), c=new THREE.Color(), gris=new THREE.Color(0x6f6a60);
  // escaleritas: la puerta va pintada en la columna del medio de cada pared (fachadas.js); si queda a más de 25 cm del suelo, escalones de frente o, si es alta, un descanso y un tramo pegado a la pared
  const CARAS=[[0,1,1,0],[0,-1,-1,0],[1,0,0,-1],[-1,0,0,1]], AL=.19, HU=.29;
  function escalera(b,P){ const c0=Math.cos(b.a), s0=Math.sin(b.a), y0=b.base+1, W2=(lx,lz)=>[b.x+lx*c0+lz*s0,b.z-lx*s0+lz*c0], g=(lx,lz)=>{ const [x,z]=W2(lx,lz); return heightAt(x,z); };
    for(const [nx,nz,ux,uz] of CARAS){ const L=nx?b.d:b.w, D=(nx?b.w:b.d)/2, fw=Math.max(1,Math.floor(L/3.5+.5)), off=((Math.floor(fw/2)+.5)/fw-.5)*L, pt=(u,n)=>[ux*u+nx*(D+n),uz*u+nz*(D+n)];
      const dr=y0-g(...pt(off,.7)); if(dr<.25||dr>4.6) continue;
      const libre=(u,n)=>{ const [x,z]=W2(...pt(u,n)); return !gridQuery(x,z,.8).some(o=>o!==b.box&&obPush(x,z,.45,o))&&!(streetSegs.length&&distSegs(x,z,streetSegs)<3.6); };
      const pon=(u,n,an,pr,y)=>{ const h0=Math.min(g(...pt(u-an/2,n-pr/2)),g(...pt(u+an/2,n-pr/2)),g(...pt(u-an/2,n+pr/2)),g(...pt(u+an/2,n+pr/2)))-.25, [lx,lz]=pt(u,n), [x,z]=W2(lx,lz); if(y<h0+.27) return false; P.push({b,x,y:(y+h0)/2,z,sx:nx?pr:an,sy:y-h0,sz:nx?an:pr}); return true; };
      const n=Math.ceil(dr/AL)+1; let hecho=false;
      if(n*HU<2.7&&libre(off,.5)&&libre(off,.7+n*HU)){ pon(off,.4,1.7,.94,y0-.02); for(let i=1;i<=n+3;i++) if(!pon(off,.87+(i-.5)*HU,1.7,HU+.03,y0-.02-i*AL)) break; hecho=true; }
      if(!hecho&&libre(off,.6)) for(const sg of off>0?[-1,1]:[1,-1]){ const fin=off+sg*(.85+n*HU); if(Math.abs(fin)>L/2+.1||!libre(fin,.6)) continue; pon(off,.55,1.7,1.24,y0-.02); for(let i=1;i<=n+4;i++) if(!pon(off+sg*(.85+(i-.5)*HU),.55,HU+.03,1.24,y0-.02-i*AL)) break; break; } } }
  const _fb=finalizeBuildings; finalizeBuildings=function(){ const L=bList, r=_fb.apply(this,arguments); CI.ims=[]; CI.esc=0;
    const T=[]; for(const b of L){ if(!(b.w>1&&b.hp>0)) continue; if(b.base-b.pie>.9) T.push({b,x:b.x,y:b.pie+(b.base+1.02-b.pie)/2,z:b.z,sx:b.w+.14,sy:b.base+1.02-b.pie,sz:b.d+.14}); if(b.base-b.pie>.2&&b.top-b.base>3.4&&b.max<1e8) try{ const n=T.length; escalera(b,T); CI.esc+=T.length-n; for(let i=n;i<T.length;i++) T[i].e=1; }catch(e){ console.warn('escalera',e); } }
    // los escalones van aparte, en sectores chicos que solo se dibujan de cerca (en Sor Asunta son 20.000 cajas)
    const C=new Map(), big=T.length>400; for(const o of T){ const g=o.e?110:320, k=big?(o.e||0)+'|'+Math.floor(o.b.x/g)+','+Math.floor(o.b.z/g):'0'; if(!C.has(k)) C.set(k,[]); C.get(k).push(o); }
    const mat=new THREE.MeshLambertMaterial({color:0xffffff});
    for(const A of C.values()){ const im=new THREE.InstancedMesh(geo,mat,A.length); let cx=0,cz=0,cy=0;
      A.forEach((o,i)=>{ const b=o.b; im.setMatrixAt(i,m.compose(new THREE.Vector3(o.x,o.y,o.z),q.setFromAxisAngle(UP,b.a),new THREE.Vector3(o.sx,o.sy,o.sz))); im.setColorAt(i,c.set(b.wall).lerp(gris,.75)); (b._cim=b._cim||[]).push(im,i); cx+=b.x; cz+=b.z; cy+=b.base; });
      cx/=A.length; cz/=A.length; cy/=A.length; im.castShadow=im.receiveShadow=true; im.frustumCulled=false; im.instanceMatrix.needsUpdate=im.instanceColor.needsUpdate=true; worldGroup.add(im); houseMeshes.push(im); CI.ims.push(im);
      if(big) cullAdd(im,cx,cy,cz,Math.max(...A.map(({b})=>Math.hypot(b.x-cx,b.z-cz,b.base-cy)+Math.max(b.w,b.d)))+6,A[0].e?(Q().sh?110:45):0); }
    return r; };
  const saca=b=>{ if(!b||b.pie==null) return; if(b._cim){ m.makeScale(0,0,0); for(let k=0;k<b._cim.length;k+=2){ b._cim[k].setMatrixAt(b._cim[k+1],m); b._cim[k].instanceMatrix.needsUpdate=true; } b._cim=null; } b.base=b.pie; };
  const _db=damageBuilding; damageBuilding=function(b,dmg,fromNet){ if(b&&b.hp>0&&isFinite(b.hp)&&b.hp-dmg<=0&&!(net.guest&&!fromNet)) saca(b); return _db.apply(this,arguments); };
  const _rb=ruinBuilding; ruinBuilding=function(b,col){ if(col) saca(b); return _rb.apply(this,arguments); };
})();
