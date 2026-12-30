for(const k in VEH){ const V=VEH[k]; Object.assign(V,{crew:4},FC[k]||{}); V.ammo=(AMMO_DEF[k]||[['AP','ke',V.pen]]).map(([n,kind,pen,v,L])=>({n,kind,pen,...(L?{L}:{}),v:v||KV[kind],sc:V.auto?(k==='m113'?.1:.16):1})); V.optic=OPTIC[k]||[8]; }
const KIND_ES={ke:'cinética',heat:'carga hueca',hesh:'HESH',he:'explosiva'};
const realMode=true;
let chosenNation='ar', enemyNation='uk', chosenMap='rand';
/* ---------- Escena ---------- */
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});   // en equipos con dos placas pide la potente
// Calidad gráfica (Ajustes): baja / media / alta
let gfx='media'; try{ const S0=JSON.parse(localStorage.getItem('tw_settings')||'null'); if(S0&&S0.gfx) gfx=S0.gfx; }catch(e){}
const GFX={retro:{pr:.42,sh:0,grass:.5,mir:'medio',retro:1},baja:{pr:.75,sh:0,grass:0,mir:'terreno'},media:{pr:1,sh:1024,grass:.5,mir:'medio'},alta:{pr:2,sh:2048,grass:1,mir:'todo'},ultra:{pr:2,sh:4096,grass:1,mir:'todo',ultra:1}};   // ultra: Alta + sombras de contacto (js/eras/ultra.js)
const Q=()=>GFX[gfx]||GFX.media;
document.body.classList.toggle('retro',!!Q().retro); // modo retro: canvas pixelado (ver applyGfx)
renderer.setPixelRatio(Math.min(devicePixelRatio,Q().pr));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
$('game').appendChild(renderer.domElement);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0xbcc6c4);
scene.fog=new THREE.Fog(0xbcc6c4,150,460);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,0.3,1000);
const hemi=new THREE.HemisphereLight(0xe8eef0,0x5a4a32,0.75); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d6,1.0);
sun.castShadow=!!Q().sh; sun.shadow.mapSize.set(Q().sh||1024,Q().sh||1024);
Object.assign(sun.shadow.camera,{left:-90,right:90,top:90,bottom:-90,near:1,far:300});
sun.shadow.bias=-0.0008; scene.add(sun); scene.add(sun.target);
const ov=$('ov'), oc=ov.getContext('2d');
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
  const d=Math.min(devicePixelRatio,2);ov.width=innerWidth*d;ov.height=innerHeight*d;ov.style.width=innerWidth+'px';ov.style.height=innerHeight+'px';oc.setTransform(d,0,0,d,0,0);}
addEventListener('resize',resize); resize();
const ANISO=renderer.capabilities.getMaxAnisotropy();

function canvasTex(size,draw){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;return t;}
function speckle(x,w,h,n,cols,a,b){for(let i=0;i<n;i++){x.fillStyle=cols[i%cols.length];x.globalAlpha=rand(.08,.4);const r=rand(a,b);x.fillRect(Math.random()*w,Math.random()*h,r,r);}x.globalAlpha=1;}
const grassTex=canvasTex(512,(x,s)=>{x.fillStyle='#d8d8d0';x.fillRect(0,0,s,s);speckle(x,s,s,14000,['#b8b8ae','#f0f0e8','#a0a096'],1,3);});
grassTex.repeat.set(60,60);
// Detalle del suelo (img/suelo/suelo.png, hecha con herramientas/suelo/texturas.py): en gris, un canal por material
// (R tierra, G pasto, B arena, A roca). Se elige según el color del mapa pintado (verde = pasto, claro = arena)
// y la pendiente (empinado = pared de tierra con vetas). De lejos el detalle se aplana para que no se vean rayas.
let _suelo=null; const sueloTex=()=>_suelo||(_suelo=(()=>{ const t=new THREE.TextureLoader().load('img/suelo/suelo.png'+(window.GAME_V?'?v='+GAME_V:'')); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=Math.min(4,ANISO); return t; })());
function groundDetail(mat){
  mat.extensions=Object.assign(mat.extensions||{},{derivatives:true,shaderTextureLOD:true});
  mat.onBeforeCompile=sh=>{ sh.uniforms.sD={value:sueloTex()};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp; varying float vNy;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n vWp=(modelMatrix*vec4(transformed,1.)).xyz; vNy=normalize(mat3(modelMatrix)*objectNormal).y;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp; varying float vNy; uniform sampler2D sD;')
      .replace('#include <map_fragment>',`#include <map_fragment>
 { vec3 c=diffuseColor.rgb;
   float gr=clamp((c.g-max(c.r,c.b)*.95)*12.,0.,1.), br=clamp((dot(c,vec3(.333))-.52)*5.,0.,1.);
   vec4 n=texture2D(sD,vWp.xz*.31), f=texture2D(sD,vWp.xz*.043+.37);
   float d=mix(mix(n.r,n.b,br),n.g,gr)*(.6+.4*f.r/.6);              // dos escalas: que no se note la repetición
   vec2 q=vec2(vWp.x+vWp.z,vWp.y)*.33, qx=dFdx(q), qy=dFdy(q);
   if(vNy<.82) d=mix(d,texture2DGradEXT(sD,q,qx,qy).a,smoothstep(.82,.55,vNy)); // pendiente fuerte: vetas de tierra (solo ahí se lee)
   d=mix(.6,d,clamp(1.25-distance(vWp,cameraPosition)/160.,.35,1.)); // de lejos, más parejo
   diffuseColor.rgb*=d*1.42; }`); };
  return mat; }
