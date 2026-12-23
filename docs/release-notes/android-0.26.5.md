# Resonance for Android 0.26.5-preview

**Playlist covers have a fallback.** When a download has no usable thumbnail, Resonance can fetch another image for the same video. It keeps existing covers and can recover missing images when you reconnect. Saved audio stays playable offline.

## Updating

Use **Settings → App updates** and confirm installation when Android asks. The ARM64 APK (version code 125) updates the existing app in place. Keep it installed to preserve your music and settings.

To try the change, download a playlist song you have permission to save. Check the cover, then reopen the library offline to see the saved image.

## Audio and testing

Android still uses the system decoder for waveforms and silence detection. Songs with saved loudness measurements retain automatic leveling. New songs without measurements play at their original level.

This release includes matching playlist engine sources and SHA256SUMS.txt. It passed automated checks. Physical Android playback and a complete live YouTube playlist download remain unverified.

See the [build guide](https://github.com/HyneKro/resonance/blob/android-v0.26.5-preview/docs/PLAYLIST-BUILD.md) and [licensing details](https://github.com/HyneKro/resonance/blob/android-v0.26.5-preview/docs/LICENSING.md). The ISC license applies to original Resonance code. Artwork, branding and third-party components have separate terms.
