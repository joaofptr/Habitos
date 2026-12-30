// Guarda a app no aparelho para abrir sem internet. Os hábitos ficam à parte, no próprio browser.
const C='habitos-2',F=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('habitos-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
const saved=()=>caches.open(C).then(c=>c.match(r,{ignoreSearch:true}));
// Rede primeiro, para receber atualizações; se falhar ou demorar mais de 3 segundos, usa a cópia guardada.
const net=fetch(r.url,{cache:'no-cache'}).then(async x=>{if(x.ok)await(await caches.open(C)).put(r,x.clone());return x});
e.waitUntil(net.catch(()=>{}));
const slow=new Promise(ok=>setTimeout(ok,3000)).then(saved);
e.respondWith(Promise.race([net.then(async x=>x.ok?x:await saved()||x),slow.then(x=>x||net)]).catch(async()=>await saved()||Response.error()))});
