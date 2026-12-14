# Building the bundled playlist engine

The two apps run the same [yt-dlp 2026.12.12 zipimport file](https://github.com/yt-dlp/yt-dlp/releases/tag/2026.12.12) with their own CPython 3.14.11 runtimes. See [upstream licensing](https://github.com/yt-dlp/yt-dlp#licensing) and [JavaScript support](https://github.com/yt-dlp/yt-dlp/wiki/EJS). Keep this distribution choice when refreshing the engine. The Windows standalone executable and Android downloader AAR have different dependency sets and licensing obligations.

## What ships

- Both apps use the unmodified zipimport file with yt-dlp-ejs 0.9.0, including Meriyah and Astring. Each build writes the applicable texts, attribution and input hashes to `licenses/Playlist-libraries.txt` under the app's web assets. The unabridged upstream catalog also covers components in other distributions.
- Windows x64 includes the PSF embeddable distribution, its license file and Node.js 24.16.0 with the upstream Node notices. See [component licensing](LICENSING.md) for Electron, its separate bundled FFmpeg source and desktop dependencies.
- Android uses the PSF archives for ARM64 and x86_64. The build selects a common standard library and ABI-specific modules, leaving out tests and desktop tools. The signed APK supplies native code. The C launcher in `scripts/playlist-launcher.c` starts Python. See `Android/android.py` in the Python source and the [support library project](https://github.com/beeware/cpython-android-source-deps) for upstream library builds. The release uses bzip2 1.0.8-3, libffi 3.4.4-3, OpenSSL 3.5.10-0, SQLite 3.53.4-0, xz 5.4.6-1 and Zstandard 1.6.0-0.
- Android compiles QuickJS 2026-06-04 under MIT. The only source edit disables the interactive prompt. The exact replacement and compiler flags are in `scripts/playlist-build.py`. The CA file is unchanged `certifi/cacert.pem` from the included certifi 2026.11.20 wheel. Unzip the wheel to read or modify the PEM under MPL 2.0.

## Build from a checkout

Check out the commit in the source ZIP's README.txt. Install Node.js 24, Git and the platform tools. The release build uses Windows x64 with tar.exe. Other hosts need Python 3.14 on PATH or an absolute path in `RESONANCE_BUILD_PYTHON`. Use a fresh destination. The build downloads inputs in [the lock file](../scripts/playlist-inputs.json) and checks every SHA-256 before use. To reuse verified files, point `RESONANCE_BUNDLE_CACHE` at a writable folder containing the unpacked contents of `inputs/`. Platform binaries are fetched separately from the locked URLs.

```powershell
npm ci
node scripts/playlist-bundle.mjs windows test-output/playlist-win
node scripts/package.mjs --stage-only
$env:RESONANCE_RUNTIME_DIR="desktop-staging/Resonance-win32-x64"
npm run share
```

For Android, install JDK 17 or 21, the SDK described in [Android setup](../android/README.md) and NDK r28c (28.2.13676358). Set `ANDROID_NDK_HOME` to that NDK. Gradle assembles the engine before packaging. The first command below can also test the engine build in isolation.

```powershell
node scripts/playlist-bundle.mjs android test-output/playlist-android
Push-Location android
./tools/build.ps1
Pop-Location
```

## Attach the sources

After committing the tested revision, run the following once for the pair of builds. Use a fresh output filename. Reuse the same archive with `-Sources $sources` for both [release drafts](SHARING.md). Keep it available alongside both downloads.

```powershell
$rev=(git rev-parse HEAD).Substring(0,7)
$sources="test-output/release-work/Resonance-Playlist-Sources-$rev.zip"
node scripts/playlist-bundle.mjs source $sources
Get-FileHash -Algorithm SHA256 $sources
```

The archive includes upstream yt-dlp, EJS, Python, Node and QuickJS sources, the CA wheel, license inputs, checksums, integration build scripts and a link to the exact application source. The build uses upstream runtime binaries where specified. It does not claim bit-for-bit reproduction of their toolchains. Check both downloads against SHA256SUMS.txt. When updating a dependency, review its license and transitive components, refresh the locked hashes and sources, and rerun the paired archive checks.

## Scope of use

Engine updates ship with Resonance. Available audio-only M4A and WebM streams can be saved directly. There is no standalone FFmpeg converter. Playlist review can send links and search terms to providers. Use downloads only when permitted by the provider's rules, applicable rights and law. The software licenses grant no rights to the recordings. See the [YouTube terms](https://www.youtube.com/static?template=terms).
