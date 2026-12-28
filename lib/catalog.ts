import {avoidTerms,foodTerms,foodMatches,normalizeFood,matchesAny,historyNewest,budgetForDay,knownCosts,pricePreference,cityAffinity} from "./preferences.ts";
import {photoSources} from "./photo-index.ts";
import {chinaMenu as extraChinaMenu} from "./china-menu.ts";
import type {MealRestaurant} from "./restaurants";
import {signals,foodAdvice,heartFocus,moreFood,learnAdjustment,varietyAdjustment,goalAdjustment,currencyFor} from "./intelligence.ts";
export type Slot="Breakfast"|"Lunch"|"Dinner"|"Snack";
export type Dish={id:string;name:string;local:string;slot:Slot;desc:string;tag:string;pair:string;order:string;symbol:string;occasion?:boolean;discovery?:boolean;photoPending?:boolean};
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
{id:"mushroom-tofu-soup",name:"Tofu & mushroom soup",local:"豆腐菌菇汤",slot:"Dinner",desc:"A comforting bowl of tofu and mushrooms.",tag:"Chinese",pair:"Add rice or noodles and a side according to your appetite.",order:"Confirm ingredients and preparation.",symbol:""},
{id:"dim-sum",name:"Steamed dim sum",local:"清蒸点心",slot:"Lunch",desc:"A selection of steamed dumplings.",tag:"Dim sum",pair:"Choose accompanying dishes you enjoy.",order:"Check filling ingredients and preparation with the restaurant.",symbol:""},
{id:"s1",name:"Fruit & plain yogurt",local:"水果 · 原味酸奶",slot:"Snack",desc:"Fresh fruit with creamy yogurt.",tag:"Supermarket",pair:"Nuts are another satisfying addition.",order:"原味 / Plain",symbol:"🍐"},
{id:"s2",name:"Tea with tapioca",local:"茶饮 · 珍珠",slot:"Snack",desc:"Enjoy a tea-shop favorite.",tag:"Tea shop",pair:"Choose sweetness to taste; tea is not a replacement for a meal.",order:"三分糖 / 30% sugar",symbol:"🧋"},
{id:"s3",name:"Edamame & fruit",local:"毛豆 · 水果",slot:"Snack",desc:"A simple supermarket snack.",tag:"Supermarket",pair:"Choose the amount that satisfies you.",order:"少盐 / Less salt",symbol:"🍇"},
];
export type Rating="Loved"|"Liked"|"Okay"|"Not for me";
export type Entry={id:string;date:string;slot:Slot;dishId?:string;name:string;rating:Rating;notes:string;restaurant?:MealRestaurant;journalOnly?:boolean;kind?:"drink"|"treat";feedback?:string;portion?:string;cost?:number;currency?:string;city?:string;loggedAt?:string};
export function dateKey(d:Date){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
export function localDate(key:string){return new Date(key+"T12:00:00")}
export function weekDates(date:string){const d=localDate(date); const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return Array.from({length:7},(_,i)=>{let n=new Date(d);n.setDate(d.getDate()+i);return dateKey(n)})}
export const cities=['Hangzhou','Shanghai','Seoul','Bogotá','Lisbon','London','Dublin','Madrid','Barcelona','Urumqi','Zhuhai'];
export const lang=(city='Hangzhou')=>[0,0,1,2,3,4,4,2,2,0,0][cities.indexOf(city)]??4;
const regions=new Map<string,string>(), names=new Map<string,string[]>();
const extra=`Breakfast
eggwrap|Egg jianbing|鸡蛋煎饼
millet|Millet porridge & egg|小米粥 鸡蛋
riceball|Vegetable rice roll|素饭团
shaomai|Mushroom shumai|香菇烧麦
sweet|Sweet potato & soy milk|烤红薯 豆浆
zong|Red bean rice parcel|红豆粽
dou|Savory tofu pudding|咸豆花
Lunch
har|Har gow|水晶虾饺
crab|Crab dumplings|蟹粉蒸饺
veg|Steamed vegetable dumplings|素蒸饺
rice|Mushroom claypot rice|香菇煲仔饭
shr|Shrimp rice rolls|鲜虾肠粉
silk|Silken tofu with rice|嫩豆腐 米饭
lotus|Lotus root & shrimp rice|莲藕虾仁盖饭
ses|Sesame noodles|麻酱面
poke|Salmon sashimi rice bowl|三文鱼刺身饭
Dinner
wshr|Shrimp wonton soup|鲜虾馄饨
yam|Yam & mushroom soup|山药菌菇汤
egg|Tomato and egg noodles|番茄鸡蛋面
bean|Braised tofu with rice|家常豆腐 米饭
pot|Mushroom hot pot|菌菇火锅
con|Shrimp congee|鲜虾粥
bok|Bok choy & tofu noodles|青菜豆腐面
steam|Steamed egg with shrimp|虾仁蒸蛋
Snack
pear|Asian pear|雪梨
wal|Walnuts & dates|核桃 红枣
black|Black sesame soup|黑芝麻糊
milk|Soy milk|豆浆
riceTea|Roasted rice tea|玄米茶
fruitTea|Fruit tea|水果茶
Breakfast
oat|Oatmeal with banana|香蕉燕麦粥|바나나 오트밀|Avena con banano|Aveia com banana
yog|Yogurt with nuts|坚果酸奶|견과류 요거트|Yogur con nueces|Iogurte com nozes
eggtoast|Egg toast|鸡蛋吐司|계란 토스트|Tostada con huevo|Torrada com ovo
avo|Avocado toast|牛油果吐司|아보카도 토스트|Tostada con aguacate|Torrada com abacate
fruit|Fruit bowl & yogurt|水果酸奶碗|과일 요거트|Fruta con yogur|Fruta com iogurte
omelet|Mushroom omelette|蘑菇煎蛋|버섯 오믈렛|Tortilla de champiñones|Omelete de cogumelos
bread|Whole grain toast|全麦吐司|통밀 토스트|Pan integral tostado|Torrada integral
Lunch
sushi|Vegetable sushi|蔬菜寿司|야채 초밥|Sushi vegetal|Sushi vegetariano
lentil|Lentil soup|扁豆汤|렌틸콩 수프|Sopa de lentejas|Sopa de lentilhas
salad|Chickpea salad|鹰嘴豆沙拉|병아리콩 샐러드|Ensalada de garbanzos|Salada de grão-de-bico
pasta|Tomato pasta|番茄意面|토마토 파스타|Pasta con tomate|Massa com tomate
tofu|Tofu salad|豆腐沙拉|두부 샐러드|Ensalada de tofu|Salada de tofu
tuna|Tuna sandwich|金枪鱼三明治|참치 샌드위치|Sándwich de atún|Sandes de atum
mak|Salmon maki|三文鱼卷|연어 마키|Maki de salmón|Maki de salmão
Dinner
udon|Vegetable udon|蔬菜乌冬面|야채 우동|Udon con verduras|Udon com legumes
broth|Vegetable soup|蔬菜汤|채소 수프|Sopa de verduras|Sopa de legumes
miso|Miso soup with tofu|豆腐味噌汤|두부 미소국|Sopa miso con tofu|Sopa miso com tofu
mush|Mushroom risotto|蘑菇烩饭|버섯 리소토|Risotto de champiñones|Risoto de cogumelos
friedrice|Vegetable fried rice|蔬菜炒饭|야채볶음밥|Arroz salteado con verduras|Arroz salteado com legumes
prawn|Shrimp pasta|虾仁意面|새우 파스타|Pasta con camarones|Massa com camarão
eggveg|Vegetable omelette|蔬菜煎蛋|야채 오믈렛|Tortilla de verduras|Omelete de legumes
Snack
alm|Almonds|杏仁|아몬드|Almendras|Amêndoas
ban|Banana & yogurt|香蕉酸奶|바나나 요거트|Banano con yogur|Banana com iogurte
tea|Jasmine tea|茉莉花茶|자스민차|Té de jazmín|Chá de jasmim
nuts|Mixed nuts|混合坚果|모둠 견과류|Frutos secos|Frutos secos
apple|Apple & peanut butter|苹果 花生酱|사과 땅콩버터|Manzana con crema de maní|Maçã com manteiga de amendoim
berries|Berries & yogurt|莓果酸奶|베리 요거트|Frutos rojos con yogur|Frutos vermelhos com iogurte
orange|Fresh orange|橙子|오렌지|Naranja|Laranja
Lunch
gim|Vegetable gimbap|야채김밥|Seoul
aji|Ajiaco|Ajiaco|Bogotá
bac|Chickpeas & cod|Grão com bacalhau|Lisbon
jack|Jacket potato with beans|Jacket potato with beans|London
soda|Vegetable soup & soda bread|Vegetable soup & soda bread|Dublin
gar|Chickpea stew|Potaje de garbanzos|Madrid
esc|Roasted vegetables on toast|Torrada d’escalivada|Barcelona
long|Longjing shrimp|龙井虾仁|Hangzhou
scallion|Scallion oil noodles|葱油拌面|Shanghai`;
// Additional generic dishes commonly found in Chinese restaurants and cafés.
const chinaMenu: Array<[string,string,string,Slot,boolean?]> = [
 ["avocado-egg-sandwich","Hot avocado & egg sandwich","厚蛋牛油果热压三明治","Breakfast"],
 ["pumpkin-congee","Pumpkin millet congee","南瓜小米粥","Breakfast"],
 ["meicai-flatbread","Preserved vegetable flatbread","梅干菜烧饼","Breakfast"],
 ["mantou","Steamed mantou buns","馒头","Breakfast"],
 ["youtiao","Youtiao dough sticks","油条","Breakfast",true],
 ["celery-dumplings","Celery & pork dumplings","芹菜鲜肉饺","Lunch"],
 ["mushroom-chestnut-dumplings","Shiitake, water chestnut & pork dumplings","冬菇马蹄鲜肉饺","Lunch"],
 ["shrimp-shengjian","Pan-fried shrimp shengjian","鲜虾生煎","Lunch",true],
 ["pork-shengjian","Classic pork shengjian","鲜肉生煎","Lunch",true],
 ["malatang-tofu","Mushroom & tofu malatang","菌菇豆腐麻辣烫","Dinner"],
 ["hunan-beef","Hunan stir-fried beef","湘式小炒牛肉","Dinner",true],
 ["sweet-sour-pork","Sweet-and-sour pork","糖醋里脊","Dinner",true],
 ["tomato-beef-hotpot","Tomato beef hot pot","番茄肥牛火锅","Dinner"],
 ["cheeseburger","Double cheeseburger","双层芝士牛肉堡","Lunch",true],
 ["cheese-riceball","Cheese rice ball","芝士饭团","Lunch",true],
 ["oden","Oden","关东煮","Dinner"],
 ["porcini-hotpot","Yunnan porcini mushroom hot pot","云南牛肝菌火锅","Dinner"],
 ["lamb-skewers","Xinjiang grilled lamb skewers","新疆烤羊肉串","Dinner",true],
 ["crab-xiaolongbao","Crab xiaolongbao","纯蟹粉小笼","Lunch"],
 ["sashimi","Sashimi assortment","生鱼片","Lunch"],
 ["sushi-set","Sushi assortment","寿司拼盘","Dinner"],
 ["rice-green-tea","Sticky-rice green tea","糯米香绿茶","Snack"],
 ["melon-oolong","Melon oolong tea","甜瓜乌龙","Snack"],
 ["boba-tea-jelly","Milk tea with tapioca & jelly","波霸奶茶 茶冻","Snack"],
 ["pistachio-yogurt","Pistachio sticky-rice yogurt shake","开心果白糯米酸奶奶昔","Snack",true],
 ["sesame-milk","Black sesame milk dessert","黑芝麻炖牛奶","Snack",true],
 ["osmanthus-rice-cake","Osmanthus rice cake","桂花米糕","Snack",true],
 ["sticky-rice-cake","Sticky rice cake","糯米糕","Snack",true],
 ["yellow-rice-cake","Yellow millet rice cake","黄米糕","Snack",true],
 ["egg-waffle","Hong Kong egg waffle","鸡蛋仔","Snack",true],
 ["osmanthus-pastry","Osmanthus pastry","桂花酥","Snack",true],
 ["dubai-cookie","Pistachio chocolate cookie","迪拜巧克力曲奇","Snack",true],
 ["jasmine-icecream","Jasmine milk ice cream","茉莉牛乳冰淇淋","Snack",true],
 ["rice-gelato","Rice gelato","大米冰淇淋","Snack",true]
];
for(const [id,name,local,slot,occasion] of chinaMenu){
 regions.set(id,"China");names.set(id,[local,name]);
 dishes.push({id,name,local,slot,occasion,desc:"Look for this dish by its local name.",tag:slot==="Snack"?"Tea & sweets":"Chinese",pair:pairing(name,slot),order:"Confirm ingredients and preparation with the restaurant.",symbol:""});
}

// Discovery collection: orderable dish ideas, not verified local restaurant listings.
const discoveryMenu: Array<[string,string,string,Slot,string,string,string]> = [
 [
  "grain-congee",
  "Multigrain congee with soy milk",
  "杂粮粥 · 豆浆",
  "Breakfast",
  "Chinese breakfast",
  "A warm mixed-grain bowl; add soy milk or egg and fruit to make it satisfying.",
  "杂粮粥，无糖豆浆 / Multigrain congee and unsweetened soy milk"
 ],
 [
  "soy-oat",
  "Soy milk oatmeal",
  "豆浆燕麦粥",
  "Breakfast",
  "Café or supermarket",
  "Oats with soy milk; add fruit and nuts if available.",
  "无糖豆浆燕麦粥 / Oatmeal with unsweetened soy milk"
 ],
 [
  "tofu-bao",
  "Steamed tofu & greens baozi",
  "豆腐青菜包",
  "Breakfast",
  "Street food",
  "Soft buns with a vegetable and tofu filling; pair with soy milk and fruit.",
  "豆腐青菜包，蒸的 / Steamed tofu and greens buns"
 ],
 [
  "egg-rice-roll",
  "Steamed egg rice rolls",
  "鸡蛋肠粉",
  "Breakfast",
  "Dim sum",
  "Silky rice rolls with egg; enjoy with vegetables and soy milk.",
  "鸡蛋肠粉，酱汁分开 / Sauce separately"
 ],
 [
  "pumpkin-soy",
  "Steamed pumpkin & soy milk",
  "蒸南瓜 · 豆浆",
  "Breakfast",
  "Chinese breakfast",
  "Pumpkin with soy milk; add a bun, egg or nuts if you want a more substantial breakfast.",
  "蒸南瓜，无糖豆浆 / Steamed pumpkin and soy milk"
 ],
 [
  "chive-egg-dumpling",
  "Steamed chive & egg dumplings",
  "韭菜鸡蛋蒸饺",
  "Lunch",
  "Dumplings",
  "A new steamed filling; add vegetables and another protein if the filling is small.",
  "韭菜鸡蛋蒸饺 / Steamed chive and egg dumplings"
 ],
 [
  "shrimp-mushroom-dumpling",
  "Steamed shrimp shumai",
  "鲜虾烧卖",
  "Lunch",
  "Dim sum",
  "A different dim sum option; check whether the filling also contains fatty pork.",
  "鲜虾烧卖，问一下肉馅 / Ask about filling"
 ],
 [
  "steamed-tofu-shrimp",
  "Steamed shrimp & tofu",
  "虾仁蒸豆腐",
  "Lunch",
  "Chinese",
  "Order rice and greens alongside for a full meal.",
  "虾仁蒸豆腐，配米饭和青菜 / Add rice and greens"
 ],
 [
  "tomato-egg-rice",
  "Tomato & egg rice bowl",
  "番茄炒蛋盖饭",
  "Lunch",
  "Chinese",
  "Soft egg and tomato over rice; add tofu or greens if desired.",
  "番茄炒蛋盖饭，少盐 / Less salt"
 ],
 [
  "viet-spring-roll",
  "Vietnamese fresh shrimp rolls",
  "越南鲜虾春卷",
  "Lunch",
  "Vietnamese",
  "Fresh rice-paper rolls, not fried. Add a substantial side or soup if needed.",
  "鲜虾春卷，非油炸 / Fresh, not fried"
 ],
 [
  "salmon-avocado-bowl",
  "Salmon & avocado sashimi rice bowl",
  "三文鱼牛油果丼饭",
  "Lunch",
  "Japanese",
  "A rice bowl with raw fish and avocado; choose a reputable restaurant and add greens.",
  "三文鱼牛油果饭，酱汁分开 / Sauce separately"
 ],
 [
  "tofu-egg-custard",
  "Shrimp & tofu steamed egg",
  "虾仁豆腐蒸蛋",
  "Dinner",
  "Chinese",
  "A delicate steamed egg custard with tofu and shrimp; add rice and greens.",
  "虾仁豆腐蒸蛋，配米饭 / Add rice"
 ],
 [
  "yuba-spinach",
  "Spinach & tofu skin salad",
  "菠菜拌腐竹",
  "Dinner",
  "Chinese",
  "A vegetable and soy-protein side; order with rice or noodles and a main dish.",
  "菠菜拌腐竹，不要花椒 / No numbing pepper"
 ],
 [
  "broccoli-tofu",
  "Broccoli & tofu rice set",
  "西兰花豆腐 · 米饭",
  "Dinner",
  "Chinese",
  "Broccoli and tofu served with rice; ask whether tofu is deep-fried.",
  "西兰花豆腐配米饭，少盐 / Rice and less salt"
 ],
 [
  "eggplant-tofu",
  "Braised eggplant & tofu rice",
  "茄子豆腐盖饭",
  "Dinner",
  "Chinese",
  "Eggplant and tofu over rice; preparation can use a lot of oil, so ask about the method.",
  "茄子豆腐盖饭，少盐 / Less salt"
 ],
 [
  "tomato-lentil",
  "Tomato & lentil soup",
  "番茄扁豆汤",
  "Dinner",
  "International café",
  "A hearty lentil soup; look for Mediterranean cafés and add bread or rice.",
  "番茄扁豆汤 / Tomato lentil soup"
 ],
 [
  "lotus-mushroom",
  "Lotus root & mushroom rice set",
  "莲藕香菇 · 米饭",
  "Dinner",
  "Chinese",
  "Crunchy lotus root with mushrooms; add tofu or egg and rice.",
  "莲藕香菇，配豆腐和米饭 / Add tofu and rice"
 ],
 [
  "sesame-soba",
  "Sesame soba & edamame",
  "芝麻荞麦面 · 毛豆",
  "Dinner",
  "Japanese",
  "Soba with edamame and sesame dressing; add vegetables and tofu if desired.",
  "荞麦面加毛豆，酱汁分开 / Sauce separately"
 ],
 [
  "tofu-kimchi-rice",
  "Tofu & vegetable bibimbap",
  "豆腐蔬菜拌饭",
  "Dinner",
  "Korean",
  "Mixed vegetables and tofu over rice; ask for mild sauce separately.",
  "豆腐蔬菜拌饭，微辣，酱汁分开 / Mild, sauce separately"
 ],
 [
  "soy-yogurt-fruit",
  "Soy yogurt & fruit",
  "豆乳酸奶水果",
  "Snack",
  "Supermarket",
  "Plain soy yogurt with fresh fruit and nuts if available.",
  "原味豆乳酸奶 / Plain soy yogurt"
 ],
 [
  "hummus-pita",
  "Hummus & whole-grain pita",
  "鹰嘴豆泥 · 全麦皮塔饼",
  "Snack",
  "Mediterranean café",
  "A chickpea dip with bread; try a Mediterranean restaurant or supermarket.",
  "鹰嘴豆泥 / Hummus"
 ],
 [
  "edamame-tofu",
  "Chilled tofu & edamame",
  "凉拌豆腐毛豆",
  "Snack",
  "Japanese or Chinese",
  "A soy-based side; choose a sauce you enjoy and add rice if making a meal.",
  "凉拌豆腐毛豆，少盐 / Less salt"
 ]
];
for(const [id,name,local,slot,tag,pair,order] of discoveryMenu){regions.set(id,"China");names.set(id,[local,name]);dishes.push({id,name,local,slot,tag,desc:"A new dish to look for when ordering.",pair,order,symbol:"",discovery:true});}
let group:Slot='Breakfast';
for(const row of extra.split('\n')){
 if(!row.includes('|')){group=row as Slot;continue}
 const [id,name,local,...rest]=row.split('|');
 regions.set(id,rest.length===3?'world':rest[0]||'China');
 names.set(id,[local,...rest,name]);
 dishes.push({id,name,local,slot:group,desc:group==='Snack'?'A café or supermarket option.':'Look for this dish by its local name.',tag:regions.get(id)==='world'?'International':regions.get(id)!,pair:pairing(name,group),order:'Confirm ingredients and preparation with the restaurant.',symbol:''})
}
for(const [id,name,local,slot,tag,pair] of extraChinaMenu){
 regions.set(id,"China");
 names.set(id,[name,local]);dishes.push({id,name,local,slot,tag,pair,desc:"Look for this dish in restaurants or delivery; availability varies.",order:"确认配料、汤底和酱料 / Confirm ingredients, broth and sauces.",symbol:"",discovery:true,photoPending:!photoSources[id]});
}
function pairing(name:string,s:Slot){
 if(s==='Snack')return 'Enjoy alongside your usual meals.';
 if(s==='Breakfast')return /toast|bread/i.test(name)?'Try fruit and yogurt or soy milk alongside.':'Pair with whole grain toast or nuts if you like.';
 if(/soup|salad|broth|egg|tofu salad/i.test(name))return 'Include rice or bread and a protein side such as tofu or egg.';
 if(/rice|noodle|pasta|udon|potato/i.test(name))return 'Try leafy greens and tofu or beans alongside.';
 return 'Add vegetables and a side of rice or whole grain bread to suit your appetite.'
}
export type Preferences={likes?:string;avoid?:string;caution?:string;city?:string;mode?:string;goals?:string;choice?:Record<string,string>;heart?:boolean;extra?:boolean;favoriteIds?:string[];seedChoice?:Record<string,string>;health?:Record<string,string>;discovery?:"Explore"|"Balanced"|"Familiar";treatsPerWeek?:number;dailyDrink?:boolean;dailyTreat?:boolean;};
const norm=(s:string)=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9一-鿿가-힣]+/g,' ').trim();
export function available(city='Hangzhou'){
 const l=lang(city);
 return dishes.filter(d=>{const r=regions.get(d.id)||'China';return r==='world'||r===city||(!l&&r==='China')}).map(d=>regions.get(d.id)==='world'?{...d,local:names.get(d.id)![l]}:d)
}
const aliases:Record<string,string[]>={har:['har gow','hargow','虾饺','dumplings de camaron','dumplings de camarones','dumplings de gamba'],l1:['shrimp dumplings'],l5:['wontons de hongos','wonton de hongos'],b1:['sanduche de huevo con aguacate','sandwich de huevo con aguacate'],s2:['bubble tea','boba','珍珠奶茶','te de burbujas'],l4:['soba'],d4:['bibimbap'],wshr:['wontons de camaron'],d3:['rice cakes','年糕']};
export function matches(name:string){
 const s=norm(name);if(!s)return [];
 return dishes.map(d=>{const a=[d.name,d.local,...(names.get(d.id)||[]),...(aliases[d.id]||[])].map(norm).filter(Boolean);
 const n=Math.max(0,...a.map(t=>t===s?1000+t.length:((/[一-鿿]/.test(t)?s.includes(t):(' '+s+' ').includes(' '+t+' '))?t.length:0)));
 return {d,n}}).filter(x=>x.n).sort((a,b)=>b.n-a.n).slice(0,3).map(x=>x.d)
}
export function matchedDish(name:string,slot:Slot){return matches(name).find(d=>d.slot===slot&&[d.name,d.local].map(norm).includes(norm(name)))}
const fibre=/oat|lentil|chickpea|whole grain|beans|edamame/i;
const plant=/tofu|soy|almond|walnut|nuts|avocado|peanut/i;
export function reason(d:Dish,p:Preferences){
 const focus=p.heart??/cholesterol|colesterol|ldl/i.test(p.goals||'');
 return [focus&&fibre.test(d.name)?'A source of dietary fibre.':focus&&plant.test(d.name)?'Includes plant protein or unsaturated fats.':'',moreFood(p)&&d.slot!=='Snack'?'For a more substantial meal, add nuts, avocado or an extra side you enjoy.':''].filter(Boolean).join(' ')
}
const text=(d:Dish)=>normalizeFood([d.name,d.local,d.tag,d.desc].join(' '));
export function excluded(d:Dish,p:Preferences){return avoidTerms(p).some(t=>foodMatches(text(d),t))}
function hash(s:string){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>16;return (h>>>0)/4294967296}
const byId=new Map(dishes.map(d=>[d.id,d]));
const normalizedNames=new Map(dishes.map(d=>[d.id,norm(d.name)]));
const relatedWords=new Map(dishes.map(d=>[d.id,normalizedNames.get(d.id)!.split(" ").filter(t=>t.length>3&&!["with","rice","vegetable"].includes(t))]));
// Rank each slot once for the entire week; normalize history and dish names only once.
export function planWeek(date:string,slot:Slot,entries:Entry[],revision=0,p:Preferences={},other:Record<string,Dish[]>={},role?:"drink"|"treat"|"snack"):Record<string,Dish[]>{
 const avoid=avoidTerms(p),likes=foodTerms(p.likes),favorites=new Set(p.favoriteIds||[]),week=weekDates(date),used=new Set<string>(),shown=new Map<string,number>(),usedFamilies=new Map<string,number>(),result:Record<string,Dish[]>={};
 const city=p.city||"Hangzhou",currency=currencyFor(city),daily=budgetForDay(p.health?.["Personal dining budget"],currency);
 const chronological=historyNewest(entries.filter(e=>!e.journalOnly&&e.date<=week[6]));
 const target={Familiar:2,Balanced:3,Explore:4}[p.discovery||"Balanced"];
 let newPicks=0,knownPicks=0;
 const protectSides=(d:Dish)=>matchesAny(d.pair,avoid)?{...d,pair:"Choose a side you enjoy and confirm its ingredients."}:d;
 const pool=available(city).filter(d=>d.slot===slot&&(!role||signals(d).role===role)&&!avoid.some(t=>foodMatches(text(d),t))).map(d=>{
  const txt=text(d),words=relatedWords.get(d.id)||[];
  const base=Math.min(2,likes.filter(t=>foodMatches(txt,t)).length)*1.1+(favorites.has(d.id)?.65:0)+(regions.get(d.id)===city?.65:0)+cityAffinity(city,d.tag)+(p.mode==="Supermarket"&&d.tag==="Supermarket"?1:0);
  return {d:protectSides(d),words,base};
 });
 const history=chronological.flatMap(e=>{
  const d=e.dishId?byId.get(e.dishId):matchedDish(e.name,e.slot);return d?[{date:e.date,id:d.id,name:normalizedNames.get(d.id)||norm(d.name),v:({"Loved":2,"Liked":1,"Okay":0,"Not for me":-5})[e.rating]||0}]:[];
 });
 // Compute the direct and related feedback only once per dish per week day.
 for(const key of week){
  const hist=history.filter(e=>e.date<key),recent=chronological.filter(e=>e.date<key).slice(0,50);
  const costs=daily?knownCosts(chronological,key,city,currency):new Map<string,number>();
  const familiar=new Set([...favorites,...hist.filter(e=>e.v>=0).map(e=>e.id)]);
  const choiceKey=key+(role==="drink"?"Drink":role==="treat"?"Treat":slot);
  const selectedId=p.choice?.[choiceKey];
  const prior=other[key]||[];
  const ranked=pool.map(({d,words,base})=>{
   let direct=0,shared=0,dc=0,sc=0;
   for(const e of hist){if(e.id===d.id){if(dc<4){direct+=e.v;dc++}}else if(sc<6&&words.some(w=>e.name.includes(w))){shared+=e.v*.13;sc++}if(dc>=4&&sc>=6)break;}
   const family=signals(d).family,novel=!familiar.has(d.id),repeat=hist.some(e=>e.id===d.id&&e.date>=week[0])?.45:0;
   const goal=goalAdjustment(d,p,prior);
   return {d,novel,goal,score:hash(key+revision+d.id)*1.35+base+goal-(slot!=="Snack"?Math.min(3,usedFamilies.get(family)||0)*.20:0)-repeat+(p.seedChoice?.[choiceKey]===d.id?.30:0)+varietyAdjustment(d,prior,p)+learnAdjustment(d,recent)+pricePreference(costs.get(d.id),daily,slot)+Math.max(-7,Math.min(2.6,direct))+Math.max(-1,Math.min(1,shared))};
  }).sort((a,b)=>b.score-a.score||a.d.id.localeCompare(b.d.id));
  const explicit=selectedId?byId.get(selectedId):undefined;
  const manual=ranked.find(x=>x.d.id===selectedId)||(explicit&&explicit.slot===slot&&(!role||signals(explicit).role===role)&&!excluded(explicit,p)
   ?{d:protectSides(explicit),novel:!familiar.has(explicit.id),goal:goalAdjustment(explicit,p,prior),score:0}:undefined);
  const unused=ranked.filter(x=>!used.has(x.d.id)&&x.score>-2),first=unused[0]||ranked[0];
  const quotaApplies=slot!=="Snack"&&(favorites.size>0||hist.length>0);
  const daysLeft=week.length-week.indexOf(key);
  // Spread viable discovery dishes across the week rather than forcing them
  // into every meal or making a weak recommendation to hit a number.
  const wantNew=quotaApplies&&newPicks<target&&(target-newPicks>=daysLeft||newPicks<Math.round((week.indexOf(key)+1)*target/7));
  const wantKnown=quotaApplies&&!wantNew&&knownPicks<7-target;
  const preference=first&&(wantNew||wantKnown)?unused.find(x=>x.novel===wantNew&&x.score>=first.score-2.4&&x.goal>=first.goal-1.5):undefined;
  const pick=manual||preference||first;
  const alt=ranked.filter(x=>x.d.id!==pick?.d.id).sort((a,b)=>
   (b.score-.24*Math.min(3,shown.get(b.d.id)||0))-(a.score-.24*Math.min(3,shown.get(a.d.id)||0))||a.d.id.localeCompare(b.d.id));
  result[key]=pick?[pick,...alt].slice(0,3).map(x=>x.d):[];
  for(const d of result[key])shown.set(d.id,(shown.get(d.id)||0)+1);
  if(pick){
   used.add(pick.d.id);const family=signals(pick.d).family;usedFamilies.set(family,(usedFamilies.get(family)||0)+1);
   if(pick.novel)newPicks++;else knownPicks++;
  }
 }
 return result;
}
export function wholeWeek(date:string,entries:Entry[],revision=0,p:Preferences={}){
 const prior:Record<string,Dish[]>={}, result:Record<string,Record<string,Dish[]>>={};
 for(const slot of slots){const next=planWeek(date,slot,entries,revision,p,prior,slot==="Snack"?"snack":undefined);result[slot]=next;for(const [day,ds] of Object.entries(next)){if(ds[0]) (prior[day]??=[]).push(ds[0]);}}
 result.Drink=planWeek(date,"Snack",entries,revision,p,prior,"drink");result.Treat=planWeek(date,"Snack",entries,revision,p,prior,"treat");return result;
}
export function options(date:string,slot:Slot,entries:Entry[],revision=0,p:Preferences={}){
 return planWeek(date,slot,entries,revision,p)[date]||[];
}

