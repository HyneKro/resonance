// Build from verified upstream inputs. No machine-local tools enter a release.
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.dirname(here);
export async function playlistBundle(mode,destination){
 if(!['windows','android','source'].includes(mode)||!destination)throw Error('Use windows, android or source and an output path.');
 const cache=path.resolve(process.env.RESONANCE_BUNDLE_CACHE||path.join(root,'test-output','playlist-inputs'));
 const inputs=JSON.parse(await fs.readFile(path.join(here,'playlist-inputs.json'),'utf8'));
 await fs.mkdir(cache,{recursive:true});
 for(const item of inputs){
  if(mode!=='source'&&item.platform!=='all'&&item.platform!==mode)continue;
  const file=path.join(cache,item.name);
  let bytes;
  try{bytes=await fs.readFile(file);}
  catch(e){
   if(e.code!=='ENOENT')throw e;
   console.log('Fetching '+item.name);
   const response=await fetch(item.url,{signal:AbortSignal.timeout(240000)});
   if(!response.ok)throw Error(item.name+' HTTP '+response.status);
   bytes=Buffer.from(await response.arrayBuffer());
   if(createHash('sha256').update(bytes).digest('hex')!==item.sha256)throw Error('Unexpected download for '+item.name);
   await fs.writeFile(file,bytes);
  }
  if(createHash('sha256').update(bytes).digest('hex')!==item.sha256)throw Error('Wrong digest for '+item.name);
 }
 // Use only an empty temporary interpreter directory from the pinned PSF archive.
 const tmp=await fs.mkdtemp(path.join(cache,'python-host-'));
 try{
  let python=process.env.RESONANCE_BUILD_PYTHON||'python3';
  if(process.platform==='win32'){
   execFileSync('tar.exe',['-xf',path.join(cache,'python-3.14.11-embed-amd64.zip'),'-C',tmp],{windowsHide:true});
   python=path.join(tmp,'python.exe');
  }
  execFileSync(python,['-I','-B',path.join(here,'playlist-build.py'),mode,cache,path.resolve(destination)],{cwd:root,stdio:'inherit',windowsHide:true});
 }finally{await fs.rm(tmp,{recursive:true,force:true});}
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url)
 await playlistBundle(process.argv[2],process.argv[3]);
