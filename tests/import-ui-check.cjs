// Real PC/mobile frontends with isolated settings; no personal library or running app.
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),out=path.join(root,'test-output/release-work/playlist-import');fs.mkdirSync(out,{recursive:true});app.setPath('userData',path.join(out,'profile'));let win,service,server;const pause=ms=>new Promise(r=>setTimeout(r,ms)),errors=[];
app.whenReady().then(async()=>{
 const {startServer}=await import(pathToFileURL(path.join(process.env.RESONANCE_TEST_APP_ROOT||root,'server.mjs')).href);service=await startServer({port:0,dataDir:fs.mkdtempSync(path.join(out,'data-')),autoScan:false});Object.assign(service.lib.config.preferences,{musicOnly:true,sfx:false,hdrMode:'off',danceDesignVersion:2});
 win=new BrowserWindow({show:false,width:1180,height:900,webPreferences:{offscreen:true,sandbox:true,contextIsolation:true,backgroundThrottling:false}});win.webContents.on('console-message',e=>{if(e.level==='error')errors.push(e.message);});const run=code=>win.webContents.executeJavaScript(code),until=async code=>{for(let i=0;i<200;i++){if(await run(code))return;await pause(100);}throw Error('Timed out: '+code);};
 await win.loadURL(service.url);await until(`document.body.classList.contains('startup-ready')&&!document.querySelector('#startup')`);

 assert.ok(await run("document.querySelector('#main').textContent.includes('Make room for your music.')"));
 console.log('Clean install reached the welcome screen.');
 const submit=async title=>{
   await until("!!document.querySelector('#list-text')");
   const result=await run("(()=>{const t=document.querySelector('#list-text');t.value="+JSON.stringify(title+'\nUnknown song\n'+title)+";t.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#list-save').click();return document.querySelector('#list-result').textContent})()");
   assert.match(result,/1 of 3 matched/);
   assert.match(result,/1 repeats skipped/);
   assert.match(result,/Unknown song/);
   await run("document.querySelector('#list-save').click()");
 };
 service.lib.save({id:'local-test',available:true,path:path.join(out,'fixture.mp3'),title:'Evening',artist:'Test',duration:180,kind:'track'});
 await win.loadURL(service.url);
 await until("document.body.classList.contains('startup-ready')&&!document.querySelector('#startup')");
 await run("document.querySelector('[data-source-add]').click();document.querySelector('[data-source-type=export]').click()");
 await submit('Test – Evening');
 await until("!document.querySelector('#dialog').open");
 const data=await run("fetch('/api/library').then(r=>r.json())");
 assert.deepEqual(data.playlists.at(-1).tracks,['local-test']);
 console.log('Desktop import saved to isolated SQLite library.');
 server=http.createServer((req,res)=>{const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';if(name.includes('..')){res.writeHead(404);res.end();return;}let file=name==='test-native.js'?path.join(root,'android/tests',name):path.join(process.env.RESONANCE_TEST_ANDROID_ASSETS||path.join(root,'android/web'),name);if(!process.env.RESONANCE_TEST_ANDROID_ASSETS&&!fs.existsSync(file))file=path.join(root,'android/shared',name);if(name.startsWith('artwork/')){res.setHeader('Content-Type','image/svg+xml');res.end('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#745b9c"/></svg>');return;}try{let data=fs.readFileSync(file);if(name==='index.html')data=Buffer.from(data.toString().replace('<script type="module"','<script src="/test-native.js"></script><script type="module"'));res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'})[path.extname(file)]||'application/octet-stream');res.end(data);}catch{res.writeHead(404);res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));win.setSize(412,915);await win.loadURL('http://127.0.0.1:'+server.address().port);await until(`!!document.querySelector('#visuals')`);await pause(1400);

 await run("document.querySelector('#welcome [data-action=import-list]').click()");
 await submit('Millennium');
 await until("!document.querySelector('#list-text')");
 const mobile=await run("(async()=>{const {rpc}=await import('/native.js');return (await rpc('library')).playlists})()");
 assert.deepEqual(mobile.at(-1).tracks,['preview1']);
 assert.deepEqual(errors,[]);
 console.log('Mobile import saved through test bridge.');
 win.destroy();service.server.close();service.lib.close();server.close();app.exit(0);
}).catch(async e=>{console.error(e);if(win){console.error(await win.webContents.executeJavaScript('document.querySelector("#dialog")?.textContent||document.querySelector("#sheet-body")?.textContent||document.body.textContent'));fs.writeFileSync(path.join(out,'failure.png'),(await win.webContents.capturePage()).toPNG());}win?.destroy();service?.server.close();server?.close();app.exit(1);});setTimeout(()=>app.exit(2),120000).unref();
