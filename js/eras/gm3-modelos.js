/* ---------- Modelos hechos por código de la Segunda Guerra Mundial (1939–1945) ----------
   Un constructor para todos (buildW2, m.ww1='w2', parámetros en m.w2). Respecto del de Entreguerras suma lo que distingue a los
   tanques de esta guerra: blindaje inclinado (costados que se cierran hacia arriba: T-34, Panther), torres fundidas (Sherman, T-34-85, IS-2),
   hexagonales (T-34/76), de caja (Tiger) o abiertas (M10), casamatas sin torre (StuG), mantelete, freno de boca, ruedas grandes
   intercaladas (Tiger, Panther), suspensión Christie (Cromwell, Crusader), bogies (Sherman, Pz IV), faldones (Schürzen), orugas
   envueltas (Churchill, Matilda), cajas de herramientas, tanques de combustible y las insignias de cada nación.
   Deja en el tanque lo mismo que los demás constructores (turret, gunPivot, barrel, muzzle, coax, colliders, hTop, topH, aimH, seatPos). */
_helmM.m1=new THREE.MeshLambertMaterial({color:0x4f5238});   // casco M1 estadounidense
_helmM.arg=new THREE.MeshLambertMaterial({color:0x58603f});  // casco argentino modelo 1938 (forma alemana)
_helmM.ita=new THREE.MeshLambertMaterial({color:0x5e5a44}); _helmM.jpn=new THREE.MeshLambertMaterial({color:0x5f5a3a}); _helmM.chn=new THREE.MeshLambertMaterial({color:0x4f5640}); // Italia (M33), Japón (Tipo 90), China (M35 alemán)
const _celMat=new THREE.MeshLambertMaterial({color:0x74acdf});
// Escarapela argentina (celeste, blanco, celeste)
function arRoundel(parent,x,y,z,ry,s=1){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; parent.add(g);
  const c=(r,m,o)=>{ const d=new THREE.Mesh(new THREE.CircleGeometry(r*s,18),m); d.rotation.y=Math.PI/2; d.position.x=o; g.add(d); };
  c(.26,_celMat,0); c(.17,_wMat,.004); c(.08,_celMat,.008); return g; }
// Escarapela de Paraguay (rojo, blanco y azul de afuera hacia adentro) para el Sherman repotenciado paraguayo (ficción)
function pyRoundel(parent,x,y,z,ry,s=1){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; parent.add(g);
  const c=(r,m,o)=>{ const d=new THREE.Mesh(new THREE.CircleGeometry(r*s,18),m); d.rotation.y=Math.PI/2; d.position.x=o; g.add(d); };
  c(.26,_rMat,0); c(.17,_wMat,.004); c(.09,_pyAzul,.008); return g; }
const _pyAzul=new THREE.MeshLambertMaterial({color:0x1d3f9a});
const _verdeMat=new THREE.MeshLambertMaterial({color:0x2e7d3a}), _amaMat=new THREE.MeshLambertMaterial({color:0xd6b23a}), _azulCn=new THREE.MeshLambertMaterial({color:0x1f3f8f});
// Insignias de las naciones nuevas: Italia (franjas verde, blanca y roja), Japón (estrella amarilla del Ejército),
// China nacionalista (cielo azul y sol blanco)
function w2Insignia2(parent,kind,x,y,z,ry,s=1){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; parent.add(g);
  if(kind==='it'){ [_verdeMat,_wMat,_rMat].forEach((m,i)=>box(g,.02,.32*s,.14*s,0,0,(i-1)*.14*s,m)); }
  else if(kind==='jp'){ const sh=new THREE.Shape(); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2-Math.PI/2, r=(i%2?.09:.22)*s; i?sh.lineTo(Math.cos(a)*r,-Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,-Math.sin(a)*r); }
    const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),_amaMat); m.rotation.y=Math.PI/2; g.add(m); }
  else if(kind==='cn'){ const c=(r,m,o)=>{ const d=new THREE.Mesh(new THREE.CircleGeometry(r*s,18),m); d.rotation.y=Math.PI/2; d.position.x=o; g.add(d); };
    c(.25,_azulCn,0); c(.13,_wMat,.004); for(let i=0;i<12;i++){ const r=box(g,.012,.05*s,.05*s,.006,Math.sin(i/12*6.283)*.17*s,Math.cos(i/12*6.283)*.17*s,_wMat); r.rotation.x=i/12*6.283; } }
  return g; }
function w2Insignia(parent,kind,x,y,z,ry,s=1){
  if(kind==='it'||kind==='jp'||kind==='cn') return w2Insignia2(parent,kind,x,y,z,ry,s);
  if(kind==='de') return ironCross(parent,x,y,z,ry,s*.85);
  if(kind==='ar') return arRoundel(parent,x,y,z,ry,s);
  if(kind==='py') return pyRoundel(parent,x,y,z,ry,s);
  if(kind==='uk'){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; parent.add(g); box(g,.02,.3*s,.55*s,0,0,0,_wMat); box(g,.025,.3*s,.18*s,0,0,0,_rMat); return g; } // franjas de reconocimiento
  return iwInsignia(parent,kind,x,y,z,ry,s); }

// Inclina los costados: los vértices por encima de y0 se acercan al eje x (k = cuánto se cierra arriba, 0 a .4)
function slopeX(geo,y0,y1,k){ const p=geo.attributes.position; for(let i=0;i<p.count;i++){ const y=p.getY(i), f=clamp((y-y0)/Math.max(.01,y1-y0),0,1); p.setX(i,p.getX(i)*(1-k*f)); } geo.computeVertexNormals(); return geo; }
// Costado inclinado (slopeX sobre la parte alta del casco): x de la chapa a la altura y y su inclinación, para pegar cosas encima
function sideX(M,I,y){ const top=(I.cover?M.W-.1:M.W-.02)/2, deck=I.deck, yb=deck-(I.sideH??.6), k=I.slope||0, f=clamp((y-yb)/Math.max(.01,deck-yb),0,1); return top*(1-k*f); }
function sideA(M,I,y){ const top=(I.cover?M.W-.1:M.W-.02)/2, deck=I.deck, yb=deck-(I.sideH??.6); return y<yb||y>deck?0:Math.atan(top*(I.slope||0)/Math.max(.01,deck-yb)); }
// Prisma de planta (x,z) extruido en y con los costados que se cierran hacia arriba (torres, casamatas)
function prismGeo(plan,h,taper=0){ const sh=new THREE.Shape(); plan.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z)); sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:1}); g.rotateX(-Math.PI/2);
  const p=g.attributes.position; for(let i=0;i<p.count;i++){ const f=clamp(p.getY(i)/h,0,1)*taper; p.setX(i,p.getX(i)*(1-f)); p.setZ(i,p.getZ(i)*(1-f*.6)); }
  const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*.3,uv.getY(i)*.3); g.computeVertexNormals(); return g; }
function prism(parent,plan,h,taper,x,y,z,mat){ const m=new THREE.Mesh(prismGeo(plan,h,taper),mat); m.position.set(x,y,z); m.castShadow=m.receiveShadow=true; parent.add(m); return m; }
// Torre fundida: perfil de revolución (radio, altura) estirado a lo largo
function castTurret(parent,w,l,h,mat,shape){ const r=w/2, P=(shape||[[.0,0],[1,0],[1.02,.35],[.95,.75],[.75,.95],[.4,1.0],[0,1.0]]).map(([a,b])=>new THREE.Vector2(a*r,b*h));
  const g=new THREE.LatheGeometry(P,16); g.scale(1,1,l/w); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*1.2,uv.getY(i)*.5);
  const m=new THREE.Mesh(g,mat); m.castShadow=m.receiveShadow=true; parent.add(m); return m; }

// Torre abierta de verdad (pedido de Sebastián: "que se vea la tripulación como es realmente"): una chapa por lado, inclinada hacia adentro,
// con su borde de arriba, piso oscuro y la tripulación de la cintura para arriba (openCrew). Antes era un prisma macizo con una tapa negra.
function openTurret(tur,P,h,tilt,mat){ const n=P.length, th=.06; let cx=0,cz=0; P.forEach(p=>{cx+=p[0]/n;cz+=p[1]/n;});
  for(let i=0;i<n;i++){ const a=P[i], b=P[(i+1)%n], dx=b[0]-a[0], dz=b[1]-a[1], L=Math.hypot(dx,dz), mx=(a[0]+b[0])/2, mz=(a[1]+b[1])/2;
    const g=new THREE.Group(); g.position.set(mx,0,mz); g.rotation.y=Math.atan2(-dz,dx); tur.add(g);
    const inn=(-dz/L)*(cx-mx)+(dx/L)*(cz-mz)>0?1:-1;                                                    // ¿el +z local mira hacia adentro?
    const p=new THREE.Group(); p.rotation.x=inn*tilt; g.add(p);
    const w=box(p,L+th*1.6,h,th,0,h/2,-inn*th/2,mat); w.userData.openW=1;                              // chapa
    box(p,L+th*1.6,.05,th*1.8,0,h-.02,0,mat); }                                                        // borde de arriba
  const fl=prism(tur,P.map(([x,z])=>[x*.9,z*.9]),.03,0,0,.02,0,darkMat); fl.castShadow=false; }
// Torre fundida por secciones: S=[[z,medio ancho,alto],...] de adelante para atrás; cada sección es media superelipse (exponente p) apoyada en y=0
function loftGeo(S,n=20,p=2.6){ const pos=[], uv=[], idx=[], e=2/p, R=n+1;
  for(const [z,a,h] of S) for(let i=0;i<=n;i++){ const t=i/n*Math.PI, c=Math.cos(t), sn=Math.sin(t); pos.push(Math.sign(c)*Math.abs(c)**e*a, Math.abs(sn)**e*h, z); uv.push(i/n*1.4, z*.35); }
  for(let k=0;k<S.length-1;k++){ for(let i=0;i<n;i++){ const a=k*R+i, b=a+1, c=a+R, d=c+1; idx.push(a,c,b, b,c,d); } const a=k*R+n, b=k*R, c=a+R, d=b+R; idx.push(a,c,b, b,c,d); }   // costados y piso
  for(const [k,f] of [[0,1],[S.length-1,-1]]){ const base=pos.length/3, [z,,h]=S[k]; pos.push(0,h*.4,z); uv.push(.5,.5);                                // tapas de adelante y de atrás (vértices propios: quedan planas)
    for(let i=0;i<=n;i++){ pos.push(pos[(k*R+i)*3],pos[(k*R+i)*3+1],z); uv.push(i/n,0); }
    for(let i=0;i<=n;i++){ const a=base+1+i, b=base+1+(i+1)%(n+1); f>0?idx.push(base,a,b):idx.push(base,b,a); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.S=S; return g; }
// Alto y medio ancho de una torre de loftGeo en (x,z) / a la altura y
function loftAt(L,z){ const S=L.S; if(z>=S[0][0]) return S[0]; for(let k=0;k<S.length-1;k++){ const A=S[k],B=S[k+1]; if(z<=A[0]&&z>=B[0]){ const f=(A[0]-z)/Math.max(1e-6,A[0]-B[0]); return [z,A[1]+(B[1]-A[1])*f,A[2]+(B[2]-A[2])*f]; } } return S[S.length-1]; }
function loftY(L,x,z){ const [,a,h]=loftAt(L,z); return h*Math.max(0,1-Math.abs(x/a)**L.p)**(1/L.p); }
function loftX(L,y,z){ const [,a,h]=loftAt(L,z); return a*Math.max(0,1-Math.abs(y/h)**L.p)**(1/L.p); }
// Forma de la torre; devuelve la altura del cañón
function w2Turret(tur,M,I,mat){ const w=M.tw, l=M.tl, h=M.th, hw=w/2, hl=l/2;
  switch(I.tur){
    case 'cast': castTurret(tur,w,l,h,mat); if(I.bus) castTurret(tur,w*.75,l*.45,h*.8,mat).position.z=-hl*.7; break;          // Sherman, T-34-85, IS-2, Churchill VII
    case 'tiger': { const P=[[-hw*.93,hl],[hw*.93,hl],[hw,hl*.62],[hw,-hl*.12]];                           // Tiger I: herradura (costados que siguen por atrás)
      for(let i=1;i<12;i++){ const a=i/12*Math.PI; P.push([hw*Math.cos(a),-hl*.12-hl*.88*Math.sin(a)]); } P.push([-hw,-hl*.12],[-hw,hl*.62]);
      prism(tur,P,h,.035,0,0,0,mat); break; }
    case 't23': { // torre T23 del Sherman 76 mm (Easy Eight): costados más rectos, frente inclinado y un cesto trasero largo de contrapeso
      const b=castTurret(tur,w,l*.82,h,mat,[[0,0],[1,0],[1.01,.5],[.95,.82],[.72,.98],[.3,1],[0,1]]); b.position.z=hl*.08;
      const r=castTurret(tur,w*.84,l*.6,h*.86,mat,[[0,0],[1,0],[1,.6],[.9,.9],[.5,1],[0,1]]); r.position.z=-hl*.48; break; }
    case 'chur': { const P=[]; for(let i=0;i<24;i++){ const t=i/24*Math.PI*2, c=Math.cos(t), n=Math.sin(t); P.push([Math.sign(c)*Math.abs(c)**.5*hw,Math.sign(n)*Math.abs(n)**.5*hl]); }
      prism(tur,P,h,.06,0,0,0,mat); break; }                                                                                    // Churchill VII: torre compuesta (fundida y soldada)
    case 'tam': prism(tur,[[-hw*.36,hl],[hw*.36,hl],[hw*.97,hl*.25],[hw,-hl*.55],[hw*.9,-hl],[-hw*.9,-hl],[-hw,-hl*.55],[-hw*.97,hl*.25]],h,.2,0,0,0,mat); break;   // TAM: torre soldada en cuña, baja y ancha
    case 'dome': { const g=new THREE.SphereGeometry(1,22,10,0,Math.PI*2,0,Math.PI/2), m=new THREE.Mesh(g,mat); m.scale.set(hw,h,hl); m.position.z=-hl*.04; m.castShadow=m.receiveShadow=true; tur.add(m);
      cyl(tur,hw*.98,hw,.12,0,.06,-hl*.04,22,mat).scale.z=hl/hw; break; }                                                     // T-55: cúpula fundida ("sartén")
    case 'cyl': { const c=cyl(tur,hw*.96,hw,h,0,h/2,0,14,mat); c.scale.z=l/w*.85; break; }                                          // BT-7: cilíndrica
    case 'hex': prism(tur,[[-hw*.55,hl],[hw*.55,hl],[hw,hl*.15],[hw*.8,-hl],[-hw*.8,-hl],[-hw,hl*.15]],h,.22,0,0,0,mat); break;     // T-34/76
    case 'box': prism(tur,[[-hw*.85,hl],[hw*.85,hl],[hw,hl*.6],[hw,-hl*.55],[hw*.75,-hl],[-hw*.75,-hl],[-hw,-hl*.55],[-hw,hl*.6]],h,.04,0,0,0,mat); break; // Tiger, Churchill, Cromwell
    case 'pan': prism(tur,[[-hw*.45,hl],[hw*.45,hl],[hw,hl*.2],[hw,-hl],[-hw,-hl],[-hw,hl*.2]],h,.28,0,0,0,mat); break;            // Panther, Nahuel
    case 'open': if(I.us==='m10') openTurret(tur,[[-hw*.66,hl*.62],[hw*.66,hl*.62],[hw,hl*.12],[hw*.94,-hl*.8],[-hw*.94,-hl*.8],[-hw,hl*.12]],h,.17,mat);   // M10: el frente lo cierra el escudo en cuña
      else openTurret(tur,[[-hw*.5,hl],[hw*.5,hl],[hw,hl*.1],[hw*.85,-hl],[-hw*.85,-hl],[-hw,hl*.1]],h,.2,mat); break;   // M10, M18, M36, antiaéreos: abierta arriba, hueca
    case 'stu': { const P=[]; for(let i=0;i<28;i++){ const a=i/28*Math.PI*2; P.push([hw*Math.cos(a),Math.min(hl*.8,hl*Math.sin(a))]); }   // M3A1: torre soldada en herradura, frente plano
      prism(tur,P,h,.1,0,0,0,mat); break; }
    case 'kv2': { const y0=.12;                                                                                                  // KV-2 (MT-2): caja enorme, frente vertical con el plano de arriba inclinado hacia atrás, techo plano, puerta atrás
      profMesh(tur,[[hl,y0],[hl,h*.62],[hl-.45,h],[-hl+.07,h],[-hl,h-.07],[-hl,y0]],w,0,mat);
      cyl(tur,.98,1.02,y0+.02,0,y0/2,-.05,20,mat); break; }                                                                      // collar del aro de la torre
    case 'is2': { const g=loftGeo([[1.0,.6,.62],[.86,.84,.88],[.55,.97,.98],[0,1,1],[-.5,.9,.97],[-.85,.74,.88],[-1.04,.56,.76]].map(([z,a,b])=>[z*hl+.12,a*hw,b*h]),22,3.6);
      const m=new THREE.Mesh(g,mat); m.castShadow=m.receiveShadow=true; tur.add(m); tur.userData.loft={S:g.userData.S,p:3.6}; break; }                                    // IS-2: fundida, larga y baja, con el cesto que sobresale atrás
    case 'none': break;                                                                                                          // casamata (StuG): el cañón va en el casco
    default: prism(tur,[[-hw*.75,hl],[hw*.75,hl],[hw,hl*.35],[hw,-hl*.85],[hw*.85,-hl],[-hw*.85,-hl],[-hw,-hl*.85],[-hw,hl*.35]],h,.12,0,0,0,mat); // biselada (Pz III/IV, Crusader, Stuart)
  }
  if(I.bus&&I.tur!=='cast'&&I.tur!=='none') rbox(tur,w*.72,h*.65,.5,0,h*.45,-hl-.2,mat,.05);                                    // caja de la radio / cesto
  if(I.skirtT){ const o=.24, sh=h*.8, y=h*.5, zb=-hl-.42, zf2=hl*.3;                                                        // Schürzen de la torre (Pz IV H): chapas finas separadas
    for(const sx of [-1,1]){ const sd=box(tur,.025,sh,zf2-zb-.35,sx*(hw+o),y,(zf2+zb+.35)/2,mat); sd.rotation.z=-sx*.04;
      const fr=box(tur,.025,sh,.42,sx*(hw+o*.55),y,zf2+.15,mat); fr.rotation.y=sx*.6;                                          // punta delantera doblada hacia la torre
      const bk=box(tur,.025,sh,.42,sx*(hw+o*.55),y,zb+.15,mat); bk.rotation.y=-sx*.6;
      for(const z of [zf2-.1,zb+.55]) box(tur,o,.05,.05,sx*(hw+o/2),y+sh*.35,z,darkMat);                                       // soportes
      rbox(tur,.03,sh*.6,.4,sx*(hw+o+.015),y,(zf2+zb)/2+.15,mat,.01); }                                                        // puertas en la chapa
    box(tur,(hw+o)*2-.5,sh,.025,0,y,zb-.02,mat); }
  return h*.48; }

// Pega a la chapa lo que quedó flotando al costado del casco (pedido de Sebastián: en el Nahuel y "muchos otros" había manijas,
// rejillas, herramientas, remaches e insignias en el aire, sobre todo con costados inclinados o cascos fundidos redondeados).
// Toma cada pieza chica del casco (no la torre, ni el tren de rodaje, ni lo marcado 'stand' como los faldones), tira un rayo hacia adentro
// y si entre la pieza y la chapa del costado quedan más de 3 cm, la arrima y la inclina como la chapa.
function snapSides(t,root,M,I){
  const P0=root.position.clone(), Q0=root.quaternion.clone(), S0=root.scale.clone(), par=root.parent; if(par) par.remove(root); root.position.set(0,0,0); root.quaternion.identity(); root.scale.set(1,1,1);
  try{ snapSides0(t,root,M,I); } finally{ root.position.copy(P0); root.quaternion.copy(Q0); root.scale.copy(S0); if(par) par.add(root); root.updateMatrixWorld(true); } }
function snapSides0(t,root,M,I){
  root.updateMatrixWorld(true); const tur=t.turret, fy=Math.max(I.trF||.9,I.trR||.9)+.12;
  const isBig=o=>{ if(!o.isMesh||!o.visible||!o.geometry) return false; if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); return o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)>1.1; };
  const big=root.children.filter(o=>o!==tur&&isBig(o)&&!(o.userData&&o.userData.tank)); if(!big.length) return;
  const rc=new THREE.Raycaster(), bb=new THREE.Box3(), c=new THREE.Vector3(), sz=new THREE.Vector3(), dir=new THREE.Vector3(), q=new THREE.Quaternion();
  for(const o of root.children.slice()){
    if(o===tur||big.includes(o)||o.userData.stand||o.userData.tank||!o.visible) continue;
    let vis=false; o.traverse(m=>{ if(m.isMesh&&m.visible&&!(m.userData&&m.userData.tank)) vis=true; }); if(!vis) continue;
    bb.setFromObject(o); if(bb.isEmpty()) continue; bb.getCenter(c); bb.getSize(sz);
    if(Math.max(sz.x,sz.y,sz.z)>1.6||Math.abs(c.x)<.4||c.y<fy||c.y>I.deck+.3) continue;
    const sx=Math.sign(c.x); rc.set(c.clone(),dir.set(-sx,0,0)); rc.far=1.2; const h=rc.intersectObjects(big,false)[0]; if(!h) continue;
    const n=h.face.normal.clone().transformDirection(h.object.matrixWorld); if(Math.abs(n.x)<.55) continue;
    const gap=h.distance-sz.x/2; if(gap<=.03||gap>.8) continue;
    o.position.x-=sx*(gap-.005);
    const a=Math.atan2(n.y,Math.abs(n.x)); if(Math.abs(a)>.05&&Math.abs(o.rotation.x)<.01&&Math.abs(o.rotation.y%Math.PI)<.01){ q.setFromAxisAngle(new THREE.Vector3(0,0,1),sx*a); o.quaternion.premultiply(q); }
    o.updateMatrixWorld(true); }
}
function buildW2(t,M,mat,root,lkL,lkR){ shTurMG.t=t;
  const I=M.w2, L=M.L, hw=M.W/2, tw=I.trW, tx=hw-tw/2-(I.cover?.06:0), H=I.trH, zf=L/2, zr=-L/2;
  // ---- tren de rodaje ----
  const prof=I.chur
    ? [[zf-.3,H],[zr+.3,H],[zr,H*.75],[zr+.3,.12],[zr+.7,0],[zf-.7,0],[zf-.25,.12],[zf,H*.75]]   // Churchill/Matilda: oruga alta que rodea el casco
    : [[zf-.25,I.trF],[zr+.3,I.trR],[zr,I.trR*.62],[zr+.35,.15],[zr+.75,0],[zf-.75,0],[zf-.3,.18],[zf,I.trF*.62]];
  const nW=I.nW, wR=I.wR, span=L-(I.chr?1.1:1.55);
  for(const s of [-1,1]){ const x=s*tx;
    if(!I.noTrk) trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.08);                                  // noTrk: a ruedas (EE-9)
    if(I.nose==='sher') shermanGear(root,I,x,s,tw,zf,zr,mat);                                           // Sherman: bogies VVSS/HVSS, motriz adelante
    else if(I.tiger) tigerGear(root,I,x,s,tw,zf,zr,mat);
    else if(I.det) DET[I.det].gear(root,I,x,s,tw,zf,zr,mat);                                             // Panther, T-34, IS-2                                                   // Tiger: ruedas intercaladas en capas, motriz adelante
    else {
    for(let i=0;i<nW;i++){ const z=-span/2+i*span/Math.max(1,nW-1), dx=I.inter?(i%2?-.12:.1):0;          // intercaladas: dos filas
      dWheel(root,x+s*(.02+dx),wR+.03,z,wR,mat,{rim:wR>.3?.8:.74,holes:I.holes||(wR>.35&&!I.bog?6:0)}); }      // goma, disco del color del casco y cubo
    if(I.bog) for(let i=0;i<Math.ceil(nW/2);i++){ const z=-span/2+(i*2+.5)*span/Math.max(1,nW-1); rbox(root,.1,wR*1.2,wR*2.4,x+s*(tw/2+.04),wR*1.2,z,darkMat,.03); }
    for(let i=0;i<(I.ret||0);i++){ const z=-span*.36+i*span*.72/Math.max(1,I.ret-1); dWheel(root,x,(I.trF+I.trR)/2-.12,z,.09,mat,{rim:.7}); }
    // rueda motriz con dientes (atrás en los británicos y soviéticos, adelante en el resto) y tensora con disco
    const rear=I.rearDrive??['uk','ru'].includes(t.T.nation);
    sprocketT(root,x,(rear?I.trR:I.trF)*.62,rear?zr+.36:zf-.33,.26,13,mat); dWheel(root,x,(rear?I.trF:I.trR)*.62,rear?zf-.33:zr+.36,.24,mat,{rim:.75}); }
    if(I.skirt) profMesh(root,[[zf-.55,H*I.skirt+.08],[zr+.45,H*I.skirt+.08],[zr+.5,H*.28],[zf-.6,H*.28]],.05,x+s*(tw/2+.06),t.mud||mat); // faldón
    if(I.schurz){ const n0=root.children.length, top=I.schTop??(I.deck-.08), h=I.schH??.62, n=I.schN||6, z0=zr+.55, len=L-1.1, xo=x+s*(tw/2+.14);   // Schürzen: planchas de 5 mm colgadas de un riel
      box(root,.05,.05,len+.1,xo-s*.03,top+.02,z0+len/2,darkMat);                                                                  // riel
      for(let k=0;k<n;k++){ const z=z0+(k+.5)*len/n, P=box(root,.025,h,len/n-.07,xo+s*.03,top-h/2,z,mat); P.rotation.z=-s*.05; P.rotation.y=(k%2?1:-1)*.012;   // levemente abiertas y desparejas
        for(const d of [-.3,.3]) box(root,.06,.12,.05,xo,top-.03,z+d*len/n,darkMat); }
      for(let q=n0;q<root.children.length;q++) root.children[q].userData.stand=1; }   // los faldones van separados del casco a propósito (snapSides no los toca)                                             // ganchos
    if(I.chur) profMesh(root,[[zf-.35,H+.06],[zr+.35,H+.06],[zr+.1,H*.8],[zf-.1,H*.8]],tw+.08,x,mat);        // techo de la oruga envuelta
    else if(!I.noTrk) box(root,tw+.08,.04,L-.25,x,Math.max(I.trF,I.trR)+.04,-.04,t.mud||mat);                          // guardabarros
  }
  // ---- casco ----
  const iw2=I.cover?M.W-tw*2-.1:M.W-tw*2+.04, deck=I.deck, gz=I.glacis, low=I.lowF??.35, rz=I.rearS??.25;
  { const zf=L/2-(I.recess||0);                                                                          // Churchill: la trompa queda atrás de los cuernos de la oruga
  // cuerpo entre las orugas (perfil: frente inclinado, popa)
  profMesh(root,[[zf-gz,deck],[zr+rz,deck],[zr,deck-rz*.9],[zr,.38],[zf-.55,.3],[zf,low+.18],[zf,low+.3]],iw2,0,mat);
  // parte alta que sobresale sobre las orugas (con los costados inclinados si corresponde)
  { const top=I.cover?M.W-.1:M.W-.02, yb=deck-(I.sideH??.6);
    const g=I.castHull?castHullGeo(zf,zr,deck,yb,top,gz,rz,I.slope||0):profGeo([[zf-gz+.02,deck],[zr+rz,deck],[zr+rz*.4,yb+.05],[zr+.1,yb],[zf-gz*.15,yb],[zf-gz*.05,yb+.1]],top);
    if(I.slope&&!I.castHull) slopeX(g,yb,deck,I.slope);
    const m=new THREE.Mesh(g,mat); m.castShadow=m.receiveShadow=true; root.add(m); }
  if(I.nose==='sher'){ const n=cyl(root,.42,.42,iw2*.95,0,.62,zf-.25,16,mat); n.rotation.z=Math.PI/2; shermanHull(root,M,I,mat,iw2,deck,gz,zf,zr,L); } // trompa redonda del Sherman y sus detalles
  if(I.tiger) tigerHull(root,M,I,mat,iw2,deck,gz,zf,zr,L);
  if(I.det) DET[I.det].hull(root,M,I,mat,iw2,deck,gz,zf,zr,L);
  else if(!I.tiger&&I.nose!=='sher'&&!I.case) genHull(t,root,M,I,mat,iw2,deck,gz,zf,zr,L);
  }
  // casamata (StuG, M10 no: torre abierta) y detalles
  if(I.case){ const C=I.case; prism(root,[[-C.w/2,C.l/2],[C.w/2,C.l/2],[C.w/2,-C.l/2],[-C.w/2,-C.l/2]],C.h,C.taper||.15,0,deck-.02,C.z,mat); }
  if(!I.det) box(root,iw2*.62,.05,L*.22,0,deck+.03,zr+L*.16,darkMat);                                                   // rejilla del motor
  if(!I.det) for(let i=0;i<2;i++) rbox(root,.32,.06,.42,(i?-1:1)*iw2*.22,deck+.04,zf-gz-.45,mat,.02);                   // escotillas del conductor y radio
  if(I.bmg&&!t.T.static) placeBowMG(t,root,I,mat,deck,zf);                                                             // ametralladora de casco, sobre el blindaje
  if(!I.det) for(const sx of [-1,1]){ const ex=cyl(root,.08,.09,.42,sx*iw2*.3,deck-.2,zr+.02,8,darkMat); ex.rotation.x=Math.PI/2; }   // escapes
  if(I.tanks) for(const sx of [-1,1]) cyl(root,.2,.2,.9,sx*(M.W/2-.2),deck+.18,zr+.7,10,mat).rotation.x=Math.PI/2;           // tanques de combustible externos (T-34)
  if(!I.det) box(root,.12,.12,1.1,(M.W/2-.25),deck+.06,zr+L*.42,darkMat); if(!I.det) box(root,.08,.08,1.4,-(M.W/2-.25),deck+.05,zr+L*.45,_wdMat); // herramientas: gato y pala
  if(I.spare) for(let i=0;i<4;i++) box(root,iw2*.7,.05,.16,0,deck-gz*.3+i*.06,zf-gz*.55+i*.12,trackMat);                      // eslabones de repuesto en el glacis
  if(I.ins) for(const sx of [-1,1]){ const iy=deck-.3, sl=I.slope&&!I.castHull, g=w2Insignia(root,I.ins,sx*((sl?sideX(M,I,iy):M.W/2)+.01),iy,zr+L*(I.insZ??.3),sx>0?0:Math.PI,.9); if(sl&&g) g.rotation.z=sideA(M,I,iy); }   // pegada a la chapa (con costados inclinados quedaba en el aire)
  // ---- torre (o mantelete de la casamata) ----
  const tur=new THREE.Group(); tur.position.set(I.tx||0,I.case?deck+I.case.h*.35:deck,M.tz); root.add(tur);
  const gy=I.case?0:w2Turret(tur,M,I,mat);
  if(I.cup) { cyl(tur,.28,.3,.25,I.cupX??-M.tw*.2,M.th+.12,-M.tl*.22,12,mat); slits(tur,3,I.cupX??-M.tw*.2,M.th+.16,-M.tl*.22+.29,0,.08); }
  else if(!I.case&&I.tur!=='open'&&I.tur!=='stu'&&!shCast(I)) rbox(tur,.5,.06,.5,-M.tw*.18,M.th+.03,-M.tl*.15,mat,.02);
  if(I.ins&&I.tur!=='none'&&I.tur!=='tiger'&&!I.case&&['ru','us','ar','py','de','jp','cn','fr'].includes(I.ins)) for(const sx of [-1,1]) w2Insignia(tur,I.ins,sx*(M.tw/2*.92+.01),gy+.05,-M.tl*.1,sx>0?0:Math.PI,.65);
  const G=gunMount(t,tur,0,gy,I.case?.0:M.tl/2-.08,M.gl,M.gr,mat,{shR:Math.max(.16,M.gr*3.4)});
  // mantelete
  if(I.det) DET[I.det].tur(tur,G,M,I,mat,gy);
  else if(I.mant==='round'){ const m=cyl(G.gp,M.gr*4.2,M.gr*4.2,.35,0,0,.12,12,mat); m.rotation.x=Math.PI/2; }
  else if(shCast(I)) shermanTurret(tur,G,M,I,mat,gy);
  else if(I.tur==='tiger') tigerTurret(tur,G,M,I,mat,gy);                                                       // mantelete con la mira binocular, cajón, lanzahumos                                   // mantelete M34A1, escotillas, .50
  else if(I.mant!=='none'){ const mw=I.mantW||Math.max(.6,M.tw*.42); rbox(G.gp,mw,Math.max(.32,M.gr*7),.28,0,0,.08,mat,.06); }
  if(!I.det&&I.tur!=='tiger'&&!shCast(I)&&!['none','open'].includes(I.tur)&&!I.case) genTurret(tur,M,I,mat);
  // freno de boca
  if(I.mb){ const b=cyl(G.barrel,M.gr*2.1,M.gr*2.1,.32,0,0,M.gl-.04,10,darkMat); b.rotation.x=Math.PI/2; if(I.mb===2){ const b2=cyl(G.barrel,M.gr*2.1,M.gr*2.1,.14,0,0,M.gl-.36,10,darkMat); b2.rotation.x=Math.PI/2; } }
  if(I.sleeve){ const s=cyl(G.barrel,M.gr*1.6,M.gr*1.6,M.gl*.32,0,0,M.gl*.16+.12,10,mat); s.rotation.x=Math.PI/2; }        // manguito del tubo (Pz IV, Sherman 76)
  if(I.coax!==0){ const c=cyl(G.gp,.025,.025,.45,.24,-.04,.32,6,darkMat); c.rotation.x=Math.PI/2; }
  if(I.aaN){ const n=I.aaN, sp=I.aaSp||.22;                                                                 // antiaéreo: tubos extra (dobles o cuádruples) que suben con el cañón
    for(let i=0;i<n;i++){ const col=n===4?(i%2?1:-1):(n===2?(i?1:-1):0), row=n===4?(i<2?1:-1):0; const x=col*sp, y=row*sp*.7, z=(row>0?.12:0);
      if(i===0&&n!==2&&n!==4) continue; const b=cyl(G.barrel,M.gr,M.gr,M.gl,x,y,M.gl/2+z,8,darkMat); b.rotation.x=Math.PI/2;
      const fh=cyl(G.barrel,M.gr*1.7,M.gr*1.3,.3,x,y,M.gl+z-.1,8,darkMat); fh.rotation.x=Math.PI/2; }
    if(n===2||n===4) G.bm.visible=false; box(G.gp,sp*2.4,sp*(n===4?2.2:1.2),.5,0,0,-.05,mat); }
  if(I.aa&&!shCast(I)) mgMount(tur,M.tw*.25,M.th+.38,-M.tl*.2,{post:.3,...MG_AA,seat:['commander','loader']});   // ametralladora antiaérea sobre su soporte
  if(I.tur==='open') openCrew(t,tur,M,I);
  t.turret=tur; t.gunPivot=G.gp; t.barrel=G.barrel; t.muzzle=G.muzzle; t.coax=G.coax; t.barrelMesh=G.bm;
  if(I.case) collider(root,I.case.w,I.case.h,I.case.l,0,deck+I.case.h/2,I.case.z,t,'turret'); else collider(tur,M.tw,M.th,M.tl,0,M.th/2,0,t,'turret');
  collider(root,M.W-.1,deck-.25,L,0,(deck+.25)/2,0,t,'hull');
  const hTop=I.case?deck+I.case.h:deck+M.th;
  t.hTop=deck; t.topH=hTop+(I.cup?.38:.12); t.aimH=deck*.7; t.glL=gz;
  if(I.det==='sk') t.topH+=.75;                                                                                    // torre oscilante: la parte de arriba va sobre el collar
  const tp=(x,y,z)=>(sd,T)=>{ const c=Math.cos(T.turretYaw), sn=Math.sin(T.turretYaw); return V3((I.tx||0)+x*c+z*sn,deck+y,M.tz-x*sn+z*c); };
  t.seatPos={driver:V3(-iw2*.22,deck-.45,zf-gz-.35),gunner:tp(-M.tw*.2,M.th*.35,0),commander:tp(-M.tw*.18,M.th*.6,-M.tl*.25),loader:tp(M.tw*.22,M.th*.35,-.05),
    mg1:V3(iw2*.22,deck-.45,zf-gz-.3),mg2:V3(-iw2*.25,deck-.4,zf-gz-.1),engine:V3(0,deck*.55,zr+L*.2),trans:V3(0,deck*.4,I.rearDrive?zr+.5:zf-.6),
    ammo:V3(iw2*.25,deck*.5,M.tz),breech:tp(0,gy,M.tl*.15)};
  if(I.engF){ t.seatPos.engine=V3(iw2*.2,deck*.55,zf-1.3); t.seatPos.trans=V3(0,deck*.35,zf-.6); }                     // TAM: motor adelante a la derecha
  snapSides(t,root,M,I);
}
const _wdMat=new THREE.MeshLambertMaterial({color:0x6b5236});

