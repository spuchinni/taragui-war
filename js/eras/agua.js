// Agua y costas (pedido de Sebastián). Reemplaza el plano de agua de siempre (gris y quieto) por uno con shader:
//  · color según la profundidad, que sale de una textura hecha con el relieve (`depthTex`, 512 × 512 sobre el mapa):
//    turquesa en la playa y azul oscuro mar adentro en el Pacífico; marrón "color león" del Paraná en Corrientes;
//  · olas: el plano sube y baja (más en el mar que en el río) y las normales se mueven con varias ondas, así el sol
//    brilla en reflejos que cambian; reflejo del cielo según el ángulo (Fresnel);
//  · de noche (31/12/2026, Sebastián: "el agua no se distingue muy bien, me ahogué dos veces"): agua oscura que refleja el cielo y un camino de luz
//    de la luna que se parte en las olas; antes quedaba marrón y mate, igual que el barro. Orilla marcada de día y de noche;
//  · aviso en pantalla antes de meterse en lo hondo (abajo de todo) y 2,5 s con el motor andando para salir (canMove, 09-combate.js);
//  · espuma blanca que va y viene en la orilla y más transparente donde es playo (se ve la arena).
// Costas nuevas: Saipán (al sur, detrás de la cabeza de playa) y Okinawa (al oeste), con playa de arena (gm1-mapas.js, C.coast).
(function(){
  const VS=`
    uniform float uT, uAmp; varying vec3 vW; varying vec2 vUv;
    #include <fog_pars_vertex>
    void main(){ vec4 w=modelMatrix*vec4(position,1.0);
      float a=uAmp*(sin(w.x*.045+uT*.9)*.5+sin(w.z*.06-uT*1.1)*.35+sin((w.x+w.z)*.11+uT*1.7)*.15);
      w.y+=a; vW=w.xyz; vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`;
  const FS=`
    uniform float uT, uAmp, uNight, uFoamK; uniform sampler2D uDepth; uniform vec4 uArea; uniform vec3 uShallow, uDeep, uSky, uCen, uSun, uSunDir; varying vec3 vW;
    #include <fog_pars_fragment>
    float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
    void main(){
      vec2 uv=(vW.xz-uArea.xy)/uArea.zw; float inA=step(0.0,uv.x)*step(uv.x,1.0)*step(0.0,uv.y)*step(uv.y,1.0);
      float d=mix(12.0, texture2D(uDepth,uv).r*12.0, inA);                       // profundidad en metros (fuera de la textura: hondo)
      // normal: ondas que se cruzan + ruido fino
      vec2 p=vW.xz; float t=uT;
      vec2 g=vec2(cos(p.x*.045+t*.9)*.045*.5, cos(p.y*.06-t*1.1)*.06*.35)+vec2(cos((p.x+p.y)*.11+t*1.7)*.11*.15);
      g*=uAmp*3.0; g+=vec2(n2(p*.35+t*.4)-.5, n2(p*.35-t*.33+7.0)-.5)*.35+vec2(n2(p*1.6+t*.9)-.5, n2(p*1.6-t*.8+3.0)-.5)*.18;
      vec3 N=normalize(vec3(-g.x,1.0,-g.y)), V=normalize(cameraPosition-vW);
      float fr=pow(1.0-max(dot(N,V),0.0),3.0);
      vec3 base=mix(uShallow,uDeep,smoothstep(.2,4.0,d));
      vec3 R=reflect(-V,N), L=normalize(uSunDir), H=normalize(L+V); float ry=clamp(R.y,0.0,1.0);
      vec3 cie=mix(uSky*1.12,uCen,sqrt(ry));                                       // cielo reflejado: claro cerca del horizonte, más azul arriba
      vec3 dia=mix(base,cie,clamp(.06+fr*.62,0.0,.72));
      dia+=uSun*(pow(max(dot(N,H),0.0),160.0)*1.5+pow(max(dot(N,H),0.0),26.0)*.06)+uSun*pow(n2(p*1.1+vec2(t*.7,-t*.5)),9.0)*fr*.4;   // sol y chispas de las olas
      // noche: casi negra de arriba, azul plateada de costado, con el camino de la luna
      vec2 vh=normalize(vW.xz-cameraPosition.xz+1e-4), lh=normalize(L.xz+1e-4); float cam=pow(max(dot(vh,lh),0.0),22.0), on=n2(vec2(dot(p,lh)*1.5,dot(p,vec2(-lh.y,lh.x))*.55)+vec2(-t*.9,t*.35))*.6+n2(p*2.6-t*.8)*.4;
      vec3 no=mix(base*vec3(.10,.13,.20),vec3(.10,.145,.225),clamp(.12+fr*1.1,0.0,1.0))*(.72+.56*on);
      no+=vec3(.62,.72,.92)*(cam*smoothstep(.52,.74,on)*(.25+fr)*1.25+pow(max(dot(N,H),0.0),60.0)*.8);
      vec3 col=mix(dia,no,uNight);
      // espuma de la orilla: franjas que avanzan y se deshacen, y un borde fijo donde el agua toca la tierra
      float fm=smoothstep(1.5,0.0,d)*(.5+.5*sin(d*9.0-t*1.8+n2(p*.25)*6.0))*smoothstep(.0,.15,d)*uFoamK;
      fm=max(fm,smoothstep(.42,.04,d)*max(.7,uFoamK)*.95); fm*=.55+.45*n2(p*2.0+t);
      col=mix(col,mix(vec3(.93,.95,.95),vec3(.34,.41,.52),uNight),clamp(fm,0.0,1.0));
      float a=mix(.5,.95,smoothstep(.05,1.6,d)); a=max(a,fm*.9); a=mix(a,max(a,.8),uNight);
      gl_FragColor=vec4(col,a);
      #include <fog_fragment>
    }`;
  let mat=null, tex=null, T0=performance.now();
  function palette(){ const k=W.key||''; if(W.cfgC&&W.cfgC.coast) return {sh:0x58c8b8,dp:0x14506e,amp:.35,foam:1};
    if(W.osm||/puente|costanera|salto|posadas|itati|pasopatria/.test(k)) return {sh:0x9a8458,dp:0x5e4e34,amp:.12,foam:.55};   // el Paraná, marrón
    if(/laguna/.test(k)) return {sh:0x6a7a58,dp:0x2e4a3a,amp:.06,foam:.3};
    if(/malvinas/.test(k)) return {sh:0x4a7a7a,dp:0x1c3442,amp:.45,foam:1};
    return {sh:0x6a8070,dp:0x2e4a4a,amp:.15,foam:.6}; }
  function depthTexture(cx,cz,size){ const N=256, data=new Uint8Array(N*N*4);
    for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const x=cx-size/2+(i+.5)/N*size, z=cz-size/2+(j+.5)/N*size; const d=clamp((W.water-heightAt(x,z))/12,0,1)*255;
      const k=(j*N+i)*4; data[k]=data[k+1]=data[k+2]=d; data[k+3]=255; }
    const t=new THREE.DataTexture(data,N,N,THREE.RGBAFormat); t.magFilter=t.minFilter=THREE.LinearFilter; t.needsUpdate=true; return t; }
  function setup(){ if(W.water==null) return; const P=palette(), size=Math.max(W.bx,W.bz)*2+360;
    if(tex) tex.dispose(); tex=depthTexture(0,0,size);
    mat=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uT:{value:0},uAmp:{value:P.amp},uNight:{value:0},uFoamK:{value:P.foam},uDepth:{value:null},uArea:{value:new THREE.Vector4(-size/2,-size/2,size,size)},
        uShallow:{value:new THREE.Color(P.sh)},uDeep:{value:new THREE.Color(P.dp)},uSky:{value:new THREE.Color()},uCen:{value:new THREE.Color()},uSun:{value:new THREE.Color(0xfff2d8)},uSunDir:{value:new THREE.Vector3(.4,.8,.3)}}]),
      vertexShader:VS,fragmentShader:FS,transparent:true,fog:true,depthWrite:false});
    mat.uniforms.uDepth.value=tex;
    const geo=new THREE.PlaneGeometry(size+2400,size+2400,160,160); geo.rotateX(-Math.PI/2);
    if(waterMesh){ worldGroup.remove(waterMesh); if(waterMesh.material) waterMesh.material.dispose(); if(waterMesh.geometry) waterMesh.geometry.dispose(); }
    waterMesh=new THREE.Mesh(geo,mat); waterMesh.position.y=W.water; waterMesh.renderOrder=2; waterMesh.frustumCulled=false; worldGroup.add(waterMesh); }
  const _bw=buildWorld;
  buildWorld=function(key){ const r=_bw.apply(this,arguments); try{ setup(); }catch(e){ console.warn('agua',e); } return r; };
  const _cu=cullUpdate;
  cullUpdate=function(){ _cu.apply(this,arguments); if(!mat||!waterMesh||waterMesh.material!==mat) return; const U=mat.uniforms;
    U.uT.value=(performance.now()-T0)/1000; U.uSky.value.copy(scene.background||new THREE.Color(0x9ab)); U.uCen.value.copy(skyMat.uniforms.zen.value).lerp(U.uSky.value,.35); const night=typeof WX!=='undefined'&&WX&&WX.night;
    U.uNight.value=night?1:0; if(typeof sun!=='undefined'){ U.uSunDir.value.copy(sun.position).sub(sun.target?sun.target.position:new THREE.Vector3()).normalize(); U.uSun.value.copy(sun.color).multiplyScalar(Math.min(1.2,sun.intensity)); } };
})();
/* ---------- Aviso de agua honda (31/12/2026) ----------
   Mira hacia donde va el tanque del jugador (o hacia adelante si está quieto) y avisa cuando en los próximos metros el agua pasa de 1,3 m, que es donde
   el motor se ahoga (flooded, 09-combate.js). Con el tanque adentro, cuenta los segundos que quedan para salir. Funciona igual en salas online. */
