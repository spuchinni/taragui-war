/* ---------- Orugas y ruedas que se ven girar, sombra nítida de cerca y reflejo del cielo (26/12/2026) ----------
   Pedido de Sebastián con un video de un T-90 en 3D: "ese realismo en nuestros tanques" y "que se note bien el giro de las orugas y ruedas".
   1) Oruga: los eslabones de la textura medían 60 cm y eran negro sobre negro en 64×16 px. Ahora 15 cm (16 por vuelta de textura, 2,38 m),
      con óxido, barro seco y metal pulido por el roce. De cerca, además, eslabones de verdad: una InstancedMesh por oruga que recorre el
      mismo perfil de trackLoop con el mismo desplazamiento de la textura. Las manchas cambian cada 3–6 eslabones a propósito: a más de
      ~16 km/h un dibujo parejo de 15 cm a 60 cuadros parece ir para atrás (efecto rueda de carreta); las manchas largas no.
   2) Ruedas: fusion.js les pone `aWh` (posición en la rueda, borde = 1) y `wheelDirt` pinta barro disparejo que gira con ellas.
   3) Sombra en dos mapas (solo calidad Alta): el de siempre (±90 m, se actualiza cuadro por medio) y uno de cerca (±24 m) alrededor del jugador. La segunda
      luz es negra: solo aporta su mapa. Los shaders usan el de cerca adentro y se funden con el otro en el borde.
   4) Reflejo: un cielo chico por clima y mapa pasado por PMREM, solo el brillo (sin luz ambiente extra) y solo en los tanques.
   Comparar en la consola: ORUGAS_LUZ.links / .near / .env = false. */
const ORUGAS_LUZ={links:true,near:true,env:true,dist:60,cada:2};

// ---- 1) textura de los eslabones ----
(()=>{ const c=linkCanvas, N=16, P=64; c.width=N*P; c.height=128; const x=c.getContext('2d'), R=mulberry0(1945);
  x.fillStyle='#14110e'; x.fillRect(0,0,c.width,128);
  for(let i=0;i<N;i++){ const X=i*P, g=x.createLinearGradient(X,0,X+P,0);
    g.addColorStop(0,'#3a322a'); g.addColorStop(.35,'#5a4c3e'); g.addColorStop(.8,'#43382e'); g.addColorStop(1,'#241f1a');
    x.fillStyle=g; x.fillRect(X+4,3,P-12,122);
    x.fillStyle='#8b8175'; x.fillRect(X+25,8,9,112); x.fillStyle='#1b1713'; x.fillRect(X+34,8,6,112);   // garra pulida y su sombra
    x.fillStyle='#15120f'; for(const y of [16,104]) x.fillRect(X+P-10,y,12,10); }                         // pernos
  const blot=(col,n,a,w)=>{ for(let i=0;i<n;i++){ const X=R()*c.width, Y=R()*128, rx=w*(.5+R()), ry=10+R()*34; x.globalAlpha=a*(.5+R()*.5); x.fillStyle=col;
    for(const dx of [-c.width,0,c.width]){ x.beginPath(); x.ellipse(X+dx,Y,rx,ry,0,0,7); x.fill(); } } };
  blot('#7a4526',16,.38,46); blot('#8a7350',11,.55,70); blot('#17130f',9,.4,60);                          // óxido, barro seco, grasa
  for(let i=0;i<2600;i++){ x.globalAlpha=.1+R()*.3; x.fillStyle=R()<.5?'#0d0b09':'#a08a68'; const s=1+R()*2.5; x.fillRect(R()*c.width,R()*128,s,s); }
  x.globalAlpha=1; })();

