// Library and queue queries share a grammar. Build the matcher once per input.
const fold=value=>String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
 .toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑‒–—]/g,'-').replace(/\s+/g,' ').trim();
const fields=['title','artist','album','genre','rawTitle','channel'];
const cache=new WeakMap();

function searchable(track){
 // Track edits can update the existing object in place.
 let doc=cache.get(track);
 if(!doc||fields.some(key=>doc.original[key]!==track[key])){
  doc={original:{}};
  for(const key of fields){doc.original[key]=track[key];doc[key]=fold(track[key]);}
  doc.any=fields.map(key=>doc[key]).filter(Boolean).join(' ');
  cache.set(track,doc);
 }
 return doc;
}

export function songMatcher(query){
 const terms=[];
 for(const [,key,phrase,word] of fold(query).matchAll(/(?:(title|artist|album|genre):)?(?:"([^"]*)"?|(\S+))/g)){
  const value=(phrase??word).trim();
  if(value)terms.push([key||'any',value]);
 }
 if(!terms.length)return ()=>true;
 return track=>{
  const doc=searchable(track);
  return terms.every(([field,value])=>doc[field].includes(value));
 };
}

// Index once. Playlist and queue order come from the supplied IDs, never the library sort.
export function tracksById(tracks){
 return new Map(tracks.map(track=>[track.id,track]));
}

export function playlistTracks(tracks,ids){
 const byId=tracksById(tracks);
 return ids.map(id=>byId.get(id)).filter(t=>t&&t.available!==false);
}

export function mixPosition(track){
 const seconds=Number(track?.position);
 return track?.kind==='mix'&&seconds>10&&seconds<track.duration-15?seconds:0;
}
