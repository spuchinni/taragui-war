/* ---------- Hongo nuclear de humo de verdad (29/12/2026, pedido de Sebastián: "la explosión de la nuke se ve como muy dibujada") ----------
   Va después de hongo.js, que lo armaba con ~630 bochas sólidas (queda solo para placas sin WebGL2 o si no se puede copiar la profundidad).
   Es un VOLUMEN: por cada píxel un rayo avanza dentro del humo sumando densidad y luz. La forma son tres cuerpos simples (casquete = anillo + cúpula, columna y
   polvo del suelo, que sigue el terreno con una textura de alturas) comidos por ruido 3D de coliflor; el sol se apaga al atravesar el humo (4 muestras hacia
   el sol) y la brasa vive adentro: se ve por las grietas y se enfría de blanco a naranja y a rojo oscuro.
   Se dibuja chico (VOL.alto filas) y lo pega particulas.js (HUMO_MEDIA.vol) con la profundidad de la escena: casas y cerros lo tapan bien.
   El ruido (64³) se calcula de a poco desde que se pide la nuke. `VOL.on=false` vuelve al hongo viejo. */
(()=>{
  if(typeof nukeCloud!=='function'||!window.HUMO_MEDIA||!renderer.capabilities.isWebGL2) return;
  const HR=HUMO_MEDIA, VOL=window.HONGO_VOL={on:true,alto:0,pasos:0,ms:0};
  // ---- ruido 3D que se repite: R = nubes suaves, G = coliflor (celdas redondas en tres tamaños) ----
  const N=64; let tex=null, gen=null;
  function* ruido(){ const D=new Uint8Array(N*N*N*2), rng=mulberry0(77), oct=(c)=>{ const P=new Float32Array(c*c*c*3); for(let i=0;i<P.length;i++) P[i]=rng(); return {c,P}; }, wo=[oct(4),oct(8),oct(16)], pe=[4,8,16].map(c=>{ const V=new Float32Array(c*c*c); for(let i=0;i<V.length;i++) V[i]=rng(); return {c,V}; }), S=x=>x*x*(3-2*x);
    const worley=(o,x,y,z)=>{ const c=o.c, X=x*c, Y=y*c, Z=z*c, ix=X|0, iy=Y|0, iz=Z|0; let m=9; for(let k=-1;k<2;k++) for(let j=-1;j<2;j++) for(let i=-1;i<2;i++){ const q=(((iz+k+c)%c*c+(iy+j+c)%c)*c+(ix+i+c)%c)*3, dx=ix+i+o.P[q]-X, dy=iy+j+o.P[q+1]-Y, dz=iz+k+o.P[q+2]-Z, d=dx*dx+dy*dy+dz*dz; if(d<m) m=d; } return Math.max(0,1-Math.sqrt(m)); };
    const valor=(o,x,y,z)=>{ const c=o.c, X=x*c, Y=y*c, Z=z*c, a=X|0, b=Y|0, e=Z|0, u=S(X-a), v=S(Y-b), w=S(Z-e), g=(i,j,k)=>o.V[(((e+k)%c)*c+(b+j)%c)*c+(a+i)%c], L=(p,q,t)=>p+(q-p)*t; return L(L(L(g(0,0,0),g(1,0,0),u),L(g(0,1,0),g(1,1,0),u),v),L(L(g(0,0,1),g(1,0,1),u),L(g(0,1,1),g(1,1,1),u),v),w); };
    for(let z=0,o=0;z<N;z++){ for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const a=x/N, b=y/N, c=z/N; D[o++]=255*(valor(pe[0],a,b,c)*.55+valor(pe[1],a,b,c)*.3+valor(pe[2],a,b,c)*.15); D[o++]=255*Math.min(1,worley(wo[0],a,b,c)*.62+worley(wo[1],a,b,c)*.27+worley(wo[2],a,b,c)*.13); } yield; }
    tex=new THREE.DataTexture3D(D,N,N,N); tex.format=THREE.RGFormat; tex.type=THREE.UnsignedByteType; tex.minFilter=tex.magFilter=THREE.LinearFilter; tex.wrapS=tex.wrapT=tex.wrapR=THREE.RepeatWrapping; tex.unpackAlignment=1; tex.internalFormat="RG8"; tex.needsUpdate=true; U.tN.value=tex; }
  const avanza=ms=>{ if(tex) return; gen=gen||ruido(); const t=performance.now(); while(!tex&&performance.now()-t<ms) gen.next(); };
  // ---- alturas del suelo alrededor (para el polvo) ----
  const GH=64, GR=420, gd=new Float32Array(GH*GH*4), gt=new THREE.DataTexture(gd,GH,GH,THREE.RGBAFormat,THREE.HalfFloatType);
  gt.minFilter=gt.magFilter=THREE.LinearFilter; const half=new Uint16Array(GH*GH*4); gt.image.data=half;
  const aH=v=>{ const f=new Float32Array([v]), b=new Uint32Array(f.buffer)[0], s=b>>>16&0x8000, e=(b>>>23&255)-112; return e<=0?s:e>30?s|0x7bff:s|e<<10|b>>>13&0x3ff; };
  function suelo(p){ for(let j=0,o=0;j<GH;j++) for(let i=0;i<GH;i++){ const x=((i+.5)/GH*2-1)*GR, z=((j+.5)/GH*2-1)*GR; half[o]=half[o+1]=half[o+2]=half[o+3]=aH(heightAt(p.x+x,p.z+z)-p.y); o+=4; } gt.needsUpdate=true; }
  const U={tN:{value:null},tG:{value:gt},tDepth:{value:null},uRes:{value:new THREE.Vector2()},cNear:{value:.1},cFar:{value:1000},iP:{value:new THREE.Matrix4()},iV:{value:new THREE.Matrix4()},uC:{value:new THREE.Vector3()},uP:{value:new THREE.Vector3()},
    uSun:{value:new THREE.Vector3(.3,1,.2)},uDay:{value:1},uT:{value:0},uH:{value:1},uR:{value:1},uS:{value:1},uG:{value:1},uK:{value:1},uHeat:{value:1},uA:{value:1},uDu:{value:1},uFog:{value:new THREE.Color()},uFr:{value:new THREE.Vector2(600,2500)}};
  const mat=new THREE.ShaderMaterial({uniforms:U,defines:{PASOS:80},depthTest:false,depthWrite:false,blending:THREE.NoBlending,vertexShader:'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader:`precision highp sampler3D; uniform sampler3D tN; uniform sampler2D tG; uniform sampler2D tDepth; uniform vec2 uRes; uniform float cNear; uniform float cFar; uniform mat4 iP; uniform mat4 iV; uniform vec3 uC; uniform vec3 uP;
      uniform vec3 uSun; uniform float uDay; uniform float uT; uniform float uH; uniform float uR; uniform float uS; uniform float uG; uniform float uK; uniform float uHeat; uniform float uA; uniform float uDu; uniform vec3 uFog; uniform vec2 uFr; varying vec2 u;
      float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
      float col(vec3 q,float det){ float n=texture(tN,q).g; if(det>.5) n=n*.74+texture(tN,q*3.17+.37).g*.26; return n; }        // coliflor
      // distancia aproximada (sin ruido) a cada cuerpo
      float dCap(vec3 p){ float q=length(p.xz), y=p.y-uH; float to=length(vec2(q-uR*.6,y*mix(1.,1.12,uK)))-uR*.4, d=length(vec2(q,y*(y>0.?mix(1.,1.5,uK):mix(1.,2.7,uK))))-uR*.84; return smin(to,d,uR*.22); }
      float wS(float h){ return uS*(.86+1.5*exp(-h*11.)+1.15*smoothstep(.66,1.,h)); }
      float dSte(vec3 p){ float h=clamp(p.y/uH,0.,1.); return max(length(p.xz)-wS(h),p.y-uH*1.02); }
      float gA(vec2 p){ return texture2D(tG,p/${(GR*2).toFixed(1)}+.5).x; }
      vec2 dPol(vec3 p){ float g=gA(p.xz); if(p.y-g>105.) return vec2((p.y-g-85.)*.75,0.); float bo=texture(tN,vec3(p.xz/950.,.31)).r+.35*texture(tN,vec3(p.xz/310.,.7)).r; float q=length(p.xz)*(.72+.42*bo), k=q/uG, hs=uDu*(10.+26.*smoothstep(.2,.86,k)+22.*exp(-q/(uS*2.2)))*(1.-smoothstep(.84,1.06,k))*(1.-smoothstep(45.,110.,g)); return vec2(max((p.y-g-hs)*.75,q-uG*1.08),hs); }
      // densidad: x = cuánto humo, y = brasa (0..1), z = clase (0 polvo, 1 columna, 2 casquete); dist = avance seguro
      float gN=.5;                                                                                     // ruido del último punto: las grietas quedan más oscuras aun a la sombra
      vec3 dens(vec3 p,float det,out float dist){ vec3 o=vec3(0.); dist=1e4;
        float a=uR*.36, d=dCap(p); dist=d-a*.42; if(d<a*.45){ vec3 q=vec3(p.x,p.y-uH,p.z)/uR*.8+vec3(0.,-uT*.012,uT*.006); q+=(texture(tN,q*.7+uT*.004).r-.5)*.16; float n=col(q,det), s=(-d+a*(n-.56)*1.5)/a, r=clamp(s*4.5,0.,1.);
            if(r>0.) o=vec3(r,uHeat*smoothstep(-.18,.55,-d/a)*mix(1.2,.62,smoothstep(-.35,.45,(p.y-uH)/uR))*(1.75-n*1.35),2.); if(det>.5) gN=n; }
        float w=wS(clamp(p.y/uH,0.,1.)); a=w*.8; d=dSte(p); dist=min(dist,d-a*.42); if(d<a*.45){ float an=uT*.05+p.y*.006, ca=cos(an), sa=sin(an); vec3 q=vec3(p.x*ca-p.z*sa,p.y*.8-uT*7.-uH*.3,p.x*sa+p.z*ca)/(uS*4.2); float n=col(q,det), s=(-d+a*(n-.52)*1.9)/a, r=clamp(s*3.6,0.,1.); if(r>o.x&&det>.5) gN=n; if(r>o.x) o=vec3(r,uHeat*.85*smoothstep(-.1,.7,-d/a)*(.45+.55*smoothstep(.35,1.,p.y/uH)),1.); }
        vec2 e=dPol(p); a=e.y*.55+5.; dist=min(dist,e.x-a*.35); if(e.x<a*.4&&e.y>.5){ vec3 q=p/(uG+90.)*3.1; q.y*=1.5; q.y-=uT*.01; q+=(vec3(texture(tN,p/790.).r,texture(tN,p/610.+.4).r,texture(tN,p/700.+.8).r)-.5)*.75; float n=mix(col(q,det),texture(tN,q*.43+.2).g,.16), s=(-e.x+a*(n-.58)*1.7)/a, r=clamp(s*2.6,0.,1.)*uDu; if(r>o.x&&det>.5) gN=n; if(r>o.x) o=vec3(r,uHeat*.5*exp(-length(p.xz)/(uS*2.5)),0.); }
        return o; }
      float cap1(vec3 p){ float d; return dens(p,0.,d).x; }
      vec3 brasa(float h){ vec3 c=mix(vec3(.30,.035,.008),vec3(1.,.27,.035),smoothstep(.12,.45,h)); c=mix(c,vec3(1.1,.62,.2),smoothstep(.45,.85,h)); return mix(c,vec3(1.25,1.12,.86),smoothstep(.85,1.35,h)); }
      void main(){ gl_FragColor=vec4(0.); vec4 f=iP*vec4(u*2.-1.,1.,1.); vec3 v=normalize(f.xyz/f.w), rd=normalize((iV*vec4(v,0.)).xyz), ro=uC-uP;
        float z=texture2D(tDepth,u).x, tM=z>=.99999?1e5:cNear*cFar/(cFar-z*(cFar-cNear))/max(.05,-v.z);
        // caja que lo contiene
        vec3 b0=vec3(-uG*1.1-20.,-70.,-uG*1.1-20.), b1=vec3(uG*1.1+20.,uH+uR*1.05,uG*1.1+20.); b0.xz=min(b0.xz,vec2(-uR*1.25)); b1.xz=max(b1.xz,vec2(uR*1.25));
        vec3 ir=1./rd, t0=(b0-ro)*ir, t1=(b1-ro)*ir, mn=min(t0,t1), mx=max(t0,t1); float ta=max(max(mn.x,mn.y),max(mn.z,0.)), tb=min(min(mx.x,mx.y),min(mx.z,tM)); if(ta>=tb) return;
        float j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))), t=ta, T=1.; vec3 C=vec3(0.); float tz=0., tw=0.; bool pr=true;
        vec3 S=normalize(uSun), sc=vec3(1.,.95,.87)*uDay*1.18, am1=mix(uFog,vec3(.88,.98,1.14)*dot(uFog,vec3(.33)),.5)*(.86+.1*uDay), am0=uFog*vec3(.52,.47,.43);
        float mie=.62+.5*pow(max(dot(rd,S),0.),5.);
        for(int i=0;i<PASOS;i++){ if(t>=tb||T<.02) break; vec3 p=ro+rd*t; float d; vec3 D=dens(p,1.,d); float gr=mix(.5,1.5,smoothstep(.38,.78,gN));
          float fi=D.z>1.5?uR*.05:D.z>.5?uS*.22:6.5; fi=max(fi,t*.006);
          if(D.x<=.004){ t+=max(d*.85,fi*(pr?j*.7+.3:.8)); pr=false; continue; }
          float sg=D.x*(D.z>1.5?9./uR:D.z>.5?3.2/uS:.05*uDu), al=1.-exp(-sg*fi);
          // cuánto sol llega: lo que falta atravesar hacia arriba
          float o=0., l=fi*.9; for(int k=0;k<4;k++){ vec3 q=p+S*l*(1.+j*.3); o+=cap1(q)*l; l*=1.75; } o*=D.z>1.5?5.5/uR:D.z>.5?2./uS:.035;
          float lu=exp(-o*1.25)*.86+exp(-o*.3)*.14, up=clamp(D.z>1.5?(p.y-uH)/uR+.55:D.z>.5?p.y/uH*.6+.2:.4+p.y*.01,0.,1.), hu=1.-.38*D.x;
          vec3 al0=D.z>1.5?mix(vec3(.80,.72,.64),vec3(.95,.92,.88),smoothstep(3.,14.,uT)):D.z>.5?vec3(.78,.72,.65):vec3(.74,.67,.58);
          vec3 c=al0*(sc*lu*mie*1.25+mix(am0,am1,up)*hu*gr);
          float h=D.y*(1.05-.35*D.x); c=mix(c,c*.4,smoothstep(.05,.5,h)*.6)+brasa(h)*smoothstep(.1,.5,h)*1.1;
          c+=vec3(1.,.42,.12)*uHeat*.13*(D.z>1.5?1.:exp(-max(0.,uH*.8-p.y)/(uR*1.2)));                     // la bola de fuego ilumina lo de alrededor
          C+=c*al*T; tz+=t*al*T; tw+=al*T; T*=1.-al; t+=fi; }
        float A=(1.-T); if(A<.004) return; float di=tz/max(tw,.001), fo=smoothstep(uFr.x,uFr.y,di)*(1.-smoothstep(20.,200.,ro.y+rd.y*di))*.6; C=mix(C,uFog*A,fo);
        gl_FragColor=vec4(C*uA,A*uA); }`});
  const luz=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'), g=x.createRadialGradient(64,64,0,64,64,64); for(let i=0;i<=10;i++){ const u=i/10; g.addColorStop(u,`rgba(255,${250-u*40|0},${240-u*110|0},${(Math.pow(1-u,2.6)).toFixed(3)})`); } x.fillStyle=g; x.fillRect(0,0,128,128); return new THREE.CanvasTexture(c); })();   // resplandor sin borde
  const sc=new THREE.Scene(), cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1), Q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat); Q.frustumCulled=false; sc.add(Q);
  let cur=null, rt=null, listo=false; const V=new THREE.Vector3(), FC=new THREE.Color(0xffd9a8), F2=new THREE.Color(0xff7a28);
  // si el cuadro pasa de 27 ms con el hongo en pantalla se dibuja más chico (hasta la mitad); VOL.ms = promedio
  let fre=1, tA=0, nF=0; const mide=()=>{ const t=performance.now(), d=t-tA; tA=t; if(d>400) return; VOL.ms+=(d-VOL.ms)*.1; if(++nF>=15){ nF=0; if(VOL.ms>27&&fre>.5) fre=Math.max(.5,fre*.8); } };
  const usa=()=>VOL.on&&HR.on&&HR.ok;
  // lo llama particulas.js con la profundidad ya copiada: devuelve la imagen chica para pegar
  VOL.activo=()=>!!cur&&usa(); VOL.dibuja=(render,c,dep,w,h)=>{ mide(); const baja=gfx==='baja'||gfx==='retro'||window.MOVIL, H0=VOL.alto||(baja?216:gfx==='ultra'?480:gfx==='alta'?400:320)*fre, k=Math.min(1,H0/h), a=Math.max(2,Math.round(w*k)), b=Math.max(2,Math.round(h*k)); if(!rt||rt.width!==a||rt.height!==b){ if(rt) rt.dispose(); rt=new THREE.WebGLRenderTarget(a,b,{depthBuffer:false,minFilter:THREE.LinearFilter}); rt.texture.encoding=renderer.outputEncoding; }
    const P=VOL.pasos||(baja?56:88); if(mat.defines.PASOS!==P){ mat.defines.PASOS=P; mat.needsUpdate=true; }
    U.tDepth.value=dep; U.uRes.value.set(a,b); U.cNear.value=c.near; U.cFar.value=c.far; U.iP.value.copy(c.projectionMatrix).invert(); U.iV.value.copy(c.matrixWorld); U.uC.value.setFromMatrixPosition(c.matrixWorld);
    renderer.setRenderTarget(rt); renderer.setClearColor(0,0); renderer.clear(); render.call(renderer,sc,cam); return rt; };
  HR.vol=VOL;
  function step(C){ const t=C.age, e=x=>1-Math.exp(-t/x), p=C.g.position; U.uP.value.copy(p); U.uT.value=t; U.uH.value=34+335*e(4.4); U.uR.value=30+142*e(4.6); U.uS.value=13+24*e(3.6); U.uG.value=36+300*e(2.4); U.uK.value=Math.min(1,Math.max(0,(t-.5)/4.5)); U.uK.value*=U.uK.value*(3-2*U.uK.value);
    U.uHeat.value=1.5*Math.exp(-t/4.2); U.uA.value=Math.min(1,t*6)*(t<28?1:Math.max(0,1-(t-28)/11)); U.uDu.value=Math.min(1,t*1.4)*Math.max(.25,1-Math.max(0,t-8)/32);
    try{ U.uSun.value.copy(sun.position).sub(sun.target?sun.target.position:V.set(0,0,0)).normalize(); U.uDay.value=Math.min(1,sun.intensity); }catch(e){}
    if(scene.fog&&scene.fog.color){ U.uFog.value.copy(scene.fog.color); if(scene.fog.far) U.uFr.value.set(scene.fog.near,scene.fog.far); }
    C.L.intensity=3.4*Math.exp(-t/2.4); C.L.color.copy(FC).lerp(F2,Math.min(1,t/3.5)); }      // antes 16 y naranja fijo: el suelo quedaba amarillo flúo
  const _nc=nukeCloud; nukeCloud=function(p){ const C=_nc.apply(this,arguments); cur=null; if(!usa()) return C; avanza(1e4); suelo(p); HONGO.im.visible=false;
    C.parts=C.parts.filter(q=>{ if(q.k==='ball'||q.k==='ball2'){ q.m.material.map=luz; return true; } C.g.remove(q.m); q.m.material.dispose(); return false; }); cur=C; step(C); VOL.barre(); return C; };
  const _an=animNukeCloud; animNukeCloud=function(C,dt){ _an.apply(this,arguments); if(cur===C){ if(!usa()){ HONGO.im.visible=true; cur=null; return; } if(C.done) cur=null; else step(C); } };
  { const _cn=callNuke; callNuke=function(){ const r=_cn.apply(this,arguments); if(!tex) gen=gen||ruido(); return r; }; }
  // el humo suelto (explosión común, tanques que revientan) se pintaba encima del volumen como bolas negras: adentro del polvo no sale los primeros 12 s
  { const _p=puff, dentro=(x,z)=>{ const c=cur.g.position; return Math.hypot(x-c.x,z-c.z)<345; }; puff=function(p){ if(cur&&cur.age<12&&dentro(p.x,p.z)) return; return _p.apply(this,arguments); }; VOL.barre=()=>HR.barre&&HR.barre(q=>dentro(q.x,q.z)); }
  // mientras viene el avión: el ruido de a 2 ms por cuadro y después el programa (así no hay tirón al detonar)
  { const _u=updateNuke; updateNuke=function(dt){ if(nuke&&usa()&&!nuke.cloud){ if(!tex) avanza(2); else if(!listo){ listo=true; try{ renderer.compile(sc,cam); }catch(e){} } } return _u.apply(this,arguments); }; }
  { const _cb=clearBattle; clearBattle=function(){ cur=null; HONGO.im.visible=true; return _cb.apply(this,arguments); }; }
})();
