/* ---------- Impactos según el material (pedido de Sebastián, 07/12/2026) ----------
   Cada tiro (cañón o ametralladora) deja el efecto de lo que toca:
   · metal (tanques, autos, aviones): chispas que saltan y un destello;
   · madera (árboles, cercos): astillas claras y, en árboles, hojas;
   · ladrillo: polvo rojizo y pedazos de ladrillo; hormigón: polvo gris; revoque: polvo claro del color de la pared;
   · tierra: terrones y polvo del color del suelo; arena (desierto): chorro de arena sin terrones; nieve: nieve en polvo;
   · agua: columna de agua (cañón) o piquetes (ametralladora), con anillo de espuma.
   matHit(p,{mat,kind,b,col}) lo llaman 09-combate.js (ametralladora y cañón) y groundHit (envuelto acá).
   Solo efectos: no cambia daño ni reglas. Va después de danos.js. */
(()=>{
  const M=c=>new THREE.MeshLambertMaterial({color:c});
  const chipMat={brick:M(0x8e4630),concrete:M(0x8c8c88),plaster:M(0xc9c1b0),wood:M(0xb08a58),sand:M(0xc8ad78),snow:M(0xeef2f4),dirt:M(0x4a3a28)};
  const SNOW=0xd8dde0;
  const _c=new THREE.Color(), _d=new THREE.Color();
  const hex=c=>_c.set(c).getHex();
  // suelo del mapa: nieve, arena o tierra (según el color del polvo del mapa y el clima)
  function soil(){ const d=W.dust||0x7a6a52; if(d===SNOW||(typeof WX!=='undefined'&&WX&&/nieve/.test(WX.key||''))) return 'snow';
    _c.set(d); return (_c.r>.5&&_c.r>_c.b+.12)?'sand':'dirt'; }
  // ¿pegó en el agua? (la superficie está por encima del suelo en ese punto)
  const wet=p=>W.water!=null&&W.water>heightAt(p.x,p.z)+.25&&p.y<W.water+.6;
  // material del edificio por el color de la pared y el estilo de fachada del mapa
  function bldMat(b){ if(!b) return 'plaster'; _c.set(b.wall||0xc4b8a0); const {r,g,b:bb}=_c;
    if(r>g*1.22&&r>bb*1.3) return 'brick';
    if(typeof facadeStyle==='function'&&facadeStyle()===2&&r>=g) return 'brick';
    const sat=Math.max(r,g,bb)-Math.min(r,g,bb), L=(r+g+bb)/3; if(sat<.07&&L<.62) return 'concrete';
    return 'plaster'; }
  const dustOf=(mat,b)=>mat==='brick'?0xa06a52:mat==='concrete'?0x9a9a96:hex(_d.set(b&&b.wall||0xc4b8a0).lerp(_c.set(0xd8d2c4),.45));

  function waterHit(p,big){ const y=W.water, q=new THREE.Vector3(p.x,y+.05,p.z);
    if(big){ for(let i=0;i<6;i++) puff(q.clone().add(new THREE.Vector3(rand(-.4,.4),i*.6,rand(-.4,.4))),0xe6eef0,rand(1.4,2.4)*(1+i*.12),rand(1,1.6),rand(5,9),.75);   // columna
      for(let i=0;i<10;i++){ const a=i/10*6.283; puff(q.clone().add(new THREE.Vector3(Math.cos(a)*1.6,.2,Math.sin(a)*1.6)),0xdfe8ea,rand(1,1.6),rand(.8,1.3),.6,.6); }   // anillo de espuma
      debris(q.clone().setY(y+.5),10,chipMat.snow,6,.9); }
    else { puff(q,0xe6eef0,rand(.35,.55),rand(.35,.5),rand(3,4.5),.7); if(Math.random()<.5) puff(q,0xdfe8ea,.6,.6,.3,.45); } }

  function matHit(p,o){ if(!p) return; o=o||{}; const mg=o.kind==='mg', big=!mg&&(o.kind==='he'||o.kind==='hesh'), k=mg?1:big?2.2:1.4;
    let mat=o.mat||'ground'; if(mat==='ground'&&wet(p)) return waterHit(p,!mg);
    if(mat==='ground') mat=soil();
    const n=o.n, at=n?p.clone().addScaledVector(n,.25):p.clone().setY(p.y+.15);
    switch(mat){
      case 'metal': if(mg&&typeof sparks==='function'){ const c=o.cal||7.62, h=c>=12; sparks(p,{n,d:o.d,k:h?.34:.2,c:h?rand(14,22):rand(8,13),out:.18}); puff(p,0xffe6b0,h?.45:.28,.06,0,1,true); if(Math.random()<.6) puff(p,0x8f8a80,h?.3:.18,rand(.3,.5),.5,.3); break; }
        debris(at,mg?5:12,sparkMat,mg?5:8,mg?.35:.55); puff(at,0xffd890,mg?.35:1,mg?.07:.12,0,1,true); if(!mg) puff(at,0x4a4640,1.6,1,1,.5); break;
      case 'wood': debris(at,mg?3:9,chipMat.wood,mg?3:6,mg?.45:.8); if(o.leaves) debris(at.clone().setY(at.y+1.5),mg?3:10,leafMat,2,.6); puff(at,0xb9a27c,.5*k,.6,.4,.4); break;
      case 'brick': case 'concrete': case 'plaster': {
        const dc=dustOf(mat,o.b); debris(at,mg?3:8,chipMat[mat],mg?3:6,mg?.4:.75);
        puff(at,dc,(mg?.55:1.6)*(big?1.4:1),mg?.7:1.5,mg?.25:.5,mg?.6:.7); if(!mg) puff(at.clone().add(new THREE.Vector3(0,.8,0)),dc,2.2*(big?1.4:1),2.2,.3,.45); break; }
      case 'sand': puff(at,0xcbb488,(mg?.55:1.8)*(big?1.3:1),mg?.5:1.4,mg?1.8:2.6,.7); puff(at,0xd8c69c,mg?.4:1.2,mg?.8:2,.4,.5); debris(at,mg?2:6,chipMat.sand,mg?3:5,mg?.3:.6); break;
      case 'snow': puff(at,0xf2f5f7,(mg?.55:1.8)*(big?1.3:1),mg?.6:1.6,mg?1.6:2.2,.75); debris(at,mg?3:8,chipMat.snow,mg?3:5,mg?.35:.7); break;
      default: debris(at,mg?3:6,chipMat.dirt,mg?3:5,mg?.4:.8); puff(at,W.dust||0x7a6a52,mg?.45:1.3,mg?.6:1.4,mg?1:1.2,.6); }
  }
  window.matHit=matHit; window.bldMat=bldMat;

  // groundHit (danos.js): agua, arena y nieve en vez de terrones de tierra
  if(typeof groundHit==='function'){ const _gh=groundHit; groundHit=function(p,A){ if(!p) return;
      const kind=A&&A.kind||'ke', s=soil();
      if(wet(p)) return waterHit(p,true);
      if(s==='dirt') return _gh.apply(this,arguments);
      const big=kind==='he'||kind==='hesh', sc=(A&&A.sc)||1;
      groundDecal('cr',p.x,p.z,big?rand(1.1,1.6)*sc:rand(.45,.7)); if(big) groundDecal('sc',p.x,p.z,rand(1.8,2.6)*sc);
      matHit(p,{mat:s,kind}); }; }
})();
