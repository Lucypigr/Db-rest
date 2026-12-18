import {mkdir,writeFile} from 'node:fs/promises';
const root='https://api.polyhaven.com';
async function json(url){const r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(String(r.status));return r.json();}
const catalog=await json(root+'/assets?t=textures');
await mkdir('asset-research',{recursive:true});
const matches=Object.entries(catalog).filter(([id])=>/tile|metal|concrete|cardboard/i.test(id)).slice(0,40);
await writeFile('asset-research/catalog.json',JSON.stringify(matches,null,2));
console.log('Candidate count',matches.length,'; verify license and exact file URLs before download.');

const candidates=matches.filter(([id])=>/tile/i.test(id));if(!candidates.length)throw Error('No tile candidates');const [id]=candidates[0];const files=await json(root+'/files/'+id);const map=files.diff?.['1k']?.jpg;if(!map?.url)throw Error('No 1k JPG diffuse map');const response=await fetch(map.url,{signal:AbortSignal.timeout(30000)});if(!response.ok)throw Error('Texture download failed');const bytes=Buffer.from(await response.arrayBuffer());if(bytes.length>4000000)throw Error('Texture too large');await mkdir('public/assets',{recursive:true});await writeFile('public/assets/floor.jpg',bytes);await writeFile('asset-research/floor-source.json',JSON.stringify({id,url:map.url,source:'https://polyhaven.com/a/'+id,license:'CC0 (provider policy; review before release)'},null,2));