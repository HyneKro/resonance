// Real PC/mobile frontends with isolated settings; no personal library or running app.
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),out=path.join(root,'test-output/release-work/mascots');fs.mkdirSync(out,{recursive:true});app.setPath('userData',path.join(out,'profile'));let win,service,server;const pause=ms=>new Promise(r=>setTimeout(r,ms)),errors=[];
app.whenReady().then(async()=>{
 const {startServer}=await import(pathToFileURL(path.join(root,'server.mjs')).href);service=await startServer({port:0,dataDir:fs.mkdtempSync(path.join(out,'data-')),autoScan:false});Object.assign(service.lib.config.preferences,{musicOnly:true,sfx:false,hdrMode:'off',danceDesignVersion:2});
 win=new BrowserWindow({show:false,width:1180,height:900,webPreferences:{offscreen:true,sandbox:true,contextIsolation:true,backgroundThrottling:false}});win.webContents.on('console-message',e=>{if(e.level==='error')errors.push(e.message);});const run=code=>win.webContents.executeJavaScript(code),until=async code=>{for(let i=0;i<200;i++){if(await run(code))return;await pause(100);}throw Error('Timed out: '+code);};
 await win.loadURL(service.url);await until(`document.body.classList.contains('startup-ready')&&!document.querySelector('#startup')`);
 const art=await run(`(async()=>{
  const {CompanionRenderer}=await import('/companion-renderer.js'),{COMPANION_APPEARANCES}=await import('/companion-appearances.js');
  const renderer=new CompanionRenderer(document.createElement('canvas')),colors=[[175,130,230],[105,195,220]],sheet=document.createElement('canvas');sheet.width=1200;sheet.height=1080;const ctx=sheet.getContext('2d');ctx.fillStyle='#11131e';ctx.fillRect(0,0,sheet.width,sheet.height);
  const samples=Array.from({length:5},()=>{const c=document.createElement('canvas');c.width=960;c.height=1140;const x=c.getContext('2d');x.fillStyle='#11131e';x.fillRect(0,0,c.width,c.height);return c;});
  const stats=[];for(const [i,a] of COMPANION_APPEARANCES.entries()){
   if(!await renderer.setAppearance(a.id))throw Error('Cannot load '+a.id);
   renderer.draw({row:0,frame:1},colors);const before=renderer.canvas.toDataURL();
   for(let row=0;row<13;row++)for(let frame=0;frame<(a.id!=='sona'&&row<8?12:8);frame++){
    const data=renderer.frame(row,frame).data;let count=0;for(let p=3;p<data.length;p+=4)if(data[p]>100)count++;
    if(count<250||count>160*160*.9)throw Error('Empty/opaque pose '+a.id+':'+row+':'+frame);
    renderer.draw({row,frame},colors);
   }
   renderer.draw({row:0,frame:1},colors);if(renderer.canvas.toDataURL()!==before)throw Error('Pose changed after cache eviction: '+a.id);
   const x=(i%6)*200,y=Math.floor(i/6)*216;ctx.drawImage(renderer.painted(12,0,colors),x+20,y+10);ctx.fillStyle='#e9e7f7';ctx.font='13px system-ui';ctx.textAlign='center';ctx.fillText(a.label,x+100,y+192,192);
   const sc=samples[Math.floor(i/6)].getContext('2d'),sy=(i%6)*190;sc.fillStyle='#e9e7f7';sc.font='13px system-ui';sc.fillText(a.label,8,sy+18);[[0,0],[0,2],[1,1],[1,5],[8,0],[11,2]].forEach(([r,f],j)=>sc.drawImage(renderer.painted(r,f,colors),j*160,sy+22));
   if(renderer.frames.size>32||renderer.tints.size>16)throw Error('Unbounded cache');stats.push({id:a.id,sampledStates:a.id==='sona'?104:136,authoredPoses:a.id==='sona'?104:120});
  }
  await renderer.setAppearance('retired');if(renderer.appearance!=='sona')throw Error('Legacy fallback failed');
  window.mascotTestRenderer=renderer;
  return {stats,image:sheet.toDataURL('image/png').split(',')[1],samples:samples.map(c=>c.toDataURL('image/png').split(',')[1])};
 })()`);fs.writeFileSync(path.join(out,'roster.png'),Buffer.from(art.image,'base64'));art.samples.forEach((p,i)=>fs.writeFileSync(path.join(out,'poses-'+i+'.png'),Buffer.from(p,'base64')));delete art.image;delete art.samples;
 await run(`document.querySelector('#close-library').click();document.querySelector('#room-visual-settings').click();document.querySelector('.visual-tools [data-section-tab=extras]').click();const c=document.querySelector('[data-preference=danceCompanion]');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));`);
 assert.equal(await run("document.querySelector('[data-preference=companionAppearance]')===null"),true);await pause(650);
 await win.reload();await until("document.body.classList.contains('startup-ready')&&!document.querySelector('#startup')");
 await run(`document.querySelector('#close-library').click();document.querySelector('[data-listening-mode=visualizer]').click()`);
 await until(`!document.querySelector('.dance-companion').hidden&&document.querySelector('.dance-companion canvas').getContext('2d').getImageData(0,0,160,160).data.some((v,i)=>i%4===3&&v>100)`);
 assert.equal(await run(`document.querySelector('.dance-companion').dataset.appearance`),'sona');
 await run(`document.querySelector('.dance-companion').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`);await until(`document.querySelector('.dance-companion').dataset.state==='held'`);
 await run(`document.querySelector('.dance-companion').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));document.querySelector('.dance-companion').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`);await until(`document.querySelector('.dance-companion').dataset.state==='idle'`);
 server=http.createServer((req,res)=>{const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';if(name.includes('..')){res.writeHead(404);res.end();return;}let file=name==='test-native.js'?path.join(root,'android/tests',name):path.join(root,'android/web',name);if(!fs.existsSync(file))file=path.join(root,'android/shared',name);if(name.startsWith('artwork/')){res.setHeader('Content-Type','image/svg+xml');res.end('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#745b9c"/></svg>');return;}try{let data=fs.readFileSync(file);if(name==='index.html')data=Buffer.from(data.toString().replace('<script type="module"','<script src="/test-native.js"></script><script type="module"'));res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'})[path.extname(file)]||'application/octet-stream');res.end(data);}catch{res.writeHead(404);res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));win.setSize(412,915);await win.loadURL('http://127.0.0.1:'+server.address().port);await until(`!!document.querySelector('#visuals')`);await pause(1400);
 await run(`document.querySelector('#visuals').click();document.querySelector('[data-section-tab=extras]').click();const c=document.querySelector('[data-pref=danceCompanion]');c.checked=true;c.dispatchEvent(new Event('input',{bubbles:true}));`);assert.ok(await run("!document.querySelector('[data-pref=companionAppearance]')"));
 await pause(500);
 const mobileSaved=await run(`(async()=>{const {rpc}=await import('/native.js');return (await rpc('library')).preferences.danceCompanion})()`);assert.equal(mobileSaved,true);
 fs.writeFileSync(path.join(out,'android-sona.png'),(await win.webContents.capturePage()).toPNG());
 assert.deepEqual(errors,[]);const report={ok:true,art,pc:'Sona only, persistence, keyboard controls',android:'Sona only, native persistence',errors};fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));win.destroy();service.server.close();service.lib.close();server.close();app.exit(0);
}).catch(async e=>{console.error(e);if(win){console.error(await win.webContents.executeJavaScript('document.querySelector("#dialog")?.textContent||document.querySelector("#sheet-body")?.textContent||document.body.textContent'));fs.writeFileSync(path.join(out,'failure.png'),(await win.webContents.capturePage()).toPNG());}win?.destroy();service?.server.close();server?.close();app.exit(1);});setTimeout(()=>app.exit(2),120000).unref();
