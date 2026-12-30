// Intro, 5.ª versión (30/12/2026, pedido de Sebastián al sumar las dos puertas: "vamos a tener que rehacer la intro"): una sola que recorre la
// historia. 1916 en las trincheras (color de película vieja), entreguerras (color lavado), la 2ª Guerra, hoy y la nuke.
// Mismos cortes y golpes que la 4.ª, así sirve la misma pista de sonido. Las tomas que no cambian se reusan (filmar3.js las vuelve a filmar igual).
const V4T=require('./intro4-tomas.js'), V3T=require('./intro3-tomas.js');
const DE=(id,o)=>Object.assign({},V4T.find(t=>t.id===id)||V3T.find(t=>t.id===id),o||{});
module.exports=[
 // --- cuerno: la 1ª Guerra, tomas lentas ---
 {id:'h1916',map:'somme',wx:'niebla',grade:'old',ed:[0,1.97],cap:'1916 · El Somme',capEn:'1916 · The Somme',setup:`(()=>{ const Z=spot(1,-60,true); const t=act('mk1',0,Z.x,Z.z,.5), o=act('mk1',0,Z.x+17,Z.z-16,.5); t.cine.th=1; o.cine.th=1;
   { const a=rel(t,-6,0,-2), g=rel(t,-6,0,60); squad(0,'uk',a.x,a.z,g.x,g.z,6); }
   CAM=()=>{ const u=ease(CAM_U), p=rel(t,lerp(7,5.6,u),0,lerp(9.8,8.8,u)); p.y=ground(p.x,p.z)+lerp(.8,1.1,u); fov(40); camera.position.copy(p); camera.lookAt(rel(t,-.5,1.7,0)); }; return true; })()`},
 DE('ww1',{id:'asalto',ed:[1.97,3.82],hits:null,cap:'',capEn:'',setup:DE('ww1').setup.replace("const o=act('ft17',0,Z.x+9,Z.z-9,.2)","const o=act('mk5',0,Z.x+13,Z.z-12,.2)")}),   // la infantería avanza con los Mark V
 DE('ww1',{id:'ft',ed:[3.82,5.42],hits:null,cap:'1918 · Renault FT',capEn:'1918 · Renault FT',setup:DE('ww1').setup.replace("'mk5' in VEH?'mk5':'mk1'","'ft17'").replace("act('ft17',0,Z.x+9,Z.z-9,.2)","act('ft17',0,Z.x+7,Z.z-8,.2)").replace("rel(t,2.6,0,17)","rel(t,2.2,0,11)").replace('rel(t,0,1.7,0)','rel(t,.6,1.2,0)')}),
 // --- tambores: el A7V tira y arrancan los golpes ---
 {id:'a7v',map:'villers',wx:'tarde',grade:'old',ed:[5.9,7.45],hits:[.12],cap:'1918 · A7V',capEn:'1918 · A7V',setup:`(()=>{ const Z=spot(1,-90,true); const t=act('a7v',1,Z.x,Z.z,1.15); t.gunPivot.rotation.x=0;
   ON_T=s=>{ if(s>=.12&&!t._f){ t._f=1; shoot(t); } };
   CAM=()=>{ const u=ease(CAM_U), p=rel(t,lerp(4.4,5.2,u),0,lerp(8.5,9.6,u)); p.y=ground(p.x,p.z)+1.2; fov(42); camera.position.copy(p); camera.lookAt(rel(t,0,1.7,1.4)); }; return true; })()`},
 {id:'chaco',map:'chaco',wx:'dia',grade:'entre',ed:[7.45,8.8],hits:[.42],cap:'1933 · Guerra del Chaco',capEn:'1933 · Chaco War',setup:`(()=>{ const Z=spot(1,0,9); const t=act('v6_bo',0,Z.x,Z.z,.7), o=act('v6a_bo',0,Z.x-7,Z.z-11,.7); t.cine.th=.7; o.cine.th=.7;
   { const a=rel(t,-4,0,-2), g=rel(t,-4,0,60); squad(0,VEH.v6_bo.nation,a.x,a.z,g.x,g.z,4); }
   ON_T=s=>{ if(s>=.42&&!t._f){ t._f=1; shoot(t); } };
   CAM=()=>{ const u=CAM_U, p=rel(t,lerp(2.9,3.5,u),0,lerp(6.8,8,u)); p.y=ground(p.x,p.z)+.95; fov(46); camera.position.copy(p); camera.lookAt(rel(t,0,1.35,0)); }; return true; })()`},
 {id:'espana',map:'sesena',wx:'dia',grade:'entre',ed:[8.8,9.9],hits:[.33],cap:'1936 · España',capEn:'1936 · Spain',setup:`(()=>{ const Z=spot(1,60,true); const t=act('t26',0,Z.x,Z.z,-.6), o=act('t26',0,Z.x+9,Z.z-8,-.6); t.cine.th=.8; o.cine.th=.8; const h=rel(t,10,0,-3);
   ON_T=s=>{ if(s>=.33&&!t._f){ t._f=1; h.y=ground(h.x,h.z); boom(h); } };
   const c=rel(t,-4.5,0,9); c.y=ground(c.x,c.z)+.9; CAM=()=>{ fov(44); camera.position.copy(c); camera.lookAt(rel(t,.6,1.4+CAM_U*.4,0)); }; return true; })()`},
 // --- la 2ª Guerra ---
 DE('arty',{cap:'1942 · El Alamein',capEn:'1942 · El Alamein'}),DE('oruga',{cap:'1943 · Nahuel, Argentina',capEn:'1943 · Nahuel, Argentina'}),
 DE('para',{ed:[13.54,14.88],cap:'1944 · Normandía',capEn:'1944 · Normandy'}),DE('tiger2'),DE('nieve'),DE('bombardeo'),
 DE('is2',{ed:[19.1,20.2],cap:'1945 · Berlín',capEn:'1945 · Berlin'}),
 // --- la Guerra Fría y hoy, en Corrientes ---
 DE('tam'),DE('leo',{capEn:'Corrientes waterfront'}),DE('abrams'),DE('puente',{capEn:'General Belgrano Bridge'}),DE('artilleria'),DE('cazas'),DE('approach'),
 // --- cierre: B-29, la bomba cae en silencio, la nuke y el logo ---
 DE('final'),DE('caida'),DE('nuke'),
];
