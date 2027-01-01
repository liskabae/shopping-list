const CORE="core-43666b53c6",LIB="lib-4be22c3915",FILES=["app.webmanifest", "fonts/cormorant.woff2", "fonts/mono.woff2", "icon-180.png", "icon-192.png", "icon-512.png", "./"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CORE).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CORE&&k!==LIB)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||e.request.cache==="no-store"||u.origin!==location.origin)return;e.respondWith((async()=>await caches.match(e.request.mode==="navigate"?"./":e.request,{ignoreSearch:true})||fetch(e.request))())});
