/* ---------- Chispas de verdad (pedido de Sebastián, 27/12/2026: el rebote de la ametralladora y de los 20 mm "parece minecraft, horrible") ----------
   Antes una chispa era un cubo de color liso, igual para una bala de 7,62 que para un 122 mm, y si caía cerca de la cámara tapaba la mira.
   Ahora cada chispa es un trazo fino que mira a la cámara, brilla blanco y se enfría a naranja y rojo, frena con el aire, cae y rebota en el suelo. Todas van
   en una sola malla (una llamada de dibujo). Salen para donde rebota el tiro y la cantidad, el fogonazo y el humo siguen el calibre.
   sparks(p,{n,d,k,c,out}): n = normal del blindaje, d = dirección del tiro, k = tamaño por calibre (impK), c = cantidad, out = 1 si puede salir la bala rebotada.
   debris(...,sparkMat,...) de todo el juego pasa por acá. Los pedazos de tierra, ladrillo o madera son terrones irregulares que giran (particulas.js).
   Va después de particulas.js. Solo efectos: no cambia daño ni reglas. */
const impK=t=>clamp(((t&&t.T&&t.T.cal)||75)/90,.24,1.45);      // 20 mm: 0,24 · 75 mm: 0,83 · 122 mm: 1,35
(()=>{
  const N=900, S=[], g=new THREE.InstancedBufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute([0,-1,0, 1,-1,0, 1,1,0, 0,1,0],3)); g.setIndex([0,1,2,0,2,3]);
  const mk=n=>new THREE.InstancedBufferAttribute(new Float32Array(N*n),n).setUsage(THREE.DynamicDrawUsage), A={iA:mk(3),iB:mk(3),iC:mk(4)}; for(const k in A) g.setAttribute(k,A[k]); g.instanceCount=0;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide,uniforms:{uF:{value:.5},uH:{value:720}},
    vertexShader:`attribute vec3 iA; attribute vec3 iB; attribute vec4 iC; uniform float uF; uniform float uH; varying vec2 vQ; varying vec4 vC;
      void main(){ vec3 a=(modelViewMatrix*vec4(iA,1.)).xyz, b=(modelViewMatrix*vec4(iB,1.)).xyz; float d=max(.05,-a.z), s=2.*d*uF;   // s = alto de la pantalla a esa distancia
        b=a+(b-a)*min(1.,s*.13/max(.0001,length(b-a)));                                                                             // un trazo nunca pasa de un octavo de la pantalla
        float w=iC.w; vC=vec4(iC.rgb,1.); float px=1.4*s/uH; if(w<px){ vC.a=max(.35,w/px); w=px; } w=min(w,s*.0035); vC.a*=smoothstep(1.2,2.6,d);
        vec2 t=b.xy/max(.05,-b.z)-a.xy/d; float l=length(t); t=l>1e-5?t/l:vec2(0.,1.); vec3 p=mix(a,b,position.x); p.xy+=vec2(-t.y,t.x)*position.y*w-t*w*(1.-position.x*2.); vQ=position.xy; gl_Position=projectionMatrix*vec4(p,1.); }`,
    fragmentShader:`varying vec2 vQ; varying vec4 vC;
      #include <common>
      void main(){ float e=1.-vQ.y*vQ.y, q=1.-vQ.x; float i=e*(.35*q+.65*q*q); i*=vC.a; vec4 k=linearToOutputTexel(vec4(mix(vC.rgb,vec3(1.,.97,.86),e*q*.45),1.)); gl_FragColor=vec4(k.rgb*i,i*.75); }`});
  const mesh=new THREE.Mesh(g,m); mesh.frustumCulled=false; mesh.renderOrder=4; mesh.visible=false; mesh.userData.fxBatch=1; (window.ENSAYO=window.ENSAYO||[]).push(()=>{ if(mesh.parent!==scene) scene.add(mesh); return [mesh]; });
  const _n=new THREE.Vector3(), _d=new THREE.Vector3(), _r=new THREE.Vector3(), _v=new THREE.Vector3();
  function add(p,v,life,w,o){ if(S.length>=N) S.shift(); S.push(Object.assign({x:p.x,y:p.y,z:p.z,vx:v.x,vy:v.y,vz:v.z,life,max:life,w,dr:2.6,tr:.022,y0:-1e9},o)); }
  window.sparks=function(p,o={}){ if(mesh.parent!==scene) scene.add(mesh); const k=o.k==null?.2:o.k, c=Math.round((o.c==null?5+k*30:o.c)), n=o.n?_n.copy(o.n):_n.set(0,1,0);
    if(o.d){ _d.copy(o.d); _r.copy(_d).addScaledVector(n,-2*_d.dot(n)); } else _r.copy(n);
    let y0=-1e9; try{ y0=typeof hAtY==='function'?hAtY(p.x,p.z,p.y):heightAt(p.x,p.z); }catch(e){}
    const V=9+13*Math.min(1,k);
    for(let i=0;i<c;i++){ _v.set(rand(-1,1),rand(-1,1),rand(-1,1)); _v.addScaledVector(n,-_v.dot(n)*.7);                         // abanico pegado al blindaje…
      _v.multiplyScalar(.75).addScaledVector(_r,rand(.3,1.1)).addScaledVector(n,rand(.05,.5)).normalize();                         // …y corrido para donde rebota el tiro
      const slow=Math.random()<.25, s=V*(slow?rand(.2,.45):rand(.45,1.25)); add(p,_v.multiplyScalar(s),slow?rand(.45,1):rand(.14,.45),rand(.009,.019)*(1+k*.8),{y0:y0+.02}); }
    if(o.out&&Math.random()<o.out){ _v.copy(_r).addScaledVector(n,rand(.05,.35)); _v.x+=rand(-.25,.25); _v.y+=rand(-.05,.3); _v.z+=rand(-.25,.25); add(p,_v.normalize().multiplyScalar(rand(60,120)),rand(.25,.55),.022,{dr:.9,tr:.03,hot:1}); } };   // la bala que sale rebotada
  const _debris=debris; debris=function(p,n,mat,spd,scale=1){ if(mat===sparkMat) return sparks(p,{c:Math.round(n*2.2),k:clamp(spd/14,.15,1)}); return _debris.apply(this,arguments); };

  // cañonazo contra el blindaje: fogonazo corto, chispas y humo gris según el calibre (antes, siempre la misma bola de fuego); en el suelo, terrones según el calibre
  const _ex=explode; explode=function(p,kind,big=1,o){ if(kind!=='metal') return _ex.apply(this,arguments); const k=big*(o&&o.he?1.5:1);
    flash.position.copy(p); flash.intensity=Math.max(flash.intensity,(o&&o.he?3:1.7)*Math.min(1.2,k));
    sparks(p,{n:o&&o.n,d:o&&o.d,k,c:Math.round(12+k*34),out:o&&o.d?.5:0});
    puff(p,0xfff2cc,1.5*k,.07,0,1,true); puff(p,0xff9a45,(o&&o.he?2.4:1.3)*k,o&&o.he?.24:.13,0,.9,true);
    for(let i=0,c=k<.4?1:3;i<c;i++) puff(new THREE.Vector3(p.x+rand(-.3,.3)*k,p.y+rand(0,.4)*k,p.z+rand(-.3,.3)*k),o&&o.he?0x4c4842:0x7a756c,rand(1,1.8)*k,rand(.7,1.3),rand(.4,1),.6); };

  const upd=dt=>{ for(let i=S.length-1;i>=0;i--){ const q=S[i]; q.life-=dt; if(q.life<=0){ S[i]=S[S.length-1]; S.pop(); continue; }
      const f=Math.exp(-q.dr*dt); q.vx*=f; q.vz*=f; q.vy=q.vy*f-9.8*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.z+=q.vz*dt; if(q.y<q.y0&&q.vy<0){ q.y=q.y0; q.vy*=-.38; q.vx*=.6; q.vz*=.6; } }
    const n=S.length, a=A.iA.array, b=A.iB.array, c=A.iC.array;
    for(let i=0;i<n;i++){ const q=S[i], h=q.hot?1:q.life/q.max, o=Math.min(1,q.life/q.max*3); a[i*3]=q.x; a[i*3+1]=q.y; a[i*3+2]=q.z; b[i*3]=q.x-q.vx*q.tr; b[i*3+1]=q.y-q.vy*q.tr; b[i*3+2]=q.z-q.vz*q.tr;
      c[i*4]=(.55+.45*Math.min(1,h*1.8))*o; c[i*4+1]=(.1+.78*h*h)*o; c[i*4+2]=(.01+.5*h*h*h*h)*o; c[i*4+3]=q.w; }
    g.instanceCount=n; mesh.visible=n>0; if(n){ m.uniforms.uF.value=Math.tan(camera.fov*Math.PI/360)/(camera.zoom||1); m.uniforms.uH.value=renderer.domElement.height||720; for(const k in A){ A[k].needsUpdate=true; A[k].updateRange.count=n*A[k].itemSize; } } };
  const _uf=updateFx; updateFx=function(dt){ _uf.apply(this,arguments); try{ upd(dt); }catch(e){ console.warn('chispas',e); } };
  if(typeof clearBattle==='function'){ const _cb=clearBattle; clearBattle=function(){ S.length=0; mesh.visible=false; return _cb.apply(this,arguments); }; }
})();
