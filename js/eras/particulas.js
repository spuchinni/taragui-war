/* ---------- Partículas en lote (pedido de Sebastián: "cuando hay humo, artillería y bombardeo se ralentiza"; sin bajar la calidad) ----------
   Antes cada nube de humo (`puff`) era un Sprite con su propio material: con humo + artillería + bombardeo se juntaban ~600 objetos
   transparentes, cada uno con su llamada de dibujo y su material nuevo (y la basura al tirarlos). Lo mismo las esquirlas (`debris`, una
   malla por cubito) y las trazadoras (`tracer`, una línea con geometría y material nuevos por tiro).
   Acá se dibujan todas juntas, con el mismo aspecto (misma textura, color, opacidad que se apaga, crecimiento y subida):
   - humo y fogonazos: 2 mallas instanciadas que miran a la cámara (normal y aditiva), ordenadas de atrás para adelante, con niebla;
     además se desvanecen cuando la cámara queda adentro de la nube (lo que más carga la placa: una nube pegada a la cámara pinta la
     pantalla entera varias veces, y de todos modos tapaba todo);
   - esquirlas: una malla instanciada por material;
   - trazadoras: un solo conjunto de segmentos con su transparencia.
   Las funciones `puff`, `debris` y `tracer` se reemplazan con la misma firma: no cambia nada para el que las llama. */
