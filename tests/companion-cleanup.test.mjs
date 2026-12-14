import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {COMPANION_APPEARANCES} from '../public/companion-appearances.js';
import {DanceMotion,SONA_ROUTINES,clipDurations} from '../public/companion-motion.js';
import {COMPANION_FRAMING} from '../public/companion-framing.js';

test('every bundled character has bounded registration and every scheduled pose fits its atlas',()=>{
 for(const a of COMPANION_APPEARANCES){
  const m=new DanceMotion();m.setAppearance(a.id);
  assert.equal(COMPANION_FRAMING[a.id].length,13);
  for(const row of COMPANION_FRAMING[a.id])for(const x of row)assert.ok(Number.isFinite(x)&&Math.abs(x)<=36);
  for(const name of SONA_ROUTINES){
   const clip=m.clips[name],times=clipDurations(clip,100);
   assert.ok(Math.abs(times.reduce((a,b)=>a+b,0)-clip.beats*.6)<1e-8);
   for(const f of clip.frames||[0,1,2,3,4,5,6,7])assert.ok(Number.isInteger(f)&&f>=0&&f<(a.id==='sona'?8:12));
   for(const time of times)assert.ok(time>=1/12);
  }
 }
});

test('old desktop appearance IDs leave Sona’s choreography intact',()=>{
 const a=new DanceMotion(),b=new DanceMotion();a.setAppearance('sona');b.setAppearance('retired');
 for(let i=0;i<2000;i++){
  if(i===300){a.click();b.click();}if(i===600){a.pickUp();b.pickUp();}if(i===650){a.drop();b.drop();}
  if(i===1000)b.setAppearance('unknown');
  assert.deepEqual(b.update(1/24,{active:i<1500}),a.update(1/24,{active:i<1500}));
 }
});

test('PC, Android and floating desktop use the same cleaned animation modules',async()=>{
 for(const file of ['companion-motion.js','companion-choreography.js','companion-framing.js','companion-renderer.js','companion-appearances.js'])assert.deepEqual(await fs.readFile('public/'+file),await fs.readFile('android/shared/'+file),file);
 const overlay=await fs.readFile('public/sona-overlay.js','utf8');assert.ok(overlay.includes("from './companion-motion.js'"));assert.ok(overlay.includes("from './companion-renderer.js'"));
});
