/* ---------- Suelo con relieve (30/12/2026, paso 2 del plan de gráficos con Sebastián) ----------
   Va después de realismo.js. Envuelve `groundDetail` (02-escena.js), que lo piden los dos generadores de mapas. En Alta y Ultra (WebGL2) el terreno cambia su
   material Lambert por uno Phong que calcula la luz por píxel; en Media, Baja, Retro y celular queda el de siempre.
   · El color lo sigue poniendo el mapa pintado; encima va una foto real según el color y la pendiente: tierra, pasto, arena, roca (paredes, proyectada
     de costado) y barro (manchas en la tierra; más con lluvia). Capas en img/suelo/capas*.webp, hechas con herramientas/suelo/fotos.py.
   · Las capas se mezclan por altura: el pasto asoma entre los terrones en vez de fundirse parejo. Cada una se lee dos veces, girada y a otra escala,
     mezcladas con manchas grandes, para que no se note la repetición.
   · Ultra: además profundidad (parallax) hasta 26 m: los terrones y huecos se corren según desde dónde se mira.
   · Lluvia: tierra oscura y brillante, y charcos en los huecos de lo llano que reflejan el cielo.
   · Entre 70 y 170 m se funde con el detalle viejo.
   Consola: SUELO.on=false; SUELO.pone() = como antes; SUELO.U = valores. */
