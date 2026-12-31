/* ---------- Animales con piel continua (30/12/2026, pedido de Sebastián: "vehículos civiles, animales, etc. también va a haber que mejorar") ----------
   Antes eran bolas, cilindros y cajas pegadas. Ahora cada animal se describe con músculos y huesos (elipsoides `e` y cápsulas `c`), se funden en una sola
   superficie suave (distancia con mezcla, `smin`) y se saca la malla con una red de superficie. El color va por vértice: cada parte pone el suyo, más manchas,
   panza clara, hocico y cascos. Las formas se calculan una vez por tipo; después solo se pinta cada pelaje.
   El cuello y la cabeza son una pieza que gira en la cruz: al pastar baja la cabeza hasta el pasto.
   `PIELES.build(t)` lo usa animales.js (dress) y `PIELES.grupo(t)` el carro y la carreta. Va después de animales.js. */
// Pelaje y plumón (31/12/2026): vetas finas a lo largo del cuerpo, por píxel, que se apagan de lejos. fx = finura de costado, fz = a lo largo, k = cuánto se nota
function PELO(S,fx,fz,k){ const f=v=>v.toFixed(2); S.vertexShader=S.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPelo; varying float vPd;').replace('#include <project_vertex>','#include <project_vertex>\nvPelo=position; vPd=-mvPosition.z;');
  S.fragmentShader=S.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vPelo; varying float vPd; float pelK=0.;
    float pH(vec3 p){ p=fract(p*.1031); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
    float pN(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(pH(i),pH(i+vec3(1,0,0)),f.x),mix(pH(i+vec3(0,1,0)),pH(i+vec3(1,1,0)),f.x),f.y),mix(mix(pH(i+vec3(0,0,1)),pH(i+vec3(1,0,1)),f.x),mix(pH(i+vec3(0,1,1)),pH(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
    .replace('#include <color_fragment>',`#include <color_fragment>
    { float ce=1.-smoothstep(${f(8)},${f(34)},vPd*min(1.,projectionMatrix_y())); if(ce>.01){ vec3 q=vPelo*vec3(${f(fx)},${f(fx*.8)},${f(fz)}); q.y+=vPelo.z*${f(fx*.35)}; pelK=((pN(q+40.)-.5)*1.1+(pN(q*.31+9.)-.5)*.8)*ce; diffuseColor.rgb*=1.+pelK*${f(k*2)}; } }`.replace('*min(1.,projectionMatrix_y())','')); }
(()=>{
  const V=(x,y,z)=>[x,y,z], e=(x,y,z,a,b,c,col)=>({t:0,p:[x,y,z],r:[a,b,c],col}), c=(a,b,ra,rb,col)=>({t:1,a,b,ra,rb,col});
  const par=f=>[f(1),f(-1)];
  function dist(q,x,y,z){ if(!q.t){ const X=x-q.p[0], Y=y-q.p[1], Z=z-q.p[2], r=q.r, u=X/r[0], v=Y/r[1], w=Z/r[2], k0=Math.sqrt(u*u+v*v+w*w); if(k0<1e-4) return -Math.min(r[0],r[1],r[2]); const a=u/r[0], b=v/r[1], d=w/r[2]; return k0*(k0-1)/Math.sqrt(a*a+b*b+d*d); }
    const A=q.a, bx=q.b[0]-A[0], by=q.b[1]-A[1], bz=q.b[2]-A[2], px=x-A[0], py=y-A[1], pz=z-A[2]; let h=(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz); h=h<0?0:h>1?1:h; const dx=px-bx*h, dy=py-by*h, dz=pz-bz*h; return Math.sqrt(dx*dx+dy*dy+dz*dz)-(q.ra+(q.rb-q.ra)*h); }
  // superficie: {P,N,I,W} con el peso de cada parte en cada vértice (para pintar después)
  function red(L,h,k,ruido,q0=1.95){ h*=q0*(gfx==='baja'||gfx==='retro'||(typeof MOVIL!=='undefined'&&MOVIL)?1.22:1); const lo=[1e9,1e9,1e9], hi=[-1e9,-1e9,-1e9]; for(const q of L){ const pts=q.t?[[q.a,q.ra],[q.b,q.rb]]:[[q.p,null]]; for(const [p,r] of pts) for(let i=0;i<3;i++){ const R=(r==null?q.r[i]:r)+h*2; lo[i]=Math.min(lo[i],p[i]-R); hi[i]=Math.max(hi[i],p[i]+R); } }
    const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1), F=new Float32Array(n[0]*n[1]*n[2]), id=(i,j,l)=>i+n[0]*(j+n[1]*l);
    const f=(x,y,z)=>{ let d=1e3; for(const q of L){ const v=dist(q,x,y,z), g=Math.max(0,k-Math.abs(d-v)); d=Math.min(d,v)-g*g/(4*k); } return ruido?d+ruido(x,y,z):d; };
    for(let l=0;l<n[2];l++) for(let j=0;j<n[1];j++) for(let i=0;i<n[0];i++) F[id(i,j,l)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+l*h);
    const vi=new Int32Array(F.length).fill(-1), P=[], N=[], I=[];
    const ED=[]; for(let a=0;a<8;a++) for(let b=0;b<3;b++) if(!(a>>b&1)) ED.push([a,a|1<<b]);
    for(let l=0;l<n[2]-1;l++) for(let j=0;j<n[1]-1;j++) for(let i=0;i<n[0]-1;i++){ let s=0; const C=[]; for(let a=0;a<8;a++){ const v=F[id(i+(a&1),j+(a>>1&1),l+(a>>2))]; C.push(v); if(v<0) s++; } if(!s||s===8) continue;
      let x=0,y=0,z=0,m=0; for(const [a,b] of ED) if((C[a]<0)!==(C[b]<0)){ const t=C[a]/(C[a]-C[b]); x+=(a&1)+((b&1)-(a&1))*t; y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t; z+=(a>>2)+((b>>2)-(a>>2))*t; m++; }
      const X=lo[0]+(i+x/m)*h, Y=lo[1]+(j+y/m)*h, Z=lo[2]+(l+z/m)*h, u=h*.35, gx=f(X+u,Y,Z)-f(X-u,Y,Z), gy=f(X,Y+u,Z)-f(X,Y-u,Z), gz=f(X,Y,Z+u)-f(X,Y,Z-u), gl=Math.hypot(gx,gy,gz)||1; vi[id(i,j,l)]=P.length/3; P.push(X,Y,Z); N.push(gx/gl,gy/gl,gz/gl); }
    for(let l=1;l<n[2]-1;l++) for(let j=1;j<n[1]-1;j++) for(let i=1;i<n[0]-1;i++){ const o=F[id(i,j,l)]<0;
      for(let b=0;b<3;b++){ const d=[0,0,0]; d[b]=1; if(o===(F[id(i+d[0],j+d[1],l+d[2])]<0)) continue; const u=[0,0,0], w=[0,0,0]; u[(b+1)%3]=1; w[(b+2)%3]=1;
        const A=vi[id(i,j,l)], B=vi[id(i-u[0],j-u[1],l-u[2])], C=vi[id(i-u[0]-w[0],j-u[1]-w[1],l-u[2]-w[2])], D=vi[id(i-w[0],j-w[1],l-w[2])]; if(A<0||B<0||C<0||D<0) continue; if(o) I.push(A,B,C,A,C,D); else I.push(A,C,B,A,D,C); } }
    const W=[]; for(let i=0;i<P.length;i+=3){ const w=[]; let s=0; for(const q of L){ const v=Math.exp(-Math.max(-.02,dist(q,P[i],P[i+1],P[i+2]))/(k*.35)); w.push(v); s+=v; } W.push(w.map(v=>v/s)); }
    return {P,N,I,W,L}; }
  const _c=new THREE.Color(), rgb=h=>{ _c.set(h); return [_c.r,_c.g,_c.b]; };
  // pinta: cols = nombre de color → hex; tinte(x,y,z,nx,ny,nz,rgb) retoca; extra = [[geometría,color]…]
  function pinta(S,cols,tinte,extra){ const P=S.P.slice(), N=S.N.slice(), I=S.I.slice(), C=[], K=S.L.map(q=>rgb(cols[q.col||'a']??cols.a));
    for(let v=0;v<S.W.length;v++){ const w=S.W[v], o=[0,0,0]; for(let q=0;q<w.length;q++) for(let i=0;i<3;i++) o[i]+=w[q]*K[q][i]; const x=P[v*3], y=P[v*3+1], z=P[v*3+2], ny=N[v*3+1]; if(tinte) tinte(x,y,z,N[v*3],ny,N[v*3+2],o);
      const g=.93+.07*Math.sin(x*37+z*23)*Math.sin(y*31+z*17), s=g*(1+.07*ny-(ny<-.2?.16*(-ny-.2):0)); C.push(o[0]*s,o[1]*s,o[2]*s); }
    for(const [g0,h] of extra||[]){ const g=g0.index?g0.toNonIndexed():g0, p=g.attributes.position, n=g.attributes.normal, k=rgb(h), b=P.length/3; for(let i=0;i<p.count;i++){ P.push(p.getX(i),p.getY(i),p.getZ(i)); N.push(n.getX(i),n.getY(i),n.getZ(i)); C.push(...k); I.push(b+i); } }
    const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); G.setIndex(I); G.computeBoundingSphere(); return G; }
  // sueltos: tubo entre dos puntos, bolita y oreja
  const tubo=(a,b,r0,r1,s=6)=>{ const A=new THREE.Vector3(...a), B=new THREE.Vector3(...b), d=B.clone().sub(A), g=new THREE.CylinderGeometry(r1,r0,d.length(),s); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()))); const m=A.add(B).multiplyScalar(.5); return g.translate(m.x,m.y,m.z); };
  const bola=(x,y,z,r)=>new THREE.SphereGeometry(r,7,5).translate(x,y,z);
  const oreja=(x,y,z,l,w,az,ax=0)=>new THREE.SphereGeometry(1,7,5).scale(w,l/2,w*.35).translate(0,l*.42,0).rotateX(ax).rotateZ(az).translate(x,y,z);
  const crin=(pts,al,an)=>{ const L=[]; for(let i=0;i<pts.length-1;i++) L.push(tubo(pts[i],pts[i+1],an,an*.9,5)); return L; };

  const FORMA={}, forma=(k,f)=>FORMA[k]||(FORMA[k]=f());
  // patas: H = alto; delantera recta con rodilla, trasera con garrón
  const pata=(k,H,r,atras,ped)=>forma('p'+k+atras,()=>{ const L=atras?[c([0,.02,0],[0,-H*.36,H*.05],r*1.45,r*.9),c([0,-H*.36,H*.05],[0,-H*.5,-H*.09],r*.85,r*.56),c([0,-H*.5,-H*.09],[0,-H*.86,-H*.05],r*.52,r*.42),e(0,-H*.86,-H*.045,r*.5,r*.5,r*.52)]
      :[c([0,.02,0],[0,-H*.44,.0],r*1.25,r*.66),e(0,-H*.48,.01,r*.62,r*.72,r*.62),c([0,-H*.5,0],[0,-H*.85,0],r*.47,r*.42),e(0,-H*.86,.005,r*.5,r*.5,r*.52)]; const zp=atras?-H*.045:0;
    L.push(c([0,-H*.88,zp],[0,-H*.955,zp+r*.35],r*.46,r*.62,'casco')); if(ped) L.push(e(0,-H*.97,zp+r*.7,r*.62,r*.3,r*.95,'casco')); return red(L,Math.max(.012,r*.36),r*.45,null,1.42); });
  const patas=(k,H,r,col,casco,ped,pie)=>[0,1].map(a=>pinta(pata(k,H,r,a,ped),{a:col,casco},pie?(x,y,z,nx,ny,nz,o)=>{ if(y<-H*.55){ const q=rgb(pie), t=Math.min(1,(-y/H-.55)*8); if(y>-H*.9) for(let i=0;i<3;i++) o[i]+=(q[i]-o[i])*t; } }:null));
  const pick=a=>a[(Math.random()*a.length)|0], mancha=(x,y,z,s)=>Math.sin(x*4.1+s)+Math.sin(y*5.3+s*1.7)+Math.sin(z*3.7+s*2.3+Math.sin(x*3+s))*1.1;
  const clara=(y0,q)=>(x,y,z,nx,ny,nz,o)=>{ if(ny<-.1&&y<y0){ const t=Math.min(1,(-ny-.1)*1.3)*q; for(let i=0;i<3;i++) o[i]+=(Math.min(1,o[i]*1.5+.16)-o[i])*t; } };

  const B={};
  B.vaca=t=>{ const buf=t==='bufalo', ceb=t==='cebu', raza=ceb?'cebu':buf?'bufalo':t==='buey'?'criolla':pick(['hereford','hereford','holando','angus','criolla']), a=raza==='hereford'?0x6e3018:raza==='holando'?0xe6e2d8:raza==='angus'?0x1d1a18:ceb?0xb4b0a4:buf?0x35322f:pick([0x86552e,0x5f4226,0xb59b74]), cara=raza==='hereford'?0xe6e0d2:a, dk=0x241e1a, s0=Math.random()*9;
    const cu=forma(ceb?'cebu':'vaca',()=>red([e(0,1.0,.05,.36,.42,.74),e(0,1.08,-.62,.31,.32,.36),e(0,1.03,.55,.29,.4,.34),c([0,1.33,.55],[0,1.3,-.8],.1,.1),...par(s=>e(s*.2,1.3,-.58,.08,.07,.1)),e(0,.84,-.08,.33,.26,.52),...par(s=>e(s*.2,.92,-.64,.14,.32,.23)),...par(s=>e(s*.21,.92,.5,.13,.3,.19)),c([0,1.12,.62],[0,1.16,.86],.27,.23),e(0,.66,-.4,.14,.12,.17,'ubre'),...(ceb?[e(0,1.47,.5,.13,.2,.2),e(0,.72,.75,.05,.2,.26)]:[])],.058,.12));
    const cz=forma(ceb?'cebuH':'vacaH',()=>red([c([0,0,-.05],[0,.17,.42],.225,.165),e(0,-.17,.14,.055,.2,.24),c([0,.24,.5],[0,.06,.83],.135,.1,'cara'),e(0,.2,.56,.13,.12,.12,'cara'),e(0,.02,.88,.1,.085,.08,'morro'),e(0,.0,.72,.075,.09,.15,'cara'),...(ceb?[e(0,-.32,.25,.03,.22,.24)]:[])],.04,.07));
    const hold=(x,y,z,nx,ny,nz,o)=>{ if(raza==='holando'&&mancha(x,y,z,s0)>.45){ o[0]=o[1]=o[2]=.09; } if(raza==='hereford'&&y<.8&&ny<-.1){ o[0]=.86; o[1]=.82; o[2]=.74; } };
    const X=[[bola(-.118,.24,.62,.022),dk],[bola(.118,.24,.62,.022),dk],[oreja(-.13,.27,.45,.24,.07,1.75),a],[oreja(.13,.27,.45,.24,.07,-1.75),a]];
    if(raza!=='angus'&&raza!=='holando') for(const s of [-1,1]){ const w=buf?.42:.2, h=buf?.12:.16; X.push([tubo([s*.09,.33,.47],[s*(.09+w*.7),.36+h*.2,.46],.038,.03),buf?0x2a2826:0xd8d0b6],[tubo([s*(.09+w*.7),.36+h*.2,.46],[s*(.09+w),.36+h*1.3,.5],.03,.006),buf?0x2a2826:0xb8ae92]); }
    return {bodyG:pinta(cu,{a,ubre:raza==='angus'||buf?a:0xc9988a},hold,[[tubo([0,1.3,-.95],[0,.95,-1.06],.035,.022),a],[tubo([0,.95,-1.06],[0,.62,-1.05],.02,.02),a],[bola(0,.55,-1.05,.05).scale(1,1,1),dk]]),
      headG:pinta(cz,{a,cara,morro:raza==='angus'||buf?0x141210:0x8a6a5e},hold,X),head:{p:[0,1.18,.74]},legs:[[-.2,.84,.56],[.2,.84,.56],[-.2,.86,-.66],[.2,.86,-.66]],LG:patas('v',.85,.115,raza==='hereford'?a:raza==='holando'?0xdcd8ce:a,dk,0,raza==='hereford'?0xe0dacc:null),h:1.45,graze:1,grK:1.0}; };
  B.cebu=B.bufalo=B.buey=B.vaca;
  B.caballo=()=>{ const a=pick([0x54301c,0x6e4324,0x1f1a17,0x8f8b84,0x9a6832,0xd8d0c0]), bl=a===0xd8d0c0||a===0x8f8b84, cr=bl?0xa8a194:0x17120e, media=Math.random()<.4, zar=Math.random()<.5&&!bl, lucero=Math.random()<.5;
    const cu=forma('caballo',()=>red([e(0,1.2,-.02,.28,.33,.62),e(0,1.18,.5,.24,.35,.3),e(0,1.27,-.55,.28,.31,.36),e(0,1.05,.1,.25,.24,.45),c([0,1.46,.42],[0,1.42,-.4],.09,.1),...par(s=>e(s*.17,1.08,-.6,.13,.33,.23)),...par(s=>e(s*.17,1.08,.5,.12,.3,.18)),c([0,1.28,.55],[0,1.4,.76],.24,.2)],.052,.11));
    const cz=forma('caballoH',()=>red([c([0,-.02,-.06],[0,.5,.42],.21,.115),c([0,.2,.02],[0,.5,.36],.14,.1),c([0,.6,.45],[0,.36,.74],.105,.07),e(0,.5,.5,.075,.13,.12),e(0,.31,.79,.062,.07,.072,'morro')],.034,.06));
    const X=[[bola(-.088,.57,.56,.02),0x0e0b09],[bola(.088,.57,.56,.02),0x0e0b09],[oreja(-.06,.67,.4,.17,.035,.15),a],[oreja(.06,.67,.4,.17,.035,-.15),a],...crin([[0,.16,-.17],[0,.36,-.01],[0,.55,.2],[0,.68,.36],[0,.6,.5]],0,.042).map(g=>[g,cr])];
    const extra=[[tubo([0,1.4,-.88],[0,1.2,-1.02],.05,.075),cr],[tubo([0,1.2,-1.02],[0,.62,-1.03],.08,.025,7),cr]]; if(Math.random()<.35) extra.push([new THREE.BoxGeometry(.6,.07,.6).translate(0,1.55,.02),0x4e3422],[new THREE.CylinderGeometry(.3,.3,.58,12,1,true,-1.7,3.4).rotateX(Math.PI/2).translate(0,1.27,.02),0x6e5236],[tubo([-.2,1.6,.28],[.2,1.6,.28],.05,.05),0x3a2818],[tubo([-.2,1.6,-.24],[.2,1.6,-.24],.05,.05),0x3a2818]);
    return {bodyG:pinta(cu,{a},clara(1.0,.25),extra),headG:pinta(cz,{a,morro:bl?0x5a5450:0x241a14},(x,y,z,nx,ny,nz,o)=>{ if(lucero&&nz>.1&&z>.44){ const t=Math.max(0,Math.min(1,(.062-Math.abs(x))*34))*Math.min(1,(z-.44)*12)*(z>.74?Math.max(0,1-(z-.74)*14):1); o[0]+=(.86-o[0])*t; o[1]+=(.84-o[1])*t; o[2]+=(.8-o[2])*t; } },X),head:{p:[0,1.3,.62]},legs:[[-.15,1.04,.52],[.15,1.04,.52],[-.16,1.06,-.6],[.16,1.06,-.6]],LG:patas('c',1.05,.092,zar?0x1c1511:a,0x1a1512,0,media?0xd8d2c6:null),h:1.6,graze:1,grK:1.55}; };
  B.oveja=()=>{ const neg=Math.random()<.2, w=neg?0x36302c:pick([0xd6cfbe,0xc8bfa8]), hc=neg?0x1a1715:pick([0x2a2521,0xcfc6b2,0x2a2521]); const lana=(x,y,z)=>.018*(Math.sin(x*26)*Math.sin(y*24+1)*Math.sin(z*25+2));
    const cu=forma('oveja',()=>red([e(0,.72,0,.29,.29,.5),e(0,.74,-.28,.26,.27,.24),e(0,.76,.3,.24,.26,.22),e(0,.6,0,.25,.2,.4),c([0,.82,.38],[0,.92,.5],.17,.13),e(0,.72,-.54,.06,.1,.06)],.036,.09,lana));
    const cz=forma('ovejaH',()=>red([c([0,.0,-.02],[0,.1,.1],.14,.115,'lana'),c([0,.14,.14],[0,.02,.34],.083,.055),e(0,.19,.12,.08,.06,.08,'lana')],.024,.04));
    return {bodyG:pinta(cu,{a:w}),headG:pinta(cz,{a:hc,lana:w},null,[[bola(-.07,.13,.2,.014),0x0e0b09],[bola(.07,.13,.2,.014),0x0e0b09],[oreja(-.07,.15,.13,.13,.035,1.95),hc],[oreja(.07,.15,.13,.13,.035,-1.95),hc]]),head:{p:[0,.88,.46]},legs:[[-.13,.46,.28],[.13,.46,.28],[-.13,.47,-.32],[.13,.47,-.32]],LG:patas('o',.46,.05,hc,0x1a1512),h:.95,graze:1,grK:1.1}; };
  B.cabra=()=>{ const a=pick([0xddd6c8,0x5f4328,0x2a2622,0x9a7d5c]), dos=Math.random()<.4;
    const cu=forma('cabra',()=>red([e(0,.76,0,.19,.23,.42),e(0,.79,-.3,.17,.2,.2),e(0,.76,.3,.16,.24,.18),e(0,.66,-.02,.19,.16,.3),c([0,.95,.25],[0,.95,-.38],.05,.06),...par(s=>e(s*.11,.68,-.3,.08,.2,.13)),c([0,.86,.34],[0,.94,.44],.14,.11)],.034,.07));
    const cz=forma('cabraH',()=>red([c([0,-.02,-.02],[0,.22,.16],.105,.07),c([0,.29,.19],[0,.17,.38],.068,.045),e(0,.27,.22,.06,.06,.07)],.022,.035));
    const X=[[bola(-.056,.28,.26,.013),0x0e0b09],[bola(.056,.28,.26,.013),0x0e0b09],[oreja(-.055,.29,.17,.14,.03,1.9),a],[oreja(.055,.29,.17,.14,.03,-1.9),a],[tubo([0,.12,.35],[0,.02,.36],.018,.003,5),0x4a4038]]; for(const s of [-1,1]) X.push([tubo([s*.03,.34,.18],[s*.05,.47,.1],.02,.014,5),0x6a6252],[tubo([s*.05,.47,.1],[s*.08,.52,-.03],.014,.004,5),0x6a6252]);
    return {bodyG:pinta(cu,{a},(x,y,z,nx,ny,nz,o)=>{ if(dos&&z>.12){ const q=rgb(a===0x2a2622?0x6a4a2a:0x2a2420); o[0]=q[0]; o[1]=q[1]; o[2]=q[2]; } },[[tubo([0,.92,-.46],[0,1.03,-.55],.028,.012,5),a]]),headG:pinta(cz,{a:dos?(a===0x2a2622?0x6a4a2a:0x2a2420):a},null,X),head:{p:[0,.92,.4]},legs:[[-.1,.56,.3],[.1,.56,.3],[-.1,.57,-.33],[.1,.57,-.33]],LG:patas('k',.56,.045,a,0x1e1915),h:1.05,graze:1,grK:1.5}; };
  B.perro=()=>{ const a=pick([0x5f4126,0x27221e,0xb79c74,0x7d5f40,0xd6ccb8,0x99682f]), pecho=Math.random()<.5, gacha=Math.random()<.5;
    const cu=forma('perro',()=>red([e(0,.5,.13,.125,.17,.24),e(0,.52,-.16,.1,.125,.24),e(0,.52,-.31,.105,.13,.13),c([0,.6,.2],[0,.59,-.32],.05,.055),...par(s=>e(s*.075,.44,-.3,.05,.14,.09)),...par(s=>e(s*.08,.47,.2,.05,.14,.08)),c([0,.56,.24],[0,.62,.32],.105,.09)],.026,.06));
    const cz=forma('perroH',()=>red([c([0,-.02,-.02],[0,.14,.11],.082,.066),e(0,.19,.15,.075,.072,.088),c([0,.17,.2],[0,.145,.31],.045,.032),e(0,.19,.2,.05,.045,.05)],.018,.03));
    const X=[[bola(-.04,.205,.222,.011),0x0c0a08],[bola(.04,.205,.222,.011),0x0c0a08],[bola(0,.158,.338,.017),0x0c0a08]]; for(const s of [-1,1]) X.push([gacha?oreja(s*.062,.225,.13,.11,.032,s*-2.5,.2):oreja(s*.048,.235,.12,.1,.028,s*-.25),a]);
    return {bodyG:pinta(cu,{a},pecho?(x,y,z,nx,ny,nz,o)=>{ if(y<.47&&z>.05||z>.3){ o[0]=.86; o[1]=.83; o[2]=.76; } }:clara(.5,.35),[[tubo([0,.58,-.42],[0,.66,-.58],.026,.02,5),a],[tubo([0,.66,-.58],[0,.8,-.64],.02,.008,5),a]]),headG:pinta(cz,{a},pecho?(x,y,z,nx,ny,nz,o)=>{ if(z>.23&&y<.19){ o[0]=.86; o[1]=.83; o[2]=.76; } }:null,X),head:{p:[0,.6,.28]},legs:[[-.075,.42,.2],[.075,.42,.2],[-.075,.42,-.31],[.075,.42,-.31]],LG:patas('d',.42,.037,a,pecho?0xcfc8b8:a,1),h:.75}; };
  B.camello=()=>{ const a=pick([0xa88450,0xb8945e,0x94703f]);
    const cu=forma('camello',()=>red([e(0,1.62,0,.33,.38,.68),e(0,1.62,-.55,.27,.3,.3),e(0,1.6,.5,.26,.36,.3),e(0,2.05,-.04,.2,.36,.34),e(0,1.45,.1,.29,.26,.45),...par(s=>e(s*.16,1.4,-.56,.12,.34,.2)),...par(s=>e(s*.17,1.42,.48,.11,.3,.17)),c([0,1.6,.62],[0,1.55,.82],.23,.18)],.066,.13));
    const cz=forma('camelloH',()=>red([c([0,0,-.05],[0,-.02,.4],.19,.13),c([0,-.02,.4],[0,.5,.66],.13,.095),c([0,.5,.66],[0,.72,.66],.095,.085),c([0,.76,.68],[0,.7,.98],.105,.07),e(0,.68,1.0,.068,.075,.065)],.042,.06));
    return {bodyG:pinta(cu,{a},(x,y,z,nx,ny,nz,o)=>{ if(y>2.2){ o[0]*=.72; o[1]*=.68; o[2]*=.6; } },[[tubo([0,1.72,-.8],[0,1.2,-.9],.035,.018),a]]),headG:pinta(cz,{a},null,[[bola(-.09,.8,.8,.02),0x0e0b09],[bola(.09,.8,.8,.02),0x0e0b09],[oreja(-.08,.84,.66,.11,.03,.5),a],[oreja(.08,.84,.66,.11,.03,-.5),a]]),head:{p:[0,1.56,.68]},legs:[[-.16,1.4,.5],[.16,1.4,.5],[-.16,1.4,-.56],[.16,1.4,-.56]],LG:patas('m',1.4,.095,a,0x5f4e34,1),h:2.4,graze:1,grK:.95}; };
  B.carpincho=()=>{ const a=pick([0x6e4f30,0x7d5d38,0x5f4227]);
    const cu=forma('carpincho',()=>red([e(0,.42,0,.24,.22,.44),e(0,.44,-.28,.25,.24,.25),e(0,.42,.25,.21,.22,.24),c([0,.48,.32],[0,.52,.42],.19,.16)],.036,.08));
    const cz=forma('carpinchoH',()=>red([c([0,0,-.02],[0,.06,.14],.17,.125),c([0,.1,.16],[0,.05,.36],.105,.09),e(0,.03,.4,.085,.085,.06,'morro')],.026,.05));
    return {bodyG:pinta(cu,{a},clara(.4,.3)),headG:pinta(cz,{a,morro:0x3a2a1e},null,[[bola(-.095,.14,.24,.014),0x0c0a08],[bola(.095,.14,.24,.014),0x0c0a08],[oreja(-.07,.18,.12,.07,.03,.4),0x4a3422],[oreja(.07,.18,.12,.07,.03,-.4),0x4a3422]]),head:{p:[0,.5,.36]},legs:[[-.13,.28,.26],[.13,.28,.26],[-.14,.29,-.3],[.14,.29,-.3]],LG:patas('h',.28,.058,a,0x2a1e16,1),h:.75,graze:1,grK:.6}; };
  B.gallina=()=>{ const a=pick([0xdcd6c8,0x7d401e,0x2a2622,0x99602c,0xc09a68]), cola=a===0xdcd6c8?0xc8c2b2:0x17140f;
    const cu=forma('gallina',()=>red([e(0,.27,0,.095,.1,.145),e(0,.29,.07,.075,.085,.08),...par(s=>e(s*.07,.28,-.02,.035,.07,.115,'ala')),c([0,.32,.07],[0,.38,.1],.05,.042)],.017,.035));
    const cz=forma('gallinaH',()=>red([c([0,-.03,-.01],[0,.07,.03],.04,.03),e(0,.095,.04,.033,.033,.038)],.011,.02));
    const X=[[bola(-.03,.1,.055,.006),0x0c0a08],[bola(.03,.1,.055,.006),0x0c0a08],[tubo([0,.09,.07],[0,.08,.112],.013,.001,5),0xc08a30],[new THREE.SphereGeometry(1,6,5).scale(.007,.024,.034).translate(0,.137,.035),0xa81a16],[new THREE.SphereGeometry(1,5,4).scale(.007,.02,.012).translate(0,.055,.075),0xa81a16]], T=[]; for(let i=0;i<5;i++) T.push([new THREE.SphereGeometry(1,6,4).scale(.012,.085,.03).rotateX(-.55-i*.16).translate((i-2)*.012,.38-i*.008,-.15-i*.006),cola]);
    return {bodyG:pinta(cu,{a,ala:_c.set(a).multiplyScalar(.82).getHex()},null,T),headG:pinta(cz,{a},null,X),head:{p:[0,.37,.09]},legs:[[-.04,.19,0],[.04,.19,0]],LG:[0,1].map(()=>pinta(forma('pg',()=>red([c([0,.01,0],[0,-.07,0],.03,.013),c([0,-.07,0],[0,-.18,0],.009,.009,'pie'),c([0,-.183,-.03],[0,-.183,.05],.008,.007,'pie'),...par(s=>c([0,-.183,0],[s*.03,-.183,.04],.008,.006,'pie'))],.009,.01)),{a,pie:0xb88a34})),h:.5,small:1,graze:2,grK:1.2}; };

  const PI=window.PIELES={build:t=>B[t]?B[t](t):null,red,pinta,FORMA};
  // un animal armado suelto (carro, carreta): {g, legs, head}
  const M=window.PIEL_MAT; PI.grupo=t=>{ const A=PI.build(t), g=new THREE.Group(); g.add(new THREE.Mesh(A.bodyG,M)); const h=new THREE.Mesh(A.headG,M); h.position.fromArray(A.head.p); g.add(h); const legs=A.legs.map(([x,y,z],i)=>{ const l=new THREE.Mesh(A.LG[i>1?1:0],M); l.position.set(x,y,z); g.add(l); return l; }); g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); return {g,legs,head:h}; };
})();
