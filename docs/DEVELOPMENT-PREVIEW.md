# Sona and bundled playlist downloads

Windows 1.26.4-dev.2 and Android 0.26.4-dev.2 (122) are development builds.

## Try it

1. Open **Library → Add music**, choose an online playlist, select a destination and review the recordings. Download only material you are allowed to save under the source’s terms and applicable law. Playlist checks contact the selected services. The audio files remain on your device.
2. Windows has Update playlists in the sidebar. On Android use Download a playlist or Library → Add music. Spotify and Deezer provide playlist metadata. Review the proposed YouTube matches before saving.
3. You can also import CSV, TSV, M3U, M3U8 or pasted titles for local matching. This works without an online account.
4. Enable Sona in Visual settings. Earlier appearance settings fall back to Sona. Constellation keeps the procedural sky.

## Download behavior

The player saves available M4A or WebM audio streams without conversion. It skips recordings that only provide combined video and audio. Android Compact prefers streams up to 128 kb/s when available. FLAC conversion and fixed-rate Opus conversion are unavailable. Existing files are unchanged.

Both platforms include yt-dlp 2026.12.12. Engine updates ship with Resonance. Access to a recording can depend on the provider, format, account and region. No success is guaranteed for a particular source.

The earlier local playback changes remain. Windows uses a separately installed FFmpeg for new measurements if RESONANCE_ANALYSIS_FFMPEG is set to its absolute path. Android uses its own decoder for waveforms and silence detection. New Android tracks play without an automatic loudness adjustment. Existing measurements stay available.

## Install

Existing development installations can check Settings → App updates. Ordinary installations stay on their own channel. Windows users should extract a first test ZIP into its own folder. The signed Android ARM64 APK updates the current installation in place after Android confirmation. Do not uninstall. Switching back requires a later ordinary build with a higher version code.

## Source and notices

The Resonance-Playlist-Sources ZIP accompanying each release includes source archives, notices, input checksums, build scripts and a link to the exact Resonance commit. Both release assets are listed in SHA256SUMS.txt. The ISC license applies to original Resonance code. Artwork, branding and third-party components have separate terms.

The desktop engine was tested with an original synthetic recording served locally. Live YouTube downloads and installation on an Android phone have not been verified.
