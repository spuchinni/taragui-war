// Fotitos de los tanques ya hechas (img/mini/<clave>.webp). Correr cuando se agrega o cambia un tanque:
//   python3 -m http.server 8772 --bind 127.0.0.1 &   y   node herramientas/miniaturas/hacer.js [clave ...]   (sin claves: todas). Reescribe también js/mini-lista.js.
const {chromium}=require('playwright'), fs=require('fs'), path=require('path'), R=path.join(__dirname,'../..'), D=path.join(R,'img/mini');
(async()=>{ const [n,de]=(process.env.PARTE||'0/1').split('/').map(Number), pide=process.argv.slice(2), b=await chromium.launch(), p=await b.newPage({viewport:{width:320,height:180}});
  await p.goto((process.env.URL_JUEGO||'http://localhost:8772/')+'?mini=0',{waitUntil:'commit'}); await p.waitForFunction(()=>typeof state!=='undefined'&&state==='intro',null,{timeout:90000});
  await p.evaluate(()=>{ LISTO.on=false; const v=document.getElementById('iVid'); if(v){ v.onended=v.onerror=null; v.pause(); v.removeAttribute('src'); v.load(); } mini.cola.length=0; miniInit(); });
  const todas=await p.evaluate(()=>Object.keys(VEH)), L=pide.length?pide:todas.filter((k,i)=>i%de===n); let kb=0;
  for(const k of L){ const u=await p.evaluate(k=>{ try{ return miniDibujar(k); }catch(e){ return 'ERR '+e.message; } },k); if(!/^data:image\/webp/.test(u)){ console.log('sin foto',k,u.slice(0,90)); continue; } const B=Buffer.from(u.split(',')[1],'base64'); kb+=B.length/1024; fs.writeFileSync(path.join(D,k+'.webp'),B); }
  console.log(L.length,'fotos',Math.round(kb),'KB'); await b.close();
  const H=todas.filter(k=>fs.existsSync(path.join(D,k+'.webp'))); fs.writeFileSync(path.join(R,'js/mini-lista.js'),'/* Tanques con la foto ya hecha en img/mini (lo escribe herramientas/miniaturas/hacer.js) */\nconst MINI_LISTA=new Set('+JSON.stringify(H.join(' '))+'.split(\' \'));\n');
})();