// ---- eslabones de verdad ----
const trkLinkMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6,metalness:.2});
const _tlGeo=new Map();
function trkLinkGeo(w,pitch,th,ww){ const k=w.toFixed(3)+'|'+pitch.toFixed(2)+'|'+th+(ww?'|1':''); let g=_tlGeo.get(k); if(g) return g;
  const L=[], b=(a,h,d,px,py,pz)=>{ const q=new THREE.BoxGeometry(a,h,d); q.translate(px,py,pz); L.push(q); };            // y = afuera, z = a lo largo
  if(ww){ // 1ª Guerra: chapas prensadas de lado a lado que se pisan, con el borde levantado y una hilera de remaches por lado
    b(w*1.02,.03,pitch*.95,0,-.004,0); b(w*1.02,.026,pitch*.14,0,.02,pitch*.4); b(w*.98,th*.6,pitch*.5,0,-th*.4,0); for(const s of [-1,1]){ b(w*.07,.02,pitch*.62,s*w*.455,.018,-pitch*.08); for(const z of [-.3,-.02,.24]) b(.03,.016,.03,s*w*.33,.016,pitch*z); }
    g=THREE.BufferGeometryUtils.mergeBufferGeometries(L); g.computeBoundingBox(); g.computeBoundingSphere(); _tlGeo.set(k,g); return g; }
  b(w*1.02,th*.9+.012,pitch*.74,0,.006-th*.45,0); b(w*.92,.028,pitch*.18,0,.024,0);                                       // teja (se ve también de costado) y garra
  for(const s of [-1,1]) b(w*.1,th*.55,pitch*.42,s*w*.485,-th*.45,pitch*.5);                                              // conectores entre tejas
  g=THREE.BufferGeometryUtils.mergeBufferGeometries(L); g.computeBoundingBox(); g.computeBoundingSphere(); _tlGeo.set(k,g); return g; }
{ const _tl=trackLoop; trackLoop=function(parent,prof,w,x0,linkMat,sideMat,th){ const m=_tl.apply(this,arguments);
    if(linkMat&&linkMat.map) m.userData.tl={prof,w,th:th||.1,ww1:linkMat.map.image===ww1LinkCanvas,mat:linkMat}; return m; }; }
const _tlc=[0x94705a,0x857a6e,0xb8a07c,0x675d54,0x9c8c78].map(h=>new THREE.Color(h));
const _tlg=new THREE.Color(0x6f675a);   // las tejas anchas se ven mucho: tono más parejo
function trkLinksMake(band){ const D=band.userData.tl, P=chaikin(D.prof,3), N=P.length, S=[0]; let s=0;
  for(let i=1;i<=N;i++){ const a=P[i-1], b=P[i%N]; s+=Math.hypot(b[0]-a[0],b[1]-a[1]); S.push(s); }
  const base=1/.42/(D.ww1?8:16), n=Math.max(8,Math.round(s/base)), pitch=s/n, im=new THREE.InstancedMesh(trkLinkGeo(D.w,base,D.th,D.ww1),trkLinkMat,n);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled=false; im.castShadow=false; im.receiveShadow=true; im.userData.noMerge=1; im.userData.skP=1;   // skP: la cámara de impacto no la copia
  const c=new THREE.Color(), R=mulberry0(n*31+(band.position.x>0?7:0)); let run=0, k=0;
  for(let i=0;i<n;i++){ if(run--<=0){ run=2+(R()*4|0); k=(k+1+(R()*(_tlc.length-1)|0))%_tlc.length; } c.copy(_tlc[k]).multiplyScalar(.72+R()*.3); if(D.ww1) c.lerp(_tlg,.72); im.setColorAt(i,c); }
  im.position.copy(band.position); band.parent.add(im);
  return {im,band,P,S,len:s,n,pitch,mat:D.mat,off:null,ph:0,last:null}; }
