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
fs.copyFileSync(new URL('./remote-pet.html',import.meta.url),path.join(base,'remote-pet.html'));
fs.mkdirSync(path.join(base,'public/vendor'),{recursive:true});
fs.copyFileSync(path.join(base,'node_modules/peerjs/dist/peerjs.min.js'),path.join(base,'public/vendor/peerjs.min.js'));
fs.copyFileSync(new URL('../world3d.mjs',import.meta.url),path.join(base,'public/world3d.mjs'));
fs.mkdirSync(path.join(base,'public/vendor/three'),{recursive:true});
fs.cpSync(path.join(base,'node_modules/three/build'),path.join(base,'public/vendor/three'),{recursive:true});
fs.copyFileSync(path.join(base,'node_modules/three/LICENSE'),path.join(base,'public/vendor/three/LICENSE.txt'));
patch('vite.config.ts',"'pet-menu.html'","'pet-menu.html', 'couple.html', 'remote-pet.html', 'arcade.html'");
const oldMenu=read('pet-menu.html');
const menuBody="<div role=\"menu\" aria-label=\"一云情侣桌宠快捷菜单\"><div class=\"intro\"><img src=\"https://raw.githubusercontent.com/Away6v/oneno-pet/90a7bb6fdf27e3c001579ac2431cb510b38ad877/public/assets/yier/yier-hug.webp\" alt=\"\"><div><small>YIYUN & CO.</small><b>今天也想你 ♡</b><span>两个人的陪伴日常</span></div></div><button class=\"town\" role=\"menuitem\" data-action=\"world\"><span class=\"cottage\">⌂</span><span><b>回到我们的小镇</b><small>打开2D网页世界</small></span><span class=\"arrow\">›</span></button><div class=\"quick\"><button role=\"menuitem\" data-action=\"couple\"><span>♡</span><small>小窝</small></button><button role=\"menuitem\" data-action=\"whisper\"><span>✉</span><small>消息</small></button><button role=\"menuitem\" data-action=\"stickers\"><span>☺</span><small>动作</small></button><button role=\"menuitem\" data-action=\"games\"><span>♟</span><small>游戏</small></button></div><div class=\"roles\"><button role=\"menuitem\" data-character=\"一二\"><img src=\"https://raw.githubusercontent.com/Away6v/oneno-pet/90a7bb6fdf27e3c001579ac2431cb510b38ad877/public/assets/yier/yier-hi.png\" alt=\"\">一二</button><span>角色</span><button role=\"menuitem\" data-character=\"布布\"><img src=\"https://raw.githubusercontent.com/Away6v/oneno-pet/90a7bb6fdf27e3c001579ac2431cb510b38ad877/public/assets/bubu/bubu-hi.png\" alt=\"\">布布</button></div><div class=\"tools\"><button role=\"menuitem\" data-action=\"shout\">喊话</button><button role=\"menuitem\" data-action=\"care\">养成</button><button role=\"menuitem\" data-action=\"test\">测试</button><button role=\"menuitem\" data-action=\"update\">更新</button><button role=\"menuitem\" data-action=\"settings\">设置</button></div><div class=\"tools\"><button role=\"menuitem\" id=\"pause\" data-action=\"pause\">暂停</button><button role=\"menuitem\" data-action=\"reset\">归位</button><button role=\"menuitem\" data-action=\"enablePassThrough\">穿透</button><button role=\"menuitem\" data-action=\"hide\">隐藏</button><button role=\"menuitem\" data-action=\"quit\">退出</button></div><div class=\"menustatus\" id=\"menuStatus\" role=\"status\"></div></div>";
write('pet-menu.html',oldMenu.replace(/  <div role="menu"[\s\S]*?  <\/div>/,menuBody));
write('src/petMenu.css',"*{box-sizing:border-box}:root{font:12px/1.3 system-ui,\"Microsoft YaHei\",sans-serif;color:#735646}body{margin:0;padding:5px;background:transparent;overflow:hidden;user-select:none}[role=\"menu\"]{height:321px;border-radius:22px;border:1px solid #ceb498;padding:12px;background:linear-gradient(150deg,#fff9e9,#f3e6cf);box-shadow:0 4px 7px #65473525;position:relative;overflow:hidden}button{border:1px solid transparent;background:none;font:inherit;color:inherit;cursor:pointer;padding:0}button:focus-visible,button:hover{outline:2px solid #b58b79;outline-offset:1px;background:#fffaf0}.intro{display:flex;align-items:center;gap:8px;height:56px;margin-bottom:9px}.intro img{width:54px;height:54px;object-fit:contain}.intro small{display:block;font:9px Georgia,serif;letter-spacing:2px;color:#a78c70}.intro b{font-size:17px;display:block;color:#815a4e;letter-spacing:.5px}.intro span{font-size:10px;color:#a58a74}.town{display:flex;align-items:center;text-align:left;width:100%;gap:9px;padding:8px 9px;background:#e6d2b4;border:1px solid #cdb091;border-radius:12px;box-shadow:0 2px 0 #cdb092}.town b{font-size:13px}.town small{display:block;font-size:10px;color:#967761}.cottage{font:700 32px Georgia;color:#9c7159}.arrow{margin-left:auto;font-size:21px}.quick{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:11px}.quick button{display:flex;flex-direction:column;gap:2px;align-items:center;border:0}.quick span{display:grid;place-items:center;width:43px;height:38px;border:1px solid #dcc1a2;border-radius:12px;background:#fff9e9;color:#a07165;font:24px Georgia}.quick button:nth-child(2) span{background:#f0d4ca}.quick button:nth-child(3) span{background:#e6e7cb}.quick button:nth-child(4) span{background:#eee0bd}.quick small{font-size:10px}.roles{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:9px;padding:5px 0;border-top:1px solid #ddc8aa;border-bottom:1px solid #ddc8aa}.roles button{display:flex;align-items:center;gap:4px;padding:0 7px;background:#fff7e6;border:1px solid #dfc6a6;border-radius:9px}.roles img{width:25px;height:25px;object-fit:contain}.roles>span{font-size:10px;color:#9d836b}.tools{display:flex;justify-content:space-between;height:22px;gap:2px}.tools button{flex:1;font-size:10px;white-space:nowrap;overflow:hidden;border-radius:5px;color:#886c58}.menustatus{position:absolute;bottom:1px;left:8px;right:8px;text-align:center;font-size:9px;color:#a64e5f;pointer-events:none}");
patch('src/petMenu.ts',"item.addEventListener('click', () => dismiss(item.dataset.action));","item.addEventListener('click', async () => { if(item.dataset.character){try{await tauri?.core.invoke('set_pet_preference',{change:{kind:'character',value:item.dataset.character}});dismiss()}catch(e){console.error(e);document.querySelector('#menuStatus')!.textContent='切换失败，请使用基础设置'}return}dismiss(item.dataset.action)});");
patch('settings.html','<h1>桌宠设置</h1>','<h1>我的桌宠</h1><small>增强版开发与维护：一云</small><p>保留键鼠陪伴和摸头，情侣功能请从「情侣小窝」进入。</p>');
patch('settings.html','<label class="switch-row">按键投影<input type="checkbox" name="keyProjection"></label>','<label class="switch-row" hidden>按键投影<input type="checkbox" name="keyProjection"></label>');


