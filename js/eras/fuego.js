/* ---------- Fogonazos, trazadores y ametralladoras (28/12/2026, pedido de Sebastián) ----------
   "El fogonazo cuando disparan los tanques no se aprecia muy bien, al igual que el proyectil cuando sale del cañón, y los disparos de las ametralladoras también es muy pobre."
   Todo lo alargado que brilla (llamaradas, trazadores, estelas) va en UNA malla instanciada de tiras que miran a la cámara (una llamada de dibujo):
     haz({a,b,w,c,op,k,s}) : a → b, ancho w en metros, color c, k = 0 trazo (cabeza en b, cola en a) · 1 llamarada (nace en a) · 2 estela de humo.
   · bocaFX(t,mp,dir): fogonazo del cañón según el calibre y el freno de boca (`m.mb` / `m.brake`: chorros a los costados), bola de gases, humo que sigue al
     tiro, destello que ilumina (la luz `flash` de siempre). Lo llama fireGun (09-combate.js).
   · Proyectil: cada tiro en vuelo lleva su trazador encendido (color por familia) y una estela fina que se disipa. Nunca mide menos de unos píxeles.
   · Ametralladoras: fogonazo en la boca en cada tiro y balas que VIAJAN (700 m/s; antes, una línea entera de 1 píxel que duraba 0,06 s). `tracer` se reemplaza
     con la misma firma: lo usan también la infantería, los aviones y las antiaéreas.
   Va después de chispas.js. Solo efectos: no cambia daño, puntería ni reglas. */