function trkLinksPose(K){ const A=K.im.instanceMatrix.array, {P,S,n,pitch}=K, N=P.length; let ph=K.ph%pitch; if(ph<0) ph+=pitch; const sh=Math.round((K.ph-ph)/pitch);
  // la textura avanza hacia s decreciente: el eslabón i va en i·paso − fase, y el número de eslabón corre para que cada uno conserve su mancha
  let j=0; for(let q=0;q<n;q++){ const s=(q+1)*pitch-ph; while(j<N-1&&S[j+1]<s) j++; const a=P[j], b=P[(j+1)%N], f=(s-S[j])/((S[j+1]-S[j])||1);
    let dz=b[0]-a[0], dy=b[1]-a[1]; const l=Math.hypot(dz,dy)||1; dz/=l; dy/=l; const ny=-dz, nz=dy;                      // normal hacia afuera (perfil antihorario en z,y)
    const i=(((q+sh)%n)+n)%n, o=i*16;                                                                                     // base: x × y(normal) = z(tangente)
    A[o]=1;A[o+1]=0;A[o+2]=0;A[o+3]=0; A[o+4]=0;A[o+5]=ny;A[o+6]=nz;A[o+7]=0; A[o+8]=0;A[o+9]=-nz;A[o+10]=ny;A[o+11]=0; A[o+12]=0;A[o+13]=a[1]+(b[1]-a[1])*f;A[o+14]=a[0]+(b[0]-a[0])*f;A[o+15]=1; }
  K.im.instanceMatrix.needsUpdate=true; }
// eslabones de un tanque: los crea la primera vez y los corre lo que se corrió la textura. También los usa el garaje (garaje.js)
function trkLinksDe(t,near){
    if(near&&!t._tl){ t._tl=[]; const B=[]; t.root.traverse(o=>{ if(o.userData&&o.userData.tl&&o.visible) B.push(o); }); for(const b of B) t._tl.push(trkLinksMake(b)); if(t._lod) t._lod.t=0; envTank(t); }
    if(!t._tl) return;
    for(const K of t._tl){ const off=K.mat.map.offset.x; if(K.off!=null){ let d=off-K.off; d-=Math.round(d); K.ph+=d/.42; } K.off=off;
      K.im.visible=near&&K.band.visible; if(K.im.visible&&K.ph!==K.last){ K.last=K.ph; trkLinksPose(K); } } }
function trkLinksTick(){ const on=ORUGAS_LUZ.links&&Q().sh>0, z=Math.min(1,camera.fov/60);
  for(const t of tanks){ if(!t.root||!t.trk) continue;
    const near=on&&!t.dead&&(t===player||t.pos.distanceTo(camera.position)*z<ORUGAS_LUZ.dist);
    trkLinksDe(t,near); } }

// ---- 2) barro de las ruedas (lo usa fusion.js en los materiales de la malla articulada) ----
const wheelDustU={value:new THREE.Color(0x8a7350)};
function wheelDirt(c,m){ c.onBeforeCompile=function(sh){ if(m.onBeforeCompile) m.onBeforeCompile(sh); sh.uniforms.uWD=wheelDustU;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aWh; varying vec2 vWh;').replace('#include <begin_vertex>','#include <begin_vertex>\n vWh=aWh;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vWh; uniform vec3 uWD;')
      
      .replace('#include <color_fragment>',`#include <color_fragment>
 { float r=length(vWh), a=r>.001?atan(vWh.y,vWh.x):0.;
   float w=sin(a*2.+.7)+.7*sin(a*3.+2.1)+.35*sin(a*7.+r*8.), mu=smoothstep(.0,.55,w)*smoothstep(.2,.42,r);       // manchones de barro
   float cl=smoothstep(.5,1.2,-w)*smoothstep(.3,.6,r);                                                             // y un sector más limpio y oscuro
   diffuseColor.rgb*=1.-.45*cl; diffuseColor.rgb=mix(diffuseColor.rgb,uWD*(.78+.12*sin(a*11.+r*23.)),mu*.85);
   diffuseColor.rgb*=1.-.35*(1.-smoothstep(.0,.05,abs(r-.3))); }                                                   // grasa alrededor de la maza`); };
  c.customProgramCacheKey=()=>'rueda|'+(gfx==='baja'?'B':'')+(m.onBeforeCompile?m.onBeforeCompile.toString():''); return c; }

