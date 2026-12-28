/* Piezas pegadas a la chapa (27/12/2026, Sebastián: "encontré remaches en el aire"). Va antes de fusion.js, que lo llama después de apoyarPiezas.
   PG[tanque] = de a seis: centro de la pieza suelta (x,y,z en el tanque) y cuánto se corre para tocar la chapa. La tabla la calculó
   herramientas/piezas-sueltas.js (busca piezas de menos de 16 cm que no tocan a ninguna otra); si se cambia un modelo, volver a correrlo. */
(()=>{
  const PG={
    abr_ale:[-1.655,1.722,1.35,.019,-.009,0],
    abrams:[-1.655,1.722,1.35,.019,-.009,0],
    lk2:[-.6,1.2,2.402,0,-.038,-.003,-.6,1.219,2.169,0,-.037,-.003,-.6,1.238,1.936,0,-.035,-.003,-.6,1.257,1.702,0,-.033,-.003,-.6,1.276,1.469,0,-.031,-.003,-.6,1.294,1.236,0,-.029,-.003,-.6,1.313,1.002,0,-.027,-.002,-.6,1.332,.769,0,-.026,-.002,-.6,1.351,.536,0,-.024,-.002,-.6,1.37,.302,0,-.022,-.002,.6,1.2,2.402,0,-.038,-.003,.6,1.219,2.169,0,-.037,-.003,.6,1.238,1.936,0,-.035,-.003,.6,1.257,1.702,0,-.033,-.003,.6,1.276,1.469,0,-.031,-.003,.6,1.294,1.236,0,-.029,-.003,.6,1.313,1.002,0,-.027,-.002,.6,1.332,.769,0,-.026,-.002,.6,1.351,.536,0,-.024,-.002,.6,1.37,.302,0,-.022,-.002],
    m10:[-.805,2.2,-.138,.044,0,0],
    tam:[-1.13,1.72,-3.575,.024,0,0,1.13,1.72,-3.575,-.024,0,0],
    tam2c:[-1.13,1.72,-3.575,.024,0,0,1.13,1.72,-3.575,-.024,0,0],};
  const _b=new THREE.Vector3(), _c=new THREE.Vector3(), _i=new THREE.Matrix4(), _m=new THREE.Matrix4();
  window.pegarPiezas=t=>{ // las ruedas siempre giran sobre su eje: sin este orden giran como un trompo (pasaba en el EE-9 Cascavel)
    for(const w of t.wheels||[]) if(Math.abs(Math.abs(w.w.rotation.z)-Math.PI/2)<.01&&w.w.rotation.order==='XYZ') w.w.rotation.order='ZYX';
    const L=PG[t.key||t.T&&t.T.key]; if(!L||window.PEGAR===false) return; const R=t.root; R.updateMatrixWorld(true); _i.copy(R.matrixWorld).invert();
    R.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||!o.geometry||(o.userData&&(o.userData.tank||o.userData.decal))) return; const g=o.geometry; if(!g.boundingBox) g.computeBoundingBox();
      g.boundingBox.getCenter(_b).applyMatrix4(_m.multiplyMatrices(_i,o.matrixWorld)); g.boundingBox.getSize(_c); if(Math.max(_c.x,_c.y,_c.z)*o.scale.x>.2) return;
      for(let i=0;i<L.length;i+=6) if(Math.abs(_b.x-L[i])<.012&&Math.abs(_b.y-L[i+1])<.012&&Math.abs(_b.z-L[i+2])<.012){ o.getWorldPosition(_c).applyMatrix4(_i); _c.x+=L[i+3]; _c.y+=L[i+4]; _c.z+=L[i+5]; _c.applyMatrix4(R.matrixWorld); o.parent.worldToLocal(_c); o.position.copy(_c); break; } }); };
})();