(function(){
  const T2=(es,en)=>window.LANG==='en'?en:es; let el=null, last=0, tx='';
  function pon(html,rojo){ if(!el){ el=document.createElement('div'); el.id='aguaAv'; el.setAttribute('data-notr',''); document.body.appendChild(el); const st=document.createElement('style');
      st.textContent='#aguaAv{position:fixed;left:50%;top:24%;transform:translateX(-50%);padding:7px 16px;border:1px solid #6fc3e8;border-radius:4px;background:rgba(8,26,38,.78);color:#d6f0fb;font-weight:700;font-size:17px;letter-spacing:.3px;pointer-events:none;z-index:30;display:none;text-align:center;white-space:nowrap}#aguaAv.r{border-color:#ff6a4a;background:rgba(64,12,6,.82);color:#ffe2d8}body.movil #aguaAv{font-size:13px;top:20%;padding:4px 10px}'; document.head.appendChild(st); }
    if(html!==tx){ tx=html; el.innerHTML=html; } el.classList.toggle('r',!!rojo); el.style.display=html?'block':'none'; }
  const hondo=(x,z,y)=>W.water-hAtY(x,z,y+.5);
  window.aguaAviso=t=>{ if(W.water==null||!t||t.dead||t.air) return null; const p=t.pos; if(flooded(t)) return {d:0,q:Math.max(0,5-(t.sinkT||0))};
    const v=t.speed||0, s=v<-.4?-1:1, sx=Math.sin(t.heading)*s, sz=Math.cos(t.heading)*s, L=Math.max(7,5+Math.abs(v)*2.4);
    for(let d=2;d<=L;d+=1) if(hondo(p.x+sx*d,p.z+sz*d,p.y)>1.3) return {d}; return null; };
  const _cu=cullUpdate;
  cullUpdate=function(){ _cu.apply(this,arguments); const t=performance.now(); if(t-last<150) return; last=t; const A=state==='play'?aguaAviso(player):null; if(!A){ if(tx) pon(''); return; }
    if(A.q!==undefined) pon(A.q>2.5?T2('\ue01b ¡AGUA HONDA! Volvé ya por donde viniste','\ue01b DEEP WATER! Go back the way you came'):T2(`\ue01b Motor ahogado · la tripulación se ahoga en ${Math.ceil(A.q)} s`,`\ue01b Engine flooded · crew drowns in ${Math.ceil(A.q)} s`),1);
    else pon(T2(`\ue01b Agua honda a ${A.d} m`,`\ue01b Deep water in ${A.d} m`),A.d<6); };
})();
