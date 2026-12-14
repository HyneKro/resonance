# Code, assets and dependency notices

## Scope

Copyright 2026 HyneKro. [ISC](../LICENSE) covers original Resonance code. Keep the copyright and permission notice with copies. The same text is shipped in each app as Resonance-ISC.txt.

That grant excludes Sona, illustrations, sprites, branding, logos, screenshots, music, artwork supplied by users or services, and third-party material. No separate permission to redistribute those assets is granted by this code license. Use your own artwork or obtain permission when distributing a fork. The owner should retain provenance and permissions for any artwork used to promote or distribute the player.

## Local playback edition

Only Sona is selectable. The guest sheets, alternate picker, prompts and generation tools have been removed from this source revision. The procedural sky replaces the privately licensed panorama. Neither package includes the previous yt-dlp downloader or standalone FFmpeg tools. The Android package also excludes the downloader service and its Python, QuickJS and FFmpeg dependencies. Previously saved music and playlists stay local. Optional metadata, artwork, lyrics and app updates still use their respective services.

## Windows

- Keep Electron's LICENSE, LICENSES.chromium.html and replaceable ffmpeg.dll beside Resonance.exe. The latter is Electron's media library. Its licensing information is in the Chromium notices. Resonance ships the prebuilt Windows x64 DLL unchanged.
- See [Electron 44.7.0 DEPS](https://github.com/electron/electron/blob/v44.7.0/DEPS), [Chromium 152.0.7977.130 DEPS](https://chromium.googlesource.com/chromium/src/+/152.0.7977.130/DEPS) and the [pinned FFmpeg tree](https://chromium.googlesource.com/chromium/third_party/ffmpeg/+/2b68d2babae73714846961fb0ee47e3b3d2e39a9/). Follow the [Electron Windows build instructions](https://www.electronjs.org/docs/latest/development/build-instructions-windows) at this tag. The upstream [FFmpeg patch list](https://github.com/electron/electron/tree/v44.7.0/patches/ffmpeg) concerns macOS library paths.
- The portable ZIP includes the FFmpeg source archive, build files and Electron patch in resources/app/public/licenses. [The packaging script](../scripts/desktop-notices.mjs) verifies hashes and locks these to the shipped runtime. It can fetch the inputs on the build machine or reuse the verified test-output/ffmpeg-source cache. Review versions, patches and hashes with each Electron upgrade. Do not remove the media library or notices from the distribution.
- Desktop-libraries.txt contains versioned npm notices assembled from the installed production dependencies. The TypeScript-only @tokenizer/token declaration package is omitted from the portable runtime. Optional audio analysis uses only the user's explicitly configured RESONANCE_ANALYSIS_FFMPEG executable.
- Check the paired archives with scripts/verify-local-edition.ps1 -WindowsZip <zip> -AndroidApk <apk>. Check the ZIP using scripts/publish-release.ps1 -ValidateOnly, then run tests/frontend-assets.test.mjs and tests/import-ui-check.cjs with the extracted assets. The latter runs through Electron. Verify the welcome screen and confirm that the procedural sky module, Sona sheet, importer and ISC text match the source byte for byte.

## Android

The open-source credits link the [Apache 2.0 text](../android/web/licenses/Apache-2.0.txt), js-yaml MIT notice and generated Android-libraries.txt. The build inventories the actual debug runtime Maven artifacts, including AndroidX, Media3, Guava, Kotlin and JetBrains annotations. It retains embedded notices, including notices from classes.jar. MediaExtractor and MediaCodec are supplied by Android. The project keeps its original package ID and signing identity.

## Release boundaries

These changes apply to new packages. Previous tags, published downloads and Git history can still contain guest assets, earlier download engines and separate licensing obligations. Review those releases and their corresponding sources independently before advertising them or deciding to withdraw them. A new ISC file does not change the terms of third-party material or establish ownership of artwork.
