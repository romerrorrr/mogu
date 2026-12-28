import {dishes,available,excluded,type Dish,type Entry,type Preferences,type Slot} from "./catalog.ts";
import {signals,goalAdjustment,learnAdjustment} from "./intelligence.ts";
import {foodTerms,normalizeFood,foodMatches,historyNewest,cityAffinity} from "./preferences.ts";
export type Scores=Record<string,number>;
export const BLOCKED=-100;
export function sharedScores(p:Preferences,entries:Entry[]):Scores{
 const terms=foodTerms(p.likes);
 const favorites=new Set(p.favoriteIds||[]);
 return Object.fromEntries(dishes.map(d=>{
  if(excluded(d,p))return [d.id,BLOCKED];
  const words=normalizeFood([d.name,d.local,d.desc,d.tag].join(" "));
  const past=historyNewest(entries.filter(e=>!e.journalOnly&&e.dishId===d.id)).slice(0,4);
  const learning=past.reduce((sum,e)=>sum+({Loved:2,Liked:1,Okay:0,"Not for me":-4}[e.rating]||0),0);
  const score=Math.min(3,terms.filter(t=>foodMatches(words,t)).length)*.8+(favorites.has(d.id)?1.5:0)
   +goalAdjustment(d,p)*.9+learnAdjustment(d,past)+Math.max(-8,Math.min(4,learning));
  return [d.id,Math.round(Math.max(-10,Math.min(10,score))*100)/100];
 }));
}
function eligible(s:Scores,d: Dish){return Number.isFinite(s[d.id])&&s[d.id]!==BLOCKED&&s[d.id]>=-10&&s[d.id]<=10}
export function togetherOptions(city:string,slot:Slot,mine:Scores,theirs:Scores,rotation=0){
 const pool=available(city).filter(d=>d.slot===slot&&(slot==="Snack"?signals(d).role==="snack":signals(d).role==="meal"));
 const active=Math.max(0,Math.trunc(Number.isFinite(rotation)?rotation:0));
 const format=(items:Dish[],score:(d:Dish)=>number,margin:number)=>{
  const ordered=items.map(d=>({d,s:score(d)+cityAffinity(city,d.tag)*.4})).sort((a,b)=>b.s-a.s||a.d.id.localeCompare(b.d.id));
  if(!ordered.length)return [];
  // Keep one strong recommendation as an anchor. Rotate only well-matched
  // alternatives; a low compatibility meal cannot win on novelty alone.
  const result=[ordered[0].d],rest=ordered.slice(1);
  while(rest.length&&result.length<3){
   const group=rest.filter(x=>x.s>=rest[0].s-margin);
   const unseenFamily=group.filter(x=>result.every(d=>signals(d).family!==signals(x.d).family));
   const options=(unseenFamily.length?unseenFamily:group).slice(0,8);
   const next=options[(active+(result.length-1)*Math.floor(active/2))%options.length];
   result.push(next.d);rest.splice(rest.indexOf(next),1);
  }
  return result;
 };
 const shared=format(pool.filter(d=>eligible(mine,d)&&eligible(theirs,d)),d=>Math.min(mine[d.id],theirs[d.id])*2+(mine[d.id]+theirs[d.id])/2,2.7);
 const individual=(scores:Scores)=>format(pool.filter(d=>eligible(scores,d)),d=>scores[d.id],1.65);
 return {shared,mine:individual(mine),theirs:individual(theirs)};
}
