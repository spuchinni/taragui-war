/* ---------- Color tipo cine (26/12/2026, pedido de Sebastián: "ese realismo", paso 2) ----------
   Una pasada sobre la imagen ya terminada (copia del cuadro → rectángulo de pantalla): no toca los materiales, así el polvo y la chapa se mezclan
   como siempre, y conserva el antialias. Curva de película (altas luces que no se queman, sombras con detalle), sombras apenas frías y luces cálidas
   según el clima, menos saturación en los colores chillones y bordes un poco más oscuros. En Alta, además, resplandor en lo muy brillante.
   No corre con la térmica, en Baja ni Retro. Va antes de libre.js y hitcam.js: el recuadro de rayos X se dibuja después y queda igual.
   Ajustes → Color de cine (tw2_cine). En la consola: CINE_COLOR.on=false lo apaga, CINE_COLOR.P son los valores por clima. */
const CINE_COLOR={on:true,ok:true,P:{
  //        exp = exposición · con = contraste · sat = saturación · sh / hi = tinte de sombras y luces · vig = bordes · glow = resplandor
  dia:     {exp:1.0,con:1.10,sat:.96,sh:[.95,1.0,1.07],hi:[1.03,1.0,.95],vig:.15,glow:.32},
  tarde:   {exp:1.05,con:1.10,sat:1.0,sh:[.93,.98,1.10],hi:[1.07,1.0,.90],vig:.18,glow:.45},
  noche:   {exp:1.04,con:1.03,sat:.90,sh:[.94,1.0,1.10],hi:[1.02,1.0,.97],vig:.12,glow:.55},
  niebla:  {exp:1.0,con:1.08,sat:.88,sh:[.97,1.0,1.04],hi:[1.0,1.0,1.0],vig:.14,glow:.25},
  lluvia:  {exp:1.03,con:1.10,sat:.88,sh:[.95,1.0,1.06],hi:[.99,1.0,1.01],vig:.16,glow:.35},
  nieve:   {exp:.98,con:1.10,sat:.90,sh:[.95,1.0,1.08],hi:[1.01,1.0,.99],vig:.14,glow:.22},
  tormenta:{exp:1.04,con:1.03,sat:.88,sh:[.94,1.0,1.10],hi:[1.0,1.0,1.0],vig:.12,glow:.55},
  garaje:  {exp:1.0,con:1.08,sat:.96,sh:[.97,1.0,1.05],hi:[1.03,1.0,.96],vig:.18,glow:.25}}};
