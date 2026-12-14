import fs from 'node:fs/promises';
import path from 'node:path';

import {createHash} from 'node:crypto';

const revision='2b68d2babae73714846961fb0ee47e3b3d2e39a9';
const upstream='https://raw.githubusercontent.com/electron/electron/v44.7.0/patches/ffmpeg/';
const sourceFiles=[
  ['ffmpeg-2b68d2b.tar.gz','https://chromium.googlesource.com/chromium/third_party/ffmpeg/+archive/'+revision+'.tar.gz','977a65df0d375d0d61a46dbc60186ee4763adfc8d29cab48c8406507ed1affeb'],
  ['link_with_loader_path.patch',upstream+'link_with_loader_path.patch','bc6cdc29ad4ec2641dd59b4c3a25375b9166c35e202e5122cb73190885ec647d']
];
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
async function includeSource(root,appDir){
  const dll=path.join(appDir,'..','..','ffmpeg.dll');
  if(sha(await fs.readFile(dll))!=='d38957b4351486a16141bdd3162643b811564ba6bfa1d12f374c13b70207dc11')
    throw Error('Review media sources before changing the Electron runtime.');
  const cache=path.join(root,'test-output','ffmpeg-source');
  await fs.mkdir(cache,{recursive:true});
  for(const [name,url,digest] of sourceFiles){
    const file=path.join(cache,name);
    let bytes;
    try{bytes=await fs.readFile(file);}
    catch(e){
      if(e.code!=='ENOENT')throw e;
      const response=await fetch(url,{signal:AbortSignal.timeout(120000)});
      if(!response.ok)throw Error('Missing matching media sources: '+response.status);
      bytes=Buffer.from(await response.arrayBuffer());
    }
    if(sha(bytes)!==digest)throw Error('Check upstream media source change for '+name);
    await fs.writeFile(file,bytes);
    await fs.writeFile(path.join(appDir,'public','licenses',name),bytes);
  }
}

// Use the lockfile and the staged production dependencies. Fail closed if a
// runtime package changes without a review of its copyright and license.
export async function writeDesktopNotices(root,appDir){
  const read=file=>fs.readFile(file,'utf8');
  const lock=JSON.parse(await read(path.join(root,'package-lock.json')));
  const notices=[
    'Resonance for Windows',
    'Original code copyright 2026 HyneKro. See Resonance-ISC.txt.',
    'This grant excludes Sona, illustrations, branding and third-party material.',
    '',
    'Electron 44.7.0 (MIT) and Chromium 152.0.7977.130',
    'The LICENSE and LICENSES.chromium.html files beside Resonance.exe contain the upstream notices.',
    'https://github.com/electron/electron/tree/v44.7.0',
    'https://github.com/electron/electron/blob/v44.7.0/DEPS',
    'https://chromium.googlesource.com/chromium/src/+/152.0.7977.130/DEPS',
    '',
    'This software uses FFmpeg under the LGPL. See LICENSES.chromium.html for the applicable terms.',
    'The separate ffmpeg.dll comes from Electron for win32-x64. Resonance does not modify it.',
    'https://chromium.googlesource.com/chromium/third_party/ffmpeg/+/2b68d2babae73714846961fb0ee47e3b3d2e39a9/',
    'Source and build files are in ffmpeg-2b68d2b.tar.gz beside this notice.',
    'link_with_loader_path.patch is the Electron FFmpeg patch for macOS library paths.',
    'For the full build, check out Electron v44.7.0 with its DEPS, sync Chromium and build win32-x64.',
    'https://github.com/electron/electron/tree/v44.7.0/patches',
    'https://www.electronjs.org/docs/latest/development/build-instructions-windows',
    ''
  ];
  if(lock.packages['node_modules/electron'].version!=='44.7.0')throw Error('Review Electron and Chromium source revisions before upgrading.');
  for(const [relative,pkg] of Object.entries(lock.packages)){
    if(!relative||pkg.dev||relative==='node_modules/@tokenizer/token')continue;
    const directory=path.join(appDir,relative);
    const {name,version}=JSON.parse(await read(path.join(directory,'package.json')));
    if(version!==pkg.version)throw Error('Unexpected packaged dependency version for '+name);
    const files=(await fs.readdir(directory)).filter(n=>/^(license|copying|notice)([.-]|$)/i.test(n));
    if(!files.length)throw Error('Missing license for '+name);
    notices.push(name+' '+version+'  '+pkg.license,'https://www.npmjs.com/package/'+name+'/v/'+version,'');
    for(const file of files)notices.push(await read(path.join(directory,file)),'');
  }
  await includeSource(root,appDir);
  await fs.writeFile(path.join(appDir,'public','licenses','Desktop-libraries.txt'),notices.join('\n'));
}
