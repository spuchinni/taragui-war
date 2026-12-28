/* calzadas.js — calles de verdad en los mapas reales (11/12/2026, pedido de Sebastián: "las calles normalmente parejas, en nuestros mapas
   las calles no están bien distinguidas ni limitadas y no son parejas, sobre todo donde está la Ruta 12, que debería estar mejor detallada
   ya que es una ruta nacional"; referencias de Sketchfab: "Old Street Pack" de IagoArt3D —asfalto oscuro con bacheo, cordón y vereda de
   hormigón, líneas amarillas, esquinas cortadas— y "Asphalt 8 Nevada"; todo por código).
   Antes las calles eran solo pintura en la textura del suelo (≈2 m por pixel en el mapa del aeropuerto: bordes borrosos) y seguían cada
   ondulación del relieve. Ahora (osm-mapas.js llama a `osmCalzadas` después de armar el terreno, que ya talla un perfil suavizado):
   - CINTA DE ASFALTO encima del suelo para cada calle asfaltada, con textura en coordenadas del mundo (bacheo, grietas, grano; dos calles
     que se cruzan muestran el mismo asfalto, sin parpadeo) y desplazamiento de profundidad por categoría (en el cruce manda la mayor).
   - CORDÓN Y VEREDA de hormigón (14 cm, 1,6 m) en las calles del barrio y de comercios, cortados en las esquinas (`roadAt` del costado).
   - LÍNEAS: avenidas con eje blanco discontinuo (3 m pintados / 5 sin).
   - RUTA NACIONAL 12 (trunk de OSM, 12 m): calzada de 7,3 m (2 × 3,65) con banquinas pavimentadas de 2,35 m más claras, líneas de borde
     blancas continuas, doble línea amarilla en el eje (no se adelanta en la travesía urbana), banquina de tierra de 1,8 m, delineadores
     blancos con reflectivo cada 40 m y carteles: escudo "RN 12", máxima 80 y "AEROPUERTO" cerca de la terminal. Las líneas y cordones se
     cortan en los cruces.
   Mallas unidas por sector de 300 m con `cullAdd`. `calzadasInfo()` en la consola. */
