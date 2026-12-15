import {drawBearScene,drawSceneChair,scene,type Character,type PawMotion} from './bearScene';
import {aKey,keyPoint,type KeyPlacement} from './keyboard';
import {mouseHome,mouseGripPoint} from './mouse';
import {deskIdlePoseAt} from './idleActions';
import {drawFishingFrame,fishingFramesReady} from './fishing';
import {drawAction,validAction} from './extra-actions/bridge';
const target=document.querySelector<HTMLCanvasElement>('#nativeMirrorCanvas');
const ctx=target?.getContext('2d');
const allowed=new Set(['idle','typing','mouse','rub','tickle','sleep','tea','boba','phone','fishing','rest','pinch','cheekRub','makeup','nosePick','whistle','stretch']);
let action='hidden',role:Character='一二',started=performance.now(),raf=0,motionId='';
const fallback=()=>document.querySelector<HTMLImageElement>(document.getElementById('activityImg')?'#activityImg':'#pet');
function visible(on:boolean){if(target)target.hidden=!on;const im=fallback();if(im&&on)im.hidden=true;else if(im&&action!=='hidden')im.hidden=false;const tool=document.getElementById('tool');if(tool&&on)tool.hidden=true;}
function tick(now:number){raf=0;if(!target||!ctx||!allowed.has(action))return;if(document.hidden){raf=requestAnimationFrame(tick);return}try{
 const t=now-started;ctx.setTransform(target.width/scene.width,0,0,target.height/scene.height,0,0);ctx.clearRect(0,0,scene.width,scene.height);
 let left:PawMotion|null=null,right:PawMotion|null=null;const depths=new Map<KeyPlacement,number>(),mouse={...mouseHome},rub={x:0,y:0,amount:0};
 if(action==='typing'){const press=(Math.sin(t/95)+1)/2;depths.set(aKey,press);right={aim:keyPoint(aKey,press),swing:.82,pressDepth:press};}
 if(action==='mouse'){mouse.x+=Math.sin(t/310)*12;mouse.y+=Math.cos(t/400)*5;left={aim:mouseGripPoint(mouse),swing:.9,pressDepth:0,mouseGrip:1};}
 if(action==='rub'||action==='tickle'){rub.amount=.65;rub.x=Math.sin(t/(action==='tickle'?75:210))*12;rub.y=Math.cos(t/230)*4;}
 if(action==='pinch'){rub.amount=.9;rub.x=Math.sin(t/180)*12;rub.y=18;}
 if(validAction(action,role)&&drawAction(ctx,action,role,Math.max(0,t))){/* use the same original action renderer as the local pet */}
 else if(action==='fishing'&&fishingFramesReady()){drawSceneChair(ctx,role,{swivel:1});drawFishingFrame(ctx,role,t,1);}
 else{const idle=action==='sleep'?'sleep':action==='tea'?'tea':action==='boba'?'boba':action==='phone'||action==='rest'?'phone':null;drawBearScene(ctx,left,right,depths,mouse,role,'left',rub,null,undefined,1,idle?deskIdlePoseAt(idle,t,false):null);}
 visible(true);
 }catch(e){console.error(e);visible(false);return}raf=requestAnimationFrame(tick);}
window.addEventListener('yiyun-mirror',((ev:CustomEvent)=>{const d=ev.detail;if(!d||typeof d.action!=='string')return;const nextRole=d.role==='布布'?'布布':'一二';const age=typeof d.startedAt==='number'&&d.startedAt>0?Math.max(0,Math.min(600000,Date.now()-d.startedAt)):null;const now=performance.now(),nextMotion=typeof d.motionId==='string'?d.motionId:'';if(action!==d.action||role!==nextRole||motionId!==nextMotion){action=d.action;role=nextRole;motionId=nextMotion;started=now-(age??0);}else if(age!==null&&Math.abs(now-started-age)>850){started=now-age;}if(!allowed.has(action)){if(raf)cancelAnimationFrame(raf);raf=0;visible(false);return}if(!raf)raf=requestAnimationFrame(tick);}) as EventListener);

window.dispatchEvent(new Event('yiyun-mirror-ready'));
