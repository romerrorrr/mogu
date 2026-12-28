import type {Dish,Entry,Preferences,Slot} from "./catalog";
import {avoidTerms,matchesAny,historyNewest} from "./preferences.ts";
// Qualitative dish-name estimates, not verified restaurant nutrition.
export type Role="meal"|"snack"|"drink"|"treat";
export type FoodSignals={role:Role;family:string;plant:boolean;fibre:boolean;protein:boolean;vegetable:boolean;starch:boolean;rich:boolean;salt:boolean;sweet:boolean;uncertain:boolean};
const drinks=new Set(["s2","milk","riceTea","fruitTea","tea","rice-green-tea","melon-oolong","boba-tea-jelly","pistachio-yogurt","black-coffee","white-tea","puer-tea"]);
const treats=new Set(["black","sesame-milk","osmanthus-rice-cake","sticky-rice-cake","yellow-rice-cake","egg-waffle","osmanthus-pastry","dubai-cookie","jasmine-icecream","rice-gelato"]);
export function signals(d:Dish):FoodSignals{
 const n=d.name.toLowerCase();
 const drink=drinks.has(d.id),treat=treats.has(d.id),role=drink?"drink":treat?"treat":d.slot==="Snack"?"snack":"meal";
 const plant=/tofu|soy|lentil|chickpea|edamame|bean|nut|avocado|sesame|peanut/.test(n);
 const fibre=/oat|lentil|chickpea|edamame|whole grain|red bean|nuts?|almond|walnut|pear|fruit|berries|apple|sweet potato/.test(n)&&!drink;
 const protein=/tofu|soy|lentil|chickpea|edamame|bean|\beggs?\b|yogurt|shrimp|crab|salmon|sashimi|tuna|pork|beef|lamb|cheese|fish|prawn|chicken/.test(n);
 const vegetable=/vegetable|mushroom|asparagus|bok choy|lotus|tomato|celery|salad|greens|avocado|pumpkin|malatang/.test(n);
 const starch=/rice|noodle|soba|udon|pasta|bread|toast|sandwich|baozi|bun|mantou|dumpling|wonton|gow|congee|porridge|oat|cake|potato|jianbing|shengjian|shumai|xiaolongbao/.test(n);
 const family=/dumpling|wonton|gow|shengjian|shumai|xiaolongbao|dim sum|baozi/.test(n)?"dumplings":/soup|broth|congee|hot pot|malatang|oden|miso/.test(n)?"soup":/sushi|sashimi|maki|gimbap|poke/.test(n)?"sushi":/noodle|soba|udon|pasta/.test(n)?"noodles":/rice|bibimbap/.test(n)?"rice":/toast|sandwich|bread|omelette|egg/.test(n)?"café":plant?"plant":role==="meal"?d.tag:role;
 const rich=/pork|beef|lamb|cheese|fried|youtiao|pastry|cookie|ice cream|gelato|waffle|milk tea|milk dessert|shake/.test(n)||!!d.occasion;
 const salt=/broth|soup|hot pot|malatang|oden|miso|preserved|pork|cheese|wonton|dumpling|soy sauce/.test(n);
 const sweet=treat||/milk tea|fruit tea|shake|tapioca|jelly/.test(n);
 return {role,family,plant,fibre,protein,vegetable,starch,rich,salt,sweet,uncertain:true};
}
export const heartFocus=(p:Preferences)=>p.heart??/cholesterol|colesterol|\bldl\b|胆固醇|低密度脂蛋白/i.test(p.goals||"");
export const moreFood=(p:Preferences)=>p.extra??/weight gain|gain (?:some )?(?:weight|muscle|mass)|build muscle|muscle gain|subir de peso|ganar (?:peso|m[uú]sculo|masa)|aumentar (?:de peso|masa|m[uú]sculo)|增肌|增重/i.test(p.goals||"");
const nutrientStakes=(d:Dish)=>{
 const base=signals(d),label=(d.name+" "+d.local).toLowerCase(),n=(label+" "+d.desc).toLowerCase();
 const whole=/\boats?\b|whole[ -]grain|barley|brown rice|燕麦|糙米|荞麦/.test(n);
 const legumes=/tofu|bean|edamame|lentil|chickpea|legume|soy milk|豆腐|豆浆|豆乳|毛豆|扁豆/.test(n);
 const produce=/vegetable|mushroom|asparagus|bok choy|lotus root|tomato|cucumber|greens|broccoli|celery|salad|fruit|blueberr|pear|蔬菜|菠菜|水果|香菇|菌菇|芹菜|芦笋|莲藕/.test(n);
 const qualityFat=/walnut|nuts?|almond|avocado|salmon|sardine|核桃|牛油果|三文鱼/.test(n);
 const protein=base.protein||legumes||/chicken|turkey|salmon|tuna|white fish|plain yogurt|\beggs?\b|鸡肉|鱼肉|酸奶/.test(n);
 const starch=base.starch||whole||/rice|corn|millet|玉米|米饭/.test(n);
 const richForm=/deep[ -]fried|crispy|bacon|sausage|fatty|pork belly|cream(?:y)?|butter|cheese|coconut (?:milk|cream)|ice cream|油炸|五花肉|培根|奶油|黄油/.test(label);
 const sweetDrink=base.role==="drink"&&base.sweet;
 return {role:base.role,whole,legumes,produce,qualityFat,protein,starch,richForm,sweetDrink};
};
// Pattern guidance based on named foods, not measured restaurant nutrition.
export function goalAdjustment(d:Dish,p:Preferences,prior:readonly Dish[]=[]){
 const x=nutrientStakes(d),previous=prior.map(nutrientStakes);
 const realMeal=x.role==="meal",snack=x.role==="snack";
 let n=0;
 if(heartFocus(p)){
  if(realMeal||snack){
   n+=(x.whole||x.legumes?1.05:0)+(x.produce?.50:0)+(x.qualityFat?.45:0)-(x.richForm?1.60:0);
   if(x.richForm&&previous.some(v=>v.role==="meal"&&v.richForm))n-=1.0;
   if(realMeal&&(x.legumes||x.whole)&&!previous.some(v=>v.legumes||v.whole))n+=.40;
  }else if(x.sweetDrink)n-=1.25;
 }
 if(moreFood(p)){
  if(realMeal)n+=(x.protein&&x.starch?.95:x.protein?.25:-.40)+(x.protein&&x.starch&&x.produce?.25:0);
  if(snack)n+=(x.protein||x.qualityFat?.75:0);
  if(x.sweetDrink)n-=.35;
 }
 return n;
}
export function foodAdvice(d:Dish,p:Preferences){
 const s=signals(d),notes:string[]=[],avoids=avoidTerms(p),allowed=(xs:string[])=>xs.filter(x=>!matchesAny(x,avoids));
 if(s.role==="drink"){notes.push(s.sweet?"Ask about added sugar, creamer and toppings; sweetness settings do not tell you the total sugar.":"Confirm whether the drink has added sugar.");notes.push("Enjoy alongside food, not instead of a meal.");}
 else if(s.role==="treat"){notes.push("A dessert you can enjoy alongside your usual meals.");if(s.rich)notes.push("Butter, cream or coconut/palm fat may be present; recipes vary.");}
 else{
  if(s.fibre)notes.push("May contribute fibre; portions and ingredients vary.");
  if(s.plant)notes.push("Includes a potential source of plant protein or unsaturated fat.");
  if(s.rich&&heartFocus(p))notes.push("Check for fatty meat, butter, cream or frying oil; choose a less rich preparation when available.");
  if(s.salt)notes.push("Broth, fillings and sauces may be salty; ask for sauces separately or less salt.");
  if(/sashimi|salmon maki|sushi assortment/i.test(d.name))notes.push("Choose a reputable restaurant with safe raw-fish handling.");
  if(s.role==="meal"&&(!s.protein||!s.vegetable||!s.starch)){
   const ideas=[!s.protein?allowed(["tofu","beans","eggs","plain yogurt"]).slice(0,2).join(" or "):"",!s.vegetable?allowed(["leafy greens"]).join(""):"",!s.starch?allowed(["rice","whole-grain bread","noodles"]).slice(0,2).join(" or "):""].filter(Boolean);
   if(ideas.length)notes.push("Round out the meal"+(!s.protein?" with a protein side or other complement such as ":" with ")+ideas.join(", ")+".");
  }
  if(moreFood(p)){
   const extras=allowed(["beans","avocado","unsalted nuts","plain yogurt","unsweetened soy milk","rice"]).slice(0,3);
   if(extras.length)notes.push("For a more substantial meal, consider an extra side such as "+extras.join(", ")+".");
  }
 }
 return notes;
}
export function mealPattern(dishes:Dish[]){
 const s=dishes.map(signals);return {plant:s.filter(x=>x.plant).length,veg:s.filter(x=>x.vegetable).length,fibre:s.filter(x=>x.fibre).length,families:new Set(s.filter(x=>x.role==="meal").map(x=>x.family)).size,rich:s.filter(x=>x.rich&&x.role==="meal").length};
}
export function varietyAdjustment(d:Dish,prior:Dish[],p:Preferences){
 const s=signals(d),previous=prior.map(signals);
 return (s.role==="meal"?-Math.min(2,previous.filter(t=>t.family===s.family).length)*.95:0)
 +(heartFocus(p)&&s.rich&&previous.some(t=>t.rich&&t.role==="meal")?-1.7:0)
 +(heartFocus(p)&&s.plant&&!previous.some(t=>t.plant)?.8:0)
 +(heartFocus(p)&&s.fibre&&!previous.some(t=>t.fibre)?.8:0)
 +(s.vegetable&&!previous.some(t=>t.vegetable)?.55:0);
}
export function learnAdjustment(d:Dish,entries:Entry[]){
 const linked=historyNewest(entries.filter(e=>!e.journalOnly&&e.dishId===d.id)).slice(0,8);
 return linked.reduce((n,e)=>n+(e.feedback==="Too rich"?-.5:e.feedback==="Not filling"?-.25:e.feedback==="Hard to find"?-.7:e.feedback==="Would order again"?.35:0),0);
}
export function orderingHints(city:string){
 if(["Hangzhou","Shanghai","Urumqi","Zhuhai"].includes(city))return {name:"Chinese",requests:["少放盐，酱汁分开。 / Less salt; sauce separately.","少放油，不要肥肉。 / Less oil; no fatty meat.","不要花椒，微辣。 / No numbing pepper; mildly spicy.","请问有没有色素、添加剂或过敏原？ / Any colorants, additives or allergens?"]};
 if(city==="Seoul")return {name:"Korean",requests:["소스는 따로 주세요. / Sauce separately.","덜 짜게 해 주세요. / Less salt, please.","알레르기 유발 성분이 있나요? / Any allergens?"]};
 if(city==="Lisbon")return {name:"Portuguese",requests:["Pouco sal, molho à parte. / Less salt; sauce separately.","Tem corantes ou alergénios? / Any colorants or allergens?"]};
 if(["Bogotá","Madrid","Barcelona"].includes(city))return {name:"Spanish",requests:["Con poca sal y la salsa aparte. / Less salt; sauce separately.","¿Lleva colorantes o alérgenos? / Any colorants or allergens?"]};
 return {name:"English",requests:["Sauce on the side, please.","Could you use less salt?","Does this contain colorants or allergens?"]};
}
export function currencyFor(city:string){return ["Hangzhou","Shanghai","Urumqi","Zhuhai"].includes(city)?"CNY":city==="Seoul"?"KRW":city==="Bogotá"?"COP":city==="London"?"GBP":"EUR"}
// Optional dessert suggestions, not a limit on what someone may eat.
export function treatSuggestionDay(day:string,count=2){
 const index=(new Date(day+"T12:00:00").getDay()+6)%7;
 const preference=[5,2,0,4,1,6,3];
 return preference.slice(0,Math.max(0,Math.min(7,Math.round(count)))).includes(index);
}

