import type {Dish,Entry,Slot} from "./catalog.ts";
export type WeekKind=Slot|"Drink"|"Treat";
export function loggedKind(entry:Entry):WeekKind{return entry.kind==="drink"?"Drink":entry.kind==="treat"?"Treat":entry.slot}
export function weekLogKey(date:string,kind:WeekKind){return date+kind}
export function indexWeekLogs(entries:Entry[]):Map<string,Entry[]>{
 const result=new Map<string,Entry[]>();
 for(const e of entries){const key=weekLogKey(e.date,loggedKind(e));const list=result.get(key)||[];list.push(e);result.set(key,list)}
 for(const list of result.values())list.sort((a,b)=>(a.loggedAt||"").localeCompare(b.loggedAt||""));
 return result;
}
const normalized=(s:string)=>s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
export function weekMeal(dish:Dish|undefined,logs:Entry[]=[]){
 const logged=logs.length>0;
 // A link teaches the recommender about similar dishes; it is NOT proof the
 // photograph describes what was eaten. Compare the actual recorded name.
 const same=!!dish&&logs.length===1&&(!logs[0].dishId||logs[0].dishId===dish.id)&&
   [dish.name,dish.local].some(name=>normalized(name)===normalized(logs[0].name)&&normalized(name)!=="");
 const names=logs.map(e=>e.name.trim()).filter(Boolean);
 return {logged,sticker:logged&&!same,names,title:logged?names.join(" · ")||"Logged meal":dish?.name||""};
}
