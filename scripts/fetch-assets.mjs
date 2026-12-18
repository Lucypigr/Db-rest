import {mkdir,writeFile} from 'node:fs/promises';
const root='https://api.polyhaven.com';
async function json(url){const r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(String(r.status));return r.json();}
const catalog=await json(root+'/assets?t=textures');
await mkdir('asset-research',{recursive:true});
const matches=Object.entries(catalog).filter(([id])=>/tile|metal|concrete|cardboard/i.test(id)).slice(0,40);
await writeFile('asset-research/catalog.json',JSON.stringify(matches,null,2));
console.log('Candidate count',matches.length,'; verify license and exact file URLs before download.');
