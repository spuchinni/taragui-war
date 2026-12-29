/* Garaje listo antes de entrar (29/12/2026, Sebastián: "se ralentiza el inicio y cuando voy cambiando los tanques, tiene que ser más fluido").
   La primera entrada compilaba de golpe todos los materiales de la nave. Ahora, mientras estás en la portada, se arma la nave y se compila un material
   por vez (LISTO.gen), y se dibujan las miniaturas de tu garaje. Si entrás antes de que termine, sigue por el camino de siempre. LISTO.on=false lo apaga. */
const LISTO={on:true,paso:'',n:0,ms:0,max:0,fin:false};
(()=>{
  const intr=()=>state==='intro'&&intro&&(intro.vid||intro.cover);   // también mientras corre el video o espera la portada: de ahí se entra derecho al hangar
  const casa=()=>(state==='menu'&&!hangarOn()||intr())&&!document.hidden&&!document.body.classList.contains('llega');
  // renderer.compile sobre unos pocos objetos, con las luces, la niebla y las sombras de la nave
  function compila(L){ const sc=Object.create(hg.sc,{traverse:{value:f=>L.forEach(f)}}), sm=renderer.shadowMap.enabled; renderer.shadowMap.enabled=true;
    try{ renderer.compile(sc,hg.cam); }finally{ renderer.shadowMap.enabled=sm; } }
  function* arma(){ LISTO.paso='nave'; hgInit(); yield;
    LISTO.paso='tanque'; const nat=chosenNation, G=garageOf(nat), T=new THREE.Group(); hg.sc.updateMatrixWorld(true);
    if(G[0]){ const t=introTank(hgSel&&VEH[hgSel]&&G.includes(hgSel)?hgSel:G[0]); T.add(t.root); } yield;
    if(window.HANGAR_REAL&&HANGAR_REAL.on()){ LISTO.paso='materiales'; HANGAR_REAL.tick(); yield; }
    LISTO.paso='compilar'; const vis=new Map(); const junta=o=>{ if(!o.isMesh&&!o.isPoints&&!o.isLine&&!o.isSprite) return; for(const m of [].concat(o.material||[])){ const k=m.uuid+(o.isInstancedMesh?'i':'')+(o.receiveShadow?'r':''); if(!vis.has(k)) vis.set(k,o); } }; hg.sc.traverse(junta); T.traverse(junta);
    for(const o of new Set(vis.values())){ const n=renderer.info.programs.length; compila([o]); LISTO.n++; if(renderer.info.programs.length>n) yield; }
    LISTO.paso='reflejo'; for(let i=0;i<400&&window.HANGAR_REAL&&HANGAR_REAL.on()&&!HANGAR_REAL.lista();i++){ HANGAR_REAL.tick(); yield; }
    LISTO.paso='miniaturas'; if(typeof miniPedir==='function') miniPedir(G); }
  let g=null, t0=0;
  function vuelta(){ if(!LISTO.on||LISTO.fin) return;
    if(hangarOn()||hg&&!g){ LISTO.fin=true; return; }                            // ya entraste
    if(!PROG&&intr()) loadProg();
    if(!casa()||!PROG||PROG.train){ t0=0; setTimeout(vuelta,400); return; }
    if(!t0) t0=performance.now(); if(performance.now()-t0<700){ setTimeout(vuelta,200); return; }   // que la portada se vea primero
    const a=performance.now(); let r; try{ g=g||arma(); r=g.next(); }catch(e){ console.warn('garaje listo',e); LISTO.fin=true; return; }
    const d=performance.now()-a; LISTO.ms+=d; LISTO.max=Math.max(LISTO.max,d); if(r.done){ LISTO.fin=true; LISTO.paso='listo'; return; } setTimeout(vuelta,40); }
  addEventListener('load',()=>setTimeout(vuelta,500));
})();
