/* ---------- Tanques livianos de lejos (28/12/2026, pedido de Sebastián: rendimiento) ----------
   Los tanques rehechos tienen 50–75 mil triángulos. De lejos, un tornillo o el canto de una chapa mide menos de un píxel: se dibuja igual pero no se ve.
   Cada malla unida (fusion.js) guarda versiones livianas que son solo otra lista de triángulos sobre los mismos vértices (como huesos.js con la gente):
   los vértices que caen en el mismo cubito se juntan y los triángulos que quedan sin superficie se van. El cubito mide alrededor de un píxel (1080p) a esa distancia:
     nivel 1: 2,5 cm desde 24 m · nivel 2: 5 cm desde 48 m · nivel 3: 10 cm desde 95 m · nivel 4: 20 cm desde 190 m
   (corregido por el zoom, la resolución y LODK de fluidez.js). Se juntan solo vértices de la misma pieza, para que las que saltan (danos.js) no estiren a las vecinas.
   Se calculan de a poco (~1 ms por cuadro) y se comparten entre los tanques iguales. LIVIANOS.on=false lo apaga. */
const LIVIANOS={on:true,D:[24,48,95,190],C:[.025,.05,.1,.2],min:300,hechas:0,ms:0,max:0};
(()=>{
  if(typeof lodUpdate!=='function'||!window.mergePartsTW) return;
  const cache=new Map(), cola=[];
  // lista de triángulos con los vértices de cada pieza juntados en cubitos de lado c
  function aliviar(g,c){ const P=g.attributes.position.array, N=g.attributes.normal.array, I=g.userData.lvB.array, nv=P.length/3, rep=new Uint32Array(nv), cel=new Uint32Array(nv), k=1/c;
    const T=g.userData.partes||[0]; let id=0;
    for(let q=0;q<T.length;q++){ const a=T[q], b=q+1<T.length?T[q+1]:nv, C=new Map(), R=new Map();
      for(let i=a;i<b;i++){ const j=i*3, x=P[j],y=P[j+1],z=P[j+2], ck=((Math.round(x*k)+1024)*2048+Math.round(y*k)+1024)*2048+Math.round(z*k)+1024; let e=C.get(ck); if(!e){ e=[id++,x,y,z]; C.set(ck,e); } cel[i]=e[0];
        const nk=e[0]*27+(Math.round(N[j]*1.2)+1)*9+(Math.round(N[j+1]*1.2)+1)*3+Math.round(N[j+2]*1.2)+1, d=(x-e[1])**2+(y-e[2])**2+(z-e[3])**2, r=R.get(nk);   // el vértice que representa: el más cercano al primero del cubito, así los cantos siguen cerrados
        if(!r) R.set(nk,{i,d}); else if(d<r.d){ r.i=i; r.d=d; } rep[i]=nk; }
      for(let i=a;i<b;i++) rep[i]=R.get(rep[i]).i; }
    const out=new (nv>65535?Uint32Array:Uint16Array)(I.length), V=new Set(); let n=0;
    for(let i=0;i<I.length;i+=3){ const a=cel[I[i]], b=cel[I[i+1]], d=cel[I[i+2]]; if(a===b||b===d||a===d) continue;
      const m=Math.min(a,b,d), s=m===a?[b,d]:m===b?[d,a]:[a,b], key=(m*id+s[0])*id+s[1]; if(id<200000){ if(V.has(key)) continue; V.add(key); }   // repetidos con la misma cara (las dos caras de una chapa fina quedan)
      out[n++]=rep[I[i]]; out[n++]=rep[I[i+1]]; out[n++]=rep[I[i+2]]; }
    return n?new THREE.BufferAttribute(out.slice(0,n),1):null; }
  function firma(g,k){ const P=g.attributes.position.array; let h=0; for(let i=0;i<P.length;i+=5) h=(h*31+Math.round(P[i]*500))|0; return k+'|'+P.length+'|'+g.index.count+'|'+h; }
  function preparar(t){ const L=[]; t.root.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||!(o.userData.merged||o.userData.skW)) return; const g=o.geometry; if(!g.index||!g.attributes.normal) return; const u=g.userData;
      if(!u.lvB){ if(g.index.count/3<LIVIANOS.min) return; u.lvB=g.index; u.lvK=firma(g,t.key||'');
        const d0=g.dispose; g.dispose=function(){ this.setIndex(u.lvB); return d0.call(this); }; }   // las listas livianas son compartidas: no se borran con este tanque
      L.push(g); }); return L; }
  function poner(g,lv){ const u=g.userData; let q=null; for(let l=lv;l>0;l--){ const k=u.lvK+'|'+l; if(cache.has(k)){ q=cache.get(k); if(!q) q=u.lvB; break; } if(l===lv&&!cola.some(e=>e.k===k)) cola.push({k,g,l}); }
    q=q||u.lvB; if(g.index!==q) g.setIndex(q); return cache.has(u.lvK+'|'+lv)||!lv; }
  function nivel(d,v){ const D=LIVIANOS.D; let l=0; while(l<4&&d>=D[l]*(l<v?.92:1)) l++; return l; }   // vuelve un poco antes, para que no titile en el borde
  const _lu=lodUpdate; lodUpdate=function(dt){ const r=_lu.apply(this,arguments); if(!LIVIANOS.on&&!LIVIANOS.puesto) return r; LIVIANOS.puesto=LIVIANOS.on;
    const cp=camera.position, z=Math.min(1,camera.fov/60)/(window.LODK||1)*clamp(1080/Math.max(1,renderer.domElement.height),.5,1.6);
    // z achica la distancia con zoom; con más resolución se ve más detalle, con menos, menos
    for(const t of tanks){ if(!t.root||!t._lod) continue; let S=t._lv; if(!S||S.de!==t._lod.det) S=t._lv={de:t._lod.det,L:preparar(t),v:S?S.v:0,ok:false};
      const v=!LIVIANOS.on||t===player?0:nivel(t.pos.distanceTo(cp)*z,S.v); if(v===S.v&&S.ok) continue; S.v=v; S.ok=true; for(const g of S.L) if(!poner(g,v)) S.ok=false; }
    for(let gasto=0;cola.length&&gasto<1.2;){ const e=cola.shift(), t0=performance.now(); let q=null; try{ q=aliviar(e.g,LIVIANOS.C[e.l-1]); }catch(x){ console.warn('livianos',x); } cache.set(e.k,q); const m=performance.now()-t0; gasto+=m; LIVIANOS.hechas++; LIVIANOS.ms+=m; LIVIANOS.max=Math.max(LIVIANOS.max,m); }
    return r; };
  // copia de la malla con todos los triángulos, para la cámara de impacto (comparte los vértices)
  window.mallaEntera=g=>{ const u=g.userData; if(!u||!u.lvB) return g; if(!u.lvE){ const e=u.lvE=new THREE.BufferGeometry(); for(const k in g.attributes) e.setAttribute(k,g.attributes[k]); e.setIndex(u.lvB); e.boundingSphere=g.boundingSphere; e.boundingBox=g.boundingBox; e.userData={}; } return u.lvE; };
  LIVIANOS.aliviar=aliviar; LIVIANOS.cola=cola; LIVIANOS.cache=cache;
})();
