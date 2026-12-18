const CACHE='rohr-app-1.4';
const base=self.registration.scope;
const url=name=>new URL(name,base).href;
const assets=['index.html','manifest.json','icon.png','icon-192.png','icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(assets.map(name=>new Request(url(name),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()) if(key.startsWith('rohr-app-')&&key!==CACHE) await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||!u.href.startsWith(base))return;
 if(req.mode==='navigate'){
 event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(url('index.html'))||fetch(req);})());
 }else if(assets.some(name=>u.pathname===new URL(name,base).pathname)){
 event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(u.href,{ignoreSearch:true})||fetch(req);})());
 }
});