(()=>{
  const MAXP=2400, NRM=0, ADD=1;
  // ---- humo y fogonazos ----
  const VS=`attribute vec3 iPos; attribute float iSize; attribute vec3 iCol; attribute float iOp;
    varying vec2 vUv; varying vec3 vCol; varying float vOp;
    #include <fog_pars_vertex>
    void main(){ vUv=uv; vCol=iCol; vOp=iOp;
      vec4 mvPosition=modelViewMatrix*vec4(iPos,1.0); mvPosition.xy+=position.xy*iSize;
      float d=-mvPosition.z; vOp*=clamp((d-.4)/(iSize*.55+.6),0.,1.);          // adentro de la nube: se desvanece (menos sobrepintado)
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`;
  const FS=`uniform sampler2D map; varying vec2 vUv; varying vec3 vCol; varying float vOp;
    #include <common>
    #include <fog_pars_fragment>
    void main(){ vec4 t=texture2D(map,vUv); gl_FragColor=vec4(vCol,t.a*vOp); if(gl_FragColor.a<.004) discard;
      gl_FragColor=linearToOutputTexel(gl_FragColor);
      #include <fog_fragment>
    }`;
  function mkLayer(add){ const base=new THREE.PlaneGeometry(1,1), g=new THREE.InstancedBufferGeometry();
    g.setIndex(base.index); g.setAttribute('position',base.attributes.position); g.setAttribute('uv',base.attributes.uv);
    const A={pos:new THREE.InstancedBufferAttribute(new Float32Array(MAXP*3),3),size:new THREE.InstancedBufferAttribute(new Float32Array(MAXP),1),
      col:new THREE.InstancedBufferAttribute(new Float32Array(MAXP*3),3),op:new THREE.InstancedBufferAttribute(new Float32Array(MAXP),1),
      dat:new THREE.InstancedBufferAttribute(new Float32Array(MAXP*4),4)};   // dat = azar, calor, edad (0-1), dureza: solo lo usan las nubes con volumen (nubes.js)
    for(const k in A) A[k].setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iPos',A.pos); g.setAttribute('iSize',A.size); g.setAttribute('iCol',A.col); g.setAttribute('iOp',A.op); g.setAttribute('iDat',A.dat); g.instanceCount=0;
    const m=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:smokeTex}}]),vertexShader:VS,fragmentShader:FS,
      transparent:true,depthWrite:false,fog:true,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
    m.uniforms.map.value=smokeTex;
    const mesh=new THREE.Mesh(g,m); mesh.frustumCulled=false; mesh.renderOrder=add?3:2; mesh.userData.fxBatch=1;
    return {mesh,g,A,list:[]}; }
  const L=[mkLayer(false),mkLayer(true)];
  const _c=new THREE.Color();
  function attach(){ for(const l of L) if(l.mesh.parent!==scene) scene.add(l.mesh); if(DB.root.parent!==scene) scene.add(DB.root); if(TR.mesh.parent!==scene) scene.add(TR.mesh); }
  puff=function(p,color,size,life,vy=1.5,op=.7,additive=false){ attach(); const l=L[additive?ADD:NRM];
    if(l.list.length>=MAXP){ let k=0,mn=1e9; for(let i=0;i<l.list.length;i++){ const r=l.list[i].life/l.list[i].max; if(r<mn){ mn=r; k=i; } } l.list.splice(k,1); }   // lleno: sale la que estaba por apagarse
    _c.set(color); const q={x:p.x,y:p.y,z:p.z,s:size,grow:size*.9,life,max:life,vy,op,r:_c.r,g:_c.g,b:_c.b,d:0,rn:Math.random(),h:0,du:.25,fi:0}; l.list.push(q); return q; };   // devuelve la nube: nubes.js le agrega velocidad (vx, vz, fr = freno), peso (pe), calor (h, hk) y dureza (du)
  const _cp=new THREE.Vector3();
  function updParts(dt){ _cp.copy(camera.position);
    for(let li=0;li<2;li++){ const l=L[li], P=l.list;
      for(let i=P.length-1;i>=0;i--){ const q=P[i]; q.life-=dt; if(q.life<=0){ P[i]=P[P.length-1]; P.pop(); continue; }
        if(q.fi){ const e=Math.exp(-q.fr*dt), u=Math.min(q.fr*dt,1); q.vx*=e; q.vz*=e; q.vy+=(q.up-q.vy)*u-q.pe*dt; q.grow+=(q.g1-q.grow)*Math.min(1,q.gk*dt); q.x+=q.vx*dt; q.z+=q.vz*dt; if(q.y<q.sy){ q.y=q.sy; if(q.vy<0) q.vy=0; } }
        q.y+=q.vy*dt; q.s+=q.grow*dt; if(li===NRM){ const dx=q.x-_cp.x, dy=q.y-_cp.y, dz=q.z-_cp.z; q.d=dx*dx+dy*dy+dz*dz; } }
      if(li===NRM&&P.length>1) P.sort((a,b)=>b.d-a.d);                             // de atrás para adelante, como hacía three con los sprites
      const A=l.A, n=P.length;
      for(let i=0;i<n;i++){ const q=P[i]; A.pos.array[i*3]=q.x; A.pos.array[i*3+1]=q.y; A.pos.array[i*3+2]=q.z; A.size.array[i]=q.s;
        A.col.array[i*3]=q.r; A.col.array[i*3+1]=q.g; A.col.array[i*3+2]=q.b; const u=q.life/q.max; A.op.array[i]=q.op*(q.fi?Math.min(1,u*1.6)*Math.min(1,(1-u)*q.max*14+.25):u); const D=A.dat.array, k=i*4; D[k]=q.rn; D[k+1]=q.h?q.h*Math.exp(-(q.max-q.life)*q.hk):0; D[k+2]=1-u; D[k+3]=q.du; }
      l.g.instanceCount=n; if(n){ for(const k in A){ A[k].needsUpdate=true; A[k].updateRange.offset=0; A[k].updateRange.count=n*A[k].itemSize; } }
      l.mesh.visible=n>0; } }
  // ---- esquirlas: una malla instanciada por material ----
  const DMAX=500, DB={root:new THREE.Group(),by:new Map()}; const _m4=new THREE.Matrix4(), _q=new THREE.Quaternion(), _s=new THREE.Vector3(), _p=new THREE.Vector3();
  function dPool(mat){ let P=DB.by.get(mat); if(P) return P; const im=new THREE.InstancedMesh(sGeo,mat,DMAX); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.count=0; im.frustumCulled=false;
    DB.root.add(im); P={im,list:[]}; DB.by.set(mat,P); return P; }
  debris=function(p,n,mat,spd,scale=1){ attach(); const P=dPool(mat);
    for(let i=0;i<n;i++){ if(P.list.length>=DMAX) P.list.shift();
      P.list.push({x:p.x,y:p.y,z:p.z,vx:rand(-1,1)*spd,vy:rand(.5,2)*spd,vz:rand(-1,1)*spd,life:rand(.3,.8),s:scale*rand(.4,1.25),e:rand(.45,1),a:rand(0,6.28),w:rand(-14,14),ax:new THREE.Vector3(rand(-1,1),rand(-1,1),rand(-1,1)).normalize()}); } };
  function updDebris(dt){ const fT=Math.tan(camera.fov*Math.PI/360)/(camera.zoom||1); for(const P of DB.by.values()){ const Lr=P.list;
      for(let i=Lr.length-1;i>=0;i--){ const d=Lr[i]; d.life-=dt; if(d.life<=0){ Lr[i]=Lr[Lr.length-1]; Lr.pop(); continue; } d.vy-=12*dt; d.x+=d.vx*dt; d.y+=d.vy*dt; d.z+=d.vz*dt; }
      for(let i=0;i<Lr.length;i++){ const d=Lr[i], D=Math.hypot(d.x-_cp.x,d.y-_cp.y,d.z-_cp.z), s=D<1.6?0:Math.min(d.s,D*fT*.3); _q.setFromAxisAngle(d.ax,d.a+=d.w*dt); _m4.compose(_p.set(d.x,d.y,d.z),_q,_s.set(s,s*d.e,s*(1.5-d.e*.5)));   /* giran, y nunca pasan del 2 % de la pantalla: en la mira, uno pegado a la cámara tapaba todo */
        P.im.setMatrixAt(i,_m4); }
      P.im.count=Lr.length; if(Lr.length) P.im.instanceMatrix.needsUpdate=true; } }
  // ---- trazadoras: segmentos en un solo búfer ----
  const TMAX=600, TR={list:[]};
  { const g=new THREE.BufferGeometry(), pos=new Float32Array(TMAX*6), col=new Float32Array(TMAX*8);
    g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color',new THREE.BufferAttribute(col,4).setUsage(THREE.DynamicDrawUsage)); g.setDrawRange(0,0);
    const m=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog]),fog:true,transparent:true,depthWrite:false,
      vertexShader:`attribute vec4 color; varying vec4 vC;
        #include <fog_pars_vertex>
        void main(){ vC=color; vec4 mvPosition=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
        }`,
      fragmentShader:`varying vec4 vC;
        #include <common>
        #include <fog_pars_fragment>
        void main(){ gl_FragColor=linearToOutputTexel(vC);
        #include <fog_fragment>
        }`});
    TR.mesh=new THREE.LineSegments(g,m); TR.mesh.frustumCulled=false; TR.g=g; }
  tracer=function(a,b,color){ attach(); if(TR.list.length>=TMAX) TR.list.shift(); _c.set(color); TR.list.push({a:a.clone(),b:b.clone(),r:_c.r,g:_c.g,bl:_c.b,life:.06,max:.06}); };
  function updTracers(dt){ const Lr=TR.list; for(let i=Lr.length-1;i>=0;i--){ Lr[i].life-=dt; if(Lr[i].life<=0) Lr.splice(i,1); }
    const P=TR.g.attributes.position.array, C=TR.g.attributes.color.array;
    for(let i=0;i<Lr.length;i++){ const t=Lr[i], o=i*6, c=i*8, al=Math.max(0,t.life/t.max)*.85;
      P[o]=t.a.x; P[o+1]=t.a.y; P[o+2]=t.a.z; P[o+3]=t.b.x; P[o+4]=t.b.y; P[o+5]=t.b.z;
      C[c]=C[c+4]=t.r; C[c+1]=C[c+5]=t.g; C[c+2]=C[c+6]=t.bl; C[c+3]=C[c+7]=al; }
    TR.g.setDrawRange(0,Lr.length*2); if(Lr.length){ TR.g.attributes.position.needsUpdate=true; TR.g.attributes.color.needsUpdate=true; } TR.mesh.visible=Lr.length>0; }
  // ---- cada cuadro, junto con los demás efectos ----
  // Además: un cráter por cuadro (craterTick, 03-mapas.js) y, al empezar cada batalla, se compilan de una los materiales de los
  // efectos (antes el primer humo o la primera explosión compilaban su sombreador en plena pelea: tirón de una fracción de segundo).
  let warm=null;
  function prewarm(){ if(state!=='play'||warm===builtKey) return; warm=builtKey; attach();
    const vis=[]; for(const l of L){ vis.push(l.mesh.visible); l.mesh.visible=true; } const tv=TR.mesh.visible; TR.mesh.visible=true;
    try{ renderer.compile(scene,camera); }catch(e){} L.forEach((l,i)=>l.mesh.visible=vis[i]); TR.mesh.visible=tv; }
  const _uf=updateFx; updateFx=function(dt){ _uf.apply(this,arguments); try{ updParts(dt); updDebris(dt); updTracers(dt); if(typeof craterTick==='function') craterTick(); prewarm(); }catch(e){ console.warn('partículas',e); } };
  // al salir de la batalla no queda nada colgado
  if(typeof clearBattle==='function'){ const _cb=clearBattle; clearBattle=function(){ warm=null; if(typeof craterQ!=='undefined') craterQ.length=0; for(const l of L) l.list.length=0; for(const P of DB.by.values()) P.list.length=0; TR.list.length=0; return _cb.apply(this,arguments); }; }
  // ---- humo a baja resolución (como War Thunder) ----
  // Con humo + bombas + artillería la placa pintaba de 10 a 22 pantallas enteras de humo por cuadro. Cuando lo que hay que pintar pasa de HR.min pantallas,
  // el humo y los fogonazos se dibujan aparte a la mitad de ancho y alto (un tercio desde HR.alto) y se pegan encima. Para que no se vean a través de casas y tanques hace falta la
  // profundidad de la escena: se COPIA de la pantalla ya dibujada (blitFramebuffer). Hasta el 27/12/2026 se dibujaba toda la escena otra vez, que duplicaba
  // el trabajo del procesador (24 → 50 ms) justo en lo peor de la batalla y armaba programas nuevos: ahora ese paso no existe. Al pegar, cada píxel toma el humo del
  // vecino con su misma profundidad (los bordes de tanques y casas quedan nítidos). El humo se funde suave donde toca el suelo o una pared.
  // Si la placa no permite copiar la profundidad, queda como siempre (HR.ok=false).
  const HR={on:true,ok:!!renderer.capabilities.isWebGL2,min:1.6,alto:7,cov:0,act:false,div:2,w:0,h:0,fmt:0,listo:false};
  HR.capas=L; HR.barre=f=>{ for(const l of L) l.list=l.list.filter(q=>!f(q)); };   // saca el humo que cumple f (hongo-volumen.js)
  const gl=renderer.getContext();
  const FS2=`uniform sampler2D map; uniform sampler2D tDepth; uniform vec2 uRes; uniform float cNear; uniform float cFar; uniform float uAdd;
    varying vec2 vUv; varying vec3 vCol; varying float vOp; varying float vZ;
    #include <common>
    #include <packing>
    #include <fog_pars_fragment>
    void main(){ vec4 t=texture2D(map,vUv); float a=t.a*vOp; if(a<.004) discard;
      float sd=texture2D(tDepth,gl_FragCoord.xy/uRes).x, sz=-perspectiveDepthToViewZ(sd,cNear,cFar), pz=-vZ;
      a*=clamp((sz-pz)/1.5,0.,1.);                                              // detrás de algo: no se ve; cerca: se funde
      if(a<.004) discard; gl_FragColor=vec4(vCol,1.);
      #include <fog_fragment>
      gl_FragColor=linearToOutputTexel(gl_FragColor); gl_FragColor.rgb*=a; gl_FragColor.a=a*(1.-uAdd);   // premultiplicado; los fogonazos suman luz sin tapar
    }`;
  const VS2=VS.replace('varying float vOp;','varying float vOp; varying float vZ;').replace('gl_Position=projectionMatrix*mvPosition;','gl_Position=projectionMatrix*mvPosition; vZ=mvPosition.z;');
  const PRE={blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,transparent:true,depthWrite:false,depthTest:false};
  const hrScene=new THREE.Scene(), hrM=L.map((l,i)=>{ const m=new THREE.ShaderMaterial(Object.assign({uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},tDepth:{value:null},uRes:{value:new THREE.Vector2()},cNear:{value:.1},cFar:{value:1000},uAdd:{value:i}}]),
      vertexShader:VS2,fragmentShader:FS2,fog:true},PRE)); m.uniforms.map.value=smokeTex; const q=new THREE.Mesh(l.g,m); q.frustumCulled=false; q.renderOrder=i; hrScene.add(q); return q; });
  HR.chicas=hrM;
  const qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1), qScene=new THREE.Scene();
  const qMat=new THREE.ShaderMaterial(Object.assign({uniforms:{t:{value:null},tDepth:{value:null},lo:{value:new THREE.Vector2()},cNear:{value:.1},cFar:{value:1000}},vertexShader:'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader:`uniform sampler2D t; uniform sampler2D tDepth; uniform vec2 lo; uniform float cNear; uniform float cFar; varying vec2 u;
      float Z(vec2 p){ float d=texture2D(tDepth,p).x; return cNear*cFar/(cFar-d*(cFar-cNear)); }
      void main(){ vec2 g=u*lo-.5, i=floor(g), f=g-i; float z=Z(u); vec4 c=vec4(0.); float w=0., m=1e9;
        for(int k=0;k<4;k++){ vec2 o=vec2(mod(float(k),2.),floor(float(k)*.5)), q=(i+o+.5)/lo; vec2 b=mix(1.-f,f,o);
          float dz=Z(q)-z, e=abs(dz)/(.4+z*.04); m=min(m,dz); float W=(b.x*b.y+.002)/(1.+e*e*40.); c+=texture2D(t,q)*W; w+=W; }
        gl_FragColor=c/w*(1.-step(1.5,m)*step(z,14.)); }`},PRE));
  { const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),qMat); q.frustumCulled=false; qScene.add(q); }
  let rtC={}, rtD=null; const _ds=new THREE.Vector2(), _cc=new THREE.Color();
  function hrTargets(){ renderer.getDrawingBufferSize(_ds); const w=_ds.x, h=_ds.y; if(rtD&&HR.w===w&&HR.h===h) return;
    if(rtD) rtD.dispose(); for(const k in rtC) rtC[k].dispose(); rtC={}; HR.w=w; HR.h=h;
    for(const d of [2,3]){ rtC[d]=new THREE.WebGLRenderTarget(Math.max(2,Math.ceil(w/d)),Math.max(2,Math.ceil(h/d)),{depthBuffer:false,minFilter:THREE.LinearFilter}); rtC[d].texture.encoding=renderer.outputEncoding; }   // el humo sale ya convertido (como en pantalla)
    hrDepth(w,h,HR.fmt); }
  // la copia exige el mismo formato que la pantalla: 0 = 24 bits + plantilla (lo normal), 1 = 24 bits
  function hrDepth(w,h,f){ rtD=new THREE.WebGLRenderTarget(w,h,{depthBuffer:true,stencilBuffer:!f}); const t=rtD.depthTexture=new THREE.DepthTexture(w,h); t.format=f?THREE.DepthFormat:THREE.DepthStencilFormat; t.type=f?THREE.UnsignedIntType:THREE.UnsignedInt248Type; }
  function blit(){ renderer.setRenderTarget(rtD); const fb=renderer.properties.get(rtD).__webglFramebuffer; renderer.setRenderTarget(null);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb); gl.blitFramebuffer(0,0,HR.w,HR.h,0,0,HR.w,HR.h,gl.DEPTH_BUFFER_BIT,gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER,null); }
  function hrTest(){ HR.listo=true; hrTargets(); for(const f of [0,1]){ if(f){ rtD.dispose(); hrDepth(HR.w,HR.h,f); } while(gl.getError()); blit(); if(!gl.getError()){ HR.fmt=f; return; } } HR.ok=false; }
  // pantallas enteras que hay que pintar (lo que le cuesta a la placa: no importa la transparencia, sí lo que queda fuera de cámara)
  const _vp=new THREE.Matrix4(), EST={play:1,paused:1,spectate:1,end:1};
  function coverage(cam){ if(L[0].list.length+L[1].list.length<12) return 0; const E=_vp.copy(cam.matrixWorld).invert().elements, ky=cam.projectionMatrix.elements[5], kx=cam.projectionMatrix.elements[0]; let c=0;
    for(const l of L) for(const q of l.list){ const d=-(E[2]*q.x+E[6]*q.y+E[10]*q.z+E[14]); if(d<.4) continue; const x=(E[0]*q.x+E[4]*q.y+E[8]*q.z+E[12])*kx/d, y=(E[1]*q.x+E[5]*q.y+E[9]*q.z+E[13])*ky/d, rx=q.s*.5*kx/d, ry=q.s*.5*ky/d;
      const w=Math.min(1,x+rx)-Math.max(-1,x-rx), h=Math.min(1,y+ry)-Math.max(-1,y-ry); if(w>0&&h>0) c+=w*h*.25; } return c; }
  const _rr=renderer.render; renderer.render=function(sc,cam){
    const vo=HR.vol&&HR.vol.activo(), ao=HR.ao&&HR.ao.activo();   // ao = sombras de contacto (ultra.js)
      // el hongo nuclear (hongo-volumen.js) también se dibuja chico y se pega acá
    if(!HR.on||!HR.ok||sc!==scene||renderer.getRenderTarget()!==null||!cam||!cam.isPerspectiveCamera||!(EST[state]||HR.forz)||!(HR.forz||L[0].mesh.visible||L[1].mesh.visible||vo||ao||!HR.listo)) return _rr.apply(this,arguments);
    const nu=HR.nubes&&HR.nubes()&&(L[0].list.length+L[1].list.length>0), cv=HR.cov=coverage(cam), ini=!HR.listo||!!HR.forz;   HR.act=cv>(HR.act?HR.min*.7:HR.min); HR.div=cv>(HR.div===3?HR.alto*.7:HR.alto)?3:2;   // forz = ensayo antes de jugar (precompilar.js). nu = nubes con volumen (nubes.js): se funden con el suelo, necesitan la profundidad
    if(!HR.act&&!ini&&!vo&&!ao&&!nu) return _rr.apply(this,arguments);                                          // (la primera vez se hace igual: arma los programas sin tirón)
    const vis=L.map(l=>l.mesh.visible), au=renderer.autoClear, su=renderer.shadowMap.autoUpdate, ia=renderer.info.autoReset, ca=renderer.getClearAlpha(); renderer.getClearColor(_cc);
    try{ L.forEach(l=>l.mesh.visible=false); _rr.call(this,sc,cam); L.forEach((l,i)=>l.mesh.visible=vis[i]);      // 1) la escena sin humo
      if(!HR.listo) hrTest(); else hrTargets(); if(!HR.ok) return _rr.call(this,sc,cam);
      renderer.info.autoReset=false; blit();                                                                 // 2) copia de la profundidad
      if(ao) HR.ao.pinta(_rr,cam,rtD.depthTexture,HR.w,HR.h,sc);
      if(vo){ renderer.shadowMap.autoUpdate=false; renderer.autoClear=false; const R=HR.vol.dibuja(_rr,cam,rtD.depthTexture,HR.w,HR.h); renderer.setRenderTarget(null); const u=qMat.uniforms; u.t.value=R.texture; u.tDepth.value=rtD.depthTexture; u.lo.value.set(R.width,R.height); u.cNear.value=cam.near; u.cFar.value=cam.far; _rr.call(this,qScene,qCam); }
      // con poco humo y sin necesidad de achicarlo se dibuja entero, directo a la pantalla
      if(!HR.act&&!ini){ if(vis[0]||vis[1]){ hrScene.fog=sc.fog; hrM.forEach((m,i)=>{ m.visible=vis[i]; const U=m.material.uniforms; U.tDepth.value=rtD.depthTexture; U.uRes.value.set(HR.w,HR.h); U.cNear.value=cam.near; U.cFar.value=cam.far; }); renderer.shadowMap.autoUpdate=false; renderer.setRenderTarget(null); renderer.autoClear=false; _rr.call(this,hrScene,cam); } return; }
      if(HR.forz&&HR.div===2){ HR.div=3; try{ renderer.setRenderTarget(rtC[3]); renderer.setClearColor(0x000000,0); renderer.clear(); }finally{ HR.div=2; } }   // el ensayo deja lista también la imagen de un tercio
      const T=rtC[HR.div]; hrScene.fog=sc.fog; hrM.forEach((m,i)=>{ m.visible=vis[i]||ini; const U=m.material.uniforms; U.tDepth.value=rtD.depthTexture; U.uRes.value.set(T.width,T.height); U.cNear.value=cam.near; U.cFar.value=cam.far; });
      renderer.shadowMap.autoUpdate=false; renderer.setRenderTarget(T); renderer.setClearColor(0x000000,0); renderer.clear(); renderer.autoClear=false; _rr.call(this,hrScene,cam);   // 3) humo y fogonazos, chicos
      renderer.setRenderTarget(null); const u=qMat.uniforms; u.t.value=T.texture; u.tDepth.value=rtD.depthTexture; u.lo.value.set(T.width,T.height); u.cNear.value=cam.near; u.cFar.value=cam.far; _rr.call(this,qScene,qCam); }   // 4) se pegan encima (algo finito y cercano que no entró en la imagen chica, como la antena propia: sin humo delante)
    catch(e){ console.warn('humo a baja resolución',e&&e.stack||e); HR.ok=false; }
    finally{ L.forEach((l,i)=>l.mesh.visible=vis[i]); renderer.setRenderTarget(null); renderer.setClearColor(_cc,ca); renderer.autoClear=au; renderer.shadowMap.autoUpdate=su; renderer.info.autoReset=ia; } };
  HR.copia=()=>{ if(!HR.ok) return null; if(!HR.listo) hrTest(); else hrTargets(); if(!HR.ok) return null; blit(); return rtD.depthTexture; };   // profundidad de lo que hay en pantalla
  window.HUMO_MEDIA=HR; (window.ENSAYO=window.ENSAYO||[]).push(()=>{ attach(); return [L[0].mesh,L[1].mesh,TR.mesh]; });
  window.fxStats=()=>({humo:L[0].list.length,fogonazos:L[1].list.length,esquirlas:[...DB.by.values()].reduce((a,P)=>a+P.list.length,0),trazadoras:TR.list.length});
})();