(()=>{
  const WG2=!!renderer.capabilities.isWebGL2, N=1024, CAPAS=5;
  const U={tG:{value:null},tN:{value:null},uMoj:{value:0},uPar:{value:1},uRel:{value:1}};
  const SU=window.SUELO={on:true,U,listo:false,usa:()=>SU.on&&SU.listo&&WG2&&!(typeof MOVIL!=='undefined'&&MOVIL)&&(gfx==='alta'||gfx==='ultra')};
  const PARES=[]; let pidio=false;                                                    // [viejo, nuevo] de los mapas armados
  function carga(){ if(pidio||!WG2) return; pidio=true;
    const una=n=>new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>{ try{ const c=document.createElement('canvas'); c.width=N; c.height=N*CAPAS; const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(i,0,0);
        const t=new THREE.DataTexture2DArray(new Uint8Array(x.getImageData(0,0,N,N*CAPAS).data.buffer),N,N,CAPAS); t.format=THREE.RGBAFormat; t.type=THREE.UnsignedByteType; t.wrapS=t.wrapT=THREE.RepeatWrapping;
        t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=Math.min(8,ANISO); t.needsUpdate=true; ok(t); }catch(e){ no(e); } };
      i.onerror=no; i.src='img/suelo/'+n+'.webp'+(window.GAME_V?'?v='+GAME_V:''); });
    Promise.all([una('capas'),una('capas_n')]).then(([a,b])=>{ U.tG.value=a; U.tN.value=b; SU.listo=true; pone(); }).catch(e=>console.warn('suelo',e)); }
  const PARS=`#include <common>
varying vec3 vWp; varying float vNy; varying vec3 vNw; uniform sampler2D sD; uniform highp sampler2DArray tG,tN; uniform float uMoj,uPar,uRel;
// una capa vista desde arriba: dos lecturas (la segunda girada y a otra escala) mezcladas con manchas; w = altura
void sCapa(vec2 p,vec2 gx,vec2 gy,float c,float e,float m,out vec3 col,out vec3 nh){
 const mat2 R=mat2(.7986,.6018,-.6018,.7986); vec2 a=p/e, b=R*p/(e*1.37)+.37; vec2 bx=R*gx/(e*1.37), by=R*gy/(e*1.37);
 vec3 n1=textureGrad(tN,vec3(a,c),gx/e,gy/e).rgb, n2=textureGrad(tN,vec3(b,c),bx,by).rgb; float k=smoothstep(.35,.65,m+(n2.b-n1.b)*.25);
 col=mix(textureGrad(tG,vec3(a,c),gx/e,gy/e).rgb,textureGrad(tG,vec3(b,c),bx,by).rgb,k);
 n1.xy=n1.xy*2.-1.; n2.xy=n2.xy*2.-1.; n1.y=-n1.y; n2.y=-n2.y; n2.xy=n2.xy*R; nh=vec3(mix(n1.xy,n2.xy,k),mix(n1.b,n2.b,k)); }`;
  const CUERPO=`#include <map_fragment>
 vec3 sNw=normalize(vNw); float sMoj=0., sCh=0., sFar=0.;
 { vec3 c=diffuseColor.rgb; float dist=distance(vWp,cameraPosition), lum=dot(c,vec3(.333)), sat=max(max(c.r,c.g),c.b)-min(min(c.r,c.g),c.b);
   float gr=clamp((c.g-max(c.r,c.b)*.95)*12.,0.,1.), br=clamp((lum-.52)*5.,0.,1.), arn=clamp((lum-.44)*7.,0.,1.), gris=(1.-smoothstep(.035,.085,sat))*(1.-gr*smoothstep(.02,.05,sat));
   vec4 vf=texture2D(sD,vWp.xz*.043+.37); float pend=smoothstep(.89,.68,vNy);
   vec4 vn=texture2D(sD,vWp.xz*.31); float d=mix(mix(vn.r,vn.b,br),vn.g,gr)*(.6+.4*vf.r/.6);
   d=mix(d,texture2D(sD,vec2(vWp.x+vWp.z,vWp.y)*.33).a,smoothstep(.82,.55,vNy)); d=mix(.6,d,clamp(1.25-dist/160.,.35,1.));
   vec3 viejo=c*d*1.42; sFar=1.-smoothstep(70.,170.,dist);
   vec2 gx=dFdx(vWp.xz), gy=dFdy(vWp.xz); vec3 ax=dFdx(vWp), ay=dFdy(vWp);
   if(sFar>0.){
     float ma=texture2D(sD,vWp.xz*.0071).r, mb=texture2D(sD,vWp.zx*.019+.2).r, mz=clamp((mb-.6)*3.4+.5,0.,1.), mm=clamp((ma*.6+mb*.4-.6)*4.+.5,0.,1.);
     float barro=clamp(mm*1.7-.75+uMoj*.55,0.,1.)*(1.-gris), lC=mix(0.,4.,step(.5,barro)), eC=2.8;
     float niv=gris*smoothstep(.62,.74,lum), gv=max(gr,clamp((c.g-c.r*.92)*16.,0.,1.)*clamp((c.g*.9-c.b)*16.,0.,1.))*(1.-gris);                    // pasto seco o amarillento también es pasto
     vec3 W=vec3((1.-gv)*(1.-max(arn,gris)),gv,(1.-gv)*max(arn,gris));                                // tierra/barro, pasto, arena (también asfalto y nieve)
     vec2 p=vWp.xz;
#ifdef S_PAR
     float cerca=(1.-smoothstep(15.,26.,dist))*uPar*(1.-pend);
     if(cerca>0.){ vec3 v=normalize(cameraPosition-vWp); float ly=W.y>max(W.x,W.z)?1.:W.z>W.x?2.:lC, e=ly==1.?3.6:ly==2.?2.4:eC, hp=(ly==1.?.035:ly==2.?.02:ly==4.?.11:.07)*cerca;
       vec2 paso=-v.xz/max(v.y,.22)*hp/10.; float z=1., h=0., hA=1.; for(int i=0;i<10;i++){ h=textureGrad(tN,vec3(p/e,ly),gx/e,gy/e).b; if(h>=z) break; hA=h; z-=.1; p+=paso; }
       if(h>z){ float q=(h-z)/max(h-z+(z+.1-hA),1e-4); p-=paso*q; } }
#endif
     vec3 cc=vec3(0.), nn=vec3(0.), a, b; float ws=0.; 
     // mezcla por altura: gana lo que está más alto en ese punto
     vec3 cT=vec3(0.),nT=vec3(0.),cP=vec3(0.),nP=vec3(0.),cA=vec3(0.),nA=vec3(0.); vec3 H=vec3(-1.);
     if(W.x>.01){ float bb=smoothstep(.35,.65,barro); if(bb<1.){ sCapa(p,gx,gy,0.,eC,mz,cT,nT); } if(bb>0.){ sCapa(p,gx,gy,4.,eC,mz,a,b); cT=mix(cT,a,bb); nT=mix(nT,b,bb); } H.x=W.x+nT.z*.5; }
     if(W.y>.01){ sCapa(p,gx,gy,1.,3.6,mz,cP,nP); cP*=mix(.62,1.25,smoothstep(.42,.78,texture2D(sD,p*.11).g*.6+texture2D(sD,p.yx*.037).r*.4)); nP.xy*=1.5; H.y=W.y+nP.z*.5; }
     if(W.z>.01){ sCapa(p,gx,gy,2.,2.4,mz,cA,nA);
       float cas=smoothstep(.4,.75,mm*.5+mz*.5)*(1.-gris); if(cas>0.){ sCapa(p,gx,gy,0.,3.3,mm,a,b); cas*=mix(.35,.85,b.z); cA=mix(cA,a,cas); nA=mix(nA,b,cas); }   // cascajo en la arena
       cA=mix(cA,vec3(dot(cA,vec3(.333))),gris); nA.xy*=mix(1.,.55,gris); cA=mix(cA,vec3(.5),niv*.75); H.z=W.z+nA.z*.5; }
     float top=max(H.x,max(H.y,H.z))-.22; vec3 w=max(H-top,0.); w/=w.x+w.y+w.z; cc=cT*w.x+cP*w.y+cA*w.z; nn=nT*w.x+nP*w.y+nA*w.z;
     vec3 nr=vec3(nn.x,0.,nn.y)*mix(1.15,.8,w.y);
     if(pend>0.){ vec3 g=abs(sNw); float kx=smoothstep(-.12,.12,g.x-g.z); vec2 pz=vec2(vWp.x,-vWp.y)/4., px=vec2(vWp.z,-vWp.y)/4.; vec3 c1=vec3(0.),n1=vec3(0.),c2=vec3(0.),n2=vec3(0.);
       if(kx<1.){ vec2 q=vec2(ax.x,-ax.y)/4., r=vec2(ay.x,-ay.y)/4.; c1=textureGrad(tG,vec3(pz,3.),q,r).rgb; n1=textureGrad(tN,vec3(pz,3.),q,r).rgb; }
       if(kx>0.){ vec2 q=vec2(ax.z,-ax.y)/4., r=vec2(ay.z,-ay.y)/4.; c2=textureGrad(tG,vec3(px,3.),q,r).rgb; n2=textureGrad(tN,vec3(px,3.),q,r).rgb; }
       vec3 cR=mix(c1,c2,kx), nR=mix(n1,n2,kx); float hR=nR.b; vec3 rr=mix(vec3(nR.x*2.-1.,nR.y*2.-1.,0.),vec3(0.,nR.y*2.-1.,nR.x*2.-1.),kx);
       float k=smoothstep(.3,.7,pend+(hR-nn.z)*.35)*step(.001,pend); cc=mix(cc,cR,k); nn.z=mix(nn.z,hR,k); nr=mix(nr,rr*1.1,k); }
     float cv=1.-smoothstep(18.,75.,dist);                                                              // de lejos, menos contraste
     vec3 nuevo=c*mix(vec3(1.),cc*2.,mix(.55,.8,cv))*.86*(.8+.34*nn.z*mix(.7,1.,cv)+.05*(1.-cv))*(1.+((ma-.6)*.9+(mb-.6)*.55)*(1.-.6*w.y-.5*w.z));
     // mojado: más oscuro y brillante; charcos en los huecos de lo llano
     sMoj=uMoj*(1.-.45*w.y); sCh=uMoj*smoothstep(.985,.996,vNy)*smoothstep(.12,-.1,nn.z-(mm*1.3-.86)-.06*uMoj)*(1.-w.y*.75);
     nuevo*=mix(1.,.62,sMoj*.8); nuevo=mix(nuevo,c*vec3(.34,.33,.31),sCh);
     float nk=uRel*mix(.35,.8,cv)*(1.-smoothstep(60.,150.,dist))*(1.-sCh); sNw=normalize(sNw+nr*nk);
     diffuseColor.rgb=mix(viejo,nuevo,sFar); sMoj*=sFar; sCh*=sFar;
   } else diffuseColor.rgb=viejo;
 }`;
  function relieve(viejo){ const m=new THREE.MeshPhongMaterial({map:viejo.map,specular:0xffffff,shininess:20}); m.defines={S_PAR:1}; m.extensions={derivatives:true}; m.userData.suelo=1;
    m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U); sh.uniforms.sD={value:sueloTex()};
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp; varying float vNy; varying vec3 vNw;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\n vWp=(modelMatrix*vec4(transformed,1.)).xyz; vNw=normalize(mat3(modelMatrix)*objectNormal); vNy=vNw.y;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>',PARS).replace('#include <map_fragment>',CUERPO)
        .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize((viewMatrix*vec4(sNw,0.)).xyz);')
        .replace('#include <lights_phong_fragment>',`#include <lights_phong_fragment>
 material.specularColor=vec3(mix(.012,.16,sMoj)+sCh*.5); material.specularShininess=mix(12.,55.,sMoj)+sCh*260.;
#ifdef USE_FOG
 { float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.); totalEmissiveRadiance+=fogColor*(sCh*(.12+.75*fr)+sMoj*.12*fr); }
#endif`); };
    m.customProgramCacheKey=()=>'suelo-relieve'+(m.defines.S_PAR?'P':''); return m; }
  // cambia el material de todo el terreno que está puesto en el mapa
  function pone(){ const u=SU.usa(); for(let i=PARES.length-1;i>=0;i--){ const P=PARES[i]; let n=0;
      if(u){ if(!P[1]) P[1]=relieve(P[0]); const ul=gfx==='ultra'; if(!!P[1].defines.S_PAR!==ul){ if(ul) P[1].defines.S_PAR=1; else delete P[1].defines.S_PAR; P[1].needsUpdate=true; } }
      const de=u?P[0]:P[1], a=u?P[1]:P[0]; worldGroup.traverse(o=>{ if(o.isMesh&&(o.material===de||o.material===a)){ o.material=a; n++; } });
      if(!n&&i<PARES.length-1) PARES.splice(i,1); } }                                 // mapas que ya no están
  SU.pone=pone;
  // huellas: marca de los dientes de la oruga y bordes comidos (en vez de una franja lisa)
  let hu=null; const huella=()=>hu||(hu=(()=>{ const c=document.createElement('canvas'); c.width=64; c.height=128; const x=c.getContext('2d'), D=x.createImageData(64,128), R=mulberry0(77);
    for(let j=0;j<128;j++) for(let i=0;i<64;i++){ const u=Math.abs(i-31.5)/32, f=(j/128*6)%1, b=f>.12&&f<.5?1:.52, e=Math.min(1,Math.max(0,(.98-u)*5+(R()-.5)*.5)), k=(j*64+i)*4, v=255*b*e*(.8+.25*R())*(u<.1?.75:1); D.data[k]=D.data[k+1]=D.data[k+2]=Math.min(255,v); D.data[k+3]=255; }
    x.putImageData(D,0,0); const t=new THREE.CanvasTexture(c); t.anisotropy=Math.min(8,ANISO); return t; })());
  const _tk=tracksMesh; tracksMesh=function(){ const M=_tk(), a=SU.usa()?huella():null; if(M.material.alphaMap!==a){ M.material.alphaMap=a; const u=M.material.userData; if(u.op0===undefined) u.op0=M.material.opacity; M.material.opacity=a?Math.min(.95,u.op0*2.1):u.op0; M.material.needsUpdate=true; } return M; };
  const _gd=groundDetail; groundDetail=function(mat){ const m=_gd(mat); PARES.push([m,null]); if(gfx==='alta'||gfx==='ultra') carga(); return m; };
  const _bw=buildWorld; buildWorld=function(){ const r=_bw.apply(this,arguments); pone(); return r; };
  const _ag=applyGfx; applyGfx=function(){ const r=_ag.apply(this,arguments); if(gfx==='alta'||gfx==='ultra') carga(); pone(); return r; };
  const _aw=applyWeather; applyWeather=function(){ const r=_aw.apply(this,arguments); U.uMoj.value=WX&&WX.rain&&!WX.snow?Math.min(1,.8+.15*WX.rain):0; return r; };
})();
