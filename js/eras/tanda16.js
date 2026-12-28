/* ---------- Semiorugas de la 2ª Guerra rehechos: Sd.Kfz. 251/1 Ausf. D y M3A1 (28/12/2026; usa T5, T7, T8, T10 y T12) ----------
   Referencias, solo para mirar: el perfil a escala del 251 Ausf. D de Tank Encyclopedia (medido: da 1,73 m de alto, el real 1,75), el del M3 camboyano
   del mismo sitio (casco, capó y puertas) y vistas de Sketchfab del 251 y del M3A1. Rodaje del M3: TM 9-710, igual que m16.js.
   z (0 = centro, + = adelante), y desde el piso, x positiva = izquierda (ahí maneja el conductor en los dos). */
(()=>{
  if(!window.T12||!window.T10||typeof buildHT!=='function') return;
  const {rbox,add,geo,pipe,bolts,weld}=DET3, {_steel,_rub,_cv,_wd,_red,lens}=DET3.M, {grp,lift,rx,rz,st,ns,polyMesh}=HORST2, {prisma,cinta,faro,gancho,reja,negro}=T5, {wheel,casco,eslabon,herr,disco,V2}=T7, {cilX,cilZ,oruga,motriz,pasam}=T8, {circ}=T10, {remX,remY,remZ,ranura}=T12;
  const oxido=new THREE.MeshLambertMaterial({color:0x46301f});
  // chapa plana de n vértices [x,y,z] con espesor hacia adentro (e puede ser negativo)
  const placa=(p,P,e,mat)=>{ const A=new THREE.Vector3(...P[0]), n=new THREE.Vector3(...P[1]).sub(A).cross(new THREE.Vector3(...P[2]).sub(A)).normalize().multiplyScalar(e), k=P.length; if(Math.abs(n.x)>Math.abs(e)*.5&&n.x*A.x>0) n.negate();
    const V=[...P,...P.map(q=>[q[0]+n.x,q[1]+n.y,q[2]+n.z])], F=[P.map((_,i)=>i),P.map((_,i)=>k+i)]; for(let i=0;i<k;i++) F.push([i,(i+1)%k,k+(i+1)%k,k+i]); return polyMesh(p,V,F,mat); };
  const esp=(s,P)=>P.map(([x,y,z])=>[s*x,y,z]);                                             // la misma chapa en el otro costado
  // rueda delantera: cubierta con tacos y llanta honda
  const goma=(root,k,x,y,z,r,h,q0,mat,nt)=>{ const w=wheel(root,x,y,z,r); disco(w,k+'g',r,0,1,h,[[.62,.62],[.74,.96],[.9,1],[.975,.8],[.975,-.8],[.9,-1],[.74,-.96],[.62,-.62]],_rub,30);
    for(let i=0;i<nt;i++) for(const q of [-1,1]){ const a=(i+(q>0?.5:0))/nt*6.2832, b=box(w,.05,h*.92,r*.13,Math.cos(a)*r*.975,q*h*.5,Math.sin(a)*r*.975,_rub); b.rotation.y=-a; ns(b); }
    disco(w,k+'l',r,0,q0,h,[[0,.35],[.16,.35],[.2,.12],[.44,.1],[.5,.5],[.6,.72],[.64,.66],[.64,-.66],[0,-.4]],mat,26); for(const a of circ(6,a=>a)) ns(cyl(w,.017,.017,.02,Math.cos(a)*r*.3,q0*h*.14,Math.sin(a)*r*.3,6,_steel)); cyl(w,r*.13,r*.15,.05,0,q0*h*.42,0,18,mat);
    for(const a of circ(8,a=>a)) ns(cyl(w,r*.045,r*.045,.006,Math.cos(a)*r*.405,q0*h*.115,Math.sin(a)*r*.405,10,negro)); return w; };
  function sit(P,y){ const p=P.parts; p.hip.position.y=y; p.legL.rotation.x=p.legR.rotation.x=-1.45; if(window.PIERNAS) PIERNAS(p,'sit'); }
  const fig=(t,L,seat,par,x,y,z,o={})=>{ if(t.T.static) return; const P=personMesh({kind:'rifle',team:t.team,nat:(t.crew&&t.crew.nation)||t.T.nation}); if(P.parts.wep) P.parts.wep.visible=false; P.g.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.userData.crewFig=1; } }); P.g.position.set(x,y,z); P.g.rotation.y=o.ry||0; if(o.sit) sit(P,o.sit); if(o.arms){ P.parts.armL.rotation.x=o.arms[0]; P.parts.armR.rotation.x=o.arms[1]; } par.add(P.g); (t.deco||(t.deco=[])).push(P.g); L.push({P,seat}); };
  // pelotón sentado en los dos bancos, mirando al medio
  const peloton=(t,root,X,y,Z)=>{ for(let i=0;i<6;i++){ const s=i%2?1:-1, P=personMesh({kind:'rifle',team:t.team,nat:(t.crew&&t.crew.nation)||t.T.nation}); P.g.position.set(s*X,y,Z[i>>1]); sit(P,.5); P.g.rotation.y=s>0?-Math.PI/2:Math.PI/2; root.add(P.g); (t.deco||(t.deco=[])).push(P.g); (t.seated||(t.seated=[])).push(P.g); } };
  const arma=(t,tur,G)=>{ G.bm.visible=false; t.turret=tur; t.gunPivot=G.gp; t.barrel=G.barrel; t.muzzle=G.muzzle; t.coax=G.coax; t.barrelMesh=G.bm; };
  const banco=(root,s,x,y,z0,z1,mat,n=4)=>{ const L=z1-z0, c=(z0+z1)/2; rbox(root,.36,.05,L,s*x,y,c,mat,.012); for(let i=0;i<n;i++) rbox(root,.33,.045,L/n-.03,s*x,y+.04,z0+(i+.5)*L/n,_cv,.02); for(let i=0;i<=n;i++) rbox(root,.03,y-.74,.03,s*(x-.15),(y+.74)/2,z0+.03+i*(L-.06)/n,_steel,.006); };

  // =================================== Sd.Kfz. 251/1 Ausf. D ===================================
  function hanomag(t,M,mat,root,lkL,lkR){
    const tx=.8, tw=.28, hb=.57, L=t.crewFig=t.crewFig||[];
    { // tren: motriz adelante, seis ruedas intercaladas y tensora atrás
      const SZ=1.19, SY=.465, SR=.3, IZ=-1.67, IY=.38, IR=.28, prof=[[SZ,SY+SR+.045],[.62,.735],[-.3,.705],[-1.1,.70],[IZ,IY+IR+.045],[IZ-.25,IY+.2],[IZ-IR-.045,IY],[IZ-.2,.13],[-1.4,0],[.62,0],[SZ-.08,SY-SR-.045],[SZ+.24,SY-.22],[SZ+SR+.045,SY],[SZ+.23,SY+.24]];
      for(const s of [-1,1]){ const x=s*tx, q0=s>0?-1:1; oruga(root,s>0?lkR:lkL,prof,tw,x,-1.38,.6,[0],.06);
        const rueda=(z,y,r,d,n)=>{ for(const q of [-1,1]){ const w=wheel(root,x+q*d,y,z,r), o=q===s?q0:-q0; disco(w,'hg'+r,r,0,1,.024,[[.86,.95],[.97,1],[1,.8],[1,-.8],[.97,-1],[.86,-.95]],_rub,26); disco(w,'hl'+r,r,0,o,.024,[[0,1.6],[.2,1.5],[.26,.3],[.7,.1],[.78,1],[.87,1.05],[.87,-1],[0,-.8]],mat,26);
            if(q===s||d<.05) for(const a of circ(n,a=>a)) ns(cyl(w,r*.125,r*.125,.006,Math.cos(a)*r*.5,o*.0085,Math.sin(a)*r*.5,10,negro)); if(q===s) for(const a of circ(6,a=>a)) ns(cyl(w,.01,.01,.014,Math.cos(a)*r*.23,o*.034,Math.sin(a)*r*.23,6,_steel)); } cilX(root,.045,.045,Math.abs(x)-hb+d,s*(hb+Math.abs(x)+d)/2,y,z,16,mat); };
        for(const z of [.19,-.5,-1.215]) rueda(z,.37,.29,.108,8); for(const z of [.62,-.155,-.845]) rueda(z,.37,.29,.04,8); rueda(IZ,IY,IR,.04,6);
        for(const z of [.62,.19,-.155,-.5,-.845,-1.215]){ const g=grp(root,s*(hb+.03),.5,z+.14); g.rotation.x=.75; rbox(g,.05,.1,.32,0,-.03,-.1,mat,.02); }
        motriz(root,x,SY,SZ,SR,q0,mat,{sep:.075,nd:14,ds:.6}); { const w=wheel(root,x+s*.09,SY,SZ,SR); disco(w,'hmd',SR,0,q0,.03,[[0,2],[.2,1.8],[.27,.7],[.76,.4],[.84,1],[.9,1],[.9,-.6],[0,-.6]],mat,26); for(const a of circ(12,a=>a)){ const b=rbox(w,SR*.46,.022,.022,Math.cos(a)*SR*.5,q0*.02,Math.sin(a)*SR*.5,mat,.006); b.rotation.y=-a; } for(const a of circ(12,a=>a)) ns(cyl(w,.011,.011,.016,Math.cos(a)*SR*.81,q0*.032,Math.sin(a)*SR*.81,6,_steel)); } cilX(root,.1,.13,.3,s*(hb+.08),SY,SZ,24,mat);
        goma(root,'hf',s*.8,.42,2.36,.42,.095,q0,mat,22); cilX(root,.05,.06,.4,s*.55,.42,2.36,16,mat); } }
    // eje delantero con su ballesta cruzada, y la batea de abajo
    cilX(root,.04,.04,1.3,0,.42,2.36,14,_steel); for(let i=0;i<5;i++) rbox(root,1.2-i*.2,.018,.07,0,.5+i*.019,2.36,_steel,.004); for(const s of [-1,1]) pipe(root,[[s*.6,.42,2.36],[s*.4,.5,1.85],[s*.12,.56,1.45]],.025,mat,{n:10,s:8});
    prisma(root,[[1.7,.82],[1.55,.42],[-1.75,.4],[-2.3,.6],[-2.33,.66],[.75,.66],[.8,.82]],-hb,hb,mat).userData.hullSide=1;
    // trompa: se angosta hacia adelante, con el quiebre a media altura
    const an=(b,yb,zb,c,yc,zc,h,yh,zh)=>[[-b,yb,zb],[b,yb,zb],[c,yc,zc],[h,yh,zh],[-h,yh,zh],[-c,yc,zc]];
    casco(root,[an(.36,.56,2.68,.38,.6,2.73,.38,.64,2.76),an(.41,.72,2.86,.45,1.0,2.71,.36,1.3,2.55),an(.5,.7,1.4,.62,1.12,1.4,.47,1.42,1.4),an(.86,.72,.78,.985,1.24,.78,.88,1.49,.78)],mat,.014);
    { // frente: tapa del radiador, matrícula y ganchos
      const g=grp(root,0,1.0,2.715); g.rotation.x=-Math.atan2(.31,.58); rbox(g,.5,.36,.025,0,.05,.0,mat,.02); for(const x of [-.17,.17]) cilX(g,.018,.018,.09,x,.24,.015,12,mat); bolts(g,[[-.21,-.09,.016],[.21,-.09,.016],[-.21,.19,.016],[.21,.19,.016]],'z',.012); rbox(g,.44,.1,.012,0,-.22,.012,_cv,.004); for(const x of [-.35,.35]) bolts(g,[[x*.98,-.2,.012],[x*.95,0,.01]],'z',.012);
      for(const s of [-1,1]) gancho(root,s*.27,.62,2.84,1,mat); cilX(root,.035,.035,1.0,0,.6,2.86,16,mat); }
    { // capó: dos tapas largas con bisagra al medio, manijas y tomas de aire a los lados
      const k=Math.atan2(1.42-1.3,1.15), g=grp(root,0,1.365,1.95); g.rotation.x=k; for(const s of [-1,1]){ rbox(g,.33,.018,.92,s*.18,.004,0,mat,.008); lift(g,s*.27,.012,.2,_steel); lift(g,s*.27,.012,-.25,_steel); for(const z of [-.32,0,.32]) cilZ(g,.012,.012,.09,s*.015,.018,z,10,mat); } bolts(g,[[-.32,.014,.42],[.32,.014,.42],[-.32,.014,-.42],[.32,.014,-.42]],'y',.012);
      const c=grp(root,0,1.465,1.1); c.rotation.x=.112; rbox(c,.5,.02,.34,0,.0,0,mat,.01); for(const x of [-.16,.16]) lift(c,x,.01,0,_steel);
      for(const s of [-1,1]){ const c=prisma(root,[[1.86,1.06],[1.82,1.13],[1.6,1.24],[1.12,1.26],[1.12,1.06]],s*.5,s*.84,mat); for(let i=0;i<4;i++) ns(box(root,.012,.018,.4,s*.841,1.09+i*.035,1.36,negro)); }   // toma de aire
    }
    // guardabarros chatos adelante, que bajan hasta el casco
    for(const s of [-1,1]){ cinta(root,[[2.72,.9],[2.6,1.04],[2.45,1.07],[1.72,1.06],[1.3,.95],[.8,.93]],s*.4,s*1.02,mat,.018); rbox(root,.012,.05,.75,s*1.02,1.045,2.09,mat,.004); for(const z of [2.4,1.9]) weld(root,[s*.42,1.03,z],[s*.95,1.04,z],mat).scale.set(1.5,1,3);
      pipe(root,[[s*.96,1.07,2.62],[s*.97,1.38,2.66]],.008,_steel,{n:4,s:6}); ns(cyl(root,.022,.022,.04,s*.97,1.4,2.66,12,_red)); }
    { const f=faro(root,.72,1.22,2.62,mat,.075); weld(f,[0,-.15,-.03],[0,-.05,-.02],mat).scale.set(2,1,2); const n=grp(root,-.72,1.17,2.6); cyl(n,.075,.085,.07,0,.03,0,24,mat); rbox(n,.13,.03,.1,0,.0,.06,mat,.01); weld(n,[0,-.1,0],[0,0,0],mat).scale.set(2,1,2); }   // faro y Notek
    { cilZ(root,.085,.085,.42,.82,.76,1.62,24,oxido); pipe(root,[[.82,.76,1.42],[.82,.7,1.3],[.9,.62,1.22]],.03,oxido,{n:10,s:10}); for(const z of [1.48,1.76]) cilZ(root,.09,.09,.02,.82,.76,z,24,_steel); }   // silenciador
    // casco abierto: costados en diamante, popa inclinada con dos puertas
    const ZF=.78, yq=1.25, xu=y=>.99-(y-yq)*.42, xl=y=>.99-(yq-y)*.13, zp=y=>-2.35-(y-.66)*.65;
    for(const s of [-1,1]){
      const a=placa(root,esp(s,[[xu(yq),yq,ZF],[xu(yq),yq,zp(yq)],[xu(1.61),1.61,zp(1.61)],[xu(1.73),1.73,-2.86],[xu(1.73),1.73,.54],[xu(1.49),1.49,ZF]]),-.022,mat); a.userData.hullSide=1;
      const b=placa(root,esp(s,[[xl(.72),.72,ZF],[xl(.72),.72,zp(.72)],[xl(yq),yq,zp(yq)],[xl(yq),yq,ZF]]),s*.022,mat); b.userData.hullSide=1;
      rbox(root,.03,.02,ZF-zp(yq)-.02,s*.985,yq,(ZF+zp(yq))/2,mat,.006);                                   // costura del quiebre
      // cajones de los costados: tres tapas con bisagras y manija
      for(const [z,w] of [[.28,.62],[-.55,.72],[-1.45,.78]]){ const g=grp(root,s*(xl(1.0)+.012),1.0,z); g.rotation.z=-s*.13; rbox(g,.016,.3,w,0,0,0,mat,.006); for(const q of [-.3,.3]) cilZ(g,.012,.012,.1,s*.012,.15,q*w,10,mat); rbox(g,.02,.03,.12,s*.012,-.09,0,_steel,.006); ns(box(g,.006,.05,.16,s*.01,-.045,0,negro)); }
      { const g=grp(root,s*(xu(1.6)+.008),1.6,.32); g.rotation.z=s*.4; rbox(g,.03,.07,.2,0,0,0,mat,.012); ns(box(g,.034,.014,.14,0,0,0,negro)); }   // visor lateral
      bolts(root,[.6,.1,-.5,-1.1,-1.7,-2.3].map(z=>[s*(xu(1.7)+.006),1.695,z]),'x',.011); rbox(root,.045,.02,2.8,s*(xu(1.73)-.02),1.735,-1.44,mat,.006);
      // guardabarros sobre la oruga
      rbox(root,.4,.015,3.1,s*.78,.8,-.78,mat,.004); }
    placa(root,[[-xl(.72),.72,zp(.72)],[xl(.72),.72,zp(.72)],[xl(yq),yq,zp(yq)],[xu(1.61),1.61,zp(1.61)],[-xu(1.61),1.61,zp(1.61)],[-xl(yq),yq,zp(yq)]],-.022,mat); placa(root,[[-xu(1.61),1.61,zp(1.61)],[xu(1.61),1.61,zp(1.61)],[xu(1.73),1.73,-2.86],[-xu(1.73),1.73,-2.86]],-.022,mat);
    { const g=grp(root,0,1.15,zp(1.15)); g.rotation.x=-Math.atan(.65); for(const s of [-1,1]){ rbox(g,.52,.82,.03,s*.27,.03,-.012,mat,.012); for(const y of [-.24,.3]){ cyl(g,.02,.02,.14,s*.545,y,-.03,12,mat); rbox(g,.2,.05,.02,s*.44,y,-.03,mat,.008); } rbox(g,.03,.16,.03,s*.05,-.02,-.045,_steel,.008); ns(box(g,.14,.02,.012,s*.28,.24,-.03,negro)); } rbox(g,.03,.8,.015,0,.03,-.032,mat,.004); }
    { rbox(root,.3,.1,.1,0,.66,-2.42,mat,.02); gancho(root,0,.66,-2.5,-1,mat); for(const s of [-1,1]) rbox(root,.09,.07,.05,s*.72,.86,-2.52,_red,.012); }
    // frente del compartimiento y techo del conductor, con sus visores
    placa(root,[[-xu(1.49),1.49,ZF],[xu(1.49),1.49,ZF],[xu(1.73),1.73,.54],[-xu(1.73),1.73,.54]],-.022,mat); { const g=grp(root,0,1.61,.665); g.rotation.x=-Math.atan2(.24,.24); for(const x of [-.4,.4]){ rbox(g,.36,.14,.035,x,0,.015,mat,.016); ranura(g,x,.01,.036,.24); for(const q of [-.12,.12]) cilX(g,.016,.016,.07,x+q,.08,.02,10,mat); } remZ(g,7,[-.18,-.05,.004],[.18,-.05,.004],.011); }
    rbox(root,1.6,.022,.68,0,1.735,.2,mat,.006); remY(root,12,[-.72,1.748,.48],[.72,1.748,.48],.011);
    // adentro: piso, bancos, volante, radio y fusiles
    for(const s of [-1,1]) rbox(root,.36,.03,3.05,s*.75,.835,-.8,mat,.006); for(const s of [-1,1]) rbox(root,.02,.2,3.05,s*.575,.75,-.8,mat,.004); for(const s of [-1,1]){ banco(root,s,.6,1.06,-2.2,-.35,mat); const g=grp(root,s*.8,1.35,-1.3); g.rotation.z=s*.38; rbox(g,.04,.28,1.85,0,0,0,_cv,.02); rbox(root,.44,.1,.42,s*.4,1.02,.02,_cv,.03); rbox(root,.4,.24,.36,s*.4,.88,.02,mat,.02); const r=rbox(root,.44,.42,.07,s*.4,1.24,-.2,_cv,.03); r.rotation.x=-.12; }
    { const v=add(root,geo('hvol',()=>new THREE.TorusGeometry(.19,.014,8,30)),negro,.4,1.3,.42); v.rotation.x=.75; pipe(root,[[.4,1.3,.42],[.4,1.1,.66]],.018,_steel,{n:4,s:8}); rbox(root,1.5,.2,.05,0,1.35,.72,mat,.01); for(const x of [.22,.4,.58]) ns(cilZ(root,.045,.045,.012,x,1.36,.69,20,negro)); rbox(root,.34,.22,.2,-.5,1.34,.58,mat,.015); ns(box(root,.28,.15,.01,-.5,1.34,.475,negro)); }
    { const a=grp(root,0,1.74,-2.8); cyl(a,.03,.035,.2,0,.08,0,16,mat); pipe(a,[[0,.17,0],[0,.2,.12],[0,.2,.45]],.02,mat,{n:8,s:8}); cyl(a,.025,.025,.1,0,.23,.45,14,_steel); }           // brazo antiaéreo de atrás
    herr(root,[1.0,1.085,2.4],[1.0,1.075,1.75],mat,'pala').rotateZ(Math.PI/2); herr(root,[-1.0,1.085,2.4],[-1.0,1.075,1.75],mat,'hacha').rotateZ(-Math.PI/2);
    cyl(root,.012,.006,1.7,-.7,2.6,-.35,6,negro); cyl(root,.03,.035,.06,-.7,1.765,-.35,14,_rub);
    if(M.ht.ins) for(const s of [-1,1]) w2Insignia(root,M.ht.ins,s*1.0,1.1,-1.0,s>0?0:Math.PI,.62);
    // MG 34 con su escudo inclinado, sobre el borde del techo
    const tur=new THREE.Group(); tur.position.set(0,1.75,-.02); root.add(tur); cyl(tur,.09,.11,.05,0,.02,0,24,mat); cyl(tur,.03,.035,.17,0,.1,0,16,_steel);
    { const e=grp(tur,0,.0,.2); e.rotation.x=-.42; for(const s of [-1,1]) placa(e,esp(s,[[.055,.02,0],[.3,.02,0],[.42,.18,-.05],[.34,.42,-.02],[.055,.42,0]]),s*.012,mat); rbox(e,.13,.14,.012,0,.09,0,mat,.004); rbox(e,.13,.07,.012,0,.385,0,mat,.004); for(const s of [-1,1]) bolts(e,[[s*.09,.06,.01],[s*.09,.38,.01],[s*.28,.38,.0]],'z',.01); }
    const G=gunMount(t,tur,0,.24,0,M.gl,M.gr,mat,{shield:false});
    { const g=G.barrel; rbox(g,.055,.075,.46,0,0,.0,negro,.014); rx(cyl(g,.021,.021,.56,0,.005,.5,16,negro),Math.PI/2); for(let i=0;i<9;i++) for(const q of [-1,1]) ns(box(g,.004,.014,.03,q*.021,.005,.27+i*.055,_steel)); rx(cyl(g,.016,.024,.07,0,.005,.81,14,negro),Math.PI/2); rbox(g,.04,.1,.24,0,-.02,-.34,_wd,.018); rbox(g,.03,.1,.04,0,-.08,-.13,negro,.01); rbox(g,.03,.05,.03,0,.05,.72,negro,.004); rx(cyl(g,.065,.065,.09,.075,-.02,.06,20,negro),0); G.muzzle.position.set(0,.005,.9); }
    arma(t,tur,G);
    fig(t,L,'driver',root,.4,.33,.06,{sit:.5,arms:[-1.35,-1.35]}); fig(t,L,'gunner',tur,0,-1.08,-.48,{arms:[-1.3,-1.3]}); peloton(t,root,.6,.66,[-.75,-1.35,-1.95]);
    collider(tur,.8,.5,.3,0,.25,.1,t,'turret'); collider(root,2.0,1.3,5.6,0,.95,0,t,'hull');
    t.hTop=1.72; t.topH=2.3; t.aimH=1.05; t.glL=.5;
    t.seatPos={driver:V3(.4,1.2,.02),commander:V3(-.4,1.2,.02),gunner:V3(0,1.8,-.5),loader:V3(0,1.2,-1),mg1:V3(0,1.2,-1),engine:V3(0,1.0,1.8),trans:V3(0,.6,1.1),ammo:V3(-.6,1.0,-1.6),breech:V3(0,1.99,-.02)};
  }

  // =================================== M3A1 ===================================
  function m3a1(t,M,mat,root,lkL,lkR){
    const L=t.crewFig=t.crewFig||[], tx=.86, tw=.3, hb=.56, hw=.99, zr=-2.95, yp=1.04, yt=1.87;
    { // tren trasero: banda de goma, motriz adelante, bogie de cuatro ruedas con sus resortes, rodillo y tensora
      const SZ=-.39, SY=.46, SR=.3, IZ=-2.42, IY=.38, IR=.28, prof=[[SZ,SY+SR+.045],[-1.4,.76],[IZ,IY+IR+.045],[IZ-.24,IY+.2],[IZ-IR-.045,IY],[IZ-.18,.14],[-2.15,0],[-.72,0],[SZ+.04,SY-SR-.045],[SZ+.26,SY-.2],[SZ+SR+.045,SY],[SZ+.24,SY+.24]];
      for(const s of [-1,1]){ const x=s*tx, q0=s>0?-1:1; oruga(root,s>0?lkR:lkL,prof,tw,x,-2.1,-.75,[0],.05);
        for(const z of [-.72,-1.14,-1.66,-2.08]) for(const q of [-1,1]){ const w=wheel(root,x+q*.085,.215,z,.165), o=q===s?q0:-q0; disco(w,'m3g',.165,0,1,.05,[[.78,.9],[.95,1],[1,.85],[1,-.85],[.95,-1],[.78,-.9]],_rub,26); disco(w,'m3l',.165,0,o,.05,[[0,1.15],[.3,1.1],[.38,.4],[.66,.3],[.72,.9],[.8,.95],[.8,-1],[0,-.6]],mat,26); if(q===s) for(const a of circ(5,a=>a)) ns(cyl(w,.009,.009,.012,Math.cos(a)*.085,o*.02,Math.sin(a)*.085,6,_steel)); }
        for(const c of [-.93,-1.87]){ const X=x+s*.155; prisma(root,[[c+.27,.19],[c+.25,.26],[c+.06,.36],[c-.06,.36],[c-.25,.26],[c-.27,.19],[c-.2,.17],[c,.27],[c+.2,.17]],X-.016,X+.016,mat); for(const q of [-.21,.21]) cilX(root,.034,.04,.05,X,.215,c+q,16,mat); cilX(root,.045,.055,.36,x,.31,c,18,mat); }
        { const X=x+s*.02; const m=prisma(root,[[-.78,.32],[-.82,.42],[-1.12,.6],[-1.68,.6],[-1.98,.42],[-2.02,.32],[-1.88,.27],[-1.7,.42],[-1.1,.42],[-.92,.27]],X-.07,X+.07,mat); m.name='b'; for(const z of [-1.22,-1.58]){ for(let i=0;i<5;i++) cyl(root,.07-i*.006,.074-i*.006,.026,x+s*.11,.43+i*.034,z,20,i%2?darkMat:mat); } rbox(root,.2,.05,.6,x+s*.02,.62,-1.4,mat,.015); bolts(root,[-1.18,-1.4,-1.62].map(z=>[x+s*.095,.53,z]),'x',.014); }
        { const w=wheel(root,x,.68,-1.4,.075); for(const q of [-1,1]) cyl(w,.075,.075,.07,0,q*.07,0,22,_rub); cyl(w,.05,.05,.24,0,0,0,18,mat); }
        motriz(root,x,SY,SZ,SR,q0,mat,{sep:.05,nd:16,ds:.6}); for(const q of [-1,1]){ const w=wheel(root,x+q*.1,SY,SZ,SR), o=q===s?q0:-q0; disco(w,'m3m',SR,0,o,.03,[[0,1.6],[.24,1.5],[.3,.5],[.7,.2],[.8,.9],[.88,.9],[.88,-.7],[0,-.7]],mat,26); if(q===s) for(const a of circ(8,a=>a)) ns(cyl(w,SR*.1,SR*.1,.006,Math.cos(a)*SR*.52,o*.0125,Math.sin(a)*SR*.52,10,negro)); }
        for(const q of [-1,1]){ const w=wheel(root,x+q*.07,IY,IZ,IR), o=q===s?q0:-q0; disco(w,'m3t',IR,0,o,.045,[[0,1.3],[.2,1.25],[.28,.4],[.7,.3],[.8,1],[1,1],[1,-1],[0,-.6]],mat,26); if(q===s) for(const a of circ(6,a=>a)) ns(cyl(w,IR*.13,IR*.13,.006,Math.cos(a)*IR*.5,o*.0165,Math.sin(a)*IR*.5,10,negro)); }
        cilX(root,.09,.11,.3,s*(hb+.12),SY,SZ,24,mat); cilX(root,.05,.05,.3,s*(hb+.12),IY,IZ,18,mat); { const e=grp(root,s*(hb+.12),IY+.02,IZ+.22); rbox(e,.06,.08,.45,0,0,0,mat,.02); rx(cyl(e,.022,.022,.5,0,.07,.1,12,_steel),Math.PI/2); }
        goma(root,'mf',s*.83,.475,2.1,.475,.11,q0,mat,24); } }
    // chasis, ejes y transmisión
    for(const s of [-1,1]) rbox(root,.09,.16,5.55,s*.42,.68,-.05,mat,.01); cilX(root,.05,.05,1.5,0,.475,2.1,16,mat); { const d=add(root,geo('m3dif',()=>new THREE.SphereGeometry(.16,22,14)),mat,-.12,.475,2.1); cilX(root,.09,.09,1.2,0,.46,-.39,20,mat); const e=add(root,d.geometry,mat,0,.46,-.39); } pipe(root,[[0,.5,1.95],[0,.6,.8],[0,.52,-.2]],.035,_steel,{n:6,s:10}); for(const s of [-1,1]) for(let i=0;i<4;i++) rbox(root,.06,.014,.95-i*.18,s*.42,.56-i*.016,2.1,_steel,.003);
    rbox(root,.7,.3,.9,0,.62,1.3,mat,.04);
    { // paragolpes con el rodillo para zanjas y sus resortes
      rbox(root,1.62,.17,.05,0,.7,2.74,mat,.012); cilX(root,.155,.155,1.16,0,.62,3.0,34,mat); for(const s of [-1,1]){ cilX(root,.04,.04,.12,s*.62,.62,3.0,16,_steel); const a=grp(root,s*.66,.64,2.86); rbox(a,.03,.1,.36,0,.01,.02,mat,.01); rx(cyl(a,.035,.035,.2,-s*.05,.06,-.06,16,mat),Math.PI/2); for(let i=0;i<6;i++) rx(cyl(a,.043,.043,.012,-s*.05,.06,-.14+i*.03,16,_steel),Math.PI/2); gancho(root,s*.42,.56,2.78,1,mat); } for(const x of [-.56,-.28,0,.28,.56]) cilX(root,.157,.157,.008,x,.62,3.0,34,_steel); }
    // capó: chapas con remaches, persianas blindadas inclinadas al frente
    const cap=(b,h,y0,y1,z)=>[[-b,y0,z],[b,y0,z],[b,y1-.1,z],[h,y1,z],[-h,y1,z],[-b,y1-.1,z]];
    casco(root,[cap(.44,.38,.8,1.37,2.42),cap(.58,.5,.8,1.49,.82)],mat,.014); for(let i=0;i<5;i++){ const l=grp(root,0,.86+i*.104,2.47); l.rotation.x=.62; rbox(l,.84,.125,.014,0,0,0,mat,.004); } for(const s of [-1,1]) rbox(root,.03,.58,.12,s*.445,1.06,2.46,mat,.006);
    { const k=Math.atan2(.12,1.6), g=grp(root,0,1.433,1.62); g.rotation.x=k; rbox(g,.02,.018,1.5,0,.002,0,mat,.004); for(const s of [-1,1]){ remY(g,12,[s*.05,.004,.72],[s*.05,.004,-.72],.011); lift(g,s*.28,.004,.5,_steel); lift(g,s*.33,.004,-.45,_steel); } }
    for(const s of [-1,1]){ const g=grp(root,s*.52,1.07,1.6); g.rotation.y=-s*.087; rbox(g,.014,.34,1.2,0,.04,0,mat,.006); remX(g,11,[s*.009,.19,.55],[s*.009,.19,-.55],.011); remX(g,11,[s*.009,-.11,.55],[s*.009,-.11,-.55],.011); for(const z of [.35,-.35]) rbox(g,.02,.06,.1,s*.012,-.02,z,_steel,.008); for(let i=0;i<4;i++) ns(box(g,.018,.02,.3,s*.004,.0+i*.045,0,negro)); }
    // guardabarros curvos y estribo; faros con su reja
    const F=[[2.72,.86],[2.62,1.02],[2.42,1.12],[2.1,1.16],[1.78,1.08],[1.56,.92],[1.42,.72],[1.22,.57],[.85,.56]];
    for(const s of [-1,1]){ cinta(root,F,s*.44,s*1.05,mat,.018); for(let i=0;i<F.length-1;i++) prisma(root,[[F[i][0],F[i][1]],[F[i+1][0],F[i+1][1]],[F[i+1][0],F[i+1][1]-.05],[F[i][0],F[i][1]-.05]],s*1.04,s*1.052,mat); placa(root,esp(s,[[.46,.8,2.3],[.46,1.15,2.1],[.56,1.05,1.75],[.56,.6,1.25],[.56,.8,.85]]),s*.012,mat);
      const f=faro(root,s*.66,1.27,2.38,mat,.08); weld(f,[0,-.16,-.04],[0,-.05,-.02],mat).scale.set(2,1,2); for(const x of [-.05,.05]) pipe(root,[[s*.66+x,1.12,2.44],[s*.66+x*1.6,1.24,2.53],[s*.66+x*1.6,1.38,2.46],[s*.66+x,1.4,2.3],[s*.66+x,1.14,2.24]],.008,_steel,{n:16,s:6}); }
    // cabina: costados con puertas, parabrisas con la tapa blindada levantada
    for(const s of [-1,1]){ const a=placa(root,esp(s,[[hw,.6,.82],[hw,1.49,.82],[hw,yt,.68],[hw,yt,-.02],[hw,.6,-.02]]),-s*.02*-1,mat); a.userData.hullSide=1; placa(root,esp(s,[[.57,.62,.82],[.57,1.49,.82],[hw,1.49,.82],[hw,.62,.82]]),.02*s,mat);
      const g=grp(root,s*(hw+.008),1.0,.38); rbox(g,.014,.76,.7,0,0,0,mat,.012); rbox(g,.016,.3,.66,0,.56,-.03,mat,.01); ns(box(g,.02,.022,.3,s*.002,.58,.0,negro)); for(const y of [-.25,.2,.5]) rbox(g,.024,.04,.13,s*.01,y,.33,mat,.008); rbox(g,.02,.03,.14,s*.016,.1,-.27,_steel,.008); remX(g,8,[s*.009,-.33,-.3],[s*.009,-.33,.3],.01); }
    { const w=grp(root,0,1.68,.75); w.rotation.x=-.35; for(const x of [-.49,.49]) ns(rbox(w,.88,.3,.012,x,.02,0,vidrio,.004)); for(const x of [-.965,0,.965]) rbox(w,.05,.4,.035,x,0,0,mat,.006); for(const y of [-.19,.19]) rbox(w,1.96,.05,.035,0,y,0,mat,.006);
      const c=grp(root,0,1.89,.7); c.rotation.x=.08; rbox(c,1.94,.016,.42,0,.01,.22,mat,.006); for(const x of [-.5,.5]) ns(box(c,.4,.02,.05,x,.01,.3,negro)); for(const x of [-.7,0,.7]) cilX(c,.016,.016,.14,x,.012,.0,10,mat); for(const x of [-.9,.9]) pipe(root,[[x,1.68,.77],[x,1.92,1.05]],.009,_steel,{n:3,s:6}); }
    // caja: costados rectos, piso, popa con puerta, faldón sobre la oruga
    for(const s of [-1,1]){ const b=placa(root,esp(s,[[hw,yp,-.02],[hw,yp,zr],[hw,yt,zr],[hw,yt,-.02]]),s*.02,mat); b.userData.hullSide=1; remX(root,24,[s*(hw+.003),yt-.05,-.06],[s*(hw+.003),yt-.05,zr+.05],.011); remX(root,24,[s*(hw+.003),yp+.06,-.06],[s*(hw+.003),yp+.06,zr+.05],.011); for(const z of [-.05,-1.0,-2.0,zr+.05]) remX(root,8,[s*(hw+.003),yp+.12,z],[s*(hw+.003),yt-.1,z],.011);
      placa(root,esp(s,[[hw,.6,-.02],[hw,yp,-.02],[hw,yp,-.32]]),s*.02,mat); placa(root,esp(s,[[hw,yp,zr],[hw,yp,zr+.22],[hw,.72,zr]]),s*.02,mat);
      // rejilla de minas afuera, sobre la oruga
      rbox(root,.13,.014,2.35,s*(hw+.065),yp+.08,-1.5,mat,.004); for(const y of [.11,.27]) rbox(root,.012,.03,2.35,s*(hw+.13),yp+y,-1.5,mat,.004); for(let i=0;i<7;i++) rbox(root,.012,.22,.03,s*(hw+.13),yp+.18,-2.66+i*.387,mat,.004); for(let i=0;i<6;i++) if((i+(s>0?1:0))%3) cilX(root,.155,.155,.065,s*(hw+.065),yp+.245,-2.47+i*.387,26,_cv); }
    rbox(root,1.12,.02,3.77,0,.8,-1.065,mat,.004); for(const s of [-1,1]){ rbox(root,.43,.02,2.95,s*.775,yp,-1.475,mat,.004); rbox(root,.02,.25,2.95,s*.565,.92,-1.475,mat,.004); } for(const s of [-1,1]) rbox(root,.44,.02,.84,s*.77,.62,.4,_steel,.004); for(const s of [-1,1]) rbox(root,.02,.44,.84,s*.55,.84,.4,mat,.004);
    placa(root,[[-hw,.72,zr],[hw,.72,zr],[hw,yt,zr],[-hw,yt,zr]],-.02,mat); rbox(root,.74,.98,.03,0,1.33,zr-.012,mat,.012); for(const y of [.98,1.62]) rbox(root,.16,.05,.03,.38,y,zr-.022,mat,.008); rbox(root,.04,.14,.03,-.3,1.3,zr-.04,_steel,.008); for(const s of [-1,1]){ remZ(root,9,[s*.95,.82,zr-.003],[s*.95,1.82,zr-.003],.011); for(const y of [1.45,1.7]) pipe(root,[[s*.55,y,zr],[s*.55,y,zr-.07],[s*.8,y,zr-.07],[s*.8,y,zr]],.011,_steel,{n:12,s:6}); rbox(root,.1,.07,.05,s*.78,.9,zr-.03,_red,.012); } rbox(root,.36,.14,.14,0,.68,zr-.02,mat,.02); gancho(root,0,.68,zr-.1,-1,mat);
    // adentro: asientos, bancos, tablero y volante
    for(const s of [-1,1]){ banco(root,s,.7,1.24,zr+.25,-.35,mat,5); rbox(root,.04,.3,2.3,s*.93,1.6,-1.5,_cv,.015); rbox(root,.44,.1,.42,s*.45,1.08,.3,_cv,.03); rbox(root,.38,.26,.36,s*.45,.92,.3,mat,.02); const r=rbox(root,.44,.42,.07,s*.45,1.3,.06,_cv,.03); r.rotation.x=-.1; }
    { const v=add(root,geo('hvol',()=>new THREE.TorusGeometry(.19,.014,8,30)),negro,.45,1.38,.6); v.rotation.x=.7; pipe(root,[[.45,1.38,.6],[.45,1.2,.8]],.018,_steel,{n:4,s:8}); rbox(root,1.9,.22,.04,0,1.4,.79,mat,.01); for(const x of [-.12,.04,.2]) ns(cilZ(root,.05,.05,.012,x,1.42,.765,20,negro)); }
    { const b=grp(root,1.06,.92,1.02); rbox(b,.15,.44,.32,0,0,0,_cv,.03); for(const q of [-1,1]) rbox(b,.155,.02,.33,0,q*.12,0,_steel,.004); cyl(b,.03,.03,.05,0,.24,.09,14,_steel); for(const z of [-.07,0,.05]) rbox(b,.12,.015,.012,0,.255,z-.03,_cv,.004); rbox(b,.2,.02,.36,0,-.23,0,mat,.006); }   // bidón
    herr(root,[-(hw+.02),.78,1.1],[-(hw+.02),.7,.9],mat,'hacha'); cyl(root,.012,.006,1.9,.8,2.85,-.2,6,negro); cyl(root,.03,.035,.07,.8,1.9,-.2,14,_rub);
    if(M.ht.ins) for(const s of [-1,1]) w2Insignia(root,M.ht.ins,s*(hw+.012),1.58,-1.25,s>0?0:Math.PI,.52);
    // púlpito: aro con el delantal blindado sobre el asiento derecho y la M2 en su carro
    const px=-.45, pz=.1, py=2.2, R=.42, ap=[[-.5,-.06],[-.5,.34],[-.3,.5],[.3,.5],[.5,.34],[.5,-.06]], P=grp(root,px,0,pz); for(let i=0;i<ap.length-1;i++){ const [a,b]=[ap[i],ap[i+1]]; placa(P,[[a[0],1.86,a[1]],[b[0],1.86,b[1]],[b[0],py,b[1]],[a[0],py,a[1]]],.014,mat); } for(const [x,z] of ap) weld(P,[x,1.87,z],[x,py,z],mat).scale.set(1.3,1,1.3); remZ(P,5,[-.24,2.12,.507],[.24,2.12,.507],.011); remZ(P,5,[-.24,1.92,.507],[.24,1.92,.507],.011);
    { const a=add(P,geo('m3aro',()=>new THREE.TorusGeometry(.42,.026,10,44)),mat,0,py+.02,0); a.rotation.x=Math.PI/2; for(const x of [-.36,.36]) pipe(P,[[x,py,-.22],[x,1.86,-.32]],.018,mat,{n:3,s:8}); }
    const tur=new THREE.Group(); tur.position.set(px,py+.05,pz); root.add(tur); rbox(tur,.16,.05,.14,0,.0,R,mat,.012); for(const s of [-1,1]) rbox(tur,.02,.2,.1,s*.055,.1,R,mat,.008);
    const G=gunMount(t,tur,0,.2,R,M.gl,M.gr,mat,{shield:false});
    { const g=G.barrel; rbox(g,.075,.11,.56,0,0,-.06,negro,.014); rx(cyl(g,.032,.032,.3,0,.012,.36,18,negro),Math.PI/2); for(let i=0;i<4;i++) for(const a of circ(6,a=>a)) ns(rx(cyl(g,.009,.009,.002,Math.cos(a)*.0325,.012+Math.sin(a)*.0325,.26+i*.06,6,_steel),0)); rx(cyl(g,.0155,.019,.85,0,.012,.9,16,negro),Math.PI/2); rbox(g,.02,.09,.02,0,.0,-.36,negro,.005); for(const s of [-1,1]) rx(cyl(g,.013,.013,.1,s*.045,.0,-.37,10,_wd),0); rbox(g,.14,.013,.013,0,.05,-.36,negro,.003); rbox(G.gp,.13,.2,.27,.12,.0,.02,mat,.012); for(let i=0;i<4;i++) ns(rz(cyl(G.gp,.0065,.0065,.1,.07,.07-i*.004,-.04+i*.02,6,_brass3),Math.PI/2)); G.muzzle.position.set(0,.012,1.36); }
    arma(t,tur,G);
    fig(t,L,'driver',root,.45,.72,.28,{sit:.5,arms:[-1.2,-1.2]}); fig(t,L,'gunner',tur,0,-1.2,-.02,{arms:[-1.35,-1.35]}); peloton(t,root,.68,.82,[-.7,-1.45,-2.2]);
    collider(tur,1.0,.5,1.0,0,-.1,0,t,'turret'); collider(root,2.1,1.5,6.0,0,1.1,0,t,'hull');
    t.hTop=1.86; t.topH=2.8; t.aimH=1.15; t.glL=.6;
    t.seatPos={driver:V3(.45,1.3,.3),commander:V3(-.45,1.3,.3),gunner:V3(px,1.95,pz),loader:V3(0,1.5,-1),mg1:V3(0,1.5,-1),engine:V3(0,1.05,1.7),trans:V3(0,.6,.8),ammo:V3(-.7,1.2,-1.6),breech:V3(px,2.45,pz+R)};
  }
  const vidrio=new THREE.MeshStandardMaterial({color:0x2b3a3d,roughness:.12,metalness:.3,transparent:true,opacity:.5}), _brass3=new THREE.MeshStandardMaterial({color:0xb08a3c,roughness:.4,metalness:.7});
  const _b=buildHT; buildHT=function(t,M,mat,root,lkL,lkR){ const h=M.ht; return h&&!h.aa&&!h.m16?(h.ins==='de'?hanomag:m3a1)(t,M,mat,root,lkL,lkR):_b.apply(this,arguments); };
})();
