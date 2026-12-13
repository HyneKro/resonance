// An on-demand view of existing counters. Never infer a session or date from lastPlayed.
const positive=n=>Number.isFinite(n)&&n>0?n:0;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const colors=['#c5a5ff','#83d9ff','#80e3c2','#ffcc89','#ff94ba','#635f77'];
const time=s=>{
 const h=Math.floor(s/3600),m=Math.floor(s%3600/60);
 return h?`${h.toLocaleString()}h ${m}m`:m?`${m} min`:`${Math.max(1,Math.floor(s))} sec`;
};
const plays=n=>`${n.toLocaleString()} ${n===1?'play':'plays'}`;

function group(songs,name){
 const groups=new Map();
 for(const song of songs){
  const label=name(song),key=label.toLowerCase();
  if(!groups.has(key))groups.set(key,{name:label,seconds:0,ids:[]});
  const item=groups.get(key);
  item.seconds+=song.seconds;
  item.ids.push(song.id);
 }
 return [...groups.values()].sort((a,b)=>b.seconds-a.seconds);
}

export function listeningStats(tracks){
 const available=tracks.filter(t=>t.available!==false);
 const songs=available.filter(t=>positive(t.listenedSeconds)).map(t=>({
  id:t.id,name:t.title||'Untitled',artist:t.artist?.trim()||'Unknown artist',
  genre:t.genre?.split(/[,;]/).map(g=>g.trim()).find(Boolean)||'Unclassified',
  seconds:t.listenedSeconds,plays:positive(t.plays)
 })).sort((a,b)=>b.seconds-a.seconds);
 return {
  total:available.length,seconds:songs.reduce((s,t)=>s+t.seconds,0),
  plays:available.reduce((s,t)=>s+positive(t.plays),0),
  songs,artists:group(songs,t=>t.artist),genres:group(songs,t=>t.genre)
 };
}

export function mountListeningStats(root,tracks,play,initial='songs'){
 const {total,seconds,songs,artists,genres,plays:count}=listeningStats(tracks);
 root.classList.add('listening-stats');
 if(!seconds){
  root.innerHTML=`<div class="stats-empty"><h3>Your listening starts here</h3><p>Play some music to see your most listened-to songs, artists and genres. This view uses the listening time saved on this device.</p></div>`;
  return;
 }
 const slices=genres.slice(0,5);
 if(genres.length>5)slices.push({name:'Other genres',seconds:genres.slice(5).reduce((s,g)=>s+g.seconds,0)});
 let start=0;
 const stops=slices.map(({seconds:s},i)=>{
  const end=start+s/seconds*100,stop=`${colors[i]} ${start}% ${end}%`;
  start=end;return stop;
 });
 const top=songs.slice(0,25).map(s=>s.id);
 root.innerHTML=`<section class="stats-summary">
  <div class="stats-disc" style="--slices:conic-gradient(${stops.join(',')})"><div><strong>${time(seconds)}</strong><span>Time listened</span></div></div>
  <div class="stats-breakdown"><h3>Time by genre</h3>
   ${slices.map((g,i)=>`<div style="--swatch:${colors[i]}"><span title="${esc(g.name)}">${esc(g.name)}</span><b>${time(g.seconds)}</b><small>${g.seconds/seconds<.01?'&lt;1':Math.round(g.seconds/seconds*100)}%</small></div>`).join('')}
  </div>
  <div class="stats-totals"><span><b>${count.toLocaleString()}</b>Plays</span><span><b>${songs.length.toLocaleString()} / ${total.toLocaleString()}</b>Songs heard</span><span><b>${artists.length.toLocaleString()}</b>Artist credits</span></div>
 </section>
 <div class="stats-heading"><h3>Most listened to</h3><button class="primary" data-stats-top>▶ Play top ${top.length}</button></div>
 <div class="stats-switch" role="group" aria-label="Rank by listening time"><button data-rank="songs">Songs</button><button data-rank="artists">Artists</button><button data-rank="genres">Genres</button></div>
 <ol class="stats-ranking"></ol>
 <p class="stats-note">All-time listening on this device for available music. Each song counts toward its full artist credit and first genre. Choose a row to play its music.</p>`;
 root.querySelector('[data-stats-top]').onclick=()=>play(top);
 const buttons=root.querySelectorAll('[data-rank]'),ranking=root.querySelector('ol');
 function select(key){
  const items={songs,artists,genres}[key].slice(0,10);
  for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.rank===key));
  ranking.innerHTML=items.map((item,i)=>{
   const detail=item.ids?`${item.ids.length} ${item.ids.length===1?'song':'songs'}`:`${item.artist} · ${plays(item.plays)}`;
   return `<li><button aria-label="Play ${esc(item.name)} · ${esc(detail)} · ${time(item.seconds)}">
    <span>${String(i+1).padStart(2,'0')}</span><span><b>${esc(item.name)}</b><small>${esc(detail)}</small>
    <i style="width:${100*item.seconds/items[0].seconds}%"></i></span>
    <time>${time(item.seconds)}</time><span aria-hidden="true">▶</span></button></li>`;
  }).join('');
  ranking.querySelectorAll('button').forEach((button,i)=>{
   button.onclick=()=>play(items[i].ids||[...top.slice(i),...top.slice(0,i)]);
  });
 }
 for(const button of buttons)button.onclick=()=>select(button.dataset.rank);
 select(initial);
}
