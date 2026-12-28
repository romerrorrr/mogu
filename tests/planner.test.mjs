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
 assert.ok(result.some(d=>d.id==='l1'));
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
