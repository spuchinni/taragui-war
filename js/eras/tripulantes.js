/* ---------- Tripulantes a la vista (28/12/2026, pedido de Sebastián: mejorar los de los tanques descubiertos y al ametrallador que asoma) ----------
   1) Ropa y cabeza por país (TRIP.col y TRIP.viste, las llama personas.js al armar a un 'crew'): EE. UU. casco de tanquista de cuero y fibra con orejeras y
      antiparras, campera; Alemania saco negro cruzado (gris campo en los cazatanques abiertos) y gorra M43 con auriculares; URSS casco acolchado con rollos;
      R. Unido boina negra con auriculares; desde la Guerra Fría casco con orejeras y micrófono.
   2) Ametralladoras de pivote con forma real y empuñaduras: M2, DShK, MG34/MG3, M1919, DT y MAG (TRIP.arma, la llama mgMount).
   3) El tirador tiene las manos en el arma. En torres cerradas asoma por la escotilla abierta (agujero, aro y tapa) y el arma gira alrededor de él
      sobre el aro. En las abiertas con pivote atrás (M10, M36, Achilles) se para detrás del arma: para tirar adelante, sobre la cubierta del motor, como
      pasaba de verdad; sin tirar está adentro, mirando con binoculares.
   4) Torres abiertas: el apuntador en la mira con las manos en los volantes, el cargador con el proyectil (lo busca, gira y lo mete al recargar). */
