import test from 'node:test';
import assert from 'node:assert/strict';
import {dishes, slots, weekDates,options} from '../lib/catalog.ts';
test('week starts Monday and includes all seven days',()=>assert.deepEqual(weekDates('2026-12-27'),['2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25','2026-12-26','2026-12-27']));
test('each slot returns up to three distinct applicable options',()=>{for(const slot of slots){const result=options('2026-12-27',slot,[]);assert.equal(result.length,3);assert.equal(new Set(result.map(d=>d.id)).size,result.length);assert.ok(result.every(d=>d.slot===slot));}});
test('past negative feedback reduces priority',()=>{const date='2026-12-27',slot='Lunch';const first=options(date,slot,[])[0];const feedback={id:'sample',date:'2026-12-26',slot,dishId:first.id,name:first.name,rating:'Not for me',notes:''};assert.notEqual(options(date,slot,[feedback])[0].id,first.id)});
test('future feedback does not alter past plans',()=>{const initial=options('2026-12-27','Lunch',[]);const feedback={id:'sample',date:'2026-12-28',slot:'Lunch',dishId:initial[0].id,name:initial[0].name,rating:'Not for me',notes:''};assert.deepEqual(options('2026-12-27','Lunch',[feedback]),initial)});
test('food preferences improve ranking while avoiding disliked foods',()=>{
 const result=options('2026-12-27','Lunch',[],0,{likes:'shrimp, dumplings',avoid:'tofu'});
 assert.ok(result.every(d=>!d.pair.toLowerCase().includes('tofu')));
 assert.ok(result.some(d=>/shrimp|har gow|prawn|dumplings/i.test(d.name)));
 assert.ok(!result.some(d=>d.id==='l2'));
});
test('a known meal logged by name influences later suggestions',()=>{
 const date='2026-12-27',slot='Lunch',first=options(date,slot,[])[0];
 const entry={id:'sample',date:'2026-12-26',slot,name:first.name.toUpperCase(),rating:'Not for me',notes:''};
 assert.notEqual(options(date,slot,[entry])[0].id,first.id);
});
import {available,cities,matches} from '../lib/catalog.ts';
test('all cities have three choices and a varied week',()=>{
 for(const city of cities)for(const slot of slots){
 const ids=weekDates('2026-12-27').map(date=>{const list=options(date,slot,[],0,{city});assert.equal(list.length,3);return list[0].id});
 assert.equal(new Set(ids).size,7);
 }
});
test('avoided ingredients never fill an empty plan',()=>assert.deepEqual(options('2026-12-21','Lunch',[],0,{avoid:dishes.map(d=>d.name).join(',')}),[]));
test('local aliases, travel names and unrecognized notes',()=>{
 for(const s of ['Hoy comí dumplings de camarón','har gow','一份水晶虾饺'])assert.equal(matches(s)[0].id,'har');
 assert.equal(matches('hola').length,0);assert.equal(available('Seoul').find(d=>d.id==='gim').local,'야채김밥');
});
test('journal-only exact names do not affect suggestions',()=>{
 const k='2026-12-21',list=options(k,'Lunch',[]);
 assert.deepEqual(options(k,'Lunch',[{date:'2026-12-20',slot:'Lunch',name:list[0].name,rating:'Not for me',journalOnly:true}]),list);
});
test('profile boosts favorite foods over a month',()=>{
 const scores=p=>Array.from({length:28},(_,i)=>options('2026-12-'+String(i+1).padStart(2,'0'),'Lunch',[],0,p).some(d=>d.id==='l1')).filter(Boolean).length;
 assert.ok(scores({likes:'shrimp,dumplings'})>scores({}));
});
import {interpret} from '../lib/catalog.ts';
test('free text, local examples and abstaining',()=>{
 assert.ok(interpret('Hoy comí unos dumplings al vapor con camarones',[]).some(d=>d.id==='l1'));
 assert.equal(interpret('hola',[]).length,0);
 assert.equal(interpret('mi especial del domingo',[{name:'especial del domingo',dishId:'l4'}])[0].id,'l4');
 assert.equal(interpret('especial del domingo',[{name:'especial del domingo',dishId:'l4',journalOnly:true}]).some(d=>d.id==='l4'),false);
});
test('saved menus still obey current avoid list',()=>{
 const choice={'2026-12-28Lunch':'har'};
 assert.equal(options('2026-12-28','Lunch',[],0,{choice})[0].id,'har');
 assert.ok(!options('2026-12-28','Lunch',[],0,{choice,avoid:'har gow'}).some(d=>d.id==='har'));
});
import {wholeWeek} from '../lib/catalog.ts';
import {signals,foodAdvice,mealPattern,learnAdjustment,varietyAdjustment} from '../lib/intelligence.ts';
test('whole week separates drinks and optional desserts from nourishing snacks',()=>{
 const plan=wholeWeek('2026-12-27',[],0,{city:'Hangzhou',heart:true,extra:true});
 for(const day of weekDates('2026-12-27')){
  for(const [slot,role] of [['Snack','snack'],['Drink','drink'],['Treat','treat']]){
   assert.ok(plan[slot][day].length>0);assert.ok(plan[slot][day].every(d=>signals(d).role===role));
  }
  assert.ok(slots.every(slot=>plan[slot][day].length>0));
 }
});
test('a manual drink and meal choice are independent',()=>{
 const day='2026-12-21',p={city:'Hangzhou',choice:{[day+'Drink']:'s2',[day+'Lunch']:'har',[day+'Snack']:'s1'}};
 const plan=wholeWeek(day,[],0,p);
 assert.equal(plan.Drink[day][0].id,'s2');assert.equal(plan.Lunch[day][0].id,'har');assert.equal(plan.Snack[day][0].id,'s1');
});
test('intelligence differentiates dishes without inventing nutrition values',()=>{
 const get=id=>dishes.find(d=>d.id===id);
 assert.ok(signals(get('malatang-tofu')).plant);assert.ok(signals(get('hunan-beef')).rich);
 assert.ok(foodAdvice(get('s2'),{heart:true}).some(x=>x.includes('sugar')));
 assert.ok(foodAdvice(get('l3'),{extra:true}).some(x=>x.includes('protein')));
 assert.ok(varietyAdjustment(get('l1'),[get('har')],{heart:true})<varietyAdjustment(get('l2'),[get('har')],{heart:true}));
 assert.ok(learnAdjustment(get('har'),[{dishId:'har',feedback:'Hard to find'}])<0);
 assert.equal(mealPattern([get('l2'),get('har')]).families,2);
});
import {treatSuggestionDay} from '../lib/intelligence.ts';
test('discovery mode introduces new options while retaining manual choices',()=>{
 const day='2026-12-28',prefs={city:'Hangzhou',heart:true,extra:true,likes:'tofu, mushroom, dumplings, shrimp',discovery:'Explore'};
 const plan=wholeWeek(day,[],0,prefs),all=weekDates(day).flatMap(k=>slots.map(s=>plan[s][k][0]));
 assert.ok(all.filter(d=>d.discovery).length>=5);
 const chosen=wholeWeek(day,[],0,{...prefs,choice:{[day+'Lunch']:'har'}});
 assert.equal(chosen.Lunch[day][0].id,'har');
});
test('dessert suggestion schedule is optional and matches preference',()=>{
 const week=weekDates('2026-12-28');
 for(const n of [0,1,2,7])assert.equal(week.filter(d=>treatSuggestionDay(d,n)).length,n);
});


