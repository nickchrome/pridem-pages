import {mkdir,writeFile,copyFile,readFile,cp} from "node:fs/promises";
import {dirname,join} from "node:path";
const api=process.env.EXPORT_API||"https://pridem-static-export-preview.khromnikita.workers.dev/api/static-export";
const assetOrigin=process.env.ASSET_ORIGIN||"https://pridem.cc";
const root="site";
const get=async url=>{const r=await fetch(url,{headers:{"accept":"application/json"}});if(!r.ok)throw new Error("HTTP "+r.status+" for "+url);return r};
await mkdir(join(root,"data"),{recursive:true});await mkdir(join(root,"assets"),{recursive:true});
const index=await (await get(api)).json();
if(index.version!==1||!Array.isArray(index.cities)||index.cities.length<1)throw new Error("Unexpected city index");
await writeFile(join(root,"data/index.json"),JSON.stringify(index));
const allAssets=new Set();
for(const city of index.cities){
 const snap=await (await get(api+"?city="+encodeURIComponent(city.slug))).json();
 if(snap.version!==1||snap.city?.slug!==city.slug||!Array.isArray(snap.assets))throw new Error("Invalid snapshot: "+city.slug);
 const cafeCount=snap.catalog?.shops?.length||0;
 if(!Number.isFinite(cafeCount))throw new Error("Invalid catalog: "+city.slug);
 await writeFile(join(root,"data",city.slug+".json"),JSON.stringify(snap));
 for(const path of snap.assets){if(typeof path!=="string"||!path.startsWith("/")||path.includes(".."))throw new Error("Unsafe asset path");allAssets.add(path)}
 console.log(city.slug+": "+cafeCount+" cafes, "+snap.assets.length+" assets");
}
for(const path of allAssets){
 const url=assetOrigin.replace(/\/$/,"")+path;
 const response=await fetch(url);
 if(!response.ok)throw new Error("Asset unavailable ("+response.status+"): "+url);
 const bytes=Buffer.from(await response.arrayBuffer());
 if(!bytes.length)throw new Error("Empty asset: "+url);
 const target=join(root,"assets",path.replace(/^\//,""));
 await mkdir(dirname(target),{recursive:true});await writeFile(target,bytes);
}
// Preserve repository-owned icons that are not part of the production photo export.
await cp("assets/original-icons",join(root,"assets","original-icons"),{recursive:true});
await copyFile("index.html",join(root,"index.html"));
await copyFile("app.js",join(root,"app.js"));
await copyFile("styles.css",join(root,"styles.css"));
await writeFile(join(root,".nojekyll"),"");
const html=await readFile("index.html","utf8");
for(const city of index.cities){
 const dir=join(root,city.slug);await mkdir(dir,{recursive:true});
 const cityHtml=html.replace('href="./styles.css"','href="../styles.css"').replace('src="./app.js"','src="../app.js"');
 await writeFile(join(dir,"index.html"),cityHtml);
}
console.log("Export complete:",index.cities.length,"cities,",allAssets.size,"assets plus repository icons");
