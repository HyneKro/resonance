package music.resonance.mobile;

import org.junit.Test;
import static org.junit.Assert.*;

public class ListeningProgressTest {
    @Test public void movingToShortSongPreservesMixPositionAndPlayThreshold() {
        ListeningProgress progress = new ListeningProgress();
        progress.start("mix");
        progress.sample("mix", 1234567, 3600000);
        progress.sample("next", 0, 8000);
        assertEquals(1234.567, progress.seconds(), 0.0001);
        assertFalse(progress.qualifies(8));
        assertTrue(progress.qualifies(30));
        progress.start("next");
        assertTrue(progress.seconds() < 0);
        progress.sample("next", 4000, 8000);
        assertTrue(progress.qualifies(4));
    }

    @Test public void seeksCanMoveBackAndMissingDurationDoesNotEraseKnownLength() {
        ListeningProgress progress = new ListeningProgress();
        progress.start("song");
        progress.sample("song", 11000, 20000);
        progress.sample("song", 3000, -1);
        assertEquals(3, progress.seconds(), 0);
        assertTrue(progress.qualifies(10));
        assertFalse(progress.qualifies(9));
    }
}
