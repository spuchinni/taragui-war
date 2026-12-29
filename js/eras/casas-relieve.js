/* ---------- Casas, árboles y cercos con materiales reales (30/12/2026, paso 4 del plan de gráficos con Sebastián) ----------
   Va después de vegetacion.js y barrio.js. En Alta y Ultra (WebGL2, no celular) agrega a los materiales que ya están una foto con relieve: revoque gastado
   (con manchas, chorreaduras y pedazos caídos que muestran el ladrillo), ladrillo, piedra, teja, corteza y tablas. En Media y Baja no cambia nada.
   No usa otro tipo de material: a la luz del Lambert (por vértice) se la multiplica por lo que cambia el relieve respecto del sol (cRel), así cuesta poco.
   Capas en img/casas/capas*.webp, hechas con herramientas/casas/fotos.py: 0 revoque, 1 ladrillo, 2 teja, 3 corteza, 4 tablas, 5 piedra.
   Las medidas van en metros reales de cada caja (se saca la escala de la instancia), así una teja mide lo mismo en todas las casas.
   three.js no le pasa cameraPosition al Lambert: va aparte (cCam).
   Consola: CASAS.on=false; CASAS.pone() = como antes. */
(()=>{
  const WG2=!!renderer.capabilities.isWebGL2, N=512, CAPAS=6, U={cG:{value:null},cN:{value:null},cSol:{value:new THREE.Vector3(0,1,0)},cCam:{value:camera.position}};
  const CA=window.CASAS={on:true,U,listo:false,usa:()=>CA.on&&CA.listo&&WG2&&!(typeof MOVIL!=='undefined'&&MOVIL)&&(gfx==='alta'||gfx==='ultra')};
  let pidio=false, MATS=[];
  function carga(){ if(pidio||!WG2) return; pidio=true;
    const una=n=>new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>{ try{ const c=document.createElement('canvas'); c.width=N; c.height=N*CAPAS; const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(i,0,0);
        const t=new THREE.DataTexture2DArray(new Uint8Array(x.getImageData(0,0,N,N*CAPAS).data.buffer),N,N,CAPAS); t.format=THREE.RGBAFormat; t.type=THREE.UnsignedByteType; t.wrapS=t.wrapT=THREE.RepeatWrapping;
        t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=Math.min(8,ANISO); t.needsUpdate=true; ok(t); }catch(e){ no(e); } };
      i.onerror=no; i.src='img/casas/'+n+'.webp'+(window.GAME_V?'?v='+GAME_V:''); });
    Promise.all([una('capas'),una('capas_n')]).then(([a,b])=>{ U.cG.value=a; U.cN.value=b; CA.listo=true; pone(); }).catch(e=>console.warn('casas',e)); }

  // ---- en el vértice: metros sobre la cara (vCm), dirección horizontal de la cara (vCt), normal (vCn), punto (vCw) y sorteo por casa (vCr) ----
  const VP='varying vec2 vCm; varying vec3 vCt,vCn,vCw; varying vec3 vCr;\n';
  const VC=k=>`#include <begin_vertex>
 { mat4 cM=modelMatrix; vec3 cS=vec3(1.);
#ifdef USE_INSTANCING
   cM=modelMatrix*instanceMatrix; cS=max(vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)),1e-4);
#endif
   vec3 lp=position*cS, ln=normalize(normal/cS), t=abs(ln.y)>.95?vec3(1.,0.,0.):normalize(vec3(ln.z,0.,-ln.x));
   ${k==='tronco'?'vCm=vec2(uv.x*2.,position.y*cS.y);':'vCm=vec2(dot(lp,t),dot(lp,cross(ln,t)));'}
   vCt=normalize(mat3(cM)*(t/cS)); vCn=normalize(mat3(cM)*(ln/cS)); vCw=(cM*vec4(position,1.)).xyz;
   vCr=vec3(fract(sin(dot(floor(cM[3].xz*4.),vec2(12.9898,78.233)))*437.58),(position.y+.5)*cS.y,cS.y); }`;
  const FPAR='uniform float cEst; varying vec3 vPar;\n', VPAR='attribute vec3 cPar; varying vec3 vPar;\n';
  const FP=VP+`uniform highp sampler2DArray cG,cN; uniform sampler2D cD; uniform vec3 cSol,cCam; float cRel=1., cAo=1.;
void cCapa(vec2 p,vec2 gx,vec2 gy,float c,float e,out vec3 col,out vec3 n){ col=textureGrad(cG,vec3(p/e,c),gx/e,gy/e).rgb; n=textureGrad(cN,vec3(p/e,c),gx/e,gy/e).rgb; n.xy=n.xy*2.-1.; }
// lo que cambia la luz del sol al inclinar la superficie
void cLuz(vec3 n,float f,float ao){ vec3 N0=normalize(vCn), T=normalize(vCt), B=cross(N0,T), N1=normalize(N0+(T*n.x+B*n.y)*f); float a=dot(N0,cSol), b=dot(N1,cSol); cRel=mix(1.,clamp(max(b,0.)/max(a,.22),.25,1.7),smoothstep(-.05,.12,a)); cAo=mix(1.,.62+.55*n.z,ao)*(1.+.22*(N1.y-N0.y)); }
`;
  const INI=`float cDi=distance(vCw,cCam), cF=1.-smoothstep(90.,170.,cDi), cV=1.-smoothstep(20.,80.,cDi); vec2 cP=vec2(vCm.x,-vCm.y), cX=dFdx(cP), cY=dFdy(cP); vec3 cc,nn;`;
  // pared: revoque, ladrillo o piedra según el estilo del mapa y el sorteo de cada casa. Ventanas, puertas y rejas (oscuras) quedan afuera por su brillo
  const PARED=`diffuseColor*=texelColor;
 ${INI} if(cF>0.&&vTop<.5){ float lum=dot(texelColor.rgb,vec3(.333)), mk=smoothstep(.42,.62,lum)*cF; float s=vCr.x; bool lad=(uStyle>1.5&&uStyle<2.5)||(st>3.5&&vVar<.28), pie=uStyle<.5&&s>.66;
   vec4 v1=texture2D(cD,(vCm+s*37.)*.021), v2=texture2D(cD,(vCm.yx+s*11.)*.09); float ma=v1.r, mb=v2.r;
   if(lad){ cCapa(cP,cX,cY,1.,1.35,cc,nn); texelColor.rgb=mix(texelColor.rgb,vec3(.80,.70,.62),mk*.8); diffuseColor.rgb=mix(diffuseColor.rgb,texelColor.rgb*diffuse,mk); }
   else if(pie){ cCapa(cP,cX,cY,5.,1.9,cc,nn); cc=mix(cc,vec3(dot(cc,vec3(.333))),.3); }
   else { cCapa(cP,cX,cY,0.,2.4,cc,nn); nn.xy*=1.15; vec3 c2,n2; float ro=ma*.72+mb*.28+(1.-smoothstep(.2,1.8,vCr.y))*.09+(s-.5)*.1, hu=smoothstep(.80,.815,ro);   // revoque caído: se ve el ladrillo
     if(hu>0.){ cCapa(cP,cX,cY,1.,1.35,c2,n2); cc=mix(cc,c2,hu); nn=mix(nn,n2,hu); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.32,.24)/max(vColor,vec3(.2)),hu*mk); } nn.y+=(smoothstep(.782,.80,ro)-hu)*.7; }
   float su=1.-.34*(1.-smoothstep(1.,2.6+mb*1.6,vCr.y))*(.5+mb), ch=smoothstep(.62,.8,texture2D(cD,vec2(vCm.x*.23+s*7.,vCm.y*.012)).r)*(.5+.5*smoothstep(0.,3.,vCr.y-vCr.z+3.));                    // tierra abajo y chorreaduras desde el techo
   diffuseColor.rgb*=mix(vec3(1.),cc*2.*mix(vec3(1.),vec3(.93,.9,.84),1.-su)*su*(1.-.13*ch)*(.86+.28*ma),mk); cLuz(nn,mix(.35,.95,cV)*mk,mk*.7); }`;
  const cuerpo=(capa,e,f,extra='')=>`#include <map_fragment>
 ${INI} if(cF>0.){ cCapa(cP,cX,cY,${capa}.,${e},cc,nn); float ma=texture2D(cD,vCw.xz*.023+vCw.y*.03).r, mb=texture2D(cD,vCm*.11).r; ${extra} diffuseColor.rgb*=mix(vec3(1.),cc*2.*(.78+.4*ma),cF); cLuz(nn,mix(.35,1.,cV)*cF*${f},cF*.8); }`;
  const FC={ techo:cuerpo(2,'2.0','.9',`if(abs(vCn.y)>.97||abs(vCn.y)<.12){ cCapa(cP,cX,cY,0.,2.4,cc,nn); nn.xy*=1.5; } cc*=mix(vec3(1.),vec3(.78,.86,.66),smoothstep(.62,.8,mb*.6+ma*.4));`),   // verdín en las tejas; losas y triángulos, revoque
    // techo a dos aguas: las dos aguas con teja y el triángulo del frente con el color y el material de su pared (cPar = color de la pared, el mismo dato)
    hastial:cuerpo(2,'2.0','.9',`cc*=mix(vec3(1.),vec3(.78,.86,.66),smoothstep(.62,.8,mb*.6+ma*.4)); if(abs(vCn.y)<.12){ float s=vCr.x; bool la=cEst>1.5&&cEst<2.5, pi=cEst<.5&&s>.66; diffuseColor.rgb=la?vec3(.98,.84,.74)*vPar:vPar*1.36;
      if(la) cCapa(cP,cX,cY,1.,1.35,cc,nn); else if(pi){ cCapa(cP,cX,cY,5.,1.9,cc,nn); cc=mix(cc,vec3(dot(cc,vec3(.333))),.3); } else { cCapa(cP,cX,cY,0.,2.4,cc,nn); nn.xy*=1.15; } }`).replace('map_fragment','color_fragment'),
    tronco:cuerpo(3,'1.0','1.25',`cc*=vec3(1.12,1.22,1.3);`), cerco:cuerpo(4,'1.6','1.'), cimiento:cuerpo(5,'1.9','1.'),
    // copa: más oscura adentro y abajo, manojos de hojas claros y oscuros
    copa:`#include <map_fragment>
 ${INI} if(cF>0.){ float q=texture2D(cD,vCw.xz*.16+vCw.y*.21).r, r=texture2D(cD,vCw.zx*.047+vCw.y*.06).r; diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.5,.54,.5),vec3(1.22,1.16,.98),clamp(vCn.y*.42+.5+(q-.6)*1.5,0.,1.))*(.72+.45*r),cF);
   float bo=abs(dot(normalize(vCn),normalize(cCam-vCw))); if(cDi<120.&&bo<.42&&texture2D(cD,vCw.xz*.34+vCw.y*.27).r>.38+bo*.9) discard; }` };
  FC.hoja=FC.copa.replace(/\n   float bo=[^\n]*discard;/,'');   // las tarjetas de hojas ya vienen caladas
  function viste(m,k){ if(!m||m.userData.casa||!m.isMeshLambertMaterial) return; m.userData.casa=k; const o=m.onBeforeCompile, ok=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?m.customProgramCacheKey:()=>o?o.toString():'';
    m.onBeforeCompile=function(sh){ if(o) o.apply(this,arguments); Object.assign(sh.uniforms,U); sh.uniforms.cD={value:sueloTex()}; if(!m.userData.casaOn) return;   // los valores van siempre: three.js guarda los dos programas pero un solo juego de valores
     
      if(k==='hastial') sh.uniforms.cEst={value:typeof facadeStyle==='function'?facadeStyle():0};
      const has=k==='hastial'; sh.vertexShader=VP+(has?VPAR:'')+sh.vertexShader.replace('#include <begin_vertex>',has?VC(k)+' vPar=cPar;':VC(k)); let f=sh.fragmentShader;
      f=k==='pared'?f.replace('diffuseColor*=texelColor;',PARED):f.replace(k==='hastial'?'#include <color_fragment>':'#include <map_fragment>',FC[k]);
      sh.fragmentShader=FP+(has?FPAR:'')+f.replace('reflectedLight.directDiffuse *= BRDF','reflectedLight.directDiffuse*=cRel; reflectedLight.indirectDiffuse*=cAo; reflectedLight.directDiffuse *= BRDF'); };
    m.customProgramCacheKey=()=>ok.call(m)+'|casa'+k+(m.userData.casaOn?1:0); m.extensions=Object.assign(m.extensions||{},{derivatives:true}); MATS.push(m); }
  const has=(g,w)=>{ if(g&&w&&g.geometry&&w.instanceColor&&!g.geometry.attributes.cPar){ g.geometry=g.geometry.clone(); g.geometry.setAttribute('cPar',w.instanceColor); } };
  function junta(){ MATS=[]; const v=(o,k)=>{ if(o&&o.material) viste(o.material,k); }, ya=m=>m&&m.userData.casa&&MATS.indexOf(m)<0&&MATS.push(m);
    const S=new Set(); for(const b of (typeof buildings!=='undefined'&&buildings)||[]) if(b.S) S.add(b.S);
    if(S.size) for(const s of S){ v(s.w,'pared'); v(s.r,'techo'); has(s.g,s.w); v(s.g,'hastial'); } else { v(wallsIM,'pared'); v(roofsIM,'techo'); has(gablesIM,wallsIM); v(gablesIM,'hastial'); }
    for(const k in treeSets){ const t=treeSets[k]; v(t[0],'tronco'); v(t[1],window.FOLLAJE?'hoja':'copa'); if(t[2]){ v(t[2],'hoja'); ya(t[2].material); } } if(propIM) v(propIM.fence,'cerco'); for(const m of (window.CIMIENTOS||{ims:[]}).ims) v(m,'cimiento'); }
  function pone(){ const u=CA.usa(); for(const m of MATS) if(!!m.userData.casaOn!==u){ m.userData.casaOn=u; m.needsUpdate=true; } }
  CA.pone=pone; CA.mats=()=>MATS;
  const alta=()=>gfx==='alta'||gfx==='ultra';
  const _bw=buildWorld; buildWorld=function(){ const r=_bw.apply(this,arguments); try{ if(alta()) carga(); junta(); pone(); }catch(e){ console.warn('casas',e); } return r; };
  const _ag=applyGfx; applyGfx=function(){ const r=_ag.apply(this,arguments); if(alta()) carga(); pone(); return r; };
  const _uf=updateFx; updateFx=function(){ if(CA.listo) U.cSol.value.copy(sun.position).sub(sun.target.position).normalize(); return _uf.apply(this,arguments); };
})();
