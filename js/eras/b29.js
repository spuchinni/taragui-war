/* ---------- B-29 Superfortress, 3.ª pasada (17/12/2026, pedido de Sebastián: "listame los bombarderos que lanzan la nuke y mejoralos") ----------
   El único que tira la nuke es el B-29 (callNuke → makeB29, en todas las épocas). Referencias de Sketchfab solo para mirar:
   "Boeing B-29 Superfortress" de Escou (metal natural) y "Boeing B-29 Superfortress 1942" de jpo1703.
   Envuelve el makeB29 de aviones.js (fuselaje, trompa vidriada, góndolas, hélices, torretas, bodegas con la Fat Man y setBay no cambian) y:
   · cambia el ala de chapa gruesa con las puntas cortadas por un ala Boeing 117 con perfil (22 % en la raíz, 16 % en la punta), punta
     redondeada, paneles y remaches en la textura, flaps Fowler y alerones marcados;
   · agrega el tren triciclo: rueda de nariz doble debajo de la trompa y los dos trenes principales de ruedas dobles (1,42 m) en las góndolas
     de adentro, con sus compuertas; se guarda a más de 15 m del suelo (el rig de aviones2.js, sin inclinación: es triciclo);
   · pinta el aluminio (antes salía casi blanco) y oscurece los paneles de las góndolas.
   Devuelve un grupo nuevo con el avión adentro: los userData (setBay, bomb, bay) se copian. */
