// Juego sin conexión (service worker). La primera vez que se abre con internet guarda todo el juego en el navegador
// (lista en offline.json, la arma version.sh); después anda sin conexión: batallas con bots, campaña, tutorial.
// version.sh cambia V en cada versión: el navegador baja el service worker nuevo, guarda la versión nueva y borra la vieja.
const V='20270102-0510', CACHE='tw-'+V;

// Sin robarle internet ni disco a la intro (30/12/2026): espera, baja de a dos, y lo que no cambió desde la versión anterior (offline-h.json) lo copia de lo guardado.
const pausa=ms=>new Promise(f=>setTimeout(f,ms));
self.addEventListener('install',e=>{ self.skipWaiting();
  e.waitUntil((async()=>{ const viejas=(await caches.keys()).filter(k=>k.startsWith('tw-')&&k!==CACHE).sort(), va=viejas.length?await caches.open(viejas[viejas.length-1]):null;
    await pausa(va?30000:3000);
    const c=await caches.open(CACHE), J=async(u,o)=>{ const r=await fetch(u,o); return r.json(); };
    const L=await J('offline.json?v='+V,{cache:'no-store'}).catch(()=>[]), H=await J('offline-h.json?v='+V,{cache:'no-store'}).catch(()=>({}));
    const H0=va?await va.match('offline-h.json').then(r=>r?r.json():{}).catch(()=>({})):{}, sin=u=>u.split('?')[0];
    let i=0; const uno=async()=>{ while(i<L.length){ const u=L[i++]; if(await c.match(u)) continue;
        try{ const h=H[sin(u)], v=va&&h&&h===H0[sin(u)]&&await va.match(u,{ignoreSearch:true}); if(v) await c.put(u,v); else await c.add(new Request(u,{cache:'no-cache'})); }catch(_){} } };
    await Promise.all([uno(),uno()]);   // si falta un archivo no se pierde todo lo demás
    await c.put('offline-h.json',new Response(JSON.stringify(H)));
  })()); });

self.addEventListener('activate',e=>{ e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k.startsWith('tw-')&&k!==CACHE) await caches.delete(k);
  await self.clients.claim(); })()); });

const guardar=(req,res)=>{ if(res&&(res.ok||res.type==='opaque')){ const r=res.clone(); caches.open(CACHE).then(c=>c.put(req,r)); } return res; };

self.addEventListener('fetch',e=>{ const req=e.request; if(req.method!=='GET') return;
  const u=new URL(req.url), local=u.origin===location.origin;
  if(local&&/\/panel\//.test(u.pathname)) return;                               // el panel de estadísticas va aparte
  if(local&&/\/version\.json$/.test(u.pathname)) return;                       // siempre de la red (aviso de versión nueva)
  if(local&&(req.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname))){    // la página: de la red si hay, si no la guardada
    e.respondWith(fetch(req).then(r=>guardar(req,r)).catch(async()=>
      (await caches.match(req,{ignoreSearch:true}))||(await caches.match('index.html'))||(await caches.match('./'))));
    return; }
  if(!local&&!/fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com\/firebasejs/.test(u.href)) return; // red (Firebase, PeerJS…)
  // scripts, sonidos, imágenes, mapas: lo guardado primero; si no está, de la red y se guarda
  e.respondWith((async()=>{ const hit=await caches.match(req); if(hit) return hit;
    try{ return guardar(req,await fetch(req)); }
    catch(err){ const viejo=await caches.match(req,{ignoreSearch:true}); if(viejo) return viejo; throw err; } })());
});
