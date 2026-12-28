import type {WeekKind} from "../lib/week-view";
export default function MealSticker({kind}:{kind:WeekKind}){
 const type=kind==="Treat"?"Snack":kind;
 return <span className={'meal-sticker sticker-'+type.toLowerCase()} aria-hidden="true">
 <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
 <g stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
 {type==="Breakfast"?<>
   <path d="M12 36h24M15 30a9 9 0 0 1 18 0M24 12v4M11 18l3 3M37 18l-3 3M9 28h4M35 28h4"/>
   <path d="M20 31h8" strokeWidth="2.8"/>
 </>:type==="Lunch"?<>
   <path d="M10 25h28c-1.4 8-6 12-14 12s-12.6-4-14-12zM19 39h10M15 21l17-11M20 21l18-7"/>
   <path d="M17 25h14"/>
 </>:type==="Dinner"?<>
   <path d="M30 9a8 8 0 0 0 8 10 9 9 0 1 1-8-10z"/>
   <path d="M9 27h30c-1.4 8-6.5 12-15 12S10.4 35 9 27zM19 41h10M14 23h19"/>
 </>:type==="Snack"?<>
   <path d="M13 24c0-7 7-10 11-5 4-5 11-2 11 5 0 7-6 13-11 15-5-2-11-8-11-15zM24 19c-1-5 0-8 3-11M25 14c4-4 8-4 11-2-2 4-6 6-10 4"/>
   <path d="M17 26c0 2 2 4 3 5"/>
 </>:<>
   <path d="M14 18h19l-2 20H16l-2-20zM11 18h25M14 14h19M25 14l4-8h5M18 26h12"/>
   <circle cx="20" cy="31" r="1.3" fill="currentColor" stroke="none"/><circle cx="26" cy="34" r="1.3" fill="currentColor" stroke="none"/>
 </>}
 </g>
 </svg>
 </span>
}
