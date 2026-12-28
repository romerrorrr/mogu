export type MealRestaurant={name:string;city:string;favorite:boolean};

export function restaurantForEntry(input:string,city:string,favorite:boolean):MealRestaurant|undefined {
 const name=input.trim().replace(/\s+/g," ").slice(0,120);
 return name?{name,city,favorite}:undefined;
}

export function favoriteRestaurants(entries:ReadonlyArray<{restaurant?:MealRestaurant;date:string;name:string}>) {
 const normalized=(value:string)=>value.normalize("NFKC").toLowerCase();
 const byRestaurant=new Map<string,{key:string;name:string;city:string;dish:string;date:string}>();
 for(const entry of [...entries].reverse()){
  const r=entry.restaurant;
  if(!r?.favorite)continue;
  const key=JSON.stringify([normalized(r.city),normalized(r.name)]);
  const previous=byRestaurant.get(key);
  if(!previous||previous.date<entry.date)byRestaurant.set(key,{key,name:r.name,city:r.city,dish:entry.name,date:entry.date});
 }
 return [...byRestaurant.values()].sort((a,b)=>b.date.localeCompare(a.date));
}
