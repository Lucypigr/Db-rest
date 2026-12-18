import * as T from 'three';
import R from '@dimforge/rapier3d-compat';
import type {Solid} from './store';
export async function createPlayer(camera:T.PerspectiveCamera,solids:Solid[]){
 await R.init();const world=new R.World({x:0,y:-9.81,z:0});
 const staticColliders=new Map<Solid,R.Collider>();
 for(const s of solids)staticColliders.set(s,world.createCollider(R.ColliderDesc.cuboid(s.w/2,s.h/2,s.d/2).setTranslation(s.x,s.y,s.z)));
 const body=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0,.85,4));
 const collider=world.createCollider(R.ColliderDesc.capsule(.55,.28),body);
 const controller=world.createCharacterController(.025);controller.enableSnapToGround(.15);
 let yaw=0,pitch=0;
 return {setSolid(s:Solid,enabled:boolean){staticColliders.get(s)?.setEnabled(enabled);},look(dx:number,dy:number){yaw-=dx*.0025;pitch=T.MathUtils.clamp(pitch-dy*.0025,-1.45,1.45);},
 step(x:number,z:number,dt:number){const v=new T.Vector3(x,0,z);if(v.length()>1)v.normalize();v.applyAxisAngle(new T.Vector3(0,1,0),yaw).multiplyScalar(2.7*dt);
 controller.computeColliderMovement(collider,{x:v.x,y:-3*dt,z:v.z});const p=body.translation(),m=controller.computedMovement();body.setNextKinematicTranslation({x:p.x+m.x,y:p.y+m.y,z:p.z+m.z});world.timestep=dt;world.step();const n=body.translation();camera.position.set(n.x,n.y+.72,n.z);camera.rotation.set(pitch,yaw,0,'YXZ');}};
}