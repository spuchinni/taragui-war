/* Camuflajes del garaje con esquemas reales (28/12/2026, Sebastián: "son muy dibujados, hacemos más realistas"). Va después de diario.js.
   Antes eran polígonos y rayas rectas. Ahora cada uno sale de ruido continuo (la textura se repite sin costura, 1 vuelta ≈ 3,3 m) y copia un esquema de verdad:
     desierto  arena con manchas pardas rociadas (bordes difusos)        invierno  lechada de cal a brocha sobre verde oliva, saltada por el uso
     urbano    bloques rectos con cinta, como la Brigada de Berlín       tarague   selva: tres verdes de borde neto y trazos negros
     tigre     "tiger stripe" de Vietnam: trazos horizontales cortados    digital   pixelado de dos tamaños (CADPAT)
     dorado    pintura metálica cepillada, sin manchas                   franjas   1944: amarillo oscuro con franjas onduladas rociadas
     pampa     cuatro colores MERDC (ondas y patas de gallo)             nocturno  azul grisáceo de poco contraste
     turba     "emboscada" de 1944: manchas con puntitos del color contrario
   Envuelve camoFor (07-tanques.js); `camoMuestra(k,tanque)` da el pedacito de textura para la ventana del garaje. */
(()=>{
  if(typeof camoFor!=='function') return;
  const rng=s=>()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  const G=256, hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)), mix=(a,b,k)=>a+(b-a)*k, ss=(a,b,v)=>{ v=(v-a)/(b-a); v=v<0?0:v>1?1:v; return v*v*(3-2*v); };
  // campo de ruido que se repite: fx y fy = celdas por vuelta; sale ordenado de 0 a 1 por cantidad, así un umbral de .3 pinta el 30 %
  const CC={}; function campo(...a){ return CC[a]||(CC[a]=campo0(...a)); }
  function campo0(fx,fy,oct,seed,onda){ const F=new Float32Array(G*G), R=rng(seed); let amp=1;
    for(let o=0;o<oct;o++,amp*=.5){ const nx=fx<<o, ny=fy<<o, L=new Float32Array(nx*ny).map(()=>R()); for(let j=0;j<G;j++){ const y=j/G*ny, y0=y|0, ty=y-y0, wy=ty*ty*(3-2*ty), a=y0%ny*nx, b=(y0+1)%ny*nx; for(let i=0;i<G;i++){ const x=i/G*nx, x0=x|0, tx=x-x0, wx=tx*tx*(3-2*tx), c=x0%nx, d=(x0+1)%nx; F[j*G+i]+=amp*mix(mix(L[a+c],L[a+d],wx),mix(L[b+c],L[b+d],wx),wy); } } }
    if(onda) for(let j=0;j<G;j++) for(let i=0;i<G;i++) F[j*G+i]=Math.sin(6.2832*(onda[0]*i/G+onda[1]*j/G)+F[j*G+i]*onda[2]);
    const S=Float32Array.from(F).sort(), n=S.length; for(let k=0;k<n;k++){ let a=0,b=n; const v=F[k]; while(a<b){ const m=a+b>>1; S[m]<v?a=m+1:b=m; } F[k]=a/n; } return F; }
  const lee=(F,u,v)=>{ u=(u-Math.floor(u))*G; v=(v-Math.floor(v))*G; const x=u|0,y=v|0,a=u-x,b=v-y,x1=(x+1)%G,y0=y%G*G,y1=(y+1)%G*G; return mix(mix(F[y0+x%G],F[y0+x1],a),mix(F[y1+x%G],F[y1+x1],a),b); };
  // dibuja con copias en los bordes para que la vuelta no se note
  const vuelta=(x,s,cx,cy,r,f)=>{ for(const dx of [-s,0,s]) for(const dy of [-s,0,s]) if(cx+dx>-r&&cx+dx<s+r&&cy+dy>-r&&cy+dy<s+r){ x.save(); x.translate(cx+dx,cy+dy); f(); x.restore(); } };
  // capas: {f:campo, t:cuánto cubre, b:difuso del borde, c:color, w:cuánto lo tuerce el campo de torsión}
  const ESQ={
    desierto:{base:'#b39a6c',capas:R=>[{f:campo(3,4,2,11),t:.36,b:.055,c:'#8a6d47',w:.05},{f:campo(4,3,2,12),t:.1,b:.05,c:'#c5ae82',w:.05}],polvo:.5},
    invierno:{base:'#4c5238',capas:()=>[],cal:1,polvo:.2},
    urbano:{base:'#777a78',capas:()=>[],bloques:['#b9bab3','#4f4a43','#5f6463'],polvo:.35},
    tarague:{base:'#4b5a30',capas:()=>[{f:campo(4,4,3,21),t:.36,b:.008,c:'#2f3d22',w:.08},{f:campo(4,5,3,22),t:.2,b:.008,c:'#6d7040',w:.08},{f:campo(4,10,2,23),t:.13,b:.008,c:'#1b1e17',w:.1}],polvo:.3},
    tigre:{base:'#6d6c42',capas:()=>[{f:campo(3,9,2,31),t:.3,b:.01,c:'#4a5230',w:.07},{f:campo(3,8,3,32),t:.36,b:.008,c:'#20201a',w:.09}],polvo:.35},
    digital:{base:'#66704c',capas:()=>[{f:campo(5,5,3,41),t:.36,b:.001,c:'#3b472e',w:.05,px:96},{f:campo(6,6,3,42),t:.17,b:.001,c:'#8b8762',w:.05,px:96},{f:campo(7,7,3,43),t:.12,b:.001,c:'#23271d',w:.05,px:96}],polvo:.3},
    dorado:{base:'#a2812f',capas:()=>[],cepillo:1,polvo:.1},
    franjas:{base:'#97834f',capas:()=>[{f:campo(4,3,2,51,[1,3,6]),t:.24,b:.09,c:'#4f5a37',w:.03},{f:campo(3,4,2,52,[-1,3,6]),t:.2,b:.09,c:'#66402b',w:.03}],polvo:.4},
    pampa:{base:'#5b6238',capas:()=>[{f:campo(3,2,2,61,[1,1,7]),t:.4,b:.007,c:'#8b7643',w:.05},{f:campo(5,4,2,62,[1,-2,8]),t:.09,b:.006,c:'#b5a272',w:.05},{f:campo(5,4,2,63,[2,1,9]),t:.075,b:.006,c:'#22221c',w:.05}],polvo:.4},
    nocturno:{base:'#33393f',capas:()=>[{f:campo(3,3,2,71,[1,2,6]),t:.42,b:.05,c:'#22262b',w:.05},{f:campo(4,3,2,72),t:.17,b:.05,c:'#49525a',w:.05}],polvo:.22},
    turba:{base:'#857349',capas:()=>[{f:campo(3,3,2,81),t:.36,b:.02,c:'#48502f',w:.05},{f:campo(3,3,2,82),t:.27,b:.02,c:'#5b3b28',w:.05}],puntos:['#a08c5c','#3d4428'],polvo:.35},
    // franceses (29/12/2026): colores enteros de borde neto separados por una línea casi negra. No están en CAMOS: son la pintura de fábrica (camoMode 'fr')
    fr40v:{base:'#59603a',capas:()=>[],reg:{cols:['#59603a','#a58c58','#5f432d'],dir:[2,0],amp:1.5,f:[2,3,2,101],w:.0055},polvo:.3},   // Somua: franjas onduladas de arriba abajo
    fr40h:{base:'#59603a',capas:()=>[],reg:{cols:['#59603a','#5f432d','#a58c58'],dir:[0,2],amp:2.1,f:[3,2,2,107],w:.0055},polvo:.3},   // Renault, Hotchkiss y B1: ondas a lo largo
    fr17:{base:'#8a7a4e',capas:()=>[],reg:{cols:['#8d7b4c','#56633a','#4d3a2a','#ab9a6b'],celdas:4,w:.0075},polvo:.4},                  // 1917: manchas grandes de cuatro colores
    // alemanes de la 1ª Guerra (29/12/2026)
    de18:{base:'#676c66',capas:()=>[],reg:{cols:['#676c66','#46553c','#85724a','#58402f'],celdas:5,w:-.01},polvo:.4},                 // A7V 504: gris de campaña con manchas verdes, ocres y óxido, sin línea
    beute18:{base:'#a59c80',capas:()=>[],reg:{cols:['#3f4e38','#a59c80','#573d30'],celdas:4,w:-.01},polvo:.45},                       // Mark IV capturado: crema, rojo pardo y verde, los colores de los talleres ferroviarios belgas de Charleroi
    bunt18:{base:'#58633f',capas:()=>[],reg:{cols:['#58633f','#97793f','#64422d'],celdas:4,recto:1,w:.006},polvo:.3},
    pz37:{base:'#43484a',capas:()=>[{f:campo(3,3,2,121),t:.34,b:.03,c:'#473a30',w:.07}],polvo:.35},                                    // Panzer I a IV de preguerra: gris oscuro con un tercio de pardo oscuro (orden de julio de 1937), bordes rociados
    jp37:{base:'#7f7044',capas:()=>[],reg:{cols:['#7f7044','#48532f','#573c28'],celdas:4,w:-.01},banda:'#c29a2e',polvo:.35},          // japoneses hasta 1941: tres colores a pincel y la banda amarilla cortada
    // alemanes desde febrero de 1943: amarillo oscuro de fábrica (RAL 7028) y encima verde oliva (6003) y pardo rojizo (8017) a soplete en el frente
    de43:{base:'#9d8a5a',capas:()=>[{f:campo(3,2,2,131,[1,2,5]),t:.27,b:.07,c:'#525c3a',w:.06},{f:campo(2,3,2,132,[-1,2,6]),t:.2,b:.07,c:'#643f2c',w:.06}],polvo:.35},     // Tiger y Panther: nubes anchas
    de43f:{base:'#9d8a5a',capas:()=>[{f:campo(5,4,2,141,[2,3,7]),t:.24,b:.09,c:'#525c3a',w:.04},{f:campo(4,5,2,142,[-2,3,8]),t:.17,b:.08,c:'#643f2c',w:.04}],polvo:.4},      // Panzer IV, StuG y semiorugas: trazos finos
    de44:{base:'#9d8a5a',capas:()=>[{f:campo(3,3,2,151),t:.34,b:.014,c:'#4f5a38',w:.05},{f:campo(3,3,2,152),t:.26,b:.014,c:'#633e2c',w:.05}],puntos:['#a99665','#4a5236'],polvo:.3},   // Tiger II y Jagdpanther: "emboscada" de fábrica, agosto de 1944
    jp42:{base:'#94824f',capas:()=>[],reg:{cols:['#94824f','#525c36','#614530'],celdas:4,w:-.01},polvo:.35}};                          // desde 1942: caqui más claro ("pasto seco") y sin la banda                // LK II: orden de julio de 1918, ocre, verde y óxido en planos rectos con línea negra
  for(const k in ESQ) if(CAMOS[k]){ CAMOS[k].cols=CAMOS[k].cols||[ESQ[k].base,ESQ[k].base,ESQ[k].base]; delete CAMOS[k].mode; CAMOS[k].real=1; }

  // regiones de color entero con su borde: franjas (campo ondulado cortado en pasos) o manchas (celdas torcidas). Devuelve color y cuánto hay de línea en cada punto
  function* regiones(Q,s,R){ const N=s*s, I=new Uint8Array(N), L=new Float32Array(N), n=Q.cols.length, T1=campo(5,5,2,15), T2=campo(5,5,2,16);
    if(Q.dir){ const F=campo(...Q.f), T=new Float32Array(N); for(let j=0;j<s;j++,j%24||(yield)) for(let i=0;i<s;i++){ const u=i/s, v=j/s; T[j*s+i]=(Q.dir[0]*u+Q.dir[1]*v)*n+(lee(F,u,v)-.5)*Q.amp+(lee(T1,u,v)-.5)*.5; }
      const P=n*(Q.dir[0]+Q.dir[1]), dif=d=>d>P/2?d-P:d<-P/2?d+P:d; for(let j=0;j<s;j++,j%24||(yield)) for(let i=0;i<s;i++){ const k=j*s+i, t=T[k], f=Math.floor(t), gx=dif(T[j*s+(i+1)%s]-t), gy=dif(T[(j+1)%s*s+i]-t), g=Math.max(.0008,Math.hypot(gx,gy)), d=Math.min(t-f,f+1-t)/g; I[k]=((f%n)+n)%n; L[k]=1-ss(Q.w*s-.8,Q.w*s+.8,d); } }
    else { const c=Q.celdas, C=[]; for(let k=0;k<c*c;k++) C.push([(k%c+.15+R()*.7)/c,((k/c|0)+.15+R()*.7)/c,0]); for(let k=0;k<c*c;k++){ const a=k?C[k-1][2]:9, b=k>=c?C[k-c][2]:9, L2=[...Array(n).keys()].filter(q=>q!==a&&q!==b); C[k][2]=L2[R()*L2.length|0]; }
      const D=new Float32Array(n), CX=Float32Array.from(C,q=>q[0]), CY=Float32Array.from(C,q=>q[1]), CI=C.map(q=>q[2]), m=C.length; for(let j=0;j<s;j++,j%12||(yield)) for(let i=0;i<s;i++){ const u=i/s, v=j/s, tw=Q.recto?.012:.16, x=u+(lee(T1,u,v)-.5)*tw, y=v+(lee(T2,u,v)-.5)*tw; D.fill(9); for(let q=0;q<m;q++){ let dx=x-CX[q], dy=y-CY[q]; dx=dx>.5?dx-1:dx<-.5?dx+1:dx; dy=(dy>.5?dy-1:dy<-.5?dy+1:dy)*1.25; const d=dx*dx+dy*dy; if(d<D[CI[q]]) D[CI[q]]=d; } for(let q=0;q<n;q++) D[q]=Math.sqrt(D[q]);
        let a=0; for(let q=1;q<n;q++) if(D[q]<D[a]) a=q; let b=9; for(let q=0;q<n;q++) if(q!==a&&D[q]<b) b=D[q]; I[j*s+i]=a; L[j*s+i]=1-ss(Q.w-.001,Q.w+.001,(b-D[a])/2); } }
    return {I,L,cols:Q.cols.map(hex)}; }
  const LZ={};
  // lienzoG es un generador: corta cada tantas filas. lienzo() lo hace de una vez; aPoco() lo reparte entre cuadros
  function lienzo(k,s){ const g=lienzoG(k,s); let r; while(!(r=g.next()).done); return r.value; }
  function* lienzoG(k,s){ if(LZ[k+s]) return LZ[k+s]; const E=ESQ[k], R=rng(k.length*131+k.charCodeAt(1)*7), c=document.createElement('canvas'); c.width=c.height=s; const x=c.getContext('2d'), z=s/1024, im=x.createImageData(s,s), D=im.data;
    const C=E.capas(R).map(q=>({...q,c:hex(q.c)})), B=hex(E.base), T1=campo(8,8,3,5), T2=campo(8,8,3,6), tono=campo(5,5,3,7), fino=campo(64,64,2,8), M=new Uint8Array(s*s);
    const cal=E.cal&&campo(6,7,4,91), chorro=E.cal&&campo(40,4,2,92), brocha=(E.cal||E.cepillo)&&campo(3,110,1,93), W=[206,205,195], RG=E.reg&&(yield* regiones(E.reg,s,R));
    for(let j=0;j<s;j++,j%16||(yield)) for(let i=0;i<s;i++){ const u=i/s, v=j/s, fn=lee(fino,u,v)-.5, w1=lee(T1,u,v)-.5, w2=lee(T2,u,v)-.5; let r=B[0], g=B[1], b=B[2], m=0; if(RG){ const k=j*s+i, c=RG.cols[RG.I[k]], a=RG.L[k]*.9; r=mix(c[0],30,a); g=mix(c[1],27,a); b=mix(c[2],22,a); }
      for(let q=0;q<C.length;q++){ const L=C[q]; let U=u, V=v, a1=w1, a2=w2; if(L.px){ U=(Math.floor(u*L.px)+.5)/L.px; V=(Math.floor(v*L.px)+.5)/L.px; a1=lee(T1,U,V)-.5; a2=lee(T2,U,V)-.5; }
        let val=lee(L.f,U+a1*L.w,V+a2*L.w); if(L.px) val+=(lee(fino,U,V)-.5)*.16; else val+=fn*Math.min(.05,L.b*.9+.004); const a=1-ss(L.t-L.b,L.t+L.b,val); if(a>0){ r=mix(r,L.c[0],a); g=mix(g,L.c[1],a); b=mix(b,L.c[2],a); if(a>.5) m=q+1; } }
      if(cal){ // cal aguada: más fina entre brochazos, saltada en manchas y lavada en chorros
        const h=lee(cal,u+w1*.04,v+w2*.04)*.72+lee(chorro,u,v)*.28+fn*.16, a=ss(.2,.34,h)*(.74+.22*lee(brocha,v*.02+u,v)+.05*w1); r=mix(r,W[0],a); g=mix(g,W[1],a); b=mix(b,W[2],a); }
      let l=1+(lee(tono,u,v)-.5)*.15+fn*.07; if(E.cepillo) l+=(lee(brocha,u,v)-.5)*.16; const o=(j*s+i)*4; D[o]=r*l; D[o+1]=g*l; D[o+2]=b*l; D[o+3]=255; M[j*s+i]=m; }
    x.putImageData(im,0,0);
    if(E.bloques){ // rectángulos con cinta, un poco corridos; el borde queda apenas levantado
      for(let q=0;q<21;q++){ const w=(90+R()*190)*z, h=(90+R()*150)*z; x.fillStyle=E.bloques[q%3]; vuelta(x,s,R()*s,R()*s,w,()=>{ x.globalAlpha=.94; x.fillRect(-w/2,-h/2,w,h); x.globalAlpha=.25; x.strokeStyle='#25231f'; x.lineWidth=1.4*z; x.strokeRect(-w/2,-h/2,w,h); }); }
      x.globalAlpha=1; const q=x.getImageData(0,0,s,s), A=q.data; for(let j=0;j<s;j++) for(let i=0;i<s;i++){ const l=1+(lee(tono,i/s,j/s)-.5)*.16+(lee(fino,i/s,j/s)-.5)*.08, o=(j*s+i)*4; A[o]*=l; A[o+1]*=l; A[o+2]*=l; } x.putImageData(q,0,0); }
    if(E.banda){ // una a lo largo y otra de arriba abajo, onduladas y de ancho desparejo; se repiten sin costura
      x.fillStyle=E.banda; x.globalAlpha=.93; for(const [c0,vert] of [[.17,0],[.62,0],[.2,1],[.7,1]]){ const f=(t,d)=>{ const k=t*6.2832, m=c0+.05*Math.sin(k+1)+.022*Math.sin(3*k+c0*9), w=.0145+.003*Math.sin(5*k)+.0015*Math.sin(11*k); return [t*s,(m+d*w)*s]; };
        x.beginPath(); for(let i=0;i<=120;i++){ const [a,b]=f(i/120,-1); vert?x.lineTo(b,a):x.lineTo(a,b); } for(let i=120;i>=0;i--){ const [a,b]=f(i/120,1); vert?x.lineTo(b,a):x.lineTo(a,b); } x.closePath(); x.fill(); } x.globalAlpha=1; }
    if(E.puntos) for(let q=0;q<1150;q++){ const a=R()*s, b=R()*s, m=M[(b|0)*s+(a|0)], r=(3.2+R()*3.4)*z; x.globalAlpha=.85; x.fillStyle=E.puntos[m?0:1]; vuelta(x,s,a,b,r*2,()=>{ x.beginPath(); x.ellipse(0,0,r,r*(.75+R()*.2),0,0,7); x.fill(); }); }
    // uso: tierra, chorreaduras, rayones y saltaduras con óxido
    for(let q=0;q<46;q++){ const r=(40+R()*110)*z, k2=R()<.7?'146,124,88':'48,40,28'; vuelta(x,s,R()*s,R()*s,r,()=>{ const g=x.createRadialGradient(0,0,0,0,0,r); g.addColorStop(0,`rgba(${k2},${E.polvo*.42})`); g.addColorStop(1,`rgba(${k2},0)`); x.globalAlpha=1; x.fillStyle=g; x.scale(1,.5); x.fillRect(-r,-r,2*r,2*r); }); }
    for(let q=0;q<46;q++){ const l=(50+R()*150)*z, w=(2+R()*6)*z, ox=R()<.3; vuelta(x,s,R()*s,R()*s,l,()=>{ const g=x.createLinearGradient(0,0,0,l); g.addColorStop(0,ox?'rgba(96,52,26,.34)':'rgba(28,24,18,.3)'); g.addColorStop(1,'rgba(28,24,18,0)'); x.fillStyle=g; x.fillRect(0,0,w,l); }); }
    x.lineCap='round'; for(let q=0;q<130;q++){ const a=R()*6.3, l=(8+R()*42)*z; x.globalAlpha=.16+R()*.26; x.strokeStyle=R()<.6?'#cfc6ae':'#2b2720'; x.lineWidth=(.7+R())*z; vuelta(x,s,R()*s,R()*s,l,()=>{ x.beginPath(); x.moveTo(0,0); x.lineTo(Math.cos(a)*l,Math.sin(a)*l*.6); x.stroke(); }); }
    for(let q=0;q<120;q++){ const r=(1.3+R()*R()*6)*z, P=[]; for(let i=0;i<7;i++){ const a=i*.9+R()*.5, h=r*(.45+R()*.8); P.push([Math.cos(a)*h*1.3,Math.sin(a)*h]); } const tr=(k2,col,al)=>{ x.globalAlpha=al; x.fillStyle=col; x.beginPath(); P.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0]*k2,p[1]*k2)); x.closePath(); x.fill(); }; vuelta(x,s,R()*s,R()*s,r*3,()=>{ tr(1.35,'#6b4327',.45); tr(1,'#2d2925',.85); }); }
    x.globalAlpha=1; return LZ[k+s]=c; }

  const COLA=[]; let anda=false;
  function paso(){ const t0=performance.now(); while(COLA.length&&performance.now()-t0<6){ const q=COLA[0]; let r; try{ r=q.g.next(); }catch(e){ console.warn('camuflajes',e); COLA.shift(); continue; } if(r.done){ COLA.shift(); q.fin(r.value); break; } } if(COLA.length) requestAnimationFrame(paso); else anda=false; }
  // 29/12/2026: la hoja completa tarda ~0,4 s; el tanque sale ya con una de 256 (mismo dibujo) y la buena entra sola sin trabar
  function aPoco(k,s){ if(LZ[k+s]){ const c=LZ[k+s], f=(x,n)=>x.drawImage(c,0,0,n,n); return [canvasTex(s,f),canvasTex(s,mudPaint(f))]; }
    const c0=lienzo(k,256), f0=(x,n)=>x.drawImage(c0,0,0,n,n), T=[canvasTex(256,f0),canvasTex(256,mudPaint(f0))];
    COLA.push({g:lienzoG(k,s),fin:c=>{ const f=(x,n)=>x.drawImage(c,0,0,n,n); [f,mudPaint(f)].forEach((d,i)=>{ const cv=document.createElement('canvas'); cv.width=cv.height=s; d(cv.getContext('2d'),s); T[i].image=cv; T[i].needsUpdate=true; }); delete LZ[k+256]; }}); if(!anda){ anda=true; requestAnimationFrame(paso); } return T; }
  const RT={}, chico=()=>document.body.classList.contains('movil')||(typeof Q==='function'&&Q().sh===0);
  const _cf=camoFor; camoFor=function(nat,cid){ if(!ESQ[cid]||!CAMOS[cid]) return _cf.apply(this,arguments); if(RT[cid]) return RT[cid];
    try{ return RT[cid]=aPoco(cid,chico()?512:1024); }catch(e){ console.warn('camuflajes',e); return _cf.apply(this,arguments); } };
  // pintura de fábrica francesa: reemplaza los polígonos rectos de ww1Paint('fr')
  const FR={s35:'fr40v',s35f:'fr40v'}, DE={a7v:'de18',beute4:'beute18',lk2:'bunt18',pz1a:'pz37',pz2a:'pz37',pz3a:'pz37',pz4a:'pz37',hago:'jp37',tase:'jp37',chiha:'jp42',chihe:'jp42',chinu:'jp42',tiger1:'de43',panther:'de43',pz4h:'de43f',stug3g:'de43f',ht_de:'de43f',wirbelwind:'de43f',ostwind:'de43f',berge_de:'de43f',jagdpanther:'de44',tiger2:'de44'}, hoja=k=>{ if(RT[k]) return RT[k]; return RT[k]=aPoco(k,chico()?512:1024); };
  if(typeof vehCamo==='function'){ const _vc=vehCamo; vehCamo=function(key){ const T=VEH[key]; if(T&&(T.camoMode==='fr'||DE[key])) try{ return hoja(DE[key]||FR[key]||((T.era||1)<2?'fr17':'fr40h')); }catch(e){ console.warn('camuflajes',e); } return _vc.apply(this,arguments); }; }
  // ---- Automático (29/12/2026, pedido de Sebastián): el tanque sale con el camuflaje tuyo que mejor va con el mapa, la nieve o la noche ----
  // PROG.camo[tanque] = 'auto' o uno fijo; PROG.camoDef = 'auto' vale para los que no tienen nada elegido. Solo usa los desbloqueados.
  const TER={verde:['Campo verde','Green fields',['pampa','tarague','digital','turba','franjas','tigre']], selva:['Selva','Jungle',['tarague','tigre','digital','pampa','turba']],
    desierto:['Desierto','Desert',['desierto','franjas']], seco:['Campo seco','Dry land',['desierto','franjas','pampa','turba']], nieve:['Nieve','Snow',['invierno','urbano']],
    ciudad:['Ciudad','City',['urbano','digital']], barro:['Barro y turba','Mud and peat',['turba','pampa','franjas']], noche:['Noche','Night',['nocturno']]};
  const MAPA={alamein:'desierto',kasserine:'desierto',cordillera:'seco',sesena:'seco',jarama:'seco',ebro:'seco',chaco:'seco',chaco2:'seco',ardenas:'nieve',okinawa:'selva',saipan:'selva',
    centro:'ciudad',carrefour:'ciudad',costanera:'ciudad',plazamayo:'ciudad',berlin:'ciudad',stalingrado:'ciudad',shanghai:'ciudad',cassino:'ciudad',malvinas:'barro',somme:'barro',cambrai:'barro',stmihiel:'barro',berry:'barro'};
  const pref=(ter,own)=>TER[ter][2].find(k=>own[k]&&CAMOS[k]);
  const camoAuto=window.camoAuto=(mapa,own,wx)=>(wx&&wx.snow&&pref('nieve',own))||(wx&&wx.night&&pref('noche',own))||pref(MAPA[mapa]||'verde',own)||'base';
  const camoDe=window.camoDe=key=>PROG&&((PROG.camo||{})[key]||PROG.camoDef)||'base';
  window.camoCid=(crew,key)=>{ if(!crew||!PROG&&crew.isPlayer) return; const mio=crew.isPlayer||(PROG&&PROG.camo&&crew.cams===PROG.camo), c=mio?camoDe(key):crew.cams&&crew.cams[key]; if(c!=='auto') return c;
    return crew.isPlayer||!mio?camoAuto(builtKey,(mio?PROG.camoOwn:crew.own)||{},WX):camoAuto(chosenMap,PROG.camoOwn||{}); };   // en el garaje: el mapa elegido (al azar = campo verde)
  const T2=(e,n)=>window.LANG==='en'?n:e;
  window.camoAutoHTML=cur=>{ const own=PROG.camoOwn||{}, on=cur==='auto', all=PROG.camoDef==='auto';
    return `<button class="camI camA${on?' sel':''}" id="camAuto"><b>${T2('Automático según el mapa','Automatic, by map')}${on?` · ${T2('En uso','In use')}`:''}</b><small>${T2('En cada batalla se pone solo el que mejor va, entre los que tenés.','Each battle it picks the best one among those you own.')}</small>
      <span class="camT">${Object.keys(TER).map(t=>{ const k=pref(t,own), q=k||TER[t][2][0]; return `<span class="${k?'':'no'}"><i style="background:url(${camoMuestra(q,hgSel)}) center/cover"></i>${T2(TER[t][0],TER[t][1])}<em>${k?CAMOS[k].n:T2('de fábrica','factory')}</em></span>`; }).join('')}</span></button>
      <button class="camI camD" id="camTodos">${all?T2('Sacar el automático de todos mis tanques','Turn automatic off for all my tanks'):T2('Poner automático en todos mis tanques','Use automatic on all my tanks')}</button>`; };
  window.camoAutoOn=box=>{ const ya=()=>{ saveProg(); if(hg) hg.key=null; renderHangar(); hgCamo(); };
    const a=box.querySelector('#camAuto'), d=box.querySelector('#camTodos'); if(a) a.onclick=()=>{ PROG.camo[hgSel]='auto'; ya(); };
    if(d) d.onclick=()=>{ const on=PROG.camoDef!=='auto'; for(const k in PROG.camo) if(on||PROG.camo[k]==='auto') delete PROG.camo[k]; PROG.camoDef=on?'auto':''; ya(); }; };

  const MU={};
  window.camoMuestra=(k,key)=>{ const id=k==='base'?'base|'+key:k; if(MU[id]) return MU[id]; let c; try{ c=ESQ[k]?lienzo(k,384):(VEH[key].camo&&typeof vehCamo==='function'?vehCamo(key):camoFor(VEH[key].nation,k))[0].image; }catch(e){ return ''; }
    const o=document.createElement('canvas'); o.width=240; o.height=104; o.getContext('2d').drawImage(c,0,0,c.width*.72,c.width*.72*104/240,0,0,240,104); return MU[id]=o.toDataURL('image/jpeg',.85); };
})();
