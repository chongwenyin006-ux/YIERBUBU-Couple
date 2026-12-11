import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const html=fs.readFileSync('index.html','utf8');
const markup=html.split('<script')[0];
const ids=[...markup.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'duplicate markup IDs');
for(const m of html.matchAll(/\$\('([a-zA-Z][a-zA-Z0-9_-]*)'\)/g))assert.ok(ids.includes(m[1]),'missing ID '+m[1]);
for(const file of ['index.html','desktop/visit.html','desktop/travel.html','desktop/remote-pet.html','desktop/arcade.html']){
  const content=fs.readFileSync(file,'utf8');
  for(const match of content.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
    if(/\bsrc\s*=|type\s*=\s*["']module/.test(match[1]))continue;
    new vm.Script(match[2],{filename:file});
  }
}
execFileSync(process.execPath,['--check','desktop/prepare.mjs'],{stdio:'inherit'});
const slice=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return html.slice(i,j)};
const logic=slice('const CARE_KEY=','let careState;')+slice('function advanceCare(','function persistCare(')+slice('const growthRewards=','let lastAccessory=');
const tests=
"const now=Date.now(); let careState=freshCare(now),paired=true,testing=false; function careRecord(s){careState.log.unshift(s)} function persistCare(){} function renderCare(){}"+
"let old=cleanCare({coins:87,bond:40,owned:['lamp'],equipped:'lamp',log:['old'],day:careDay(now)},now);assert.equal(old.coins,87);assert.equal(old.xp,80);assert.equal(old.equipped,'lamp');assert.equal(old.log[0],'old');"+
"assert.equal(applyCare(careState,'feed',now),true);assert.equal(careState.xp,5);assert.equal(careState.coins,33);assert.equal(applyCare(careState,'feed',now+1000),false);"+
"assert.equal(claimCare(careState,'feed'),true);assert.equal(claimCare(careState,'feed'),false);assert.equal(careState.xp,15);"+
"advanceCare(careState,now+86400000);assert.equal(careState.counts.feed,undefined);assert.equal(careState.claimed.length,0);"+
"careState=freshCare(now);growthEvent('sticker');growthEvent('sticker');assert.equal(careState.counts.sticker,2);assert.equal(careState.diary.length,2);assert.equal(careState.growthDayEarned,1);"+
"growthEvent('visit','one');let xp=careState.xp;growthEvent('visit','one');assert.equal(careState.xp,xp);assert.equal(careState.growthTotals.visit,1);assert.ok(careState.growthAwards.includes('first_visit'));"+
"careState.growthDayEarned=10;growthEvent('miss','one');assert.equal(careState.xp,xp);assert.equal(careState.counts.miss,1);"+
"testing=true;growthEvent('focus','test');assert.equal(careState.growthTotals.focus,undefined);testing=false;"+
"assert.equal(growthLevel({xp:99}),1);assert.equal(growthLevel({xp:100}),2);assert.equal(growthLevel({xp:400}),5);";
vm.runInNewContext(logic+tests,{assert,console},{timeout:3000});
console.log('PASS: inline JavaScript syntax, static IDs, old-save migration, care cooldown, daily claim and rollover, interaction count/reward separation, deduplication, reward cap, simulation exclusion, level boundaries.');

const visualLine=html.match(/const visualAssets=(\{[^\n]+\});/);assert.ok(visualLine);const visual=JSON.parse(visualLine[1]);assert.equal(visual['yier-hug'][0],'吹风机');assert.equal(visual['bubu-hug'][2],'duo');assert.equal(visual['bubu-dry'][0],'骑滑板车');assert.ok(html.includes("kind==='hug'?'bubu-hug'"));assert.ok(fs.readFileSync('desktop/visit.html','utf8').includes("raw+'bubu/bubu-hug.webp'"));assert.ok(fs.readFileSync('desktop/prepare.mjs','utf8').includes('bubu/bubu-hug.webp'));console.log('PASS: verified hug mapping and known mislabeled assets');

assert.ok(html.includes("type:'visit:received'"));assert.ok(html.includes("hideSpot:kind==='hide'?hideSpot:null"));assert.ok(html.includes("visitSecret=v.hideSpot"));assert.ok(fs.readFileSync('desktop/visit.html','utf8').includes('secret=v.hideSpot'));console.log('PASS: receipt and sender-selected hiding code paths present (static)');

const travelLine=html.match(/const travelAssets=(\{[^\n]+\});/);assert.ok(travelLine);const travelAssets=JSON.parse(travelLine[1]);assert.equal(Object.keys(travelAssets).length,10);assert.equal(new Set(Object.values(travelAssets).map(x=>x[1])).size,10);assert.ok(Object.values(travelAssets).every(x=>/^[a-f0-9]{64}$/.test(x[1])));assert.ok(html.includes("d.kind.startsWith('prank_')&&!testing"));console.log('PASS: original asset manifest and prank opt-in guard (static)');

assert.ok(html.includes("presence:ping"));assert.ok(html.includes("presence:pong"));assert.ok(html.includes("remoteAction!=='hidden'&&!visitIncoming&&!visitOutgoing&&!quietMode"));assert.ok(html.includes("previewUntil=Date.now()+6000"));assert.ok(html.includes("share:false,show:true,mood:''"));console.log('PASS: live presence and privacy guards (static)');

const mapLine=html.match(/const hideMaps=(\{[^\n]+\});/);assert.ok(mapLine);const maps=JSON.parse(mapLine[1]);assert.equal(Object.keys(maps).length,6);for(const map of Object.values(maps)){assert.equal(map.spots.length,6);assert.equal(new Set(map.spots.map(x=>x[0])).size,6);for(const [label,kind,x,y,w,h] of map.spots)assert.ok(x>=0&&y>=0&&x+w<=100&&y+h<=100)}assert.ok(html.includes("type:'hide2:invite',id:r.id,map:r.map,commit:r.commit"));assert.ok(html.includes("commit!==r.commit"));assert.ok(html.includes("if(award&&!r.practice)growthEvent('game',r.id)"));console.log('PASS: six map layouts, commitment and practice reward guard (static)');

assert.ok(html.includes("id=\"liveTogether\""));assert.ok(html.includes("id=\"livePause\""));assert.ok(html.includes("share:false,show:true,mood:''"));const prep=fs.readFileSync('desktop/prepare.mjs','utf8');assert.ok(prep.includes("desktop-qa-channel/'+variant+'.json"));assert.ok(prep.includes("releases/latest/download/latest.json"));const wf=fs.readFileSync('.github/workflows/desktop.yml','utf8');assert.ok(wf.includes('name: YIERBUBU-QA-AB'));assert.ok(wf.includes('--prerelease --latest=false'));console.log('PASS: consolidated consent and isolated QA channel guards (static)');

const presenceFn=slice('function presenceLabel(','function updatePresence(');const proofFn=slice('function hideProofResult(','function hideResolve(');vm.runInNewContext(presenceFn+proofFn+"assert.equal(presenceLabel(true,false,1000,1001),'● 在线');assert.equal(presenceLabel(true,false,1000,23000),'连接状态待确认');assert.equal(presenceLabel(false,false,1000,1001),'○ 未连接');assert.equal(presenceLabel(true,true,0,99999),'模拟在线');assert.equal(hideProofResult([1,3],[1,3],3,true),true);assert.equal(hideProofResult([1,3],[1],3,true),false);assert.equal(hideProofResult([1,3],[1],3,false),true);assert.equal(hideProofResult([1,3],[1,2],3,false),false);assert.equal(hideProofResult([1,3],[1,3],3,false),false);",{assert},{timeout:2000});assert.ok(html.includes('visitRetryTimer=setTimeout'));assert.ok(html.includes('visitReplies.has(d.id)'));console.log('PASS: presence labels and hide result race cases; receipt retry guards (static)');

const collisionFn=slice('function visitCollision(','function showReturnDraft(');vm.runInNewContext(collisionFn+"assert.equal(visitCollision('a','b'),'keep');assert.equal(visitCollision('b','a'),'receive');assert.equal(visitCollision('a','a'),'same');",{assert},{timeout:2000});assert.ok(html.includes('if(v.mutual){showReturnDraft(v.mutual)}'));assert.ok(html.includes("quietMode||!$('visitPopup').checked"));assert.ok(html.includes("reviewed:!!travel"));console.log('PASS: collision arbitration, optional return visit and import guards (static)');

const mailLogic=slice("const MAIL_PREFIX=","let mailKey=");
vm.runInNewContext("const nonceOK=v=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v);"+mailLogic+`
const id='a'.repeat(32),id2='b'.repeat(32),row={id,text:'hello',at:1,dir:'in',state:'received'};
let s=mailEmpty();let a=mailAddIncoming(s,row);assert.equal(a.kind,'new');s=mailDecode(JSON.stringify(a.store));assert.equal(s.rows.length,1);assert.equal(mailAddIncoming(s,row).kind,'duplicate');assert.equal(mailAddIncoming({...s,rows:[]},row).kind,'duplicate');
let q=mailAppend(s,{id:id2,text:'hi',at:2,dir:'out',state:'queued'});assert.equal(q.rows.length,2);q=mailSetState(q,id2,'delivered');assert.equal(q.rows[1].state,'delivered');assert.equal(mailSetState(q,id2,'queued'),q);
assert.throws(()=>mailDecode('broken'));assert.throws(()=>mailDecode(JSON.stringify({rows:[row],seen:[]})));assert.equal(mailAddIncoming({...s,seen:Array.from({length:MAIL_SEEN},(_,i)=>i.toString(16).padStart(32,'0'))},{...row,id:'f'.repeat(32)}).kind,'full');
let many={rows:Array.from({length:MAIL_ROWS},(_,i)=>({id:i.toString(16).padStart(32,'0'),text:'x',at:i,dir:'out',state:'delivered'})),seen:[]};let next=mailAppend(many,{id:id2,text:'pending',at:3,dir:'out',state:'queued'});assert.equal(next.rows.length,MAIL_ROWS);assert.equal(next.rows.at(-1).state,'queued');assert.equal(mailAppend({rows:many.rows.map(x=>({...x,state:'queued'})),seen:[]},row),null);
`,{assert},{timeout:3000});assert.ok(html.includes("if(result.kind!=='new'||!mailSave(result.store))return;send({type:'mail:ack'"));assert.ok(html.includes("if(!mailPeerReady||!nonceOK(d.id))return"));console.log('PASS: durable mailbox model, replay dedup, caps, state transitions and save-before-ACK guard');

assert.ok(html.includes('class="home-presence"'));assert.ok(html.includes('id="pairSetup"'));assert.ok(html.indexOf('class="live-card"')<html.indexOf('id="pairSetup"'));assert.ok(html.includes("function initHomeV3()"));assert.ok(html.includes("data-launch=\"hide\""));assert.ok(html.includes("data-preview=\"bubu-hug\""));assert.ok(html.includes('id="legacyChat"'));assert.ok(html.includes('id="toolGroup"'));for(const view of ['home','shout','whisper','stickers','games','care','world','about'])assert.ok(html.includes('data-view="'+view+'"'));const launches=slice('function launchHome(','function initHomeV3(');assert.ok(!/\b(send|visitSend|dailySend|missSend)\s*\(/.test(launches));console.log('PASS: V3 navigation, visible live card, local previews and no automatic send in launchers');

const originalCare=JSON.parse(html.match(/const careOriginals=(\[[^\n]+\]);/)[1]);assert.equal(originalCare.length,16);assert.equal(new Set(originalCare.map(x=>x[4])).size,16);assert.ok(originalCare.every(x=>/^[a-f0-9]{64}$/.test(x[4])));assert.ok(html.includes("if(!choice||(!choice.asset&&!choice.effect))return"));assert.ok(html.includes('id="navMore"'));assert.ok(html.includes('id="headerUpdate"'));assert.ok(html.includes("careOriginals.filter(x=>x[1]===key&&x[2]===role)"));console.log('PASS: simplified navigation and care original manifest, role filtering and action selection guards');

assert.ok(html.includes('id="visitCompose"'));assert.ok(html.includes('id="visitConfirm"'));assert.ok(html.includes('id="pendingInteraction"'));assert.ok(html.includes("if(k!==visitDraftKind)$('visitLetter').value=''"));const chooseV=slice('function chooseVisit(','document.querySelectorAll(\'[data-visit]\').forEach(b=>b.onclick=()=>chooseVisit');assert.ok(!/\b(?:send|visitSend)\s*\(/.test(chooseV));assert.ok(html.includes("visitSend(visitDraftKind);if(visitOutgoing)clearVisitDraft()"));assert.ok(html.includes("el.hidden=k!==id"));assert.ok(html.includes("more.append(details)"));console.log('PASS: interaction selection is separate from sending, grouped navigation and compact sticker controls (static)');

const careNew=slice('function careNeed(','function claimCare(');vm.runInNewContext(careNew+"assert.ok(careNeed({food:21,energy:75,joy:75,clean:75}).includes('饿'));assert.ok(careNeed({food:90,energy:20,joy:75,clean:75}).includes('困'));assert.equal(careRestGain(-1),0);assert.equal(careRestGain(15000),14);assert.equal(careRestGain(30000),28);assert.equal(careRestGain(60000),28);",{assert},{timeout:2000});assert.ok(html.includes('if(careState[a.field]>=100)'));assert.ok(html.includes('if(completed&&r.gain>0)'));assert.ok(html.includes('durationMs:duration'));console.log('PASS: care needs, bounded rest gain, full-state and completion reward guards');

assert.ok(html.includes("function nativeCareRub("));assert.ok(html.includes("action==='rub_done'||action==='tickle_done'"));assert.ok(html.includes("care:(feed|rub|wash|sleep|wake)"));assert.ok(prep.includes('MenuAction::CareFeed => "care:feed"'));assert.ok(prep.includes("event.type==='pointerup'&&elapsed>=200&&rubDistance>=14"));assert.ok(prep.includes("rubTurns>=3&&rubDistance>=36"));assert.ok(fs.readFileSync('desktop/remote-pet.html','utf8').includes("tickle:'被挠痒痒'"));console.log('PASS: quick care routes, native gesture thresholds and expanded mirror states (static)');

const vehicleLogic=slice('function vehicleChoices(','function refreshVehicleOptions(');vm.runInNewContext(vehicleLogic+"assert.equal(validVehicle('A2','一二'),'A1');assert.equal(validVehicle('A1','布布'),'A2');assert.equal(validVehicle('B3','一二'),'B3');assert.equal(validVehicle('B4','布布'),'B4');assert.equal(validVehicle('A6','一二'),'A1');assert.equal(validVehicle('B2','布布'),'A2');",{assert},{timeout:2000});assert.ok(html.includes("if(collision==='keep'){rememberVisitSeen(d.id)"));assert.ok(html.includes("send(rememberVisitReply({type:'visit:reply',id:d.id,result:'busy'}))"));assert.ok(html.includes("if(next==='hideMapPanel')hideOpen()"));assert.ok(html.includes("const available=choices.filter(x=>x.asset)"));assert.ok(html.includes("const text=['letter','gift','prank_note'].includes(kind)?"));console.log('PASS: role-safe solo travel and stability regression guards');

assert.ok(html.includes('class="pet-profile"'));assert.ok(html.includes("$('themImg').hidden=!img.hidden"));assert.ok(html.includes('data-visit-preview="bubu-hug"'));assert.ok(html.includes('data-visit-preview="yier-kiss"'));assert.ok(html.includes('scene.dataset.map=r?.map||hideMap'));assert.ok(html.includes('div.dataset.need=key'));assert.ok(html.includes('class="care-baseboard"'));console.log('PASS: consolidated profile markup, verified previews and map/care styling guards');

assert.ok(html.includes('class="app-header house-roof"'));assert.ok(html.includes('data-view="live"'));assert.ok(html.includes('data-view="help"'));assert.ok(html.includes('id="vehicleCards"'));assert.ok(html.includes('id="exitHouse"'));assert.ok(html.includes("couple_exit_app"));assert.ok(html.includes('暂未接入 AI 服务'));console.log('PASS: room navigation, visible vehicle selection and honest help diagnostics (static)');

assert.ok(html.includes('class="storybook-roof"'));assert.ok(html.includes('class="roof-pets"'));assert.equal((html.match(/class="room-illustration"/g)||[]).length,9);assert.ok(html.includes('id="storyVisitNow"'));assert.ok(html.includes("chooseVisit('hello')"));assert.ok(html.includes('id="houseHelpForm"'));assert.ok(html.includes("$('helpSearchGo').click()"));console.log('PASS: illustrated cottage and wired quick help/visit controls (static)');