// ---- Semioruga (Sd.Kfz. 251 / M3): ruedas adelante, oruga atrás, caja abierta con la infantería y ametralladora con escudo ----
function buildHT(t,M,mat,root,lkL,lkR){
  const H=M.ht, L=M.L, hw=M.W/2, zf=L/2, zr=-L/2, de=H.ins==='de';
  const add=g=>{ const m=new THREE.Mesh(g,mat); m.castShadow=m.receiveShadow=true; root.add(m); return m; };
  if(de){
    // ---- Sd.Kfz. 251/1 Ausf. C (5,80 × 2,10 × 1,75 m): trompa en cuña de chapas soldadas, casco de sección en diamante
    //      (costados de abajo hacia afuera, de arriba hacia adentro), oruga larga con ruedas intercaladas y motriz adelante ----
    const tl=3.5, tz0=zr+tl/2+.12, tw=.28, tx=hw-tw/2-.08;
    const prof=[[tz0+tl/2-.15,.62],[tz0-tl/2+.15,.62],[tz0-tl/2,.42],[tz0-tl/2+.25,.08],[tz0-tl/2+.5,0],[tz0+tl/2-.5,0],[tz0+tl/2-.2,.12],[tz0+tl/2,.42]];
    for(const s of [-1,1]){ const x=s*tx; trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.05);
      for(let i=0;i<6;i++) dWheel(root,x+s*(i%2?.07:-.05),.3,tz0-tl/2+.42+i*(tl-.84)/5,.29,mat,{rim:.82});          // 6 ruedas intercaladas
      sprocketT(root,x,.36,tz0+tl/2-.22,.24,14,mat);                                                              // motriz adelante
      const fw=dWheel(root,s*(hw-.2),.42,zf-.98,.42,mat,{rim:.72});                                           // rueda delantera con su guardabarros curvo
      const fg=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.32,12,1,true,0,Math.PI),mat); fg.material.side=THREE.DoubleSide; fg.rotation.z=Math.PI/2; fg.position.set(s*(hw-.2),.44,zf-.98); root.add(fg);
      box(root,.34,.04,.5,s*(hw-.2),.98,zf-1.65,mat); }                                                       // guardabarros sobre la oruga
    // casco: parte baja (se abre hacia arriba) y parte alta (se cierra hacia arriba); la trompa baja en dos planos hasta el paragolpes
    const lo=profGeo([[zf-1.35,1.0],[zr,1.0],[zr,.5],[zf-1.35,.5]],M.W*.8); slopeX(lo,.5,1.0,-.22); add(lo);
    { const bl=zf-1.4-zr, bz=(zf-1.4+zr)/2, wU=M.W*.98/2;                                                   // parte alta abierta: chapas que se cierran hacia arriba
      for(const sx of [-1,1]){ const sd=box(root,.04,.7,bl,sx*(wU-.12),1.32,bz,mat); sd.rotation.z=sx*.34; }   // bien inclinadas hacia adentro, como el original }
      { const fr=new THREE.Mesh(new THREE.CylinderGeometry(M.W*.5,M.W*.68,.68,4,1,true,Math.PI/4),mat); fr.scale.z=.04; fr.position.set(0,1.32,zf-1.4); fr.rotation.x=-.18; root.add(fr);
        const bk=fr.clone(); bk.rotation.x=0; bk.position.set(0,1.32,zr+.02); root.add(bk); }   // frente y popa trapezoidales (siguen a los costados)
      box(root,M.W*.84,.04,bl,0,1.0,bz,darkMat); }                                                             // piso de la caja
    const nose=profGeo([[zf-1.35,1.42],[zf-.55,1.08],[zf,.78],[zf,.6],[zf-.2,.48],[zf-1.35,.5]],M.W*.74); slopeX(nose,.5,1.42,.32); add(nose);
    box(root,.04,.1,.5,0,1.16,zf-.95,darkMat); for(const sx of [-1,1]) box(root,.5,.03,.28,sx*.24,1.32,zf-1.05,darkMat);   // rejillas del motor en el capó
    // frente del compartimiento: visores del conductor y del jefe; antena
    for(const sx of [-.3,.32]) box(root,.24,.05,.04,sx,1.5,zf-1.43,darkMat);
    { const a=cyl(root,.012,.012,1.6,hw-.25,2.35,zr+.9,4,darkMat); }
    // atrás: dos puertas con bisagras y manijas; cajones de herramientas a los costados
    for(const sx of [-1,1]){ box(root,.8,.85,.04,sx*.42,1.08,zr-.02,mat); box(root,.04,.6,.06,sx*.08,1.1,zr-.05,darkMat); }
    for(const sx of [-1,1]) rbox(root,.18,.24,.9,sx*(hw-.02),1.05,zr+1.1,mat,.03);
    for(const sx of [-1,1]){ const f=cyl(root,.09,.11,.16,sx*(hw*.55),.82,zf+.02,10,darkMat); f.rotation.x=Math.PI/2; }        // faros
  } else {
    // ---- M3 Half-track (6,18 × 2,22 m): capó recto con persianas blindadas del radiador, rodillo para zanjas adelante,
    //      parabrisas blindado rebatible, caja de costados rectos, oruga corta con un bogie de 4 ruedas, motriz adelante ----
    const tl=2.85, tz0=zr+tl/2+.1, tw=.3, tx=hw-tw/2-.08;
    const prof=[[tz0+tl/2-.12,.6],[tz0-tl/2+.12,.6],[tz0-tl/2,.4],[tz0-tl/2+.3,0],[tz0+tl/2-.45,0],[tz0+tl/2-.15,.15],[tz0+tl/2,.42]];
    for(const s of [-1,1]){ const x=s*tx; trackLoop(root,prof,tw,x,s>0?lkR:lkL,sideTrkMat,.05);
      for(let i=0;i<4;i++) dWheel(root,x,.22,tz0-tl/2+.6+i*.48,.2,mat,{rim:.7});                                  // bogie de 4 ruedas
      rbox(root,.06,.1,1.5,x+s*.13,.36,tz0-tl/2+1.32,darkMat,.02);                                                 // viga del bogie con el resorte
      dWheel(root,x,.38,tz0+tl/2-.25,.3,mat,{rim:.6,holes:6}); dWheel(root,x,.32,tz0-tl/2+.2,.28,mat,{rim:.7}); // motriz adelante, tensora atrás
      dWheel(root,s*(hw-.22),.48,zf-.95,.48,mat,{rim:.62,holes:5});                                           // rueda delantera
      box(root,.42,.05,1.1,s*(hw-.22),1.02,zf-.95,mat); box(root,.42,.05,.4,s*(hw-.22),.88,zf-.25,mat).rotation.x=-.5; } // guardabarros chato
    add(profGeo([[zf-.3,1.3],[zf-1.75,1.32],[zf-1.75,.7],[zf-.25,.7]],M.W*.62));                              // capó
    rbox(root,M.W*.6,.62,.06,0,1.0,zf-.26,mat,.02); for(let i=0;i<7;i++) box(root,M.W*.54,.03,.05,0,.76+i*.07,zf-.22,darkMat); // persianas blindadas
    { const r=cyl(root,.17,.17,M.W*.82,0,.62,zf+.08,12,darkMat); r.rotation.z=Math.PI/2; for(const sx of [-1,1]) box(root,.08,.12,.4,sx*M.W*.4,.68,zf-.1,mat); } // rodillo para zanjas
    for(const sx of [-1,1]){ const f=cyl(root,.1,.1,.12,sx*(M.W*.32),1.12,zf-.2,10,darkMat); f.rotation.x=Math.PI/2; }   // faros sobre el capó
    // caja: costados rectos, parabrisas blindado con dos visores, puertas de la cabina y puerta atrás
    add(profGeo([[zf-1.75,1.0],[zr,1.0],[zr,.62],[zf-1.75,.62]],M.W-.06));                                    // parte baja
    { const bl=zf-1.75-zr, bz=(zf-1.75+zr)/2; for(const sx of [-1,1]) box(root,.05,.8,bl,sx*(hw-.06),1.38,bz,mat);   // costados rectos de la caja abierta
      box(root,M.W-.12,.8,.05,0,1.38,zr+.02,mat); box(root,M.W-.12,.04,bl,0,1.0,bz,darkMat); }                   // atrás y piso
    { const ws=box(root,M.W-.1,.5,.05,0,1.65,zf-1.72,mat); ws.rotation.x=-.12; for(const sx of [-.45,.45]) box(root,.42,.06,.06,sx,1.68,zf-1.68,darkMat); }
    for(const sx of [-1,1]){ box(root,.03,.5,.86,sx*(hw-.01),1.28,zf-2.25,mat); box(root,.035,.03,.86,sx*(hw),1.03,zf-2.25,darkMat); box(root,.035,.08,.05,sx*(hw),1.3,zf-2.6,darkMat); }   // puertas de la cabina con manija
    box(root,.7,.9,.04,0,1.2,zr-.02,mat); box(root,.05,.12,.06,.25,1.2,zr-.05,darkMat);
    for(const sx of [-1,1]) rbox(root,.16,.28,1.0,sx*(hw+.06),1.0,zr+1.2,mat,.03);                            // cajones de estiba sobre las orugas
    { const a=cyl(root,.012,.012,1.8,-hw+.3,2.5,zr+.6,4,darkMat); }
  }
  if(!H.aa) for(let i=0;i<6;i++){ const s=i%2?1:-1, z=zf-2.2-Math.floor(i/2)*.9; const P=personMesh({kind:'rifle',team:t.team,nat:(t.crew&&t.crew.nation)||t.T.nation}); P.g.position.set(s*.42,.62,z); P.parts.hip.position.y=.5; P.parts.legL.rotation.x=P.parts.legR.rotation.x=-1.4; if(window.PIERNAS) PIERNAS(P.parts,'sit'); P.g.rotation.y=s>0?-Math.PI/2:Math.PI/2; root.add(P.g); (t.deco||(t.deco=[])).push(P.g); (t.seated||(t.seated=[])).push(P.g); } // soldados sentados
  if(H.ins) for(const sx of [-1,1]) w2Insignia(root,H.ins,sx*(M.W/2+(de?.0:0)),de?1.12:1.38,zr+L*.35,sx>0?0:Math.PI,.8);   // afuera de la chapa (antes quedaba tapada)
  // ametralladora adelante de la caja, con su escudo
  const tur=new THREE.Group(); tur.position.set(0,H.aa?1.1:1.55,H.aa?zr+1.6:zf-1.75); root.add(tur);
  if(H.aa){ cyl(tur,.35,.4,.45,0,.22,0,10,mat); box(tur,1.3,.7,.05,0,.75,.35,mat); for(const sx of [-.62,.62]) box(tur,.05,.6,.5,sx,.7,.1,mat); } else
  box(tur,.75,.45,.04,0,.25,.12,mat); const G=gunMount(t,tur,0,H.aa?.85:.3,.1,M.gl,M.gr,mat,{shield:false});
  if(H.aa) for(const [x,y] of [[-.38,.12],[.38,.12],[-.38,-.12],[.38,-.12]]){ const b=cyl(G.barrel,M.gr,M.gr,M.gl,x,y,M.gl/2+.1,8,darkMat); b.rotation.x=Math.PI/2; box(G.gp,.14,.2,.35,x,y,-.05,darkMat); }
  if(H.aa){ G.bm.visible=false; box(G.gp,.4,.3,.4,0,0,-.1,mat); }
  t.turret=tur; t.gunPivot=G.gp; t.barrel=G.barrel; t.muzzle=G.muzzle; t.coax=G.coax; t.barrelMesh=G.bm;
  collider(tur,.8,.5,.4,0,.25,.1,t,'turret'); collider(root,M.W,1.5,L,0,.8,0,t,'hull');
  t.hTop=1.55; t.topH=2.1; t.aimH=1.0; t.glL=.5;
  t.seatPos={driver:V3(-.35,1.0,zf-1.9),commander:V3(.35,1.1,zf-1.9),gunner:V3(0,1.5,zf-1.9),loader:V3(0,1.2,zf-2.6),mg1:V3(0,1.2,zf-2.6),engine:V3(0,.9,zf-.7),trans:V3(0,.6,zf-1.2),ammo:V3(0,.8,0),breech:V3(0,1.7,zf-1.75)};
}
// ---- Antiaéreo (Flak 38 de 20 mm, Bofors de 40 mm): plataforma en cruz, montaje que gira y tubo que sube hasta casi vertical ----
function buildAA(t,M,mat,root){
  for(const r of [0,Math.PI/2]){ const b=box(root,3.2,.12,.3,0,.12,0,mat); b.rotation.y=r; }
  for(const [x,z] of [[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]]) cyl(root,.12,.14,.1,x,.06,z,8,darkMat);
  cyl(root,.35,.45,.5,0,.4,0,10,mat);
  const tur=new THREE.Group(); tur.position.set(0,.65,0); root.add(tur);
  box(tur,1.1,.12,1.0,0,.06,0,mat); box(tur,.08,.7,.7,.45,.45,0,mat); box(tur,.08,.7,.7,-.45,.45,0,mat);   // cuna
  box(tur,1.2,.6,.04,0,.75,.42,mat);                                                                        // escudo chico
  for(const sx of [-.7,.7]){ const st=box(tur,.3,.05,.3,sx,.5,-.4,darkMat); }                               // asientos de los apuntadores
  const G=gunMount(t,tur,0,.8,0,M.gl,M.gr,mat,{shield:false}); if(M.aaTwin){ const b2=cyl(G.barrel,M.gr,M.gr,M.gl,.2,0,M.gl/2+.12,8,darkMat); b2.rotation.x=Math.PI/2; }
  const fh=cyl(G.barrel,M.gr*1.8,M.gr*1.4,.4,0,0,M.gl-.1,8,darkMat); fh.rotation.x=Math.PI/2;                // apagallamas
  box(G.gp,.18,.25,.5,0,.18,-.1,darkMat);                                                                    // cargador
  t.turret=tur; t.gunPivot=G.gp; t.barrel=G.barrel; t.muzzle=G.muzzle; t.coax=G.coax; t.barrelMesh=G.bm;
  collider(tur,1.2,1.0,1.0,0,.5,0,t,'turret'); collider(root,2,.8,2,0,.4,0,t,'hull');
  t.deco=[]; for(const [x,z,ry] of [[-.9,-.9,0],[.9,-.8,.4],[-.3,-1.6,-.3]]){ const P=personMesh({kind:'rifle',team:t.team,nat:(t.crew&&t.crew.nation)||t.T.nation}); P.g.position.set(x,0,z); P.g.rotation.y=ry; if(P.parts.wep) P.parts.wep.visible=false; root.add(P.g); t.deco.push(P.g); }
  t.hTop=1.0; t.topH=1.9; t.aimH=.9; t.glL=.3;
  t.seatPos={gunner:V3(-.7,1.0,-.4),loader:V3(.7,1.0,-.4),commander:V3(-.9,1.0,-.9),driver:V3(.9,1.0,-.8),ammo:V3(0,.6,-.3),engine:V3(0,.3,0),trans:V3(0,.3,0),breech:V3(0,1.4,-.2),mg1:V3(0,1,0)};
}

/* ---------- Sherman más fiel (pedido de Sebastián: "mejora del modelo EE. UU.") ----------
   Medidas del M4 (TM 9-731): ruedas de rodaje de 508 mm, bogies cada ~1,5 m, rueda motriz adelante (transmisión adelante).
   VVSS (M4A1, M4A2, M4A4, Firefly, M10, M36, Achilles): 3 bogies por lado, 2 ruedas, resorte en espiral (volute) y rodillo de retorno
   arriba y atrás del bogie. HVSS (M4A3E8, oruga ancha trW >= .55): 3 bogies con 4 ruedas dobles, resorte horizontal y 4 rodillos sueltos. */