const config = JSON.parse(read('src-tauri/tauri.conf.json'));
config.productName='YIERBUBU Couple';
config.identifier='local.yierbubu.couple';
config.version='1.7.0';
config.app.windows.find(w=>w.label==='main').title='一二布布情侣桌宠';
Object.assign(config.app.windows.find(w=>w.label==='pet-menu'),{width:310,height:333});
Object.assign(config.app.windows.find(w=>w.label==='settings'),{title:'我的桌宠 · 基础设置',height:400});
config.app.security.capabilities[0].windows.push('couple','remote-pet','arcade');
config.app.windows.push({label:'arcade',url:'arcade.html',title:'一云 · 桌面游乐场',create:false,visible:false,width:420,height:600,minWidth:340,minHeight:440,center:true,resizable:true,alwaysOnTop:true});
config.app.windows.push({label:'remote-pet',url:'remote-pet.html',title:'一云 · 另一半的桌宠',create:false,visible:false,focus:false,width:224,height:218,x:80,y:140,transparent:true,decorations:false,shadow:false,alwaysOnTop:true,resizable:false,skipTaskbar:true});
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
write('src-tauri/src/desktop.rs',read('src-tauri/src/desktop.rs')+'\n'+rust+'\n'+remoteRust+'\n'+"\nfn show_arcade(app: &AppHandle) -> tauri::Result<()> {\n    if let Some(window) = app.get_webview_window(\"arcade\") {\n        window.unminimize()?; window.show()?; return window.set_focus();\n    }\n    let config = app.config().app.windows.iter().find(|w| w.label == \"arcade\").expect(\"arcade window config\");\n    let window = WebviewWindowBuilder::from_config(app, config)?.build()?;\n    window.show()?; window.set_focus()\n}\n#[tauri::command]\npub async fn arcade_open(window: WebviewWindow) -> Result<(), String> {\n    if window.label() != \"couple\" { return Err(\"invalid source\".into()); }\n    let app = window.app_handle().clone();\n    async_runtime::spawn_blocking(move || show_arcade(&app).map_err(|e| e.to_string())).await.map_err(|e| e.to_string())?\n}\n#[tauri::command]\npub async fn arcade_online(window: WebviewWindow) -> Result<(), String> {\n    if window.label() != \"arcade\" { return Err(\"invalid source\".into()); }\n    let app = window.app_handle().clone();\n    async_runtime::spawn_blocking(move || {\n        *COUPLE_ROUTE.lock().unwrap() = Some(\"games\");\n        show_couple(&app).map_err(|e| e.to_string())?;\n        if let Some(w) = app.get_webview_window(\"arcade\") { w.hide().map_err(|e| e.to_string())?; }\n        Ok(())\n    }).await.map_err(|e| e.to_string())?\n}\n#[tauri::command]\npub fn arcade_pin(window: WebviewWindow, enabled: bool) -> Result<(), String> {\n    if window.label() != \"arcade\" { return Err(\"invalid source\".into()); }\n    window.set_always_on_top(enabled).map_err(|e| e.to_string())\n}\n"+"\nfn open_town() -> std::io::Result<()> {\n    let url = \"https://chongwenyin006-ux.github.io/YIERBUBU-Couple/town.html\";\n    #[cfg(windows)]\n    let program = \"explorer.exe\";\n    #[cfg(target_os = \"macos\")]\n    let program = \"open\";\n    #[cfg(not(any(windows,target_os = \"macos\")))]\n    let program = \"xdg-open\";\n    std::process::Command::new(program).arg(url).spawn().map(|_| ())\n}\n#[tauri::command]\npub fn couple_open_town(window: WebviewWindow) -> Result<(), String> {\n    if window.label() != \"couple\" { return Err(\"invalid source\".into()); }\n    open_town().map_err(|e| e.to_string())\n}\n"+"\n#[tauri::command]\npub fn couple_hold_sticker(window: WebviewWindow, image: Option<String>) -> Result<(), String> {\n    if ![\"couple\",\"pet-menu\"].contains(&window.label()) { return Err(\"invalid source\".into()); }\n    if window.label() == \"pet-menu\" && image.is_some() { return Err(\"invalid source\".into()); }\n    if let Some(ref src) = image {\n        if src.len() > 4_200_000 || !(src.starts_with(\"https://raw.githubusercontent.com/Away6v/oneno-pet/90a7bb6fdf27e3c001579ac2431cb510b38ad877/public/assets/\") || [\"data:image/gif;base64,\",\"data:image/png;base64,\",\"data:image/jpeg;base64,\",\"data:image/webp;base64,\"].iter().any(|p| src.starts_with(*p))) { return Err(\"unsupported image\".into()); }\n    }\n    window.app_handle().emit_to(\"main\",\"couple-hold-sticker\",image).map_err(|e| e.to_string())\n}\n");
patch('src-tauri/src/main.rs','            desktop::get_pet_settings,','            desktop::get_pet_settings,\n            desktop::couple_notify,\n            desktop::couple_activity,\n            desktop::couple_take_route,\n            desktop::couple_remote_update,\n            desktop::couple_remote_snapshot,\n            desktop::couple_remote_hide,\n            desktop::couple_open_update,\n            desktop::couple_signed_check,\n            desktop::couple_signed_install,\n            desktop::arcade_open,\n            desktop::arcade_online,\n            desktop::arcade_pin,\n            desktop::couple_open_town,\n            desktop::couple_hold_sticker,');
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
"      if (typeof src === 'string' && src.length <= 4200000 && (src.startsWith('https://raw.githubusercontent.com/Away6v/oneno-pet/90a7bb6fdf27e3c001579ac2431cb510b38ad877/public/assets/') || /^data:image\\/(gif|png|jpeg|webp);base64,/.test(src))) {",
"        if(!heldSticker) playSticker(src);",
"      }",
"      if (payload.text) {",
"        coupleBubble.replaceChildren(document.createTextNode(payload.text.slice(0,180))); coupleBubble.hidden = false;",
"        window.clearTimeout(coupleTimer);",
"        coupleTimer = window.setTimeout(() => { coupleBubble.hidden = true; coupleBubble.replaceChildren(); }, 8500);",
"      }",
"    }).catch(console.error);",
"    void petWindow.listen<string|null>('couple-hold-sticker', ({payload}) => { if(typeof payload === 'string') playSticker(payload,true); else restorePet(); }).catch(console.error);",
"    void petWindow.listen('pet-exit', restorePet);"
].join('\n');
patch('src/main.ts',"    void petWindow.listen('pet-exit', () => {",listener+"\n    void petWindow.listen('pet-exit', () => {");
write('src/style.css',read('src/style.css')+'\n.couple-bubble{position:absolute;z-index:50;top:2%;left:7%;right:7%;padding:7px 10px;border:1px solid #d7a6ab;border-radius:13px;background:#fff8f2ee;color:#78434b;box-shadow:0 2px 10px #65443a33;font-size:clamp(10px,4cqw,14px);line-height:1.25;text-align:center;overflow-wrap:anywhere;max-height:42%;overflow:hidden;pointer-events:none}.couple-bubble img{display:block;max-height:65px;max-width:75%;object-fit:contain;margin:3px auto 0}.couple-bubble[hidden]{display:none!important}.couple-sticker-body{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:45;pointer-events:none}.couple-sticker-body[hidden]{display:none!important}.couple-sticker-active #bear-scene,.couple-sticker-active #key-projections{opacity:0}\n');
console.log('Prepared pinned upstream desktop source with native couple window and received-message overlay.');