(()=>{ try{ CINE_COLOR.on=localStorage.getItem('tw2_cine')!=='no'; }catch(e){}
  const V='varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', quad=new THREE.PlaneBufferGeometry(2,2), cam=new THREE.Camera(), size=new THREE.Vector2(), at0=new THREE.Vector2();
  const mk=(u,f)=>{ const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:V,fragmentShader:'varying vec2 vUv;\n'+f,depthTest:false,depthWrite:false}), s=new THREE.Scene(), q=new THREE.Mesh(quad,m); q.frustumCulled=false; s.add(q); s.autoUpdate=false; return {m,s,u}; };
  let tex=null, A=null, B=null, C=null, W0=0, H0=0; const RAY={dia:.45,tarde:.95,niebla:.35,nieve:.3,noche:.3}, sP=new THREE.Vector3(), fw=new THREE.Vector3();   // fuerza de los rayos de sol por clima
  // brilla lo casi blanco y el fuego; la arena al sol no
  const bright=mk({t:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t; uniform vec2 px;
void main(){ vec3 c=(texture2D(t,vUv+px*vec2(-1.,-1.)).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb+texture2D(t,vUv+px*vec2(1.,1.)).rgb)*.25;
 float k=max(smoothstep(.9,1.,min(c.r,min(c.g,c.b))),smoothstep(.88,1.,c.r)*smoothstep(.45,.2,c.b)); gl_FragColor=vec4(c*k,1.); }`);
  const blur=mk({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t; uniform vec2 d;
void main(){ vec3 c=texture2D(t,vUv).rgb*.2270; c+=(texture2D(t,vUv+d*1.3846).rgb+texture2D(t,vUv-d*1.3846).rgb)*.3162; c+=(texture2D(t,vUv+d*3.2308).rgb+texture2D(t,vUv-d*3.2308).rgb)*.0703; gl_FragColor=vec4(c,1.); }`);
  // rayos de sol: lo claro que hay alrededor del sol se estira desde él; lo que lo tapa (hojas, casas, humo) deja la franja oscura
  const rays=mk({t:{value:null},s:{value:new THREE.Vector2()},as:{value:1}},`uniform sampler2D t; uniform vec2 s; uniform float as;
void main(){ vec2 d=(s-vUv)/22., p=vUv+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); float w=1., r=0.;
 for(int i=0;i<21;i++){ vec3 c=texture2D(t,clamp(p,0.,1.)).rgb; vec2 q=(p-s)*vec2(as,1.); r+=w*smoothstep(.55,.9,dot(c,vec3(.36,.5,.14)))*smoothstep(.42,.04,length(q)); w*=.965; p+=d; }
 vec2 e=(vUv-s)*vec2(as,1.); gl_FragColor=vec4(vec3(r/21.*smoothstep(1.1,.1,length(e))),1.); }`);
  const fin=mk({ry:{value:null},rc:{value:new THREE.Vector3()},t:{value:null},g:{value:null},glow:{value:0},ex:{value:1},con:{value:1},sat:{value:1},vig:{value:0},sh:{value:new THREE.Vector3(1,1,1)},hi:{value:new THREE.Vector3(1,1,1)}},`uniform sampler2D t,g,ry; uniform vec3 rc; uniform float glow,ex,con,sat,vig; uniform vec3 sh,hi;
const vec3 LU=vec3(.2126,.7152,.0722);
float curve(float x){ x*=1.+.55*exp(-x*7.); return x*(1.-.11*smoothstep(.5,1.,x)); }                // abre las sombras (el tanque a contraluz se lee) y frena lo muy claro (arena, nieve)
void main(){ vec3 c=texture2D(t,vUv).rgb; float l=dot(c,LU), n=curve(l*ex);
 n+=(con-1.)*(n-.45)*smoothstep(.12,.4,n); c*=n/max(l,1e-3);                                  // sobre la luminancia: no cambia los tonos
 float m=max(c.r,max(c.g,c.b)), s=(m-min(c.r,min(c.g,c.b)))/max(m,1e-3); l=n;
 float gr=smoothstep(.0,.12,c.g-max(c.r,c.b)*1.02);
 c=mix(vec3(l),c,sat*(1.-.16*smoothstep(.4,.85,s))*(1.-.24*gr)); c.r+=.02*gr*l;             // el pasto, más oliva                                           // lo más chillón baja más
 c+=.012*(1.-smoothstep(.0,.2,l));
 c*=mix(sh,mix(vec3(1.),hi,smoothstep(-.06,.05,c.r-c.b)),smoothstep(.12,.6,l));                // la luz cálida no agrisa el cielo
 if(glow>0.) c+=texture2D(g,vUv).rgb*glow*(1.-c*.6);
 if(rc.x>0.) c+=rc*texture2D(ry,vUv).r*(1.-c*.7);
 vec2 q=vUv-.5; c*=1.-vig*smoothstep(.18,.72,dot(q,q)*1.6);
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;                // sin escalones en el cielo
 gl_FragColor=vec4(clamp(c,0.,1.),1.); }`);
  (window.ENSAYO=window.ENSAYO||[]).push(()=>{ if(Q().sh>=2048) renderer.compile(rays.s,cam); return []; });   // los rayos aparecen recién al mirar hacia el sol
  const free=()=>{ if(tex) tex.dispose(); if(A){ A.dispose(); B.dispose(); C.dispose(); } tex=A=B=C=null; };
  function targets(w,h){ if(tex&&W0===w&&H0===h) return; free(); W0=w; H0=h; const a=renderer.getContext().getContextAttributes().alpha;
    tex=new THREE.DataTexture(null,w,h,a?THREE.RGBAFormat:THREE.RGBFormat); tex.minFilter=tex.magFilter=THREE.LinearFilter; tex.generateMipmaps=false; tex.unpackAlignment=1; tex.needsUpdate=true;
    const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false}; A=new THREE.WebGLRenderTarget(Math.max(1,w>>2),Math.max(1,h>>2),o); B=A.clone(); C=A.clone(); }
  const _rr=renderer.render;
  function grade(self,P,cm,k){ renderer.getDrawingBufferSize(size); targets(size.x,size.y); const ac=renderer.autoClear, sa=renderer.shadowMap.autoUpdate, ia=renderer.info.autoReset;
    renderer.info.autoReset=false; renderer.autoClear=false; renderer.shadowMap.autoUpdate=false;
    try{ renderer.copyFramebufferToTexture(at0,tex); const glow=Q().sh>=2048?P.glow:0;
      if(glow>0){ bright.u.t.value=tex; bright.u.px.value.set(1/W0,1/H0); renderer.setRenderTarget(A); _rr.call(self,bright.s,cam);
        for(const r of [1,2.2]){ blur.u.t.value=A.texture; blur.u.d.value.set(r/A.width,0); renderer.setRenderTarget(B); _rr.call(self,blur.s,cam); blur.u.t.value=B.texture; blur.u.d.value.set(0,r/A.height); renderer.setRenderTarget(A); _rr.call(self,blur.s,cam); }
        renderer.setRenderTarget(null); }
      let rf=0; if(glow>0&&cm&&RAY[k]&&typeof skyMat!=='undefined'){ const sd=skyMat.uniforms.sunDir.value; cm.getWorldDirection(fw); const fr=fw.dot(sd); if(fr>.2){ sP.setFromMatrixPosition(cm.matrixWorld).addScaledVector(sd,500).project(cm); const o=Math.max(Math.abs(sP.x),Math.abs(sP.y)); rf=RAY[k]*Math.max(0,Math.min(1,(1.5-o)/.6)); } }
      if(rf>0){ rays.u.t.value=tex; rays.u.s.value.set(sP.x*.5+.5,sP.y*.5+.5); rays.u.as.value=W0/H0; renderer.setRenderTarget(C); _rr.call(self,rays.s,cam); renderer.setRenderTarget(null); }
      const u=fin.u; u.ry.value=C.texture; u.rc.value.set(sun.color.r,sun.color.g,sun.color.b).multiplyScalar(rf); u.t.value=tex; u.g.value=A.texture; u.glow.value=glow; u.ex.value=P.exp; u.con.value=P.con; u.sat.value=P.sat; u.vig.value=P.vig; u.sh.value.fromArray(P.sh); u.hi.value.fromArray(P.hi);
      _rr.call(self,fin.s,cam); }
    finally{ renderer.setRenderTarget(null); renderer.autoClear=ac; renderer.shadowMap.autoUpdate=sa; renderer.info.autoReset=ia; } }
  renderer.render=function(sc,c){ const r=_rr.apply(this,arguments);
    if(!CINE_COLOR.on||!CINE_COLOR.ok||!Q().sh||renderer.getRenderTarget()!==null) return r;
    const gar=typeof hg!=='undefined'&&hg&&sc===hg.sc; if(sc!==scene&&!gar) return r; if(!gar&&thermalOn()) return r;
    try{ const k=gar?'garaje':state==='menu'||state==='lobby'?'dia':wxKey; grade(this,CINE_COLOR.P[k]||CINE_COLOR.P.dia,c,k); }catch(e){ CINE_COLOR.ok=false; console.warn('color de cine',e&&e.stack||e); }
    return r; };
  { const _rs=renderSettings; renderSettings=function(){ const r=_rs.apply(this,arguments); const h=document.getElementById('gfxR'); if(!h) return r;
      const d=document.createElement('div'); d.innerHTML=`<label class="chk"><input type="checkbox" id="cineC" ${CINE_COLOR.on?'checked':''}> Color de cine (desde Media)</label>`;
      (h.nextElementSibling||h).after(d); d.querySelector('input').onchange=e=>{ CINE_COLOR.on=e.target.checked; try{ localStorage.setItem('tw2_cine',CINE_COLOR.on?'si':'no'); }catch(x){} }; return r; }; }
})();
