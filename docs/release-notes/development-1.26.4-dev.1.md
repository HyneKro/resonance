# Sona and local playlist imports

Windows 1.26.4-dev.1 and Android 0.26.4-dev.1 (121) are development builds.

## Try it

1. Enable Sona in Visual settings. Old appearance choices fall back to Sona. The floating controls and your position preferences remain available.
2. In Library, add a music folder and choose **Import playlist**. Pick a CSV, TSV, M3U or M3U8 export or paste one artist – title per line. Review the matches and choose **Create playlist**. The first occurrence of each match stays in order. Missing and ambiguous songs are listed for review. Saved provider IDs can match older tracks, including Video ID columns from YouTube Takeout. A link alone cannot add audio.
3. Play a song saved by an earlier release. Your local audio and playlists remain available. Automatic playlist checks, recording searches for downloads and online music downloads are disabled.
4. Look at Constellation. This build renders its own sky.
5. Existing loudness measurements still work. Android uses its system decoder for new waveforms and silence detection. New Android tracks play without an automatic loudness adjustment. On Windows, new measurements require a separately installed FFmpeg executable. Set the RESONANCE_ANALYSIS_FFMPEG environment variable to its absolute path before launching the player. Manual listening edits remain available.

## Installation

Existing development installations can use Settings → App updates → Check for updates. Ordinary clients stay on the ordinary channel.

For a first Windows test, extract the ZIP into its own folder and launch Resonance.exe. It starts with an empty portable library. Keep the data folder in that test installation private.

On Android, this signed ARM64 APK updates the existing Resonance installation in place. Install it over the app and confirm the system prompt. Do not uninstall. To switch back, install a later approved release with a higher version code.

## Licenses

The original code has an ISC license. Sona, artwork and branding are separate. The packages include dependency notices. On Windows see resources/app/public/licenses and the Electron and Chromium notices beside the executable. On Android open the open-source credits.
