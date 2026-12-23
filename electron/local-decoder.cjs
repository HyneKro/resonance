const {WebContentsView}=require('electron');

// A disposable sandbox isolates full-buffer Web Audio decoding from playback.
// Load by local track ID only. No path, node access or file URL goes to the page.
function localDecoder(getUrl){
 return async function decode(_file,{id,duration,size,channels,signal,onProgress}){
  if(!/^[a-f0-9]{24}$/.test(id))throw Error('Missing local track.');
  if(!(duration>0&&duration<=1200)||size>128*1024*1024||channels>2){
   throw Error('This file needs the optional FFmpeg analyzer.');
  }
  signal.throwIfAborted();
  const view=new WebContentsView({webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,backgroundThrottling:false}});
  const page=view.webContents;
  const close=()=>{if(!page.isDestroyed())page.close();};
  let timer,abort;
  try{
   const interrupted=new Promise((_,reject)=>{
    abort=()=>reject(Error('Analysis cancelled.'));
    signal.addEventListener('abort',abort,{once:true});
    timer=setTimeout(()=>reject(Error('Analysis timed out.')),90000);
    page.once('render-process-gone',()=>reject(Error('Audio decoder stopped.')));
   });
   await Promise.race([interrupted,page.loadURL(getUrl()+'/measure.html')]);
   onProgress(.1);
   const result=await Promise.race([interrupted,page.executeJavaScript(
    "import('/pcm-loudness.js').then(m=>m.decodeSong("+JSON.stringify(id)+"))"
   )]);
   onProgress(1);
   return result;
  }finally{
   signal.removeEventListener('abort',abort);clearTimeout(timer);close();
  }
 };
}
module.exports={localDecoder};
