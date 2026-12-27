import {readdirSync,readFileSync,mkdirSync,writeFileSync,existsSync,statSync} from "node:fs";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL("../",import.meta.url));
export function materializeFoodAssets(){
 const src=join(root,"assets","food-photos"),dest=join(root,"public","food","v2");mkdirSync(dest,{recursive:true});
 for(const file of readdirSync(src).filter(x=>/^pack-\d+\.json$/.test(x))){
  const pack=JSON.parse(readFileSync(join(src,file),"utf8"));
  for(const [name,data] of Object.entries(pack)){
   if(!/^[a-zA-Z0-9-]+-(192|320|640)\.webp$/.test(name))throw new Error("Invalid photo filename");
   const path=join(dest,name),bytes=Buffer.from(data,"base64");
   if(!existsSync(path)||statSync(path).size!==bytes.length)writeFileSync(path,bytes);
  }
 }
}