// ---- 3) sombra de cerca ----
const sunN=new THREE.DirectionalLight(0x000000,0);
(()=>{
  const C=THREE.ShaderChunk, rep=(k,a,b)=>{ if(!C[k].includes(a)){ console.warn('orugas-luz: cambió el shader',k); return false; } C[k]=C[k].replace(a,b); return true; };
  // Filtro propio: 9 lecturas de cerca y 4 de lejos. Costo medido sin placa de video, 14 tanques encima de la cámara: +30 % del cuadro (mitad dibujar el mapa, mitad sombrear); por eso solo en calidad Alta.
  C.shadowmap_pars_fragment+=`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 3
float twNear(sampler2D m,vec2 sz,float bias,vec3 c){ float z=c.z+bias; if(z>1.) return 1.; vec2 p=c.xy*sz, i=floor(p), f=p-i, d=1./sz, u=(i+.5)*d; vec2 w0=1.-f;
 float a=w0.x*texture2DCompare(m,u+vec2(-d.x,-d.y),z)+texture2DCompare(m,u+vec2(0.,-d.y),z)+f.x*texture2DCompare(m,u+vec2(d.x,-d.y),z);
 float b=w0.x*texture2DCompare(m,u+vec2(-d.x,0.),z)+texture2DCompare(m,u,z)+f.x*texture2DCompare(m,u+vec2(d.x,0.),z);
 float e=w0.x*texture2DCompare(m,u+vec2(-d.x,d.y),z)+texture2DCompare(m,u+vec2(0.,d.y),z)+f.x*texture2DCompare(m,u+d,z);
 return (w0.y*a+b+f.y*e)*.25; }
#endif
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
float twLejos(vec3 r,float ya){ const int L=NUM_DIR_LIGHT_SHADOWS-1; vec3 l=vDirectionalShadowCoord[L].xyz; float k=smoothstep(.41,.485,max(abs(r.x-.5),abs(r.y-.5)));   // borde del mapa de 90 m: sigue el fijo (sombras-lejos.js)
 if(k<=0.) return ya; float e=smoothstep(.45,.5,max(abs(l.x-.5),abs(l.y-.5))); return mix(ya,mix(twFar(directionalShadowMap[L],directionalLightShadows[L].shadowMapSize,directionalLightShadows[L].shadowBias,l),1.,e),k); }
#endif
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 3
float twSunShadow(){ vec3 q=vDirectionalShadowCoord[1].xyz, r=vDirectionalShadowCoord[0].xyz; float k=smoothstep(.43,.49,max(abs(q.x-.5),abs(q.y-.5))), s=0.;   // ortográficas: w = 1
 if(k<1.) s+=(1.-k)*twNear(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias,q);
 if(k>0.) s+=k*twLejos(r,twFar(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,r));
 return s; }
#elif defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 2
float twSunShadow(){ vec4 r=vDirectionalShadowCoord[0]; return twLejos(r.xyz,getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,r)); }
#endif
`;
  // twFar antes de getShadow: con radio 0 (Baja: solo el mapa fijo) lee 4 puntos en vez de 17
  rep('shadowmap_pars_fragment','float getShadow( sampler2D shadowMap',`float twFar(sampler2D m,vec2 sz,float bias,vec3 c){ float z=c.z+bias; if(z>1.||c.x<0.||c.x>1.||c.y<0.||c.y>1.) return 1.; vec2 p=c.xy*sz-.5, i=floor(p), f=p-i, d=1./sz, u=(i+.5)*d;
 return mix(mix(texture2DCompare(m,u,z),texture2DCompare(m,u+vec2(d.x,0.),z),f.x),mix(texture2DCompare(m,u+vec2(0.,d.y),z),texture2DCompare(m,u+d,z),f.x),f.y); }
float getShadow( sampler2D shadowMap`);
  rep('shadowmap_pars_fragment','float shadow = 1.0;',`float shadow = 1.0;
  if(shadowRadius<.5) return mix(twFar(shadowMap,shadowMapSize,shadowBias,shadowCoord.xyz),1.,smoothstep(.45,.5,max(abs(shadowCoord.x-.5),abs(shadowCoord.y-.5))));`);
  // materiales Standard: la luz 0 usa los dos mapas; la 1 es negra
  const a='directLight.color *= all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
  rep('lights_fragment_begin',a,`#if NUM_DIR_LIGHT_SHADOWS > 1\n#if UNROLLED_LOOP_INDEX == 0\ndirectLight.color *= all( bvec2( directLight.visible, receiveShadow ) ) ? twSunShadow() : 1.0;\n#endif\n#else\n${a}\n#endif`);
  // la luz negra no se calcula (solo presta su mapa)
  { const D='NUM_DIR_LIGHTS; i ++ ) {', k=C.lights_fragment_begin.indexOf(D), R0='RE_Direct( directLight, geometry, material, reflectedLight );', j=k<0?-1:C.lights_fragment_begin.indexOf(R0,k);
    if(j>0) C.lights_fragment_begin=C.lights_fragment_begin.slice(0,j)+'\n#if NUM_DIR_LIGHT_SHADOWS < 2 || UNROLLED_LOOP_INDEX == 0 || UNROLLED_LOOP_INDEX >= NUM_DIR_LIGHT_SHADOWS\n'+R0+'\n#endif\n'+C.lights_fragment_begin.slice(j+R0.length); }
  // 30/12/2026, rendimiento: el fogonazo, la luz de la nuke y las luces negras están casi siempre en cero y se calculaban igual en cada píxel de los tanques
  { const R0='RE_Direct( directLight, geometry, material, reflectedLight );'; C.lights_fragment_begin=C.lights_fragment_begin.split(R0).join('if(directLight.color.r+directLight.color.g+directLight.color.b>0.) { '+R0+' }'); }
  // materiales Lambert
  const b='shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
  rep('shadowmask_pars_fragment',b,`#if NUM_DIR_LIGHT_SHADOWS > 1\n#if UNROLLED_LOOP_INDEX == 0\nshadow *= receiveShadow ? twSunShadow() : 1.0;\n#endif\n#else\n${b}\n#endif`);
  // reflejo: solo el brillo, sin sumar luz ambiente (la da hemi)
  rep('lights_fragment_maps','iblIrradiance += getLightProbeIndirectIrradiance( geometry, maxMipLevel );','');
  Object.assign(sunN.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:300}); sunN.shadow.camera.updateProjectionMatrix();
  sunN.shadow.bias=-.00015; sunN.shadow.normalBias=.025; sunN.shadow.mapSize.set(Q().sh||1024,Q().sh||1024); sunN.castShadow=sunN.visible=Q().sh>=2048; scene.add(sunN); scene.add(sunN.target); })();