const TRIP={};
(()=>{
  const Q=window.CUERPO, V3=(x,y,z)=>new THREE.Vector3(x,y,z), PI=Math.PI, SOV={ru:1,cn:1};
  if(!Q) return;
  // ================= ropa =================
  const G={}, geo=(k,f)=>G[k]||(G[k]=f());
  const domo=(k,o={})=>geo('d'+k,()=>Q.loft([[.03,.099,.113,.12],[.06,.101,.114,.123],[.095,.095,.106,.114],[.125,.076,.086,.092],[.145,.045,.052,.055],[.152,.012,.014,.016]].map(q=>[q[0]+(o.y||0),q[1]*(o.k||1),q[2]*(o.k||1),q[3]*(o.k||1)]),o.n||22,{cap:3,d:o.d}));
  const cyl=(r,h,n=12,r2=r)=>geo('c'+[r,h,n,r2],()=>new THREE.CylinderGeometry(r,r2,h,n));
  const aro=(rx,z,h)=>geo('a'+[rx,z,h],()=>Q.loft([[-h/2,rx,z,z*1.06],[h/2,rx,z,z*1.06]],20,{cap:0}));
  const diadema=()=>geo('dia',()=>{ const g=new THREE.TorusGeometry(.104,.0065,5,18,PI); g.scale(1,1.42,1.6); return g; });
  function auris(add,head,col,band){ if(band) add(head,diadema(),0x1a1a1a,0,.005,-.005,0,0,0,[1,band,1]); for(const s of [-1,1]){ add(head,cyl(.031,.024,14),col,s*.094,-.005,-.006,0,0,PI/2); add(head,cyl(.019,.03,10),0x111111,s*.097,-.005,-.006,0,0,PI/2); } }
  function antip(add,head,y){ add(head,aro(.102,.114,.02),0x2a2620,0,y,0); for(const s of [-1,1]){ add(head,cyl(.03,.022,14),0x3a3228,s*.034,y,.113,PI/2,0,-s*.12); add(head,cyl(.023,.026,14),0x8a9a90,s*.034,y,.114,PI/2,0,-s*.12); } }
  const tipo=(nat,era)=>era>=4?(SOV[nat]?'ru':'cvc'):nat==='de'?'de':nat==='uk'?'uk':nat==='ru'?'ru':nat==='us'?'us':'cuero';
  TRIP.col=(nat,era,ab)=>era>=4?({ru:0x34382c,cn:0x4a5236,de:0x4e553e,uk:0x4c5038}[nat]||0x4f553c):({de:ab?0x565b50:0x1d1d21,uk:0x6b6444,us:0x77694a,ru:0x3f4440,it:0x2c3a4c,jp:0x6e6440,fr:0x4a3a28}[nat]||0x5a5640);
  TRIP.pant=(nat,era,ab)=>era>=4||nat!=='us'?TRIP.col(nat,era,ab):0x55573c;
  TRIP.viste=(add,o)=>{ const {head,torso,nat,era,top,PG,X,hair,ab,dark}=o, T=tipo(nat,era), f=.124; add(head,PG.hairS,hair,0,-.004,0,0,0,0,[.985,.9,.985]);
    if(T==='us'){ const c=0x5a5138; add(head,domo('us'),c); for(const x of [-.045,0,.045]) add(head,geo('nerv'+Math.abs(x),()=>{ const g=new THREE.TorusGeometry(.112,.006,5,14,PI*.86); g.rotateZ(PI*.07); g.rotateY(PI/2); g.scale(1,Math.abs(x)>.01?1.12:1.3,1.02); return g; }),dark(c,.85),x,.006,-.004);
      for(const s of [-1,1]){ add(head,geo('ore',()=>Q.bolsa(.022,.115,.088,.008)),0x4a3826,s*.095,-.02,-.004); add(head,cyl(.03,.022,14),0x1c1a18,s*.106,-.012,-.004,0,0,PI/2); add(head,geo('barb',()=>new THREE.BoxGeometry(.008,.075,.014)),0x3a2c1e,s*.075,-.09,.03,0,0,-s*.45); }
      add(head,geo('nuca',()=>Q.bolsa(.13,.07,.016,.006)),0x4a3826,0,-.005,-.12); antip(add,head,.075); }
    else if(T==='ru'){ const c=era>=4?0x22231f:0x2e2a24; add(head,domo('ru',{n:32,k:1.03,d:(a)=>1*(.035*Math.max(0,Math.cos(a*8)))}),c); add(head,aro(.106,.121,.034),dark(c,1.25),0,.036,0);
      for(const s of [-1,1]){ add(head,geo('ore',()=>Q.bolsa(.022,.115,.088,.008)),c,s*.095,-.022,-.004); add(head,cyl(.033,.026,14),dark(c,.7),s*.107,-.012,-.004,0,0,PI/2); } add(head,geo('nuca',()=>Q.bolsa(.13,.07,.016,.006)),c,0,-.012,-.12); if(era<4) antip(add,head,.078); }
    else if(T==='de'){ const c=ab?0x5a5f52:0x1f1f23; add(head,geo('m43',()=>Q.loft([[.034,.097,.108,.114],[.085,.097,.1,.112],[.118,.082,.082,.1],[.13,.05,.055,.066],[.133,.01,.02,.02]],20,{p:2.2,cap:3})),c); add(head,geo('m43v',()=>Q.loft([[.03,.099,.111,.117],[.07,.1,.108,.117]],20,{p:2.2,cap:0})),dark(c,.8)); add(head,geo('vis',()=>{ const g=new THREE.CylinderGeometry(.078,.082,.009,16,1,false,-1.25,2.5); g.scale(1,1,.95); return g; }),dark(c,.7),0,.034,.068,.2); add(head,X.badge,0xb8b8b0,0,.093,.104,-.1); auris(add,head,0x1a1a1a,1); }
    else if(T==='uk'){ add(head,X.beret,0x17171b,0,.075,0,0,0,-.25); add(head,X.badge,0xb8a050,.05,.078,.098); auris(add,head,0x1a1a1a,.72); }
    else if(T==='cvc'){ const c=nat==='de'?0x4a4f3c:0x4f543c; add(head,domo('cvc',{k:1.05}),c); add(head,aro(.106,.12,.018),dark(c,.7),0,.034,0); for(const s of [-1,1]) add(head,geo('copa',()=>Q.bolsa(.034,.12,.1,.016)),c,s*.098,-.01,-.004); add(head,geo('nuca',()=>Q.bolsa(.13,.07,.016,.006)),c,0,-.005,-.122); antip(add,head,.085);
      add(head,cyl(.0045,.1,5),0x111111,.088,-.055,.055,PI/2-.2,0,.25); add(head,cyl(.011,.02,8),0x111111,.045,-.068,.108,0,0,PI/2); }
    else { const c=nat==='it'?0x1e1c1c:0x5a4228; add(head,domo('cue'),c); add(head,aro(.104,.118,.03),dark(c,.8),0,.042,0); for(const s of [-1,1]) add(head,geo('ore',()=>Q.bolsa(.022,.115,.088,.008)),c,s*.093,-.022,-.004); if(nat!=='it') antip(add,head,.08); }
    // torso
    const cin=(c)=>add(torso,PG.belt,c,0,-.27,0), btn=(x,y,c)=>add(torso,X.button,c,x,y,f+.006), dia=(c,s=1)=>{ add(torso,X.strap,c,0,0,f+.012,0,0,s*.72); add(torso,X.strap,c,0,0,-f-.012,0,0,-s*.72); };
    if(T==='us'){ add(torso,PG.collar,0x5a5a3c,0,.29,0); add(torso,geo('zip',()=>Q.cinto?new THREE.BoxGeometry(.012,.5,.006):0),0x3a3420,0,.0,.128); for(const s of [-1,1]) add(torso,X.pocket,dark(top,.88),s*.095,-.07,f,0,0,s*.3); add(torso,PG.belt,0x5a5a3c,0,-.25,0,0,0,0,[1.03,1.3,1.03]); dia(0x4a3222); add(torso,X.holster,0x4a3222,-.17,-.06,.05,.2,0,.15); }
    else if(T==='de'){ add(torso,PG.collar,top,0,.29,0,0,0,0,[1.06,1,1.06]); for(const s of [-1,1]){ add(torso,X.lapel,dark(top,1.45),s*.052,.17,f,0,0,s*.42); add(torso,X.badge,0xb0a8a0,s*.055,.25,.1,0,0,0,[1,.7,1]); } add(torso,geo('cam',()=>new THREE.BoxGeometry(.05,.07,.006)),0x6a6a62,0,.245,.1); for(let i=0;i<4;i++) btn(-.07-i*.012,.08-i*.085,0x0c0c0e); cin(0x141414); add(torso,X.badge,0xa8a8a0,0,-.27,.118,0,0,0,[1.5,1,1]); add(torso,X.holster,0x141414,.165,-.3,.03,0,0,.1); add(torso,cyl(.006,.1,5),0x111111,0,.315,.07,0,0,PI/2); }
    else if(T==='ru'){ add(torso,PG.collar,top,0,.29,0); for(const s of [-1,1]) add(torso,X.pocket,dark(top,.9),s*.085,.12,f); for(let i=0;i<5;i++) btn(0,.2-i*.1,dark(top,.55)); cin(0x4a3422); dia(0x4a3422,-1); add(torso,X.holster,0x4a3422,.165,-.33,.02); }
    else { add(torso,PG.collar,dark(top,1.05),0,.29,0); for(const s of [-1,1]){ add(torso,X.pocket,dark(top,.9),s*.085,.12,f); add(torso,X.flap,dark(top,.8),s*.085,.175,f+.004); } if(T==='cvc'){ add(torso,geo('zip',()=>new THREE.BoxGeometry(.012,.5,.006)),0x2a2a22,0,0,.128); for(const s of [-1,1]) add(torso,X.strap,dark(top,.75),s*.075,0,f+.012); cin(0x3a3e2c); } else { for(let i=0;i<4;i++) btn(0,.2-i*.11,dark(top,.6)); cin(T==='uk'?0x9a8f62:0x4a3422); } add(torso,X.holster,T==='uk'?0x9a8f62:0x2a2a22,.165,-.33,.02); } };

  // ================= armas de pivote =================
  // H: dónde van las manos (l/r) en el espacio del arma; d: distancia del tirador al pivote
  const ARMAS={m2:{H:[[-.05,.02,-.3],[.05,.02,-.3]],d:.58,s:'m2'},dshk:{H:[[-.07,.0,-.31],[.07,.0,-.31]],d:.6},mg34:{H:[[-.02,-.05,-.27],[.0,-.1,-.12]],d:.46},mg3:{H:[[-.02,-.05,-.27],[.0,-.1,-.12]],d:.46},m1919:{H:[[-.03,-.06,-.02],[.0,-.06,-.2]],d:.5},dt:{H:[[-.02,-.05,-.27],[.0,-.1,-.12]],d:.46},mag:{H:[[-.045,-.02,-.27],[.045,-.02,-.27]],d:.55}};
  const clase=(t,cal)=>{ const n=t&&t.T.nation, e=t&&t.T.era||5; return cal>=11?(SOV[n]?'dshk':'m2'):e<=3?(n==='de'?'mg34':n==='ru'?'dt':'m1919'):n==='de'?'mg3':'mag'; };
  const _wd=new THREE.MeshLambertMaterial({color:0x5a3a22}), _lat=new THREE.MeshLambertMaterial({color:0x9a7a34}), W={};
  function modelo(k,L){ const id=k+L.toFixed(2); if(W[id]) return W[id]; const P=[[],[],[],[]], M4=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z);
    const b=(i,w,h,d,x,y,z,rx,ry,rz)=>P[i].push({g:new THREE.BoxGeometry(w,h,d),m:M4(x,y,z,rx,ry,rz)}), c=(i,r,z0,z1,n=12,x=0,y=.01,r2=r)=>P[i].push({g:new THREE.CylinderGeometry(r2,r,z1-z0,n),m:M4(x,y,(z0+z1)/2,PI/2)}), v=(i,r,h,x,y,z,rx=0,rz=0,n=8)=>P[i].push({g:new THREE.CylinderGeometry(r,r,h,n),m:M4(x,y,z,rx,0,rz)});
    const zb=L+.14, caja=(x,y,z,s=1)=>{ b(1,.1*s,.17*s,.29*s,x,y,z); b(1,.106*s,.012,.296*s,x,y+.088*s,z); b(0,.02,.03,.012,x,y+.06*s,z+.15*s); }, cinta=(x0,y0,x1,y1,z,n)=>{ for(let i=0;i<=n;i++){ const u=i/n, x=x0+(x1-x0)*u, y=y0+(y1-y0)*u+Math.sin(u*PI)*.035; c(2,.0075,z-.05,z+.035,6,x,y); } };
    if(k==='m2'){ b(0,.068,.115,.4,0,0,-.05); b(0,.074,.02,.3,0,.066,-.06); c(0,.034,.15,.36,14); for(let i=0;i<4;i++) c(0,.037,.17+i*.05,.185+i*.05,14); c(0,.019,.36,zb-.12,12,0,.01,.0155); c(0,.021,zb-.12,zb,12); b(0,.05,.1,.02,0,0,-.262);
      for(const s of [-1,1]){ b(0,.012,.012,.07,s*.05,.05,-.285); b(0,.012,.012,.07,s*.05,-.04,-.285); v(3,.013,.09,s*.05,.005,-.315); } b(0,.02,.05,.016,0,.09,-.16); b(0,.012,.03,.012,0,.05,.35); c(0,.012,-.05,.07,8,-.05,.0); caja(.15,-.03,.02); cinta(.11,.06,.04,.03,.02,5); b(0,.05,.05,.1,0,-.08,.0); }
    else if(k==='dshk'){ b(0,.07,.1,.42,0,0,-.06); c(0,.03,.15,.3,14); for(let i=0;i<14;i++) c(0,.031,.3+i*.028,.312+i*.028,14); c(0,.018,.3,zb-.1,12); c(0,.034,zb-.1,zb-.02,12,0,.01,.024); b(0,.09,.05,.015,0,.01,zb-.055); b(0,.05,.09,.02,0,0,-.275);
      for(const s of [-1,1]){ b(0,.012,.012,.08,s*.06,.04,-.3); v(3,.014,.1,s*.07,.0,-.325); } c(0,.012,.2,.62,8,0,-.03); caja(.16,-.03,.0,1.15); cinta(.11,.07,.04,.03,.0,5); b(0,.05,.06,.1,0,-.08,0); b(0,.012,.09,.012,0,.09,-.1); }
    else if(k==='mg34'||k==='mg3'){ b(0,.045,.07,.34,0,0,-.03); c(0,.024,.14,zb-.12,12); for(let i=0;i<6;i++) for(const a of [0,1]) b(0,.052*(a?.35:1),.052*(a?1:.35),.022,0,.01,.18+i*(zb-.34)/6); c(0,.02,zb-.12,zb-.03,10,0,.01,.028); c(0,.012,zb-.03,zb,8);
      P[3].push({g:new THREE.BoxGeometry(.036,.075,.2),m:M4(0,-.02,-.31,.12)}); b(3,.036,.11,.03,0,-.03,-.42); b(0,.03,.1,.035,0,-.085,-.13,.25); b(0,.02,.035,.012,0,.055,.1); P[1].push({g:new THREE.CylinderGeometry(.062,.062,.1,16),m:M4(.075,-.02,-.0,0,0,PI/2)}); cinta(.08,.045,.03,.03,0,3); }
    else if(k==='dt'){ b(0,.045,.065,.3,0,0,-.03); c(0,.022,.12,.36,12); c(0,.013,.36,zb-.05,10); c(0,.017,zb-.05,zb,10,0,.01,.024); v(0,.085,.045,0,.065,.02,0,0,20); P[3].push({g:new THREE.BoxGeometry(.034,.07,.2),m:M4(0,-.02,-.29,.12)}); b(0,.03,.1,.035,0,-.085,-.13,.25); }
    else if(k==='m1919'){ b(0,.055,.105,.3,0,0,-.03); c(0,.024,.12,zb-.06,12); for(let i=0;i<7;i++) for(const a of [0,1]) b(0,.052*(a?.35:1),.052*(a?1:.35),.02,0,.01,.16+i*(zb-.3)/7); c(0,.012,zb-.06,zb,8); b(0,.05,.09,.015,0,0,-.185); b(3,.026,.1,.035,0,-.04,-.215,.2); caja(.13,-.03,.02,.85); cinta(.09,.055,.035,.03,.02,4); b(0,.04,.05,.08,0,-.075,0); }
    else { b(0,.055,.09,.34,0,0,-.04); b(0,.05,.02,.24,0,.055,-.02); c(0,.017,.13,zb-.08,10); c(0,.012,.13,zb-.3,8,0,-.025); c(0,.019,zb-.08,zb,10); b(0,.05,.08,.015,0,0,-.215); for(const s of [-1,1]){ b(0,.01,.01,.06,s*.042,.03,-.235); v(3,.012,.085,s*.045,-.015,-.265); } caja(.13,-.04,0,.9); cinta(.09,.05,.03,.03,0,4); b(0,.012,.05,.012,0,.05,zb-.16); b(0,.04,.05,.08,0,-.07,0); }
    return W[id]=P.map(L=>L.length?window.mergePartsTW(L):null); }
  // reemplaza las cajas de mgMount por el arma de verdad (solo las de pivote con tirador)
  TRIP.arma=(M,t,o,L)=>{ try{ if(!window.mergePartsTW||!t||o.ball||!o.post) return; const k=clase(t,M.cal), mats=[darkMat,_shGreenBox,_lat,k==='mg34'||k==='dt'||k==='m1919'||k==='m2'||k==='dshk'?_wd:darkMat];
      for(const c of M.pg.children.slice()) if(c.isMesh&&!(o.shield&&c.geometry.type==='BoxGeometry'&&c.position.z>.2)) M.pg.remove(c);
      modelo(k,L).forEach((g,i)=>{ if(!g) return; const m=new THREE.Mesh(g,mats[i]); m.castShadow=true; if(i===2||i===3) m.userData.lodDet=1; M.pg.add(m); }); M.k=k; }catch(e){ console.warn('arma',e); } };

  // ================= lugar del tirador y escotilla =================
  const _b=new THREE.Box3(), _c=V3(), _s=V3(), _w=V3(), hoyoM=new THREE.MeshBasicMaterial({color:0x070605});
  const esDe=(o,g)=>{ for(let x=o;x;x=x.parent) if(x===g) return true; return false; };
  // la escotilla más cercana al pivote: una pieza baja, casi redonda, de 40 a 95 cm. Devuelve centro y altura en el espacio de "par"
  function escotilla(t,par,B,roof){ par.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(par.matrixWorld).invert(), L=[], skip=(t.mgs||[]).map(m=>m.base).concat(t.deco||[],t.gunPivot&&!esDe(par,t.gunPivot)?t.gunPivot:t.barrel||[]);   // en las torres oscilantes la cúpula cuelga del pivote
    par.traverse(o=>{ if(!o.isMesh||!o.geometry||!o.visible||o.isSkinnedMesh||(o.userData&&(o.userData.tank||o.userData.decal||o.userData.crewFig))||skip.some(g=>g&&esDe(o,g))) return;
      if(!o.geometry.boundingBox) o.geometry.computeBoundingBox(); _b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv); _b.getSize(_s); _b.getCenter(_c);
      if(Math.min(_s.x,_s.z)<.4||Math.max(_s.x,_s.z)>.98||Math.max(_s.x,_s.z)>Math.min(_s.x,_s.z)*1.3||_s.y>.42||Math.abs(_b.max.y-roof)>.4) return; const d=Math.hypot(_c.x-B.x,_c.z-B.z); if(d>.8) return; L.push({x:_c.x,z:_c.z,y:_b.max.y,d,r:Math.min(_s.x,_s.z)/2}); });
    if(!L.length) return null; const pt=q=>Math.abs(q.d-.42)+Math.max(0,roof-.12-q.y)*3; L.sort((a,b)=>pt(a)-pt(b)); const h=L[0]; for(const q of L) if(Math.hypot(q.x-h.x,q.z-h.z)<.1) h.y=Math.max(h.y,q.y); h.r=Math.min(.3,Math.max(.24,h.r*.8)); return h; }
  // 28/12/2026 (Sebastián: "el IS-2, la ametralladora está flotando"): el riel y el pie quedaban en el aire sobre la cúpula en 48 tanques. `apoyos` busca, para cada
  // punto, el lugar más cercano del techo o la cúpula y suelda una pata hasta ahí. El cálculo se guarda por modelo (los puntos no cambian).
  const APC={}, _tr=new THREE.Triangle(), _pa=V3(), _pb=V3(), _pc=V3(), _q=V3(), _sp=new THREE.Sphere(), _m4=new THREE.Matrix4();
  function cercano(t,par,pts){ par.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(par.matrixWorld).invert(), no=(t.mgs||[]).map(m=>m.base).concat(t.deco||[],(t.crewFig||[]).map(c=>c.g||(c.P&&c.P.g)||c),(t.mgs||[]).map(m=>m.lug&&m.lug.g),(t.mgs||[]).map(m=>m.lug&&m.lug.riel)).filter(g=>g&&g.isObject3D);
    const R=pts.map(()=>({d:.45,p:null})); const rec=o=>{ if(no.includes(o)||!o.visible) return; const g=o.geometry;
      if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&g&&g.attributes.position&&!(o.userData&&(o.userData.tank||o.userData.decal||o.userData.crewFig||o.userData.collider))){ if(!g.boundingSphere) g.computeBoundingSphere(); _m4.multiplyMatrices(inv,o.matrixWorld); _sp.copy(g.boundingSphere).applyMatrix4(_m4);
        const L=pts.map((_,i)=>i).filter(i=>_sp.center.distanceTo(pts[i])-_sp.radius<R[i].d);
        if(L.length){ const A=g.attributes.position, I=g.index, n=I?I.count:A.count; for(let q=0;q+2<n;q+=3){ _pa.fromBufferAttribute(A,I?I.getX(q):q).applyMatrix4(_m4); _pb.fromBufferAttribute(A,I?I.getX(q+1):q+1).applyMatrix4(_m4); _pc.fromBufferAttribute(A,I?I.getX(q+2):q+2).applyMatrix4(_m4);
            const x0=Math.min(_pa.x,_pb.x,_pc.x), x1=Math.max(_pa.x,_pb.x,_pc.x), y0=Math.min(_pa.y,_pb.y,_pc.y), y1=Math.max(_pa.y,_pb.y,_pc.y), z0=Math.min(_pa.z,_pb.z,_pc.z), z1=Math.max(_pa.z,_pb.z,_pc.z);
            for(const i of L){ const P=pts[i], r=R[i], d=r.d; if(P.x<x0-d||P.x>x1+d||P.y<y0-d||P.y>y1+d||P.z<z0-d||P.z>z1+d) continue; _tr.set(_pa,_pb,_pc); _tr.closestPointToPoint(P,_q); const e=_q.distanceTo(P); if(e<d&&_q.y<P.y+.02){ r.d=e; r.p=_q.clone(); } } } } }
      for(const c of o.children) rec(c); }; rec(par); return R; }
  const pataG=()=>geo('pata',()=>{ const q=new THREE.CylinderGeometry(.013,.017,1,7); q.translate(0,.5,0); return q; }), pieG=()=>geo('pie',()=>new THREE.CylinderGeometry(.03,.036,.022,10));
  function apoyar(t,par,id,pts,mat){ const k=(t.key||'')+id; const R=APC[k]||(APC[k]=cercano(t,par,pts)); R.forEach((r,i)=>{ if(!r.p||r.d<.012) return; const P=pts[i], m=new THREE.Mesh(pataG(),mat), v=P.clone().sub(r.p), L=v.length();
      m.position.copy(r.p).addScaledVector(v,-.012/L); m.scale.y=L+.012; m.quaternion.setFromUnitVectors(_q.set(0,1,0),v.multiplyScalar(1/L)); m.castShadow=true; m.userData.lodDet=1; par.add(m);
      if(v.y>.6){ const f=new THREE.Mesh(pieG(),mat); f.position.copy(r.p); f.position.y+=.006; f.userData.lodDet=1; par.add(f); } }); }
  function ubicar(t){ for(const M of t.mgs||[]){ const o=M.op; if(!o||!M.post||M.lug) continue; const par=M.base.parent; if(!par) continue; const B=M.base.position, f=M.base.rotation.y, A=ARMAS[M.k]||ARMAS.mag, abierto=!!(t.crewFig&&t.crewFig.length&&par===t.turret), roof=B.y-M.post-.06, full=M.yaw[1]-M.yaw[0]>5;
      const lug=M.lug={d:A.d,A,ab:abierto,B0:B.clone(),f};
      if(abierto){ lug.aro=t.T.m.w2&&t.T.m.w2.ref==='hell'; lug.hip=B.y-.4; if(lug.aro){ lug.H=B.clone(); const l=A.d-.36, yb=-M.post-.05, br=new THREE.Mesh(new THREE.BoxGeometry(.055,.035,l+.08),darkMat), za=new THREE.Mesh(geo('zapata',()=>new THREE.BoxGeometry(.15,.052,.085)),darkMat); br.position.set(0,yb,-l/2); za.position.set(0,yb,-l); M.yg.add(br,za); continue; } else { const s=B.z<0?1:-1; lug.In=V3(B.x+(Math.abs(B.x)<.1?.0:-Math.sign(B.x)*.15),0,B.z+s*.62); } pie(t,M,par,B); continue; }
      const h=full?escotilla(t,par,B,roof):null; lug.h=h; lug.H=h?V3(h.x,0,h.z):V3(B.x-Math.sin(f)*A.d,0,B.z-Math.cos(f)*A.d); lug.top=h?h.y:roof; lug.r=h?h.r:.26; lug.hip=Math.max(lug.top+.02,B.y-.42); lug.orb=full; if(full) B.y=Math.max(B.y,lug.hip+.38);   // el arma a la altura del pecho
      // agujero, borde y tapa levantada atrás: se ven solo con el tirador afuera
      const g=lug.g=new THREE.Group(); g.position.set(lug.H.x,lug.top,lug.H.z); g.userData.noMerge=1; const mt=t.mat, r=lug.r; const add=(G,m,x,y,z)=>{ const q=new THREE.Mesh(G,m); q.position.set(x,y,z); q.castShadow=true; q.userData.noMerge=1; g.add(q); return q; };
      add(geo('hoyo'+r.toFixed(2),()=>{ const q=new THREE.CircleGeometry(r,26); q.rotateX(-PI/2); return q; }),hoyoM,0,.012,0).castShadow=false; add(geo('borde'+r.toFixed(2),()=>{ const q=new THREE.TorusGeometry(r+.012,.016,6,28); q.rotateX(PI/2); return q; }),mt,0,.012,0);
      for(const s of [-1,1]){ const T=add(geo('tapa'+r.toFixed(2)+s,()=>{ const q=new THREE.CylinderGeometry(r,r,.03,20,1,false,s>0?0:PI,PI); q.translate(-s*0,0,0); return q; }),mt,s*(r+.035),r*.42,0); T.rotation.z=-s*1.25; T.position.x=s*(r+.04); }   // dos hojas abiertas hacia los costados
      if(full){ const R=add(geo('riel',()=>{ const q=new THREE.TorusGeometry(.36,.014,6,34); q.rotateX(PI/2); return q; }),darkMat,0,.05,0); g.remove(R); R.position.add(g.position); par.add(R); lug.riel=R;
        const l=A.d-.34, br=new THREE.Mesh(new THREE.BoxGeometry(.05,.03,l+.06),darkMat); const yb=lug.top+.05-B.y; br.position.set(0,yb,-l/2); br.castShadow=true; M.yg.add(br); const za=new THREE.Mesh(geo('zapata',()=>new THREE.BoxGeometry(.15,.052,.085)),darkMat); za.position.set(0,yb,-(A.d-.36)); za.castShadow=true; M.yg.add(za);   // carro que corre por el riel
        const po=new THREE.Mesh(geo('po'+yb.toFixed(2),()=>new THREE.CylinderGeometry(.024,.034,-yb-.06,10)),darkMat); po.position.set(0,yb/2-.03,0); po.castShadow=true; M.yg.add(po); for(const c of M.base.children.slice()) if(c.isMesh&&c!==M.yg) M.base.remove(c);
        const RP=[]; for(let i=0;i<6;i++){ const a=(i+.5)/6*PI*2; RP.push(V3(lug.H.x+Math.sin(a)*.36,lug.top+.045,lug.H.z+Math.cos(a)*.36)); } apoyar(t,par,'r'+(t.mgs.indexOf(M)),RP,darkMat); }
      else pie(t,M,par,B);
      g.visible=false; par.add(g); poner(M,lug,lug.f,1); } }
  const pie=(t,M,par,B)=>apoyar(t,par,'p'+t.mgs.indexOf(M),[V3(B.x,B.y-M.post-.05,B.z)],darkMat);   // las de pie fijo: hasta el techo
  // coloca arma y tirador según hacia dónde apunta
  function poner(M,l,yaw,k){ const s=Math.sin(yaw), c=Math.cos(yaw), g=M.op.P.g, B=M.base.position; if(l.H){ if(l.orb||l.aro){ B.x=l.H.x+s*l.d; B.z=l.H.z+c*l.d; g.position.set(l.H.x,l.hip-.88,l.H.z); } else g.position.set(B.x-s*l.d,l.hip-.88,B.z-c*l.d); }
    else { const x=B.x-s*l.d, z=B.z-c*l.d; g.position.set(l.In.x+(x-l.In.x)*k,l.hip-.88+Math.sin(k*PI)*.12,l.In.z+(z-l.In.z)*k); } }

  // ================= posturas =================
  const pL=V3(-.8,-1,-.25), pR=V3(.8,-1,-.25), _h=V3(), _k=V3();
  const mano=(p,s,x,y,z)=>armIK(s<0?p.armL:p.armR,_h.set(x,y,z),s<0?pL:pR);
  const suave=(a,b,q)=>a+(b-a)*q;
  function binoc(P){ if(P._bn) return P._bn; const g=new THREE.Group(); for(const s of [-1,1]){ const a=new THREE.Mesh(geo('bn1',()=>{ const q=new THREE.CylinderGeometry(.024,.017,.1,12); q.rotateX(PI/2); return q; }),darkMat); a.position.set(s*.032,0,.03); g.add(a); const b=new THREE.Mesh(geo('bn2',()=>{ const q=new THREE.CylinderGeometry(.014,.014,.06,10); q.rotateX(PI/2); return q; }),darkMat); b.position.set(s*.03,.004,-.04); g.add(b); } g.position.set(0,.012,.165); P.parts.head.add(g); return P._bn=g; }
  function municion(P,t){ if(P._mu) return P._mu; const cal=Math.max(.03,Math.min(.16,(parseFloat(String((typeof gunCal==='function'&&gunCal(t.T))||'75').replace(',','.'))||75)/1000)), L=Math.min(.85,cal*7.5), r=cal*.55, g=new THREE.Group();
      const a=new THREE.Mesh(new THREE.CylinderGeometry(r*.86,r,L*.62,14),_lat), b=new THREE.Mesh(new THREE.LatheGeometry([[r*.82,0],[r*.82,L*.14],[r*.6,L*.28],[r*.25,L*.38],[0,L*.4]].map(q=>new THREE.Vector2(...q)),14),darkMat); a.position.y=-L*.1; b.position.y=L*.21; g.add(a,b); g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); g.userData.L=L; P.parts.hip.add(g); return P._mu=g; }
  function tirador(t,M,dt){ const o=M.op, P=o.P, p=P.parts, l=M.lug; if(!l) return; const T0=performance.now(), usa=T0-(M.shotT||-1e9)<4000, yaw=l.f+M.y; l.k=l.ab&&!l.aro?Math.max(0,Math.min(1,(l.k??0)+(usa?dt:-dt)*1.6)):1; const k=l.k*l.k*(3-2*l.k); poner(M,l,yaw,k);
    const firme=l.ab?k>.9||l.aro&&usa:true, g=P.g; g.rotation.y=l.ab&&!usa&&!firme?0:yaw; const tir=T0-(M.shotT||-1e9)<90?1:0; if(P._bn) P._bn.visible=false;
    if(firme){ p.hip.rotation.set(.1,0,0); p.head.rotation.set(-.1-M.p*.7,0,0); p.legL.rotation.x=p.legR.rotation.x=-.1; p.hip.position.z=tir*(Math.random()*.012); g.updateMatrixWorld(true); M.base.updateMatrixWorld(true);
      const A=l.A.H; for(const i of [0,1]){ _k.fromArray(A[i]); M.pg.localToWorld(_k); p.hip.worldToLocal(_k); armIK(i?p.armR:p.armL,_k,i?pR:pL); } }
    else mirar(t,P,dt,T0); }
  function mirar(t,P,dt,T0){ const p=P.parts, ph=(t.id||0)*1.7, s=T0/1000+ph, bn=Math.sin(s*.23)>-.25; p.hip.rotation.set(.04,Math.sin(s*.31)*.5,0); p.legL.rotation.x=p.legR.rotation.x=-.04; p.head.rotation.set(bn?0:.05,bn?0:Math.sin(s*.7)*.5,0); binoc(P).visible=bn;
    if(bn){ mano(p,-1,-.055,.75,.2); mano(p,1,.055,.75,.2); } else { mano(p,-1,-.26,.1,.28); mano(p,1,.26,.1,.28); } }
  function apuntador(t,P,T0){ const p=P.parts, w=(t.turretYaw||0)*9, e=(t.gunPitch||0)*30; p.hip.rotation.set(.3,0,0); p.head.rotation.set(-.22,-.12,0); p.legL.rotation.x=p.legR.rotation.x=-1.2; if(p.shinL) p.shinL.rotation.x=p.shinR.rotation.x=1.25; mano(p,-1,-.13+Math.cos(e)*.045,.2+Math.sin(e)*.045,.36); mano(p,1,.17+Math.cos(w)*.05,.28+Math.sin(w)*.05,.34); }
  function cargador(t,P,T0){ const p=P.parts, R=t.T.reload||5, u=t.reloadT>0?1-Math.min(1,t.reloadT/R):1, m=municion(P,t), L=m.userData.L, s=T0/1000+(t.id||0); let hx=.08, hy=0, y=.2, z=.28, rz=PI/2-.12, x=0, rx=0, ver=true;
    if(u<.35){ const q=Math.sin(u/.35*PI/2); hx=.08+q*.75; hy=.9*q; ver=u>.24; y=.12; }                     // se agacha a la estiba y agarra
    else if(u<.7){ const q=(u-.35)/.35, e=q*q*(3-2*q); hx=.83-.68*e; hy=.9-1.35*e; y=.12+.2*e; }                // se levanta y gira hacia el cierre
    else if(u<.92){ const q=(u-.7)/.22; hx=.15+q*.2; hy=-.45; y=.32; z=.28+q*.3; rz=0; rx=PI/2; x=0; ver=q<.8; }     // lo empuja adentro
    else if(u<1){ const q=(u-.92)/.08; hx=.35-q*.27; hy=-.45*(1-q); y=.3; z=.5-q*.2; ver=false; } else { ver=true; hy=Math.sin(s*.4)*.12; y=.2+Math.sin(s*1.6)*.004; }
    p.hip.rotation.set(hx,hy,0); p.head.rotation.set(-hx*.6,-hy*.4,0); p.legL.rotation.x=p.legR.rotation.x=-hx; m.visible=ver; m.position.set(x,y,z); m.rotation.set(rx,0,rz);
    if(rx){ mano(p,-1,-.07,y-.03,z-.1); mano(p,1,.05,y,z-L*.34); } else { mano(p,-1,-L*.3,y-.055,z); mano(p,1,L*.24,y-.055,z); } }
  function sentado(P,seat,T0){ const p=P.parts; if(seat==='driver'){ mano(p,-1,-.15,.3,.36); mano(p,1,.15,.3,.36); } else if(seat==='gunner'){ mano(p,-1,-.1,.38,.4); mano(p,1,.1,.38,.4); } else if(seat==='loader'){ mano(p,-1,-.16,.2,.26); mano(p,1,.16,.16,.26); } else { mano(p,-1,-.14,.02,.2); mano(p,1,.2,.06,.2); } }
  TRIP.cerca=t=>{ const z=Math.min(1,camera.fov/60), d=t.pos.distanceTo(camera.position)*z; return t===player||state==='menu'||d<(window.gfx==='baja'?70:130); };
  opPose=function(){};                                                                                      // la postura la pone tarea()
  function tarea(t,dt){ if(t.dead||!window.armIK) return; const cerca=TRIP.cerca(t), T0=performance.now();
    if(t.mgs) for(const M of t.mgs){ const o=M.op, l=M.lug; if(!o||!l) continue; const v=o.P.g.visible; if(l.g) l.g.visible=v; if(v||l.orb||l.aro){ if(v&&(cerca||!l.hecho)){ tirador(t,M,dt); l.hecho=1; } else poner(M,l,l.f+M.y,l.k??1); } }
    if(t.crewFig) for(const c of t.crewFig){ if(!c.P.g.visible||(!cerca&&c.hecho)) continue; c.hecho=1; if(c.rol==='apuntador') apuntador(t,c.P,T0); else if(c.rol==='cargador') cargador(t,c.P,T0); else if(c.rol==='jefe') mirar(t,c.P,dt,T0); else if(!c.fijo){ c.fijo=1; sentado(c.P,c.seat,T0); } } }
  TRIP.tarea=tarea;
  { const _cv=crewVis; crewVis=function(t){ const r=_cv.apply(this,arguments); const n=performance.now(), dt=Math.min(.1,(n-(t._trT||n))/1000); t._trT=n; try{ tarea(t,dt); }catch(e){ if(!TRIP.err){ TRIP.err=e; console.error('tripulantes',e); } } return r; }; }

  // torres abiertas: cada uno en su puesto, con su tarea
  openCrew=function(t,tur,M,I){ if(!t||t.T.static) return; const hw=M.tw/2, hl=M.tl/2, h=M.th, L=t.crewFig=t.crewFig||[], aa=t.T&&t.T.aa;
    const add=(seat,rol,x,y,z,ry)=>{ const P=crewFig(t,{ab:1}); if(!P) return; P.g.position.set(x,y,z); P.g.rotation.y=ry; tur.add(P.g); (t.deco||(t.deco=[])).push(P.g); L.push({P,seat,rol}); };
    const k=I.izq?-1:1; add('gunner','apuntador',-k*hw*(I.izq?.44:.5),h-1.5,aa?-hl*.15:hl*.1,aa?.35:k*.1); add('loader','cargador',k*hw*.46,h-1.38,-hl*.2,-k*.35);
    const ops=(t.mgs||[]).filter(m=>m.op&&m.base.parent===tur); if(ops.length) ops.forEach(m=>{ m.op.always=1; m.op.P.g.visible=true; }); else add('commander','jefe',hw*.1,h-1.3,-hl*.62,0); };
  { const _mt=makeTank; makeTank=function(){ const t=_mt.apply(this,arguments); try{ ubicar(t); tarea(t,0); }catch(e){ console.warn('tripulantes',e); } return t; }; }
})();
