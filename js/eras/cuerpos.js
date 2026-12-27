/* ---------- Cuerpos (27/12/2026, pedido de Sebastián: "podríamos mejorar la infantería y los civiles"; todo por código) ----------
   Va ANTES de personas.js, que arma a cada persona con estas formas. Mismas articulaciones de siempre más rodilla y tobillo:
   - `grid`/`loft`: superficies suaves por secciones, con sombreado por vértice (`vc`) y un índice liviano (`userData.lo`) para verlas de lejos;
   - cabeza con cráneo, mandíbula, pómulos, nariz, órbitas y labios; párpados, orejas y pelo que sigue la forma de la cabeza;
   - torso, brazos, piernas, botas y manos con dedos; ropa con pliegues;
   - lo que va sobre el torso (correas, bolsillos, corbatas) se apoya en su superficie (`cinta`);
   - `bake`: junta las piezas de cada parte SIN perder el índice (menos vértices que bakePart) y con tinte por punto (camuflaje);
   - cascos por país y armas con su silueta (`ARMA2`, la usa armas.js).
   huesos.js reparte los vértices cerca de cada articulación entre los dos huesos (`userData.j`), así codos, rodillas y hombros se doblan sin cortarse. */
(()=>{
  const T2=Math.PI*2, V2=(a,b)=>new THREE.Vector2(a,b), cl=(v,a,b)=>v<a?a:v>b?b:v, sm=(a,b,v)=>{ const t=cl((v-a)/(b-a),0,1); return t*t*(3-2*t); }, G1=(d,s)=>Math.exp(-(d*d)/(2*s*s));
  // tabla [y,a,b,c..] interpolada
  const tab=(T,y)=>{ if(y<=T[0][0]) return T[0]; for(let i=1;i<T.length;i++) if(y<=T[i][0]){ const A=T[i-1],B=T[i],u=(y-A[0])/(B[0]-A[0]); return A.map((v,k)=>v+(B[k]-v)*u); } return T[T.length-1]; };
  const asc=T=>T.slice().sort((p,q)=>p[0]-q[0]);
  // superficie de m filas (de abajo hacia arriba) por n columnas (de adelante hacia la izquierda), cerrada en la vuelta
  function grid(m,n,f,o={}){ const P=[], C=[], wrap=o.wrap!==false, cap=o.cap??3; for(let i=0;i<m;i++) for(let j=0;j<n;j++){ const p=f(i,j); P.push(p[0],p[1],p[2]); const c=p[3]||1; C.push(...(Array.isArray(c)?c:[c,c,c])); }
    const mid=i=>{ let x=0,y=0,z=0,r=0,g=0,b=0; for(let j=0;j<n;j++){ const k=(i*n+j)*3; x+=P[k];y+=P[k+1];z+=P[k+2];r+=C[k];g+=C[k+1];b+=C[k+2]; } P.push(x/n,y/n+(o.dome||0)*(i?1:-1),z/n); C.push(r/n,g/n,b/n); return P.length/3-1; };
    const c0=cap&1?mid(0):-1, c1=cap&2?mid(m-1):-1;
    const idx=(rows,st)=>{ const I=[], J=[]; for(let j=0;j<n;j+=st) J.push(j); if(!wrap&&J[J.length-1]!==n-1) J.push(n-1); const L=J.length, q=wrap?L:L-1;
      for(let a=0;a<rows.length-1;a++) for(let j=0;j<q;j++){ const A=rows[a]*n+J[j], B=rows[a]*n+J[(j+1)%L], D=rows[a+1]*n+J[j], E=rows[a+1]*n+J[(j+1)%L]; I.push(A,B,E,A,E,D); }
      if(c0>=0) for(let j=0;j<q;j++) I.push(c0,J[(j+1)%L],J[j]); if(c1>=0) for(let j=0;j<q;j++) I.push(c1,(m-1)*n+J[j],(m-1)*n+J[(j+1)%L]); return I; };
    const all=[...Array(m).keys()], st=o.lo||2, lo=o.loRows||all.filter(i=>i%2===0||i===m-1), g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setIndex(idx(all,1)); g.computeVertexNormals(); g.userData.lo=idx(lo,st); g.userData.vc=1; return g; }
  // secciones [y, medio ancho, adelante, atrás, corrimiento z] con forma de superelipse
  function loft(S,n=16,o={}){ S=asc(S); const p=2/(o.p||2), R=o.rows?Array.from({length:o.rows},(_,i)=>tab(S,S[0][0]+(S[S.length-1][0]-S[0][0])*i/(o.rows-1))):S;
    return grid(R.length,n,(i,j)=>{ const [y,rx,zf,zb=zf,cz=0]=R[i], a=j/n*T2, s=Math.sin(a), c=Math.cos(a), k=o.d?1+o.d(a,y):1;
      const x=Math.sign(s)*Math.pow(Math.abs(s),p)*rx*k, z=cz+Math.sign(c)*Math.pow(Math.abs(c),p)*(c>0?zf:zb)*k; return [x,y,z,o.vc?o.vc(a,y,x,z):cl(1+(k-1)*3,.78,1.08)]; },o); }
  const alongZ=g=>{ g.rotateX(Math.PI/2); return g; };   // el eje y pasa a z; "adelante" pasa a abajo
  const mv=(g,x,y,z)=>{ g.translate(x,y,z); return g; };
  function merge(L){ let nv=0; const P=[],N=[],C=[],I=[],lo=[]; for(const g of L){ const a=g.attributes; P.push(...a.position.array); N.push(...a.normal.array); if(a.color) C.push(...a.color.array); else for(let i=0;i<a.position.count*3;i++) C.push(1);
      const ix=g.index?g.index.array:[...Array(a.position.count).keys()]; for(const i of ix) I.push(i+nv); for(const i of g.userData.lo||ix) lo.push(i+nv); nv+=a.position.count; }
    const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); G.setIndex(I); G.userData.lo=lo; G.userData.vc=1; return G; }
  // caja de lona o cuero con los cantos matados (pocos vértices)
  function bolsa(w,h,d,b=.01){ const q=[[w/2-b,d/2],[w/2,d/2-b],[w/2,-d/2+b],[w/2-b,-d/2],[-w/2+b,-d/2],[-w/2,-d/2+b],[-w/2,d/2-b],[-w/2+b,d/2]]; return grid(4,8,(i,j)=>{ const e=i%3===0, k=e?b*.8:0, [x,z]=q[j]; return [x-Math.sign(x)*k,[-h/2,-h/2+b,h/2-b,h/2][i],z-Math.sign(z)*k,e?.86:1]; },{cap:3,loRows:[0,3]}); }
  const tint=(g,...c)=>{ const n=g.attributes.position.count, A=new Float32Array(n*3); for(let i=0;i<n;i++){ A[i*3]=c[0]; A[i*3+1]=c[1]??c[0]; A[i*3+2]=c[2]??c[0]; } g.setAttribute('color',new THREE.BufferAttribute(A,3)); g.userData.vc=1; return g; };

  // ================= cabeza =================
  const HD=asc([[.118,.010,.012,.014],[.112,.030,.038,.042],[.101,.046,.057,.062],[.086,.059,.073,.080],[.068,.0685,.083,.092],[.04,.0755,.090,.101],[.02,.077,.0885,.102],[0,.0765,.086,.099],[-.02,.074,.0855,.092],[-.045,.069,.087,.076],[-.065,.061,.0865,.058],[-.082,.050,.085,.036],[-.096,.037,.080,.012],[-.108,.022,.068,-.012],[-.114,.010,.052,-.03]]);
  const HY=[-.114,-.107,-.099,-.09,-.08,-.071,-.064,-.0595,-.055,-.0505,-.045,-.038,-.031,-.025,-.018,-.01,-.002,.006,.014,.022,.029,.036,.046,.06,.075,.089,.101,.111,.118], HN=30;
  const hAng=j=>{ const s=j/HN*2-1; return Math.PI*(.42*s+.58*s*s*s); };
  function hPt(a,y,out=0){ const [,W,F,Bk]=tab(HD,y), s=Math.sin(a), c=Math.cos(a), p=2/2.25; return [Math.sign(s)*Math.pow(Math.abs(s),p)*(W+out),y,Math.sign(c)*Math.pow(Math.abs(c),p)*((c>0?F:Bk)+out)]; }
  function headGeo(f){ // f: 0 hombre, 1 mujer
    return grid(HY.length,HN,(i,j)=>{ const y=HY[i], a=hAng(j), P=hPt(a,y); let [x,,z]=P, c=[1,1,1]; const ax=Math.abs(x);
      if(Math.cos(a)>0){ const tip=G1(x,.0085)*(y<-.026?G1(y+.026,.0055):y>.02?0:sm(.022,-.024,y)*.86+.14*0);
        z+=tip*.0235+G1(x,.0165)*G1(y+.0265,.006)*.0065;                                               // nariz y aletas
        z+=G1(y-.031,.007)*G1(ax-.026,.02)*(f?.002:.0045);                                               // arco de la ceja
        z-=G1(ax-.031,.0135)*G1(y-.013,.0095)*.0075;                                                      // órbita
        z+=G1(ax-.046,.014)*G1(y+.014,.013)*.004;                                                         // pómulo
        z-=G1(ax-.047,.012)*G1(y+.048,.014)*(f?.002:.004);                                                // mejilla
        const lip=G1(x,.017); z+=lip*(G1(y+.0515,.0042)*.0055+G1(y+.0605,.0045)*.0062-G1(y+.056,.0018)*.003); z-=G1(x,.02)*G1(y+.073,.005)*.004;
        z+=G1(x,.016)*G1(y+.092,.01)*(f?.002:.005);                                                       // mentón
        const L=Math.pow(ax/.0235,2)+Math.pow((y+.0558)/.0085,2); if(L<1) { const q=sm(1,.55,L); c=f?[1-.14*q,1-.36*q,1-.36*q]:[1-.12*q,1-.24*q,1-.25*q]; }
        else { const eo=G1(ax-.031,.012)*G1(y-.016,.008); c=[1-eo*.05,1-eo*.1,1-eo*.1]; const ck=G1(ax-.045,.016)*G1(y+.022,.016); c[1]-=ck*.07; c[2]-=ck*.09; if(G1(y+.036,.003)*G1(x,.012)>.5) c=[.78,.7,.68];
          if(!f){ const b=sm(-.028,-.045,y)*.13; c=c.map((v,k)=>v*(1-b*(k===2?.7:1))); } } }
      else if(y<-.05){ c=[.82,.8,.8]; }
      if(y<-.095) c=c.map(v=>v*.82); return [x,y,z,c]; },{lo:2,dome:.002}); }
  // pelo: cáscara sobre el cráneo hasta la línea del pelo (por ángulo), con mechones
  function hairGeo(line,out,o={}){ const m=o.m||9, n=26; return grid(m,n,(i,j)=>{ const a=j/n*T2-Math.PI, l=line(Math.abs(a)), u=i/(m-1), y=l+(.119-l)*Math.pow(u,.8), t=Math.sin(j*2.4)*.0022+Math.sin(j*5.1+i*1.3)*.0016, k=out(Math.abs(a),y)+t*(1-u*.6);
      let P=y>-.11?hPt(a,y,k):[Math.sin(a)*(.075+k),y,Math.cos(a)*(.075+k)]; if(y<-.03&&o.long){ const q=hPt(a,-.03,k); P=[q[0]*(1+(-.03-y)*.7),y,Math.min(q[2],.02)*(1+(-.03-y)*.3)]; }
      return [P[0],y+(u===1?.004:0),P[2],cl(1+t*70,.72,1.25)*(i===0?.8:1)]; },{cap:2,lo:2}); }
  const lineS=a=>a<.62?.066-a*.004:a<1.15?.062-(a-.62)*.045:a<1.62?.036-(a-1.15)*.11:a<1.95?-.016-(a-1.62)*.05:-.034-(a-1.95)*.025;
  const lineL=a=>a<.55?.062:a<1.25?.06-(a-.55)*.25:-.115-Math.min(.05,(a-1.25)*.05);
  // párpado, globo e iris; oreja; ceja
  const eyeW=new THREE.SphereGeometry(.0125,10,7); const iris=new THREE.SphereGeometry(.0058,8,5); iris.scale(1,1.05,.5);
  const lid=new THREE.SphereGeometry(.0138,10,4,0,T2,0,1.25); lid.scale(1.12,1,1);
  const ear=grid(6,10,(i,j)=>{ const u=i/5*Math.PI, a=j/10*T2, r=Math.sin(u); return [Math.cos(a)*r*.0085*(Math.cos(a)>0?1.2:.6),Math.cos(Math.PI-u)*.031,Math.sin(a)*r*(.0185-(i<3?.004:0)),Math.cos(a)>.6&&i>1&&i<5?.74:1]; },{cap:3});
  const brow=grid(5,6,(i,j)=>{ const u=i/4, a=j/6*T2; return [(u-.5)*.034,Math.cos(a)*.0036*(1.15-u*.5)+Math.sin(u*2.4)*.004,Math.sin(a)*.004-u*u*.009]; },{cap:3});
  function cara(add,head,skin,hair,o){ for(const s of [-1,1]){ add(head,eyeW,0xe9e4da,s*.031,.0135,.0672,0,0,0); add(head,iris,o.iris,s*.0305,.0135,.0782); add(head,lid,skin,s*.031,.0138,.0668,.5,0,0); add(head,ear,skin,s*.0765,.0,-.008,0,s>0?-.35:.35+Math.PI,0,[1,1,1]);
      const b=add(head,brow,hair,s*.032,.0308,.0862); if(s<0) b.scale.x=-1; } }

  // ================= torso =================
  const TM=asc([[-.31,.150,.098,.100],[-.27,.150,.099,.098],[-.2,.149,.101,.092],[-.1,.153,.105,.09],[0,.162,.112,.098],[.08,.172,.119,.106],[.15,.178,.117,.111],[.2,.187,.108,.11],[.235,.186,.094,.104],[.262,.172,.081,.095],[.283,.115,.069,.081],[.305,.064,.058,.066],[.32,.055,.053,.058]]);
  const TF=asc([[-.31,.152,.098,.106],[-.27,.146,.096,.1],[-.2,.130,.09,.086],[-.13,.124,.088,.08],[-.04,.133,.095,.086],[.05,.146,.112,.092],[.1,.151,.121,.095],[.15,.152,.112,.097],[.2,.158,.094,.096],[.235,.158,.081,.09],[.262,.146,.07,.081],[.283,.092,.058,.067],[.305,.052,.047,.053],[.32,.046,.043,.048]]);
  const surf=(S,x,y,front=1,o=0)=>{ const [,rx,zf,zb]=tab(S,y), u=cl(Math.abs(x)/(rx+o),0,.97), p=2.35; return (front>0?1:-1)*((front>0?zf:zb)+o)*Math.pow(1-Math.pow(u,p),1/p); };
  const arr=(a,y)=>{ const w=sm(-.25,-.17,y); return w*( Math.sin(a*3+y*31)*.006+Math.sin(a*5-y*47+1)*.005+Math.sin(y*70+Math.sin(a*2)*3)*.008*G1(y+.15,.06)); };   // arrugas de la tela
  const torsoG=(S,f)=>loft(S,22,{p:2.35,cap:3,d:(a,y)=>arr(a,y)+(f?G1(Math.abs(Math.sin(a))*.15-.062,.03)*G1(y-.09,.05)*(Math.cos(a)>0?.17:0):0),vc:(a,y,x)=>{ const s=Math.abs(Math.sin(a)); return cl(1+arr(a,y)*9-(s>.8&&y>-.05&&y<.18?.2:0)-(y>.275?.12:0),.72,1.08); }});
  const neckG=loft([[-.09,.056,.05,.058,-.004],[-.04,.052,.048,.056,-.004],[.0,.05,.05,.054,.0],[.05,.05,.056,.05,.004]],14,{cap:0,vc:(a,y)=>y>.01?.72:.9});
  const hipsG=loft([[.092,.146,.092,.094],[.088,.155,.105,.107],[.05,.159,.108,.113],[0,.165,.11,.118],[-.045,.163,.108,.116],[-.08,.14,.092,.1],[-.105,.09,.07,.075]],20,{p:2.3,cap:3});
  // ================= brazos y piernas (del hombro o la cadera para abajo) =================
  const pl=(y0,k,s)=>(a,y)=>(1-Math.max(G1(y+.29,.018),G1(y+.43,.018)))*(Math.sin((y-y0)*95+Math.sin(a+.6)*2.2)*.032*G1(y-y0,s)+Math.sin(a*3+y*40)*.008)*k;
  const uarm=k=>loft([[.019,.012*k,.016*k,.017*k],[.013,.028*k,.033*k,.034*k],[-.003,.041*k,.048*k,.049*k],[-.026,.0505*k,.058*k,.059*k],[-.06,.0555*k,.061*k,.061*k],[-.13,.054*k,.058*k,.056*k],[-.19,.049*k,.054*k,.051*k],[-.24,.047*k,.05*k,.05*k],[-.27,.0465*k,.049*k,.05*k],[-.29,.0465*k,.048*k,.05*k]],12,{cap:2,d:pl(-.25,1,.05)});
  const farm=k=>loft([[-.29,.0465*k,.048*k,.05*k],[-.31,.0465*k,.049*k,.049*k],[-.35,.047*k,.049*k,.046*k],[-.41,.043*k,.045*k,.041*k],[-.47,.038*k,.04*k,.037*k],[-.52,.035*k,.038*k,.036*k],[-.545,.036*k,.04*k,.038*k],[-.55,.028*k,.032*k,.031*k]],12,{cap:1,d:pl(-.33,.9,.05)});
  const thigh=k=>loft([[.035,.07*k,.07*k,.08*k],[.0,.084*k,.09*k,.098*k],[-.06,.087*k,.093*k,.098*k],[-.14,.083*k,.09*k,.09*k],[-.22,.077*k,.084*k,.081*k],[-.3,.070*k,.076*k,.072*k],[-.36,.066*k,.071*k,.067*k],[-.4,.065*k,.071*k,.065*k],[-.43,.064*k,.071*k,.064*k]],14,{cap:2,d:pl(-.38,.9,.05)});
  const shin=k=>loft([[-.43,.064*k,.071*k,.064*k],[-.46,.063*k,.067*k,.065*k],[-.51,.062*k,.061*k,.072*k],[-.57,.060*k,.057*k,.075*k],[-.63,.055*k,.054*k,.068*k],[-.69,.05*k,.052*k,.059*k],[-.75,.047*k,.052*k,.055*k],[-.8,.049*k,.058*k,.056*k],[-.825,.05*k,.062*k,.056*k]],14,{cap:1,d:pl(-.77,1.1,.04)});
  // punta del codo o la rodilla: media bola que tapa el doblez
  const punta=(g,R,y)=>merge([g,grid(4,10,(i,j)=>{ const u=[1.35,.95,.5,0][i], a=j/10*T2; return [Math.sin(a)*Math.cos(u)*R,y-Math.sin(u)*R,Math.cos(a)*Math.cos(u)*R]; },{cap:1,lo:2})]);
  // botas y zapatos: suela con taco, puntera y caña; el origen queda como antes (y 0 = tobillo − 4 cm, suela en −.04)
  const foot=(w,L,hi,k)=>{ const up=alongZ(loft([[-.082,.026*w,.02,.05],[-.072,.036*w,.03,.075],[-.045,.041*w,.032,.095],[-.01,.041*w,.032,.088],[.03,.042*w,.032,.066],[.07,.046*w,.032,.045],[.105*L,.047*w,.032,.034],[.135*L,.041*w,.032,.027],[.155*L,.027*w,.03,.015],[.163*L,.012*w,.026,.002]],14,{p:2.5,cap:3,vc:(a,y)=>y>.02&&y<.06?.86:1}));
      const so=[]; for(const [z0,z1,h] of [[-.085,-.022,.03],[-.024,.168*L,.017]]) so.push(tint(alongZ(loft([[z0,.034*w,h/2],[z0+.012,.043*w,h/2],[(z0+z1)/2,.045*w,h/2],[z1-.02,z1>.1?.036*w:.044*w,h/2],[z1,z1>.1?.02*w:.042*w,h/2]],12,{p:3,cap:3})),.55));
      so[0].translate(0,-.028,0); so[1].translate(0,-.033,0); const L2=[up,...so]; if(hi) L2.push(loft([[.03,.045*w,.055,.05,-.018],[.07,.046*w,.05,.052,-.02],[hi,.047*w,.052,.054,-.02]],14,{cap:2,d:(a,y)=>Math.sin(y*150+a)*.02}));
      if(k) for(let i=0;i<4;i++) L2.push(tint(mv(new THREE.BoxGeometry(.04*w,.006,.006),0,.062-i*.012,.032+i*.013),.5)); return merge(L2); };
  const jboot=loft([[-.455,.069,.072,.074],[-.46,.066,.068,.078],[-.52,.066,.064,.079],[-.6,.061,.06,.075],[-.68,.054,.057,.064],[-.74,.052,.058,.06],[-.79,.053,.063,.06],[-.825,.053,.066,.06]],14,{cap:2,d:(a,y)=>Math.sin(y*110+Math.sin(a)*2)*.03*G1(y+.75,.04)});
  const gaiter=loft([[-.49,.063,.064,.075],[-.495,.066,.066,.079],[-.57,.063,.061,.078],[-.65,.057,.057,.067],[-.73,.052,.057,.06],[-.8,.055,.066,.061],[-.825,.057,.074,.062]],14,{cap:2,d:(a,y)=>Math.abs((((y*40)%1)+1)%1-.5)*.045});
  // mano: palma, cuatro dedos a medio cerrar y pulgar. s=1 derecha (x+): la palma mira hacia el cuerpo
  function hand(s){ const L=[loft([[.02,.017,.021],[-.01,.0165,.027],[-.045,.0155,.036],[-.075,.0135,.036],[-.085,.009,.033]],10,{cap:3,p:2.5})];
    for(let i=0;i<4;i++){ const z=.027-i*.018, len=[.9,1,.96,.78][i]; const g=grid(5,6,(k,j)=>{ const u=1-k/4, a=j/6*T2, b=u*1.5, r=.0085*(1-u*.25), x=-s*(1-Math.cos(b))*.042*len, y=-.08-Math.sin(b)*.05*len; return [x+Math.cos(a)*r*Math.cos(b)*1-0,y-s*0+Math.cos(a)*r*Math.sin(b)*s*-1*0,z+Math.sin(a)*r]; },{cap:3,lo:3}); L.push(g); }
    L.push(grid(4,6,(k,j)=>{ const u=1-k/3, a=j/6*T2, r=.0105*(1-u*.3); return [-s*(.004+u*.03)+Math.cos(a)*r,-.018-u*.05,.026+u*.016+Math.sin(a)*r]; },{cap:3,lo:3})); const g=merge(L); g.scale(.92,.9,.88); return g; }

  // ================= ropa =================
  const falda=(...a)=>{ const g=falda0(...a); g.userData.falda=1; return g; };
  const falda0=(r,h,f,o={})=>loft([[.004,r*.93,r*.63],[0,r,r*.71],[-h*.25,r*(1+(f-1)*.35),r*.7*(1+(f-1)*.35)],[-h*.6,r*(1+(f-1)*.7),r*.7*(1+(f-1)*.75)],[-h,r*f,r*.7*f],[-h-.004,r*f*.97,r*.68*f]],o.n||24,{p:2.2,cap:0,d:(a,y)=>Math.sin(a*(o.k||6)+.5)*(o.w||.022)*cl(-y/h,0,1)+Math.sin(a*11)*.006*cl(-y/h,0,1),vc:(a,y)=>cl(1+Math.sin(a*(o.k||6)+.5)*.13*cl(-y/h,0,1),.75,1.1)});
  // delantal: la parte de adelante de la pollera, un poco más afuera
  const delantal=(...a)=>{ const g=delantal0(...a); g.userData.falda=1; return g; };
  const delantal0=(r,h,f,w=.8)=>grid(8,11,(i,j)=>{ const u=i/7, y=-h*(1-u), a=(j/10-.5)*2*w*(1-.12*u), k=1+(f-1)*(1-u); return [Math.sin(a)*r*k*1.03,y,Math.cos(a)*r*.7*k*1.06+.014+Math.sin(a*9)*.004*(1-u),1+Math.sin(a*9)*.05]; },{cap:0,wrap:false});
  const cinto=(r,z,h)=>merge([loft([[-h/2,r-.003,z-.003],[-h/2+.004,r,z],[h/2-.004,r,z],[h/2,r-.003,z-.003]],22,{p:2.35,cap:0}),tint(mv(new THREE.BoxGeometry(.045,h*.95,.012),0,0,z+.002),2.2,2.1,1.9)]);
  const cuello=loft([[-.03,.09,.075,.09],[-.012,.077,.069,.08],[.012,.066,.064,.07],[.026,.066,.067,.068],[.029,.061,.061,.063],[.012,.058,.056,.06]],18,{cap:0,vc:(a,y)=>Math.abs(a)<.16||a>T2-.16?.6:1});
  const chaleco=merge([loft([[-.2,.168,.123,.115],[-.195,.177,.134,.126],[-.1,.180,.139,.128],[0,.184,.145,.132],[.1,.181,.148,.138],[.155,.158,.139,.136],[.165,.146,.126,.126]],24,{p:2.7,cap:0,vc:(a,y)=>Math.abs((y+.02)*28%1)<.18?.8:1}),...[-1,1].map(s=>grid(8,8,(i,j)=>{ const u=i/7*Math.PI, a=j/8*T2; return [s*(.085-Math.sin(u)*.012)+Math.cos(a)*.026,.14+Math.sin(u)*.115,Math.cos(u)*.125+Math.sin(a)*.012*Math.abs(Math.sin(u)+.3)]; },{cap:0}))]);
  // cinta apoyada en la superficie del torso: correas, bolsillos, solapas, corbatas
  const cC=new Map();
  function cinta(S,k,w,h,d,x,y,side,rz,off){ const key=[k,w,h,d,x,y,side,rz,off].map(v=>typeof v==='number'?v.toFixed(3):v).join(); let g=cC.get(key); if(g) return g; const m=h>.2?9:h>.12?5:3, s=Math.sin(rz), c=Math.cos(rz);
    g=grid(m,6,(i,j)=>{ const v=(i/(m-1)-.5)*h, q=[[-.5,0],[-.5,1],[-.36,1.12],[.36,1.12],[.5,1],[.5,0]][j], u=q[0]*w*side*(i===0||i===m-1?.97:1), X=x+u*c-v*s, Yy=y+u*s+v*c, yy=cl(Yy,-.3,.262); let z=surf(S,X,yy,side,off+(q[1]?d*q[1]:-.006)); if(Yy<-.3) z+=side*(-.3-Yy)*.12; if(Yy>.262) z*=1-(Yy-.262)*3; return [X,Yy,z,j===0||j===5?.7:i===0?.85:1]; },{cap:0,lo:2}); 
    if(side<0){ /* la vuelta queda igual porque u también se invirtió */ } cC.set(key,g); return g; }

  // ================= cascos =================
  // rim(a): altura del borde según el ángulo (0 adelante); ala(a): cuánto se abre
  function casco(o){ const n=24, rows=[[0,1],[.3,.965],[.55,.86],[.75,.68],[.9,.44],[.975,.22]], f=o.f||.112, b=o.b||.122, w=o.w||.099;
    const L=[]; const m=rows.length+4; L.push(grid(m,n,(i,j)=>{ const a=j/n*T2, s=Math.sin(a), c=Math.cos(a), A=Math.min(a,T2-a), ry=o.rim(A), fl=o.ala(A), k=c>0?f:b; let r,y,t=1;
        if(i===0){ r=1-.05+fl*.6/k; y=ry+.02; t=.45; } else if(i===1){ r=1+fl*.92/k; y=ry; t=.6; } else if(i===2){ r=1+fl/k; y=ry+.003; } else if(i===3){ r=1+fl*(o.q??.3)/k; y=ry+(o.sube??.022); } else { const [h,q]=rows[i-4]; const y0=ry+(o.sube??.022)+.012; r=q; y=y0+(o.top-y0)*h; }
        return [s*w*r,y,c*k*r+(o.cz||-.006),t]; },{cap:2,dome:.004,loRows:[1,2,3,4,6,7,9]}));
    if(o.cresta) L.push(grid(7,6,(i,j)=>{ const u=i/6*2.5-1.25, a=j/6*T2; return [Math.cos(a)*.012,o.top-.02+Math.cos(u)*.032*1-.012+Math.sin(a)*.012,-Math.sin(u)*.11-.006]; },{cap:3}));
    if(o.remache) for(const s of [-1,1]) L.push(mv(new THREE.SphereGeometry(.0055,6,4),s*w*.985,.07,.01));
    // barbijo: de las sienes al mentón
    L.push(tint(grid(12,4,(i,j)=>{ const u=i/11*Math.PI, x=Math.cos(u), d=Math.sin(u), q=[[0,-.007],[.003,-.007],[.003,.007],[0,.007]][j]; const y=.025-d*.137; const wx=.081-.012*d; return [x*(wx+q[0]),y-q[0],.012+d*.043+q[1]]; },{cap:0,lo:1}),.3,.27,.22)); return merge(L); }
  const HELM={
    stahl:()=>casco({top:.146,rim:a=>a<.7?.046-a*.02:a<1.5?.032-sm(.7,1.4,a)*.072:-.04-sm(1.5,3,a)*.012,ala:a=>.018+sm(1.1,2.4,a)*.012+(a<.6?.012:0),sube:.03,q:.12,remache:1}),
    ssh40:()=>casco({top:.15,rim:a=>.036-sm(.5,1.8,a)*.05,ala:a=>.011,sube:.014,q:.3}),
    m1:()=>casco({top:.15,rim:a=>.04-sm(.5,1.7,a)*.05-sm(2,3,a)*.008,ala:a=>.007+(a<.7?.01*(1-a/.7):0),sube:.013,q:.2}),
    jpn:()=>casco({top:.152,rim:a=>.034-sm(.5,1.7,a)*.03,ala:a=>.014,sube:.012,q:.35}),
    adrian:()=>casco({top:.142,rim:a=>.036-sm(.7,1.6,a)*.012,ala:a=>.018+G1(a,.7)*.02+G1(a-Math.PI,.7)*.022,sube:.008,q:.1,cresta:1}),
    brodie:()=>casco({top:.128,rim:a=>.048,ala:a=>.062,sube:.016,q:.12}),
    mod:()=>casco({top:.152,w:.104,f:.116,b:.126,rim:a=>a<.75?.048:a<1.3?.048-sm(.75,1.25,a)*.085:-.037,ala:a=>.006+sm(1,2.6,a)*.006,sube:.02,q:.3})};
  const hC={}; const helm=k=>hC[k]||(hC[k]=(HELM[k]||HELM.m1)());

  // ================= unir las piezas de cada parte (con índice, colores y tinte) =================
  const _m=new THREE.Matrix4(), _i=new THREE.Matrix4(), _n=new THREE.Matrix3(), _v=new THREE.Vector3(), _c=new THREE.Color(), mat=new THREE.MeshLambertMaterial({vertexColors:true});
  function bake(part,tn){ const L=[]; part.updateMatrixWorld(true); _i.copy(part.matrixWorld).invert(); part.traverse(o=>{ if(o.isMesh) L.push(o); }); let nv=0, ni=0, nl=0;
    for(const o of L){ const g=o.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); o._n=g.index?g.index.count:g.attributes.position.count; o._lo=g.userData.lo||(g.boundingSphere.radius*o.scale.x<.045?[]:null); nv+=g.attributes.position.count; ni+=o._n; nl+=o._lo?o._lo.length:o._n; }
    const P=new Float32Array(nv*3), N=new Float32Array(nv*3), C=new Float32Array(nv*3), I=new Uint16Array(ni), lo=new Uint16Array(nl); let vo=0, io=0, lq=0; const FA=[];
    for(const o of L){ const g=o.geometry, p=g.attributes.position, q=g.attributes.normal, cc=g.userData.vc?g.attributes.color:null; _m.multiplyMatrices(_i,o.matrixWorld); _n.getNormalMatrix(_m); _c.copy(o.material.color); const fl=_m.determinant()<0, tt=o.userData.tn||(o.userData.tela?tn:null);
      for(let i=0;i<p.count;i++){ const k=(vo+i)*3; _v.fromBufferAttribute(p,i).applyMatrix4(_m); P[k]=_v.x; P[k+1]=_v.y; P[k+2]=_v.z; let r=_c.r,G=_c.g,b=_c.b; if(tt){ const t=tt(_v.x+part.userData.ox,_v.y+part.userData.oy,_v.z); r=t.r; G=t.g; b=t.b; } if(cc){ r*=cc.getX(i); G*=cc.getY(i); b*=cc.getZ(i); } C[k]=r; C[k+1]=G; C[k+2]=b;
        _v.fromBufferAttribute(q,i).applyMatrix3(_n).normalize(); N[k]=_v.x; N[k+1]=_v.y; N[k+2]=_v.z; }
      const ix=g.index, w=(A,at,src,cnt)=>{ for(let i=0;i<cnt;i+=3){ const a=src?src[i]:i, b=src?src[i+1]:i+1, d=src?src[i+2]:i+2; A[at]=vo+a; A[at+1]=vo+(fl?d:b); A[at+2]=vo+(fl?b:d); at+=3; } return at; };
      io=w(I,io,ix?ix.array:null,o._n); lq=o._lo?w(lo,lq,o._lo,o._lo.length):w(lo,lq,ix?ix.array:null,o._n); if(g.userData.falda) FA.push([vo,vo+p.count]); vo+=p.count; }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3)); g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setIndex(new THREE.BufferAttribute(I,1)); g.computeBoundingSphere(); g.userData.lo=lo; if(FA.length) g.userData.faldas=FA;   // polleras y faldones: siguen a los muslos (huesos.js)
    for(const c of part.children.slice()) part.remove(c); part.geometry=g; part.material=mat; return part; }
  // camuflaje por manchas: elige uno de los colores según un ruido suave (distinto en cada soldado)
  function manchas(cols){ const K=cols.map(c=>new THREE.Color(c)), a=Math.random()*9, b=Math.random()*9, o=new THREE.Color(); return (x,y,z)=>{ const v=Math.sin(x*23+a+Math.sin(y*17+b)*1.4)+Math.sin(y*21-z*19+b)+Math.sin((x+z)*31+y*9+a)*.7; return o.copy(K[v>.75?1:v<-.95?2:0]||K[0]); }; }

  // ================= armas: siluetas recortadas (z adelante, y arriba) =================
  const W1=0x6b4628, W2=0x7c5430, M1=0x26272a, M2=0x3b3c3c, PL=0x1d1e1e;
  function placa(P,hw,col,b=.006){ // polígono [[z,y]..] con canto matado
    const area=P.reduce((s,p,i)=>{ const q=P[(i+1)%P.length]; return s+p[0]*q[1]-q[0]*p[1]; },0); if(area<0) P=P.slice().reverse(); const n=P.length, zc=[], V=[], I=[];
    const ins=P.map((p,i)=>{ const a=P[(i+n-1)%n], c=P[(i+1)%n], d1=[p[0]-a[0],p[1]-a[1]], d2=[c[0]-p[0],c[1]-p[1]], l1=Math.hypot(...d1)||1, l2=Math.hypot(...d2)||1, nx=-(d1[1]/l1+d2[1]/l2)/2, ny=(d1[0]/l1+d2[0]/l2)/2; return [p[0]+nx*b,p[1]+ny*b]; });
    const rg=[[-hw,ins],[-hw+b,P],[hw-b,P],[hw,ins]], T=THREE.ShapeUtils.triangulateShape(P.map(p=>V2(p[0],p[1])),[]), tri=(a,c,d)=>V.push(...a,...c,...d), pt=(k,i)=>[rg[k][0],rg[k][1][i%n][1],rg[k][1][i%n][0]];
    for(let k=0;k<3;k++) for(let i=0;i<n;i++){ tri(pt(k,i),pt(k+1,i+1),pt(k,i+1)); tri(pt(k,i),pt(k+1,i),pt(k+1,i+1)); }
    for(const [a,c,d] of T){ tri(pt(0,a),pt(0,c),pt(0,d)); tri(pt(3,a),pt(3,d),pt(3,c)); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(V,3)); g.computeVertexNormals(); return pinta(orienta(g),col); }
  // por si el sentido quedó al revés: mira el volumen con signo
  function orienta(g){ const p=g.attributes.position.array; let v=0; for(let i=0;i<p.length;i+=9) v+=p[i]*(p[i+4]*p[i+8]-p[i+5]*p[i+7])-p[i+1]*(p[i+3]*p[i+8]-p[i+5]*p[i+6])+p[i+2]*(p[i+3]*p[i+7]-p[i+4]*p[i+6]); if(v<0){ for(let i=0;i<p.length;i+=9) for(let k=0;k<3;k++){ const t=p[i+3+k]; p[i+3+k]=p[i+6+k]; p[i+6+k]=t; } g.computeVertexNormals(); } return g; }
  function pinta(g,col){ _c.set(col); const n=g.attributes.position.count, A=new Float32Array(n*3); for(let i=0;i<n;i++){ A[i*3]=_c.r; A[i*3+1]=_c.g; A[i*3+2]=_c.b; } g.setAttribute('color',new THREE.BufferAttribute(A,3)); return g; }
  const cano=(r,z0,z1,y,col=M1,s=8,r1=r)=>{ const g=new THREE.CylinderGeometry(r1,r,z1-z0,s).toNonIndexed(); g.rotateX(Math.PI/2); g.translate(0,y,(z0+z1)/2); return pinta(g,col); };
  const caja=(w,h,d,x,y,z,col=M1,rx=0)=>{ const g=new THREE.BoxGeometry(w,h,d).toNonIndexed(); if(rx) g.rotateX(rx); g.translate(x,y,z); return pinta(g,col); };
  const palanca=(z,down)=>[cano(.006,z-.03,z+.05,.04,M2,6),caja(.045,.009,.009,.034,down?.022:.04,z,M2),(()=>{ const g=new THREE.SphereGeometry(.011,6,5).toNonIndexed(); g.translate(.058,down?.012:.04,z); return pinta(g,M2); })()];
  const gatillo=z=>[placa([[z-.045,-.032],[z+.045,-.032],[z+.04,-.05],[z+.015,-.06],[z-.02,-.058],[z-.04,-.045]],.007,M1,.002)];
  const mira=(z,y,h=.02)=>placa([[z-.012,y],[z+.012,y],[z+.004,y+h],[z-.002,y+h]],.004,M1,.001);
  // caja de madera de fusil a cerrojo: culata, garganta y guardamano hasta zf
  const culata=(z0,zf,col,o={})=>placa([[z0,.0],[z0+.005,-.105],[z0+.03,-.108],[z0+.18,-.075],[z0+.25,-.055+(o.pist?-.03:0)],[z0+.285,-.035+(o.pist?-.03:0)],[z0+.32,-.034],[z0+.55,-.034],[zf-.02,-.012],[zf,-.004],[zf,.03],[z0+.62,.032],[z0+.4,.03],[z0+.34,.024],[z0+.27,.004],[z0+.2,.004]],.0215,col,.008);
  const ARM={
    cerrojo:(z0,zf,zm,col,o={})=>[culata(z0,zf,col,o),caja(.05,.11,.012,0,-.052,z0,M2),cano(.0145,z0+.34,z0+.6,.04,M1,10),cano(.0105,z0+.6,zm,.036,M1,8,.0085),cano(.0185,zf-.05,zf-.03,.018,M1,8),cano(.0185,(zf+z0+.6)/2,(zf+z0+.6)/2+.018,.018,M1,8),...palanca(z0+.36,o.down),...gatillo(z0+.33),mira(zm-.02,.043),caja(.018,.012,.05,0,.054,z0+.62,M1),...(o.varilla?[cano(.004,zf,zf+.09,.004,M2,5)]:[]),...(o.bay?[cano(.006,zm-.09,zm+.36,.018,0x9a9a98,6,.002)]:[]),...(o.mag?[placa([[z0+.36,-.03],[z0+.45,-.03],[z0+.46,-.085],[z0+.375,-.095]],.013,M1,.003)]:[]),...(o.guarda?[placa([[z0+.55,.03],[zf-.01,.03],[zf-.01,.05],[z0+.55,.052]],.019,col,.006)]:[])],
    k98:()=>ARM.cerrojo(-.56,.42,.55,W1,{down:1,varilla:1,guarda:1}), mauser09:()=>ARM.cerrojo(-.6,.5,.68,W1,{varilla:1,guarda:1}), mosin:()=>ARM.cerrojo(-.62,.5,.66,W2,{varilla:1,guarda:1}), mosinB:()=>ARM.cerrojo(-.62,.5,.66,W2,{varilla:1,guarda:1,bay:1}),
    arisaka:()=>ARM.cerrojo(-.62,.5,.66,W2,{varilla:1,guarda:1,pist:1}), enfield:()=>ARM.cerrojo(-.58,.5,.55,W1,{down:1,mag:1,guarda:1,pist:1}),
    garand:()=>[culata(-.58,.27,W1,{pist:1}),caja(.05,.11,.012,0,-.052,-.58,M2),placa([[-.24,.02],[.02,.02],[.02,.058],[-.2,.06],[-.24,.045]],.018,M1,.005),placa([[.03,.03],[.27,.03],[.27,.052],[.03,.056]],.019,W1,.006),placa([[.29,.02],[.4,.022],[.4,.048],[.29,.05]],.017,W1,.005),cano(.0095,.27,.54,.044,M1),cano(.0095,.4,.48,.02,M1),...gatillo(-.24),mira(.5,.052,.022),caja(.022,.02,.02,0,.068,-.22,M1)],
    fal:()=>[placa([[-.56,.028],[-.55,-.1],[-.53,-.102],[-.3,-.028],[-.29,.03]],.02,PL,.007),placa([[-.3,-.03],[-.02,-.03],[.02,-.01],[.03,.05],[-.25,.056],[-.3,.035]],.019,M1,.004),placa([[-.23,-.03],[-.17,-.03],[-.2,-.13],[-.25,-.125]],.015,PL,.006),placa([[-.13,-.03],[-.045,-.03],[-.02,-.155],[-.1,-.165]],.012,M2,.003),placa([[.03,-.008],[.31,.0],[.31,.046],[.03,.052]],.02,PL,.007),cano(.0085,.3,.52,.024,M1),cano(.0075,.3,.4,.048,M1),cano(.012,.46,.58,.024,M1),mira(.4,.04,.036),caja(.012,.022,.02,0,.064,-.24,M1),caja(.009,.009,.13,0,.088,-.055,M1),caja(.009,.034,.009,0,.07,.005,M1),...gatillo(-.13)],
    g3:()=>[placa([[-.54,.03],[-.53,-.085],[-.51,-.09],[-.28,-.012],[-.28,.04]],.021,PL,.007),placa([[-.28,-.02],[.02,-.02],[.03,.05],[-.28,.052]],.02,M1,.005),placa([[-.22,-.02],[-.16,-.02],[-.185,-.12],[-.235,-.115]],.016,PL,.006),placa([[-.1,-.02],[-.015,-.02],[-.0,-.15],[-.08,-.155]],.012,M2,.003),placa([[.03,-.012],[.27,-.004],[.27,.034],[.03,.036]],.02,0x2f3a2a,.007),cano(.01,.03,.36,.05,M1),cano(.0085,.27,.5,.018,M1),cano(.0115,.44,.53,.018,M1),mira(.35,.04,.036),caja(.024,.022,.03,0,.062,-.22,M1),...gatillo(-.13)],
    ak:()=>[placa([[-.5,-.005],[-.49,-.105],[-.47,-.108],[-.26,-.03],[-.25,.018]],.018,W2,.007),placa([[-.26,-.022],[.05,-.022],[.05,.03],[.02,.05],[-.2,.056],[-.26,.035]],.017,M1,.005),placa([[-.2,-.02],[-.15,-.02],[-.185,-.115],[-.228,-.108]],.014,W2,.006),placa([[-.07,-.02],[.01,-.02],[.03,-.09],[.075,-.155],[.02,-.185],[-.035,-.11]],.012,M2,.003),placa([[.05,-.014],[.23,-.004],[.23,.026],[.05,.03]],.02,W2,.007),cano(.013,.05,.25,.045,W2,8),cano(.008,.22,.45,.016,M1),cano(.011,.43,.46,.016,M1),mira(.42,.02,.045),caja(.016,.014,.05,0,.056,.05,M1),...gatillo(-.1)],
    m16:()=>[placa([[-.52,.034],[-.515,-.085],[-.49,-.088],[-.27,.0],[-.27,.036]],.018,PL,.006),placa([[-.27,-.018],[.02,-.02],[.03,.042],[-.27,.045]],.016,M1,.004),placa([[-.21,-.018],[-.155,-.018],[-.18,-.112],[-.228,-.106]],.014,PL,.006),placa([[-.075,-.018],[-.01,-.018],[.005,-.12],[-.055,-.128]],.011,M2,.003),placa([[.03,-.022],[.3,-.006],[.3,.044],[.03,.054]],.023,PL,.009),cano(.008,.3,.48,.019,M1),cano(.0105,.47,.52,.019,M1),mira(.32,.02,.075),placa([[-.24,.045],[-.21,.045],[-.2,.078],[-.09,.08],[-.075,.045],[-.055,.045],[-.075,.095],[-.23,.095]],.008,M1,.002),...gatillo(-.12)],
    mp40:()=>[cano(.019,-.22,.17,.028,M1,10),cano(.0095,.16,.33,.028,M2),placa([[-.2,-.035],[.1,-.03],[.12,.012],[-.2,.012]],.019,0x35291f,.006),placa([[-.17,-.03],[-.115,-.03],[-.14,-.12],[-.19,-.115]],.015,0x35291f,.006),placa([[.075,.0],[.11,.0],[.11,-.22],[.075,-.22]],.013,M1,.003),caja(.008,.012,.27,.021,.012,-.33,M2),caja(.008,.012,.27,-.021,.012,-.33,M2),caja(.055,.075,.012,0,-.012,-.47,M2),mira(.3,.035,.022),...gatillo(-.1)],
    ppsh:()=>[placa([[-.5,.012],[-.49,-.095],[-.46,-.098],[-.24,-.05],[-.18,-.075],[-.15,-.035],[.05,-.03],[.05,.012],[-.18,.016],[-.26,-.004]],.02,W2,.008),cano(.019,-.16,.08,.034,M1,10),placa([[.06,.012],[.34,.014],[.38,.03],[.35,.056],[.06,.056]],.017,M2,.005),cano(.008,.3,.4,.034,M1),(()=>{ const g=new THREE.CylinderGeometry(.075,.075,.045,16).toNonIndexed(); g.rotateZ(Math.PI/2); g.translate(0,-.072,.03); return pinta(g,M1); })(),mira(.32,.056,.018),...gatillo(-.1)],
    thompson:()=>[placa([[-.5,.0],[-.49,-.105],[-.46,-.108],[-.24,-.02],[-.24,.025]],.019,W1,.008),placa([[-.24,-.01],[.08,-.01],[.08,.05],[-.24,.052]],.019,M1,.004),placa([[-.18,-.01],[-.13,-.01],[-.16,-.11],[-.205,-.105]],.015,W1,.006),placa([[.0,-.01],[.045,-.01],[.045,-.18],[.0,-.18]],.013,M1,.003),cano(.017,.08,.3,.03,M2,10),cano(.013,.3,.38,.03,M1),placa([[.1,.005],[.28,.005],[.27,-.02],[.12,-.022]],.018,W1,.007),mira(.34,.04,.02),...gatillo(-.1)],
    sten:()=>[cano(.019,-.24,.24,.03,M1,10),cano(.0095,.23,.33,.03,M2),caja(.17,.028,.045,-.1,.03,.07,M1),caja(.03,.07,.035,0,-.018,-.1,M1),caja(.008,.012,.24,0,.02,-.34,M2),caja(.008,.012,.26,0,-.06,-.33,M2,.2),caja(.03,.12,.012,0,-.025,-.46,M2),mira(.31,.038,.018),...gatillo(-.12)]};
  const disco=(r,h,x,y,z,col=M2)=>{ const g=new THREE.CylinderGeometry(r,r,h,16).toNonIndexed(); g.translate(x,y,z); return pinta(g,col); }, tambor=(r,h,x,y,z,col=M2)=>{ const g=new THREE.CylinderGeometry(r,r,h,14).toNonIndexed(); g.rotateZ(Math.PI/2); g.translate(x,y,z); return pinta(g,col); };
  const patas=(z,y)=>[cano(.006,z-.24,z,y-.012,M2,5),cano(.006,z-.24,z,y-.028,M2,5)], cul=(z0,z1,col)=>placa([[z0,.02],[z0+.005,-.1],[z0+.03,-.104],[z1-.02,-.035],[z1,-.03],[z1,.035]],.02,col,.007), pist=(z,col)=>placa([[z,-.025],[z+.05,-.025],[z+.025,-.12],[z-.022,-.114]],.015,col,.006);
  Object.assign(ARM,{   // ametralladoras de escuadra
    mag:()=>[cul(-.6,-.34,PL),placa([[-.34,-.035],[.04,-.035],[.04,.06],[-.3,.066],[-.34,.05]],.03,M1,.005),pist(-.26,PL),cano(.017,.04,.42,.034,M1,10),cano(.0115,.42,.6,.034,M1),cano(.016,.55,.64,.034,M1),cano(.011,.04,.44,-.004,M1),caja(.008,.045,.13,0,.09,.06,PL),...patas(.46,-.004),mira(.5,.05,.05),caja(.11,.07,.1,-.075,-.02,-.05,0x3d4630),...gatillo(-.17)],
    mg34:()=>[cul(-.6,-.34,W1),placa([[-.34,-.022],[.0,-.022],[.0,.05],[-.34,.05]],.024,M1,.005),pist(-.25,PL),cano(.024,.0,.52,.028,M2,10),cano(.011,.52,.62,.028,M1),cano(.02,.57,.62,.028,M1,8),tambor(.055,.06,-.055,-.01,-.07,M1),...patas(.44,.006),mira(.46,.05,.03),...gatillo(-.16)],
    mg0815:()=>[cul(-.68,-.36,W1),placa([[-.36,-.05],[-.02,-.05],[-.02,.055],[-.36,.055]],.032,M1,.005),pist(-.3,W1),cano(.045,-.02,.5,.02,0x4a5048,12),cano(.02,.5,.6,.02,M1),tambor(.075,.06,.065,-.02,-.12,M1),...patas(.3,-.03),mira(.44,.062,.025)],
    bren:()=>[cul(-.58,-.32,W1),placa([[-.32,-.03],[.06,-.03],[.06,.035],[-.32,.04]],.021,M1,.005),pist(-.24,W1),placa([[-.05,.035],[.015,.035],[.09,.2],[.025,.215]],.013,M1,.003),cano(.013,.06,.54,.022,M1,8),cano(.009,.06,.44,-.008,M1),cano(.02,.54,.6,.022,M1,8,.013),caja(.008,.01,.12,.03,.065,.12,W1),...patas(.44,.0),...gatillo(-.15)],
    bar:()=>[cul(-.6,-.3,W1),placa([[-.3,-.03],[.02,-.03],[.02,.045],[-.3,.045]],.02,M1,.005),pist(-.24,W1),placa([[-.07,-.03],[.0,-.03],[.0,-.15],[-.07,-.15]],.013,M1,.003),placa([[.02,-.018],[.26,-.012],[.26,.03],[.02,.034]],.022,W1,.007),cano(.0095,.26,.6,.03,M1),cano(.009,.26,.44,.0,M1),...patas(.56,.02),mira(.55,.04,.025),...gatillo(-.15)],
    dp:()=>[cul(-.62,-.34,W2),placa([[-.34,-.028],[-.02,-.028],[-.02,.04],[-.34,.04]],.022,M1,.005),pist(-.27,W2),disco(.135,.026,0,.062,-.1,M2),disco(.03,.034,0,.066,-.1,M1),cano(.021,-.02,.32,.02,M2,10),cano(.011,.32,.56,.02,M1),cano(.018,.54,.62,.02,M1,8,.024),...patas(.36,.0),mira(.34,.04,.03),...gatillo(-.18)],
    lewis:()=>[cul(-.62,-.36,W1),placa([[-.36,-.028],[-.06,-.028],[-.06,.04],[-.36,.04]],.022,M1,.005),pist(-.29,W1),disco(.115,.04,0,.066,-.14,M2),disco(.03,.05,0,.07,-.14,M1),cano(.045,-.06,.44,.012,M2,12),cano(.032,.44,.6,.012,M1,10),...patas(.36,-.03),mira(.42,.055,.02),...gatillo(-.2)],
    // lanzacohetes: van parados sobre su eje (y adelante, +z abajo), como los toma posturas.js
    cg84:()=>[tubo([[-.55,.085],[-.5,.075],[-.4,.047],[.5,.045],[.52,.05],[.56,.05]],0x3c4733),...asas(0x1d1e1e),caja(.03,.13,.05,-.06,.12,-.03,M1),tubo([[-.12,.056],[.02,.056]],0x2e3628)],
    rpg7:()=>[tubo([[-.55,.06],[-.48,.032],[-.2,.022],[-.18,.03],[.2,.03],[.21,.022],[.42,.022]],M2),tubo([[-.18,.034],[.1,.034]],W2),tubo([[.42,.02],[.46,.034],[.56,.043],[.64,.041],[.82,.008]],0x4a5535),...asas(W2),caja(.02,.1,.05,-.045,.14,-.03,M1)],
    bazooka:()=>[tubo([[-.6,.05],[-.58,.034],[.6,.034],[.62,.044]],0x4a4d34),...asas(W1),caja(.02,.18,.09,0,-.16,.06,W1)],
    panzersch:()=>[tubo([[-.6,.05],[-.58,.046],[.6,.046]],0x5c5f4a),...asas(M1),caja(.32,.012,.26,0,.3,-.09,0x5c5f4a)]});
  function tubo(pr,col){ const g=new THREE.LatheGeometry([V2(.0005,pr[0][0]),...pr.map(([y,r])=>V2(r,y)),V2(.0005,pr[pr.length-1][0])],12).toNonIndexed(); g.deleteAttribute('uv'); g.computeVertexNormals(); return pinta(orienta(g),col); }
  function asas(col){ return [.1,.36].map(y=>caja(.026,.034,.1,0,y,.085,col)); }
  window.ametr=(nat,era)=>era>=4?'mag':era===3?({de:'mg34',us:'bar',ru:'dp'})[nat]||'bren':nat==='de'?'mg0815':'lewis';
  window.cohete=(nat,era)=>era>=4?(nat==='ru'||nat==='cn'||nat==='cu'?'rpg7':'cg84'):nat==='de'?'panzersch':'bazooka';
  window.ARMA2=k=>{ if(!ARM[k]||k==='cerrojo') return null; const L=ARM[k](), n=L.reduce((s,g)=>s+g.attributes.position.count,0), G=new THREE.BufferGeometry(); for(const q of ['position','normal','color']){ const A=new Float32Array(n*3); let o=0; for(const g of L){ A.set(g.attributes[q].array,o); o+=g.attributes[q].array.length; } G.setAttribute(q,new THREE.BufferAttribute(A,3)); } G.computeBoundingSphere(); return G; };
  // fusil de cada país en la posguerra y la actualidad
  window.fusilModerno=nat=>({us:'m16',ru:'ak',cn:'ak',de:'g3',cu:'ak',vn:'ak'})[nat]||'fal';

  window.CUERPO={bolsa,grid,loft,merge,tint,cara,surf,TM,TF,cinta,helm,bake,manchas,punio:loft([[-.012,.05,.053,.054],[-.01,.0525,.0555,.0565],[.02,.0515,.055,.0555],[.024,.047,.05,.051]],12,{cap:0}),falda,delantal,cinto,cuello,chaleco,
    head:[headGeo(0),headGeo(1)], hairS:hairGeo(lineS,(a,y)=>.007+sm(.02,.1,y)*.007), panuelo:hairGeo(a=>a<.7?.056:a<1.35?.056-(a-.7)*.24:-.1-Math.min(.03,(a-1.35)*.03),(a,y)=>.0145+sm(-.02,.08,y)*.004,{m:12,long:1}), hairL:hairGeo(lineL,(a,y)=>.01+sm(.0,.1,y)*.007,{m:13,long:1}),
    torso:[torsoG(TM,0),torsoG(TF,1)], neck:neckG, hips:hipsG, uarm:[punta(uarm(1),.043,-.291),punta(uarm(.86),.037,-.291)], farm:[farm(1),farm(.86)], thigh:[punta(thigh(1),.06,-.431),punta(thigh(.95),.057,-.431)], shin:[shin(1),shin(.9)], hand:[hand(-1),hand(1)], boot:foot(1.12,1,.115,1), shoe:foot(1,.98,0,0), jboot, gaiter};
})();
