// Run with Electron. Only generated audio in an isolated library.
const {app}=require('electron');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const root=path.resolve(process.env.RESONANCE_TEST_APP_ROOT||'.');
const {localDecoder}=require(path.join(root,'electron/local-decoder.cjs'));
const base=path.resolve('test-output/release-work');
fs.mkdirSync(base,{recursive:true});
const dir=fs.mkdtempSync(path.join(base,'level-'));
app.setPath('userData',path.join(dir,'profile'));
delete process.env.RESONANCE_ANALYSIS_FFMPEG;
let service;
app.whenReady().then(async()=>{
 const {startServer}=await import(pathToFileURL(path.join(root,'server.mjs')));
 const {analyzeFile}=await import(pathToFileURL(path.join(root,'audio-research.mjs')));
 const executable=path.resolve('tools/ffmpeg.exe');
 service=await startServer({port:0,dataDir:dir,autoScan:false,localDecode:localDecoder(()=>service.url)});
 const {lib,url,token}=service;
 lib.config.preferences.leveling=false;
 const query=async(id,start=false)=>{
  const response=await fetch(url+'/api/audio-profile'+(start?'':'?id='+id),start?{method:'POST',headers:{'X-Resonance-Token':token},body:JSON.stringify({id,priority:true})}:{});
  assert.equal(response.status,200);return response.json();
 };
 for(const [format,codec,rate] of [['m4a','aac',44100],['webm','libopus',48000],['flac','flac',48000]]){
  const file=path.join(dir,'Quiet intro.'+format);
  execFileSync(executable,['-v','error','-f','lavfi','-i','aevalsrc=if(between(t\\,2.4\\,11.4)\\,0.25*sin(2*PI*440*t)\\,0)|if(between(t\\,2.4\\,11.4)\\,0.13*sin(2*PI*830*t)\\,0):s='+rate+':d=15','-c:a',codec,file],{windowsHide:true});
  const track=await lib.importFile({id:'local',kind:'track'},file);
  const reference=await analyzeFile(file,{duration:15,executable});
  const started=Date.now();
  let state=await query(track.id,true);
  while(state.job.running&&Date.now()-started<25000){
   await new Promise(resolve=>setTimeout(resolve,80));
   state=await query(track.id);
  }
  assert.equal(state.error,'',format+' '+state.error);
  const p=state.profile;
  assert.ok(p&&p.method.includes('Web Audio'));
  console.log(format,Date.now()-started+' ms',p.integratedLufs,reference.integratedLufs,'LUFS, peak',p.truePeakDb,reference.truePeakDb,'trim',p.trim);
  assert.ok(Number.isFinite(p.integratedLufs)&&Math.abs(p.integratedLufs-reference.integratedLufs)<.2);
  assert.ok(Math.abs(p.truePeakDb-reference.truePeakDb)<.35);
  assert.ok(p.trim.start>0&&p.trim.start<=2.4&&p.trim.end>=11.4&&p.trim.end<15);
  assert.deepEqual((await query(track.id,true)).profile,p);
 }
 const decode=localDecoder(()=>url);
 const controller=new AbortController();
 const limits={id:'a'.repeat(24),signal:controller.signal,duration:20,channels:2,size:250000,onProgress(){}};
 for(const extra of [{duration:0},{duration:1201},{size:129*1024*1024},{channels:6}]){
  await assert.rejects(decode('',{...limits,...extra}),/optional FFmpeg/);
 }
 const cancelled=decode('',limits);controller.abort();
 await assert.rejects(cancelled,/cancelled/);
 service.server.close();lib.close();app.exit(0);
}).catch(error=>{console.error(error);app.exit(1);});
setTimeout(()=>app.exit(2),100000).unref();
