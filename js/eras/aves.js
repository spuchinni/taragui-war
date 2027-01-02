// Aves (pedido de Sebastián): bandadas que comen en el suelo y levantan vuelo cuando hay tiros, explosiones o se acerca un
// tanque; dan vueltas y se vuelven a posar en otro lado. Según el mapa: palomas (ciudades), cuervos (Europa, trincheras),
// gaviotas (Pacífico y costas), garzas blancas y biguás (Corrientes), y buitres que planean en círculos altos sobre el campo
// de batalla (desierto, Chaco y cerca de los puntos). Puramente visual (cada máquina hace las suyas, no viajan por la red).
// Rehechas el 31/12/2026 (Sebastián: "los animales son muy básicos, sobre todo las aves"; eran una bola con dos triángulos): cada especie tiene su cuerpo
// (PIELES.red, como los demás animales), pico, patas con dedos, ojos, cola en abanico y alas de plumas sueltas. Hay dos mallas por especie: parada con las
// alas plegadas y volando. Las alas se doblan en hombro y codo dentro del shader (aW = hombro, codo; aF = ángulos), así son 2 dibujos por especie.
(function(){
  const MAXB=90, c=(a,b,ra,rb,col)=>({t:1,a,b,ra,rb,col});
  const KIND={paloma:{s:1.15,fl:6.5,amp:.85,plan:.15},cuervo:{s:1.15,fl:3.6,amp:.62,plan:.25},gaviota:{s:1.15,fl:2.9,amp:.5,plan:.5},garza:{s:1.05,fl:2.1,amp:.5,plan:.15},bigua:{s:1.1,fl:4.6,amp:.5,plan:.1},buitre:{s:1.15,fl:1.5,amp:.12,soar:1}};
  // medidas en metros: l largo del cuerpo, r grosor, cue cuello, cab cabeza, pic pico, pat patas, inc inclinación parada, env media envergadura, cu cuerda del ala, ded plumas separadas en la punta
  const ESP={
    paloma:{l:.18,r:.053,cue:.075,cab:.026,pic:[.022,.006],pat:.055,inc:.42,env:.33,cu:.13,col:.12,ded:.2,C:{a:0x868c97,panza:0x969ba4,cue:0x3f6258,cab:0x5b626e,ala:0xa4a9b2,pl:0x787e88,pu:0x2e3138,cola:0x656b76,colaP:0x25272d,pic:0x3a3634,pat:0xb04c40,ojo:0xd8702a},banda:1},
    cuervo:{l:.26,r:.058,cue:.07,cab:.036,pic:[.062,.014],pat:.09,inc:.3,env:.47,cu:.17,col:.17,ded:.6,C:{a:0x16171d,panza:0x121217,cue:0x1a1b25,cab:0x15161c,ala:0x1b1d29,pl:0x14151b,pu:0x0c0c10,cola:0x121318,colaP:0x0c0c10,pic:0x17161a,pat:0x141416,ojo:0x050505}},
    gaviota:{l:.26,r:.056,cue:.07,cab:.036,pic:[.048,.010],pat:.075,inc:.16,env:.62,cu:.14,col:.13,ded:.12,C:{a:0xeff0ee,panza:0xf6f6f4,cue:0xf4f4f2,cab:0xf6f6f4,ala:0x99a4ae,pl:0xb4bdc4,pu:0x1c1d20,cola:0xf2f2f0,colaP:0xe8e8e6,pic:0xdfa828,pat:0xd0a068,ojo:0xc8b040}},
    garza:{l:.36,r:.07,cue:.42,cab:.03,pic:[.12,.011],pat:.42,inc:.5,env:.75,cu:.26,col:.12,ded:.3,ese:1,C:{a:0xf4f4ef,panza:0xf6f6f2,cue:0xf6f6f2,cab:0xf6f6f2,ala:0xf0f0ea,pl:0xf4f4f0,pu:0xe4e4dc,cola:0xf0f0ea,colaP:0xe6e6de,pic:0xdca52c,pat:0x1c1b19,ojo:0xd8b030}},
    bigua:{l:.38,r:.066,cue:.21,cab:.033,pic:[.06,.010],pat:.07,inc:.75,env:.5,cu:.17,col:.19,ded:.3,C:{a:0x1b1a1c,panza:0x221f1f,cue:0x19181a,cab:0x1b1a1b,ala:0x2a2624,pl:0x1a191b,pu:0x0f0f11,cola:0x141416,colaP:0x0e0e10,pic:0x8a6c3e,pat:0x161616,ojo:0x2f6a5a}},
    buitre:{l:.36,r:.098,cue:.12,cab:.04,pic:[.055,.015],pat:.14,inc:.55,env:.92,cu:.33,col:.22,ded:1,C:{a:0x2c231d,panza:0x33281f,cue:0x4a3a32,cab:0xa06a5c,ala:0x352a22,pl:0x5b5148,pu:0x1a1613,cola:0x2a221c,colaP:0x1a1512,pic:0xc9bda6,pat:0x8a7e70,ojo:0x120c08}}};
  const tubo=(a,b,r0,r1,s=5)=>{ const A=new THREE.Vector3(...a), B=new THREE.Vector3(...b), d=B.clone().sub(A), g=new THREE.CylinderGeometry(r1,r0,d.length(),s); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()))); const m=A.add(B).multiplyScalar(.5); return g.translate(m.x,m.y,m.z); };
  const col=h=>new THREE.Color(h), mez=(a,b,k)=>col(a).lerp(col(b),k);
  // malla que se va llenando: posición, normal, color y aW (hombro/codo, o pivote y peso del cuello)
  function Malla(){ const P=[],N=[],C=[],A=[],I=[]; return {P,N,C,A,I,
    v(x,y,z,n,k,a){ P.push(x,y,z); N.push(...n); C.push(k.r,k.g,k.b); A.push(...a); return P.length/3-1; },
    suma(G,aw){ const b=P.length/3, p=G.attributes.position, n=G.attributes.normal, q=G.attributes.color; for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i); P.push(x,y,z); N.push(n.getX(i),n.getY(i),n.getZ(i)); C.push(q.getX(i),q.getY(i),q.getZ(i)); A.push(...aw(x,y,z)); } for(let i=0;i<G.index.count;i++) I.push(b+G.index.getX(i)); },
    // da vuelta los triángulos que miran para el otro lado que su normal: con DoubleSide se iluminaban como si fueran el revés
    geo(){ for(let i=0;i<I.length;i+=3){ const [a,b,d]=[I[i]*3,I[i+1]*3,I[i+2]*3], ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],wx=P[d]-P[a],wy=P[d+1]-P[a+1],wz=P[d+2]-P[a+2]; if((uy*wz-uz*wy)*N[a]+(uz*wx-ux*wz)*N[a+1]+(ux*wy-uy*wx)*N[a+2]<0){ const q=I[i+1]; I[i+1]=I[i+2]; I[i+2]=q; } }
      const g=new THREE.BufferGeometry(); for(const [k,a] of [['position',P],['normal',N],['color',C],['aW',A]]) g.setAttribute(k,new THREE.Float32BufferAttribute(a,3)); g.setIndex(I); return g; } }; }
  // pluma: lámina con raquis claro, ancha en el medio y punta redonda. d = dirección (en el plano x,z)
  let LIV=false; const poco=()=>gfx==='baja'||gfx==='retro'||gfx==='media';   // Baja y Media: unos 900 triángulos por ave en vez de 3.400 (un cuervo mide medio metro)
  function pluma(M,x,y,z,dx,dz,l,w,c0,c1,aw,n=[0,1,0],caida=0){ const px=-dz, pz=dx; if(LIV){ const F=[[0,.5],[.62,1],[1,.42]].map(([t,q])=>[1,-1].map(s=>M.v(x+dx*l*t+px*w*q*s*.5,y-caida*l*t*t,z+dz*l*t+pz*w*q*s*.5,n,mez(c0,c1,Math.pow(t,1.6)),aw))); for(let i=0;i<2;i++) M.I.push(F[i][0],F[i][1],F[i+1][0],F[i][1],F[i+1][1],F[i+1][0]); return; }
    const T=[[0,.45],[.3,.95],[.75,1],[.93,.72],[1,.16]], F=[]; for(const [t,q] of T){ const k=mez(c0,c1,Math.pow(t,1.6)), h=k.clone().multiplyScalar(.84); F.push([1,0,-1].map(s=>M.v(x+dx*l*t+px*w*q*s*.5,y-caida*l*t*t+(s?-.0012:.0012),z+dz*l*t+pz*w*q*s*.5,n,s?h:k,aw))); }
    for(let i=0;i<4;i++) for(let s=0;s<2;s++){ const a=F[i][s],b=F[i][s+1],d=F[i+1][s],e=F[i+1][s+1]; M.I.push(a,b,d,b,e,d); } }
  function hacer(k){ const E=ESP[k], C=E.C, out=[]; for(const vuela of [0,1]){
      const M=Malla(), l=E.l, r=E.r, inc=vuela?0:E.inc, ca=Math.cos(inc), sa=Math.sin(inc), y0=vuela?0:Math.max(E.pat+r*.8,sa*l*.8), zp=k==='bigua'?-l*.2:-l*.03, R=(x,y,z)=>[x,y0+y*ca+z*sa,z*ca-y*sa];   // R: del cuerpo acostado al parado
      const L=[c(R(0,0,-l*.12),R(0,-r*.06,l*.22),r*.92,r*.94), c(R(0,r*.1,-l*.5),R(0,0,-l*.1),r*.4,r*.86), c(R(0,-r*.28,-l*.25),R(0,-r*.3,l*.2),r*.62,r*.7,'panza')];
      const base=R(0,r*.25,l*.34); let hd;   // cuello y cabeza
      if(E.ese){ const q=vuela?[[0,-r*.35,l*.55],[0,-r*.1,l*.68],[0,r*.75,l*.5],[0,r*.75,l*.74]].map(p=>R(...p)):[[0,base[1]+.06,base[2]+.09],[0,base[1]+.17,base[2]+.075],[0,base[1]+.28,base[2]+.02],[0,base[1]+.36,base[2]+.05]]; let a=base, ra=r*.5; for(const p of q){ L.push(c(a,p,ra,ra*.72,'cue')); a=p; ra=Math.max(.017,ra*.6); } hd=q[3]; }
      else { const n=vuela?(k==='bigua'?1:.62):1, up=vuela?.12:k==='bigua'?.93:.72; hd=[0,base[1]+E.cue*n*up,base[2]+E.cue*n*Math.sqrt(1-up*up)]; L.push(c(base,hd,r*.66,E.cab*.9,'cue')); }
      const ch=E.cab; L.push(c([0,hd[1],hd[2]-ch*.15],[0,hd[1]+ch*.06,hd[2]+ch*.55],ch,ch*.8,'cab'));
      if(!vuela) for(const s of [1,-1]) L.push(c(R(s*r*.62,r*.24,l*.16),R(s*r*.5,r*.22,-l*.3),r*.38,r*.4,'ala'));   // bulto del ala plegada; las plumas van aparte
      else for(const s of [1,-1]) L.push(c(R(0,r*.3,l*.12),R(s*r*1.1,r*.42,l*.12),r*.5,r*.3,'ala'));
      const X=[], bk=[0,hd[1]-ch*.02,hd[2]+ch*1.25], [pl,pr]=E.pic; X.push([tubo(bk,[0,bk[1]-pl*.12,bk[2]+pl*.72],pr,pr*.62,6),C.pic],[tubo([0,bk[1]-pl*.12,bk[2]+pl*.7],[0,bk[1]-pl*(E.ded>.5||k==='bigua'?.32:.17),bk[2]+pl],pr*.64,pr*.12,5),C.pic]);
      for(const s of [1,-1]){ X.push([new THREE.SphereGeometry(ch*.24,7,5).translate(s*ch*.8,hd[1]+ch*.22,hd[2]+ch*.5),C.ojo],[new THREE.SphereGeometry(ch*.15,6,4).translate(s*ch*.95,hd[1]+ch*.23,hd[2]+ch*.53),0x050505]); }
      const pie=(a,b,s)=>{ for(const q of [-.5,0,.5]) X.push([tubo(b,[b[0]+Math.sin(q)*E.pat*.0+Math.sin(q)*(.018+l*.12),.004,b[2]+Math.cos(q)*(.018+l*.12)],.0035+r*.018,.0025,4),C.pat]); X.push([tubo(b,[b[0],.004,b[2]-l*.09],.0035+r*.012,.002,4),C.pat]); };
      if(!vuela) for(const s of [1,-1]){ const h=[s*r*.45,y0-r*.35,zp], ro=[s*r*.46,E.pat*.52,zp-E.pat*.1], f=[s*r*.48,.006,zp+E.pat*.02]; X.push([tubo(h,ro,r*.24,r*.075+.002,6),E.ese?C.pat:C.panza],[tubo(ro,f,r*.05+.0025,r*.045+.002,5),C.pat]); pie(ro,f,s); }
      else if(E.ese) for(const s of [1,-1]) X.push([tubo([s*.02,-r*.2,-l*.45],[s*.015,-r*.1,-l*.45-E.pat*.85],.009,.006,5),C.pat],[tubo([s*.015,-r*.1,-l*.45-E.pat*.85],[s*.02,-r*.16,-l*.45-E.pat*1.02],.005,.002,4),C.pat]);
      const S=PIELES.red(L,Math.max(.0034,r*.115)*(LIV?1.55:1),r*.42), pv=[base[1],base[2]], dN=Math.hypot(hd[1]-base[1],hd[2]-base[2]);
      const G=PIELES.pinta(S,C,(x,y,z,nx,ny,nz,o)=>{ if(k==='paloma'&&y>base[1]&&ny<.6){ const q=Math.sin(nx*5+y*60)*.5+.5; o[0]+=.05*q; o[2]+=.05*q; } },X);
      M.suma(G,(x,y,z)=>{ const w=vuela?0:Math.min(1,Math.max(0,(((y-pv[0])*(hd[1]-pv[0])+(z-pv[1])*(hd[2]-pv[1]))/(dN*dN))*1.5)); return [pv[0],-w,pv[1]]; });
      // cola: abanico abierto en vuelo, casi cerrado parada
      const nC=vuela?9:5, ab=vuela?(k==='buitre'?.42:.34):.07, tR=R(0,r*.14,-l*.46), iT=vuela?0:Math.min(inc,Math.asin(Math.min(1,Math.max(0,tR[1]-.02)/(E.col+l*.08)))), cT=Math.cos(iT), sT=Math.sin(iT), nu=[0,cT,-sT]; for(let i=0;i<nC;i++){ const a=(i-(nC-1)/2)/((nC-1)/2)*ab, m0=M.P.length/3; pluma(M,0,-Math.abs(a)*.01,0,Math.sin(a),-Math.cos(a),E.col*(1-Math.abs(a)*.12)+l*.08,E.col*.24,C.cola,C.colaP,[0,0,0],nu);
        for(let q=m0;q<M.P.length/3;q++){ const x=M.P[q*3], y=M.P[q*3+1], z=M.P[q*3+2]; M.P[q*3]=x; M.P[q*3+1]=tR[1]+y*cT+z*sT; M.P[q*3+2]=tR[2]+z*cT-y*sT; } }
      // ala plegada: hileras de plumas pegadas al costado (cobertoras arriba, después secundarias y las puntas largas que llegan a la cola)
      if(!vuela) for(const s of [1,-1]){ const m0=M.P.length/3, F=(yy,z,a,ln,w,c0,c1,h)=>pluma(M,yy,h,z,Math.sin(a),-Math.cos(a),ln,w,c0,c1,[0,0,0],[s*.88,.47*ca,-.47*sa]);
        for(let i=0;i<4;i++) F(r*(.02+i*.09),-l*(.16+i*.03),.03+i*.03,l*(.62+i*.05),r*.42,C.pu,C.pu,.0+i*.0006);
        for(let i=0;i<6;i++) F(-r*.34+r*i*.17,-l*(.06+.012*i),.05+.02*i,l*(.44+.02*i),r*.44,C.pl,mez(C.pl,C.pu,.4).getHex(),.004+i*.0006);
        for(let q=0;q<3;q++) for(let i=0;i<6;i++) F(-r*.36+r*i*.19,l*(.02+q*.1)-l*.02*Math.abs(i-2.5),.04+.02*i,l*(.23-.02*q),r*.4,C.ala,mez(C.ala,C.pl,.6).getHex(),.0085+q*.003+i*.0005);
        for(let q=m0;q<M.P.length/3;q++){ const yy=M.P[q*3], h=M.P[q*3+1], z=M.P[q*3+2], t=Math.max(0,Math.min(1,(l*.22-z)/(l*1.0))), an=r*(1.0-.86*t*t)*Math.sqrt(Math.max(.25,1-Math.pow((yy/r-.18)*.62,2))), v=R(s*(an+h+.0015),r*.2+yy*(1-.35*t),z); M.P[q*3]=v[0]; M.P[q*3+1]=v[1]; M.P[q*3+2]=v[2]; } }
      if(vuela) for(const s of [1,-1]){ const sh=r*.8, W=E.env-sh, el=sh+W*.36, mu=sh+W*.66, aw=[sh,el,0], y=r*.42, z0=l*.14, zz=x=>x<el?z0+(x-sh)/(el-sh)*W*.07:z0+W*.07-(x-el)/(mu-el)*W*.05;
        const nS=9, nP=10, cu=E.cu;
        for(let i=0;i<nS;i++){ const x=sh+(el+W*.06-sh)*(i/(nS-1)); pluma(M,s*x,y-.002-i*.0006,zz(x),s*.06,-.998,cu*(.98-.05*Math.abs(i-4)/4),W*.36/nS*1.9,C.pl,k==='gaviota'?0xf0f0ee:k==='buitre'?C.pl:C.pu,aw); }                      // secundarias
        for(let i=0;i<nP;i++){ const q=i/(nP-1), x=el+(mu-el)*(.12+.88*Math.pow(q,.8)), a=.1+1.32*Math.pow(q,1.25), ln=cu*(1-q)+(W*.36)*q*1.06+cu*.12*Math.sin(q*3.1); pluma(M,s*x,y-.009-i*.0006,zz(x),s*Math.sin(a),-Math.cos(a),ln,W*.30/nP*(2.3-E.ded*1.05*q)*(1+cu*.8),q>.4?C.pl:C.pl,C.pu,aw,[0,1,0],-.06*E.ded*q); }   // primarias, abiertas como dedos en los buitres
        for(let i=0;i<13;i++){ const x=sh*.7+(mu-sh*.7)*(i/12), q=i/12; pluma(M,s*x,y+.004+.0005*i,zz(Math.max(sh,x))+cu*.06,s*(.08+q*.5),-1+q*.12,cu*(.56-.14*q),W*.66/13*2.1,C.ala,mez(C.ala,C.pl,.45).getHex(),aw); }                                   // cobertoras
        const br=[[sh*.5,z0],[el,zz(el)],[mu,zz(mu)],[mu+W*.05,zz(mu)-W*.03]], gr=[r*.34,r*.22,r*.12,r*.04]; for(let i=0;i<3;i++){ const g=tubo([s*br[i][0],y+.002,br[i][1]+cu*.02],[s*br[i+1][0],y+.002,br[i+1][1]+cu*.02],gr[i],gr[i+1],7); g.translate(0,-y,0); g.scale(1,.75,1); g.translate(0,y,0); const n=g.attributes.position.count, q=new Float32Array(n*3), cc=col(C.ala); for(let u=0;u<n;u++){ q[u*3]=cc.r; q[u*3+1]=cc.g; q[u*3+2]=cc.b; } g.setAttribute('color',new THREE.BufferAttribute(q,3)); M.suma(g,()=>aw); } }   // brazo y mano
      out.push(M.geo()); } return out; }
  const GEO={}, geo=k=>{ LIV=poco(); const q=k+(LIV?'-':''); return GEO[q]||(GEO[q]=hacer(k)); };
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  mat.onBeforeCompile=S=>{ S.vertexShader=S.vertexShader.replace('#include <common>',`#include <common>
    attribute vec3 aW; attribute vec2 aF;
    vec2 gira2(vec2 p,float a){ float co=cos(a), se=sin(a); return vec2(p.x*co-p.y*se,p.x*se+p.y*co); }`)
    .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
    if(aW.y>0.){ float s=sign(position.x), a=aF.x+(abs(position.x)>aW.y?aF.y:0.); vec2 q=gira2(vec2(objectNormal.x*s,objectNormal.y),a); objectNormal.x=q.x*s; objectNormal.y=q.y; }`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
    if(aW.y>0.){ float s=sign(position.x), ax=abs(position.x), u=min(ax,aW.y)-aW.x, w=max(ax-aW.y,0.); transformed.x=s*(aW.x+u*cos(aF.x)+w*cos(aF.x+aF.y)); transformed.y+=u*sin(aF.x)+w*sin(aF.x+aF.y); transformed.z-=w*abs(aF.y)*.35; }
    else if(aW.y<0.){ vec2 q=gira2(vec2(position.z-aW.z,position.y-aW.x),-aF.x*(-aW.y)); transformed.z=aW.z+q.x; transformed.y=aW.x+q.y; }`)
    .replace('#include <lights_lambert_vertex>','#include <lights_lambert_vertex>\n vLightBack=mix(vLightBack,vLightFront,.4); vIndirectBack=mix(vIndirectBack,vIndirectFront,.6);'); PELO(S,190.,80.,.15); };   // las plumas dejan pasar algo de luz
  let IM={}; const birds=[];
  function setsFor(){ const k=W.key||''; if(W.osm) return [['garza',5],['bigua',6],['paloma',10],['cuervo',6]];
    if(/alamein|kasserine/.test(k)) return [['buitre',5],['paloma',6]]; if(/chaco/.test(k)) return [['buitre',4],['garza',5],['cuervo',6]];
    if(/okinawa|saipan/.test(k)) return [['gaviota',10],['gaviota',8],['garza',4]]; if(W.cfgC&&W.cfgC.city) return [['paloma',12],['paloma',10],['cuervo',6]];
    return [['cuervo',10],['cuervo',8],['paloma',8],['buitre',2]]; }
  const _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _e=new THREE.Euler(0,0,0,'YXZ'), _p=new THREE.Vector3(), _s=new THREE.Vector3(), _c=new THREE.Color(), _d=new THREE.Vector3();
  function setup(){ for(const k in IM) for(const im of IM[k]){ worldGroup.remove(im); im.geometry.dispose(); im.dispose(); } IM={}; birds.length=0;
    for(const [k,n] of setsFor()){ const K=KIND[k]; let cx=rand(-W.bx*.8,W.bx*.8), cz=rand(-W.bz*.8,W.bz*.8);
      if(W.zones.length&&K.soar){ const Z=W.zones[(Math.random()*W.zones.length)|0]; cx=Z.x+rand(-60,60); cz=Z.z+rand(-60,60); }
      for(let q=0;q<30&&!K.soar&&W.water!=null&&heightAt(cx,cz)<W.water+.2;q++){ cx=rand(-W.bx*.8,W.bx*.8); cz=rand(-W.bz*.8,W.bz*.8); }   // no nacen caminando por el fondo del río
      for(let i=0;i<n&&birds.length<MAXB;i++){ const B={k,K,tono:rand(.86,1.12),x:cx+rand(-5,5),z:cz+rand(-5,5),y:0,h:rand(0,6.28),ph:rand(0,6.28),state:K.soar?'soar':'ground',cx,cz,
          r:K.soar?rand(30,70):rand(18,40),alt:K.soar?rand(60,110):rand(12,30),t:rand(0,20),om:(Math.random()<.5?1:-1)*rand(.25,.45),sz:rand(.92,1.08)};
        B.y=heightAt(B.x,B.z); birds.push(B); } }
    for(const k of new Set(birds.map(B=>B.k))){ const N=birds.filter(B=>B.k===k).length; IM[k]=geo(k).map(G0=>{ const G=new THREE.BufferGeometry(); for(const a in G0.attributes) G.setAttribute(a,G0.attributes[a].clone()); G.setIndex(G0.index.clone()); const f=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2); f.setUsage(THREE.DynamicDrawUsage); G.setAttribute('aF',f);
        const im=new THREE.InstancedMesh(G,mat,N); im.setColorAt(0,_c.set(1,1,1)); im.count=0; im.frustumCulled=false; im.castShadow=false; worldGroup.add(im); return im; }); } }
  const scared=B=>noises.some(n=>now-n.t<1.5&&Math.hypot(n.x-B.x,n.z-B.z)<Math.max(60,n.r))||tanks.some(t=>!t.dead&&Math.hypot(t.pos.x-B.x,t.pos.z-B.z)<28);
  function update(dt){ if(!birds.length) return; const live=['play','spectate','deploy','paused','brief'].includes(state); for(const k in IM) for(const im of IM[k]){ im.visible=live; im.count=0; } if(!live) return; camera.getWorldDirection(_d); const cp=camera.position;
    birds.forEach((B,i)=>{ const K=B.K;
      if(B.state==='ground'){ B.y=heightAt(B.x,B.z); B.ph+=dt*3; if(Math.random()<dt*.3) B.h+=rand(-1,1); if((B.dip||0)<.3){ B.x+=Math.sin(B.h)*dt*.15; B.z+=Math.cos(B.h)*dt*.15; }
        if(scared(B)){ B.state='fly'; B.t=rand(18,40); B.cx=B.x+rand(-80,80); B.cz=B.z+rand(-80,80); } }
      else{ // vuela en círculos alrededor de (cx,cz) a cierta altura; los que no planean, después se posan en otro lado
        B.ph+=dt*(K.soar?1:K.fl*(B.state==='land'?.5:1)); const gy=heightAt(B.x,B.z);
        if(B.state==='land'){ const dx=B.tx-B.x, dz=B.tz-B.z, d=Math.hypot(dx,dz); B.h=Math.atan2(dx,dz); const v=Math.min(9,d*1.2+2); B.x+=dx/(d||1)*v*dt; B.z+=dz/(d||1)*v*dt; B.y+=((heightAt(B.tx,B.tz))-B.y)*Math.min(1,dt*(d<6?3:.6));
          if(d<.6&&B.y-heightAt(B.x,B.z)<.3){ B.state='ground'; } if(scared(B)){ B.state='fly'; B.t=rand(15,30); } }
        else { B.a=(B.a??Math.atan2(B.x-B.cx,B.z-B.cz))+B.om*dt*(K.soar?.5:1.4); const tx=B.cx+Math.sin(B.a)*B.r, tz=B.cz+Math.cos(B.a)*B.r;
          const dx=tx-B.x, dz=tz-B.z; B.h=Math.atan2(dx,dz); const v=K.soar?9:14; const d=Math.hypot(dx,dz)||1; B.x+=dx/d*v*dt; B.z+=dz/d*v*dt;
          B.y+=(gy+B.alt-B.y)*Math.min(1,dt*.8); B.t-=dt;
          if(!K.soar&&B.t<0){ let tx2=B.cx+rand(-60,60), tz2=B.cz+rand(-60,60); tx2=clamp(tx2,-W.bx+10,W.bx-10); tz2=clamp(tz2,-W.bz+10,W.bz-10); B.tx=tx2; B.tz=tz2; B.state='land'; } } }
      const dx=B.x-cp.x, dy=B.y-cp.y, dz=B.z-cp.z, D=Math.hypot(dx,dy,dz); if(D>650||(D>4&&dx*_d.x+dy*_d.y+dz*_d.z<D*.15)) return;   // lo que no se ve no se dibuja
      const fly=B.state!=='ground', im=IM[B.k][fly?1:0], n=im.count++; let a, b=0;
      if(fly){ if(K.soar){ a=.16+Math.sin(B.ph*.6)*.03; b=.05+Math.sin(B.ph*.9)*.03; } else { const w=B.ph*6.2832, pl=B.state==='fly'&&Math.sin(B.ph*.35+B.tono*40)<K.plan*2-1?0:1; B.al=(B.al??1)+(pl-(B.al??1))*Math.min(1,dt*4); a=.08+Math.sin(w)*K.amp*B.al; b=-.12*B.al+Math.sin(w-1.1)*K.amp*.75*B.al; } }   // aletea y de a ratos planea
      else a=Math.sin(B.ph*.43+B.tono*30)>.35?1.15+Math.sin(B.ph*2.6)*.3:Math.sin(B.ph*.3)*.12;   // picotea bajando solo el cuello
      if(!fly) B.dip=(B.dip||0)+(a-(B.dip||0))*Math.min(1,dt*9);
      const bank=fly&&B.state!=='land'?-B.om*(K.soar?.5:.6):0, pitch=fly?(B.state==='land'?-.25:-.04):0;
      _e.set(pitch,B.h,bank); _q.setFromEuler(_e); _p.set(B.x,B.y+(fly?.12-(K.soar?0:Math.sin(B.ph*6.2832)*.02*K.amp):0),B.z); _s.setScalar(K.s*B.sz); _m.compose(_p,_q,_s); im.setMatrixAt(n,_m); im.setColorAt(n,_c.setScalar(B.tono)); im.geometry.attributes.aF.setXY(n,fly?a:B.dip,b); });
    for(const k in IM) for(const im of IM[k]) if(im.count){ im.instanceMatrix.needsUpdate=im.instanceColor.needsUpdate=im.geometry.attributes.aF.needsUpdate=true; } }
  const _bw=buildWorld;
  buildWorld=function(key){ const r=_bw.apply(this,arguments); try{ setup(); }catch(e){ console.warn('aves',e); } return r; };
  let last=performance.now();
  const _cu=cullUpdate;
  cullUpdate=function(){ _cu.apply(this,arguments); const t=performance.now(), dt=Math.min(.1,(t-last)/1000); last=t; try{ update(dt); }catch(e){} };
  window.birds=birds; window.AVES={ESP,KIND,geo,mat};
})();
