/* Íconos de la barra de batalla (27/12/2026, pedido de Sebastián: "con íconos, no con emojis, y los proyectiles que sean los reales"). Va después de municion-dibujo.js.
     ICO[id]      dibujo de línea y relleno (SVG de 32×32, color del texto) de cada casilla de updateAmmoBar (13-jugador.js)
     munFoto(A)   foto del proyectil: el modelo 3D de mun3D (mismo perfil que la ventana de Munición) con la pintura de su tipo, sacada una sola vez */
(()=>{
  const S=(b,vb='0 0 32 32')=>`<svg class="icb" viewBox="${vb}" aria-hidden="true">${b}</svg>`;
  window.ICO={
    // automática: dos proyectiles dentro de una flecha que gira
    auto:S('<path d="M16 3a13 13 0 0 1 12.4 9.1l2.6-.6-3.7 6.3-5.6-4.6 3-.7A9.4 9.4 0 0 0 16 6.6zM16 29A13 13 0 0 1 3.6 19.9l-2.6.6 3.7-6.3 5.6 4.6-3 .7A9.4 9.4 0 0 0 16 25.4z"/><path d="M11.2 21.5v-6.2c0-2 .8-3.7 1.9-5 1.100 1.300 1.900 3 1.900 5v6.200zM17 21.500v-6.200c0-2 .8-3.700 1.900-5 1.100 1.300 1.900 3 1.900 5v6.200z"/>'),
    // artillería: obús remolcado con el tubo levantado
    arty:S('<path d="M12.300 17.200 27.600 4.300l2.300 2.700-15.300 12.900z"/><path d="M26.300 3.200l1.900-1.600 4 4.700-1.900 1.600z"/><path d="M13.500 12.500l6.200-5.200 1.200 1.400-6.200 5.200z"/><path d="M9.600 13.300l4.600-1.300 3 8.200-4.600 2.300z"/><path d="M10.500 21.500 1 27.200l1.200 2.200 11-5.400z"/><path fill-rule="evenodd" d="M15.500 17.500a6.200 6.200 0 1 1 0 12.400 6.200 6.200 0 0 1 0-12.400zm0 2.200a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><circle cx="15.500" cy="23.700" r="1.700"/>'),
    // ataque aéreo: avión de ataque visto de arriba, con las bombas
    air:S('<path d="M16 1.500c1.100 0 1.900 1.900 1.900 4.400v4.300l12.600 5.500v3l-12.600-1.900-.5 7 4.300 2.800v2.300L16 27.700l-5.700 1.200v-2.300l4.300-2.800-.5-7L1.500 18.700v-3l12.600-5.500V5.900c0-2.500.8-4.400 1.900-4.400z"/><path d="M8.300 10.300c.7 0 1 .8 1 1.700l-2 .9c0-1.600.3-2.600 1-2.600zM23.700 10.300c.7 0 1 1 1 2.600l-2-.9c0-.9.3-1.700 1-1.700z"/>'),
    // cazas: avión en picada con las estelas de dos cohetes
    caza:S('<g transform="rotate(135 16 16) translate(2.6 -3.4) scale(.84)"><path d="M16 1.5c1 0 1.700 1.700 1.700 4v4.200l12.800 3.600v3L17.700 15.900l-.4 8 4 2.300v2.200L16 27.400l-5.300 1v-2.200l4-2.300-.4-8-12.800.4v-3l12.800-3.600V5.500c0-2.300.7-4 1.700-4z"/></g><path d="M3.500 21.500 8 26l-4.800 4.300zM10.500 26.500l3 1.500-1.500 2.800H7z"/>'),
    // infantería: soldado con casco y fusil
    inf:S('<path d="M10.200 7.700a4.900 4.900 0 0 1 9.700 0l1.300.6v1.300H9z"/><path d="M11.300 10.500h7.500c0 2.700-1.500 4.500-3.700 4.500s-3.800-1.800-3.800-4.500z"/><path d="M5.500 30v-7.200c0-3.900 2.600-6.200 6-6.500l3.600 2.700 3.600-2.700c1.300.1 2.400.5 3.400 1.200L9.800 30z"/><path d="M12.800 30 28.500 13l1.600 1.500L15.900 30z"/><path d="m24 14.200 5.700-9.900 1.100.6-4.700 10.900z"/><path d="M24.700 20.500V30h-6.500l6.500-7.200z"/>'),
    // nuke: trébol de radiación
    nuke:S('<circle cx="16" cy="16.500" r="2.900"/><path d="M13.700 12.500 8.600 3.700A14.700 14.700 0 0 1 23.400 3.700l-5.100 8.800a4.600 4.600 0 0 0-4.600 0zM20.600 16.500h10.200a14.700 14.700 0 0 1-7.400 12.800l-5.100-8.800a4.600 4.600 0 0 0 2.300-4zM11.400 16.500a4.600 4.600 0 0 0 2.300 4l-5.100 8.800A14.700 14.700 0 0 1 1.200 16.500z"/>'),
    // reparar: llave y destornillador cruzados
    rep:S('<path d="M29.800 7.200a7 7 0 0 1-9.300 8.200L9 27a3.100 3.100 0 0 1-4.400-4.400L16.200 11A7 7 0 0 1 24.400 1.800l-4.100 4.100.8 4.200 4.300.9z"/><path d="M2 4.200 4.300 2l5.300 3 .7 2.500 4.300 4.300-2.300 2.300L8 9.800l-2.600-.7zM19.700 17.900l8.600 8.400a2.700 2.700 0 0 1-3.800 3.800l-8.400-8.600z"/>'),
    // tripulante: tanquista con casco de auriculares y flechas de relevo
    crew:S('<path d="M8.700 10.200a7.300 7.300 0 0 1 14.600 0v1h-2.500V10h-9.600v1.200H8.700z"/><rect x="7" y="9.700" width="3.600" height="6" rx="1.600"/><rect x="21.400" y="9.700" width="3.600" height="6" rx="1.600"/><path d="M11.700 11.200h8.600v2.200c0 2.900-1.700 5.100-4.300 5.100s-4.300-2.200-4.300-5.100z"/><path d="M4 30c0-6 4.200-10 8-10.500l4 3 4-3c3.800.5 8 4.500 8 10.500h-6.500v-2.400h2.300L19.600 24l-4.200 3.600h2.300V30z"/>'),
    // humo: bote de humo con la nube que sale
    smk:S('<path d="M10.500 17.500h7.500V29a1.500 1.500 0 0 1-1.500 1.500H12a1.500 1.500 0 0 1-1.500-1.500zm0 3v1.600H18v-1.600zm0 5v1.600H18v-1.600z" fill-rule="evenodd"/><path d="M12.200 14h4v2.600h-4zM16.700 13.600l4.400 2.200v6.400h-1.500v-5.400l-2.900-1.400z"/><path d="M14.200 13C9.500 13.500 5 12.400 5 9.200c0-2.400 1.900-3.900 4-3.800C9.700 3 11.800 1.500 14.300 1.500c2.300 0 4.100 1.100 5 2.900 1-.6 2-.8 3-.8 2.600 0 4.600 1.900 4.600 4.200 2.200.2 3.600 1.500 3.600 3.200 0 2.300-2.200 3.500-5 3.200-1.800 0-3.500-.6-4.500-1.700-1.800.9-4.300 1-6.800.5z" opacity=".85"/>'),
    // extintor
    ext:S('<path d="M9.500 14c0-2.700 1.700-4.500 4-4.900h4c2.300.4 4 2.200 4 4.900v14.500a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2zm2.200 4.200v6.300h7.600v-6.300z" fill-rule="evenodd"/><path d="M13.500 5.200h4v3h-4zM11.500 1.500 21 3.300v1.500H11.200z"/><path d="M12.800 5.700v1.500C8.500 7.300 7 10 6.900 14.500l.9 5.500H4.200l.9-5.500C5.200 8.800 7.700 5.700 12.800 5.700z"/>'),
    // térmica: visor con un tanque caliente
    th:S('<path fill-rule="evenodd" d="M3 6h26a1.500 1.500 0 0 1 1.500 1.500v17A1.500 1.500 0 0 1 29 26H3a1.500 1.500 0 0 1-1.500-1.500v-17A1.500 1.500 0 0 1 3 6zm.8 2.300v15.400h24.400V8.300z"/><path d="M8 17.300h15.500l1.600 1.700-2 2.800H9L7 19zM12 13.200h6.700l1.200 1.300h6.600v1.300h-6.200l-.8.900h-8.300z"/><path d="M15.300 3h1.400v2h-1.400zM15.300 27h1.400v2.500h-1.400z"/>'),
    // bajar infantería: dos soldados y la flecha
    tr:S('<path d="M6 6a3.500 3.500 0 0 1 7 0l.8.900H5.200zM6.300 7.700h6.400c0 2-1.300 3.300-3.200 3.300s-3.200-1.300-3.200-3.300zM19 6a3.500 3.500 0 0 1 7 0l.8.900h-8.600zM19.300 7.700h6.400c0 2-1.300 3.300-3.200 3.300s-3.200-1.300-3.200-3.300zM3.500 19c0-4 2.300-6.500 6-6.500s6 2.500 6 6.500zM16.500 19c0-4 2.300-6.500 6-6.500s6 2.500 6 6.500z"/><path d="M14.200 20.500h3.600V25h4L16 31l-5.800-6h4z"/>'),
    lock:S('<path fill-rule="evenodd" d="M9 14v-3.500a7 7 0 0 1 14 0V14h1.500A1.500 1.500 0 0 1 26 15.500v13a1.500 1.500 0 0 1-1.500 1.500h-17A1.500 1.500 0 0 1 6 28.500v-13A1.500 1.500 0 0 1 7.500 14zm3.200 0h7.600v-3.500a3.800 3.800 0 0 0-7.600 0zm3.800 4.200a2.300 2.300 0 0 0-1.200 4.200V26h2.400v-3.600a2.300 2.300 0 0 0-1.200-4.200z"/>'),
    // ametralladoras de la tira de arriba: MAG/MG liviana y M2 de 12,7
    mg:S('<path d="M0 4.500 6 3v2h5V3h13v1.500h13V4h3v2.500h-3V6H24v2h-3l-1 1.500h-6V8h-2l-1.500 3.500H8L9 8H5l-5 2z"/><path d="M27 6.500h1.200L30 12h-1.300zM26.500 6.500h-1.200L23.500 12h1.300z"/>','0 0 40 12'),
    hmg:S('<path d="M0 2h2.500v2.500H5V2.300h13V4h4V3h2v1h12V3.200h4v3.300h-4v-.8H24V7h-6v1.700H5V6.500H2.500V9H0z"/><path d="M11 8.700h3L16.500 12h-2.300l-1.700-2-1.700 2H8.500z"/>','0 0 40 12')
  };
  // pintura de los proyectiles de guerra, por tipo: cuerpo, punta y franja (negro = perforante, verde oliva con amarillo = explosivo, negro con amarillo = carga hueca)
  const PN={ap:{b:0x30343a,n:0x30343a},apcbc:{b:0x30343a,n:0x23262b,k:0xd8d8d0},aphe:{b:0x30343a,n:0x23262b,k:0xc8402c},apcr:{b:0x6c7680,n:0x3c444c},apds:{b:0x2c3036,n:0x15171a},apfsds:{b:0x8d959e,n:0x8d959e},heat:{b:0x2a2d31,n:0xb9bec4,k:0xe2b62c},hesh:{b:0x4f5a35,n:0x4f5a35,k:0x15171a},he:{b:0x56613a,n:0xb99a55,k:0xe2b62c},shr:{b:0x56613a,n:0xb99a55,k:0xc8402c},mg:{b:0xb8793e,n:0x2a2d31}};
  const FT={}; let sc=null,cam=null;
  function estudio(){ sc=new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xf2f6fa,0x55606c,.95)); const a=new THREE.DirectionalLight(0xfff4e0,1.5); a.position.set(-3,2.500,4); sc.add(a); const b=new THREE.DirectionalLight(0xa8c4ff,.9); b.position.set(4,1,1.500); sc.add(b);
    cam=new THREE.OrthographicCamera(-.6,.6,.6,-.6,.01,10); cam.position.set(0,0,5); }
  window.munFoto=A=>{ const ty=(ammoTy(A),A.t); if(FT[ty]!==undefined) return FT[ty];
    let rt=null; const old=renderer.getRenderTarget(), sa=renderer.shadowMap.autoUpdate, cc=new THREE.Color(), ca=renderer.getClearAlpha(); renderer.getClearColor(cc);
    try{ if(!sc) estudio(); const q=mun3D(A,.1,PN[ty]), g=q.g, w=new THREE.Group(), N=256; g.position.y=-q.L/2; w.add(g); w.scale.setScalar(1.06/q.L*(q.L>.32?1.080:1)); w.rotation.z=ty==='apfsds'?-.5:-.3; sc.add(w);
      rt=new THREE.WebGLRenderTarget(N,N); renderer.shadowMap.autoUpdate=false; renderer.setClearColor(0x000000,0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc,cam);
      const px=new Uint8Array(N*N*4); renderer.readRenderTargetPixels(rt,0,0,N,N,px); sc.remove(w); g.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material){ if(sc.userData.m) o.material.dispose(); else sc.userData.m=o.material; } });   // uno queda: así el programa no se arma de nuevo en cada foto
      const c=document.createElement('canvas'); c.width=c.height=N; const x=c.getContext('2d'), im=x.createImageData(N,N), sr=v=>Math.round(255*Math.pow(v/255,1/2.200)), lin=renderer.outputEncoding===THREE.sRGBEncoding;
      for(let y=0;y<N;y++) for(let i=0;i<N;i++){ const s=((N-1-y)*N+i)*4, d=(y*N+i)*4; for(let k=0;k<3;k++) im.data[d+k]=lin?sr(px[s+k]):px[s+k]; im.data[d+3]=px[s+3]; } x.putImageData(im,0,0);
      FT[ty]=c.toDataURL(); }
    catch(e){ console.warn('munFoto',e); FT[ty]=''; }
    finally{ renderer.setRenderTarget(old); renderer.setClearColor(cc,ca); renderer.shadowMap.autoUpdate=sa; if(rt) rt.dispose(); }
    return FT[ty]; };
  window.munFotoHTML=A=>{ const u=munFoto(A); return u?`<img class="mfo" src="${u}" alt="" draggable="false">`:shellIcon(A.kind); };
  // la tira de las ametralladoras
  const w=document.querySelector('#ammobar .wt-wpn'); if(w){ const L=w.querySelectorAll('.w svg'); if(L[1]) L[1].outerHTML=ICO.mg; }
})();
