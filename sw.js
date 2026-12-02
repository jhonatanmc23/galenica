/* Galénica · modo sin internet: guarda la plataforma en el equipo para abrirla sin conexión */
const V='gal-v1';
const PRE=['/','/index.html','/ingenieria.html','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(V).then(c=>Promise.all(PRE.map(u=>fetch(new Request(u,{mode:u[0]==='/'?'same-origin':'no-cors'})).then(r=>c.put(u,r)).catch(()=>{})))).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
const guardar=(r,res)=>{ if(res&&(res.ok||res.type==='opaque')){ const cp=res.clone(); caches.open(V).then(c=>c.put(r,cp)); } return res; };
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return; const u=new URL(r.url);
  if(u.origin===location.origin){
    const red=fetch(r).then(res=>guardar(r,res));
    const espera=new Promise(ok=>setTimeout(ok,4000)).then(()=>caches.match(r,{ignoreSearch:true}));
    e.respondWith(Promise.race([red,espera]).then(x=>x||red).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('/index.html'):Response.error()))));
  } else if(/(^|\.)(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>guardar(r,res))));
  }
});