(()=>{
  if(typeof makeB29!=='function'||!window.AV2) return;
  const _mk=window.makeB29, V3=(x,y,z)=>new THREE.Vector3(x,y,z), TAU=Math.PI*2;
  const L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  let WT=null; const wingTex=()=>{ if(WT) return WT; const c=document.createElement('canvas'); c.width=1024; c.height=256; const x=c.getContext('2d');
    x.fillStyle='#c3c9ce'; x.fillRect(0,0,1024,256);
    let s=29; const r=()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296;
    for(let j=0;j<10;j++) for(let i=0;i<16;i++){ const v=188+((r()*24)|0); x.fillStyle=`rgb(${v},${v+4},${v+8})`; x.fillRect(i*64+1,j*25.6+1,62,23.6); }
    x.strokeStyle='rgba(60,66,72,.55)'; x.lineWidth=1.2;
    for(let i=0;i<=16;i++){ x.beginPath(); x.moveTo(i*64,0); x.lineTo(i*64,256); x.stroke(); }
    for(const v of [.04,.12,.22,.32,.44,.5,.56,.68,.78,.88,.96]){ x.beginPath(); x.moveTo(0,v*256); x.lineTo(1024,v*256); x.stroke(); }
    // flaps (de la raíz a 60 % de la envergadura) y alerones, en el borde de fuga de las dos caras
    x.strokeStyle='rgba(40,44,48,.8)'; x.lineWidth=2.4; for(const v of [.085,.915]){ x.beginPath(); x.moveTo(0,v*256); x.lineTo(1024,v*256); x.stroke(); }
    for(const u of [.6,.93]){ x.beginPath(); x.moveTo(u*1024,0); x.lineTo(u*1024,.09*256); x.moveTo(u*1024,.91*256); x.lineTo(u*1024,256); x.stroke(); }
    x.fillStyle='rgba(80,86,92,.4)'; for(let i=0;i<=16;i++) for(let y=0;y<256;y+=5) x.fillRect(i*64+3,y,1,1);
    x.fillStyle='rgba(30,30,28,.25)'; for(let i=0;i<40;i++) x.fillRect(r()*1024,.44*256+r()*.12*256,4+r()*60,1+r()*2);   // hollín de los escapes abajo
    WT=new THREE.CanvasTexture(c); WT.anisotropy=4; return WT; };

  window.makeB29=function(){
    const old=_mk.apply(this,arguments), G=new THREE.Group(); G.add(old); Object.assign(G.userData,old.userData);
    // aluminio: las texturas de aviones.js salían casi blancas
    old.traverse(o=>{ if(!o.isMesh) return; const m=o.material; if(m&&m.isMeshPhongMaterial&&m.map){ m.color.setHex(0xb6bcc2); m.specular&&m.specular.setHex(0x6e747a); m.shininess=46; } });
    // saca el ala vieja (las dos mitades de más de 18 m que salen de x = ±1,3)
    const bb=new THREE.Box3(); for(const o of [...old.children]){ if(!o.isMesh||!o.geometry) continue; o.geometry.computeBoundingBox(); bb.copy(o.geometry.boundingBox); if(bb.max.x-bb.min.x>18&&bb.max.y-bb.min.y<1.5&&Math.abs(Math.abs(o.position.x)-1.3)<.01) old.remove(o); }
    // ala nueva con perfil: raíz en x=1,3 (cuerda 5,9 m), punta en 21,5 (1,95 m), borde de ataque con flecha, diedro 2,6°
    const Wf=x=>{ const f=Math.max(0,Math.min(1,(x-1.3)/20.2)); return {le:4.6-3.7*f, c:5.9-3.95*f, y:-.45+x*.045, t:.21-.05*f}; };
    const xs=[0,1.3,3,5,7.1,9,11,12.9,15,17,19,20.6,21.3], wm=new THREE.MeshPhongMaterial({color:0xffffff,map:wingTex(),specular:0x3a3e42,shininess:30,color:0xd2d6da});
    let wingMesh=null; for(const sd of [-1,1]){ const geo=AV2.wingHalf(sd,x=>{ const w=Wf(x); return w; },xs,[[.1,.8],[.18,.5],[.22,.2]]); const m=new THREE.Mesh(geo,wm); m.castShadow=true; m.receiveShadow=true; old.add(m); wingMesh=wingMesh||m; }
    // tren triciclo: suelo a y = -3.4 (la panza queda a ~2 m)
    const GY=-3.4, R=.71, tire=L(0x1b1c1e), hub=L(0xa9aeb3), strut=L(0x8a9096), chrome=L(0xd6dbe0), dk=L(0x3a3c40), door=new THREE.MeshPhongMaterial({color:0xb6bcc2,specular:0x6e747a,shininess:40,side:THREE.DoubleSide});
    const down=new THREE.Group(), up=new THREE.Group(); old.add(down,up);
    const wheel=(p,x,y,z,r,w)=>{ const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,22),tire); t.rotation.z=Math.PI/2; t.position.set(x,y,z); p.add(t);
      const tr=new THREE.Mesh(new THREE.TorusGeometry(r*.97,r*.06,6,22),L(0x111213)); tr.rotation.y=Math.PI/2; tr.position.set(x,y,z); p.add(tr);
      for(const s of [-1,1]){ const h=new THREE.Mesh(new THREE.CylinderGeometry(r*.55,r*.55,.02,16),hub); h.rotation.z=Math.PI/2; h.position.set(x+s*w/2,y,z); p.add(h);
        const c=new THREE.Mesh(new THREE.CylinderGeometry(r*.16,r*.16,.06,10),dk); c.rotation.z=Math.PI/2; c.position.set(x+s*(w/2+.02),y,z); p.add(c); } };
    // trenes principales en las góndolas de adentro (x = ±7,1): pata con amortiguador, horquilla, dos ruedas, tijera, compuertas abiertas
    for(const sd of [-1,1]){ const x=sd*7.1, ny=-.42+7.1*.045-.85, z=1.2, ay=GY+R;
      for(const dx of [-.42,.42]) wheel(down,x+dx,ay,z,R,.42);
      AV2.rod(down,strut,[x,ny,z+.2],[x,ay+.25,z],.13,10); AV2.rod(down,chrome,[x,ay+.95,z+.08],[x,ay+.1,z],.09,8);
      { const ax=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,1.0,8),dk); ax.rotation.z=Math.PI/2; ax.position.set(x,ay,z); down.add(ax); }
      AV2.rod(down,strut,[x,ny,z-1.4],[x,ay+.7,z-.05],.07,8); AV2.rod(down,dk,[x+.15,ay+.6,z+.25],[x+.15,ay+1.1,z+.45],.04,6);
      for(const s2 of [-1,1]){ const d=new THREE.Mesh(new THREE.BoxGeometry(.04,1.1,2.4),door); d.position.set(x+s2*.55,ny-.5,z-.3); d.rotation.z=s2*.18; down.add(d); }
      const c=new THREE.Mesh(new THREE.BoxGeometry(1.1,.04,2.4),door); c.position.set(x,ny+.02,z-.3); up.add(c); }
    // tren de nariz: dos ruedas de 0,9 m, pata con amortiguador y la compuerta
    { const z=11.3, ay=GY+.45; for(const dx of [-.28,.28]) wheel(down,dx,ay,z,.45,.26);
      AV2.rod(down,strut,[0,-1.3,z-.15],[0,ay+.25,z],.09,8); AV2.rod(down,chrome,[0,ay+.7,z-.05],[0,ay+.05,z],.065,8);
      { const ax=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.6,8),dk); ax.rotation.z=Math.PI/2; ax.position.set(0,ay,z); down.add(ax); }
      AV2.rod(down,strut,[0,-1.35,z-1.2],[0,ay+.55,z-.05],.05,6);
      for(const s2 of [-1,1]){ const d=new THREE.Mesh(new THREE.BoxGeometry(.03,.9,1.6),door); d.position.set(s2*.42,-1.6,z-.6); d.rotation.z=s2*.12; down.add(d); }
      const c=new THREE.Mesh(new THREE.BoxGeometry(.8,.03,1.6),door); c.position.set(0,-1.43,z-.6); up.add(c); }
    down.traverse(o=>{ if(o.isMesh) o.castShadow=true; });
    // el rig de aviones2.js: tren abajo cerca del suelo y guardado en vuelo (triciclo: sin inclinación de la cola)
    AV2.rig(G,old,{gy:GY,gz:0,th:0,down,up,props:[],fuse:wingMesh});
    G.userData.b29v3=1; return G; };
  window.B29_INFO=()=>{ const g=makeB29(); let n=0, tri=0; g.traverse(o=>{ if(o.isMesh){ n++; const gg=o.geometry; tri+=(gg.index?gg.index.count:gg.attributes.position.count)/3; } }); return {mallas:n,triangulos:Math.round(tri)}; };
})();
