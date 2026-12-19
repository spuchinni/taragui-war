/* ---------- Hongo nuclear con volumen (19/12/2026, pedido de Sebastián: "buscá en Sketchfab el hongo y hacelo idéntico") ----------
   Referencia solo para mirar: "Nuclear Mushroom cloud" de tomparsons (Sketchfab): casquete de coliflor hecho de bochas que se enrolla,
   faldón (collar) debajo del casquete, columna que sube angosta y un montón de polvo en la base que se abre en la oleada.
   Antes era todo con sprites planos (09-combate.js). Ahora las bochas son una InstancedMesh de esferas abolladas con un shader propio:
   luz del sol de arriba, sombra abajo, coliflor por ruido, brasa naranja/amarilla adentro al principio que se enfría a humo gris parduzco,
   y borde que se funde. Se quedan del núcleo la bola de fuego, el resplandor y la nube de Wilson (sprites aditivos / blancos).
   La malla vive en la escena desde que carga el juego (sin instancias) para que el material ya esté compilado: así no se congela al detonar. */
(function(){
  if(typeof nukeCloud!=='function'||typeof animNukeCloud!=='function') return;
  const MAX=520;
  // esfera abollada (bocha de coliflor)
  const geo=(()=>{ const g=new THREE.IcosahedronGeometry(1,3), P=g.attributes.position; const sd=[...Array(7)].map(()=>[Math.random()*2-1,Math.random()*2-1,Math.random()*2-1].map(v=>v)).map(v=>{ const l=Math.hypot(...v); return v.map(c=>c/l); });
    for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i); let k=1; for(const d of sd){ const dt=x*d[0]+y*d[1]+z*d[2]; k+=.11*Math.max(0,dt)**6; } k+=.04*Math.sin(x*7.1+y*3.3)*Math.sin(z*6.2-y*4.4);
      P.setXYZ(i,x*k,y*k,z*k); }
    g.computeVertexNormals(); return g; })();
  const mat=new THREE.ShaderMaterial({ fog:false,
    uniforms:{ uSun:{value:new THREE.Vector3(.3,1,.2)}, uDay:{value:1}, uT:{value:0} },
    vertexShader:`attribute vec4 aD; varying vec4 vD; varying vec3 vN; varying vec3 vL; varying vec3 vV; varying float vR;
      void main(){ vD=aD; vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal); vL=position; vR=length(position);
        vV=normalize(cameraPosition-wp.xyz); gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader:`uniform vec3 uSun; uniform float uDay; uniform float uT; varying vec4 vD; varying vec3 vN; varying vec3 vL; varying vec3 vV; varying float vR;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
      float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ vec3 n=normalize(vN); float heat=vD.x, shade=vD.y, seed=vD.z, op=vD.w;
        vec3 q=vL*3.2+seed*17.+vec3(0.,-uT*.15,0.); float c=n3(q)*.55+n3(q*2.3)*.3+n3(q*5.1)*.15;      // coliflor
        float sun=max(dot(n,normalize(uSun)),0.), up=n.y*.5+.5;
        vec3 smoke=mix(vec3(.42,.38,.34),vec3(.93,.91,.87),clamp(shade*.55+up*.45,0.,1.));                     // humo: claro arriba, pardo abajo
        vec3 col=smoke*(.5+.42*uDay*sun+.2*up)*(0.84+c*.32);
        float core=heat*(1.-up*.35)*(0.6+c*.7);                                                               // brasa: más fuerte abajo y en los huecos
        vec3 fire=mix(vec3(.9,.25,.05),vec3(1.,.82,.45),clamp(core*1.2-.25,0.,1.));
        col=mix(col,fire*1.6,clamp(core,0.,1.));
        float rim=clamp(dot(n,vV),0.,1.); float a=op*smoothstep(.0,.22,rim+c*.12);                       // borde que se funde
        vec2 g=mod(floor(gl_FragCoord.xy),4.); float bay=(mod(g.x+g.y*2.,4.)*4.+mod(g.x*2.+g.y,4.)+.5)/16.;   // tramado ordenado 4×4
        if(a<bay) discard;   // transparencia por puntos: sin problemas de orden entre bochas
        gl_FragColor=vec4(col,1.); }` });
  const im=new THREE.InstancedMesh(geo,mat,MAX); im.count=0; im.frustumCulled=false; 
  const aD=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4); aD.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aD',aD);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im);
  let cur=null; const M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), V=new THREE.Vector3(), E=new THREE.Euler();
  const R=Math.random;
  function lobes(){ const L=[]; const add=(k,n,f)=>{ for(let i=0;i<n;i++) L.push(Object.assign({k,i,n,seed:R(),j:R(),sz:.75+R()*.5,rot:R()*6.28},f(i))); };
    add('torus',180,i=>({th:i/180*6.283+R()*.05,ph:R()*6.283,rr:.85+R()*.25}));    // anillo que se enrolla
    add('dome',70,i=>({th:R()*6.283,rr:Math.sqrt(R())*.8}));                       // cúpula de arriba
    add('collar',34,i=>({th:i/34*6.283+R()*.1}));                                  // faldón debajo del casquete
    add('stem',110,i=>({h:R(),th:R()*6.283,rr:Math.sqrt(R())}));                  // columna
    add('base',46,i=>({th:R()*6.283,rr:Math.sqrt(R())}));                          // montón de la base
    add('surge',120,i=>({th:i/120*6.283+R()*.05,rr:.7+R()*.45}));                    // oleada
    return L; }
  const _nc=nukeCloud; nukeCloud=function(p){ const C=_nc.apply(this,arguments);
    // del núcleo quedan la bola de fuego, el resplandor y la nube de Wilson
    C.parts=C.parts.filter(Q=>{ if(['torus','dome','stem','collar','surge'].includes(Q.k)){ C.g.remove(Q.m); Q.m.material.dispose(); return false; } return true; });
    cur={C,p:p.clone(),L:lobes()}; im.position.copy(p); im.count=cur.L.length; return C; };
  const _an=animNukeCloud; animNukeCloud=function(C,dt){ _an.apply(this,arguments); if(!cur||cur.C!==C) return; step(C); if(C.done){ im.count=0; cur=null; } };
  function step(C){ const t=C.age, e=x=>1-Math.exp(-t/x);
    const H=40+330*e(4.2), Rc=24+135*e(5), r=14+44*e(4.5), stemR=10+22*e(4), surgeR=40+300*e(2.2);
    const heat=Math.exp(-t/5), fade=t<28?1:Math.max(0,1-(t-28)/10), roll=t*.38;
    try{ if(typeof sun!=='undefined'){ mat.uniforms.uSun.value.copy(sun.position).sub(sun.target?sun.target.position:V.set(0,0,0)).normalize(); mat.uniforms.uDay.value=Math.min(1,sun.intensity); } }catch(e){}
    mat.uniforms.uT.value=t;
    let n=0;
    for(const Q of cur.L){ let x=0,y=0,z=0,s=1,ht=0,sh=.5,op=1;
      if(Q.k==='torus'){ const ph=Q.ph+roll, rx=Rc*Q.rr+r*.85*Math.cos(ph); x=Math.cos(Q.th)*rx; z=Math.sin(Q.th)*rx; y=H+r*.55*Math.sin(ph);
        s=r*.62*Q.sz; sh=.5+.5*Math.sin(ph); ht=heat*(Math.cos(ph)<0?1.1:.7); }
      else if(Q.k==='dome'){ const rx=Rc*Q.rr; x=Math.cos(Q.th)*rx; z=Math.sin(Q.th)*rx; y=H+r*(.75-.5*Q.rr*Q.rr); s=r*.7*Q.sz; sh=.85; ht=heat*.45; }
      else if(Q.k==='collar'){ const a=Math.min(1,Math.max(0,(t-2)/4)), rr=stemR*(1.8+.5*a); x=Math.cos(Q.th+t*.04)*rr; z=Math.sin(Q.th+t*.04)*rr; y=H-r*1.05; s=stemR*.75*Q.sz*(.3+.7*a); sh=.75; ht=heat*.5; op=a; }
      else if(Q.k==='stem'){ Q.h=(Q.h+.0008)%1; const hh=Q.h, w=stemR*(hh<.12?1.6-hh*5:hh>.85?1+(hh-.85)*4:1)*(.85+.15*Math.sin(hh*12+Q.th));
        x=Math.cos(Q.th+t*.1)*w*Q.rr*.7; z=Math.sin(Q.th+t*.1)*w*Q.rr*.7; y=hh*(H-r*.9); s=stemR*.62*Q.sz*(1+hh*.25); sh=.35+.4*hh; ht=heat*(1-hh)*.9; op=Math.min(1,hh*14)*Math.min(1,(1-hh)*10+.2); }
      else if(Q.k==='base'){ const rr=stemR*2.4*Q.rr*(.6+.4*e(2)); x=Math.cos(Q.th)*rr; z=Math.sin(Q.th)*rr; y=4+stemR*.5*(1-Q.rr)+Q.j*6; s=stemR*.8*Q.sz*(.5+.5*e(1.5)); sh=.45; ht=heat*.8; }
      else if(Q.k==='surge'){ const rr=surgeR*Q.rr; x=Math.cos(Q.th)*rr; z=Math.sin(Q.th)*rr; y=4+Q.sz*5; s=(18+32*e(2))*Q.sz*Math.max(.35,1-t/34); sh=.55; ht=0; op=Math.min(1,t*1.5); }
      const sq=Q.k==='surge'||Q.k==='base'?.55:Q.k==='torus'?.8:1;
      E.set(Q.rot,Q.rot*1.7+t*.05*(Q.j-.5),0); Q2.setFromEuler(E); S.set(s,s*sq,s); V.set(x,y,z); M.compose(V,Q2,S); im.setMatrixAt(n,M);
      aD.setXYZW(n,Math.min(1.2,ht),sh,Q.seed,op*fade); n++; }
    im.count=n; im.instanceMatrix.needsUpdate=true; aD.needsUpdate=true; }
  const Q2=new THREE.Quaternion();
  // al salir de la batalla se apaga
  { const _cb=clearBattle; clearBattle=function(){ im.count=0; cur=null; return _cb.apply(this,arguments); }; }
  window.HONGO={im,mat,info:()=>({lobes:im.count})};
})();
