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
