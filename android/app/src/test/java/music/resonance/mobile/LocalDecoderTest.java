package music.resonance.mobile;
import org.junit.Test;
import static org.junit.Assert.*;
import org.json.JSONObject;

public class LocalDecoderTest {
    @Test public void capturesTimingAndPeaksWithoutInventingLoudness() throws Exception {
        SongProfile p=new SongProfile(6.05);
        for(int i=0;i<60500;i++){
            double sample=i<20000||i>=40000?0:0.5*Math.sin(Math.PI*i/10);
            p.sample(sample,Math.abs(sample),10000);
        }
        JSONObject profile=p.finishPcm(10000);
        assertEquals(6.05,profile.getDouble("duration"),.001);
        assertEquals(-6.02,profile.getDouble("samplePeakDb"),.01);
        assertTrue(profile.isNull("integratedLufs"));
        assertTrue(profile.isNull("truePeakDb"));
        assertEquals(1,SongProfile.gain(profile,true),0);
        assertTrue(profile.getJSONArray("timeline").length()>=6);
        assertTrue(profile.getJSONObject("trim").getDouble("start")>0);
    }
}
