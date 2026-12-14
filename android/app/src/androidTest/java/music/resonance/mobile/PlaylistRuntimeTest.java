package music.resonance.mobile;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;

@RunWith(AndroidJUnit4.class)
public class PlaylistRuntimeTest {
    @Test public void signedBundleRunsWithoutAnAccountOrNetwork() throws Exception {
        ResonanceApp app=(ResonanceApp)InstrumentationRegistry.getInstrumentation().getTargetContext().getApplicationContext();
        DownloaderTools engine=new DownloaderTools(app);
        engine.initialize();
        DownloaderTools.Request request=new DownloaderTools.Request("https://www.youtube.com/watch?v=Sona1234567");
        request.addOption("--list-extractors");
        assertTrue(engine.execute(request,"list",null).getOut().length()>0);
        assertEquals(DownloaderTools.VERSION,app.library.setting("downloadTools").getString("version"));
    }
}
