import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as T from 'three';
export type Solid={x:number;y:number;z:number;w:number;h:number;d:number};
export function buildStore(scene:T.Scene){
 const solids:Solid[]=[]; const blockers:T.Mesh[]=[]; const doors:{mesh:T.Mesh;solid:Solid;open:boolean;name:string}[]=[];
 function box(x:number,y:number,z:number,w:number,h:number,d:number,color:number,solid=true,metalness=0){
 const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.55,metalness}));
 m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);if(solid){solids.push({x,y,z,w,h,d});blockers.push(m);}return m;
 }
 const floor=box(0,-.1,0,10,.2,10,0xb8b6af);
 const loader=new T.TextureLoader();const floorMat=floor.material as T.MeshStandardMaterial;
 const textures=Promise.all((['map','normalMap','roughnessMap'] as const).map(async(k,i)=>{const tex=await loader.loadAsync('./assets/'+['floor.jpg','floor-normal.jpg','floor-rough.jpg'][i]);if(i===0)tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(5.5,5.5);floorMat[k]=tex;floorMat.needsUpdate=true;}));
 box(0,3.25,0,10,.1,10,0xe9e9e5,false);
 for(let i=0;i<4;i++)box(-3+i*2,3.12,0,.3,.06,3.5,0xffffff,false);
 box(0,.04,5.8,10,.08,1.4,0xb0b0aa);
 for(let i=0;i<5;i++)box(-4+i*2,.015,7.3,1,.02,.12,0xe8e6d5,false);
 box(4.25,.55,-1.5,1.2,1.1,2.2,0x676e71);
 box(4.25,1.28,-1.8,.55,.35,.45,0x25292a,false);
 
 box(-4.25,.55,2.9,1.1,1.1,1.8,0xaab4b7);

 box(-5,1.6,0,.15,3.2,10,0xe6e4dc);box(5,1.6,0,.15,3.2,10,0xe6e4dc);
 box(0,1.6,-5,10,3.2,.15,0xe6e4dc);
 for(const x of [-3.4,3.4]){const glass=box(x,1.6,5,3.2,3.2,.15,0xb6d5dd);const mat=glass.material as T.MeshStandardMaterial;mat.transparent=true;mat.opacity=.3;for(const dx of [-1.55,0,1.55])box(x+dx,1.6,5,.055,3.2,.18,0x545b5e,false);box(x,2.9,5,3.2,.12,.18,0x545b5e,false);}
 box(0,3.1,5,3.6,.2,.3,0x345b50,false);
 box(0,-.11,7,10,.2,4,0x66696b);
 solids.push({x:0,y:1,z:9,w:10,h:2,d:.1},{x:-5,y:1,z:7,w:.1,h:2,d:4},{x:5,y:1,z:7,w:.1,h:2,d:4});
 const entrance=box(0,1.2,5,3.5,2.4,.1,0xb0d4df);(entrance.material as T.MeshStandardMaterial).transparent=true;(entrance.material as T.MeshStandardMaterial).opacity=.23;doors.push({mesh:entrance,solid:solids[solids.length-1],open:false,name:'自動門'});
 for(let i=0;i<4;i++){const x=-3.3+i*2.2;box(x,.85,-.5,.08,1.7,3.5,0x777d80,true,.5);solids.push({x,y:.86,z:-.5,w:.85,h:1.72,d:3.5});for(let j=0;j<4;j++)box(x,.2+j*.48,-.5,.85,.06,3.5,0xd2d5d5,true,.3);}
 box(3.6,.55,3.5,2.2,1.1,.9,0x424c50);
 box(3.6,1.3,3.5,.4,.35,.25,0x202426,false);
 for(let i=0;i<3;i++){const x=-3.4+i*1.2;box(x,1.1,-4.75,1.1,2.2,.35,0x9fa9ad,true,.5);for(let j=0;j<4;j++)box(x,.2+j*.5,-4.35,1.05,.05,.55,0xc3c8cb);const m=box(x,1.1,-4.02,1.05,2.2,.08,0x9ab9c4);(m.material as T.MeshStandardMaterial).transparent=true;(m.material as T.MeshStandardMaterial).opacity=.48;doors.push({mesh:m,solid:solids[solids.length-1],open:false,name:'冷藏櫃門'});}
 box(3.35,1.5,-3.7,3.1,3,.12,0xdad8ce);
 const door=box(1.15,1.2,-3.7,1.3,2.4,.12,0x797d7c);doors.push({mesh:door,solid:solids[solids.length-1],open:false,name:'倉庫門'});
 box(3.75,.15,-4.45,1.6,.3,.6,0x777777);
 
 box(.55,1.5,-4.4,.12,3,1.4,0xdad8ce);
 for(let i=0;i<4;i++){const l=new T.PointLight(0xfff4df,16,8,2);l.position.set(-3+i*2,2.9,0);scene.add(l);}
 const gltf=new GLTFLoader();
 async function fixture(path:string,pos:T.Vector3,size:T.Vector3){const {scene:model}=await gltf.loadAsync('./assets/'+path+'/model.gltf');const b=new T.Box3().setFromObject(model);const extent=b.getSize(new T.Vector3());const center=b.getCenter(new T.Vector3());const k=Math.min(size.x/extent.x,size.y/extent.y,size.z/extent.z);if(!Number.isFinite(k)||k<=0)throw Error('Invalid fixture '+path);const g=new T.Group();model.scale.setScalar(k);model.position.set(-center.x*k,-b.min.y*k,-center.z*k);g.add(model);g.position.copy(pos);scene.add(g);model.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=true;o.receiveShadow=true;}});}
 const assets=Promise.all([textures,fixture('shelf',new T.Vector3(3.75,.3,-4.5),new T.Vector3(1.6,2.1,.65)),fixture('microwave',new T.Vector3(4.25,1.1,-.9),new T.Vector3(.65,.5,.45))]);
 const sign=document.createElement('canvas');sign.width=1024;sign.height=256;const ctx=sign.getContext('2d')!;ctx.fillStyle='#254b42';ctx.fillRect(0,0,1024,256);ctx.fillStyle='#f3eee1';ctx.font='bold 120px sans-serif';ctx.textAlign='center';ctx.fillText('便利人生',512,145);ctx.font='38px sans-serif';ctx.fillText('CONVENIENCE LIFE',512,211);const signTex=new T.CanvasTexture(sign);signTex.colorSpace=T.SRGBColorSpace;const signMesh=new T.Mesh(new T.PlaneGeometry(3.5,.63),new T.MeshBasicMaterial({map:signTex,side:T.DoubleSide}));signMesh.position.set(0,2.83,5.17);scene.add(signMesh);
 return {solids,doors,blockers,assets};
}