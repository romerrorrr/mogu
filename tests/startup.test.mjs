import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../public/sw.js',import.meta.url),'utf8');
const root='https://mogu.test';
const uuid='6b053150-7ade-417e-b13a-24ffab234a92';
function fixture(fetch){
 const listeners={};const installed=[];
 const cache={addAll:async xs=>installed.push(...xs),match:async path=>path==='/offline.html'?new Response('Offline fallback'):undefined};
 vm.runInNewContext(source,{URL,Response,fetch,caches:{open:async()=>cache,keys:async()=>[]},self:{location:{origin:root},crypto:{randomUUID:()=>uuid},addEventListener:(n,cb)=>{listeners[n]=cb},registration:{},skipWaiting:async()=>{},clients:{claim:async()=>{}}},setTimeout:(cb,n)=>setTimeout(cb,n===450?8:n===10000?100:15),clearTimeout});
 return {
  open(path,init={}){
   let p;listeners.fetch({request:{url:root+path,method:'GET',mode:'navigate',...init},waitUntil(){},respondWith(v){p=v}});return p;
  },
  async install(){let p;listeners.install({waitUntil(v){p=v}});await p;return installed;}
 };
}
test('the worker puts only the public offline page and wordmark into the startup cache', async()=>{
 const f=fixture(()=>{throw new Error('unexpected network')});
 assert.deepEqual(Array.from(await f.install()),['/offline.html','/mogu-wordmark-v2.png']);
});
test('a fast launch goes straight to the actual app',async()=>{
 const f=fixture(async()=>new Response('Mogu Today'));
 assert.equal(await (await f.open('/')).text(),'Mogu Today');
});
test('the jade screen paints during a slow cold navigation without asking the network twice',async()=>{
 let resolveNetwork;
 let calls=0;
 const f=fixture((req,opts)=>{calls++;assert.equal(opts.credentials,'omit');return new Promise(resolve=>{resolveNetwork=resolve});});
 const first=await f.open('/');
 const shell=await first.text();
 assert.equal(first.headers.get('cache-control'),'no-store');
 assert.match(shell,/#21483b/);
 assert.match(shell,/<img class="wordmark" src="data:image\/png;base64,[^"]+" width="360" height="159" alt="Mogu"/);
 assert.doesNotMatch(shell,/Opening your table|Loading your table|role="status"/i);
 assert.match(first.headers.get('content-security-policy'),/img-src data:/);
 const mark=Buffer.from(/data:image\/png;base64,([^"]+)/.exec(shell)[1],'base64');
 assert.equal(mark.readUInt32BE(16),360);
 assert.equal(mark.readUInt32BE(20),159);
 assert.ok(shell.includes('/?__mogu_boot='+uuid)&&shell.includes('+location.hash'));
 const resumed=f.open('/?__mogu_boot='+uuid);
 resolveNetwork(new Response('Fresh Mogu Today'));
 assert.equal(await (await resumed).text(),'Fresh Mogu Today');
 assert.equal(calls,1);
});
test('authentication links and offline errors preserve existing behavior',async()=>{
 const f=fixture(async(req,opts)=>{
  const url=new URL(req.url);
  if(url.searchParams.has('code')){assert.equal(opts,undefined);return new Response('Auth callback');}
  throw Error('Network unavailable');
 });
 assert.equal(await (await f.open('/?code=synthetic-auth-code')).text(),'Auth callback');
 assert.equal(await (await f.open('/')).text(),'Offline fallback');
});
