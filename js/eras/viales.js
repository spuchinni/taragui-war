/* ---------- Máquinas viales rehechas (17/12/2026, pedido de Sebastián: "se ven feitos") ----------
   Por código, con referencias de Sketchfab solo para mirar: "Caterpillar 120 Motor Grader" de Aarontresde, "Road Roller" de techpotato,
   "Hyundai Excavator" de thesidekick y "Wheel Loader" de kryik1023. Sin marcas.
   Reemplaza rutaADA.grader / roller / excavator / loader (la obra de ruta-ada.js los usa). Adelante = +z, origen en el suelo.
   Todo lo fijo de cada pieza se une en una malla por material (Bag). Los cilindros hidráulicos se estiran solos entre sus anclajes
   (userData.sync, lo llama obraTick). Ruedas que giran: userData.wheels. */
(()=>{
  if(!window.rutaADA) return;
  const MC=new Map();
  const tex=(k,w,h,fn,rep)=>{ const key='t'+k; if(MC.has(key)) return MC.get(key); const c=document.createElement('canvas'); c.width=w; c.height=h; fn(c.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; if(rep) t.repeat.set(rep[0],rep[1]); t.anisotropy=4; MC.set(key,t); return t; };
  // pintura gastada: grano, polvo abajo, chorreaduras y bordes pelados
  const grime=()=>tex('grime',256,256,(g,w,h)=>{ g.fillStyle='#fff'; g.fillRect(0,0,w,h);
    for(let i=0;i<2600;i++){ const v=200+Math.random()*55|0; g.fillStyle=`rgb(${v},${v},${v})`; g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2); }
    const gr=g.createLinearGradient(0,h*.62,0,h); gr.addColorStop(0,'rgba(120,96,70,0)'); gr.addColorStop(1,'rgba(120,96,70,.55)'); g.fillStyle=gr; g.fillRect(0,0,w,h);
    for(let i=0;i<26;i++){ const x=Math.random()*w, y=Math.random()*h*.5; const s=g.createLinearGradient(0,y,0,y+40+Math.random()*80); s.addColorStop(0,'rgba(90,80,60,.28)'); s.addColorStop(1,'rgba(90,80,60,0)'); g.fillStyle=s; g.fillRect(x,y,1.5+Math.random()*2,120); }
    for(let i=0;i<40;i++){ g.fillStyle='rgba(70,70,70,.35)'; g.fillRect(Math.random()*w,Math.random()<.5?Math.random()*6:h-Math.random()*6,2+Math.random()*10,2); } });
  const M=(c,o)=>{ const k='m'+c+(o?JSON.stringify(o):''); let m=MC.get(k); if(!m){ m=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})); MC.set(k,m); } return m; };
  const P=c=>{ const k='p'+c; let m=MC.get(k); if(!m){ m=new THREE.MeshLambertMaterial({color:c,map:grime()}); MC.set(k,m); } return m; };
  const LB=c=>{ const k='b'+c; let m=MC.get(k); if(!m){ m=new THREE.MeshBasicMaterial({color:c}); MC.set(k,m); } return m; };
  const GL=()=>{ let m=MC.get('glass'); if(!m){ m=new THREE.MeshLambertMaterial({color:0x2a3c48,transparent:true,opacity:.38,depthWrite:false,side:THREE.DoubleSide}); MC.set('glass',m); } return m; };
  const louv=()=>{ const k='louv'; let m=MC.get(k); if(!m){ m=new THREE.MeshLambertMaterial({map:tex('louv',128,128,(g,w,h)=>{ g.fillStyle='#e0aa18'; g.fillRect(0,0,w,h);
      for(let y=10;y<h-8;y+=11){ g.fillStyle='#1a1a1a'; g.fillRect(10,y,w-20,5); g.fillStyle='#f6cf55'; g.fillRect(10,y+5,w-20,1.5); } }),transparent:false}); MC.set(k,m); } return m; };
  const grille=()=>{ const k='grille'; let m=MC.get(k); if(!m){ m=new THREE.MeshLambertMaterial({map:tex('grille',128,128,(g,w,h)=>{ g.fillStyle='#111'; g.fillRect(0,0,w,h);
      g.strokeStyle='#3c3e40'; g.lineWidth=2; for(let x=4;x<w;x+=8){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,h); g.stroke(); } for(let y=4;y<h;y+=8){ g.beginPath(); g.moveTo(0,y); g.lineTo(w,y); g.stroke(); } })}); MC.set(k,m); } return m; };
  const stripes=()=>{ const k='str'; let m=MC.get(k); if(!m){ m=new THREE.MeshLambertMaterial({map:tex('str',128,32,(g,w,h)=>{ g.fillStyle='#f2b705'; g.fillRect(0,0,w,h); g.fillStyle='#151515';
      for(let x=-h;x<w+h;x+=24){ g.beginPath(); g.moveTo(x,h); g.lineTo(x+12,h); g.lineTo(x+12+h,0); g.lineTo(x+h,0); g.fill(); } })}); MC.set(k,m); } return m; };
  const tread=()=>{ const k='tread'; let m=MC.get(k); if(!m){ m=new THREE.MeshLambertMaterial({map:tex('tread',256,64,(g,w,h)=>{ g.fillStyle='#1b1c1e'; g.fillRect(0,0,w,h);
      g.fillStyle='#101112'; for(let x=0;x<w;x+=16){ g.beginPath(); g.moveTo(x,0); g.lineTo(x+7,0); g.lineTo(x+14,h/2); g.lineTo(x+7,h/2); g.fill(); g.beginPath(); g.moveTo(x+8,h); g.lineTo(x+15,h); g.lineTo(x+22,h/2); g.lineTo(x+15,h/2); g.fill(); } })}); MC.set(k,m); } return m; };

  // juntador por material
  function Bag(){ const B=new Map(); return {
    add(g,m){ g=g.index?g.toNonIndexed():g; if(!g.attributes.normal) g.computeVertexNormals(); if(!g.attributes.uv) g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
      if(!B.has(m)) B.set(m,[]); B.get(m).push(g); },
    meshes(G){ const out=[]; for(const [m,L] of B){ let n=0; L.forEach(g=>n+=g.attributes.position.count); const p=new Float32Array(n*3), no=new Float32Array(n*3), uv=new Float32Array(n*2); let o=0;
        for(const g of L){ p.set(g.attributes.position.array,o*3); no.set(g.attributes.normal.array,o*3); uv.set(g.attributes.uv.array,o*2); o+=g.attributes.position.count; }
        const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(p,3)); geo.setAttribute('normal',new THREE.BufferAttribute(no,3)); geo.setAttribute('uv',new THREE.BufferAttribute(uv,2)); geo.computeBoundingSphere();
        const me=new THREE.Mesh(geo,m); me.castShadow=!m.transparent; me.receiveShadow=true; G.add(me); out.push(me); } B.clear(); return out; } }; }
  // parte = grupo + bolsa + kit; al final .done()
  function Part(parent,x,y,z){ const g=new THREE.Group(); g.position.set(x||0,y||0,z||0); parent.add(g); const b=Bag(), K=rutaADA.Kit((geo,m)=>b.add(geo,m));
    K.g=g; K.done=()=>b.meshes(g);
    K.ball=(r,x,y,z,m,sx,sy,sz)=>{ const s=new THREE.SphereGeometry(r,14,10); s.scale(sx||1,sy||1,sz||1); s.translate(x,y,z); K.add(s,m); };
    K.pin=(r,w,x,y,z,m)=>K.wx(r,w,x,y,z,m||M(0x2e3033),10);
    K.plane=(w,h,x,y,z,ry,m,rx)=>{ const p=new THREE.PlaneGeometry(w,h); if(rx) p.rotateX(rx); if(ry) p.rotateY(ry); p.translate(x,y,z); K.add(p,m); };
    K.rbox=(w,h,d,x,y,z,m,r)=>{ r=Math.min(r||.06,w/2-.001,h/2-.001); const s=new THREE.Shape(), hw=w/2-r, hh=h/2-r; s.moveTo(-hw,-h/2); s.lineTo(hw,-h/2); s.quadraticCurveTo(w/2,-h/2,w/2,-hh); s.lineTo(w/2,hh); s.quadraticCurveTo(w/2,h/2,hw,h/2); s.lineTo(-hw,h/2); s.quadraticCurveTo(-w/2,h/2,-w/2,hh); s.lineTo(-w/2,-hh); s.quadraticCurveTo(-w/2,-h/2,-hw,-h/2);
      const e=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:3}); e.translate(x,y,z-d/2); K.add(e,m); };   // canto redondeado visto de frente (eje z)
    return K; }
  // cilindros hidráulicos que siguen a sus anclajes
  function Rods(G){ const L=[], v1=new THREE.Vector3(), v2=new THREE.Vector3(), d=new THREE.Vector3(), UP=new THREE.Vector3(0,1,0);
    return { L,
      add(pa,a,pb,b,rb,rr,col){ const A=new THREE.Object3D(); A.position.set(...a); pa.add(A); const Bo=new THREE.Object3D(); Bo.position.set(...b); pb.add(Bo);
        const bg=new THREE.CylinderGeometry(rb,rb,1,12); bg.translate(0,.5,0); const bm=new THREE.Mesh(bg,col); const rg=new THREE.CylinderGeometry(rr,rr,1,8); rg.translate(0,.5,0); const rm=new THREE.Mesh(rg,M(0xd9dee3));
        const cg=new THREE.CylinderGeometry(rb*1.12,rb*1.12,.07,12); cg.translate(0,.035,0); const cap=new THREE.Mesh(cg,col);
        for(const m of [bm,rm,cap]){ m.castShadow=true; G.add(m); } L.push({A,B:Bo,bm,rm,cap}); },
      sync(){ G.updateMatrixWorld(true); for(const o of L){ o.A.getWorldPosition(v1); o.B.getWorldPosition(v2); G.worldToLocal(v1); G.worldToLocal(v2); d.subVectors(v2,v1); const D=d.length(); if(o.D0==null) o.D0=D; d.normalize();
          o.bm.position.copy(v1); o.bm.quaternion.setFromUnitVectors(UP,d); const lb=Math.min(D,o.D0*.6); o.bm.scale.y=lb;
          o.cap.position.copy(v1).addScaledVector(d,lb-.035); o.cap.quaternion.copy(o.bm.quaternion);
          o.rm.position.copy(v2); o.rm.quaternion.setFromUnitVectors(UP,d.clone().negate()); o.rm.scale.y=Math.max(.05,D-o.D0*.55); } } }; }

  // ---- piezas comunes ----
  // cubierta OTR con tacos en V (eje x). spin: devuelve un grupo que gira
  function tyre(parent,x,y,z,r,w,o){ o=o||{}; const K=Part(parent,x,y,z), rub=M(0x1c1d1f), side=M(0x242527), sd=Math.sign(x)||1;
    { const g=new THREE.CylinderGeometry(r*.93,r*.93,w*.96,28,1,true); g.rotateZ(Math.PI/2); K.add(g,tread()); }
    for(const s of [-1,1]){ const g=new THREE.RingGeometry(r*.6,r*.95,28,1); g.rotateY(s*Math.PI/2); g.translate(s*w*.48,0,0); K.add(g,side);
      const t=new THREE.TorusGeometry(r*.88,r*.08,6,28); t.rotateY(Math.PI/2); t.translate(s*w*.42,0,0); K.add(t,rub); }
    const nL=o.lugs||20; for(let i=0;i<nL;i++) for(const s of [-1,1]){ const a=(i+(s>0?.5:0))/nL*Math.PI*2, g=new THREE.BoxGeometry(w*.44,r*.09,r*.17); g.rotateY(s*.5); g.translate(s*w*.24,r*.94,0); g.rotateX(a); K.add(g,rub); }
    // llanta: disco hundido, aro, cubo, bulones
    const rim=o.rim?P(o.rim):P(0xe9b01c); K.wx(r*.6,w*.7,0,0,0,M(0x2a2b2d),20);
    for(const s of o.both?[-1,1]:[sd]){ K.wx(r*.6,.04,s*w*.4,0,0,rim,22); const t=new THREE.TorusGeometry(r*.6,.025,6,24); t.rotateY(Math.PI/2); t.translate(s*w*.42,0,0); K.add(t,rim);
      K.wx(r*.26,.12,s*w*.42,0,0,rim,14); K.wx(r*.15,.08,s*w*.5,0,0,M(0x3a3c3f),10); for(let k=0;k<10;k++){ const a=k/10*Math.PI*2; K.wx(.022,.06,s*w*.48,Math.cos(a)*r*.2,Math.sin(a)*r*.2,M(0xc9ccd0),6); }
      for(let k=0;k<6;k++){ const a=k/6*Math.PI*2+.3; K.wx(r*.07,.06,s*w*.41,Math.cos(a)*r*.42,Math.sin(a)*r*.42,M(0x1a1a1a),8); } }   // agujeros del disco
    K.done(); return K.g; }
  // operador sentado con chaleco y casco
  function operator(K,x,y,z,ry){ const vest=M(0xd8f21c), refl=M(0xdfe3e6), skin=M(0xb98a64), hel=M(0xf2f2ee), pants=M(0x2a3242), shirt=M(0x3b4a5c);
    const m=new THREE.Matrix4().makeRotationY(ry||0).setPosition(x,y,z), add=(g,mt)=>{ g.applyMatrix4(m); K.add(g,mt); };
    let g=new THREE.BoxGeometry(.4,.5,.26); g.translate(0,.32,-.05); add(g,vest); g=new THREE.BoxGeometry(.41,.04,.27); g.translate(0,.3,-.05); add(g,refl); g=new THREE.BoxGeometry(.41,.04,.27); g.translate(0,.44,-.05); add(g,refl);
    for(const s of [-1,1]){ g=new THREE.BoxGeometry(.15,.15,.46); g.translate(s*.11,.05,.18); add(g,pants); g=new THREE.BoxGeometry(.14,.44,.15); g.translate(s*.11,-.15,.4); add(g,pants); g=new THREE.BoxGeometry(.15,.08,.26); g.translate(s*.11,-.38,.47); add(g,M(0x2a1c12));
      g=new THREE.CylinderGeometry(.05,.05,.32,6); g.rotateX(.9); g.translate(s*.24,.4,.08); add(g,shirt); g=new THREE.CylinderGeometry(.045,.045,.3,6); g.rotateX(1.35); g.translate(s*.22,.33,.3); add(g,shirt); }
    g=new THREE.CylinderGeometry(.06,.07,.08,8); g.translate(0,.6,-.04); add(g,skin); g=new THREE.SphereGeometry(.11,10,8); g.scale(.9,1.05,1); g.translate(0,.73,-.03); add(g,skin);
    g=new THREE.SphereGeometry(.13,12,8,0,Math.PI*2,0,Math.PI/2); g.translate(0,.76,-.03); add(g,hel); g=new THREE.CylinderGeometry(.15,.15,.015,14); g.translate(0,.76,-.01); add(g,hel); }
  // cabina cerrada con ROPS: piso en y0, centro (x,z), vidrio de todos lados, adentro asiento, volante y el operador
  function cabin(K,x,y0,z,w,h,d,col,o){ o=o||{}; const fr=M(0x1c1d1f), roofM=P(o.roof||col), pc=P(col);
    const lean=o.lean||0;   // el vidrio de adelante se inclina (m de corrimiento arriba)
    K.box(w,.08,d,x,y0+.04,z,M(0x2a2b2d));
    // parantes (de esquina) y travesaños
    for(const sx of [-1,1]){ K.tube([x+sx*(w/2-.04),y0,z+d/2-.04],[x+sx*(w/2-.04),y0+h,z+d/2-.04+lean],.04,fr); K.box(.08,h,.08,x+sx*(w/2-.04),y0+h/2,z-d/2+.04,fr);
      K.box(.07,h-.2,.06,x+sx*(w/2-.04),y0+h/2,z-.1,fr); }
    K.box(w,.07,.07,x,y0+h*.42,z+d/2-.04+lean*.42,fr); K.box(w,.07,.07,x,y0+h*.42,z-d/2+.04,fr);
    // vidrios
    { const g=new THREE.PlaneGeometry(w-.1,h-.12); g.translate(0,h/2,0); g.rotateX(-Math.atan2(lean,h)); g.translate(x,y0,z+d/2-.04+lean/2-lean/2); K.add(g,GL()); }
    { const g=new THREE.PlaneGeometry(w-.1,h-.12); g.translate(x,y0+h/2,z-d/2+.04); K.add(g,GL()); }
    for(const sx of [-1,1]){ const s=new THREE.Shape(); s.moveTo(-d/2+.08,.06); s.lineTo(d/2-.08,.06); s.lineTo(d/2-.08+lean,h-.06); s.lineTo(-d/2+.08,h-.06); const g=new THREE.ShapeGeometry(s); g.rotateY(-Math.PI/2); g.translate(x+sx*(w/2-.03),y0,z); K.add(g,GL()); }
    // techo de chapa con borde, luces de trabajo, baliza, aire acondicionado
    K.rbox(w+.14,.14,d+.18+lean,x,y0+h+.07,z+lean/2,roofM,.05); K.box(w+.04,.06,d+.08,x,y0+h+.17,z,roofM);
    if(o.ac!==false) K.box(.7,.16,.55,x,y0+h+.26,z-d/4,P(0xdcdad2));
    for(const sx of [-1,1]){ K.box(.16,.1,.08,x+sx*(w/2-.15),y0+h+.2,z+d/2+.04,M(0x222)); K.box(.12,.07,.01,x+sx*(w/2-.15),y0+h+.2,z+d/2+.085,LB(0xf6f6ee));
      K.box(.16,.1,.08,x+sx*(w/2-.15),y0+h+.2,z-d/2-.04,M(0x222)); K.box(.12,.07,.01,x+sx*(w/2-.15),y0+h+.2,z-d/2-.085,LB(0xf6f6ee)); }
    K.cyl(.06,.07,.05,x-w/2+.25,y0+h+.21,z,M(0x222),10); K.cyl(.055,.06,.13,x-w/2+.25,y0+h+.3,z,LB(0xffa22a),10);
    K.tube([x+w/2-.2,y0+h+.15,z-d/2+.1],[x+w/2-.2,y0+h+.95,z-d/2+.1],.008,fr);   // antena
    // espejos y limpiaparabrisas
    for(const sx of [-1,1]){ K.tube([x+sx*(w/2),y0+h*.8,z+d/2-.1],[x+sx*(w/2+.32),y0+h*.86,z+d/2-.05],.015,fr); K.box(.05,.3,.18,x+sx*(w/2+.34),y0+h*.86,z+d/2-.05,fr); K.box(.01,.26,.14,x+sx*(w/2+.34)-sx*.03,y0+h*.86,z+d/2-.05,M(0x8fa4b0)); }
    K.tube([x-.05,y0+.15,z+d/2-.03],[x-.3,y0+h*.65,z+d/2-.03+lean*.6],.012,fr);
    // manijas y puerta
    const sd=o.door||-1; K.box(.01,h*.9,.025,x+sd*(w/2+.004),y0+h/2,z-.12,fr); K.tube([x+sd*(w/2+.05),y0+h*.35,z-.25],[x+sd*(w/2+.05),y0+h*.85,z-.25],.018,M(0xe0e0e0));
    // adentro: asiento, consola, volante y el que maneja
    K.rbox(.5,.1,.5,x,y0+.5,z-.15,M(0x222325),.04); K.rbox(.5,.62,.12,x,y0+.85,z-.42,M(0x222325),.05); K.box(.1,.08,.4,x+.32,y0+.6,z-.1,M(0x333));
    K.box(.18,.55,.12,x,y0+.32,z+d/2-.3,M(0x333)); K.tube([x,y0+.55,z+d/2-.32],[x,y0+.95,z+d/2-.5],.03,M(0x222));
    { const t=new THREE.TorusGeometry(.18,.018,6,18); t.rotateX(-Math.PI/2+.5); t.translate(x,y0+.96,z+d/2-.52); K.add(t,M(0x111)); }
    if(o.op!==false) operator(K,x,y0+.55,z-.15,0); }
  const ladder=(K,x,y0,y1,z,m,n)=>{ n=n||3; for(let i=0;i<n;i++){ const y=y0+(y1-y0)*i/(n-1||1); K.box(.42,.035,.2,x,y,z,M(0x2a2b2d)); } for(const s of [-1,1]) K.box(.04,y1-y0+.1,.04,x,(y0+y1)/2,z+s*.12,m); };
  const rail=(K,pts,m)=>{ for(let i=1;i<pts.length;i++) K.tube(pts[i-1],pts[i],.02,m||M(0xe9b01c)); };
  const lightBox=(K,x,y,z,ry,red)=>{ K.box(.2,.14,.1,x,y,z,M(0x1c1c1c)); K.box(.16,.1,.012,x,y,z+.055*(ry?-1:1),LB(red?0xc81c1c:0xf4f4ea)); };

  const Y=0xe9b01c;
  // ===================== motoniveladora (tipo CAT 120/140) =====================
  function grader(){ const G=new THREE.Group(), K=Part(G), y=P(Y), blk=P(0x222325), dk=M(0x3a3d41), st=M(0x9aa0a6), wh=[];
    // bastidor delantero (cuello de cisne) con cantos redondeados
    K.ext([[4.2,.98],[4.2,1.5],[3.75,1.68],[3.05,1.98],[-.35,1.98],[-.35,1.42],[2.85,1.42],[3.55,1.12],[3.9,.98]],.46,0,y,.06);
    K.box(.5,.06,3.3,0,1.99,1.3,M(0x2a2b2d));   // tapa de la viga
    for(let z=-.2;z<3;z+=.8) K.ball(.018,-.24,1.7,z,M(0x7a6a30));
    // frente: contrapeso / empujador, luces, eje delantero inclinable
    K.rbox(2.0,.6,.28,0,.78,4.32,y,.08); K.box(2.02,.12,.3,0,.5,4.32,blk); K.box(1.9,.06,.02,0,.95,4.47,stripes());
    for(const s of [-1,1]){ K.tube([s*.2,1.5,4.05],[s*.5,1.92,4.1],.03,blk); K.box(.24,.18,.14,s*.55,1.95,4.12,M(0x1c1c1c)); K.box(.2,.14,.01,s*.55,1.95,4.195,LB(0xf6f6ee)); K.box(.08,.06,.02,s*.78,1.95,4.19,LB(0xffa22a)); }
    K.box(2.1,.16,.26,0,.68,3.6,blk); K.box(.42,.3,.42,0,.86,3.6,blk); for(const s of [-1,1]){ K.box(.14,.62,.24,s*.84,.7,3.6,y); K.tube([s*.84,.7,3.45],[-s*.2,.72,3.45],.03,st); }
    K.tube([-.84,.95,3.72],[.84,.95,3.72],.035,st);   // barra de inclinación
    for(const s of [-1,1]) wh.push(tyre(G,s*1.08,.66,3.6,.66,.42,{both:true}));
    // barra de tiro en A y corona
    const DB=Part(G); for(const s of [-1,1]) DB.ext([[3.75,.92],[3.75,1.1],[1.0,.78],[1.0,.6]],.18,s*.05,y,.02);
    for(const s of [-1,1]) DB.tube([s*.05,.85,3.6],[s*.78,.7,1.05],.08,y);
    DB.box(1.6,.16,.2,0,.68,1.1,y); DB.ball(.12,0,1.0,3.78,blk);
    { const t=new THREE.TorusGeometry(.86,.07,8,36); t.rotateX(Math.PI/2); t.translate(0,.6,.55); DB.add(t,blk); for(let k=0;k<36;k++){ const a=k/36*Math.PI*2; DB.box(.05,.08,.09,Math.cos(a)*.95,.6,.55+Math.sin(a)*.95,dk,0,-a); } }
    DB.box(.45,.4,.45,.5,.85,1.25,blk); DB.cyl(.1,.1,.2,.5,1.12,1.25,dk,10);   // caja del giro de la corona
    // vertedera curva (~31°): atrás amarilla, adelante acero gastado
    { const R=.48, Wb=3.66, a0=Math.PI*.6, al=Math.PI*.82;
      const mk=(side,mat)=>{ const g=new THREE.CylinderGeometry(R,R,Wb,18,1,true,a0,al); g.rotateZ(Math.PI/2); g.translate(0,.48,R+.0); g.rotateY(.55); g.translate(0,0,.36); const m=mat.clone?mat:mat; DB.add(g,m); };
      mk(0,y); mk(1,M(0x8e9399,{side:THREE.BackSide}));
      const e=new THREE.BoxGeometry(Wb,.13,.05); e.translate(0,.065,.1); e.rotateY(.55); e.translate(0,0,.36); DB.add(e,M(0x6c7176));
      for(const s of [-1,1]){ const b=new THREE.BoxGeometry(.18,.24,.09); b.translate(s*(Wb/2-.05),.12,.08); b.rotateY(.55); b.translate(0,0,.36); DB.add(b,M(0x555a5f)); }
      for(const yy of [.36,.66]){ const r=new THREE.CylinderGeometry(.04,.04,Wb*.86,8); r.rotateZ(Math.PI/2); r.translate(0,yy,-.18); r.rotateY(.55); r.translate(0,0,.36); DB.add(r,st); }
      for(const s of [-.5,.5]){ const b=new THREE.BoxGeometry(.12,.55,.25); b.translate(s,.6,-.08); b.rotateY(.55); b.translate(0,0,.36); DB.add(b,y); } }
    DB.done();
    // bastidor trasero, tándem, guardabarros
    K.box(1.2,.55,4.6,0,.98,-2.35,blk); K.box(.7,.8,.6,0,1.25,-.4,blk);   // articulación
    for(const s of [-1,1]){ K.ext([[-1.35,.45],[-1.15,1.05],[-3.75,1.05],[-3.95,.45],[-3.55,.3],[-1.75,.3]],.24,s*.73,y,.03); K.pin(.12,.3,s*.73,.7,-2.55,dk);
      wh.push(tyre(G,s*1.08,.66,-1.78,.66,.42),tyre(G,s*1.08,.66,-3.32,.66,.42));
      K.box(.5,.05,2.6,s*1.08,1.42,-2.55,y); K.box(.5,.2,.04,s*1.08,1.33,-1.26,y); K.box(.5,.2,.04,s*1.08,1.33,-3.84,y); K.box(.04,.1,2.6,s*(1.08+.25),1.38,-2.55,blk); }
    // cabina
    K.rbox(1.9,.3,2.0,0,1.38,-1.05,y,.08); cabin(K,0,1.53,-1.05,1.82,1.85,1.75,Y,{roof:Y,lean:.12,door:-1});
    ladder(K,-1.02,.55,1.3,-.55,M(0xe9b01c),3); rail(K,[[-.95,1.55,-.25],[-.98,2.5,-.2]]);
    // motor: capó con persianas, techo que baja atrás, radiador, escape y prefiltro
    K.ext([[-1.95,1.05],[-1.95,2.28],[-3.85,2.28],[-4.45,1.95],[-4.5,1.05]],1.75,0,y,.07);
    for(const s of [-1,1]){ K.plane(1.4,.55,s*.882,1.65,-2.8,s*Math.PI/2,louv()); K.plane(.9,.5,s*.882,1.62,-3.95,s*Math.PI/2,louv());
      for(const yy of [1.2,2.05]) K.box(.012,.03,2.5,s*.883,yy,-3.2,M(0x2a2b2d)); for(const zz of [-2.1,-3.5]) K.box(.02,.08,.05,s*.89,1.4,zz,M(0x1a1a1a)); }
    K.plane(1.5,.82,0,1.55,-4.53,Math.PI,grille()); K.box(1.62,.06,.08,0,1.99,-4.5,blk);
    K.cyl(.07,.075,1.0,.45,2.75,-2.4,M(0x26272a),10); K.cyl(.09,.075,.08,.45,3.26,-2.4,M(0x26272a),10); K.cyl(.14,.14,.42,-.45,2.5,-2.35,M(0x1c1c1c),12); K.cyl(.16,.16,.06,-.45,2.73,-2.35,M(0x2c2c2c),12);
    rail(K,[[-.82,2.3,-2.0],[-.82,2.6,-2.1],[-.82,2.6,-3.7],[-.82,2.3,-3.8]]);
    for(const s of [-1,1]){ K.box(.24,.16,.1,s*.62,1.25,-4.56,M(0x1c1c1c)); K.box(.1,.1,.01,s*.56,1.25,-4.615,LB(0xc81c1c)); K.box(.08,.1,.01,s*.69,1.25,-4.615,LB(0xffa22a)); }
    // escarificador atrás con sus cilindros
    K.box(1.9,.28,.36,0,.9,-4.85,y); K.box(1.9,.04,.02,0,1.0,-5.04,stripes());
    for(const x of [-.7,0,.7]){ K.box(.11,.78,.16,x,.5,-4.95,blk); K.box(.11,.13,.32,x,.15,-4.86,M(0x707478),.5); }
    for(const s of [-1,1]) K.tube([s*.55,1.15,-4.6],[s*.6,.95,-4.85],.06,y);
    K.done();
    // cilindros de levante de la vertedera y del desplazamiento de la corona
    const RD=Rods(G);
    for(const s of [-1,1]) RD.add(G,[s*.32,1.95,1.45],G,[s*1.1,.82,.62],.075,.045,y);
    RD.add(G,[.25,1.5,2.2],G,[-.95,.72,1.15],.06,.035,y);
    RD.sync(); G.userData={wheels:wh,sync:RD.sync}; return G; }

  // ===================== rodillo compactador (tambor liso, cabina abierta con ROPS) =====================
  function roller(){ const G=new THREE.Group(), K=Part(G), y=P(Y), blk=P(0x222325), dk=M(0x3a3d41), st=M(0x8f969c);
    // tambor que gira
    const D=Part(G,0,.76,1.75); D.wx(.76,2.1,0,0,0,st,32); D.wx(.6,2.16,0,0,0,M(0x5a5f64),24);
    for(const s of [-1,1]){ D.wx(.3,.06,s*1.09,0,0,M(0x2a2b2d),16); for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; D.box(.03,.05,.05,s*1.11,Math.cos(a)*.22,Math.sin(a)*.22,M(0xc0c4c8)); } }
    for(let k=0;k<3;k++){ const t=new THREE.TorusGeometry(.762,.004,4,40); t.rotateY(Math.PI/2); t.translate(-.6+k*.6,0,0); D.add(t,M(0x6d7378)); }
    D.done(); G.userData.drum=D.g;
    // bastidor delantero alrededor del tambor
    for(const s of [-1,1]){ K.ext([[.95,.38],[.8,1.25],[1.05,1.55],[2.45,1.55],[2.7,1.3],[2.75,.55],[2.5,.38],[2.2,.38],[2.2,.6],[1.75,1.12],[1.3,.6]],.12,s*1.2,y,.02);
      K.wx(.28,.2,s*1.24,.76,1.75,blk,16); K.wx(.16,.24,s*1.26,.76,1.75,dk,12); }
    K.rbox(2.52,.3,1.0,0,1.48,2.05,y,.06); K.box(2.52,.24,.12,0,.62,2.74,y); K.box(2.5,.05,.02,0,.62,2.81,stripes());
    K.box(2.28,.06,.12,0,.32,2.62,M(0x50555a),-.5); K.box(2.28,.06,.12,0,.32,.9,M(0x50555a),.5);   // raspadores
    for(const s of [-1,1]){ K.box(.22,.16,.12,s*.9,1.5,2.6,M(0x1c1c1c)); K.box(.18,.12,.01,s*.9,1.5,2.665,LB(0xf6f6ee)); }
    K.box(.9,.55,.5,0,1.05,.7,blk); K.pin(.1,.6,0,1.05,.55,dk); K.box(.7,.35,.5,0,1.05,.35,blk);   // articulación
    // cuerpo trasero: plataforma del operador, capó redondeado con persianas, radiador
    K.box(1.7,.5,3.6,0,.98,-1.55,blk);
    K.rbox(2.05,.12,1.3,0,1.45,-.25,M(0x2a2b2d),.04);   // piso
    { const s=new THREE.Shape(); s.moveTo(-.95,0); s.lineTo(.95,0); s.lineTo(.95,.62); s.quadraticCurveTo(.95,.82,.75,.82); s.lineTo(-.75,.82); s.quadraticCurveTo(-.95,.82,-.95,.62); s.lineTo(-.95,0);
      const g=new THREE.ExtrudeGeometry(s,{depth:2.75,bevelEnabled:true,bevelThickness:.06,bevelSize:.04,bevelSegments:2,curveSegments:5}); g.translate(0,1.2,-3.75); K.add(g,y); }
    for(const s of [-1,1]){ K.plane(1.5,.42,s*1.0,1.6,-2.35,s*Math.PI/2,louv()); }
    for(let i=0;i<6;i++) K.box(1.2,.02,.1,0,2.09,-2.9+i*.14,M(0x1a1a1a));   // rejilla de arriba
    K.plane(1.5,.6,0,1.6,-3.82,Math.PI,grille()); K.box(1.9,.2,.24,0,1.12,-3.85,blk);
    for(const s of [-1,1]){ K.box(.2,.14,.08,s*.75,1.9,-3.82,M(0x1c1c1c)); K.box(.16,.1,.01,s*.75,1.9,-3.865,LB(0xc81c1c)); }
    K.cyl(.06,.065,.75,.55,2.4,-3.1,M(0x26272a),10);
    // puesto: asiento, columna con volante, consola, palanca
    K.rbox(.55,.1,.5,0,1.95,-.45,M(0x222325),.04); K.rbox(.55,.6,.12,0,2.3,-.72,M(0x222325),.05); K.box(.4,.45,.4,0,1.73,-.45,M(0x333));
    K.box(.22,.75,.2,0,1.85,.22,M(0x2a2b2d)); K.tube([0,2.2,.18],[0,2.45,.02],.035,M(0x222)); { const t=new THREE.TorusGeometry(.2,.02,6,18); t.rotateX(-Math.PI/2+.6); t.translate(0,2.46,0); K.add(t,M(0x111)); }
    K.box(.2,.35,.35,.4,1.75,-.35,M(0x333)); K.tube([.4,1.95,-.25],[.4,2.2,-.15],.015,M(0x111)); K.ball(.03,.4,2.2,-.15,M(0xc81c1c));
    operator(K,0,2.0,-.42,0);
    // ROPS con techo
    for(const s of [-1,1]) for(const z of [-.85,.35]) K.box(.09,1.6,.09,s*.92,2.28,z,M(0x1c1d1f));
    K.rbox(2.0,.1,1.6,0,3.12,-.25,y,.04); K.box(2.0,.12,.1,0,3.06,.55,M(0x1c1d1f)); K.box(2.0,.12,.1,0,3.06,-1.05,M(0x1c1d1f));
    K.cyl(.06,.07,.13,.7,3.24,-.25,LB(0xffa22a),10); for(const s of [-1,1]){ K.box(.14,.1,.08,s*.75,3.2,.5,M(0x222)); K.box(.1,.07,.01,s*.75,3.2,.545,LB(0xf6f6ee)); }
    for(const s of [-1,1]){ K.tube([s*.92,2.75,.35],[s*1.22,2.8,.42],.015,M(0x1c1d1f)); K.box(.05,.25,.16,s*1.24,2.8,.42,M(0x1c1d1f)); }
    ladder(K,-1.08,.6,1.3,-.25,y,3); rail(K,[[-1.02,1.5,.2],[-1.02,2.2,.2]]);
    // guardabarros traseros
    for(const s of [-1,1]){ const g=new THREE.CylinderGeometry(.9,.9,.62,20,1,true,0,Math.PI*.75); g.rotateZ(Math.PI/2); g.rotateX(-Math.PI*.12); g.translate(s*.88,.78,-1.75); K.add(g,M(0xe9b01c,{side:THREE.DoubleSide})); }
    K.done();
    const wh=[]; for(const s of [-1,1]) wh.push(tyre(G,s*.88,.78,-1.75,.78,.6,{lugs:16,rim:0x3a3c3f}));
    G.userData.wheels=wh; return G; }

  // ===================== excavadora sobre orugas (tipo 21 t) =====================
  const XO=0xf2b100;
  function track(K,x){ const L=1.84, R=.42, W=.6, shoe=M(0x2a2b2d), grs=M(0x1b1c1e), fr=P(0x2a2b2d);
    // bastidor de la oruga, guarda y rodillos
    K.ext([[1.7,.3],[1.55,.72],[-1.55,.72],[-1.7,.3],[-1.4,.2],[1.4,.2]],.4,x,fr,.03); K.box(.62,.05,3.0,x,.78,0,M(0x1e1f21));
    for(let i=0;i<7;i++) K.wx(.11,.5,x,.2,-1.3+i*.433,M(0x3a3d41),10);
    for(const z of [-.6,.6]) K.wx(.08,.3,x,.79,z,M(0x3a3d41),10);
    K.wx(.37,.42,x,.42,L,M(0x34373a),20); K.wx(.2,.48,x,.42,L,M(0x55595d),12);   // rueda guía
    K.wx(.4,.42,x,.42,-L,M(0x34373a),20); for(let k=0;k<11;k++){ const a=k/11*Math.PI*2; K.box(.36,.08,.06,x,.42+Math.cos(a)*.41,-L+Math.sin(a)*.41,M(0x34373a),a); }   // motriz
    K.wx(.3,.3,x+Math.sign(x)*.12,.42,-L+.05,M(0x23252a),14);   // motor de traslación
    // zapatas con garra
    const put=(px,py,a)=>{ const g=new THREE.BoxGeometry(W,.05,.19); const gg=new THREE.BoxGeometry(W,.045,.03); gg.translate(0,-.045,0); g.rotateX(a); gg.rotateX(a); g.translate(x,py,px); gg.translate(x,py,px); K.add(g,shoe); K.add(gg,grs); };
    const n=Math.round(2*L/.2); for(let i=0;i<=n;i++){ const z=-L+i*(2*L/n); put(z,.025,0); put(z,2*R-.025,Math.PI); }
    for(const e of [-1,1]) for(let k=1;k<7;k++){ const a=k/7*Math.PI; put(e*L+e*Math.sin(a)*(R-.025),R-Math.cos(a)*(R-.025),e*a); } }
  function excavator(){ const G=new THREE.Group(), K=Part(G), o=P(XO), blk=P(0x222325), dk=M(0x3a3d41), st=M(0x7c8288);
    for(const s of [-1,1]) track(K,s*1.2);
    K.rbox(1.9,.5,2.2,0,.62,0,blk,.1); K.box(2.1,.3,.6,0,.6,0,blk); K.cyl(.88,.88,.22,0,.98,0,M(0x2a2b2d),28); K.done();
    // superestructura que gira
    const U=Part(G,0,1.08,0), up=U.g;
    U.box(2.5,.14,3.7,0,.07,-.35,M(0x2a2b2d));
    { const g=new THREE.CylinderGeometry(1.27,1.27,.98,30,1,false,Math.PI/2,Math.PI); g.scale(1,1,.6); g.translate(0,.62,-2.05); U.add(g,P(0x3b3d40)); U.box(2.54,.98,.3,0,.62,-1.9,P(0x3b3d40));
      for(let i=0;i<3;i++){ const t=new THREE.TorusGeometry(1.271,.012,4,30,Math.PI); t.rotateX(Math.PI/2); t.rotateY(Math.PI); t.scale(1,1,.6); t.translate(0,.3+i*.28,-2.05); U.add(t,M(0x1e1f21)); }
      U.box(2.2,.04,.02,0,.3,-2.81,stripes()); for(const s of [-1,1]){ U.box(.2,.12,.06,s*.8,.95,-2.78,M(0x1c1c1c)); U.box(.16,.08,.01,s*.8,.95,-2.81,LB(0xc81c1c)); } }   // contrapeso
    U.box(2.5,.9,1.55,0,.59,-1.15,o); U.box(2.4,.05,1.45,0,1.06,-1.15,o);   // compartimento del motor
    for(let i=0;i<5;i++) U.box(1.0,.025,.06,.5,1.11,-1.6+i*.18,M(0x1a1a1a));
    for(const s of [-1,1]) U.plane(1.2,.6,s*1.252,.58,-1.15,s*Math.PI/2,louv());
    U.cyl(.07,.07,.6,.8,1.35,-.75,M(0x26272a),10); U.cyl(.085,.07,.06,.8,1.67,-.75,M(0x26272a),10);
    rail(U,[[1.22,1.1,-.35],[1.22,1.45,-.35],[1.22,1.45,-1.85],[1.22,1.1,-1.95]]); rail(U,[[-1.22,1.1,-.4],[-1.22,1.45,-.4],[-1.22,1.45,-1.8]]);
    U.box(1.0,.95,1.95,.77,.6,.62,o);   // cajón de herramientas y tanques a la derecha
    for(const z of [.1,.95]){ for(const dz of [-.36,.36]) U.box(.012,.85,.02,1.272,.6,z+dz,M(0x2a2b2d)); for(const dy of [.17,1.03]) U.box(.012,.02,.72,1.272,dy,z,M(0x2a2b2d)); } U.box(.02,.05,.15,1.28,.75,.15,M(0x1a1a1a));
    U.cyl(.16,.16,.12,.85,1.12,.95,M(0x2a2b2d),12); U.box(.5,.04,.6,.85,1.09,.4,M(0x1c1d1f));
    for(let i=0;i<3;i++) U.box(.36,.035,.18,1.08,.25+i*.25,1.65,M(0x2a2b2d));   // escalones
    // cabina a la izquierda
    cabin(U,-.72,.14,.55,1.0,1.8,1.75,XO,{roof:XO,lean:.08,door:-1,ac:false});
    U.box(.7,.08,.5,-.72,1.98,-.45,M(0x1c1d1f));   // visera de lluvia atrás
    // pie de la pluma
    for(const s of [-1,1]) U.ext([[.6,.14],[1.55,.14],[1.55,.62],[1.0,1.0],[.6,.9]],.1,.1+s*.27,o,.02);
    U.done();
    // pluma (banana), brazo y balde
    const B=Part(up,.1,.8,1.3), boom=B.g;
    B.ext([[-.25,-.28],[.25,-.3],[2.35,1.6],[5.35,.55],[5.55,.12],[5.25,-.18],[2.6,.95],[-.15,.22]],.52,0,o,.04);
    B.box(.54,.04,.04,0,1.55,2.3,M(0x1a1a1a)); B.pin(.17,.64,0,0,0,dk); B.pin(.14,.6,0,-.05,5.35,dk);
    B.tube([.2,.95,2.0],[.2,.25,4.9],.03,M(0x161616)); B.tube([-.2,.95,2.0],[-.2,.25,4.9],.03,M(0x161616));
    B.tube([.2,.95,2.0],[.2,.0,.5],.03,M(0x161616)); B.tube([-.2,.95,2.0],[-.2,.0,.5],.03,M(0x161616));
    for(const s of [-1,1]) B.ext([[1.55,.15],[2.25,.15],[2.25,.55],[1.75,.55]],.08,s*.28,o,.01);   // orejas de los cilindros
    B.done();
    const A=Part(boom,0,-.05,5.35), arm=A.g;
    A.ext([[-.6,.6],[-.3,.85],[.05,.3],[.95,-2.75],[.72,-2.95],[.45,-2.75],[-.35,.05]],.42,0,o,.03);
    A.pin(.12,.52,0,-2.82,.82,dk); A.pin(.1,.5,0,.68,-.48,dk);
    A.tube([.17,.6,-.3],[.17,-2.4,.7],.028,M(0x161616)); A.tube([-.17,.6,-.3],[-.17,-2.4,.7],.028,M(0x161616));
    // eslabones del balde (estáticos en el brazo)
    for(const s of [-1,1]) A.tube([s*.18,-2.45,.65],[s*.18,-2.7,1.12],.045,dk);
    A.done();
    const Bk=Part(arm,0,-2.82,.82), bk=Bk.g;
    Bk.ext([[-.12,.22],[.32,.18],[.95,-.2],[1.08,-.75],[.85,-1.15],[.35,-1.2],[-.05,-.72],[-.18,-.2]],1.1,0,P(0x3e4145),.03);
    Bk.ext([[-.05,-.2],[.82,-.25],[.95,-.75],[.78,-1.05],[.35,-1.1],[.05,-.68]],1.0,0,M(0x6a6f74),.01);
    for(let i=0;i<5;i++){ const xx=-.44+i*.22; Bk.box(.09,.1,.26,xx,-1.12,.42,M(0x7a7f84),-.6); Bk.box(.07,.07,.12,xx,-1.2,.55,M(0x9aa0a6),-.6); }
    for(const s of [-1,1]) Bk.ext([[.05,-.3],[.9,-.3],[1.05,-.78],[.85,-1.15],[.3,-1.18]],.04,s*.56,P(0x3e4145));
    for(const s of [-1,1]) Bk.ext([[-.2,.12],[.25,.12],[.12,.4]],.06,s*.18,P(0x3e4145));
    Bk.done();
    // cilindros: 2 de la pluma, el del brazo y el del balde
    const RD=Rods(G);
    for(const s of [-1,1]) RD.add(up,[.1+s*.32,.55,1.8],boom,[s*.32,.25,1.95],.1,.06,o);
    RD.add(boom,[0,1.05,2.0],arm,[0,.75,-.5],.1,.06,o);
    RD.add(arm,[0,.35,-.1],bk,[0,.28,.05],.085,.05,o);
    boom.rotation.x=-.3; arm.rotation.x=-.45; bk.rotation.x=-.3; up.rotation.y=.4;
    RD.sync(); G.userData={up,boom,arm,bk,sync:RD.sync}; return G; }

  // ===================== pala cargadora articulada =====================
  function loader(){ const G=new THREE.Group(), K=Part(G), y=P(Y), blk=P(0x222325), dk=M(0x3a3d41), st=M(0x7c8288);
    // bastidor delantero: placas laterales, eje, guardabarros
    for(const s of [-1,1]) K.ext([[.25,.55],[.25,1.55],[.7,2.15],[1.25,2.15],[2.25,1.2],[2.3,.55]],.12,s*.48,y,.02);
    K.box(.84,.5,1.9,0,.85,1.35,blk); K.box(2.3,.28,.36,0,.82,1.67,blk); K.box(.6,.45,.45,0,.82,1.67,blk);
    for(const s of [-1,1]){ const g=new THREE.CylinderGeometry(.95,.95,.72,20,1,true,-Math.PI*.05,Math.PI*.62); g.rotateZ(Math.PI/2); g.translate(s*1.1,.82,1.67); K.add(g,M(0xe9b01c,{side:THREE.DoubleSide})); }
    // articulación
    K.box(.5,.3,.7,0,1.25,.05,blk); K.box(.5,.3,.7,0,.7,.05,blk); K.cyl(.08,.08,.9,0,1.0,.05,dk,10);
    for(const s of [-1,1]) K.tube([s*.4,1.0,.45],[s*.62,1.0,-.45],.06,y);   // cilindros de dirección
    // bastidor trasero: tanques, cabina, motor, contrapeso
    K.box(1.2,.6,3.4,0,.95,-1.9,blk); for(const s of [-1,1]){ K.rbox(.4,.6,1.0,s*.82,1.25,-.75,y,.06); }
    for(const s of [-1,1]){ K.box(.75,.07,1.65,s*1.1,1.72,-1.82,y); K.box(.75,.35,.05,s*1.1,1.55,-1.0,y); K.box(.04,.12,1.65,s*1.47,1.68,-1.82,blk); }
    K.rbox(1.9,.3,1.7,0,1.65,-.85,y,.08); cabin(K,0,1.8,-.85,1.62,1.85,1.55,Y,{roof:Y,lean:.1,door:-1});
    ladder(K,-.98,.55,1.55,-.18,y,4); rail(K,[[-.92,1.85,.1],[-.94,2.9,.1]]);
    K.ext([[-1.65,1.1],[-1.65,2.42],[-1.95,2.48],[-3.45,2.2],[-3.55,1.1]],1.7,0,y,.07);
    for(const s of [-1,1]){ K.plane(1.3,.7,s*.858,1.75,-2.55,s*Math.PI/2,louv()); K.box(.012,.03,1.6,s*.857,2.15,-2.55,M(0x2a2b2d)); }
    K.cyl(.07,.075,.85,.5,2.8,-2.1,M(0x26272a),10); K.cyl(.09,.075,.07,.5,3.25,-2.1,M(0x26272a),10); K.cyl(.13,.13,.4,-.45,2.65,-2.05,M(0x1c1c1c),12);
    rail(K,[[-.8,2.45,-1.75],[-.8,2.75,-1.8],[-.8,2.75,-3.2],[-.8,2.3,-3.35]]);
    // contrapeso redondeado atrás con rejilla y luces
    { const s=new THREE.Shape(); s.moveTo(-1.15,0); s.lineTo(1.15,0); s.lineTo(1.15,.6); s.quadraticCurveTo(1.15,.9,.85,.9); s.lineTo(-.85,.9); s.quadraticCurveTo(-1.15,.9,-1.15,.6); s.lineTo(-1.15,0);
      const g=new THREE.ExtrudeGeometry(s,{depth:.55,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:2,curveSegments:4}); g.translate(0,.75,-4.05); K.add(g,y); }
    K.plane(1.2,.55,0,1.22,-4.12,Math.PI,grille()); K.box(2.2,.05,.02,0,.82,-4.12,stripes());
    for(const s of [-1,1]){ K.box(.22,.16,.08,s*.85,1.35,-4.12,M(0x1c1c1c)); K.box(.18,.12,.01,s*.85,1.35,-4.165,LB(0xc81c1c)); K.box(.24,.16,.12,s*.7,2.3,-3.42,M(0x1c1c1c)); K.box(.18,.1,.01,s*.7,2.3,-3.485,LB(0xf6f6ee)); }
    K.done();
    const wh=[]; for(const s of [-1,1]) wh.push(tyre(G,s*1.1,.82,1.67,.82,.62),tyre(G,s*1.1,.82,-1.82,.82,.62));
    // brazos de levante, barra en Z (balancín) y balde
    const AR=Part(G,0,2.08,.95), arms=AR.g;
    for(const s of [-1,1]) AR.ext([[-.18,.16],[.15,.2],[1.45,-.25],[2.75,-1.35],[2.6,-1.55],[1.3,-.62],[-.18,-.18]],.16,s*.66,y,.02);
    AR.box(1.2,.32,.32,0,-.35,1.3,y); AR.pin(.12,1.55,0,0,0,dk); AR.pin(.1,1.55,0,-1.45,2.68,dk);
    AR.ext([[-.35,.75],[-.05,.85],[.25,-.55],[-.05,-.65]],.22,0,y,.02); AR.pin(.08,.28,0,.05,1.3,dk);   // balancín sobre el travesaño
    AR.done();
    const BK=Part(arms,0,-1.45,2.68), bk=BK.g;
    { const W=2.9; const shell=[[-.12,.05],[-.12,.85],[.05,1.02],[.35,1.08],[.3,.95],[.12,.82],[.08,.18],[.28,.08],[1.25,.02],[1.4,-.08],[1.2,-.12],[.15,-.1]];
      BK.ext(shell,W,0,y,.02); BK.ext([[.12,.18],[.15,.8],[.28,.92],[.32,.78],[.22,.2],[1.2,.06],[1.25,.0],[.2,.0]],W-.2,0,M(0x7d8287),.0);
      for(const s of [-1,1]) BK.ext([[-.1,-.08],[-.1,.85],[.3,1.0],[1.4,-.06]],.06,s*(W/2-.02),y);
      BK.box(W,.04,.16,0,-.06,1.4,M(0x9aa0a6)); for(let i=0;i<7;i++) BK.box(.08,.05,.12,-1.3+i*.433,-.05,1.5,M(0x80858a));
      for(const s of [-1,1]) BK.ext([[-.25,.3],[-.05,.3],[-.05,.95],[-.25,.7]],.06,s*.62,y); BK.ext([[-.3,.7],[-.05,.7],[-.05,1.0],[-.3,.9]],.14,0,y); }
    BK.done();
    const RD=Rods(G);
    for(const s of [-1,1]) RD.add(G,[s*.5,.95,1.05],arms,[s*.5,-.4,1.25],.11,.065,y);
    RD.add(G,[0,1.85,.75],arms,[0,.62,1.05],.1,.06,y);          // cilindro de volteo al balancín
    RD.add(arms,[0,-.5,1.55],bk,[0,.85,-.18],.06,.05,y);         // barra del balancín al balde
    RD.sync(); G.userData={arms,bk,wheels:wh,sync:RD.sync}; return G; }

  Object.assign(rutaADA,{grader,roller,excavator,loader});
  window.VIALES={grader,roller,excavator,loader,tyre,cabin,operator,Part,Bag,Rods};
})();
