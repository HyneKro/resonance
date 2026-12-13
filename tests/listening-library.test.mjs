import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {listeningStats} from '../public/listening-stats.js';
import {mixPosition,playlistTracks,songMatcher} from '../public/library-search.js';
import {ContinuousQueue,queueTimeline} from '../public/queue.js';

test('desktop and phone use identical search, statistics and presentation',async()=>{
 for(const file of ['library-search.js','listening-stats.js','library-tools.css']){
  const source=await readFile(new URL('../public/'+file,import.meta.url),'utf8');
  assert.equal(await readFile(new URL('../android/shared/'+file,import.meta.url),'utf8'),source);
 }
});

test('song search combines phrases, fields, multiple scripts and unaccented words in any order',()=>{
 const t={title:'Hidden Light — 熱',artist:'Renée Vale',genre:'Indie Pop',album:'Into The Blue',channel:'Original Channel'};
 assert.ok(songMatcher('熱 ARTIST:renee "hidden light" album:"the blue" genre:pop')(t));
 assert.ok(songMatcher('channel renee blue')(t));
 assert.ok(songMatcher('light - 熱')(t));
 assert.ok(!songMatcher('artist:blue')(t));
 assert.ok(!songMatcher('undefined')(t));
 assert.ok(!songMatcher('"hidden blue"')(t));
 assert.ok(songMatcher('  ')(t));
 t.artist='Maya';
 assert.ok(!songMatcher('renee')(t));
 assert.ok(songMatcher('maya')(t));
});

test('local playlists retain saved order, skip unavailable songs and avoid mutating metadata',()=>{
 const songs=[{id:'a'},{id:'b',available:false},{id:'c'}].map(Object.freeze);
 assert.deepEqual(playlistTracks(songs,['c','b','missing','a']),[songs[2],songs[0]]);
});

test('mix resume accepts only useful positions and ignores completed items',()=>{
 const mix={kind:'mix',duration:3600,position:144.5};
 assert.equal(mixPosition(mix),144.5);
 for(const position of [-5,0,10,3585,3601,NaN])assert.equal(mixPosition({...mix,position}),0);
 assert.equal(mixPosition({...mix,kind:'track'}),0);
});

test('listening time ranks songs, credits and genres without double counting multi-genre music',()=>{
 const a={id:'a',title:'A',artist:'North',genre:'Pop; Jazz',listenedSeconds:60,plays:3};
 const stats=listeningStats([a,{...a,id:'b',genre:'Jazz',artist:'north',listenedSeconds:21},
  {...a,id:'c',artist:'West',genre:'Jazz',listenedSeconds:48},{...a,id:'skip',available:false},
  {id:'d',listenedSeconds:Infinity},{id:'e',listenedSeconds:0}]);
 assert.equal(stats.total,5);assert.equal(stats.plays,9);assert.equal(stats.seconds,129);
 assert.deepEqual(stats.songs.map(t=>t.id),['a','c','b']);
 assert.deepEqual(stats.artists[0],{name:'North',seconds:81,ids:['a','b']});
 assert.deepEqual(stats.genres[0],{name:'Jazz',seconds:69,ids:['c','b']});
 assert.equal(stats.genres.reduce((n,g)=>n+g.seconds,0),stats.seconds);
 assert.deepEqual(listeningStats([]).songs,[]);
});

test('searching past the queue preview keeps real indices and promotes only the chosen occurrence',()=>{
 const songs=Array.from({length:3000},(_,i)=>({id:String(i),available:true}));
 const q=new ContinuousQueue(()=>songs);q.start('0',songs.map(t=>t.id));
 q.recordPlayed('1','before');q.recordPlayed('0','now');q.items.push('2999');
 assert.equal(queueTimeline(q,'now').length,82);
 const rows=queueTimeline(q,'now',80,id=>id==='1'||id==='2999');
 assert.deepEqual(rows.map(r=>r.index),[undefined,0,1,2999,3000]);
 assert.equal(q.promote(3000),true);assert.equal(q.cursor,0);
 assert.deepEqual(q.items.slice(0,4),['0','2999','1','2']);
 assert.deepEqual(q.items.slice(-2),['2998','2999']);
 for(const index of [0,1,-1,3001,NaN])assert.equal(q.promote(index),false);
});
