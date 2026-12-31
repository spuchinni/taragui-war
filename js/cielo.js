/* ---------- Cielo (pedido de Sebastián: "el cielo me gustaría mejorarlo") ----------
   Un domo con un solo shader: degradé del horizonte (el color de la niebla del mapa y el clima, scene.background) al cenit,
   resplandor del sol (o de la luna), nubes que se mueven (ruido fbm) con su cobertura según el clima, y estrellas de noche.
   Abajo del horizonte usa el color de la niebla, así el terreno lejano se funde igual que antes. Barato: una malla y nada más. */
const SKY_P={dia:{z:0x3f73c0,c:.5,cc:0xf6f6f2},tarde:{z:0x45568c,c:.4,cc:0xffcfa8},noche:{z:0x02040a,c:.5,cc:0x1a2130,st:1},
  niebla:{z:null,c:0,cc:0xd0d4d2},lluvia:{z:0x596168,c:.92,cc:0x6c7278},nieve:{z:0x9ca6ae,c:.88,cc:0xc8ccd0},tormenta:{z:0x05080b,c:.95,cc:0x181c20}};
const skyMat=new THREE.ShaderMaterial({depthWrite:false,depthTest:false,side:THREE.BackSide,fog:false,
  uniforms:{hor:{value:new THREE.Color()},zen:{value:new THREE.Color()},cc:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3(0,1,0)},sunCol:{value:new THREE.Color()},
    cov:{value:.3},t:{value:0},stars:{value:0},fino:{value:0}},
  vertexShader:`varying vec3 vDir; void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`precision highp float;
    uniform vec3 hor,zen,cc,sunDir,sunCol; uniform float cov,t,stars,fino; varying vec3 vDir;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y); }
    float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
    /* Noche (31/12/2026, Sebastián: "el cielo de noche es muy dibujado"): cada estrella es un punto redondo en su propia celda, con brillo y color según una ley
       realista (muchísimas débiles, muy pocas brillantes), titilan más cerca del horizonte, Vía Láctea con manchas oscuras, y luna con mares, fase y halo */
    float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
    vec3 capa(vec3 d,float k,float cant,float r0){ vec3 a=abs(d); vec2 q; float c; if(a.x>a.y&&a.x>a.z){ q=d.yz/a.x; c=d.x>0.?1.:2.; } else if(a.y>a.z){ q=d.xz/a.y; c=d.y>0.?3.:4.; } else { q=d.xy/a.z; c=d.z>0.?5.:6.; }
      q=q*k; vec2 i=floor(q); vec3 s=vec3(i,c*17.); if(h3(s)>cant) return vec3(0.); vec2 o=vec2(h3(s+3.1),h3(s+7.7))*.6+.2; float b=h3(s+11.3), m=pow(b,12.)*1.5+b*b*.10; float e=length(fract(q)-o)/r0, tc=h3(s+19.);
      m*=1.-.45*(1.-smoothstep(.1,.6,d.y))*(.5+.5*sin(t*(5.+tc*7.)+b*90.)); return mix(vec3(.72,.82,1.),mix(vec3(1.),vec3(1.,.78,.55),smoothstep(.72,1.,tc)),smoothstep(.0,.45,tc))*m*(exp(-e*e*2.2)+pow(b,30.)*exp(-e*.9)*.35); }
    vec3 noche(vec3 d){ if(fino<.5) return capa(d,58.,.30,.15);   /* Media y Baja: solo las estrellas */
      vec3 L=normalize(vec3(.35,.42,-.84)); float bz=dot(d,L), nb=n3(d*3.2)*.55+n3(d*8.)*.3+n3(d*21.)*.15, vl=exp(-bz*bz*13.)*smoothstep(.22,.85,nb+.12), hu=smoothstep(.46,.72,n3(d*5.+9.)*.6+n3(d*13.)*.4)*exp(-bz*bz*60.);
      vec3 v=mix(vec3(.10,.12,.18),vec3(.19,.16,.15),exp(-bz*bz*40.))*vl*(1.-hu*.8)*.62; return v+capa(d,58.,.30,.13)+capa(d.zxy,150.,.16+vl*.5,.25)*.42; }
    vec3 luna(vec3 d,float tapa){ float c=dot(d,sunDir), R=.021; vec3 o=vec3(0.); float g=acos(clamp(c,-1.,1.)); o+=vec3(.62,.72,.95)*(exp(-g*7.)*.10+exp(-g*32.)*.24);
      if(c>0.&&g<R*1.08){ vec3 u=normalize(cross(sunDir,vec3(0.,1.,0.))), w=cross(u,sunDir); vec2 p=vec2(dot(d,u),dot(d,w))/R; float r=length(p), z=sqrt(max(0.,1.-r*r)); vec3 N=vec3(p,z);
        float mar=smoothstep(.42,.62,n3(N*2.1+4.)*.65+n3(N*5.)*.35), cr=n3(N*14.)*.5+n3(N*30.)*.5, lu=smoothstep(-.06,.35,dot(N,normalize(vec3(.75,.25,.45)))); o+=vec3(.98,.96,.90)*(.60-mar*.30-(cr-.5)*.2)*(lu*.95+.03)*smoothstep(1.04,.97,r)*tapa; }
      return o; }
    float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
    void main(){ vec3 d=normalize(vDir); float y=d.y;
      vec3 col=mix(hor,zen,pow(clamp(y,0.,1.),.5));
      float sd=max(dot(d,sunDir),0.), nube=0.; if(stars>0.){ if(y>0.) col+=noche(d)*stars*smoothstep(.0,.3,y); }
      if(y>0.&&cov>0.){ vec2 uv=d.xz/(y+.1)*1.3+vec2(t*.006,t*.0025); float c=fbm(uv), m=smoothstep(1.-cov,1.-cov+.3,c)*smoothstep(0.,.2,y);
        float lz=.78+.32*n(uv*3.1+5.); if(fino>.5){ vec2 hs=normalize(sunDir.xz-d.xz*max(0.,dot(sunDir.xz,d.xz))+1e-4)*.16; float c2=fbm(uv+hs)*.65+n((uv+hs)*9.)*.06; lz=clamp(.86+(c*.65+n(uv*9.)*.06-c2)*2.6-smoothstep(.25,.75,m)*.16,.52,1.12); m=smoothstep(.02,.98,m); }   // Alta y Ultra: nube con volumen (la cara que da al sol, clara; la panza, gris)
        vec3 cl=cc*lz+sunCol*pow(sd,6.)*.35; if(stars>0.){ float gl=acos(clamp(dot(d,sunDir),-1.,1.)); cl=cc*lz*(.75+.9*exp(-gl*2.2))+vec3(.34,.40,.52)*exp(-gl*7.)*(1.-m*.55); }   /* de noche las nubes se ven por la luna: el borde claro cerca, casi negras lejos */
        nube=m; col=mix(col,cl,m*.94); sd*=1.-m*.85; }
      if(stars>0.){ if(y>0.) col+=luna(d,1.-nube*.93)*(1.-nube*.45); } else col+=sunCol*(pow(sd,10.)*.22+pow(sd,600.)*2.);
      col=mix(hor+sunCol*pow(max(dot(d,sunDir),0.),10.)*.22,col,smoothstep(-.02,.09,y));   // el mismo resplandor que la bruma del terreno (aire-luz.js)
      gl_FragColor=vec4(col,1.); }`});
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(800,32,16),skyMat); skyDome.frustumCulled=false; skyDome.renderOrder=-1e9; scene.add(skyDome);
function skyUpdate(){ const th=document.body.classList.contains('thermal'), menu=state==='menu'||state==='lobby';
  skyDome.visible=!th&&!(typeof hangarOn==='function'&&hangarOn()); if(!skyDome.visible) return;
  const P=SKY_P[menu?'dia':wxKey]||SKY_P.dia, U=skyMat.uniforms;
  skyDome.position.copy(camera.position);
  U.hor.value.copy(scene.background); U.zen.value.set(P.z==null?scene.background.getHex():P.z); if(P.z!=null) U.zen.value.lerp(U.hor.value,.18);
  U.cc.value.set(P.cc); U.cov.value=P.c; U.stars.value=P.st||0; U.fino.value=Q().sh>=2048&&!(typeof MOVIL!=='undefined'&&MOVIL)?1:0; U.t.value=performance.now()/1000;
  const sp=(menu?WXS.dia:WX).sunPos||[40,90,25]; U.sunDir.value.set(sp[0],sp[1],sp[2]).normalize(); U.sunCol.value.copy(sun.color).multiplyScalar(menu?1:Math.min(1,(WX.sun??.85)*1.2)); }
{ const _cu=cullUpdate; cullUpdate=function(){ skyUpdate(); _cu(); }; }
/* 28/12/2026 (pedido de Sebastián: "se ve el cielo como si fuera una esfera/domo"): el cielo es una esfera de 800 m que sigue a TU cámara; las animaciones filman con otra, a
   cientos de metros, y la veían descentrada o desde afuera. cieloEn(cam,dibujar) la centra en la cámara que filma mientras se dibuja y después la devuelve. */
function cieloEn(cam,f){ const p=skyDome.position, x=p.x, y=p.y, z=p.z, sc=skyDome.scale.x; p.copy(cam.position); if(cam.far<820) skyDome.scale.setScalar(cam.far/820); skyDome.updateMatrixWorld();
  try{ return f(); }finally{ p.set(x,y,z); skyDome.scale.setScalar(sc); skyDome.updateMatrixWorld(); } }