(()=>{
  if(typeof THREE==='undefined') return;
  const INFO={};
  // ---- textura del asfalto (14 m por repetición) ----
  let _tex=null;
  function asphaltTex(){ if(_tex) return _tex; const N=512, c=document.createElement('canvas'); c.width=c.height=N; const x=c.getContext('2d'), R=mulberry(5150);
    x.fillStyle='#3a3a39'; x.fillRect(0,0,N,N);
    for(let i=0;i<26000;i++){ const v=(R()*40-20)|0, a=.18+R()*.25; x.fillStyle=`rgba(${58+v},${58+v},${56+v},${a})`; const s=1+R()*2.2; x.fillRect(R()*N,R()*N,s,s); }   // grano y piedritas
    for(let i=0;i<4;i++){ const w=40+R()*90, h=24+R()*50, X=R()*N, Y=R()*N, d=R()<.6; x.fillStyle=d?'rgba(30,30,30,.28)':'rgba(80,79,76,.18)';   // bacheo (parches)
      x.save(); x.translate(X,Y); x.rotate((R()-.5)*.1); x.fillRect(0,0,w,h); x.strokeStyle='rgba(20,20,20,.25)'; x.lineWidth=1; x.strokeRect(0,0,w,h); x.restore(); }
    x.strokeStyle='rgba(18,18,18,.35)'; for(let i=0;i<8;i++){ let X=R()*N, Y=R()*N, a=R()*6.28; x.lineWidth=.8+R()*1.2; x.beginPath(); x.moveTo(X,Y);   // grietas
      for(let k=0;k<10;k++){ a+=(R()-.5)*1.1; X+=Math.cos(a)*(6+R()*12); Y+=Math.sin(a)*(6+R()*12); x.lineTo(X,Y); } x.stroke(); }
    for(let i=0;i<5;i++){ const g=x.createRadialGradient(R()*N,R()*N,0,R()*N,R()*N,60+R()*90); g.addColorStop(0,'rgba(20,20,22,.22)'); g.addColorStop(1,'rgba(20,20,22,0)'); x.fillStyle=g; x.fillRect(0,0,N,N); }   // manchas de aceite
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=typeof ANISO!=='undefined'?ANISO:4; return _tex=t; }
  // ---- carteles ----
  function signTex(kind){ const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d');
    if(kind==='rn'){ x.fillStyle='#fff'; x.fillRect(0,0,256,256); x.fillStyle='#1d4f9c'; x.beginPath(); x.moveTo(30,24); x.lineTo(226,24); x.lineTo(226,150); x.quadraticCurveTo(226,212,128,236); x.quadraticCurveTo(30,212,30,150); x.closePath(); x.fill();
      x.fillStyle='#fff'; x.font='bold 40px sans-serif'; x.textAlign='center'; x.fillText('RUTA',128,74); x.fillText('NACIONAL',128,116); x.font='bold 84px sans-serif'; x.fillText('12',128,200); }
    else if(kind==='80'){ x.fillStyle='#fff'; x.beginPath(); x.arc(128,128,124,0,7); x.fill(); x.strokeStyle='#c8161d'; x.lineWidth=26; x.beginPath(); x.arc(128,128,108,0,7); x.stroke();
      x.fillStyle='#111'; x.font='bold 110px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('80',128,136); }
    else { x.fillStyle='#1f6b3a'; x.fillRect(0,0,256,256); x.strokeStyle='#fff'; x.lineWidth=8; x.strokeRect(10,10,236,236); x.fillStyle='#fff'; x.font='bold 40px sans-serif'; x.textAlign='center';
      x.fillText('AEROPUERTO',128,96); x.font='bold 30px sans-serif'; x.fillText('CORRIENTES',128,140); x.font='bold 70px TWIco,sans-serif'; x.fillText(' →',128,218); }
    const t=new THREE.CanvasTexture(c); t.anisotropy=4; return t; }

  function osmCalzadas(o){ const {roads,hg,roadAt,kindAt,C,inPlay}=o, T0=performance.now();
    const SEC=300, sectors=new Map(), sec=(x,z)=>{ const k=Math.floor(x/SEC)*7919+Math.floor(z/SEC); let S=sectors.get(k); if(!S){ S={x:0,z:0,n:0,asf:[B(),B(),B()],ruta:B(),curb:B(),mark:B()}; sectors.set(k,S); } return S; };
    function B(){ return {p:[],c:[],u:[]}; }
    const Y=(x,z)=>hg(x,z);
    const quad=(b,a1,a2,b1,b2,col,uv)=>{ const P=b.p; P.push(...a1,...b1,...a2, ...a2,...b1,...b2); const cc=col||[1,1,1]; for(let i=0;i<6;i++) b.c.push(cc[0],cc[1],cc[2]);
      if(uv) for(const q of [a1,b1,a2,a2,b1,b2]) b.u.push(q[0]/14,q[2]/14); };
    const urbanAt=(x,z)=>{ if(C.urban) return true; const k=kindAt(x,z); return k==='barrio'||k==='comercio'; };
    const delin=[], signs=[]; let km=0;
    // cruces de verdad = vértices que comparten dos o más calles (11/12/2026: antes "hay calle al costado" cortaba las líneas y el cordón
    // también junto a la otra mano de una autovía, y la Ruta 12 de la rotonda quedaba como un manchón de asfalto sin líneas)
    const JN=new Map(), jk=(x,z)=>Math.round(x/8)*100003+Math.round(z/8), jAdd=(x,z,i)=>{ for(const dx of [-8,0,8]) for(const dz of [-8,0,8]){ const k=jk(x+dx,z+dz); let s=JN.get(k); if(!s) JN.set(k,s=[]); s.push([x,z,i]); } };
    { const VK=new Map(); roads.forEach((L,i)=>{ if(L.tun||!L.pts||(L.t>8&&L.t!==15)) return; for(const q of L.pts){ const k=Math.round(q[0]*2)+','+Math.round(q[1]*2); let s=VK.get(k); if(!s) VK.set(k,s=new Set()); s.add(i); } });
      for(const [k,s] of VK) if(s.size>1){ const [x,z]=k.split(',').map(v=>v/2); jAdd(x,z,-1); } }
    const nearJ=(x,z,r)=>{ const s=JN.get(jk(x,z)); if(!s) return false; for(const q of s) if(Math.hypot(q[0]-x,q[1]-z)<r) return true; return false; };
    for(const L of roads){
      const t=L.t; if(L.tun||L.br||L.dirt||L.pts.length<2) continue; if(!(t<=8||t===15)) continue;
      const ruta=t<=1&&L.w>=10, dual=t<=1&&!ruta, ave=t>=2&&t<=4&&L.w>=8, svc=t===8, hw=ruta?6:Math.max(2,L.w/2-(svc?.2:.3)), cls=ruta||dual?2:ave||t<=4?1:0;
      const pts=L.pts, cum=[0]; for(let i=1;i<pts.length;i++) cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])); const Lt=cum[cum.length-1]; if(Lt<3) continue;
      const curbs=!ruta&&!svc&&t>=2; const ss=[]; for(let s=0;s<Lt;s+=2) ss.push(s); ss.push(Lt);
      const at=s=>polyAt(pts,cum,Math.max(0,Math.min(Lt,s)));
      const smp=ss.map(s=>{ const p=at(s), a=at(s-1.2), b=at(s+1.2); let dx=b[0]-a[0], dz=b[1]-a[1]; const l=Math.hypot(dx,dz)||1; dx/=l; dz/=l;
        const nx=-dz, nz=dx, side=d=>{ const X=p[0]+nx*d, Z=p[1]+nz*d; return roadAt(X,Z)>200&&!(W.deckAt&&W.deckAt(X,Z)!==null); };
        const nj=nearJ(p[0],p[1],hw+9), rl=side(hw+2.6)||side(hw+5), rr=side(-hw-2.6)||side(-hw-5);
        // jl/jr = cruce de ese lado; ml/mr = calle pegada sin cruce (la otra mano de una autovía: cantero en vez de nada)
        return {s,x:p[0],z:p[1],nx,nz,jl:rl&&nj,jr:rr&&nj,ml:rl&&!nj,mr:rr&&!nj,in:inPlay(p[0],p[1],80),urb:curbs&&urbanAt(p[0],p[1])}; });
      const off=(q,d,dy)=>{ const X=q.x+q.nx*d, Z=q.z+q.nz*d; return [X,Y(X,Z)+(dy||0),Z]; };
      if(ruta) km+=Lt;
      for(let i=0;i<smp.length-1;i++){ const a=smp[i], b=smp[i+1]; if(!a.in&&!b.in) continue; const S=sec((a.x+b.x)/2,(a.z+b.z)/2); S.x+=a.x; S.z+=a.z; S.n++;
        const lift=.06;
        if(ruta){ // banquina izquierda, calzada, banquina derecha (más clara), y banquina de tierra afuera
          const bands=[[hw,3.65,[1.13,1.12,1.1]],[3.65,-3.65,[.93,.93,.93]],[-3.65,-hw,[1.13,1.12,1.1]]];
          for(const [d1,d2,col] of bands) quad(S.ruta,off(a,d1,lift),off(a,d2,lift),off(b,d1,lift),off(b,d2,lift),col,1);
          if(!(a.jl&&b.jl)) quad(S.curb,off(a,hw+1.8,lift*.4),off(a,hw,lift*.6),off(b,hw+1.8,lift*.4),off(b,hw,lift*.6),[.52,.47,.4]);
          if(!(a.jr&&b.jr)) quad(S.curb,off(a,-hw,lift*.6),off(a,-hw-1.8,lift*.4),off(b,-hw,lift*.6),off(b,-hw-1.8,lift*.4),[.52,.47,.4]);
        } else quad(S.asf[cls],off(a,hw,lift),off(a,-hw,lift),off(b,hw,lift),off(b,-hw,lift),[1,1,1],1);
        // autovía: cantero central de hormigón con cordón del lado de la otra mano (no en los cruces)
        if(dual) for(const sd of [1,-1]){ if(!(sd>0?a.ml&&b.ml:a.mr&&b.mr)) continue; const e=hw*sd, k=sd, h=.16, cc=[.78,.77,.73];
          quad(S.curb,off(a,e,lift),off(a,e,lift+h),off(b,e,lift),off(b,e,lift+h),cc);
          quad(S.curb,off(a,e,lift+h),off(a,e+1.2*k,lift+h),off(b,e,lift+h),off(b,e+1.2*k,lift+h),[.42,.5,.3]); }   // pasto del cantero
        // calles fuera del barrio: banquina de tierra y ripio que marca el borde (antes el asfalto se fundía con el campo)
        if(!ruta&&!dual&&!(a.urb&&b.urb)&&t<=7) for(const sd of [1,-1]){ if((sd>0?a.jl||b.jl||a.ml||b.ml:a.jr||b.jr||a.mr||b.mr)) continue; const e=hw*sd;
          quad(S.curb,off(a,e,lift*.7),off(a,e+1.1*sd,lift*.35),off(b,e,lift*.7),off(b,e+1.1*sd,lift*.35),[.5,.45,.37]); }
        // cordón y vereda (cortados en las esquinas)
        if(a.urb&&b.urb) for(const sd of [1,-1]){ if((sd>0?a.jl||b.jl:a.jr||b.jr)) continue; const e=hw*sd, k=sd, h=.14, cw=.18, vw=1.6, cc=[.74,.73,.7], vc=[.66,.65,.62];
          quad(S.curb,off(a,e,lift),off(a,e,lift+h),off(b,e,lift),off(b,e,lift+h),cc);                       // cara del cordón
          quad(S.curb,off(a,e,lift+h),off(a,e+cw*k,lift+h),off(b,e,lift+h),off(b,e+cw*k,lift+h),[.8,.79,.76]);   // borde
          quad(S.curb,off(a,e+cw*k,lift+h-.02),off(a,e+(cw+vw)*k,lift+h-.02),off(b,e+cw*k,lift+h-.02),off(b,e+(cw+vw)*k,lift+h-.02),vc);   // vereda
          quad(S.curb,off(a,e+(cw+vw)*k,lift+h-.02),off(a,e+(cw+vw)*k,-.15),off(b,e+(cw+vw)*k,lift+h-.02),off(b,e+(cw+vw)*k,-.15),[.55,.54,.51]); }
      }
      // líneas pintadas (cada 1 m; se cortan en los cruces)
      const line=(d,wd,col,dash,skip)=>{ for(let s=0;s+1<=Lt;s+=1){ if(dash&&((s%8)>=3)) continue; const q1=at(s), q2=at(s+1);
          const i=Math.min(smp.length-1,Math.round(s/2)), q=smp[i]; if(!q.in||skip(q)) continue; const S=sec(q1[0],q1[1]), a={x:q1[0],z:q1[1],nx:q.nx,nz:q.nz}, b={x:q2[0],z:q2[1],nx:q.nx,nz:q.nz}, dy=.085;
          quad(S.mark,off(a,d+wd/2,dy),off(a,d-wd/2,dy),off(b,d+wd/2,dy),off(b,d-wd/2,dy),col); } };
      const WH=[.92,.92,.88], YE=[.95,.72,.12];
      if(ruta){ line(3.6,.15,WH,0,q=>q.jl); line(-3.6,.15,WH,0,q=>q.jr); line(.13,.11,YE,0,q=>q.jl||q.jr); line(-.13,.11,YE,0,q=>q.jl||q.jr);
        for(let s=20;s<Lt;s+=40){ const q=smp[Math.min(smp.length-1,Math.round(s/2))]; if(!q.in) continue; if(!q.jl) delin.push(off(q,hw+1.1,0)); if(!q.jr) delin.push(off(q,-hw-1.1,0)); }
        // carteles: escudo RN 12 y máxima 80 cada ~700 m, mirando a los que vienen
        for(let s=120;s<Lt-60;s+=700){ const q=smp[Math.min(smp.length-1,Math.round(s/2))]; if(!q.in||q.jl||q.jr) continue; signs.push({p:off(q,hw+2.4,0),a:Math.atan2(-q.nz,q.nx),k:'rn'}); signs.push({p:off(q,-hw-2.4,0),a:Math.atan2(q.nz,-q.nx),k:'80'}); } }
      else if(dual){ line(hw-.35,.15,WH,0,q=>q.jl); line(-hw+.35,.15,WH,0,q=>q.jr); line(0,.12,WH,1,q=>q.jl||q.jr);   // una mano de una autovía: 2 carriles, bordes continuos
        for(let s=20;s<Lt;s+=40){ const q=smp[Math.min(smp.length-1,Math.round(s/2))]; if(q.in&&!q.jl) delin.push(off(q,hw+1.1,0)); } }
      else if(ave) line(0,.12,WH,1,q=>q.jl||q.jr);
      if(!ruta&&!dual&&t<=4) { line(hw-.25,.12,WH,0,q=>q.jl||q.urb); line(-hw+.25,.12,WH,0,q=>q.jr||q.urb); }
    }
    if(W._aero&&km){ // "AEROPUERTO" en la ruta, del lado de la terminal, en el punto más cercano
      let best=null, bd=1e9; for(const L of roads){ if(L.t>1||L.br||L.tun) continue; for(const p of L.pts){ const d=Math.hypot(p[0]-W._aero.x,p[1]-W._aero.z); if(d<bd){ bd=d; best=p; } } }
      if(best&&bd<900){ const dx=W._aero.x-best[0], dz=W._aero.z-best[1], l=Math.hypot(dx,dz)||1, X=best[0]+dx/l*9, Z=best[1]+dz/l*9; signs.push({p:[X,hg(X,Z),Z],a:Math.atan2(-dx,-dz),k:'aero',big:1}); } }
    // ---- mallas ----
    const tex=asphaltTex(), mk=(b,mat,uv)=>{ if(!b.p.length) return null; const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
      if(uv) g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2)); g.computeVertexNormals(); g.computeBoundingSphere(); const m=new THREE.Mesh(g,mat); m.receiveShadow=true; return m; };
    const ofs=(f,u)=>({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:u});
    const mAsf=[0,1,2].map(i=>new THREE.MeshLambertMaterial(Object.assign({map:tex,vertexColors:true},ofs(-1-i,-2-2*i))));
    const mCurb=new THREE.MeshLambertMaterial(Object.assign({vertexColors:true,side:THREE.DoubleSide},ofs(-2,-4))), mMark=new THREE.MeshLambertMaterial(Object.assign({vertexColors:true},ofs(-5,-12)));
    let nm=0; for(const S of sectors.values()){ if(!S.n) continue; const cx=S.x/S.n, cz=S.z/S.n, cy=hg(cx,cz);
      const list=[...S.asf.map((b,i)=>[mk(b,mAsf[i],1),1500]),[mk(S.ruta,mAsf[2],1),1500],[mk(S.curb,mCurb),650],[mk(S.mark,mMark),800]];
      for(const [m,d] of list){ if(!m) continue; worldGroup.add(m); nm++; cullAdd(m,cx,cy,cz,SEC*.85,d); } }
    // delineadores (poste blanco con banda negra y reflectivo) y carteles
    if(delin.length){ const pg=new THREE.BoxGeometry(.1,1.05,.1); pg.translate(0,.52,0); const rg=new THREE.BoxGeometry(.11,.14,.11); rg.translate(0,.9,0);
      const im=new THREE.InstancedMesh(pg,new THREE.MeshLambertMaterial({color:0xeeeeea}),delin.length), ir=new THREE.InstancedMesh(rg,new THREE.MeshBasicMaterial({color:0xff9a1e}),delin.length), m4=new THREE.Matrix4();
      delin.forEach((p,i)=>{ m4.makeTranslation(p[0],p[1],p[2]); im.setMatrixAt(i,m4); ir.setMatrixAt(i,m4); }); worldGroup.add(im); worldGroup.add(ir); }
    if(signs.length){ const pole=new THREE.MeshLambertMaterial({color:0x8d9196}), back=new THREE.MeshLambertMaterial({color:0x9a9ea3}), TX={};
      for(const sg of signs){ const g=new THREE.Group(), big=sg.big, H=big?3.2:2.3, sw=big?2.6:.95;
        for(const px of big?[-1.1,1.1]:[0]){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,H,6),pole); c.position.set(px,H/2,0); g.add(c); }
        const tx=TX[sg.k]||(TX[sg.k]=signTex(sg.k)), pl=new THREE.Mesh(new THREE.PlaneGeometry(sw,sw),new THREE.MeshLambertMaterial({map:tx,transparent:sg.k==='80'})); pl.position.set(0,H+sw/2-.2,.04); g.add(pl);
        const bk=new THREE.Mesh(new THREE.PlaneGeometry(sw,sw),back); bk.rotation.y=Math.PI; bk.position.copy(pl.position); bk.position.z=.02; if(sg.k!=='80') g.add(bk);
        g.position.set(sg.p[0],sg.p[1],sg.p[2]); g.rotation.y=sg.a; worldGroup.add(g); } }
    Object.assign(INFO,{mallas:nm,sectores:sectors.size,delineadores:delin.length,carteles:signs.length,rutaKm:+(km/1000).toFixed(2),ms:Math.round(performance.now()-T0)});
  }
  window.osmCalzadas=osmCalzadas; window.calzadasInfo=()=>INFO;
})();
