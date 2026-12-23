# Code, assets and dependency notices

## Scope

Copyright 2026 HyneKro. [ISC](../LICENSE) covers original Resonance code. Keep the copyright and permission notice with copies. The same text is shipped in each app as Resonance-ISC.txt.

That grant excludes Sona, illustrations, sprites, branding, logos, screenshots, music, artwork supplied by users or services, and third-party material. No separate permission to redistribute those assets is granted by this code license. Use your own artwork or obtain permission when distributing a fork. The owner should retain provenance and permissions for any artwork used to promote or distribute the player.

## Playlist engine and artwork

Sona is the sole companion. The procedural sky replaces the privately licensed panorama. Both packages contain the same pinned upstream yt-dlp zipimport release. Each platform includes Playlist-libraries.txt and a separate [source bundle and build guide](PLAYLIST-BUILD.md). Music downloads require authorization independently of the software licenses.

## Windows

- Keep Electron's LICENSE, LICENSES.chromium.html and replaceable ffmpeg.dll beside Resonance.exe. The latter is Electron's media library. Its licensing information is in the Chromium notices. Resonance ships the prebuilt Windows x64 DLL unchanged.
- See [Electron 44.7.0 DEPS](https://github.com/electron/electron/blob/v44.7.0/DEPS), [Chromium 152.0.7977.130 DEPS](https://chromium.googlesource.com/chromium/src/+/152.0.7977.130/DEPS) and the [pinned FFmpeg tree](https://chromium.googlesource.com/chromium/third_party/ffmpeg/+/2b68d2babae73714846961fb0ee47e3b3d2e39a9/). Follow the [Electron Windows build instructions](https://www.electronjs.org/docs/latest/development/build-instructions-windows) at this tag. The upstream [FFmpeg patch list](https://github.com/electron/electron/tree/v44.7.0/patches/ffmpeg) concerns macOS library paths.
- The portable ZIP includes the FFmpeg source archive, build files and Electron patch in resources/app/public/licenses. [The packaging script](../scripts/desktop-notices.mjs) verifies hashes and locks these to the shipped runtime. It can fetch the inputs on the build machine or reuse the verified test-output/ffmpeg-source cache. Review versions, patches and hashes with each Electron upgrade. Do not remove the media library or notices from the distribution.
- Desktop-libraries.txt contains versioned npm notices assembled from the installed production dependencies. The TypeScript-only @tokenizer/token declaration package is omitted from the portable runtime. Windows analyzes local audio with Web Audio in a sandboxed renderer. A separately installed FFmpeg can be selected through RESONANCE_ANALYSIS_FFMPEG. No standalone FFmpeg executable is included.
- Run scripts/verify-player-bundle.ps1 with the Windows ZIP and Android APK. Check the Windows installer with scripts/publish-release.ps1 -ValidateOnly. Run tests/frontend-assets.test.mjs, tests/bundled-download-check.mjs and the Electron tests/import-ui-check.cjs with the extracted assets.

## Android

The open-source credits link the [Apache 2.0 text](../android/web/licenses/Apache-2.0.txt), js-yaml MIT notice, Android-libraries.txt inventory and Playlist-libraries.txt. The app launches CPython and QuickJS from its signed native library directory using the original Resonance launcher. The build inventories resolved Android runtime libraries and retains embedded notices, including those from classes.jar. Android supplies MediaExtractor and MediaCodec. No youtubedl-android or FFmpeg AAR is linked. The original package ID and signing identity are preserved.

## Release boundaries

These changes apply to new packages. Previous tags, published downloads and Git history can still contain guest assets, earlier download engines and separate licensing obligations. Review those releases and their corresponding sources independently before advertising them or deciding to withdraw them. A new ISC file does not change the terms of third-party material or establish ownership of artwork.
