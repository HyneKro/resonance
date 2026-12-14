package music.resonance.mobile;

import android.content.Context;
import android.media.AudioFormat;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.net.Uri;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.function.BooleanSupplier;
import java.util.function.DoubleConsumer;
import org.json.JSONObject;

/** Decode only the selected local audio track, one buffer at a time. */
final class LocalDecoder {
    static JSONObject analyze(Context context,Uri uri,double duration,BooleanSupplier cancelled,DoubleConsumer progress) throws IOException {
        if(!"content".equals(uri.getScheme())&&!"file".equals(uri.getScheme()))throw new IOException("Choose a local audio file.");
        MediaExtractor extractor=new MediaExtractor();
        MediaCodec codec=null;
        try{
            extractor.setDataSource(context,uri,null);
            MediaFormat track=null;
            for(int i=0;i<extractor.getTrackCount();i++){
                MediaFormat candidate=extractor.getTrackFormat(i);
                String mime=candidate.getString(MediaFormat.KEY_MIME);
                if(mime!=null&&mime.startsWith("audio/")){
                    track=candidate;extractor.selectTrack(i);break;
                }
            }
            if(track==null)throw new IOException("No supported audio track.");
            int rate=track.getInteger(MediaFormat.KEY_SAMPLE_RATE);
            int channels=track.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
            int encoding=AudioFormat.ENCODING_PCM_16BIT;
            codec=MediaCodec.createDecoderByType(track.getString(MediaFormat.KEY_MIME));
            codec.configure(track,null,null,0);
            codec.start();
            MediaCodec.BufferInfo info=new MediaCodec.BufferInfo();
            SongProfile profile=new SongProfile(duration);
            boolean ended=false;
            long last=0,deadline=System.nanoTime()+900_000_000_000L;
            while(true){
                if(cancelled.getAsBoolean())throw new IOException("Analysis interrupted.");
                if(System.nanoTime()>deadline)throw new IOException("Analysis timed out.");
                if(!ended){
                    int index=codec.dequeueInputBuffer(5000);
                    if(index>=0){
                        ByteBuffer input=codec.getInputBuffer(index);
                        if(input==null)throw new IOException("Missing decoder buffer.");
                        int length=extractor.readSampleData(input,0);
                        ended=length<0;
                        codec.queueInputBuffer(index,0,Math.max(0,length),ended?0:extractor.getSampleTime(),ended?MediaCodec.BUFFER_FLAG_END_OF_STREAM:0);
                        if(!ended)extractor.advance();
                    }
                }
                int out=codec.dequeueOutputBuffer(info,5000);
                if(out==MediaCodec.INFO_OUTPUT_FORMAT_CHANGED){
                    MediaFormat format=codec.getOutputFormat();
                    rate=format.getInteger(MediaFormat.KEY_SAMPLE_RATE);
                    channels=format.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
                    encoding=format.getInteger(MediaFormat.KEY_PCM_ENCODING,AudioFormat.ENCODING_PCM_16BIT);
                }
                if(out<0)continue;
                try{
                    if(info.size>0&&(info.flags&MediaCodec.BUFFER_FLAG_CODEC_CONFIG)==0){
                        ByteBuffer pcm=codec.getOutputBuffer(out);
                        if(pcm==null||channels<1||channels>32||rate<1000||rate>768000)throw new IOException("Unsupported audio format.");
                        boolean floating=encoding==AudioFormat.ENCODING_PCM_FLOAT;
                        if(!floating&&encoding!=AudioFormat.ENCODING_PCM_16BIT)throw new IOException("Unsupported PCM format.");
                        pcm.position(info.offset).limit(info.offset+info.size);
                        pcm.order(ByteOrder.nativeOrder());
                        while(pcm.remaining()>=channels*(floating?4:2)){
                            double mono=0,peak=0;
                            for(int c=0;c<channels;c++){
                                double sample=floating?pcm.getFloat():pcm.getShort()/32768.0;
                                if(!Double.isFinite(sample))sample=0;
                                mono+=sample;peak=Math.max(peak,Math.abs(sample));
                            }
                            profile.sample(mono/channels,peak,rate);
                        }
                        long now=System.nanoTime();
                        if(now-last>1_000_000_000L){last=now;progress.accept(profile.progress(duration));}
                    }
                }finally{codec.releaseOutputBuffer(out,false);}
                if((info.flags&MediaCodec.BUFFER_FLAG_END_OF_STREAM)!=0)break;
            }
            JSONObject result=profile.finishPcm(rate);
            if(result.optDouble("duration")<.1)throw new IOException("No decodable audio found.");
            return result;
        }finally{
            try{if(codec!=null)codec.release();}finally{extractor.release();}
        }
    }
}
