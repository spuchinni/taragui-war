/* ---------- Torre antiaérea del Zoológico de Berlín (Flakturm I, G-Turm), hecha por código ----------
   19/12/2026, pedido de Sebastián ("¿qué es?": salía como un edificio de departamentos lleno de ventanas). Referencia solo para mirar:
   "Berlin Flakturm ww2" de bindertom61 (Sketchfab). Datos: ~70 × 70 m y 39 m de alto, hormigón armado (paredes de 2,5 m),
   4 torretas octogonales en las esquinas con los cañones dobles de 128 mm (Flak 40 Zwilling), galería más abajo con antiaéreos livianos,
   pocas aberturas chicas cerradas con postigos de acero. Abril de 1945: hormigón manchado y picado.
   Choque: un bloque en pierObs; las mallas van a houseMeshes (frenan los proyectiles). Indestructible y no se atraviesa. */
(function(){
  let T=null;
  function mats(){ if(T) return T; T={};
    const mk=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; try{ t.anisotropy=renderer.capabilities.getMaxAnisotropy(); }catch(e){} return t; };
    const conc=(x,w,h)=>{ x.fillStyle='#8f8c86'; x.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=8){ const g=128+Math.random()*16|0; x.fillStyle=`rgba(${g},${g-2},${g-6},.5)`; x.fillRect(0,y,w,7); x.fillStyle='rgba(60,58,54,.25)'; x.fillRect(0,y+7,w,1); }   // tablas del encofrado
      for(let i=0;i<1600;i++){ const g=Math.random()*60|0; x.fillStyle=`rgba(${80+g},${78+g},${74+g},.12)`; x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*3); }
      for(let i=0;i<30;i++){ const X=Math.random()*w, L=h*(.2+Math.random()*.8), g=x.createLinearGradient(0,0,0,L); g.addColorStop(0,'rgba(40,38,34,.3)'); g.addColorStop(1,'rgba(40,38,34,0)'); x.fillStyle=g; x.fillRect(X,0,3+Math.random()*8,L); }   // chorreaduras
      for(let i=0;i<34;i++){ const X=Math.random()*w, Y=Math.random()*h, r=1.5+Math.random()*4; x.fillStyle='rgba(50,48,44,.6)'; x.beginPath(); x.arc(X,Y,r,0,7); x.fill(); x.fillStyle='rgba(190,186,178,.35)'; x.beginPath(); x.arc(X+r*.5,Y+r*.5,r*.5,0,7); x.fill(); } };   // esquirlas
    T.conc=mk(256,256,conc);
    // pared con aberturas: tile 8 × 8 m, dos aberturas por fila, dos filas
    T.wall=mk(256,256,(x,w,h)=>{ conc(x,w,h);
      for(const r of [0,1]) for(const c of [0,1]){ const X=c*128+54, Y=r*128+44, W=20, H=34;
        x.fillStyle='#3d4a3c'; x.fillRect(X,Y,W,H); x.fillStyle='#4d5a4a'; x.fillRect(X+2,Y+2,W/2-3,H-4); x.fillRect(X+W/2+1,Y+2,W/2-3,H-4);   // postigos de acero verdes
        x.fillStyle='rgba(20,20,18,.7)'; x.fillRect(X-2,Y-3,W+4,3); x.fillStyle='rgba(200,196,188,.3)'; x.fillRect(X-2,Y+H,W+4,2); } });
    T.concM=new THREE.MeshLambertMaterial({map:T.conc}); T.wallM=new THREE.MeshLambertMaterial({map:T.wall});
    T.darkM=new THREE.MeshLambertMaterial({color:0x34332f}); T.gunM=new THREE.MeshLambertMaterial({color:0x4a4d44}); T.sandM=new THREE.MeshLambertMaterial({color:0x8b7d60});
    return T; }
  function wuv(g,su,sv){ g=g.index?g.toNonIndexed():g; const P=g.attributes.position, N=g.attributes.normal, uv=new Float32Array(P.count*2);
    for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i), nx=Math.abs(N.getX(i)), ny=Math.abs(N.getY(i)), nz=Math.abs(N.getZ(i));
      let u,v; if(ny>.7){ u=x/su; v=z/su; } else if(nx>nz){ u=z/su; v=y/sv; } else { u=x/su; v=y/sv; } uv[i*2]=u; uv[i*2+1]=v; }
    g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); return g; }
  const bag=(du=8,dv=8)=>{ const L=[]; return { L, add(g,su=du,sv=dv){ L.push(wuv(g,su,sv)); }, box(w,h,d,x,y,z,su,sv){ const g=new THREE.BoxGeometry(w,h,d); g.translate(x,y,z); this.add(g,su,sv); },
    mesh(m){ if(!L.length) return null; const o=new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(L),m); o.castShadow=o.receiveShadow=true; return o; } }; };
  window.flakturm=function(cx,y,cz,S=66){
    const M=mats(), grp=new THREE.Group(); grp.position.set(cx,y,cz); grp.userData.ruF=1; worldGroup.add(grp);   // ruF: ruinas.js no la tira
    const Wl=bag(10,9), C=bag(), D=bag(), G=bag(), Sd=bag(), h=S/2, H=34;
    Wl.box(S-14,H,S-14,0,H/2,0);                                                   // cuerpo
    for(const sx of [-1,1]) for(const sz of [-1,1]) Wl.box(18,H,18,sx*(h-8),H/2,sz*(h-8));   // esquinas que salen un poco
    for(const a of [0,1,2,3]){ const r=a*Math.PI/2, g=new THREE.BoxGeometry(S-36,H,1.2); g.translate(0,H/2,h-6.4); g.rotateY(r); Wl.add(g); }   // paños del medio
    // entrada al frente: hueco oscuro y alero
    { const g=new THREE.BoxGeometry(6,5,.6); g.translate(0,2.5,h-5.7); D.add(g); C.box(9,.6,3,0,5.4,h-4.6,4,1); }
    // cornisa de la galería (antiaéreos livianos) y parapetos
    C.box(S+3,1,S+3,0,H-6.5,0,8,1);
    for(const a of [0,1,2,3]){ const r=a*Math.PI/2; for(const [L,o] of [[S+3,h+1.3]]){ const g=new THREE.BoxGeometry(L,1.2,.45); g.translate(0,H-5.4,o); g.rotateY(r); C.add(g,8,1.2); } }
    // techo y borde
    C.box(S-2,1,S-2,0,H+.5,0,8,8);
    for(const a of [0,1,2,3]){ const r=a*Math.PI/2, g=new THREE.BoxGeometry(S-2,1.3,.6); g.translate(0,H+1.65,h-1.3); g.rotateY(r); C.add(g,8,1.3); }
    // techos inclinados entre las torretas y plataforma del medio
    for(const a of [0,1,2,3]){ const r=a*Math.PI/2, g=new THREE.CylinderGeometry(.01,1,1,4,1); g.rotateY(Math.PI/4); g.scale(10,2.4,5); g.translate(0,H+2.2,h-9); g.rotateY(r); C.add(g,6,3); }
    C.box(14,2.2,14,0,H+2.1,0,6,2); C.box(6,2.6,4,0,H+4.5,0,4,2); D.box(4,.9,.3,0,H+4.8,2.05);
    // torretas octogonales con los Flak 40 dobles de 128 mm
    for(const sx of [-1,1]) for(const sz of [-1,1]){ const x=sx*(h-8), z=sz*(h-8), R=9.2;
      { const g=new THREE.CylinderGeometry(R,R,6.5,8); g.rotateY(Math.PI/8); g.translate(x,H+3.25,z); C.add(g,6,6.5); }
      { const g=new THREE.CylinderGeometry(R+.4,R+.4,1.4,8,1,true); g.rotateY(Math.PI/8); g.translate(x,H+7.2,z); C.add(g,6,1.4);
        const gi=new THREE.CylinderGeometry(R-.4,R-.4,1.4,8,1,true); gi.rotateY(Math.PI/8); gi.scale(-1,1,1); gi.translate(x,H+7.2,z); C.add(gi,6,1.4);
        const top=new THREE.RingGeometry(R-.4,R+.4,8); top.rotateX(-Math.PI/2); top.rotateY(Math.PI/8); top.translate(x,H+7.9,z); C.add(top,6,1); }
      { const g=new THREE.CircleGeometry(R-.4,8); g.rotateX(-Math.PI/2); g.rotateY(Math.PI/8); g.translate(x,H+6.52,z); D.add(g); }   // fondo del pozo
      // cañón doble: base, casamata del montaje y dos tubos apuntando hacia afuera y arriba
      const yaw=Math.atan2(sx,sz), elev=.42;
      const P=new THREE.Group(); P.position.set(x,H+6.5,z); P.rotation.y=yaw;
      const parts=[]; const pb=(geo)=>{ parts.push(geo); };
      { const g=new THREE.CylinderGeometry(2.4,2.8,1,12); g.translate(0,.5,0); pb(g); }
      { const g=new THREE.BoxGeometry(4.2,2.3,5); g.translate(0,2.1,-.4); pb(g); }
      for(const bx of [-.75,.75]){ const g=new THREE.CylinderGeometry(.16,.2,7.8,8); g.translate(0,3.9,0); g.rotateX(Math.PI/2-elev); g.translate(bx,2.4,1.2); pb(g);
        const k=new THREE.CylinderGeometry(.3,.3,1.6,8); k.translate(0,.8,0); k.rotateX(Math.PI/2-elev); k.translate(bx,2.4,1.2); pb(k); }
      P.updateMatrixWorld(true); for(const g of parts){ g.applyMatrix4(P.matrix); G.add(g,4,4); }
      // sacos alrededor del pozo
      for(let k=0;k<16;k++){ const a=k/16*Math.PI*2, g=new THREE.BoxGeometry(1.3,.5,.7); g.rotateY(-a); g.translate(x+Math.cos(a)*(R-1.3),H+6.8,z+Math.sin(a)*(R-1.3)); Sd.add(g,2,2); } }
    // antiaéreos livianos en la galería (cuádruples de 20 mm), uno por lado
    for(const a of [0,1,2,3]){ const r=a*Math.PI/2, Q=new THREE.Group(); Q.rotation.y=r; Q.position.set(0,0,0);
      const L=[]; { const g=new THREE.CylinderGeometry(1,1.2,.6,10); g.translate(0,H-5.7,h+.2); L.push(g); const b=new THREE.BoxGeometry(1.4,1,1.2); b.translate(0,H-4.9,h+.2); L.push(b);
        for(const [bx,by] of [[-.3,-.2],[.3,-.2],[-.3,.2],[.3,.2]]){ const t=new THREE.CylinderGeometry(.05,.05,2.2,6); t.rotateX(Math.PI/2-.6); t.translate(bx,H-4.6+by,h+1.1); L.push(t); } }
      Q.updateMatrixWorld(true); for(const g of L){ g.applyMatrix4(Q.matrix); G.add(g,4,4); } }
    for(const [b,m] of [[Wl,M.wallM],[C,M.concM],[D,M.darkM],[G,M.gunM],[Sd,M.sandM]]){ const o=b.mesh(m); if(o){ grp.add(o); houseMeshes.push(o); } }
    pierObs.push({ob:{cx,cz,c:1,s:0,hw:h+.5,hd:h+.5},top:y+H+8});
    grp.updateMatrixWorld(true); if(typeof cullAdd==='function') try{ cullAdd(grp,cx,y+20,cz,60,2600); }catch(e){}
    return grp; };
})();
