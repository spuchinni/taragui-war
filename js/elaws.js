// Alerta láser ELAWS del TAM 2C-A2 (capítulo TAM, semana 4). Fuente: Pucará vía El Cronista (9/7/2024): "nuevo sistema de alerta
// láser ELAWS que puede detectar hasta diez amenazas simultáneas". En el juego: si manejás el TAM 2C-A2 y un tanque enemigo con
// telémetro (FC[k].fcs) te tiene de blanco y te ve, suena un pitido y aparece "ALERTA LÁSER" con flechas hacia cada amenaza (hasta 10).
(function(){
  const EN=()=>window.LANG==='en';
  const st=document.createElement('style'); st.textContent=`
    #elaws{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:6;pointer-events:none;display:none;text-align:center;font:800 18px 'Saira Condensed',TWIco,system-ui,sans-serif;color:#ff5a4a;text-shadow:0 1px 3px #000,0 0 2px #000;letter-spacing:1px}
    #elaws.on{display:block;animation:elB .5s steps(2) infinite} @keyframes elB{50%{opacity:.45}}
    #elawsR{position:fixed;left:50%;top:50%;width:0;height:0;z-index:6;pointer-events:none}
    #elawsR i{position:absolute;left:-9px;top:-150px;width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;border-bottom:18px solid #ff4a3a;filter:drop-shadow(0 0 2px #000);transform-origin:9px 150px}
    body.movil #elawsR i{top:-110px;transform-origin:9px 110px}`;
  document.head.appendChild(st);
  const box=document.createElement('div'); box.id='elaws'; box.setAttribute('data-notr',''); document.body.appendChild(box);
  const ring=document.createElement('div'); ring.id='elawsR'; document.body.appendChild(ring);
  const V=new THREE.Vector3(); let last=0, n0=0;
  function beep(){ try{ const ac=typeof AC!=='undefined'?AC:null; if(!ac) return; const out=typeof master!=='undefined'&&master?master:ac.destination; const o=ac.createOscillator(), g=ac.createGain(); o.type='square'; o.frequency.value=2400;
      g.gain.setValueAtTime(0,ac.currentTime); g.gain.linearRampToValueAtTime(.05,ac.currentTime+.01); g.gain.setValueAtTime(.05,ac.currentTime+.08); g.gain.linearRampToValueAtTime(0,ac.currentTime+.1);
      o.connect(g); g.connect(out); o.start(); o.stop(ac.currentTime+.12); }catch(e){} }
  function off(){ if(box.className){ box.className=''; ring.innerHTML=''; } n0=0; }
  function tick(){ try{
      const p=typeof player!=='undefined'?player:null;
      if(typeof state==='undefined'||state!=='play'||!p||p.dead||p.key!=='tam2c'||typeof tanks==='undefined'){ off(); return; }
      const eye=typeof eyeOf==='function'?eyeOf(p):p.pos, th=[];
      for(const t of tanks){ if(t.dead||t.team===p.team||t.target!==p||t.dummy) continue; const F=typeof FC!=='undefined'&&FC[t.key];
        if(!(F&&F.fcs)) continue; const d=t.pos.distanceTo(p.pos); if(d>2500) continue;
        if(typeof los==='function'&&!los(eye,t.pos.clone().setY(t.pos.y+1.8))) continue; th.push(t); if(th.length>=10) break; }
      if(!th.length){ off(); return; }
      if(th.length>n0&&performance.now()-last>1500){ beep(); setTimeout(beep,160); last=performance.now(); } n0=th.length;
      box.className='on'; box.textContent=(EN()?' LASER WARNING':' ALERTA LÁSER')+(th.length>1?` ×${th.length}`:'');
      camera.updateMatrixWorld(); const inv=camera.matrixWorldInverse;
      ring.innerHTML=th.map(t=>{ V.copy(t.pos).applyMatrix4(inv); const a=Math.atan2(V.x,-V.z); return `<i style="transform:rotate(${a.toFixed(3)}rad)"></i>`; }).join('');
    }catch(e){ off(); } }
  setInterval(tick,200);
})();
