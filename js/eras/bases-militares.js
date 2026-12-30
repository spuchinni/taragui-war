/* ---------- Bases militares en los puntos de despliegue (08/12/2026, pedido de Sebastián: "en los puntos donde salen los tanques que sean
   bases militares, buscá el mejor modelo y hacelo idéntico"; referencia de Sketchfab: "Military Outpost Kit 1.0" de britdawgmasterfunk,
   kit modular de puesto militar con muros, búnkeres y torres; por código) ----------
   Envuelve buildWorld: en cada base de despliegue (W.sp) arma, mirando hacia el centro del mapa, un muro en herradura detrás (sacos terreros
   hasta la Guerra de Entreguerras y la 2ª Guerra, gaviones tipo HESCO en la Guerra Fría) con el portón de atrás y barrera, alambre de púas
   en rollo afuera, dos torres de vigilancia, carpas de cumbrera, un galpón Nissen de chapa, tambores de combustible, cajones, red de
   camuflaje sobre un playón, nido de ametralladora a cada lado de la salida, mástil con la bandera del bando, antena de radio y un grupo
   electrógeno. El frente queda abierto (los tanques salen hacia los puntos). Todo se une en una malla por material y por base (cullAdd);
   los muros, torres y el galpón chocan (addPier). Lo que caería sobre un edificio, agua o fuera del mapa no se pone. `basesInfo()` en la consola. */
