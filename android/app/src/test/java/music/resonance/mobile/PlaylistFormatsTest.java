package music.resonance.mobile;
import org.junit.Test;
import static org.junit.Assert.*;

public class PlaylistFormatsTest {
    @Test public void normalQualitySelectsOnlySupportedAudioStreams(){
        DownloaderTools.Request req=new DownloaderTools.Request("fixture");
        Downloads.audioOptions(req,"original");
        assertEquals("bestaudio[ext=m4a]/bestaudio[ext=webm]",req.options.get(1));
        assertFalse(req.options.contains("-x"));
        assertTrue(req.options.contains("never"));
    }
    @Test public void compactPrefersLowerBitratesAndHasAnAudioOnlyFallback(){
        DownloaderTools.Request req=new DownloaderTools.Request("fixture");
        Downloads.audioOptions(req,"compact");
        assertTrue(req.options.get(1).startsWith("bestaudio[abr<=128]"));
        assertTrue(req.options.get(1).endsWith("bestaudio[ext=webm]"));
    }
}
