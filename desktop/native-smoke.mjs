import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
const exe=path.resolve('upstream/src-tauri/target/release/yierbubu.exe');
assert.ok(fs.existsSync(exe),'native executable missing: '+exe);
const dir=path.resolve('native-qa');fs.mkdirSync(dir,{recursive:true});
const reportPath=path.join(dir,'yiyun-native-qa.json');fs.rmSync(reportPath,{force:true});
const fixtureDir=path.join(process.env.LOCALAPPDATA,'YIYUN','OriginalAssets');fs.mkdirSync(fixtureDir,{recursive:true});const fixture=path.join(fixtureDir,'YIERBUBU_Original_Assets.zip');const ownedFixture=!fs.existsSync(fixture);if(ownedFixture)fs.writeFileSync(fixture,Buffer.alloc(300000,123));
const child=spawn(exe,[],{env:{...process.env,YIYUN_NATIVE_QA_REPORT:reportPath,YIYUN_NATIVE_QA_ASSET_FIXTURE:ownedFixture?'yes':'no'},stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let report;
try{
 for(let i=0;i<180;i++){
   if(child.exitCode!==null)throw Error('Native executable exited: '+child.exitCode);
   if(fs.existsSync(reportPath)){try{report=JSON.parse(fs.readFileSync(reportPath,'utf8'));break}catch{}}
   await sleep(500);
 }
 assert.ok(report,'native app did not report startup/test result');
 console.log(JSON.stringify(report,null,2));
 assert.equal(report.ok,true,JSON.stringify(report));
 assert.equal(report.nativeVisible,true,'native window not visible');
 for(const step of ['boot','shout','live','care','stickers','games','whisper','help','home','pair','travel','asset-bridge'])assert.ok(report.steps.includes(step),'missing native step '+step);
 console.log('PASS: packaged WebView2 startup, DOM hit testing, eight room handlers, pair and travel dialog');
}catch(e){fs.writeFileSync(path.join(dir,'diagnostic.txt'),String(e)+'\n'+JSON.stringify(report||{})+'\n'+spawnSync('tasklist.exe',['/FI','IMAGENAME eq yierbubu.exe'],{encoding:'utf8'}).stdout);throw e}
finally{if(child.exitCode===null)child.kill();if(ownedFixture)fs.rmSync(fixture,{force:true})}
