import {mkdir,writeFile} from 'node:fs/promises';
const root='https://api.polyhaven.com';
async function json(url){const r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(String(r.status));return r.json();}
const catalog=await json(root+'/assets?t=textures');
await mkdir('asset-research',{recursive:true});await mkdir('public/assets',{recursive:true});
const candidates=Object.keys(catalog).filter(id=>/tile/i.test(id)).slice(0,30);
let found=false;
for(const id of candidates){try{const files=await json(root+'/files/'+id);const key=Object.keys(files).find(k=>/diff|albedo|base.?color/i.test(k));const map=key&&files[key]?.['1k']?.jpg;if(!map?.url)continue;const r=await fetch(map.url,{signal:AbortSignal.timeout(30000)});if(!r.ok)continue;const b=Buffer.from(await r.arrayBuffer());if(b.length>4000000||b[0]!==255||b[1]!==216)continue;await writeFile('public/assets/floor.jpg',b);await writeFile('asset-research/floor-source.json',JSON.stringify({id,url:map.url,source:'https://polyhaven.com/a/'+id,license:'CC0 (provider policy; review before release)',bytes:b.length},null,2));console.log('Downloaded',id,b.length);found=true;break;}catch(e){console.warn(id,String(e));}}
if(!found)throw Error('No compatible tile diffuse map found');
