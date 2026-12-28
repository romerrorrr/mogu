"use client";
import {useState} from "react";
import {cities} from "../lib/catalog";
import {heartFocus,moreFood} from "../lib/intelligence";
type SetupProfile={city:string;mode:string;likes:string;avoid:string;caution?:string;goals:string;heart?:boolean;extra?:boolean;dailyDrink?:boolean;dailyTreat?:boolean;treatsPerWeek?:number;discovery?:"Explore"|"Balanced"|"Familiar";details?:Record<string,string>;health?:Record<string,string>;onboarded?:boolean;profileLanguage?:"en"|"zh"};
const prompts=[
 ["Typical meals","What do you usually eat for breakfast, lunch, dinner and snacks?","平时的早餐、午餐、晚餐和零食通常都吃些什么？"],
 ["Favorite dishes and cuisines","Favorite dishes, cuisines, ingredients and drinks? Include local names if useful.","最喜欢的菜品、料理、食材和饮品？可以直接写中文菜名。"],
 ["Taste and texture","Spice level, numbing pepper, sweetness, texture and preparation preferences?","口味偏好？辣度、麻味、甜度、口感，以及喜欢清蒸、炒、炸或其他做法吗？"],
 ["Dining routine","Delivery, restaurants, cooking, shopping, work schedule and eating with others?","平时点外卖、外出吃饭还是做饭？作息、采购方式，以及通常和谁一起吃饭？"],
 ["Discovery preferences","Foods you are curious to try; what makes a meal enjoyable or convenient?","有哪些想尝试的新菜？你最看重味道、便利、价格、饱腹感还是其他方面？"],
 ["Drink preferences","Usual drinks, frequency, sugar/toppings and water habits?","平时喝什么饮品？频率、甜度、小料，以及饮水习惯？"],
 ["Usual portions and meal frequency","Usual amount, frequency, hunger or satisfaction?","平时一餐大概吃多少？一天几餐？吃完通常饱吗？"],
 ["Personal dining budget","Approximate individual budget and currency, if useful.","个人每天餐饮预算大约是多少？请注明货币。"],
 ["Food reactions and allergens","Known allergies, intolerance or reactions? Only share what you are comfortable sharing.","已知的食物过敏、不耐受或其他反应？仅填写愿意分享的信息。"],
 ["Health context (optional)","Any health goals, clinician guidance, or relevant results you want to keep privately?","有什么健康目标、医生建议或想私下记录的检查结果？（选填）"],
 ["Activity and strength training","Typical activity and any fitness goals or preferences?","平时活动量如何？有没有运动习惯或想实现的体能目标？"]
] as const;
const zhCities=["杭州","上海","首尔","波哥大","里斯本","伦敦","都柏林","马德里","巴塞罗那","乌鲁木齐","珠海"];
export default function ProfileSetup({profile,onSave,disabled=false}:{profile:SetupProfile;onSave:(data:FormData)=>void;disabled?:boolean}){
 const [language,setLanguage]=useState<"en"|"zh">(profile.profileLanguage||"en");
 const zh=language==="zh",t=(a:string,b:string)=>zh?b:a;
 return <details className="meal profile-setup" open={!profile.onboarded&&!profile.likes?true:undefined}><summary><span>{t("Food profile","饮食档案")}</span><small>{t("Set up or update","填写或更新")}</small></summary><div className="profile-setup-languages"><button type="button" aria-pressed={!zh} onClick={()=>setLanguage("en")}>English</button><button type="button" aria-pressed={zh} onClick={()=>setLanguage("zh")}>简体中文</button></div>
 <p>{t("Tell Mogu how you like to eat. Everything is optional and saved to your account. Your favorites, ingredient filters, goals and discovery choices influence suggestions. Budget is used only when there are enough prices from your own logs.","告诉 Mogu 你的饮食习惯。所有问题均为选填，答案会保存在你的私人账户里。食物喜好、忌口、目标和探索偏好会影响推荐，其他答案作为参考。")}</p>
 <form className="setup-form" onSubmit={e=>{e.preventDefault();onSave(new FormData(e.currentTarget));}}>
 <input type="hidden" name="language" value={language}/>
 <label>{t("Current city","目前所在城市")}<select name="city" defaultValue={profile.city}>{cities.map((c,i)=><option key={c} value={c}>{zh?zhCities[i]:c}</option>)}</select></label>
 <label>{t("Dining mode","主要用餐方式")}<select name="mode" defaultValue={profile.mode}>{["Dining out","Delivery","Supermarket","Travel","Cooking"].map((v,i)=><option key={v} value={v}>{zh?["外出就餐","点外卖","超市购买","旅行","自己做饭"][i]:v}</option>)}</select></label>
 <label>{t("Goals (optional)","饮食和健康目标（选填）")}<textarea name="goals" defaultValue={profile.goals} placeholder={t("Enjoy food, feel satisfied, eat more variety…","享受美食、吃得满足、增加饮食多样性……")}/></label>
 <label>{t("Foods you love, separated by commas","喜欢的食物，用逗号分隔")}<textarea name="likes" defaultValue={profile.likes} placeholder={t("Tofu, dumplings, rice…","豆腐，饺子，米饭……")}/></label>
 <label>{t("Foods to avoid, separated by commas","不吃或想避免的食材，用逗号分隔")}<textarea name="avoid" defaultValue={profile.avoid}/></label>
 <label>{t("Possible food reaction triggers (keep out of automatic suggestions)","可能引起食物反应的食材（不自动推荐）")}<textarea name="caution" defaultValue={profile.caution||""}/></label>
 <p className="muted">{t("Ingredient filters use catalog descriptions. They cannot verify ingredients, portions, or cross-contact in restaurant meals.","食材筛选依据菜品描述，无法确认餐厅使用的配料、分量或是否存在交叉接触。")}</p>
 <label>{t("How much variety?","喜欢尝试新菜吗？")}<select name="discovery" defaultValue={profile.discovery||"Balanced"}><option value="Balanced">{t("Balanced","熟悉和新菜各有一些")}</option><option value="Explore">{t("Explore","多尝试新菜")}</option><option value="Familiar">{t("Familiar","以熟悉的菜为主")}</option></select></label>
 <label><input type="checkbox" name="heart" defaultChecked={heartFocus(profile)}/>{t("Heart-friendly choices (LDL)","优先推荐富含膳食纤维和植物蛋白的食物")}</label>
 <label><input type="checkbox" name="extra" defaultChecked={moreFood(profile)}/>{t("More substantial meals (weight or muscle gain)","推荐更有饱腹感、更充实的搭配")}</label>
 <label><input type="checkbox" name="dailyDrink" defaultChecked={profile.dailyDrink??false}/>{t("Optional drink ideas","提供可选饮品推荐")}</label>
 <label><input type="checkbox" name="dailyTreat" defaultChecked={profile.dailyTreat??false}/>{t("Optional dessert ideas","提供可选甜点推荐")}</label>
 <label>{t("Dessert suggestions per week (not a limit)","每周甜点推荐次数（不是食用限制）")}<select name="treatsPerWeek" defaultValue={profile.treatsPerWeek??2}>{[0,1,2,3,4,5,6,7].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
 <h3>{t("A little more about you","更多关于你的信息")}</h3>
 {prompts.map(([key,en,cn])=><label key={key}>{t(en,cn)}<textarea name={key} defaultValue={profile.details?.[key]??profile.health?.[key]??""}/></label>)}
 <button type="submit" disabled={disabled} className="primary">{t("Save my food profile","保存我的饮食档案")}</button>
 </form></details>
}

