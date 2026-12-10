import fs from 'node:fs';
import path from 'node:path';

const [base, website] = process.argv.slice(2);
if (!base || !website) throw new Error('Usage: node prepare.mjs UPSTREAM_DIR WEBSITE_HTML');
const read = p => fs.readFileSync(path.join(base,p),'utf8').replace(/\r\n/g,'\n');
const write = (p,s) => fs.writeFileSync(path.join(base,p),s,'utf8');
function one(s,a,b) {
  if (s.split(a).length !== 2) throw new Error('Expected exactly one patch anchor: '+a.slice(0,100));
  return s.replace(a,()=>b);
}
function patch(p,a,b){write(p,one(read(p),a,b))}
const source = fs.readFileSync(website,'utf8').replace(/\r\n/g,'\n');
let html = one(source, 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js', './vendor/peerjs.min.js');
html = one(html, "if(!mine&&src)alertMini('发来一个表情包',src);", "if(!mine&&src){alertMini('发来一个表情包',src);void window.__TAURI__?.core.invoke('couple_notify',{text:'',image:src}).catch(console.error);}");
html = one(html, "alertMini(text,'');}", "alertMini(text,'');void window.__TAURI__?.core.invoke('couple_notify',{text:(other.name+'：'+text).slice(0,180),image:null}).catch(console.error);}");
html = one(html, "window.addEventListener('pagehide'", "void window.__TAURI__?.window.getCurrentWindow().listen('couple-activity',({payload})=>localActivity(payload)).catch(console.error);async function pollRoute(){try{const route=await window.__TAURI__.core.invoke('couple_take_route');if(route)showView(route)}catch(e){console.error(e)}}if(window.__TAURI__){void pollRoute();setInterval(pollRoute,600)}window.addEventListener('pagehide'");

html = html.replace(/<a href="https:\/\/github\.com\/[^"]+" target="_blank" rel="noopener noreferrer">([^<]+)<\/a>/g,'<span>$1</span>');
html = one(html, '这是独立网页伴侣，不是原桌宠 EXE。', '这是原版桌宠内置的情侣窗口。关闭窗口会隐藏小窝，保持配对；退出桌宠会断开。');
html = one(html, '<button id="mini">小窝小窗</button>', '<button id="mini" hidden>小窝小窗</button>');
// Preview and explicit send are implemented in the shared website.
// Local preview supports data URLs from the persistent library.
html = one(html, '<h2>表情包乐园 <small id="count"></small></h2>', '<h2>表情包乐园 <small id="count"></small></h2><small>点击图片：默认播放约6秒；勾选持续动作后只在自己的桌面显示。普通预览在已主动分享动作时可同步。点击发送才发送表情。</small>');
write('couple.html',html);
fs.copyFileSync(new URL('./arcade.html',import.meta.url),path.join(base,'arcade.html'));
fs.mkdirSync(path.join(base,'public'),{recursive:true});
fs.copyFileSync(new URL('./cottage-menu.webp',import.meta.url),path.join(base,'public/cottage-menu.webp'));
fs.copyFileSync(new URL('./remote-pet.html',import.meta.url),path.join(base,'remote-pet.html'));
fs.copyFileSync(new URL('./visit.html',import.meta.url),path.join(base,'visit.html'));
fs.mkdirSync(path.join(base,'public/vendor'),{recursive:true});
fs.copyFileSync(path.join(base,'node_modules/peerjs/dist/peerjs.min.js'),path.join(base,'public/vendor/peerjs.min.js'));
fs.copyFileSync(new URL('../world3d.mjs',import.meta.url),path.join(base,'public/world3d.mjs'));
fs.mkdirSync(path.join(base,'public/vendor/three'),{recursive:true});
fs.cpSync(path.join(base,'node_modules/three/build'),path.join(base,'public/vendor/three'),{recursive:true});
fs.copyFileSync(path.join(base,'node_modules/three/LICENSE'),path.join(base,'public/vendor/three/LICENSE.txt'));
patch('vite.config.ts',"'pet-menu.html'","'pet-menu.html', 'couple.html', 'remote-pet.html', 'arcade.html', 'visit.html'");
const oldMenu=read('pet-menu.html');
const menuBody="<div role=\"menu\" aria-label=\"一云快捷菜单\" id=\"cottageMenu\"><div id=\"houseFront\"><header class=\"quick-head\"><div><small>YIYUN & CO.</small><b>一二布布 · 快捷菜单</b></div><button class=\"close\" role=\"menuitem\" data-action=\"\" aria-label=\"关闭\">×</button></header><div class=\"mini-roles\"><button role=\"menuitem\" data-character=\"一二\">一二</button><button role=\"menuitem\" data-character=\"布布\">布布</button></div><div class=\"quick-grid\"><button class=\"world\" role=\"menuitem\" data-action=\"shout\">🏠 隔空串门 / 情侣互动</button><button role=\"menuitem\" data-action=\"couple\">♡ 首页 / 配对</button><button role=\"menuitem\" data-action=\"whisper\">✉ 悄悄话</button><button role=\"menuitem\" data-action=\"stickers\">☺ 表情屋</button><button role=\"menuitem\" data-action=\"games\">♟ 小游戏</button><button role=\"menuitem\" data-action=\"world\">⌂ 我们的家</button><button role=\"menuitem\" data-local=\"tools\">⚙ 设置与更新</button></div></div><section id=\"houseTools\" hidden aria-label=\"桌宠设置\"><header><button role=\"menuitem\" data-local=\"back\">‹</button><div><small>YIYUN & CO.</small><b>桌宠设置</b></div><button role=\"menuitem\" data-action=\"\">×</button></header><div class=\"tools-grid\"><button role=\"menuitem\" data-action=\"settings\">基础设置</button><button role=\"menuitem\" data-action=\"update\">检查更新</button><button role=\"menuitem\" data-action=\"test\">私人测试</button><button role=\"menuitem\" data-action=\"care\">桌宠养成</button><button role=\"menuitem\" id=\"pause\" data-action=\"pause\">暂停键鼠</button><button role=\"menuitem\" data-action=\"reset\">重置位置</button><button role=\"menuitem\" data-action=\"enablePassThrough\">鼠标穿透</button><button role=\"menuitem\" data-action=\"hide\">隐藏桌宠</button><button role=\"menuitem\" data-action=\"quit\">退出桌宠</button></div></section><div id=\"menuStatus\" role=\"status\"></div></div>";
write('pet-menu.html',oldMenu.replace(/  <div role="menu"[\s\S]*?  <\/div>/,menuBody));
write('src/petMenu.css',"*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0;padding:0;overflow:hidden;background:transparent;user-select:none}body{font:13px/1.45 system-ui,\"Microsoft YaHei\",sans-serif;color:#77523b}[hidden]{display:none!important}#cottageMenu{position:relative;width:100%;height:100%;isolation:isolate}.house-art{position:absolute;inset:0;background:url('/cottage-menu.webp') center/100% 100% no-repeat;mask-image:radial-gradient(ellipse 73% 72% at 52% 49%,#000 70%,transparent 100%);pointer-events:none}#houseFront{position:absolute;inset:0}button{font:inherit;color:inherit;cursor:pointer}button:focus-visible{outline:2px solid #fff0c2;outline-offset:2px}button.hit{position:absolute;background:transparent;border:1.5px solid transparent;border-radius:15px;transition:box-shadow .16s,background .16s}.hit:hover,.hit:focus-visible{background:#fff2c928;box-shadow:0 0 15px #ffecb4,inset 0 0 10px #fff7c8;border-color:#fff0c4;outline:none}.world{left:48%;top:26.8%;width:28.5%;height:10.8%}.chat{left:50.5%;top:39%;width:23.5%;height:6.8%}.actions{left:50.8%;top:46.5%;width:23.5%;height:6.8%}.games{left:51%;top:54%;width:23.5%;height:6.9%}.settings{left:51.2%;top:61.7%;width:23%;height:7%}.mini-roles{position:absolute;top:17.8%;right:4.7%;display:flex;gap:5px}.mini-roles button,.close{background:#fff8e8e8;border:1px solid #d1aa81;box-shadow:0 1px 3px #7a533b25;border-radius:14px;padding:2px 8px;font-size:11px}.mini-roles button:hover,.mini-roles button:focus-visible,.close:hover{background:#ffe5b4;border-color:#a87853}.close{position:absolute;top:5%;right:4%;height:25px;width:25px;padding:0;font-size:18px;line-height:20px}#houseTools{position:absolute;inset:16px 67px 18px;background:linear-gradient(150deg,#fff8e8,#f4e1c7);border:1px solid #be9571;border-radius:20px;padding:15px 17px;box-shadow:0 6px 14px #62452e38;overflow:auto}#houseTools header{display:flex;align-items:center;gap:10px;padding-bottom:11px;border-bottom:1px solid #dfc3a1}#houseTools header div{flex:1}#houseTools header small{display:block;color:#a07b60;letter-spacing:1.8px;font:10px Georgia,serif}#houseTools header b{font-size:18px}#houseTools header button{border:1px solid #d5b18d;border-radius:9px;background:#fffaee;width:28px;height:28px;font-size:20px;line-height:1}#houseTools .tools-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:13px 0}#houseTools .tools-grid button{border:1px solid #ddc0a0;background:#fff9ec;border-radius:9px;min-height:42px;padding:5px 4px;font-size:11px;white-space:normal}#houseTools .tools-grid button:hover,#houseTools .tools-grid button:focus-visible{background:#f4dfba;outline:1px solid #a87d57}#houseTools p{font-size:10px;color:#98775c;margin:8px 0}#menuStatus{position:absolute;bottom:2px;left:0;right:0;color:#a35c57;text-align:center;font-size:10px;pointer-events:none}@media(prefers-reduced-motion:reduce){*{transition:none!important}}");
write('src/petMenu.css',read('src/petMenu.css')+'\n'+"#houseFront{position:absolute;inset:12px 35px;background:#fffaf2;border:1px solid #dcc7b7;border-radius:20px;padding:15px;box-shadow:0 5px 15px #62452e30}.quick-head{display:flex;align-items:center;justify-content:space-between;padding:0 0 7px}.quick-head small,.quick-head b{display:block}.quick-head small{font-size:10px;letter-spacing:1.5px;color:#ad7b7c}.quick-head b{font-size:18px}.quick-head .close{position:static;width:28px;height:28px}.mini-roles{position:static;margin:5px 0 10px}.quick-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.quick-grid button{position:static;width:auto;height:auto;border:1px solid #eadbd0;border-radius:11px;background:#f6ede5;text-align:left;padding:10px;font-weight:650}.quick-grid button:first-child{grid-column:1/-1;background:#ead3d4;color:#824953}.quick-grid button:hover{background:#e9d3cb}#houseTools{inset:12px 35px;background:#fffaf2}");
write('src/petMenu.ts',"import './petMenu.css';\nimport { tauri } from './desktopApi';\nconst front=document.querySelector<HTMLElement>('#houseFront')!;\nconst tools=document.querySelector<HTMLElement>('#houseTools')!;\nconst pause=document.querySelector<HTMLButtonElement>('#pause')!;\nconst status=document.querySelector<HTMLElement>('#menuStatus')!;\nconst items=()=>[...document.querySelectorAll<HTMLButtonElement>('[role=\"menuitem\"]')].filter(b=>b.offsetParent!==null);\nfunction dismiss(action?: string){void tauri?.core.invoke('close_pet_menu',{action:action||null}).catch(console.error);}\nfunction showTools(on:boolean,focus=true){front.hidden=on;tools.hidden=!on;if(focus)items()[0]?.focus({preventScroll:true});}\nasync function refresh(){if(!tauri)return;const paused=await tauri.core.invoke<boolean>('pet_menu_paused');pause.textContent=paused?'恢复键鼠':'暂停键鼠';pause.dataset.action=paused?'resume':'pause';}\nfunction opened(){showTools(false,false);status.textContent='';document.querySelector<HTMLButtonElement>('.world')?.focus({preventScroll:true});void refresh().catch(console.error);}\nfor(const item of document.querySelectorAll<HTMLButtonElement>('[role=\"menuitem\"]')){item.addEventListener('click',async()=>{if(item.dataset.local){showTools(item.dataset.local==='tools');return;}if(item.dataset.character){try{await tauri?.core.invoke('set_pet_preference',{change:{kind:'character',value:item.dataset.character}});dismiss();}catch(e){console.error(e);status.textContent='切换失败，请使用基础设置';}return;}dismiss(item.dataset.action);});}\ndocument.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();if(!tools.hidden)showTools(false);else dismiss();return;}const list=items();if(!list.length)return;const current=list.indexOf(document.activeElement as HTMLButtonElement);let next:number;switch(event.key){case 'Home':next=0;break;case 'End':next=list.length-1;break;case 'Tab':case 'ArrowDown':case 'ArrowRight':next=(current+(event.shiftKey?-1:1)+list.length)%list.length;break;case 'ArrowUp':case 'ArrowLeft':next=(current-1+list.length)%list.length;break;default:return;}event.preventDefault();list[next]?.focus();});\ndocument.addEventListener('contextmenu',event=>event.preventDefault());window.addEventListener('focus',opened);if(document.hasFocus())opened();");
patch('settings.html','<h1>桌宠设置</h1>','<h1>我的桌宠</h1><small>增强版开发与维护：一云</small><p>保留键鼠陪伴和摸头，情侣功能请从「情侣小窝」进入。</p>');
patch('settings.html','<label class="switch-row">按键投影<input type="checkbox" name="keyProjection"></label>','<label class="switch-row" hidden>按键投影<input type="checkbox" name="keyProjection"></label>');


const config = JSON.parse(read('src-tauri/tauri.conf.json'));
config.productName='YIERBUBU Couple';
config.identifier='local.yierbubu.couple';
config.version='2.2.0';
config.app.windows.find(w=>w.label==='main').title='一二布布情侣桌宠';
Object.assign(config.app.windows.find(w=>w.label==='pet-menu'),{width:550,height:385});
Object.assign(config.app.windows.find(w=>w.label==='settings'),{title:'我的桌宠 · 基础设置',height:400});
config.app.security.capabilities[0].windows.push('couple','remote-pet','arcade','visit');
config.app.windows.push({label:'arcade',url:'arcade.html',title:'一云 · 桌面游乐场',create:false,visible:false,width:420,height:600,minWidth:340,minHeight:440,center:true,resizable:true,alwaysOnTop:true});
config.app.windows.push({label:'remote-pet',url:'remote-pet.html',title:'一云 · 另一半的桌宠',create:false,visible:false,focus:false,width:224,height:218,x:80,y:140,transparent:true,decorations:false,shadow:false,alwaysOnTop:true,resizable:false,skipTaskbar:true});
config.app.windows.push({label:'visit',url:'visit.html',title:'一云 · 串门小信使',create:false,visible:false,focus:false,width:288,height:345,x:140,y:180,transparent:true,decorations:false,shadow:false,alwaysOnTop:true,resizable:false,skipTaskbar:true});
config.app.windows.push({label:'couple',url:'couple.html',title:'一云 · 一二布布情侣小窝',create:false,visible:false,width:1020,height:810,minWidth:420,minHeight:540,center:true,resizable:true});
const updaterKey=process.env.YIYUN_UPDATER_PUBLIC_KEY?.trim();
if(!updaterKey||!/^[A-Za-z0-9+/=\r\n]+$/.test(updaterKey))throw Error('Configure YIYUN_UPDATER_PUBLIC_KEY first.');
config.bundle.createUpdaterArtifacts=true;
config.plugins={...config.plugins,updater:{pubkey:updaterKey,endpoints:['https://github.com/chongwenyin006-ux/YIERBUBU-Couple/releases/latest/download/latest.json'],requireSignedVersion:true,windows:{installMode:'passive'}}};
config.bundle.publisher='一云';
config.bundle.shortDescription='一云 · 一二布布情侣桌宠（非官方增强版）';
// The web companion uses local PeerJS code; no remotely loaded executable JS.
write('src-tauri/tauri.conf.json',JSON.stringify(config,null,2)+'\n');

patch('src-tauri/src/desktop.rs','    Reset,\n    Quit,\n}', '    Reset,\n    Couple,\n    Shout,\n    Whisper,\n    Stickers,\n    Games,\n    Care,\n    World,\n    Test,\n    Update,\n    Quit,\n}');
patch('src-tauri/src/desktop.rs','            MenuAction::Quit => unreachable!(),', '            MenuAction::Couple | MenuAction::Shout | MenuAction::Whisper | MenuAction::Stickers | MenuAction::Games | MenuAction::Care | MenuAction::World | MenuAction::Test | MenuAction::Update => {\n                let route = match action { MenuAction::Shout => "shout", MenuAction::Whisper => "whisper", MenuAction::Stickers => "stickers", MenuAction::Games => "games", MenuAction::Care => "care", MenuAction::World => "world", MenuAction::Test => "test", MenuAction::Update => "about", _ => "home" };\n                if route != "games" && route != "world" { *COUPLE_ROUTE.lock().unwrap() = Some(route); }\n                let app = app.clone();\n                async_runtime::spawn_blocking(move || {\n                    if route == "world" { if let Err(error) = open_town() { eprintln!("打开网页小家失败: {error}"); } return; }\n                    if let Err(error) = if route == "games" { show_arcade(&app) } else { show_couple(&app) } { eprintln!("打开情侣小窝失败: {error}"); }\n                });\n            }\n            MenuAction::Quit => unreachable!(),');
patch('src-tauri/Cargo.toml','tauri-plugin-autostart = "2"','tauri-plugin-autostart = "2"\ntauri-plugin-updater = "=2.14.1"');
patch('src-tauri/src/main.rs','let builder = tauri::Builder::default()','let builder = tauri::Builder::default()\n        .plugin(tauri_plugin_updater::Builder::new().build())');
const rust = [
'use tauri_plugin_updater::UpdaterExt;',
'static INSTALLING_UPDATE: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);',
'#[tauri::command]',
'pub async fn couple_signed_check(window: WebviewWindow) -> Result<Option<String>, String> {',
'    if window.label() != "couple" { return Err("invalid source".into()); }',
'    let updater = window.app_handle().updater().map_err(|e|e.to_string())?;',
'    let update = updater.check().await.map_err(|e|e.to_string())?;',
'    Ok(update.map(|u|u.version.clone()))',
'}',
'#[tauri::command]',
'pub async fn couple_signed_install(window: WebviewWindow, version: String) -> Result<(), String> {',
'    if window.label() != "couple" { return Err("invalid source".into()); }',
'    use std::sync::atomic::Ordering;',
'    if INSTALLING_UPDATE.swap(true, Ordering::SeqCst) { return Err("update already in progress".into()); }',
'    let result = async {',
'        let app = window.app_handle().clone();',
'        let update = app.updater().map_err(|e|e.to_string())?.check().await.map_err(|e|e.to_string())?.ok_or("no update available")?;',
'        if update.version != version { return Err("release changed; check again".to_string()); }',
'        let mut received = 0usize;',
'        let bytes = update.download(|chunk,total| {',
'            received = received.saturating_add(chunk);',
'            let _ = app.emit_to("couple","couple-update-progress",serde_json::json!({"received":received,"total":total}));',
'        }, || {}).await.map_err(|e|e.to_string())?;',
'        update.verify(&bytes).map_err(|e|e.to_string())?;',
'        flush_settings(&app);',
'        update.install(bytes).map_err(|e|e.to_string())?;',
'        Ok(())',
'    }.await;',
'    INSTALLING_UPDATE.store(false, Ordering::SeqCst);',
'    result',
'}',
'#[tauri::command]',
'pub fn couple_open_update(window: WebviewWindow, version: String) -> Result<(), String> {',
'    if window.label() != "couple" { return Err("invalid source".into()); }',
'    let parts: Vec<&str> = version.split(".").collect();',
'    if parts.len() != 3 || parts.iter().any(|p| p.is_empty() || p.len() > 5 || !p.bytes().all(|b| b.is_ascii_digit())) { return Err("invalid version".into()); }',
'    let url = format!("https://github.com/chongwenyin006-ux/YIERBUBU-Couple/releases/download/desktop-v{}/YIERBUBU-Couple-Setup.exe", version);',
'    #[cfg(windows)]',
'    let program = "explorer.exe";',
'    #[cfg(target_os = "macos")]',
'    let program = "open";',
'    #[cfg(not(any(windows,target_os = "macos")))]',
'    let program = "xdg-open";',
'    std::process::Command::new(program).arg(url).spawn().map(|_| ()).map_err(|e| e.to_string())',
'}',
'static COUPLE_ROUTE: Mutex<Option<&static str>> = Mutex::new(None);'.replace('&static','&' + "'static"),
'#[tauri::command]',
'pub fn couple_take_route(window: WebviewWindow) -> Option<String> {',
'    if window.label() != "couple" { return None; }',
'    COUPLE_ROUTE.lock().unwrap().take().map(str::to_string)',
'}',
'fn show_couple(app: &AppHandle) -> tauri::Result<()> {',
'    if let Some(window) = app.get_webview_window("couple") {',
'        window.unminimize()?; window.show()?; return window.set_focus();',
'    }',
'    let config = app.config().app.windows.iter().find(|w| w.label == "couple").expect("couple window config");',
'    let window = WebviewWindowBuilder::from_config(app, config)?.build()?;',
'    window.show()?; window.set_focus()',
'}',
'',
'#[tauri::command]',
'pub fn couple_notify(window: WebviewWindow, text: String, image: Option<String>) -> Result<(), String> {',
'    if window.label() != "couple" { return Err("仅情侣小窝可以发送互动".into()); }',
'    let text: String = text.chars().take(180).collect();',
'    let image = image.filter(|s| s.len() <= 4_200_000 && (s.starts_with("https://raw.githubusercontent.com/Away6v/oneno-pet/90a7bb6fdf27e3c001579ac2431cb510b38ad877/public/assets/") || ["data:image/gif;base64,", "data:image/png;base64,", "data:image/jpeg;base64,", "data:image/webp;base64,"].iter().any(|p| s.starts_with(*p))));',
'    window.app_handle().emit_to("main", "couple-message", serde_json::json!({"text":text,"image":image})).map_err(|e| e.to_string())',
'}',
'#[tauri::command]',
'pub fn couple_activity(window: WebviewWindow, action: String) -> Result<(), String> {',
'    if window.label() != "main" { return Err("invalid source".into()); }',
'    if !["idle","typing","mouse","rub","sticker"].contains(&action.as_str()) { return Err("invalid action".into()); }',
'    window.app_handle().emit_to("couple", "couple-activity", action).map_err(|e| e.to_string())',
'}'
].join('\n');
const remoteRust = [
'static REMOTE_PET: Mutex<Option<serde_json::Value>> = Mutex::new(None);',
'#[tauri::command]',
'pub async fn couple_remote_update(window: WebviewWindow, enabled: bool, role: String, name: String, action: String, simulated: bool, image: Option<String>) -> Result<(), String> {',
'    if window.label() != "couple" { return Err("invalid source".into()); }',
'    if !["一二","布布"].contains(&role.as_str()) || !["idle","typing","mouse","rub","sticker","hidden"].contains(&action.as_str()) { return Err("invalid state".into()); }',
'    let image = image.filter(|s| s.len() <= 360_000 && (s.starts_with("https://raw.githubusercontent.com/Away6v/oneno-pet/90a7bb6fdf27e3c001579ac2431cb510b38ad877/public/assets/") || ["data:image/gif;base64,", "data:image/png;base64,", "data:image/jpeg;base64,", "data:image/webp;base64,"].iter().any(|p| s.starts_with(*p))));',
'    let app = window.app_handle().clone();',
'    async_runtime::spawn_blocking(move || -> Result<(), String> {',
'        if !enabled {',
'            *REMOTE_PET.lock().unwrap() = None;',
'            if let Some(pet) = app.get_webview_window("remote-pet") { pet.hide().map_err(|e| e.to_string())?; }',
'            return Ok(());',
'        }',
'        *REMOTE_PET.lock().unwrap() = Some(serde_json::json!({"role":role,"name":name.chars().take(24).collect::<String>(),"action":action,"simulated":simulated,"image":image}));',
'        if let Some(pet) = app.get_webview_window("remote-pet") { if !pet.is_visible().unwrap_or(false) { pet.show().map_err(|e| e.to_string())?; } return Ok(()); }',
'        let config = app.config().app.windows.iter().find(|w| w.label == "remote-pet").ok_or("missing window config")?;',
'        let pet = WebviewWindowBuilder::from_config(&app,config).map_err(|e|e.to_string())?.build().map_err(|e|e.to_string())?;',
'        pet.show().map_err(|e| e.to_string())',
'    }).await.map_err(|e|e.to_string())?',
'}',
'#[tauri::command]',
'pub fn couple_remote_snapshot(window: WebviewWindow) -> Option<serde_json::Value> {',
'    if window.label() != "remote-pet" { return None; }',
'    REMOTE_PET.lock().unwrap().clone()',
'}',
'#[tauri::command]',
'pub fn couple_remote_hide(window: WebviewWindow) -> Result<(), String> {',
'    if window.label() != "remote-pet" { return Err("invalid source".into()); }',
'    *REMOTE_PET.lock().unwrap() = None;',
'    let _ = window.app_handle().emit_to("couple","couple-remote-hidden",());',
'    window.hide().map_err(|e|e.to_string())',
'}'
].join('\n');
write('src-tauri/src/desktop.rs',read('src-tauri/src/desktop.rs')+'\n'+rust+'\n'+remoteRust+'\n'+"\nfn show_arcade(app: &AppHandle) -> tauri::Result<()> {\n    if let Some(window) = app.get_webview_window(\"arcade\") {\n        window.unminimize()?; window.show()?; return window.set_focus();\n    }\n    let config = app.config().app.windows.iter().find(|w| w.label == \"arcade\").expect(\"arcade window config\");\n    let window = WebviewWindowBuilder::from_config(app, config)?.build()?;\n    window.show()?; window.set_focus()\n}\n#[tauri::command]\npub async fn arcade_open(window: WebviewWindow) -> Result<(), String> {\n    if window.label() != \"couple\" { return Err(\"invalid source\".into()); }\n    let app = window.app_handle().clone();\n    async_runtime::spawn_blocking(move || show_arcade(&app).map_err(|e| e.to_string())).await.map_err(|e| e.to_string())?\n}\n#[tauri::command]\npub async fn arcade_online(window: WebviewWindow) -> Result<(), String> {\n    if window.label() != \"arcade\" { return Err(\"invalid source\".into()); }\n    let app = window.app_handle().clone();\n    async_runtime::spawn_blocking(move || {\n        *COUPLE_ROUTE.lock().unwrap() = Some(\"games\");\n        show_couple(&app).map_err(|e| e.to_string())?;\n        if let Some(w) = app.get_webview_window(\"arcade\") { w.hide().map_err(|e| e.to_string())?; }\n        Ok(())\n    }).await.map_err(|e| e.to_string())?\n}\n#[tauri::command]\npub fn arcade_pin(window: WebviewWindow, enabled: bool) -> Result<(), String> {\n    if window.label() != \"arcade\" { return Err(\"invalid source\".into()); }\n    window.set_always_on_top(enabled).map_err(|e| e.to_string())\n}\n"+"\nfn open_town() -> std::io::Result<()> {\n    let url = \"https://chongwenyin006-ux.github.io/YIERBUBU-Couple/town.html\";\n    #[cfg(windows)]\n    let program = \"explorer.exe\";\n    #[cfg(target_os = \"macos\")]\n    let program = \"open\";\n    #[cfg(not(any(windows,target_os = \"macos\")))]\n    let program = \"xdg-open\";\n    std::process::Command::new(program).arg(url).spawn().map(|_| ())\n}\n#[tauri::command]\npub fn couple_open_town(window: WebviewWindow) -> Result<(), String> {\n    if window.label() != \"couple\" { return Err(\"invalid source\".into()); }\n    open_town().map_err(|e| e.to_string())\n}\n"+"\n#[tauri::command]\npub fn couple_hold_sticker(window: WebviewWindow, image: Option<String>) -> Result<(), String> {\n    if ![\"couple\",\"pet-menu\"].contains(&window.label()) { return Err(\"invalid source\".into()); }\n    if window.label() == \"pet-menu\" && image.is_some() { return Err(\"invalid source\".into()); }\n    if let Some(ref src) = image {\n        if src.len() > 4_200_000 || !(src.starts_with(\"https://raw.githubusercontent.com/Away6v/oneno-pet/90a7bb6fdf27e3c001579ac2431cb510b38ad877/public/assets/\") || [\"data:image/gif;base64,\",\"data:image/png;base64,\",\"data:image/jpeg;base64,\",\"data:image/webp;base64,\"].iter().any(|p| src.starts_with(*p))) { return Err(\"unsupported image\".into()); }\n    }\n    window.app_handle().emit_to(\"main\",\"couple-hold-sticker\",image).map_err(|e| e.to_string())\n}\n"+"\nstatic VISIT_ACTIVE: Mutex<Option<serde_json::Value>> = Mutex::new(None);\nstatic VISIT_REPLY: Mutex<Option<serde_json::Value>> = Mutex::new(None);\n#[tauri::command]\npub async fn visit_show(window: WebviewWindow, id: String, kind: String, text: String, guest: String, mine: String, name: String, simulated: bool) -> Result<(), String> {\n    if window.label() != \"couple\" { return Err(\"invalid source\".into()); }\n    if id.len()!=32 || !id.bytes().all(|b| b.is_ascii_hexdigit()) || ![\"hello\",\"hug\",\"kiss\",\"letter\",\"feed_tea\",\"feed_berry\",\"feed_cake\",\"prank_poke\",\"gift\",\"hide\"].contains(&kind.as_str()) || ![\"一二\",\"布布\"].contains(&guest.as_str()) || ![\"一二\",\"布布\"].contains(&mine.as_str()) || text.chars().count()>120 { return Err(\"invalid visit\".into()); }\n    let app = window.app_handle().clone();\n    async_runtime::spawn_blocking(move || -> Result<(), String> {\n        *VISIT_REPLY.lock().map_err(|e|e.to_string())?=None;\n        *VISIT_ACTIVE.lock().map_err(|e|e.to_string())?=Some(serde_json::json!({\"id\":id,\"kind\":kind,\"text\":text,\"guest\":guest,\"mine\":mine,\"name\":name.chars().take(24).collect::<String>(),\"simulated\":simulated}));\n        let home=app.get_webview_window(\"main\").ok_or(\"missing home pet\")?;\n        if !home.is_visible().unwrap_or(false) { *VISIT_ACTIVE.lock().map_err(|e|e.to_string())?=None; return Err(\"home pet hidden\".into()); }\n        let w=if let Some(w)=app.get_webview_window(\"visit\"){w}else{\n            let cfg=app.config().app.windows.iter().find(|w|w.label==\"visit\").ok_or(\"missing visit config\")?;\n            WebviewWindowBuilder::from_config(&app,cfg).map_err(|e|e.to_string())?.build().map_err(|e|e.to_string())?\n        };\n        place_visitor(&w,0)?;\n        let side=if w.outer_position().map_err(|e|e.to_string())?.x < home.outer_position().map_err(|e|e.to_string())?.x {\"left\"}else{\"right\"};\n        if let Some(ref mut value)=*VISIT_ACTIVE.lock().map_err(|e|e.to_string())? { value[\"side\"]=serde_json::json!(side); }\n        w.show().map_err(|e|e.to_string())\n    }).await.map_err(|e|e.to_string())?\n}\n#[tauri::command]\npub fn visit_snapshot(window: WebviewWindow) -> Option<serde_json::Value> {\n    if window.label()!=\"visit\" { return None; }\n    VISIT_ACTIVE.lock().ok()?.clone()\n}\n#[tauri::command]\npub fn visit_reply(window: WebviewWindow, id:String, result:String, reply_text:Option<String>) -> Result<(),String> {\n    if window.label()!=\"visit\" || ![\"accepted\",\"declined\"].contains(&result.as_str()) { return Err(\"invalid reply\".into()); }\n    let mut active=VISIT_ACTIVE.lock().map_err(|e|e.to_string())?;\n    if active.as_ref().and_then(|v|v.get(\"id\")).and_then(|v|v.as_str())!=Some(id.as_str()) { return Err(\"expired visit\".into()); }\n    let met=active.as_ref().and_then(|v|v.get(\"met\")).and_then(|v|v.as_bool()).unwrap_or(false);\n    *active=None;\n    *VISIT_REPLY.lock().map_err(|e|e.to_string())?=Some(serde_json::json!({\"id\":id,\"result\":result,\"met\":met,\"text\":reply_text.unwrap_or_default().chars().take(60).collect::<String>()}));\n    window.hide().map_err(|e|e.to_string())\n}\n#[tauri::command]\npub fn visit_take_reply(window:WebviewWindow)->Option<serde_json::Value>{\n    if window.label()!=\"couple\" {return None;}\n    if let Some(reply)=VISIT_REPLY.lock().ok()?.take(){return Some(reply);}\n    let mut active=VISIT_ACTIVE.lock().ok()?;\n    let value=active.as_mut()?;\n    if value.get(\"met\").and_then(|v|v.as_bool())==Some(true) && value.get(\"stage_reported\").and_then(|v|v.as_bool())!=Some(true){\n        value[\"stage_reported\"]=serde_json::json!(true);\n        return Some(serde_json::json!({\"id\":value.get(\"id\")?,\"stage\":2}));\n    }\n    None\n}\n#[tauri::command]\npub fn visit_clear(window:WebviewWindow)->Result<(),String>{\n    if window.label()!=\"couple\" {return Err(\"invalid source\".into());}\n    *VISIT_ACTIVE.lock().map_err(|e|e.to_string())?=None;\n    *VISIT_REPLY.lock().map_err(|e|e.to_string())?=None;\n    if let Some(w)=window.app_handle().get_webview_window(\"visit\"){w.hide().map_err(|e|e.to_string())?;}\n    Ok(())\n}\n"+"\nfn place_visitor(w:&WebviewWindow,progress:u8)->Result<(),String>{\n    let home=w.app_handle().get_webview_window(\"main\").ok_or(\"missing home pet\")?;\n    let pos=home.outer_position().map_err(|e|e.to_string())?;\n    let hs=home.outer_size().map_err(|e|e.to_string())?;\n    let vs=w.outer_size().map_err(|e|e.to_string())?;\n    let monitor=home.current_monitor().map_err(|e|e.to_string())?.ok_or(\"no monitor\")?;\n    let area=monitor.work_area();\n    let left=area.position.x as i64; let top=area.position.y as i64;\n    let right=left+area.size.width as i64; let bottom=top+area.size.height as i64;\n    let vw=vs.width as i64;let vh=vs.height as i64;\n    let hx=pos.x as i64; let hy=pos.y as i64;\n    let hr=hx+hs.width as i64;\n    let max_x=(right-vw).max(left);\n    let from_right=right-hr>=hx-left;\n    let target=if from_right {hr+8}else{hx-vw-8};\n    let target=target.clamp(left,max_x);\n    let start=if from_right {max_x}else{left};\n    let x=start+(target-start)*(progress.min(100) as i64)/100;\n    let y=(hy+hs.height as i64-vh).clamp(top,(bottom-vh).max(top));\n    w.set_position(PhysicalPosition::new(x as i32,y as i32)).map_err(|e|e.to_string())\n}\n#[tauri::command]\npub fn visit_move(window:WebviewWindow,id:String,progress:u8)->Result<(),String>{\n    if window.label()!=\"visit\" || progress>100{return Err(\"invalid visit movement\".into());}\n    if VISIT_ACTIVE.lock().map_err(|e|e.to_string())?.as_ref().and_then(|v|v.get(\"id\")).and_then(|v|v.as_str())!=Some(id.as_str()){return Err(\"expired visit\".into());}\n    place_visitor(&window,progress)\n}\n#[tauri::command]\npub fn visit_trip(window:WebviewWindow,phase:String,text:String)->Result<(),String>{\n    if window.label()!=\"couple\" || ![\"away\",\"home\"].contains(&phase.as_str()){return Err(\"invalid trip\".into());}\n    window.app_handle().emit_to(\"main\",\"visit-trip\",serde_json::json!({\"phase\":phase,\"text\":text.chars().take(40).collect::<String>()})).map_err(|e|e.to_string())\n}\n"+"\n#[tauri::command]\npub fn visit_meet(window:WebviewWindow,id:String)->Result<(),String>{\n    if window.label()!=\"visit\" {return Err(\"invalid source\".into());}\n    let mut active=VISIT_ACTIVE.lock().map_err(|e|e.to_string())?;\n    let v=active.as_mut().ok_or(\"expired visit\")?;\n    if v.get(\"id\").and_then(|x|x.as_str())!=Some(id.as_str()) {return Err(\"expired visit\".into());}\n    if v.get(\"met\").and_then(|x|x.as_bool())==Some(true) {return Ok(());}\n    let r=if v.get(\"mine\").and_then(|x|x.as_str())==Some(\"布布\"){\"bubu\"}else{\"yier\"};\n    let kind=v.get(\"kind\").and_then(|x|x.as_str()).unwrap_or(\"\");\n    let file=match kind {\n        \"hug\"=>\"hug.webp\",\n        \"kiss\"=>if r==\"bubu\"{\"peck.gif\"}else{\"kiss.gif\"},\n        \"feed_tea\"=>if r==\"bubu\"{\"bottle.gif\"}else{\"milktea.gif\"},\n        \"feed_berry\"|\"feed_cake\"=>\"feed.gif\",\n        \"prank_poke\"=>\"pout.gif\",\n        \"gift\"=>\"giverose.gif\",\n        _=>\"hi.png\",\n    };\n    let url=format!(\"https://raw.githubusercontent.com/Away6v/oneno-pet/90a7bb6fdf27e3c001579ac2431cb510b38ad877/public/assets/{r}/{r}-{file}\");\n    window.app_handle().emit_to(\"main\",\"couple-message\",serde_json::json!({\"text\":\"\",\"image\":url})).map_err(|e|e.to_string())?;\n    let side=v.get(\"side\").and_then(|x|x.as_str()).unwrap_or(\"right\");\n    let _=window.app_handle().emit_to(\"main\",\"visit-meeting\",serde_json::json!({\"kind\":kind,\"side\":side}));\n    v[\"met\"]=serde_json::json!(true);\n    Ok(())\n}\n");
patch('src-tauri/src/main.rs','            desktop::get_pet_settings,','            desktop::get_pet_settings,\n            desktop::couple_notify,\n            desktop::couple_activity,\n            desktop::couple_take_route,\n            desktop::couple_remote_update,\n            desktop::couple_remote_snapshot,\n            desktop::couple_remote_hide,\n            desktop::couple_open_update,\n            desktop::couple_signed_check,\n            desktop::couple_signed_install,\n            desktop::arcade_open,\n            desktop::arcade_online,\n            desktop::arcade_pin,\n            desktop::couple_open_town,\n            desktop::couple_hold_sticker,\n            desktop::visit_show,\n            desktop::visit_snapshot,\n            desktop::visit_reply,\n            desktop::visit_take_reply,\n            desktop::visit_clear,\n            desktop::visit_move,\n            desktop::visit_trip,\n            desktop::visit_meet,');
patch('src-tauri/src/main.rs','            if window.label() == "pet-menu" {','            if window.label() == "couple" {\n                if let tauri::WindowEvent::CloseRequested { api, .. } = event {\n                    api.prevent_close(); let _ = window.hide();\n                }\n            }\n            if window.label() == "pet-menu" {');
patch('src/main.ts','  function hold(source: string, key: KeyPlacement, fromKeyboard = false): void {','  let lastShareTime = 0, lastSharedAction = "";\n  function sharePetAction(action:string) {\n    const now = performance.now(); if (action === lastSharedAction && now - lastShareTime < 900) return;\n    lastShareTime = now; lastSharedAction = action;\n    void tauri?.core.invoke("couple_activity",{action}).catch(console.error);\n  }\n  function hold(source: string, key: KeyPlacement, fromKeyboard = false): void {\n    if (fromKeyboard) sharePetAction("typing");');
patch('src/main.ts','  function moveMouse(deltaX: number, deltaY: number): void {','  function moveMouse(deltaX: number, deltaY: number): void {\n    sharePetAction("mouse");');
patch('src/main.ts','    if (headRubGesture?.pointerId === event.pointerId) {','    if (headRubGesture?.pointerId === event.pointerId) {\n      sharePetAction("rub");');
const listener = [
"    const coupleBubble = document.createElement('div');",
"    coupleBubble.className = 'couple-bubble';",
"    coupleBubble.hidden = true;",
"    coupleBubble.setAttribute('role','status');",
"    const stage = document.querySelector<HTMLElement>('.scene-stage')!;",
"    stage.append(coupleBubble);",
"    const stickerLayer = document.createElement('img');",
"    stickerLayer.className = 'couple-sticker-body'; stickerLayer.hidden = true; stickerLayer.alt = '桌宠表情动作';",
"    stage.append(stickerLayer);",
"    let coupleTimer: number | undefined, stickerTimer: number | undefined, stickerSequence = 0;",
"    let heldSticker = false;",
"    const restorePet = () => {",
"      stickerSequence++; heldSticker = false; window.clearTimeout(stickerTimer);",
"      stickerLayer.hidden = true; stickerLayer.onload = null; stickerLayer.onerror = null; stickerLayer.removeAttribute('src');",
"      stage.classList.remove('couple-sticker-active');",
"    };",

"    function playSticker(src:string, hold=false) {",
"      restorePet(); heldSticker = hold; const seq = stickerSequence;",
"      stickerLayer.onload = () => {",
"        if(seq !== stickerSequence) return;",
"        stickerLayer.hidden = false; stage.classList.add('couple-sticker-active');",
"        window.clearTimeout(stickerTimer); if(!hold) stickerTimer = window.setTimeout(restorePet,6000);",
"      };",
"      stickerLayer.onerror = () => { if(seq === stickerSequence) restorePet(); };",
"      stickerTimer = window.setTimeout(restorePet,12000); stickerLayer.src = src;",
"    }",
"    void petWindow.listen<{text:string;image?:string|null}>('couple-message', ({ payload }) => {",
"      if (!payload || typeof payload.text !== 'string') return;",
"      const src = payload.image;",
"      const thinking=payload.text.startsWith('♡ 想 TA · ');",
"      if (!thinking && typeof src === 'string' && src.length <= 4200000 && (src.startsWith('https://raw.githubusercontent.com/Away6v/oneno-pet/90a7bb6fdf27e3c001579ac2431cb510b38ad877/public/assets/') || /^data:image\\/(gif|png|jpeg|webp);base64,/.test(src))) {",
"        if(!heldSticker) playSticker(src);",
"      }",
"      if (payload.text) {",
"        coupleBubble.classList.remove('miss-heart'); if(payload.text.startsWith('♡ 想你 · ')){void coupleBubble.offsetWidth;coupleBubble.classList.add('miss-heart');}",
"        coupleBubble.replaceChildren(document.createTextNode(payload.text.slice(0,180)));",
"        if(thinking && typeof src==='string' && src.startsWith('https://raw.githubusercontent.com/Away6v/oneno-pet/90a7bb6fdf27e3c001579ac2431cb510b38ad877/public/assets/')){const thumb=document.createElement('img');thumb.src=src;thumb.alt='另一半的桌宠';coupleBubble.append(thumb);}",
"        coupleBubble.hidden = false;",
"        window.clearTimeout(coupleTimer);",
"        coupleTimer = window.setTimeout(() => { coupleBubble.hidden = true; coupleBubble.replaceChildren(); }, 8500);",
"      }",
"    }).catch(console.error);",
"    void petWindow.listen<string|null>('couple-hold-sticker', ({payload}) => { if(typeof payload === 'string') playSticker(payload,true); else restorePet(); }).catch(console.error);",
"    let meetingTimer:number|undefined;\n    void petWindow.listen<{kind:string;side:string}>('visit-meeting',({payload})=>{if(!payload)return;window.clearTimeout(meetingTimer);stage.style.setProperty('--meet-direction',payload.side==='left'?'-10px':'10px');stage.classList.remove('visit-meeting');void stage.offsetWidth;stage.classList.add('visit-meeting');meetingTimer=window.setTimeout(()=>stage.classList.remove('visit-meeting'),2200);}).catch(console.error);\n    let tripTimer: number | undefined;\n    const endTrip=()=>{window.clearTimeout(tripTimer);stage.classList.remove('visit-away');stage.classList.add('visit-return');window.setTimeout(()=>stage.classList.remove('visit-return'),850);};\n    void petWindow.listen<{phase:string;text:string}>('visit-trip',({payload})=>{\n      if(!payload||!['away','home'].includes(payload.phase))return;\n      window.clearTimeout(tripTimer);\n      if(payload.phase==='away'){stage.classList.remove('visit-return');stage.classList.add('visit-away');tripTimer=window.setTimeout(endTrip,68000);}\n      else endTrip();\n      if(payload.text){coupleBubble.textContent=payload.text.slice(0,40);coupleBubble.hidden=false;window.clearTimeout(coupleTimer);coupleTimer=window.setTimeout(()=>{coupleBubble.hidden=true;coupleBubble.replaceChildren()},payload.phase==='away'?66000:5000);}\n    }).catch(console.error);\n    void petWindow.listen('pet-exit', restorePet);"
].join('\n');
patch('src/main.ts',"    void petWindow.listen('pet-exit', () => {",listener+"\n    void petWindow.listen('pet-exit', () => {");
write('src/style.css',read('src/style.css')+'\n.couple-bubble{position:absolute;z-index:50;top:2%;left:7%;right:7%;padding:7px 10px;border:1px solid #d7a6ab;border-radius:13px;background:#fff8f2ee;color:#78434b;box-shadow:0 2px 10px #65443a33;font-size:clamp(10px,4cqw,14px);line-height:1.25;text-align:center;overflow-wrap:anywhere;max-height:42%;overflow:hidden;pointer-events:none}.couple-bubble img{display:block;max-height:65px;max-width:75%;object-fit:contain;margin:3px auto 0}.couple-bubble[hidden]{display:none!important}.couple-sticker-body{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:45;pointer-events:none}.couple-sticker-body[hidden]{display:none!important}.couple-sticker-active #bear-scene,.couple-sticker-active #key-projections{opacity:0}\n.visit-away #bear-scene,.visit-away #key-projections,.visit-away .couple-sticker-body{animation:visitDeparture .85s ease-in both}.visit-return #bear-scene,.visit-return #key-projections,.visit-return .couple-sticker-body{animation:visitReturn .85s ease-out both}@keyframes visitDeparture{to{transform:translateX(110%);opacity:0}}@keyframes visitReturn{from{transform:translateX(110%);opacity:0}}@media(prefers-reduced-motion:reduce){.visit-away #bear-scene,.visit-away #key-projections,.visit-away .couple-sticker-body{animation:none;opacity:.25}.visit-return #bear-scene{animation:none}}\n');
write('src/style.css',read('src/style.css')+'\n.couple-bubble.miss-heart{background:#fff1f3ee;border-color:#e6a3b1;animation:missHeart .6s ease-out both}@keyframes missHeart{from{opacity:0;transform:translateY(8px) scale(.85)}to{opacity:1;transform:translateY(0) scale(1)}}@media(prefers-reduced-motion:reduce){.couple-bubble.miss-heart{animation:none}}\n');
write('src/style.css',read('src/style.css')+'\n'+".visit-meeting #bear-scene,.visit-meeting .couple-sticker-body{animation:residentMeet 1.6s ease-in-out both}@keyframes residentMeet{35%,65%{transform:translateX(var(--meet-direction,10px)) scale(1.04)}}@media(prefers-reduced-motion:reduce){.visit-meeting #bear-scene,.visit-meeting .couple-sticker-body{animation:none}}"+'\n');
console.log('Prepared pinned upstream desktop source with native couple window and received-message overlay.');
