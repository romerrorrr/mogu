import type {Entry} from "./catalog.ts";
export type TodaySnapshot<P>={profile:P;entries:Entry[];choices:Record<string,string>;weeks:Record<string,Record<string,string>>};
const record=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
export function isTodaySnapshot(x:unknown):x is TodaySnapshot<Record<string,unknown>> {
 return record(x)&&record(x.profile)&&Array.isArray(x.entries)&&record(x.choices)&&record(x.weeks);
}
export const isMissingSnapshot=(error:{code?:string}|null)=>error?.code==="PGRST202"||error?.code==="42883";