function shermanGear(root,I,x,s,tw,zf,zr,mat){
  const hv=tw>=.55, wR=hv?.26:.255, ay=wR+.03, bz=[-1.52,0,1.42], sx=x+s*(tw/2+.05), top=Math.min(I.trF,I.trR)-.1;
  for(const z of bz){
    if(hv){ for(const dz of [-.3,.3]) for(const dx of [-.13,.13]) wheel(root,x+dx,ay,z+dz,wR);                          // ruedas dobles
      rbox(root,.16,.2,.95,sx,ay+.06,z,darkMat,.03); cyl(root,.07,.07,.62,sx,ay+.22,z,8,darkMat).rotation.x=Math.PI/2;    // brazo y resorte horizontal
      box(root,.1,.12,.1,sx,ay+.32,z+.32,darkMat); }                                                                    // amortiguador
    else { for(const dz of [-.33,.33]) wheel(root,x,ay,z+dz,wR);
      rbox(root,.14,.42,.5,sx,ay+.16,z,darkMat,.04);                                                                     // soporte del bogie
      for(const dz of [-.12,.12]) cyl(root,.085,.1,.3,sx+s*.03,ay+.12,z+dz,9,mat);                                     // resortes en espiral
      rbox(root,.1,.1,.62,x+s*(tw/2+.02),ay-.02,z,darkMat,.02);                                                         // brazos de las ruedas
      wheel(root,x,top-.06,z-.24,.1); box(root,.08,.09,.34,sx,top-.12,z-.12,darkMat); } }                               // rodillo de retorno arriba y atrás
  if(hv) for(const z of [-2.15,-.76,.72,2.0]) wheel(root,x,top-.06,z*.9,.1);
  // rueda motriz adelante, con dientes que engranan en la oruga
  const sp=wheel(root,x,I.trF*.62,zf-.33,.3), n=13;
  for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, tth=new THREE.Mesh(_shTooth,darkMat); tth.position.set(Math.cos(a)*.31,0,Math.sin(a)*.31); tth.rotation.y=-a; sp.add(tth); }
  cyl(sp,.16,.16,.34,0,0,0,10,darkMat);                                                                                  // maza
  const id=wheel(root,x,I.trR*.62,zr+.36,.26); cyl(id,.1,.1,.32,0,0,0,8,darkMat);                                        // tensora atrás
}
const _shTooth=new THREE.BoxGeometry(.08,.3,.06);
function shermanHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){
  // trompa de tres piezas: bridas abulonadas que la recorren de abajo hacia arriba
  for(const fx of [-iw2*.16,iw2*.16]){ const f=cyl(root,.445,.445,.05,fx,.62,zf-.25,16,mat); f.rotation.z=Math.PI/2; }
  for(const fx of [-iw2*.3,iw2*.3]){ const k=new THREE.Mesh(_shShackle,darkMat); k.position.set(fx,.32,zf+.12); k.rotation.y=Math.PI/2; root.add(k); }      // ganchos de remolque
  // faros con su protector, sirena y ventilador entre las escotillas
  const gy=deck-gz*.18, gzz=zf-gz*.2;
  for(const sx of [-1,1]){ const hx=sx*(M.W/2-.42); cyl(root,.075,.075,.1,hx,gy,gzz+.05,8,darkMat).rotation.x=Math.PI/2; { const ln=new THREE.Mesh(_shLens,_shHead); ln.position.set(hx,gy,gzz+.105); root.add(ln); }
    const gd=new THREE.Mesh(_shGuard,darkMat); gd.position.set(hx,gy+.02,gzz+.05); gd.rotation.x=-.9; root.add(gd); }
  cyl(root,.07,.06,.14,iw2*.05,gy+.05,gzz+.02,8,darkMat).rotation.x=Math.PI/2;                                           // sirena
  cyl(root,.13,.15,.1,0,deck+.05,zf-gz-.42,10,mat);                                                                      // ventilador
  for(const sx of [-1,1]) for(const dz of [-.12,.12]) box(root,.12,.1,.07,sx*iw2*.22+dz,deck+.12,zf-gz-.3,darkMat);     // periscopios de las escotillas
  // chapas de blindaje extra soldadas (M4A1: dos a la derecha, una a la izquierda, sobre la munición)
  for(const [sx,z] of [[1,.05],[1,.75],[-1,.35]]) rbox(root,.04,.55,.75,sx*(M.W/2+.005-(I.slope||0)*M.W*.12),deck-.38,z,mat,.015);
  // gancho de viaje del cañón plegado sobre el glacis
  for(const sx of [-1,1]){ const a=box(root,.05,.05,.55,sx*.16,deck-gz*.55,zf-gz*.55,darkMat); a.rotation.x=-.85; }
  // popa: filtros de aire, deflector del escape, tapas de combustible, hacha y barreta
  for(const sx of [-1,1]) cyl(root,.13,.13,.42,sx*iw2*.28,deck-.42,zr-.1,10,mat);
  { const d=box(root,iw2*.8,.04,.45,0,.52,zr-.12,mat); d.rotation.x=.75; }
  for(const sx of [-1,1]) cyl(root,.06,.06,.04,sx*iw2*.36,deck+.02,zr+L*.2,8,darkMat);
  box(root,.05,.04,.9,-(M.W/2-.3),deck+.05,zr+L*.3,darkMat); box(root,.16,.03,.12,-(M.W/2-.3),deck+.05,zr+L*.3+.42,_shSteel);
  box(root,.04,.04,1.3,(M.W/2-.35),deck+.04,zr+L*.24,_shSteel);
  if(I.rep) repotHull(root,M,mat,iw2,deck,zr,L);
}
const _shShackle=new THREE.TorusGeometry(.07,.02,6,10), _shGuard=new THREE.TorusGeometry(.12,.018,4,10,Math.PI);
const _shLens=new THREE.CircleGeometry(.06,10), _shHead=new THREE.MeshLambertMaterial({color:0xd8d4c0}), _shSteel=new THREE.MeshLambertMaterial({color:0x6a6a66});
function shermanTurret(tur,G,M,I,mat,gy){
  // mantelete M34A1: plancha ancha con el rotor detrás, abertura de la mira a la izquierda y de la coaxial a la derecha
  if(I.tur==='t23'){ rbox(G.gp,.74,.5,.2,0,.02,.12,mat,.12); rbox(G.gp,.5,.36,.16,0,0,-.04,mat,.05);                 // M62: más angosto y grueso
    box(G.gp,.06,.09,.05,-.26,.09,.23,darkMat); box(G.gp,.05,.05,.05,.2,-.06,.23,darkMat); }
  else { rbox(G.gp,.98,.52,.13,0,.02,.1,mat,.05); rbox(G.gp,.7,.4,.2,0,0,-.04,mat,.04);
    box(G.gp,.07,.1,.05,-.3,.08,.17,darkMat); box(G.gp,.06,.06,.05,.24,-.05,.17,darkMat); }
  // techo: escotilla partida del comandante con su aro, la del cargador, periscopios y ventilador
  const ty=M.th*.98, cx=-M.tw*.2, cz=-M.tl*.16;
  if(!I.cup){ cyl(tur,.36,.38,.06,cx,ty,cz,14,mat); for(const sx of [-1,1]){ const h=new THREE.Mesh(_shHalf,mat); h.position.set(cx+sx*.005,ty+.05,cz); h.rotation.y=sx>0?0:Math.PI; tur.add(h); } }
  if(I.tur==='t23'){ const o=cyl(tur,.24,.24,.05,M.tw*.2,ty+.01,-M.tl*.08,14,mat); o.scale.z=1.4;                       // escotilla oval del cargador
    if(I.cup) for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; const v=box(tur,.08,.07,.05,(I.cupX??-M.tw*.2)+Math.sin(a)*.3,M.th+.27,-M.tl*.22+Math.cos(a)*.3,_shGlass); v.rotation.y=a; } } // bloques de visión de la cúpula
  else rbox(tur,.34,.05,.5,M.tw*.2,ty+.01,-M.tl*.12,mat,.03);                                                           // escotilla del cargador
  for(const [px,pz] of [[cx+.3,cz+.35],[M.tw*.2,-M.tl*.12+.36],[-M.tw*.05,M.tl*.18]]) box(tur,.13,.11,.08,px,ty+.07,pz,darkMat); // periscopios
  cyl(tur,.1,.12,.08,M.tw*.05,ty+.02,-M.tl*.35,8,mat);                                                                   // ventilador
  // puerta de pistola a la izquierda y chapa extra en la mejilla derecha
  { const p=cyl(tur,.11,.11,.04,-M.tw*.47,M.th*.45,-M.tl*.05,10,mat); p.rotation.z=Math.PI/2; }
  { const c=rbox(tur,.05,.5,.6,M.tw*.46,M.th*.42,M.tl*.2,mat,.02); c.rotation.y=-.25; }
  // .50 en el aro: cajón, tubo y caja de munición
  { const ax=M.tw*.22, az=I.tur==='t23'?-M.tl*.42:-M.tl*.2;                                                          // en la T23 la .50 va atrás
    mgMount(tur,ax,ty+.44,az,{post:.38,cal:12.7,...MG_AA,seat:['commander','loader']}); }
  if(I.rep){ repotTurret(tur,M,mat); repotGun(G,M,mat); if(I.rf) rangefinder(tur,M,mat); }
}
// Sherman Repotenciado (Argentina, 1977–78): 2 lanzahumos por lado, canasto atrás de la torre y el tanque de 200 l de diésel
// que se podía colgar detrás (Tank Encyclopedia, "Sherman Repotenciado")
function repotTurret(tur,M,mat){
  const hw=M.tw/2, y=M.th*.62, z0=-M.tl*.5;
  for(const sx of [-1,1]) for(let k=0;k<2;k++){ const c=cyl(tur,.05,.05,.3,sx*(hw+.04),y+k*.12,M.tl*.12,8,darkMat); c.rotation.x=-.5; c.rotation.z=-sx*.35; }   // lanzahumos
  const bw=M.tw*.82, bl=.62, by=M.th*.42, zb=z0-.55;
  for(const sx of [-1,1]) box(tur,.035,.035,bl,sx*bw/2,by+.22,zb,darkMat);                      // canasto: barandas de los costados
  box(tur,bw,.035,.035,0,by+.22,zb-bl/2,darkMat); box(tur,bw,.03,bl,0,by-.04,zb,darkMat);       // baranda de atrás y piso
  for(const sx of [-1,1]) for(const dz of [-bl/2,bl/2]) box(tur,.03,.26,.03,sx*bw/2,by+.09,zb+dz,darkMat);
  const d=cyl(tur,.29,.29,.88,0,by+.27,zb-.02,14,mat); d.rotation.z=Math.PI/2;                    // tanque de 200 l acostado
  for(const dx of [-.3,0,.3]){ const r=cyl(tur,.3,.3,.03,dx,by+.27,zb-.02,14,darkMat); r.rotation.z=Math.PI/2; }
}
// Cañón de 105 mm L44/57 FTR (copia del CN-105-57 del AMX-13 FL-12): tubo más grueso que el del 17 libras (gr .065 en VEH.repot),
// freno de boca doble grande con las ventanas a los costados, collar ancho en la raíz y mantelete agrandado para el 105
// (pedido de Sebastián con referencias de Sketchfab: Firefly y M51 Super Sherman, que también lleva un 105 de origen francés).
function repotGun(G,M,mat){
  const r=M.gr, z=M.gl;
  { const c=cyl(G.barrel,r*1.25,r*1.25,z*.55,0,0,z*.275+.15,12,mat); c.rotation.x=Math.PI/2; }                   // refuerzo de la mitad de atrás del tubo
  { const c=cyl(G.barrel,r*2.4,r*2.4,.32,0,0,.2,12,mat); c.rotation.x=Math.PI/2; }                                // collar en la raíz
  for(const [dz,ln] of [[.04,.22],[-.27,.2]]){ const b=cyl(G.barrel,r*2.2,r*2.2,ln,0,0,z+dz,12,darkMat); b.rotation.x=Math.PI/2;   // 2 cámaras del freno
    for(const sx of [-1,1]) box(G.barrel,.025,r*2.6,ln*.7,sx*r*2.1,0,z+dz,darkMat); }                             // aletas laterales
  { const b=cyl(G.barrel,r*1.6,r*1.6,.12,0,0,z-.12,10,darkMat); b.rotation.x=Math.PI/2; }                         // cuello entre las cámaras
  rbox(G.gp,1.08,.56,.12,0,.02,.19,mat,.05);                                                                       // mantelete agrandado delante del M34A1
}
// Casco del Repotenciado: el motor diésel Poyaud 520 V8 pidió tapa del motor nueva con rejillas y dos silenciadores en la popa. Forma aproximada (fotos de época y el M51, que también pasó a diésel): no hay planos publicados.
// Telémetro estereoscópico (ficción del Sherman paraguayo): tubo atravesado en el techo, adelante, con las ventanas en las puntas
// que asoman por los costados de la torre, soportes y el ocular del apuntador abajo.
function rangefinder(tur,M,mat){
  const y=M.th*.98+.13, z=M.tl*.12, L=M.tw*1.12;
  { const t=cyl(tur,.075,.075,L,0,y,z,12,mat); t.rotation.z=Math.PI/2; }
  for(const sx of [-1,1]){ const e=cyl(tur,.1,.1,.12,sx*L/2,y,z,12,mat); e.rotation.z=Math.PI/2;                        // cabezas
    box(tur,.02,.09,.11,sx*(L/2+.06),y,z,_shGlass);                                                                     // ventanas
    box(tur,.08,.13,.1,sx*L*.28,y-.1,z,darkMat); }                                                                      // soportes
  box(tur,.14,.1,.1,-M.tw*.12,y-.1,z-.08,darkMat);                                                                      // ocular
}
const _rpMuff=new THREE.MeshLambertMaterial({color:0x4a4640});
function repotHull(root,M,mat,iw2,deck,zr,L){
  const z0=zr+L*.16;
  rbox(root,iw2*.78,.06,L*.22,0,deck+.03,z0,mat,.02);                                                              // tapa del motor
  for(let i=0;i<6;i++) box(root,iw2*.66,.025,.035,0,deck+.075,z0-L*.09+i*L*.036,darkMat);                          // rejillas
  for(const sx of [-1,1]){ const m=cyl(root,.11,.11,.55,sx*iw2*.3,1.0,zr-.2,12,_rpMuff); m.rotation.z=Math.PI/2;   // silenciadores
    const e=cyl(root,.035,.035,.18,sx*iw2*.3+sx*.3,1.0,zr-.2,8,darkMat); e.rotation.z=Math.PI/2;                    // caño de salida
    for(const dx of [-.18,.18]) box(root,.03,.12,.04,sx*iw2*.3+dx,1.08,zr-.14,darkMat); }                          // abrazaderas
}
const _shHalf=new THREE.CylinderGeometry(.3,.3,.05,12,1,false,0,Math.PI), _shGreenBox=new THREE.MeshLambertMaterial({color:0x4a5236});

const shCast=I=>I.nose==='sher'&&(I.tur==='cast'||I.tur==='t23');
const _shGlass=new THREE.MeshLambertMaterial({color:0x2a3a44});
// Casco superior fundido de una pieza (M4A1): secciones transversales con los cantos de arriba redondeados, de la popa a la trompa,
// la altura sigue el perfil (techo plano, glacis y popa inclinados) y los costados se cierran un poco hacia arriba (slope).
function castHullGeo(zf,zr,deck,yb,W,gz,rz,slope){
  const z0=zr+.1, z1=zf-gz*.05, NZ=26, NA=7, hw=W/2, pos=[], uv=[], idx=[];
  const topAt=z=>z>zf-gz?deck+(yb+.1-deck)*clamp((z-(zf-gz))/(gz*.95),0,1):z<zr+rz?yb+(deck-yb)*clamp((z-z0)/(zr+rz-z0),0,1):deck;
  const sec=z=>{ const tp=topAt(z), hh=Math.max(.06,tp-yb), r=Math.min(.34,hh*.62), P=[];
    const xs=y=>hw*(1-slope*clamp((y-yb)/Math.max(.01,deck-yb),0,1));
    P.push([-xs(yb),yb]); P.push([-xs(tp-r),tp-r]);
    for(let i=1;i<NA;i++){ const a=Math.PI-i/NA*Math.PI/2, cx=-xs(tp)+r; P.push([cx+Math.cos(a)*r,tp-r+Math.sin(a)*r]); }
    for(let i=0;i<NA;i++){ const a=Math.PI/2-i/NA*Math.PI/2, cx=xs(tp)-r; P.push([cx+Math.cos(a)*r,tp-r+Math.sin(a)*r]); }
    P.push([xs(tp-r),tp-r]); P.push([xs(yb),yb]); return P; };
  let NP=0;
  for(let k=0;k<=NZ;k++){ const z=z0+(z1-z0)*k/NZ, P=sec(z); NP=P.length; let s=0;
    P.forEach((p,i)=>{ if(i) s+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]); pos.push(p[0],p[1],z); uv.push(z*.28,s*.28); }); }
  for(let k=0;k<NZ;k++) for(let i=0;i<NP-1;i++){ const a=k*NP+i, b=a+NP; idx.push(a,b,a+1, a+1,b,b+1); }
  for(const [k,flip] of [[0,1],[NZ,0]]){ const c=pos.length/3, z=z0+(z1-z0)*k/NZ; pos.push(0,yb,z); uv.push(0,0);           // tapas de los extremos
    for(let i=0;i<NP-1;i++){ const a=k*NP+i; flip?idx.push(c,a+1,a):idx.push(c,a,a+1); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx); g.computeVertexNormals(); return g; }

/* ---------- Tiger I más fiel (pedido de Sebastián) ----------
   Schachtellaufwerk: 8 ejes por lado con ruedas de 800 mm intercaladas en capas (los impares afuera y adentro, los pares en el medio),
   ruedas pintadas con banda de goma; rueda motriz adelante, tensora atrás. Frente del casco casi vertical (100 mm), visera del conductor,
   ganchos de remolque grandes, cables a los costados, escapes verticales con protector y filtros Feifel atrás.
   Torre en herradura con el cajón trasero, mantelete con los dos agujeros de la mira binocular TZF 9b y lanzagranadas de humo. */
function tigerWheel(root,x,y,z,r,mat){ const w=wheel(root,x,y,z,r); if(w.children[0]) w.children[0].visible=false; cyl(w,r*.8,r*.8,.3,0,0,0,14,mat); cyl(w,r*.24,r*.24,.33,0,0,0,8,darkMat); return w; }
function tigerGear(root,I,x,s,tw,zf,zr,mat){
  const r=.4, ay=r+.03, n=8, z0=zr+1.15, z1=zf-1.15, o=tw*.31;
  for(let i=0;i<n;i++){ const z=z0+(z1-z0)*i/(n-1); for(const d of (i%2?[0]:[o,-o])) tigerWheel(root,x+s*d,ay,z,r,mat); }
  const sp=wheel(root,x,I.trF*.6,zf-.42,.42), nt=18;
  for(let i=0;i<nt;i++){ const a=i/nt*Math.PI*2, t=new THREE.Mesh(_tgTooth,darkMat); t.position.set(Math.cos(a)*.43,0,Math.sin(a)*.43); t.rotation.y=-a; sp.add(t); }
  cyl(sp,.26,.26,.4,0,0,0,10,mat); cyl(sp,.1,.1,.46,0,0,0,8,darkMat);
  const id=wheel(root,x,I.trR*.62,zr+.45,.32); cyl(id,.25,.25,.32,0,0,0,10,mat);
}
const _tgTooth=new THREE.BoxGeometry(.1,.62,.07);
function tigerHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){
  const hw=M.W/2, tx=hw-I.trW/2;
  rbox(root,.44,.2,.12,-hw*.42,deck-.33,zf-gz*.15+.05,mat,.03); box(root,.3,.025,.03,-hw*.42,deck-.31,zf-gz*.15+.12,darkMat);   // visera del conductor
  cyl(root,.075,.075,.13,-hw*.66,deck+.07,zf-gz-.06,8,darkMat).rotation.x=Math.PI/2;                                              // faro Bosch
  for(const sx of [-1,1]){ const k=new THREE.Mesh(_tgShackle,darkMat); k.position.set(sx*(iw2/2-.08),.6,zf+.02); k.rotation.y=Math.PI/2; root.add(k); } // ganchos de remolque
  for(const sx of [-1,1]){ const f=box(root,I.trW+.06,.03,.6,sx*tx,I.trF+.1,zf-.12,mat); f.rotation.x=-.32; }                     // guardabarros delanteros
  for(const sx of [-1,1]){ const c=cyl(root,.035,.035,3.3,sx*(hw+.03),deck-.24,-.1,6,darkMat); c.rotation.x=Math.PI/2;             // cables de remolque
    for(const ez of [-1.75,1.55]){ const e=new THREE.Mesh(_tgEye,darkMat); e.position.set(sx*(hw+.03),deck-.24,ez); e.rotation.y=Math.PI/2; root.add(e); } }
  for(const sx of [-1,1]){ cyl(root,.07,.08,.95,sx*.42,deck-.02,zr-.09,8,darkMat); rbox(root,.28,.55,.16,sx*.42,deck+.04,zr-.15,mat,.04);  // escapes con protector
    const fe=cyl(root,.19,.19,.58,sx*(hw-.72),deck-.48,zr-.22,12,mat); fe.rotation.z=Math.PI/2;                                   // filtros Feifel
    cyl(root,.05,.05,.55,sx*(hw-.72),deck-.17,zr-.14,6,darkMat);
    box(root,.72,.03,1.15,sx*iw2*.32,deck+.03,zr+L*.18,darkMat); }                                                              // rejillas de los radiadores
  box(root,.2,.32,.18,0,deck-.7,zr-.12,darkMat);                                                                                   // gato
}
const _tgShackle=new THREE.TorusGeometry(.11,.035,6,12), _tgEye=new THREE.TorusGeometry(.06,.02,5,8);
function tigerTurret(tur,G,M,I,mat,gy){
  rbox(G.gp,1.38,.74,.22,0,.02,.13,mat,.09); rbox(G.gp,.9,.5,.2,0,0,-.05,mat,.05);                                                // mantelete
  for(const dx of [-.3,-.42]) cyl(G.gp,.035,.035,.08,dx,.12,.24,8,darkMat).rotation.x=Math.PI/2;                                 // mira binocular TZF 9b
  cyl(G.gp,.045,.045,.08,.32,.02,.24,8,darkMat).rotation.x=Math.PI/2;                                                              // ametralladora coaxial
  rbox(tur,M.tw*.74,.4,.42,0,M.th*.5,-M.tl/2-.2,mat,.05);                                                                          // cajón trasero (Gepäckkasten)
  for(const sx of [-1,1]) for(let k=0;k<3;k++){ const c=cyl(tur,.055,.055,.32,sx*(M.tw/2+.05),M.th*.5+k*.13,M.tl/2-.3,8,darkMat); c.rotation.z=-sx*.7; c.rotation.x=.4; } // lanzahumos NbK 39
  rbox(tur,.5,.06,.5,M.tw*.22,M.th+.03,-M.tl*.05,mat,.03);                                                                         // escotilla del cargador
  for(const [px,pz] of [[M.tw*.22,M.tl*.2],[-M.tw*.05,M.tl*.25]]) box(tur,.12,.1,.08,px,M.th+.06,pz,darkMat);                      // periscopio y ventilador
  { const p=cyl(tur,.1,.1,.04,M.tw*.49,M.th*.5,-M.tl*.22,10,mat); p.rotation.z=Math.PI/2; }                                         // puerta de pistola
}

/* ---- Panther, T-34 y IS-2 más fieles (pedido de Sebastián: "al nivel del Tiger") ----
   Mismo esquema que el Tiger: por tanque, tren de rodaje (gear), detalles del casco (hull) y de la torre (tur), elegidos con m.w2.det. */
// Rueda de rodaje: goma oscura, disco del color del casco, cubo y (opcional) agujeros de alivianamiento; sc achica el ancho (ruedas dobles)
function dWheel(root,x,y,z,r,mat,o={}){ const w=wheel(root,x,y,z,r); if(w.children[0]) w.children[0].visible=false; if(o.sc) w.scale.y=o.sc;
  cyl(w,r*(o.rim||.8),r*(o.rim||.8),.3,0,0,0,16,mat); cyl(w,r*.24,r*.24,.33,0,0,0,8,darkMat);
  if(o.holes) for(let i=0;i<o.holes;i++){ const a=i/o.holes*Math.PI*2; cyl(w,r*.1,r*.1,.32,Math.cos(a)*r*.52,0,Math.sin(a)*r*.52,6,darkMat); }
  return w; }
function sprocketT(root,x,y,z,r,n,mat){ const sp=wheel(root,x,y,z,r);                                       // rueda motriz con dientes
  for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, t=new THREE.Mesh(_tgTooth,darkMat); t.position.set(Math.cos(a)*r,0,Math.sin(a)*r); t.rotation.y=-a; t.scale.set(.8,.6,.8); sp.add(t); }
  cyl(sp,r*.62,r*.62,.38,0,0,0,10,mat); cyl(sp,r*.24,r*.24,.44,0,0,0,8,darkMat); return sp; }
// Baranda (pasamanos) a lo largo de z con sus soportes
function rail(p,x,y,z0,z1,n=3){ box(p,.03,.03,Math.abs(z1-z0),x,y,(z0+z1)/2,darkMat); for(let i=0;i<n;i++) box(p,.03,.09,.03,x,y-.05,z0+(z1-z0)*i/Math.max(1,n-1),darkMat); }
// Punto sobre el glacis: u=0 arriba (borde con el techo), u=1 abajo; h = cuánto sobresale
function glacisPt(I,deck,gz,zf,u,h=0){ const low=(I.lowF??.35)+.3, H=deck-low, a=Math.atan2(H,gz), n=Math.hypot(H,gz);
  return {y:deck-H*u+h*gz/n, z:zf-gz+gz*u+h*H/n, a}; }
const _strapGeo=new THREE.TorusGeometry(.2,.018,4,14);

// ---- Panther Ausf. A ----
function pantherGear(root,I,x,s,tw,zf,zr,mat){
  const r=.43, ay=r+.03, n=8, z0=zr+1.15, z1=zf-1.2, o=tw*.3;
  for(let i=0;i<n;i++){ const z=z0+(z1-z0)*i/(n-1); for(const d of (i%2?[0]:[o,-o])) dWheel(root,x+s*d,ay,z,r,mat,{rim:.82}); }   // ruedas de 860 mm intercaladas
  sprocketT(root,x,I.trF*.62,zf-.42,.4,17,mat);
  const id=wheel(root,x,I.trR*.6,zr+.45,.33); cyl(id,.26,.26,.32,0,0,0,10,mat);
  wheel(root,x,I.trF-.08,zf-1.02,.09); }                                                                   // rodillo de retorno chico detrás de la motriz
function pantherHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){
  const hw=M.W/2, tx=hw-I.trW/2;
  cyl(root,.075,.075,.13,-hw*.5,deck+.07,zf-gz-.04,8,darkMat).rotation.x=Math.PI/2;                         // faro Bosch
  for(const sx of [-1,1]){ box(root,.14,.08,.12,sx*iw2*.28,deck+.05,zf-gz-.22,darkMat); rbox(root,.5,.06,.6,sx*iw2*.28,deck+.03,zf-gz-.62,mat,.03); } // periscopios y escotillas de conductor y radio
  for(const sx of [-1,1]){ const k=new THREE.Mesh(_tgShackle,darkMat); k.position.set(sx*(iw2/2-.1),.62,zf+.02); k.rotation.y=Math.PI/2; root.add(k); } // ganchos
  for(const sx of [-1,1]){ const f=box(root,I.trW+.06,.03,.55,sx*tx,I.trF+.1,zf-.14,mat); f.rotation.x=-.32; }      // guardabarros delanteros
  const seg=(L-1.7)/4;                                                                                          // faldones (Schürzen) colgados del borde del casco
  for(const sx of [-1,1]) for(let k=0;k<4;k++) box(root,.03,.46,seg-.06,sx*(hw+.03),1.08,zr+.75+seg*(k+.5),mat);
  for(const sx of [-1,1]){ const c=cyl(root,.035,.035,L-1.6,sx*(hw+.06),deck-.2,-.15,6,darkMat); c.rotation.x=Math.PI/2; }  // cables de remolque
  rbox(root,.62,.06,.95,0,deck+.03,zr+1.05,mat,.03);                                                            // escotilla del motor
  for(const sx of [-1,1]){ cyl(root,.29,.29,.05,sx*.62,deck+.04,zr+1.05,16,darkMat); cyl(root,.2,.2,.06,sx*.62,deck+.05,zr+1.05,12,mat);   // tapas de los ventiladores
    box(root,.42,.03,.85,sx*(hw-.62),deck+.03,zr+.95,darkMat);                                                  // rejillas de los radiadores
    cyl(root,.085,.095,.95,sx*.42,deck+.15,zr-.06,10,darkMat); cyl(root,.11,.11,.08,sx*.42,deck+.63,zr-.06,10,darkMat);   // escapes verticales
    rbox(root,.58,.44,.34,sx*(hw-.66),deck-.62,zr-.2,mat,.05); }                                                // cajones traseros
  box(root,.2,.32,.18,0,deck-.95,zr-.12,darkMat); }                                                            // gato
function pantherTurret(tur,G,M,I,mat,gy){ const hw=M.tw/2, hl=M.tl/2, th=M.th;
  const m=cyl(G.gp,.37,.37,1.22,0,0,.04,18,mat); m.rotation.z=Math.PI/2;                                        // mantelete redondo (Topfblende)
  const sl=cyl(G.gp,.13,.16,.42,0,0,.52,12,mat); sl.rotation.x=Math.PI/2;                                        // funda del cañón
  for(const dx of [-.22,-.32]) cyl(G.gp,.03,.03,.1,dx,.1,.4,8,darkMat).rotation.x=Math.PI/2;                    // mira binocular
  cyl(G.gp,.04,.04,.1,.3,.02,.4,8,darkMat).rotation.x=Math.PI/2;                                                 // coaxial
  { const h=cyl(tur,.27,.27,.05,0,th*.5,-hl-.02,14,mat); h.rotation.x=Math.PI/2; }                               // escotilla de escape atrás
  for(const sx of [-1,1]){ for(let k=0;k<3;k++){ const b=box(tur,.04,.17,.3,sx*(hw*.9+.04),th*.4,-hl*.35+k*.3-.3,trackMat); b.rotation.z=sx*.25; }   // eslabones de repuesto
    const pp=cyl(tur,.07,.07,.04,sx*(hw*.86+.02),th*.62,hl*.05,8,mat); pp.rotation.z=Math.PI/2; }                 // puertas de pistola
  box(tur,.14,.08,.12,hw*.4,th+.04,hl*.25,darkMat); cyl(tur,.08,.08,.1,hw*.4,th+.05,-hl*.45,8,darkMat); }        // periscopio del cargador y arma de defensa cercana

// ---- T-34 (76 y 85) ----
function t34Gear(root,I,x,s,tw,zf,zr,mat){
  const r=I.wR, n=I.nW, ay=r+.03, z0=zr+1.0, z1=zf-1.0;
  for(let i=0;i<n;i++) dWheel(root,x,ay,z0+(z1-z0)*i/(n-1),r,mat,{holes:8,rim:.78});                          // ruedas Christie de 830 mm con goma
  const sp=wheel(root,x,I.trR*.6,zr+.38,.36); cyl(sp,.3,.3,.3,0,0,0,10,mat);                                    // motriz atrás, de rodillos
  for(let k=0;k<6;k++){ const a=k/6*Math.PI*2; cyl(sp,.05,.05,.36,Math.cos(a)*.27,0,Math.sin(a)*.27,6,darkMat); }
  const id=wheel(root,x,I.trF*.6,zf-.4,.34); cyl(id,.27,.27,.3,0,0,0,10,mat); }
function t34Hull(root,M,I,mat,iw2,deck,gz,zf,zr,L){
  const hw=M.W/2, rz=I.rearS??.25;
  { const p=glacisPt(I,deck,gz,zf,.4,.04), d=rbox(root,.62,.08,.52,-iw2*.2,p.y,p.z,mat,.03); d.rotation.x=p.a;   // escotilla del conductor con sus periscopios
    for(const sx of [-1,1]) box(d,.13,.07,.1,sx*.15,.07,-.14,darkMat); }
  { const p=glacisPt(I,deck,gz,zf,.12,.08); cyl(root,.08,.08,.14,-iw2*.4,p.y,p.z,8,darkMat).rotation.x=Math.PI/2; }   // faro
  for(const sx of [-1,1]){ const p=glacisPt(I,deck,gz,zf,.96,.05), k=new THREE.Mesh(_tgShackle,darkMat); k.position.set(sx*iw2*.36,p.y,p.z); k.rotation.y=Math.PI/2; root.add(k); } // ganchos de remolque
  for(const sx of [-1,1]){ rail(root,sx*(hw-.08),deck-.08,zr+.9,zf-gz-.3,4);                                      // barandas para la infantería
    for(const z of [zr+.7,zr+1.55]){ const c=cyl(root,.19,.19,.72,sx*(hw-.04),deck-.3,z,12,mat); c.rotation.x=Math.PI/2;   // tanques de combustible con sus cinchas
      for(const dz of [-.22,.22]){ const st=new THREE.Mesh(_strapGeo,darkMat); st.position.set(sx*(hw-.04),deck-.3,z+dz); root.add(st); } } }
  rbox(root,.42,.26,.7,-(hw-I.trW/2),I.trF+.18,zf-1.4,mat,.04);                                                  // cajón de herramientas
  box(root,.95,.03,.85,0,deck+.02,zr+rz+.55,darkMat); for(let k=0;k<5;k++) box(root,.95,.04,.04,0,deck+.04,zr+rz+.2+k*.17,mat);   // rejilla del motor con persianas
  rbox(root,.75,.06,.55,0,deck+.03,zr+rz+1.4,mat,.03);                                                           // escotilla del motor
  { const c=cyl(root,.33,.33,.05,0,deck-rz*.45,zr+rz*.48,16,mat); c.rotation.x=Math.atan2(-.9,1); }               // tapa redonda de la transmisión
  for(const sx of [-1,1]){ const e=cyl(root,.075,.075,.32,sx*.62,deck-rz*.9-.12,zr-.08,8,darkMat); e.rotation.x=Math.PI/2-.55; } }   // escapes
