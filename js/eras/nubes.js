/* ---------- Humo y explosiones con volumen (30/12/2026, paso 3 del plan de gráficos de Sebastián) ----------
   Va después de particulas.js y ultra.js. En Alta y Ultra (no en celular) cada nube deja de ser una mancha redonda y pareja: sale de un atlas de 4 nubes de
   coliflor hechas por código (orientación de la superficie + espesor), el sol la ilumina de su lado y la panza queda en sombra, gira despacio, se deshilacha
   al apagarse y se funde con el suelo. Las bolas de fuego son la misma nube con calor (`h`): blanco-amarillo → naranja → rojo oscuro → humo negro.
   No cambia `puff` para los demás archivos. `NUBES.on=false` vuelve al humo de antes; Baja, Media y celulares siguen igual. */
(()=>{
  const HR=window.HUMO_MEDIA; if(!HR||!HR.ok) return;
  const NU=window.NUBES={on:true,ms:0,usa:()=>NU.on&&HR.on&&HR.ok&&!!tex&&!(typeof MOVIL!=='undefined'&&MOVIL)&&(gfx==='alta'||gfx==='ultra')}; let tex=null;
  // ---- atlas 512×512: 4 nubes. RG = hacia dónde mira la superficie, B = relieve fino, A = espesor ----
  function atlas(){ const t0=performance.now(), N=256, D=new Uint8Array(512*512*4), R=mulberry0(4711);
    for(let v=0;v<4;v++){ const H=new Float32Array(N*N), S=[], bola=(x,y,z,r)=>S.push([x,y,z,r]);
      for(let i=0;i<9;i++){ const a=R()*6.283, d=Math.sqrt(R())*.2; bola(Math.cos(a)*d,Math.sin(a)*d,R()*.08,.13+R()*.07); }
      for(let g=0,ini=0;g<3;g++){ const fin=S.length, n=[46,190,620][g], q=[.42,.4,.42][g]; for(let i=0;i<n;i++){ const p=S[ini+Math.floor(R()*(fin-ini))], a=R()*6.283, z=R()*1.15-.15, h=Math.sqrt(Math.max(0,1-z*z)), r=p[3]*q*(.6+R()*.7); bola(p[0]+Math.cos(a)*h*p[3]*.9,p[1]+Math.sin(a)*h*p[3]*.9,p[2]+z*p[3]*.9,r); } ini=fin; }
      for(const [x,y,z,r] of S){ const X=(x+.5)*N, Y=(y+.5)*N, r2=r*N, x0=Math.max(3,Math.ceil(X-r2)), x1=Math.min(N-4,Math.floor(X+r2)), y0=Math.max(3,Math.ceil(Y-r2)), y1=Math.min(N-4,Math.floor(Y+r2));
        for(let j=y0;j<=y1;j++) for(let i=x0;i<=x1;i++){ const d=((i-X)**2+(j-Y)**2)/(r2*r2); if(d<1){ const h=z+r*Math.sqrt(1-d)+.12, k=j*N+i; if(h>H[k]) H[k]=h; } } }
      const bl=(A,r)=>{ let a=A; for(let e=0;e<2;e++) for(const st of [1,N]){ const o=new Float32Array(N*N); for(let l=0;l<N;l++){ const b=st===1?l*N:l; let s=0; for(let i=-r;i<N;i++){ if(i+r<N) s+=a[b+(i+r)*st]; if(i-r-1>=0) s-=a[b+(i-r-1)*st]; if(i>=0) o[b+i*st]=s/(2*r+1); } } a=o; } return a; };
      const F=bl(H,1), M=bl(H,5), G=bl(H,14), ox=(v&1)*N, oy=(v>>1)*N;
      for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const k=j*N+i, dx=(A)=>i>0&&i<N-1?(A[k+1]-A[k-1])*N*.5:0, dy=(A)=>j>0&&j<N-1?(A[k+N]-A[k-N])*N*.5:0;
        let nx=-(dx(F)*.3+dx(M)*.75+dx(G)*.9), ny=-(dy(F)*.3+dy(M)*.75+dy(G)*.9); const l=Math.hypot(nx,ny,1); nx/=l; ny/=l;
        const e=1-Math.hypot(i/N-.5,j/N-.5)*2, b=Math.max(0,Math.min(1,e*5)), o=((oy+j)*512+ox+i)*4;   // nunca llega cortada al borde del recuadro
        D[o]=nx*127+128; D[o+1]=ny*127+128; D[o+2]=Math.max(0,Math.min(255,128+(F[k]-G[k])*1500)); D[o+3]=Math.min(255,(F[k]*.55+G[k]*.45)*b*760); } }
    tex=new THREE.DataTexture(D,512,512,THREE.RGBAFormat); tex.minFilter=THREE.LinearMipmapLinearFilter; tex.magFilter=THREE.LinearFilter; tex.generateMipmaps=true; tex.needsUpdate=true; NU.ms=performance.now()-t0; NU.tex=tex; }
  const U={tN:{value:null},uSol:{value:new THREE.Vector3(0,1,0)},uUp:{value:new THREE.Vector3(0,1,0)},uL:{value:new THREE.Vector3(1,1,1)},uA:{value:new THREE.Vector3(1,1,1)},uLej:{value:1}};
  const VS=`attribute vec3 iPos; attribute float iSize; attribute vec3 iCol; attribute float iOp; attribute vec4 iDat;
    varying vec2 vP; varying vec4 vR; varying vec3 vCol; varying float vOp; varying float vZ; varying vec4 vD; varying float vS;
    #include <fog_pars_vertex>
    void main(){ vP=position.xy; vCol=iCol; vD=iDat; vS=iSize; float s=iDat.x<.5?1.:-1., a=iDat.x*61.+s*(iDat.z*.9), v=floor(iDat.x*3.999); vR=vec4(cos(a),sin(a),mod(v,2.)*.5,floor(v*.5)*.5);
      vec4 mvPosition=modelViewMatrix*vec4(iPos,1.0); mvPosition.xy+=position.xy*iSize*1.25; vZ=mvPosition.z; float d=-mvPosition.z; vOp=iOp*clamp((d-.4)/(iSize*.55+.6),0.,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`;
  const FS=`uniform sampler2D tN; uniform vec3 uSol; uniform vec3 uUp; uniform vec3 uL; uniform vec3 uA; uniform float uAdd;
    varying vec2 vP; varying vec4 vR; varying vec3 vCol; varying float vOp; varying float vZ; varying vec4 vD; varying float vS;
    #ifdef PROF
    uniform sampler2D tDepth; uniform vec2 uRes; uniform float cNear; uniform float cFar;
    #endif
    #include <common>
    #include <packing>
    #include <fog_pars_fragment>
    void main(){ if(vOp<.004) discard; float ed0=vD.z; mat2 g=mat2(vR.x,vR.y,-vR.y,vR.x); vec2 q=g*vP; vec4 t=texture2D(tN,clamp(q*.98+.5,.004,.996)*.5+vR.zw);
      vec2 q2=mat2(vR.x,-vR.y,vR.y,vR.x)*vP*.62+.11*sin(vD.x*40.+vD.z*1.7); vec4 f=texture2D(tN,clamp(q2+.5,.004,.996)*.5+vec2(.5-vR.z,vR.w));   // segunda nube, más grande y girando al revés: bulle y no se repite
      vec2 q3=.5+.25*sin(q*5.2+vD.x*vec2(37.,53.)-vec2(0.,ed0*1.3)); vec4 h=texture2D(tN,q3*.5+vec2(vR.z,.5-vR.w));                 // detalle fino que sube por la nube
      float ed=vD.z, du=vD.w, esp=t.a*(.5+.55*f.b+.5*h.b)-.05, ero=ed*ed*.38, a=smoothstep(ero,ero+mix(1.05,.42,du),esp);
      float al=a*min(1.,vOp*mix(1.05,1.5,du));
      #ifdef PROF
      float sd=texture2D(tDepth,gl_FragCoord.xy/uRes).x, sz=-perspectiveDepthToViewZ(sd,cNear,cFar), pz=-vZ-t.a*vS*.18; al*=clamp((sz-pz)/clamp(vS*.3,.35,2.5),0.,1.);   // se funde donde toca algo
      #endif
      if(al<.004) discard; vec2 n2=((t.xy*2.-1.)*g*.72+(f.xy*2.-1.)*mat2(vR.x,-vR.y,vR.y,vR.x)*.35+(h.xy*2.-1.)*g*.3)*mix(.7,.95,du); vec3 n=vec3(n2,sqrt(max(.04,1.-dot(n2,n2)))), c;
      float fi=t.b*.45+f.b*.25+h.b*.3;
      if(uAdd>.5){ float k=esp*1.25+(fi-.5)*.7; c=vCol*mix(vec3(.75,.42,.25),vec3(1.25,1.3,1.5),clamp(k,0.,1.)); }     // llamas: corazón claro, puntas rojas
      else { float dl=dot(n,uSol), s=clamp(dl*.52+.48,0.,1.), up=dot(n,uUp)*.5+.5; s*=s*(3.-2.*s); float ao=mix(.55,1.3,fi);
        c=vCol*(uL*s*1.15+uA*mix(.7,1.1,up))*ao; c+=vCol*uL*(1.-a)*max(0.,-uSol.z)*.5;                                      // a contraluz los bordes finos se encienden
        c=c/(1.+.35*c*c);                             // el humo claro no se quema a blanco
        float T=vD.y*(.12+2.1*(fi-.14)+.18*t.a); if(T>.02){ vec3 e=vec3(1.7,.95,.42)*smoothstep(.55,1.05,T)+vec3(1.1,.36,.06)*smoothstep(.2,.62,T)+vec3(.4,.06,.01)*smoothstep(.03,.3,T); c=mix(c,e,smoothstep(.03,.4,T)); } }
      gl_FragColor=vec4(c,1.);
      #ifdef USE_FOG
      { float fogK=vCol.r; }
      #endif
      #include <fog_fragment>
      gl_FragColor=linearToOutputTexel(gl_FragColor);
      #ifdef PROF
      gl_FragColor.rgb*=al; gl_FragColor.a=al*(1.-uAdd);
      #else
      gl_FragColor.a=al;
      #endif
    }`.replace(/#ifdef USE_FOG\n\s*\{ float fogK=vCol\.r; \}\n\s*#endif\n/,'');
  const L=HR.capas, V=L.map(l=>l.mesh.material), C=HR.chicas, VC=C.map(m=>m.material); let N0=null, N1=null, pu=false;
  function arma(){ if(!tex) atlas(); U.tN.value=tex; const un=(o,i)=>Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]),o,U,{uAdd:{value:i}});
    N0=V.map((m,i)=>new THREE.ShaderMaterial({uniforms:un({},i),vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,fog:true,blending:m.blending}));
    N1=VC.map((m,i)=>{ const o=m.uniforms, n=new THREE.ShaderMaterial({uniforms:un({tDepth:o.tDepth,uRes:o.uRes,cNear:o.cNear,cFar:o.cFar},i),defines:{PROF:1},vertexShader:VS,fragmentShader:FS,fog:true}); for(const k of ['blending','blendSrc','blendDst','blendSrcAlpha','blendDstAlpha','transparent','depthWrite','depthTest']) n[k]=m[k]; return n; }); }
  const quiere=()=>NU.on&&!(typeof MOVIL!=='undefined'&&MOVIL)&&(gfx==='alta'||gfx==='ultra');
  HR.nubes=()=>pu;
  function pone(){ const q=quiere(); if(q&&!N0) arma(); if(q===pu) return; pu=q; L.forEach((l,i)=>l.mesh.material=q?N0[i]:V[i]); C.forEach((m,i)=>m.material=q?N1[i]:VC[i]); }
  // luz: la del sol y el cielo de la escena, para que de noche el humo no brille
  const _v=new THREE.Vector3(), _k=new THREE.Color();
  function luz(){ const cam=camera; _v.copy(sun.position); if(sun.target) _v.sub(sun.target.position); _v.normalize().transformDirection(cam.matrixWorldInverse); U.uSol.value.copy(_v); U.uUp.value.set(0,1,0).transformDirection(cam.matrixWorldInverse);
    const s=Math.min(1.25,sun.intensity/.85), h=Math.min(1.2,hemi.intensity/.75); _k.copy(sun.color); U.uL.value.set(_k.r,_k.g,_k.b).multiplyScalar(.78*s); _k.copy(hemi.color); U.uA.value.set(_k.r,_k.g,_k.b).lerp(_v.set(1,1,1),.4).multiplyScalar(.5*h+.06); }
  const _uf=updateFx; updateFx=function(){ try{ pone(); if(pu) luz(); }catch(e){ console.warn('nubes',e); NU.on=false; } return _uf.apply(this,arguments); };
  // ---- nube con movimiento propio ----
  const _p=new THREE.Vector3();
  // o: vx,vy,vz velocidad; up a la que tiende; fr freno; g peso; s tamaño; s1 cuánto crece por s al final; g0 crecimiento inicial; h calor, hk cuánto se enfría; du dureza; sy piso
  const nube=NU.nube=(x,y,z,col,o)=>{ const q=puff(_p.set(x,y,z),col,o.s,o.t,o.vy||0,o.op||.9,!!o.add); q.fi=1; q.vx=o.vx||0; q.vz=o.vz||0; q.up=o.up||0; q.fr=o.fr||2; q.pe=o.g||0; q.grow=o.g0||0; q.g1=o.s1||0; q.gk=o.gk||4; q.h=o.h||0; q.hk=o.hk||1; q.du=o.du==null?.6:o.du; q.sy=o.sy==null?-1e9:o.sy; return q; };
  const col=(c,d)=>{ _k.set(c); const k=1+rand(-d,d); return _k.multiplyScalar(k).getHex(); };
  // bola de fuego que se vuelve humo: n nubes que salen para todos lados, frenan de golpe y suben
  const fuego=NU.fuego=(p,k,n=8,hu=1,sy)=>{ for(let i=0;i<n;i++){ const a=i/n*6.283+rand(-.5,.5), e=rand(.05,1.25), v=rand(7,13)*k; nube(p.x+Math.cos(a)*.5*k,p.y+rand(.2,.9)*k,p.z+Math.sin(a)*.5*k,col(0x2a2622,.25),{vx:Math.cos(a)*Math.cos(e)*v,vz:Math.sin(a)*Math.cos(e)*v,vy:Math.sin(e)*v*1.15,up:rand(1.6,3.2),fr:5,s:rand(1.8,2.8)*k,g0:rand(9,14)*k,s1:rand(.7,1.2)*k,gk:5,h:rand(1.05,1.35),hk:rand(1.5,2.6),t:rand(2.4,4.2)*hu,op:.95,du:.6,sy}); } };
  NU.explosion=(p,big)=>{ const k=Math.max(.35,big), g=heightAt(p.x,p.z), s=p.y-g<3.5*k+1, W0=typeof W!=='undefined'&&W||{}, tie=W0.dust||0x6f6049, ca=Math.max(.5,Math.min(1,1.4-L[0].list.length/650)), f=Math.min(1,k), m=v=>Math.max(3,Math.round(v*ca));   // ca = carga: con muchas explosiones juntas (más de 260 nubes) cada una tira menos, hasta la mitad; entre tanto humo no se nota (31/12/2026)
    puff(_p.copy(p).setY(p.y+1.2*k),0xfff0c8,6*k,.1,0,1,true); puff(_p.copy(p).setY(p.y+1.6*k),0xff9a40,7*k,.16,2,.4,true);
    fuego(p,k*.8,m(5+4*f),1,s?g+.8*k:null);
    if(s){ // tierra arrancada: chorros que suben y caen
      for(let i=0,n=m(4+4*f);i<n;i++){ const a=i/n*6.283+rand(-.45,.45), e=rand(.8,1.42), v=rand(14,25)*Math.sqrt(k), c=i%3?tie:0x4a3f32; for(let j=0;j<4;j++){ const w=v*(1-j*.2), z=1-j*.02;   // cada chorro es una estela de cuatro: finita en la punta, ancha abajo
        nube(p.x+Math.cos(a)*.7*k,g+.6*k,p.z+Math.sin(a)*.7*k,col(c,.14),{vx:Math.cos(a)*Math.cos(e)*w,vz:Math.sin(a)*Math.cos(e)*w,vy:Math.sin(e)*w*z,up:-.6,fr:1.5,g:7,s:(.45+j*.2)*rand(.8,1.2)*k,g0:(1.5+j*.75)*k,s1:rand(.7,1.1)*k,gk:1.4,t:rand(1.2,1.9)+j*.3,op:.42+j*.11,du:.2,sy:g+.6*k}); } }
      // polvo que corre a ras del suelo
      for(let i=0,n=m(8+4*f);i<n;i++){ const a=i/n*6.283+rand(-.25,.25), v=rand(13,19)*k; nube(p.x+Math.cos(a)*k,g+.7*k,p.z+Math.sin(a)*k,col(tie,.1),{vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:.6,up:.35,fr:2.6,s:rand(1.8,2.6)*k,g0:rand(4,6)*k,s1:rand(.8,1.3)*k,gk:1.8,t:rand(2.8,4.8),op:.5,du:.08,sy:g+.5*k}); } }
    // columna de humo que queda
    for(let i=0,n=m(9);i<n;i++){ const u=i/(n-1); nube(p.x+rand(-1.2,1.2)*k,p.y+(1+u*3.5)*k,p.z+rand(-1,1)*k,col(i%3?0x35302b:0x4a4238,.15),{vx:rand(-1.2,1.2)*k,vz:rand(-1.2,1.2)*k,vy:(5+u*9)*Math.sqrt(k),up:.7+u*2.8+rand(0,.5),fr:1.7,s:rand(2.6,3.6)*k,g0:rand(4,6)*k,s1:rand(1.1,1.7)*k,gk:2,h:u<.5?.55:0,hk:3,t:rand(4.4,7.2),op:.85,du:.32}); } };
  NU.tanque=t=>{ const p=t.pos, y=p.y+(t.topH||2.2)*.75; puff(_p.set(p.x,y+.6,p.z),0xffe0a0,7,.12,0,1,true); fuego({x:p.x,y,z:p.z},.72,9,1.1,p.y+1); };
  NU.info=()=>({pu,ms:NU.ms,luz:U.uL.value.toArray(),amb:U.uA.value.toArray()});
})();
