import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {catalog,Inventory,type Product} from './products';

function model(p:Product){
 const g=new T.Group(),c=document.createElement('canvas');c.width=512;c.height=512;
 const ctx=c.getContext('2d')!,color='#'+p.color.toString(16).padStart(6,'0');
 const grad=ctx.createLinearGradient(0,0,512,512);grad.addColorStop(0,color);grad.addColorStop(1,'#f5e7c9');ctx.fillStyle=grad;ctx.fillRect(0,0,512,512);
 ctx.fillStyle='#fff9e8';ctx.beginPath();ctx.ellipse(256,230,205,155,-.15,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#253b35';ctx.textAlign='center';ctx.font='bold 31px sans-serif';ctx.fillText('便利良品',256,95);ctx.font='bold 67px sans-serif';ctx.fillText(p.name,256,224);
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(256,308,95,43,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#253b35';ctx.font='bold 24px sans-serif';ctx.fillText('新鮮選物',256,316);ctx.fillStyle='#fff';ctx.fillRect(35,405,155,66);ctx.fillStyle='#222';for(let n=0;n<31;n++)ctx.fillRect(40+n*4.5,410,n%4===0?3:1,45);ctx.font='24px sans-serif';ctx.fillText('NT$ '+p.price,376,450);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const label=new T.MeshStandardMaterial({map:tex,roughness:.7}),plain=new T.MeshStandardMaterial({color:p.color,roughness:.5}),metal=new T.MeshStandardMaterial({color:0xc2c3c3,metalness:.8,roughness:.35});
 const part=(geo:T.BufferGeometry,mat:T.Material,y=0)=>{const m=new T.Mesh(geo,mat);m.position.y=y;g.add(m);return m;};
 let height=.19;
 if(p.shape==='bottle'){
  height=.24;const points=[[.042,0],[.047,.015],[.047,.163],[.035,.193],[.018,.21],[.018,.225]].map(([x,y])=>new T.Vector2(x,y-.12));
  part(new T.LatheGeometry(points,24),plain);part(new T.CylinderGeometry(.048,.048,.105,24,1,true),label,-.005);part(new T.CylinderGeometry(.022,.022,.022,20),metal,.12);
 }else if(p.shape==='can'){height=.15;part(new T.CylinderGeometry(.043,.043,.15,24),label);part(new T.CylinderGeometry(.043,.043,.006,24),metal,.077);part(new T.CylinderGeometry(.043,.043,.006,24),metal,-.077);}
 else if(p.shape==='cup'){height=.13;part(new T.CylinderGeometry(.073,.048,.13,24),label);part(new T.CylinderGeometry(.076,.076,.008,24),metal,.069);}
 else if(p.shape==='triangle'){height=.15;const m=part(new T.CylinderGeometry(.087,.087,.048,3),label);m.rotation.x=Math.PI/2;}
 else if(p.shape==='tray'){height=.07;part(new RoundedBoxGeometry(.16,.05,.11,3,.013),plain,-.012);part(new RoundedBoxGeometry(.162,.025,.112,3,.008),label,.026);}
 else if(p.shape==='bag'){height=.23;part(new RoundedBoxGeometry(.14,.23,.065,4,.025),label);part(new T.BoxGeometry(.14,.012,.025),plain,.11);part(new T.BoxGeometry(.14,.012,.025),plain,-.11);}
 else {height=p.shape==='carton'?.2:.15;part(new RoundedBoxGeometry(.105,height,.075,3,.006),label);if(p.shape==='carton')part(new T.CylinderGeometry(.017,.017,.013,12),plain,height/2);}
 return {g,height};
}
type Unit={id:string;product:Product|null;home:T.Vector3;mesh:T.Group;index:number;batch:T.InstancedMesh[];slot:number|null};
export function createInteraction(scene:T.Scene,camera:T.Camera,hint:HTMLElement,blockers:T.Mesh[]){
 const units=new Map<string,Unit>(),batches:T.InstancedMesh[]=[],individual:T.Group[]=[],matrix=new T.Matrix4(),hidden=new T.Matrix4().makeScale(0,0,0);
 const locations:Array<{p:Product;home:T.Vector3}>=[];
 for(let row=0;row<4;row++)for(const side of [-1,1])for(let level=0;level<3;level++)for(let n=0;n<12;n++){
   const p=catalog[(row*3+level+Math.floor(n/4))%12],home=new T.Vector3(-3.3+row*2.2+side*.29,.2+level*.48+.03,-2.02+n*.275);locations.push({p,home});
 }
 for(let fridge=0;fridge<3;fridge++)for(let level=0;level<3;level++)for(let n=0;n<6;n++)locations.push({p:catalog[(fridge*2+level)%6],home:new T.Vector3(-3.4+fridge*1.2-.43+n*.17,.23+level*.5,-4.35)});
 for(const p of catalog){
  const {g,height}=model(p);g.updateMatrixWorld(true);const list=locations.filter(x=>x.p===p);
  const batch=(g.children as T.Mesh[]).map(part=>{const b=new T.InstancedMesh(part.geometry,part.material,list.length);b.userData.stockIds=[] as string[];b.castShadow=false;b.receiveShadow=true;scene.add(b);batches.push(b);return b;});
  list.forEach(({home},index)=>{home.y+=height/2;const id=p.id+'-'+index,mesh=g.clone();mesh.userData.id=id;const u:Unit={id,product:p,home,mesh,index,batch,slot:null};units.set(id,u);
   batch.forEach((b,j)=>{b.userData.stockIds[index]=id;b.setMatrixAt(index,matrix.makeTranslation(home.x,home.y,home.z).multiply(g.children[j].matrix));});});
  batch.forEach(b=>{b.instanceMatrix.needsUpdate=true;b.computeBoundingSphere();});
 }
 const carton=new T.Group();carton.userData.id='carton-box';carton.position.set(3.75,.46,-5.8);scene.add(carton);individual.push(carton);
 units.set('carton-box',{id:'carton-box',product:null,home:carton.position.clone(),mesh:carton,index:0,batch:[],slot:null});
 const assets=new GLTFLoader().loadAsync('./assets/carton/model.gltf').then(({scene:model})=>{const b=new T.Box3().setFromObject(model);const size=b.getSize(new T.Vector3());const center=b.getCenter(new T.Vector3());const scale=.42/Math.max(size.x,size.y,size.z);if(!Number.isFinite(scale))throw Error('Invalid carton model');model.scale.setScalar(scale);model.position.copy(center.multiplyScalar(-scale));carton.add(model);model.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=true;o.receiveShadow=true;}});});
 const inventory=new Inventory([...units.keys()]),ray=new T.Raycaster();ray.far=2.4;let target:string|null=null;
 const used=new Set<number>();
 function visibleStock(u:Unit,on:boolean){u.batch.forEach((b,j)=>{b.setMatrixAt(u.index,on?matrix.makeTranslation(u.home.x,u.home.y,u.home.z).multiply(u.mesh.children[j].matrix):hidden);b.instanceMatrix.needsUpdate=true;});}
 function select(){
  ray.setFromCamera(new T.Vector2(),camera);const hits=ray.intersectObjects([...batches,...individual],true),obstacle=ray.intersectObjects(blockers,false)[0];
  for(const hit of hits){if(obstacle&&hit.distance>obstacle.distance+.02)break;let id:string|undefined;
   if(hit.instanceId!==undefined)id=hit.object.userData.stockIds?.[hit.instanceId];else{let o:T.Object3D|null=hit.object;while(o&&!o.userData.id)o=o.parent;id=o?.userData.id;}
   if(id&&inventory.locations.get(id)!=='hand')return id;
  }return null;
 }
 function update(){target=null;if(inventory.held){const u=units.get(inventory.held)!;hint.textContent=(u.product?u.product.name+' NT$'+u.product.price:'搬運紙箱')+'｜E 放回｜F 放櫃檯｜R 旋轉';return;}target=select();const u=target?units.get(target):null;hint.textContent=u?(u.product?u.product.name+' NT$'+u.product.price:'紙箱')+'｜E 拿取':'瞄準商品以互動';}
 function act(counter=false){
  if(inventory.held){const u=units.get(inventory.held)!;const location=counter?new T.Vector3(3.6,1.1,3.5):u.home;if(camera.position.distanceTo(location)>2.4)return;if(counter&&!u.product)return;
   const slot=counter?Array.from({length:12},(_,n)=>n).find(n=>!used.has(n)):undefined;if(counter&&slot===undefined)return;
   u.mesh.rotation.set(0,0,0);if(counter){u.slot=slot!;used.add(slot!);scene.add(u.mesh);u.mesh.position.set(2.75+(slot!%6)*.27,1.23,3.23+Math.floor(slot!/6)*.43);individual.push(u.mesh);}
   else if(u.batch.length){u.mesh.removeFromParent();visibleStock(u,true);}else{scene.add(u.mesh);u.mesh.position.copy(u.home);individual.push(u.mesh);}
   inventory.place(counter?'counter':'shelf');
  }else if(!counter){target=select();if(!target||!inventory.take(target))return;const u=units.get(target)!;visibleStock(u,false);const n=individual.indexOf(u.mesh);if(n>=0)individual.splice(n,1);if(u.slot!==null){used.delete(u.slot);u.slot=null;}camera.add(u.mesh);u.mesh.position.set(.28,-.23,-.55);}
 }
 function qa(){const old=camera.position.clone(),orientation=camera.quaternion.clone(),checks:string[]=[];
 const aim=(pos:T.Vector3,target:T.Vector3)=>{camera.position.copy(pos);camera.lookAt(target);scene.updateMatrixWorld(true);};
 const assert=(ok:boolean,msg:string)=>{if(!ok)throw Error(msg);};
 try{for(const p of catalog){const u=[...units.values()].find(x=>x.product===p&&x.home.z>-3)!;
 const row=Math.round((u.home.x+3.3)/2.2),side=Math.sign(u.home.x-(-3.3+row*2.2));const from=u.home.clone().add(new T.Vector3(side*.93,.18,0));
 aim(from,u.home);assert(select()===u.id,'Ray selection '+p.id);act();assert(inventory.held===u.id&&u.mesh.parent===camera,'Pickup '+p.id);
 aim(new T.Vector3(3.2,1.65,2.45),new T.Vector3(3.6,1.1,3.5));act(true);assert(inventory.locations.get(u.id)==='counter'&&u.mesh.parent===scene,'Counter '+p.id);
 const placed=u.mesh.position.clone();aim(placed.clone().add(new T.Vector3(0,.5,-.9)),placed);assert(select()===u.id,'Counter selection '+p.id);act();assert(inventory.held===u.id,'Counter pickup '+p.id);
 aim(from,u.home);act();assert(inventory.locations.get(u.id)==='shelf'&&u.mesh.parent===null,'Return '+p.id);checks.push(p.id);}
 assert(inventory.locations.size===units.size,'Stock identity count');return {checks,stock:units.size-1};}
 finally{camera.position.copy(old);camera.quaternion.copy(orientation);scene.updateMatrixWorld(true);}}
 return {assets,qa,hasHeld:()=>!!inventory.held,update,act,rotate(){if(inventory.held)units.get(inventory.held)!.mesh.rotation.y+=Math.PI/4;}};
}
