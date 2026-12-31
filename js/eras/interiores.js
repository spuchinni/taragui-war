/* ---------- Interiores de los edificios que un tanque atraviesa ----------
   19/12/2026, pedido de Sebastián: al romper la planta baja (choques.js) se veía todo vacío: las paredes de los edificios se dibujan
   de un solo lado y desde adentro se veía la calle a través. Ahora, al romperse la planta baja, se arma la planta baja por dentro:
   piso, cielorraso, las 4 paredes con su revestimiento y ventanas (con huecos donde están los boquetes, así por ahí se ve afuera),
   tabiques con puertas, muebles según la época y el tamaño (casa, oficina o salón con columnas), sacos terreros en las ventanas en
   la 2ª Guerra, y por donde pasó el tanque muebles volcados, astillas, cascotes, papeles, cables colgando y un pedazo de techo caído.
   Si el edificio se derrumba (vida ≤ 0) el interior se saca y queda la montaña de escombros de siempre. Solo visual: cada PC el suyo. */
(function(){
  const LIST=[], R=Math.random;
  const mk=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; try{ t.anisotropy=renderer.capabilities.getMaxAnisotropy(); }catch(e){} return t; };
  const TX={};
  const oldEra=()=>(W.era||5)<=4;
  function grime(x,w,h,n){ for(let i=0;i<n;i++){ const X=R()*w, Y=R()*h, r=6+R()*30, g=x.createRadialGradient(X,Y,0,X,Y,r); g.addColorStop(0,'rgba(40,32,24,.22)'); g.addColorStop(1,'rgba(40,32,24,0)'); x.fillStyle=g; x.fillRect(X-r,Y-r,2*r,2*r); } }
  function cracks(x,w,h,n,c){ x.strokeStyle=c||'rgba(40,34,28,.55)'; x.lineWidth=1; for(let i=0;i<n;i++){ let X=R()*w, Y=R()*h; x.beginPath(); x.moveTo(X,Y); for(let k=0;k<6;k++){ X+=(R()-.5)*30; Y+=R()*22; x.lineTo(X,Y); } x.stroke(); } }
  function holes(x,w,h,n){ for(let i=0;i<n;i++){ const X=R()*w, Y=R()*h*.85, r=1.5+R()*3; x.fillStyle='rgba(210,200,180,.5)'; x.beginPath(); x.arc(X,Y,r*1.9,0,7); x.fill(); x.fillStyle='#1a1612'; x.beginPath(); x.arc(X,Y,r,0,7); x.fill(); } }
  // pared: un tramo de ventana (≈3,5 m) × 3,3 m de alto. Tiñe el color de cada edificio (material.color)
  function wallTex(old){ const k=old?'wo':'wn'; if(TX[k]) return TX[k];
    return TX[k]=mk(256,256,(x,w,h)=>{ const yy=m=>h-m/3.3*h;
      if(old){ x.fillStyle='#d8cfb4'; x.fillRect(0,0,w,h);
        for(let X=0;X<w;X+=16) for(let Y=0;Y<h;Y+=22){ x.fillStyle='rgba(120,96,70,.22)'; x.beginPath(); x.ellipse(X+8+(Y/22%2)*8,Y+11,3,6,0,0,7); x.fill(); x.fillStyle='rgba(150,120,90,.15)'; x.fillRect(X+7+(Y/22%2)*8,Y+2,2,18); }   // empapelado
        for(let X=0;X<w;X+=32){ x.fillStyle='rgba(100,80,60,.12)'; x.fillRect(X,0,2,h); }
        x.fillStyle='#5a3e28'; x.fillRect(0,yy(.95),w,.95/3.3*h);                                                       // friso de madera
        for(let X=4;X<w;X+=42){ x.strokeStyle='rgba(30,20,12,.6)'; x.lineWidth=2; x.strokeRect(X,yy(.85),34,.7/3.3*h); }
        x.fillStyle='#3d2a1a'; x.fillRect(0,yy(.95)-3,w,5); x.fillStyle='#2e2014'; x.fillRect(0,yy(.12),w,.12/3.3*h);
        x.fillStyle='#e4dcc4'; x.fillRect(0,yy(3.05),w,6); x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(0,yy(3.05)+6,w,2);   // moldura del cielorraso
        // empapelado que se cae: se ve el revoque y el ladrillo
        for(let i=0;i<3;i++){ const X=R()*w, Y=yy(1.2+R()*1.6), W2=20+R()*40, H2=16+R()*34; x.fillStyle='#b9ad94'; x.fillRect(X,Y,W2,H2); x.fillStyle='rgba(150,70,50,.55)'; for(let b=0;b<H2;b+=7) x.fillRect(X+4+(b/7%2)*6,Y+b+1,W2-10,4); }
      } else { x.fillStyle='#d6d0bc'; x.fillRect(0,0,w,h); for(let i=0;i<1400;i++){ x.fillStyle=`rgba(${120+R()*60|0},${116+R()*60|0},${100+R()*50|0},.08)`; x.fillRect(R()*w,R()*h,2,2); }
        x.fillStyle='#6d6a62'; x.fillRect(0,yy(.1),w,.1/3.3*h); for(let X=0;X<w;X+=20){ x.fillStyle='rgba(0,0,0,.2)'; x.fillRect(X,yy(.1),1,.1/3.3*h); }
        x.fillStyle='rgba(80,90,100,.18)'; x.fillRect(0,yy(1.1),w,2); }
      // ventana (luz de afuera)
      const X0=w*.3, X1=w*.7, Y0=yy(2.55), Y1=yy(.9);
      x.fillStyle=old?'#4a3322':'#8a8d8e'; x.fillRect(X0-7,Y0-7,X1-X0+14,Y1-Y0+12);
      const g=x.createLinearGradient(0,Y0,0,Y1); g.addColorStop(0,'#dfe6e6'); g.addColorStop(.6,'#b9c2bd'); g.addColorStop(1,'#8d9184'); x.fillStyle=g; x.fillRect(X0,Y0,X1-X0,Y1-Y0);
      x.fillStyle=old?'#4a3322':'#8a8d8e'; x.fillRect((X0+X1)/2-3,Y0,6,Y1-Y0); if(old) for(const f of [.33,.66]) x.fillRect(X0,Y0+(Y1-Y0)*f-2,X1-X0,4);
      x.fillStyle='#1f1c18'; for(let i=0;i<4;i++){ const px=X0+R()*(X1-X0), py=Y0+R()*(Y1-Y0); x.beginPath(); x.moveTo(px,py); for(let k=0;k<5;k++) x.lineTo(px+(R()-.5)*26,py+(R()-.5)*26); x.fill(); }   // vidrios rotos
      x.fillStyle=old?'rgba(110,40,36,.85)':'rgba(150,140,110,.8)'; x.fillRect(X0-26,Y0-10,18,Y1-Y0+4); x.fillRect(X1+8,Y0-10,14,(Y1-Y0)*.7);   // cortinas
      x.fillStyle=old?'#cdbfa2':'#c9c6bd'; x.fillRect(X0-12,Y1+2,X1-X0+24,6);                                          // alféizar
      grime(x,w,h,16); cracks(x,w,h,5); holes(x,w,h,7);
      const s=x.createLinearGradient(0,0,0,h*.4); s.addColorStop(0,'rgba(20,16,12,.45)'); s.addColorStop(1,'rgba(20,16,12,0)'); x.fillStyle=s; x.fillRect(0,0,w,h*.4); }); }   // hollín arriba
  function floorTex(old){ const k=old?'fo':'fn'; if(TX[k]) return TX[k];
    return TX[k]=mk(256,256,(x,w,h)=>{ if(old){ for(let r=0;r<16;r++){ const c=88+R()*30|0; x.fillStyle=`rgb(${c},${c*.7|0},${c*.45|0})`; x.fillRect(0,r*16,w,16); x.fillStyle='rgba(20,12,6,.6)'; x.fillRect(0,r*16,w,1.5); for(let X=(r%2)*70;X<w;X+=140) x.fillRect(X,r*16,1.5,16); }
        for(let i=0;i<500;i++){ x.fillStyle='rgba(30,18,10,.15)'; x.fillRect(R()*w,R()*h,6+R()*20,1); } }
      else { for(let i=0;i<8;i++) for(let j=0;j<8;j++){ const c=150+R()*25|0; x.fillStyle=(i+j)%2?`rgb(${c},${c-6},${c-16})`:`rgb(${c-40},${c-44},${c-50})`; x.fillRect(i*32,j*32,32,32); } x.fillStyle='rgba(30,28,24,.5)'; for(let i=0;i<=8;i++){ x.fillRect(i*32,0,1,h); x.fillRect(0,i*32,w,1); } }
      for(let i=0;i<14;i++){ x.fillStyle=`rgba(${170+R()*40|0},${160+R()*40|0},${140+R()*30|0},.5)`; x.fillRect(R()*w,R()*h,1+R()*4,1+R()*4); }   // polvo y cascotitos
      grime(x,w,h,20); }); }
  function ceilTex(){ if(TX.c) return TX.c; return TX.c=mk(256,256,(x,w,h)=>{ x.fillStyle='#bdb6a4'; x.fillRect(0,0,w,h); for(let i=0;i<900;i++){ x.fillStyle='rgba(90,84,72,.08)'; x.fillRect(R()*w,R()*h,3,3); }
      for(let i=0;i<3;i++){ const X=R()*w, Y=R()*h, r=20+R()*40, g=x.createRadialGradient(X,Y,0,X,Y,r); g.addColorStop(0,'rgba(110,86,52,.35)'); g.addColorStop(.8,'rgba(110,86,52,.18)'); g.addColorStop(1,'rgba(110,86,52,0)'); x.fillStyle=g; x.fillRect(X-r,Y-r,2*r,2*r); }   // manchas de humedad
      cracks(x,w,h,8); for(let i=0;i<4;i++){ const X=R()*w, Y=R()*h; x.fillStyle='#6e5c48'; x.fillRect(X,Y,20+R()*30,10+R()*20); x.fillStyle='rgba(60,40,26,.6)'; for(let k=0;k<5;k++) x.fillRect(X+k*7,Y,3,30); } }); }   // revoque caído: se ven los listones

  // ---- geometría ----
  function GB(){ return {p:[],n:[],u:[],c:[]}; }
  function quad(G,a,b,c,d,n,ua,ub,uc,ud){ const cr=[(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])];
    const flip=cr[0]*n[0]+cr[1]*n[1]+cr[2]*n[2]<0, V=flip?[a,c,b,a,d,c]:[a,b,c,a,c,d], U=flip?[ua,uc,ub,ua,ud,uc]:[ua,ub,uc,ua,uc,ud];
    for(let i=0;i<6;i++){ G.p.push(...V[i]); G.n.push(...n); G.u.push(...U[i]); } }
  function mesh(G,m){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(G.p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(G.n,3));
    if(G.u.length) g.setAttribute('uv',new THREE.Float32BufferAttribute(G.u,2)); if(G.c.length) g.setAttribute('color',new THREE.Float32BufferAttribute(G.c,3)); const o=new THREE.Mesh(g,m); return o; }   // sin sombras: la caja del edificio taparía todo el sol
  const _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _e=new THREE.Euler(), _v=new THREE.Vector3(), _s=new THREE.Vector3(1,1,1), _c=new THREE.Color(), _n3=new THREE.Matrix3();
  function addGeo(G,g,M,col,dark){ g=g.index?g.toNonIndexed():g; g.applyMatrix4(M); const P=g.attributes.position, N=g.attributes.normal; _c.set(col).multiplyScalar(dark);
    for(let i=0;i<P.count;i++){ G.p.push(P.getX(i),P.getY(i),P.getZ(i)); G.n.push(N.getX(i),N.getY(i),N.getZ(i)); G.c.push(_c.r,_c.g,_c.b); } }

  // caja sin crear geometrías: un cuarto son cientos y armarlas una por una frenaba el cuadro cuando un tanque rompía la pared (31/12/2026)
  const CJ=(()=>{ const g=new THREE.BoxGeometry(1,1,1).toNonIndexed(), r=[g.attributes.position.array,g.attributes.normal.array]; g.dispose(); return r; })();
  function addBox(G,sx,sy,sz,M,col,dark){ const e=M.elements, P=CJ[0], N=CJ[1]; _c.set(col).multiplyScalar(dark);
    for(let i=0;i<P.length;i+=3){ const x=P[i]*sx, y=P[i+1]*sy, z=P[i+2]*sz, a=N[i], b=N[i+1], c=N[i+2]; G.p.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]); G.n.push(e[0]*a+e[4]*b+e[8]*c,e[1]*a+e[5]*b+e[9]*c,e[2]*a+e[6]*b+e[10]*c); G.c.push(_c.r,_c.g,_c.b); } }

  // ---- un interior ----
  function build(B,entry,fx,fz){
    const old=oldEra(), era=W.era||5, rng=mulberry0(B.i*131+977), rr=(a,b)=>a+rng()*(b-a), pick=a=>a[(rng()*a.length)|0];
    const c=Math.cos(B.a), s=Math.sin(B.a), hw=B.box.ob.hw, hd=B.box.ob.hd, e=.28;
    const toL=(X,Z)=>{ const dx=X-B.x, dz=Z-B.z; return [dx*c-dz*s, dx*s+dz*c]; };
    const fy=Math.min(heightAt(B.x,B.z),heightAt(entry.x,entry.z))+.04, H=clamp(B.top-fy-.7,2.5,3.3);
    const grp=new THREE.Group(); grp.position.set(B.x,fy,B.z); grp.rotation.y=B.a; scene.add(grp);
    const E=toL(entry.x,entry.z), D=[fx*c-fz*s, fx*s+fz*c];
    const I={B,grp,gaps:[[],[],[],[]],old,H,hw,hd,e,E,D,walls:null,rub:[]};
    const tint=new THREE.Color(pick(old?[0xe8d6b0,0xc9d2b8,0xd8c4c0,0xc8c0d6,0xe0d2a8]:[0xe2ddcc,0xc9d6d0,0xe0d6c0,0xd0d4dc])).multiplyScalar(.62);
    I.wallM=new THREE.MeshLambertMaterial({map:wallTex(old),color:tint});
    // piso y cielorraso
    const fl=GB(), X0=-hw+e, X1=hw-e, Z0=-hd+e, Z1=hd-e;
    quad(fl,[X0,0,Z0],[X1,0,Z0],[X1,0,Z1],[X0,0,Z1],[0,1,0],[X0/2,Z0/2],[X1/2,Z0/2],[X1/2,Z1/2],[X0/2,Z1/2]);
    grp.add(mesh(fl,new THREE.MeshLambertMaterial({map:floorTex(old),color:new THREE.Color(.5,.48,.46)})));
    const ce=GB(); quad(ce,[X0,H,Z0],[X1,H,Z0],[X1,H,Z1],[X0,H,Z1],[0,-1,0],[X0/3,Z0/3],[X1/3,Z0/3],[X1/3,Z1/3],[X0/3,Z1/3]);
    grp.add(mesh(ce,new THREE.MeshLambertMaterial({map:ceilTex(),color:new THREE.Color(1.1,1.06,1)})));
    I.walls=null; rebuildWalls(I);
    // ---- muebles ----
    const G=GB(), dk=.6;
    const corr=(x,z,r)=>{ const vx=x-E[0], vz=z-E[1], t=vx*D[0]+vz*D[1]; if(t<-1.5) return false; return Math.abs(vx*D[1]-vz*D[0])<2.3+r; };
    let IT=null;
    const item=(x,z,ry,broken)=>{ IT={m:new THREE.Matrix4()}; _e.set(0,ry,0); _q.setFromEuler(_e); IT.m.compose(_v.set(x,0,z),_q,_s);
      if(broken){ const fall=rng()<.6; _e.set(fall?rr(-1.5,1.5)*(rng()<.5?1:.3):rr(-.25,.25),rr(-.8,.8),fall?rr(-1.5,1.5)*(rng()<.5?.3:1):rr(-.25,.25)); const m2=new THREE.Matrix4().makeRotationFromEuler(_e); m2.setPosition(rr(-.6,.6),fall?.35:0,rr(-.6,.6)); IT.m.multiply(m2); } };
    const bx=(x,y,z,sx,sy,sz,col,ry=0,rx=0,rz=0)=>{ _e.set(rx,ry,rz); _q.setFromEuler(_e); _m.compose(_v.set(x,y,z),_q,_s); if(IT) _m.premultiply(IT.m); addBox(G,sx,sy,sz,_m,col,dk); };
    const cy=(x,y,z,r0,r1,h,col,seg=8)=>{ const g=new THREE.CylinderGeometry(r0,r1,h,seg); _m.makeTranslation(x,y,z); addGeo(G,g,IT?IT.m.clone().multiply(_m):_m,col,dk); };
    const WOOD=old?[0x5a3a22,0x6b4428,0x4a3020,0x7a5634]:[0x8a6a48,0x6e6a64,0xa08a6a,0x5a5a5e], FAB=[0x7a3a32,0x4a5a3a,0x6a5a42,0x3a4a5e,0x8a7a5a];
    const P={
      wardrobe(b){ const w=pick(WOOD); bx(0,1,0,1.25,2,.56,w); bx(0,2.05,0,1.35,.1,.62,w); bx(-.31,1,.285,.58,1.8,.02,0x2a1c10); bx(.31,1,.285,.58,1.8,.02,0x2a1c10); bx(0,1,.3,.04,1.8,.03,0x16100a); return .56; },
      shelf(b){ const w=pick(WOOD); bx(0,.95,0,1.1,1.9,.36,w); for(let k=0;k<4;k++){ bx(0,.15+k*.47,.02,1.02,.03,.34,0x2a1c10); let X=-.48; while(X<.45){ const t=rr(.04,.09), h=rr(.26,.38); if(!b||rng()<.5) bx(X+t/2,.17+k*.47+h/2,.04,t,h,.24,pick([0x7a2a22,0x2a3a5a,0x3a4a2a,0x8a7a4a,0x5a3a5a,0x2a2a2a])); X+=t+.005; } } return .36; },
      bed(b){ const w=pick(WOOD); bx(0,.28,0,1.4,.3,2,w); bx(0,.5,0,1.32,.18,1.9,0xd8d0bc); bx(0,.6,.25,1.36,.06,1.45,pick(FAB)); bx(0,.7,-.75,.9,.14,.35,0xe8e2d4); bx(0,.65,-.98,1.5,1.0,.08,w); return 2; },
      sofa(b){ const f=pick(FAB); bx(0,.25,0,1.9,.4,.85,f); bx(0,.65,-.32,1.9,.6,.2,f); bx(-.88,.5,0,.18,.4,.85,f); bx(.88,.5,0,.18,.4,.85,f); bx(-.45,.5,.05,.85,.12,.6,f); bx(.45,.5,.05,.85,.12,.6,f); return .85; },
      piano(){ bx(0,.7,0,1.5,1.3,.6,0x141210); bx(0,.78,.36,1.4,.06,.18,0xeeeae0); bx(0,.8,.42,1.4,.04,.06,0x141210); bx(0,.25,.3,1.5,.5,.06,0x141210); return .6; },
      stove(){ bx(0,.45,0,.6,.9,.6,0x1e1d1b); cy(0,.95+.75,-.1,.07,.07,1.5,0x1e1d1b); cy(0,H-.3,-.1,.07,.07,.6,0x1e1d1b); return .6; },
      dresser(b){ const w=pick(WOOD); bx(0,.45,0,1.1,.9,.5,w); for(let k=0;k<3;k++) bx(0,.17+k*.28,.255,1,.22,.02,0x2a1c10); if(!b) bx(-.3,1.05,0,.25,.3,.2,pick([0xc0a060,0x8a3a2a])); return .5; },
      cabinet(){ bx(0,.7,0,.5,1.4,.65,0x6a6e66); for(let k=0;k<4;k++) bx(0,.2+k*.34,.33,.44,.28,.02,0x5a5e56); return .65; },
      fridge(){ bx(0,.85,0,.7,1.7,.65,0xe6e4dc); bx(.28,1.2,.33,.04,.4,.04,0x9a9a9a); return .65; },
      counter(){ bx(0,.45,0,1.8,.9,.6,0xc8c0a8); bx(0,.92,0,1.85,.05,.64,0x6a6660); bx(.4,.94,0,.5,.03,.4,0x9a9ea0); return .6; },
      tvset(){ bx(0,.3,0,1.1,.6,.45,pick(WOOD)); bx(0,.85,0,.7,.5,.5,0x2a2a2a); bx(0,.85,.25,.55,.38,.02,0x1a2226); return .5; },
      radiator(){ for(let k=0;k<10;k++) bx(-.45+k*.1,.4,0,.06,.6,.12,0xbab6aa); return .14; },
      sandbags(){ for(let r=0;r<4;r++) for(let k=0;k<3;k++) bx(-.85+k*.85+(r%2)*.42,.16+r*.31,0,.82,.32,.5,pick([0x8b7d60,0x7e7054,0x968866]),rr(-.1,.1)); bx(.9,.15,.7,.6,.3,.4,0x4a5236); bx(.9,.45,.7,.6,.3,.4,0x4a5236); return .5; },
      crate(){ bx(0,.3,0,.9,.6,.6,0x6a5a3a); bx(0,.62,0,.92,.04,.62,0x5a4a2e); return .6; } };
    const table=(x,z,b)=>{ item(x,z,rr(0,3.14),b); const w=pick(WOOD); bx(0,.74,0,1.4,.05,.85,w); for(const a of [-1,1]) for(const d of [-1,1]) bx(a*.62,.36,d*.36,.06,.72,.06,w);
        if(!b&&rng()<.6) bx(rr(-.4,.4),.8,rr(-.2,.2),.25,.06,.18,0xe8e2d0);   // papeles
        for(const [cx,cz,ry] of [[-.95,0,Math.PI/2],[.95,0,-Math.PI/2],[0,-.7,0],[0,.7,Math.PI]]){ if(rng()<.25) continue; const mx=IT.m.clone(); item(0,0,0,b||rng()<.15); IT.m.premultiply(mx);
          const r=new THREE.Matrix4().makeRotationY(ry); r.setPosition(cx,0,cz); IT.m.multiply(r); bx(0,.45,0,.44,.04,.44,w); bx(0,.7,-.2,.44,.5,.04,w); for(const a of [-1,1]) for(const d of [-1,1]) bx(a*.19,.22,d*.19,.04,.45,.04,w); IT.m=mx; }
        IT=null; if(!b&&rng()<.6){ item(x,z,0,false); bx(0,.006,0,2.6,.012,2,pick([0x7a2a22,0x5a3a22,0x3a3a5a]),rr(0,3)); IT=null; } };
    const desk=(x,z,ry,b)=>{ item(x,z,ry,b); const w=pick(WOOD); bx(0,.74,0,1.4,.05,.7,w); bx(-.5,.37,0,.4,.72,.66,w); bx(.66,.37,0,.04,.72,.66,w);
        if(old) bx(.15,.85,.05,.4,.18,.32,0x1e1e1c); else { bx(.15,.95,-.05,.42,.38,.4,0xd6d0bc); bx(.15,.95,.16,.32,.26,.01,0x1e2a2a); }
        bx(-.2,.78,.1,.3,.02,.22,0xeeeae0); IT=null; item(x+Math.sin(ry)*.85,z+Math.cos(ry)*.85,ry+Math.PI,b||rng()<.2); bx(0,.47,0,.46,.05,.46,0x2a2a2a); bx(0,.8,-.21,.44,.6,.05,0x2a2a2a); cy(0,.22,0,.03,.03,.44,0x5a5a5a,5); IT=null; };
    const area=(2*hw)*(2*hd), big=area>220, office=big||(!old&&rng()<.4);
    // tabiques (en el eje largo), con puerta; donde los cruza el tanque quedan rotos
    const along=hw>=hd, span=along?hd:hw, len=along?hw:hd, parts=[];
    if(area>60&&span>3.4&&!big){ for(let q=-len+e+rr(4.5,6);q<len-e-3;q+=rr(4.5,6.5)) parts.push(q); }
    const PC=old?0xc8bca0:0xd0ccbc;
    for(const q of parts){ const door=rr(-span+1.4,span-2.4); let cut=null;
      { const px=along?q:0, pz=along?0:q; const dirP=along?[0,1]:[1,0]; // dónde el pasillo del tanque cruza el tabique
        const den=D[0]*(along?1:0)+D[1]*(along?0:1); if(Math.abs(den)>.15){ const t=((along?q-E[0]:q-E[1]))/den; if(t>-1){ const cpt=along?E[1]+D[1]*t:E[0]+D[0]*t; if(Math.abs(cpt)<span) cut=cpt; } } }
      const segs=[]; let a=-span+e;
      const holesP=[[door,door+1]]; if(cut!==null) holesP.push([cut-2.5,cut+2.5]); holesP.sort((u,v)=>u[0]-v[0]);
      for(const [h0,h1] of holesP){ if(h0>a) segs.push([a,Math.min(h0,span-e)]); a=Math.max(a,h1); } if(a<span-e) segs.push([a,span-e]);
      for(const [s0,s1] of segs){ if(s1-s0<.1) continue; const m=(s0+s1)/2, L=s1-s0; IT=null; if(along) bx(q,H/2,m,.14,H,L,PC); else bx(m,H/2,q,L,H,.14,PC);
        if(along) bx(q,.06,m,.18,.12,L,0x3a2a1a); else bx(m,.06,q,L,.12,.18,0x3a2a1a); }
      // marco de la puerta
      { const m=door+.5; IT=null; if(along){ bx(q,2.05,m,.2,.1,1.1,0x4a3020); bx(q,1.02,door-.03,.2,2.05,.08,0x4a3020); bx(q,1.02,door+1.03,.2,2.05,.08,0x4a3020); } else { bx(m,2.05,q,1.1,.1,.2,0x4a3020); bx(door-.03,1.02,q,.08,2.05,.2,0x4a3020); bx(door+1.03,1.02,q,.08,2.05,.2,0x4a3020); }
        if(rng()<.5){ const ox=along?q+.45:door+.05, oz=along?door+.05:q+.45; IT=null; bx(ox,1.02,oz,along?.9:.05,2,along?.05:.9,0x5a3c24,rr(-.6,.6)); } }
      if(cut!==null) for(const sd of [-1,1]){ const cp=cut+sd*2.5; for(let k=0;k<5;k++){ const hgt=rr(.3,H*.8); IT=null; const o=sd*rr(0,.4); if(along) bx(q,hgt/2,cp+o,.16,hgt,rr(.2,.5),PC,0,0,rr(-.2,.2)); else bx(cp+o,hgt/2,q,rr(.2,.5),hgt,.16,PC,0,rr(-.2,.2),0); }
        for(let k=0;k<9;k++){ const sz=rr(.15,.55); IT=null; bx((along?q:cp)+rr(-1.2,1.2),sz*.3,(along?cp:q)+rr(-1.2,1.2),sz*rr(.8,1.6),sz*rr(.3,.7),sz,pick([PC,0xa08a70,0x8a6a50,0x9a5a44]),rr(0,3),rr(-.4,.4)); } } }
    const nearPart=(x,z,r)=>parts.some(q=>Math.abs((along?x:z)-q)<r);
    // columnas en los salones grandes
    if(big){ const sp=6; for(let x=-hw+sp;x<hw-2;x+=sp) for(let z=-hd+sp;z<hd-2;z+=sp){ IT=null;
        if(corr(x,z,.3)){ bx(x,.45,z,.5,.9,.5,0xbab4a2,rr(0,1),rr(-.2,.2)); bx(x+D[0]*2.5,.25,z+D[1]*2.5,.5,.5,H*.7,0xbab4a2,Math.atan2(D[0],D[1])+rr(-.4,.4)); bx(x,H-.35,z,.5,.7,.5,0xbab4a2); }
        else bx(x,H/2,z,.5,H,.5,0xc4beac); } }
    // contra las paredes
    const WL=[[ [0,-hd+e],[1,0],[0,1],2*hw-2*e ],[ [0,hd-e],[-1,0],[0,-1],2*hw-2*e ],[ [-hw+e,0],[0,-1],[1,0],2*hd-2*e ],[ [hw-e,0],[0,1],[-1,0],2*hd-2*e ]];
    const wallSet=office?(old?['cabinet','shelf','cabinet','stove','crate']:['cabinet','shelf','cabinet','radiator','counter']):(old?['wardrobe','shelf','bed','sofa','piano','stove','dresser']:['wardrobe','shelf','bed','sofa','tvset','fridge','counter','radiator']);
    for(let wi=0;wi<4;wi++){ const [o,t,n,L]=WL[wi], full=(wi<2?2*hw:2*hd), nw=Math.max(1,Math.round(full/3.5)), bay=L/nw;
      for(let k=0;k<nw;k++){ const u=-L/2+bay*(k+.5);
        if(era===3&&rng()<.35){ const x=o[0]+t[0]*u+n[0]*.3, z=o[1]+t[1]*u+n[1]*.3; if(!nearPart(x,z,1.3)){ item(x,z,Math.atan2(n[0],n[1]),corr(x,z,1)); P.sandbags(); IT=null; } continue; }   // posición de tirador en la ventana
        if(rng()<.3) continue;
        for(const du of [-bay*.32,bay*.32]){ if(rng()<.45) continue; const kind=pick(wallSet), uu=u+du;
          const x=o[0]+t[0]*uu, z=o[1]+t[1]*uu; if(nearPart(x,z,1.1)) continue;
          const b=corr(x,z,.8); const depth={wardrobe:.56,shelf:.36,bed:2,sofa:.85,piano:.6,stove:.6,dresser:.5,cabinet:.65,fridge:.65,counter:.6,tvset:.5,radiator:.14,crate:.6}[kind]||.5;
          item(x+n[0]*(depth/2+.03),z+n[1]*(depth/2+.03),Math.atan2(n[0],n[1]),b); P[kind](b); IT=null; } } }
    // en el medio
    let nMid=Math.max(1,Math.round(area/(office?14:22)));
    for(let k=0;k<nMid*3&&k<60;k++){ const x=rr(-hw+1.8,hw-1.8), z=rr(-hd+1.8,hd-1.8); if(nearPart(x,z,1.2)) continue; const b=corr(x,z,.9);
      if(office) desk(x,z,pick([0,Math.PI/2,Math.PI,-Math.PI/2]),b); else table(x,z,b); if(--nMid<=0) break; }
    // lámparas colgando
    for(let k=0;k<Math.max(1,area/40|0);k++){ const x=rr(-hw+1.5,hw-1.5), z=rr(-hd+1.5,hd-1.5); IT=null;
      if(corr(x,z,.2)){ bx(x,H-.6,z,.015,1.2,.015,0x111111,0,rr(-.5,.5)); continue; }
      bx(x,H-.35,z,.015,.7,.015,0x111111); const g=new THREE.CylinderGeometry(.1,.32,.22,10,1,true); _m.makeTranslation(x,H-.78,z); addGeo(G,g,_m,old?0x8a6a3a:0xd8d4c8,dk); }
    // por donde pasó el tanque: astillas, cascotes, papeles, cables y un pedazo de techo
    const Lc=Math.max(2*hw,2*hd)+2;
    for(let k=0;k<70;k++){ const t=rr(0,Lc), off=rr(-2.6,2.6), x=E[0]+D[0]*t+D[1]*off, z=E[1]+D[1]*t-D[0]*off; if(Math.abs(x)>hw-e-.1||Math.abs(z)>hd-e-.1) continue; IT=null;
      const r=rng(); if(r<.35){ const sz=rr(.12,.5); bx(x,sz*.25,z,sz*rr(.8,1.8),sz*rr(.3,.7),sz,pick([0xa89c84,0x9a5a44,0x8a8070,0xbab4a2]),rr(0,3),rr(-.5,.5),rr(-.5,.5)); }
      else if(r<.6) bx(x,.04,z,rr(.6,1.6),.05,rr(.06,.12),pick(WOOD),rr(0,3),0,rr(-.15,.15));
      else if(r<.85) bx(x,.008,z,.21,.01,.29,0xe6e0d0,rr(0,3));
      else bx(x,H-rr(.4,1.2),z,.02,rr(.6,1.6),.02,0x151515,rr(0,3),rr(-.6,.6)); }
    { const t=rr(1.5,3), side=rng()<.5?1:-1, x=E[0]+D[0]*t+D[1]*side*1.6, z=E[1]+D[1]*t-D[0]*side*1.6; IT=null;
      bx(x,H*.45,z,rr(1.6,2.4),.18,rr(1.4,2.2),0xa8a090,Math.atan2(D[0],D[1]),side*rr(.9,1.1),0);   // pedazo de cielorraso caído
      if(old) bx(x+D[0]*.6,H*.5,z+D[1]*.6,.22,.22,3,0x4a3420,Math.atan2(D[0],D[1])+.4,rr(.4,.7)); }
    const fm=mesh(G,new THREE.MeshLambertMaterial({vertexColors:true})); grp.add(fm);
    LIST.push(I); return I; }

  function rebuildWalls(I){ const {hw,hd,e,H}=I, G=GB();
    const WL=[[ [0,-hd+e],[1,0],[0,1],2*hw-2*e,2*hw ],[ [0,hd-e],[-1,0],[0,-1],2*hw-2*e,2*hw ],[ [-hw+e,0],[0,-1],[1,0],2*hd-2*e,2*hd ],[ [hw-e,0],[0,1],[-1,0],2*hd-2*e,2*hd ]];
    for(let wi=0;wi<4;wi++){ const [o,t,n,L,full]=WL[wi], nw=Math.max(1,Math.round(full/3.5)), bay=L/nw, gs=I.gaps[wi].slice().sort((a,b)=>a[0]-b[0]);
      const pcs=[]; let a=-L/2; for(const [g0,g1] of gs){ if(g0>a) pcs.push([a,Math.min(g0,L/2)]); a=Math.max(a,g1); } if(a<L/2) pcs.push([a,L/2]);
      for(const [u0,u1] of pcs){ if(u1-u0<.02) continue; const P=u=>[o[0]+t[0]*u,o[1]+t[1]*u], A=P(u0), B2=P(u1), U0=(u0+L/2)/bay, U1=(u1+L/2)/bay;
        quad(G,[A[0],0,A[1]],[B2[0],0,B2[1]],[B2[0],H,B2[1]],[A[0],H,A[1]],[n[0],0,n[1]],[U0,0],[U1,0],[U1,H/3.3],[U0,H/3.3]); }
      for(const [g0,g1] of gs){ for(const u of [g0,g1]){ if(u<=-L/2||u>=L/2) continue; const P=[o[0]+t[0]*u,o[1]+t[1]*u], sd=u===g0?1:-1;   // canto de la pared rota
        quad(G,[P[0],0,P[1]],[P[0]-n[0]*.45,0,P[1]-n[1]*.45],[P[0]-n[0]*.45,H,P[1]-n[1]*.45],[P[0],H,P[1]],[t[0]*sd,0,t[1]*sd],[.02,0],[.06,0],[.06,.1],[.02,.1]); } } }
    if(I.walls){ I.grp.remove(I.walls); I.walls.geometry.dispose(); }
    I.walls=mesh(G,I.wallM); I.grp.add(I.walls); }

  window.bldInterior=function(B,p,fx,fz){ if(!B||LIST.some(I=>I.B===B)) return; build(B,p,fx,fz); };
  window.bldHoleAt=function(at,nx,nz,w){ const X=at.x-nx*1.4, Z=at.z-nz*1.4; const I=LIST.find(I=>obInside(I.B.box,X,Z)); if(!I) return;
    const B=I.B, c=Math.cos(B.a), s=Math.sin(B.a), dx=at.x-B.x, dz=at.z-B.z, lx=dx*c-dz*s, lz=dx*s+dz*c, {hw,hd,e}=I;
    const d=[Math.abs(lz+hd),Math.abs(lz-hd),Math.abs(lx+hw),Math.abs(lx-hw)], wi=d.indexOf(Math.min(...d));
    const u=[lx,-lx,-lz,lz][wi], half=(w||3.6)/2; I.gaps[wi].push([u-half,u+half]); rebuildWalls(I);
    // cascotes del lado de adentro del boquete
    const rng=mulberry0((B.i*31+I.gaps[wi].length*7)|0), rr=(a,b)=>a+rng()*(b-a), G=GB(), n=[[0,1],[0,-1],[1,0],[-1,0]][wi], tt=[[1,0],[-1,0],[0,-1],[0,1]][wi], o=[[0,-hd+e],[0,hd-e],[-hw+e,0],[hw-e,0]][wi];
    for(let k=0;k<26;k++){ const along=rr(-half-.6,half+.6), out=rr(0,2.4)*Math.pow(rng(),.6), x=o[0]+tt[0]*(u+along)+n[0]*out, z=o[1]+tt[1]*(u+along)+n[1]*out, sz=rr(.15,.6)*(1-out/3.2);
      const s1=sz*rr(.8,1.7), s2=sz*rr(.3,.8); _e.set(rr(-.5,.5),rr(0,3),rr(-.5,.5)); _q.setFromEuler(_e); _m.compose(_v.set(x,sz*.25,z),_q,_s); addBox(G,s1,s2,sz,_m,pick2(rng,[0xa89c84,0x9a5a44,0xbab4a2,0x8a8070]),.62); }
    const m=mesh(G,new THREE.MeshLambertMaterial({vertexColors:true})); I.grp.add(m); };
  const pick2=(rng,a)=>a[(rng()*a.length)|0];
  function drop(I){ scene.remove(I.grp); I.grp.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material&&o.material!==I.wallM&&!o.material.map) o.material.dispose(); }); }
  { const _cu=cullUpdate; cullUpdate=function(){ const r=_cu.apply(this,arguments);
      for(let i=LIST.length-1;i>=0;i--){ const I=LIST[i]; if(I.B.hp<=0||(I.B.box&&I.B.box.dead)){ drop(I); LIST.splice(i,1); } }
      return r; }; }
  { const _cb=clearBattle; clearBattle=function(){ for(const I of LIST) drop(I); LIST.length=0; return _cb.apply(this,arguments); }; }
  window.interioresInfo=()=>LIST.map(I=>({i:I.B.i,w:(2*I.hw).toFixed(1),d:(2*I.hd).toFixed(1),gaps:I.gaps.map(g=>g.length)}));
})();
