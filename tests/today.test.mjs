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