function t34Turret(tur,G,M,I,mat,gy){ const hw=M.tw/2, hl=M.tl/2, th=M.th;
  for(const sx of [-1,1]){ rail(tur,sx*(hw*.92+.04),th*.55,-hl*.6,hl*.05,3); const pp=cyl(tur,.06,.06,.04,sx*(hw*.9+.02),th*.4,-hl*.35,8,mat); pp.rotation.z=Math.PI/2; } // barandas y puertas de pistola
  if(I.tur==='hex'){                                                                                             // T-34/76: mantelete fundido del F-34
    rbox(G.gp,.66,.44,.26,0,0,.1,mat,.07); const sl=cyl(G.gp,.12,.14,.55,0,0,.48,12,mat); sl.rotation.x=Math.PI/2;
    for(const sx of [-1,1]){ cyl(tur,.27,.27,.06,sx*hw*.42,th+.02,-hl*.2,14,mat); box(tur,.12,.07,.1,sx*hw*.42,th+.07,hl*.15,darkMat); }   // escotillas "Mickey Mouse" y periscopios
    cyl(tur,.12,.14,.1,0,th+.05,-hl*.62,10,mat); }                                                                // ventilador
  else {                                                                                                         // T-34-85: torre fundida grande
    const m=cyl(G.gp,.3,.3,.98,0,0,.02,16,mat); m.rotation.z=Math.PI/2;
    const sl=cyl(G.gp,.14,.17,.6,0,0,.5,12,mat); sl.rotation.x=Math.PI/2; cyl(G.gp,.03,.03,.1,-.3,.1,.3,8,darkMat).rotation.x=Math.PI/2;
    cyl(tur,.26,.26,.06,hw*.38,th+.01,-hl*.25,14,mat); box(tur,.12,.07,.1,hw*.38,th+.06,hl*.1,darkMat); box(tur,.12,.07,.1,-hw*.15,th+.06,hl*.32,darkMat);
    for(const sx of [-1,1]){ cyl(tur,.13,.15,.12,sx*hw*.22,th-.02,-hl*.7,10,mat); cyl(tur,.1,.13,.05,sx*hw*.22,th+.06,-hl*.7,10,mat); } } }   // ventiladores atrás

// ---- IS-2 mod. 1944 ----
const _is2Bag=new THREE.MeshLambertMaterial({color:0x6e6446});
function is2Gear(root,I,x,s,tw,zf,zr,mat){
  const r=I.wR, n=I.nW, ay=r+.03, z0=zr+1.05, z1=zf-1.1;
  for(let i=0;i<n;i++){ const z=z0+(z1-z0)*i/(n-1); for(const d of [-.13,.13]) dWheel(root,x+d,ay,z,r,mat,{sc:.42,rim:.78}); }   // ruedas dobles de 550 mm
  for(let k=0;k<3;k++) wheel(root,x,I.trF-.08,z0+(z1-z0)*(k+.5)/3,.1);                                        // rodillos de retorno
  sprocketT(root,x,I.trR*.6,zr+.42,.38,14,mat);
  const id=wheel(root,x,I.trF*.6,zf-.42,.34); cyl(id,.27,.27,.3,0,0,0,10,mat); }
function is2Hull(root,M,I,mat,iw2,deck,gz,zf,zr,L){
  const hw=M.W/2, ft=hw-I.trW/2, fy=Math.max(I.trF,I.trR)+.06;
  { const p=glacisPt(I,deck,gz,zf,.15,.06); box(root,.14,.08,.12,-iw2*.2,p.y,p.z,darkMat); }                      // periscopio del conductor (glacis recto de 1944)
  for(const sx of [-1,1]){ const p=glacisPt(I,deck,gz,zf,.1,.08); cyl(root,.075,.075,.13,sx*iw2*.42,p.y,p.z,8,darkMat).rotation.x=Math.PI/2;   // faros
    const q=glacisPt(I,deck,gz,zf,.95,.05), k=new THREE.Mesh(_tgShackle,darkMat); k.position.set(sx*iw2*.34,q.y,q.z); k.rotation.y=Math.PI/2; root.add(k); }
  for(let k=0;k<3;k++){ const p=glacisPt(I,deck,gz,zf,.62+k*.12,.04), b=box(root,iw2*.55,.05,.14,0,p.y,p.z,trackMat); b.rotation.x=p.a; }   // eslabones de repuesto
  for(const sx of [-1,1]){
    const ex=sx*(hw-.24);                                                                                           // sobre el borde de la cubierta (el casco alto tapa los guardabarros)
    rbox(root,.4,.28,.7,ex,deck+.14,zf-gz-.55,mat,.04); rbox(root,.36,.24,.55,ex,deck+.12,.15,mat,.04);             // cajones
    for(const zc of [zr+.75,zr+1.8]){ const c=cyl(root,.19,.19,.95,ex,deck+.19,zc,12,mat); c.rotation.x=Math.PI/2;   // tanques de combustible externos (dos por lado, largos)
      for(const dz of [-.3,.3]){ const st=new THREE.Mesh(_strapGeo,darkMat); st.position.set(ex,deck+.19,zc+dz); root.add(st); } }
    const cb=cyl(root,.035,.035,L-2.2,sx*(iw2/2+.02),deck-.12,.1,6,darkMat); cb.rotation.x=Math.PI/2;              // cable de remolque
    const e=cyl(root,.08,.08,.36,sx*iw2*.36,deck-.12,zr-.02,8,darkMat); e.rotation.x=Math.PI/2-.4;                  // escapes
    louvres(root,.55,1.0,9,sx*iw2*.2,deck+.02,zr+1.15,mat); }                                                    // rejillas grandes del motor
  rbox(root,.3,.06,.9,0,deck+.03,zr+1.15,mat,.03);
  { const lg=cyl(root,.14,.14,iw2*.95,0,deck+.02,zr+.28,10,_wdMat); lg.rotation.z=Math.PI/2; for(const sx of [-1,1]) box(root,.05,.3,.05,sx*iw2*.3,deck-.05,zr+.18,darkMat); } }   // tronco para desencajarse atrás                                                               // escotilla del motor
function is2Turret(tur,G,M,I,mat,gy){ const hw=M.tw/2, hl=M.tl/2, th=M.th;
  rbox(G.gp,1.05,.66,.34,0,0,.1,mat,.1); const sl=cyl(G.gp,.17,.21,.72,0,0,.58,12,mat); sl.rotation.x=Math.PI/2; // mantelete ancho y funda del D-25T
  cyl(G.gp,.035,.035,.1,-.32,.12,.28,8,darkMat).rotation.x=Math.PI/2; cyl(G.gp,.04,.04,.1,.32,.0,.28,8,darkMat).rotation.x=Math.PI/2;   // mira y coaxial
  const ax=hw*.38, az=-hl*.25; cyl(tur,.33,.33,.06,ax,th+.01,az,16,darkMat);   // aro de la DShK
  mgMount(tur,ax,th+.44,az,{post:.36,cal:12.7,...MG_AA,seat:['loader','commander']});                                       // DShK en el aro del cargador
  mgMount(tur,0,th*.45,-hl+.02,{face:Math.PI,ball:.12,mat,yaw:[-.35,.35],pitch:[-.15,.2],seat:['commander','gunner']});     // ametralladora trasera
  const L=tur.userData.loft;
  for(const sx of [-1,1]){ rail(tur,sx*(loftX(L,th*.55,-hl*.2)+.06),th*.55,-hl*.5,hl*.1,3); const pp=cyl(tur,.06,.06,.04,sx*(loftX(L,th*.38,-hl*.3)+.01),th*.38,-hl*.3,8,mat); pp.rotation.z=Math.PI/2; }
  box(tur,.12,.07,.1,-hw*.1,th+.06,hl*.3,darkMat);
  for(const sx of [-1,1]) for(const [z,y] of [[-hl*.62,.42],[-hl*.86,.36]]){ const x=loftX(L,th*y,z+.12), b=rbox(tur,.24,.34,.36,sx*(x+.1),th*y,z,_is2Bag,.08); b.rotation.z=sx*.12; }   // mochilas y lonas colgadas atrás
  if(L) for(const o of tur.children) if(!o.userData.loftOk&&o.position.y>th*.85&&!(o.geometry&&o.geometry.userData.S)) o.position.y+=loftY(L,o.position.x,o.position.z)-th; }   // lo del techo (cúpula, aro, periscopios, DShK) apoyado en la curva de la torre
const DET={panther:{gear:pantherGear,hull:pantherHull,tur:pantherTurret},t34:{gear:t34Gear,hull:t34Hull,tur:t34Turret},is2:{gear:is2Gear,hull:is2Hull,tur:is2Turret}};

// ---- Detalles generales para los tanques que todavía no tienen su versión fiel (como el Tiger, el Sherman, el Panther, el T-34 y el IS-2) ----
// Ganchos de remolque, faros, cable a un costado, gato o cajón de herramientas, eslabones de repuesto, periscopios del conductor;
// en la torre: periscopios, puertas de pistola y argollas para izarla. Pocos triángulos.
function genHull(t,root,M,I,mat,iw2,deck,gz,zf,zr,L){ const hw=M.W/2, k=t.key||'', hsh=[...k].reduce((a,c)=>a+c.charCodeAt(0),0);
  for(const sx of [-1,1]){ const p=glacisPt(I,deck,gz,zf,.96,.06), sh=new THREE.Mesh(_tgShackle,darkMat); sh.scale.setScalar(.75); sh.position.set(sx*iw2*.36,p.y,p.z); sh.rotation.y=Math.PI/2; root.add(sh); }   // ganchos
  { const p=glacisPt(I,deck,gz,zf,.06,.07); for(const sx of (hsh%3?[-1,1]:[-1])){ const h=cyl(root,.07,.07,.12,sx*iw2*.4,p.y,p.z,8,darkMat); h.rotation.x=Math.PI/2; } }   // faros
  { const p=glacisPt(I,deck,gz,zf,.08,.05); for(const sx of [-1,1]) box(root,.13,.07,.1,sx*iw2*.22,p.y+.03,p.z-.12,darkMat); }   // periscopios de conductor y radio
  { const c=cyl(root,.03,.03,L*.62,hw-.04,deck-.18,-L*.05,6,darkMat); c.rotation.x=Math.PI/2; }                                    // cable de remolque
  rbox(root,.3,.24,.75,-(hw-I.trW/2),Math.max(I.trF,I.trR)+.2,zr+L*.32,mat,.04);                                                   // cajón de herramientas sobre el guardabarros
  if(hsh%2&&!I.spare) for(let i=0;i<3;i++){ const p=glacisPt(I,deck,gz,zf,.6+i*.13,.04), b=box(root,iw2*.5,.05,.15,0,p.y,p.z,trackMat); b.rotation.x=p.a; }   // eslabones de repuesto
}
function genTurret(tur,M,I,mat){ const hw=M.tw/2, hl=M.tl/2, th=M.th;
  for(const sx of [-1,1]){ const pp=cyl(tur,.06,.06,.04,sx*(hw*.94+.01),th*.45,-hl*.25,8,mat); pp.rotation.z=Math.PI/2;                // puertas de pistola
    const r=new THREE.Mesh(_tgEye,darkMat); r.position.set(sx*hw*.5,th+.03,hl*.35); r.rotation.y=Math.PI/2; tur.add(r); }              // argollas para izar
  box(tur,.12,.07,.1,hw*.32,th+.05,hl*.3,darkMat); box(tur,.12,.07,.1,-hw*.15,th+.05,hl*.42,darkMat); }                              // periscopios

// ---- Nahuel DL-43 (pedido de Sebastián; datos de Tank Encyclopedia: "Tanque Mediano Nahuel", con sus fotos) ----
// 6,23 × 2,63 × 2,95 m, 35 t. Casco soldado de formas rectas como el del Sherman temprano, glacis plano de 80 mm a 55°, placa de abajo del frente
// remachada (como la popa); suspensión VVSS de 3 bogies con 2 ruedas, motriz de 12 dientes adelante, 5 rodillos de retorno (3 sobre los bogies)
// y tensora atrás. Dos escotillas grandes del conductor y su ayudante que se abren para arriba (con un periscopio cada una), dos faros sin
// protector, otro sobre la torre; rejilla del radiador al costado y pico, hacha y pala atrás. Torre fundida redondeada, frente de 80 mm a 30°,
// escotilla partida del comandante sin periscopios; el Krupp 1909 L/30 con los cilindros de retroceso arriba y abajo tapados por el mantelete.
function nahuelGear(root,I,x,s,tw,zf,zr,mat){ shermanGear(root,I,x,s,tw,zf,zr,mat);
  for(const z of [zr+1.1,zf-1.35]) dWheel(root,x,I.trF-.06,z,.09,mat,{rim:.7});                                     // los dos rodillos de retorno sueltos
  const sx=x+s*(tw/2+.06), y0=.48, y1=Math.min(I.trF,I.trR)-.12;                                                          // soportes altos de los bogies, como en el modelo
  for(const z of [-1.52,0,1.42]){ rbox(root,.1,y1-y0,.36,sx,(y0+y1)/2,z,darkMat,.03); box(root,.14,.06,.62,sx,y1,z,darkMat); for(const dz of [-.22,.22]){ const b=box(root,.06,.36,.06,sx,y0+.12,z+dz,darkMat); b.rotation.x=dz>0?-.5:.5; } } }
function nahuelHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){
  const hw=M.W/2, ft=hw-I.trW/2, low=(I.lowF??.35)+.3;
  { const p=glacisPt(I,deck,gz,zf,.995,0); for(let i=0;i<12;i++){ const r=cyl(root,.03,.03,.04,-iw2*.45+i*iw2*.082,low-.12,zf+.01,6,darkMat); r.rotation.x=Math.PI/2; }   // remaches de la placa de abajo
    box(root,iw2*.96,.04,.05,0,low-.02,zf+.005,darkMat); }
  for(const sx of [-1,1]){                                                                                              // escotillas del conductor y del ayudante, con periscopio
    const p=glacisPt(I,deck,gz,zf,.13,.05), h=rbox(root,.62,.1,.55,sx*iw2*.25,p.y,p.z,mat,.03); h.rotation.x=p.a;
    box(h,.13,.07,.1,0,.08,.08,darkMat); for(const dx of [-.22,.22]) cyl(h,.03,.03,.1,dx,.04,-.27,6,darkMat).rotation.z=Math.PI/2;   // periscopio y bisagras
    const q=glacisPt(I,deck,gz,zf,.12,.16), hb=rbox(root,.32,.3,.3,sx*(iw2/2-.1),q.y,q.z,mat,.05);                                    // faros grandes en su carcasa cuadrada
    box(hb,.24,.22,.03,0,0,.155,darkMat); const ln=new THREE.Mesh(_shLens,_shHead); ln.scale.setScalar(.9); ln.position.set(0,0,.17); hb.add(ln); }
  // manijas: fila sobre el borde de arriba del frente y a lo largo de los costados inclinados
  { const p=glacisPt(I,deck,gz,zf,.04,.03); for(const x of [-.55,-.38,.38,.55]){ const hd=box(root,.14,.05,.04,x*iw2,p.y+.02,p.z,darkMat); hd.rotation.x=p.a; } }
  const SX=y=>sideX(M,I,y), SA=y=>sideA(M,I,y);                                                                            // la chapa del costado está inclinada: todo lo de los costados va pegado a ella
  for(const sx of [-1,1]) for(let k=0;k<4;k++){ const y=deck-.18, hd=box(root,.04,.05,.16,sx*(SX(y)+.02),y,zf-gz-.6-k*.75,darkMat); hd.rotation.z=sx*SA(y); }
  { const p=glacisPt(I,deck,gz,zf,.55,.05); for(const dx of [.12,.24]) mgMount(root,iw2*.3+dx,p.y,p.z,{yaw:[0,0],pitch:[-.08,.1],len:.3,box:false,seat:['mg1','codriver','driver']}); }  // dos Madsen fijas del ayudante (tiran derecho)
  for(const sx of [-1,1]){ const q=glacisPt(I,deck,gz,zf,.98,.04), k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.75); k.position.set(sx*iw2*.38,q.y-.08,q.z+.04); k.rotation.y=Math.PI/2; root.add(k);
    const r=new THREE.Mesh(_tgShackle,darkMat); r.scale.setScalar(.75); r.position.set(sx*iw2*.38,.62,zr-.03); r.rotation.y=Math.PI/2; root.add(r); }   // 4 ganchos de remolque
  for(const sx of [-1,1]){                                                                                                // rejilla del radiador al costado (bajo la torre)
    { const y=deck-.32, b=box(root,.03,.42,1.25,sx*(SX(y)+.005),y,-.15,darkMat); b.rotation.z=sx*SA(y); }
    for(let i=0;i<6;i++){ const y=deck-.5+i*.07, b=box(root,.05,.04,1.2,sx*(SX(y)+.02),y,-.15,mat); b.rotation.z=sx*SA(y); } }
  for(const sx of [-1,1]){ const h=rbox(root,iw2*.4,.05,1.0,sx*iw2*.23,deck+.03,zr+1.0,mat,.02);                        // dos tapas grandes del motor atrás, con sus manijas en cruz
    box(h,iw2*.3,.04,.05,0,.04,0,darkMat); box(h,.05,.04,.8,0,.04,0,darkMat); }
  { const sx=-1, y=deck-.3, X=yy=>sx*(SX(yy)+.035), T=(o,yy)=>{ o.rotation.z=sx*SA(yy); return o; };                   // pico, hacha y pala atrás a la izquierda, sobre la chapa inclinada
    T(box(root,.05,.05,1.05,X(y+.12),y+.12,zr+.85,_wdMat),y+.12); T(box(root,.04,.38,.06,X(y+.12)+sx*.01,y+.12,zr+.35,darkMat),y+.12);   // pico
    T(box(root,.05,.05,.85,X(y-.08),y-.08,zr+.8,_wdMat),y-.08); T(box(root,.04,.16,.12,X(y-.08)+sx*.01,y-.08,zr+.4,darkMat),y-.08);    // hacha
    T(box(root,.05,.05,.8,X(y+.02),y+.02,zr+.8,_wdMat),y+.02); T(box(root,.04,.22,.2,X(y+.02)+sx*.01,y+.02,zr+1.28,darkMat),y+.02); } // pala (atrás de la escarapela)
  for(const sx of [-1,1]) rivetsRow(root,sx*(SX(deck-.15)+.005),deck-.15,zr+.1,zr+1.0,6);                                           // popa remachada
  for(let i=0;i<10;i++){ const r=cyl(root,.025,.025,.03,-iw2*.42+i*iw2*.093,deck-.3,zr-.005,5,darkMat); r.rotation.x=Math.PI/2; }
  box(root,iw2*.65,.03,.85,0,deck+.02,zr+.75,darkMat); for(let i=0;i<5;i++) box(root,iw2*.65,.04,.04,0,deck+.04,zr+.42+i*.16,mat);   // rejilla del motor
  rbox(root,.7,.06,.6,0,deck+.03,zr+1.55,mat,.03);
  for(const sx of [-1,1]){ const e=cyl(root,.08,.08,.5,sx*iw2*.3,deck-.42,zr+.12,8,_shHead); e.rotation.z=Math.PI/2; e.scale.y=.5; }    // dos escapes envueltos en soga de amianto
  { const c=cyl(root,.025,.025,.5,iw2*.1,deck-.6,zr-.04,6,darkMat); c.rotation.z=Math.PI/2; }                              // manija de arranque
  for(const sx of [-1,1]){ const f=box(root,I.trW+.06,.03,.55,sx*ft,I.trF+.1,zf-.14,mat); f.rotation.x=-.3; }
}
function nahuelTurret(tur,G,M,I,mat,gy){ const hw=M.tw/2, hl=M.tl/2, th=M.th;
  { const m=cyl(G.gp,.28,.28,.9,0,0,.1,14,mat); m.rotation.z=Math.PI/2; m.scale.set(1,1,.7); }                        // mantelete fundido que tapa los cilindros
  rbox(G.gp,.5,.82,.42,0,0,.14,mat,.12);
  { const sl=cyl(G.gp,.1,.13,.32,0,0,.46,12,mat); sl.rotation.x=Math.PI/2; }
  cyl(G.gp,.045,.045,.12,.24,-.05,.36,8,darkMat).rotation.x=Math.PI/2;                                                   // Madsen de 11,35 mm coaxial
  cyl(G.gp,.035,.035,.08,-.24,.18,.32,8,darkMat).rotation.x=Math.PI/2;                                                    // mira periscópica Zeiss
  const cx=-hw*.35, cz=-hl*.2;                                                                                            // escotilla partida del comandante
  cyl(tur,.33,.33,.06,cx,th+.0,cz,16,mat); for(const sx of [-1,1]){ const h=new THREE.Mesh(_shHalf,mat); h.position.set(cx,th+.05,cz); h.rotation.y=sx>0?0:Math.PI; tur.add(h); }
  { const x=hw*.38, z=-hl*.05; cyl(tur,.04,.04,.12,x,th+.05,z,6,darkMat); const l=cyl(tur,.1,.1,.12,x,th+.16,z+.03,10,darkMat); l.rotation.x=Math.PI/2;   // faro sobre el cargador
    const ln=new THREE.Mesh(_shLens,_shHead); ln.position.set(x,th+.16,z+.1); tur.add(ln); }
  for(const sx of [-1,1]){ const pp=cyl(tur,.055,.055,.04,sx*(hw*.95),th*.45,-hl*.3,8,mat); pp.rotation.z=Math.PI/2; }
  { const a=cyl(tur,.012,.012,1.7,hw*.6,th+.85,-hl*.6,4,darkMat); }
}
DET.nahuel={gear:nahuelGear,hull:nahuelHull,tur:nahuelTurret};

// ---- Británicos más fieles (m.w2.det='uk', I.uk = 'matilda'|'crusader'|'cromwell'|'churchill'|'valentine'|'comet') ----
// Todos con la motriz atrás. Christie (Crusader, Cromwell, Comet): cinco ruedas grandes de disco con agujeros; Matilda: diez ruedas chicas
// en bogies tapadas por los faldones con sus bocas para el barro; Churchill: once ruedas chicas debajo de las cajas laterales que envuelven la
// oruga, con las puertas redondas de escape; Valentine: dos bogies de tres ruedas (una grande y dos chicas).
function ukGear(root,I,x,s,tw,zf,zr,mat){ const u=I.uk;
  if(u==='churchill'){ const H=I.trH, so=x+s*(tw/2-.02);
    // 11 bogies con 2 ruedas chicas cada uno, abajo del cajón lateral (pannier) que queda adentro del lazo de la oruga
    for(let i=0;i<11;i++){ const z=zr+.85+i*(zf-zr-1.7)/10; for(const d of [-.13,.13]) dWheel(root,x,.17,z+d,.14,mat,{rim:.7}); }
    profMesh(root,[[zf-.42,H-.1],[zr+.42,H-.1],[zr+.16,H*.72],[zr+.5,.44],[zf-.5,.44],[zf-.16,H*.72]],tw-.07,x,mat);   // cajón lateral
    const d=cyl(root,.3,.3,.05,so,H*.58,-.35,18,mat); d.rotation.z=Math.PI/2; cyl(root,.24,.24,.06,so+s*.01,H*.58,-.35,18,mat).rotation.z=Math.PI/2;   // puerta de escape redonda
    for(let k=0;k<6;k++) box(root,.05,.13,.34,so,.56,zr+1.1+k*(zf-zr-2.2)/5,darkMat);                             // bocas para el barro
    box(root,.04,.05,zf-zr-1.2,so,H-.2,0,darkMat); box(root,.04,.05,zf-zr-1.5,so,.5,0,darkMat);                      // bordes del cajón
    sprocketT(root,x,H*.72,zr+.3,.34,14,mat); dWheel(root,x,H*.72,zf-.3,.32,mat,{rim:.75}); return; }
  if(u==='matilda'){ for(let b=0;b<5;b++) for(const d of [-.24,.24]) dWheel(root,x,.2,zr+1.05+b*(zf-zr-2.05)/4+d,.17,mat,{rim:.7});
    sprocketT(root,x,I.trR*.62,zr+.38,.32,13,mat); dWheel(root,x,I.trF*.62,zf-.36,.28,mat,{rim:.75}); return; }
  if(u==='valentine'){ for(const bc of [zr+1.45,zf-1.45]){ dWheel(root,x,.33,bc,.3,mat,{rim:.78,holes:6}); for(const d of [-.62,.62]) dWheel(root,x,.22,bc+d,.19,mat,{rim:.72}); }
    for(let k=0;k<3;k++) dWheel(root,x,I.trF-.08,zr+1.0+k*(zf-zr-2)/2,.09,mat,{rim:.7});
    sprocketT(root,x,I.trR*.62,zr+.38,.3,13,mat); dWheel(root,x,I.trF*.62,zf-.36,.28,mat,{rim:.75}); return; }
  const r=I.wR, n=I.nW, z0=zr+.95, z1=zf-.95;                                                                    // Christie
  for(let i=0;i<n;i++) dWheel(root,x,r+.03,z0+(z1-z0)*i/(n-1),r,mat,{rim:.8,holes:u==='crusader'?8:6});
  for(let k=0;k<(I.ret||0);k++) dWheel(root,x,I.trF-.08,z0+(z1-z0)*(k+.5)/I.ret,.1,mat,{rim:.7});
  sprocketT(root,x,I.trR*.62,zr+.36,.33,15,mat); dWheel(root,x,I.trF*.62,zf-.34,.3,mat,{rim:.78}); }
function ukHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){ const u=I.uk, hw=M.W/2, ft=hw-I.trW/2, fy=Math.max(I.trF,I.trR)+.06;
  for(const sx of [-1,1]){ const q=glacisPt(I,deck,gz,zf,.97,.05), k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.75); k.position.set(sx*iw2*.36,q.y,q.z); k.rotation.y=Math.PI/2; root.add(k);
    const p=glacisPt(I,deck,gz,zf,.1,.1); cyl(root,.07,.07,.12,sx*iw2*.42,p.y,p.z,8,darkMat).rotation.x=Math.PI/2; }                       // ganchos y faros
  { const p=glacisPt(I,deck,gz,zf,.3,.06), v=rbox(root,.5,.12,.16,-iw2*.22,p.y,p.z,mat,.03); v.rotation.x=p.a; box(v,.3,.025,.03,0,.02,.09,darkMat); } // visor del conductor
  { const c=cyl(root,.03,.03,L*.55,hw+.02,deck-.22,0,6,darkMat); c.rotation.x=Math.PI/2; }                                                // cable
  if(u==='matilda'){ for(const sx of [-1,1]){ for(let k=0;k<6;k++) box(root,.05,.16,.32,sx*(hw-.01),.62,zr+.9+k*(L-1.8)/5,darkMat);           // bocas para el barro en los faldones
      rivetsRow(root,sx*(hw-.005),1.05,zr+.4,zf-.4,12); }
    rbox(root,.42,.5,.5,-iw2*.32,deck-.05,zr-.15,mat,.06); box(root,.06,.36,.3,-iw2*.32,deck-.05,zr-.42,darkMat);                          // escape blindado atrás a la izquierda
    rbox(root,iw2*.5,.32,.3,iw2*.18,deck-.25,zr-.18,mat,.04); }                                                                          // cajón trasero
  else if(u==='churchill'){ const tx=hw-I.trW/2, ty=I.trH+.08;
    // trompa vertical entre los cuernos de la oruga: visor del conductor a la derecha, Besa en bola a la izquierda
    { const v=rbox(root,.5,.2,.1,-iw2*.25,deck-.32,zf+.04,mat,.03); box(v,.32,.03,.03,0,0,.06,darkMat); }
    for(const sx of [-1,1]){ const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.8); k.position.set(sx*iw2*.32,.75,zf+.06); k.rotation.y=Math.PI/2; root.add(k);
      cyl(root,.08,.08,.12,sx*iw2*.42,deck-.12,zf+.02,8,darkMat).rotation.x=Math.PI/2; }                                    // ganchos y faros
    for(const sx of [-1,1]){ for(let k=0;k<5;k++) box(root,.05,.04,.75,sx*(tx+.12),ty+.04+k*.06,zr+1.2,darkMat);          // tomas de aire con persianas sobre los cajones, atrás
      rbox(root,I.trW*.8,.3,.8,sx*tx,ty+.15,zf-1.7,mat,.04); rbox(root,I.trW*.7,.24,.5,sx*tx,ty+.12,.2,mat,.03); }          // cajones de estiba sobre los guardabarros
    box(root,iw2*.6,.03,1.1,0,deck+.02,zr+.95,darkMat); for(let i=0;i<6;i++) box(root,iw2*.6,.04,.04,0,deck+.04,zr+.5+i*.18,mat);   // rejilla del motor
    for(const sx of [-1,1]){ const e=cyl(root,.09,.09,.45,sx*iw2*.3,deck-.35,zr-.05,8,darkMat); e.rotation.x=Math.PI/2; }        // escapes atrás
    rbox(root,iw2*.8,.35,.08,0,deck-.5,zr-.02,mat,.02); }                                                                         // tapa trasera
  else { for(const sx of [-1,1]){ rbox(root,I.trW*.85,.28,.75,sx*ft,fy+.14,zf-1.5,mat,.04); rbox(root,I.trW*.85,.28,.6,sx*ft,fy+.14,zr+1.2,mat,.04); }   // cajones sobre los guardabarros
    if(u==='crusader'||u==='crusaderaa') for(const sx of [-1,1]) box(root,.03,.3,L-1.3,sx*(hw+.04),fy-.08,0,mat);                                              // chapas contra la arena
    if(u==='valentine') for(const sx of [-1,1]){ rivetsRow(root,sx*(hw-.005),deck-.15,zr+.3,zf-gz-.1,11); rivetsRow(root,sx*(hw-.005),deck-.5,zr+.3,zf-gz-.3,10); }
    if(u==='crusader'){ const c=cyl(root,.28,.28,iw2*.7,0,deck-.35,zr-.32,12,mat); c.rotation.z=Math.PI/2; }                                  // tanque de combustible externo
    box(root,iw2*.65,.03,.9,0,deck+.02,zr+.8,darkMat); for(let i=0;i<5;i++) box(root,iw2*.65,.04,.04,0,deck+.04,zr+.45+i*.18,mat);          // rejilla del motor
    for(const sx of [-1,1]){ const e=cyl(root,.08,.09,.3,sx*iw2*.32,deck-.32,zr-.08,8,darkMat); e.rotation.x=Math.PI/2+.4; }                // escapes
    if(u==='cromwell'||u==='comet') box(root,iw2*.9,.5,.05,0,deck-.35,zr-.22,mat); }                                                        // deflector del escape (Cromwell, Comet)
  for(const sx of [-1,1]) rbox(root,.32,.06,.42,sx*iw2*.24,deck+.04,zf-gz-.45,mat,.02); }                                                    // escotillas
function ukTurret(tur,G,M,I,mat,gy){ const u=I.uk, hw=M.tw/2, hl=M.tl/2, th=M.th;
  for(const sx of [-1,1]){ const pp=cyl(tur,.055,.055,.04,sx*(hw*.94+.01),th*.45,-hl*.2,8,mat); pp.rotation.z=Math.PI/2; }                  // puertas de pistola
  // manteletes: externo con funda (Crusader III, Cromwell, Comet), interno chico (Matilda, Valentine), fundido redondo (Churchill)
  if(I.aaN){}                                                                                                                              // antiaéreo: sin mantelete
  else if(u==='crusader'){ rbox(G.gp,.62,.5,.32,0,0,.1,mat,.05); const sl=cyl(G.gp,.1,.12,.4,0,0,.42,10,mat); sl.rotation.x=Math.PI/2; }
  else if(u==='cromwell'||u==='comet'){ rbox(G.gp,.95,.55,.24,0,0,.1,mat,.06); const sl=cyl(G.gp,.11,.13,.42,0,0,.4,10,mat); sl.rotation.x=Math.PI/2;
    for(const sx of [-1,1]){ rivetsRow(tur,sx*(hw*.98),th*.3,-hl*.7,hl*.7,7); rivetsRow(tur,sx*(hw*.98),th*.75,-hl*.7,hl*.7,7);              // chapas abulonadas y cajones a los costados
      rbox(tur,.3,th*.55,hl*1.1,sx*(hw+.16),th*.45,-hl*.15,mat,.04); } }
  else if(u==='churchill'){ const m=rbox(G.gp,.85,.62,.34,0,0,.1,mat,.14); const b=cyl(G.gp,.12,.15,.36,0,0,.42,12,mat); b.rotation.x=Math.PI/2;   // mantelete fundido y funda del 75 mm
    cyl(G.gp,.035,.035,.12,.28,-.05,.3,8,darkMat).rotation.x=Math.PI/2; cyl(tur,.29,.31,.2,hw*.35,th+.1,-hl*.2,14,mat); slits(tur,4,hw*.35,th+.12,-hl*.2+.3,0,.08);   // Besa coaxial y cúpula con visores
    rbox(tur,.55,.06,.6,-hw*.35,th+.03,-hl*.15,mat,.02); for(const sx of [-1,1]) cyl(tur,.05,.05,.03,sx*hw*.6,th*.6,-hl*.95,6,darkMat).rotation.x=Math.PI/2; }
  else { rbox(G.gp,.42,.34,.2,0,0,.06,mat,.05); }
  cyl(G.gp,.03,.03,.1,-.2,.05,.25,8,darkMat).rotation.x=Math.PI/2;                                                                         // mira
  for(let k=0;k<(u==='matilda'||u==='valentine'?2:1);k++){ const sm=cyl(tur,.05,.05,.32,hw*.78,th*.6+k*.12,hl*.2,8,darkMat); sm.rotation.x=Math.PI/2.5; }   // lanzahumos
  box(tur,.12,.07,.1,hw*.3,th+.05,hl*.3,darkMat); box(tur,.12,.07,.1,-hw*.25,th+.05,hl*.4,darkMat);                                       // periscopios
  if(u!=='matilda'&&u!=='valentine'){ const a=cyl(tur,.012,.012,1.8,hw*.6,th+.9,-hl*.55,4,darkMat); }                                     // antena
  if(u==='matilda'||u==='valentine') cyl(tur,.25,.25,.06,-hw*.3,th+.02,-hl*.2,12,mat);                                                    // escotilla (sin cúpula)
}
DET.uk={gear:ukGear,hull:ukHull,tur:ukTurret};

// ---- Estados Unidos más fieles (m.w2.det='us', I.us = 'stuart'|'stuart3'|'m18'|'m24'|'m26'|'m10'|'m36') ----
// Stuart: VVSS de 2 bogies con 2 ruedas, tensora grande atrás apoyada en el suelo, motriz adelante. M18, M24 y M26: barras de torsión con ruedas
// dobles (5, 5 y 6 por lado), motriz adelante (M18, M24) o atrás (M26). M10 y M36 usan el chasis del Sherman: acá solo cambia la torre abierta.
const dualW=(root,x,y,z,r,mat,sp=.1)=>{ for(const d of [-sp,sp]) dWheel(root,x+d,y,z,r,mat,{sc:.45,rim:.8}); };
function usGear(root,I,x,s,tw,zf,zr,mat){ const u=I.us;
  if(u==='m10'||u==='m36') return;                                                                           // ya lo dibuja shermanGear
  if(u==='stuart'||u==='stuart3'){ const r=.26, bz=[zr+1.55,zf-1.35];
    for(const c of bz){ for(const d of [-.33,.33]) dWheel(root,x,r+.03,c+d,r,mat,{rim:.72});
      rbox(root,.12,.38,.62,x+s*(tw/2+.04),.42,c,darkMat,.04); cyl(root,.06,.06,.3,x+s*(tw/2+.06),.62,c,8,darkMat); }   // bogie con su resorte
    for(const z of [zr+1.0,0,zf-1.1]) dWheel(root,x,I.trF-.06,z,.08,mat,{rim:.7});
    sprocketT(root,x,I.trF*.62,zf-.33,.28,14,mat); dWheel(root,x,.3,zr+.32,.3,mat,{rim:.75,holes:5}); return; }   // tensora grande atrás, en el suelo
  const n={m18:5,m24:5,m26:6}[u], r=I.wR, z0=zr+(u==='m26'?.95:.85), z1=zf-(u==='m26'?.95:.9);
  for(let i=0;i<n;i++){ const z=z0+(z1-z0)*i/(n-1); dualW(root,x,r+.03,z,r,mat,tw*.24); const a=box(root,.08,.08,.5,x+s*(tw/2+.02),r+.1,z+.22,darkMat); a.rotation.x=.4; }   // brazo de torsión
  for(let k=0;k<(I.ret||0);k++) dWheel(root,x,I.trF-.06,z0+(z1-z0)*(k+.5)/I.ret,.1,mat,{rim:.7});
  const rear=u==='m26'; sprocketT(root,x,(rear?I.trR:I.trF)*.62,rear?zr+.36:zf-.34,.3,13,mat);
  dualW(root,x,(rear?I.trF:I.trR)*.62,rear?zf-.36:zr+.36,.28,mat,tw*.24);
  if(rear) dWheel(root,x,.22,zf-.85,.15,mat,{rim:.7}); }                                                      // rueda compensadora del Pershing
function usHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){ const u=I.us, hw=M.W/2, ft=hw-I.trW/2, fy=Math.max(I.trF,I.trR)+.06;
  if(u==='m10'){ // M4A2 con las placas de arriba inclinadas y los bulones para el blindaje extra (appliqué) en costados y glacis
    root.updateMatrixWorld(true); const big=root.children.filter(o=>o.isMesh&&o.visible&&o.material===mat&&o.geometry&&(o.geometry.boundingSphere||o.geometry.computeBoundingSphere()||o.geometry.boundingSphere).radius>1.2);
    const rc=new THREE.Raycaster(), stud=(o,d)=>{ rc.set(o,d); rc.far=6; const h=rc.intersectObjects(big,false)[0]; if(!h) return;
      const n=h.face.normal.clone().transformDirection(h.object.matrixWorld), c=cyl(root,.055,.06,.07,0,0,0,8,mat);
      c.position.copy(h.point).addScaledVector(n,.02); c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),n); };
    for(const sx of [-1,1]) for(let i=0;i<8;i++) for(const y of [deck-.16,deck-.42,deck-.68]) stud(new THREE.Vector3(sx*(hw+2),y,zr+.7+i*(L-2.2)/7),new THREE.Vector3(-sx,0,0));
    for(let i=0;i<5;i++) for(let j=0;j<3;j++) stud(new THREE.Vector3((i-2)*iw2*.38+(j%2)*iw2*.19,deck-.2-j*.32,zf+3),new THREE.Vector3(0,0,-1));
    return; }
  if(u==='m36') return;                                                                           // ya lo dibuja shermanHull
  if(u==='stuart'){ stuartHull(root,M,I,mat,iw2,deck,gz,zf,zr,L); return; }
  for(const sx of [-1,1]){ const p=glacisPt(I,deck,gz,zf,.12,.1); cyl(root,.07,.07,.12,sx*iw2*.4,p.y,p.z,8,darkMat).rotation.x=Math.PI/2;   // faros con protector
    const g=new THREE.Mesh(_shGuard,darkMat); g.position.set(sx*iw2*.4,p.y+.02,p.z+.05); root.add(g);
    const q=glacisPt(I,deck,gz,zf,.97,.05), k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.75); k.position.set(sx*iw2*.35,q.y,q.z); k.rotation.y=Math.PI/2; root.add(k); }
  for(const sx of [-1,1]){ const p=glacisPt(I,deck,gz,zf,.06,.06); const h=rbox(root,.5,.08,.48,sx*iw2*.25,p.y,p.z-.3,mat,.03); box(h,.13,.07,.1,0,.07,.18,darkMat); }  // escotillas con periscopio
  if(u==='stuart'||u==='stuart3'){
    if(u==='stuart') for(const sx of [-1,1]){ rivetsRow(root,sx*(hw-.005),deck-.12,zr+.3,zf-gz,10); rivetsRow(root,sx*(hw-.005),deck-.55,zr+.3,zf-gz,10); }
    for(const sx of [-1,1]) box(root,.03,.32,L-1,sx*(hw+.03),fy-.1,0,mat);                                     // chapas contra la arena
    rbox(root,iw2*.8,.4,.35,0,deck-.35,zr-.15,mat,.04);                                                        // cajón trasero del motor radial
    for(const sx of [-1,1]){ const e=cyl(root,.07,.07,.3,sx*iw2*.25,deck-.55,zr-.3,8,darkMat); e.rotation.x=Math.PI/2; }
    { const c=cyl(root,.025,.025,L*.5,hw+.02,deck-.25,0,6,darkMat); c.rotation.x=Math.PI/2; } return; }
  // M18, M24, M26: cascos soldados inclinados
  for(const sx of [-1,1]){ rbox(root,I.trW*.85,.28,.7,sx*ft,fy+.14,zf-1.5,mat,.04); rbox(root,I.trW*.85,.28,.6,sx*ft,fy+.14,zr+1.1,mat,.04); }   // cajones de estiba
  { const c=cyl(root,.03,.03,L*.6,hw-.02,deck-.15,0,6,darkMat); c.rotation.x=Math.PI/2; box(root,.08,.08,1.3,-(hw-.05),deck-.12,-.1,_wdMat); }
  box(root,iw2*.7,.03,.95,0,deck+.02,zr+.85,darkMat); for(let i=0;i<5;i++) box(root,iw2*.7,.04,.04,0,deck+.04,zr+.48+i*.18,mat);   // rejilla del motor
  for(const sx of [-1,1]){ const e=cyl(root,.09,.09,.32,sx*iw2*.3,deck-.4,zr-.08,8,darkMat); e.rotation.x=Math.PI/2+.5; }
  if(u==='m26') box(root,iw2*.9,.45,.05,0,deck-.3,zr-.2,mat);                                                  // deflector del escape
  if(u==='m26'||u==='m24'){ const b=cyl(root,.08,.09,.18,iw2*.3,deck-gz*.35,zf-gz*.45+.12,8,mat); b.rotation.x=Math.PI/2.4; }
}
// ---- M10 Wolverine (referencias de Sketchfab: "M-10 Wolverine" y "M10 with full interior") ----
// Torre abierta soldada de 5 lados con las paredes inclinadas; adelante el escudo grande del 3 in M7 en cuña con el collar del tubo;
// atrás los contrapesos "pico de pato" (chapas gruesas en pentágono, abulonadas, que sobresalen atrás y arriba); la .50 en un pivote alto
// en el fondo de la torre con su caja de munición; argollas de izaje. Adentro: la recámara con su guarda de retroceso (retrocede con el
// tubo), la mira telescópica y el volante de puntería del apuntador, munición de 3 in lista en el fondo, la radio SCR-610, los asientos,
// el matafuego y cajones; el piso de la canasta.
const _brass=new THREE.MeshStandardMaterial({color:0xb8913c,metalness:.6,roughness:.4}), _m10In=new THREE.MeshLambertMaterial({color:0x8f8c80}), _red=new THREE.MeshLambertMaterial({color:0xa82a20});
function m10Turret(tur,G,M,I,mat){ const hw=M.tw/2, hl=M.tl/2, th=M.th;
  // escudo del cañón en cuña (cuerpo trapezoidal con la cara de adelante inclinada) y collar
  { const g=prismGeo([[-.66,-.12],[.66,-.12],[.42,.5],[-.42,.5]],.66,.18); const m=new THREE.Mesh(g,mat); m.position.set(0,-.36,0); m.castShadow=m.receiveShadow=true; G.gp.add(m);
    for(const sx of [-1,1]){ const c=cyl(G.gp,.045,.045,.05,sx*.36,.12,.42,8,darkMat); c.rotation.x=Math.PI/2; }   // bulones de la cara
    const c1=cyl(G.gp,.19,.21,.26,0,-.02,.62,12,mat); c1.rotation.x=Math.PI/2; const c2=cyl(G.gp,.14,.16,.16,0,-.02,.8,12,mat); c2.rotation.x=Math.PI/2; }
  // contrapesos: chapas en pentágono a cada lado del fondo, que sobresalen atrás y arriba del borde
  const prof=new THREE.Shape(); [[.2,-.04],[-.62,-.04],[-.86,.3],[-.66,th+.12],[.2,th+.12]].forEach(([z,y],i)=>i?prof.lineTo(-z,y):prof.moveTo(-z,y));   prof.closePath();   // (rotateY da vuelta el eje)
  const cwG=new THREE.ExtrudeGeometry(prof,{depth:.3,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:1}); cwG.rotateY(Math.PI/2);
  for(const sx of [-1,1]){ const m=new THREE.Mesh(cwG,mat); m.position.set(sx*(hw*.86)-.15,0,-hl*.8); m.castShadow=m.receiveShadow=true; tur.add(m);
    for(const [z,y] of [[-.1,.2],[-.45,.2],[-.1,.6],[-.45,.62],[-.66,.42]]){ const b=cyl(tur,.04,.045,.05,sx*(hw*.86)+sx*.17,y,-hl*.8+z,8,mat); b.rotation.z=Math.PI/2; } }   // bulones
  for(const sx of [-1,1]){ const r=new THREE.Mesh(new THREE.TorusGeometry(.07,.016,5,10),darkMat); r.position.set(sx*hw*.62,th+.08,hl*.3); r.rotation.y=Math.PI/2; tur.add(r); }   // argollas de izaje
  // ---- interior ----
  const fl=prism(tur,[[-hw*.85,hl*.5],[hw*.85,hl*.5],[hw*.85,-hl*.75],[-hw*.85,-hl*.75]],.02,0,0,.06,0,_m10In); fl.castShadow=false;   // piso de la canasta (pintado de blanco)
  { const B=G.barrel; rbox(B,.34,.3,.5,0,0,-.3,darkMat,.03);                                                            // recámara (retrocede con el tubo)
    const gd=new THREE.Group(); gd.position.z=-.62; B.add(gd); for(const sx of [-1,1]){ box(gd,.03,.03,.7,sx*.24,-.1,0,darkMat); box(gd,.03,.25,.03,sx*.24,-.0,-.34,darkMat); }   // guarda de retroceso
    box(gd,.5,.03,.03,0,.02,-.34,darkMat);
    for(const sx of [-1,1]){ const r=cyl(G.gp,.05,.05,.7,sx*.13,.16,-.15,8,darkMat); r.rotation.x=Math.PI/2; } }    // cilindros del freno y recuperador
  { const s=cyl(G.gp,.035,.035,.55,-.34,.1,-.12,8,darkMat); s.rotation.x=Math.PI/2; box(G.gp,.08,.1,.12,-.34,.1,-.42,darkMat); }   // mira telescópica M51
  { const w=new THREE.Mesh(new THREE.TorusGeometry(.13,.015,5,14),darkMat); w.position.set(-hw*.62,.42,hl*.05); w.rotation.y=Math.PI/2; tur.add(w); box(tur,.12,.12,.12,-hw*.7,.42,hl*.05,darkMat); }   // volante de giro
  for(let r=0;r<2;r++) for(let i=0;i<7;i++){ const x=(i-3)*.17, y=.2+r*.2; const sh=cyl(tur,.04,.04,.55,x,y,-hl*.8+.32,8,_brass); sh.rotation.x=Math.PI/2;   // munición lista en el fondo
      const tip=cyl(tur,.012,.04,.14,x,y,-hl*.8+.66,8,darkMat); tip.rotation.x=Math.PI/2; }
  box(tur,1.3,.05,.62,0,.08,-hl*.8+.34,_m10In); box(tur,1.3,.05,.62,0,.5,-hl*.8+.34,_m10In);                      // estantes de la munición
  rbox(tur,.42,.3,.22,hw*.66,.62,-hl*.48,_shGreenBox,.03); for(let i=0;i<3;i++) cyl(tur,.025,.025,.02,hw*.56+i*.08,.7,-hl*.48+.12,8,darkMat).rotation.x=Math.PI/2;   // radio SCR-610
  { const a=cyl(tur,.012,.012,2.2,hw*.78,th+1.1,-hl*.55,4,darkMat); }                                                   // antena
  for(const [x,z] of [[-hw*.5,hl*.05],[hw*.48,-hl*.15]]){ cyl(tur,.17,.17,.06,x,.42,z,10,darkMat); cyl(tur,.03,.03,.4,x,.2,z,6,darkMat); }   // asientos
  { const e=cyl(tur,.06,.06,.42,-hw*.8,.3,-hl*.35,8,_red); }                                                            // matafuego
  rbox(tur,.32,.22,.5,-hw*.62,.13,-hl*.45,_shGreenBox,.02);                                                             // cajón de granadas/repuestos
  // .50 en el pivote alto del fondo, la tira el jefe parado en la torre
  mgMount(tur,0,th+.62,-hl*.8+.12,{post:.62,cal:12.7,...MG_AA,seat:['commander','loader']});
  cyl(tur,.07,.08,.08,0,th+.0,-hl*.8+.12,8,darkMat); }
function usTurret(tur,G,M,I,mat,gy){ const u=I.us, hw=M.tw/2, hl=M.tl/2, th=M.th;
  const fifty=(x,z,y=th)=>mgMount(tur,x,y+.4,z,{post:.34,cal:12.7,...MG_AA,seat:['commander','loader']});
  if(u==='m10'){ m10Turret(tur,G,M,I,mat); return; }
  if(u==='m36'){ rbox(tur,M.tw*.75,th*.7,.6,0,th*.38,-hl-.25,mat,.06); rbox(G.gp,.8,.55,.3,0,0,.1,mat,.07); fifty(hw*.55,-hl*.8,th*.8); return; }   // torre redonda abierta con cesto
  if(u==='m18'){ rbox(G.gp,.62,.45,.26,0,0,.1,mat,.05); fifty(hw*.5,-hl*.75,th*.9); box(tur,M.tw*.85,.05,.4,0,th-.02,-hl+.2,darkMat); return; }
  for(const sx of [-1,1]){ const pp=cyl(tur,.055,.055,.04,sx*(hw*.94),th*.45,-hl*.2,8,mat); pp.rotation.z=Math.PI/2; }
  box(tur,.12,.07,.1,hw*.3,th+.05,hl*.3,darkMat); box(tur,.12,.07,.1,-hw*.2,th+.05,hl*.35,darkMat);
  if(u==='stuart'){ stuartTurret(tur,G,M,I,mat,gy); return; }
  if(u==='stuart'||u==='stuart3'){ rbox(G.gp,.4,.32,.2,0,0,.06,mat,.05); cyl(G.gp,.025,.025,.35,.18,-.03,.3,6,darkMat).rotation.x=Math.PI/2;   // mantelete chico y coaxial
    if(u==='stuart') for(const sx of [-1,1]) rivetsRow(tur,sx*(hw*.97),th*.5,-hl*.7,hl*.6,6);
    cyl(tur,.24,.24,.06,-hw*.2,th+.02,-hl*.1,12,mat); return; }
  if(u==='m24'){ rbox(G.gp,.7,.48,.3,0,0,.1,mat,.07); cyl(G.gp,.03,.03,.1,.24,-.04,.3,8,darkMat).rotation.x=Math.PI/2; fifty(hw*.1,-hl-.15,th*.85); return; }
  if(u==='m26'){ rbox(G.gp,.95,.62,.3,0,0,.12,mat,.07); cyl(G.gp,.035,.035,.1,.32,-.05,.32,8,darkMat).rotation.x=Math.PI/2;
    cyl(tur,.26,.26,.06,hw*.38,th+.02,-hl*.1,12,mat); fifty(-hw*.3,-hl*.35); const a=cyl(tur,.012,.012,1.8,hw*.6,th+.9,-hl*.7,4,darkMat); }
}
DET.us={gear:usGear,hull:usHull,tur:usTurret};
// ---- M3A1 Stuart (referencia: "Light Tank M3A1 Stuart (War Thunder)" de Sketchfab, pedido de Sebastián 17/11/2026) ----
// Casco bajo y largo: trompa redonda de la transmisión en 3 piezas con bridas, glacis corto y la chapa del conductor casi vertical con las
// dos escotillas de visión; techo plano con las escotillas del conductor y del ayudante; costados remachados sobre las orugas.
// Atrás, la cubierta del motor radial con rejillas, los escapes y la estiba (mantas enrolladas, lona y bidones). Torre en herradura
// (soldada, sin cúpula) con escudo del cañón rectangular, el 37 mm M6 con su manguito, coaxial, mira, troneras y la .30 en pivote.
const _lonaMat=new THREE.MeshLambertMaterial({color:0x7d7253}), _mantaMat=new THREE.MeshLambertMaterial({color:0x6a5a3e}), _bidonMat=new THREE.MeshLambertMaterial({color:0x5f6442});
function stuartHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){ const hw=M.W/2, fy=Math.max(I.trF,I.trR)+.06, W=M.W-.02;
  // trompa: carcasa de la transmisión redondeada con las bridas abulonadas que la dividen en 3
  { const n=cyl(root,.33,.33,iw2*.98,0,.7,zf-.3,16,mat); n.rotation.z=Math.PI/2;
    for(const x of [-iw2*.17,iw2*.17]){ const f=cyl(root,.345,.345,.05,x,.7,zf-.3,16,mat); f.rotation.z=Math.PI/2;
      for(let k=0;k<6;k++){ const a=-.4+k*.42, b=cyl(root,.022,.022,.07,x,.7+Math.sin(a)*.35,zf-.3+Math.cos(a)*.35,5,darkMat); b.rotation.z=Math.PI/2; } } }
  // glacis corto y chapa del conductor casi vertical (todo el ancho, encima de las orugas)
  profMesh(root,[[zf-.55,1.06],[zf-.4,1.12],[zf-.12,.98],[zf-.1,.8],[zf-.55,.8]],iw2,0,mat);
  profMesh(root,[[zf-1.0,deck],[zf-.46,deck],[zf-.4,1.1],[zf-1.0,1.1]],W,0,mat);
  for(const sx of [-1,1]) for(let i=0;i<7;i++){ const r=cyl(root,.022,.022,.03,sx*(.1+i*.13),1.13,zf-.41,5,darkMat); r.rotation.x=Math.PI/2; }
  // escotillas de visión del conductor (izq.) y del ayudante (der.) con su ranura, y bisagras
  for(const sx of [-1,1]){ const h=rbox(root,.46,.22,.06,sx*iw2*.27,deck-.16,zf-.42,mat,.02); box(h,.3,.03,.03,0,0,.03,darkMat);
    for(const d of [-.15,.15]) cyl(root,.025,.025,.08,sx*iw2*.27+d,deck-.03,zf-.42,6,darkMat).rotation.z=Math.PI/2; }
  // techo: escotillas del conductor y del ayudante con periscopio
  for(const sx of [-1,1]){ const h=rbox(root,.5,.05,.5,sx*iw2*.27,deck+.02,zf-.78,mat,.02); box(h,.12,.09,.08,sx*-.12,.06,.16,darkMat); cyl(h,.02,.02,.46,0,.03,-.25,5,darkMat).rotation.z=Math.PI/2; }
  // faros con su protector y argollas de remolque en la trompa
  for(const sx of [-1,1]){ const f=cyl(root,.07,.08,.12,sx*(hw-.28),fy+.12,zf-.32,8,darkMat); f.rotation.x=Math.PI/2;
    const g=new THREE.Mesh(_shGuard,darkMat); g.position.set(sx*(hw-.28),fy+.14,zf-.27); root.add(g);
    const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.7); k.position.set(sx*iw2*.36,.46,zf-.08); k.rotation.y=Math.PI/2; root.add(k); }
  // costados remachados (dos hileras) y chapas contra la arena
  for(const sx of [-1,1]){ rivetsRow(root,sx*(hw-.005),deck-.08,zr+.3,zf-.5,12); rivetsRow(root,sx*(hw-.005),fy+.12,zr+.3,zf-.5,12);
    box(root,.03,.28,L-1.1,sx*(hw+.03),fy-.12,-.1,mat); for(let i=0;i<4;i++) box(root,.035,.3,.03,sx*(hw+.04),fy-.12,zr+.7+i*(L-1.8)/3,darkMat); }
  // cubierta del motor: rejillas y tapas
  box(root,iw2*.8,.03,1.0,0,deck+.02,zr+.85,darkMat); for(let i=0;i<7;i++) box(root,iw2*.8,.04,.04,0,deck+.04,zr+.42+i*.14,mat);
  rbox(root,iw2*.55,.05,.45,0,deck+.03,zr+1.6,mat,.02);
  // popa: chapa trasera con los escapes y su deflector, gancho de remolque
  for(const sx of [-1,1]){ const e=cyl(root,.075,.075,.38,sx*iw2*.24,deck-.42,zr-.09,10,darkMat); e.rotation.z=Math.PI/2; }
  box(root,iw2*.9,.04,.22,0,deck-.2,zr-.1,mat); { const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.8); k.position.set(0,.55,zr-.05); root.add(k); }
  // estiba: mantas enrolladas y lona sobre la cubierta del motor, bidones y cajón en los guardabarros traseros, herramientas a un costado
  for(let i=0;i<3;i++){ const r=cyl(root,.13,.13,iw2*.85,0,deck+.17,zr+.4+i*.25,10,i===1?_lonaMat:_mantaMat); r.rotation.z=Math.PI/2;
    for(const sx of [-1,1]){ const c=cyl(root,.135,.135,.03,sx*iw2*.25,deck+.17,zr+.4+i*.25,10,darkMat); c.rotation.z=Math.PI/2; } }   // correas
  for(const sx of [-1,1]){ for(let k=0;k<2;k++) { const b=rbox(root,.13,.34,.25,sx*(hw-.15),fy+.2,zr+.3+k*.28,_bidonMat,.02); box(b,.02,.05,.08,sx*.07,.1,0,darkMat); } }
  rbox(root,.24,.22,.6,hw-.17,fy+.13,zr+1.25,_shGreenBox,.02);
  box(root,.08,.08,1.2,-(hw-.12),fy+.06,-.2,_wdMat); box(root,.1,.1,.9,-(hw-.12),fy+.06,.9,darkMat);
  { const a=cyl(root,.012,.012,2.0,-(hw-.25),deck+1.0,zr+.25,4,darkMat); }                                                     // antena en la popa
}
function stuartTurret(tur,G,M,I,mat,gy){ const hw=M.tw/2, hl=M.tl/2, th=M.th;
  // escudo del cañón (montaje M44): chapa rectangular de bordes redondeados, con el manguito del 37 mm, coaxial y mira
  rbox(G.gp,.7,.42,.16,0,-.02,.05,mat,.07);
  { const s=cyl(G.barrel,.075,.075,.42,0,0,.3,12,mat); s.rotation.x=Math.PI/2; const r=cyl(G.barrel,.055,.055,.12,0,0,.56,10,darkMat); r.rotation.x=Math.PI/2; }
  { const c=cyl(G.gp,.022,.022,.32,.21,-.04,.24,6,darkMat); c.rotation.x=Math.PI/2; cyl(G.gp,.045,.045,.06,.21,-.04,.14,8,darkMat).rotation.x=Math.PI/2; }
  { const m=cyl(G.gp,.035,.035,.06,-.2,.07,.14,8,darkMat); m.rotation.x=Math.PI/2; }
  // troneras de pistola y visores a los costados, ranuras de visión adelante
  for(const sx of [-1,1]){ const pp=cyl(tur,.07,.07,.05,sx*hw*.97,th*.45,-hl*.15,10,mat); pp.rotation.z=Math.PI/2; box(tur,.06,.05,.14,sx*hw*.96,th*.62,hl*.32,darkMat); }
  // techo: escotilla redonda del jefe, periscopios del apuntador y del jefe, ventilador
  cyl(tur,.27,.28,.06,-hw*.18,th+.03,-hl*.25,16,mat); cyl(tur,.04,.04,.06,-hw*.18+.22,th+.07,-hl*.25,6,darkMat);
  for(const [x,z] of [[hw*.35,hl*.35],[-hw*.35,hl*.38]]){ const p=rbox(tur,.14,.1,.18,x,th+.06,z,mat,.02); box(p,.1,.05,.02,0,.01,.09,_shLensMat()); }
  cyl(tur,.1,.1,.06,hw*.35,th+.03,-hl*.35,10,darkMat);
  // .30 Browning en el pivote del techo, del lado derecho de la torre (antes colgaba afuera de la pared curva y quedaba en el aire)
  cyl(tur,.07,.08,.05,hw*.62,th+.025,-hl*.25,10,mat);
  mgMount(tur,hw*.62,th+.4,-hl*.25,{post:.34,...MG_AA,seat:['commander','loader']}); }

