/* ---------- Hangar con vida (17/12/2026, pedido de Sebastián: "que haya más vida, que pasen tanques en reparación, que pasen tanquistas e
   ingenieros, algo más vivido y que sobre todo tengan detalles realistas"). Todo por código, lejos del tanque del garaje (no tapa la cámara):
   · Puente grúa (x -22): un tanque de tu nación con la torre colgada del gancho con 4 eslingas, que baja y sube despacio; dos mecánicos
     sobre el casco mirando el aro, uno abajo con la cuerda guía y un soldador con chispas en el costado.
   · Fosa de la derecha (36, 9): un tanque con las tapas del motor levantadas y el motor V afuera, colgado de un aparejo en A; un mecánico
     acostado en la camilla debajo (se le ven las piernas), otro con la llave en el motor, gatos, orugas y una rueda sueltas, lámpara de trabajo.
   · Rescate: cada ~3 min entra por el portón de la derecha el vehículo de rescate de tu nación (rescate.js) remolcando con la barra un tanque
     quemado; lo deja sobre la fosa de atrás (36,-19), lo desengancha y sale marcha atrás. Los mecánicos lo arreglan (se le va el hollín),
     gira en el lugar y sale por el portón con un guía caminando adelante que le hace señas.
   · Gente: dos tanquistas que dan vueltas charlando, un ingeniero con la caja de herramientas que va del taller a la grúa, un soldado con un
     cajón de munición, un oficial con la planilla, uno que barre y dos sentados en cajones tomando mate.
   Se arma con la nación del garaje (hgShow) y se rehace si cambia. Mientras llega el camión (body.llega) el convoy se esconde. */
