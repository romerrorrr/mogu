const key="mogu-today-preview-v1";
export const previewSlots=["Breakfast","Lunch","Dinner","Snack","Drink","Treat"] as const;
export type PreviewSlot=typeof previewSlots[number];
type StorageLike=Pick<Storage,"getItem"|"setItem"|"removeItem">;
export type TodayPreview={uid:string;date:string;meals:Partial<Record<PreviewSlot,string>>};
const dishId=/^[a-z0-9-]{1,80}$/;
export function currentTodayPreview(store:StorageLike,uid:string|null,date:string,known:(id:string)=>boolean):TodayPreview|null{
 try{
  const value=JSON.parse(store.getItem(key)||"null");
  if(!value)return null;
  if(!uid||value.uid!==uid||value.date!==date||!value.meals||typeof value.meals!=="object"){
   store.removeItem(key);return null;
  }
  const meals:TodayPreview["meals"]={};
  for(const slot of previewSlots){
   const id=value.meals[slot];
   if(typeof id==="string"&&dishId.test(id)&&known(id))meals[slot]=id;
  }
  return Object.keys(meals).length?{uid,date,meals}:null;
 }catch{return null}
}
export function saveTodayPreview(store:StorageLike,uid:string,date:string,ids:TodayPreview["meals"]){
 try{
  const meals:TodayPreview["meals"]={};
  for(const slot of previewSlots){
   const id=ids[slot];
   if(typeof id==="string"&&dishId.test(id))meals[slot]=id;
  }
  if(!Object.keys(meals).length)store.removeItem(key);
  else store.setItem(key,JSON.stringify({uid,date,meals}));
 }catch{/* Storage can be unavailable. Online loading still works. */}
}