const _shO=new THREE.Vector3(), _shX=new THREE.Vector3(), _shY=new THREE.Vector3(), _shC=new THREE.Vector3(), _shF=new THREE.Vector3(); let _shN=0;
function nearShadowTick(){ if(!Q().sh){ sunN.castShadow=sunN.visible=false; return; } const q=Q().sh, on=q>=2048&&ORUGAS_LUZ.near; if(sunN.castShadow!==on) sunN.castShadow=on; sunN.visible=on;
  if(q&&sunN.shadow.mapSize.x!==q){ if(sunN.shadow.map){ sunN.shadow.map.dispose(); sunN.shadow.map=null; } sunN.shadow.mapSize.set(q,q); }
  if(!on){ sun.shadow.autoUpdate=false; if(!sun.shadow.map||_shN++%ORUGAS_LUZ.cada===0) sun.shadow.needsUpdate=true; return; }   // también en media: cuadro por medio
  sun.shadow.autoUpdate=false; if(!sun.shadow.map||_shN++%ORUGAS_LUZ.cada===0) sun.shadow.needsUpdate=true;             // la grande, cuadro por medio
  camera.getWorldDirection(_shF); _shF.y=0; if(_shF.lengthSq()>1e-4) _shF.normalize();
  if(state==='play'&&player&&!player.dead) _shC.copy(player.pos).addScaledVector(_shF,7);                    // un poco hacia donde se mira
  else { _shC.copy(camera.position).addScaledVector(_shF,14); _shC.y=typeof heightAt==='function'?heightAt(_shC.x,_shC.z):0; if(!isFinite(_shC.y)) _shC.y=0; }
  // se mueve de a un punto entero del mapa: si no, el borde de la sombra tiembla al andar
  _shO.copy(sun.position).sub(sun.target.position); const tx=48/q; _shF.copy(_shO).normalize(); _shX.set(0,1,0).cross(_shF).normalize(); _shY.copy(_shF).cross(_shX);
  const a=_shC.dot(_shX), b=_shC.dot(_shY); _shC.addScaledVector(_shX,Math.round(a/tx)*tx-a).addScaledVector(_shY,Math.round(b/tx)*tx-b);
  sunN.target.position.copy(_shC); sunN.position.copy(_shC).add(_shO); sunN.updateMatrixWorld(); sunN.target.updateMatrixWorld(); }