// Local nearest-neighbour classifier. User-confirmed examples stay in the journal.
const dictionary:Record<string,string>={camarones:'shrimp',camaron:'shrimp',gambas:'shrimp',langostinos:'shrimp',setas:'mushroom',hongos:'mushroom',champinones:'mushroom',sopa:'soup',arroz:'rice',tomate:'tomato',huevo:'egg',huevos:'egg',aguacate:'avocado',fideos:'noodles',avena:'oats',verduras:'vegetable',vegetales:'vegetable',vapor:'steamed',leche:'milk',soya:'soy',soja:'soy',lentejas:'lentil',te:'tea',perlas:'tapioca',platano:'banana',yogur:'yogurt',fruta:'fruit',tostada:'toast',empanaditas:'dumplings',dumpling:'dumplings',wonton:'wontons',mushrooms:'mushroom',prawns:'shrimp',veggies:'vegetable',vegetables:'vegetable'};
function features(input:string){
 const tokens=norm(input).split(' ').filter(t=>t.length>1&&!/^(con|una|unos|unas|comi|hoy|ayer|para|del|the|and|ate|with|had|some|de|la|el|un|en|lunch|dinner|breakfast|mi|me|las|los|muy|que|estaba)$/.test(t)).map(t=>dictionary[t]||t);
 const v=new Set<string>();
 for(const t of tokens){v.add('='+t);for(let i=0;i<t.length-1;i++)v.add(t.slice(i,i+2))}
 return v
}
function cosine(a:Set<string>,b:Set<string>){
 let common=0;
 for(const t of a)if(b.has(t))common++;
 return common/Math.sqrt((a.size||1)*(b.size||1))
}
let examples: {id:string;v:Set<string>}[]|undefined;
const getExamples=()=>examples??=dishes.flatMap(d=>[d.name,d.local,...(names.get(d.id)||[]),...(aliases[d.id]||[])].map(t=>({id:d.id,v:features(t)})));
export function interpret(input:string,history:Entry[]){
 const query=features(input);if(!query.size)return [];
 const scores=new Map<string,number>();
 const add=(id:string,n:number)=>scores.set(id,Math.max(scores.get(id)||0,n));
 for(const {id,v} of getExamples())add(id,cosine(query,v));
 for(const e of history)if(e.dishId&&!e.journalOnly)add(e.dishId,cosine(query,features(e.name))*1.15);
 for(const d of matches(input))add(d.id,norm(d.name)===norm(input)?1.2:.62);
 return dishes.filter(d=>scores.get(d.id)>=.44).sort((a,b)=>scores.get(b.id)-scores.get(a.id)).slice(0,3)
}

