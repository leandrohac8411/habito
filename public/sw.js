const name='habito-novo-v3';
const shell=['/','/style.css','/app.js','/icons.js','/bible-data.js','/sync-model.js','/cloud-sync.js','/firebase-config.js','/assets/coast.jpg','/assets/wheat.jpg','/assets/icon.png','/manifest.webmanifest','/bible/v1/translations.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('habito-novo-')&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/__/auth/'))return;
// Livros da Bíblia ficam só no IndexedDB (bible-data.js), para não duplicar o corpus; o SW não os intercepta.
if(u.pathname.startsWith('/bible/v1/')&&!u.pathname.endsWith('/translations.json'))return;
e.respondWith((async()=>{const c=await caches.open(name);try{const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}catch{return await c.match(e.request)||new Response('Sem conexão. Conteúdo ainda não armazenado.',{status:503})}})())});