// ---- 4) reflejo del cielo ----
const ENVT={key:'',tex:null,rt:null,pm:null,int:1.4,cur:-1};
function envMake(){ const day=state==='menu'||state==='lobby'?WXS.dia:WX, sky=day.sky??W.sky??0xbcc6c4, dust=W.dust||0xb6a27f, key=sky+'|'+dust; if(key===ENVT.key&&ENVT.tex) return false;
  const old=ENVT.rt; ENVT.pm=ENVT.pm||new THREE.PMREMGenerator(renderer); const hz=new THREE.Color(sky), up=hz.clone().multiply(new THREE.Color(.55,.68,.92)), gr=new THREE.Color(dust).multiplyScalar(.38), c=new THREE.Color();
  const g=new THREE.SphereGeometry(20,24,24), A=g.attributes.position, col=new Float32Array(A.count*3);
  for(let i=0;i<A.count;i++){ const y=A.getY(i)/20; if(y>0) c.copy(hz).lerp(up,Math.pow(y,.6)); else c.copy(gr); c.toArray(col,i*3); }
  g.setAttribute('color',new THREE.BufferAttribute(col,3)); const m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false}), sc=new THREE.Scene(); sc.add(new THREE.Mesh(g,m));
  ENVT.rt=ENVT.pm.fromScene(sc,.02); ENVT.tex=ENVT.rt.texture; ENVT.key=key; g.dispose(); m.dispose(); if(old) setTimeout(()=>old.dispose(),0); wheelDustU.value.set(dust).multiplyScalar(.9); return true; }
function envMat(m){ if(m&&m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial){ m.envMap=ENVT.tex; m.envMapIntensity=ENVT.cur; } }
function envTank(t){ if(!ENVT.tex) return; t._env=ENVT.key; t.root.traverse(o=>{ if(o.material) (Array.isArray(o.material)?o.material:[o.material]).forEach(envMat); }); }
function envTick(){ if(!ORUGAS_LUZ.env||!Q().sh){ if(ENVT.tex&&ENVT.cur!==0) ENVT.cur=0; else if(!ENVT.tex) return; } else { envMake(); ENVT.cur=thermalOn()?0:ENVT.int*(WX.sun!=null?Math.min(1,WX.sun/.85):1); }
  for(const t of tanks) if(t.root&&(t._env!==ENVT.key||t._envI!==ENVT.cur)){ t._envI=ENVT.cur; envTank(t); } }

{ const _cu=cullUpdate; cullUpdate=function(){ const r=_cu.apply(this,arguments);
    try{ trkLinksTick(); nearShadowTick(); envTick(); }catch(e){ if(!ORUGAS_LUZ.err){ ORUGAS_LUZ.err=e; console.error('orugas-luz',e); } } return r; }; }
{ const _rt=removeTank; removeTank=function(t){ const r=_rt.apply(this,arguments); if(t&&t._tl){ for(const K of t._tl) K.im.dispose(); t._tl=null; } return r; }; }   // libera las matrices en la placa