// ---- Soviéticos más fieles (m.w2.det='ru', I.ru = 't70'|'kv1'|'kv2'|'su100'|'bt7'|'t26'|'zsu37') ----
// KV: 6 ruedas chicas, 3 rodillos de retorno, motriz atrás, guardabarros anchos con cajones. T-70, ZSU-37 (chasis del SU-76M): ruedas con goma
// y motriz adelante. BT-7 y SU-100: Christie (como el T-34) con ruedas grandes sin rodillos. T-26: 8 ruedas chicas en 4 bogies con ballestas.
function ruGear(root,I,x,s,tw,zf,zr,mat){ const u=I.ru;
  if(u==='su100'||u==='bt7'){ if(u==='su100') return t34Gear(root,I,x,s,tw,zf,zr,mat);
    const r=I.wR, n=I.nW, z0=zr+.75, z1=zf-.85; for(let i=0;i<n;i++) dWheel(root,x,r+.03,z0+(z1-z0)*i/(n-1),r,mat,{rim:.8,holes:8});
    const sp=wheel(root,x,I.trR*.6,zr+.32,.3); cyl(sp,.25,.25,.3,0,0,0,10,mat); dWheel(root,x,I.trF*.6,zf-.33,.27,mat,{rim:.75}); return; }
  if(u==='t26'){ for(const bc of [zr+1.35,zf-1.15]) for(const pc of [-.32,.32]){ for(const d of [-.17,.17]) dWheel(root,x,.21,bc+pc+d,.17,mat,{rim:.7});
      rbox(root,.1,.18,.55,x+s*(tw/2+.04),.3,bc+pc,darkMat,.03); }
    for(const bc of [zr+1.35,zf-1.15]){ const l=box(root,.06,.06,1.05,x+s*(tw/2+.07),.48,bc,darkMat); }                              // ballestas
    for(let k=0;k<4;k++) dWheel(root,x,I.trF-.06,zr+.95+k*(zf-zr-1.9)/3,.09,mat,{rim:.7});
    sprocketT(root,x,I.trF*.62,zf-.3,.25,12,mat); dWheel(root,x,I.trR*.62,zr+.3,.24,mat,{rim:.75}); return; }
  const kv=u==='kv1'||u==='kv2', n=I.nW, r=I.wR, z0=zr+.9, z1=zf-.9;
  for(let i=0;i<n;i++) dWheel(root,x,r+.03,z0+(z1-z0)*i/(n-1),r,mat,{rim:kv?.78:.75,holes:kv?6:0});
  for(let k=0;k<(I.ret||0);k++) dWheel(root,x,I.trF-.06,z0+(z1-z0)*(k+.5)/I.ret,.1,mat,{rim:.7});
  if(kv){ sprocketT(root,x,I.trR*.62,zr+.38,.36,16,mat); dWheel(root,x,I.trF*.62,zf-.36,.32,mat,{rim:.75}); }
  else { sprocketT(root,x,I.trF*.62,zf-.32,.27,13,mat); dWheel(root,x,I.trR*.62,zr+.32,.25,mat,{rim:.75}); } }
function ruHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){ const u=I.ru, hw=M.W/2, ft=hw-I.trW/2, fy=Math.max(I.trF,I.trR)+.06;
  if(u==='su100'){ t34Hull(root,M,I,mat,iw2,deck,gz,zf,zr,L); return; }
  { const p=glacisPt(I,deck,gz,zf,.25,.06), d=rbox(root,.5,.12,.3,-iw2*.2,p.y,p.z,mat,.03); d.rotation.x=p.a; box(d,.12,.06,.08,0,.08,-.05,darkMat); }   // escotilla o visor del conductor
  { const p=glacisPt(I,deck,gz,zf,.1,.08); cyl(root,.075,.075,.13,-iw2*.42,p.y,p.z,8,darkMat).rotation.x=Math.PI/2; }                                     // faro
  for(const sx of [-1,1]){ const q=glacisPt(I,deck,gz,zf,.96,.05), k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.8); k.position.set(sx*iw2*.35,q.y,q.z); k.rotation.y=Math.PI/2; root.add(k); }
  if(u==='kv1'||u==='kv2'){ for(const sx of [-1,1]){ rbox(root,I.trW*.75,.3,.85,sx*ft,fy+.15,zf-1.4,mat,.04); rbox(root,I.trW*.75,.3,.85,sx*ft,fy+.15,zr+1.4,mat,.04);   // cajones en los guardabarros
      rbox(root,I.trW*.6,.42,.55,sx*ft,fy+.21,0,mat,.05); for(let k=0;k<3;k++) box(root,.04,.04,.4,sx*(hw-.02),deck-.15-k*.08,zr+.7,darkMat); }       // tanque de aceite y tomas de aire
    box(root,iw2*.65,.03,1.0,0,deck+.02,zr+.85,darkMat); for(let i=0;i<6;i++) box(root,iw2*.65,.04,.04,0,deck+.04,zr+.45+i*.16,mat);
    for(const sx of [-1,1]){ const e=cyl(root,.09,.09,.3,sx*iw2*.3,deck-.45,zr-.06,8,darkMat); e.rotation.x=Math.PI/2; }
    { const c=cyl(root,.035,.035,L*.6,hw-.02,deck-.15,0,6,darkMat); c.rotation.x=Math.PI/2; } return; }
  if(u==='bt7'||u==='t26'){ for(const sx of [-1,1]) rivetsRow(root,sx*(hw-.005),deck-.15,zr+.3,zf-gz,10);
    for(let i=0;i<4;i++) box(root,iw2*.6,.04,.04,0,deck+.04,zr+.4+i*.15,mat);
    for(const sx of [-1,1]){ const e=cyl(root,.08,.08,.35,sx*iw2*.28,deck-.2,zr-.08,8,darkMat); e.rotation.x=Math.PI/2; }
    if(u==='bt7') for(const sx of [-1,1]) for(let k=0;k<2;k++) box(root,.04,.05,.5,sx*(hw-.05),fy+.03+k*.07,0,trackMat);   // eslabones y cajones sobre los guardabarros
    return; }
  for(const sx of [-1,1]) rbox(root,I.trW*.85,.24,.6,sx*ft,fy+.12,zr+.9,mat,.04);                              // T-70 y ZSU-37: livianos
  box(root,iw2*.6,.03,.6,0,deck+.02,zr+.6,darkMat); for(const sx of [-1,1]){ const e=cyl(root,.06,.06,.3,sx*iw2*.25,deck-.25,zr-.06,8,darkMat); e.rotation.x=Math.PI/2; } }
function ruTurret(tur,G,M,I,mat,gy){ const u=I.ru, hw=M.tw/2, hl=M.tl/2, th=M.th;
  if(u==='su100'){ const m=cyl(G.gp,.24,.24,.62,0,0,.05,14,mat); m.rotation.z=Math.PI/2; const sl=cyl(G.gp,.12,.15,.5,0,0,.4,12,mat); sl.rotation.x=Math.PI/2; return; }
  if(u==='zsu37') return;
  for(const sx of [-1,1]){ const pp=cyl(tur,.055,.055,.04,sx*(hw*.94),th*.45,-hl*.2,8,mat); pp.rotation.z=Math.PI/2; }
  if(u==='kv1'){ rbox(G.gp,.75,.55,.3,0,0,.1,mat,.06); const sl=cyl(G.gp,.11,.13,.4,0,0,.42,10,mat); sl.rotation.x=Math.PI/2;
    for(const sx of [-1,1]) for(const [y,z] of [[.3,.5],[.3,-.5],[.7,0]]) cyl(tur,.04,.04,.03,sx*(hw+.01),th*y,hl*z*.7,6,darkMat).rotation.z=Math.PI/2;   // bulones de las chapas extra
    cyl(tur,.28,.28,.06,0,th+.02,-hl*.25,12,mat); box(tur,.12,.07,.1,hw*.4,th+.05,hl*.2,darkMat);
    mgMount(tur,0,th*.5,-hl+.01,{face:Math.PI,ball:.11,mat,yaw:[-.35,.35],pitch:[-.15,.2],seat:['commander','loader','gunner']}); return; }   // ametralladora trasera de la torre
  if(u==='kv2'){ const rot=cyl(G.gp,.42,.42,1.0,0,0,.02,18,mat); rot.rotation.z=Math.PI/2;                       // mantelete del M-10T: rotor redondo
    rbox(G.gp,.78,.74,.42,0,0,.22,mat,.1); const sl=cyl(G.gp,.21,.24,.72,0,0,.68,14,mat); sl.rotation.x=Math.PI/2;   // caja y funda del recuperador
    for(const sx of [-1,1]) cyl(G.gp,.045,.045,.06,sx*.3,.24,.44,6,darkMat).rotation.x=Math.PI/2;
    cyl(G.gp,.04,.04,.12,-.3,.18,.46,8,darkMat).rotation.x=Math.PI/2;                                               // mira
    { const d=rbox(tur,.8,.95,.06,0,th*.5,-hl-.02,mat,.03); box(d,.1,.06,.06,.3,0,-.05,darkMat); box(tur,.95,.05,.08,0,th*.5+.52,-hl-.03,darkMat); }   // puerta trasera de los proyectiles de 152 mm
    for(const sx of [-1,1]){ for(const y of [.22,.55,.88]) rivetsRow(tur,sx*(hw+.005),th*y,-hl+.12,hl-.12,10);      // juntas abulonadas de las chapas
      for(const z of [-hl+.25,hl-.25]) rivetsRow(tur,sx*(hw-.18)*.5,th+.005,z,z,1);
      slits(tur,1,sx*(hw+.01),th*.7,hl*.35,Math.PI/2,.16); const pp=cyl(tur,.06,.06,.04,sx*(hw+.01),th*.42,-hl*.35,8,mat); pp.rotation.z=Math.PI/2;
      const hk=cyl(tur,.05,.05,.12,sx*hw*.75,th+.05,hl*.55,6,darkMat); hk.rotation.z=Math.PI/2;                       // ganchos para izar
      box(tur,.04,.04,(hl*2-.3),sx*(hw-.03),th+.01,0,darkMat); }
    for(const x of [-hw*.6,-hw*.2,hw*.2,hw*.6]) cyl(tur,.025,.025,.03,x,th*.62,hl+.01,5,darkMat).rotation.x=Math.PI/2;   // bulones del frente
    cyl(tur,.3,.3,.07,hw*.3,th+.02,-hl*.35,14,mat); box(tur,.14,.08,.12,-hw*.35,th+.05,hl*.15,darkMat); box(tur,.14,.08,.12,hw*.5,th+.05,hl*.3,darkMat);   // escotilla y periscopios
    cyl(tur,.1,.12,.08,-hw*.4,th+.04,-hl*.55,10,mat); return; }                                                     // ventilador
  if(u==='bt7'||u==='t26'){ rbox(G.gp,.42,.3,.18,0,0,.06,mat,.05); cyl(G.gp,.025,.025,.35,.18,-.02,.3,6,darkMat).rotation.x=Math.PI/2;
    if(u==='t26') for(const sx of [-1,1]) rivetsRow(tur,sx*(hw*.97),th*.5,-hl*.6,hl*.6,6);
    cyl(tur,.24,.24,.05,-hw*.3,th+.02,-hl*.1,12,mat); const a=cyl(tur,.012,.012,1.4,hw*.6,th+.7,-hl*.3,4,darkMat); return; }
  rbox(G.gp,.4,.3,.18,0,0,.06,mat,.05); cyl(tur,.22,.22,.05,0,th+.02,-hl*.1,12,mat); box(tur,.11,.07,.09,hw*.4,th+.05,hl*.25,darkMat); }   // T-70
DET.ru={gear:ruGear,hull:ruHull,tur:ruTurret};

// ---- Alemanes más fieles (m.w2.det='de', I.de = 'pz3'|'pz4'|'stug'|'tiger2'|'jagdp'|'pz38'|'flak4'); datos de Tank Encyclopedia ----
// Pz III y StuG III: 6 ruedas con barras de torsión, 3 rodillos, motriz de 6 rayos adelante, tensora atrás. Pz IV (y Wirbelwind/Ostwind):
// 8 ruedas chicas en 4 bogies con ballestas, rodillos de retorno, motriz adelante. Tiger II: 9 ejes de ruedas de acero de 800 mm intercaladas.
// Jagdpanther: el chasis del Panther. Pz 38(t): 4 ruedas grandes de a pares con ballestas semielípticas, 2 rodillos, todo remachado.
function deGear(root,I,x,s,tw,zf,zr,mat){ const u=I.de;
  if(u==='jagdp') return pantherGear(root,I,x,s,tw,zf,zr,mat);
  if(u==='tiger2'){ const r=.4, n=9, z0=zr+1.0, z1=zf-1.1, o=tw*.32;
    for(let i=0;i<n;i++){ const z=z0+(z1-z0)*i/(n-1); for(const d of (i%2?[0]:[o,-o])) dWheel(root,x+s*d,r+.03,z,r,mat,{rim:.86,holes:0}); }   // ruedas de acero (sin goma)
    sprocketT(root,x,I.trF*.6,zf-.45,.42,18,mat); dWheel(root,x,I.trR*.6,zr+.45,.33,mat,{rim:.8}); return; }
  if(u==='pz38'){ for(const c of [zr+1.25,zf-1.2]){ for(const d of [-.42,.42]) dWheel(root,x,.38,c+d,.36,mat,{rim:.78});
      box(root,.08,.1,.95,x+s*(tw/2+.06),.62,c,darkMat); for(let k=0;k<4;k++) box(root,.07,.03,.95-k*.18,x+s*(tw/2+.06),.56-k*.035,c,darkMat); }   // ballesta
    for(const z of [zr+1.2,zf-1.15]) dWheel(root,x,I.trF-.06,z,.11,mat,{rim:.7});
    sprocketT(root,x,I.trF*.62,zf-.33,.32,19,mat); dWheel(root,x,I.trR*.62,zr+.3,.26,mat,{rim:.75}); return; }
  if(u==='pz4'||u==='flak4'){ const z0=zr+.95, z1=zf-1.05;
    for(let b=0;b<4;b++){ const c=z0+(z1-z0)*b/3; for(const d of [-.25,.25]) dWheel(root,x,.27,c+d,.24,mat,{rim:.72});
      rbox(root,.08,.16,.62,x+s*(tw/2+.05),.36,c,darkMat,.03); for(let k=0;k<3;k++) box(root,.06,.025,.5-k*.12,x+s*(tw/2+.08),.47-k*.03,c,darkMat); }   // bogie con ballesta
    for(let k=0;k<(I.ret||4);k++) dWheel(root,x,I.trF-.06,z0+(z1-z0)*(k+.5)/(I.ret||4),.1,mat,{rim:.7});
    sprocketT(root,x,I.trF*.62,zf-.33,.3,20,mat); dWheel(root,x,I.trR*.62,zr+.3,.27,mat,{rim:.6,holes:6}); return; }
  const r=I.wR, z0=zr+.85, z1=zf-.95;                                                                         // Pz III / StuG III
  for(let i=0;i<6;i++){ const z=z0+(z1-z0)*i/5; dWheel(root,x,r+.03,z,r,mat,{rim:.76}); const a=box(root,.07,.07,.45,x+s*(tw/2+.02),r+.08,z+.18,darkMat); a.rotation.x=.45; }
  for(let k=0;k<3;k++) dWheel(root,x,I.trF-.06,z0+(z1-z0)*(k*.5+.08)/1.16,.1,mat,{rim:.7});
  const sp=sprocketT(root,x,I.trF*.62,zf-.33,.3,21,mat); dWheel(root,x,I.trR*.62,zr+.3,.27,mat,{rim:.6,holes:6}); }
function deHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){ const u=I.de, hw=M.W/2, ft=hw-I.trW/2, fy=Math.max(I.trF,I.trR)+.06;
  if(u==='jagdp'){ pantherHull(root,M,I,mat,iw2,deck,gz,zf,zr,L); return; }
  // frente: visera del conductor (Fahrersehklappe), faro Notek, ganchos, eslabones de repuesto
  { const p=glacisPt(I,deck,gz,zf,.15,.06); rbox(root,.42,.18,.12,-iw2*.22,p.y-.1,zf-gz+.05,mat,.03); box(root,.3,.025,.03,-iw2*.22,p.y-.08,zf-gz+.12,darkMat); }
  { const p=glacisPt(I,deck,gz,zf,.05,.08); cyl(root,.06,.06,.11,-hw*.6,deck+.07,zf-gz-.06,8,darkMat).rotation.x=Math.PI/2; box(root,.12,.06,.06,hw*.55,deck+.06,zf-gz-.05,darkMat); }   // faro y Notek
  for(const sx of [-1,1]){ const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.8); k.position.set(sx*(iw2/2-.1),.6,zf+.02); k.rotation.y=Math.PI/2; root.add(k);
    const f=box(root,I.trW+.06,.03,.5,sx*ft,I.trF+.1,zf-.14,mat); f.rotation.x=-.3; }
  if(u!=='tiger2') for(let i=0;i<4;i++){ const p=glacisPt(I,deck,gz,zf,.55+i*.1,.04), b=box(root,iw2*.65,.05,.14,0,p.y,p.z,trackMat); b.rotation.x=p.a; }
  // costados: cable, herramientas, Schürzen; atrás: silenciadores, cajón, lanzahumos
  { const c=cyl(root,.035,.035,L*.6,hw-.03,deck-.12,-.1,6,darkMat); c.rotation.x=Math.PI/2; box(root,.08,.08,1.2,-(hw-.08),deck+.04,.1,_wdMat); box(root,.12,.12,1.0,hw-.25,deck+.06,zr+L*.42,darkMat); }
  if(u==='pz38'){ for(const sx of [-1,1]){ rivetsRow(root,sx*(hw-.005),deck-.1,zr+.3,zf-gz,12); rivetsRow(root,sx*(hw-.005),deck-.45,zr+.3,zf-gz,12); }
    for(let k=0;k<2;k++){ const p=glacisPt(I,deck,gz,zf,k?.9:.1,.02); for(let i=0;i<7;i++) cyl(root,.025,.025,.03,-iw2*.4+i*iw2*.133,p.y,p.z,5,darkMat).rotation.x=Math.PI/2-p.a; }
    const m=cyl(root,.13,.13,.7,0,deck-.35,zr-.15,10,darkMat); m.rotation.z=Math.PI/2; return; }
  if(u==='tiger2'){ for(const sx of [-1,1]){ cyl(root,.08,.09,1.0,sx*.42,deck,zr-.08,8,darkMat); rbox(root,.3,.55,.16,sx*.42,deck+.05,zr-.14,mat,.04);
      box(root,.7,.03,1.1,sx*iw2*.3,deck+.03,zr+L*.17,darkMat); } cyl(root,.3,.3,.05,0,deck+.04,zr+L*.17,16,darkMat); return; }
  if(u==='pz4'||u==='flak4'){ for(const sx of [-1,1]) box(root,.7,.03,.85,sx*iw2*.28,deck+.03,zr+L*.2,darkMat);            // dos rejillas de radiadores (desde el Ausf.F)
    { const m=cyl(root,.2,.2,.95,-iw2*.1,deck-.5,zr-.22,12,darkMat); m.rotation.z=Math.PI/2; cyl(root,.09,.09,.4,iw2*.35,deck-.55,zr-.18,8,darkMat).rotation.z=Math.PI/2; }   // silenciador grande y auxiliar
    rbox(root,.4,.25,.25,iw2*.3,deck-.15,zr-.15,mat,.03); }                                                              // lanzahumos atrás
  else { box(root,iw2*.6,.03,.9,0,deck+.03,zr+L*.18,darkMat); const m=cyl(root,.17,.17,iw2*.75,0,deck-.45,zr-.2,12,darkMat); m.rotation.z=Math.PI/2; rbox(root,.4,.25,.25,iw2*.3,deck-.12,zr-.15,mat,.03); }
  if(u==='stug'){ const sh=box(root,.55,.45,.05,.3,deck+(I.case?I.case.h:0)+.2,(I.case?I.case.z:0)+.3,mat); box(root,.03,.03,.5,.3,deck+(I.case?I.case.h:0)+.32,(I.case?I.case.z:0)+.6,darkMat);   // escudo de la ametralladora del cargador
    cyl(root,.25,.27,.18,-.4,deck+(I.case?I.case.h:0)+.08,(I.case?I.case.z:0)-.3,12,mat); }                               // cúpula
}
function deTurret(tur,G,M,I,mat,gy){ const u=I.de, hw=M.tw/2, hl=M.tl/2, th=M.th;
  if(u==='jagdp'||u==='stug'){ const m=I.mant==='round'?cyl(G.gp,.3,.36,.55,0,0,.15,14,mat):rbox(G.gp,.62,.46,.32,0,0,.1,mat,.05); if(I.mant==='round') m.rotation.x=Math.PI/2; return; }   // Saukopf / mantelete de caja
  if(u==='flak4') return;
  for(const sx of [-1,1]){ if(u!=='tiger2'&&u!=='pz38'){ const d=rbox(tur,.04,th*.6,.55,sx*(hw*.97),th*.45,-hl*.05,mat,.02); }                         // puertas laterales de la torre (Pz III y IV)
    const v=box(tur,.04,.06,.16,sx*(hw*.96),th*.6,hl*.55,darkMat); }                                                       // visores
  if(u==='pz3'){ rbox(G.gp,.7,.45,.3,0,0,.1,mat,.05); cyl(G.gp,.03,.03,.1,.24,-.04,.28,8,darkMat).rotation.x=Math.PI/2; return; }
  if(u==='pz4'){ rbox(G.gp,.62,.38,.24,0,0,.08,mat,.04); cyl(G.gp,.03,.03,.1,-.22,-.02,.24,8,darkMat).rotation.x=Math.PI/2; return; }
  if(u==='pz38'){ rbox(G.gp,.42,.34,.2,0,0,.06,mat,.05); cyl(G.gp,.03,.03,.3,.17,-.02,.28,8,darkMat).rotation.x=Math.PI/2;           // ametralladora al lado del cañón
    for(const sx of [-1,1]) rivetsRow(tur,sx*(hw*.97),th*.5,-hl*.6,hl*.6,6); cyl(tur,.2,.22,.18,-hw*.2,th+.06,-hl*.15,10,mat); return; }
  if(u==='tiger2'){ const m=cyl(G.gp,.3,.42,.6,0,0,.2,14,mat); m.rotation.x=Math.PI/2;                                   // Saukopf de la torre Henschel
    for(const sx of [-1,1]) for(let k=0;k<4;k++){ const b=box(tur,.04,.16,.3,sx*(hw+.03),th*.45,hl*.15-k*.32,trackMat); }  // eslabones colgados en la torre
    cyl(tur,.26,.26,.06,hw*.35,th+.02,hl*.05,12,mat); box(tur,.12,.07,.1,hw*.35,th+.06,hl*.35,darkMat); cyl(tur,.07,.07,.1,0,th+.04,-hl*.4,8,darkMat);   // escotilla, periscopio y arma de defensa cercana
    rbox(tur,.06,.5,.55,0,th*.45,-hl-.02,mat,.03); }                                                                   // escotilla trasera
}
DET.de={gear:deGear,hull:deHull,tur:deTurret};

// ---- Italia, Japón, Francia y China más fieles (m.w2.det = 'it'|'jp'|'fr'|'cn'; la variante en I.it, I.jp, I.fr, I.cn) ----
// Italia: L6/40 con 2 bogies de 2 ruedas y barras de torsión; M13/40, Semovente 75/18 y P26/40 con 2 bogies de 4 ruedas chicas de a pares y
// ballestas semielípticas, 3 rodillos de retorno, motriz adelante; cascos remachados (el P26/40 abulonado). Japón: suspensión de balancines
// (bellcrank) del ingeniero Hara, con el resorte en espiral horizontal en un tubo por fuera del casco: Ha-Go y Ke-Ni (Ta-Se) con 2 bogies de
// 2 ruedas; Chi-Ha, Chi-He y Chi-Nu con 6 ruedas (las del medio de a pares). Antena en herradura alrededor de la torre. Francia: H39 con 3 bogies
// en tijera y resorte horizontal; S35 con 9 ruedas tras el faldón y motriz atrás; B1 bis con la oruga envuelta, faldón con bocas para el barro,
// el obús de 75 mm en el casco a la derecha y la puerta lateral. China: Vickers 6 t con 2 bogies de 4 ruedas y ballestas, 4 rodillos.
const spring=(root,x,y,z,len,r=.06)=>{ const c=cyl(root,r,r,len,x,y,z,8,darkMat); c.rotation.x=Math.PI/2; for(let k=0;k<4;k++){ const b=cyl(root,r+.015,r+.015,.025,x,y,z-len*.4+k*len*.27,8,darkMat); b.rotation.x=Math.PI/2; } return c; };
const leaf=(root,x,y,z,len,n=4)=>{ for(let k=0;k<n;k++) box(root,.07,.03,len-k*len*.18,x,y-k*.035,z,darkMat); };
function ruedas4(root,I,x,s,tw,c,r,mat){ for(const d of [-3.1*r,-1.05*r,1.05*r,3.1*r]) dWheel(root,x,r+.03,c+d,r,mat,{rim:.7});
  for(const d of [-1,1]) rbox(root,.08,.14,r*3.6,x+s*(tw/2+.04),r+.05,c+d*r*1.35,darkMat,.03); leaf(root,x+s*(tw/2+.07),r*2+.18,c,r*7.5); }
