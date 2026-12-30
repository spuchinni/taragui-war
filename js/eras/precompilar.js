// Precalentado de los aviones de apoyo y del mapa (09/12/2026, pedido de Sebastián: "la animación de los bombardeos se pone muy lenta, y ni hablar
// de la nuke"). Medido: al pedir la nuke el primer cuadro tardaba 0,45–0,6 s (el B-29 nuevo: ~410 geometrías y 10 texturas que se suben a la placa,
// y sus materiales que se compilan), y las tomas lejanas de las animaciones mostraban de golpe sectores del mapa que nunca se habían dibujado.
// Ahora, al armar la batalla (briefing o despliegue): 1) se compilan los materiales de todos los aviones (renderer.compile), 2) se arma y se sube
// de antemano el B-29, la Fat Man y el A-10 que se van a usar (makeB29/makeFatMan/makeA10 devuelven ese la primera vez) y 3) se dibuja una vez
// todo el mapa en un recuadro de 8×8 px fuera de pantalla.
// 30/12/2026, tirones en plena batalla: ENSAYO = lista de funciones que devuelven mallas con los materiales que recién aparecen jugando (chispas, fuego, humo,
// árbol quebrado, proyectil, eslabones). Un programa nuevo frena el cuadro (en Windows, bastante más que acá): todo efecto nuevo tiene que sumarse a ENSAYO.
// El ensayo se dibuja DENTRO de `scene`: con otras luces three.js arma otro programa y el trabajo se pierde (pasaba con los aviones).
(function(){
  const POOL=['makeB29','makeFatMan','makeA10'], PRE={};
  const others=()=>[window.makeB17,window.makeJu88,window.makeP47,window.makeJu87,window.makeIl2,window.makeTyphoon,window.makeNorthrop,window.makeJu52,window.makeC47].filter(f=>typeof f==='function');
  // los que se pueden reservar: el núcleo los llama por su nombre global (makeB29 en callNuke, makeFatMan en updateNuke, makeA10 en aviones.js)
  const ORIG={};
  for(const k of POOL){ const f=window[k]; if(typeof f!=='function') continue; ORIG[k]=f;
    window[k]=function(){ const m=PRE[k]; if(m&&!arguments.length){ PRE[k]=null; delete m.userData._pre; m.position.set(0,0,0); m.rotation.set(0,0,0); m.updateMatrixWorld(true); return m; } return ORIG[k].apply(this,arguments); }; }
  const FIJO=[]; let guarda=[], fotos=false;                       // las copias se guardan: si se borra el material, se borra el programa
  function sueltos(){ if(!FIJO.length){ const G=new THREE.BoxGeometry(.1,.1,.1);
      if(typeof trkLinkMat!=='undefined'){ const im=new THREE.InstancedMesh(G,trkLinkMat,1); im.setMatrixAt(0,new THREE.Matrix4()); im.setColorAt(0,new THREE.Color(1,1,1)); FIJO.push(im); }
      // variedades que recién aparecen al romper cosas: escombro de ruina (con y sin imagen), vidrio, agujero de bala. Vale una por tipo: el programa se comparte
      const im1=(m,col)=>{ const im=new THREE.InstancedMesh(G,m,1); im.setMatrixAt(0,new THREE.Matrix4()); if(col) im.setColorAt(0,new THREE.Color(1,1,1)); FIJO.push(im); }, LB=THREE.MeshLambertMaterial;
      if(typeof ruMat!=='undefined'){ im1(ruMat.M,1); im1(ruMat.B,1); im1(ruMat.R,1); }
      im1(new THREE.MeshBasicMaterial()); im1(new LB()); im1(new THREE.MeshStandardMaterial()); FIJO.push(new THREE.Mesh(G,new LB()),new THREE.Mesh(G,new THREE.MeshBasicMaterial({transparent:true}))); }
    if(typeof trkLinkMat!=='undefined'&&typeof envMat==='function'){ try{ if(ORUGAS_LUZ.env&&Q().sh) envMake(); }catch(e){} if(ENVT.tex) envMat(trkLinkMat); }   // el eslabón que salta refleja el cielo
    if(window.munFoto&&!fotos){ const V=new Set(); try{ for(const k in VEH) for(const A of VEH[k].ammo||[]){ ammoTy(A); if(!V.has(A.t)){ V.add(A.t); munFoto(A); } } }catch(e){} fotos=true; }   // las fotos de la munición, de antemano (una por tipo)
    const r=FIJO.slice(); for(const f of window.ENSAYO||[]) try{ r.push(...(f()||[])); }catch(e){ console.warn('ensayo',e); } return r; }
  // dibuja `L` una vez con las luces y la niebla de la batalla, en 8×8 px
  function ensayo(g,cam,rt){ const E=sueltos(), dentro=E.filter(o=>o.parent), fuera=E.filter(o=>!o.parent), vis=[], fc=[]; guarda=fuera; for(const o of fuera){ o.position.set(0,-420,0); g.add(o); }
    const ok=new Set([g,...dentro]), sh=renderer.shadowMap.autoUpdate; for(const o of scene.children){ vis.push(o,o.visible); if(!o.isLight) o.visible=ok.has(o); }
    for(const o of dentro) if(o.frustumCulled){ o.frustumCulled=false; fc.push(o); } g.traverse(o=>{ if(o.frustumCulled){ o.frustumCulled=false; fc.push(o); } });
    try{ renderer.shadowMap.autoUpdate=false; renderer.setRenderTarget(rt); renderer.render(scene,cam); }
    finally{ renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate=sh; for(let i=0;i<vis.length;i+=2) vis[i].visible=vis[i+1]; fc.forEach(o=>o.frustumCulled=true); for(const o of fuera) g.remove(o); } }
  function warm(){ if(typeof scene==='undefined'||typeof renderer==='undefined'||!camera) return; const t=performance.now();
    const g=new THREE.Group(), fresh=[];
    for(const k in ORIG){ try{ const m=ORIG[k](); m.userData._pre=true; PRE[k]=m; fresh.push(m); g.add(m); }catch(e){} }
    for(const f of others()){ try{ g.add(f()); }catch(e){} }
    g.children.forEach((m,i)=>m.position.set((i%4-1.5)*60,-500,Math.floor(i/4)*60));
    const fc=[]; g.traverse(o=>{ if(o.isMesh&&o.frustumCulled){ o.frustumCulled=false; fc.push(o); } });
    scene.add(g); try{ renderer.compile(scene,camera); }catch(e){ console.warn('precompilar',e); } scene.remove(g);
    const prev=renderer.getRenderTarget(), rt=new THREE.WebGLRenderTarget(8,8);
    try{ const cam=new THREE.PerspectiveCamera(60,1,1,4000);
      cam.position.set(0,-350,-260); cam.lookAt(0,-500,60); cam.updateMatrixWorld(); scene.add(g); try{ ensayo(g,cam,rt); }finally{ scene.remove(g); } renderer.setRenderTarget(rt);
      // todo el mapa una vez (cada sector y su versión liviana), y después vuelve el recorte normal
      if(typeof cullList!=='undefined'&&cullList.length){ const tc=new THREE.PerspectiveCamera(179,1,1,1e5), sh=renderer.shadowMap.autoUpdate; tc.position.set(0,3000,0); tc.lookAt(0,0,0);
        const fogF=scene.fog&&scene.fog.far; if(scene.fog) scene.fog.far=1e6; renderer.shadowMap.autoUpdate=false;
        for(const o of cullList){ o.o.visible=true; if(o.lod) o.lod.m.visible=true; }
        const fc2=[]; scene.traverse(o=>{ if(o.isMesh&&o.frustumCulled){ o.frustumCulled=false; fc2.push(o); } });
        try{ renderer.render(scene,tc); }finally{ fc2.forEach(o=>o.frustumCulled=true); if(scene.fog) scene.fog.far=fogF; renderer.shadowMap.autoUpdate=sh; if(typeof cullUpdate==='function') cullUpdate(); } }
    }catch(e){ console.warn('precompilar 2',e); }
    finally{ renderer.setRenderTarget(prev); rt.dispose(); fc.forEach(o=>o.frustumCulled=true); for(const m of fresh) if(m.parent) m.parent.remove(m); }
    // un cuadro entero y normal, obligando el camino del humo a baja resolución (forz)
    const H=window.HUMO_MEDIA; if(H&&H.on&&H.ok&&!prev){ H.forz=true; try{ renderer.render(scene,camera); }catch(e){ console.warn('precompilar 3',e); }finally{ H.forz=false; } }
    window._precompMs=Math.round(performance.now()-t); }
  // espera a que el mapa esté armado (cullList con sectores) y la partida en briefing, despliegue o juego
  let seq=0; const wait=(id,n)=>{ if(id!==seq) return; const ok=typeof cullList!=='undefined'&&cullList.length&&['brief','deploy','play','spectate','lesson'].includes(state);
    if(ok) warm(); else if(n<60) setTimeout(()=>wait(id,n+1),300); };
  // la cámara de impacto muestra el tanque con otra luz: se arma apenas hay tanques en el mapa, no con el primer tiro
  const rayosX=(id,n)=>{ if(id!==seq||n>240) return; if(!tanks.length||!['deploy','play','spectate'].includes(state)){ setTimeout(()=>rayosX(id,n+1),250); return; } try{ if(typeof hcEnsaya==='function') hcEnsaya(); }catch(e){ console.warn('ensayo rayos X',e); } };
  if(typeof startBattle==='function'){ const _sb=startBattle; startBattle=function(){ for(const k of POOL) PRE[k]=null; const r=_sb.apply(this,arguments); const id=++seq; setTimeout(()=>wait(id,0),400); setTimeout(()=>rayosX(id,0),900); return r; }; }
  window.precompilarAviones=warm;   // la prueba de rendimiento lo vuelve a pedir después de cambiar la calidad
})();
