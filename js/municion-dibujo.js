/* Dibujos de munición (27/12/2026, pedido de Sebastián: "que me muestre cómo es el proyectil y una animación de cómo funciona"). Va antes de municion.js.
     munCorte(canvas,A)   el proyectil cortado al medio, con cada parte señalada
     munIcono(canvas,A)   la silueta chica de la lista
     munAnim(canvas,A)    disparo → vuelo → impacto → qué pasa adentro del tanque, en cámara lenta y en bucle (se frena sola al sacar el canvas)
   Todo sale del tipo (AMMO_TY en 02b-municion.js). Las piezas van en unidades del largo: x de 0 (culote) a 1 (punta), r = radio. */
(()=>{
  const T2=(es,en)=>window.LANG==='en'?en:es;
  const C={st:'#8b939c',cap:'#b79b6c',bal:'#55634a',ex:'#d9a13b',fz:'#c0503f',tu:'#46566f',al:'#c3c7cc',cu:'#c47a3c',tr:'#e0553f',pb:'#6d6f78',pw:'#4a4640'};
  const N={body:['Cuerpo de acero','Steel body'],bal:['Punta que corta el aire','Pointed windshield'],cap:['Capuchón blando','Soft cap'],ex:['Explosivo','Explosive'],fz:['Espoleta','Fuze'],
    tu:['Núcleo duro de tungsteno','Hard tungsten core'],al:['Cuerpo liviano','Light body'],sab:['Casquillo que se suelta','Discarding sabot'],band:['Aro que toma el rayado','Driving band'],tr:['Trazador','Tracer'],
    fin:['Aletas','Fins'],rod:['Flecha de metal pesado','Heavy metal dart'],cone:['Cono de cobre','Copper cone'],probe:['Punta que marca la distancia','Stand-off probe'],thin:['Pared fina','Thin wall'],
    pla:['Explosivo plástico','Plastic explosive'],ball:['Balines de plomo','Lead balls'],pw:['Carga que los empuja','Pusher charge'],jk:['Camisa de cobre','Copper jacket'],sc:['Núcleo de acero','Steel core'],wall:['Pared que se hace esquirlas','Wall that splinters']};
  const og=(r,x0)=>[[0,r*.92],[.05,r],[x0,r],[x0+(1-x0)*.35,r*.86],[x0+(1-x0)*.7,r*.5],[1,0]];
  // p: perfil [x,r] espejado · t: a qué parte apunta la etiqueta [x,r] · one: solo un lado (−1 arriba, 1 abajo) · nf: no va en vuelo
  const SH={
    ap:[{p:og(.17,.55),c:C.st,n:N.body,t:[.45,-.1]},{p:[[.12,.185],[.2,.185]],c:C.cu,n:N.band,t:[.16,.18]},{p:[[0,.05],[.1,.05]],c:C.tr,n:N.tr,t:[.05,-.02]}],
    apcbc:[{p:[[.5,.16],[.66,.145],[.84,.09],[1,0]],c:C.bal,n:N.bal,t:[.9,-.04]},{p:[[0,.155],[.05,.17],[.56,.17],[.68,.13],[.76,.06],[.78,0]],c:C.st,n:N.body,t:[.35,-.1]},
      {p:[[.56,.165],[.68,.138],[.78,.085],[.84,.05],[.84,0],[.78,0],[.76,.06],[.68,.12]],c:C.cap,n:N.cap,t:[.75,.09],ring:1},{p:[[.12,.185],[.2,.185]],c:C.cu,n:N.band,t:[.16,.18]},{p:[[0,.05],[.1,.05]],c:C.tr,n:N.tr,t:[.05,-.02]}],
    aphe:[{p:[[.5,.16],[.66,.145],[.84,.09],[1,0]],c:C.bal,n:N.bal,t:[.9,-.04]},{p:[[0,.155],[.05,.17],[.56,.17],[.7,.125],[.8,.05],[.82,0]],c:C.st,n:N.body,t:[.55,-.1]},{p:[[.12,.185],[.19,.185]],c:C.cu,n:N.band,t:[.155,.18]},
      {p:[[.16,.075],[.38,.075],[.44,0]],c:C.ex,n:N.ex,t:[.3,-.03]},{p:[[0,.055],[.16,.055]],c:C.fz,n:N.fz,t:[.08,.03]}],
    apcr:[{p:[[0,.16],[.1,.17],[.2,.17],[.26,.1],[.42,.1],[.48,.17],[.56,.17],[.74,.11],[.9,.04],[1,0]],c:C.al,n:N.al,t:[.15,-.13]},{p:[[.2,.062],[.6,.062],[.7,.04],[.76,0]],c:C.tu,n:N.tu,t:[.5,.03]},{p:[[0,.04],[.1,.04]],c:C.tr,n:N.tr,t:[.05,.02]}],
    apds:[{p:[[.02,.18],[.5,.18],[.58,.075],[.02,.075]],c:C.al,n:N.sab,t:[.3,-.13],one:-1,nf:1},{p:[[.02,.18],[.5,.18],[.58,.075],[.02,.075]],c:C.al,one:1,nf:1},{p:[[.06,.07],[.6,.07],[.8,.045],[1,0]],c:C.bal,n:N.bal,t:[.9,-.015]},{p:[[.14,.055],[.58,.055],[.7,.035],[.76,0]],c:C.tu,n:N.tu,t:[.5,.03]},{p:[[.02,.04],[.1,.04]],c:C.tr,n:N.tr,t:[.06,.02]}],
    apfsds:[{p:[[0,.1],[.08,.1],[.16,.026],[0,.026]],c:C.st,n:N.fin,t:[.05,-.07],one:-1},{p:[[0,.1],[.08,.1],[.16,.026],[0,.026]],c:C.st,one:1},
      {p:[[.36,.05],[.4,.13],[.44,.13],[.48,.05],[.56,.05],[.6,.13],[.65,.13],[.69,.028],[.36,.028]],c:C.al,n:N.sab,t:[.62,-.1],one:-1,nf:1},{p:[[.36,.05],[.4,.13],[.44,.13],[.48,.05],[.56,.05],[.6,.13],[.65,.13],[.69,.028],[.36,.028]],c:C.al,one:1,nf:1},
      {p:[[.02,.026],[.9,.026],[1,0]],c:C.tu,n:N.rod,t:[.8,.01]}],
    heat:[{p:[[.6,.05],[.94,.04],[1,.028],[1,0]],c:C.bal,n:N.probe,t:[.85,-.03]},{p:[[.2,.1],[.26,.16],[.58,.16],[.64,.06],[.64,0]],c:C.st,n:N.body,t:[.4,.155]},{p:[[.24,.09],[.29,.135],[.56,.135],[.34,0]],c:C.ex,n:N.ex,t:[.3,-.08]},
      {p:[[.33,0],[.555,.138],[.58,.138],[.375,0]],c:C.cu,n:N.cone,t:[.5,-.1],ring:1},{p:[[.19,.045],[.25,.045]],c:C.fz,n:N.fz,t:[.22,.02]},{p:[[0,.15],[.07,.15],[.17,.05],[0,.03]],c:C.al,n:N.fin,t:[.04,-.1],one:-1},{p:[[0,.15],[.07,.15],[.17,.05],[0,.03]],c:C.al,one:1},{p:[[0,.03],[.2,.05]],c:C.st}],
    hesh:[{p:[[0,.16],[.04,.17],[.6,.17],[.8,.145],[.93,.085],[1,0]],c:C.st,n:N.thin,t:[.7,-.155]},{p:[[.14,.15],[.6,.152],[.79,.128],[.91,.07],[.965,0]],c:C.ex,n:N.pla,t:[.55,.04]},{p:[[0,.07],[.15,.07],[.22,.04],[.22,0]],c:C.fz,n:N.fz,t:[.1,-.03]}],
    he:[{p:og(.17,.45),c:C.st,n:N.wall,t:[.3,-.15]},{p:[[.07,.11],[.48,.115],[.68,.085],[.8,.045],[.8,0]],c:C.ex,n:N.ex,t:[.45,.04]},{p:[[.8,.055],[.9,.05],[1,.015],[1,0]],c:C.fz,n:N.fz,t:[.9,-.02]},{p:[[.12,.185],[.19,.185]],c:C.cu,n:N.band,t:[.155,.18]}],
    shr:[{p:og(.17,.6),c:C.st,n:N.thin,t:[.25,-.16]},{p:[[.2,.13],[.64,.13],[.78,.085],[.78,0]],c:'#3a3d42',n:N.ball,t:[.5,.05],balls:1},{p:[[.05,.12],[.17,.12]],c:C.ex,n:N.pw,t:[.11,-.05]},{p:[[.8,.07],[.92,.05],[1,0]],c:C.fz,n:N.fz,t:[.9,-.02]}],
    mg:[{p:[[0,.1],[.08,.125],[.5,.125],[.72,.09],[.9,.035],[1,0]],c:C.cu,n:N.jk,t:[.3,-.11]},{p:[[.08,.075],[.56,.075],[.74,.05],[.88,0]],c:C.st,n:N.sc,t:[.45,.03]},{p:[[0,.05],[.07,.05]],c:C.tr,n:N.tr,t:[.03,.02]}]};
  const shade=(h,k)=>{ const n=parseInt(h.slice(1),16), f=v=>Math.max(0,Math.min(255,Math.round(k>0?v+(255-v)*k:v*(1+k)))); return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`; };
  function part(x,P,L,flat){ const p=P.p; x.beginPath();
    if(P.one){ p.forEach(([a,r],i)=>x[i?'lineTo':'moveTo'](a*L,P.one*r*L)); }
    else if(P.ring){ for(const s of [-1,1]){ p.forEach(([a,r],i)=>x[i?'lineTo':'moveTo'](a*L,s*r*L)); x.closePath(); } }
    else { p.forEach(([a,r],i)=>x[i?'lineTo':'moveTo'](a*L,-r*L)); for(let i=p.length-1;i>=0;i--) x.lineTo(p[i][0]*L,p[i][1]*L); }
    x.closePath(); const R=Math.max(...p.map(q=>q[1]))*L||1, g=x.createLinearGradient(0,-R,0,R);
    g.addColorStop(0,shade(P.c,-.3)); g.addColorStop(.28,shade(P.c,.35)); g.addColorStop(.6,P.c); g.addColorStop(1,shade(P.c,-.5)); x.fillStyle=g; x.fill();
    if(!flat){ x.lineWidth=1.2; x.strokeStyle='rgba(10,12,14,.75)'; x.stroke(); }
    if(P.balls){ x.save(); x.clip(); x.fillStyle='#a9adb3'; const d=.036*L; for(let i=0;i<26;i++) for(let j=-4;j<=4;j++){ x.beginPath(); x.arc((.2+i*.026)*L,(j+(i%2)*.5)*d*.82,d*.36,0,7); x.fill(); } x.restore(); } }
  // el proyectil con la punta en (0,0) mirando a +x. fly: sin lo que se suelta en el cañón · from: solo de esa altura hacia atrás
  function shell(x,ty,L,fly){ x.save(); x.translate(-L,0); for(const P of SH[ty]) if(!(fly&&P.nf)) part(x,P,L,L<110); x.restore(); }
  function fit(cv){ const d=Math.min(2.5,window.devicePixelRatio||1), w=cv.clientWidth||cv.width, h=cv.clientHeight||cv.height; if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){ cv.width=Math.round(w*d); cv.height=Math.round(h*d); } return {x:cv.getContext('2d'),w,h,d}; }

  window.munIcono=(cv,A)=>{ const ty=(ammoTy(A),A.t), {x,w,h,d}=fit(cv); x.setTransform(d,0,0,d,0,0); x.clearRect(0,0,w,h); const L=Math.min(w-6,(h-4)/.38); x.translate((w+L)/2,h/2); shell(x,ty,L); };
  window.munCorte=(cv,A)=>{ const ty=(ammoTy(A),A.t), {x,w,h,d}=fit(cv); x.setTransform(d,0,0,d,0,0); x.clearRect(0,0,w,h);
    x.strokeStyle='rgba(232,217,160,.07)'; x.lineWidth=1; for(let i=0;i<w;i+=16){ x.beginPath(); x.moveTo(i,0); x.lineTo(i,h); x.stroke(); } for(let i=0;i<h;i+=16){ x.beginPath(); x.moveTo(0,i); x.lineTo(w,i); x.stroke(); }
    const L=Math.min(w*.86,(h-84)/.37), X=(w-L)/2, Y=h/2; x.save(); x.translate(X+L,Y); shell(x,ty,L); x.restore();
    x.setLineDash([7,4,2,4]); x.strokeStyle='rgba(232,217,160,.35)'; x.beginPath(); x.moveTo(X-8,Y); x.lineTo(X+L+8,Y); x.stroke(); x.setLineDash([]);
    // etiquetas: de izquierda a derecha, repartidas arriba y abajo, sin pisarse
    x.font='600 11.5px TWIco,system-ui,sans-serif'; const LB=SH[ty].filter(P=>P.n).map(P=>({s:T2(...P.n),px:X+P.t[0]*L,py:Y+P.t[1]*L})).sort((a,b)=>a.px-b.px), rows=[[13,-1],[29,-1],[h-7,1],[h-23,1]], end=rows.map(()=>-9);
    LB.forEach((l,i)=>{ const tw=x.measureText(l.s).width, tx=Math.max(4,Math.min(w-tw-4,l.px-tw/2)); const ord=i%2?[2,3,0,1]:[0,1,2,3]; let r=ord.find(q=>end[q]<tx-6); if(r==null) r=ord[0]; end[r]=tx+tw;
      const [ty2,s]=rows[r]; x.strokeStyle='rgba(232,217,160,.75)'; x.lineWidth=1; x.beginPath(); x.moveTo(l.px,l.py); x.lineTo(l.px,s<0?ty2+4:ty2-12); x.stroke(); x.fillStyle='#e8d9a0'; x.beginPath(); x.arc(l.px,l.py,2.3,0,7); x.fill();
      x.fillStyle='rgba(16,19,22,.85)'; x.fillRect(tx-3,ty2-11,tw+6,15); x.fillStyle='#f0ead8'; x.fillText(l.s,tx,ty2); }); };

  // ================= animación (todo es función del tiempo: se puede dibujar cualquier instante) =================
  const W=480,H=250,Y=118,GY=214, cl=u=>u<0?0:u>1?1:u, out=u=>1-Math.pow(1-cl(u),3), mix=(a,b,u)=>a+(b-a)*u;
  const rn=(i,k)=>{ const v=Math.sin(i*127.1+k*311.7+7.3)*43758.5453; return v-Math.floor(v); };
  let LEAN=.36, PT=24; const fx=y=>288-(y-Y)*-LEAN*-1;                                               // cara de adelante de la chapa a la altura y (inclinada hacia atrás)
  const bx=y=>fx(y)+PT*1.08;
  const LEN={ap:66,apcbc:72,aphe:72,apcr:66,apds:76,apfsds:122,heat:82,hesh:72,he:72,shr:72,mg:26};
  const TX={fly:{ap:['Vuela entera y se va frenando','It flies whole and slows down'],apcbc:['La punta corta el aire: llega con más fuerza','The windshield cuts the air: arrives with more power'],aphe:['Vuela con la carga y la espoleta en la cola','It carries a charge with a base fuze'],apcr:['Sale muy rápido, pero el cuerpo liviano se frena','Very fast, but the light body slows down'],apds:['El casquillo se suelta: sigue solo el núcleo','The sabot falls away: only the core goes on'],apfsds:['El casquillo se suelta: sigue la flecha con aletas','The sabot falls away: the finned dart goes on'],heat:['Vuela más lento: no importa la velocidad','It flies slower: speed does not matter'],hesh:['Vuela lento, con pared muy fina','It flies slowly, with a very thin wall'],he:['Lleva mucha carga y pared fina','Big charge, thin wall'],shr:['La espoleta cuenta el tiempo de vuelo','The fuze counts the flight time'],mg:['Ráfaga de balas chicas','Burst of small bullets']},
    hit:{ap:['Perfora a pura fuerza de golpe','It pierces by impact alone'],apcbc:['El capuchón se aplasta y agarra el blindaje inclinado','The soft cap crushes and grips the slope'],aphe:['Primero perfora…','First it pierces…'],apcr:['El cuerpo liviano queda afuera; pasa el núcleo','The light body stays out; the core goes in'],apds:['El núcleo abre un agujero chico y profundo','The core makes a small deep hole'],apfsds:['La flecha se gasta mientras atraviesa el blindaje','The dart wears away as it goes through'],heat:['Explota al tocar: el cono se hace un chorro de metal','It explodes on contact: the cone becomes a metal jet'],hesh:['Se aplasta contra el blindaje y explota','It squashes on the plate and explodes'],he:['Explota afuera: onda y esquirlas','It explodes outside: blast and splinters'],shr:['Se abre en el aire, antes del blanco','It opens in the air, before the target'],mg:['Solo pasan blindajes finos','They only go through thin plates']},
    end:{ap:['Las esquirlas hieren a los que están en el camino','Splinters hurt whoever is in the way'],apcbc:['Entra entera y tira esquirlas adentro','It enters whole and throws splinters inside'],aphe:['…y después explota adentro: alcanza a casi todos','…and then explodes inside: reaches almost everyone'],apcr:['Pocas esquirlas: daña lo que toca','Few splinters: it hurts what it touches'],apds:['Pocas esquirlas: daña lo que toca','Few splinters: it hurts what it touches'],apfsds:['Pasa de largo con una lluvia angosta de esquirlas','It goes on with a narrow shower of splinters'],heat:['El chorro quema lo que cruza, en línea recta','The jet burns what it crosses, in a straight line'],hesh:['No perfora: le arranca esquirlas a la cara de adentro','No hole: it knocks splinters off the inside face'],he:['El blindaje grueso aguanta; afuera no queda nada en pie','Thick plate holds; nothing outside is left standing'],shr:['Una lluvia de balines contra la infantería','A shower of balls against infantry'],mg:['Contra blindaje grueso rebotan','They bounce off thick armour']}};
  function man(x,px,py,hit,k=1){ x.save(); x.translate(px,py); x.scale(k,k); x.rotate(hit*.35); x.fillStyle=hit>0?`rgb(${mix(96,205,hit)|0},${mix(104,62,hit)|0},${mix(108,48,hit)|0})`:'#606a6e';
    x.beginPath(); x.arc(0,-31,7.5,0,7); x.fill(); x.fillRect(-9,-38,18,4.5); x.beginPath(); x.moveTo(-11,-22); x.quadraticCurveTo(0,-27,11,-22); x.lineTo(12,4); x.lineTo(-11,4); x.fill(); x.fillRect(-11,2,24,9); x.fillRect(6,9,8,18); x.restore(); }
  function boomD(x,px,py,u,R,col='255,170,60'){ if(u<=0||u>=1) return; const r=R*out(u), a=1-u, g=x.createRadialGradient(px,py,0,px,py,r+1); g.addColorStop(0,`rgba(255,250,220,${a})`); g.addColorStop(.35,`rgba(${col},${a*.9})`); g.addColorStop(.75,`rgba(120,60,30,${a*.5})`); g.addColorStop(1,'rgba(60,50,45,0)'); x.fillStyle=g; x.beginPath(); x.arc(px,py,r+1,0,7); x.fill(); }
  function frags(x,px,py,u,n,a0,spread,dist,seed,col='#ffc766'){ if(u<=0) return; const f=out(u); x.lineCap='round';
    for(let i=0;i<n;i++){ const a=a0+(rn(i,seed)-.5)*spread, q=dist*(.35+.65*rn(i,seed+1)), r1=q*f, r0=q*Math.max(0,f-.16*(1-u)-.02), xx=px+Math.cos(a)*r1, yy=py+Math.sin(a)*r1; if(yy>GY||xx>W) continue;
      x.strokeStyle=u<.55?col:'#8f959b'; x.globalAlpha=u<.8?1:.75; x.lineWidth=1.2+rn(i,seed+2)*1.8; x.beginPath(); x.moveTo(px+Math.cos(a)*r0,py+Math.sin(a)*r0); x.lineTo(xx,yy); x.stroke(); } x.globalAlpha=1; }
  function hole(x,r,u,hot){ if(u<=0) return; const x0=fx(Y)-3, x1=mix(x0,bx(Y)+3,cl(u)); x.fillStyle='#0c0d0f'; x.fillRect(x0,Y-r,x1-x0,r*2); if(hot>0){ x.strokeStyle=`rgba(255,140,50,${hot})`; x.lineWidth=2.5; x.strokeRect(x0,Y-r,x1-x0,r*2); } }
  function petals(x,ty,L,nx,u){ if(u<=0||u>=1) return; for(const s of [-1,1]){ const P=SH[ty].find(q=>q.nf&&q.one===s); x.save(); x.globalAlpha=1-Math.pow(u,3); x.translate(nx-L-u*46,Y+s*u*62); x.rotate(s*u*1.3); part(x,P,L,true); x.restore(); } }
  const TF=2.3, TI=1.4, TE=1.9, TOT=.45+TF+TI+TE;
  // estilos de blindaje (27/12/2026, Sebastián: "que me muestre con varios estilos de blindajes"): inclinación, espesor dibujado y qué pasa con cada munición
  //   si = pasa · no = la chapa aguanta · reb = rebota · cor = explota antes, en la pantalla o en el ladrillo. Sin dato = si
  const EST={recta:{n:['Blindaje recto','Flat armor'],l:0,g:24,r:{}},
    incl:{n:['Blindaje inclinado','Sloped armor'],l:.36,g:24,r:{}},
    rasante:{n:['Muy inclinado','Steep slope'],l:1.15,g:22,r:{ap:'reb',apcbc:'reb',aphe:'reb',apcr:'reb',apds:'reb'}},
    gruesa:{n:['Blindaje muy grueso','Very thick armor'],l:.12,g:56,r:{ap:'no',apcbc:'no',aphe:'no',apcr:'no',hesh:'no'}},
    faldon:{n:['Con faldón (pantalla)','With side skirt'],l:0,g:24,sk:72,r:{heat:'cor',hesh:'cor'}},
    era:{n:['Blindaje reactivo','Reactive armour'],l:.36,g:24,sk:20,r:{heat:'cor',hesh:'cor'}}};
  const TXR={no:['El blindaje es demasiado grueso: queda clavado afuera','Too thick: it stays outside'],reb:['Rebota: el blindaje muy inclinado lo desvía','It ricochets: the steep plate turns it away'],
    corf:['Explota en el faldón: el chorro llega débil','It explodes on the skirt: the jet arrives weak'],core:['El ladrillo explota y corta el chorro','The brick explodes and breaks up the jet'],corh:['Explota antes de tocar el blindaje: no hace nada adentro','It explodes before the plate: nothing happens inside'],hesh:['Blindaje muy grueso: adentro no se desprende nada','Too thick: nothing breaks off inside'],
    ok:['Adentro, todos bien','Everyone inside is fine']};
  const estilos=(ty,era)=>ty==='shr'||ty==='mg'?['incl']:ty==='he'?['recta','faldon']:['recta','incl','rasante','gruesa','faldon'].concat((era||5)>=5?['era']:[]);
  const DC=1000, MZ=-DC+150;                                                                       // el cañón está a DC del blanco; la cámara sigue al proyectil
  function scene(x,ty,t,es){
    const E=EST[es]||EST.incl, R=E.r[ty]||'si'; LEAN=E.l; PT=E.g;
    const inf=ty==='shr', L=LEN[ty], hx=fx(Y);
    // fondo, piso y tanque en corte
    let g=x.createLinearGradient(0,0,0,GY); g.addColorStop(0,'#5d7488'); g.addColorStop(1,'#c9b98f'); x.fillStyle=g; x.fillRect(0,0,W,H);     const u=cl((t-.45)/TF), pre=ty==='heat'||ty==='hesh'||ty==='he', stop=inf?225:pre&&E.sk?hx-E.sk-(es==='era'?12:0):hx-(ty==='heat'?1:0), nx=mix(MZ+12,stop,u), cam=Math.max(-DC,Math.min(0,nx-250));
    for(const [f,y0,h,c] of [[.12,GY-26,34,'#8d9a86'],[.3,GY-10,22,'#7d8058']]){ x.fillStyle=c; x.beginPath(); x.moveTo(0,GY+2); for(let i=0;i<=W;i+=12){ const q=i+cam*f; x.lineTo(i,y0-h*(.5+.32*Math.sin(q*.021)+.18*Math.sin(q*.053+1))); } x.lineTo(W,GY+2); x.fill(); }
    x.fillStyle='#6f6a48'; x.fillRect(0,GY,W,H-GY); x.fillStyle='#5b573b'; x.fillRect(0,GY,W,3); x.save(); x.translate(-cam,0);
    for(let i=0;i<44;i++){ const q=-DC+i*34+rn(i,9)*20; if(q>cam-20&&q<cam+W+20){ x.fillStyle=i%3?'#5f5c3c':'#827c56'; x.fillRect(q,GY+7+rn(i,8)*24,10+rn(i,7)*16,2.5); } }
    for(let i=0;i<5;i++){ const q=-DC+330+i*150; x.fillStyle='#4c5a37'; x.beginPath(); x.arc(q,GY-22-rn(i,3)*8,17+rn(i,2)*7,0,7); x.fill(); x.fillStyle='#55432e'; x.fillRect(q-2.5,GY-12,5,14); }
    const ti=(t-.45-TF)/TI, te=(t-.45-TF-TI)/TE;                                       // vuelo, impacto y final
    const HIT={ap:[1,1,0],apcbc:[1,1,0],aphe:[1,1,1],apcr:[1,0,0],apds:[1,0,0],apfsds:[1,1,0],heat:[1,1,0],hesh:[1,.0,1],he:[0,0,0],mg:[0,0,0]}[ty]||[0,0,0], ok=R==='si', hk=!ok?0:ty==='aphe'?cl(te*4-.6):cl(ti*2.6-1.5);
    if(!inf){ g=x.createLinearGradient(hx,0,W,0); g.addColorStop(0,'#2a2f33'); g.addColorStop(1,'#1b1e21'); x.fillStyle=g; x.beginPath(); x.moveTo(bx(24),24); x.lineTo(W,24); x.lineTo(W,GY-12); x.lineTo(bx(GY-12),GY-12); x.fill();
      x.fillStyle='#59634a'; x.fillRect(bx(24)-14,14,W,12); x.fillRect(bx(GY-12)-10,GY-14,W,12); x.fillStyle='#3b4045'; for(const px of [382,440]) x.fillRect(px-15,168,30,28);
      man(x,382,150,hk*HIT[0]); man(x,440,150,hk*HIT[1]*(ty==='aphe'?1:.9)); man(x,412,98,hk*HIT[2],.8);
      const th=ty==='mg'?.45:1; x.beginPath(); x.moveTo(fx(14),14); x.lineTo(fx(14)+PT*1.08*th,14); x.lineTo(fx(GY)+PT*1.08*th,GY); x.lineTo(fx(GY),GY); x.closePath(); g=x.createLinearGradient(hx-20,0,hx+50,0); g.addColorStop(0,'#7b875f'); g.addColorStop(.35,'#6d7378'); g.addColorStop(1,'#83898f'); x.fillStyle=g; x.fill(); x.lineWidth=1.5; x.strokeStyle='#23271f'; x.stroke();
      if(E.sk&&es==='faldon'){ const X0=hx-E.sk, br=ti>=0?1:0; x.fillStyle='#59634a'; x.fillRect(X0-5,40,6,br?Y-16-40:GY-60); if(br) x.fillRect(X0-5,Y+16,6,GY-36-Y); x.fillStyle='#3f4735'; for(const yy of [54,GY-40]) x.fillRect(X0,yy,E.sk,5); }
      if(es==='era') for(let i=0;i<4;i++){ const yy=36+i*42, hitB=ti>=0&&i===2, X0=fx(yy+18); if(hitB) continue; x.save(); x.translate(X0-10,yy+18); x.rotate(LEAN*.95); x.fillStyle='#68724f'; x.fillRect(-9,-18,17,36); x.strokeStyle='#2b3024'; x.strokeRect(-9,-18,17,36); x.restore(); } }
    else for(let i=0;i<5;i++) man(x,318+i*36,GY-28+(i%2)*4,cl(te*3-i*.12)*(i===4?0:1),.95);
    // cañón
    { const o=-DC, rc=t<.7?-9*Math.exp(-t*7)*Math.min(1,t*40):0; x.fillStyle='#4a5540'; x.beginPath(); x.moveTo(o-10,Y-52); x.lineTo(o+30,Y-48); x.lineTo(o+52,Y-18); x.lineTo(o+52,Y+22); x.lineTo(o+20,Y+38); x.lineTo(o-10,Y+38); x.fill(); x.fillStyle='#3a4433'; x.fillRect(o-10,Y+38,96,34); x.fillStyle='#23271f'; for(let i=0;i<4;i++){ x.beginPath(); x.arc(o+4+i*26,Y+78,14,0,7); x.fill(); }
      x.fillStyle='#3f4a35'; x.fillRect(o+48+rc,Y-13,MZ-o-52,26); x.fillStyle='#57654a'; x.fillRect(o+48+rc,Y-13,MZ-o-52,8); x.fillStyle='#2b3325'; x.fillRect(MZ-16+rc,Y-16,14,32); }
    if(t<.95) boomD(x,MZ+14,Y,(t-.02)/.9,62);
    if(t>.1){ const k=cl(t/1.6); x.fillStyle=`rgba(225,220,205,${.5*(1-k)})`; for(let i=0;i<7;i++){ x.beginPath(); x.arc(MZ+20+rn(i,3)*90*k,Y-14*k+(rn(i,4)-.5)*50*k,10+30*k*rn(i,6),0,7); x.fill(); } }
    // en vuelo
    if(u>0&&ti<0){ if(ty==='mg'){ for(let i=0;i<4;i++){ const q=nx-i*52; if(q>MZ){ x.save(); x.translate(q,Y+(i%2?9:-5)); shell(x,ty,L,1); x.restore(); } } }
      else { x.strokeStyle='rgba(255,255,255,.35)'; x.lineWidth=1.5; for(const s of [-1,0,1]){ x.beginPath(); x.moveTo(Math.max(MZ,nx-L-54-6*s),Y+s*8); x.lineTo(Math.max(MZ,nx-L-6),Y+s*8); x.stroke(); }
        const sab=ty==='apds'||ty==='apfsds'; x.save(); x.beginPath(); x.rect(MZ-4,0,DC+W,H); x.clip(); if(sab) petals(x,ty,L,mix(MZ,stop,.16)+(u-.16)*420,(u-.16)/.34); x.translate(nx,Y); shell(x,ty,L,sab&&u>.16); x.restore(); } }
    // impacto
    if(ti>=0&&!inf){ const q=cl(ti), e=te>0?cl(te):0, cool=1-cl(te);
      if(es==='faldon'&&!pre) frags(x,hx-E.sk,Y,q,10,0,1.2,60,31,'#8d9a78');
      if(es==='era'){ boomD(x,hx-18,Y,q*1.3,58,'255,190,90'); frags(x,hx-18,Y,q,16,Math.PI,2.4,90,33,'#8d9a78'); }
      if(R==='reb'){ const k=out(q*.9+(te>0?te*.3:0)), an=-.95; frags(x,hx-4,Y,cl(q*1.3),20,-2,1.6,70,12); x.strokeStyle='rgba(20,18,16,.8)'; x.lineWidth=5; x.beginPath(); x.moveTo(hx-8,Y+7); x.lineTo(hx+9,Y-8); x.stroke(); if(ty==='apcr') frags(x,hx-6,Y,q,16,-2.3,1.4,60,5,'#cfd3d7');
        x.save(); x.translate(hx+k*150,Y-10-k*205); x.rotate(an-k*1.2); if(ty==='apcr'||ty==='apds'){ x.beginPath(); part(x,{p:[[0,.12],[.7,.12],[.88,.07],[1,0]],c:C.tu},40,true); } else shell(x,'ap',L*.85); x.restore(); }
      else if(R==='no'&&ty!=='hesh'){ frags(x,hx-4,Y,cl(q*1.2),34,Math.PI,2.7,95,14); hole(x,ty==='apcr'?5:10,cl(q*2)*.42,cool*.8); x.save(); x.beginPath(); x.rect(0,Y-30,hx+24*out(q*2),60); x.clip(); x.translate(hx+24*out(q*2),Y); if(ty==='apcr'){ part(x,{p:[[0,.12],[.7,.12],[.88,.07],[1,0]],c:C.tu},38,true); } else shell(x,'ap',L*.7); x.restore(); if(ty==='aphe') boomD(x,hx-30,Y,te*2,60); }
      else if(R==='cor'){ boomD(x,stop-24,Y,q*1.1,86); frags(x,stop-20,Y,cl(q*1.2),34,Math.PI,4.6,100,4); if(ty==='heat'){ const j=cl(q*2.4-.1), a=1-cl(te*2.2+q*.3); if(j>0&&a>0){ const x1=mix(stop-20,hx+7,out(j)); for(let i=0;i<5;i++){ x.strokeStyle=`rgba(255,200,110,${a*.6})`; x.lineWidth=2; x.beginPath(); x.moveTo(stop-20,Y); x.lineTo(x1,Y+(i-2)*9*j); x.stroke(); } } x.fillStyle=`rgba(20,18,16,${.6*j})`; x.beginPath(); x.ellipse(hx+1,Y,3.5,20,LEAN*.95,0,7); x.fill(); } }
      else if(ty==='ap'||ty==='apcbc'||ty==='aphe'){ const go=out(q)*1, ex=ty==='aphe'?cl(te*4):0; hole(x,ty==='ap'?10:11,q*2.4,cool*.8); if(ty==='apcbc'||ty==='aphe') frags(x,hx-6,Y,q,16,Math.PI,2.6,58,5,'#8d9a78');
        frags(x,hx-4,Y,q,10,Math.PI,2.2,46,2); const px=hx+L*.55+go*(ty==='aphe'?72:104); if(!ex||ex<.12){ x.save(); x.beginPath(); x.moveTo(0,0); x.rect(0,Y-11,W,22); x.clip(); x.translate(px,Y); if(ty==='ap') shell(x,'ap',L); else { x.scale(1,1); shell(x,'ap',L*.8); } x.restore(); }
        frags(x,bx(Y),Y,cl(q*1.6-.45),ty==='ap'?20:26,0,1.15,150,7); if(ty==='aphe'){ boomD(x,px-20,Y,te*2.2,92); frags(x,px-20,Y,cl(te*2),46,0,6.283,118,9); } }
      else if(ty==='apcr'||ty==='apds'){ hole(x,5,q*2.6,cool*.8); if(ty==='apcr') frags(x,hx-6,Y,q,24,Math.PI,2.5,64,5,'#cfd3d7'); else frags(x,hx-4,Y,q,8,Math.PI,2,44,5);
        frags(x,bx(Y),Y,cl(q*1.7-.4),9,0,.5,135,8); x.save(); x.beginPath(); x.rect(0,Y-6,W,12); x.clip(); x.translate(hx+30+out(q)*150,Y); x.beginPath(); part(x,{p:[[0,.12],[.7,.12],[.88,.07],[1,0]],c:C.tu},38,true); x.restore(); }
      else if(ty==='apfsds'){ hole(x,4.5,q*2,cool); const l=mix(L,46,cl(q*1.5)), px=hx+out(q)*150; x.fillStyle='#5b6d8a'; x.fillRect(px-l,Y-2.6,l-6,5.2); x.beginPath(); x.moveTo(px-6,Y-2.6); x.lineTo(px,Y); x.lineTo(px-6,Y+2.6); x.fill(); if(px-l<hx-6){ x.fillStyle=C.st; x.beginPath(); x.moveTo(px-l-2,Y-11); x.lineTo(px-l+8,Y-11); x.lineTo(px-l+18,Y); x.lineTo(px-l+8,Y+11); x.lineTo(px-l-2,Y+11); x.fill(); }
        frags(x,hx-3,Y,q,18,Math.PI,2.2,52,3); frags(x,bx(Y),Y,cl(q*1.6-.35),24,0,.62,178,8); }
      else if(ty==='heat'){ if(q<.1){ x.save(); x.translate(hx,Y); shell(x,ty,L,1); x.restore(); } boomD(x,hx-40,Y,q*1.15-.05,80); frags(x,hx-38,Y,cl(q*1.2-.05),30,Math.PI,4.4,95,4); hole(x,3.5,q*2.4-.1,cool);
        const j=cl(q*2.2-.12), a=1-cl(te*2.2); if(j>0&&a>0){ const x1=mix(hx-34,W-14,out(j)); const gg=x.createLinearGradient(hx-34,0,x1,0); gg.addColorStop(0,`rgba(255,150,50,${a*.5})`); gg.addColorStop(1,`rgba(255,246,205,${a})`); x.fillStyle=gg; x.beginPath(); x.moveTo(hx-34,Y-7); x.quadraticCurveTo(hx,Y-2.6,x1,Y-1.8); x.lineTo(x1+7,Y); x.lineTo(x1,Y+1.8); x.quadraticCurveTo(hx,Y+2.6,hx-34,Y+7); x.fill(); }
        frags(x,bx(Y),Y,cl(q*1.6-.4),14,0,.55,160,8); }
      else if(ty==='hesh'){ const sq=cl(q*3.2), b=q-.42; if(b<.03){ x.save(); x.translate(hx-1,Y); x.transform(1,0,LEAN*sq,1,0,0); const w=mix(L,13,sq), hh=mix(12,36,sq); x.fillStyle=C.ex; x.beginPath(); x.ellipse(-w*.45,0,w*.5,hh,0,0,7); x.fill(); x.strokeStyle='#5c636a'; x.lineWidth=2; x.stroke(); x.restore(); }
        boomD(x,hx-14,Y,b*1.9,86); if(b>0&&b<.36) for(let i=0;i<3;i++){ const w=(b/.36-i*.2); if(w<0||w>1) continue; x.strokeStyle=`rgba(255,240,190,${1-w*.5})`; x.lineWidth=2; const X0=mix(hx,bx(Y),w); x.beginPath(); x.moveTo(X0-LEAN*-30,Y+30); x.lineTo(X0+LEAN*-30,Y-30); x.stroke(); }
        const sp=!ok?0:cl((q-.55)*1.7+(te>0?cl(te*2)*.25:0)); if(sp>0){ x.fillStyle='#17191b'; x.beginPath(); x.ellipse(bx(Y),Y,7,28,LEAN*.95,0,7); x.fill(); frags(x,bx(Y)+4,Y,sp,38,0,1.9,150,8,'#ffd58a'); }
        if(b>0){ x.fillStyle=`rgba(20,18,16,.75)`; x.beginPath(); x.ellipse(hx+1,Y,4,30,LEAN*.95,0,7); x.fill(); } }
      else if(ty==='he'){ boomD(x,stop-24,Y,q*.8,125); frags(x,stop-22,Y,cl(q*1.1),64,Math.PI,4.2,190,4); const s=cl(ti+(te>0?te:0)); x.fillStyle=`rgba(60,55,50,${.45*(1-e)})`; for(let i=0;i<9;i++){ x.beginPath(); x.arc(stop-30-rn(i,3)*80*s,Y-20-rn(i,4)*70*s+20*rn(i,5),14+22*s*rn(i,6),0,7); x.fill(); } x.fillStyle='rgba(18,16,14,.8)'; x.beginPath(); x.ellipse(hx+2,Y,4,24,LEAN*.95,0,7); x.fill(); }
      else if(ty==='mg'){ for(let i=0;i<4;i++){ const k=cl(q*4-i*.7), yy=Y+(i%2?9:-5)+i*3-4; if(k<=0) continue; if(i<2){ x.fillStyle='#0c0d0f'; x.fillRect(fx(yy)-1,yy-2.5,PT*.5+3,5); frags(x,fx(yy)+PT*.5,yy,k,5,0,.5,90,i+20); } else frags(x,fx(yy),yy,k,8,-Math.PI*.72,.9,80,i+30); } } }
    if(inf&&ti>=0){ const q=cl(ti), k=cl(ti*.75+(te>0?te*.6:0)); boomD(x,196,Y,q*1.3,34); x.save(); x.translate(225-q*10,Y); x.globalAlpha=.9; const y2=Math.min(GY-Y-10,k*k*90); x.translate(-20,y2); x.rotate(k*.5); part(x,{p:[[0,.16],[.6,.16]],c:C.st},L,true); x.restore();
      for(let i=0;i<70;i++){ const a=.1+(rn(i,2)-.35)*.62, r=(60+rn(i,3)*250)*k*1.25, xx=222+Math.cos(a)*r, yy=Math.min(GY+2,Y+Math.sin(a)*r+k*k*42); x.fillStyle='#24272a'; x.beginPath(); x.arc(xx,yy,1.9,0,7); x.fill(); } }
    // cartel
    x.restore(); const S=ok||ti<0?TX[ti<0?'fly':te<0?'hit':'end'][ty]:te>=0&&R!=='reb'?TXR.ok:R==='cor'?(ty==='hesh'?TXR.corh:es==='era'?TXR.core:TXR.corf):R==='no'&&ty==='hesh'?TXR.hesh:TXR[R], tx=t<.45?T2('¡Fuego!','Fire!'):T2(...S); x.font='700 14px TWIco,system-ui,sans-serif'; const tw=x.measureText(tx).width; x.fillStyle='rgba(14,16,18,.86)'; x.fillRect((W-tw)/2-10,H-29,tw+20,23); x.fillStyle='#ffe2a0'; x.fillText(tx,(W-tw)/2,H-13);
    if(!inf&&t>.45){ const fin=ti>=.25&&ty!=='he'&&ty!=='mg', q=(fin?(ok?' ':' '):'')+T2(...E.n); x.font='700 13px TWIco,system-ui,sans-serif'; const w2=x.measureText(q).width; x.fillStyle='rgba(14,16,18,.86)'; x.fillRect(8,8,w2+18,22); x.fillStyle=fin?(ok?'#9fd58a':'#f09a86'):'#f0ead8'; x.fillText(q,17,24); }
    x.fillStyle='rgba(255,255,255,.18)'; x.fillRect(0,H-3,W,3); x.fillStyle='#e8c45a'; x.fillRect(0,H-3,W*t/TOT,3); }
  window.munCuadro=(cv,ty,t,es)=>{ const {x,w,h,d}=fit(cv), k=Math.min(w/W,h/H); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,cv.width,cv.height); x.setTransform(d*k,0,0,d*k,(w-W*k)/2*d,(h-H*k)/2*d); x.save(); x.beginPath(); x.rect(0,0,W,H); x.clip(); scene(x,ty,Math.max(0,Math.min(TOT-.01,t)),es); x.restore(); };
  // recorre los estilos de blindaje, uno por vuelta; `fijo` deja uno solo
  window.munEstilos=(A,era)=>{ ammoTy(A); return estilos(A.t,era).map(k=>({k,n:EST[k].n})); };
  window.munAnim=(cv,A,era,fijo,cb)=>{ ammoTy(A); const id=cv._an=(cv._an||0)+1, L=fijo?[fijo]:estilos(A.t,era); let t0=null, ult=null; const loop=n=>{ if(!cv.isConnected||cv._an!==id) return; if(t0==null) t0=n; const q=(n-t0)/1000, es=L[Math.floor(q/TOT)%L.length]; if(es!==ult){ ult=es; if(cb) cb(es); } munCuadro(cv,A.t,q%TOT,es); requestAnimationFrame(loop); }; requestAnimationFrame(loop); };
  window.munCuadro.TOT=TOT;
  // el mismo proyectil en 3D, parado con la punta para arriba: largo L metros, base en y=0 (para el garaje)
  window.mun3D=(A,cal,PN)=>{ // PN: pintura de guerra {b cuerpo, n punta, k franja} (iconos.js)
     const ty=(ammoTy(A),A.t), S=SH[ty], R=Math.max(...S.flatMap(P=>P.p.map(q=>q[1]))), L=cal/(2*R), g=new THREE.Group();
    for(const P of S){ if(P.ring||P.one===1) continue; const m=new THREE.MeshStandardMaterial({color:PN?(P.c===C.cu&&P.n===N.band?0xc98a4c:P.n===N.bal||P.n===N.probe||P.n===N.fz?PN.n:P.c===C.al&&ty!=='apcr'?0xb4bac1:P.c===C.tu&&ty!=='mg'?0x4b525a:PN.b):P.c,metalness:PN?.25:.45,roughness:.45,side:THREE.DoubleSide});
      if(P.one===-1&&!P.nf){ const sh=new THREE.Shape(); P.p.forEach(([a,r],i)=>sh[i?'lineTo':'moveTo'](r*L,a*L)); for(let i=0;i<6;i++){ const f=new THREE.Mesh(new THREE.ShapeGeometry(sh),m); f.rotation.y=i*Math.PI/3; g.add(f); } continue; }
      const pts=P.p.map(([a,r])=>new THREE.Vector2(Math.max(.0001,r*L),a*L)); if(!P.nf) pts.unshift(new THREE.Vector2(.0001,P.p[0][0]*L)); else pts.push(pts[0].clone()); const e=new THREE.Mesh(new THREE.LatheGeometry(pts,28),m); e.castShadow=true; g.add(e); }
    if(PN&&PN.k){ const r=S.find(P=>P.n===N.body||P.n===N.wall||P.n===N.thin)||S[0], at=ty==='hesh'?.62:.46, h=.035; let i=r.p.findIndex(q=>q[0]>=at); i=Math.max(1,i); const [a0,r0]=r.p[i-1],[a1,r1]=r.p[i], f=a=>r0+(r1-r0)*Math.min(1,(a-a0)/((a1-a0)||1));
      const b=new THREE.Mesh(new THREE.CylinderGeometry(f(at+h)*L*1.012,f(at)*L*1.012,h*L,28,1,true),new THREE.MeshStandardMaterial({color:PN.k,roughness:.6,side:THREE.DoubleSide})); b.position.y=(at+h/2)*L; g.add(b); }
    return {g,L}; };
})();
