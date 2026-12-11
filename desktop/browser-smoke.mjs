import assert from 'node:assert/strict';
import path from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
const browserRequire=createRequire(path.resolve('.qa-browser/package.json'));
const upstreamRequire=createRequire(path.resolve('upstream/package.json'));
const {chromium}=browserRequire('playwright');
const {createServer}=await import(pathToFileURL(upstreamRequire.resolve('vite')).href);
const server=await createServer({root:path.resolve('upstream'),configFile:false,server:{host:'127.0.0.1',port:5173,strictPort:true},logLevel:'error'});
let browser;
try {
 await server.listen();
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1080,height:720}});
 const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/*',route=>{const u=new URL(route.request().url());return ['127.0.0.1','localhost'].includes(u.hostname)?route.continue():route.abort()});
 await page.goto('http://127.0.0.1:5173/couple.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.documentElement.dataset.boot==='ready'||document.documentElement.dataset.boot==='error',null,{timeout:15000});
 assert.equal(await page.locator('html').getAttribute('data-boot'),'ready',errors.join('\n'));
 assert.ok(await page.locator('#meImg').getAttribute('src'),'avatar source missing');
 for(const room of ['shout','live','care','stickers','games','whisper','help','home']){
   await page.locator('.room-nav [data-view="'+room+'"]').click({timeout:5000});
   const selector=room==='games'?'[data-panel="games"][data-game-pane="lobby"]':'[data-panel="'+room+'"]';
   await page.locator(selector).waitFor({state:'visible',timeout:5000});
   assert.equal(await page.locator('.room-nav [data-view="'+room+'"]').getAttribute('aria-pressed'),'true','navigation selection failed: '+room);
   const visibleRooms=await page.locator('main > section[data-panel]:visible').evaluateAll(nodes=>nodes.map(el=>el.dataset.panel));
   assert.ok(visibleRooms.length>0&&visibleRooms.every(panel=>panel===room),'unexpected visible room: '+room+' / '+JSON.stringify(visibleRooms));
   console.log('PASS: room '+room);
 }
 await page.locator('.room-nav [data-view="help"]').click({timeout:5000});
 await page.locator('#helpSearch').fill('喂食没有食物');
 await page.locator('#helpSearchGo').click();
 assert.ok((await page.locator('#helpAnswer').innerText()).includes('喂食'));
 await page.locator('#helpDiagnose').click();
 assert.equal(await page.locator('#helpResults .help-result').count(),8);
 assert.ok((await page.locator('#helpDiagnosis').textContent()).includes('交通素材'));
 await page.locator('.room-nav [data-view="home"]').click({timeout:5000});
 console.log('PASS: offline help search and local diagnosis');
 await page.locator('#pairShortcut').click({timeout:5000});
 assert.equal(await page.locator('#pairSetup').evaluate(el=>el.open),true,'pair panel failed');
 console.log('PASS: pair panel');
 await page.locator('.room-nav [data-view="shout"]').click({timeout:5000});
 await page.locator('#travelOpen').click({timeout:5000});
 assert.equal(await page.locator('#travelModal').evaluate(el=>el.open),true,'travel popup failed');
 await page.locator('#travelClose').click({timeout:5000});
 assert.equal(await page.locator('#travelModal').evaluate(el=>el.open),false);
 console.log('PASS: travel dialog open and close');
 for(const width of [1080,800,520]){
   await page.setViewportSize({width,height:720});
   await page.locator('.room-nav [data-view="home"]').click({timeout:5000});
   const sizes=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth}));
   assert.ok(sizes.scroll<=sizes.width+2,'horizontal overflow '+JSON.stringify(sizes));
   console.log('PASS: viewport '+width);
 }

 await page.locator('.room-nav [data-view="help"]').click();
 const fixture=await page.evaluate(async()=>{
   await new Promise((resolve,reject)=>{let i=0;const timer=setInterval(()=>{if(libraryReady){clearInterval(timer);resolve()}else if(++i>100){clearInterval(timer);reject(Error('library not ready'))}},50)});
   const chunks=[];let offset=0;const central=[];
   for(const [i,color] of ['#ff0033','#2266ff'].entries()){
     const canvas=document.createElement('canvas');canvas.width=canvas.height=3;const ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,3,3);
     const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));const data=new Uint8Array(await blob.arrayBuffer()),sha=hex(await crypto.subtle.digest('SHA-256',data));
     if(i===0)careOriginals.push(['QA_FOOD','feed',profile().role,'QA 食物',sha]);else travelAssets[vehicleChoices(profile().role)[0]][1]=sha;
     const name=new TextEncoder().encode('qa'+i+'.png');const local=new Uint8Array(30+name.length+data.length),ld=new DataView(local.buffer);
     let crc=0xffffffff;for(const byte of data){crc^=byte;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}crc=(crc^0xffffffff)>>>0;
     ld.setUint32(0,0x04034b50,true);ld.setUint16(4,20,true);ld.setUint32(14,crc,true);ld.setUint32(18,data.length,true);ld.setUint32(22,data.length,true);ld.setUint16(26,name.length,true);local.set(name,30);local.set(data,30+name.length);
     const c=new Uint8Array(46+name.length),cd=new DataView(c.buffer);cd.setUint32(0,0x02014b50,true);cd.setUint16(4,20,true);cd.setUint16(6,20,true);cd.setUint32(16,crc,true);cd.setUint32(20,data.length,true);cd.setUint32(24,data.length,true);cd.setUint16(28,name.length,true);cd.setUint32(42,offset,true);c.set(name,46);chunks.push(local);central.push(c);offset+=local.length;
   }
   const size=central.reduce((sum,c)=>sum+c.length,0),end=new Uint8Array(22),ed=new DataView(end.buffer);ed.setUint32(0,0x06054b50,true);ed.setUint16(8,2,true);ed.setUint16(10,2,true);ed.setUint32(12,size,true);ed.setUint32(16,offset,true);
   return Array.from(new Uint8Array(await new Blob([...chunks,...central,end]).arrayBuffer()));
 });
 await page.locator('#helpBundleInput').setInputFiles({name:'qa-fixture.zip',mimeType:'application/zip',buffer:Buffer.from(fixture)});
 await page.waitForFunction(()=>originalAssetCount().care===1&&originalAssetCount().travel===1,null,{timeout:15000});
 assert.ok((await page.locator('#helpAssetStatus').innerText()).includes('养成 1/'));
 await page.locator('.room-nav [data-view="care"]').click();
 await page.evaluate(()=>openCarePicker('feed'));
 await page.locator('#carePicker .care-choice').filter({hasText:'QA 食物'}).waitFor({state:'visible'});
 assert.equal(await page.locator('#foodTabs button').first().getAttribute('data-food-tab'),'all');
 assert.equal(await page.locator('#foodTabs [data-food-tab="all"]').getAttribute('aria-pressed'),'true');
 await page.locator('#carePickerClose').click();
 await page.locator('.room-nav [data-view="shout"]').click();
 await page.locator('#travelOpen').click();
 assert.ok(await page.locator('#vehicleCards button:not([disabled]) img').count()>0,'imported travel preview missing');
 await page.locator('#travelClose').click();
 console.log('PASS: same ZIP imports food and travel; both menus display verified synthetic test images');
 const menu=await browser.newPage({viewport:{width:452,height:380}});
 const menuErrors=[];
 menu.on('pageerror',e=>menuErrors.push(String(e)));
 await menu.route('**/*',route=>{const u=new URL(route.request().url());return ['127.0.0.1','localhost'].includes(u.hostname)?route.continue():route.abort()});
 await menu.goto('http://127.0.0.1:5173/pet-menu.html',{waitUntil:'domcontentloaded'});
 await menu.locator('#houseFront [data-local="care"]').click({timeout:5000});
 await menu.locator('#houseCare [data-action="careFeed"]').waitFor({state:'visible'});
 await menu.locator('#houseCare [data-local="back"]').click({timeout:5000});
 await menu.locator('#houseFront [data-local="quit"]').click({timeout:5000});
 await menu.locator('#houseQuit [data-action="quit"]').waitFor({state:'visible'});
 await menu.locator('#houseQuit [data-local="back"]').click({timeout:5000});
 await menu.locator('#houseFront [data-action="update"]').waitFor({state:'visible'});
 assert.deepEqual(menuErrors,[],'uncaught quick menu exceptions');
 await menu.close();
 console.log('PASS: compact menu care, exit confirmation, update shortcut');
 assert.deepEqual(errors,[],'uncaught browser exceptions');
 console.log('PASS: prepared couple window boots, all 8 rooms, pair, travel modal and viewport widths');
}finally{await browser?.close();await server.close()}
