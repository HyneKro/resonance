# Resonance for Android 0.26.4-preview

- **Import playlists from your files.** Use Library → Add music → Import playlist to match CSV, TSV, M3U or M3U8 exports and pasted titles against your library. Review missing songs, ambiguous matches and duplicates before saving.
- **Review online playlists.** The app includes yt-dlp 2026.12.12. For Spotify and Deezer lists, check the suggested YouTube matches before saving. Only download recordings you have permission to save under the source’s terms and applicable law.
- **Sona is the only companion.** Earlier companion selections fall back to Sona. Constellation uses a new procedural sky.

## Audio changes

The downloader saves available audio-only M4A or WebM streams directly. Compact mode prefers streams up to 128 kb/s when available. It skips recordings with no separate audio stream. Fixed-rate Opus conversion is no longer available. Android handles waveforms and silence detection. Existing loudness measurements still work. New tracks play without automatic loudness adjustment.

## Updating

Open Settings → App updates → Check for updates, then confirm installation in Android. This signed ARM64 APK uses versionCode 123. To switch from a development build, install the APK over the existing app. **Do not uninstall.** This preserves the app’s music and settings.

## Sources and notices

The separate Resonance-Playlist-Sources ZIP contains the engine sources, notices and build scripts. SHA256SUMS.txt covers that archive and the app download. See the [build guide](https://github.com/HyneKro/resonance/blob/android-v0.26.4-preview/docs/PLAYLIST-BUILD.md) and [licensing details](https://github.com/HyneKro/resonance/blob/android-v0.26.4-preview/docs/LICENSING.md). The ISC license applies to original Resonance code. Artwork, branding and third-party components have separate terms.
