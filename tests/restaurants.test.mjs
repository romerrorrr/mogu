import {test} from "node:test";
import assert from "node:assert/strict";
import {favoriteRestaurants,restaurantForEntry} from "../lib/restaurants.ts";

test("the restaurant is optional and a favorite is independent of the meal rating",()=>{
 assert.equal(restaurantForEntry("  ","Zhuhai",true),undefined);
 assert.deepEqual(restaurantForEntry("  点都德   拱北店 ","Zhuhai",false),{name:"点都德 拱北店",city:"Zhuhai",favorite:false});
 assert.equal(restaurantForEntry("Favorite Kitchen","Zhuhai",true).favorite,true);
});

test("favorites merge repeated names per city and keep the latest starred order",()=>{
 const log=(name,city,date,dish,favorite=true)=>({restaurant:restaurantForEntry(name,city,favorite),date,name:dish});
 const rows=[
  {name:"Old journal entry",date:"2026-12-20"},
  log("Jade Kitchen","Zhuhai","2026-12-20","Noodles"),
  log("jade kitchen","Zhuhai","2026-12-21","Dumplings"),
  log("Jade Kitchen","Hangzhou","2026-12-22","Rice"),
  log("Lunch Place","Zhuhai","2026-12-23","Bowl",false)
 ];
 assert.deepEqual(favoriteRestaurants(rows).map(({city,dish})=>[city,dish]),[["Hangzhou","Rice"],["Zhuhai","Dumplings"]]);
});
