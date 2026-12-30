/* ---------- Lo que se ve por los portones (31/12/2026, pedido de Sebastián: "es muy pobre… quedó muy desincronizado respecto a lo que mejoramos") ----------
   Antes: piso gris liso, cielo de un color y niebla a 30 m. Ahora el cuartel de verdad: cielo con nubes, campo con pasto y tierra, playón de hormigón,
   camino con huellas, barracas de ladrillo, galpón, torre de agua, camiones estacionados, arboledas y cerros al fondo.
   Va antes de hangar-vida.js (que pone los que se mueven: el convoy, la columna, el polígono) y después de hangar.js.
   · Todo quieto y junto: ~20 dibujos. Los materiales llevan userData.c0 para que hangar-real.js no los cambie por los de adentro.
   · El suelo es un solo plano: `SUELO` decide por posición qué es (playón, camino, polígono, pasto). La calle del portón (|z|<12) queda libre: por ahí llega el camión.
   · No poner nada alto en z>30 con |x|<70: taparía el sol que entra por los ventanales (solMapa).
   · Las sombras de afuera son manchas (`mancha`): la sombra de verdad es solo la del lugar del tanque. */
(()=>{
  if(typeof THREE==='undefined'||typeof baseScene!=='function') return;
  const HOR=0xc3cfd6, ZEN=0x4d7fbe, SOL=new THREE.Vector3(.29,.42,.95).normalize(), WT={value:0};
  const flojo=()=>gfx==='baja'||gfx==='retro'||(typeof MOVIL!=='undefined'&&!!MOVIL);
  const c0=m=>{ m.userData.c0=1; return m; }, L=(c,o)=>c0(new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})));
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), G2=THREE.BufferGeometryUtils;
  const caja=(w,h,d,x,y,z,ry)=>{ const g=new THREE.BoxGeometry(w,h,d); if(ry) g.rotateY(ry); g.translate(x,y,z); return g; };
  const cil=(a,b,h,x,y,z,n,rx,rz)=>{ const g=new THREE.CylinderGeometry(a,b,h,n||10); if(rx) g.rotateX(rx); if(rz) g.rotateZ(rz); g.translate(x,y,z); return g; };
  // uv en metros según la cara, para que ladrillos y chapas tengan tamaño real
  const enMetros=(g,k)=>{ if(g.index) g=g.toNonIndexed(); g.computeVertexNormals(); const p=g.attributes.position, n=g.attributes.normal, u=g.attributes.uv; for(let i=0;i<p.count;i++){ const ax=Math.abs(n.getX(i)), ay=Math.abs(n.getY(i)), az=Math.abs(n.getZ(i)); if(ax>az) u.setXY(i,p.getZ(i)*k,p.getY(i)*k); else u.setXY(i,p.getX(i)*k,(ay>.9?p.getZ(i):p.getY(i))*k); } return g; };
  const junta=(R,L1,m,sh)=>{ if(!L1.length) return null; const o=new THREE.Mesh(G2.mergeBufferGeometries(L1.map(g=>g.index?g.toNonIndexed():g)),m); R.add(o); return o; };

  // ---- suelo ----
  function suelo(){ const m=L(0xffffff); m.customProgramCacheKey=()=>'afuera-suelo';
    m.onBeforeCompile=s=>{ s.uniforms.sD={value:sueloTex()}; s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vP=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader='varying vec3 vP; uniform sampler2D sD;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 { vec2 p=vP.xz; float ax=abs(p.x); if(ax<59.9&&p.y>-35.9&&p.y<27.9) discard;   // adentro está el piso de la nave: de lejos se peleaban los dos
   vec4 a=texture2D(sD,p*.31), b=texture2D(sD,p.yx*.047+.3), c=texture2D(sD,p*.0085+.11), e=texture2D(sD,p.yx*.0031+.6);
   float g1=(b.r-.6)*2.2, g2=(c.r-.6)*2.4, g3=(e.r-.6)*2.6;
   // pasto: verde a seco en manchas grandes, con tierra que asoma
   vec3 pa=mix(vec3(.235,.27,.115),vec3(.44,.41,.20),clamp(.42+g2*.55+g3*.5+g1*.3,0.,1.))*(.55+.75*a.g);
   vec3 ti=vec3(.44,.365,.255)*(.55+.72*a.r)*(1.+g1*.35);
   float pel=smoothstep(.62,.95,.5+g2*.7+g1*.45);
   // polígono: tierra removida y pelada hacia el medio; camino: huellas; bordes gastados del playón
   float pol=smoothstep(66.,30.,abs(p.y)+g2*14.)*smoothstep(118.,150.,p.x)*smoothstep(436.,400.,p.x)*(.72+g2*.35);
   float cx=p.x+104.+g3*1.2, cam=1.-smoothstep(5.2,7.2,abs(cx)+g1*1.1);
   float acc=(1.-smoothstep(6.,9.5,abs(p.y)+g1*1.6))*step(ax,150.);
   float tt=clamp(max(max(pel*.7,pol),max(cam,acc)),0.,1.); vec3 q=mix(pa,ti,tt);
   float hu=(smoothstep(.55,.15,abs(abs(abs(cx)-2.4)-.95)))*cam; q*=1.-hu*.3;
   // playón de hormigón: losas de 5 m, juntas con pasto, manchas de aceite y goma
   float bo=max(ax-122.,abs(p.y)-21.)+g1*.5; float pl=(1.-smoothstep(-.25,.3,bo))*step(59.,ax)*step(0.,p.x)+(1.-smoothstep(-.25,.3,max(ax-92.,abs(p.y)-21.)+g1*.5))*step(59.,ax)*step(p.x,0.);
   vec2 jl=abs(fract(p/5.)-.5)*5.; float jd=2.5-max(jl.x,jl.y), jw=max(fwidth(p.x),fwidth(p.y)); float jt=(1.-smoothstep(.02,.07+jw,jd))*min(1.,.12/jw+.25);
   float lo=fract(sin(dot(floor(p/5.),vec2(12.9,78.2)))*43758.5)-.5;
   vec3 ho=vec3(.545,.53,.495)*(.68+.5*a.b)*(1.+g1*.2+g2*.22+lo*.1); ho=mix(ho,vec3(.24,.25,.15)*(.6+a.g*.6),jt*.75);
   ho*=1.-.33*smoothstep(3.6,1.,abs(abs(p.y)-1.5))*smoothstep(.2,.7,.5+g1); ho*=1.-.3*smoothstep(.75,1.,.5+g1*.9-g2*.3);
   q=mix(q,ho,pl); q*=mix(1.,.8,smoothstep(380.,430.,p.x)); q*=mix(.8,1.,smoothstep(0.,2.2,ax-60.));
   diffuseColor.rgb=q*1.32; }`); }; return m; }

  // ---- fondos pintados: cerros lejos y monte adelante ----
  function fondo(R,r,h,capas){ const W=4096, H=256, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); const rn=mulberry0(capas[0].s);
    for(const C of capas){ const f=[]; for(let i=0;i<6;i++) f.push([Math.round(C.f*(1+i*1.35)),rn()*6.28,1/(1+i*.85)]); const y=u=>{ let v=0; for(const [k,p,a] of f) v+=Math.sin(u*6.2832*k+p)*a; return H-(C.y+v*C.a)*H; };
      const g=x.createLinearGradient(0,H*(1-C.y-C.a*2),0,H); g.addColorStop(0,C.c); g.addColorStop(1,C.c2||C.c); x.fillStyle=g;
      if(!C.monte){ x.beginPath(); x.moveTo(0,H); for(let i=0;i<=W;i+=3) x.lineTo(i,y(i/W)); x.lineTo(W,H); x.fill(); }
      else { x.beginPath(); x.moveTo(0,H); for(let i=0;i<=W;i+=4) x.lineTo(i,y(i/W)+6); x.lineTo(W,H); x.fill(); for(let i=0;i<W;i+=2.2){ const Y=y(i/W), q=3+rn()*8; x.globalAlpha=.75; x.fillStyle=C.t[(rn()*C.t.length)|0]; x.beginPath(); x.ellipse(i,Y+rn()*26,q,q*(.6+rn()*.5),0,0,7); x.fill(); } x.globalAlpha=1; } }
    const t=new THREE.CanvasTexture(c); t.wrapS=THREE.RepeatWrapping; t.anisotropy=4; t.premultiplyAlpha=true; const g=new THREE.CylinderGeometry(r,r,h,72,1,true); g.translate(0,h/2-.5,0); const m=new THREE.Mesh(g,c0(new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.BackSide,fog:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}))); m.renderOrder=-10; R.add(m); }

  // ---- árboles: las copas nuevas de follaje.js ----
  function arboles(R,sombras){ const F=window.FOLLAJE; if(typeof SPECIES==='undefined'||typeof treeCrown!=='function') return; const rn=mulberry0(815), P={timbo:[],algarrobo:[],ceibo:[],espinillo:[]}, ks=Object.keys(P);
    const planta=(x,z,s)=>{ const k=rn()<.4?'algarrobo':rn()<.55?'ceibo':rn()<.6?'timbo':'espinillo'; P[k].push([x,z,s*(.8+rn()*.55),rn()*6.28,rn()]); }, menos=flojo()?.5:1;
    for(let i=0;i<150*menos;i++){ const z=-330+rn()*660; planta(-196-Math.pow(rn(),1.5)*150,z,1.35); }                                          // monte detrás del cuartel
    for(let i=0;i<14;i++) planta(-122-rn()*5,-150+i*23+rn()*8+(Math.abs(-150+i*23)<16?26:0),.95);                                            // hilera del camino
    for(const s of [-1,1]){ for(let i=0;i<70*menos;i++) planta(85+rn()*420,s*(72+Math.pow(rn(),1.6)*95),1.25); for(let i=0;i<8;i++) planta(130+rn()*260,s*(50+rn()*14),.75); }     // costados del polígono
    for(let i=0;i<70*menos;i++) planta(500+rn()*70,-190+rn()*380,1.5);
    const cm=L(0xffffff,F?{map:F.tex,alphaTest:.42,vertexColors:true}:{}); cm.customProgramCacheKey=()=>'afuera-copa'; cm.onBeforeCompile=s=>{ s.uniforms.uWT=WT; s.vertexShader='uniform float uWT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n { float fa=uWT+instanceMatrix[3].x*.21+instanceMatrix[3].z*.17, am=.012*max(0.,position.y); transformed.x+=am*(sin(fa)+.5*sin(fa*2.7+position.z*1.3)); transformed.z+=am*.8*sin(fa*1.3+position.x); }\n#endif'); };
    const tm=L(0x564a3c), O=new THREE.Object3D(), co=new THREE.Color();
    for(const k of ks) for(const lado of [-1,1]){ const A=P[k].filter(p=>p[0]*lado>0), E=SPECIES[k]; if(!A.length) continue; const g=treeCrown(k,E); g.scale(...E.cs); g.translate(0,E.cy,0); const tr=new THREE.CylinderGeometry(E.tr*.55,E.tr*1.25,E.cy,7); tr.translate(0,E.cy/2,0);
      const a=new THREE.InstancedMesh(g,cm,A.length), b=new THREE.InstancedMesh(tr,tm,A.length); A.forEach((p,i)=>{ O.position.set(p[0],0,p[1]); O.rotation.set(0,p[3],0); O.scale.set(p[2],p[2]*(.9+p[4]*.3),p[2]); O.updateMatrix(); a.setMatrixAt(i,O.matrix); b.setMatrixAt(i,O.matrix); a.setColorAt(i,co.set(E.col[(p[4]*E.col.length)|0]).multiplyScalar(1.05+p[4]*.35)); sombras.push([p[0],p[1],E.cs[0]*3*p[2],E.cs[2]*4.6*p[2]]); });
      for(const o of [a,b]){ let cx=0, cz=0; A.forEach(p=>{ cx+=p[0]; cz+=p[1]; }); o.frustumCulled=false; R.add(o); } a.userData.lado=b.userData.lado=lado; } }

  // ---- construcciones ----
  function cuartel(R,sombras){ const HR=window.HANGAR_REAL, foto=HR&&HR.on()&&HR.tx, tx=(n)=>foto?HR.tx(n):null;
    const lad=L(foto?0xd8b8a6:0x96614c,{map:tx('ladrillo')}), cha=L(foto?0xa9aca6:0x7d817c,{map:tx('chapa')}), te=L(foto?0x8d6a58:0x6f4a3c,{map:tx('chapa')}), hor=L(0xa7a297), osc=L(0x15181a), zin=L(foto?0x7d746a:0x6a6660,{map:tx('chapa')}), vid=L(0x3b4b55), blan=L(0xd9d5c8), verde=L(0x46502f), mad=L(0x6d563b), ace=L(0x62686b);
    const Q=new Map(), pon=(m,g)=>{ if(!Q.has(m)) Q.set(m,[]); Q.get(m).push(g); };
    // techo a dos aguas con alero; el largo va en z
    const techo=(m,x,z,w,l,y,h,al)=>{ const a=w/2+al, len=Math.hypot(a,h), an=Math.atan2(h,a); for(const s of [-1,1]){ const g=new THREE.BoxGeometry(len,.12,l+al*2); g.rotateZ(-s*an); g.translate(x+s*a/2,y+h/2-al*Math.tan(an)*.0,z); pon(m,enMetros(g,.62)); } pon(m,caja(.5,.14,l+al*2,x,y+h+.05,z)); };
    const timpano=(m,x,z,w,y,h)=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([x-w/2,y,z,x+w/2,y,z,x,y+h,z, x+w/2,y,z,x-w/2,y,z,x,y+h,z],3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(18),3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(12),2)); pon(m,enMetros(g,.62)); };
    // barracas: dos filas de ladrillo, con zócalo, ventanas de marco blanco, puerta con alero y chimenea
    for(const [x,z] of [[-142,-52],[-142,48],[-168,-58],[-168,54],[-142,100],[-142,-104]]){ const w=11, l=36, h=3.7; pon(lad,enMetros(caja(w,h,l,x,h/2,z),.62)); pon(hor,caja(w+.3,.55,l+.3,x,.27,z)); pon(blan,caja(w+.16,.18,l+.16,x,h-.05,z)); techo(te,x,z,w,l,h,2.7,.7); for(const s of [-1,1]) timpano(lad,x,z+s*l/2,w,h,2.6);
      for(let i=0;i<9;i++){ const zz=z-15.2+i*3.8; if(i===4){ for(const s of [-1,1]){ pon(verde,caja(.12,2.4,1.5,x+s*w/2,1.35,zz)); pon(te,caja(1.6,.1,2.6,x+s*(w/2+.7),2.95,zz)); pon(mad,caja(.1,2.7,.1,x+s*(w/2+1.4),1.4,zz-1.1),caja(.1,2.7,.1,x+s*(w/2+1.4),1.4,zz+1.1)); pon(mad,caja(.1,2.7,.1,x+s*(w/2+1.4),1.4,zz+1.1)); pon(hor,caja(1.5,.18,2.2,x+s*(w/2+.7),.09,zz)); } continue; }
        for(const s of [-1,1]){ pon(blan,caja(.1,1.55,1.35,x+s*(w/2+.02),2.05,zz)); pon(vid,caja(.12,1.35,.54,x+s*(w/2+.03),2.05,zz-.3)); pon(vid,caja(.12,1.35,.54,x+s*(w/2+.03),2.05,zz+.3)); pon(hor,caja(.3,.12,1.6,x+s*(w/2+.1),1.2,zz)); } }
      pon(lad,enMetros(caja(.8,2.4,.8,x+1.6,h+2.6,z+9),.62)); pon(osc,caja(.5,.2,.5,x+1.6,h+3.85,z+9)); sombras.push([x,z-5,w*.62,l*.62,1]); }
    // galpón de vehículos (chapa), con los portones abiertos y oscuridad adentro
    for(const [x,z] of [[-150,-6]]){ const w=24, l=34, h=6.4; pon(cha,enMetros(caja(w,h,l,x,h/2,z),.62)); techo(zin,x,z,w,l,h,3.6,.6); for(const s of [-1,1]) timpano(cha,x,z+s*l/2,w,h,3.5); for(let i=0;i<3;i++){ const zz=z-11+i*11; pon(osc,caja(.1,5,7.6,x+w/2+.03,2.5,zz)); pon(verde,caja(.16,5.2,1.9,x+w/2+.12,2.6,zz-4.7)); pon(verde,caja(.16,5.2,1.9,x+w/2+.12,2.6,zz+4.7)); pon(ace,caja(.25,.25,11,x+w/2+.15,5.35,zz)); } sombras.push([x,z-6,w*.6,l*.62,1]); }
    // torre de agua
    { const x=-160, z=26, T=V(x,0,z); for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ pon(ace,cil(.16,.2,15,x+a*2.6,7.5,z+b*2.6,8)); } for(const y of [3.8,7.6,11.4]) for(const s of [-1,1]){ pon(ace,caja(5.2,.14,.14,x,y,z+s*2.6)); pon(ace,caja(.14,.14,5.2,x+s*2.6,y,z)); } for(const s of [-1,1]) for(const y of [1.9,5.7,9.5]){ const g=caja(.07,6.4,.07,0,0,0); g.rotateZ(.94); g.translate(x,y,z+s*2.6); pon(ace,g); const q=caja(.07,6.4,.07,0,0,0); q.rotateX(.94); q.translate(x+s*2.6,y,z); pon(ace,q); }
      pon(cha,enMetros(cil(4,4,5,x,17.6,z,24),.62)); pon(te,cil(.2,4.5,1.9,x,21,z,24)); pon(ace,cil(4.6,4.6,.18,x,15,z,24)); pon(ace,cil(.22,.22,15,x,7.5,z,8)); sombras.push([x,z-9,3,13,1]); }
    // del lado del polígono: puesto de mando, polvorines con tierra encima y muro de sacos
    for(const [x,z] of [[96,-52],[132,56]]){ pon(hor,caja(9,3,6,x,1.5,z)); pon(hor,caja(10,.35,7,x,3.1,z)); const s=z<0?1:-1; pon(verde,caja(1.5,2.2,.12,x-2,1.1,z+s*3)); pon(vid,caja(3,1,.12,x+1.8,1.8,z+s*3.01)); sombras.push([x,z-3,5,5,1]); }
    // alambrado: postes y tres hilos
    { for(const [x0,z0,x1,z1] of [[-128,-300,-128,-14],[-128,14,-128,300],[62,-62,480,-62],[62,62,480,62]]){ const d=Math.hypot(x1-x0,z1-z0), n=Math.round(d/6), an=Math.atan2(x1-x0,z1-z0); for(let i=0;i<=n;i++) pon(mad,caja(.13,1.7,.13,x0+(x1-x0)*i/n,.85,z0+(z1-z0)*i/n)); for(const y of [.5,1,1.5]){ const g=caja(.025,.025,d,0,0,0); g.rotateY(an); g.translate((x0+x1)/2,y,(z0+z1)/2); pon(ace,g); } } }
    // sobre el playón: tambores, cajones con lona, focos altos
    for(const [x,z] of [[-72,17.5],[-73,18.6],[-71.2,18.7],[-74.4,17.4],[74,-17.6],[75.2,-18.4],[73.4,-18.8]]) pon(z>0?verde:lad,cil(.3,.3,.9,x,.45,z,14)); for(const [x,z,r] of [[-80,18.4,.1],[-82,18.2,-.15],[82,-18.2,.2],[84.2,-18.6,0]]){ pon(mad,caja(1.7,.9,1.1,x,.45,z,r)); pon(verde,caja(1.76,.5,1.16,x,1.05,z,r)); }
    for(const [x,z] of [[-66,22.6],[-66,-22.6],[66,22.6],[66,-22.6]]){ pon(ace,cil(.09,.16,11,x,5.5,z,8)); pon(ace,caja(.12,.12,2.4,x,11,z)); for(const s of [-1,0,1]) pon(blan,caja(.5,.45,.55,x+(x<0?-.2:.2),10.9,z+s*.85)); sombras.push([x,z,.6,.6]); }
    // cerros de tiro: terraplén ancho y despareja
    for(const [m,A] of Q) junta(R,A,m);
    const tg=new THREE.PlaneGeometry(70,150,26,44); tg.rotateX(-Math.PI/2); { const p=tg.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i)/35, z=p.getZ(i)/75, k=Math.max(0,1-x*x)*Math.max(0,1-Math.pow(Math.abs(z),3.2)); p.setY(i,k*(11.5+Math.sin(p.getZ(i)*.21)*1.1+Math.sin(p.getZ(i)*.53+x*4)*.7)-.4); } tg.computeVertexNormals(); } const tp=new THREE.Mesh(tg,R.userData.suelo); tp.position.set(462,0,0); R.add(tp); }

  // manchas de sombra en el piso: hacia el fondo (-z), al revés del sol
  let MT=null; const manchaTex=()=>MT||(MT=(()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'), g=x.createRadialGradient(32,32,6,32,32,32); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(.55,'rgba(0,0,0,.72)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); })());
  const manchaMat=()=>c0(new THREE.MeshBasicMaterial({map:manchaTex(),color:0x10140c,transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  function manchas(R,A){ const g=new THREE.PlaneGeometry(2,2); g.rotateX(-Math.PI/2); const m=new THREE.InstancedMesh(g,manchaMat(),A.length), O=new THREE.Object3D(); A.forEach(([x,z,rx,rz],i)=>{ O.position.set(x-rx*.15,.05,z-rz*.4); O.scale.set(rx*1.15,1,rz*1.1); O.updateMatrix(); m.setMatrixAt(i,O.matrix); }); m.frustumCulled=false; m.renderOrder=1; R.add(m); }
  // para lo que se mueve (convoy, columna, tanques del polígono)
  let MM=null; const mancha=(par,rx,rz)=>{ const g=new THREE.PlaneGeometry(2,2); g.rotateX(-Math.PI/2); MM=MM||manchaMat(); const m=new THREE.Mesh(g,MM); m.scale.set(rx,1,rz); m.position.y=.06; m.renderOrder=1; m.castShadow=m.receiveShadow=false; par.add(m); return m; };

  function estacionados(R,sombras){ if(typeof carMesh!=='function') return; const ti=window.VEH30&&VEH30.I_CAM; if(ti==null) return; const G=new THREE.Group(); for(const [x,z,r] of [[-84,-17,Math.PI/2],[-84,-12.8+-8.6,Math.PI/2],[-133,24,Math.PI/2],[-133,29,Math.PI/2],[-133,34,Math.PI/2],[84,17.5,-Math.PI/2],[94,18,-Math.PI/2]]) try{ const o=carMesh((ti<<4)|2); o.position.set(x,0,z); o.rotation.y=r; G.add(o); sombras.push([x,z,3.6,2]); }catch(e){}
    G.traverse(o=>{ if(o.isMesh){ o.castShadow=false; } }); R.add(G); G.updateMatrixWorld(true); try{ if(window.fundir) fundir(G); }catch(e){} G.traverse(o=>{ if(o.isMesh) for(const m of [].concat(o.material)) m.userData.c0=m.userData.c0||1; }); }

  const AF=window.HANGAR_AFUERA={on:true,HOR,mancha,R:null};
  const _bs=baseScene; baseScene=function(){ const sc=_bs.apply(this,arguments); if(!AF.on) return sc; const R=new THREE.Group(), so=[]; R.name='afuera'; AF.R=R; const t0=performance.now();
    try{ const H=sc.getObjectByName('hangar'); R.userData.suelo=suelo(); if(H) for(const o of H.children.slice()) if(o.geometry&&o.geometry.type==='PlaneGeometry'){ const w=o.geometry.parameters.width; if(w===1600){ o.material=R.userData.suelo; } else if(w===70) H.remove(o); }
      const sm=c0(skyMat.clone()); sm.depthTest=true; const U=sm.uniforms; U.hor.value.set(HOR); U.zen.value.set(ZEN); U.cc.value.set(0xffffff); U.cov.value=.56; U.sunDir.value.copy(SOL); U.sunCol.value.set(0xffe9c8); U.fino.value=flojo()?0:1; const d=new THREE.Mesh(new THREE.SphereGeometry(1500,32,16),sm); d.renderOrder=-1e9; d.onBeforeRender=()=>{ U.t.value=performance.now()/1000; WT.value=(performance.now()/1000*1.15)%6283; }; d.frustumCulled=false; R.add(d);
      fondo(R,790,150,[{s:11,f:4,y:.4,a:.055,c:'#9db1c2',c2:'#b9c7d0'},{s:23,f:6,y:.28,a:.045,c:'#93a7b0',c2:'#b4c2c6'},{s:31,f:9,y:.17,a:.03,c:'#7f9489',c2:'#a3b1a6'}]);
      fondo(R,640,60,[{s:47,f:9,y:.3,a:.05,monte:1,c:'#5f7258',c2:'#74836a',t:['#586b4e','#66795a','#738463','#4f624a']}]);
      cuartel(R,so); arboles(R,so); estacionados(R,so); manchas(R,so); sc.fog.color.set(HOR); sc.background=new THREE.Color(HOR);
      R.traverse(o=>{ if(o.isMesh){ o.castShadow=false; o.receiveShadow=false; o.matrixAutoUpdate=false; o.updateMatrix(); } }); }catch(e){ console.warn('hangar-afuera',e); }
    sc.add(R); AF.ms=performance.now()-t0; return sc; };
})();
