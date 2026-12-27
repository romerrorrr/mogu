import {materializeFoodAssets} from "./scripts/build-food-assets.mjs";
export default function config(phase){
 if(phase==="phase-production-build"||phase==="phase-development-server")materializeFoodAssets();
 return {async headers(){return [{source:"/food/v2/:path*",headers:[{key:"Cache-Control",value:"public, max-age=31536000, immutable"}]},{source:"/sw.js",headers:[{key:"Cache-Control",value:"no-cache, no-store, must-revalidate"}]}]}};
}
