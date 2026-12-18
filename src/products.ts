export const catalog=[
 ['water','瓶裝水',20,'bottle',0x8ac9df],['tea','茶飲',30,'bottle',0x96763a],['coffee','咖啡',45,'can',0x67442d],['milk','牛奶',40,'carton',0xf4eee0],['soda','汽水',30,'can',0xc84444],['juice','果汁',35,'carton',0xffa63a],['chips','洋芋片',35,'bag',0xe7b82b],['cookies','餅乾',30,'box',0x986443],['noodles','泡麵',45,'cup',0xe96d30],['rice','飯糰',35,'triangle',0x4d7451],['sandwich','三明治',55,'triangle',0xd8c493],['bento','便當',89,'tray',0x34383b]
].map(([id,name,price,shape,color])=>({id:String(id),name:String(name),price:Number(price),shape:String(shape),color:Number(color),barcode:'',expiry:null}));
export type Product=typeof catalog[number];
export class Inventory {
 held:string|null=null;
 readonly locations=new Map<string,string>();
 constructor(ids:string[]){for(const id of ids)this.locations.set(id,'shelf');}
 take(id:string){if(this.held||!this.locations.has(id))return false;this.held=id;this.locations.set(id,'hand');return true;}
 place(location:'shelf'|'counter'){if(!this.held)return false;this.locations.set(this.held,location);this.held=null;return true;}
}