import {sharedScores,togetherOptions,BLOCKED} from "../lib/together.ts";
test("new Chinese cities and meals are supported",()=>{for(const city of ["Zhuhai","Urumqi","Hangzhou"]){assert.ok(available(city).some(d=>d.id==="xinjiang-beef-laghman"));assert.ok(available(city).some(d=>d.id==="mapo-tofu"))}});
test("shared suggestions respect both exclusions and current city",()=>{
 const mine=sharedScores({likes:"tofu",avoid:"pork",heart:true},[]);
 const their=sharedScores({likes:"dumplings",caution:"shrimp,fish,虾",extra:true},[]);
 assert.equal(their.l1,BLOCKED);
 const r=togetherOptions("Hangzhou","Lunch",mine,their);
 assert.ok(r.shared.length>0);
 assert.ok(r.shared.every(d=>mine[d.id]!==BLOCKED&&their[d.id]!==BLOCKED));
 assert.ok(r.mine.every(d=>mine[d.id]!==BLOCKED));
 assert.ok(r.theirs.every(d=>their[d.id]!==BLOCKED));
 assert.deepEqual(togetherOptions("Hangzhou","Lunch",mine,{}).shared,[]);
});
test("caution filter applies even to manually selected and scheduled dishes",()=>{
 const day="2026-12-28",p={caution:"虾, shrimp",choice:{[day+"Lunch"]:"l1"},seedChoice:{[day+"Lunch"]:"l1"}};
 assert.ok(options(day,"Lunch",[],0,p).every(d=>d.id!=="l1"));
});

