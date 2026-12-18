import {mkdir,writeFile} from 'node:fs/promises';
import {dirname,join,normalize} from 'node:path';
import {createHash} from 'node:crypto';
const root='https://api.polyhaven.com';
const out='public/assets';
let total=0;
async function request(url){for(let i=0;i<2;i++){try{const r=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('HTTP '+r.status);return r;}catch(e){if(i===1)throw e;}}}
async function json(url){return (await request(url)).json();}
const manifest=[];
async function download(file,path,id,author){
 if(!file?.url || !file.size || file.size>8_000_000 || total+file.size>15_000_000)throw Error('Invalid size: '+path);
 const url=new URL(file.url);if(url.protocol!=='https:'||!/(^|\.)polyhaven\.(com|org)$/.test(url.hostname))throw Error('Unexpected host '+url.hostname);
 const r=await request(url);const reader=r.body.getReader();const chunks=[];let length=0;
 while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>file.size+1024||length>8_000_000){await reader.cancel();throw Error('Oversize '+path);}chunks.push(Buffer.from(value));}
 const bytes=Buffer.concat(chunks);if(length!==file.size)throw Error('Size mismatch '+path);
 if(file.md5&&createHash('md5').update(bytes).digest('hex')!==file.md5)throw Error('Checksum mismatch '+path);
 const target=join(out,path);await mkdir(dirname(target),{recursive:true});await writeFile(target,bytes);total+=length;
 manifest.push({id,author,source:'https://polyhaven.com/a/'+id,license:'CC0',url:file.url,path:target,bytes:length,sha256:createHash('sha256').update(bytes).digest('hex')});console.log('Downloaded',id,path,length);
 return bytes;
}
const floor=await json(root+'/files/anti_skid_tiles');
for(const [key,path] of [['diff','floor.jpg'],['nor_gl','floor-normal.jpg'],['rough','floor-rough.jpg']]){
 const pattern=key==='diff'?/diff|albedo|base.?color/i:key==='nor_gl'?/nor.*gl|normal.*gl/i:/rough/i;const k=Object.keys(floor).find(x=>pattern.test(x)&&floor[x]?.['1k']);const options=floor[k]?.['1k'];const map=options?.jpg??options?.png;if(!map)throw Error('Missing floor '+key+' keys '+JSON.stringify(Object.keys(floor)));await download(map,path,'anti_skid_tiles','Amal Kumar');
}
async function modelAsset(id,folder,author){const files=await json(root+'/files/'+id),model=files.gltf?.['1k']?.gltf;if(!model)throw Error('Missing GLTF model '+id);
const bytes=await download(model,folder+'/model.gltf',id,author);
const gltf=JSON.parse(bytes.toString('utf8'));
const refs=new Set([...(gltf.buffers??[]),...(gltf.images??[])].map(x=>x.uri).filter(x=>x&&!x.startsWith('data:')));
for(const uri of refs){const path=normalize(decodeURIComponent(uri));if(path.startsWith('..')||path.startsWith('/')||path.includes(':')||path.includes('\\'))throw Error('Unsafe model reference');
 const info=model.include?.[uri]??model.include?.[path];if(!info)throw Error('Missing model dependency '+uri);await download(info,folder+'/'+path,id,author);}
}
await modelAsset('cardboard_box_01','carton','Rahul Chaudhary');await modelAsset('steel_frame_shelves_01','shelf','James Ray Cock');await modelAsset('vintage_microwave','microwave','Adam Nekola');
await mkdir('asset-research',{recursive:true});await writeFile('asset-research/manifest.json',JSON.stringify(manifest,null,2));console.log('Total asset bytes',total);
