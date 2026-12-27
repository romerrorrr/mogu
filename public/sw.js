// Public assets only. Never cache navigation HTML, auth, journals or profile requests.
const CACHE="mogu-public-photos-v2",OFFLINE="mogu-public-offline-v1";
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(OFFLINE);await c.add("/offline.html");await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const name of await caches.keys())if((name.startsWith("mogu-public-photos-")&&name!==CACHE)||(name.startsWith("mogu-public-offline-")&&name!==OFFLINE))await caches.delete(name);await self.clients.claim()})()));
self.addEventListener("fetch",e=>{
 const url=new URL(e.request.url);if(e.request.method!=="GET"||url.origin!==self.location.origin)return;
 if(e.request.mode==="navigate"){e.respondWith(fetch(e.request).catch(async()=> (await (await caches.open(OFFLINE)).match("/offline.html"))||Response.error()));return}
 if(!url.pathname.startsWith("/food/v2/"))return;
 e.respondWith((async()=>{const cache=await caches.open(CACHE),old=await cache.match(e.request);if(old)return old;const res=await fetch(e.request);if(res.ok&&res.headers.get("content-type")?.startsWith("image/")){await cache.put(e.request,res.clone());const keys=await cache.keys();if(keys.length>180)await Promise.all(keys.slice(0,keys.length-180).map(key=>cache.delete(key)))}return res})());
});
