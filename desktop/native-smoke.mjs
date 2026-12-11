import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(path.resolve('.qa-browser/package.json'));
const {chromium}=require('playwright');
const exe=path.resolve('upstream/src-tauri/target/release/yierbubu.exe');
assert.ok(fs.existsSync(exe),'native executable missing: '+exe);
const port=9223, endpoint='http://127.0.0.1:'+port;
const child=spawn(exe,[],{env:{...process.env,WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:'--remote-debugging-port='+port+' --remote-debugging-address=127.0.0.1'},stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let browser, couple;
async function findWindow(label){
 for(let i=0;i<60;i++){
   for(const ctx of browser.contexts())for(const page of ctx.pages()){
     try{if(await page.evaluate(()=>window.__TAURI__?.window?.getCurrentWindow()?.label)===label)return page}catch{}
   }
   await sleep(500);
 }
 throw Error('WebView2 window not found: '+label);
}
try{
 for(let i=0;i<60;i++){try{const res=await fetch(endpoint+'/json/version',{signal:AbortSignal.timeout(1200)});if(res.ok){browser=await chromium.connectOverCDP(endpoint,{timeout:5000});break}}catch{}if(child.exitCode!==null)throw Error('Native app exited: '+child.exitCode);await sleep(500)}
 assert.ok(browser,'could not connect to native WebView2');
 const main=await findWindow('main');
 await main.evaluate(()=>window.__TAURI__.core.invoke('open_pet_menu',{x:30,y:30}));
 const menu=await findWindow('pet-menu');
 await menu.evaluate(()=>window.__TAURI__.core.invoke('close_pet_menu',{action:'couple'}));
 couple=await findWindow('couple');
 const errors=[];couple.on('pageerror',e=>errors.push(String(e)));
 await couple.waitForFunction(()=>document.documentElement.dataset.boot==='ready'||document.documentElement.dataset.boot==='error',null,{timeout:20000});
 const state=await couple.evaluate(()=>({boot:document.documentElement.dataset.boot,error:document.getElementById('bootErrorText')?.textContent}));
 assert.equal(state.boot,'ready',JSON.stringify(state));
 await couple.bringToFront();
 for(const room of ['shout','live','care','stickers','games','whisper','help','home']){
   const btn=couple.locator('.room-nav [data-view="'+room+'"]');
   await btn.click({timeout:8000});
   const selector=room==='games'?'[data-panel="games"][data-game-pane="lobby"]':'[data-panel="'+room+'"]';
   await couple.locator(selector).waitFor({state:'visible',timeout:5000});
   assert.equal(await btn.getAttribute('aria-pressed'),'true','native room '+room);
   console.log('PASS native WebView2: '+room);
 }
 await couple.locator('#pairShortcut').click({timeout:8000});
 assert.equal(await couple.locator('#pairSetup').evaluate(el=>el.open),true);
 await couple.locator('.room-nav [data-view="shout"]').click({timeout:8000});
 await couple.locator('#travelOpen').click({timeout:8000});
 assert.equal(await couple.locator('#travelModal').evaluate(el=>el.open),true);
 await couple.locator('#travelClose').click({timeout:8000});
 assert.equal(await couple.locator('#travelModal').evaluate(el=>el.open),false);
 assert.deepEqual(errors,[]);
 console.log('PASS: real Windows executable, native bridge, 8 rooms and dialogs');
}catch(e){if(couple){try{fs.mkdirSync('native-qa',{recursive:true});await couple.screenshot({path:'native-qa/failure.png',timeout:3000});fs.writeFileSync('native-qa/diagnostic.txt',String(e)+'\n'+await couple.evaluate(()=>document.getElementById('bootErrorText')?.textContent||''))}catch{}}throw e}
finally{if(child.exitCode===null)child.kill();try{await browser?.close()}catch{}}