// Detalle del acero de los tanques (img/suelo/metal.png, hecha con herramientas/suelo/metal.py): chapa despareja,
// rayones y saltaduras, chorreaduras de óxido en las caras verticales y polvo del terreno que sube desde abajo.
// Se proyecta desde los tres ejes en el espacio de cada pieza (no "nada" cuando el tanque se mueve). root = posición del tanque.
let _metal=null; const metalTex=()=>_metal||(_metal=(()=>{ const t=new THREE.TextureLoader().load('img/suelo/metal.png'+(window.GAME_V?'?v='+GAME_V:'')); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=Math.min(4,ANISO); return t; })());
// Relieve (realismo.js, reliefTex): R = grano del acero (fundido), G = remaches y juntas de chapas, B = zimmerit. mat.userData.rel = [remaches, zimmerit, fundido].
// Con eso se tuerce la normal (bump por derivadas), así el relieve cambia con la luz; se apaga de lejos para que no titile.
// la pintura del tanque tiene una versión liviana en Baja (TD_BAJA): la calidad va en la clave del programa
THREE.Material.prototype.customProgramCacheKey=function(){ return this.onBeforeCompile.toString()+(gfx==='baja'?'|B':''); };
function tankDetail(mat,root,dust){
  mat.extensions={derivatives:true};
  const wr=mat.userData.wr={value:new THREE.Vector4(0,0,0,0)};                          // tanque quemado (tanques-quemados.js): cuánto, semilla, brasa, ceniza
  mat.onBeforeCompile=sh=>{ sh.uniforms.uWr=wr; sh.uniforms.sM={value:metalTex()}; sh.uniforms.uRoot={value:root}; sh.uniforms.uDust={value:new THREE.Color(dust||0xb6a27f)};
    const R=mat.userData.rel||[0,0,0]; sh.uniforms.sR={value:typeof reliefTex==='function'?reliefTex():metalTex()}; sh.uniforms.uRel={value:new THREE.Vector3(R[0],R[1],R[2])};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLp; varying vec3 vLn; varying float vWy;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n vLp=transformed; vLn=objectNormal; vWy=(modelMatrix*vec4(transformed,1.)).y;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLp; varying vec3 vLn; varying float vWy; uniform sampler2D sM; uniform sampler2D sR; uniform vec3 uRel; uniform vec3 uRoot; uniform vec3 uDust; uniform vec4 uWr; float wrK=0.;\nfloat wrH(vec3 p){ p=fract(p*.3183+vec3(.71,.113,.419)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }\nfloat wrN(vec3 x){ vec3 i=floor(x), f=x-i; f=f*f*(3.-2.*f); return mix(mix(mix(wrH(i),wrH(i+vec3(1,0,0)),f.x),mix(wrH(i+vec3(0,1,0)),wrH(i+vec3(1,1,0)),f.x),f.y),mix(mix(wrH(i+vec3(0,0,1)),wrH(i+vec3(1,0,1)),f.x),mix(wrH(i+vec3(0,1,1)),wrH(i+vec3(1,1,1)),f.x),f.y),f.z); }')
      .replace('#include <map_fragment>',`#include <map_fragment>
 vec3 tdM=vec3(.6,0.,0.); float tdH=0.; float tdZ=0.;
 { vec3 an=abs(normalize(vLn)); an/=an.x+an.y+an.z; vec3 q=vLp*1.4;
#ifdef TD_BAJA
   vec2 qb=an.x>max(an.y,an.z)?q.zy:an.y>an.z?q.xz:q.xy; vec3 m=texture2D(sM,qb).rgb, rl=texture2D(sR,qb).rgb; tdM=m;   // Baja: una sola cara en vez de mezclar tres
#else
   vec3 m=texture2D(sM,q.zy).rgb*an.x+texture2D(sM,q.xz).rgb*an.y+texture2D(sM,q.xy).rgb*an.z; tdM=m;
   vec3 rl=texture2D(sR,q.zy).rgb*an.x+texture2D(sR,q.xz).rgb*an.y+texture2D(sR,q.xy).rgb*an.z;
#endif
   tdZ=uRel.y*rl.b*(1.-an.y)*step(.6,vWy-uRoot.y);                                   // zimmerit: solo en las caras verticales
   tdH=(rl.r*(.0012+uRel.z*.004)+rl.g*uRel.x*.009+tdZ*.009)*clamp(1.-length(vViewPosition)/70.,0.,1.);
   diffuseColor.rgb*=1.+(rl.r-.5)*uRel.z*.25-rl.g*uRel.x*.12;                       // fundido manchado; borde oscuro del remache
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.08,1.05,.98),tdZ*.8); // la pasta del zimmerit, más clara
   diffuseColor.rgb*=1.+(m.r/.6-1.)*.8;                                              // chapa despareja (antes ×2,2: manchaba todo)
#ifdef TD_BAJA
   float st=0.;
#else
   float st=texture2D(sM,vec2((vLp.x+vLp.z)*.9,vLp.y*.3)).b*(1.-an.y);
#endif
   //               // chorreaduras (caras verticales)
   diffuseColor.rgb*=1.-st*.55;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.38,.35),m.g*.55);                  // rayones y saltaduras: metal a la vista
   float h=vWy-uRoot.y; diffuseColor.rgb=mix(diffuseColor.rgb,uDust*.9,clamp(smoothstep(1.5,.15,h)*.55+an.y*step(0.,vLn.y)*.1,0.,.6)); // polvo y barro de abajo
   if(vLn.y<-.3) diffuseColor.rgb*=.65;                                              // panza más oscura
   if(uWr.x>0.){ vec3 w=vLp+uWr.y; float n=wrN(w*1.3)*.6+wrN(w*4.1)*.28+rl.r*.12, n2=wrN(w*1.6+7.)*.4+wrN(w*7.+3.)*.32+wrN(w*23.)*.28, n3=wrN(w*1.1+19.)*.5+wrN(w*5.+5.)*.3+wrN(w*17.)*.2, up=max(vLn.y,0.);
     wrK=smoothstep(0.,.16,uWr.x*1.12-n*.85-(1.-smoothstep(.15,1.2,h))*.22);          // lo de abajo se quema último y quedan restos de pintura
     vec3 ox=mix(vec3(.2,.13,.095),vec3(.39,.245,.16),smoothstep(.28,.7,n2)); ox=mix(ox,vec3(.52,.35,.22),smoothstep(.62,.82,n2)*.6);
     ox=mix(ox,vec3(.095,.085,.08),smoothstep(.36,.68,n3)*mix(.95,.7,uWr.x));        // hollín
     ox=mix(ox,vec3(.56,.54,.5),smoothstep(.5,.72,n3*.4+n2*.35+(1.-n)*.25)*(.12+.6*up)*uWr.w);   // ceniza clara en las chapas de arriba
     ox*=.72+rl.r*.35+(m.r-.6)*.9; ox*=1.-st*.35;
     float bd=smoothstep(0.,.5,uWr.x*1.12-n*.85-(1.-smoothstep(.15,1.2,h))*.22+.2);      // borde chamuscado alrededor de lo quemado
     diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,.3,bd),ox,wrK);
     totalEmissiveRadiance+=vec3(1.,.27,.05)*uWr.z*smoothstep(.62,.8,n2)*wrK*(.35+.65*wrN(w*13.)); } }
`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=mix(clamp(roughnessFactor-tdM.g*.4+tdZ*.2,.18,1.),1.,wrK);`)                    // el metal pelado brilla, la pasta es mate
      .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
 metalnessFactor=clamp(metalnessFactor+tdM.g*.45,0.,1.)*(1.-wrK);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 { vec3 vp=-vViewPosition, sx=dFdx(vp), sy=dFdy(vp); float hx=dFdx(tdH), hy=dFdy(tdH);
   vec3 bmA=cross(sy,normal), bmB=cross(normal,sx); float det=dot(sx,bmA); det*=float(gl_FrontFacing)*2.-1.;
   normal=normalize(abs(det)*normal-sign(det)*(hx*bmA+hy*bmB)); }`); if(gfx==='baja') sh.fragmentShader='#define TD_BAJA\n'+sh.fragmentShader; };
  return mat; }
sueloTex(); metalTex(); // se bajan ya, así no hay un cuadro negro hasta que llegan
const wallTex=canvasTex(128,(x,s)=>{x.fillStyle='#ffffff';x.fillRect(0,0,s,s);speckle(x,s,s,1500,['#d8d8d8','#eeeeee','#c8c8c8'],1,3);});