(function(){
  if(typeof THREE==='undefined'||typeof baseScene!=='function') return;
  const V={sc:null,root:null,nat:null,era:3,want:null,t:0,bays:[],people:[],conv:null,sparks:[],busy:false};
  const L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const MAT={dk:L(0x2a2c2e),steel:L(0x8a9096),yel:L(0xe2b21c),wood:L(0x8a6a44),red:L(0x9a2a22),olive:L(0x4f5634),rope:L(0xc9b48a),rub:L(0x1b1c1e),
    crate:L(0x6b6a3e),brass:L(0xb08a3c),blue:L(0x2d5a8a),glow:new THREE.MeshBasicMaterial({color:0xfff2c8}),mate:L(0x6a4a2a),bomb:L(0xb8bcc0),paper:L(0xe8e4d8)};
  const B=(w,h,d,x,y,z,m,p)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; (p||V.root).add(o); return o; };
  const C=(r0,r1,h,x,y,z,m,p,rx,rz,s)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,s||10),m); o.position.set(x,y,z); if(rx) o.rotation.x=rx; if(rz) o.rotation.z=rz; o.castShadow=true; (p||V.root).add(o); return o; };
  const rnd=Math.random, pick=a=>a[Math.floor(rnd()*a.length)];

  // ---------------- tanques ----------------
  function candidates(nat,era){ const ok=k=>{ const v=VEH[k]; return v&&v.nation===nat&&v.m&&!v.support&&!v.special&&!v.static&&!v.aa&&!/^(ht_|aa_)/.test(k); };
    let L1=Object.keys(VEH).filter(k=>ok(k)&&VEH[k].era===era); if(L1.length<2) L1=Object.keys(VEH).filter(ok); return L1; }
  function tank(k,gente){ try{ const t=introTank(k); t.root.traverse(o=>{ if(o.isMesh&&o.userData.crewFig&&!gente) o.visible=false;   /* estacionados: sin nadie adentro (los descubiertos mostraban a la tripulación); los que andan por el camino sí */
      if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); return t; }catch(e){ console.warn('hangar-vida:',k,e); return null; } }
  function rescueKey(nat,era){ const H=k=>VEH[k]?k:null; if(era>=5) return nat==='ru'?H('vt55_ru'):['de','la','br'].includes(nat)?H('bpz2_de'):H('m88_us');
    return nat==='de'||nat==='it'||nat==='jp'?H('berge_de'):nat==='ru'?H('su100g_ru'):H('m31_us'); }
  // hollín: copia los materiales del tanque y los oscurece (k = 0 limpio, 1 quemado)
  function sootable(t){ const L2=[], seen=new Map(); t.root.traverse(o=>{ if(!o.isMesh||!o.material||o.userData.som) return; const one=m=>{ if(!m||!m.color) return m; let c=seen.get(m); if(!c){ c=m.clone(); c.userData.c0=m.color.clone(); seen.set(m,c); L2.push(c); } return c; };
      o.material=Array.isArray(o.material)?o.material.map(one):one(o.material); });
    const tint=new THREE.Color(0x24201c); return k=>{ for(const m of L2){ m.color.copy(m.userData.c0).lerp(tint,k*.78); } }; }

  // ---------------- personas ----------------
  function person(kind,nat){ let pm=null; try{ pm=personMesh({kind,team:0,nat}); }catch(e){ return null; } const P={g:pm.g,p:pm.parts||{},ph:rnd()*6,mode:'idle'};
    if(P.p.wep) P.p.wep.visible=false; P.g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); V.root.add(P.g); V.people.push(P); return P; }
  function hold(P,what){ const p=P.p; if(!p.armR) return;
    if(what==='tool'){ const b=new THREE.Group(); B(.5,.22,.2,0,0,0,MAT.red,b); B(.3,.04,.04,0,.14,0,MAT.dk,b); b.position.set(0,-.66,.05); p.armR.add(b); P.carry='tool'; }
    if(what==='crate'&&p.torso){ const b=new THREE.Group(); B(.6,.3,.34,0,0,0,MAT.crate,b); B(.62,.03,.36,0,.1,0,MAT.dk,b); b.position.set(0,-.05,.38); p.torso.add(b); P.carry='crate'; }
    // la planilla va apoyada en la mano izquierda (codo doblado, clipMano) y la derecha escribe: antes colgaba del brazo estirado y flotaba
    if(what==='clip'&&p.hip){ const b=new THREE.Group(); B(.24,.32,.012,0,0,0,MAT.wood,b); B(.21,.28,.006,0,-.01,-.009,MAT.paper,b); B(.1,.035,.02,0,.145,-.01,MAT.steel,b); for(let i=0;i<6;i++) B(.16,.006,.002,0,.09-i*.035,-.013,MAT.dk,b); b.position.set(-.05,.27,.31); b.rotation.x=.85; p.hip.add(b); P.carry='clip'; P.clip=b; }
    if(what==='broom'&&p.armR){ const b=new THREE.Group(); C(.018,.018,1.35,0,0,0,MAT.wood,b); B(.45,.08,.1,0,-.7,0,MAT.dk,b); b.position.set(0,-.55,.25); b.rotation.x=.75; p.armR.add(b); P.carry='broom'; }
    if(what==='mate'&&p.armR){ const b=new THREE.Group(); const m=C(.045,.035,.1,0,0,0,MAT.mate,b); C(.004,.004,.14,.015,.08,0,MAT.brass,b); b.position.set(0,-.6,.08); p.armR.add(b); P.carry='mate'; }
    if(what==='wrench'&&p.armR){ const b=new THREE.Group(); B(.03,.3,.015,0,0,0,MAT.steel,b); b.position.set(0,-.66,.06); p.armR.add(b); P.carry='wrench'; } }
  function llave(P){ const p=P.p; if(!p.armR) return null; const b=new THREE.Group(); C(.016,.016,.85,0,0,.3,MAT.steel,b,Math.PI/2); C(.035,.035,.09,0,-.03,.72,MAT.steel,b); b.position.set(-.12,-.62,.02); b.rotation.x=1.15; p.armR.add(b); return b; }
  // pose por cuadro: caminar, quieto, trabajar agachado, soldar, señas, acostado, sentado, barrer
  // agacharse desde la cadera: torso, cabeza y brazos van juntos y las piernas compensan (antes se inclinaba solo el torso y la cabeza quedaba en el aire)
  function bend(p,a){ if(!p.hip){ return; } p.hip.rotation.x=a; p.legL.rotation.x-=a; p.legR.rotation.x-=a; }
  // brazos estirados hacia algo que está a la altura h (m sobre los pies) y a z metros adelante
  const _hi=new THREE.Vector3(), _pi=new THREE.Vector3(-.7,-1,-.2), _pd=new THREE.Vector3(.8,-1,-.2), _hz=new THREE.Vector3();
  function clipMano(P,esc){ const p=P.p; if(!P.clip||!window.armIK) return; P.clip.updateMatrix(); armIK(p.armL,_hi.set(-.09,-.1,.035).applyMatrix4(P.clip.matrix),_pi); if(esc) armIK(p.armR,_hz.set(.03+Math.sin(P.ph*5)*.035,.03-((P.ph*.12)%1)*.09,-.05).applyMatrix4(P.clip.matrix),_pd); }
  const alcanza=(p,h,z,b)=>-(Math.PI/2+Math.atan2(h-1.42,z||.45))-(b||0);
  function pose(P,dt,spd){ const p=P.p; if(!p.legL) return; P.ph+=dt*(spd>.1?spd*4.2:1.2);
    const set=(o,x,z)=>{ if(o){ o.rotation.x=x; if(z!=null) o.rotation.z=z; } };
    const m=P.mode, s=Math.sin(P.ph);
    for(const A of [p.armL,p.armR]) if(A){ A.rotation.set(0,0,0); if(A.userData.fore) A.userData.fore.rotation.set(0,0,0); }
    if(p.hip){ p.hip.rotation.x=0; p.hip.position.y=.88; p.hip.rotation.z=0; } set(p.torso,0); if(p.head){ p.head.rotation.y=0; p.head.rotation.x=0; }
    if(spd>.1){ set(p.legL,s*.5); set(p.legR,-s*.5); if(p.hip) p.hip.position.y=.88+Math.abs(Math.cos(P.ph))*.025; if(window.PIERNAS) PIERNAS(p,'anda',spd,P.ph,spd*4.2);
      if(P.carry==='crate'){ set(p.armL,-1.25); set(p.armR,-1.25); }
      else if(P.carry==='tool'){ set(p.armL,-s*.4); set(p.armR,.05,-.12); }
      else if(P.carry==='clip'){ set(p.armR,s*.35); clipMano(P); }
      else { set(p.armL,-s*.38); set(p.armR,s*.38); }
      if(m==='guide'){ set(p.armL,-2.7+Math.sin(P.ph*.6)*.3); set(p.armR,-2.4-Math.sin(P.ph*.6)*.4); }
      return; }
    set(p.legL,0); set(p.legR,0); if(window.PIERNAS&&m!=='lie'&&m!=='sit'&&m!=='weld') PIERNAS(p,'pie');
    if(m==='work'){ set(p.armL,-1.0); set(p.armR,-.95+Math.sin(P.ph*5)*.25); bend(p,.6); if(p.head) p.head.rotation.y=Math.sin(P.ph*.3)*.2; }
    // guiar una carga colgada: las dos manos apoyadas en el borde (P.h = altura del borde), empuja apenas y la sigue con la vista
    else if(m==='guia'){ const h=Math.max(.75,Math.min(2.05,P.h||1.6)), b=h<1.2?.55-(h-.75)*.9:.12, a=alcanza(p,h,.5,0)+Math.sin(P.ph*.8)*.05; set(p.armL,a+b*-.1,.12); set(p.armR,a-Math.sin(P.ph*.8)*.06,-.12); bend(p,b); if(p.head) p.head.rotation.x=Math.max(-.5,Math.min(.4,(1.5-h)*.7)); }
    // señas al del puente grúa: un brazo en alto que baja despacio ("bajá, bajá"), mirando la carga
    else if(m==='sena'){ set(p.armL,-.15,.08); set(p.armR,-2.75+Math.sin(P.ph*1.6)*.45,-.18); if(p.head) p.head.rotation.x=-.45; }
    // apretar bulones: rodilla en tierra, las dos manos en la llave larga
    else if(m==='aprieta'){ if(p.hip) p.hip.position.y=.55; if(window.PIERNAS) PIERNAS(p,'rod'); const q=Math.sin(P.ph*2.6); set(p.armL,-1.15+q*.22,.14); set(p.armR,-1.25+q*.28,-.14); if(p.hip) p.hip.rotation.x=.42+q*.05; if(p.head) p.head.rotation.x=.15; }
    else if(m==='weld'){ if(p.hip){ p.hip.position.y=.55; } set(p.legL,-1.3); set(p.legR,-.6); if(window.PIERNAS) PIERNAS(p,'rod'); if(p.hip) p.hip.rotation.x=.3; set(p.armL,-1.2); set(p.armR,-1.1+Math.sin(P.ph*1.5)*.04); }
    else if(m==='wrench'){ set(p.armL,-1.2); set(p.armR,-1.3+Math.sin(P.ph*3.2)*.3); bend(p,.22); }
    else if(m==='rope'){ const q=Math.sin(P.ph*.7)*.08; set(p.armL,-1.55+q,.2); set(p.armR,-1.35+q,-.1); bend(p,-.13); if(p.head) p.head.rotation.x=-.35; }
    else if(m==='look'){ set(p.armL,-.2); set(p.armR,-.2); if(p.head) p.head.rotation.y=Math.sin(P.ph*.4)*.5; }
    else if(m==='lie'){ if(p.hip){ p.hip.position.y=.16; p.hip.rotation.x=-Math.PI/2; } set(p.legL,.05); set(p.legR,-.25); set(p.armL,-2.9); set(p.armR,-2.7+Math.sin(P.ph*5)*.2); }
    else if(m==='sit'){ if(p.hip) p.hip.position.y=.5; set(p.legL,-1.45); set(p.legR,-1.35); if(window.PIERNAS) PIERNAS(p,'sit'); if(P.carry==='mate'){ const a=(Math.sin(P.ph*.5)+1)/2; set(p.armR,-1.0-a*1.2); set(p.armL,-.6); } else { set(p.armL,-.6+Math.sin(P.ph*.7)*.25); set(p.armR,-.5); } if(p.head) p.head.rotation.y=P.look||0; }
    else if(m==='sweep'){ set(p.armR,-.7+Math.sin(P.ph*2)*.35); set(p.armL,-.9+Math.sin(P.ph*2)*.35); bend(p,.22); }
    else if(m==='clip'){ clipMano(P,1); if(p.head){ const l=Math.sin(P.ph*.35)>.4; p.head.rotation.x=l?-.1:.42; p.head.rotation.y=l?Math.sin(P.ph*.7)*.3:0; } }
    else { set(p.armL,0); set(p.armR,0); } }
  // recorrido en lazo con paradas: pts = [[x,z,espera,modo,mira]]
  function walker(P,pts,spd){ P.route={pts,i:0,wait:0,spd:spd||1.25}; const [x,z]=pts[0]; P.g.position.set(x,0,z); }
  function stepWalker(P,dt){ const R=P.route; if(!R) { pose(P,dt,0); return; }
    if(R.wait>0){ R.wait-=dt; P.mode=R.pts[R.i][3]||'idle'; if(R.pts[R.i][4]!=null) P.g.rotation.y=R.pts[R.i][4]; pose(P,dt,0); return; }
    const n=(R.i+1)%R.pts.length, [tx,tz]=R.pts[n], g=P.g, dx=tx-g.position.x, dz=tz-g.position.z, d=Math.hypot(dx,dz);
    if(d<.08){ R.i=n; R.wait=R.pts[n][2]||0; return; }
    const v=Math.min(d,R.spd*dt); g.position.x+=dx/d*v; g.position.z+=dz/d*v;
    const want=Math.atan2(dx,dz); let a=want-g.rotation.y; a=Math.atan2(Math.sin(a),Math.cos(a)); g.rotation.y+=a*Math.min(1,dt*6);
    P.mode='walk'; pose(P,dt,R.spd); if(P.pair){ const Q=P.pair; Q.g.position.set(g.position.x+Math.cos(g.rotation.y)*.75,0,g.position.z-Math.sin(g.rotation.y)*.75); Q.g.rotation.y=g.rotation.y; Q.mode='walk'; pose(Q,dt,R.spd); if(Q.p.head) Q.p.head.rotation.y=.5; } }

  // ---------------- chispas de soldadura ----------------
  function sparks(pos){ const n=40, geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));
    const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:0xffc060,size:.06,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); pts.position.copy(pos); pts.frustumCulled=false; V.root.add(pts);
    const fl=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:0xcfe4ff})); fl.position.copy(pos); V.root.add(fl);
    const halo=new THREE.Mesh(new THREE.SphereGeometry(.45,10,8),new THREE.MeshBasicMaterial({color:0x8fb8ff,transparent:true,opacity:.18,depthWrite:false,blending:THREE.AdditiveBlending})); halo.position.copy(pos); V.root.add(halo);
    const S={pts,fl,halo,v:new Float32Array(n*3),life:new Float32Array(n),n,ph:rnd()*9}; V.sparks.push(S); return S; }
  function stepSparks(S,dt){ S.ph+=dt; const on=(S.ph%6)<3.2; const pa=S.pts.geometry.attributes.position, A=pa.array;
    for(let i=0;i<S.n;i++){ S.life[i]-=dt; if(S.life[i]<=0){ if(on&&rnd()<.5){ S.life[i]=.2+rnd()*.45; A[i*3]=A[i*3+1]=A[i*3+2]=0; S.v[i*3]=(rnd()-.5)*2.2; S.v[i*3+1]=rnd()*1.6; S.v[i*3+2]=rnd()*1.6; } else { A[i*3+1]=-99; continue; } }
      S.v[i*3+1]-=9.8*dt; A[i*3]+=S.v[i*3]*dt; A[i*3+1]+=S.v[i*3+1]*dt; A[i*3+2]+=S.v[i*3+2]*dt; if(A[i*3+1]<-S.pts.position.y){ A[i*3+1]=-S.pts.position.y; S.v[i*3+1]*=-.3; S.v[i*3]*=.5; S.v[i*3+2]*=.5; } }
    pa.needsUpdate=true; const f=on&&rnd()<.75; S.fl.visible=f; S.halo.visible=f; if(f){ S.fl.scale.setScalar(.6+rnd()*.9); S.halo.material.opacity=.1+rnd()*.15; } }

  // ---------------- utilería realista ----------------
  function workLamp(x,z,ry){ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry||0; V.root.add(g);
    for(let i=0;i<3;i++){ const a=i/3*Math.PI*2; const l=C(.015,.015,1.5,Math.sin(a)*.35,.72,Math.cos(a)*.35,MAT.dk,g); l.rotation.set(-Math.cos(a)*.24,0,Math.sin(a)*.24); }
    C(.02,.02,.8,0,1.8,0,MAT.dk,g); const h=B(.32,.24,.14,0,2.2,.05,MAT.yel,g); h.rotation.x=.5; const lens=new THREE.Mesh(new THREE.PlaneGeometry(.26,.18),MAT.glow); lens.position.set(0,2.16,.13); lens.rotation.x=.5; g.add(lens); return g; }
  function jack(x,z,h){ const g=new THREE.Group(); g.position.set(x,0,z); V.root.add(g); B(.4,.05,.4,0,.025,0,MAT.red,g); C(.05,.08,h,0,h/2,0,MAT.red,g); B(.22,.05,.22,0,h,0,MAT.dk,g); return g; }
  function trackRun(x,z,ry,n){ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; V.root.add(g); for(let i=0;i<n;i++){ B(.5,.05,.16,0,.03,i*.17,MAT.dk,g); B(.08,.06,.04,0,.07,i*.17,MAT.steel,g); } return g; }
  function engineBlock(g,x,y,z){ const e=new THREE.Group(); e.position.set(x,y,z); g.add(e);
    // V12: bloque con nervios, dos bancos de cilindros con tapas y bujías, múltiples de escape, filtros de aire, volante, poleas con correa y mangueras
    const gr=L(0x5a6058), al=L(0x9aa09c), rust=L(0x6a4630), bk=MAT.dk; B(.62,.5,1.6,0,-.05,0,gr,e); B(.5,.2,1.4,0,-.38,0,L(0x2f3230),e); for(let i=0;i<7;i++) B(.66,.4,.03,0,-.05,-.72+i*.24,bk,e);
    for(const s of [-1,1]){ const b=new THREE.Group(); b.position.set(s*.3,.3,0); b.rotation.z=-s*.6; e.add(b); B(.32,.34,1.5,0,.05,0,gr,b); B(.28,.09,1.52,0,.27,0,al,b); for(let i=0;i<7;i++) C(.02,.02,.03,(i%2?.1:-.1),.33,-.68+i*.226,MAT.steel,b,0,0,6);
      for(let i=0;i<6;i++){ C(.045,.045,.24,s*.24,.08,-.62+i*.25,rust,b,0,Math.PI/2,8); C(.012,.012,.2,-s*.12,.4,-.62+i*.25,bk,b,.3,0,5); } C(.075,.075,1.5,s*.36,.08,0,rust,b,Math.PI/2,0,10); }
    for(const z of [-.4,.4]){ C(.19,.19,.16,0,.72,z,al,e,0,0,16); C(.2,.2,.03,0,.81,z,bk,e,0,0,16); C(.06,.08,.24,0,.55,z,gr,e); }
    C(.3,.3,.07,0,-.05,-.86,MAT.steel,e,Math.PI/2,0,24); C(.31,.31,.02,0,-.05,-.86,bk,e,Math.PI/2,0,24); for(const [x,y,q] of [[0,-.12,.17],[.2,.16,.09],[-.2,.2,.1]]) C(q,q,.06,x,y,.86,bk,e,Math.PI/2,0,16); C(.1,.1,.3,.42,-.12,.4,al,e,Math.PI/2); C(.09,.09,.26,-.42,-.12,.45,bk,e,Math.PI/2); C(.03,.03,.9,-.1,.5,0,bk,e,Math.PI/2);
    return e; }

  // ---------------- armado ----------------
  function clear(){ if(V.root&&V.root.parent) V.root.parent.remove(V.root); V.root=null; V.bays=[]; V.people=[]; V.sparks=[]; V.conv=null; V.range=null; V.road=null; }
  // en pasos (29/12/2026, Sebastián: "cuando voy cambiando los tanques tiene que ser más fluido"): un tanque o un grupo de gente por vez, con cuadros en el medio
  function* build(){ if(!V.sc||!V.want) return; const {nat,era}=V.want; V.nat=nat; V.era=era; V.want=null; clear(); V.root=new THREE.Group(); V.sc.add(V.root);
    const keys=candidates(nat,era); if(!keys.length) return; const kk=()=>pick(keys);
    // --- 1) puente grúa: torre colgada ---
    const turreted=keys.filter(k=>['ligero','medio','pesado'].includes(VEH[k].cls)&&!(VEH[k].m&&VEH[k].m.w2&&VEH[k].m.w2.tur==='none'));
    { const t=tank(turreted.length?pick(turreted):kk()); if(t){ t.root.position.set(-22,0,-10.3); t.root.rotation.y=Math.PI/2; V.root.add(t.root); const tur=t.turret, y0=tur.position.y;
        const pos=new Float32Array(8*3), geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); const sl=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0x1a1a1a})); sl.frustumCulled=false; V.root.add(sl);
        const M=VEH[t.key||t.type]||{}, tw=((M.m&&M.m.tw)||2)*.38, tl=((M.m&&M.m.tl)||2.4)*.38, th=(M.m&&M.m.th)||.8;
        const B1={t,tur,y0,sl,pos,tw,tl,th,T:rnd()*12,men:[]}; V.bays.push(B1); t.root.updateMatrixWorld(true);
        // aro de la torre a la vista: agujero, corona dentada y bulones
        const rc=new THREE.Raycaster(), dn=new THREE.Vector3(0,-1,0), up=new THREE.Vector3(), enTur=o=>{ for(let q=o;q;q=q.parent) if(q===tur) return true; return false; }, sirve=q=>q.object.visible&&!(q.object.material&&q.object.material.visible===false)&&!q.object.userData.tank;
        const c0=tur.getWorldPosition(new THREE.Vector3()), alto=(x,z)=>{ rc.set(up.set(x,9,z),dn); rc.far=9; const h=rc.intersectObject(t.root,true).find(q=>sirve(q)&&!enTur(q.object)); return h?h.point.y:0; };
        const top=alto(c0.x,c0.z)||t.hTop||1.7, rr=Math.min(tw,tl)/.38*.36;
        { const g=new THREE.Group(); g.position.set(c0.x,top+.012,c0.z); V.root.add(g); const hole=new THREE.Mesh(new THREE.CircleGeometry(rr*.93,36),new THREE.MeshBasicMaterial({color:0x08090a})); hole.rotation.x=-Math.PI/2; hole.position.y=.004; g.add(hole);
          const an=new THREE.Mesh(new THREE.TorusGeometry(rr,.045,8,48),MAT.steel); an.rotation.x=Math.PI/2; an.position.y=.02; g.add(an); const nD=54, dt=new THREE.InstancedMesh(new THREE.BoxGeometry(.05,.05,.045),MAT.steel,nD), nb=24, bu=new THREE.InstancedMesh(new THREE.CylinderGeometry(.026,.026,.05,6),MAT.dk,nb), m4=new THREE.Matrix4();
          for(let i=0;i<nD;i++){ const q=i/nD*Math.PI*2; m4.makeRotationY(-q).setPosition(Math.cos(q)*(rr-.06),.02,Math.sin(q)*(rr-.06)); dt.setMatrixAt(i,m4); } for(let i=0;i<nb;i++){ const q=i/nb*Math.PI*2; m4.makeTranslation(Math.cos(q)*(rr+.1),.03,Math.sin(q)*(rr+.1)); bu.setMatrixAt(i,m4); } g.add(dt,bu); }
        // dos mecánicos sobre el casco, en lugares donde entran parados al lado de la torre: se miden con rayos (sirve para cualquier tanque)
        const L1=[]; for(let i=0;i<24;i++){ if(i%4===3) yield; const q=i/24*Math.PI*2, dx=Math.sin(q), dz=Math.cos(q); if(Math.abs(Math.atan2(Math.sin(q-t.root.rotation.y),Math.cos(q-t.root.rotation.y)))<.5) continue; let R=0;
          for(const yy of [.12,.35,.6]){ rc.set(up.set(c0.x+dx*7,c0.y+yy,c0.z+dz*7),new THREE.Vector3(-dx,0,-dz)); rc.far=7; const h=rc.intersectObject(tur,true).find(sirve); if(h) R=Math.max(R,7-h.distance); }
          R=Math.max(R,rr+.1)+.36; const x=c0.x+dx*R, z=c0.z+dz*R, h=alto(x,z), h2=alto(x+dx*.12,z+dz*.12); if(h>top-.4&&h<top+.25&&h2>top-.45) L1.push({q,x,z,h}); }
        let A=null, D2=null, bd=-1; for(const u of L1) for(const w of L1){ const g=Math.abs(Math.atan2(Math.sin(u.q-w.q),Math.cos(u.q-w.q))); if(g>bd){ bd=g; A=u; D2=w; } } if(bd<.9) D2=null;
        for(const u of [A,D2]) if(u){ const P=person('crew',nat); if(!P) continue; P.g.position.set(u.x,u.h,u.z); P.g.rotation.y=Math.atan2(c0.x-u.x,c0.z-u.z); P.ll=llave(P); P.base=u.h; B1.men.push(P); }
        const c=person('crew',nat), w=person('crew',nat); B1.dy=c0.y-top;
        if(c){ c.g.position.set(-17.6,0,-13.4); c.g.rotation.y=Math.atan2(-22+17.6,-10.3+13.4); c.mode='rope'; B1.jefe=c; }
        if(w){ w.g.position.set(-22,0,-7.6); w.g.rotation.y=Math.PI; w.mode='weld'; sparks(new THREE.Vector3(-22,.95,-8.15)); const mk=B(.24,.32,.05,0,0,0,L(0x1d2c22),w.g); mk.position.set(0,-.02,.17); B(.13,.06,.02,0,.05,.03,MAT.dk,mk); if(w.p.head) w.p.head.add(mk); }
        workLamp(-18.6,-7.2,-2.3); jack(-24.4,-13.6,.5);
        if(c){ const r=new THREE.Line(new THREE.BufferGeometry().setFromPoints([0,1,2,3,4,5,6,7,8].map(()=>new THREE.Vector3())),new THREE.LineBasicMaterial({color:0xc9b48a})); r.frustumCulled=false; V.root.add(r); B1.rope=r; } } }
    yield;
    // --- 2) fosa de la derecha: motor afuera ---
    { const t=tank(kk()); if(t){ t.root.position.set(36,0,9); t.root.rotation.y=-Math.PI/2; V.root.add(t.root); const M=(VEH[t.key]||{}).m||{L:6}, top=t.hTop||1.7, Lh=M.L||6;
        // tapas del motor levantadas (atrás del tanque = +x en el mundo)
        for(const s of [-1,1]){ const h=new THREE.Group(); h.position.set(36+Lh*.36,top+.02,9+s*.05); V.root.add(h); B(1.4,.05,.75,-.7,.0,s*.38,L(0x4f5634),h).rotation.x=0; h.rotation.x=s*1.05; }
        // aparejo en A con el motor colgado
        const ax=36+Lh/2+2.8; for(const s of [-1,1]){ const l=C(.07,.07,4.6,ax,2.2,9+s*1.3,MAT.yel,null,-s*.3); } B(.16,.16,1.4,ax,4.35,9,MAT.yel); C(.012,.012,1.6,ax,3.3,9,MAT.dk);
        const eng=engineBlock(V.root,ax,1.9,9); eng.rotation.y=Math.PI/2; V.bays.push({eng,ph:rnd()*9});
        const lie=person('crew',nat), wr=person('crew',nat), dk=person('crew',nat);
        if(lie){ lie.g.position.set(35.2,0,9.9); lie.g.rotation.y=Math.PI; lie.mode='lie'; B(.55,.06,1.5,35.2,.08,9.35,MAT.red); }
        if(wr){ wr.g.position.set(ax-.9,0,9.9); wr.g.rotation.y=Math.PI*.5+.4; wr.mode='wrench'; hold(wr,'wrench'); }
        if(dk){ dk.g.position.set(36+Lh*.2,top,9); dk.g.rotation.y=Math.PI/2; dk.mode='aprieta'; llave(dk); }
        workLamp(33,12.2,Math.PI*.8); trackRun(30,12.6,Math.PI/2,14); jack(31.6,7.1,.45); jack(40.4,7.1,.45);
        { const w=C(.4,.4,.22,ax+1.6,.4,11.6,MAT.olive,null,0,Math.PI/2,16); w.rotation.y=.3; w.rotation.z=1.35; C(.42,.42,.08,ax+1.65,.42,11.62,MAT.rub,null,0,1.35,16); }
        for(let i=0;i<3;i++) C(.3,.3,.9,ax+2.8,.45,6.6+i*.65,L([0x4f5b3e,0x2d5070,0x8a3a2a][i]),null,0,0,14);
        B(.8,.04,.8,ax-.5,.02,7.4,L(0x1a1612)); } }
    yield;
    // --- 3) gente ---
    { const a=person('crew',nat), b=person('crew',nat); if(a&&b){ a.pair=b; b.pairOf=a; walker(a,[[-48,4,3,'look'],[-30,3,0],[-29.5,16.3,4,'look'],[-47,16.6,0]],1.15); } }
    { const e=person('eng',nat); if(e){ hold(e,'tool'); walker(e,[[-8,-22,5,'idle'],[-14,-17,0],[-19,-13.5,9,'wrench',Math.PI*.8],[-13,-18,0]],1.3); } }
    yield;
    { const s=person('rifle',nat); if(s){ hold(s,'crate'); walker(s,[[14,21,2,'idle'],[24,16,0],[31,11.5,3,'idle',Math.PI/2],[22,18,0]],1.1); } }
    { const o=person('crew',nat); if(o){ hold(o,'clip'); walker(o,[[-30,-31,6,'clip',Math.PI],[0,-31.5,0],[30,-31,6,'clip',Math.PI],[0,-30.5,0]],.85); } }
    { const sw=person('crew',nat); if(sw){ hold(sw,'broom'); sw.sweep=1; walker(sw,[[-12,17.5,1,'sweep'],[10,17.5,1,'sweep']],.45); } }
    yield;
    { for(const [x,z,ry,mate] of [[-46.5,-19.2,.6,1],[-45.2,-20.8,-2.4,0]]){ const P=person('crew',nat); if(!P) continue; P.g.position.set(x,0,z); P.g.rotation.y=ry; P.mode='sit'; P.look=mate?-.4:.5; if(mate) hold(P,'mate');
        B(.55,.42,.4,x-Math.sin(ry)*.1,.21,z-Math.cos(ry)*.1,MAT.crate); }
      const termo=C(.06,.06,.32,-45.9,.16,-19.9,L(0x8a1c1c)); }
    // --- 4b) tanques de la nación esperando turno en las fosas de la izquierda, y una torre de repuesto en su caballete (31/12/2026) ---
    if(!(gfx==='baja'||gfx==='retro'||(typeof MOVIL!=='undefined'&&MOVIL))){ yield; const otros=keys.slice().sort(()=>rnd()-.5);
      for(const [i,[x,z,r]] of [[-38,9.5,2.5],[-35,-20,1.57]].entries()){ const t=tank(otros[i%otros.length]); if(!t) continue; t.root.position.set(x,0,z); t.root.rotation.y=r; V.root.add(t.root); if(t.turret&&i) t.turret.rotation.y=-.35; yield; }
      const ct=turreted.length&&tank(pick(turreted)); if(ct&&ct.turret&&ct.turret!==ct.root){ const G=new THREE.Group(), T=ct.turret, m=((VEH[ct.key]||{}).m)||{}, r=Math.max(.7,(m.tw||1.8)*.36); G.position.set(-7.5,0,22); G.rotation.y=1.45; V.root.add(G); T.parent.remove(T); T.position.set(0,1.02,0); T.rotation.set(0,0,0); G.add(T); T.updateMatrixWorld(true);
        const bb=new THREE.Box3(); T.traverse(o=>{ if(o.isMesh&&o.visible&&o.geometry&&!(o.material&&o.material.visible===false)){ o.geometry.computeBoundingBox(); bb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } }); if(isFinite(bb.min.y)) T.position.y+=.95-bb.min.y;
        for(const s of [-1,1]){ B(.22,.24,r*2.6,s*r*.75,.83,0,MAT.wood,G); for(const q of [-1,1]){ B(.2,.72,.2,s*r*.75,.36,q*r,MAT.wood,G); } B(.12,.12,r*2,s*r*.75,.25,0,MAT.wood,G); } for(const q of [-1,1]) B(r*1.7,.2,.2,0,.12,q*r,MAT.wood,G); } }
    // --- 5) afuera: polígono de tiro (derecha) y camino con columnas (izquierda) ---
    yield;
    try{ yield* buildRange(turreted.length?turreted:keys); }catch(e){ console.warn('hangar-vida polígono',e); }
    yield;
    try{ yield* buildRoad(keys,era); }catch(e){ console.warn('hangar-vida camino',e); }
    // --- 4) convoy de rescate (se arma en cada vuelta) ---
    V.conv={T:0,phase:'wait',wait:12};
  }

  // ================= afuera de los portones (17/12/2026, pedido de Sebastián: "de un lado un campo de pruebas de tiro y del otro que pasen
  // tanques y armamento que van a pruebas o a la batalla") =================
  // Portón de la derecha (x > 60): polígono de tiro. Dos tanques en su posición de sacos tiran por turno a blancos de madera a 150–300 m y a
  // un tanque viejo de blanco; fogonazo, humo, retroceso del tubo y polvo donde pega. Torre de control del polígono, bandera roja, cajones.
  // Portón de la izquierda (x < −60): el camino por donde llega el camión; pasan columnas de tanques, un camión remolcando un antitanque y
  // una columna de infantería que marcha por la banquina.
  const F=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c,transparent:true,depthWrite:false},o||{}));
  function targetTex(){ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'); x.fillStyle='#d8cfb4'; x.fillRect(0,0,128,128);
    for(const [r,col] of [[56,'#d8cfb4'],[44,'#1c1c1c'],[34,'#d8cfb4'],[22,'#1c1c1c'],[10,'#b8241c']]){ x.fillStyle=col; x.beginPath(); x.arc(64,64,r,0,7); x.fill(); }
    x.fillStyle='rgba(40,30,20,.6)'; for(let i=0;i<14;i++){ x.beginPath(); x.arc(30+Math.random()*68,30+Math.random()*68,2+Math.random()*2,0,7); x.fill(); } return new THREE.CanvasTexture(c); }
  function* buildRange(keys){ const R=new THREE.Group(); V.root.add(R); const RG={R,sh:[],fx:[],tg:[],t:0,next:4,turn:0}; V.range=RG;
    const dirt=L(0x8f8466), berm=L(0x7c6848), wood=MAT.wood;
    const AF=window.HANGAR_AFUERA&&HANGAR_AFUERA.R?HANGAR_AFUERA:null;   // hangar-afuera.js ya trae el suelo, el terraplén y el camino
    if(!AF){ const g=new THREE.Mesh(new THREE.PlaneGeometry(360,110),dirt); g.rotation.x=-Math.PI/2; g.position.set(310,.02,0); g.receiveShadow=true; R.add(g); }
    if(!AF) for(const [z,w] of [[-38,6],[38,6]]){ const g=new THREE.Mesh(new THREE.PlaneGeometry(340,w),L(0x8a8f6a)); g.rotation.x=-Math.PI/2; g.position.set(310,.03,z); R.add(g); }   // pasto a los costados
    if(!AF){ const b=new THREE.Mesh(new THREE.SphereGeometry(1,28,8,0,Math.PI*2,0,Math.PI/2),berm); b.scale.set(14,11,60); b.position.set(465,0,0); R.add(b); }   // terraplén de atrás
    // blancos: paneles con círculos sobre postes y un tanque viejo
    const tm=new THREE.MeshLambertMaterial({map:targetTex()});
    for(const [x,z] of [[180,-18],[210,14],[260,-6],[300,22],[330,-24]]){ const g=new THREE.Group(); g.position.set(x,0,z); R.add(g);
      B(.18,2.6,.18,0,1.3,-1.4,wood,g); B(.18,2.6,.18,0,1.3,1.4,wood,g); const p=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2.6),tm); p.position.set(-.1,1.9,0); p.rotation.y=-Math.PI/2; g.add(p);
      const bk=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2.6),wood); bk.position.set(0,1.9,0); bk.rotation.y=Math.PI/2; g.add(bk);
      for(let i=0;i<4;i++) B(1.1,.35,.6,1.0,.18+(i>2?.35:0),-1.2+(i%3)*1.2,L(0xb7a57c),g);   // sacos al pie
      RG.tg.push({g,x,z,y:1.9,sh:0}); }
    { const g=new THREE.Group(); g.position.set(245,0,30); g.rotation.y=.6; R.add(g); const hm=L(0x3a3630), W0=AF&&tank(pick(keys)); if(W0){ sootable(W0)(1.15); g.add(W0.root); if(W0.turret) W0.turret.rotation.y=.5; if(W0.gunPivot) W0.gunPivot.rotation.x=.12; AF.mancha(g,2.6,4.2); } else {    // tanque viejo de blanco, quemado
      B(6,1.1,3,0,.9,0,hm,g); B(5.6,.7,3.4,0,.45,0,L(0x262420),g); const t=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.3,.8,10),hm); t.position.set(0,1.85,.4); g.add(t); C(.08,.08,3,0,1.9,2.2,hm,g,Math.PI/2.3); }
      RG.tg.push({g,x:245,z:30,y:1.6,sh:0}); }
    // torre del polígono, bandera roja, cartel, cajones
    { const g=new THREE.Group(); g.position.set(112,0,38); R.add(g); for(const sx of [-1,1]) for(const sz of [-1,1]) C(.12,.12,6,sx*1.4,3,sz*1.4,wood,g);
      B(3.6,.15,3.6,0,6,0,wood,g); B(3.4,1.9,3.4,0,7.05,0,L(0xd8d2c2),g); B(3.1,.8,.05,0,7.4,-1.72,L(0x2a3540),g); B(4,.15,4,0,8.1,0,L(0x6e4a32),g);
      for(let i=0;i<7;i++){ B(1.0,.06,.3,.0,.4+i*.8,2.2+i*.0,wood,g); } C(.04,.04,4,1.8,10,1.8,MAT.dk,g); const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.0),F(0xc81c1c,{transparent:false,side:THREE.DoubleSide})); fl.position.set(2.6,11.4,1.8); g.add(fl); RG.flag=fl; }
    for(const [x,z] of [[100,-34],[98,30],[120,-30]]) for(let i=0;i<3;i++) B(1.1,.5,.6,x+(i%2)*.4,.25+(i>1?.5:0),z+i*.7,MAT.crate);
    // tiradores: dos tanques de la nación en sus posiciones de sacos, mirando el polígono
    for(const z of [18,-22]){ yield; const t=tank(pick(keys)); if(!t) continue; t.root.position.set(100,0,z); t.root.rotation.y=Math.PI/2; R.add(t.root); if(AF) AF.mancha(t.root,2.1,4);
      for(let i=0;i<9;i++){ const a=(i/8-.5)*2.4; B(1.1,.4,.55,100+Math.cos(a)*4.6+1.5,.2+(i%2)*.38,z+Math.sin(a)*4.6,L(0xb7a57c)); }
      const b0=t.barrel?t.barrel.position.z:0; RG.sh.push({t,b0,rec:0,aim:RG.tg[(RG.sh.length*2)%RG.tg.length]}); } }
  function fx(pos,col,size,life,grow,rise,op){ const m=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),F(col,{opacity:op||.8})); m.position.copy(pos); m.scale.setScalar(size); V.range.R.add(m); V.range.fx.push({m,t:0,life,size,grow,rise,op:op||.8}); }
  function stepRange(dt){ const RG=V.range; if(!RG) return; RG.t+=dt; if(RG.flag) RG.flag.rotation.y=Math.sin(RG.t*2.3)*.25;
    for(const S of RG.sh){ const t=S.t; if(!t.turret) continue; const T=S.aim, dx=T.x-t.root.position.x, dz=T.z-t.root.position.z;
      const want=Math.atan2(-dz,dx); t.turret.rotation.y+=(want-t.turret.rotation.y)*Math.min(1,dt*1.5); if(t.gunPivot) t.gunPivot.rotation.x=-.012;
      if(t.barrel){ S.rec=Math.max(0,S.rec-dt*1.2); t.barrel.position.z=S.b0-S.rec*.55; } }
    RG.next-=dt; if(RG.next<=0&&RG.sh.length){ RG.next=5+Math.random()*6; const S=RG.sh[RG.turn++%RG.sh.length], t=S.t;
      const mz=new THREE.Vector3(); (t.muzzle||t.barrel||t.root).getWorldPosition(mz); mz.sub(V.root.position);
      fx(mz,0xffc65a,.9,.12,6,0,.95); fx(mz,0xb8b2a6,1.2,2.6,2.6,1.2,.55); fx(new THREE.Vector3(mz.x,.6,mz.z),0xc8b48c,1.5,1.8,3.5,.4,.45);   // fogonazo, humo y polvo del soplo
      S.rec=1; const T=S.aim, d=Math.hypot(T.x-mz.x,T.z-mz.z);
      RG.pend=(RG.pend||[]).concat([{t:d/850,T}]); S.aim=RG.tg[Math.floor(Math.random()*RG.tg.length)];
      try{ if(typeof sfx==='function') sfx('cannon',null,.1,{rate:.85}); }catch(e){} }
    if(RG.pend) RG.pend=RG.pend.filter(P=>{ P.t-=dt; if(P.t>0) return true; const T=P.T, p=new THREE.Vector3(T.x+(Math.random()-.5)*4,.8,T.z+(Math.random()-.5)*4);
      fx(p,0x8a7656,1.4,2.2,4.5,1.0,.7); fx(p.clone().setY(1.5),0x5a4a38,.8,1.2,3,2.2,.6); T.sh=.5; return false; });
    for(const T of RG.tg){ if(T.sh>0){ T.sh-=dt; T.g.rotation.z=Math.sin(T.sh*60)*T.sh*.08; } }
    RG.fx=RG.fx.filter(E=>{ E.t+=dt; const k=E.t/E.life; if(k>=1){ E.m.parent&&E.m.parent.remove(E.m); E.m.geometry.dispose(); E.m.material.dispose(); return false; }
      E.m.scale.setScalar(E.size*(1+E.grow*k)); E.m.position.y+=E.rise*dt; E.m.material.opacity=E.op*(1-k); return true; }); }
  // ---- el camino de la izquierda ----
  function* buildRoad(keys,era){ const R=new THREE.Group(); V.root.add(R); const RD={R,units:[],inf:[],s:-330,dir:1,wait:3,si:0,sdir:1,swait:12};  V.road=RD;
    const AF=window.HANGAR_AFUERA&&HANGAR_AFUERA.R?HANGAR_AFUERA:null;
    if(!AF){ const g=new THREE.Mesh(new THREE.PlaneGeometry(11,900),L(era>=5?0x4a4a48:0x7a6a50)); g.rotation.x=-Math.PI/2; g.position.set(-104,.02,0); g.receiveShadow=true; R.add(g);
      for(const sx of [-1,1]){ const b=new THREE.Mesh(new THREE.PlaneGeometry(2,900),L(0x8a8460)); b.rotation.x=-Math.PI/2; b.position.set(-104+sx*6.5,.025,0); R.add(b); } }
    for(let z=-420;z<=420;z+=32){ C(.12,.16,7.5,-113,3.75,z,L(0x5a4630),R); B(1.6,.1,.1,-113,7.1,z,L(0x5a4630),R); }      // postes del telégrafo
    { const s=new THREE.Group(); s.position.set(-96,0,-14); R.add(s); C(.06,.06,2.2,0,1.1,0,MAT.dk,s); const c=document.createElement('canvas'); c.width=256; c.height=128; const x=c.getContext('2d');
      x.fillStyle='#2d3a2a'; x.fillRect(0,0,256,128); x.fillStyle='#e8e2c8'; x.font='bold 30px Arial'; x.textAlign='center'; x.fillText('← POLÍGONO',128,50); x.fillText('FRENTE →',128,98);
      const p=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.9),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c)})); p.position.set(0,2.3,0); p.rotation.y=Math.PI/2; s.add(p); }
    // la columna: tanques, el camión con el antitanque enganchado y otro tanque atrás
    const add=(o,len)=>{ R.add(o); if(AF) AF.mancha(o,1.9,len*.6); RD.units.push({o,len}); };
    for(let i=0;i<2;i++){ yield; const t=tank(pick(keys),1); if(t) add(t.root,((VEH[t.key]||{}).m||{}).L||6.5); }
    yield;
    try{ const ti=era>=5?(window.VEH4&&VEH4.camion):(window.VEH30&&VEH30.I_CAM); if(ti!=null&&typeof carMesh==='function'){ const tr=carMesh((ti<<4)|2); add(tr,8);
        const gk=(GUN_ERA[era]||GUN_ERA[3]||{})[V.nat]||(GUN_ERA[3]||{}).us; if(gk&&VEH[gk]){ const g=tank(gk); if(g){ R.add(g.root); RD.units.push({o:g.root,len:5,gun:1}); } } } }catch(e){ console.warn('hangar-vida camino',e); }
    yield;
    { const t=tank(pick(keys),1); if(t) add(t.root,((VEH[t.key]||{}).m||{}).L||6.5); }
    yield;
    // infantería que marcha por la banquina
    for(let i=0;i<8;i++){ if(i===4) yield; const P=person('rifle',V.nat); if(!P) continue; if(P.p.wep) P.p.wep.visible=true; R.add(P.g); if(AF) AF.mancha(P.g,.42,.75); P.road=1; RD.inf.push(P); } }
  function stepRoad(dt){ const RD=V.road; if(!RD) return; const hide=document.body.classList.contains('llega'); RD.R.visible=!hide; if(hide) return;
    if(RD.wait>0){ RD.wait-=dt; } else { RD.s+=RD.dir*5.5*dt; if(Math.abs(RD.s)>420){ RD.wait=14+Math.random()*20; RD.dir=-RD.dir; RD.s=-RD.dir*420; } }
    let off=0; for(const U of RD.units){ off+=U.len/2+(U.gun?1.2:5); const z=RD.s-RD.dir*off; U.o.position.set(-104+RD.dir*2.4,0,z); U.o.rotation.y=RD.dir>0?0:Math.PI; U.o.visible=RD.wait<=0||Math.abs(z)<400; off+=U.len/2; }
    if(RD.swait>0) RD.swait-=dt; else { RD.si+=RD.sdir*1.35*dt; if(Math.abs(RD.si)>420){ RD.swait=10+Math.random()*25; RD.sdir=-RD.sdir; RD.si=-RD.sdir*420; } }
    RD.inf.forEach((P,i)=>{ const z=RD.si-RD.sdir*i*1.6; P.g.position.set(-104-RD.sdir*6.2+(i%2)*.7,0,z); P.g.rotation.y=RD.sdir>0?0:Math.PI; P.mode='walk'; P.carry=null; pose(P,dt,RD.swait>0?0:1.35);
      if(P.p.armR){ P.p.armR.rotation.x=-.5; } }); }
  // recorrido del convoy: del portón de la derecha a la fosa de atrás
  const PATH=new THREE.CatmullRomCurve3([[96,-3],[72,-3],[58,-3],[50,-6.5],[46,-14],[40,-18.6],[34,-19],[22,-19]].map(([x,z])=>new THREE.Vector3(x,0,z)));
  const PLEN=PATH.getLength(), at=s=>PATH.getPointAt(Math.max(0,Math.min(1,s/PLEN))), tan=s=>PATH.getTangentAt(Math.max(0,Math.min(1,s/PLEN)));
  const place=(o,s,rev)=>{ const p=at(s), d=tan(s); o.position.set(p.x,0,p.z); o.rotation.y=Math.atan2(d.x,d.z)+(rev?Math.PI:0); };
  function convNew(){ const C=V.conv, keys=candidates(V.nat,V.era); const rk=rescueKey(V.nat,V.era); if(!keys.length||!rk) return false;
    const lead=tank(rk,1), tow=tank(pick(keys)); if(!lead||!tow) return false; V.root.add(lead.root,tow.root);
    const lenOf=t=>(((VEH[t.key]||{}).m||{}).L||6); C.lead=lead; C.tow=tow; C.D=lenOf(lead)/2+lenOf(tow)/2+2.2; C.soot=sootable(tow); C.soot(1); C.k=1;
    const bar=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1,8),MAT.dk); bar.castShadow=true; V.root.add(bar); C.bar=bar;
    C.sEnd=PLEN-(lenOf(lead)/2+2); C.sTow=C.sEnd-C.D; C.s=0; C.phase='in'; C.T=0;
    C.guide=person('crew',V.nat); if(C.guide){ C.guide.g.visible=false; C.guide.mode='guide'; }
    C.mechs=[]; for(let i=0;i<2;i++){ const P=person(i?'eng':'crew',V.nat); if(P){ P.g.visible=false; C.mechs.push(P); } }
    return true; }
  function convEnd(){ const C=V.conv; for(const o of [C.lead&&C.lead.root,C.tow&&C.tow.root,C.bar]) if(o&&o.parent) o.parent.remove(o);
    for(const P of [C.guide,...(C.mechs||[])]) if(P){ if(P.g.parent) P.g.parent.remove(P.g); V.people=V.people.filter(q=>q!==P); }
    V.conv={phase:'wait',wait:25+rnd()*30}; }
  const ease=(a,b,t)=>a+(b-a)*(t<0?0:t>1?1:t*t*(3-2*t));
  function stepConv(dt){ const C=V.conv; if(!C) return; const hide=document.body.classList.contains('llega');
    if(C.phase==='wait'){ C.wait-=dt; if(C.wait<=0&&!hide){ if(!convNew()) C.wait=60; } return; }
    if(hide){ for(const o of [C.lead.root,C.tow.root,C.bar]) o.visible=false; return; } for(const o of [C.lead.root,C.tow.root]) o.visible=true;
    C.T+=dt; const v=2.2;
    if(C.phase==='in'){ C.s=Math.min(C.sEnd,C.s+v*dt*Math.min(1,.25+C.T*.25)*Math.min(1,(C.sEnd-C.s)/4+.15)); if(C.s>=C.sEnd-.01){ C.phase='unhook'; C.T=0; } }
    else if(C.phase==='unhook'){ if(C.T>9){ C.phase='out'; C.T=0; C.bar.visible=false; } }
    else if(C.phase==='out'){ C.s=Math.max(-14,C.s-v*.85*dt*Math.min(1,.2+C.T*.3)); if(C.s<=-13.9){ C.lead.root.visible=false; C.phase='repair'; C.T=0; } }
    else if(C.phase==='repair'){ C.k=Math.max(0,1-C.T/50); C.soot(C.k); if(C.T>58){ C.phase='turn'; C.T=0; C.y0=C.tow.root.rotation.y; } }
    else if(C.phase==='turn'){ C.tow.root.rotation.y=ease(C.y0,C.y0+Math.PI,C.T/8); if(C.T>=8.2){ C.phase='leave'; C.T=0; C.s2=C.sTow; } }
    else if(C.phase==='leave'){ C.s2-=v*dt*Math.min(1,.2+C.T*.3); place(C.tow.root,C.s2,true); if(C.s2<-12){ convEnd(); return; } }
    // posiciones
    if(['in','unhook','out'].includes(C.phase)){ place(C.lead.root,C.s); if(C.phase!=='out'||C.bar.visible){ place(C.tow.root,C.s-C.D); } else place(C.tow.root,C.sTow);
      if(C.phase==='out') place(C.tow.root,C.sTow);
      // barra de remolque entre la popa del de rescate y la trompa del remolcado
      if(C.bar.visible){ const a=at(C.s-((((VEH[C.lead.key]||{}).m||{}).L||6)/2)), b=at(C.s-C.D+((((VEH[C.tow.key]||{}).m||{}).L||6)/2)); a.y=b.y=.75;
        const d=b.clone().sub(a), l=d.length(); C.bar.position.copy(a).addScaledVector(d,.5); C.bar.scale.y=Math.max(.1,l); C.bar.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()); } }
    // mecánicos: aparecen al desenganchar y trabajan mientras se arregla
    const work=C.phase==='unhook'||C.phase==='repair', tp=at(C.sTow), td=tan(C.sTow);
    (C.mechs||[]).forEach((P,i)=>{ P.g.visible=work&&(C.phase==='repair'||C.T>4); if(!P.g.visible) return; const sx=i?1:-1; P.g.position.set(tp.x+td.z*sx*2.2,0,tp.z-td.x*sx*2.2); P.g.rotation.y=Math.atan2(-td.z*sx,td.x*sx); P.mode=i?'wrench':'work'; if(i&&!P.carry) hold(P,'tool'); pose(P,dt,0); });
    if(C.guide){ const G=C.guide; G.g.visible=C.phase==='leave'; if(G.g.visible){ const s=C.s2-((((VEH[C.tow.key]||{}).m||{}).L||6)/2)-4.5, p=at(s), d=tan(s); G.g.position.set(p.x,0,p.z); G.g.rotation.y=Math.atan2(d.x,d.z); pose(G,dt,.9*(C.T>1?1:0)); } }
  }
  // espera a que dejes de cambiar de nación (PAUSA) y arma un paso cada tres cuadros; V.listo = ya está todo
  const PAUSA=350; let G0=null, fr=0, tp=0;
  function tick(dt){ if(V.want&&(!V.root||performance.now()-(V.wantT||0)>PAUSA)){ G0=build(); V.listo=false; }
    if(G0&&(++fr%3===0||performance.now()-tp>150)) try{ tp=performance.now(); if(G0.next().done){ G0=null; V.listo=true; } }catch(e){ console.warn('hangar-vida:',e); G0=null; V.listo=true; }
    if(!V.root) return; V.t+=dt;
    for(const B1 of V.bays){ if(B1.tur){ // montaje de la torre, ~56 s: colgada arriba → baja guiada con las manos → asienta en el aro → aprietan los bulones → la vuelven a subir
        B1.T=(B1.T+dt)%56; const T=B1.T, H=1.75, lift=T<7?H:T<21?ease(H,.32,(T-7)/14):T<27?ease(.32,0,(T-21)/6):T<46?0:ease(0,H,(T-46)/10), sw=Math.min(1,lift); B1.tur.position.y=B1.y0+lift; B1.tur.rotation.y=Math.sin(V.t*.35)*.05*sw; B1.tur.rotation.z=Math.sin(V.t*.8)*.008*sw;
        for(const P of B1.men){ const h=B1.dy+lift+.2; P.h=h; P.mode=lift<.004?'aprieta':'guia'; if(P.ll) P.ll.visible=P.mode==='aprieta'; } if(B1.jefe) B1.jefe.mode=T>5&&T<27?'sena':'rope'; if(B1.rope) B1.rope.visible=!(T>5&&T<27);
        B1.t.root.updateMatrixWorld(true); const hook=new THREE.Vector3(-22,6.62,-10), P=B1.pos; let i=0; const v=new THREE.Vector3();
        for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ v.set(sx*B1.tw,B1.th,sz*B1.tl); B1.tur.localToWorld(v); P[i++]=hook.x; P[i++]=hook.y; P[i++]=hook.z; P[i++]=v.x; P[i++]=v.y; P[i++]=v.z; }
        B1.sl.geometry.attributes.position.needsUpdate=true;
        if(B1.rope&&B1.rope.visible&&B1.jefe){ v.set(-B1.tw,.35,-B1.tl); B1.tur.localToWorld(v); const g=B1.jefe.g, h=g.localToWorld(new THREE.Vector3(0,1.36,.55)), A=B1.rope.geometry.attributes.position; for(let k=0;k<9;k++){ const u=k/8; A.setXYZ(k,h.x+(v.x-h.x)*u,h.y+(v.y-h.y)*u-Math.sin(u*Math.PI)*.18,h.z+(v.z-h.z)*u); } A.needsUpdate=true; } }
      if(B1.eng){ B1.eng.rotation.z=Math.sin(V.t*.6+B1.ph)*.03; } }
    for(const S of V.sparks) stepSparks(S,dt);
    const C=V.conv||{}, own=new Set([C.guide,...(C.mechs||[])]);
    for(const P of V.people){ if(own.has(P)||P.pairOf||P.road) continue; if(P.route) stepWalker(P,dt); else pose(P,dt,0); }
    stepConv(dt); try{ stepRange(dt); stepRoad(dt); }catch(e){ console.warn('hangar-vida afuera',e); } }

  // ---------------- ganchos ----------------
  { const _bs=baseScene; baseScene=function(){ const sc=_bs.apply(this,arguments); V.sc=sc; V.root=null; if(V.nat) V.want={nat:V.nat,era:V.era}; return sc; }; }
  { const _hs=hgShow; hgShow=function(key,nat){ const r=_hs.apply(this,arguments); try{ const n=nat||(VEH[key]&&VEH[key].nation), e=(VEH[key]&&VEH[key].era)||3;
        if(n&&(n!==V.nat||!V.root)&&!(VEH[key]&&VEH[key].support)){ V.want={nat:n,era:e>=5?5:e>=3?3:e}; V.wantT=performance.now(); V.nat=n; V.era=V.want.era; } }catch(err){ console.warn('hangar-vida:',err); } return r; }; }
  { const _hr=hgRender; hgRender=function(dt){ try{ tick(Math.min(dt||.016,.1)); }catch(e){ console.warn('hangar-vida:',e); } return _hr.apply(this,arguments); }; }
  window.HANGAR_VIDA={V,paso(){ if(V.want){ G0=build(); V.listo=false; } if(G0) try{ if(G0.next().done){ G0=null; V.listo=true; } }catch(e){ console.warn('hangar-vida:',e); G0=null; V.listo=true; } return !G0; },person,hold,pose,llave,bend,build:()=>{ V.want={nat:V.nat||'us',era:V.era||3}; },conv:()=>{ if(V.conv){ V.conv.wait=0; } }};
})();
