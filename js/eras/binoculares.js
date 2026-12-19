/* binoculares.js — prismáticos del comandante (17/12/2026, pedido de Sebastián: "agrega unos binoculares para ver desde la vista del
   comandante como lo hacían en la realidad").
   - Tecla K (configurable, "Binoculares del comandante"): el comandante asoma por la escotilla y mira con los prismáticos hacia donde
     movés el mouse; K, la mira del artillero o morir los guardan. Con el comandante muerto no hay prismáticos.
   - Aumento según la época: 1ª Guerra y entreguerras 6× (Zeiss Feldstecher 6×30), 2ª Guerra 6× (Dienstglas 6×30, M3 6×30, No. 2 6×30),
     Guerra Fría 7× (M17/M19 7×50, Bundeswehr 8×30 en los modernos: 8×). Clic derecho: más de cerca (enfoque fino, ×1,25).
   - Lo que se ve: los dos círculos negros del ocular, un poco de viñeta, y la escala en milésimas grabada en el vidrio derecho como en
     los prismáticos militares (cruz con marcas cada 10 mils, numeradas cada 20, y la escala vertical para alzas): sirve para medir
     distancias (un tanque de 3 m de alto que ocupa 6 mils está a ~500 m). Abajo dice el aumento y el rumbo. */
