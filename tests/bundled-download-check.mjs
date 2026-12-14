// An actual local HTTP download through the packaged Python process. The only
// substituted input is our own format list and synthetic tone, never a remote site.
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const root=path.resolve(process.env.RESONANCE_TEST_APP_ROOT||'.');
const {PlaylistSync}=await import(pathToFileURL(path.join(root,'sync.mjs')));
const base=path.resolve('test-output','release-work');
await fs.mkdir(base,{recursive:true});
const dir=await fs.mkdtemp(path.join(base,'download smoke '));
const tone=await fs.readFile('android/app/src/androidTest/assets/playback-tone.m4a');
let requests=0,saved=null;
const server=http.createServer((req,res)=>{
 if(req.url!=='/fixture.m4a'){res.writeHead(404);res.end();return;}
 requests++;
 res.writeHead(200,{'Content-Type':'audio/mp4','Content-Length':tone.length});
 res.end(tone);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try{
 const track='Sona1234567',metadata=path.join(dir,'fixture.info.json');
 const url='http://127.0.0.1:'+server.address().port+'/fixture.m4a';
 await fs.writeFile(metadata,JSON.stringify({id:track,extractor:'generic',extractor_key:'Generic',webpage_url:url,
  title:'Écho • Sona',formats:[{format_id:'audio',url,ext:'m4a',acodec:'mp4a.40.2',vcodec:'none',abr:96}]}));
 const lib={root,dataDir:dir,scanJob:{running:false},scan:async()=>{},applyPlaylistOrder:()=>{},tracks:new Map(),config:{sources:[{id:'one',path:dir,playlist:'synthetic'}]},
  getSetting:()=>null,setSetting:()=>{},list:()=>[],save:t=>saved=t,
  async importDownloaded(source,file){
   assert.equal(path.dirname(file),dir);
   assert.ok(file.endsWith('.m4a'));
   assert.deepEqual(await fs.readFile(file),tone);
   return {id:'local',path:file,sourceId:source.id};
  }};
 const sync=new PlaylistSync(lib),run=sync.run.bind(sync);
 assert.equal((await run(['--version'])).trim(),'2026.12.12');
 sync.run=(args,...rest)=>run([...args.slice(0,-1),'--load-info-json',metadata],...rest);
 sync.preview={checkedAt:1,entries:[{id:track,status:'new',title:'Écho • Sona',playlistIndex:7,sourceId:'one'}]};
 await sync.download(['one:'+track]);
 assert.deepEqual(sync.job.errors,[]);
 assert.equal(sync.job.downloaded,1);
 assert.equal(saved.playlistIndex,7);
 assert.equal(sync.preview.entries[0].status,'existing');
 const before=requests;
 await sync.download(['one:'+track]);
 assert.ok(before>0);assert.equal(requests,before);
 console.log('Bundled yt-dlp passed offline version, real loopback audio transfer, byte comparison, playlist order and duplicate checks.');
}finally{server.close();await fs.rm(dir,{recursive:true,force:true});}
