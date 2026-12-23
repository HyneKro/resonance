import {ProfileReader} from './song-analysis.js';

// Web Audio resamples the decoded track to 48 kHz. K-weight each channel
// independently before summing its energy. Mixing first loses antiphase sound.
const RATE=48000, HOP=RATE/10;
const db=energy=>10*Math.log10(Math.max(1e-10,energy));
const loudness=energy=>-.691+db(energy);
const average=values=>values.reduce((sum,n)=>sum+n,0)/values.length;

function weightedPower(samples,blocks){
 let x1=0,x2=0,y1=0,y2=0,z1=0,z2=0;
 for(let block=0, i=0;block<blocks.length;block++){
  let sum=0;
  for(const end=i+HOP;i<end;i++){
   const x=samples[i];
   // BS.1770 high shelf followed by the RLB high-pass, at 48 kHz.
   const y=1.53512485958697*x-2.69169618940638*x1+1.19839281085285*x2+1.69065929318241*y1-.73248077421585*y2;
   const z=y-2*y1+y2+1.99004745483398*z1-.99007225036621*z2;
   sum+=z*z;
   x2=x1;x1=x;y2=y1;y1=y;z2=z1;z1=z;
  }
  blocks[block]+=sum/HOP;
 }
}

// Estimate intersample peaks at 4x with three windowed sinc phases. Include
// the original samples in the maximum even when the interpolator rings.
const phases=[.25,.5,.75].map(offset=>{
 const weights=Array.from({length:16},(_,i)=>{
  const x=Math.PI*(i-7-offset);
  return Math.sin(x)/x*(.42+.5*Math.cos(x/8)+.08*Math.cos(x/4));
 });
 const gain=weights.reduce((a,b)=>a+b,0);
 return weights.map(w=>w/gain);
});
function peakOf(samples){
 let peak=0;
 for(let i=0;i<samples.length;i++)peak=Math.max(peak,Math.abs(samples[i]));
 for(const weights of phases){
  for(let i=-7;i<samples.length-7;i++){
   let value=0;
   for(let j=0;j<16;j++)value+=weights[j]*(samples[i+j]??0);
   peak=Math.max(peak,Math.abs(value));
  }
 }
 return peak;
}

export function measurePcm(channels, rate){
 const count=channels[0]?.length;
 if(rate!==RATE||!(count>=HOP)||channels.length>2||channels.some(s=>s.length!==count))throw Error('Unsupported audio format.');
 const reader=new ProfileReader(count/RATE);
 const blocks=new Float64Array(Math.floor(count/HOP));
 let peak=0;
 for(const samples of channels){
  weightedPower(samples,blocks);
  peak=Math.max(peak,peakOf(samples));
 }
 if(!Number.isFinite(peak))throw Error('Invalid audio samples.');
 // 400 ms windows at 75% overlap. Apply the absolute gate first, then
 // discard energy more than 10 LU below the preliminary integrated result.
 const powers=[];
 for(let i=3;i<blocks.length;i++){
  const power=(blocks[i-3]+blocks[i-2]+blocks[i-1]+blocks[i])/4;
  if(loudness(power)>=-70)powers.push(power);
 }
 if(powers.length){
  const gate=average(powers)/10;
  reader.integrated=loudness(average(powers.filter(p=>p>=gate)));
 }
 reader.peak=db(peak*peak);
 // Retain the same compact timeline used for silence trims and the visuals.
 const [left,right=left]=channels;
 for(let start=0;start<count;start+=HOP){
  const end=Math.min(start+HOP,count),length=end-start;
  let sum=0,maximum=0,crossings=0,prev=0;
  for(let i=start;i<end;i++){
   const sample=(left[i]+right[i])*.5;
   sum+=(left[i]*left[i]+right[i]*right[i])*.5;
   maximum=Math.max(maximum,Math.abs(left[i]),Math.abs(right[i]));
   if(i>start&&(prev<0)!==(sample<0))crossings++;
   prev=sample;
  }
  reader.current={time:start/RATE,rms:db(sum/length),peak:db(maximum*maximum),texture:Math.min(1,8*crossings/length)};
  reader.flush();
 }
 reader.duration=count/RATE;
 return {...reader.finish(),method:'Local Web Audio · K-weighted loudness and estimated 4× peak'};
}

export async function decodeSong(id){
 const response=await fetch('/audio/'+encodeURIComponent(id),{cache:'no-store'});
 if(!response.ok)throw Error('Audio unavailable.');
 const decoder=new OfflineAudioContext(1,1,RATE);
 const audio=await decoder.decodeAudioData(await response.arrayBuffer());
 return measurePcm(Array.from({length:audio.numberOfChannels},(_,c)=>audio.getChannelData(c)),audio.sampleRate);
}
