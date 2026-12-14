# Resonance for Windows 1.26.4

- **Import playlists from your files.** Use Library → Add music → Import playlist to match CSV, TSV, M3U or M3U8 exports and pasted titles against your library. Review missing songs, ambiguous matches and duplicates before saving.
- **Review online playlists.** The app includes yt-dlp 2026.12.12. For Spotify and Deezer lists, check the suggested YouTube matches before saving. Only download recordings you have permission to save under the source’s terms and applicable law.
- **Sona is the only companion.** Earlier companion selections fall back to Sona. Constellation uses a new procedural sky.

## Audio changes

The downloader saves available audio-only M4A or WebM streams directly. It skips video-only sources and recordings with no separate audio stream. FLAC conversion is no longer available. Existing music, playlists and measurements stay available. New sound measurements require a separately installed FFmpeg with RESONANCE_ANALYSIS_FFMPEG set to its absolute path.

## Updating

Open Settings → App updates → Check for updates. Choose **Restart & update** when ready. To switch from a development build, use **Install a downloaded ZIP…** with the Windows portable ZIP. For a first installation, extract the complete ZIP before launching Resonance.exe.

## Sources and notices

The separate Resonance-Playlist-Sources ZIP contains the engine sources, notices and build scripts. SHA256SUMS.txt covers that archive and the app download. See the [build guide](https://github.com/HyneKro/resonance/blob/pc-v1.26.4/docs/PLAYLIST-BUILD.md) and [licensing details](https://github.com/HyneKro/resonance/blob/pc-v1.26.4/docs/LICENSING.md). The ISC license applies to original Resonance code. Artwork, branding and third-party components have separate terms.
