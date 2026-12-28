import {dishes,available,excluded,type Dish,type Entry,type Preferences,type Slot} from "./catalog.ts";
import {signals,heartFocus,moreFood,learnAdjustment} from "./intelligence.ts";
export type Scores=Record<string,number>;
export const BLOCKED=-100;
function norm(s:string){return s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
export function sharedScores(p:Preferences,entries:Entry[]):Scores{
 const terms=(p.likes||"").split(/[,;，、\n]/).map(s=>norm(s.trim())).filter(s=>s.length>1);
 const favorites=new Set(p.favoriteIds||[]);
 return Object.fromEntries(dishes.map(d=>{
  if(excluded(d,p))return [d.id,BLOCKED];
  const words=norm([d.name,d.local,d.desc,d.tag].join(" ")),s=signals(d);
  const past=entries.filter(e=>!e.journalOnly&&e.dishId===d.id).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);
  const learning=past.reduce((sum,e)=>sum+({Loved:2,Liked:1,Okay:0,"Not for me":-4}[e.rating]||0),0);
  const score=Math.min(3,terms.filter(t=>words.includes(t)).length)*0.8+(favorites.has(d.id)?1.5:0)
   +(heartFocus(p)?(s.plant?0.8:0)+(s.fibre?0.8:0)-(s.rich?1.8:0):0)
   +(moreFood(p)&&s.protein&&s.starch?0.8:0)+learnAdjustment(d,past)+Math.max(-8,Math.min(4,learning));
  return [d.id,Math.round(Math.max(-10,Math.min(10,score))*100)/100];
 }));
}
function eligible(s:Scores,d: Dish){return Number.isFinite(s[d.id])&&s[d.id]!==BLOCKED&&s[d.id]>=-10&&s[d.id]<=10}
export function togetherOptions(city:string,slot:Slot,mine:Scores,theirs:Scores,rotation=0){
 const pool=available(city).filter(d=>d.slot===slot&&(slot==="Snack"?signals(d).role==="snack":signals(d).role==="meal"));
 const jitter=(id:string)=>{let n=rotation;for(const c of id)n=Math.imul(n^c.charCodeAt(0),16777619);return (n>>>0)/4294967296*.25};
 const order=(score:(d:Dish)=>number)=>(a:Dish,b:Dish)=>score(b)-score(a)||a.id.localeCompare(b.id);
 const shared=pool.filter(d=>eligible(mine,d)&&eligible(theirs,d)).sort(order(d=>Math.min(mine[d.id],theirs[d.id])*2+(mine[d.id]+theirs[d.id])/2+jitter(d.id))).slice(0,3);
 const individual=(scores:Scores)=>pool.filter(d=>eligible(scores,d)).sort(order(d=>scores[d.id]+jitter(d.id))).slice(0,3);
 return {shared,mine:individual(mine),theirs:individual(theirs)};
}
