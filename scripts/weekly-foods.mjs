// Generates a data-only upsert for the private scheduled planner's generic catalog.
// No user data is read or emitted. Run the resulting SQL in the project's secure SQL editor.
import {dishes,cities,available} from "../lib/catalog.ts";
const cityIds=new Map(cities.map(city=>[city,new Set(available(city).map(d=>d.id))]));
const rows=dishes.map(d=>({id:d.id,slot:d.slot,words:[d.name,d.local,d.desc,d.tag].join(" ").toLowerCase(),cities:cities.filter(c=>cityIds.get(c).has(d.id)),priority:d.occasion?-1:/oat|lentil|chickpea|whole grain|beans|edamame/i.test(d.name)?2:/tofu|soy|almond|walnut|nuts|avocado|peanut/i.test(d.name)?1:0}));
console.log(`insert into mogu_private.foods(id,slot,words,cities,priority) select id,slot,words,cities,priority from jsonb_to_recordset($foods$${JSON.stringify(rows)}$foods$::jsonb) as x(id text,slot text,words text,cities text[],priority int) on conflict(id) do update set slot=excluded.slot,words=excluded.words,cities=excluded.cities,priority=excluded.priority;`);
