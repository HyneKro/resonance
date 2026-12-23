# Resonance for Windows 1.26.5

- **Covers appear after download.** Resonance fetches artwork when a playlist song finishes downloading. Startup and library rescans retry missing images for tracks with a known video ID. Existing covers stay in place. You can keep listening if the image service is offline.
- **New songs can play at the measured level again.** The player can measure loudness locally with its built-in decoder. It saves results for later plays and keeps your previous measurements. Your audio files stay untouched.

## Updating

Open **Settings → App updates**, select **Check for updates** and choose **Restart & update** when ready. Keep your existing library. There is no need to download the music again.

To check the fix, enable **Loudness leveling** and play a newly downloaded M4A or WebM song. The first play may take a few seconds to prepare. The cover should appear without a second playlist check. If a cover is still missing, reconnect and rescan your library.

## Measurement limits

Built-in analysis supports decodable mono and stereo recordings with a known duration up to 20 minutes and a file size up to 128 MiB. For longer, larger or multichannel recordings, set RESONANCE_ANALYSIS_FFMPEG to the absolute path of a separately installed FFmpeg executable before opening Resonance. Playing at the original level remains available.

The release includes matching playlist engine sources and SHA256SUMS.txt. The packaged downloader was tested with a controlled source. A complete live YouTube playlist download remains unverified.

See the [build guide](https://github.com/HyneKro/resonance/blob/pc-v1.26.5/docs/PLAYLIST-BUILD.md) and [licensing details](https://github.com/HyneKro/resonance/blob/pc-v1.26.5/docs/LICENSING.md). The ISC license applies to original Resonance code. Artwork, branding and third-party components have separate terms.
