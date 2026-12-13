package music.resonance.mobile;

// Media3 may already expose the new item's time when the outgoing item is accounted for.
final class ListeningProgress {
    private String id = "";
    private long positionMs = -1;
    private long durationMs;

    void start(String track) {
        id = track;
        positionMs = -1;
        durationMs = 0;
    }

    void sample(String track, long position, long duration) {
        if (!id.equals(track)) return;
        if (position >= 0) positionMs = position;
        if (duration > 0) durationMs = duration;
    }

    double seconds() { return positionMs / 1000d; }

    boolean qualifies(double elapsed) {
        return elapsed >= Math.min(30, Math.max(1, durationMs > 0 ? durationMs / 2000d : 30));
    }
}
