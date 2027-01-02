/* Garaje listo antes de entrar (29/12/2026; rehecho el 30/12/2026, Sebastián: "la intro se traba un poco y el ingreso al hangar también").
   Mientras corre el video se arma la nave, su gente y los materiales, de a pedacitos, y los programas de la placa se preparan en paralelo
   (KHR_parallel_shader_compile): el video no se frena. Si se entra antes de que termine, un telón con barra tapa lo que falta y después se abre de a poco.
   Antes esto se cancelaba solo para el que ya tenía tanques (mainMenu() arma el hangar al abrir) y todo caía de golpe en el primer cuadro. LISTO.on=false lo apaga. */
const LISTO={on:true,paso:'',n:0,ms:0,max:0,pct:0,fin:false,telon:null,t:{}};
(()=>{
  const EN=()=>window.LANG==='en';
  const intr=()=>state==='intro'&&intro&&(intro.vid||intro.cover);
  const casa=()=>(state==='menu'||intr())&&!document.hidden;
  const apuro=()=>!!LISTO.telon;                                                  // ya está esperando: sin pausas y varios a la vez
  // ---- programas en paralelo ----
  const gl=renderer.getContext(), KP=gl.getExtension('KHR_parallel_shader_compile'), STOP={}, vistos=new Set();
  let F2=null;   // {RT}: como los pide la foto del reflejo (sin niebla y con el color de esa textura), que son otros programas
  function compila(o){ const pr={traverse:{value:f=>f(o)}}; if(F2) pr.fog={value:null}; const sc=Object.create(hg.sc,pr), sm=renderer.shadowMap.enabled, rt=renderer.getRenderTarget(), oe=renderer.outputEncoding; renderer.shadowMap.enabled=true; if(F2) renderer.setRenderTarget(F2);
    try{ renderer.compile(sc,hg.cam); }finally{ renderer.shadowMap.enabled=sm; if(F2){ renderer.setRenderTarget(rt); renderer.outputEncoding=oe; } } }
  const con=(F,f)=>{ Object.assign(gl,F); try{ return f(); }finally{ for(const k in F) delete gl[k]; } };
  const P=WebGL2RenderingContext&&gl instanceof WebGL2RenderingContext?WebGL2RenderingContext.prototype:WebGLRenderingContext.prototype, real=(k,...a)=>P[k].apply(gl,a);
  // 1.ª pasada: se manda a enlazar y se corta ahí, sin esperar la respuesta. Devuelve null si el programa ya estaba.
  function manda(o){ const c={o,s:[],p:null,src:new Map()}; const pend=[];
    try{ con({createShader(t){ const s=real('createShader',t); c.s.push(s); return s; },shaderSource(s,t){ c.src.set(s,t); real('shaderSource',s,t); },compileShader(s){ pend.push(s); },
        linkProgram(p){ const k=[...c.src.values()].join('\u0001'); if(vistos.has(k)){ real('deleteProgram',p); c.s.forEach(s=>real('deleteShader',s)); c.rep=true; } else { vistos.add(k); pend.forEach(s=>real('compileShader',s)); real('linkProgram',p); c.p=p; } throw STOP; }},()=>compila(o)); return null; }
    catch(e){ if(e!==STOP) throw e; return c; } }
  const lista=c=>!c.p||real('getProgramParameter',c.p,KP.COMPLETION_STATUS_KHR)||gl.isContextLost();
  // 2.ª pasada: three.js recibe el programa ya enlazado (si algo cambió en el medio, se vuelve a compilar ahí mismo)
  function recibe(c){ if(!c.p){ compila(c.o); return; } let usado=false, n=0, otra=false; const mio=p=>p===c.p;
    con({createProgram(){ if(usado) return real('createProgram'); usado=true; return c.p; },createShader(t){ return usado&&n<2&&c.s[n]?c.s[n++]:real('createShader',t); },
      shaderSource(s,t){ if(c.src.get(s)===t) return; if(c.src.has(s)) otra=true; real('shaderSource',s,t); },compileShader(s){ if(otra||!c.src.has(s)) real('compileShader',s); },
      attachShader(p,s){ if(!mio(p)) real('attachShader',p,s); },linkProgram(p){ if(otra||!mio(p)){ if(otra) c.s.forEach(s=>real('compileShader',s)); real('linkProgram',p); } }},()=>compila(c.o)); if(!usado){ real('deleteProgram',c.p); c.s.forEach(s=>real('deleteShader',s)); } }
  function* tanda(L,x0,x1){ const N=L.length, rep=[], cola=[]; let i=0, hechos=0; const av=()=>{ LISTO.pct=x0+(x1-x0)*(hechos/N); };
    if(!KP){ for(const o of L){ const n=renderer.info.programs.length; compila(o); LISTO.n++; hechos++; av(); if(renderer.info.programs.length>n) yield; } return; }
    while(i<N||cola.length){ const max=apuro()?12:2, a=performance.now();
      while(i<N&&cola.length<max&&performance.now()-a<10){ const c=manda(L[i++]); if(c&&c.p) cola.push(c); else { if(c) rep.push(c.o); hechos++; } }
      while(cola.length&&performance.now()-a<14){ const k=cola.findIndex(lista); if(k<0) break; const [c]=cola.splice(k,1); recibe(c); LISTO.n++; hechos++; }
      av(); yield; }
    let n=0; for(const o of rep){ compila(o); if(++n%12===0) yield; } }              // comparten programa con otro: ya está hecho
  // ---- pasos ----
  function* arma(){ const marca=(p,x)=>{ LISTO.paso=p; LISTO.pct=x; LISTO.t[p]=Math.round(performance.now()); };
    marca('nave',.03); hgInit(); yield;
    const T=new THREE.Group(); hg.sc.updateMatrixWorld(true);
    if(!hg.obj){ marca('tanque',.08); const G=garageOf(chosenNation); if(G[0]) T.add(introTank(hgSel&&VEH[hgSel]&&G.includes(hgSel)?hgSel:G[0]).root); yield; }
    if(hg.obj&&window.HANGAR_VIDA&&HANGAR_VIDA.paso){ marca('gente',.1); for(let i=0;i<300&&!HANGAR_VIDA.paso();i++){ LISTO.pct=Math.min(.3,.1+i*.006); yield; } }
    const HR=window.HANGAR_REAL&&HANGAR_REAL.on()?HANGAR_REAL:null; if(HR){ marca('materiales',.3); HR.tick(); yield; }
    marca('compilar',.32); hg.sc.updateMatrixWorld(true); const vis=new Map(), junta=o=>{ if(!o.isMesh&&!o.isPoints&&!o.isLine&&!o.isSprite) return; const A=[].concat(o.material||[]); for(const m of A){ const k=m.uuid+(o.isInstancedMesh?'i':'')+(o.instanceColor?'c':'')+(o.isSkinnedMesh?'s':'')+(o.receiveShadow?'r':''); if(!vis.has(k)) vis.set(k,A.length>1?Object.create(o,{material:{value:m}}):o); } };
    hg.sc.traverse(junta); T.traverse(junta); const L=[...vis.values()], N=L.length; let i=0, hechos=0; const cola=[];
    yield* tanda(L,.32,.62);
    if(HR&&HR.ENV()&&!HR.lista()){ const F=[], ya=new Set(); (function w(o){ const u=o.userData; if(!o.visible||HR.gente(u)||o.isSkinnedMesh||hg.obj&&o===hg.obj.root) return; if(o.isMesh) for(const m of [].concat(o.material||[])){ const k=m.uuid+(o.isInstancedMesh?'i':'')+(o.instanceColor?'c':'')+(o.receiveShadow?'r':''); if(!m.transparent&&!ya.has(k)){ ya.add(k); F.push(Array.isArray(o.material)?Object.create(o,{material:{value:m}}):o); } } for(const c of o.children) w(c); })(hg.sc);
      const RT=new THREE.WebGLRenderTarget(8,8); RT.texture.encoding=HR.ENV().texture.encoding; vistos.clear(); F2=RT; try{ yield* tanda(F,.62,.74); }finally{ F2=null; RT.dispose(); } }
    marca('reflejo',.74); vistos.clear(); for(let i=0;i<400&&HR&&!HR.lista();i++){ HR.tick(); yield; }
    // geometrías y texturas a la placa, de a 40 piezas, dibujadas en 8 × 8 puntos
    marca('subir',.8); const M=[]; hg.sc.traverse(o=>{ if(o.isMesh||o.isPoints||o.isLine||o.isSprite) M.push(o); }); const RT=new THREE.WebGLRenderTarget(8,8); RT.texture.encoding=renderer.outputEncoding;
    for(let j=0;j<M.length;j+=40){ const G=new Set(M.slice(j,j+40)), an=M.map(o=>[o.layers.mask,o.frustumCulled]), rt=renderer.getRenderTarget(), sm=renderer.shadowMap.enabled, sa=renderer.shadowMap.autoUpdate;
      M.forEach(o=>{ if(G.has(o)) o.frustumCulled=false; else o.layers.mask=1<<30; }); try{ renderer.shadowMap.enabled=true; renderer.shadowMap.autoUpdate=false; renderer.setRenderTarget(RT); renderer.render(hg.sc,hg.cam); }
      finally{ renderer.setRenderTarget(rt); renderer.shadowMap.enabled=sm; renderer.shadowMap.autoUpdate=sa; M.forEach((o,q)=>{ o.layers.mask=an[q][0]; o.frustumCulled=an[q][1]; }); } LISTO.pct=.8+.15*(j/M.length); yield; }
    RT.dispose(); marca('cuadro',.96); if(hg.obj){ LISTO.pasa=true; try{ hgRender(.001); yield; hgRender(.001); }finally{ LISTO.pasa=false; } } }
  // ---- telón: solo si se entra antes de que esté listo ----
  function telon(){ if(LISTO.telon) return; const d=document.createElement('div'); d.id='telon'; d.setAttribute('data-notr',''); d.innerHTML=`<img src="img/logo-tarawar.webp" alt=""><b>${EN()?'Opening the hangar':'Abriendo el hangar'}</b><i><u></u></i>`; document.body.appendChild(d); LISTO.telon=d; LISTO.t.telon=Math.round(performance.now()); const g=()=>{ if(LISTO.telon!==d) return; d.querySelector('u').style.transform=`scaleX(${LISTO.pct.toFixed(3)})`; setTimeout(g,120); }; g(); }
  function abre(){ const d=LISTO.telon; if(!d) return; LISTO.telon=null; LISTO.t.abre=Math.round(performance.now()); d.querySelector('u').style.transform='scaleX(1)'; let n=0; const f=()=>{ if(++n<4){ requestAnimationFrame(f); return; } d.classList.add('fuera'); setTimeout(()=>d.remove(),700); }; requestAnimationFrame(f); }
  function termina(){ LISTO.fin=true; LISTO.pasa=false;   /* si cortó por tiempo en medio del último paso, quedaba prendida y la animación de Reyes no avanzaba */ LISTO.paso='listo'; LISTO.pct=1; LISTO.t.listo=Math.round(performance.now()); abre(); }
  let g=null, t0=0, esp=0;
  function vuelta(){ if(LISTO.fin) return; if(!LISTO.on){ termina(); return; }
    if(!PROG&&intr()) loadProg();
    if(!casa()||!PROG||PROG.train&&!hangarOn()){ t0=0; setTimeout(vuelta,300); return; }
    if(hangarOn()){ telon(); if(!esp) esp=performance.now(); else if(performance.now()-esp>30000){ console.warn('garaje listo: tarda, se abre igual'); termina(); return; } }
    else { esp=0; if(!t0) t0=performance.now(); if(performance.now()-t0<900){ setTimeout(vuelta,150); return; } }                                    // que el video arranque primero
    const a=performance.now(); let r; try{ g=g||arma(); r=g.next(); }catch(e){ console.warn('garaje listo',e&&e.stack||e); termina(); return; }
    const d=performance.now()-a; LISTO.ms+=d; if(d>LISTO.max){ LISTO.max=Math.round(d); LISTO.maxEn=LISTO.paso; } if(r.done){ termina(); return; } setTimeout(vuelta,apuro()?0:30); }
  addEventListener('load',()=>{ setTimeout(vuelta,300);
    // hasta que esté listo, el hangar no se dibuja (el telón o el video lo tapan). Va último, por fuera de los demás
    setTimeout(()=>{ const _r=hgRender; hgRender=function(){ if(!LISTO.fin&&LISTO.on&&!LISTO.pasa){ if(hangarOn()) telon(); return true; } return _r.apply(this,arguments); }; },0); });
  const st=document.createElement('style'); st.textContent=`#telon{position:fixed;inset:0;z-index:9990;background:#0b0b0a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;opacity:1;transition:opacity .6s}
  #telon.fuera{opacity:0;pointer-events:none} #telon img{width:min(420px,70vw);height:auto} #telon b{font:600 17px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#efe7d2;letter-spacing:.06em;text-transform:uppercase}
  #telon i{width:220px;height:3px;background:#2a261e;overflow:hidden} #telon u{display:block;height:100%;background:#c9b98a;transform:scaleX(0);transform-origin:0 0;transition:transform .2s linear}`; document.head.appendChild(st);
})();
