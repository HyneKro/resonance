# Listening stats, better search and longer queues

Windows 1.26.3-dev.6 and Android 0.26.3-dev.6 are development builds.

- **Library → Listening stats** shows all-time listening time, plays and songs heard for the music available on this device. Choose a song, artist credit or genre to play from the rankings, or play up to 25 of your most listened-to songs. The chart counts each song under its first genre and uses the listening counters already saved locally.
- **Library and Queue** now understand words in any order, accents, quoted phrases and the filters `artist:`, `title:`, `album:` and `genre:`. Try `artist:"Maya Vale" light` with a name from your library.
- **Queue** searches beyond the displayed rows. On Windows, use Play next in filtered results to move an upcoming song without restarting playback. Find playing clears the query. On Android, search Up next and History separately. Large queues load in batches of 60 rows.
- **Playback and browsing** show useful resume times on long mixes. Windows respects saved playlist order. Android keeps genre filters when browsing a source, playlist or favorites, uses a more legible sheet background and protects the outgoing mix's position and play threshold during a track change.

In an existing development installation use Settings → App updates → Check for updates. First-time Windows testers should extract to a separate portable folder. The Android ARM64 APK uses versionCode 119 and the existing signing identity. It updates the installed app in place and preserves its data. Do not uninstall. Ordinary releases and the live download buttons remain unchanged.

## Verification

584 shared tests and 154 Android JVM tests passed. Both Android variants and the device-test APK compiled. Lint reported nine warnings and no errors. An offscreen review covered 70 Windows and simulated phone screens, including long queue searches, filtering, playback from statistics and a small-screen layout. Startup, rapid skips and a 3,000-song Constellation were also checked.

The startup dependency checks passed on the extracted ZIP and APK. A clean Windows launch reached the welcome screen, and the frozen Windows updater validated all 661 files. The Android package and signing certificate match the previous development build. No physical Android device was tested.
