import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as T from 'three';
import {catalog,Inventory,type Product} from './products';
function model(p:Product){
 const g=new T.Group();
 const c=document.createElement('canvas');c.width=512;c.height=512;
 const ctx=c.getContext('2d')!;ctx.scale(2,2);ctx.fillStyle='#'+p.color.toString(16).padStart(6,'0');ctx.fillRect(0,0,256,256);ctx.fillStyle='#fff';ctx.fillRect(12,75,232,100);ctx.fillStyle='#222';ctx.font='bold 34px sans-serif';ctx.textAlign='center';ctx.fillText(p.name,128,130);ctx.font='20px sans-serif';ctx.fillText('便利人生',128,160);ctx.fillStyle='#eee';ctx.fillRect(15,190,226,40);ctx.fillStyle='#111';for(let n=0;n<35;n++)ctx.fillRect(25+n*5,195,n%3===0?3:1,26);ctx.font='12px sans-serif';ctx.fillText('NT$ '+p.price,128,246);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshStandardMaterial({map:tex,roughness:.65});
 const geo=p.shape==='bottle'||p.shape==='can'||p.shape==='cup'?new T.CylinderGeometry(.055,.055,.19,20):p.shape==='triangle'?new T.CylinderGeometry(.09,.09,.055,3):new T.BoxGeometry(.13,p.shape==='tray'?.045:.19,.07);
 const mesh=new T.Mesh(geo,mat);g.add(mesh);
 if(p.shape==='bottle'){const cap=new T.Mesh(new T.CylinderGeometry(.025,.025,.035,16),new T.MeshStandardMaterial({color:0xeeeeee}));cap.position.y=.11;g.add(cap);}
 return g;
}
export function createInteraction(scene:T.Scene,camera:T.Camera,hint:HTMLElement,blockers:T.Mesh[]){
 const objects=new Map<string,T.Group>(),homes=new Map<string,T.Vector3>();
 const inventory=new Inventory([...catalog.map(p=>p.id),'carton-box']);
 catalog.forEach((p,i)=>{const g=model(p);g.position.set(-2.99, .79, -1.95+i*.25);g.userData.id=p.id;scene.add(g);objects.set(p.id,g);homes.set(p.id,g.position.clone());});
 const carton=new T.Group();const cartonMesh=new T.Mesh(new T.BoxGeometry(.42,.32,.32),new T.MeshStandardMaterial({color:0xa17b4e,roughness:.95}));carton.add(cartonMesh);carton.position.set(3.75,.46,-4.35);carton.userData.id='carton-box';scene.add(carton);objects.set('carton-box',carton);homes.set('carton-box',carton.position.clone());
 const assets=new GLTFLoader().loadAsync('./assets/carton/model.gltf').then(({scene:model})=>{const b=new T.Box3().setFromObject(model);const size=b.getSize(new T.Vector3());const center=b.getCenter(new T.Vector3());const scale=.42/Math.max(size.x,size.y,size.z);if(!Number.isFinite(scale))throw Error('Invalid carton model');model.scale.setScalar(scale);model.position.copy(center.multiplyScalar(-scale));carton.remove(cartonMesh);carton.add(model);model.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=true;o.receiveShadow=true;}});});
 const ray=new T.Raycaster();ray.far=2.4;
 let target:string|null=null;
 function update(){target=null;if(inventory.held){hint.textContent=(catalog.find(p=>p.id===inventory.held)?.name??'搬運紙箱')+'｜E 放回｜F 放櫃檯｜R 旋轉';return;}
 ray.setFromCamera(new T.Vector2(),camera);const hits=ray.intersectObjects([...objects.values()],true);const obstacle=ray.intersectObjects(blockers,false)[0];if(hits.length&&(!obstacle||hits[0].distance<obstacle.distance+.02)){let o:T.Object3D|null=hits[0].object;while(o&&!o.userData.id)o=o.parent;target=o?.userData.id??null;}
 const p=catalog.find(p=>p.id===target);hint.textContent=p?p.name+' NT$'+p.price+'｜E 拿取':target==='carton-box'?'紙箱｜E 搬運':'瞄準商品以互動';}
 function act(counter=false){const id=inventory.held;if(id){if(counter&&id==='carton-box')return;if(!counter&&camera.position.distanceTo(homes.get(id)!)>2.4){hint.textContent='請靠近原始位置再放回';return;}if(counter&&camera.position.distanceTo(new T.Vector3(3.6,1.1,3.5))>2.4)return;const g=objects.get(id)!;scene.add(g);g.position.copy(counter?new T.Vector3(2.75+(catalog.findIndex(p=>p.id===id)%6)*.27,1.23,3.23+Math.floor(catalog.findIndex(p=>p.id===id)/6)*.43):homes.get(id)!);g.rotation.set(0,0,0);inventory.place(counter?'counter':'shelf');}else if(target&&inventory.take(target)){const g=objects.get(target)!;camera.add(g);g.position.set(.28,-.23,-.55);}}
 return {assets,hasHeld:()=>!!inventory.held,update,act,rotate(){if(inventory.held)objects.get(inventory.held)!.rotation.y+=Math.PI/4;}};
}
