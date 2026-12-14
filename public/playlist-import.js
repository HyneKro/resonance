// Exports are untrusted text, never commands, file access requests or media URLs.
export const MAX_EXPORT_BYTES=2*1024*1024;
const key=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const namePart=s=>key(String(s||'').split(/[\\/]/).pop().replace(/\.(mp3|wav|flac|aac|ogg|m4a|opus|webm|aiff|alac|wma)$/i,''));
function csvRows(text,sep){
 const rows=[];let row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(c==='"'){
   if(quoted&&text[i+1]==='"'){cell+='"';i++;}
   else if(quoted||!cell)quoted=!quoted;
   else cell+=c;
  }else if(!quoted&&(c===sep||c==='\n')){
   row.push(cell.trim());cell='';
   if(row.length>256)throw Error('Too many columns in this export.');
   if(c==='\n'){rows.push(row);row=[];if(rows.length>10001)throw Error('Choose a playlist of up to 10,000 songs.');}
  }else cell+=c;
 }
 if(quoted)throw Error('An export field is missing its closing quote.');
 if(row.length||cell)rows.push([...row,cell.trim()]);
 return rows;
}
export function readPlaylist(text){
 if(typeof text!=='string'||text.length>MAX_EXPORT_BYTES||new TextEncoder().encode(text).length>MAX_EXPORT_BYTES||text.includes('\0'))throw Error('Choose a UTF-8 playlist up to 2 MB.');
 text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim();
 if(!text)throw Error('This playlist is empty.');
 const first=text.split('\n',1)[0],sep=['\t',';',','].find(c=>first.includes(c));
 const rows=[];
 if(sep&&!first.startsWith('#')&&first.split(sep).some(cell=>
   /^(track name|track title|song|name|title|titre|track|song title|artist|video ?id|youtube id|track uri|spotify (uri|id|track id)|deezer (track )?id)$/i.test(cell.trim().replace(/^"|"$/g,'')))){
  const [header,...data]=csvRows(text,sep),columns=header.map(key);
  const index=(...names)=>columns.findIndex(v=>names.includes(v));
  const title=index('track name','track title','song','name','title','titre','track','song title');
  const artist=index('artist','artist name','artist name(s)','artist(s)','artists','artiste','artist names','channel name');
  const video=index('video id','videoid','youtube id');
  const spotify=index('track uri','spotify uri','spotify id','spotify track id');
  const deezer=index('deezer id','deezer track id');
  if([title,video,spotify,deezer].every(i=>i<0))throw Error('Include a Title or Track Name column in your export.');
  for(const item of data){
   if(!item.some(Boolean))continue;
   rows.push({title:item[title]||'',artist:item[artist]||'',youtubeId:item[video],spotifyId:item[spotify]?.replace(/^spotify:track:/,''),deezerId:item[deezer]});
  }
 }else{
  let meta='';
  for(const line of text.split('\n')){
   const raw=line.trim();
   if(/^#EXTINF:/i.test(raw))meta=raw.slice(raw.indexOf(',')+1);
   if(!raw||raw.startsWith('#'))continue;
   const remote=/^[a-z][a-z0-9+.-]*:\/\//i.test(raw);
   const file=remote?'':namePart(raw);
   const label=meta||(remote?'':/[\\/]/.test(raw)||/\.[a-z0-9]{2,5}$/i.test(raw)?file:raw);
   const parts=label.match(/^(.+?) [-–—] (.+)$/);
   const id=raw.match(/^https?:\/\/(?:(?:www|music)\.)?(?:youtube\.com\/watch\?(?:\S+&)?v=|youtu\.be\/)([\w-]{11})(?:[?&#]|$)/i);
   rows.push({title:parts?.[2]||label,artist:parts?.[1]||'',file,youtubeId:id?.[1]});
   meta='';
   if(rows.length>10000)throw Error('Choose a playlist of up to 10,000 songs.');
  }
 }
 if(!rows.length||rows.length>10000)throw Error('Choose a playlist with 1 to 10,000 songs.');
 return rows;
}
export function matchPlaylist(text,tracks){
 const idx=new Map(),rows=readPlaylist(text),used=new Set(),tracksFound=[],missing=[];
 function add(k,id){if(!idx.has(k))idx.set(k,id);else if(idx.get(k)!==id)idx.set(k,null);}
 const providers=['youtubeId','spotifyId','deezerId'];
 for(const t of tracks){
  if(!t.id||t.available===false||t.available===0)continue;
  for(const field of providers)if(t[field])add(field+':'+(field==='spotifyId'?String(t[field]).replace(/^spotify:track:/,''):t[field]),t.id);
  if(t.originalYoutubeId)add('youtubeId:'+t.originalYoutubeId,t.id);
  const title=key(t.title),artist=key(t.artist),file=namePart(t.fileName||t.path);
  if(title){add('title:'+title,t.id);if(artist)add(JSON.stringify([title,artist]),t.id);}
  if(file)add('file:'+file,t.id);
 }
 let duplicates=0;
 for(const row of rows){
  const title=key(row.title),artist=key(row.artist);
  let id;
  for(const field of providers)if(row[field]&&(id=idx.get(field+':'+row[field])))break;
  if(!id&&title)id=idx.get(artist?JSON.stringify([title,artist]):'title:'+title);
  if(!id&&row.file)id=idx.get('file:'+row.file);
  if(!id){missing.push([row.artist,row.title||row.youtubeId||row.spotifyId||row.deezerId].filter(Boolean).join(' — ').slice(0,120)||'Unknown track');continue;}
  if(used.has(id)){duplicates++;continue;}
  used.add(id);tracksFound.push(id);
 }
 return {tracks:tracksFound,total:rows.length,duplicates,missing};
}

// The app supplies its own dialog, local picker and playlist storage API.
export function importPlaylist({show,pick,tracks,save}){
 show('<div class="stack"><p>Match a playlist to songs already in your library. Import an M3U, M3U8 or CSV export, or paste one artist – title per line. No audio is downloaded.</p>'+
 '<button type="button" class="secondary" id="list-file">Choose playlist file</button>'+
 '<label class="field">Playlist name<input id="list-name" maxlength="100" placeholder="Imported playlist"></label>'+
 '<label class="field">Songs<textarea id="list-text" rows="5" spellcheck="false" placeholder="Artist – Title" style="width:100%;font:inherit;background:transparent;color:inherit;border:1px solid currentColor;border-radius:8px;padding:10px;box-sizing:border-box"></textarea></label>'+
 '<p role="status" id="list-result" style="overflow-wrap:anywhere;white-space:pre-line"></p><button class="primary" id="list-save">Review matches</button></div>');
 const at=id=>document.getElementById('list-'+id),name=at('name'),input=at('text'),file=at('file'),accept=at('save'),status=at('result');
 let found;
 function clear(){found=null;accept.textContent='Review matches';status.textContent='';}
 input.oninput=clear;
 function review(){
  clear();
  try{
   const result=matchPlaylist(input.value,tracks());
   status.textContent=result.tracks.length+' of '+result.total+' matched in playlist order. '+result.duplicates+' repeats skipped.'+
    (result.missing.length?'\nMissing or ambiguous ('+result.missing.length+')\n'+result.missing.slice(0,8).join('\n')+(result.missing.length>8?'\n…':''):'');
   if(result.tracks.length){found=result.tracks;accept.textContent='Create playlist';}
   else status.textContent+='\nAdd a local music folder first or check the exported titles.';
  }catch(error){status.textContent=error.message;}
 }
 file.onclick=async()=>{
  file.disabled=true;
  try{
   const data=await pick();if(!data||data.cancelled||!input.isConnected)return;
   input.value=data.text;if(!name.value&&data.name)name.value=data.name.replace(/\.[^.]+$/,'').slice(0,100);
   review();
  }catch(error){status.textContent=error.message;}
  finally{file.disabled=false;}
 };
 accept.onclick=async()=>{
  if(!found){review();return;}
  accept.disabled=file.disabled=input.disabled=true;
  try{await save({name:name.value.trim()||'Imported playlist',tracks:found});}
  catch(error){status.textContent=error.message;accept.disabled=file.disabled=input.disabled=false;}
 };
}
export function desktopPlaylistFile(){
 return new Promise((resolve,reject)=>{
  const picker=document.createElement('input');picker.type='file';picker.accept='.csv,.tsv,.txt,.m3u,.m3u8';
  picker.oncancel=()=>resolve(null);
  picker.onchange=async()=>{
   try{const file=picker.files[0];if(!file)return resolve(null);
    if(file.size>MAX_EXPORT_BYTES)throw Error('Choose a playlist up to 2 MB.');
    resolve({text:await file.text(),name:file.name});
   }catch(error){reject(error);}
  };
  picker.click();
 });
}
