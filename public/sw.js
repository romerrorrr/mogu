// Cache only static brand/offline assets and photos. No app HTML, auth, or personal data on disk.
const CACHE="mogu-public-photos-v2",OFFLINE="mogu-public-offline-v2";
const BOOT="__mogu_boot", SHOW_AFTER=450, giveUp=10000;
const handoffs=new Map();
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const c=await caches.open(OFFLINE);
 await c.addAll(["/offline.html","/mogu-wordmark-v2.png"]);
 await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 // Prevent a duplicate browser prefetch during the in-memory handoff.
 if(self.registration.navigationPreload)await self.registration.navigationPreload.disable().catch(()=>{});
 for(const name of await caches.keys())if((name.startsWith("mogu-public-photos-")&&name!==CACHE)||(name.startsWith("mogu-public-offline-")&&name!==OFFLINE))await caches.delete(name);
 await self.clients.claim();
})()));
const offline=async()=> (await (await caches.open(OFFLINE)).match("/offline.html"))||Response.error();
const network=e=>fetch(e.request);
function withDeadline(promise,ms){
 let id;
 return Promise.race([promise,new Promise(resolve=>{id=setTimeout(()=>resolve(null),ms)})]).finally(()=>clearTimeout(id));
}
function openingScreen(token){
 const next="/?"+BOOT+"="+token;
 return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#21483b"><title>mogu.</title>
 <style>html{background:#21483b;color:#faf8ef;color-scheme:light}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;font:15px -apple-system,BlinkMacSystemFont,sans-serif}main{text-align:center}.word{display:block;font-size:44px;font-weight:750;letter-spacing:-.055em;margin:0 auto 8px}.mask .word{font-size:0;width:150px;height:66px;background:#faf8ef;-webkit-mask:url(/mogu-wordmark-v2.png) center/contain no-repeat;mask:url(/mogu-wordmark-v2.png) center/contain no-repeat}a{color:inherit}</style></head>
 <body><main><span class="word">mogu.</span><span role="status">Opening your table…</span><noscript><p><a href="${next}">Open Mogu</a></p></noscript></main>
 <script>if(CSS.supports("mask-image","url(/mogu-wordmark-v2.png)")||CSS.supports("-webkit-mask-image","url(/mogu-wordmark-v2.png)"))document.documentElement.classList.add("mask");requestAnimationFrame(()=>requestAnimationFrame(()=>location.replace("${next}"+location.hash)))</script></body></html>`,
 {headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'"}});
}
self.addEventListener("fetch",e=>{
 const url=new URL(e.request.url);if(e.request.method!=="GET"||url.origin!==self.location.origin)return;
 if(e.request.mode==="navigate"){
  const token=url.searchParams.get(BOOT);
  if(url.pathname==="/"&&token&&[...url.searchParams].length===1&&/^[0-9a-f-]{36}$/.test(token)){
   const reused=handoffs.get(token);
   if(reused){
    handoffs.delete(token);
    e.respondWith(reused.then(res=>res||offline()));
   }else{
    e.respondWith(withDeadline(network(e).catch(()=>null),giveUp).then(res=>res||offline()));
   }
  }else if(url.pathname==="/"&&!url.search&&self.crypto?.randomUUID){
   // For public root only: use the same in-flight response after showing a
   // self-contained jade screen. No delay when the root returns quickly.
   const pending=withDeadline(fetch(e.request,{credentials:"omit"}).catch(()=>null),giveUp);
   e.waitUntil(pending.then(()=>{}));
   e.respondWith((async()=>{
    let timer;
    const result=await Promise.race([pending,new Promise(resolve=>{timer=setTimeout(()=>resolve("slow"),SHOW_AFTER)})]);
    clearTimeout(timer);
    if(result!=="slow")return result||offline();
    const id=self.crypto.randomUUID();
    handoffs.set(id,pending);
    setTimeout(()=>handoffs.delete(id),giveUp+1000);
    return openingScreen(id);
   })());
  }else{
   // Preserve checkout/sign-in paths and all query parameters verbatim.
   e.respondWith(network(e).catch(offline));
  }
  return;
 }
 if(url.pathname==="/mogu-wordmark-v2.png"&&!url.search){
  e.respondWith((async()=>(await (await caches.open(OFFLINE)).match("/mogu-wordmark-v2.png"))||fetch(e.request))());
  return;
 }
 if(!url.pathname.startsWith("/food/v2/"))return;
 e.respondWith((async()=>{const cache=await caches.open(CACHE),old=await cache.match(e.request);if(old)return old;const res=await fetch(e.request);if(res.ok&&res.headers.get("content-type")?.startsWith("image/")){await cache.put(e.request,res.clone());const keys=await cache.keys();if(keys.length>180)await Promise.all(keys.slice(0,keys.length-180).map(key=>cache.delete(key)))}return res})());
});
