/* ---------- Carrocerías curvas y pintura con brillo (30/12/2026, pedido de Sebastián: "vehículos civiles… también va a haber que mejorar") ----------
   Antes: un perfil recortado y estirado (costados planos, cantos vivos, colores de juguete). Ahora la chapa es una superficie que se curva en los dos sentidos:
   costados abombados, hombro redondeado, capó y techo con comba, trompa y cola redondeadas vistas de arriba y pasaruedas calados.
   Los vidrios, faros, parrilla, paragolpes y líneas de puertas son parches que siguen esa misma superficie (nada flota ni se hunde).
   `CARRO.casco(s)` da una superficie con {geo, lado(z,y), frente(x,y,±1), parcheL, parcheF}; `CARRO.auto` arma los autos de vehiculos3.js, y la combi, la
   ambulancia y las cabinas de camión de vehiculos4.js usan el mismo casco. También los autos estacionados (04-mundo.js).
   Pintura: `CARRO.pintura(mat)` agrega al Lambert el reflejo del cielo (color de la niebla) y el brillo del sol, según el atributo `bri` de cada vértice
   (lo pone bakeVehicle: la goma no brilla, la chapa sí). No usa texturas ni luces nuevas. */
(()=>{
  const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, sm=(a,b,x)=>{ const t=cl((x-a)/(b-a)); return t*t*(3-2*t); }, L=(a,b,t)=>a+(b-a)*t;
  const M=c=>new THREE.MeshLambertMaterial({color:c}), mate=(c,b)=>{ const m=M(c); m.userData.bri=b; return m; };
  const black=mate(0x101112,.25), trim=mate(0x242628,.3), plate=mate(0xd8d8d4,.1), chrome=mate(0xb4b8bc,1.6), lente=mate(0xdfe4e4,1.3), optica=mate(0x3a3e42,1), ambar=mate(0xc8761c,.8), rojo=mate(0x8e1414,1), llantaC=mate(0x9a9ea2,.9), llantaV=mate(0x74777a,.6), hueco=mate(0x303236,.2);
  const poco=()=>gfx==='baja'||gfx==='retro'||(typeof MOVIL!=='undefined'&&MOVIL);

  let LIV=0;   // 1 = versión liviana (los estacionados: hay más de cien por mapa)

  // ---- pintura ----
  function pintura(m){ if(!m||m.userData.pint) return m; m.userData.pint=1; m.onBeforeCompile=sh=>{
      sh.vertexShader='attribute float bri; varying float vBri; varying vec3 vPN, vPV;\n'+sh.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n vBri=bri; vPN=transformedNormal; vPV=mvPosition.xyz;');
      sh.fragmentShader='varying float vBri; varying vec3 vPN, vPV;\n'+sh.fragmentShader.replace('#include <envmap_fragment>',`#include <envmap_fragment>
 if(vBri>.01){ vec3 pn=normalize(vPN), pv=normalize(vPV), pr=reflect(pv,pn); float nv=max(0.,-dot(pn,pv)), up=dot(pr,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz));
  vec3 cielo=vec3(.62,.7,.78);
  #ifdef USE_FOG
   cielo=fogColor;
  #endif
  vec3 rf=mix(cielo*vec3(.2,.19,.17),cielo*mix(vec3(1.12),vec3(.55,.68,.9),smoothstep(.05,.75,up)),smoothstep(-.06,.05,up));
  float fr=(.07+.55*pow(1.-nv,4.))*vBri*(.4+.6*max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
  outgoingLight=mix(outgoingLight,rf,clamp(fr,0.,.75));
  #if NUM_DIR_LIGHTS > 0
   outgoingLight+=directionalLights[0].color*pow(max(0.,dot(pr,directionalLights[0].direction)),70.)*.55*min(vBri,1.);
  #endif
 }`); }; m.customProgramCacheKey=()=>'pintura'; return m; }
  function brillo(list,geo){ const A=new Float32Array(geo.attributes.position.count); let o=0; for(const {mesh} of list){ const g=mesh.geometry, n=g.index?g.index.count:g.attributes.position.count, m=mesh.material; const c=m.color, lum=c?(c.r+c.g+c.b)/3:1;
      const b=m.userData.bri??(m.isMeshBasicMaterial?.0:m.metalness>.5?1.3:m===tireMat?0:lum<.13?.25:.8); A.fill(b,o,o+n); o+=n; } geo.setAttribute('bri',new THREE.BufferAttribute(A,1)); return geo; }

  // ---- casco ----
  const suave=(p,n)=>{ for(let k=0;k<n;k++){ const o=[p[0]]; for(let i=0;i<p.length-1;i++){ const a=p[i], b=p[i+1], d=Math.hypot(b[0]-a[0],b[1]-a[1]), q=Math.min(.25,.16/Math.max(d,.01)); if(i) o.push([L(a[0],b[0],q),L(a[1],b[1],q)]); if(i<p.length-2) o.push([L(a[0],b[0],1-q),L(a[1],b[1],1-q)]); } o.push(p[p.length-1]); p=o; } return p; };
  const suelda=D=>{ const k=new Map(), P=[], I=[]; for(let i=0;i<D.length;i+=3){ const c=[D[i],D[i+1],D[i+2]].map(v=>Math.round(v*500)).join(); let j=k.get(c); if(j==null){ j=P.length/3; k.set(c,j); P.push(D[i],D[i+1],D[i+2]); } I.push(j); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setIndex(I); return g; };
  const CS=new Map();
  // s: L,R (z de trompa y cola), W, sill, top (perfil de atrás hacia adelante), wz/wr (pasaruedas), nose/tail (angostamiento), tum (cierre arriba), bowF/bowR
  function casco(k,s){ k+=LIV?'l':poco()?'p':''; if(CS.has(k)) return CS.get(k); const paso=LIV?.7:poco()?.34:.2, ra=(s.wr||0)+.075, W2=s.W/2, bF=s.bowF??.17, bR=s.bowR??.1, lt=s.lt??1.1, yM=Math.max(...s.top.map(p=>p[1])), cr=s.comba??.04;
    const hw=z=>W2*(1-(s.nose||0)*sm(s.L-.8,s.L,z)-(s.tail||0)*sm(-s.R-.7,-s.R,-z));
    const ym=s.ym??L(s.sill,Math.min(yM,1),.5), lat=y=>1-(y<ym?.055*Math.pow((ym-y)/(ym-s.sill+.01),2):(s.tum2??.05)*Math.pow((y-ym)/(yM-ym+.01),1.6));
    const bow=(z,q)=>q*q*(bF*sm(s.L-lt,s.L,z)-bR*sm(-s.R-lt,-s.R,-z));                 // cuánto se corre z según qué tan al costado
    const pf=suave(s.top,LIV?1:2), col=[]; for(let i=0;i<pf.length;i++){ if(i){ const a=pf[i-1], b=pf[i], n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/paso); for(let j=1;j<n;j++) col.push([L(a[0],b[0],j/n),L(a[1],b[1],j/n)]); } col.push(pf[i]); }
    if(s.wr) for(const w of s.wz){ const zs=(LIV?[-1.012,-1,-.6,0,.6,1,1.012]:[-1.012,-1,-.92,-.71,-.38,0,.38,.71,.92,1,1.012]).map(q=>w+q*ra); for(const z of zs) for(let i=1;i<col.length;i++) if(col[i-1][0]<z&&col[i][0]>=z){ const a=col[i-1], b=col[i], t=(z-a[0])/(b[0]-a[0]); if(b[0]-z>1e-4) col.splice(i,0,[z,L(a[1],b[1],t)]); break; } }
    const bajo=z=>{ let y=s.sill+.07*(sm(s.L-.35,s.L,z)+sm(-s.R-.35,-s.R,-z)); if(s.wr) for(const w of s.wz){ const d=Math.abs(z-w); if(d<=ra*1.0005) y=Math.max(y,s.wr+Math.sqrt(Math.max(0,ra*ra-d*d))); } return y; };
    const F=LIV?[0,.5,1]:[0,.12,.32,.55,.78,1], P=[], I=[], fila=[]; for(const [z,yt] of col){ const h=hw(z), yl=Math.min(bajo(z),yt-.04), rr=Math.min(s.rr??.09,(yt-yl)*.4), ys=yt-rr, r=[]; for(const f of F){ const y=L(yl,ys,f); r.push([h*lat(y),y]); }
      const xe=h*lat(ys); r.push([xe-rr*.3,yt-rr*.3],[xe-rr,yt]); for(const q of LIV?[.5,0]:[.82,.6,.32,0]) r.push([(xe-rr)*q,yt+cr*(1-q*q)]); const n=r.length, full=[...r.map(([x,y])=>[x,y]),...r.slice(0,n-1).reverse().map(([x,y])=>[-x,y])]; fila.push(full.length); for(const [x,y] of full) P.push(x,y,z-bow(z,x/h)); }
    const N=fila[0]; for(let i=0;i<col.length-1;i++) for(let j=0;j<N-1;j++){ const a=i*N+j, b=a+1, c=a+N, d=c+1; I.push(a,b,c,b,d,c); }
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); geo.setIndex(I); geo.computeVertexNormals();
    const borde=(y,sg)=>{ let b=sg>0?-1e9:1e9; for(let i=0;i<pf.length-1;i++){ const [z0,y0]=pf[i], [z1,y1]=pf[i+1]; if((y-y0)*(y-y1)>0||y0===y1) continue; const z=L(z0,z1,(y-y0)/(y1-y0)); b=sg>0?Math.max(b,z):Math.min(b,z); } return Math.abs(b)>1e8?(sg>0?s.L:s.R):b; };
    const yB=Math.max(pf[0][1],pf[pf.length-1][1]); const C={geo,s,hw,lat,lado:(z,y)=>hw(z)*lat(y),
      frente:(x,y,sg)=>{ const h0=hw(sg>0?s.L:s.R)*lat(y), q=Math.min(1,Math.abs(x)/h0), z=borde(cl(y-cr*(1-q*q),yB+.002,yM-.002),sg), h=hw(z)*lat(y); return z-bow(z,x/h); },
      parche(pts,nu,nv,f,m){ const p=[], id=[]; for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) p.push(...f(i/nu,j/nv)); for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ const a=j*(nu+1)+i, b=a+1, c=a+nu+1, d=c+1; id.push(a,b,c,b,d,c); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setIndex(id); g.computeVertexNormals(); return new THREE.Mesh(g,m); },
      // parche en la trompa/cola: x0..x1, y0..y1, separado `o`
      F(g,x0,x1,y0,y1,o,sg,m,nu=4,nv=2){ if(sg<0) [x0,x1]=[x1,x0]; g.add(C.parche(0,nu,nv,(u,v)=>{ const x=L(x0,x1,u), y=L(y0,y1,v), n=cl((C.frente(x,y+.03,sg)-C.frente(x,y-.03,sg))/.06,-1.6,1.6); return [x,y-n*sg*o*.5,C.frente(x,y,sg)+sg*o]; },m)); },
      // parche en el costado: esquinas en (z,y): a abajo-atrás, b abajo-adelante, c arriba-adelante, d arriba-atrás; sale de los dos lados
      S(g,a,b,c,d,o,m,nu=3,nv=2,sx=[-1,1]){ for(const s1 of sx) g.add(C.parche(0,nu,nv,(u,v)=>{ if(s1>0) u=1-u; const z=L(L(a[0],b[0],u),L(d[0],c[0],u),v), y=L(L(a[1],b[1],u),L(d[1],c[1],u),v); return [s1*(C.lado(z,y)+o),y,z]; },m)); } };
    CS.set(k,C); return C; }

  // ---- ruedas: goma con hombro redondeado y llanta honda de cinco rayos ----
  const goma=(()=>{ const p=[[.62,-.5],[.9,-.5],[.985,-.36],[1,-.2],[1,.2],[.985,.36],[.9,.5],[.62,.5]].map(([r,y])=>new THREE.Vector2(r,y)); const g=new THREE.LatheGeometry(p,16); g.rotateZ(Math.PI/2); g.computeVertexNormals(); return g; })();
  const disco=(()=>{ const g=new THREE.CylinderGeometry(.64,.64,.72,14); g.rotateZ(Math.PI/2); return g; })();
  const rayos=(()=>{ const G=[]; for(let i=0;i<5;i++){ const b=new THREE.BoxGeometry(.12,.56,.17); b.translate(0,.33,0); b.rotateX(i/5*6.283); G.push(b); } const c=new THREE.CylinderGeometry(.15,.18,.2,8); c.rotateZ(Math.PI/2); G.push(c); const a=new THREE.TorusGeometry(.6,.045,4,16); a.rotateY(Math.PI/2); G.push(a); return THREE.BufferGeometryUtils.mergeBufferGeometries(G.map(g=>g.index?g.toNonIndexed():g)); })();
  // llanta de chapa (camiones, colectivos, autos viejos): plato hondo con ventanas y masa
  const chapa=(()=>{ const G=[], l=new THREE.LatheGeometry([[.0,.12],[.2,.12],[.24,-.1],[.5,-.16],[.56,.02],[.63,.04]].map(([r,y])=>new THREE.Vector2(r,y)),14); l.rotateZ(-Math.PI/2); G.push(l); const q=l.clone(); q.scale(-1,1,1); { const i=q.index.array; for(let k=0;k<i.length;k+=3){ const t=i[k]; i[k]=i[k+1]; i[k+1]=t; } q.computeVertexNormals(); } G.push(q); return THREE.BufferGeometryUtils.mergeBufferGeometries(G.map(g=>g.toNonIndexed())); })();
  const gomaL=(()=>{ const g=new THREE.CylinderGeometry(1,1,1,9,1,true); g.rotateZ(Math.PI/2); return g; })(), discoL=[1,-1].map(s=>{ const g=new THREE.CircleGeometry(1,9); g.rotateY(s*Math.PI/2); return g; });
  function rueda(g,x,y,z,r,w,ac=llantaC,geo2=rayos){ if(LIV){ const q=x>0?0:1; for(const [ge,m,sx,k,ox] of [[gomaL,tireMat,w,r,0],[discoL[q],tireMat,1,r,(q?-1:1)*w/2],[discoL[q],llantaV,1,r*.6,(q?-1:1)*(w/2+.006)]]){ const o=new THREE.Mesh(ge,m); o.userData.rue=1; o.scale.set(sx,k,k); o.position.set(x+ox,y,z); g.add(o); } return; } const sd=Math.sign(x)||1, a=(geo,m,sx,ox)=>{ const o=new THREE.Mesh(geo,m); o.scale.set(sx,r,r); o.position.set(x+ox,y,z); g.add(o); return o; }; const t=a(goma,tireMat,w,0); a(disco,hueco,w,0); a(geo2,ac,Math.min(w,.3),sd*w*.4); return t; }

  // ---- autos ----
  const PINT=[0x8e1a1c,0xb9bcbf,0x23436e,0xd9dad6,0x1a1b1d,0x5c6064,0xd9dad6,0x9a9ca0,0x6a1f24,0x2f4a3c,0xb09a6e,0x1f2c44,0x7c8286,0xb06a22,0x3a5f86,0xc9b98e];
  function cabina(g,s,C,techo,k){ const c=s.cab, yb=c[0][1], yt=Math.max(...c.map(p=>p[1])), hx=(s.W-.2)/2, xw=y=>hx*(1-(1-s.tum)*sm(yb-.05,yt,y)), Tb=[], Vg=[];
    const R0=c[0], R1=c[1], F1=c[c.length-2], F0=c[c.length-1], prof=[]; const pon=(a,b,n,f)=>{ for(let i=0;i<n;i++) prof.push([...f(a,b,i/n)]); };
    const rec=(a,b,t)=>[L(a[0],b[0],t),L(a[1],b[1],t)]; const n2=LIV?2:poco()?3:5; pon(R0,R1,3,(a,b,t)=>[...rec(a,b,t*.94),0]); for(let i=0;i<=n2;i++){ const t=i/n2; prof.push([L(R1[0]+.03,F1[0]-.03,t),L(R1[1],F1[1],t)+.035*Math.sin(Math.PI*t),1]); } for(let i=1;i<=3;i++) prof.push([...rec(F1,F0,.06+.94*i/3),2]);
    const X=[-1,-.93,-.5,0,.5,.93,1], pt=(p,q)=>{ const h=xw(p[1]), zc=p[2]===1?0:.11*(1-q*q)*(p[2]===2?1:-.8), kz=p[2]===1?0:1; return [q*h,p[1]+(p[2]===1||p[1]>yt-.06?.035*(1-q*q):.01*(1-q*q)),p[0]+zc*kz]; };
    const quad=(D,a,b,c2,d)=>D.push(...a,...b,...c2,...a,...c2,...d);
    for(let i=0;i<prof.length-1;i++) for(let j=0;j<6;j++){ const a=prof[i], b=prof[i+1], vid=(a[2]!==1||b[2]!==1)&&j>0&&j<5&&!(a[2]===1&&b[2]===2)&&!(a[2]===0&&b[2]===1); quad(vid?Vg:Tb,pt(a,X[j]),pt(b,X[j]),pt(b,X[j+1]),pt(a,X[j+1])); }
    const ct=[(R0[0]+F0[0]+R1[0]+F1[0])/4,L(yb,yt,.45)]; for(const sx of [-1,1]){ const P=(z,y,o)=>[sx*(xw(y)+o),y,z], tri=(D,a,b,c2)=>sx>0?D.push(...a,...c2,...b):D.push(...a,...b,...c2), q4=(D,a,b,c2,d)=>{ tri(D,a,b,c2); tri(D,a,c2,d); };
      for(let i=0;i<prof.length-1;i++) tri(Vg,P(...ct,0),P(prof[i+1][0],prof[i+1][1],0),P(prof[i][0],prof[i][1],0)); tri(Vg,P(...ct,0),P(R0[0],R0[1],0),P(F0[0],F0[1],0));
      const gr=p=>p[2]===0?(s.pc??.2):p[2]===2?.06:.055, inn=prof.map((p,i)=>{ const a=prof[Math.max(0,i-1)], b=prof[Math.min(prof.length-1,i+1)], dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1; let w=gr(p); return [cl(p[0]+dy/l*w,R0[0]+.02,F0[0]-.02),Math.max(yb,p[1]-dx/l*w)]; });
      for(let i=0;i<prof.length-1;i++) q4(Tb,P(prof[i][0],prof[i][1],.006),P(inn[i][0],inn[i][1],.006),P(inn[i+1][0],inn[i+1][1],.006),P(prof[i+1][0],prof[i+1][1],.006)); }
    const mk=(D,m)=>{ let ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.Float32BufferAttribute(D,3)); ge=suelda(D); ge.computeVertexNormals(); const o=new THREE.Mesh(ge,m); g.add(o); return o; }; mk(Tb,techo); mk(Vg,glassMat);
    // parante del medio y burletes
    const zb=(F1[0]+R1[0])/2+(k==='cupe'?-.12:0), tira=(z,w)=>{ for(const sx of [-1,1]){ const y1=Math.min(F1[1],R1[1])-.03, o=box(g,.02,Math.hypot(y1-yb,xw(yb)-xw(y1))+.02,w,sx*((xw(yb)+xw(y1))/2+.004),(yb+y1)/2,z,black); o.rotation.z=sx*Math.atan2(xw(yb)-xw(y1),y1-yb); } };
    if(k!=='pickup') tira(zb,.07); if(k==='suv'||k==='hatch') tira(L(zb,R0[0],.62),.06); for(const sx of [-1,1]) box(g,.03,.025,F0[0]-R0[0]-.1,sx*(hx+.012),yb+.012,(F0[0]+R0[0])/2,s.chrome?chrome:black);
    return {xw,yb,yt,zb,F0,F1,R0,R1}; }
  function auto(V,ci,g,ud,S){ const k=V.k, s=S[k], taxi=k==='taxi', col=V.col0??(taxi?0x17181a:PINT[ci%16]), m=M(col), C=casco(k,Object.assign({bowR:k==='hatch'||k==='suv'?.07:.1},s)); ud.m=m; ud.mats=[m]; ud.len=s.L-s.R;
    g.add(new THREE.Mesh(C.geo,m)); const te=taxi?M(0xd9a91c):m, K=cabina(g,s,C,te,k), yb=K.yb, sl=s.sill, W=s.W, cr=s.chrome;
    const yN=s.top[s.top.length-2][1], yH=yN-.03, yT=s.top[2][1]-.1, hF=C.hw(s.L)*.97, hR=C.hw(s.R)*.97;
    const ho=cr?.17:.15, y1=yH+.02, y0=y1-ho;
    if(LIV){ for(const q of [-1,1]){ C.F(g,Math.min(q*hF*.55,q*hF*.95),Math.max(q*hF*.55,q*hF*.95),y0+.02,y1-.02,.03,1,lente,1,1); C.F(g,Math.min(q*hR*.55,q*hR*.96),Math.max(q*hR*.55,q*hR*.96),yT-.09,yT+.07,.03,-1,rojo,1,1); }
      C.F(g,-hF*.48,hF*.48,y0+.01,y1-.01,.03,1,black,2,1); for(const sg of [1,-1]) C.F(g,-.9*hF,.9*hF,sl+.1,sl+.22,.06,sg,trim,3,1); box(g,W-.4,.05,s.L-s.R-.5,0,sl+.04,0,black); const ra=s.wr+.075, tw=.21;
      for(const z of s.wz){ box(g,W-.5,ra+s.wr-sl,2*ra-.03,0,(sl+ra+s.wr)/2-.02,z,black); for(const sx of [-1,1]) rueda(g,sx*(W/2-tw/2-.035),s.wr,z,s.wr,tw); } for(const sx of [-1,1]) box(g,.16,.1,.08,sx*(K.xw(yb)+.13),yb+.09,K.F0[0]-.2,m); ud.door=null; return; }
    // trompa: ópticas, parrilla, paragolpes, patente
    for(const q of [-1,1]){ const a=q*hF*.52, b=q*hF*.965, lo=Math.min(a,b), hi=Math.max(a,b); C.F(g,lo,hi,y0,y1,.008,1,optica,4,2); C.F(g,Math.min(q*hF*.56,q*hF*.82),Math.max(q*hF*.56,q*hF*.82),y0+.025,y1-.025,.016,1,lente,3,1); C.F(g,Math.min(q*hF*.85,q*hF*.95),Math.max(q*hF*.85,q*hF*.95),y0+.03,y1-.03,.016,1,ambar,2,1);
      const c=q*hR*.55, d=q*hR*.97; C.F(g,Math.min(c,d),Math.max(c,d),yT-.09,yT+.07,.01,-1,rojo,4,2); C.F(g,Math.min(q*hR*.6,q*hR*.74),Math.max(q*hR*.6,q*hR*.74),yT-.06,yT-.01,.018,-1,lente,2,1); }
    C.F(g,-hF*.48,hF*.48,y0+.01,y1-.01,.008,1,black,6,2); for(let i=0;i<3;i++) C.F(g,-hF*.46,hF*.46,y0+.03+i*(ho-.05)/3,y0+.045+i*(ho-.05)/3,.02,1,cr?chrome:trim,6,1); C.F(g,-.07,.07,y0+.04,y0+.1,.028,1,chrome,1,1);
    const pb=cr?chrome:k==='suv'||k==='pickup'?trim:m; for(const sg of [1,-1]){ const h=sg>0?hF:hR, a=sl+.1, b=sl+.24; C.F(g,-h*.98,h*.98,a,b,.055,sg,pb,8,1); C.F(g,-h*.98,h*.98,b,b+.012,.028,sg,pb,8,1); C.F(g,-h*.8,h*.8,sl+.06,a+.012,.03,sg,black,6,1); C.F(g,-.2,.2,sg>0?a+.02:Math.max(b+.05,yT-.27),sg>0?a+.12:Math.max(b+.15,yT-.17),.066,sg,plate,1,1); }
    // costados: zócalo, puertas, manijas, espejos, labio de los pasaruedas
    const ra=s.wr+.075, zA=Math.max(...s.wz)-ra-.03, zB=Math.min(...s.wz)+ra+.03, lin=(z0,z1,ya,yb2,w=.011)=>C.S(g,[z0-w/2,ya],[z0+w/2,ya],[z1+w/2,yb2],[z1-w/2,yb2],.003,black,1,4);
    C.S(g,[zB,sl],[zA,sl],[zA,sl+.075],[zB,sl+.075],.008,k==='suv'||k==='pickup'?trim:black,3,1); const zf=Math.min(K.F0[0]-.06,zA); lin(zf-.05,zf,sl+.09,yb-.05); lin(K.zb,K.zb,sl+.09,yb-.05); const dos=k==='cupe'||k==='pickup'||k==='fiat600'; if(!dos) lin(Math.max(zB,K.R0[0]+.35),K.R0[0]+.25,sl+.3,yb-.05);
    C.S(g,[zB,L(sl,yb,.56)],[zA,L(sl,yb,.56)],[zA,L(sl,yb,.56)+.02],[zB,L(sl,yb,.56)+.02],.007,cr?chrome:m,3,1);
    for(const sx of [-1,1]){ for(const z of dos?[K.zb+.16]:[K.zb+.16,K.R0[0]+.42]) box(g,.03,.028,.14,sx*(C.lado(z,yb-.13)+.012),yb-.13,z,cr?chrome:m); const ex=K.xw(yb)+.1; rbox(g,.17,.11,.09,sx*(ex+.05),yb+.09,K.F0[0]-.2,m,.03); box(g,.13,.08,.01,sx*(ex+.05),yb+.09,K.F0[0]-.25,chrome); box(g,.1,.03,.05,sx*(ex-.05),yb+.04,K.F0[0]-.2,black);
      for(const z of s.wz){ const o=new THREE.Mesh(new THREE.TorusGeometry(ra+.004,.02,4,12,Math.PI),k==='suv'||k==='pickup'?trim:m); o.rotation.y=Math.PI/2; o.scale.z=1.4; o.position.set(sx*(C.lado(z,s.wr+ra)-.004),s.wr,z); g.add(o); } }
    box(g,W-.3,.05,s.L-s.R-.5,0,sl+.04,(s.L+s.R)/2,black); for(const q of [-.18,.0]) box(g,.02,.015,.5,q*W+.1,yb+.045,K.F0[0]+.02,black).rotation.y=1.45;   // limpiaparabrisas
    if(taxi) rbox(g,.5,.14,.2,0,K.yt+.12,(K.R1[0]+K.F1[0])/2,lente,.04);
    if(s.rails) for(const sx of [-1,1]) box(g,.035,.04,(K.F1[0]-K.R1[0])-.2,sx*(K.xw(K.yt)-.1),K.yt+.06,(K.F1[0]+K.R1[0])/2,trim);
    if(s.spoiler) C.F(g,-hR*.8,hR*.8,s.top[2][1]-.02,s.top[2][1]+.0,.05,-1,m,6,1);
    if(s.bed){ const z0=-.6, z1=s.R+.03; for(const sx of [-1,1]){ box(g,.07,.36,z0-z1,sx*(W/2-.09),.98,(z0+z1)/2,m); box(g,.1,.03,z0-z1,sx*(W/2-.09),1.17,(z0+z1)/2,trim); for(const z of s.wz) if(z<0) box(g,.22,.16,.8,sx*(W/2-.22),.9,z,black); } box(g,W-.14,.36,.07,0,.98,s.R+.05,m); box(g,W-.24,.03,z0-z1,0,.85,(z0+z1)/2,black); }
    const tw=.21; for(const z of s.wz){ box(g,W-.5,ra+s.wr-sl,2*ra-.03,0,(sl+ra+s.wr)/2-.02,z,black); for(const sx of [-1,1]) rueda(g,sx*(W/2-tw/2-.035),s.wr,z,s.wr,tw,cr?chrome:llantaC); }
    const door=box(g,.05,yb-sl-.1,Math.max(.7,(K.F0[0]-K.zb)*.9),W/2+.02,(yb+sl)/2,(K.F0[0]+K.zb)/2,m); door.visible=false; ud.door=door; }

  // estacionados: chapa (blanca, la tiñe cada auto), vidrios y ruedas en tres mallas
  function parado(){ LIV=1; try{ return parado0(); } finally{ LIV=0; } }
  function parado0(){ const S=VEH3.S, g=new THREE.Group(), ud={}; auto({k:'sedan',col0:0xffffff},0,g,ud,S); g.updateMatrixWorld(true); const A={car:[],cab:[],rue:[]}; g.traverse(o=>{ if(!o.isMesh) return; const e={mesh:o,color:o.material.color.getHex()}; if(o.material===glassMat) A.cab.push(e); else if(o.userData.rue) A.rue.push(e); else A.car.push(e); });
    const f=l=>brillo(l,mergeColored(l,g)); return {car:f(A.car),cab:f(A.cab),rue:f(A.rue)}; }
  window.CARRO={pintura,brillo,casco,cabina,auto,rueda,parado,PINT,mat:{black,trim,chrome,lente,optica,ambar,rojo,plate,llantaC}};
  vWheel=function(G,x,y,z,r,w){ return rueda(G,x,y,z,r,w,llantaV,chapa); };
})();
