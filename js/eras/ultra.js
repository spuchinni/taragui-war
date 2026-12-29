/* ---------- Calidad Ultra: sombras de contacto (29/12/2026, elegido con Sebastián para acercarse a War Thunder) ----------
   Va después de particulas.js, que ya copia la profundidad de la pantalla (HUMO_MEDIA): con esa copia, por cada píxel se mira cuánto lo tapa lo que tiene
   alrededor (oclusión ambiental) y se oscurecen rincones, bajos del tanque, ruedas y el encuentro de las cosas con el piso. No vuelve a dibujar la escena.
   1) a media resolución: normal sacada de la profundidad y ULTRA.n muestras en espiral, más juntas cerca del centro (contacto) y hasta ULTRA.R metros;
   2) se pega multiplicando, promediando 4×4 vecinos de profundidad parecida (sin grano y sin manchar los bordes). Se apaga con la distancia y la niebla.
   En batalla la llama particulas.js antes del humo (el humo y el fuego no se oscurecen); en el garaje se engancha acá.
   Consola: ULTRA.on=false la apaga, ULTRA.ver=true muestra solo la sombra, ULTRA.K = fuerza. */
(()=>{
  const HR=window.HUMO_MEDIA; if(!HR) return;
  GFX.ultra.sh=Math.min(4096,renderer.capabilities.maxTextureSize);
  const UL=window.ULTRA={on:true,ver:false,n:16,R:2.4,K:2.3,far:260,puede:()=>HR.ok&&!(typeof MOVIL!=='undefined'&&MOVIL)};
  const V='varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', geo=new THREE.PlaneGeometry(2,2), qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const mk=(U,f,o)=>{ const m=new THREE.ShaderMaterial(Object.assign({uniforms:U,vertexShader:V,fragmentShader:f,depthTest:false,depthWrite:false,blending:THREE.NoBlending},o)), s=new THREE.Scene(), q=new THREE.Mesh(geo,m); q.frustumCulled=false; s.add(q); return {U,m,s}; };
  const U={tDepth:{value:null},px:{value:new THREE.Vector2()},pj:{value:new THREE.Vector2()},cNear:{value:.3},cFar:{value:1000},R:{value:2},far:{value:260}};
  const LZ='float LZ(float d){ return cNear*cFar/(cFar-d*(cFar-cNear)); }\n';
  const A=mk(U,`uniform sampler2D tDepth; uniform vec2 px,pj; uniform float cNear,cFar,R,far; varying vec2 u;
${LZ} vec3 P(vec2 q){ q=(floor(q/px)+.5)*px; float z=LZ(texture2D(tDepth,q).x); return vec3((q*2.-1.)/pj*z,-z); }
vec2 pk(float z){ float l=clamp(log2(1.+z)/13.,0.,1.)*255.; return vec2(floor(l)/255.,fract(l)); }
// siempre el centro de un píxel: a media resolución u cae justo entre dos y el redondeo dejaba una raya
void main(){ vec2 u=(floor(gl_FragCoord.xy)*2.+.5)*px; float d0=texture2D(tDepth,u).x, z=LZ(d0); gl_FragColor=vec4(1.,pk(z),1.); if(d0>=.99999||z>far) return;
 vec3 p=P(u), a=P(u+vec2(px.x,0.))-p, b=p-P(u-vec2(px.x,0.)), c=P(u+vec2(0.,px.y))-p, d=p-P(u-vec2(0.,px.y));
 vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
 float r=R*pj.y*.5/z, rm=min(r,.16); if(rm<px.y*1.5) return; float RR=R*rm/r;                              // de muy cerca el radio se achica: nunca más de un sexto de pantalla
 vec2 g=floor(gl_FragCoord.xy); float ph=mod(g.x*5.+g.y*3.+floor(g.y*.5)*2.,16.)/16., oc=0., w=0.; vec2 as=vec2(pj.y/pj.x,1.); as.x=pj.x/pj.y;
 for(int i=0;i<N;i++){ float k=(float(i)+fract(ph*7.+.31))/float(N), q=max(pow(k,1.6)*rm,px.y*1.5), an=(float(i)+ph)*2.39996+ph*6.2832; vec2 s=u+vec2(cos(an)*as.x,sin(an))*q;
  if(s.x<0.||s.y<0.||s.x>1.||s.y>1.) continue; vec3 v=P(s)-p; float l=length(v), f=1.-smoothstep(RR*.35,RR*1.15,l), e=1.3-.6*k; oc+=e*f*max(0.,dot(v,n)-.004*z-.012)/(l+.001); w+=e; }
 gl_FragColor.r=clamp(1.-oc/max(w,1.),0.,1.); }`,{defines:{N:16}});
  const C=mk({t:{value:null},tDepth:U.tDepth,lo:{value:new THREE.Vector2()},cNear:U.cNear,cFar:U.cFar,K:{value:1},far:U.far,fo:{value:new THREE.Vector2(1e5,2e5)},ver:{value:0}},`uniform sampler2D t,tDepth; uniform vec2 lo,fo; uniform float cNear,cFar,K,far,ver; varying vec2 u;
${LZ} void main(){ float d0=texture2D(tDepth,u).x, z=LZ(d0); if(d0>=.99999||z>far){ if(ver<.5) discard; gl_FragColor=vec4(1.); return; }
 vec2 i=floor(u*lo-1.5), fr=u*lo-1.5-i; float s=0., w=0.; for(int y=0;y<4;y++) for(int x=0;x<4;x++){ vec4 c=texture2D(t,(i+vec2(float(x),float(y))+.5)/lo); float q=exp2((floor(c.g*255.+.5)+c.b)/255.*13.)-1., e=(q-z)/(.05+z*.012);
  vec2 b=vec2(x==0?1.-fr.x:x==3?fr.x:1.,y==0?1.-fr.y:y==3?fr.y:1.); float k=b.x*b.y/(1.+e*e*4.)+1e-5; s+=c.r*k; w+=k; }
 float ao=pow(clamp(s/w,0.,1.),K*1.9); ao=mix(ao,1.,max(smoothstep(far*.55,far,z),smoothstep(fo.x,fo.y,z)));
 vec3 c=mix(vec3(.10,.095,.11),vec3(1.),ao); gl_FragColor=vec4(ver>.5?vec3(ao):c,1.); }`,{transparent:true});
  Object.assign(C.m,{blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.ZeroFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});
  let rt=null; const S=new THREE.Vector2(), usa=()=>UL.on&&!!Q().ultra&&UL.puede();
  UL.activo=()=>usa()&&!thermalOn(); HR.ao=UL;
  // rr = render sin envolver; dep = profundidad copiada (w × h)
  UL.pinta=(rr,cam,dep,w,h,sc)=>{ const a=Math.max(2,w>>1), b=Math.max(2,h>>1); if(!rt||rt.width!==a||rt.height!==b){ if(rt) rt.dispose(); rt=new THREE.WebGLRenderTarget(a,b,{depthBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}); rt.texture.generateMipmaps=false; }
    if(A.m.defines.N!==UL.n){ A.m.defines.N=UL.n; A.m.needsUpdate=true; } const e=cam.projectionMatrix.elements, F=sc&&sc.fog;
    U.tDepth.value=dep; U.px.value.set(1/w,1/h); U.pj.value.set(e[0],e[5]); U.cNear.value=cam.near; U.cFar.value=cam.far; U.R.value=UL.R; U.far.value=UL.far;
    C.U.t.value=rt.texture; C.U.lo.value.set(a,b); C.U.K.value=UL.K; C.U.ver.value=UL.ver?1:0; C.m.blending=UL.ver?THREE.NoBlending:THREE.CustomBlending; if(F&&F.far) C.U.fo.value.set(F.near*.6,F.far*.8); else C.U.fo.value.set(1e5,2e5);
    renderer.autoClear=false; renderer.shadowMap.autoUpdate=false; renderer.setRenderTarget(rt); rr.call(renderer,A.s,qc); renderer.setRenderTarget(null); rr.call(renderer,C.s,qc); };
  // garaje: otra escena, sin humo; misma cuenta
  const _rr=renderer.render; renderer.render=function(sc,c){ const r=_rr.apply(this,arguments); if(renderer.getRenderTarget()!==null||!c||!c.isPerspectiveCamera||typeof hg==='undefined'||!hg||sc!==hg.sc||!usa()) return r;
    const au=renderer.autoClear, su=renderer.shadowMap.autoUpdate, ia=renderer.info.autoReset; try{ renderer.info.autoReset=false; const D=HR.copia(); if(D) UL.pinta(_rr,c,D,HR.w,HR.h,sc); }catch(e){ UL.on=false; console.warn('ultra',e&&e.stack||e); }
    finally{ renderer.setRenderTarget(null); renderer.autoClear=au; renderer.shadowMap.autoUpdate=su; renderer.info.autoReset=ia; } return r; };
})();
