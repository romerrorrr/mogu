import test from "node:test";
import assert from "node:assert/strict";
import {isTodaySnapshot,isMissingSnapshot} from "../lib/today.ts";
import {wholeWeek} from "../lib/catalog.ts";
test("one response supplies the profile, choices, history and weekly menu before cards render",()=>{
 const date="2026-12-28";
 const snapshot={profile:{city:"Zhuhai",choice:{[date+"Lunch"]:"har"},avoid:"mariscos"},entries:[],choices:{[date+"Lunch"]:"salmon-avocado-bowl"},weeks:{[date]:{[date+"Lunch"]:"l5"}}};
 assert.ok(isTodaySnapshot(snapshot));
 const p={...snapshot.profile,choice:{...snapshot.profile.choice,...snapshot.choices},seedChoice:snapshot.weeks[date]};
 assert.equal(wholeWeek(date,snapshot.entries,0,p).Lunch[date][0].id,"salmon-avocado-bowl");
 assert.equal(isTodaySnapshot({...snapshot,weeks:undefined}),false);
 assert.equal(isTodaySnapshot({...snapshot,choices:[]}),false);
});
test("only a rolling deployment without the RPC uses the previous read path",()=>{
 assert.ok(isMissingSnapshot({code:"PGRST202"}));
 assert.ok(isMissingSnapshot({code:"42883"}));
 assert.equal(isMissingSnapshot({code:"42501"}),false);
 assert.equal(isMissingSnapshot(null),false);
});

import {currentTodayPreview,saveTodayPreview} from "../lib/today-preview.ts";
function memory(){
 const data=new Map();
 return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
}
test("Today preview keeps only up to six dish IDs, replacing yesterday's preview",()=>{
 const store=memory(),date="2026-12-28",uid="account-a";
 const meals={Lunch:"salmon-avocado-bowl",Dinner:"long",Treat:"sweet-potato"};
 saveTodayPreview(store,uid,date,{...meals,notes:"private",weight:73,profile:{city:"Zhuhai"}});
 assert.deepEqual(currentTodayPreview(store,uid,date,()=>true),{uid,date,meals});
 assert.ok(Buffer.byteLength([...store.data.values()][0])<1024);
 saveTodayPreview(store,uid,"2026-12-29",{Lunch:"long"});
 assert.equal(store.data.size,1);
 assert.deepEqual(currentTodayPreview(store,uid,"2026-12-29",()=>true)?.meals,{Lunch:"long"});
});
test("a different day, account, or sign-out cannot read another menu",()=>{
 for(const [viewer,now] of [["account-a","2026-12-29"],["account-b","2026-12-28"],[null,"2026-12-28"]]){
  const store=memory();saveTodayPreview(store,"account-a","2026-12-28",{Lunch:"long"});
  assert.equal(currentTodayPreview(store,viewer,now,()=>true),null);
  assert.equal(store.data.size,0);
 }
});
test("invalid or removed dishes and unavailable storage do not break Today",()=>{
 const store=memory(),date="2026-12-28";
 saveTodayPreview(store,"a",date,{Lunch:"long",Dinner:"removed",Breakfast:"<unsafe>"});
 assert.deepEqual(currentTodayPreview(store,"a",date,id=>id==="long")?.meals,{Lunch:"long"});
 const fail=()=>{throw Error("storage denied")};
 assert.equal(currentTodayPreview({getItem:fail,removeItem:fail}, "a",date,()=>true),null);
 assert.doesNotThrow(()=>saveTodayPreview({setItem:fail}, "a",date,{Lunch:"long"}));
});
