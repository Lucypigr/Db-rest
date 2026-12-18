import * as T from 'three';
import {buildStore} from './store';
import {createPlayer} from './player';
import './style.css';
import {createInteraction} from './interaction';
async function start(){
 const app=document.querySelector<HTMLDivElement>('#app')!;
 const scene=new T.Scene();scene.background=new T.Color(0xb5c7d1);
 const camera=new T.PerspectiveCamera(70,innerWidth/innerHeight,.05,60);
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.toneMapping=T.ACESFilmicToneMapping;app.append(renderer.domElement);
 scene.add(new T.HemisphereLight(0xffffff,0x777777,2));
 const sun=new T.DirectionalLight(0xfff5e5,2);sun.position.set(3,8,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
 scene.add(camera);
 const store=buildStore(scene);const player=await createPlayer(camera,store.solids);player.step(0,0,1/60);
 const hud=document.createElement('div');hud.innerHTML='<div id="cross">+</div><button id="play">開始遊戲</button><div id="hint">WASD 移動｜滑鼠視角｜ESC 暫停</div><button id="pause">暫停</button><div id="settings"><label>畫質 <select id="quality"><option value="low">低</option><option value="medium">中</option><option value="high">高</option></select></label></div><div id="itemHint"></div><div id="actions"><button id="take">拿取／放回</button><button id="put">放櫃檯</button><button id="turn">旋轉</button></div><div id="stick"></div><div id="look"></div><div id="rotate">請橫向遊玩</div>';app.append(hud);
 const play=hud.querySelector<HTMLButtonElement>('#play')!,stick=hud.querySelector<HTMLDivElement>('#stick')!,look=hud.querySelector<HTMLDivElement>('#look')!;
 const interaction=createInteraction(scene,camera,hud.querySelector<HTMLElement>('#itemHint')!,store.blockers);
 await Promise.all([store.assets,interaction.assets]);app.dataset.assetsReady='true';
 hud.querySelector<HTMLButtonElement>('#take')!.onclick=()=>{if(active&&!useDoor())interaction.act();};
 hud.querySelector<HTMLButtonElement>('#put')!.onclick=()=>{if(active)interaction.act(true);};
 hud.querySelector<HTMLButtonElement>('#turn')!.onclick=()=>{if(active)interaction.rotate();};
 function useDoor(){if(interaction.hasHeld())return false;const ray=new T.Raycaster();ray.far=2.4;ray.setFromCamera(new T.Vector2(),camera);const hit=ray.intersectObjects(store.doors.filter(d=>d.name!=='自動門').map(d=>d.mesh))[0];if(!hit)return false;const obstacle=ray.intersectObjects(store.blockers,false)[0];if(obstacle&&obstacle.distance<hit.distance-.02)return false;const d=store.doors.find(d=>d.mesh===hit.object)!;if(d.open&&camera.position.distanceTo(new T.Vector3(d.solid.x,1.5,d.solid.z))<.85)return true;d.open=!d.open;d.mesh.position.x=d.solid.x+(d.open?1.3:0);player.setSolid(d.solid,!d.open);return true;}
 const keys=new Set<string>();let active=false,sx=0,sz=0;const touch=matchMedia('(pointer:coarse)').matches;
 const quality=hud.querySelector<HTMLSelectElement>('#quality')!;const settings=hud.querySelector<HTMLElement>('#settings')!;quality.value=touch?'low':'medium';function applyQuality(){const q=quality.value;renderer.setPixelRatio(Math.min(devicePixelRatio,q==='low'?1:q==='medium'?1.5:2));renderer.shadowMap.enabled=q!=='low';sun.shadow.mapSize.set(q==='high'?2048:1024,q==='high'?2048:1024);sun.shadow.map?.dispose();sun.shadow.map=null;scene.traverse(o=>{if(o instanceof T.Mesh)o.material instanceof T.Material&&(o.material.needsUpdate=true);});}quality.onchange=applyQuality;applyQuality();
 hud.querySelector<HTMLButtonElement>('#pause')!.onclick=()=>pause();
 function pause(){if(document.pointerLockElement)document.exitPointerLock();sid=-1;lid=-1;settings.hidden=false;active=false;keys.clear();sx=sz=0;play.hidden=false;}
 play.onclick=()=>{active=true;play.hidden=true;settings.hidden=true;if(!touch)renderer.domElement.requestPointerLock();};
 document.addEventListener('pointerlockchange',()=>{if(!touch&&!document.pointerLockElement)pause();});
 addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
 addEventListener('keydown',e=>{if(e.code==='Escape')pause();if(active){keys.add(e.code);if(!e.repeat){if(e.code==='KeyE'&&!useDoor())interaction.act();if(e.code==='KeyF')interaction.act(true);if(e.code==='KeyR')interaction.rotate();}}});addEventListener('keyup',e=>keys.delete(e.code));
 renderer.domElement.addEventListener('click',()=>{if(active&&document.pointerLockElement&&!useDoor())interaction.act();});
 addEventListener('mousemove',e=>{if(active&&document.pointerLockElement)player.look(e.movementX,e.movementY);});
 let sid=-1,ox=0,oy=0;stick.onpointerdown=e=>{if(!active||sid!==-1)return;sid=e.pointerId;ox=e.clientX;oy=e.clientY;stick.setPointerCapture(sid);};stick.onpointermove=e=>{if(e.pointerId===sid){sx=T.MathUtils.clamp((e.clientX-ox)/45,-1,1);sz=T.MathUtils.clamp((e.clientY-oy)/45,-1,1);}};stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===sid){sid=-1;sx=sz=0;}};
 let lid=-1,lx=0,ly=0;look.onpointerdown=e=>{if(!active||lid!==-1)return;lid=e.pointerId;lx=e.clientX;ly=e.clientY;look.setPointerCapture(lid);};look.onpointermove=e=>{if(active&&e.pointerId===lid){player.look(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY;}};look.onpointerup=look.onpointercancel=look.onlostpointercapture=e=>{if(e.pointerId===lid)lid=-1;};
 addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
 const entry=store.doors.find(d=>d.name==='自動門');
 const clock=new T.Clock();let acc=0;renderer.setAnimationLoop(()=>{acc+=Math.min(clock.getDelta(),.1);while(acc>=1/60){player.step(active?(+keys.has('KeyD')-+keys.has('KeyA')+sx):0,active?(+keys.has('KeyS')-+keys.has('KeyW')+sz):0,1/60);acc-=1/60;}if(entry){const near=Math.abs(camera.position.z-5)<1.8&&Math.abs(camera.position.x)<2.2;if(near!==entry.open){entry.open=near;player.setSolid(entry.solid,!near);}entry.mesh.position.x=T.MathUtils.lerp(entry.mesh.position.x,near?3.6:0,.2);}
 app.dataset.playerPosition=camera.position.toArray().map(n=>n.toFixed(3)).join(',');scene.updateMatrixWorld(true);interaction.update();renderer.render(scene,camera);});
}
start().catch(e=>{document.querySelector('#app')!.textContent='載入失敗：'+String(e);});
