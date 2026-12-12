
(async()=>{
 if(!window.__TAURI__?.core?.invoke)return;
 const invoke=window.__TAURI__.core.invoke;
 const delay=ms=>new Promise(r=>setTimeout(r,ms));
 const steps=[],errors=[];
 let state;
 try{state=await invoke('couple_qa_state')}catch{return}
 if(!state?.enabled)return;
 window.addEventListener('error',e=>{if(e instanceof ErrorEvent)errors.push(e.message)});
 window.addEventListener('unhandledrejection',e=>errors.push(String(e.reason)));
 const require=(condition,message)=>{if(!condition)throw Error(message)};
 const wait=async(fn,label,ms=10000)=>{const end=Date.now()+ms;while(Date.now()<end){if(await fn())return;await delay(100)}throw Error('timeout '+label)};
 const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'&&!e.closest('[hidden]');
 const click=async(selector)=>{
   const el=document.querySelector(selector);require(visible(el)&&!el.disabled,'unavailable '+selector);
   el.scrollIntoView({block:'center',inline:'nearest'});await delay(120);
   const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
   require(x>=0&&x<innerWidth&&y>=0&&y<innerHeight,'outside viewport '+selector+' '+JSON.stringify({x,y,width:innerWidth,height:innerHeight}));
   const hit=document.elementFromPoint(x,y);
   require(hit&&(hit===el||el.contains(hit)),'pointer blocked '+selector+' by '+(hit?.outerHTML||'none').slice(0,180));
   el.click();await delay(100);
 };
 try{
   await wait(async()=>{state=await invoke('couple_qa_state');return state.visible},'native window visible',20000);
   await wait(()=>['ready','error'].includes(document.documentElement.dataset.boot),'boot',20000);
   require(document.documentElement.dataset.boot==='ready','boot: '+document.getElementById('bootErrorText')?.textContent);
   require(!!document.getElementById('meImg').getAttribute('src'),'avatar source missing');
   steps.push('boot');
   const nativeBundle=await invoke('couple_original_assets',{offset:0});
   require(nativeBundle&&typeof nativeBundle.found==='boolean','asset bridge response');
   if(nativeBundle.found){require(Array.isArray(nativeBundle.bytes)&&nativeBundle.bytes.length===Math.min(262144,nativeBundle.total),'asset first chunk');if(nativeBundle.total>262144){const next=await invoke('couple_original_assets',{offset:262144});require(next.offset===262144&&next.total===nativeBundle.total&&next.bytes.length===Math.min(262144,next.total-262144),'asset second chunk')}}
   const fullBytes=await invoke('couple_full_assets',{offset:0});require(fullBytes instanceof ArrayBuffer||ArrayBuffer.isView(fullBytes)||Array.isArray(fullBytes),'full-pack binary bridge');steps.push('asset-bridge');
   for(const room of ['shout','live','care','stickers','games','whisper','help','home']){
     if(['live','help'].includes(room))await click('.room-nav [data-view="about"]');if(room==='stickers')await click('.room-nav [data-view="whisper"]');
     await click('.room-nav [data-view="'+room+'"]');
     const target=document.querySelector(room==='games'?'[data-panel="games"][data-game-pane="lobby"]':'[data-panel="'+room+'"]');
     require(visible(target),'room not visible '+room);
     require(document.querySelector('.room-nav [data-view="'+room+'"]').getAttribute('aria-pressed')==='true','room not selected '+room);
     steps.push(room);
   }
   await click('#pairShortcut');require(document.getElementById('pairSetup').open,'pair panel');steps.push('pair');
   await click('.room-nav [data-view="shout"]');require(visible(document.getElementById('vehicleCards')),'inline vehicle grid');await click('#travelOpen');require(document.getElementById('travelModal').open,'travel popup');await click('#travelClose');require(!document.getElementById('travelModal').open,'travel close');steps.push('travel');
   require(!errors.length,'runtime errors '+errors.join('; '));
   await invoke('couple_qa_report',{report:{ok:true,steps,errors,boot:document.documentElement.dataset.boot,width:innerWidth,height:innerHeight}});
 }catch(e){await invoke('couple_qa_report',{report:{ok:false,steps,errors,error:String(e),boot:document.documentElement.dataset.boot,bootDetail:document.getElementById('bootErrorText')?.textContent,width:innerWidth,height:innerHeight}}).catch(console.error)}
})();
