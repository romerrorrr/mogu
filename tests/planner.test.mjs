import test from 'node:test';
import assert from 'node:assert/strict';
import {dishes, slots, weekDates,options} from '../lib/catalog.ts';
test('week starts Monday and includes all seven days',()=>assert.deepEqual(weekDates('2026-12-27'),['2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25','2026-12-26','2026-12-27']));
test('each slot returns up to three distinct applicable options',()=>{for(const slot of slots){const result=options('2026-12-27',slot,[]);assert.equal(result.length,3);assert.equal(new Set(result.map(d=>d.id)).size,result.length);assert.ok(result.every(d=>d.slot===slot));}});
test('past negative feedback reduces priority',()=>{const date='2026-12-27',slot='Lunch';const first=options(date,slot,[])[0];const feedback={id:'sample',date:'2026-12-26',slot,dishId:first.id,name:first.name,rating:'Not for me',notes:''};assert.notEqual(options(date,slot,[feedback])[0].id,first.id)});
test('future feedback does not alter past plans',()=>{const initial=options('2026-12-27','Lunch',[]);const feedback={id:'sample',date:'2026-12-28',slot:'Lunch',dishId:initial[0].id,name:initial[0].name,rating:'Not for me',notes:''};assert.deepEqual(options('2026-12-27','Lunch',[feedback]),initial)});
test('food preferences improve ranking while avoiding disliked foods',()=>{
 const result=options('2026-12-27','Lunch',[],0,{likes:'shrimp, dumplings',avoid:'tofu'});
 assert.ok(result.findIndex(d=>d.id==='l1')>=0);
 assert.equal(result[0].id,'l1');
 assert.ok(!result.some(d=>d.id==='l2'));
});
test('a known meal logged by name influences later suggestions',()=>{
 const date='2026-12-27',slot='Lunch',first=options(date,slot,[])[0];
 const entry={id:'sample',date:'2026-12-26',slot,name:first.name.toUpperCase(),rating:'Not for me',notes:''};
 assert.notEqual(options(date,slot,[entry])[0].id,first.id);
});