(()=>{
  if(!DEF_BINDS.binoc){ DEF_BINDS.binoc='KeyK'; ACTIONS.push(['binoc','Binoculares del comandante','KeyK']); }
  if(!binds.binoc) binds.binoc='KeyK';
  // 19/12/2026 (pedido de Sebastián: "los binoculares no deben girar la torreta; si quiero girarla, que sea apretando espacio"):
  // con los prismáticos la torre se queda quieta; mientras se aprieta "Girar la torre con los prismáticos" (Espacio) va hacia donde mirás.
  // Si esa tecla es la misma de la ametralladora, con los prismáticos la ametralladora no tira.
  if(!DEF_BINDS.binocTurn){ DEF_BINDS.binocTurn='Space'; ACTIONS.push(['binocTurn','Girar la torre con los prismáticos','Space']); }
  if(!binds.binocTurn) binds.binocTurn='Space';
  const EN=()=>window.LANG==='en', B={on:false,k:0};
  window.BINOC=B;
  const magOf=t=>{ const e=t.T.era||(W&&(W.era||(W.osm?5:3)))||3; return e<=3?6:(t.T.year||1980)>=1975?8:7; };
  const cmdAlive=t=>!t.crewM||!t.crewM.some(m=>m.seat==='commander')||t.crewM.some(m=>m.alive&&m.seat==='commander');
  document.addEventListener('keydown',e=>{
    if(e.code!==binds.binoc||e.repeat||state!=='play'||!player||player.dead) return;
    if(!B.on&&!cmdAlive(player)){ hitMsg('El comandante está fuera de combate: no hay prismáticos','var(--enemy)'); return; }
    B.on=!B.on; if(B.on) scopeOn=false; });
  const turnHeld=()=>B.on&&down('binocTurn');
  { const _aa=aimAt; aimAt=function(t){ if(B.on&&t===player&&!turnHeld()) return; return _aa.apply(this,arguments); }; }
  { const _fm=fireMG; fireMG=function(t){ if(B.on&&t===player&&binds.binocTurn===binds.mg) return; return _fm.apply(this,arguments); }; }
  const _up=updatePlayer;
  updatePlayer=function(dt){ const r=_up.apply(this,arguments); const t=player;
    if(B.on&&(state!=='play'||!t||t.dead||scopeOn||!cmdAlive(t))) B.on=false;
    B.k+=((B.on?1:0)-B.k)*Math.min(1,dt*10);
    if(B.on&&t&&t.turret){ const M=t.T.m, p=new THREE.Vector3(-M.tw*.18,(M.th||.8)+.55,-M.tl*.28); t.turret.updateMatrixWorld(true); t.turret.localToWorld(p);
      const dir=new THREE.Vector3(Math.sin(camYaw)*Math.cos(camPitch),Math.sin(camPitch),Math.cos(camYaw)*Math.cos(camPitch));
      // pulso: las manos tiemblan un poco, más con el tanque andando
      const now=performance.now()/1000, sh=.0012+Math.min(.004,Math.abs(t.speed||0)*.0004);
      dir.x+=Math.sin(now*2.3)*sh+Math.sin(now*7.1)*sh*.5; dir.y+=Math.sin(now*1.7)*sh+Math.sin(now*5.3)*sh*.4;
      camera.position.copy(p); camera.lookAt(p.clone().add(dir));
      const mag=magOf(t)*(rightDown?1.25:1), tf=2*Math.atan(Math.tan(17*Math.PI/180)/mag)*180/Math.PI;
      camera.fov+=(tf-camera.fov)*Math.min(1,dt*12); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
    return r; };
  const _dr=drawOverlay;
  drawOverlay=function(){ const r=_dr.apply(this,arguments); if(!B.on||B.k<.05||state!=='play'||!player) return r;
    const W2=innerWidth, H2=innerHeight, cx=W2/2, cy=H2/2, R=Math.min(H2*.46,W2*.24), dx=R*.82, a=Math.min(1,B.k*1.3);
    oc.save(); oc.globalAlpha=a;
    // máscara negra con los dos oculares superpuestos (en un lienzo aparte: negro y se recortan los dos círculos)
    if(!B.mc) B.mc=document.createElement('canvas'); const mc=B.mc; if(mc.width!==W2||mc.height!==H2){ mc.width=W2; mc.height=H2; }
    const mx=mc.getContext('2d'); mx.globalCompositeOperation='source-over'; mx.fillStyle='#000'; mx.fillRect(0,0,W2,H2);
    mx.globalCompositeOperation='destination-out'; for(const x of [cx-dx,cx+dx]){ mx.beginPath(); mx.arc(x,cy,R,0,7); mx.fill(); }
    oc.drawImage(mc,0,0);
    // viñeta suave en los bordes de cada ocular
    for(const x of [cx-dx,cx+dx]){ const g=oc.createRadialGradient(x,cy,R*.78,x,cy,R); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.75)'); oc.fillStyle=g; oc.beginPath(); oc.arc(x,cy,R,0,7); oc.fill(); }
    // escala en milésimas (la cruz en el centro de la imagen, como la ven los dos ojos juntos)
    const ppm=H2/(2*Math.tan(camera.fov*Math.PI/360))/1000, ink='rgba(12,12,12,.9)';
    oc.strokeStyle=ink; oc.fillStyle=ink; oc.lineWidth=1.3; oc.font='600 11px "Saira Condensed",sans-serif'; oc.textAlign='center';
    oc.beginPath(); for(let m=-60;m<=60;m+=10){ const x=cx+m*ppm, h=m%20===0?9:5; oc.moveTo(x,cy-h); oc.lineTo(x,cy+h); }
    oc.moveTo(cx-60*ppm,cy); oc.lineTo(cx+60*ppm,cy);
    for(let m=0;m<=40;m+=5){ const y=cy-m*ppm, w=m%10===0?7:3; oc.moveTo(cx-w,y); oc.lineTo(cx+w,y); } oc.moveTo(cx,cy); oc.lineTo(cx,cy-40*ppm); oc.stroke();
    for(let m=-60;m<=60;m+=20) if(m) oc.fillText(Math.abs(m)/10,cx+m*ppm,cy+22);
    for(let m=10;m<=40;m+=10) oc.fillText(m/10,cx+16,cy-m*ppm+4);
    // aumento y rumbo
    const t=player, mag=magOf(t)*(rightDown?1.25:1), brg=((Math.atan2(Math.sin(camYaw),Math.cos(camYaw))*180/Math.PI)+360)%360;
    oc.globalAlpha=a*.85; oc.fillStyle='#d8d2bc'; oc.font='600 14px "Saira Condensed",sans-serif';
    oc.fillText(`${EN()?'Binoculars':'Prismáticos'} ${mag%1?mag.toFixed(1):mag}×${mag<7?'30':mag<8?'50':'30'}  ·  ${Math.round(brg)}°  ·  ${EN()?'scale in mils':'escala en milésimas'}`,cx,H2-22);
    const kn=typeof keyName==='function'?keyName(binds.binocTurn):binds.binocTurn; oc.fillStyle=turnHeld()?'#ffd24a':'#d8d2bc';
    oc.fillText(turnHeld()?(EN()?'Turning the turret…':'Girando la torre…'):(EN()?`Hold ${kn} to turn the turret here`:`Mantené ${kn} para girar la torre hacia acá`),cx,H2-42);
    oc.restore(); return r; };
})();
