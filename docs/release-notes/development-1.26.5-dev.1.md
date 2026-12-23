# Covers and loudness for new music

Windows 1.26.5-dev.1 and Android 0.26.5-dev.1 (124) are test builds.

- Windows now fetches artwork as each playlist download finishes. Startup and library rescans retry missing covers for previously identified playlist tracks. Existing covers take priority. You can play saved audio while the image service is offline.
- Windows measures new songs locally using the player’s built-in decoder. It saves results for later plays and reuses existing measurements. The original audio stays untouched.
- Android now tries a fallback image when a download thumbnail is missing or fails. The Android system decoder continues to provide waveform and silence analysis. Automatic loudness adjustment on Android still needs an existing loudness measurement.

## Try it

1. Download a short recording you’re authorized to save. The cover should appear without a second playlist check. If a cover was missing, reconnect and rescan the library on Windows.
2. On Windows enable **Loudness leveling** and play a new M4A or WebM song. The first play may briefly prepare the song. It should then start at the measured level without asking you to play the original level. Replay uses the saved result.

Windows uses a separate sandbox for measurement. Built-in analysis supports decodable mono and stereo songs of known length up to 20 minutes and 128 MiB. For longer, larger or multichannel recordings, set RESONANCE_ANALYSIS_FFMPEG to the absolute path of a separately installed FFmpeg executable before launching Resonance. Playing at the original level remains available.

## Install

Existing development installations can check **Settings → App updates**. For a first Windows test, extract the ZIP into a separate folder. Its library starts empty. The Android ARM64 test APK updates the current installation in place after confirmation. Keep the existing app installed. Switching back on Android requires a later ordinary build with a higher version code.

Both builds use the isolated development channel. Regular installations stay on their current channel. The matching playlist engine sources and SHA256SUMS.txt accompany each download. Physical Android playback and a full online playlist download have not been verified for this build.
