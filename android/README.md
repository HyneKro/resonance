# Resonance for Android

This Android development build is **0.26.4-dev.2** (versionCode 122). It uses native Media3 playback and a touch interface. The download page below tracks the ordinary channel.

**[Download the latest APK](https://hynekro.github.io/resonance/)** and install it over the existing app. The package ID and signing identity must stay unchanged. Uninstalling deletes private app music and data; an update does not require uninstalling.

## Everyday use

- **Library** opens your music. Tap a song's cover or title to play; tap the playing song in the bottom player for details.
- In Library, add a music folder and choose **Import playlist**. Pick a CSV, TSV, M3U or M3U8 export or paste one artist – title per line. Review the matches and choose **Create playlist**. The first occurrence of each match stays in order. Missing and ambiguous songs are listed for review. Saved provider IDs can match older tracks, including Video ID columns from YouTube Takeout. For online sources use Download a playlist.
- **Visualizer**, **Constellation** and **Music only** are three separate views. Visual settings appear only with the Visualizer. One-finger swipes rotate the scene; settings sliders require a deliberate sideways drag, so vertical scrolling does not change a value accidentally.
- **Music only** presents a still listening edition with cover colors, genre-sensitive typography and layered artwork. Compact phones get a tighter layout around the existing player. No continuous graphics or extra artwork downloads are added. See [the design guide](../docs/MUSIC-ONLY.md).
- **Lyrics** in Visualizer lights up when matching line timestamps are available. Tap it for animated lyrics. Seeking and Bluetooth visual sync are respected; lyrics remain available offline after lookup. Text-only results stay in Behind the sound. Lyrics timing provides per-song offsets and timed-lyrics import/export; words fill smoothly when real word timestamps include their duration. Line-only lyrics use an approximate phrase sweep, with palette-colored glow and a dark backing. The optional recognition tool has been removed ([guide](../docs/LYRICS.md)). Lyrics availability depends on the catalogue and recording; unsupported versions are not given invented timestamps.
- Existing loudness measurements still work. Android uses its system decoder for new waveforms and silence detection. New Android tracks play without an automatic loudness adjustment.
- Playback runs in a native background service. Lock-screen and notification controls provide transport controls; hardware volume buttons adjust music. Samsung's battery restrictions can affect prolonged background work. Screen-off listening help links to system settings without changing restrictions automatically.
- **App updates** checks for new APKs. Automatic downloads use unmetered Wi-Fi by default. Installation always uses Android's confirmation screen.

The current polish pass improves readable sheets, consistent transport icons, compact-phone and landscape layouts, preserved edits/focus during panel refreshes, and Constellation label reuse. Version-specific changes are in [release notes](../docs/release-notes/).

## Phone defaults and storage

Balanced detail (now adapting its resolution under sustained load), 60 FPS, HDR off and Sona off are the mobile defaults. 30 FPS, 120 FPS and match-display options are available, but the actual frame rate depends on Android/WebView, the device refresh setting, GPU load and temperature. HDR is a capability-dependent WebView request, not a guarantee of HDR output.

Local playback keeps the original files intact. Existing downloaded audio can still play. Open **Library → Add music**, choose an online playlist, select a destination and review the recordings. Download only material you are allowed to save under the source’s terms and applicable law. Playlist checks contact the selected services. The audio files remain on your device. The player saves available M4A or WebM audio streams without conversion. It skips recordings that only provide combined video and audio. Android Compact prefers streams up to 128 kb/s when available. FLAC conversion and fixed-rate Opus conversion are unavailable. Existing files are unchanged.

Artwork is cached locally. Settings lists audio, artwork and app storage. Clearing the artwork cache preserves your songs.


## Verification and device checks

Native unit tests, Android lint and both ABI builds run through the build script below. Shared web regressions and isolated browser previews cover touch gestures, menus, saved state and representative phone layouts. Browser simulations are not physical Android device tests.

Before treating a preview as fully device-verified, check:

1. AAC/MP3/Opus/FLAC playback, pause, seek, shuffle, queue advance and relaunch.
2. Screen-off playback, notification/headset controls, interruptions and disconnected headphones.
3. Sustained Visualizer/Constellation performance, battery use and temperature. High frame-rate settings depend on the device and WebView.
4. Bluetooth visual timing against actual sound, then a wired output.
5. Folder permissions across an update, CSV and M3U import, waveform and silence detection.
6. Android's app-update installer and permission prompts over the previous version.

No connected physical phone or working emulator is assumed by the build. Automated results alone do not establish device-specific capture or background playback. There is no PC-to-phone library synchronization or bit-perfect high-resolution output claim.

## Build

The `shared/` directory is a synchronized copy of the desktop's shared web assets. It does not reference the desktop runtime or depend on personal data. `web/` is the phone UI and bridge; native source is in `app/src/main/java/music/resonance/mobile`.

Follow [the bundled engine build guide](../docs/PLAYLIST-BUILD.md) for Node, Python and Android NDK setup. Use JDK 17 or 21 and Android SDK platform 36 / build-tools 35.0.0. Set `JAVA_HOME`, then run `tools/setup-sdk.ps1` and review the Android SDK license prompts. `-AcceptLicenses` is available only when you explicitly want to accept those terms. This user's initial SDK setup was explicitly authorized in the chat. The SDK and Gradle cache are kept under `.toolchain/`.

Run `tools/build.ps1` to build both ABI variants, compile the device test and run JVM tests/lint. Use `-DeviceTests` only with a disposable emulator/test installation: the instrumentation test adds a generated tone and changes test settings. Standard cross-platform Gradle commands are also available through `gradlew` / `gradlew.bat`.

The source archive excludes PC SDKs, Gradle caches, APKs, local paths, signing keys, private music and the browser fixture. The archive has an android subdirectory and sibling build scripts. External dependencies are fetched from the pinned input list.

## Upstream software

Review [the code and asset scope](../docs/LICENSING.md), web/credits.html and web/licenses/. Gradle collects the actual runtime library versions and notices into assets/web/licenses/Android-libraries.txt. The APK includes the Apache 2.0 text and js-yaml notice.

Android references: [background playback](https://developer.android.com/media/media3/session/background-playback), [capture permissions and restrictions](https://developer.android.com/media/platform/av-capture), [local WebView assets](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content).
