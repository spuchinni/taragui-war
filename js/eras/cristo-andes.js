/* ---------- Cristo Redentor de los Andes (29/12/2026, captura de Sebastián: era un cono con una caja parado sobre un edificio con ventanas) ----------
   Copiado de las dos fotos que mandó Sebastián (de frente y de espalda): bronce pardo de Mateo Alonso (1904) con la mano derecha abierta hacia el costado, la cabeza girada hacia ese lado,
   la cruz apoyada en el hombro izquierdo, la pierna derecha descubierta y el manto que cae por atrás; parado sobre medio globo, arriba de un pilar octogonal blanco que sale de una pirámide,
   con placas de bronce en el zócalo, las banderas de Chile y Argentina adelante y los refugios de piedra con techo verde.
   La figura se esculpe por código: un campo de distancias (volúmenes que se funden entre sí + pliegues) convertido en malla con "surface nets" (malla()). Medidas en metros de una
   persona de 1,80 (x + = izquierda de la figura, z + = adelante) y después se agranda. Se arma una sola vez y se guarda.
   Choques: un bloque de addBuilding escondido en el zócalo frena a los tanques y unos cilindros invisibles frenan los proyectiles (la malla fina no entra en los rayos). */
(()=>{
  const {min,max,abs,sin,cos,sqrt,atan2,hypot,exp,PI}=Math;
  const cl=(v,a,b)=>v<a?a:v>b?b:v, sm=(a,b,v)=>{ const t=cl((v-a)/(b-a),0,1); return t*t*(3-2*t); };
  const su=(a,b,k)=>{ const h=max(k-abs(a-b),0)/k; return min(a,b)-h*h*k*.25; };                       // unión suave
  const si=(a,b,k)=>-su(-a,-b,k);                                                                      // intersección suave
  const eli=(x,y,z,a,b,c)=>{ const k0=hypot(x/a,y/b,z/c), k1=hypot(x/(a*a),y/(b*b),z/(c*c)); return k1<1e-9?-min(a,b,c):k0*(k0-1)/k1; };
  function cap(x,y,z,A,B,ra,rb){ const bx=B[0]-A[0], by=B[1]-A[1], bz=B[2]-A[2], px=x-A[0], py=y-A[1], pz=z-A[2], t=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1);
    return hypot(px-bx*t,py-by*t,pz-bz*t)-(ra+(rb-ra)*t); }
  const caja=(x,y,z,a,b,c,r)=>{ const qx=abs(x)-a+r, qy=abs(y)-b+r, qz=abs(z)-c+r; return hypot(max(qx,0),max(qy,0),max(qz,0))+min(max(qx,qy,qz),0)-r; };
  const cresta=v=>{ const q=sin(v*.5); return sqrt(q*q+.02)*1.25-.25; };                              // pliegue: lomo redondo y surco angosto

  // brazos y cruz
  const HD=[-.175,1.425,-.01], CD=[-.355,1.285,.05], MD=[-.475,1.575,.16], HI=[.185,1.425,-.01], CI=[.345,1.215,.06], MI=[.262,1.45,.235];
  const CX=.27, CZ=.305;

  function cuerpo(x,y,z){
    const cr=min(caja(x-CX,y-1.215,z-CZ,.036,1.385,.032,.006),caja(x-CX,y-2.3,z-CZ,.335,.036,.032,.006)); if(y>1.72) return cr;     // lejos del cuerpo solo queda la cruz (y cada parte se calcula solo de su lado)
    // túnica: corta del lado derecho (se ve la pierna), larga del izquierdo
    const t=cl(y/1.0,0,1), cx=.012*sin(y*2.4), cz=.008, a=atan2(x-cx,z-cz), low=1-t;
    const rx=.156+.05*low*low+.012*low, rz=.116+.06*low*low+.012*low, tr=z>-.02?sm(.03,-.09,x):0;
    let f=(.005+.02*sm(1.0,.2,y))*cresta(a*12+1.4*sin(y*3.1+a*2)+.5*sin(y*7)), d=(hypot((x-cx)/rx,(z-cz)/rz)-1)*min(rx,rz)-f;
    d=su(d,eli(x+.085,y-.56,z-.12,.075,.2,.075),.09);                                                                                     // muslo adelantado que marca la tela
    d=si(max(d,(.13+.27*tr+.018*sin(a*8))-y)*.8,y-1.2,.16);
    d=su(d,eli(x,y-1.27,z,.172,.2,.114)-.010*cresta(x*58+(y-1.45)*(x>0?-30:30))*sm(1.0,1.2,y),.13);                                       // pecho, con los pliegues en V
    d=su(d,cap(x,y,z,[-.15,1.425,-.01],[.15,1.425,-.01],.066,.066),.07); d=su(d,cap(x,y,z,[0,1.42,-.01],[0,1.56,.012],.062,.05),.05);
    // piernas y pies descalzos
    if(y<.62){ let p=cap(x,y,z,[-.09,.52,.085],[-.1,.09,.07],.062,.034); p=su(p,eli(x+.093,y-.32,z-.055,.043,.12,.05),.04); d=min(d,su(p,d,.015)); d=min(d,cap(x,y,z,[.07,.5,.05],[.085,.08,.08],.06,.034));
      if(y<.2) for(const [px,pz,g] of [[-.115,.125,-.35],[.1,.14,.25]]){ const c=cos(g), q=sin(g), X=(x-px)*c-(z-pz)*q, Z=(x-px)*q+(z-pz)*c; let e=su(eli(X,y-.034,Z+.02,.04,.05,.09),eli(X,y-.02,Z-.05,.042,.026,.07),.03); for(let k=0;k<5;k++) e=su(e,eli(X-(k-2)*.017,y-.014,Z-.112+abs(k-1.2)*.009,.0105,.014,.024),.01); d=su(d,e,.02); } }
    // manto: sobre los dos hombros, abierto adelante (tira larga del lado derecho, cruzado desde el izquierdo) y hasta el suelo atrás
    { const back=sm(.05,-.05,z), pl=.015*cresta((x*1.05*(z<0?-1:1)+y*(z<0?.85:.12+.5*sm(-.02,.08,x)))*46+1.8*sin(y*6+x*4)+z*8)+.005*sin(y*23+x*11);
      const bx=.045+.03*low, bz=.05+.04*low*back; let m=si((hypot((x-cx)/(rx+bx),(z-cz)/(rz+bz))-1)*min(rx,rz)-pl,y-1.34,.12);
      m=su(m,eli(x,y-1.27,z,.208,.215,.146)-pl,.06); m=su(m,cap(x,y,z,[-.17,1.42,-.012],[.17,1.42,-.012],.094,.098)-pl*.6,.05);
      const izq=y>.86?.015+(y-.86)*.17:.015+(.86-y)*.22, der=-.085-.012*sin(y*9)-.03*sm(1.3,1.45,y);                                     // bordes de la abertura del frente
      m=si(m,min((x-der)*.9,(izq-x)*.9,z+.0),.022); m=si(m,min(y-1.4,.13-hypot(x,z-.03)),.02);
      const ab=z<0?.03+.02*sin(x*22):x<0?.43+.05*sin(x*30):.2+.1*sin(x*13); m=max(m,((ab*(1-back)+.02*back)-y)*.8); d=su(d,m,.012);
      if(x>.02&&y<.75&&z<.2){ const u=cl((.62-y)/.75,0,1); let q=cap(x,y,z,[.15,.6,-.1],[.31,-.06,-.13],.075,.135); q=su(q,cap(x,y,z,[.2,.2,-.12],[.4,.06,-.09],.08,.05),.08); q-=.026*u*cresta(atan2(x-.2,z+.1)*7+y*9); d=su(d,q*.8,.05); } }   // la cola que cae sobre el globo
    // brazo derecho abierto hacia el costado, con la manga ancha que cuelga
    if(x<.03&&y>.85){ d=su(d,cap(x,y,z,HD,CD,.074,.082)-.007*sin(y*60+x*42),.05); let m=cap(x,y,z,CD,[-.415,1.41,.105],.082,.082); m=su(m,cap(x,y,z,[-.35,1.27,.05],[-.375,1.12,.04],.066,.034)-.012*cresta(atan2(x+.36,z-.05)*5),.09);
      m-=.008*sin((y*.7-x*.5)*58); m=max(m,-cap(x,y,z,[-.425,1.44,.115],[-.45,1.53,.14],.052,.08)); d=su(d,m,.035); d=min(d,cap(x,y,z,CD,MD,.05,.029)); }
    // brazo izquierdo: codo afuera y la mano a la altura del hombro, sobre la cruz
    if(x>-.03&&y>.85){ d=su(d,cap(x,y,z,HI,CI,.08,.084)-.006*cresta((x*.8+y*.35-z*.5)*85),.05); let m=cap(x,y,z,CI,[.305,1.35,.155],.084,.066); m=su(m,cap(x,y,z,[.35,1.19,.05],[.35,1.03,.02],.07,.03)-.014*cresta(atan2(x-.35,z-.04)*5),.08); d=su(d,m-.007*cresta((x*.7-y*.3+z*.7)*80+y*9),.04); d=min(d,cap(x,y,z,[.315,1.32,.13],MI,.045,.029)); }
    return min(d,cr); }

  function mano(X,Y,Z){ // mano derecha abierta, palma adelante y arriba, dedos apenas curvos y separados; X hacia el pulgar
    let d=eli(X,Y-.045,Z,.04,.052,.018); d=su(d,cap(X,Y,Z,[0,-.03,-.004],[0,.02,0],.027,.031),.02);
    for(const [q,a,l,c] of [[.026,.2,.088,.02],[.008,.05,.098,.012],[-.011,-.1,.09,.02],[-.028,-.26,.072,.032]]){ const m=[q+a*l*.5,.085+l*.5,c*.35], e=[q+a*l,.085+l,c*1.3]; d=su(d,cap(X,Y,Z,[q,.078,0],m,.0125,.011),.012); d=su(d,cap(X,Y,Z,m,e,.011,.0085),.005); }
    d=su(d,cap(X,Y,Z,[.032,.03,.006],[.066,.072,.02],.0145,.012),.014); return su(d,cap(X,Y,Z,[.066,.072,.02],[.082,.108,.022],.0115,.009),.006); }

  function cabeza(x,y,z){ // centrada en (0,1.66,.02), apenas inclinada
    { const g=-.6, c=cos(g), q=sin(g), X=x*c-z*q, Z=x*q+z*c, dy=y-1.58, p=.13; x=X; y=1.58+dy*cos(p)-Z*sin(p); z=Z*cos(p)+dy*sin(p); }     // mira hacia su derecha y un poco arriba
    let d=eli(x,y-1.685,z-.012,.074,.098,.09); d=su(d,eli(x,y-1.63,z-.036,.054,.078,.062),.04);                                    // cráneo y mandíbula
    const ax=abs(x); d=su(d,eli(ax-.026,y-1.695,z-.092,.03,.011,.016),.014);                                                         // cejas
    d=max(d,-eli(ax-.029,y-1.673,z-.112,.019,.012,.018)); d=su(d,eli(ax-.029,y-1.672,z-.086,.015,.0095,.012),.004);                // ojos
    d=su(d,cap(x,y,z,[0,1.692,.098],[0,1.648,.117],.0085,.0125),.012); d=su(d,eli(ax-.011,y-1.645,z-.107,.008,.007,.01),.006);      // nariz
    d=su(d,eli(ax-.044,y-1.65,z-.066,.02,.024,.022),.02);                                                                           // pómulos
    d=su(d,eli(x,y-1.612,z-.099,.021,.0055,.012),.006); d=su(d,eli(x,y-1.600,z-.097,.017,.006,.011),.005);                          // labios
    // barba partida y bigote
    { const o=.0035*sin(ax*330+y*60)+.003*sin(y*170+ax*120); let b=eli(ax-.012,y-1.555,z-.076,.036,.062,.04); b=su(b,eli(ax-.047,y-1.61,z-.05,.018,.055,.032),.02); b=max(b,-eli(x,y-1.612,z-.115,.024,.014,.02)); d=su(d,b-o,.01);
      d=su(d,cap(ax,y,z,[.004,1.628,.112],[.036,1.603,.09],.009,.006)-o*.6,.008); }
    // pelo largo, raya al medio, en ondas hasta los hombros
    { const o=.0055*cresta(atan2(ax,z)*17+y*26)+.003*sin(y*95+ax*70); let h=eli(ax-.012,y-1.70,z+.004,.079,.098,.098)-o; h=max(h,-eli(x,y-1.665,z-.135,.07,.096,.085)); h=max(h,1.55-y);
      const w=.008*sin(y*42); h=su(h,cap(ax,y,z,[.075,1.67,.018],[.082+w,1.53,.022],.031,.034)-o,.03); h=su(h,cap(ax,y,z,[.082,1.55,.02],[.098,1.43,.052],.034,.019)-o*1.2,.03);
      h=su(h,eli(x,y-1.52,z+.05,.092,.12,.052)-o*1.3,.04); d=su(d,h,.006); }
    return d; }

  // ---------- campo → malla (surface nets): un vértice por celda que cruza la superficie ----------
  function malla(F,bb,h,edge){ const n=[0,1,2].map(i=>Math.ceil((bb[i+3]-bb[i])/h)+1), [nx,ny,nz]=n, V=new Float32Array(nx*ny*nz).fill(1), at=(i,j,k)=>i+nx*(j+ny*k), B=4;
    for(let K=0;K<nz;K+=B) for(let J=0;J<ny;J+=B) for(let I=0;I<nx;I+=B){ // bloques lejos de la superficie: ni se calculan
        const cx=bb[0]+(I+B/2)*h, cy=bb[1]+(J+B/2)*h, cz=bb[2]+(K+B/2)*h, q=F(cx,cy,cz), far=abs(q)>h*B*.95+.02; if(far&&q>0) continue;
        for(let k=K;k<min(nz,K+B);k++) for(let j=J;j<min(ny,J+B);j++) for(let i=I;i<min(nx,I+B);i++) V[at(i,j,k)]=far?-1:F(bb[0]+i*h,bb[1]+j*h,bb[2]+k*h); }
    const id=new Int32Array(nx*ny*nz).fill(-1), P=[], ix=[]; const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]], v=new Float32Array(8);
    for(let k=0;k<nz-1;k++) for(let j=0;j<ny-1;j++) for(let i=0;i<nx-1;i++){ let m=0; for(let c=0;c<8;c++){ v[c]=V[at(i+(c&1),j+(c>>1&1),k+(c>>2))]; if(v[c]<0) m|=1<<c; } if(m===0||m===255) continue;
        let x=0,y=0,z=0,q=0; for(const [a,b] of E){ if((v[a]<0)===(v[b]<0)) continue; const t=v[a]/(v[a]-v[b]); x+=(a&1)+t*((b&1)-(a&1)); y+=(a>>1&1)+t*((b>>1&1)-(a>>1&1)); z+=(a>>2)+t*((b>>2)-(a>>2)); q++; }
        id[at(i,j,k)]=P.length/3; P.push(bb[0]+(i+x/q)*h,bb[1]+(j+y/q)*h,bb[2]+(k+z/q)*h); }
    const quad=(a,b,c,d,f)=>{ if(a<0||b<0||c<0||d<0) return; f?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c); };
    for(let k=1;k<nz-1;k++) for(let j=1;j<ny-1;j++) for(let i=1;i<nx-1;i++){ const a=V[at(i,j,k)]<0;
        if(a!==(V[at(i+1,j,k)]<0)) quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],a);
        if(a!==(V[at(i,j+1,k)]<0)) quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],a);
        if(a!==(V[at(i,j,k+1)]<0)) quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],a); }
    // normales del campo y pátina: surcos y lo que queda bajo techo, verdosos y oscuros; lomos, bronce gastado
    const N=new Float32Array(P.length), C=new Float32Array(P.length), e=h*.5, osc=[.05,.045,.036], ver=[.235,.25,.19], bro=[.33,.275,.195];
    for(let i=0;i<P.length;i+=3){ const x=P[i], y=P[i+1], z=P[i+2], f=F(x,y,z); let a=F(x+e,y,z)-f, b=F(x,y+e,z)-f, c=F(x,y,z+e)-f; const l=hypot(a,b,c)||1; a/=l; b/=l; c/=l; N[i]=a; N[i+1]=b; N[i+2]=c;
      const ao=cl((F(x+a*.03,y+b*.03,z+c*.03)/.03*.6+F(x+a*.09,y+b*.09,z+c*.09)/.09*.4),0,1), run=.5+.5*sin(x*61+z*47)*sin(x*23-z*31+y*2), g=cl(.25+.45*run+.35*b-.25*ao,0,1);
      for(let k=0;k<3;k++){ const s=bro[k]+(ver[k]-bro[k])*g; C[i+k]=osc[k]+(s-osc[k])*sm(.15,.95,ao); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3)); g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setIndex(ix); g._keep=1; return g; }

  const ESC=3.35; let FIG=null;
  function figura(){ if(FIG) return FIG; const q=(typeof MOBILE!=='undefined'&&MOBILE)?1.35:1, t=performance.now();
    const md=(x,y,z)=>{ let a=x-MD[0], b=y-MD[1], c=z-MD[2]; const r=.34, A=a*cos(r)+b*sin(r), B=b*cos(r)-a*sin(r), p=.25; return mano(A,B*cos(p)-c*sin(p),c*cos(p)+B*sin(p)); };        // inclinada hacia afuera
    const mi=(x,y,z)=>{ // la izquierda abraza el palo a la altura del hombro
      let d=eli(x-MI[0]-.022,y-MI[1]-.012,z-MI[2]-.024,.038,.05,.034); d=su(d,cap(x,y,z,[.3,1.38,.17],MI,.03,.032),.02);
      for(let k=0;k<4;k++){ const Y=1.502-k*.0235; d=su(d,cap(x,y,z,[CX+.05,Y-.004,.262],[CX+.052,Y,.335],.0125,.012),.008); d=su(d,cap(x,y,z,[CX+.052,Y,.335],[CX-.012,Y+.004,.35],.012,.0095),.006); }
      return su(d,cap(x,y,z,[CX-.04,1.48,.27],[CX-.05,1.525,.325],.014,.0105),.012); };
    FIG=[malla(cuerpo,[-.56,-.24,-.38,.66,2.65,.42],.0165*q),malla(cabeza,[-.17,1.38,-.16,.17,1.84,.18],.0082*q),malla(md,[MD[0]-.16,MD[1]-.08,MD[2]-.07,MD[0]+.12,MD[1]+.24,MD[2]+.13],.0085*q),malla(mi,[.17,1.34,.12,.38,1.56,.38],.009*q)];
    window._cristoMs=performance.now()-t; return FIG; }

  // ---------- pedestal ----------
  const lienzo=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; return t; };
  const granito=(x,w,h,n)=>{ for(let i=0;i<n;i++){ const g=Math.random(), v=g<.25?70+Math.random()*30:g<.7?150+Math.random()*40:205+Math.random()*30; x.fillStyle=`rgba(${v|0},${v*.985|0},${v*.95|0},.5)`; x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2.2,1+Math.random()*2.2); } };
  let MT=null;
  const tela=(f)=>new THREE.MeshLambertMaterial({map:lienzo(192,128,f),side:THREE.DoubleSide});
  function mats(){ if(MT) return MT;
    // cal blanca con chorreaduras y manchas de la montaña
    const cal=lienzo(512,512,(x,w,h)=>{ x.fillStyle='#e9e8e3'; x.fillRect(0,0,w,h); for(let i=0;i<1800;i++){ const v=212+Math.random()*50|0; x.fillStyle=`rgba(${v},${v},${v-6},.35)`; x.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*9,1+Math.random()*4); }
      for(let i=0;i<34;i++){ const a=Math.random()*w, b=Math.random()*h, l=40+Math.random()*160, q=x.createLinearGradient(0,b,0,b+l); q.addColorStop(0,'rgba(120,100,84,.22)'); q.addColorStop(1,'rgba(120,100,84,0)'); x.fillStyle=q; x.fillRect(a,b,2+Math.random()*7,l); }
      for(let i=0;i<40;i++){ x.fillStyle=`rgba(130,118,104,${.12+Math.random()*.25})`; x.beginPath(); x.ellipse(Math.random()*w,Math.random()*h,1+Math.random()*6,1+Math.random()*4,Math.random()*3,0,7); x.fill(); } });
    // las placas: chapas de bronce de distintos tamaños con renglones
    const placas=[0,1,2,3].map(n=>new THREE.MeshPhongMaterial({specular:0x1c1810,shininess:14,map:lienzo(256,192,(x,w,h)=>{ x.fillStyle=['#3c3a2c','#2b2f33','#4a402a','#33302a'][n]; x.fillRect(0,0,w,h); for(let i=0;i<900;i++){ x.fillStyle=`rgba(${80+Math.random()*50|0},${76+Math.random()*50|0},${56+Math.random()*30|0},.22)`; x.fillRect(Math.random()*w,Math.random()*h,2,4); }
      x.strokeStyle='#8d7c52'; x.lineWidth=5; x.strokeRect(8,8,w-16,h-16); x.fillStyle='#a8976a'; for(let l=0;l<7;l++){ let a=34+Math.random()*20; const y=36+l*19; while(a<w-40){ const k=8+Math.random()*24; x.fillRect(a,y,min(k,w-36-a),6); a+=k+7; } } })}));
    const bron=new THREE.MeshPhongMaterial({vertexColors:true,specular:0x26221a,shininess:12});
    return MT={cal:new THREE.MeshLambertMaterial({map:cal}),placas,bron,globo:new THREE.MeshPhongMaterial({color:0x4d4433,specular:0x26221a,shininess:12}),asta:new THREE.MeshLambertMaterial({color:0xd8d8d4}),
      ar:tela((x,w,h)=>{ x.fillStyle='#74acdf'; x.fillRect(0,0,w,h); x.fillStyle='#fff'; x.fillRect(0,h/3,w,h/3); x.fillStyle='#f6b40e'; x.beginPath(); x.arc(w/2,h/2,9,0,7); x.fill(); x.strokeStyle='#f6b40e'; x.lineWidth=2; for(let i=0;i<16;i++){ const a=i*PI/8; x.beginPath(); x.moveTo(w/2+cos(a)*10,h/2+sin(a)*10); x.lineTo(w/2+cos(a)*17,h/2+sin(a)*17); x.stroke(); } }),
      cl:tela((x,w,h)=>{ x.fillStyle='#fff'; x.fillRect(0,0,w,h/2); x.fillStyle='#d52b1e'; x.fillRect(0,h/2,w,h/2); x.fillStyle='#0039a6'; x.fillRect(0,0,h/2,h/2); x.fillStyle='#fff'; x.beginPath(); for(let i=0;i<10;i++){ const a=-PI/2+i*PI/5, r=i%2?7:18; x.lineTo(h/4+cos(a)*r,h/4+sin(a)*r); } x.fill(); })}; }
  // caras planas a partir de polígonos, con la textura a escala real (3 m por repetición)
  function caras(L){ const P=[], U=[]; const A=new THREE.Vector3(), B=new THREE.Vector3(), Nn=new THREE.Vector3(); for(const q of L){ const v=q.map(p=>new THREE.Vector3(...p)); Nn.crossVectors(A.subVectors(v[1],v[0]),B.subVectors(v[2],v[0])).normalize(); const ux=abs(Nn.y)>.9?1:Nn.z, uz=abs(Nn.y)>.9?0:-Nn.x, l=hypot(ux,uz)||1;
      for(let i=1;i<v.length-1;i++) for(const p of [v[0],v[i],v[i+1]]){ P.push(p.x,p.y,p.z); U.push((p.x*ux+p.z*uz)/l/3,(abs(Nn.y)>.9?p.z:p.y)/3); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.computeVertexNormals(); return g; }
  const zocalo=(a,b,y0,y1)=>caras([[[-a,y0,a],[a,y0,a],[b,y1,b],[-b,y1,b]],[[a,y0,a],[a,y0,-a],[b,y1,-b],[b,y1,b]],[[a,y0,-a],[-a,y0,-a],[-b,y1,-b],[b,y1,-b]],[[-a,y0,-a],[-a,y0,a],[-b,y1,b],[-b,y1,-b]],[[-b,y1,b],[b,y1,b],[b,y1,-b],[-b,y1,-b]]]);
  // pirámide que pasa de cuadrado a octógono (cuatro caras y cuatro triángulos en las esquinas) y el pilar de ocho lados
  function pilar(a,o,h1,h2){ const c=o*Math.tan(PI/8), L=[], R=(k,p)=>{ let [x,y,z]=p; for(let i=0;i<k;i++) [x,z]=[z,-x]; return [x,y,z]; }, T=[];
    for(let k=0;k<4;k++){ L.push([[-a,0,a],[a,0,a],[c,h1,o],[-c,h1,o]].map(p=>R(k,p)),[[a,0,a],[o,h1,c],[c,h1,o]].map(p=>R(k,p)),[[-c,h1,o],[c,h1,o],[c,h2,o],[-c,h2,o]].map(p=>R(k,p)),[[c,h1,o],[o,h1,c],[o,h2,c],[c,h2,o]].map(p=>R(k,p))); T.push(R(k,[-c,h2,o]),R(k,[c,h2,o])); }
    L.push(T); return caras(L); }

  const LZ=3.75, AL=[2.15,5.3];                                                                          // medio lado del zócalo, altos de la pirámide y del pilar
  // y=0: arriba del zócalo. `baja`: cuánto baja el zócalo del lado del frente (para repartir las placas)
  window.cristoFigura=(baja=1.7)=>{ const G=new THREE.Group(), M=mats(), add=(g,m,x=0,y=0,z=0)=>{ const o=new THREE.Mesh(g,m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; G.add(o); return o; };
    add(pilar(3.05,1.62,AL[0],AL[1]),M.cal);
    const g=add(new THREE.SphereGeometry(1.52,36,12,0,PI*2,0,PI/2),M.globo,0,AL[1],0); g.scale.y=.67; add(new THREE.CylinderGeometry(1.55,1.55,.07,36),M.globo,0,AL[1]+.03,0);
    // placas al frente (y algunas a los costados), la grande arrugada sobre la pirámide y el atril
    const hh=min(1.9,baja), PL=[[-3.2,.62,.8,1.0],[-2.2,.32,.95,1.25],[-.75,.3,1.05,.8],[.75,.28,.6,.42],[1.9,.3,.8,.55],[1.1,1.05,1.05,1.05],[2.9,.45,.5,.5],[2.3,1.1,.42,.32],[-1.2,1.25,.6,.6],[-3.25,1.45,.6,.45],[3.0,1.3,.55,.7],[0,1.35,.4,.35]];
    PL.forEach(([x,y,w,h],i)=>{ if(y+h/2<hh) add(new THREE.BoxGeometry(w,h,.05),M.placas[i%4],x,-y,LZ+.03); }); [[2.6,.5,.7,.6],[1.6,.42,.4,.5],[.7,.55,.6,.8],[-.6,.4,.45,.35],[1.7,1.1,.5,.45]].forEach(([z,y,w,h],i)=>{ if(y+h/2<hh) add(new THREE.BoxGeometry(.05,h,w),M.placas[(i+1)%4],LZ+.03,-y,z); });
    { const q=new THREE.PlaneGeometry(1.5,1.35,20,16), p=q.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i); p.setZ(i,.10+.05*sin(x*17+sin(y*4)*1.3)*exp(-x*x*3)+.03*sin(y*9+x*4)+.10*x*x); } q.computeVertexNormals(); const o=add(q,new THREE.MeshPhongMaterial({color:0x3f3826,specular:0x1c1810,shininess:12,side:THREE.DoubleSide}),-.95,.78,2.6); o.rotation.x=-Math.atan((3.05-1.62)/AL[0]); }
    { const o=add(new THREE.BoxGeometry(1.0,1.25,.16),M.placas[2],-.45,-min(hh,1.9)+.55,LZ+.42); o.rotation.x=-.42; }
    const fig=new THREE.Group(); fig.position.set(0,AL[1]+1.0,0); fig.scale.setScalar(ESC); for(const q of figura()){ const m=new THREE.Mesh(q,M.bron); m.castShadow=m.receiveShadow=true; fig.add(m); } G.add(fig); return G; };

  function bandera(x,z,m,dir){ const M=mats(), G=new THREE.Group(), y=heightAt(x,z), add=(g,k,X,Y,Z)=>{ const o=new THREE.Mesh(g,k); o.position.set(X,Y,Z); o.castShadow=true; o.receiveShadow=true; G.add(o); };
    add(new THREE.BoxGeometry(1.5,2.2,1.5),M.cal,0,-.85,0); add(new THREE.BoxGeometry(.9,.3,.9),M.cal,0,.4,0); add(new THREE.CylinderGeometry(.045,.07,7.4,8),M.asta,0,4.2,0);
    const g=new THREE.PlaneGeometry(2.7,1.8,18,6), p=g.attributes.position; g.translate(1.35,0,0); for(let i=0;i<p.count;i++){ const X=p.getX(i), k=X/2.7; p.setZ(i,sin(X*3.1)*.26*k); p.setY(i,p.getY(i)-k*k*.55-sin(X*2.6)*.06*k); } g.computeVertexNormals(); add(g,m,.05,6.85,0);
    G.position.set(x,y,z); G.rotation.y=dir; worldGroup.add(G); }

  window.cristoAndes=P=>{ if(!P) return; const rot=.95, H=LZ;                                              // mira al lado argentino, por donde sube el camino
    const c=Math.cos(rot), q=sin(rot), en=(x,z)=>[P.x+x*c+z*q,P.z-x*q+z*c];
    // el zócalo asoma 80 cm sobre el punto más alto de abajo, así la ladera no lo tapa
    let y=-1e9, lo=1e9; for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++){ const h=heightAt(...en(i*H/2,j*H/2)); lo=min(lo,h); y=max(y,h); } y+=.8; let fm=-1e9; for(let i=-2;i<=2;i++) fm=max(fm,heightAt(...en(i*H/2,H)));
    addBuilding(P.x,P.z,H*2-1.1,H*2-1.1,max(.2,y-heightAt(P.x,P.z)-.5),rot,0xe9e8e3,0xe9e8e3,false,1e9,false); const b=bList[bList.length-1]; b.hp=b.max=1e9;
    const G=cristoFigura(y-fm), M=mats(); G.position.set(P.x,y,P.z); G.rotation.y=rot; const base=new THREE.Mesh(zocalo(H+.02,H,lo-1.2-y,0),M.cal); base.castShadow=base.receiveShadow=true; G.add(base);
    worldGroup.add(G); G.updateMatrixWorld(true);
    const inv=new THREE.MeshBasicMaterial({visible:false}); for(const [r0,r1,h,yy] of [[1.75,3.6,2.15,1.07],[1.75,1.75,3.1,3.7],[.9,1.5,1,5.8],[.55,.75,5.8,9.2]]){ const m=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,8),inv); m.position.copy(G.localToWorld(new THREE.Vector3(0,yy,0))); worldGroup.add(m); m.updateMatrixWorld(true); osmHitoMs.push(m); }
    osmHitoMs.push(base);
    bandera(...en(9,10),M.cl,rot+.5); bandera(...en(-9,10),M.ar,rot+.5);                                       // como en la foto de espalda: Chile del lado de la cruz, Argentina del otro
    for(const r of bList) if(r!==b&&hypot(r.x-P.x,r.z-P.z)<170){ r.wall=0x6e625a; r.roof=0x3f9468; } };          // los refugios: piedra oscura y techo verde
})();
