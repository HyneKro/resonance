import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {Library} from '../library.mjs';
import {PlaylistSync} from '../sync.mjs';
import {videoThumbnail,youtubeCover} from '../remote-artwork.mjs';
import {measurePcm} from '../public/pcm-loudness.js';
import {levelingDb} from '../public/song-analysis.js';
import {AudioResearch,audioStamp} from '../audio-research.mjs';

const video='Sona1234567',base='https://i.ytimg.com/vi/'+video+'/';
const high=base+'maxresdefault.jpg',standard=base+'hqdefault.jpg';
const art=await fs.readFile('public/sona-dance-a.png');
const success=()=>new Response(art,{headers:{'content-type':'image/png'}});
async function fixture(t){
 const parent=path.resolve('test-output/release-work');
 await fs.mkdir(parent,{recursive:true});
 const dir=await fs.mkdtemp(path.join(parent,'art-recovery-'));
 const lib=new Library(dir,path.join(dir,'data'));
 const source={id:'one',type:'youtube',kind:'track',playlist:'list',path:path.join(dir,'audio')};
 await fs.mkdir(source.path);
 lib.config.sources=[source];
 const sync=new PlaylistSync(lib);
 const file=path.join(source.path,'Track ['+video+'].m4a');
 await fs.copyFile('android/app/src/androidTest/assets/playback-tone.m4a',file);
 await fs.writeFile(file.replace(/\.m4a$/,'.info.json'),JSON.stringify({id:video,thumbnail:high}));
 t.after(async()=>{await sync.coverTask;lib.close();await fs.rm(dir,{recursive:true,force:true});});
 return {lib,sync,file,source};
}
test('downloading the audio imports the sidecar thumbnail and caches the image without another playlist check',async t=>{
 const {lib,sync,file}=await fixture(t);
 const fetch=t.mock.method(globalThis,'fetch',async()=>success());
 sync.preview={checkedAt:1,entries:[{id:video,sourceId:'one',status:'new',playlistIndex:3}]};
 sync.run=async(args,onLine)=>onLine('RESONANCE_FILE '+JSON.stringify(file));
 await sync.download(['one:'+video]);
 await sync.coverTask;
 assert.deepEqual(sync.job.errors,[]);
 assert.equal(sync.job.downloaded,1);
 const [track]=lib.list();
 assert.equal(track.youtubeThumbnail,high);
 assert.equal(track.artwork,track.id+'.png');
 assert.deepEqual(await fs.readFile(path.join(lib.dataDir,'artwork',track.artwork)),art);
 await sync.cacheCovers();
 assert.deepEqual(fetch.mock.calls.map(c=>c.arguments[0]),[high]);
});
test('existing 1.26.4 downloads recover by recording ID, retry after offline failure and keep manual edits',async t=>{
 const {lib,sync,file,source}=await fixture(t);
 const original=await lib.importDownloaded(source,file);
 const track=lib.save({...original,playlistId:'list',youtubeThumbnail:'',favorite:true,plays:42});
 const fetch=t.mock.method(globalThis,'fetch',async()=>{throw Error('offline');});
 await sync.cacheCovers();
 assert.equal(sync.coverJob.failed,1);
 assert.equal(lib.tracks.get(track.id).artwork,'');
 fetch.mock.mockImplementation(async url=>url===high?new Response(null,{status:404}):success());
 await sync.cacheCovers();
 const updated=lib.tracks.get(track.id);
 assert.equal(updated.youtubeThumbnail,standard);
 assert.equal(updated.plays,42);
 assert.equal(updated.favorite,true);
 assert.equal(updated.artwork,track.id+'.png');
 assert.deepEqual(fetch.mock.calls.map(c=>c.arguments[0]),[high,high,standard]);
});
test('overlapping cover batches keep new work, skip local-only songs and never replace intervening art',async t=>{
 const {lib,sync,file,source}=await fixture(t);
 const track=await lib.importDownloaded(source,file);
 const second=lib.save({...track,id:'b'.repeat(24),path:file+'.other'});
 const local=lib.save({...track,id:'c'.repeat(24),path:file+'.local',youtubeThumbnail:''});
 let finish;
 const fetch=t.mock.method(globalThis,'fetch',()=>new Promise(resolve=>finish=resolve));
 const pending=sync.cacheCovers([track]);
 sync.cacheCovers([local,track,second]);
 lib.save({...track,artwork:'chosen.jpg'});
 fetch.mock.mockImplementation(async()=>success());
 finish(success());await pending;
 assert.equal(lib.tracks.get(track.id).artwork,'chosen.jpg');
 assert.equal(lib.tracks.get(second.id).artwork,second.id+'.png');
 assert.equal(lib.tracks.get(local.id).artwork,'');
 assert.equal(fetch.mock.callCount(),2);
});
test('thumbnail selection ignores unsafe URLs, unrelated uploads and undecodable responses',async()=>{
 for(const bad of ['https://i.ytimg.com.example/vi/'+video+'/1.jpg',base.replace('https','http'),high.replace(video,'AnotherID12'),high.replace('i.yt','name@i.yt')])assert.equal(videoThumbnail(video,bad),'');
 const seen=[];
 const cover=await youtubeCover({youtubeId:video,youtubeThumbnail:'file:///fake'},{fetcher:async url=>{
  seen.push(url);return new Response('broken',{headers:{'content-type':'image/jpeg'}});
 }});
 assert.equal(cover,null);
 assert.deepEqual(seen,[high,standard]);
});

test('native measurement keeps independent channel energy, handles silence and protects intersample peaks',()=>{
 const tone=Float32Array.from({length:48000},(_,i)=>.1*Math.sin(i*Math.PI/24));
 const stereo=measurePcm([tone,tone.map(x=>-x)],48000);
 assert.ok(Math.abs(stereo.integratedLufs+20)<.1);
 assert.ok(stereo.timeline[0][1]>-25,'opposite-polarity channels are audible');
 assert.ok(Math.abs(stereo.truePeakDb+20)<.05);
 assert.ok(Math.abs(levelingDb(stereo,true)-4)<.1);
 const intersample=measurePcm([Float32Array.from(tone,(_,i)=>.8*Math.sin(i*Math.PI/2+Math.PI/4))],48000);
 assert.ok(intersample.truePeakDb>-2.2);
 const silent=measurePcm([new Float32Array(48000)],48000);
 assert.equal(silent.integratedLufs,null);
 assert.equal(levelingDb(silent,true),0);
 assert.throws(()=>measurePcm([tone],44100),/Unsupported/);
});
test('an analyzer change retries failed measurements without invalidating existing profiles',async t=>{
 const {lib,file,source}=await fixture(t);
 const track=await lib.importDownloaded(source,file);
 lib.setSetting('audioError:'+track.id,{stamp:audioStamp(track),message:'Previous failure',decoder:'web-audio'});
 const research=new AudioResearch(lib,{decode:async()=>{throw Error('unexpected');}});
 t.after(()=>research.stop());
 assert.equal(research.status(track.id).error,'');
});
