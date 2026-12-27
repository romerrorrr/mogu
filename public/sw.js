// Photo-only cache. Never cache navigation, Supabase requests or personal data.
const CACHE="mogu-public-photos-v2";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith("mogu-public-photos-")&&name!==CACHE)await caches.delete(name);await self.clients.claim()})()));
self.addEventListener("fetch",e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=="GET"||url.origin!==self.location.origin||!url.pathname.startsWith("/food/v2/"))return;
 e.respondWith((async()=>{const cache=await caches.open(CACHE),old=await cache.match(e.request);if(old)return old;const res=await fetch(e.request);if(res.ok&&res.headers.get("content-type")?.startsWith("image/")){await cache.put(e.request,res.clone());const keys=await cache.keys();if(keys.length>180)await Promise.all(keys.slice(0,keys.length-180).map(key=>cache.delete(key)))}return res})());
});
