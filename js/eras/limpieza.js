/* ---------- Limpieza de memoria (31/12/2026: a un jugador "se le cerró solo el juego" en plena batalla) ----------
   Medido: cada batalla dejaba sin soltar unos 250 MB (el mapa anterior y todos los tanques). buildWorld solo libera los hijos directos de worldGroup, removeTank no
   libera nada, y three.js guarda cada geometría que dibujó hasta que alguien le hace dispose(). A las 8 batallas eran más de 2 GB y el navegador mataba la pestaña.
   Acá: se anota toda geometría y textura que se sube a la placa (three.js les cuelga un aviso 'dispose' la primera vez), y las que estuvieron en `scene` y ya no están se sueltan:
   al cambiar de mapa enseguida, y en plena batalla cada 45 s las que faltan hace dos pasadas, de a 30 por cuadro. dispose() no rompe nada compartido o guardado en
   un caché: si se vuelve a usar, three.js lo sube otra vez. Los materiales no se tocan (soltarlos borra programas y armarlos de nuevo frena el cuadro).
   Al cambiar de mapa van también las que se subieron jugando y no pasaron por `scene` a la vista (aviones precalentados, piezas reemplazadas): `bat`.
   No se suelta una geometría que comparte atributos con otra en uso: le borraría el buffer a la otra. LIMPIEZA.on=false lo apaga; LIMPIEZA.info() cuenta. */
(()=>{
  const LI=window.LIMPIEZA={on:true,sueltas:0,ms:0}, sub=new Set(), visto=new Set(), cola=new Set(), bat=new Set(); let falta=new Set(), t0=0, pend=0;
  for(const C of [THREE.BufferGeometry,THREE.Texture]){ const o=C.prototype.addEventListener; C.prototype.addEventListener=function(t){ if(t==='dispose'){ sub.add(this); if(this.isBufferGeometry&&state!=='menu'&&state!=='intro') bat.add(this); } return o.apply(this,arguments); };
    const d=C.prototype.dispose; C.prototype.dispose=function(){ sub.delete(this); bat.delete(this); return d.apply(this,arguments); }; }
  const junta=(R,S)=>R.traverse(o=>{ if(o.geometry) S.add(o.geometry); if(o.isInstancedMesh) S.add(o); if(o.skeleton&&o.skeleton.boneTexture) S.add(o.skeleton.boneTexture);
    const M=o.material; if(M) for(const m of Array.isArray(M)?M:[M]) for(const k of MAPAS){ const t=m[k]; if(t&&t.isTexture) S.add(t); } });
  const MAPAS=['map','alphaMap','bumpMap','normalMap','roughnessMap','metalnessMap','emissiveMap','aoMap','lightMap','specularMap'];
  const atr=(g,f)=>{ if(g.index&&f(g.index)) return true; for(const k in g.attributes){ const a=g.attributes[k]; if(f(a.isInterleavedBufferAttribute?a.data:a)) return true; } return false; };
  function pasada(ya){ const t=performance.now(), vivo=new Set(), nf=new Set(), va=[]; junta(scene,vivo); if(ya){ for(const x of bat) visto.add(x); bat.clear(); }
    for(const x of visto){ if(vivo.has(x)) continue; if(!x.isInstancedMesh&&!sub.has(x)){ visto.delete(x); continue; } if(ya||falta.has(x)){ va.push(x); visto.delete(x); } else nf.add(x); }
    for(const x of vivo){ visto.add(x); cola.delete(x); } falta=nf;
    if(va.length||cola.size){ const V=new Set(va), usa=new Set(); for(const x of sub) if(x.isBufferGeometry&&!V.has(x)&&!cola.has(x)) atr(x,a=>{ usa.add(a); });
      for(const x of cola) if(x.isBufferGeometry&&atr(x,a=>usa.has(a))){ cola.delete(x); visto.add(x); }
      for(const x of va) if(x.isBufferGeometry&&atr(x,a=>usa.has(a))) visto.add(x); else cola.add(x); }
    LI.ms=performance.now()-t; }
  function suelta(n){ for(const x of cola){ cola.delete(x); try{ x.dispose(); LI.sueltas++; }catch(e){ console.warn('limpieza',e); } if(--n<=0) break; } }
  // cambio de mapa: lo de antes se anota y se suelta cuando el mapa nuevo ya está en su lugar
  { const _b=buildWorld; buildWorld=function(){ if(LI.on&&!pend) junta(scene,visto); const r=_b.apply(this,arguments); pend=2; return r; }; }
  { const _r=removeTank; removeTank=function(t){ if(LI.on&&t&&t.root) junta(t.root,visto); return _r.apply(this,arguments); }; }
  { const _f=frame; frame=function(){ const r=_f.apply(this,arguments); if(!LI.on) return r;
      try{ const t=performance.now();
        if(pend){ if(--pend===0){ pasada(true); suelta(1e9); t0=t; } }
        else if(cola.size) suelta(30);
        else if(t-t0>45000&&state!=='menu'&&state!=='intro'){ t0=t; pasada(false); } }catch(e){ console.warn('limpieza',e); LI.on=false; }
      return r; }; }
  // ---- caja negra: si la pestaña se cierra sola en plena batalla no queda rastro; cada 10 s se anota dónde iba y al salir bien se borra. Lo que quede sale en el informe de rendimiento ----
  const K='tw2_caja', J='tw2_cortes', lee=k=>{ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } }, pon=(k,v)=>{ try{ v?localStorage.setItem(k,JSON.stringify(v)):localStorage.removeItem(k); }catch(e){} };
  let batN=0, placaN=0, tiB=0, viva=false; const enB=()=>['play','deploy','spectate','paused'].includes(state);
  { const q=lee(K); if(q&&Date.now()-q.f>15000){ pon(J,[q,...(lee(J)||[])].slice(0,3)); pon(K,null); } }   // si es de recién, puede ser otra pestaña jugando
  { const _s=startBattle; startBattle=function(){ batN++; tiB=Date.now(); return _s.apply(this,arguments); }; }
  setInterval(()=>{ if(enB()){ viva=true; const m=performance.memory; pon(K,{f:Date.now(),v:window.GAME_V||'',m:builtKey,q:gfx,min:Math.round((Date.now()-tiB)/6e4),n:batN,mb:m?Math.round(m.usedJSHeapSize/1e6):0,pl:placaN}); } else if(viva){ viva=false; pon(K,null); } },10000);
  addEventListener('pagehide',()=>{ if(viva){ viva=false; pon(K,null); } });
  renderer.domElement.addEventListener('webglcontextlost',()=>{ placaN++; });
  LI.cortes=()=>(lee(J)||[]).map(q=>`${new Date(q.f).toISOString().slice(0,10)} ${q.m} ${q.q}, minuto ${q.min} de la batalla ${q.n}${q.mb?', '+q.mb+' MB':''}${q.pl?', se cayó la placa '+q.pl:''}`);
  LI.info=()=>({subidas:sub.size,vistas:visto.size,cola:cola.size,sueltas:LI.sueltas,ms:+LI.ms.toFixed(1)});
  LI.pasada=pasada;
})();
