export type Slot="Breakfast"|"Lunch"|"Dinner"|"Snack";
export type Dish={id:string;name:string;local:string;slot:Slot;desc:string;tag:string;pair:string;order:string;symbol:string};
export const slots: Slot[]=["Breakfast","Lunch","Dinner","Snack"];
export const dishes:Dish[]=[
{id:"b1",name:"Egg & avocado toast",local:"牛油果鸡蛋吐司",slot:"Breakfast",desc:"A satisfying café breakfast.",tag:"Café",pair:"Add fruit or yogurt if you want more.",order:"Ask for sauce on the side if needed.",symbol:"🥑"},
{id:"b2",name:"Soy milk & baozi",local:"豆浆 · 素包子",slot:"Breakfast",desc:"Warm soy milk with steamed vegetable buns.",tag:"Street food",pair:"Include a protein-rich side or fruit as desired.",order:"无糖豆浆 / Unsweetened soy milk",symbol:"🥟"},
{id:"b3",name:"Oats, yogurt & fruit",local:"燕麦酸奶水果",slot:"Breakfast",desc:"A convenient supermarket or café bowl.",tag:"Supermarket",pair:"Try nuts or seeds for extra texture.",order:"原味酸奶 / Plain yogurt",symbol:"🍓"},
{id:"b4",name:"Mushroom congee & egg",local:"香菇粥 · 鸡蛋",slot:"Breakfast",desc:"A comforting rice porridge with mushrooms.",tag:"Street food",pair:"Add an egg and a side of greens.",order:"少盐 / Less salt",symbol:"🍚"},
{id:"l1",name:"Steamed shrimp dumplings",local:"虾仁蒸饺",slot:"Lunch",desc:"Tender dumplings with a bright vegetable side.",tag:"Dim sum",pair:"Order alongside greens and tofu or edamame for variety and satisfaction.",order:"清蒸，少油 / Steamed, less oil",symbol:"🥟"},
{id:"l2",name:"Tomato tofu rice bowl",local:"番茄豆腐盖饭",slot:"Lunch",desc:"Silky tofu, tomato and a generous bowl of rice.",tag:"Chinese",pair:"Add a green vegetable side.",order:"少油，少盐 / Less oil, less salt",symbol:"🍅"},
{id:"l3",name:"Mushroom noodle soup",local:"菌菇汤面",slot:"Lunch",desc:"A fragrant noodle soup with assorted mushrooms.",tag:"Chinese",pair:"Add tofu and leafy greens for a fuller meal.",order:"加豆腐，加青菜 / Add tofu and greens",symbol:"🍜"},
{id:"l4",name:"Japanese soba set",local:"荞麦面套餐",slot:"Lunch",desc:"Soba noodles with tofu and vegetables.",tag:"Japanese",pair:"Choose a satisfying side or fruit.",order:"酱汁分开 / Sauce separately",symbol:"🍜"},
{id:"l5",name:"Vegetable & mushroom wontons",local:"香菇素馄饨",slot:"Lunch",desc:"Soft wontons with mushrooms and vegetables.",tag:"Chinese",pair:"Add a tofu side for variety.",order:"汤少盐 / Less salt in broth",symbol:"🥟"},
{id:"d1",name:"Tomato & mushroom soup set",local:"番茄菌菇汤套餐",slot:"Dinner",desc:"A warming soup with comforting rice.",tag:"Chinese",pair:"Add tofu or another protein and rice to make a complete meal.",order:"加豆腐 / Add tofu",symbol:"🍲"},
{id:"d2",name:"Tofu & asparagus rice",local:"芦笋豆腐饭",slot:"Dinner",desc:"Tender asparagus, tofu and rice.",tag:"Chinese",pair:"Include another vegetable side if desired.",order:"少油 / Less oil",symbol:"🥬"},
{id:"d3",name:"Vegetable rice cakes",local:"蔬菜炒年糕",slot:"Dinner",desc:"Chewy rice cakes tossed with vegetables.",tag:"Chinese",pair:"Pair with tofu or edamame.",order:"少油，微辣 / Less oil, mildly spicy",symbol:"🍚"},
{id:"d4",name:"Bibimbap with tofu",local:"豆腐拌饭",slot:"Dinner",desc:"Colorful vegetables over rice with tofu.",tag:"Korean",pair:"Add extra vegetables or rice to match appetite.",order:"酱汁分开 / Sauce separately",symbol:"🥗"},
{id:"s1",name:"Fruit & plain yogurt",local:"水果 · 原味酸奶",slot:"Snack",desc:"Fresh fruit with creamy yogurt.",tag:"Supermarket",pair:"Nuts are another satisfying addition.",order:"原味 / Plain",symbol:"🍐"},
{id:"s2",name:"Tea with tapioca",local:"茶饮 · 珍珠",slot:"Snack",desc:"Enjoy a tea-shop favorite.",tag:"Tea shop",pair:"Choose sweetness to taste; tea is not a replacement for a meal.",order:"三分糖 / 30% sugar",symbol:"🧋"},
{id:"s3",name:"Edamame & fruit",local:"毛豆 · 水果",slot:"Snack",desc:"A simple supermarket snack.",tag:"Supermarket",pair:"Choose the amount that satisfies you.",order:"少盐 / Less salt",symbol:"🍇"},
];
export type Rating="Loved"|"Liked"|"Okay"|"Not for me";
export type Entry={id:string;date:string;slot:Slot;dishId?:string;name:string;rating:Rating;notes:string};
export function dateKey(d:Date){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
export function localDate(key:string){return new Date(key+"T12:00:00")}
export function weekDates(date:string){const d=localDate(date); const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return Array.from({length:7},(_,i)=>{let n=new Date(d);n.setDate(d.getDate()+i);return dateKey(n)})}
export type Preferences={likes?:string;avoid?:string};
const normalize=(s:string)=>s.normalize("NFKC").toLowerCase().trim().replace(/\s+/g," ");
const terms=(s?:string)=>(s||"").split(/[,;\n]/).map(normalize).filter(t=>t.length>1);
export function matchedDish(name:string,slot:Slot){return dishes.find(d=>d.slot===slot&&[d.name,d.local].some(n=>normalize(n)===normalize(name)))}
export function options(date:string,slot:Slot,entries:Entry[],revision=0,prefs:Preferences={}){
 const list=dishes.filter(d=>d.slot===slot);
 const seed=Math.floor(Date.UTC(...date.split("-").map((v,i)=>Number(v)-(i===1?1:0)) as [number,number,number])/86400000);
 const weights:Record<Rating,number>={"Loved":2,"Liked":1,"Okay":0,"Not for me":-4};
 const likes=terms(prefs.likes), avoid=terms(prefs.avoid);
 return list.map((dish,i)=>{
   const text=normalize([dish.name,dish.local,dish.desc,dish.tag].join(" "));
   const likesBoost=Math.min(2,likes.filter(t=>text.includes(t)).length)*.7;
   const avoids=avoid.some(t=>text.includes(t));
   const feedback=entries.filter(e=>e.date<date&&e.slot===slot&&(e.dishId?e.dishId===dish.id:matchedDish(e.name,e.slot)?.id===dish.id)).sort((a,b)=>a.date.localeCompare(b.date)).slice(-5).reduce((n,e)=>n+weights[e.rating],0);
   return {dish,score:((i+seed+revision)%list.length+list.length)%list.length*.8+feedback+likesBoost-(avoids?12:0),avoids};
 }).sort((a,b)=>Number(a.avoids)-Number(b.avoids)||b.score-a.score).slice(0,3).map(x=>x.dish);
}