function itGear(root,I,x,s,tw,zf,zr,mat){ const u=I.it;
  if(u==='l6'){ for(const c of [zr+1.05,zf-1.15]){ for(const d of [-.28,.28]) dWheel(root,x,.25,c+d,.22,mat,{rim:.74});
      const a=rbox(root,.1,.12,.75,x+s*(tw/2+.04),.3,c,darkMat,.03); }
    for(let k=0;k<3;k++) dWheel(root,x,I.trF-.06,zr+.8+k*(zf-zr-1.6)/2,.08,mat,{rim:.7});
    sprocketT(root,x,I.trF*.62,zf-.3,.25,12,mat); dWheel(root,x,I.trR*.62,zr+.28,.24,mat,{rim:.75}); return; }
  const r=u==='p40'?.19:.16, z0=zr+1.35, z1=zf-1.35;
  for(const c of [z0,z1]) ruedas4(root,I,x,s,tw,c,r,mat);
  for(let k=0;k<3;k++) dWheel(root,x,I.trF-.06,zr+.95+k*(zf-zr-1.9)/2,.09,mat,{rim:.7});
  sprocketT(root,x,I.trF*.62,zf-.32,u==='p40'?.32:.28,13,mat); dWheel(root,x,I.trR*.6,zr+.32,.26,mat,{rim:.74}); }
function itHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){ const u=I.it, hw=M.W/2, ft=hw-I.trW/2, fy=Math.max(I.trF,I.trR)+.06;
  for(const sx of [-1,1]){ rivetsRow(root,sx*(hw-.005),deck-.1,zr+.3,zf-gz,u==='l6'?9:13); rivetsRow(root,sx*(hw-.005),deck-.45,zr+.3,zf-gz*.6,u==='l6'?8:12); }
  for(let k=0;k<2;k++){ const p=glacisPt(I,deck,gz,zf,k?.92:.08,.02); for(let i=0;i<8;i++) cyl(root,.022,.022,.03,-iw2*.42+i*iw2*.12,p.y,p.z,5,darkMat).rotation.x=Math.PI/2-p.a; }   // remaches del frente
  { const p=glacisPt(I,deck,gz,zf,.2,.06), v=rbox(root,.42,.16,.1,u==='l6'?iw2*.2:-iw2*.22,p.y,p.z,mat,.03); v.rotation.x=p.a; box(v,.28,.025,.03,0,.02,.06,darkMat); }   // visera del conductor
  for(const sx of [-1,1]){ const p=glacisPt(I,deck,gz,zf,.08,.08); cyl(root,.07,.07,.1,sx*iw2*.42,p.y+.05,p.z,8,darkMat).rotation.x=Math.PI/2; }   // faros
  if(u!=='l6') for(let i=0;i<3;i++){ const p=glacisPt(I,deck,gz,zf,.55+i*.12,.04), b=box(root,iw2*.7,.05,.14,0,p.y,p.z,trackMat); b.rotation.x=p.a; }   // eslabones de repuesto
  if(u==='m13'||u==='sem'){ const d=rbox(root,.05,.5,.6,-(hw+.01),deck-.42,.2,mat,.02); cyl(root,.03,.03,.05,-(hw+.04),deck-.42,.38,6,darkMat).rotation.z=Math.PI/2; }   // puerta lateral izquierda
  { const c=cyl(root,.03,.03,L*.5,hw-.02,deck-.15,0,6,darkMat); c.rotation.x=Math.PI/2; box(root,.07,.07,1.1,-(hw-.08),deck+.04,0,_wdMat); }   // cable y pala
  for(const sx of [-1,1]){ const m=cyl(root,.11,.11,.5,sx*ft,fy+.12,zr+.45,10,darkMat); m.rotation.x=Math.PI/2; }   // silenciadores sobre los guardabarros traseros
  box(root,iw2*.6,.03,.8,0,deck+.03,zr+L*.17,darkMat); for(let i=0;i<4;i++) box(root,iw2*.6,.04,.04,0,deck+.05,zr+L*.17-.3+i*.2,mat);   // rejilla del motor
  if(u==='sem'){ const C=I.case; for(const sx of [-1,1]) rivetsRow(root,sx*(C.w/2-.02),deck+C.h*.5,C.z-C.l*.4,C.z+C.l*.4,8);
    rbox(root,.4,.06,.4,.35,deck+C.h+.02,C.z-.3,mat,.02); }                                                    // remaches y escotilla de la casamata
  if(u==='p40') rbox(root,.36,.06,.42,-iw2*.22,deck+.04,zf-gz-.4,mat,.02); }
function itTurret(tur,G,M,I,mat,gy){ const u=I.it, hw=M.tw/2, hl=M.tl/2, th=M.th;
  if(u==='sem'){ rbox(G.gp,.55,.42,.3,0,0,.1,mat,.05); cyl(G.gp,.13,.13,.3,0,0,.35,10,mat).rotation.x=Math.PI/2; return; }   // mantelete del obús 75/18
  if(u!=='p40') for(const sx of [-1,1]) rivetsRow(tur,sx*(hw*.97),th*.5,-hl*.7,hl*.6,u==='l6'?5:7);
  for(const sx of [-1,1]) box(tur,.04,.07,.16,sx*(hw*.96),th*.6,hl*.45,darkMat);                          // visores
  if(u==='l6'){ rbox(G.gp,.4,.3,.18,0,0,.06,mat,.04); cyl(G.gp,.03,.03,.32,.15,-.02,.28,6,darkMat).rotation.x=Math.PI/2; cyl(tur,.22,.22,.05,0,th+.02,-hl*.2,12,mat); return; }
  if(u==='m13'){ const m=cyl(G.gp,.24,.24,.45,0,0,.06,12,mat); m.rotation.z=Math.PI/2; for(const sx of [-1,1]) cyl(G.gp,.025,.025,.3,sx*.2,-.12,.25,6,darkMat).rotation.x=Math.PI/2;   // mantelete redondo y dos Breda
    for(const sx of [-1,1]) rbox(tur,.4,th*.7,.05,sx*hw*.3,th*.45,-hl-.01,mat,.02);                            // puertas traseras
    rbox(tur,.45,.06,.45,-hw*.2,th+.03,-hl*.15,mat,.02); return; }
  rbox(G.gp,.7,.45,.28,0,0,.1,mat,.05); cyl(G.gp,.03,.03,.1,.24,-.04,.28,8,darkMat).rotation.x=Math.PI/2;   // P26/40
  cyl(tur,.26,.26,.06,-hw*.25,th+.02,-hl*.2,12,mat); box(tur,.12,.07,.1,hw*.35,th+.05,hl*.3,darkMat); const a=cyl(tur,.012,.012,1.6,hw*.6,th+.8,-hl*.6,4,darkMat); }
DET.it={gear:itGear,hull:itHull,tur:itTurret};

function jpGear(root,I,x,s,tw,zf,zr,mat){ const u=I.jp, so=x+s*(tw/2+.08);
  if(u==='hago'||u==='tase'){ const r=.29, c=[zr+1.05,zf-1.2];
    for(const cc of c){ for(const d of [-.33,.33]) dWheel(root,x,r+.03,cc+d,r,mat,{rim:.74}); const b=box(root,.08,.1,.75,x+s*(tw/2+.04),r+.05,cc,darkMat); }
    spring(root,so,r+.2,(c[0]+c[1])/2,c[1]-c[0]-.5);                                                          // resorte horizontal entre los dos bogies
    for(let k=0;k<2;k++) dWheel(root,x,I.trF-.06,zr+1.1+k*(zf-zr-2.3),.08,mat,{rim:.7});
    sprocketT(root,x,I.trF*.62,zf-.3,.26,12,mat); dWheel(root,x,.3,zr+.32,.26,mat,{rim:.75}); return; }   // tensora baja atrás
  const r=.27, z0=zr+.95, z1=zf-1.05, zs=[z0,z0+(z1-z0)*.33-.2,z0+(z1-z0)*.33+.2,z0+(z1-z0)*.67-.2,z0+(z1-z0)*.67+.2,z1];
  for(const z of zs) dWheel(root,x,r+.03,z,r,mat,{rim:.74});
  for(const k of [0,1]) spring(root,so,r+.22,k?(zs[3]+zs[5])/2+.1:(zs[0]+zs[2])/2-.1,(z1-z0)*.36);
  for(let k=0;k<(I.ret||3);k++) dWheel(root,x,I.trF-.06,z0+(z1-z0)*(k+.5)/(I.ret||3),.09,mat,{rim:.7});
  sprocketT(root,x,I.trF*.62,zf-.32,.28,12,mat); dWheel(root,x,I.trR*.6,zr+.32,.26,mat,{rim:.75}); }
function jpHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){ const u=I.jp, hw=M.W/2, ft=hw-I.trW/2, fy=Math.max(I.trF,I.trR)+.06, riv=u==='hago'||u==='chiha'||u==='tase';
  if(riv) for(const sx of [-1,1]){ rivetsRow(root,sx*(hw-.005),deck-.1,zr+.3,zf-gz,12); rivetsRow(root,sx*(hw-.005),deck-.45,zr+.3,zf-gz*.6,11); }
  { const p=glacisPt(I,deck,gz,zf,.25,.06), v=rbox(root,.4,.16,.12,u==='hago'?iw2*.22:-iw2*.22,p.y,p.z,mat,.03); v.rotation.x=p.a; box(v,.26,.025,.03,0,.02,.07,darkMat); }   // visor del conductor
  if(u==='hago'){ rbox(root,.6,.32,.5,iw2*.22,deck+.1,zf-gz-.2,mat,.06); }                                // cabina del conductor que sobresale (Ha-Go)
  { const p=glacisPt(I,deck,gz,zf,.08,.08); cyl(root,.07,.07,.1,-iw2*.4,p.y+.05,p.z,8,darkMat).rotation.x=Math.PI/2; }   // faro
  for(const sx of [-1,1]){ const q=glacisPt(I,deck,gz,zf,.96,.05), k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.7); k.position.set(sx*iw2*.35,q.y,q.z); k.rotation.y=Math.PI/2; root.add(k); }
  { const ex=cyl(root,.09,.09,L*.42,hw-.1,fy+.12,zr+L*.28,10,darkMat); ex.rotation.x=Math.PI/2; box(root,.24,.04,L*.44,hw-.1,fy+.24,zr+L*.28,mat); }   // silenciador largo sobre el guardabarros derecho
  box(root,iw2*.6,.03,.8,0,deck+.03,zr+L*.18,darkMat); for(let i=0;i<4;i++) box(root,iw2*.6,.04,.04,0,deck+.05,zr+L*.18-.3+i*.2,mat);
  { const c=cyl(root,.03,.03,L*.5,-(hw-.02),deck-.15,0,6,darkMat); c.rotation.x=Math.PI/2; box(root,.07,.07,1.1,-(hw-.12),deck+.04,-.1,_wdMat); }
  if(u!=='hago'&&u!=='tase') for(const sx of [-1,1]) rbox(root,I.trW*.7,.25,.6,sx*ft*.98,fy+.12,zf-1.2,mat,.03); }
function jpTurret(tur,G,M,I,mat,gy){ const u=I.jp, hw=M.tw/2, hl=M.tl/2, th=M.th;
  if(u==='tase'){ rbox(G.gp,.75,.6,.05,0,.15,.05,mat,.02); return; }                                         // escudo del 20 mm
  if(u==='hago'||u==='chiha') for(const sx of [-1,1]) rivetsRow(tur,sx*(hw*.97),th*.5,-hl*.6,hl*.6,6);
  for(const sx of [-1,1]) box(tur,.04,.07,.15,sx*(hw*.97),th*.6,hl*.4,darkMat);
  // antena en herradura alrededor de la torre (Chi-Ha, Chi-He)
  if(u==='chiha'||u==='chihe'){ const g=new THREE.TorusGeometry(hw+.22,.015,4,24,Math.PI*1.3), a=new THREE.Mesh(g,darkMat); a.rotation.x=Math.PI/2; a.rotation.z=Math.PI*.85; a.position.set(0,th*.75,-hl*.1); tur.add(a);
    for(const ang of [.3,1.6,2.9]) cyl(tur,.012,.012,.25,Math.cos(Math.PI*.85+ang)*(hw+.15),th*.65,-hl*.1-Math.sin(Math.PI*.85+ang)*(hw+.15),4,darkMat); }
  mgMount(tur,hw*.5,th*.5,-hl+.02,{face:Math.PI,ball:.09,mat,yaw:[-.4,.4],pitch:[-.15,.25],seat:['commander','loader','gunner']});   // ametralladora trasera de la torre
  if(u==='hago'){ rbox(G.gp,.35,.28,.16,0,0,.05,mat,.05); return; }
  if(u==='chinu'){ rbox(G.gp,.75,.55,.3,0,0,.1,mat,.05); rbox(tur,.9,th*.65,.06,0,th*.45,-hl-.02,mat,.03); box(tur,.12,.07,.1,hw*.35,th+.05,hl*.3,darkMat); return; }   // Chi-Nu: puerta trasera grande
  rbox(G.gp,.5,.38,.22,0,0,.08,mat,.05); }
DET.jp={gear:jpGear,hull:jpHull,tur:jpTurret};

function frGear(root,I,x,s,tw,zf,zr,mat){ const u=I.fr, so=x+s*(tw/2+.08);
  if(u==='h39'){ const z0=zr+1.0, z1=zf-1.05;
    for(let b=0;b<3;b++){ const c=z0+(z1-z0)*b/2; for(const d of [-.24,.24]) dWheel(root,x,.25,c+d,.22,mat,{rim:.72});
      for(const d of [-1,1]){ const a=box(root,.07,.06,.4,x+s*(tw/2+.04),.4,c+d*.12,darkMat); a.rotation.x=d*.7; } spring(root,so,.6,c,.45,.05); }   // tijera con resorte horizontal
    for(let k=0;k<2;k++) dWheel(root,x,I.trF-.06,zr+1.3+k*(zf-zr-2.6),.09,mat,{rim:.7});
    sprocketT(root,x,I.trF*.62,zf-.3,.27,13,mat); dWheel(root,x,I.trR*.62,zr+.3,.25,mat,{rim:.75}); return; }
  if(u==='s35'){ const z0=zr+.85, z1=zf-1.05; for(let i=0;i<9;i++) dWheel(root,x,.22,z0+(z1-z0)*i/8,.19,mat,{rim:.72});
    sprocketT(root,x,I.trR*.62,zr+.34,.3,14,mat); dWheel(root,x,I.trF*.62,zf-.34,.28,mat,{rim:.75}); return; }
  // B1 bis: 16 ruedas chicas en 3 bogies grandes con resortes, tapadas por el faldón (se ven abajo)
  for(let i=0;i<14;i++) dWheel(root,x,.2,zr+.85+i*(zf-zr-1.7)/13,.16,mat,{rim:.7});
  sprocketT(root,x,I.trR*.75,zr+.38,.4,16,mat); dWheel(root,x,I.trF*.75,zf-.4,.36,mat,{rim:.75}); }
function frHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){ const u=I.fr, hw=M.W/2, ft=hw-I.trW/2, fy=Math.max(I.trF,I.trR)+.06;
  if(u==='b1'){ for(const sx of [-1,1]){ for(let k=0;k<5;k++) box(root,.05,.3,.36,sx*(hw+.005),I.trH*.45,zr+1.0+k*(L-2)/4,darkMat);   // bocas para el barro del faldón
      box(root,.04,.04,L-1.2,sx*(hw+.01),I.trH*.75,0,darkMat); }
    { const d=rbox(root,.05,.65,.55,hw+.02,deck-.55,.3,mat,.03); cyl(root,.03,.03,.05,hw+.05,deck-.55,.1,6,darkMat).rotation.z=Math.PI/2; }   // puerta del costado derecho
    { const p=glacisPt(I,deck,gz,zf,.55,.0), m=rbox(root,.42,.42,.35,iw2*.28,p.y-.25,zf-.1,mat,.06), b=cyl(root,.08,.08,.9,iw2*.28,p.y-.25,zf+.35,10,darkMat); b.rotation.x=Math.PI/2; }   // obús de 75 mm en el casco
    { const p=glacisPt(I,deck,gz,zf,.25,.05), v=rbox(root,.5,.3,.25,-iw2*.2,p.y+.05,p.z,mat,.04); box(v,.3,.03,.03,0,.06,.13,darkMat); }   // puesto del conductor
    box(root,iw2*.7,.03,1.1,0,deck+.03,zr+L*.2,darkMat); for(let i=0;i<6;i++) box(root,iw2*.7,.04,.04,0,deck+.05,zr+L*.2-.45+i*.18,mat);   // rejillas del motor
    box(root,.6,.04,.04,-hw*.45,deck+.06,zr+.15,darkMat); return; }
  // H39 y S35: cascos fundidos de cantos redondeados
  { const p=glacisPt(I,deck,gz,zf,.3,.06), v=rbox(root,.45,.16,.14,-iw2*.2,p.y,p.z,mat,.05); v.rotation.x=p.a; box(v,.3,.025,.03,0,.02,.08,darkMat); }
  for(const sx of [-1,1]){ const p=glacisPt(I,deck,gz,zf,.08,.08); cyl(root,.065,.065,.1,sx*iw2*.42,p.y+.05,p.z,8,darkMat).rotation.x=Math.PI/2; }
  if(u==='s35') for(const sx of [-1,1]){ for(let k=0;k<4;k++) box(root,.05,.18,.3,sx*(hw-.02+.08),I.trH*.62,zr+1.1+k*(L-2.2)/3,darkMat); }   // bocas del faldón
  { const c=cyl(root,.03,.03,L*.5,hw-.02,deck-.15,0,6,darkMat); c.rotation.x=Math.PI/2; box(root,.07,.07,1.0,-(hw-.08),deck+.04,0,_wdMat); }
  { const m=cyl(root,.12,.12,.55,0,deck-.35,zr-.12,10,darkMat); m.rotation.z=Math.PI/2; }                   // silenciador atrás
  if(u==='h39') box(root,.08,.6,.08,-iw2*.3,deck+.25,zr+.1,darkMat);                                          // cola para cruzar trincheras (algunos H39)
  box(root,iw2*.6,.03,.8,0,deck+.03,zr+L*.18,darkMat); }
function frTurret(tur,G,M,I,mat,gy){ const u=I.fr, hw=M.tw/2, hl=M.tl/2, th=M.th;
  // torre APX (H39, S35, B1 bis): fundida, con la cúpula PPL y la puerta trasera que el comandante bajaba para sentarse
  rbox(G.gp,.42,.34,.2,0,0,.06,mat,.06); cyl(G.gp,.028,.028,.3,.17,-.03,.26,6,darkMat).rotation.x=Math.PI/2;
  rbox(tur,.55,th*.6,.06,0,th*.42,-hl-.01,mat,.03); for(const sx of [-1,1]) box(tur,.04,.07,.15,sx*(hw*.95),th*.55,hl*.3,darkMat);
  if(u==='b1') cyl(tur,.012,.012,1.4,hw*.6,th+.7,-hl*.5,4,darkMat); }
DET.fr={gear:frGear,hull:frHull,tur:frTurret};

function cnGear(root,I,x,s,tw,zf,zr,mat){ for(const c of [zr+1.3,zf-1.3]){ for(const pc of [-.3,.3]){ for(const d of [-.15,.15]) dWheel(root,x,.19,c+pc+d,.15,mat,{rim:.7});
      rbox(root,.1,.16,.5,x+s*(tw/2+.04),.27,c+pc,darkMat,.03); } leaf(root,x+s*(tw/2+.07),.5,c,1.05); }     // Vickers: bogies dobles con ballesta
  for(let k=0;k<4;k++) dWheel(root,x,I.trF-.06,zr+.9+k*(zf-zr-1.8)/3,.09,mat,{rim:.7});
  sprocketT(root,x,I.trF*.62,zf-.3,.26,12,mat); dWheel(root,x,I.trR*.62,zr+.3,.25,mat,{rim:.75}); }
function cnHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){ const hw=M.W/2;
  for(const sx of [-1,1]){ rivetsRow(root,sx*(hw-.005),deck-.1,zr+.3,zf-gz,12); rivetsRow(root,sx*(hw-.005),deck-.42,zr+.3,zf-gz*.6,11); }
  { const p=glacisPt(I,deck,gz,zf,.3,.06), v=rbox(root,.42,.18,.14,iw2*.22,p.y,p.z,mat,.03); v.rotation.x=p.a; box(v,.28,.025,.03,0,.02,.08,darkMat); }
  { const p=glacisPt(I,deck,gz,zf,.08,.08); cyl(root,.07,.07,.1,-iw2*.4,p.y+.05,p.z,8,darkMat).rotation.x=Math.PI/2; }
  box(root,iw2*.65,.03,.9,0,deck+.03,zr+L*.2,darkMat); for(let i=0;i<5;i++) box(root,iw2*.65,.04,.04,0,deck+.05,zr+L*.2-.36+i*.18,mat);   // rejilla del motor Armstrong Siddeley
  { const m=cyl(root,.11,.11,.6,-iw2*.2,deck-.3,zr-.12,10,darkMat); m.rotation.z=Math.PI/2; } }
function cnTurret(tur,G,M,I,mat,gy){ const hw=M.tw/2, hl=M.tl/2, th=M.th;
  rbox(G.gp,.42,.32,.18,0,0,.06,mat,.05); cyl(G.gp,.03,.03,.32,.17,-.02,.26,6,darkMat).rotation.x=Math.PI/2;
  for(const sx of [-1,1]) rivetsRow(tur,sx*(hw*.97),th*.5,-hl*.6,hl*.6,6); cyl(tur,.22,.22,.05,-hw*.25,th+.02,-hl*.1,12,mat); }
DET.cn={gear:cnGear,hull:cnHull,tur:cnTurret};

/* ---------- Ametralladoras (pedido de Sebastián: la del casco quedaba en el aire y todas tienen que tirar) ----------
   placeBowMG: tira un rayo desde adelante contra el casco (solo las piezas grandes, sin orugas) y pone la rótula y el caño
   justo sobre el blindaje, a 40 % de la altura del frente. Deja t.bowMG (apunta adelante) y t.bowMuz (boca).
   mgMuzzle: boca de una ametralladora montada (antiaérea, .50, DShK) para que dispare con la coaxial (realismo.js, extraMG). */
const _bmgBall=new THREE.SphereGeometry(.11,10,8), shTurMG={t:null};
function mgMuzzle(parent,x,y,z){ const o=new THREE.Object3D(); o.position.set(x,y,z); parent.add(o); return o; }
// Ametralladora montada con su propio giro (pedido de Sebastián: todas funcionan y cada una gira lo que su montaje permite; ametralladoras.js
// las apunta y las dispara). base fija (o.face = hacia dónde mira en reposo, o.tilt) → yg (gira, límites o.yaw) → pg (sube/baja, o.pitch) → caño.
// o.seat = tripulantes que la pueden usar; o.ball = rótula de ese radio; o.post = soporte; o.cal ≥ 11 = pesada.
function mgMount(parent,x,y,z,o={}){ const t=shTurMG.t, k=(o.cal||7.62)>=11?1.45:1, L=o.len||(k>1?1.0:.7);
  const base=new THREE.Group(); base.position.set(x,y,z); base.rotation.set(o.tilt||0,o.face||0,0,'YXZ'); parent.add(base);
  if(o.post) cyl(base,.03,.035,o.post,0,-o.post/2-.06,0,6,darkMat);
  const yg=new THREE.Group(); base.add(yg); const pg=new THREE.Group(); yg.add(pg);
  if(o.ball){ const b=new THREE.Mesh(_bmgBall,o.mat||darkMat); b.scale.set(o.ball/.11,o.ball/.11,o.ball/.11*.75); b.castShadow=true; pg.add(b); }
  else { box(pg,.07*k,.09*k,.34*k,0,0,-.02,darkMat); if(o.box!==false) box(pg,.1*k,.12*k,.17*k,.09*k,-.03,0,_shGreenBox); }
  const st=o.ball?Math.min(.12,o.ball*.45):.12, c=cyl(pg,.017*k,.017*k,L+.12-st,0,.01,st+(L+.12-st)/2,6,darkMat); c.rotation.x=Math.PI/2; c.userData.lodDet=1;   /* de lejos se oculta con el resto del arma (antes quedaba el caño flotando) */ // en rótula el caño sale de adentro de la bocha (antes quedaba separado)
  if(k>1){ const j=cyl(pg,.03,.03,L*.4,0,.01,.14+L*.2,8,darkMat); j.rotation.x=Math.PI/2; }
  if(o.shield) box(pg,.42,.28,.02,0,.05,.22,o.mat||darkMat);
  const muz=new THREE.Object3D(); muz.position.set(0,.01,L+.14); pg.add(muz);
  const M={base,yg,pg,muz,post:o.post,yaw:o.yaw||[0,0],pitch:o.pitch||[-.12,.2],seat:o.seat||['commander'],cal:o.cal||7.62,belt:250,belts:o.belts??3,heat:0,lock:false,rel:0,y:0,p:0,can:false,err:9};
  if(t&&!t.T.static){ (t.mgs=t.mgs||[]).push(M); if(typeof TRIP!=='undefined'&&TRIP.arma) TRIP.arma(M,t,o,L); if(o.post&&o.op!==false) M.op=mgOperator(t,yg,M); } return M; }
// Tirador de una ametralladora de pivote (pedido de Sebastián): se maneja desde afuera, así que el que la tira asoma de la escotilla
// (o está parado en la torre abierta), detrás del arma y girando con ella. En torres cerradas se ve solo mientras tira (ametralladoras.js).
function crewFig(t,o={}){ let P; try{ P=personMesh({kind:'crew',ab:o.ab,te:t.T.era||5,team:t.team,nat:(t.crew&&t.crew.nation)||t.T.nation}); }catch(e){ return null; }
  const p=P.parts; if(p.wep) p.wep.visible=false; P.g.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.userData.crewFig=1; } }); return P; }
function mgOperator(t,yg,M){ const P=crewFig(t); if(!P) return null; const p=P.parts, b=M.base, par=b.parent;
  // parado en la escotilla (o en el piso de la torre abierta) al lado del pivote, del lado del centro de la torre, con la cintura en el techo;
  // gira el cuerpo hacia donde apunta el arma (crewVis en ametralladoras.js)
  const d=Math.hypot(b.position.x,b.position.z)||1, k=Math.min(.38,d*.8), post=M.post||.3;
  P.g.position.set(b.position.x-b.position.x/d*k,b.position.y-post-.06-.9,b.position.z-b.position.z/d*k); par.add(P.g);
  p.armL.rotation.x=p.armR.rotation.x=-1.05; p.armL.rotation.z=-.12; p.armR.rotation.z=.12;          // manos en las empuñaduras
  P.g.visible=false; (t.deco||(t.deco=[])).push(P.g); return {P,seat:M.seat}; }
// Tripulación a la vista en las torres abiertas: el apuntador a la izquierda del cañón, el cargador a la derecha y el jefe atrás
// (si la torre tiene ametralladora de pivote, el jefe es el que la tira y está siempre parado).
function openCrew(t,tur,M,I){ if(!t||t.T.static) return; const hw=M.tw/2, hl=M.tl/2, h=M.th, L=t.crewFig=t.crewFig||[];
  const add=(seat,x,y,z,ry,arms)=>{ const P=crewFig(t); if(!P) return; P.g.position.set(x,y,z); P.g.rotation.y=ry; tur.add(P.g);
    if(arms){ P.parts.armL.rotation.x=arms[0]; P.parts.armR.rotation.x=arms[1]; } (t.deco||(t.deco=[])).push(P.g); L.push({P,seat}); };
  const aa=t.T&&t.T.aa;
  add('gunner',-hw*.5,h-1.62,aa?-hl*.15:hl*.12,aa?.35:.15,[-.9,-.6]);                                 // apuntador, agachado en la mira
  add('loader',hw*.48,h-1.45,-hl*.2,-.5,[-.5,-1.1]);                                                 // cargador
  const ops=(t.mgs||[]).filter(m=>m.op&&m.base.parent===tur);
  if(ops.length) ops.forEach(m=>{ m.op.always=1; m.op.P.g.visible=true; }); else add('commander',hw*.1,h-1.35,-hl*.62,0,[-.2,-.3]); }
