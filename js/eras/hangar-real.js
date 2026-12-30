/* ---------- El hangar con materiales de verdad (28/12/2026, pedido de Sebastián: "se ve todo muy dibujado") ----------
   Va antes de hangar.js (que le pide los cajones) y trabaja cuando la escena ya está armada. No corre en Baja ni Retro.
   · Texturas fotográficas de Poly Haven (CC0) en img/hangar, compactadas con herramientas/hangar/texturas.py: color + relieve y rugosidad.
   · `viste(o)` cambia los materiales Lambert por físicos. Según `userData.k` (suelo, linea, ladrillo, chapa, techo, madera, tela) o por el color:
     los marrones son madera y el resto pintura gastada. Lo que no tiene uv se texturiza por los tres lados, en medidas reales.
   · Reflejo y luz del ambiente: la nave se fotografía a sí misma (PMREM desde el centro) y el reflejo se corrige con la caja de la nave, así los
     ventanales se ven en el piso donde corresponde.
   · Sol por los ventanales del frente (`solMapa`, cada 0,5 s): lo calculan estos materiales con su propio mapa de sombra. No es una luz de three.js
     a propósito: con dos luces con sombra, orugas-luz.js las mezcla como sombra lejana y cercana. El tanque y la gente no lo reciben.
   · Sombra de contacto: foto de la profundidad desde abajo del piso, borroneada. Nada queda "flotando".
   Consola: HANGAR_REAL.U = valores; HANGAR_REAL.foto() rehace reflejo y contactos. */
