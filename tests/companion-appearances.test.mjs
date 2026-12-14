import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {COMPANION_APPEARANCES,companionAppearance} from '../public/companion-appearances.js';
import {DanceMotion,SONA_ROUTINES,clipDurations} from '../public/companion-motion.js';
import {preferencesWithDefaults} from '../public/default-preferences.js';
import {startServer} from '../server.mjs';

test('Sona is the only addressable artwork and retired selections retain user choices',async()=>{
 assert.deepEqual(COMPANION_APPEARANCES.map(a=>a.id),['sona']);
 for(const value of [null,'../../config.json','https://example.com/a.webp','kirby','miku',{},3]){
  assert.equal(companionAppearance(value),'sona');
  for(const on of [false,true]){
   const prefs=preferencesWithDefaults({companionAppearance:value,danceCompanion:on,danceDesignVersion:2,dancePosition:{x:.5,y:.6}});
   assert.equal(prefs.companionAppearance,'sona');
   assert.equal(prefs.danceCompanion,on);assert.deepEqual(prefs.dancePosition,{x:.5,y:.6});
  }
 }
 const [a]=COMPANION_APPEARANCES;
 assert.deepEqual(await fs.readFile('public'+a.src),await fs.readFile('android/shared'+a.src));
 for(const dir of ['public','android/shared']){
  assert.deepEqual(await fs.readdir(dir+'/companions').catch(e=>{if(e.code!=='ENOENT')throw e;return []}),[]);
  await assert.rejects(fs.access(dir+'/companion-picker.js'),{code:'ENOENT'});
 }
 for(const file of ['public/atmosphere-ui.js','android/web/mobile.js'])assert.doesNotMatch(await fs.readFile(file,'utf8'),/companion-picker|data-companion-options|companionAppearance/);
});

test('every appearance skips the retired two-step and completes each remaining dance three times',()=>{
 const changes=items=>items.filter((item,i)=>i===0||items[i-1]!==item);
 for(const a of COMPANION_APPEARANCES){
  for(const hz of [24,120]){
  const motion=new DanceMotion();motion.setAppearance(a.id);let previous,sequence=[];
  const expected=changes(SONA_ROUTINES.flatMap(name=>Array.from({length:3},()=>(motion.clips[name].frames||[0,1,2,3,4,5,6,7]).map(f=>motion.clips[name].row+':'+f)).flat()));
  const duration=SONA_ROUTINES.reduce((sum,name)=>sum+motion.clips[name].beats*60/100*3,0);
  for(const name of SONA_ROUTINES)assert.ok(clipDurations(motion.clips[name],100).every(t=>t>=1/12),a.id+' frame budget');
  for(let i=0;i<Math.ceil(duration*hz)+3;i++){
   const s=motion.update(i?1/hz:0,{active:true,bpm:i%2?180:60,energy:i%2});const key=s.row+':'+s.frame;
   assert.notEqual(s.name,'two-step',a.id+' must never select the retired dance');assert.notEqual(s.row,1);
   assert.equal(s.state,s.name==='head-bob'?'listening':'dancing');
   if(key!==previous){sequence.push(key);previous=key;}
   assert.equal(s.pose.scaleX,1);assert.equal(s.pose.scaleY,1);
  }
  assert.deepEqual(sequence.slice(0,expected.length),expected,a.id+' complete loops');assert.equal(motion.bpm,100);
  motion.pickUp();assert.equal(motion.update(.05,{active:true}).state,'pickup');for(let i=0;i<12;i++)motion.update(.05,{active:true});assert.equal(motion.state,'held');
  motion.drop();assert.equal(motion.update(.01,{active:true}).state,'drop');for(let i=0;i<24;i++)motion.update(.05,{active:true});assert.ok(['listening','dancing'].includes(motion.state));
  for(let i=0;i<400;i++)motion.update(.1,{active:false});assert.equal(motion.state,'sleep');
  motion.click();assert.equal(motion.update(.01,{}).state,'clicked');
  }
 }
});

test('Sona dance timing resumes its current frame after playback pauses',()=>{
 const motion=new DanceMotion();motion.setAppearance('miku');
 let before;for(let i=0;i<64;i++)before=motion.update(1/120,{active:true});
 for(let i=0;i<120;i++)motion.update(1/120,{active:false});
 const resumed=motion.update(0,{active:true});assert.equal(resumed.row,before.row);assert.equal(resumed.frame,before.frame);
 motion.setAppearance('creeper');const changed=motion.update(0,{active:true});assert.equal(changed.frame,resumed.frame);assert.equal(changed.name,resumed.name);
});

test('retired IDs cannot survive API patches or a restart',async()=>{
 await fs.mkdir('test-output/release-work',{recursive:true});
 const dataDir=await fs.mkdtemp(path.resolve('test-output/release-work/mascot-api-'));let service=await startServer({port:0,dataDir,autoScan:false});
 const close=async()=>{service.server.closeAllConnections();await new Promise(r=>service.server.close(r));service.lib.close();};
 const patch=async preferences=>(await(await fetch(service.url+'/api/config',{method:'POST',headers:{'Content-Type':'application/json','X-Resonance-Token':service.token},body:JSON.stringify({preferences})})).json()).preferences;
 try{
  assert.equal((await patch({companionAppearance:'miku'})).companionAppearance,'sona');assert.equal((await patch({companionAppearance:'../../elsewhere'})).companionAppearance,'sona');
  await close();service=await startServer({port:0,dataDir,autoScan:false});const library=await(await fetch(service.url+'/api/library')).json();assert.equal(library.config.preferences.companionAppearance,'sona');
  assert.equal((await fetch(service.url+'/companions/kirby.webp')).status,404);
  assert.equal((await patch({companionAppearance:'sona'})).companionAppearance,'sona');
 }finally{await close();}
});
