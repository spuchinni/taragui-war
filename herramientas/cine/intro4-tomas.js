const GAR=k=>`introEnd(); PROG.train=0; state='menu'; menuScreen='hangar'; chosenNation=VEH['${k}'].nation; hgSel='${k}'; hgShow('${k}',chosenNation); hgRender(1/30); const t=hg.obj; window.SC=hg.sc; window.CM=new THREE.PerspectiveCamera(40,16/9,.05,400);
  document.body.classList.remove('llega'); const M=t.T.m;
  const cam=(f,p,l)=>{ CM.fov=f; CM.position.copy(p); CM.lookAt(l); CM.updateProjectionMatrix(); CM.updateMatrixWorld(); };`;
// amanecer: el sol entra bajo y naranja por los ventanales, el resto queda en penumbra
const ALBA=`{ for(let i=0;i<30;i++) hgRender(1/15); const R=HANGAR_REAL, S=hg.sc; S.background=new THREE.Color(0xf0a468); S.fog=new THREE.Fog(0xd89468,40,260); R.U.cSol.value.set(1.9,.98,.46); R.U.hem.value=.6;
  S.traverse(o=>{ if(o.isHemisphereLight){ o.intensity=.72; o.color.set(0xc9a99a); o.groundColor.set(0x4a4038); } else if(o.isAmbientLight) o.intensity=.12; else if(o.isDirectionalLight){ o.intensity*=.45; o.color.set(0xffb880); } });
  R.LISTA.forEach(m=>{ m.envMapIntensity=.85; }); S.traverse(o=>{ const m=o.isMesh&&o.material; if(m&&m.userData&&m.userData.luz&&!m._al){ m._al=1; m.color.multiply(new THREE.Color(1,.74,.5)); } }); const hz=S.getObjectByName('haces'); if(hz){ hz.material.opacity=.15; hz.material.color.set(0xffb070); } }`;
const TRAB=`TRIPGAR.trabajar(t,true); const K=TRIPGAR.trabajo; const hasta=T=>{ let g=0; while(g++<900&&!(K.T>=T&&K.T<T+.3)) hgRender(1/30); };`;
const V3T=require('./intro3-tomas.js'), DE=(id,o)=>Object.assign({},V3T.find(t=>t.id===id),o||{});
module.exports=[
 // --- cuerno: amanece en el hangar, cargan el TAM y sale por el portón ---
 {id:'alba',grade:'alba',gar:1,ed:[0,1.97],setup:`(()=>{ ${GAR('tam')} ${ALBA} ${TRAB} hasta(5.6);
   CAM=()=>{ const u=ease(CAM_U); cam(44,V3(lerp(-10.5,-8,u),lerp(.7,1.3,u),lerp(-12.5,-11,u)),V3(lerp(.5,0,u),lerp(3.6,2.9,u),6)); }; return true; })()`},
 {id:'carga',grade:'alba',gar:1,ed:[1.97,3.82],setup:`(()=>{ ${GAR('tam')} ${ALBA} ${TRAB} hasta(1.75);
   CAM=()=>{ const u=ease(CAM_U); cam(34,V3(lerp(5.4,4.9,u),lerp(1.5,2.3,u),lerp(3.6,2.9,u)),V3(1.2,lerp(1.35,2.1,u),-.2)); }; return true; })()`},
 {id:'sale',grade:'alba',gar:1,ed:[3.82,5.42],setup:`(()=>{ ${GAR('tam')} ${ALBA} TRIPGAR.noTrab(); let x=43, v=5; t.root.rotation.y=Math.PI/2; t.turret.rotation.y=0; const go=s=>{ x=43+v*s; t.root.position.set(x,0,0); };
   ON_T=s=>{ go(s); garajeRueda(t,v/30,0); }; go(0); CAM=()=>{ const u=CAM_U; cam(40,V3(58.5,lerp(.8,1,u),lerp(-4.6,-4.2,u)),V3(x,1.75,0)); }; return true; })()`},
 // --- tambores: la batalla ---
 {id:'fuego',map:'itati',wx:'tarde',ed:[5.9,7.45],hits:[.12],cap:'TAM · Argentina',capEn:'TAM · Argentina',setup:`(()=>{ const Z=spot(0,0,1); const t=act('tam',0,Z.x,Z.z,1.15); t.gunPivot.rotation.x=0;
   ON_T=s=>{ if(s>=.12&&!t._f){ t._f=1; shoot(t); } };
   CAM=()=>{ const u=ease(CAM_U), p=rel(t,lerp(4.6,5.4,u),0,lerp(7.5,8.6,u)); p.y=ground(p.x,p.z)+1.25; fov(40); camera.position.copy(p); camera.lookAt(rel(t,0,1.9,2)); }; return true; })()`},
 DE('ww1',{ed:[7.45,8.8],hits:[.42],setup:DE('ww1').setup}),
 DE('panther',{wx:'dia'}),DE('arty'),DE('oruga'),DE('is2'),DE('tiger2'),DE('nieve'),DE('bombardeo',{setup:DE('bombardeo').setup.replace("airPass(by","by._ak='air'; airPass(by")}),DE('para',{wx:'dia'}),DE('tam',{setup:DE('tam').setup.replace('(()=>{','(()=>{ window.PASTO_R=15;')}),DE('leo',{setup:DE('leo').setup.replace('Z.z,Math.PI)','Z.z,1.1)')}),DE('abrams',{wx:'dia',setup:DE('abrams').setup.replace('Z.z,0)','Z.z,.9)')}),DE('puente'),DE('artilleria'),
 {id:'cazas',map:'campomayo',wx:'dia',ed:[27.95,29.33],setup:`(()=>{ const Z=spot(1); const L=[act('m4a3e8',1,Z.x,Z.z,1.1),act('m10',1,Z.x-11,Z.z-7,1.1),act('m4a3e8',1,Z.x-20,Z.z-1,1.1)]; L.forEach(t=>t.cine.th=.5);
   const by=act('t3485',0,Z.x+300,Z.z+200,0); by.root.visible=false; by._ak='caza'; const D=V3(-.89,0,-.45).normalize(), P=V3(Z.x,0,Z.z); P.y=ground(P.x,P.z); airPass(by,P,D); const PL=planes[planes.length-1];
   window.WARM=0; for(let i=0;i<900&&PL.g.position.clone().sub(P).dot(D)<-250;i++){ REC=null; frame(1/30); }
   const c=rel(L[0],-13,0,-34); c.y=ground(c.x,c.z)+3.2; CAM=()=>{ const tg=rel(L[0],0,4,6), v=PL.g.position.clone().sub(c).normalize().multiplyScalar(40).add(c); tg.lerp(v,.4); fov(42); camera.position.copy(c); camera.lookAt(tg); }; return true; })()`},
 DE('approach'),
 // --- cierre: B-29, la bomba cae en silencio, la nuke y el logo ---
 DE('final'),DE('caida'),DE('nuke'),
];