test("the exact saved salmon-avocado lunch stays ahead of changing suggestions",()=>{
 const day="2026-12-28",key=day+"Lunch",salmon="salmon-avocado-bowl";
 const p={city:"Hangzhou",seedChoice:{[key]:"l5"},discovery:"Explore",likes:"sweet potato noodles",favoriteIds:["sour-spicy-vermicelli"],choice:{[key]:salmon}};
 for(const rev of [0,3,10])assert.equal(wholeWeek(day,[],rev,p).Lunch[day][0].id,salmon);
 assert.equal(wholeWeek(day,[],3,{...p,city:"London"}).Lunch[day][0].id,salmon);
 assert.notEqual(wholeWeek(day,[],0,{...p,avoid:"salmon"}).Lunch[day][0].id,salmon);
 assert.notEqual(wholeWeek(day,[],0,{...p,choice:{}}).Lunch[day][0].id,salmon);
});
test("changing the other profile cannot change an individual's lunch",()=>{
 const day="2026-12-28",mine={city:"Hangzhou",choice:{[day+"Lunch"]:"salmon-avocado-bowl"}};
 const before=wholeWeek(day,[],0,mine).Lunch[day].map(d=>d.id);
 togetherOptions("Hangzhou","Lunch",sharedScores(mine,[]),sharedScores({likes:"vermicelli",favoriteIds:["sour-spicy-vermicelli"]},[]));
 assert.deepEqual(wholeWeek(day,[],0,mine).Lunch[day].map(d=>d.id),before);
});

import {budgetForDay,knownCosts,pricePreference,cityAffinity} from "../lib/preferences.ts";
import {heartFocus,moreFood,goalAdjustment} from "../lib/intelligence.ts";
import {excluded} from "../lib/catalog.ts";
const getDish=id=>dishes.find(d=>d.id===id);
test("ingredient filters distinguish shellfish from fish and eggplants from eggs",()=>{
 for(const term of ["mariscos","shellfish","海鲜"]){
  for(const id of ["l1","har","crab","shr","shrimp-shengjian"])assert.equal(excluded(getDish(id),{caution:term}),true,id);
  assert.equal(excluded(getDish("salmon-avocado-bowl"),{caution:term}),false);
 }
 assert.equal(excluded(getDish("har"),{avoid:"camarón"}),true);
 const aubergine=dishes.find(d=>/eggplant/i.test(d.name));
 assert.ok(aubergine);assert.equal(excluded(aubergine,{avoid:"egg"}),false);
 for(const id of ["egg","tomato-egg-rice"])assert.equal(excluded(getDish(id),{avoid:"tomate con huevo"}),true);
 for(const id of ["l2","b1"])assert.equal(excluded(getDish(id),{avoid:"tomate con huevo"}),false);
 assert.ok(!foodAdvice(getDish("l3"),{extra:true,avoid:"tofu, eggs, nuts, beans, avocado, yogurt, soy milk"}).some(note=>/\b(?:tofu|beans|eggs?|yogurt|nuts|avocado|soy milk)\b/i.test(note)));
});

test("simultaneous LDL and gaining-mass goals improve the actual week's food pattern",()=>{
 const day="2026-12-28",profile={city:"Hangzhou",likes:"tofu,mushroom,salmon,dumplings,noodles"}, goals="Cuidar el LDL y ganar peso y músculo";
 const both={...profile,goals};
 assert.ok(heartFocus(both)&&moreFood(both));
 assert.ok(heartFocus({goals:"控制胆固醇，增肌"})&&moreFood({goals:"控制胆固醇，增肌"}));
 const count=p=>{
  const plan=wholeWeek(day,[],0,p);
  return ["Breakfast","Lunch","Dinner"].flatMap(slot=>weekDates(day).map(k=>plan[slot][k][0])).filter(d=>goalAdjustment(d,both)>=1.8).length;
 };
 assert.ok(goalAdjustment(getDish("salmon-avocado-bowl"),both)>goalAdjustment(getDish("mushroom-cream-pasta"),both));
 assert.ok(goalAdjustment(getDish("l2"),both)>goalAdjustment(getDish("l3"),both));
 assert.ok(count(both)>=count(profile)+3);
 const pin={...both,choice:{[day+"Lunch"]:"salmon-avocado-bowl"}};
 assert.equal(wholeWeek(day,[],5,pin).Lunch[day][0].id,"salmon-avocado-bowl");
});

test("learning is independent of the row order and journal-only records cannot bury usable feedback",()=>{
 const day="2026-12-28",p={city:"Hangzhou"},picked=wholeWeek(day,[],0,p).Lunch[day][0];
 const ev={id:"real-feedback",date:"2026-12-27",slot:"Lunch",dishId:picked.id,name:picked.name,rating:"Not for me",feedback:"Hard to find",notes:""};
 const filler=Array.from({length:55},(_,i)=>({...ev,id:"filler"+i,date:"2026-11-24",journalOnly:true,rating:"Okay"}));
 assert.deepEqual(wholeWeek(day,[ev,...filler],0,p),wholeWeek(day,[...filler,ev],0,p));
 assert.notEqual(wholeWeek(day,[...filler,ev],0,p).Lunch[day][0].id,picked.id);
});

