import test from 'node:test';
import assert from 'node:assert/strict';
import {matchPlaylist,readPlaylist} from '../public/playlist-import.js';
const tracks=[
 {id:'one',artist:'Jane',title:'Horizon',path:'C:\\Music\\Jane - Horizon.flac',youtubeId:'abcdefghijk'},
 {id:'two',artist:'Vin',title:'Horizon',fileName:'vin-horiz.ogg',spotifyId:'spotify:track:vin123'},
 {id:'three',artist:'Ryu, Jo',title:'Blue "Day"',fileName:'day.mp3',deezerId:'567'},
 {id:'gone',title:'Lost',available:false}
];
test('CSV understands BOM, escapes, quoted commas, fallback by title/artist, IDs and repeats',()=>{
 const result=matchPlaylist('\uFEFFTrack URI,Track Name,Artist Name(s)\r\nspotify:track:vin123,Different,Vin\r\n,"Blue ""Day""","Ryu, Jo"\r\n,HORIZON,jane\r\n,Horizon,Jane',tracks);
 assert.deepEqual(result,{tracks:['two','three','one'],total:4,duplicates:1,missing:[]});
 assert.deepEqual(matchPlaylist('Deezer ID;Title\n567;Alternate',tracks).tracks,['three']);
});
test('Takeout and saved YouTube IDs are matched offline, and arbitrary URLs cannot select by basename',()=>{
 assert.deepEqual(matchPlaylist('Video ID,Time Added\nabcdefghijk,2001-01-01',tracks).tracks,['one']);
 assert.deepEqual(matchPlaylist('https://youtu.be/abcdefghijk\nhttps://example.org/day.mp3',tracks).tracks,['one']);
});
test('M3U metadata, relative names, Windows paths and pasted plain text preserve order',()=>{
 assert.deepEqual(matchPlaylist('#EXTM3U\n#EXTINF:134,Vin - Horizon\n../01.ogg\nC:\\Tracks\\day.mp3\nJane – Horizon',tracks).tracks,['two','three','one']);
 assert.deepEqual(matchPlaylist('Ryu, Jo - Blue "Day"\nVin — Horizon',tracks).tracks,['three','two']);
});
test('ambiguous and unavailable songs are never silently picked',()=>{
 const result=matchPlaylist('Horizon\nLost\nJoe - Horizon\n<script>alert(2)</script>',tracks);
 assert.deepEqual(result.tracks,[]);assert.equal(result.missing.length,4);
 assert.deepEqual(matchPlaylist('day.mp3',[...tracks,{id:'dup',fileName:'day.mp3'}]).tracks,[]);
});
test('rejects invalid text, unbounded sizes and invalid CSV',()=>{
 for(const bad of ['','\0audio','😀'.repeat(550000),'a\n'.repeat(10001),'Title,Artist\n"unclosed,B'])assert.throws(()=>readPlaylist(bad));
});