(()=>{
  const BASES=[]; let mats=null;
  const cv=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; return t; };
  function M(){ if(mats) return mats;
    const bag=cv(128,64,(x,w,h)=>{ x.fillStyle='#7d6f4e'; x.fillRect(0,0,w,h); for(let r=0;r<2;r++) for(let i=-1;i<3;i++){ const ox=i*64+(r?32:0), oy=r*32;
        const g=x.createRadialGradient(ox+32,oy+14,4,ox+32,oy+16,34); g.addColorStop(0,'#a29068'); g.addColorStop(1,'#5d5236'); x.fillStyle=g; x.beginPath(); x.ellipse(ox+32,oy+16,30,14,0,0,7); x.fill();
        x.strokeStyle='rgba(40,32,18,.6)'; x.lineWidth=1.5; x.stroke(); x.beginPath(); x.moveTo(ox+8,oy+16); x.lineTo(ox+56,oy+16); x.strokeStyle='rgba(60,50,30,.35)'; x.stroke(); }
      for(let i=0;i<500;i++){ x.fillStyle=`rgba(${30+Math.random()*60|0},${25+Math.random()*40|0},10,.15)`; x.fillRect(Math.random()*w,Math.random()*h,1,1); } });
    const hes=cv(128,128,(x,w,h)=>{ x.fillStyle='#b7a274'; x.fillRect(0,0,w,h); for(let i=0;i<900;i++){ x.fillStyle=`rgba(${120+Math.random()*60|0},${100+Math.random()*50|0},60,.4)`; x.fillRect(Math.random()*w,Math.random()*h,2,2); }
      x.strokeStyle='#5e5d56'; x.lineWidth=2; for(let i=0;i<=8;i++){ x.beginPath(); x.moveTo(i*16,0); x.lineTo(i*16,h); x.stroke(); x.beginPath(); x.moveTo(0,i*16); x.lineTo(w,i*16); x.stroke(); }
      x.fillStyle='#4a4a44'; x.fillRect(0,0,4,h); x.fillRect(w-4,0,4,h); });
    const cor=cv(64,64,(x,w,h)=>{ for(let i=0;i<w;i++){ const v=110+Math.sin(i/w*Math.PI*16)*30; x.fillStyle=`rgb(${v},${v+4},${v-6})`; x.fillRect(i,0,1,h); }
      for(let i=0;i<120;i++){ x.fillStyle=`rgba(120,70,30,${Math.random()*.35})`; x.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*4,1+Math.random()*6); } });
    const can=cv(64,64,(x,w,h)=>{ x.fillStyle='#646543'; x.fillRect(0,0,w,h); for(let i=0;i<300;i++){ x.fillStyle=`rgba(40,40,20,${Math.random()*.25})`; x.fillRect(Math.random()*w,Math.random()*h,1,3); } });
    const net=cv(128,128,(x,w,h)=>{ x.clearRect(0,0,w,h); const C=['#4a5230','#5f5a36','#3e4428','#6b6440']; for(let i=0;i<260;i++){ x.fillStyle=C[i%4]; x.save(); x.translate(Math.random()*w,Math.random()*h); x.rotate(Math.random()*6); x.fillRect(-7,-3,14,6); x.restore(); }
      x.strokeStyle='rgba(40,40,30,.8)'; x.lineWidth=1; for(let i=0;i<=16;i++){ x.beginPath(); x.moveTo(i*8,0); x.lineTo(i*8,h); x.stroke(); x.beginPath(); x.moveTo(0,i*8); x.lineTo(w,i*8); x.stroke(); } });
    const S=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.9,metalness:0},o));
    mats={bag:S({map:bag}),hes:S({map:hes}),cor:S({map:cor,metalness:.35,roughness:.6}),can:S({map:can}),wood:S({color:0x6b5236}),drum:S({color:0x4b5530,metalness:.3,roughness:.55}),
      steel:S({color:0x3d3f3a,metalness:.4,roughness:.5}),conc:S({color:0x9a968c}),red:S({color:0xa8261c}),white:S({color:0xdedad0}),
      net:new THREE.MeshLambertMaterial({map:net,transparent:true,alphaTest:.35,side:THREE.DoubleSide}),wire:new THREE.MeshBasicMaterial({color:0x3a3a36})}; return mats; }

  // ---- armado: piezas en coordenadas de la base (z = hacia el frente), se hornean y unen por material ----
  function Kit(B){ this.B=B; this.parts=new Map(); }
  Kit.prototype.add=function(g,mat,x,y,z,ry=0,rx=0,rz=0,sx=1,sy=1,sz=1){ const B=this.B, c=Math.cos(B.a), s=Math.sin(B.a);
    const wx=B.x+x*c+z*s, wz=B.z-x*s+z*c; const m=new THREE.Matrix4().compose(new THREE.Vector3(wx,B.y(wx,wz)+y,wz),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,B.a+ry,rz,'YXZ')),new THREE.Vector3(sx,sy,sz));
    let gg=g.index?g.toNonIndexed():g.clone(); gg.applyMatrix4(m);
    { gg.computeBoundingBox(); const b=gg.boundingBox; if(b.max.x-b.min.x>.3||b.max.y-b.min.y>.8) (B.occ||(B.occ=[])).push([b.min.x,b.max.x,b.min.z,b.max.z]); }   if(!gg.attributes.uv) gg.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(gg.attributes.position.count*2),2));   // lo que ocupa: la batería (apoyo-bases.js) no se pone encima
    if(!this.parts.has(mat)) this.parts.set(mat,[]); this.parts.get(mat).push(gg); return {wx,wz}; };
  Kit.prototype.box=function(w,h,d,mat,x,y,z,ry,rx,rz){ return this.add(new THREE.BoxGeometry(w,h,d),mat,x,y,z,ry,rx,rz); };
  Kit.prototype.cyl=function(r,h,mat,x,y,z,n=10,rx=0,rz=0,ry=0,r2){ return this.add(new THREE.CylinderGeometry(r,r2==null?r:r2,h,n),mat,x,y,z,ry,rx,rz); };
  Kit.prototype.build=function(){ const out=[]; for(const [mat,list] of this.parts){ let n=0; for(const g of list) n+=g.attributes.position.count;
      const P=new Float32Array(n*3), N=new Float32Array(n*3), U=new Float32Array(n*2); let o=0;
      for(const g of list){ P.set(g.attributes.position.array,o*3); N.set(g.attributes.normal.array,o*3); U.set(g.attributes.uv.array,o*2); o+=g.attributes.position.count; g.dispose(); }
      const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(P,3)); geo.setAttribute('normal',new THREE.BufferAttribute(N,3)); geo.setAttribute('uv',new THREE.BufferAttribute(U,2)); geo.computeBoundingSphere();
      const m=new THREE.Mesh(geo,mat); m.castShadow=mat!==mats.net&&mat!==mats.wire; m.receiveShadow=true; m.userData.baseMil=1; out.push(m); } return out; };

  function free(B,x,z,r){ const c=Math.cos(B.a), s=Math.sin(B.a), wx=B.x+x*c+z*s, wz=B.z-x*s+z*c;
    if(Math.abs(wx)>W.bx-4||Math.abs(wz)>W.bz-4) return false;
    if(W.water!=null&&heightAt(wx,wz)<W.water+.6) return false;
    try{ if(gridQuery(wx,wz,r+2).some(b=>obPush(wx,wz,r,b))) return false; }catch(e){}
    if(W.deckNear&&W.deckNear(wx,wz,r+3)) return false;
    // mapas reales: nada sobre las calles (el muro de la base del lado chaqueño cortaba la calle de salida y los bots quedaban trabados)
    if(W.osm&&typeof streetSegs!=='undefined'&&streetSegs.length&&nearestSeg(wx,wz,streetSegs).d<r+4) return false;
    return true; }
  // choque: cajas giradas partidas en celdas casi cuadradas (el descarte rápido de 07-tanques.js mira hw/hd sin girar)
  function solid(B,x,z,w,d,h,ry=0){ const a=B.a+ry, n=Math.max(1,Math.round(Math.max(w,d)/Math.min(w,d))), long=w>=d, cw=long?w/n:w, cd=long?d:d/n;
    for(let i=0;i<n;i++){ const t=(i-(n-1)/2)*(long?cw:cd), lx=x+(long?Math.cos(ry)*t:Math.sin(ry)*t), lz=z+(long?-Math.sin(ry)*t:Math.cos(ry)*t);
      const c=Math.cos(B.a), s=Math.sin(B.a), wx=B.x+lx*c+lz*s, wz=B.z-lx*s+lz*c;
      pierObs.push({ob:{cx:wx,cz:wz,c:Math.cos(a),s:Math.sin(a),hw:cw/2,hd:cd/2},top:heightAt(wx,wz)+h,base:1}); } }

  // ---- piezas ----
  function sandWall(K,x,z,len,ry,h=1.15){ K.add(new THREE.BoxGeometry(len,h,1.2,1,1,1),mats.bag,x,h/2,z,ry); K.box(len,.08,1.25,mats.bag,x,h+.02,z,ry); }
  function hesco(K,x,z,len,ry){ const n=Math.max(1,Math.round(len/1.1)); for(let i=0;i<n;i++){ const t=(i-(n-1)/2)*1.1; K.box(1.06,1.35,1.06,mats.hes,x+Math.cos(ry)*t,.675,z-Math.sin(ry)*t,ry); } }
  function wireCoil(K,x,z,len,ry){ const n=Math.round(len/.45), g=new THREE.TorusGeometry(.42,.012,3,10); for(let i=0;i<n;i++){ const t=(i-(n-1)/2)*.45; K.add(g,mats.wire,x+Math.cos(ry)*t,.42,z-Math.sin(ry)*t,ry+Math.PI/2,0,(i%2?.15:-.15)); }
    for(let i=0;i<=Math.round(len/3);i++){ const t=-len/2+i*3; K.box(.06,1.0,.06,mats.wood,x+Math.cos(ry)*t,.5,z-Math.sin(ry)*t,ry); } }
  function tower(K,B,x,z,ry,modern){ const H=5.6, wd=modern?mats.steel:mats.wood;
    for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) K.box(.18,H,.18,wd,x+a*1.15,H/2,z+b*1.15,ry);
    for(const y of [1.6,3.6]) for(const r of [0,Math.PI/2,Math.PI,-Math.PI/2]){ const dx=Math.sin(ry+r)*1.15, dz=Math.cos(ry+r)*1.15; K.box(2.4,.08,.08,wd,x+dx,y,z+dz,ry+r,0,.6); }
    K.box(3.0,.14,3.0,mats.wood,x,H,z,ry); for(const r of [0,Math.PI/2,Math.PI,-Math.PI/2]){ const dx=Math.sin(ry+r)*1.38, dz=Math.cos(ry+r)*1.38; K.add(new THREE.BoxGeometry(3.0,.75,.26),modern?mats.hes:mats.bag,x+dx,H+.45,z+dz,ry+r); }
    for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) K.box(.1,1.4,.1,wd,x+a*1.4,H+1.2,z+b*1.4,ry);
    K.add(new THREE.ConeGeometry(2.3,.8,4),modern?mats.cor:mats.can,x,H+2.25,z,ry+Math.PI/4);
    for(let i=0;i<7;i++) K.box(.6,.05,.07,wd,x+Math.cos(ry)*.0,.4+i*.75,z-1.35,ry);                                                        // escalera
    K.box(.06,H,.06,wd,x-.3,H/2,z-1.38,ry); K.box(.06,H,.06,wd,x+.3,H/2,z-1.38,ry);
    K.cyl(.06,.06,mats.steel,x,H+.95,z+1.2,8); K.box(.08,.08,.9,mats.steel,x,H+.95,z+1.6,ry); K.cyl(.16,.3,mats.steel,x,H+1.0,z+1.0,10,Math.PI/2);   // reflector
    solid(B,x,z,2.6,2.6,H+1); }
  function tent(K,x,z,ry,L=6,Wd=4,H=2.6){ const s=new THREE.Shape(); s.moveTo(-Wd/2,0); s.lineTo(0,H); s.lineTo(Wd/2,0); s.lineTo(-Wd/2,0);
    const g=new THREE.ExtrudeGeometry(s,{depth:L,bevelEnabled:false}); g.translate(0,0,-L/2); K.add(g,mats.can,x,0,z,ry);
    K.box(.06,H+.3,.06,mats.wood,x+Math.sin(ry)*(L/2+.15),(H+.3)/2,z+Math.cos(ry)*(L/2+.15),ry); K.box(.06,H+.3,.06,mats.wood,x-Math.sin(ry)*(L/2+.15),(H+.3)/2,z-Math.cos(ry)*(L/2+.15),ry);
    const d=new THREE.Shape(); d.moveTo(-.7,0); d.lineTo(0,1.6); d.lineTo(.7,0); const dg=new THREE.ShapeGeometry(d); K.add(dg,mats.steel,x+Math.sin(ry)*(L/2+.01),.01,z+Math.cos(ry)*(L/2+.01),ry); }
  function nissen(K,B,x,z,ry,L=10,R=3){ const g=new THREE.CylinderGeometry(R,R,L,16,1,true,-Math.PI/2,Math.PI); g.rotateX(Math.PI/2); g.rotateZ(Math.PI/2);
    K.add(g,mats.cor,x,0,z,ry,0,0); const e=new THREE.CircleGeometry(R,16,0,Math.PI);
    for(const s of [-1,1]){ K.add(e,mats.wood,x+Math.sin(ry)*s*L/2,0,z+Math.cos(ry)*s*L/2,ry+(s>0?0:Math.PI)); K.box(1.4,2.1,.08,mats.steel,x+Math.sin(ry)*s*(L/2+.04),1.05,z+Math.cos(ry)*s*(L/2+.04),ry); }
    for(const s of [-1,1]) for(let i=-1;i<=1;i++) K.box(.06,.6,.9,mats.steel,x+Math.cos(ry)*s*(R*.93)+Math.sin(ry)*i*3,1.15,z-Math.sin(ry)*s*(R*.93)+Math.cos(ry)*i*3,ry,0,s*.38);
    K.cyl(.12,1.0,mats.steel,x+Math.cos(ry)*1.2,R+.3,z-Math.sin(ry)*1.2,8); solid(B,x,z,2*R,L,R,ry); }
  function drums(K,x,z,n,stack){ let k=0; for(let i=0;i<n;i++){ const a=i*2.4, r=.66*Math.sqrt(i); K.cyl(.29,.88,mats.drum,x+Math.cos(a)*r,.44,z+Math.sin(a)*r,12); if(stack&&i<n/3) K.cyl(.29,.88,mats.drum,x+Math.cos(a)*r,1.32,z+Math.sin(a)*r,12); k++; }
    K.cyl(.29,.88,mats.drum,x+1.2,.29,z-.4,12,Math.PI/2,0,.6); }
  function crates(K,x,z,ry){ for(let i=0;i<3;i++) for(let j=0;j<2;j++){ if(i===2&&j===1) continue; K.box(1.1,.5,.6,mats.wood,x+Math.cos(ry)*(i-1)*1.15,.25+j*.5,z-Math.sin(ry)*(i-1)*1.15,ry); } }
  function camoNet(K,x,z,ry,w=11,d=8){ const g=new THREE.PlaneGeometry(w,d,6,4); const p=g.attributes.position; for(let i=0;i<p.count;i++){ const u=p.getX(i)/w*2, v=p.getY(i)/d*2; p.setZ(i,-(1-u*u)*(1-v*v)*.6); }
    g.computeVertexNormals(); K.add(g,mats.net,x,3.0,z,ry,-Math.PI/2);
    for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,0]]){ const dx=Math.cos(ry)*a*(w/2-.3)+Math.sin(ry)*b*(d/2-.3), dz=-Math.sin(ry)*a*(w/2-.3)+Math.cos(ry)*b*(d/2-.3); K.box(.1,a||b?3.0:2.4,.1,mats.wood,x+dx,(a||b?1.5:1.2),z+dz,ry); } }
  function mgNest(K,x,z,ry,modern){ for(let i=0;i<7;i++){ const a=-1.35+i*.45; K.add(new THREE.BoxGeometry(1.1,.9,.6),modern?mats.hes:mats.bag,x+Math.sin(ry+a)*1.6,.45,z+Math.cos(ry+a)*1.6,ry+a); }
    K.cyl(.05,.7,mats.steel,x,.55,z,6); K.box(.12,.12,1.2,mats.steel,x,.95,z+.4,ry); K.box(.25,.2,.25,mats.drum,x+.3,.95,z,ry); }
  function radio(K,x,z){ K.cyl(.05,9,mats.steel,x,4.5,z,6); for(const a of [0,2.1,4.2]){ const L=Math.hypot(9,3.2), ang=Math.atan2(3.2,9); K.cyl(.012,L,mats.wire,x+Math.cos(a)*1.6,4.5,z+Math.sin(a)*1.6,3,Math.sin(a)*ang,-Math.cos(a)*ang); }
    K.box(.9,.6,.6,mats.drum,x+.8,.3,z+.6); }
  function gate(K,B,x,z,ry,modern){ for(const s of [-1,1]){ K.box(.3,1.1,.3,mats.white,x+Math.cos(ry)*s*3.2,.55,z-Math.sin(ry)*s*3.2,ry); }
    K.box(6.4,.12,.12,mats.red,x,1.0,z,ry); for(let i=-2;i<=2;i+=2) K.box(.6,.13,.13,mats.white,x+Math.cos(ry)*i,1.0,z-Math.sin(ry)*i,ry);
    K.box(1.8,2.4,1.6,modern?mats.hes:mats.wood,x+Math.cos(ry)*4.6,1.2,z-Math.sin(ry)*4.6,ry); K.add(new THREE.ConeGeometry(1.5,.5,4),mats.cor,x+Math.cos(ry)*4.6,2.65,z-Math.sin(ry)*4.6,ry+Math.PI/4); }

  function makeBase(sp,team,idx){ M(); const era=W.era||(W.osm?5:3), modern=era>=4;
    const toC=Math.hypot(sp.x,sp.z)>1?Math.atan2(-sp.x,-sp.z):0;
    const B={x:sp.x,z:sp.z,a:toC,y:(x,z)=>heightAt(x,z),team,idx};
    const K=new Kit(B), R=34;
    // muro en herradura detrás (de 105° a 255° medidos desde el frente), con el portón de atrás
    const segL=4;
    for(let a=105;a<=255;a+=segL/R*180/Math.PI){ const r=a*Math.PI/180, x=Math.sin(r)*R, z=Math.cos(r)*R, ry=r;                     // ry = tangente (el largo del tramo sigue el arco)
      if(Math.abs(a-180)<7){ continue; } if(!free(B,x,z,2.2)) continue;
      if(modern) hesco(K,x,z,segL,ry); else sandWall(K,x,z,segL+.2,ry); solid(B,x,z,segL,1.3,modern?1.4:1.2,ry);
      if(free(B,Math.sin(r)*(R+3.5),Math.cos(r)*(R+3.5),1.2)) wireCoil(K,Math.sin(r)*(R+3.5),Math.cos(r)*(R+3.5),segL,ry); }
    if(free(B,0,-R,4)) gate(K,B,0,-R,0,modern);
    // torres de vigilancia en las esquinas de atrás
    for(const s of [-1,1]){ const r=(180+s*58)*Math.PI/180, x=Math.sin(r)*(R-4), z=Math.cos(r)*(R-4); if(free(B,x,z,2)) tower(K,B,x,z,0,modern); }
    // carpas, galpón, depósito de combustible, cajones, red de camuflaje
    for(let i=0;i<3;i++){ const x=-14+i*5.2, z=-22; if(free(B,x,z,3.4)) tent(K,x,z,0); }
    // objetivos que se pueden destruir cuando la base queda expuesta (asalto.js): cada uno en sus propias mallas
    const obj={}, objK=(k,x0,z0,r,f0)=>{   // si el lugar no está libre (casas, agua en los mapas reales) prueba otros dentro de la base y,
      // si no hay ninguno, lo pone igual: sin los tres objetivos la base no se podía destruir (17/12/2026, Posadas–Encarnación)
      const C=[[x0,z0],[-x0,z0],[x0*.6,z0*.6],[-x0*.6,z0*.6],[x0,z0+8],[-x0,z0+8],[x0*.4,z0-6],[0,z0*.5],[x0*.5,-6],[-x0*.5,-6]];
      const q=C.find(([x,z])=>free(B,x,z,r))||C[0], x=q[0], z=q[1]; const OK=new Kit(B); f0(OK,x,z); const c=Math.cos(B.a), s=Math.sin(B.a); obj[k]={K:OK,x:B.x+x*c+z*s,z:B.z-x*s+z*c,r,lx:x,lz:z}; };
    objK('taller',14,-21,6,(OK,x,z)=>{ nissen(OK,B,x,z,Math.PI/2); gantry(OK,B,x,z+8); });
    if(free(B,-24,-8,3)) drums(K,-24,-8,9,1); if(free(B,-21,-14,2.5)) drums(K,-21,-14,6,0);
    objK('muni',21,-8,3,(OK,x,z)=>{ ammoDump(OK,B,x,z); });
    if(free(B,-1,-12,6)) camoNet(K,-1,-12,0);
    objK('radio',-5,-28,1.6,(OK,x,z)=>{ radio(OK,x,z-.5); radioHut(OK,B,x-3,z+.5); });
    if(free(B,9,-12,1)){ K.box(1.6,1.0,.9,mats.drum,9,.5,-12); K.cyl(.07,.6,mats.steel,9.5,1.25,-12,6); }                               // grupo electrógeno
    // nidos de ametralladora a los costados de la salida
    for(const s of [-1,1]){ const r=s*68*Math.PI/180, x=Math.sin(r)*(R-2), z=Math.cos(r)*(R-2); if(free(B,x,z,2)) mgNest(K,x,z,r,modern); }
    // mástil con la bandera (la tela se pinta con la nación del bando: syncFlags)
    let flag=null;
    if(free(B,4,-8,.6)){ K.cyl(.07,9,mats.white,4,4.5,-8,8); K.cyl(.12,.12,mats.steel,4,9.05,-8,8);
      const c=Math.cos(B.a), s=Math.sin(B.a), wx=B.x+4*c-8*s, wz=B.z-4*s-8*c;
      flag=new THREE.Mesh(new THREE.PlaneGeometry(2.1,1.4,8,1),new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide}));
      flag.geometry.translate(1.05,0,0); flag.position.set(wx,heightAt(wx,wz)+8.2,wz); flag.rotation.y=B.a; flag.userData.baseMil=1; }
    const meshes=K.build(); const cy=heightAt(B.x,B.z)+3;
    for(const m of meshes){ scene.add(m); cullAdd(m,B.x,cy,B.z,R+6,1100); }
    if(flag){ scene.add(flag); cullAdd(flag,B.x,cy,B.z,R+6,900); }
    for(const k in obj){ const o=obj[k]; o.meshes=o.K.build(); delete o.K; o.gy=heightAt(o.x,o.z); for(const m of o.meshes){ m.material=m.material.clone(); scene.add(m); cullAdd(m,o.x,o.gy+2,o.z,o.r+6,1100); meshes.push(m); } }
    BASES.push({B,meshes,flag,nat:null,obj}); }
  // pórtico del taller de campaña (donde el vehículo de rescate deja el tanque: rescate.js) y depósito de munición y radio (asalto.js)
  function gantry(K,B,x,z){ const H=4.6, w=2.4, d=2.0;
    for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) K.box(.22,H,.22,mats.drum,x+a*w,H/2,z+b*d,0,0,a*.06);
    for(const b of [-1,1]) K.box(2*w+.4,.3,.24,mats.drum,x,H,z+b*d); K.box(.3,.34,2*d+.4,mats.drum,x,H+.05,z);
    K.box(.4,.3,.3,mats.steel,x,H-.25,z); K.cyl(.025,1.6,mats.steel,x,H-1.15,z,4); K.box(.18,.3,.18,mats.steel,x,H-2,z);           // aparejo y cadena
    K.box(1.6,.9,.8,mats.steel,x+w+1.6,.45,z-1.2); K.box(1.0,.7,.6,mats.drum,x+w+1.7,1.25,z-1.2);                                     // banco con morsa y cajón
    for(let i=0;i<4;i++) K.cyl(.36,.22,mats.steel,x-w-1.4,.11+i*.23,z+1.0,14);                                                          // ruedas de repuesto apiladas
    K.cyl(.29,.88,mats.drum,x-w-1.3,.44,z-1.3,12); K.cyl(.29,.88,mats.drum,x-w-.7,.44,z-1.6,12); }
  function ammoDump(K,B,x,z){ for(let i=0;i<9;i++){ const a=-1.9+i*.475; K.add(new THREE.BoxGeometry(1.1,1.0,.6),mats.bag,x+Math.sin(a+Math.PI)*3.0,.5,z+Math.cos(a+Math.PI)*3.0,a+Math.PI); }
    for(let i=-1;i<=1;i++) for(let j=0;j<3;j++){ if(j===2&&i!==0) continue; K.box(1.1,.48,.6,mats.wood,x+i*1.15,.24+j*.48,z-.5,0); K.box(1.1,.48,.6,mats.wood,x+i*1.15+.3,.24+(j>1?0:j)*.48,z+.5,0); }
    for(let i=0;i<5;i++) K.cyl(.12,.62,mats.drum,x-2+i*.27,.31,z+1.5,8);                                                                 // vainas/proyectiles parados
    K.box(.06,1.6,.06,mats.wood,x+2.2,.8,z+1.6); K.box(.7,.5,.03,mats.red,x+2.2,1.5,z+1.62); }                                          // cartel rojo de peligro
  function radioHut(K,B,x,z){ K.box(2.4,1.7,2.0,mats.can,x,.85,z); K.box(2.6,.12,2.2,mats.wood,x,1.75,z); for(const s of [-1,1]) K.add(new THREE.BoxGeometry(2.4,.9,.6),mats.bag,x,.45,z+s*1.35);
    K.box(.5,.35,.4,mats.drum,x+.6,1.98,z); K.cyl(.02,1.6,mats.steel,x-.8,2.6,z,4); }

  function flagFor(m,nat){ const c=document.createElement('canvas'); c.width=120; c.height=80; const x=c.getContext('2d');
    if(typeof FLAG_DRAW!=='undefined'&&FLAG_DRAW[nat]) FLAG_DRAW[nat](x); else { const N=(typeof NATIONS!=='undefined'&&NATIONS[nat])||{}; const cols=N.uni||['#556b2f','#8b8b6b']; cols.forEach((k,i)=>{ x.fillStyle=typeof k==='number'?'#'+k.toString(16).padStart(6,'0'):k; x.fillRect(i*120/cols.length,0,120/cols.length+1,80); }); }
    if(m.material.map) m.material.map.dispose(); m.material.map=new THREE.CanvasTexture(c); m.material.needsUpdate=true; }
  let fT=0;
  function syncFlags(dt){ fT-=dt; if(fT>0||!BASES.length) return; fT=2;
    for(const b of BASES){ if(!b.flag) continue; const cnt={};
      if(W.sp) for(const tm of [0,1]) if((W.sp[tm]||[]).some(q=>Math.hypot(q.x-b.B.x,q.z-b.B.z)<6)) b.B.team=tm;
      for(const t of (typeof tanks!=='undefined'?tanks:[])) if(t&&t.team===b.B.team&&t.crew&&t.crew.nation) cnt[t.crew.nation]=(cnt[t.crew.nation]||0)+1;
      let best=null,bn=0; for(const k in cnt) if(cnt[k]>bn){ bn=cnt[k]; best=k; }
      if(best&&best!==b.nat){ b.nat=best; flagFor(b.flag,best); }
      const g=b.flag.geometry.attributes.position, tt=performance.now()/1000;                                                          // bandera que flamea
      for(let i=0;i<g.count;i++){ const u=g.getX(i); g.setZ(i,Math.sin(u*2.6-tt*4+b.B.idx)*.12*u/2.1); } g.needsUpdate=true; } }
  let last=performance.now();
  const _cu=cullUpdate; cullUpdate=function(){ const n=performance.now(), dt=Math.min(.5,(n-last)/1000); last=n; try{ syncFlags(dt*8); }catch(e){} return _cu.apply(this,arguments); };

  const _bw=buildWorld;
  buildWorld=function(key){
    for(const b of BASES){ for(const m of b.meshes){ if(m.parent) m.parent.remove(m); m.geometry.dispose(); } if(b.flag){ if(b.flag.parent) b.flag.parent.remove(b.flag); b.flag.geometry.dispose(); } }
    BASES.length=0; const r=_bw.apply(this,arguments);
    // las bases salen de W.spawns (W.sp se arma recién al elegir bando, en assignSpawns); el bando de cada una se busca después
    try{ const S=W.spawns; if(S&&window.BASES_MIL!==false){ let i=0; const L=[].concat(S[0]||[],S[1]||[],S.west||[],S.east||[]);
        for(const s of L){ const p=s.px?toW(...s.px):{x:s.x,z:s.z}; if(p&&isFinite(p.x)) makeBase(p,-1,i++); } } }catch(e){ console.warn('bases-militares',e); }
    return r; };
  window.basesList=()=>BASES;
  window.basesInfo=()=>BASES.map(b=>({x:Math.round(b.B.x),z:Math.round(b.B.z),team:b.B.team,mallas:b.meshes.length,tris:b.meshes.reduce((s,m)=>s+m.geometry.attributes.position.count/3,0),bandera:b.nat}));
})();
