/* Fluidez (27/12/2026, Sebastián: "no tengo la mejor pc pero con wt no se me ralentiza como con nuestro juego, sobre todo cuando hay mucho en el mapa"). Va después de fusion.js.
   1) fundir(raíz): junta lo que está quieto en pocas mallas (una por tipo de material; los colores lisos van en los vértices). La usa apoyo-bases.js:
      los aviones estacionados, hangares, pozos y piezas de artillería eran entre 200 y 1.000 órdenes de dibujo por cuadro.
      No junta lo que tiene userData.noMerge (hojas de los hangares), personas ni instancias. Llamarla con todo ya puesto en su lugar.
   2) Ajuste automático (solo compu; el celular tiene el suyo en movil.js): en batalla mide los cuadros por segundo. Si no llega, primero se fija
      si alcanza con menos detalle de lejos y sombras cada más cuadros; recién después baja la resolución, de a poco y con un piso (2/1/2027: llegaba al 52 %
      y dos jugadores veían la pantalla borrosa). Cuando sobra, vuelve a subir. La primera vez que baja la resolución avisa dónde se apaga.
      Se apaga en Ajustes (localStorage tw_fluidez='0'). fluidezInfo() muestra en qué anda. */
(()=>{
  const _i=new THREE.Matrix4(), _c=new THREE.Color(), _hv=new THREE.Vector3();
  // dónde quedó cada escotilla (las anotan las funciones que las dibujan; las usa la tripulación del garaje): [x,y,z,radio] en el grupo que la contiene
  window.HATS=(g,x,y,z,r)=>{ if(g&&g.userData) (g.userData.hats||(g.userData.hats=[])).push([x,y,z,r]); };
  const lisa=m=>!m.map&&!m.vertexColors&&!m.alphaMap&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshBasicMaterial);
  const propio=(m,k)=>Object.prototype.hasOwnProperty.call(m,k);
  function clave(o){ const m=o.material, h=c=>c&&c.isColor?c.getHex():''; if(propio(m,'onBeforeCompile')||m.vertexColors||m.alphaMap||m.normalMap||m.bumpMap) return m.uuid+'|'+o.castShadow+o.receiveShadow+o.renderOrder;
    return [m.type,m.map?m.map.uuid+h(m.color):'liso',m.side,m.transparent,m.opacity,m.alphaTest,m.depthWrite,m.polygonOffset,m.polygonOffsetFactor,h(m.emissive),h(m.specular),m.shininess,m.roughness,m.metalness,m.envMap?m.envMap.uuid:'',m.flatShading,m.fog,o.castShadow,o.receiveShadow,o.renderOrder].join('|'); }
  window.fundir=(R,salvo=[])=>{ if(window.FUNDIR===false||typeof mergePartsTW!=='function') return 0; R.updateMatrixWorld(true); _i.copy(R.matrixWorld).invert(); const G=new Map(), no=new Set(salvo);
    const walk=o=>{ for(const c of o.children){ const u=c.userData||{}; if(no.has(c)||!c.visible||u.noMerge||u.sk||u.skP||u.person!==undefined||c.isInstancedMesh||c.isSkinnedMesh||c.isSprite||c.isLight||c.isLine||c.isPoints) continue;
        if(c.isMesh&&!c.children.length&&c.material&&!Array.isArray(c.material)&&!c.material.isShaderMaterial&&!c.material.vertexColors&&c.geometry.attributes.position){ const k=clave(c); let g=G.get(k); if(!g) G.set(k,g={o:c,parts:[]}); g.parts.push({g:c.geometry,m:new THREE.Matrix4().multiplyMatrices(_i,c.matrixWorld),o:c}); }
        else walk(c); } };
    walk(R); let n=0;
    for(const {o,parts} of G.values()){ if(parts.length<2) continue; const geo=mergePartsTW(parts); let mat=o.material;
      if(lisa(mat)&&parts.some(p=>p.o.material.color.getHex()!==mat.color.getHex())){ const col=new Float32Array(geo.attributes.position.count*3); for(const p of parts){ _c.copy(p.o.material.color); for(let i=p.start;i<p.start+p.count;i++){ col[i*3]=_c.r; col[i*3+1]=_c.g; col[i*3+2]=_c.b; } } geo.setAttribute('color',new THREE.BufferAttribute(col,3)); mat=mat.clone(); mat.color.setHex(0xffffff); mat.vertexColors=true; }
      const m=new THREE.Mesh(geo,mat); m.castShadow=o.castShadow; m.receiveShadow=o.receiveShadow; m.renderOrder=o.renderOrder; m.userData.fundida=parts.length; for(const p of parts) p.o.parent.remove(p.o); R.add(m); n+=parts.length-1; }
    // grupos que quedaron vacíos: menos para recorrer en cada cuadro
    const poda=o=>{ for(const c of [...o.children]){ if(no.has(c)) continue; poda(c); if(c.type==='Group'&&!c.children.length&&!(c.userData&&c.userData.noMerge)){ const q=c.userData&&c.userData.hats; if(q){ c.updateMatrix(); for(const h of q){ _hv.set(h[0],h[1],h[2]).applyMatrix4(c.matrix); HATS(o,_hv.x,_hv.y,_hv.z,h[3]); } } o.remove(c); } } }; poda(R); return n; };

  // aviones de apoyo: eran ~200 piezas sueltas cada uno (otro tanto en la sombra) justo cuando caen las bombas. Se prueba qué se mueve (tren, hélices, inclinación:
  // se corre un instante su animación y se compara) y cada parte móvil se junta por separado.
  window.fundirAvion=g=>{ if(window.FUNDIR===false) return g; try{ const all=[], U=g.userData; g.traverse(o=>{ if(o!==g) all.push(o); }); const foto=()=>all.map(o=>[o.visible,o.position.x,o.position.y,o.position.z,o.rotation.x,o.rotation.y,o.rotation.z,o.scale.x].join());
      const vis=all.map(o=>o.visible), mov=new Set(), anim=all.filter(o=>propio(o,'onBeforeRender')), n0=now, gd=U.gearDown, tl=U.tilt; let F=foto(); const mira=()=>{ const N=foto(); N.forEach((v,i)=>{ if(v!==F[i]) mov.add(all[i]); }); F=N; };
      const suelto=!g.parent; if(suelto) scene.add(g); for(let i=0;i<3;i++){ now+=.2; for(const o of anim) try{ o.onBeforeRender(); }catch(e){} mira(); } now=n0;
      if(U.setGear){ U.setGear(!gd); mira(); U.setGear(gd); mira(); } if(U.setTilt){ U.setTilt(tl>.5?0:1); mira(); U.setTilt(tl); mira(); } if(suelto) scene.remove(g);
      (window._avSpin||[]).forEach(S=>{ if(all.includes(S.bl)) mov.add(S.bl); });
      for(const v of Object.values(U)) for(const o of Array.isArray(v)?v:[v]) if(o&&o.isObject3D) mov.add(o);                          // lo que el juego toca por su nombre (bomba, compuertas)
      anim.forEach(o=>mov.add(o)); all.forEach((o,i)=>{ if(!o.visible||!vis[i]) mov.add(o); }); const L=[...mov]; let n=fundir(g,L); for(const o of L) if(!o.isMesh&&o.children.length) n+=fundir(o,L); U.fundido=n; }catch(e){ console.warn('fundir avión',e); } return g; };

  // ---- ajuste automático ----
  const A={on:true,res:1,cpu:0,fps:0,js:0,t0:0,n:0,sum:0,calma:0,veto:0,antes:null}; try{ A.on=localStorage.getItem('tw_fluidez')!=='0'; }catch(e){}
  window.FLUIDEZ=A;
  const movil=typeof MOVIL!=='undefined'&&MOVIL, RES=[1,.88,.76,.64,.52], CPU=[[1,2],[.7,3],[.5,4]];                        // [distancia de detalle, sombra cada tantos cuadros]
  let ri=0, avisar=false;
  // piso: 76 % en una pantalla común (en calidad baja, que ya arranca en 75 %, 66 % de la pantalla); en las de mucha densidad, un punto por cada punto de la página, que no se ve borroso
  const base=()=>Math.min(devicePixelRatio,Q().pr), piso=b=>b>1?Math.max(1,.52*b):Math.max(.66,.76*b), prDe=i=>Math.max(piso(base()),base()*RES[i]), tope=()=>{ let i=0; while(i<RES.length-1&&prDe(i+1)<prDe(i)-.005) i++; return i; };
  function aviso(){ if(!avisar||tut||state!=='play'||bannerT>0) return; avisar=false; try{ if(localStorage.getItem('tw2_fluAviso')) return; localStorage.setItem('tw2_fluAviso','1'); }catch(e){ return; }
    const en=window.LANG==='en'; banner(en?'Resolution lowered a little':'Bajamos un poco la resolución',en?'So the battle runs smoothly. Turn it off in Settings: Auto smoothness':'Para que la batalla no se trabe. Se apaga en Ajustes: Fluidez automática',6); }
  function poner(){ ri=Math.min(ri,tope()); A.res=prDe(ri)/base(); window.LODK=CPU[A.cpu][0]; if(typeof ORUGAS_LUZ!=='undefined') ORUGAS_LUZ.cada=CPU[A.cpu][1]; if(movil||Q().retro) return;
    const pr=prDe(ri); if(Math.abs(renderer.getPixelRatio()-pr)>.01){ renderer.setPixelRatio(pr); renderer.setSize(innerWidth,innerHeight,false); } }
  function decidir(fps,js,n){ // js = parte del cuadro que gasta el procesador
    if(A.antes){ const a=A.antes; A.antes=null; if(a.baja&&fps<a.fps*1.05){ a.que==='res'?(ri=a.ri,A.vR=n+45000):(A.cpu=a.cpu,A.vC=n+45000); poner(); return; } if(a.baja&&a.que==='res') avisar=true;                 // no sirvió: vuelve atrás y prueba lo otro
      if(!a.baja&&fps<48){ ri=a.ri; A.cpu=a.cpu; A.veto=n+60000; poner(); return; } }
    if(fps<48){ A.calma=0; const pRes=ri<tope()&&n>(A.vR||0), pCpu=A.cpu<CPU.length-1&&n>(A.vC||0), cpu=pCpu; if(!cpu&&!pRes) return; A.antes={baja:1,fps,ri,cpu:A.cpu,que:cpu?'cpu':'res'}; if(cpu) A.cpu++; else ri=Math.min(tope(),ri+(fps<30?2:1)); poner(); }
    else if(fps>54&&(ri||A.cpu)&&n>A.veto){ if(++A.calma>=4){ A.calma=0; A.antes={baja:0,fps,ri,cpu:A.cpu}; if(ri) ri--; else A.cpu--; poner(); } } else A.calma=0; }
  let jsT=0; { const _f=frame; frame=function(){ const t=performance.now(); try{ return _f.apply(this,arguments); }finally{ jsT+=performance.now()-t; } }; }
  let ult=0; const tick=n=>{ requestAnimationFrame(tick); const d=n-ult; ult=n; if(!A.on||movil||state!=='play'||document.hidden||d>400){ A.n=0; A.sum=0; jsT=0; return; } A.n++; A.sum+=d; if(A.sum<2000) return;
    A.fps=A.n*1000/A.sum; A.js=jsT/A.sum; A.n=0; A.sum=0; jsT=0; decidir(A.fps,A.js,n); aviso(); };
  requestAnimationFrame(tick);
  { const _a=applyGfx; applyGfx=function(){ const r=_a.apply(this,arguments); ri=0; A.cpu=0; A.antes=null; A.vR=A.vC=A.veto=0; poner(); return r; }; }
  window.fluidezInfo=()=>({on:A.on,fps:+A.fps.toFixed(1),procesador:+(A.js*100).toFixed(0)+'%',resolucion:Math.round(A.res*100)+'%',detalle:A.cpu});
  window.fluidezPrueba=(fps,js,n)=>{ decidir(fps,js,n); return [ri,A.cpu,+renderer.getPixelRatio().toFixed(2)]; };
  { const _r=renderSettings; renderSettings=function(){ const r=_r.apply(this,arguments); try{ const g=document.getElementById('gfxR'); if(g&&!movil&&!document.getElementById('fluA')){ const T=(a,b)=>window.LANG==='en'?b:a, l=document.createElement('label'); l.className='chk'; l.setAttribute('data-notr','');
        l.innerHTML=`<input type="checkbox" id="fluA" ${A.on?'checked':''}> ${T('Fluidez automática: baja la resolución y el detalle de lejos cuando la batalla se pone pesada','Auto smoothness: lowers resolution and far detail when the battle gets heavy')}`; g.insertAdjacentElement('afterend',l);
        l.querySelector('input').onchange=e=>{ A.on=e.target.checked; try{ localStorage.setItem('tw_fluidez',A.on?'1':'0'); }catch(_){} ri=0; A.cpu=0; poner(); }; } }catch(e){ console.warn('fluidez',e); } return r; }; }
})();
