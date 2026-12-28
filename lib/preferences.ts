import type {Entry,Preferences,Slot} from "./catalog.ts";

export const normalizeFood=(s:string)=>s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
export const foodTerms=(s="")=>s.split(/[,;，、；\n]/).map(normalizeFood).filter(t=>t.length>1||/\p{Script=Han}/u.test(t));
const taxonomies=[
 ["shellfish|mariscos|seafood|sea food|fruits de mer|甲壳类|贝类|海鲜","shrimp|prawn|crab|lobster|crayfish|langoustine|mussel|clam|oyster|scallop|abalone|squid|octopus|cuttlefish|camarón|langostino|gamba|cangrejo|langosta|mejillón|almeja|ostra|vieira|calamar|pulpo|har gow|seafood|虾|螃蟹|蟹|牡蛎|生蚝|蛤蜊|扇贝|鱿鱼|章鱼|墨鱼|鲍鱼|贻贝"],
 ["fish|pescado|鱼类","fish|salmon|tuna|cod|trout|mackerel|sardine|anchovy|tilapia|pescado|salmón|atún|bacalao|trucha|sardina|anchoa|鱼"],
 ["egg|eggs|huevo|huevos|鸡蛋","egg|eggs|huevo|huevos|鸡蛋|炒蛋|煎蛋|蒸蛋|蛋花|鹌鹑蛋|茶叶蛋"],
 ["numbing pepper|sichuan pepper|sichuan peppercorn|szechuan pepper|花椒","numbing pepper|sichuan pepper|sichuan peppercorn|szechuan pepper|mala|malatang|花椒|麻辣"],
 ["shrimp|prawn|camarón|camarones|gamba|langostino|虾","shrimp|prawn|camarón|camarones|gamba|langostino|har gow|虾"],
 ["crab|cangrejo|蟹","crab|cangrejo|蟹"],
 ["peanut|peanuts|cacahuate|maní|花生","peanut|cacahuate|maní|花生"],
 ["dairy|lácteos|lácteo|乳制品","dairy|cow milk|cream|cheese|butter|yogurt|cow's milk|leche de vaca|queso|mantequilla|yogur|牛奶|奶油|酸奶|乳酪|奶酪"],
] as const;
const terms=(s:string)=>s.split("|").map(normalizeFood);
const groups=taxonomies.map(([keys,aliases])=>({keys:new Set(terms(keys)),aliases:terms(aliases)}));
const tomatoEgg=new Set(terms("tomato and egg|tomato with egg|tomato egg|tomato eggs|tomatoes and eggs|stir fried tomato and eggs|tomate con huevo|tomate y huevo|huevo con tomate|huevos con tomate|番茄炒蛋|番茄鸡蛋|西红柿炒蛋|西红柿鸡蛋"));
function literal(text:string,term:string){
 if(/\p{Script=Han}/u.test(term))return text.includes(term);
 const padded=" "+text+" ";
 if(padded.includes(" "+term+" "))return true;
 if(!term.endsWith("s")&&padded.includes(" "+term+"s "))return true;
 if(term.endsWith("on")&&padded.includes(" "+term.slice(0,-2)+"ones "))return true;
 return false;
}
export function foodMatches(normalized:string,term:string){
 if(literal(normalized,term))return true;
 if(tomatoEgg.has(term))return terms("tomato|tomates|tomate|番茄|西红柿").some(x=>literal(normalized,x))&&groups[2].aliases.some(x=>literal(normalized,x));
 // “Seafood” as a matching dish word may also be generic shellfish. Never
 // propagate a shellfish preference into the separate finfish category.
 const group=groups.find(g=>g.keys.has(term));
 return !!group&&group.aliases.some(x=>literal(normalized,x));
}
export const avoidTerms=(p:Preferences)=>foodTerms([p.avoid,p.caution].filter(Boolean).join(","));
export const matchesAny=(s:string,filter:readonly string[])=>{const n=normalizeFood(s);return filter.some(t=>foodMatches(n,t))};
export const historyNewest=(entries:readonly Entry[])=>[...entries].sort((a,b)=>b.date.localeCompare(a.date)||(b.loggedAt||"").localeCompare(a.loggedAt||"")||b.id.localeCompare(a.id));

export function budgetForDay(raw:string|undefined,currency:string){
 const n=(raw||"").trim().toLowerCase();
 if(!n||/-\s*\d/.test(n)||/weekly|monthly|per week|per month|semana|semanal|mensual|mes|每周|每月|por mes/.test(n))return undefined;
 const unit:Record<string,string[]>={CNY:["cny","rmb","yuan","元","人民币"],USD:["usd","us$"],GBP:["gbp","£"],EUR:["eur","€"],COP:["cop"],KRW:["krw","₩","원"]};
 const valid=unit[currency]||[];
 const stated=Object.values(unit).flat().find(x=>n.includes(x));
 if(stated&&!valid.includes(stated)||n.includes("$")&&!n.includes("us$"))return undefined;
 if(/[¥￥]/.test(n)&&currency!=="CNY")return undefined;
 const match=n.match(/\d+(?:[.,]\d+)?/g);
 if(!match||match.length!==1||/[^\d.,\s]/.test(n)&&!stated&&!/[¥￥]/.test(n))return undefined;
 const amount=Number(match[0].replace(",","."));
 return Number.isFinite(amount)&&amount>0?amount:undefined;
}
export function knownCosts(entries:readonly Entry[],date:string,city:string,currency:string){
 const seen=new Map<string,number[]>();
 for(const e of historyNewest(entries)){
  if(!e.dishId||e.journalOnly||e.date>=date||(e.city||e.restaurant?.city)!==city||e.currency!==currency||typeof e.cost!=="number"||!Number.isFinite(e.cost)||e.cost<=0)continue;
  const age=(Date.parse(date)-Date.parse(e.date))/86400000;
  if(!Number.isFinite(age)||age>90)continue;
  const a=seen.get(e.dishId)||[];if(a.length<5)a.push(e.cost);seen.set(e.dishId,a);
 }
 return new Map([...seen].flatMap(([id,p])=>{if(p.length<2)return [];p.sort((a,b)=>a-b);const m=Math.floor(p.length/2);return [[id,p.length%2?p[m]:(p[m-1]+p[m])/2] as const]}));
}
export function pricePreference(cost:number|undefined,daily:number|undefined,slot:Slot){
 if(!cost||!daily)return 0;
 const allowance=daily*({Breakfast:.24,Lunch:.34,Dinner:.36,Snack:.06}[slot]);
 return cost>daily?-1.25:cost>allowance?-.7:cost<=allowance*.8?.30:0;
}

const regional:Record<string,ReadonlySet<string>>={
 Urumqi:new Set(["Xinjiang"]),
 Zhuhai:new Set(["Cantonese","Dim sum"]),
 Hangzhou:new Set(["Hangzhou"]),
 Shanghai:new Set(["Shanghainese"]),
};
export function cityAffinity(city:string,tag:string){
 if(regional[city]?.has(tag))return 1.05;
 return tag==="Xinjiang"&&city!=="Urumqi"?-.30:0;
}
