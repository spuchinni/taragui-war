/* ---------- Hongo nuclear con volumen (19/12/2026, pedido de Sebastián: "buscá en Sketchfab el hongo y hacelo idéntico") ----------
   Referencia solo para mirar: "Nuclear Mushroom cloud" de tomparsons (Sketchfab): casquete de coliflor hecho de bochas que se enrolla,
   faldón (collar) debajo del casquete, columna que sube angosta y un montón de polvo en la base que se abre en la oleada.
   Antes era todo con sprites planos (09-combate.js). Ahora las bochas son una InstancedMesh de esferas abolladas con un shader propio:
   luz del sol de arriba, sombra abajo, coliflor por ruido, brasa naranja/amarilla adentro al principio que se enfría a humo gris parduzco,
   y borde que se funde. Se quedan del núcleo la bola de fuego, el resplandor y la nube de Wilson (sprites aditivos / blancos).
   La malla vive en la escena desde que carga el juego (sin instancias) para que el material ya esté compilado: así no se congela al detonar. */
(function(){
  if(typeof nukeCloud!=='function'||typeof animNukeCloud!=='function') return;
  const MAX=640;   // 27/12/2026: eran 520 y lobes() arma 560: las placas de video reales rechazaban el dibujo entero (solo quedaba el resplandor). Siempre ≥ lobes().length
  // esfera abollada (bocha de coliflor)
  const geo=(()=>{ const g=new THREE.IcosahedronGeometry(1,3), P=g.attributes.position; const sd=[...Array(7)].map(()=>[Math.random()*2-1,Math.random()*2-1,Math.random()*2-1].map(v=>v)).map(v=>{ const l=Math.hypot(...v); return v.map(c=>c/l); });
    for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i); let k=1; for(const d of sd){ const dt=x*d[0]+y*d[1]+z*d[2]; k+=.11*Math.max(0,dt)**6; } k+=.04*Math.sin(x*7.1+y*3.3)*Math.sin(z*6.2-y*4.4);
      P.setXYZ(i,x*k,y*k,z*k); }
    g.computeVertexNormals(); return g; })();
  const mat=new THREE.ShaderMaterial({ fog:false,
    uniforms:{ uSun:{value:new THREE.Vector3(.3,1,.2)}, uDay:{value:1}, uT:{value:0}, uFog:{value:new THREE.Color(0xaab0b4)}, uFr:{value:new THREE.Vector2(600,2500)} },
    vertexShader:`attribute vec4 aD; varying vec4 vD; varying vec3 vN; varying vec3 vL; varying vec3 vV; varying vec3 vP; varying vec3 vW; uniform vec3 uFog; uniform vec2 uFr;
      void main(){ vD=aD; float sd=aD.z*40.; vec3 q=normalize(position);
        float b=sin(q.x*5.+sd)*sin(q.y*4.6+sd*1.7)*sin(q.z*5.3+sd*.6)+.45*sin(q.x*11.+sd*2.)*sin(q.y*12.+sd)*sin(q.z*10.+sd*1.3);   // bultos distintos en cada bocha
        vec4 wp=modelMatrix*instanceMatrix*vec4(position*(1.+.16*b),1.); vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*q); vL=q; vW=wp.xyz;
        vP=wp.xyz-(modelMatrix*vec4(0.,0.,0.,1.)).xyz; vV=normalize(cameraPosition-wp.xyz); gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader:`uniform vec3 uSun; uniform float uDay; uniform float uT; varying vec4 vD; varying vec3 vN; varying vec3 vL; varying vec3 vV; varying vec3 vP; varying vec3 vW; uniform vec3 uFog; uniform vec2 uFr;
      float h(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float cf(vec3 q){ float a=abs(n3(q)*2.-1.), b=abs(n3(q*2.6+5.)*2.-1.), d=abs(n3(q*6.1+9.)*2.-1.); return sqrt(a*.6+b*.28+d*.12); }                 // coliflor: globitos redondos separados por surcos
      void main(){ vec3 n=normalize(vN); float heat=vD.x, shade=vD.y, seed=vD.z, op=vD.w;
        vec3 q=vP*.043+vec3(seed*2.,-uT*.32,seed*3.); float c=cf(q); const float e=.16;
        vec3 gr=vec3(cf(q+vec3(e,0.,0.)),cf(q+vec3(0.,e,0.)),cf(q+vec3(0.,0.,e)))-c; n=normalize(n-gr*1.15);           // relieve del humo, sin facetas
        float fine=n3(vP*.21+seed*9.), sun=max(dot(n,normalize(uSun))*.75+.25,0.), up=n.y*.5+.5, cre=smoothstep(.18,.62,c);
        vec3 smoke=mix(vec3(.46,.37,.30),vec3(1.,.95,.88),clamp(shade*.45+up*.6,0.,1.))*(.62+.38*cre)*(.92+.16*fine);          // humo: claro arriba, pardo abajo, surcos oscuros
        vec3 col=smoke*(.3+.2*uDay+.62*uDay*sun+.22*up);
        float core=heat*(1.15-up*.55)*(1.25-cre*.75)*(.8+fine*.4);                                                     // brasa: en los surcos y del lado de abajo
        vec3 fire=mix(vec3(.62,.10,.02),vec3(1.,.40,.06),smoothstep(.15,.55,core)); fire=mix(fire,vec3(1.,.86,.5),smoothstep(.55,1.05,core));
        col=mix(col,fire*1.35,smoothstep(.08,.6,core));
        float rim=clamp(dot(normalize(vN),vV),0.,1.); float a=op*smoothstep(.0,.42,rim+(c-.5)*.35+(fine-.5)*.2);        // borde que se funde
        col=mix(col,uFog,smoothstep(uFr.x,uFr.y,length(cameraPosition-vW))*(1.-smoothstep(25.,190.,vP.y))*.6);                 // la base se pierde en la bruma como el suelo (antes flotaba)
        vec2 g=floor(gl_FragCoord.xy); float bay=fract(52.9829189*fract(dot(g,vec2(.06711056,.00583715))));              // tramado parejo
        if(a<=bay*.96+.02) discard;   // transparencia por puntos: sin problemas de orden entre bochas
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
    add('surge',190,i=>({th:i*2.399963+R()*.05,rr:.45+Math.sqrt(R())*.68}));                    // oleada
    return L; }
  const _nc=nukeCloud; nukeCloud=function(p){ const C=_nc.apply(this,arguments);
    // del núcleo quedan la bola de fuego, el resplandor y la nube de Wilson
    C.parts=C.parts.filter(Q=>{ if(['torus','dome','stem','collar','surge'].includes(Q.k)){ C.g.remove(Q.m); Q.m.material.dispose(); return false; } return true; });
    cur={C,p:p.clone(),L:lobes()}; im.position.copy(p); im.count=Math.min(MAX,cur.L.length); return C; };
  const _an=animNukeCloud; animNukeCloud=function(C,dt){ _an.apply(this,arguments); if(!cur||cur.C!==C) return; step(C); if(C.done){ im.count=0; cur=null; } };
  function step(C){ const t=C.age, e=x=>1-Math.exp(-t/x);
    const H=40+330*e(4.2), Rc=24+135*e(5), r=14+44*e(4.5), stemR=10+22*e(4), surgeR=40+300*e(2.2);
    const heat=Math.exp(-t/5), fade=t<28?1:Math.max(0,1-(t-28)/10), roll=t*.38;
    try{ if(typeof sun!=='undefined'){ mat.uniforms.uSun.value.copy(sun.position).sub(sun.target?sun.target.position:V.set(0,0,0)).normalize(); mat.uniforms.uDay.value=Math.min(1,sun.intensity); } }catch(e){}
    mat.uniforms.uT.value=t; if(scene.fog&&scene.fog.color){ mat.uniforms.uFog.value.copy(scene.fog.color); if(scene.fog.far) mat.uniforms.uFr.value.set(scene.fog.near,scene.fog.far); }
    let n=0;
    for(const Q of cur.L){ if(n>=MAX) break; let x=0,y=0,z=0,s=1,ht=0,sh=.5,op=1;
      if(Q.k==='torus'){ const ph=Q.ph+roll, rx=Rc*Q.rr+r*.85*Math.cos(ph); x=Math.cos(Q.th)*rx; z=Math.sin(Q.th)*rx; y=H+r*.55*Math.sin(ph);
        s=r*.62*Q.sz; sh=.5+.5*Math.sin(ph); ht=heat*(Math.cos(ph)<0?1.1:.7); }
      else if(Q.k==='dome'){ const rx=Rc*Q.rr; x=Math.cos(Q.th)*rx; z=Math.sin(Q.th)*rx; y=H+r*(.75-.5*Q.rr*Q.rr); s=r*.7*Q.sz; sh=.85; ht=heat*.45; }
      else if(Q.k==='collar'){ const a=Math.min(1,Math.max(0,(t-2)/4)), rr=stemR*(1.8+.5*a); x=Math.cos(Q.th+t*.04)*rr; z=Math.sin(Q.th+t*.04)*rr; y=H-r*1.05; s=stemR*.75*Q.sz*(.3+.7*a); sh=.75; ht=heat*.5; op=a; }
      else if(Q.k==='stem'){ Q.h=(Q.h+.0008)%1; const hh=Q.h, w=stemR*(hh<.12?1.6-hh*5:hh>.85?1+(hh-.85)*4:1)*(.85+.15*Math.sin(hh*12+Q.th));
        x=Math.cos(Q.th+t*.1)*w*Q.rr*.7; z=Math.sin(Q.th+t*.1)*w*Q.rr*.7; y=hh*(H-r*.9); s=stemR*.62*Q.sz*(1+hh*.25); sh=.35+.4*hh; ht=heat*(1-hh)*.9; op=Math.min(1,hh*14)*Math.min(1,(1-hh)*10+.2); }
      else if(Q.k==='base'){ const rr=stemR*2.4*Q.rr*(.6+.4*e(2)); x=Math.cos(Q.th)*rr; z=Math.sin(Q.th)*rr; y=4+stemR*.5*(1-Q.rr)+Q.j*6; s=stemR*.8*Q.sz*(.5+.5*e(1.5)); sh=.45; ht=heat*.8; }
      else if(Q.k==='surge'){ const rr=surgeR*Q.rr; x=Math.cos(Q.th)*rr; z=Math.sin(Q.th)*rr; y=4+Q.sz*5; s=(18+32*e(2))*Q.sz*Math.max(.35,1-t/34); sh=.55; ht=0; op=Math.min(1,t*1.5); }
      if(Q.k==='surge'||Q.k==='base'){ const h=heightAt(cur.p.x+x,cur.p.z+z)-cur.p.y; Q.gy=Q.gy==null?h:Q.gy+(h-Q.gy)*.25; y+=Q.gy;      // la nube baja corre por el terreno: baja por las quebradas y trepa hasta donde le da
        if(Q.gy>55){ const f=Math.max(0,1-(Q.gy-55)/70); s*=f; if(f<=.02) continue; } }
      const sq=Q.k==='surge'?.42:Q.k==='base'?.55:Q.k==='torus'?.8:1;
      E.set(Q.rot,Q.rot*1.7+t*.05*(Q.j-.5),0); Q2.setFromEuler(E); S.set(s,s*sq,s); V.set(x,y,z); M.compose(V,Q2,S); im.setMatrixAt(n,M);
      aD.setXYZW(n,Math.min(1.2,ht),sh,Q.seed,op*fade); n++; }
    im.count=n; im.instanceMatrix.needsUpdate=true; aD.needsUpdate=true; }
  const Q2=new THREE.Quaternion();
  // al salir de la batalla se apaga
  { const _cb=clearBattle; clearBattle=function(){ im.count=0; cur=null; return _cb.apply(this,arguments); }; }
  // Fat Man como la real (27/12/2026): ovoide ocre de 1,5 × 3,3 m con las juntas selladas en negro, placa y espoletas en la trompa y la cola cuadrada con aletas adentro. Trompa a +z, radio 1.
  if(typeof makeFatMan==='function') makeFatMan=function(){ const g=new THREE.Group(), ye=new THREE.MeshPhongMaterial({color:0xb98f35,specular:0x3a3018,shininess:24}), bk=new THREE.MeshLambertMaterial({color:0x1d1c1a}), st=new THREE.MeshPhongMaterial({color:0xa9843a,specular:0x2a2414,shininess:16,side:THREE.DoubleSide});
    const pr=[[-1.75,.52],[-1.4,.7],[-.95,.88],[-.45,.98],[0,1],[.45,.97],[.85,.86],[1.2,.66],[1.42,.42],[1.5,.2],[1.52,.001]], rz=z=>{ for(let i=1;i<pr.length;i++) if(z<=pr[i][0]){ const [a,b]=pr[i-1],[c,d]=pr[i]; return b+(d-b)*(z-a)/(c-a); } return 0; };
    const add=(o,x=0,y=0,z=0)=>{ o.position.set(x,y,z); o.castShadow=true; g.add(o); return o; };
    const sp=new THREE.SplineCurve(pr.map(p=>new THREE.Vector2(p[1],p[0]))).getPoints(40).map(p=>new THREE.Vector2(Math.max(.001,p.x),p.y)), b=new THREE.LatheGeometry(sp,36); b.rotateX(Math.PI/2); add(new THREE.Mesh(b,ye));
    for(const z of [-.95,-.02,.85]) add(new THREE.Mesh(new THREE.TorusGeometry(rz(z)+.004,.035,6,40),bk),0,0,z);
    add(new THREE.Mesh(new THREE.CylinderGeometry(.24,.3,.1,18).rotateX(Math.PI/2),bk),0,0,1.47); for(let i=0;i<4;i++){ const a=i*Math.PI/2+Math.PI/4; add(new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.28,8).rotateX(Math.PI/2),bk),Math.cos(a)*.42,Math.sin(a)*.42,1.42); }
    for(const s of [-1,1]){ add(new THREE.Mesh(new THREE.BoxGeometry(.05,1.9,.95),st),s*.95,0,-2.05); add(new THREE.Mesh(new THREE.BoxGeometry(1.9,.05,.95),st),0,s*.95,-2.05); }      // el cajón
    for(let i=0;i<4;i++){ const f=new THREE.Mesh(new THREE.BoxGeometry(.05,1.36,1.15),st), a=i*Math.PI/2+Math.PI/4; f.rotation.z=a; add(f,-Math.sin(a)*.67,Math.cos(a)*.67,-1.9); }                       // aletas en diagonal hasta las esquinas
    add(new THREE.Mesh(new THREE.CylinderGeometry(.5,.3,.7,16).rotateX(-Math.PI/2),st),0,0,-2.0);
    return g; };
  window.HONGO={im,mat,info:()=>({lobes:im.count})};
})();