const MG_AA={yaw:[-Math.PI,Math.PI],pitch:[-.35,1.15]};
function placeBowMG(t,root,I,mat,deck,zf){
  root.updateMatrixWorld(true);
  const big=root.children.filter(o=>{ if(!o.isMesh||!o.visible||Array.isArray(o.material)||o.material===darkMat||!o.geometry) return false;
    if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); return o.geometry.boundingSphere.radius>1; });
  const y=deck-Math.max(.15,((I.sideH??.6)-.1)*.4), rc=new THREE.Raycaster(new THREE.Vector3(I.bmg,y,zf+4),new THREE.Vector3(0,0,-1),0,10);
  const h=rc.intersectObjects(big,false)[0]; if(!h) return;
  const n=h.face.normal.clone().transformDirection(h.object.matrixWorld), p=h.point.clone().addScaledVector(n,-.03);
  const M=mgMount(root,p.x,p.y,p.z,{ball:.11,mat,yaw:[-.42,.42],pitch:[-.2,.26],len:.42,seat:['mg1','codriver']});   // rótula: ±24° de costado, −11°/+15°
  t.bowMG=M.pg; }

// ---- TAM y TAM 2C-A2 (m.w2.det='tam', I.tam = 'tam'|'2c'); datos de Tank Encyclopedia y del programa de Elbit ----
// Casco del Marder: glacis muy inclinado (75°) y largo con el motor adelante a la derecha y el conductor a la izquierda, costados inclinados
// 32°, torre soldada en cuña bien atrás. 6 pares de ruedas con goma y barras de torsión, 3 rodillos, motriz adelante y tensora atrás.
// Cañón de 105 mm sin freno de boca con el evacuador en el medio; 4 lanzagranadas Wegmann a cada lado. El 2C-A2 suma faldones, manga
// térmica en el cañón, cámara térmica del conductor, mira panorámica del jefe (COAPS de Elbit), canasto atrás de la torre y la APU atrás.
function tamGear(root,I,x,s,tw,zf,zr,mat){ const r=.33, z0=zf-1.05, z1=zr+.95;
  for(let i=0;i<6;i++){ const z=z0+(z1-z0)*i/5; dualW(root,x,r+.03,z,r,mat,tw*.22); const a=box(root,.08,.09,.5,x-s*(tw/2+.03),r+.12,z-.22,darkMat); a.rotation.x=-.45; }   // brazo de torsión
  for(let k=0;k<3;k++) dWheel(root,x,I.trF-.06,z0+(z1-z0)*(k*.4+.1),.1,mat,{rim:.7});
  sprocketT(root,x,I.trF*.62,zf-.36,.3,13,mat); dualW(root,x,I.trR*.62,zr+.36,.27,mat,tw*.22);
  if(I.tam==='2c'){ const so=x+s*(tw/2+.05);                                                                        // faldones del 2C (tapan el tramo de arriba)
    for(let k=0;k<5;k++){ const zc=zf-1.0-k*(zf-zr-1.6)/4.6; rbox(root,.05,.42,(zf-zr-1.7)/5-.04,so,I.trF-.1,zc-(zf-zr-1.7)/10,mat,.01); }
    box(root,.06,.05,zf-zr-1.6,so,I.trF+.1,-.2,darkMat); } }
function tamHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){ const hw=M.W/2, two=I.tam==='2c';
  // conductor a la izquierda: escotilla y episcopios; 2C: caja de la cámara térmica adelante
  { const p=glacisPt(I,deck,gz,zf,.12,.04), h=cyl(root,.3,.3,.06,-iw2*.28,p.y+.02,p.z-.15,14,mat); for(let k=0;k<3;k++){ const e=box(root,.14,.08,.08,-iw2*.28+(k-1)*.17,p.y+.06,p.z+.18,darkMat); e.rotation.x=p.a*.6; } }
  if(two){ const p=glacisPt(I,deck,gz,zf,.35,.1), c=rbox(root,.28,.22,.3,-iw2*.28,p.y,p.z,darkMat,.03); c.rotation.x=p.a; box(c,.14,.1,.02,0,0,.16,_shLensMat()); }
  // motor adelante a la derecha: rejillas de entrada y salida en el glacis y el techo; escape al costado derecho
  for(let k=0;k<2;k++){ const p=glacisPt(I,deck,gz,zf,.25+k*.38,.02), g=box(root,iw2*.42,.03,.55,iw2*.2,p.y,p.z,darkMat); g.rotation.x=p.a;
    for(let i=0;i<5;i++){ const b=box(g,iw2*.42,.03,.03,0,.025,-.22+i*.11,mat); } }
  { const e=rbox(root,.5,.3,.22,hw-.18,deck-.32,zf-gz-.4,darkMat,.04); for(let i=0;i<4;i++) box(root,.04,.22,.02,hw-.02,deck-.32,zf-gz-.5+i*.07,mat); }
  // faros con protector y espejos, ganchos
  for(const sx of [-1,1]){ const p=glacisPt(I,deck,gz,zf,.94,.06); cyl(root,.08,.08,.12,sx*(iw2/2-.05),p.y+.08,p.z,10,darkMat).rotation.x=Math.PI/2; const g=new THREE.Mesh(_shGuard,darkMat); g.position.set(sx*(iw2/2-.05),p.y+.1,p.z+.06); root.add(g);
    cyl(root,.015,.015,.4,sx*(hw-.05),deck+.2,zf-gz+.2,4,darkMat); box(root,.12,.16,.03,sx*(hw-.05),deck+.42,zf-gz+.2,darkMat);
    const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.8); k.position.set(sx*iw2*.36,.62,zf-.05); k.rotation.y=Math.PI/2; root.add(k); }
  // costados: herramientas, eslabones de repuesto y cables
  for(const sx of [-1,1]){ box(root,.06,.08,1.3,sx*(hw-.06),deck-.12,-.2,sx>0?darkMat:_wdMat); for(let k=0;k<3;k++) box(root,.05,.12,.3,sx*(hw-.04),deck-.32,zr+1.2+k*.34,trackMat);
    const c=cyl(root,.03,.03,L*.5,sx*(hw-.1),deck-.48,.3,6,darkMat); c.rotation.x=Math.PI/2; }
  if(I.tam==='vctp'){ vctpHull(root,M,I,mat,iw2,deck,gz,zf,zr,L); return; }
  // atrás: dos tanques de combustible de 200 l y, en el 2C, la APU
  for(const sx of [-1,1]){ const d=cyl(root,.25,.25,.95,sx*.6,deck-.5,zr-.27,14,mat); d.rotation.z=Math.PI/2; for(const dx of [-.3,.3]) cyl(root,.26,.26,.04,sx*.6+dx,deck-.5,zr-.27,14,darkMat).rotation.z=Math.PI/2; box(root,.06,.5,.08,sx*1.12,deck-.55,zr-.1,darkMat); }
  if(two){ const a=rbox(root,.7,.45,.45,0,deck-.05,zr+.05,mat,.04); for(let i=0;i<4;i++) box(root,.5,.03,.02,0,deck+.18,zr-.1+i*.08,darkMat); }
  box(root,iw2*.5,.03,.6,-iw2*.2,deck+.02,zr+.9,darkMat); }
let _tamLens=null; const _shLensMat=()=>_tamLens||(_tamLens=new THREE.MeshLambertMaterial({color:0x1a2a33,emissive:0x0a1218}));
function tamTurret(tur,G,M,I,mat,gy){ if(I.tam==='vctp') return vctpTurret(tur,G,M,I,mat,gy); const hw=M.tw/2, hl=M.tl/2, th=M.th, two=I.tam==='2c';
  // mantelete y cañón: evacuador en el medio y, en el 2C, manga térmica en tramos
  rbox(G.gp,.95,.55,.32,0,-.02,.12,mat,.06); cyl(G.gp,.028,.028,.35,-.3,-.05,.3,6,darkMat).rotation.x=Math.PI/2;                // coaxial a la izquierda
  { const e=cyl(G.barrel,M.gr*1.75,M.gr*1.75,.62,0,0,M.gl*.52,12,darkMat); e.rotation.x=Math.PI/2; }
  if(two) for(let k=0;k<4;k++){ const zz=.55+k*(M.gl*.95-.55)/4; if(Math.abs(zz-M.gl*.52)<.5) continue; const sl=cyl(G.barrel,M.gr*1.35,M.gr*1.35,(M.gl*.95-.55)/4-.06,0,0,zz+(M.gl*.95-.55)/8,10,mat); sl.rotation.x=Math.PI/2; }
  // techo: mira del apuntador a la derecha adelante, periscopio PERI del jefe, cúpula con 8 episcopios, escotilla del cargador
  { const b=rbox(tur,.36,.3,.42,hw*.45,th+.12,hl*.35,mat,.03); box(b,.22,.12,.02,0,.04,.22,_shLensMat()); }
  rbox(tur,.3,.32,.32,hw*.42,th+.14,-hl*.05,mat,.04);
  cyl(tur,.36,.38,.2,hw*.42,th+.08,-hl*.42,16,mat); for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; const e=box(tur,.1,.07,.05,hw*.42+Math.sin(a)*.37,th+.13,-hl*.42+Math.cos(a)*.37,darkMat); e.rotation.y=a; }
  cyl(tur,.3,.3,.06,-hw*.4,th+.03,-hl*.3,14,mat); box(tur,.12,.08,.1,-hw*.4,th+.08,-hl*.05,darkMat);
  mgMount(tur,hw*.42+.32,th+.5,-hl*.42,{post:.3,...MG_AA,seat:['commander']});   // MAG en la cúpula
  // lanzagranadas Wegmann: 4 por lado en las caras delanteras
  for(const sx of [-1,1]) for(let k=0;k<4;k++){ const l=cyl(tur,.05,.05,.32,sx*(hw*.78+.04),th*.45+(k%2)*.12,hl*.32+(k>>1)*.16,8,darkMat); l.rotation.z=sx*1.1; l.rotation.x=-.5; }
  // atrás: antenas y, en el 2C, canasto, mira panorámica COAPS en su mástil y estación meteorológica
  for(const sx of [-1,1]) cyl(tur,.012,.012,2.2,sx*hw*.6,th+1.1,-hl*.85,4,darkMat);
  if(two){ const bk=new THREE.Group(); bk.position.set(0,th*.55,-hl-.35); tur.add(bk);
    box(bk,M.tw*.82,.04,.7,0,-.25,0,darkMat); for(const sx of [-1,1]) box(bk,.04,.5,.7,sx*M.tw*.41,0,0,darkMat); box(bk,M.tw*.82,.5,.04,0,0,-.35,darkMat); for(let k=0;k<5;k++) box(bk,M.tw*.82,.03,.03,0,-.1+k*.08,-.35,darkMat);
    rbox(bk,M.tw*.6,.32,.5,0,-.08,.02,_wdMat,.06);                                                                               // mochilas y lonas
    cyl(tur,.07,.09,.42,-hw*.15,th+.21,-hl*.55,10,mat); const h=rbox(tur,.36,.3,.34,-hw*.15,th+.57,-hl*.55,mat,.05); box(h,.24,.14,.02,0,.02,.18,_shLensMat()); box(h,.24,.14,.02,0,.02,-.18,_shLensMat());
    cyl(tur,.015,.015,.6,hw*.15,th+.3,-hl*.85,4,darkMat); cyl(tur,.06,.06,.06,hw*.15,th+.62,-hl*.85,8,darkMat); } }
DET.tam={gear:tamGear,hull:tamHull,tur:tamTurret};

// VCTP: el mismo casco del Marder/TAM con la torre biplaza en el medio (Oerlikon KAD de 20 mm), 4 Wegmann a cada lado del casco,
// troneras para la infantería, la ametralladora a control remoto atrás y la puerta trasera chica.
function vctpHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){ const hw=M.W/2;
  for(const sx of [-1,1]){ for(let k=0;k<4;k++){ const l=cyl(root,.05,.05,.3,sx*(hw-.12),deck+.12+(k%2)*.1,zf-gz-.6-(k>>1)*.14,8,darkMat); l.rotation.z=sx*1.0; l.rotation.x=-.4; }
    for(let k=0;k<2;k++){ const b=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),mat); b.position.set(sx*(hw-.2),deck-.25,-.6-k*1.1); root.add(b); } }   // troneras de bola
  { const d=rbox(root,.8,.85,.06,0,deck-.6,zr+.02,mat,.03); cyl(root,.04,.04,.06,.3,deck-.6,zr-.02,6,darkMat).rotation.x=Math.PI/2; }   // puerta trasera
  { cyl(root,.2,.22,.18,0,deck+.09,zr+.7,12,mat); mgMount(root,0,deck+.32,zr+.75,{face:Math.PI,post:.12,op:false,yaw:[-Math.PI,Math.PI],pitch:[-.2,.9],shield:1,mat,seat:['gunner','commander']}); }   // MAG a control remoto atrás (gira entera)
  for(let k=0;k<4;k++){ const h=rbox(root,.6,.05,.55,(k%2?-1:1)*iw2*.22,deck+.03,zr+1.6+(k>>1)*.7,mat,.02); } }                             // escotillas de la infantería
function vctpTurret(tur,G,M,I,mat,gy){ const hw=M.tw/2, hl=M.tl/2, th=M.th;
  rbox(G.gp,.42,.32,.3,0,0,.08,mat,.05); { const r=cyl(G.barrel,M.gr*1.8,M.gr*1.8,.5,0,0,.4,10,darkMat); r.rotation.x=Math.PI/2; const fh=cyl(G.barrel,M.gr*1.5,M.gr*1.2,.18,0,0,M.gl-.05,8,darkMat); fh.rotation.x=Math.PI/2; }   // cuna y apagallamas del 20 mm
  cyl(G.gp,.025,.025,.35,.22,-.04,.25,6,darkMat).rotation.x=Math.PI/2;
  for(const sx of [-1,1]){ cyl(tur,.26,.26,.06,sx*hw*.45,th+.03,-hl*.15,14,mat); for(let k=0;k<3;k++){ const e=box(tur,.1,.07,.05,sx*hw*.45+(k-1)*.14,th+.08,hl*.2,darkMat); } }   // dos escotillas con periscopios
  { const b=rbox(tur,.24,.24,.3,hw*.45,th+.12,hl*.5,mat,.03); box(b,.16,.1,.02,0,.03,.16,_shLensMat()); }                                    // mira
  rbox(tur,.12,.18,.18,hw*.92,th*.55,hl*.55,darkMat,.02);                                                                                  // tapa para expulsar las vainas
  cyl(tur,.012,.012,2,-hw*.6,th+1,-hl*.8,4,darkMat); }

// ---- T-55 / T-55AM (m.w2.det='t55', I.t55 = 'am' para el blindaje agregado) ----
// 5 ruedas grandes de 830 mm sin rodillos de retorno (con más espacio entre la 1.ª y la 2.ª), motriz atrás y tensora adelante. Casco soldado
// con glacis a 60°, tabla rompeolas en V, escotilla del conductor a la izquierda, tanques de combustible en el guardabarros derecho, cajones a la
// izquierda, escape a la izquierda atrás, dos tambores de 200 l y el tronco para desatascarse en la popa. Torre fundida en cúpula con el
// reflector infrarrojo L-2 a la derecha del cañón, cúpula del jefe con el reflector OU-3 y la DShK en la escotilla del cargador.
// T-55AM: bloques "ceja" (BDD) en el frente de la torre, chapa extra en el glacis, faldones de goma, telémetro láser arriba del mantelete y lanzahumos.
function t55Gear(root,I,x,s,tw,zf,zr,mat){ const r=.41, zs=[zf-1.05,zf-2.3,zf-3.25,zf-4.2,zf-5.15];
  for(const z of zs) dWheel(root,x,r+.02,z,r,mat,{rim:.82,holes:0});
  sprocketT(root,x,I.trR*.6,zr+.34,.33,13,mat); dWheel(root,x,I.trF*.6,zf-.34,.3,mat,{rim:.78});
  if(I.t55==='am'){ const so=x+s*(tw/2+.04); for(let k=0;k<6;k++) box(root,.03,.5,(zf-zr-1.4)/6-.05,so,I.trF-.12,zf-.75-(k+.5)*(zf-zr-1.4)/6,_t55Rub()); } }
let _t55R=null; const _t55Rub=()=>_t55R||(_t55R=new THREE.MeshLambertMaterial({color:0x2a2a28}));
function t55Hull(root,M,I,mat,iw2,deck,gz,zf,zr,L){ const hw=M.W/2, ft=hw-I.trW/2, fy=Math.max(I.trF,I.trR)+.06, am=I.t55==='am';
  { const p=glacisPt(I,deck,gz,zf,.55,.03), v=box(root,iw2*.75,.12,.05,0,p.y+.05,p.z,mat); v.rotation.x=p.a; const v1=box(root,iw2*.38,.12,.05,-iw2*.19,p.y+.08,p.z-.12,mat); v1.rotation.set(p.a,.5,0); const v2=box(root,iw2*.38,.12,.05,iw2*.19,p.y+.08,p.z-.12,mat); v2.rotation.set(p.a,-.5,0); }   // rompeolas en V
  if(am){ const p=glacisPt(I,deck,gz,zf,.4,.08), c=box(root,iw2*.92,.08,gz*.75,0,p.y,p.z,mat); c.rotation.x=p.a; }                                   // chapa extra del AM
  { const p=glacisPt(I,deck,gz,zf,.08,.04); cyl(root,.28,.28,.06,-iw2*.3,p.y+.03,p.z-.25,14,mat); box(root,.12,.08,.08,-iw2*.3,p.y+.08,p.z+.05,darkMat); }   // escotilla y periscopios del conductor
  for(const sx of [-1,1]){ const p=glacisPt(I,deck,gz,zf,.85,.1); cyl(root,.07,.07,.12,sx*(iw2/2-.08),p.y+.1,p.z,10,darkMat).rotation.x=Math.PI/2;
    const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.8); k.position.set(sx*iw2*.34,.55,zf-.02); k.rotation.y=Math.PI/2; root.add(k); }
  for(let k=0;k<3;k++) rbox(root,I.trW*.85,.38,.95,ft,fy+.19,zf-1.5-k*1.05,mat,.05);                                                               // tanques de combustible a la derecha
  for(let k=0;k<3;k++) rbox(root,I.trW*.8,.3,.7,-ft,fy+.15,zf-1.3-k*.9,mat,.03);                                                                     // cajones a la izquierda
  { const e=rbox(root,.3,.2,.45,-ft,fy+.1,zr+.8,darkMat,.04); box(root,.12,.14,.04,-ft-.12,fy+.1,zr+.58,darkMat); }                                 // salida del escape
  box(root,iw2*.65,.03,1.3,0,deck+.02,zr+.9,darkMat); for(let i=0;i<7;i++) box(root,iw2*.65,.04,.04,0,deck+.04,zr+.35+i*.18,mat);                      // rejillas del motor
  for(const sx of [-1,1]){ const d=cyl(root,.29,.29,.85,sx*.62,deck-.35,zr-.3,14,mat); d.rotation.z=Math.PI/2; for(const dx of [-.28,.28]) cyl(root,.3,.3,.03,sx*.62+dx,deck-.35,zr-.3,14,darkMat).rotation.z=Math.PI/2; }   // tambores de 200 l
  { const lg=cyl(root,.13,.13,M.W*.85,0,deck+.12,zr+.25,10,_wdMat); lg.rotation.z=Math.PI/2; }                                                         // tronco para desatascarse
  { const c=cyl(root,.03,.03,L*.5,hw-.05,deck-.15,0,6,darkMat); c.rotation.x=Math.PI/2; } }
function t55Turret(tur,G,M,I,mat,gy){ const hw=M.tw/2, hl=M.tl/2, th=M.th, am=I.t55==='am';
  { const m=new THREE.Mesh(new THREE.SphereGeometry(.42,14,8,0,Math.PI*2,0,Math.PI/2),mat); m.scale.set(1.35,.75,.7); m.rotation.x=Math.PI/2; m.position.set(0,0,.02); G.gp.add(m); }   // mantelete redondo
  if(!I.t62){ const e=cyl(G.barrel,M.gr*1.7,M.gr*1.7,.55,0,0,M.gl*.82,12,darkMat); e.rotation.x=Math.PI/2; }                                                   // evacuador cerca de la boca (el T-62 lo tiene a un tercio: gfria-modelos.js)
  cyl(G.gp,.025,.025,.35,.28,-.05,.32,6,darkMat).rotation.x=Math.PI/2;                                                                           // coaxial
  { const l=rbox(G.gp,.36,.36,.3,-.62,.08,.15,darkMat,.05); box(l,.28,.28,.02,0,0,.16,_shLensMat()); }                                             // reflector infrarrojo L-2 (a la derecha del cañón)
  if(am){ for(const sx of [-1,1]){ const b=prism(tur,[[-.3,.35],[.3,.35],[.36,-.35],[-.24,-.35]],th*.62,.15,sx*hw*.5,th*.12,hl*.62,mat); b.rotation.y=-sx*.45; }   // bloques "ceja" BDD
    { const r=rbox(G.gp,.36,.2,.3,0,.4,0,darkMat,.03); box(r,.12,.08,.02,0,0,.16,_shLensMat()); }                                                // telémetro láser KTD-2
    for(const sx of [-1,1]) for(let k=0;k<4;k++){ const c=cyl(tur,.045,.045,.28,sx*(hw*.6+k*.1),th*.62+(k%2)*.05,hl*.3-k*.06,8,darkMat); c.rotation.x=-.9; } }   // lanzahumos 902B
  // cúpula del jefe (izquierda) con el OU-3 y escotilla del cargador (derecha) con la DShK
  cyl(tur,.32,.34,.18,-hw*.38,th*.9,-hl*.15,14,mat); box(tur,.14,.14,.14,-hw*.38,th*.9+.17,hl*.08,darkMat);
  cyl(tur,.3,.3,.06,hw*.38,th*.92,-hl*.2,14,mat);
  mgMount(tur,hw*.38,th+.45,-hl*.2,{post:.32,cal:12.7,...MG_AA,seat:['loader','commander']});                                           // DShK del cargador
  for(const sx of [-1,1]) for(let k=0;k<3;k++) box(tur,.05,.08,.04,sx*hw*.75,th*.55,-hl*.3+k*.25,darkMat);                                       // agarraderas
  { const sn=cyl(tur,.08,.08,1.2,hw*.6,th*.5,-hl*.95,8,mat); sn.rotation.x=Math.PI/2; sn.rotation.z=.2; }                                               // tubo del snorkel atrás
  cyl(tur,.012,.012,2,-hw*.55,th+.9,-hl*.6,4,darkMat); }
DET.t55={gear:t55Gear,hull:t55Hull,tur:t55Turret};

// ---- SK-105 Kürassier y Patagón (m.w2.det='sk', I.sk='sk'|'pat'): torre oscilante ----
// Chasis Saurer 4K: 5 pares de ruedas, 3 rodillos, motriz atrás. Torre oscilante tipo AMX-13 (FL-12): un collar bajo que gira y la parte de
// arriba, larga y con el cargador automático atrás, que sube y baja entera con el cañón (se arma colgada del pivote del cañón).
function skGear(root,I,x,s,tw,zf,zr,mat){ const r=.3, z0=zf-.95, z1=zr+1.0;
  for(let i=0;i<5;i++) dualW(root,x,r+.03,z0+(z1-z0)*i/4,r,mat,tw*.22);
  for(let k=0;k<3;k++) dWheel(root,x,I.trF-.06,z0+(z1-z0)*(k*.35+.15),.09,mat,{rim:.7});
  sprocketT(root,x,I.trR*.62,zr+.32,.28,12,mat); dWheel(root,x,I.trF*.62,zf-.32,.27,mat,{rim:.75}); }
function skHull(root,M,I,mat,iw2,deck,gz,zf,zr,L){ const hw=M.W/2;
  { const p=glacisPt(I,deck,gz,zf,.1,.04); cyl(root,.26,.26,.06,-iw2*.25,p.y+.03,p.z-.2,14,mat); for(let k=0;k<3;k++) box(root,.12,.08,.08,-iw2*.25+(k-1)*.15,p.y+.07,p.z+.1,darkMat); }
  for(const sx of [-1,1]){ const p=glacisPt(I,deck,gz,zf,.8,.08); cyl(root,.07,.07,.12,sx*(iw2/2-.05),p.y+.1,p.z,10,darkMat).rotation.x=Math.PI/2; const g=new THREE.Mesh(_shGuard,darkMat); g.position.set(sx*(iw2/2-.05),p.y+.12,p.z+.06); root.add(g);
    const k=new THREE.Mesh(_tgShackle,darkMat); k.scale.setScalar(.75); k.position.set(sx*iw2*.34,.6,zf-.02); k.rotation.y=Math.PI/2; root.add(k);
    box(root,.06,.08,1.1,sx*(hw-.05),deck-.12,-.4,sx>0?darkMat:_wdMat); }
  box(root,iw2*.6,.03,1.0,iw2*.1,deck+.02,zr+.75,darkMat); for(let i=0;i<5;i++) box(root,iw2*.6,.04,.04,iw2*.1,deck+.04,zr+.35+i*.18,mat);
  { const e=rbox(root,.28,.28,.5,hw-.12,deck-.35,zr+.6,darkMat,.04); }                                                                               // escape a la derecha atrás
  rbox(root,iw2*.7,.5,.06,0,deck-.5,zr+.01,mat,.03); }                                                                                              // puerta trasera
function skTurret(tur,G,M,I,mat,gy){ const hw=M.tw/2, hl=M.tl/2, th=M.th, pat=I.sk==='pat', off=hl-.08;
  // el pivote del cañón pasa al centro de la torre: todo lo que cuelga del cañón se corre hacia adelante lo mismo
  G.gp.position.z-=off; for(const c of G.barrel.children) c.position.z+=off; for(const c of G.gp.children) if(c!==G.barrel) c.position.z+=off;
  const uw=M.tw*.9, uh=.62, ul=M.tl*(pat?1.1:1.0); G.gp.position.y=th+uh*.38-.05-gy;                                                  // el cañón sale de la parte de arriba
  const up=new THREE.Group(); G.gp.add(up);                                                                                                          // parte de arriba: oscila con el cañón
  prism(up,[[-uw*.3,ul*.5],[uw*.3,ul*.5],[uw*.5,ul*.3],[uw*.5,-ul*.5],[-uw*.5,-ul*.5],[-uw*.5,ul*.3]],uh,.12,0,-uh*.35,-ul*.08,mat);
  rbox(up,uw*.8,uh*.75,.7,0,-uh*.35+uh*.38,-ul*.58-.3,mat,.05);                                                                                       // cesto del cargador automático (dos tambores)
  rbox(up,.7,.45,.3,0,-.02,ul*.42+.08,mat,.05);                                                                                                       // mantelete
  { const b=cyl(G.barrel,M.gr*2.1,M.gr*2.1,.34,0,0,M.gl+off-.08,10,darkMat); b.rotation.x=Math.PI/2; const b2=cyl(G.barrel,M.gr*2.1,M.gr*2.1,.12,0,0,M.gl+off-.38,10,darkMat); b2.rotation.x=Math.PI/2; }   // freno de boca doble
  { const r=rbox(up,.5,.22,.32,uw*.25,uh*.68,ul*.18,darkMat,.03); box(r,.14,.08,.02,-.12,0,.17,_shLensMat()); box(r,.14,.08,.02,.12,0,.17,_shLensMat()); }   // telémetro láser
  if(!pat) rbox(up,.34,.3,.2,uw*.25,uh*.68+.27,ul*.18,darkMat,.03);                                                                                  // reflector infrarrojo arriba del telémetro
  cyl(up,.28,.3,.2,-uw*.27,uh*.75,ul*.02,14,mat); for(let k=0;k<6;k++){ const a=k/6*Math.PI*2; const e=box(up,.09,.06,.05,-uw*.27+Math.sin(a)*.29,uh*.82,ul*.02+Math.cos(a)*.29,darkMat); e.rotation.y=a; }   // cúpula del jefe
  cyl(up,.24,.24,.06,uw*.25,uh*.68,-ul*.2,12,mat);
  for(const sx of [-1,1]) for(let k=0;k<3;k++){ const c=cyl(up,.045,.045,.26,sx*(uw*.5+.04),uh*.1+k*.1,ul*.05,8,darkMat); c.rotation.z=sx*1.2; }        // lanzahumos
  mgMount(up,-uw*.27,uh*1.08,-ul*.05,{post:.3,...MG_AA,seat:['commander']});       // MAG del jefe
  cyl(up,.012,.012,1.8,uw*.35,uh+.9,-ul*.55,4,darkMat);
  // el collar que gira (fijo en altura)
  cyl(tur,hw*.95,hw,th,0,th/2,0,18,mat).scale.z=.9; }
DET.sk={gear:skGear,hull:skHull,tur:skTurret};