(()=>{
  const X0=60, Z0=-36, Z1=28, PC=[0,3,-4], WH=14;
  let falla=false;
  const on=()=>!falla&&typeof gfx!=='undefined'&&gfx!=='baja'&&gfx!=='retro'&&!!renderer.capabilities.isWebGL2, alta=()=>gfx==='alta'||gfx==='ultra';
  const TX={}, tx=n=>TX[n]||(TX[n]=(()=>{ pend++; const fin=()=>{ if(!--pend) sucia=true; }, t=new THREE.TextureLoader().load('img/hangar/'+n+'.webp'+(window.GAME_V?'?v='+GAME_V:''),fin,undefined,fin); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy()); return t; })());
  let pend=0, sucia=false;
  const carga=()=>['piso','piso_n','ladrillo','ladrillo_n','chapa','chapa_n','madera','madera_n','pintura','pintura_n','sucio'].forEach(tx);
  const U={tC:{value:null}, mC:{value:new THREE.Matrix4()}, hem:{value:1}, amb:{value:1}, tS:{value:null}, tSol:{value:null}, mSol:{value:new THREE.Matrix4()}, dSol:{value:new THREE.Vector3(0,1,0)}, cSol:{value:new THREE.Color(0,0,0)}, pSol:{value:new THREE.Vector2(1,1)}};
  const COM=`
uniform sampler2D tS,tC,tSol; uniform mat4 mC,mSol; uniform vec3 dSol,cSol; uniform vec2 pSol; uniform float hem,amb; varying vec3 vWq,vLq,vNq;
vec3 bul(vec3 p,vec3 n,float h,float k){ vec3 sx=dFdx(p), sy=dFdy(p), a=cross(sy,n), b=cross(n,sx); float d=dot(sx,a); return normalize(abs(d)*n-k*sign(d)*(dFdx(h)*a+dFdy(h)*b)); }
vec3 tri(sampler2D t,vec3 p,vec3 w){ return texture2D(t,p.zy).rgb*w.x+texture2D(t,p.xz).rgb*w.y+texture2D(t,p.xy).rgb*w.z; }
float cont(vec3 p){ vec4 q=mC*vec4(p,1.); vec2 u=q.xy*.5+.5; return texture2D(tC,u).r; }
float rin(vec3 p){ float d=min(${X0}.-abs(p.x),min(p.z+${-Z0}.,${Z1}.-p.z)); return mix(.62,1.,smoothstep(0.,3.4,max(d,0.)))*mix(.72,1.,smoothstep(0.,1.3,max(p.y,d*.45)))*mix(1.,.8,smoothstep(12.,19.,p.y)); }
float so(vec2 u,float z){ return step(z,dot(texture2D(tSol,u),vec4(255./256./16777216.,255./256./65536.,255./256./256.,255./256.))); }
float sol(vec3 p,vec3 n){ vec3 q=(mSol*vec4(p+n*.03,1.)).xyz*.5+.5; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) return 0.; float z=q.z-.0006, s=0.; vec2 g=q.xy/pSol-.5, f=fract(g), b=(floor(g)+.5)*pSol; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 o=b+vec2(float(i),float(j))*pSol; s+=mix(mix(so(o,z),so(o+vec2(pSol.x,0.),z),f.x),mix(so(o+vec2(0.,pSol.y),z),so(o+pSol,z),f.x),f.y); } return s/9.; }
// las lámparas colgadas: un charco de luz cálida debajo de cada una (están cada 12 m en x y cada 14 m en z, a 11,6 m)
float lamp(vec3 p,vec3 n){ if(p.y>11.5) return 0.; float s=0.; float x0=(floor((p.x+54.)/12.)*12.)-54.; for(int i=0;i<2;i++) for(int j=0;j<3;j++){ vec3 d=vec3(x0+float(i)*12.,11.6,-18.+float(j)*14.)-p; if(abs(d.x+p.x)>55.) continue; float l=dot(d,d), q=inversesqrt(l), co=d.y*q; s+=max(dot(n,d)*q,0.)*smoothstep(.55,.95,co)/(l*.0075+.35); } return s; }
float hs(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
`;
  const VS=s=>s.replace('#include <common>','#include <common>\nvarying vec3 vWq,vLq,vNq;').replace('#include <project_vertex>',`#include <project_vertex>
{ mat4 mm=modelMatrix; vec3 of=vec3(0.);
#ifdef USE_INSTANCING
 mm=modelMatrix*instanceMatrix; of=fract(instanceMatrix[3].xyz*.731)*3.;
#endif
 vec3 es=vec3(length(mm[0].xyz),length(mm[1].xyz),length(mm[2].xyz)); vLq=transformed*es+of; vNq=normalize(normal/max(es,vec3(1e-4))); vWq=(mm*vec4(transformed,1.)).xyz; }`);
  // piso: hormigón pulido con rayones, manchas grandes, paños de 6 × 5 m con junta fina, huellas de oruga por donde entran los tanques y goteras de aceite
  const PISO=`
 vec2 wq=vWq.xz; vec3 c1=texture2D(tD,wq/3.1).rgb, c2=texture2D(tD,vec2(-wq.y,wq.x)/7.7+.37).rgb; float ma1=texture2D(tS,wq/19.).r-.5, ma2=texture2D(tS,vec2(wq.y,-wq.x)/6.3).r-.5, ma3=texture2D(tS,wq/47.+.21).r-.5;
 vec2 lz=vec2(6.,5.), jl=abs(fract(wq/lz+.5)-.5)*lz; float jd=min(jl.x,jl.y), jw=max(fwidth(wq.x),fwidth(wq.y)); float jt=1.-smoothstep(.004,.008+jw,jd), js=(1.-smoothstep(0.,.07,jd))*clamp(.15+ma2*1.6,0.,1.); float lo=hs(floor(wq/lz+.5))-.5;
 vec3 ho=(c1*.62+c2*.38)*1.32*vec3(.985,1.,1.0); ho*=1.+ma1*.75+ma2*.42+ma3*.6+lo*.09; ho=mix(ho,ho*vec3(1.03,.985,.91),clamp(.5+ma3*2.,0.,1.)*.6);
 float ac=smoothstep(.19,.34,ma2+ma1*.7)*.55; ho*=1.-ac*.55; ho*=1.-clamp(js,0.,1.)*.16; float ju=jt*(jw<.016?1.:.016/jw);
 { float hu=0.; for(int k=0;k<3;k++){ float fk=float(k), cz=(fk-1.)*.85+sin(wq.x*.045+fk*2.1)*.5; vec2 q=vec2(wq.x,abs(wq.y-cz)-1.28); float ba=1.-smoothstep(.2,.27,abs(q.y)); if(ba>0.){ float g=abs(fract(wq.x/.16+fk*.37)-.5)*2.; float zf=clamp(1.-jw/.08,0.,1.); hu=max(hu,ba*mix(.5,smoothstep(.3,.6,g),zf)*clamp(.42+ma1*1.5+ma2*.9,0.,1.)); } } ho*=1.-hu*.3; }
 { vec2 ce=floor(wq/3.4), pu=(vec2(hs(ce+.3),hs(ce+7.7))*.6+.2)*3.4, dv=fract(wq/3.4)*3.4-pu; float ra=.1+hs(ce+3.1)*.42, hay=step(.62,hs(ce+11.5)), mo=length(dv)+ma2*.35; ac=max(ac,hay*(1.-smoothstep(ra*.55,ra,mo))*.75); ho*=1.-hay*(1.-smoothstep(ra*.55,ra,mo))*.5; }`;
  const K={
   suelo:{d:'piso',n:'piso_n',rug:1,mapa:PISO+` diffuseColor.rgb=mix(ho,vec3(.1),ju*.42); float rgq=.46+ma2*.35+ma1*.22-ac*.22+ju*.4;`,nor:` { vec3 a=texture2D(tN,wq/3.1).xyz*2.-1.; vec3 nw=normalize(vec3(a.x*.9,1.,-a.y*.9)); normal=normalize((viewMatrix*vec4(nw,0.)).xyz); }`},
   // pintura sobre el piso: gastada donde se pisa, se ve el hormigón abajo
   linea:{d:'piso',n:'piso_n',rug:1,mapa:PISO+` { float g=texture2D(tS,wq/2.3).r*.55+texture2D(tS,wq/.61+.4).r*.45+ma1*.5; float w=smoothstep(.46,.66,g); vec3 pn=diffuseColor.rgb*(.72+c1.r*.8)*(1.+ma2*.5); diffuseColor.rgb=mix(ho,pn,mix(.93,.16,w)); } float rgq=.46+ma2*.3;`,nor:` normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);`},
   ladrillo:{uv:[4/1.55,2/1.55],d:'ladrillo',n:'ladrillo_n',rug:1,mapa:` float ma1=texture2D(tS,vec2(vWq.x+vWq.z,vWq.y)/9.).r-.5, ma2=texture2D(tS,vec2(vWq.x+vWq.z,vWq.y*.35)/3.7).r-.5; diffuseColor.rgb*=vec3(1.42,1.2,1.1)*(1.+ma1*.7+ma2*.45); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.115,.1),(1.-smoothstep(0.,1.1,vWq.y+ma2*.9))*.55);`,rq:'texture2D(normalMap,vUv).b*1.05'},
   chapa:{uv:[2/1.6,2/1.6],d:'chapa',n:'chapa_n',met:.35,rug:1,ns:1.25,mapa:` float hz=vWq.x+vWq.z, ma1=texture2D(tS,vec2(hz/11.,vWq.y/23.)).r-.5, ma2=texture2D(tS,vec2(hz/1.7,vWq.y/19.+.3)).r-.5; diffuseColor.rgb*=vec3(1.16,1.18,1.13)*(1.+ma1*.55+ma2*.55); float ox=smoothstep(.2,.42,ma2+ma1*.5+(1.-smoothstep(3.2,4.6,vWq.y))*.16); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.17,.095)*(.8+ma1),ox*.7); { float jh=abs(fract((vWq.y-3.2)/3.2+.5)-.5)*3.2; diffuseColor.rgb*=1.-.45*(1.-smoothstep(.01,.03+fwidth(vWq.y),jh)); }`,rq:'mix(.62,1.,texture2D(normalMap,vUv).b)*.78+ox*.35'},
   madera:{d:'madera',n:'madera_n',mapa:` { vec3 w=pow(abs(vNq),vec3(6.)); w/=w.x+w.y+w.z; vec3 t=tri(tD,vLq*VAR/1.15,w); hq=dot(t,vec3(.33)); diffuseColor.rgb*=mix(vec3(1.),t/vec3(.6,.525,.42),.92)*(.75+.5*tri(tS,vLq/2.9,w).r); }`,nor:' normal=bul(-vViewPosition,normal,hq,.012*fq);',rq:'.86'},
   pintura:{d:'pintura',n:'pintura_n',met:.12,mapa:` { vec3 w=pow(abs(vNq),vec3(6.)); w/=w.x+w.y+w.z; vec3 t=tri(tD,vLq/1.35,w)*2.; float g=tri(tS,vLq/2.1+.3,w).r; hq=t.g*.5; float gr=dot(t,vec3(.33)); diffuseColor.rgb*=mix(vec3(gr),t,.55)*(.66+.68*g); float ro=smoothstep(.60,.74,g)*(1.-smoothstep(.1,1.6,vWq.y))*.5; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.13,.1),ro); rq0=.36+.5*g; }`,nor:' normal=bul(-vViewPosition,normal,hq,.006*fq);',rq:'rq0'},
   tela:{d:'pintura',n:'pintura_n',mapa:` { vec3 w=pow(abs(vNq),vec3(6.)); w/=w.x+w.y+w.z; float g=tri(tS,vLq/1.1,w).r; vec3 f=fract(vLq*42.); float hi=1.-.18*step(.5,fract(f.x+f.y))*step(.5,fract(f.z+f.y)); diffuseColor.rgb*=(.62+.76*g)*hi; hq=g; }`,nor:' normal=bul(-vViewPosition,normal,hq,.05*fq);',rq:'.96'},
   mapa:{mapa:'',rq:'.82'}};
  K.techo=Object.assign({},K.chapa,{mapa:K.chapa.mapa+' diffuseColor.rgb*=1.9;'}); K.maderaV=Object.assign({},K.madera,{v:'.yxz'});
  const clase=m=>{ if(m.userData.k) return m.userData.k; if(m.map) return 'mapa'; const h={}; m.color.getHSL(h); return h.h>.055&&h.h<.135&&h.s>.16&&h.s<.52&&h.l>.2&&h.l<.62?'madera':'pintura'; };
  const YA=new Map();
  function fisico(m){ if(YA.has(m)) return YA.get(m); const k=clase(m), q=K[k]; let M=m; if(q){ M=new THREE.MeshStandardMaterial({color:m.color.clone(),map:q.uv?tx(q.d):k==='suelo'?null:m.map,emissive:k==='techo'?0:m.emissive.clone(),side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,depthWrite:m.depthWrite,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,vertexColors:m.vertexColors,roughness:.8,metalness:q.met||0});
      M.userData=Object.assign({fis:1},m.userData); const R=q.uv&&{value:new THREE.Matrix3()}; if(q.uv){ M.normalMap=tx(q.n); M.normalScale.set(q.ns||1,q.ns||1); R.value.setUvTransform(0,0,q.uv[0],q.uv[1],0,0,0); }
      const u={tD:{value:q.d&&!q.uv?tx(q.d):null},tN:{value:q.d&&!q.uv?tx(q.n):null}};
      M.customProgramCacheKey=()=>'hr-'+k;
      M.onBeforeCompile=s=>{ Object.assign(s.uniforms,U,u); U.tS.value=tx('sucio'); if(R) s.uniforms.uvTransform=R; s.vertexShader=VS(s.vertexShader); let f=s.fragmentShader;
        f=f.replace('#include <common>','#include <common>\n'+COM+(q.d&&!q.uv?'uniform sampler2D tD,tN;\n':''))
         .replace('#include <map_fragment>','float hq=0.,rq0=.8,fq=1.-smoothstep(7.,22.,length(vViewPosition));\n#include <map_fragment>\n'+(q.mapa||'').replace('vLq*VAR',q.v?'vLq.yxz':'vLq'))
         .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp('+(q.rq||'rgq')+',.12,1.);')
         .replace('#include <normal_fragment_maps>',q.uv?THREE.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0;','vec3 mapN; mapN.xy=texture2D(normalMap,vUv).xy*2.-1.; mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));'):(q.nor||''))
         .replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\nirradiance*=hem;\n{ vec3 ng=normalize(cross(dFdx(vWq),dFdy(vWq))); if(dot(ng,dSol)>0.){ IncidentLight sl; sl.direction=normalize((viewMatrix*vec4(dSol,0.)).xyz); sl.color=cSol*sol(vWq,ng); sl.visible=true; if(sl.color.r>.001) RE_Direct(sl,geometry,material,reflectedLight); } irradiance+=vec3(1.,.88,.7)*lamp(vWq,ng)*mix(.7,.2,step(.8,ng.y)); }')
         .replace('#include <aomap_fragment>',`{ float ao=rin(vWq)*amb; vec3 ng=normalize(cross(dFdx(vWq),dFdy(vWq))); float cc=cont(vWq); float lo=abs(ng.y)>.8?1.-smoothstep(.02,.12,vWq.y):0.; float co=mix(1.,1.-.86*cc,lo); ao*=co; if(lo<.5) ao*=mix(.62,1.,smoothstep(0.,.75,vWq.y));
 reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=mix(1.,co,.45); }`)
         .replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment.replace(/reflectVec = inverseTransformDirection\( reflectVec, viewMatrix \);/,`$&
 { vec3 a=(vec3(${X0}.,17.,${Z1}.)-vWq)/reflectVec, b=(vec3(-${X0}.,0.,${Z0}.)-vWq)/reflectVec, c=max(a,b); float d=min(c.x,min(c.y,c.z)); reflectVec=normalize(vWq+reflectVec*max(d,.01)-vec3(${PC.map(v=>v.toFixed(1)).join(',')})); }`));
        s.fragmentShader=f; }; }
    YA.set(m,M); YA.set(M,M); if(M!==m) M.userData.antes=m; return M; }
  const gente=u=>u.sk||u.skP||u.person!==undefined||u.tank;
  const LISTA=new Set();
  function viste(r){ if(!on()) return; (function w(o){ const u=o.userData; if(gente(u)||o.isSkinnedMesh||o.name==='afuera') return; if(o.isMesh&&o.material){ const f=m=>{ const c=m.isMeshLambertMaterial&&!m.userData.c0?fisico(m):m; if(c.userData.fis){ LISTA.add(c); if(ENV) pone(c); } return c; }; o.material=Array.isArray(o.material)?o.material.map(f):f(o.material); } for(const c of o.children) w(c); })(r); }
  // si la placa de video no puede con estos materiales, vuelven los de antes
  function revisa(sc){ const mal=(renderer.info.programs||[]).some(p=>/hr-/.test(p.cacheKey)&&p.diagnostics&&p.diagnostics.runnable===false); if(!mal) return; falla=true; const v=m=>m&&m.userData&&m.userData.antes||m; sc.traverse(o=>{ if(o.material) o.material=Array.isArray(o.material)?o.material.map(v):v(o.material); }); console.warn('hangar: materiales de siempre'); }
  // ---- foto de la nave: reflejo y luz del ambiente ----
  let ENV=null, PM=null; const P={env:.95,hem:.5,sol:.8,cen:.7,hemi:.62,am:.14};
  const pone=c=>{ if(c.envMap!==ENV.texture){ if(!c.envMap) c.needsUpdate=true; c.envMap=ENV.texture; } c.envMapIntensity=P.env; };
  function esconde(sc,f){ const L=[]; sc.traverse(o=>{ if(o.visible&&f(o)){ L.push(o); } }); L.forEach(o=>o.visible=false); return ()=>L.forEach(o=>o.visible=true); }
  function foto(){ const sc=hg.sc, H=sc.getObjectByName('hangar'); if(!H) return; const T=hg.obj&&hg.obj.root, ve=esconde(sc,o=>o===T||gente(o.userData)||o.isSkinnedMesh||o.isPoints||o.isLine||o.isSprite||(o.isMesh&&o.material&&o.material.transparent));
    try{ contacto(sc); solMapa(sc); const L=[]; sc.traverse(o=>{ const m=o.isMesh&&o.material; if(m&&m.userData&&m.userData.luz&&!L.some(q=>q[0]===m)){ L.push([m,m.color.clone()]); m.color.multiplyScalar(m.userData.luz===2?9:4.5); } });
      for(const c of LISTA) c.envMapIntensity=0; U.hem.value=1.25; const p=sc.position.clone(), bg=sc.background, fo=sc.fog, sh=renderer.shadowMap.enabled; sc.background=new THREE.Color(1.6,1.75,1.9); sc.fog=null; sc.position.set(-PC[0],-PC[1],-PC[2]); sc.updateMatrixWorld(true);
      try{ PM=PM||new THREE.PMREMGenerator(renderer); const v=ENV; ENV=PM.fromScene(sc,.01,.1,160); if(v) v.dispose(); }finally{ sc.position.copy(p); sc.background=bg; sc.fog=fo; sc.updateMatrixWorld(true); U.hem.value=P.hem; for(const [m,c] of L) m.color.copy(c); renderer.shadowMap.enabled=sh; } LISTA.forEach(pone); rev=8; }
    catch(e){ console.warn('hangar: reflejo',e); }finally{ ve(); } }
  // profundidad vista desde abajo del piso, borroneada en dos anchos
  let CT=null;
  function contacto(sc){ const w=alta()?2048:1024, h=w/2, o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,stencilBuffer:false}; if(!CT) CT=[0,1].map(()=>new THREE.WebGLRenderTarget(w,h,o));
    const cam=new THREE.OrthographicCamera(-X0-2,X0+2,34,-34,.02,1.5); cam.up.set(0,0,1); cam.position.set(0,-.05,(Z0+Z1)/2); cam.lookAt(0,10,(Z0+Z1)/2); cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); U.mC.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    const md=new THREE.MeshDepthMaterial({depthPacking:THREE.BasicDepthPacking,side:THREE.DoubleSide}), ve=esconde(sc,q=>q.isMesh&&(q.userData.muro||q.material&&q.material.userData&&/suelo|linea/.test(q.material.userData.k||''))||q.geometry&&q.geometry.type==='PlaneGeometry'), bg=sc.background, fo=sc.fog, rt=renderer.getRenderTarget(), sh=renderer.shadowMap.enabled, cc=renderer.getClearColor(new THREE.Color()), ca=renderer.getClearAlpha();
    try{ sc.background=null; sc.fog=null; sc.overrideMaterial=md; renderer.shadowMap.enabled=false; renderer.setClearColor(0,1); renderer.setRenderTarget(CT[0]); renderer.clear(); renderer.render(sc,cam); sc.overrideMaterial=null;
      const bm=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()},p:{value:0}},vertexShader:'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',fragmentShader:'uniform sampler2D t; uniform vec2 d; uniform float p; varying vec2 v; float g(vec2 u){ float a=texture2D(t,u).r; return p>.5?pow(a,5.):a; } void main(){ float s=0.,w=0.; for(int i=-8;i<=8;i++){ float k=exp(-float(i*i)/22.); s+=g(v+d*float(i))*k; w+=k; } gl_FragColor=vec4(vec3(s/w),1.); }',depthTest:false,depthWrite:false}), S=new THREE.Scene(), Q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),bm), C=new THREE.Camera(); Q.frustumCulled=false; S.add(Q);
      let a=0; const paso=(x,y,p)=>{ bm.uniforms.t.value=CT[a].texture; bm.uniforms.d.value.set(x/124,y/68); bm.uniforms.p.value=p; a=1-a; renderer.setRenderTarget(CT[a]); renderer.render(S,C); };
      paso(.055,0,1); paso(0,.055,0); paso(.03,0,0); paso(0,.03,0); U.tC.value=CT[a].texture; bm.dispose(); md.dispose(); }
    finally{ sc.overrideMaterial=null; sc.background=bg; sc.fog=fo; renderer.shadowMap.enabled=sh; renderer.setRenderTarget(rt); renderer.setClearColor(cc,ca); ve(); } }
  // ---- luces ----
  let SC=null, ST=null, SM=null, EL=.235, AZ=.3, muros=[], tS=0;
  function luces(sc){ const D=new THREE.Vector3(Math.sin(AZ),0,Math.cos(AZ)); D.y=EL; D.normalize(); sc.traverse(o=>{ if(o.isHemisphereLight){ o.intensity=P.hemi; o.color.set(0xdfe7ee); o.groundColor.set(0x6b665c); } else if(o.isAmbientLight) o.intensity=P.am; else if(o.isDirectionalLight) o.intensity=o.castShadow?P.cen:.12; if(o.userData.muro) muros.push(o); });
    U.dSol.value.copy(D); U.cSol.value.set(0xffdca8).multiplyScalar(P.sol); SC=new THREE.OrthographicCamera(-66,66,17,-17,20,150); SC.position.set(0,5,-4).addScaledVector(D,80); SC.lookAt(0,5,-4); SC.updateMatrixWorld(true); SC.updateProjectionMatrix(); U.mSol.value.multiplyMatrices(SC.projectionMatrix,SC.matrixWorldInverse);
    // parantes de los ventanales del frente: recortan el sol
    const G=[], bx=(w,h,x,y)=>{ const g=new THREE.BoxGeometry(w,h,.09); g.translate(x,y,Z1); G.push(g); }; for(let i=0;i<10;i++){ const x=-X0+6+i*12; for(let k=0;k<=8;k++) bx(.07,3.3,x-4.8+k*1.2,11.25); for(let k=0;k<=4;k++) bx(9.6,.07,x,9.6+k*.825); } const m=new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(G),new THREE.MeshLambertMaterial({color:0x34393c})); m.castShadow=false; m.userData.muro=1; sc.getObjectByName('hangar').add(m); muros.push(m);
    // haces de luz con polvo
    const c=document.createElement('canvas'); c.width=128; c.height=256; const x=c.getContext('2d'), I=x.createImageData(128,256); for(let j=0;j<256;j++) for(let i=0;i<128;i++){ const u=i/127, v=j/255, pa=.72+.28*Math.cos(u*Math.PI*16), a=Math.pow(Math.sin(u*Math.PI),.5)*pa*Math.pow(1-v,1.15)*Math.min(1,v*14); I.data.set([255,236,200,a*255],(j*128+i)*4); } x.putImageData(I,0,0);
    const t=new THREE.CanvasTexture(c), hm=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.075,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}), P3=[], UV=[], IX=[], e=D.clone().multiplyScalar(-46); let n=0; for(let i=0;i<10;i++) for(const y of [9.9,10.8,11.7,12.6]){ const x0=-X0+6+i*12, A=[[x0-4.8,y,Z1-.05],[x0+4.8,y,Z1-.05]]; for(const [k,p] of A.entries()){ P3.push(p[0],p[1],p[2],p[0]+e.x,p[1]+e.y,p[2]+e.z); UV.push(k,1,k,0); } IX.push(n,n+1,n+2,n+2,n+1,n+3); n+=4; }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2)); g.setIndex(IX); const h=new THREE.Mesh(g,hm); h.renderOrder=6; h.name='haces'; sc.add(h);
    sc.fog=window.HANGAR_AFUERA&&HANGAR_AFUERA.R?new THREE.Fog(HANGAR_AFUERA.HOR,55,1150):new THREE.Fog(0xaeb6b8,34,300); }
  // sombra del sol: profundidad vista desde el sol, sin vidrios ni piezas invisibles
  function solMapa(sc){ const w=alta()?4096:2048, h=w/4; if(!ST||ST.width!==w){ if(ST) ST.dispose(); ST=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat,stencilBuffer:false}); U.tSol.value=ST.texture; U.pSol.value.set(1/w,1/h); }
    SM=SM||new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide,skinning:true}); const ve=esconde(sc,o=>o.isPoints||o.isLine||o.isSprite||(o.isMesh&&o.material&&(o.material.visible===false||o.material.transparent||o.material.userData&&o.material.userData.luz)));
    const bg=sc.background, fo=sc.fog, rt=renderer.getRenderTarget(), sh=renderer.shadowMap.enabled, cc=renderer.getClearColor(new THREE.Color()), ca=renderer.getClearAlpha(), ov=sc.overrideMaterial;
    try{ sc.background=null; sc.fog=null; sc.overrideMaterial=SM; renderer.shadowMap.enabled=false; renderer.setClearColor(0xffffff,1); renderer.setRenderTarget(ST); renderer.clear(); renderer.render(sc,SC); }finally{ sc.overrideMaterial=ov; sc.background=bg; sc.fog=fo; renderer.shadowMap.enabled=sh; renderer.setRenderTarget(rt); renderer.setClearColor(cc,ca); ve(); } }
  // ---- cajones de tablas ----
  let CG=null;
  function cajones(H,L,i){ if(!CG){ const b=(w,h,d,x,y,z)=>{ const g=new THREE.BoxGeometry(w,h,d); g.translate(x,y,z); return g; }, A=[b(.95,.95,.95,0,0,0)], V=[]; for(const y of [-.45,.45]) for(const s of [-1,1]){ A.push(b(1,.1,.03,0,y,s*.488)); A.push(b(.02,.1,.94,s*.488,y,0)); } for(const x of [-1,1]) for(const s of [-1,1]) V.push(b(.085,.8,.03,x*.457,0,s*.488),b(.02,.8,.085,x*.488,0,s*.43)); for(const s of [-1,1]) V.push(b(.07,.8,.026,0,0,s*.486)); const M=THREE.BufferGeometryUtils.mergeBufferGeometries; CG=[M(A),M(V)]; }
    const c=[0xa98658,0x97754c,0x59623f,0x4d5637][i], o=new THREE.Object3D(); [['madera',1],['maderaV',.86]].forEach(([k,f],j)=>{ const m=new THREE.InstancedMesh(CG[j],new THREE.MeshLambertMaterial({color:new THREE.Color(c).multiplyScalar(f),userData:{k}}),L.length); L.forEach((p,n)=>{ o.position.set(p[0],p[1],p[2]); o.rotation.set(0,p[3],0); o.scale.set(...p[4]); o.updateMatrix(); m.setMatrixAt(n,o.matrix); }); m.castShadow=m.receiveShadow=true; H.add(m); });
    // estarcido en los costados largos
    const t=document.createElement('canvas'); t.width=256; t.height=128; const x=t.getContext('2d'), T=[['TW-43','FRÁGIL'],['N° 7','REPUESTOS'],['MUNICIÓN','75 MM'],['TW-17','CAL. 12,7']][i]; x.fillStyle=i<2?'rgba(25,22,18,.8)':'rgba(214,196,110,.8)'; x.textAlign='center'; x.font='bold 46px "Courier New",monospace'; x.fillText(T[0],128,58); x.font='bold 30px "Courier New",monospace'; x.fillText(T[1],128,100); x.globalCompositeOperation='destination-out'; for(let k=0;k<700;k++){ x.fillStyle=`rgba(0,0,0,${Math.random()*.8})`; x.fillRect(Math.random()*256,Math.random()*128,1+Math.random()*3,1+Math.random()*2); }
    const g=new THREE.PlaneGeometry(.62,.42), d=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(t),transparent:true,depthWrite:false}),L.length*2); L.forEach((p,n)=>{ for(const s of [0,1]){ o.position.set(p[0]+Math.sin(p[3]+s*Math.PI)*p[4][2]*.507,p[1]+.02,p[2]+Math.cos(p[3]+s*Math.PI)*p[4][2]*.507); o.rotation.set(0,p[3]+s*Math.PI,0); o.scale.set(p[4][0],p[4][1],1); o.updateMatrix(); d.setMatrixAt(n*2+s,o.matrix); } }); d.receiveShadow=true; H.add(d); }
  // ---- cada cuadro ----
  let rev=0, sc0=null, rt0=null, ob0=null, n=0, hecha=false;
  function tick(){ const sc=hg&&hg.sc; if(!sc||!on()) return false; carga(); if(pend&&sc!==sc0) return false; if(sc!==sc0){ sc0=sc; hecha=false; muros=[]; if(!ENV){ PM=PM||new THREE.PMREMGenerator(renderer); const e=new THREE.Scene(); e.background=new THREE.Color(.3,.32,.34); ENV=PM.fromScene(e); } luces(sc); viste(sc); sucia=true; } const HV=window.HANGAR_VIDA&&HANGAR_VIDA.V, V=HV&&HV.listo?HV.root:null; if(V&&V!==rt0){ rt0=V; viste(V); if(hecha) try{ contacto(sc); }catch(e){} }   // la gente y los tanques no salen en la foto: solo se rehace la sombra de contacto
    if(rev&&!--rev) revisa(sc);
    if(sucia&&!pend&&++n>3){ sucia=false; n=0; viste(sc); foto(); hecha=true; tS=99; } return !!ENV; }
  window.HANGAR_REAL={on,gente,tx,tick:()=>tick(),lista:()=>hecha,viste,cajones,foto,P,U,solMapa,LISTA,ENV:()=>ENV};
  addEventListener('load',()=>{ if(on()) setTimeout(carga,1200); const _r=hgRender; hgRender=function(dt){ let s=false; try{ s=tick(); }catch(e){ if(!HANGAR_REAL.err){ HANGAR_REAL.err=e; console.warn('hangar-real',e); } }
      const T=hg&&hg.obj&&hg.obj.root; tS+=dt||0; if(s&&T&&(T!==ob0||tS>(document.body.className.match(/saliendo|llega/)?.12:.5))){ ob0=T; tS=0; try{ solMapa(hg.sc); }catch(e){} } return _r.apply(this,arguments); }; });
})();
