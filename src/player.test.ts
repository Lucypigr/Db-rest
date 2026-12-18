import {test,expect} from 'vitest';
import * as T from 'three';
import {createPlayer} from './player';
test('player cannot cross a wall',async()=>{
 const camera=new T.PerspectiveCamera();
 const p=await createPlayer(camera,[{x:0,y:-.1,z:0,w:20,h:.2,d:20},{x:0,y:1.5,z:2,w:10,h:3,d:.2}]);
 for(let i=0;i<180;i++)p.step(0,-1,1/60);
 expect(camera.position.z).toBeGreaterThan(2.3);
 expect(camera.position.y).toBeGreaterThan(1.4);
});