test("familiar and explore preferences produce different mixed weeks rather than all new options",()=>{
 const day="2026-12-28",city="Hangzhou",f=new Set(available(city).filter(d=>["Lunch","Dinner"].includes(d.slot)&&/tofu|rice/i.test(d.name)).map(d=>d.id));
 function known(discovery){
  const p=wholeWeek(day,[],0,{city,discovery,likes:"tofu",favoriteIds:[...f]});
  return ["Lunch","Dinner"].flatMap(s=>weekDates(day).map(k=>p[s][k][0])).filter(d=>f.has(d.id)).length;
 }
 assert.ok(known("Familiar")>known("Balanced"));
 assert.ok(known("Balanced")>known("Explore"));
 assert.ok(known("Explore")>=3);
});

test("Together rotates compatible alternatives, not the safety filter or individual menus",()=>{
 const p={city:"Hangzhou",likes:"salmon,tuna,sashimi",favoriteIds:["salmon-avocado-bowl","poke"]};
 const other={city:"Hangzhou",caution:"mariscos, salmon",likes:"tofu,cheese,mushroom",favoriteIds:["silk","l2","mapo-tofu"]};
 const mine=sharedScores(p,[]),their=sharedScores(other,[]);
 const x=Array.from({length:12},(_,i)=>togetherOptions("Hangzhou","Lunch",mine,their,i).shared);
 assert.ok(new Set(x.map(ds=>ds.map(d=>d.id).sort().join(","))).size>=3);
 assert.ok(x.flat().every(d=>mine[d.id]!==BLOCKED&&their[d.id]!==BLOCKED));
 assert.equal(their.har,BLOCKED);assert.equal(their["salmon-avocado-bowl"],BLOCKED);
 assert.equal(wholeWeek("2026-12-28",[],0,{...p,choice:{"2026-12-28Lunch":"salmon-avocado-bowl"}}).Lunch["2026-12-28"][0].id,"salmon-avocado-bowl");
});

test("budget uses recent local prices only, and city boosts are not availability claims",()=>{
 const row={id:"x",date:"2026-12-20",dishId:"l2",cost:32,currency:"CNY",city:"Zhuhai"};
 const samples=[row,{...row,id:"y",date:"2026-12-22",cost:36},{...row,id:"z",currency:"USD",cost:1},{...row,id:"a",city:"Urumqi",cost:1},{...row,id:"b",date:"2027-01-01",cost:1}];
 assert.equal(budgetForDay("80 RMB per day","CNY"),80);
 assert.equal(budgetForDay("80 USD","CNY"),undefined);
 assert.equal(budgetForDay("80 RMB per week","CNY"),undefined);
 assert.equal(knownCosts(samples,"2026-12-28","Zhuhai","CNY").get("l2"),34);
 assert.equal(knownCosts([row],"2026-12-28","Zhuhai","CNY").get("l2"),undefined);
 assert.ok(pricePreference(34,80,"Lunch")<pricePreference(undefined,80,"Lunch"));
 assert.ok(cityAffinity("Urumqi","Xinjiang")>cityAffinity("Zhuhai","Xinjiang"));
 assert.ok(cityAffinity("Zhuhai","Cantonese")>cityAffinity("Urumqi","Cantonese"));
});


import {indexWeekLogs,weekLogKey,weekMeal} from "../lib/week-view.ts";
test("week uses a sticker for a similar linked meal, showing the actual name",()=>{
 const planned=dishes.find(d=>d.id==="poke");
 const entry={id:"sample",date:"2026-12-28",slot:"Lunch",dishId:planned.id,name:"Salmon salad with noodles",rating:"Liked",notes:""};
 const presentation=weekMeal(planned,[entry]);
 assert.equal(presentation.sticker,true);assert.equal(presentation.title,entry.name);
 assert.equal(weekMeal(planned,[{...entry,name:planned.name}]).sticker,false);
 assert.equal(weekMeal(planned,[{...entry,name:planned.local}]).sticker,false);
 assert.equal(weekMeal(planned,[]).sticker,false);
 assert.equal(weekMeal(planned,[{...entry,name:planned.name},{...entry,id:"other"}]).sticker,true);
});
test("week separates snack, drink and dessert logs and handles an unplanned meal",()=>{
 const e={id:"sample",date:"2026-12-28",slot:"Snack",name:"Tea",rating:"Okay",notes:""};
 const l=indexWeekLogs([e,{...e,id:"b",kind:"drink"},{...e,id:"c",kind:"treat"}]);
 assert.equal(l.get(weekLogKey(e.date,"Snack")).length,1);
 assert.equal(l.get(weekLogKey(e.date,"Drink"))[0].id,"b");
 assert.equal(l.get(weekLogKey(e.date,"Treat"))[0].id,"c");
 assert.equal(weekMeal(undefined,[e]).sticker,true);
});