(()=>{
  const N=1400, H=[], g=new THREE.InstancedBufferGeometry(), V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0, 1,0,0, 1,1,0, -1,1,0],3)); g.setIndex([0,1,2,0,2,3]);
  const mk=n=>new THREE.InstancedBufferAttribute(new Float32Array(N*n),n).setUsage(THREE.DynamicDrawUsage), A={iA:mk(3),iB:mk(3),iC:mk(4),iK:mk(3)}; for(const k in A) g.setAttribute(k,A[k]); g.instanceCount=0;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uF:{value:.5},uH:{value:720}},
    vertexShader:`attribute vec3 iA; attribute vec3 iB; attribute vec4 iC; attribute vec3 iK; uniform float uF; uniform float uH; varying vec2 vQ; varying vec4 vC; varying vec2 vK;
      void main(){ vec3 a=(modelViewMatrix*vec4(iA,1.)).xyz, b=(modelViewMatrix*vec4(iB,1.)).xyz; float nz=-.35;              // lo que queda detrás de la cámara se recorta
        vQ=position.xy; vC=iC; vK=iK.yz; if(a.z>nz&&b.z>nz){ gl_Position=vec4(2.,2.,2.,1.); return; }
        if(a.z>nz) a=mix(b,a,(nz-b.z)/(a.z-b.z)); else if(b.z>nz) b=mix(a,b,(nz-a.z)/(b.z-a.z));
        vec3 p=position.y<.5?a:b; float d=max(.05,-p.z), px=2.*d*uF/uH, w=iK.x*.5, mn=(iK.y<.5?1.5:.8)*px; if(w<mn){ vC.a*=max(.5,w/mn); w=mn; }
        if(iK.y<1.5) w=min(w,d*uF*.5); vC.a*=smoothstep(.4,iK.y>1.5?6.:1.6,d);
        vec2 t=b.xy/max(.05,-b.z)-a.xy/max(.05,-a.z); float l=length(t); t=l>1e-5?t/l:vec2(0.,1.);
        p.xy+=vec2(-t.y,t.x)*position.x*w+t*w*(position.y*2.-1.); gl_Position=projectionMatrix*vec4(p,1.); }`,
    fragmentShader:`varying vec2 vQ; varying vec4 vC; varying vec2 vK;
      #include <common>
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y); }
      void main(){ float x=abs(vQ.x), v=vQ.y, i, k, tapa; vec3 c=vC.rgb;
        if(vK.x<.5){ float e=max(0.,1.-x*x); i=e*e*smoothstep(0.,.75,v)*(1.-smoothstep(.93,1.,v)*.7); k=pow(e,5.)*smoothstep(.45,.95,v); c=mix(c,vec3(1.,.98,.9),k); i=min(1.,i*1.25); tapa=.55; }   // trazo: cabeza blanca y cola de color
        else if(vK.x<1.5){ float z=n(vec2(vQ.x*2.4+vK.y,v*3.5-vK.y*3.))*.6+n(vec2(vQ.x*6.,v*8.+vK.y*7.))*.4;                                                                                 // llamarada
          float an=(.16+1.05*sqrt(clamp(v,0.,1.))*(1.-pow(v,2.2)))*(.72+.5*z); float r=1.-x/max(.02,an); i=smoothstep(0.,.45,r)*(1.-smoothstep(.72,1.,v+z*.2)); k=clamp(r*1.35-v*.75+.2,0.,1.);
          c=mix(c*vec3(1.,.55,.32),c,smoothstep(0.,.45,k)); c=mix(c,vec3(1.,.96,.82),smoothstep(.5,1.05,k)); tapa=.6; }
        else { i=(1.-x*x)*(.75+.25*n(vec2(vQ.x*2.,v*9.+vK.y)))*smoothstep(0.,.12,v)*(1.-smoothstep(.88,1.,v)*.4); tapa=1.; }                                                              // estela
        i*=vC.a; if(i<.004) discard; vec4 q=linearToOutputTexel(vec4(c,1.)); gl_FragColor=vec4(q.rgb*i,i*tapa); }`});
  const mesh=new THREE.Mesh(g,m); mesh.frustumCulled=false; mesh.renderOrder=4; mesh.visible=false; mesh.userData.fxBatch=1; (window.ENSAYO=window.ENSAYO||[]).push(()=>{ if(mesh.parent!==scene) scene.add(mesh); return [mesh]; });
  const _c=new THREE.Color(), attach=()=>{ if(mesh.parent!==scene) scene.add(mesh); };
  // o: {a,b,w,c,op,k,life | v (m/s) y len: bala que viaja de a hasta b}
  function haz(o){ attach(); if(H.length>=N) H.shift(); _c.set(o.c); o.r=_c.r; o.g=_c.g; o.bl=_c.b; o.max=o.life; o.s=Math.random()*9; if(o.v){ o.D=o.a.distanceTo(o.b); o.d=V3().subVectors(o.b,o.a).normalize(); o.x=o.x0||0; o.life=o.max=1; } H.push(o); return o; }
  const FREE=[];                                                                                 // trazos de este cuadro (proyectiles en vuelo)
  function upd(dt){ for(let i=H.length-1;i>=0;i--){ const o=H[i]; if(o.v){ o.x+=o.v*dt; if(o.x-o.len>=o.D||!(o.D>0)){ H.splice(i,1); } } else { o.life-=dt; if(o.life<=0) H.splice(i,1); else if(o.gw) o.w+=o.gw*dt; } }
    const a=A.iA.array, b=A.iB.array, c=A.iC.array, k=A.iK.array; let n=0;
    const put=(ax,ay,az,bx,by,bz,o,op)=>{ if(n>=N) return; const j=n*3; a[j]=ax; a[j+1]=ay; a[j+2]=az; b[j]=bx; b[j+1]=by; b[j+2]=bz; c[n*4]=o.r; c[n*4+1]=o.g; c[n*4+2]=o.bl; c[n*4+3]=op; k[j]=o.w; k[j+1]=o.k||0; k[j+2]=o.s; n++; };
    for(const o of H){ if(o.v){ const x1=Math.min(o.D,o.x), x0=Math.max(0,o.x-o.len); if(x1<=x0) continue; put(o.a.x+o.d.x*x0,o.a.y+o.d.y*x0,o.a.z+o.d.z*x0,o.a.x+o.d.x*x1,o.a.y+o.d.y*x1,o.a.z+o.d.z*x1,o,o.op); }
      else { const u=o.life/o.max, e=o.k===1?1.06-.06*u:1; put(o.a.x,o.a.y,o.a.z,o.a.x+(o.b.x-o.a.x)*e,o.a.y+(o.b.y-o.a.y)*e,o.a.z+(o.b.z-o.a.z)*e,o,o.op*(o.k===1?Math.min(1,u*1.7):u)); } }
    for(const o of FREE) put(o.a.x,o.a.y,o.a.z,o.b.x,o.b.y,o.b.z,o,o.op); FREE.length=0;
    g.instanceCount=n; mesh.visible=n>0; if(n){ for(const q in A){ A[q].needsUpdate=true; A[q].updateRange.offset=0; A[q].updateRange.count=n*A[q].itemSize; }
      m.uniforms.uF.value=Math.tan(camera.fov*Math.PI/360)/(camera.zoom||1); m.uniforms.uH.value=innerHeight||720; } }
  { const _uf=updateFx; updateFx=function(dt){ _uf.apply(this,arguments); try{ upd(dt); }catch(e){ console.warn('fuego',e); } }; }
  if(typeof clearBattle==='function'){ const _cb=clearBattle; clearBattle=function(){ H.length=0; FREE.length=0; mesh.visible=false; return _cb.apply(this,arguments); }; }

  // ---- balas que viajan ----
  tracer=function(a,b,color,o){ haz({a:a.clone(),b:b.clone(),w:(o&&o.w)||.11,c:color,op:(o&&o.op)||1,k:0,v:700,len:(o&&o.len)||15,x0:rand(2,9)}); };

  // ---- boca de una ametralladora: estrella corta, resplandor y un hilo de humo ----
  const lejos=p=>camera.position.distanceTo(p), _d=V3(), _u=V3(), _r=V3();
  function boquita(p,d,k,mio){ const D=lejos(p); if(D>900) return; const far=1+clamp((D-40)/160,0,3), L=rand(.6,1.1)*k*far;
    haz({a:p.clone(),b:p.clone().addScaledVector(d,L),w:L*.55,c:0xffa648,op:1,k:1,life:.06});
    puff(p.clone().addScaledVector(d,.14*k),0xffb45a,rand(.6,1)*k*far,.065,0,mio?.6:.9,true);
    if(D<90&&Math.random()<.35) puff(p.clone().addScaledVector(d,.5),0xb9b4a8,.35*k,.5,.5,.22); }
  window.mgFX=function(t,o,end,d){ const cal=mgCal(t), k=cal>=12?1.7:1, c=t.team===0?0xffc04a:0xff6a3c, n=t.mgN++;
    boquita(o,d,k,t.isPlayer);
    if(n%3===0) tracer(o,end,c,{w:cal>=12?.2:.14,len:cal>=12?24:18}); else if(lejos(o)<260||t.isPlayer) tracer(o,end,0xe8dcc0,{w:.05,op:.5,len:10}); };   // 1 de cada 3 trazadora; las otras, apenas un hilo
  { const _is=infShoot; infShoot=function(P,o,aim){ const r=_is.apply(this,arguments); try{ _d.subVectors(aim,o).normalize(); boquita(o.clone().addScaledVector(_d,.45),_d,.75); }catch(e){} return r; }; }

  // ---- fogonazo del cañón ----
  const frenoDe=T=>{ const M=T.m||{}; return M.mb!=null?M.mb>0:!!(M.brake||T.brake); };
  window.bocaFX=function(t,mp,dir){ const T=t.T, cal=T.cal||75, k=clamp(cal/75,.38,1.75), D=lejos(mp), far=t.isPlayer?0:clamp((D-60)/100,0,5), F=1+far*.42, W0=T.era<=3, d=dir.clone().normalize();
    if(D>2200) return;
    _u.set(0,1,0); _r.crossVectors(d,_u).normalize(); if(!(_r.lengthSq()>.1)) _r.set(1,0,0); _u.crossVectors(_r,d);
    if(T.auto){ const L=rand(1.1,1.7)*k*1.5*F; haz({a:mp.clone(),b:mp.clone().addScaledVector(d,L),w:L*.5,c:0xffa040,op:1,k:1,life:.06}); puff(mp.clone().addScaledVector(d,.3),0xffc060,1.3*k*1.6*F,.07,0,.9,true);
      if(D<250) puff(mp.clone().addScaledVector(d,1),0xb0aa9a,rand(.6,1),.8,.7,.3); return; }
    const L=3.6*k*F, br=frenoDe(T), op=t.isPlayer?.92:1;
    haz({a:mp.clone().addScaledVector(d,-.05),b:mp.clone().addScaledVector(d,L*(br?.8:1.15)),w:L*(br?.42:.5),c:0xffa040,op,k:1,life:.15});                 // llamarada al frente
    for(let i=0;i<3;i++){ const a=rand(0,6.28), q=d.clone().addScaledVector(_r,Math.cos(a)*.55).addScaledVector(_u,Math.sin(a)*.55).normalize(); haz({a:mp.clone(),b:mp.clone().addScaledVector(q,L*rand(.4,.65)),w:L*.24,c:0xff8a30,op:op*.85,k:1,life:rand(.08,.13)}); }
    if(br) for(const s of [-1,1]) for(const b of [.25,-.3]) haz({a:mp.clone().addScaledVector(d,-.12),b:mp.clone().addScaledVector(_r,s*L*.62).addScaledVector(d,L*b*.6),w:L*.27,c:0xff9a3a,op,k:1,life:.13});       // freno de boca: chorros a los costados
    puff(mp.clone().addScaledVector(d,.35*k),0xfff0c8,2.2*k*F,.07,0,.95,true); puff(mp.clone().addScaledVector(d,L*.4),0xff9a40,2.7*k*F,.17+far*.03,0,.75,true); puff(mp.clone().addScaledVector(d,L*.75),0xff6a20,2.1*k*F,.26+far*.03,0,.4,true);   // gases que se apagan
    if(D<160) debris(mp.clone().addScaledVector(d,.6*k),Math.round(4+4*k),sparkMat,6*k);
    const n=D<350?5:3, sm=1+far*.45; for(let i=0;i<n;i++) puff(mp.clone().addScaledVector(d,.6+i*.95*k),i<2?0x8d877c:0xb9b4a8,rand(1.1,1.9)*k*sm,rand(.9,1.7)*(1+far*.3),.55,.5-.04*i);
    if(br) for(const s of [-1,1]) for(let i=1;i<3;i++) puff(mp.clone().addScaledVector(_r,s*i*1.05*k),0xa9a396,rand(1,1.6)*k*sm,rand(.7,1.3),.5,.42);
    if(D<400){ flash.position.copy(mp).addScaledVector(d,1.4*k); flash.intensity=Math.max(flash.intensity,(t.isPlayer?1.3:1.8)*Math.min(1.3,k)); } };

  // ---- proyectil en vuelo: trazador encendido y estela ----
  const COL={ke:0xff7a3a,heat:0xffa030,hesh:0xffc85a,he:0xffc85a}, _k=new THREE.Color(), _v=V3();
  { const _us=updateShells; updateShells=function(dt){ const r=_us.apply(this,arguments); try{ if(shells.length) attach();
      for(const s of shells){ const T=s.owner&&s.owner.T, cal=(T&&T.cal)||75, au=T&&T.auto, sp=s.v.length(); if(!(sp>1)) continue; _v.copy(s.v).multiplyScalar(1/sp); const w=au?.13:clamp(.12+cal*.0016,.17,.36), len=Math.min(s.travel,au?12:clamp(sp*.05,9,34));
        if(len<.3) continue; _k.set(COL[s.A.kind]||COL.ke); s._sd=s._sd||Math.random()*9; const o={a:s.p.clone().addScaledVector(_v,-len),b:s.p.clone(),w,r:_k.r,g:_k.g,bl:_k.b,k:0,s:s._sd,op:1}; FREE.push(o);
        if(!au){ FREE.push({...o,a:s.p.clone().addScaledVector(_v,-Math.min(len,2.2)),w:w*2.6,op:.5});                                                                          // resplandor de la cabeza
          const e=s._e||(s._e=s.p.clone().addScaledVector(_v,-s.travel)); if(e.distanceTo(s.p)>7&&H.length<N*.7){ haz({a:e.clone(),b:s.p.clone(),w:.16+cal*.001,gw:.55,c:0xd8d3c6,op:.2,k:2,life:s.rocket?1.6:.65}); e.copy(s.p); } } } }catch(e){ console.warn('fuego: trazador',e); } return r; }; }
  window.FUEGO={H,mesh,haz};
})();
