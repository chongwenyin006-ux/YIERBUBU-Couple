// 一云 · 原创几何模型，实时3D小家
export async function createWorld(api){
 const T=await import(api.threePath),scene=new T.Scene();
 scene.background=new T.Color(0xf5e6de);
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;api.stage.append(renderer.domElement);
 const camera=new T.PerspectiveCamera(38,1,.1,100);let angle=0;const views=[[11,10,14],[-14,10,10],[10,12,-15]];function cam(){camera.position.set(...views[angle]);camera.lookAt(0,.4,0)}cam();
 scene.add(new T.HemisphereLight(0xfff4e5,0xc7b3be,2));const sun=new T.DirectionalLight(0xfff0dc,2.4);sun.position.set(3,9,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.5,far:25});sun.shadow.bias=-.0004;scene.add(sun);
 const bg=new T.BoxGeometry(1,1,1),sg=new T.SphereGeometry(1,24,16),cg=new T.CylinderGeometry(1,1,1,32);
 function mesh(p,g,c,x,y,z,w,h,d){const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.82}));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;p.add(m);return m}
 const box=(p,...v)=>mesh(p,bg,...v),ball=(p,...v)=>mesh(p,sg,...v),cyl=(p,...v)=>mesh(p,cg,...v);
 box(scene,0xe8c6a8,0,-.16,0,10.5,.3,8.5).castShadow=false;for(let i=-5;i<=5;i++)box(scene,0xd8b495,i,-.004,0,.022,.01,8.1).castShadow=false;
 box(scene,0xf9d9d4,0,1.65,-4.16,10.5,3.3,.16);box(scene,0xfcece1,-5.16,1.65,0,.16,3.3,8.2);
 box(scene,0xfff4df,1.4,2.1,-4.055,2.6,1.7,.15);box(scene,0xb9dce6,1.4,2.1,-3.96,2.3,1.4,.07);box(scene,0xfff8e8,1.4,2.1,-3.9,.08,1.42,.1);box(scene,0xfff8e8,1.4,2.1,-3.9,2.3,.08,.1);
 const rug=cyl(scene,0xdca0a7,.5,.025,1,2.2,.035,1.65);rug.castShadow=false;
 const furniture=[{name:'床',x:-3.25,z:-2.5,hx:1.3,hz:1.45,kind:'sleep',text:'小熊在床边休息 ♡'},{name:'沙发',x:2.65,z:-2.7,hx:1.45,hz:.8,kind:'sit',text:'在沙发旁放松 ♡'},{name:'厨房',x:-3.8,z:1.65,hx:.75,hz:1.25,kind:'cook',text:'小熊正在准备点心 🍰'},{name:'餐桌',x:3.1,z:1.8,hx:1.05,hz:.85,kind:'eat',text:'在餐桌旁享用点心 ♡'}];
 let f=furniture[0];box(scene,0xb98066,f.x,.23,f.z,2.4,.45,2.7);box(scene,0xfff8ec,f.x,.54,f.z,2.3,.22,2.56);box(scene,0xd99aa8,f.x,.69,f.z+.45,2.28,.15,1.57);box(scene,0xfff4e1,f.x,.73,f.z-.89,1.8,.25,.55);box(scene,0xba8a79,f.x,.85,f.z-1.32,2.45,1.25,.18);
 f=furniture[1];box(scene,0xbb9b88,f.x,.15,f.z,2.7,.3,1.35);box(scene,0xe8afa2,f.x,.43,f.z,2.8,.42,1.42);box(scene,0xf0bbb0,f.x,.85,f.z-.61,2.8,.85,.35);for(const x of [-1.24,1.24])box(scene,0xf0bbb0,f.x+x,.72,f.z,.33,.7,1.42);
 f=furniture[2];box(scene,0xc5d8bc,f.x,.55,f.z,1.4,1.1,2.3);box(scene,0xfff8e8,f.x,1.14,f.z,1.53,.15,2.4);box(scene,0xa6b8bb,f.x,1.23,f.z-.65,.86,.07,.7);for(const dz of [.35,.8])cyl(scene,0x62575a,f.x,1.24,f.z+dz,.23,.06,.23);
 f=furniture[3];box(scene,0xe6b18a,f.x,1.02,f.z,1.9,.14,1.4);for(const dx of [-.72,.72])for(const dz of [-.48,.48])box(scene,0xb98971,f.x+dx,.5,f.z+dz,.16,.95,.16);cyl(scene,0xfff9ee,f.x,1.12,f.z,.3,.05,.3);cyl(scene,0xe7b486,f.x,1.23,f.z,.22,.22,.22);ball(scene,0xd87582,f.x,1.37,f.z,.08,.08,.08);
 cyl(scene,0xb98469,4.35,.36,-3.35,.3,.68,.3);for(let i=0;i<6;i++){const a=i*Math.PI/3;const m=ball(scene,0x7ba986,4.35+Math.cos(a)*.27,.9,-3.35+Math.sin(a)*.27,.17,.48,.18);m.rotation.z=Math.sin(a)*.5}
 function bear(dark){const g=new T.Group();scene.add(g);const fur=dark?0xb8845d:0xfff5e7,inner=dark?0xe6b995:0xf2b9b9,face=0x4b3532;
 const body=ball(g,fur,0,.52,0,.39,.49,.34),head=ball(g,fur,0,1.12,.02,.52,.49,.47);
 for(const x of [-.36,.36]){ball(g,fur,x,1.47,.02,.21,.21,.19);ball(g,inner,x,1.49,.16,.115,.12,.065)}
 for(const x of [-.17,.17]){ball(g,face,x,1.17,.443,.049,.065,.035);ball(g,0xf2aaa8,x*1.8,1.04,.397,.083,.047,.028)}
 ball(g,dark?0xf4cfab:0xfffcf4,0,.99,.422,.15,.10,.063);ball(g,face,0,1.035,.48,.045,.033,.027);
 const arms=[ball(g,fur,-.4,.65,.015,.15,.29,.15),ball(g,fur,.4,.65,.015,.15,.29,.15)],legs=[ball(g,fur,-.19,.18,.11,.19,.18,.24),ball(g,fur,.19,.18,.11,.19,.18,.24)];
 ball(g,dark?0xf6d1a7:0xe8a1b0,0,.65,.334,.105,.09,.03);return {g,body,head,arms,legs}}
 const pets=[bear(false),bear(true)];pets[0].g.position.set(-.85,0,2.6);pets[1].g.position.set(.85,0,2.6);
 let active=false,frame=0,lastTime=0,controlled=0,lastSent=0,lastRemote=0,remote=null,target=null,kind='',until=0,lastMode='',lastRole=-1;
 const keys=new Set(),moves=new Set(['up','down','left','right']),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const own=()=>api.profile().role==='布布'?1:0,mode=()=>{const c=api.connection();return c.paired&&!c.testing?'online':c.testing?'test':'solo'};
 function canMove(x,z){return Math.abs(x)<=4.65&&Math.abs(z)<=3.65&&!furniture.some(f=>Math.abs(x-f.x)<f.hx+.3&&Math.abs(z-f.z)<f.hz+.3)}
 function step(g,dx,dz){const x=clamp(g.position.x+dx,-4.65,4.65),z=clamp(g.position.z+dz,-3.65,3.65);let moved=false;if(canMove(x,g.position.z)){moved=Math.abs(x-g.position.x)>.0001;g.position.x=x}if(canMove(g.position.x,z)){moved=moved||Math.abs(z-g.position.z)>.0001;g.position.z=z}return moved}
 function changeMode(){const m=mode(),i=own();if(m===lastMode&&i===lastRole)return;lastMode=m;lastRole=i;controlled=i;target=null;remote=null;lastRemote=0;kind='';keys.clear();api.mode.textContent=m==='online'?'联机 · 等待对方进入':m==='test'?'私人测试 · 可切换小熊':'单人 · 可切换小熊'}
 function pose(p,walking,t,k){p.g.position.y=walking?Math.abs(Math.sin(t*.013))*.06:Math.sin(t*.0025)*.012;for(let i=0;i<2;i++){p.legs[i].rotation.x=walking?Math.sin(t*.014+i*Math.PI)*.48:0;p.arms[i].rotation.x=k==='cook'||k==='eat'?-.7+Math.sin(t*.01+i)*.25:walking?Math.sin(t*.014+i*Math.PI)*-.35:0}p.body.rotation.z=k==='sit'?.05:0;p.head.rotation.z=k==='sleep'?.15:0}
 function tick(t){if(!active)return;const dt=Math.min(.05,(t-lastTime)/1000||0);lastTime=t;changeMode();const m=mode(),p=pets[controlled],g=p.g;
 let dx=(keys.has('right')?1:0)-(keys.has('left')?1:0),dz=(keys.has('down')?1:0)-(keys.has('up')?1:0);
 if(dx||dz)target=null;else if(target){dx=target.x-g.position.x;dz=target.z-g.position.z;if(Math.hypot(dx,dz)<.13){target=null;dx=dz=0}}
 const n=Math.hypot(dx,dz);let walking=false;if(n){const speed=Math.min(2.25*dt,n);walking=step(g,dx/n*speed,dz/n*speed);if(walking){g.rotation.y=Math.atan2(dx,dz);kind=''}else target=null}if(Date.now()>until)kind='';pose(p,walking,t,kind);
 const q=pets[1-controlled];if(m==='online'){const fresh=Date.now()-lastRemote<6500;q.g.visible=fresh;if(fresh&&remote){const pos=q.g.position,d=Math.hypot(remote.x-pos.x,remote.z-pos.z),b=1-Math.exp(-dt*12);pos.x+=(remote.x-pos.x)*b;pos.z+=(remote.z-pos.z)*b;q.g.rotation.y=remote.yaw;pose(q,d>.025,t,remote.kind)}
 api.mode.textContent=fresh?'联机 · 对方在房间内':'联机 · 等待对方进入';if(t-lastSent>150){lastSent=t;api.send({type:'worldPose',x:g.position.x,z:g.position.z,yaw:g.rotation.y,kind})}
 }else{q.g.visible=true;pose(q,false,t,'')}g.visible=true;renderer.render(scene,camera);frame=requestAnimationFrame(tick)}
 const map={w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'};
 api.stage.addEventListener('keydown',e=>{if(!active)return;const k=e.key.toLowerCase();if(map[k]){e.preventDefault();keys.add(map[k])}else if(k==='e'&&!e.repeat){e.preventDefault();interact()}});api.stage.addEventListener('keyup',e=>keys.delete(map[e.key.toLowerCase()]));api.stage.addEventListener('blur',()=>keys.clear());window.addEventListener('blur',()=>keys.clear());
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0);renderer.domElement.addEventListener('pointerdown',e=>{if(!active||e.button!==0)return;api.stage.focus();const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const p=new T.Vector3();if(ray.ray.intersectPlane(plane,p)&&canMove(p.x,p.z))target={x:p.x,z:p.z}});
 function resize(){const w=api.stage.clientWidth,h=api.stage.clientHeight;if(w>0&&h>0){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}}new ResizeObserver(resize).observe(api.stage);
 function interact(){if(!active)return;const p=pets[controlled].g.position,n=furniture.map(f=>({f,d:Math.hypot(Math.max(0,Math.abs(p.x-f.x)-f.hx),Math.max(0,Math.abs(p.z-f.z)-f.hz))})).sort((a,b)=>a.d-b.d)[0];if(n.d>.95){api.status.textContent='请先走近家具，再互动。';return}kind=n.f.kind;until=Date.now()+3500;api.status.textContent=n.f.text}
 return {start(){if(active)return;active=true;lastMode='';changeMode();resize();lastTime=performance.now();frame=requestAnimationFrame(tick);api.status.textContent='点击地面或用 WASD / 方向键，靠近家具按 E。'},stop(){if(!active)return;active=false;cancelAnimationFrame(frame);keys.clear();target=null;if(mode()==='online')api.send({type:'worldLeave'});remote=null;lastRemote=0},
 receive(d){if(!active||mode()!=='online')return;if(d.type==='worldLeave'){lastRemote=0;remote=null;return}if(![d.x,d.z,d.yaw].every(Number.isFinite)||Math.abs(d.x)>5||Math.abs(d.z)>4||Math.abs(d.yaw)>7)return;const fresh=Date.now()-lastRemote<6500;remote={x:clamp(d.x,-4.65,4.65),z:clamp(d.z,-3.65,3.65),yaw:d.yaw,kind:['sleep','sit','cook','eat'].includes(d.kind)?d.kind:''};if(!fresh)pets[1-own()].g.position.set(remote.x,0,remote.z);lastRemote=Date.now()},clearRemote(){lastRemote=0;remote=null},
 switchPet(){if(mode()==='online'){api.status.textContent='联机时只控制自己的小熊。';return}controlled=1-controlled;target=null;keys.clear();kind='';api.status.textContent='正在控制'+(controlled?'棕色小熊':'白色小熊')},move(k,down){if(active&&moves.has(k))down?keys.add(k):keys.delete(k)},interact,rotate(){angle=(angle+1)%views.length;cam()},reset(){pets[controlled].g.position.set(controlled?.85:-.85,0,2.6);target=null;kind='';api.status.textContent='已回到入口。'},decorate(c){const colors={pink:0xdca0a7,blue:0x9fbecf,green:0xa5c6a0};if(Object.hasOwn(colors,c)){rug.material.color.setHex(colors[c]);api.status.textContent='已更换本机地毯配色。'}}};
}
