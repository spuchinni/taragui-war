// Idioma (pedido de Sebastián para CrazyGames: el juego tiene que arrancar en inglés). El juego está escrito en español;
// en vez de tocar cada texto del código, se traduce al mostrarse:
//  · los textos de la página (nodos de texto y los atributos title/placeholder/aria-label) con un MutationObserver;
//  · lo que se dibuja en canvas (minimapa, mira, carteles) envolviendo fillText/strokeText/measureText;
//  · alert/confirm/prompt y el título de la pestaña.
// El diccionario está en js/idioma-en.js: claves en español → inglés. Una clave con {} es un molde: "Recarga {} s" atrapa
// "Recarga 3.4 s"; cada parte atrapada se traduce también (así "Blanco: {}" traduce el nombre si está en el diccionario).
// En la salida, {} toma las partes en orden y {0} {1}… por número (para cambiar el orden en inglés).
// Idioma: tw2_lang (Ajustes → Idioma), ?lang=en|es; si no hay: según el navegador (en CrazyGames, el locale del SDK; si no, inglés).
// I18N.miss junta lo que se mostró sin traducir (para ir completando el diccionario).
(function(){
  let L=null; try{ L=localStorage.getItem('tw2_lang'); }catch(e){}
  const q=location.search.match(/[?&]lang=(es|en)\b/); if(q) L=q[1];
  // sin elección guardada: el idioma del navegador; si no se sabe, inglés en CrazyGames y español en la web.
  // En CrazyGames, crazy.js después compara con el locale del SDK (requisito: usar systemInfo.locale y caer en inglés).
  const AUTO=L!=='es'&&L!=='en';
  if(AUTO){ const nl=navigator.language||(window.PLATAFORMA&&PLATAFORMA.id!=='web'?'en':'es'); L=/^es\b/i.test(nl)?'es':'en'; }
  const D=new Map(), P=[], cache=new Map(), miss=new Set();
  // gen: sube cada vez que llega diccionario; si la página ya se recorrió (en el paquete de CrazyGames idioma.js corre al final del body,
  // antes que idioma-en.js), se vuelve a recorrer en el próximo cuadro: si no, los textos fijos del HUD quedaban en español.
  let gen=0, started=false, againQ=false;
  function again(){ gen++; if(!started||againQ) return; againQ=true; setTimeout(()=>{ againQ=false; walk(document.body); },0); }
  const norm=s=>s.replace(/\s+/g,' ').trim();
  const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const ES_HINT=/[áéíóúñ¿¡]|\b(el|la|los|las|de|del|que|con|para|por|una?|tu|tus|sin|más|está|hay|punto|tanque|cañón)\b/i;
  function addPat(k,v){ const parts=k.split('{}'); if(parts.join('').replace(/[^A-Za-zÁÉÍÓÚáéíóúñÑ]/g,'').length<3) return;
    P.push({re:new RegExp('^'+parts.map(esc).join('([\\s\\S]+?)')+'$'),v,n:parts.length-1,lit:parts.join('').length}); }
  function fill(v,caps){ let i=0; return v.replace(/\{(\d*)\}/g,(m,d)=>{ const c=caps[d===''?i++:+d]; return c==null?'':tr(c); }); }
  const WD=[];
  function split(core){
    let mm=core.match(/^([·•,.:;()\-–—+▲▼\uE001-\uE0FF]+\s*)([\s\S]+)$/); if(mm){ const t=tr(mm[2]); if(t!==mm[2]) return mm[1]+t; }      // "· Soldado"
    mm=core.match(/^([\s\S]+?)(\s*[:.;,…]+)$/); if(mm){ const t=tr(mm[1]); if(t!==mm[1]) return t+mm[2]; }                     // "Motor 3D:"
    mm=core.match(/^([\s\S]+?)(\s*[:,.;)]?\s*[+\-]?[\d.,]+\s*(%|s|m|km\/h|PI|XP)?[.)]?)$/); if(mm&&/[A-Za-zÁÉÍÓÚáéíóúñÑ]/.test(mm[1])){ const t=tr(mm[1]); if(t!==mm[1]) return t+mm[2]; }   // "Aliados 400"
    for(const sep of [' · ',' — ',', ',' / ']){ if(!core.includes(sep)) continue; const a=core.split(sep); let ch=false;
      const b=a.map(x=>{ const y=tr(x); if(y!==x) ch=true; return y; }); if(ch) return b.join(sep); }
    const pm=core.match(/^(.+?) \((.+)\)$/); if(pm){ const a=tr(pm[1]), b=tr(pm[2]); if(a!==pm[1]||b!==pm[2]) return a+' ('+b+')'; }
    return null; }
  function tr(s){ if(L!=='en'||s==null) return s; s=String(s); if(!/[A-Za-zÁÉÍÓÚáéíóúñÑ]/.test(s)) return s;
    const hit=cache.get(s); if(hit!==undefined) return hit;
    const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/), core=norm(m[2]); let r=D.get(core);
    if(r==null) for(const p of P){ const x=p.re.exec(core); if(x){ r=fill(p.v,x.slice(1)); break; } }        // P va de más texto fijo a menos: gana el molde más específico
    if(r==null) r=split(core);                                    // "Argentina · Medio · BR 3.7": se traduce cada parte
    if(r==null&&WD.length){ let w=core; for(const [re,v] of WD) w=w.replace(re,v); if(w!==core) r=w; }   // glosario de términos sueltos
    if(r==null){ r=core; if(ES_HINT.test(core)&&miss.size<3000) miss.add(core); }
    r=m[1]+r+m[3]; if(cache.size>8000) cache.clear(); cache.set(s,r); return r; }
  const I18N={lang:L,auto:AUTO,miss,t:tr,
    add(o){ if(L!=='en') return; for(const k in o){ const v=o[k]; if(k.includes('{}')) addPat(k,v); else D.set(norm(k),v); } P.sort((a,b)=>b.lit-a.lit); cache.clear(); again(); },
    words(o){ if(L!=='en') return; for(const k in o) WD.push([new RegExp('(^|[^A-Za-zÁÉÍÓÚáéíóúñÑ])'+esc(k)+'(?=$|[^A-Za-zÁÉÍÓÚáéíóúñÑ])','g'),'$1'+o[k]]); WD.sort((a,b)=>b[0].source.length-a[0].source.length); cache.clear(); again(); },
    set(l){ try{ localStorage.setItem('tw2_lang',l); }catch(e){} location.reload(); } };
  window.I18N=I18N; window.LANG=L; window.tr=tr;
  if(L!=='en') return;
  document.documentElement.lang='en';
  // ---- página ----
  const SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,CODE:1};
  const ATTR=['title','placeholder','aria-label'];
  function tNode(n){ if(n.__tr===n.data&&n.__g===gen) return; n.__g=gen; const p=n.parentNode; if(!p||SKIP[p.nodeName]||(p.closest&&p.closest('[data-notr]'))) return;
    const o=n.data, r=tr(o); n.__tr=r; if(r!==o) n.data=r; }
  function tAttr(el){ for(const a of ATTR){ const v=el.getAttribute&&el.getAttribute(a); if(v&&(el['__a'+a]!==v||el['__g'+a]!==gen)){ el['__g'+a]=gen; const r=tr(v); el['__a'+a]=r; if(r!==v) el.setAttribute(a,r); } } }
  function walk(root){ if(root.nodeType===3){ tNode(root); return; } if(root.nodeType!==1||SKIP[root.nodeName]) return; tAttr(root);
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT); let n;
    while((n=w.nextNode())){ if(n.nodeType===3) tNode(n); else tAttr(n); } }
  const mo=new MutationObserver(list=>{ for(const m of list){
      if(m.type==='characterData') tNode(m.target);
      else if(m.type==='attributes') tAttr(m.target);
      else for(const n of m.addedNodes) walk(n); } });
  function start(){ started=true; walk(document.body); mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR}); }
  if(document.body) start(); else document.addEventListener('DOMContentLoaded',start);
  // la ilustración de la portada tiene el subtítulo dibujado: en inglés va img/portada-en.jpg ("Steel Front")
  const ART=/portada-nueva\.jpg/;
  function swapArt(root){ if(root.querySelectorAll) for(const im of root.querySelectorAll('img')) if(ART.test(im.getAttribute('src')||'')) im.src=im.getAttribute('src').replace(ART,'portada-en.jpg');
    if(root.style&&ART.test(root.style.backgroundImage||'')) root.style.backgroundImage=root.style.backgroundImage.replace(ART,'portada-en.jpg'); }
  function swapCss(){ for(const sh of document.styleSheets){ let R; try{ R=sh.cssRules; }catch(e){ continue; }
      for(const r of R||[]) if(r.style&&ART.test(r.style.backgroundImage||r.style.background||'')){ r.style.backgroundImage=(r.style.backgroundImage||'').replace(/portada-nueva\.jpg/g,'portada-en.jpg'); } } }
  const boot=()=>{ swapCss(); swapArt(document.body); const b=document.getElementById('boot'); if(b) swapArt(b); };
  if(document.readyState!=='loading') boot(); else document.addEventListener('DOMContentLoaded',boot);
  window.addEventListener('load',swapCss);
  new MutationObserver(l=>{ for(const m of l) for(const n of m.addedNodes) if(n.nodeType===1){ swapArt(n); if(n.matches&&n.matches('img')&&ART.test(n.getAttribute('src')||'')) n.src=n.getAttribute('src').replace(ART,'portada-en.jpg'); } }).observe(document.documentElement,{childList:true,subtree:true});
  // título de la pestaña
  const td=Object.getOwnPropertyDescriptor(Document.prototype,'title');
  if(td&&td.set) Object.defineProperty(document,'title',{get(){ return td.get.call(this); },set(v){ td.set.call(this,tr(v)); },configurable:true});
  document.addEventListener('DOMContentLoaded',()=>{ document.title=document.title; });
  // ---- canvas ----
  const C=CanvasRenderingContext2D.prototype;
  for(const k of ['fillText','strokeText','measureText']){ const f=C[k]; C[k]=function(t,...a){ return f.call(this,tr(t),...a); }; }
  // ---- cuadros de diálogo ----
  for(const k of ['alert','confirm','prompt']){ const f=window[k]; window[k]=function(t,...a){ return f.call(window,tr(t),...a); }; }
})();
