<p align="center">
  <img src="download-page/media/wordmark.svg" width="300" alt="Resonance">
</p>
<h1 align="center">Your music, in another light.</h1>
<p align="center">A local music player for Windows and Android.<br>One library. Three ways to get lost in it.</p>
<p align="center">
  <a href="https://hynekro.github.io/resonance/#downloads"><strong>Download the app</strong></a> ·
  <a href="https://hynekro.github.io/resonance/guide.html">Explore the features</a> ·
  <a href="https://github.com/HyneKro/resonance/discussions">Community</a> ·
  <a href="https://github.com/HyneKro/resonance/releases">Release notes</a> ·
  <a href="https://github.com/HyneKro/resonance/issues">Report an issue</a>
</p>

![Resonance's audio-reactive Visualizer, showing glowing ribbons, particles and the Sona companion.](download-page/media/visualizer.jpg)

**Feel the sound. Explore the collection. Settle into the artwork.** Resonance brings expressive visuals and thoughtful library tools to the music you keep. No Resonance account or subscription is needed. Bring your own audio files; no songs are included.

## Start listening

| Windows | Android |
| --- | --- |
| **64-bit portable ZIP** | **Android 10+ · ARM64 APK · preview** |
| Extract the whole ZIP and open `Resonance.exe`. | Open the APK and follow Android's installation steps. |
| Keep the `data` folder with the app. | Install over the previous version; don't uninstall to update. |

**[Get the latest Windows or Android build →](https://hynekro.github.io/resonance/#downloads)**

The download page always follows the latest published release for each platform. GitHub's green **Code → Download ZIP** button downloads source code, not the app.

Open **Library**, add a folder, and play a song. The mode switch chooses Visualizer, Constellation or Music only without interrupting playback. Click the playing cover or title for **Behind the sound**; Queue keeps listening history and upcoming songs together.

## Three ways to listen

### Visualizer — feel it

Ribbons, particles and an evolving atmosphere follow the music, with colors drawn from cover art. Orbit the scene, try camera rails and kaleidoscopes, or enable timed lyrics. Quality, motion and spectrum controls let you shape the result.

### Constellation — explore it

![A 3D map of the fictional demo collection, with genre regions and connected songs.](download-page/media/constellation.jpg)

Every available song is a star. Navigate artist and genre groups, play a star, or follow the upcoming queue as light travels along its connections. Build a journey, review the route and play it now or after the current song. Discovery uses your own collection and its available metadata and sound profiles.

### Music only — stay a while

![The Music only listening edition, using an original fictional Night Atlas cover.](download-page/media/music-only.jpg)

Cover artwork, sampled color and expressive typography form a quiet listening edition. Four treatments adapt to genre. Layers from the current cover drift slowly on Windows; Android and reduced-motion layouts remain still. Playback, song details and the next track remain close, while the animated scenes stop rendering.

*All previews use fictional song and artist names, original procedural demo artwork and synthetic audio. No personal collection or device data is shown.*

## More to explore

<details>
<summary><strong>A library with context</strong> — artist credits, genres and recording details</summary>

Browse artists, genres, favorites, recent plays, tracks and long mixes. Library review separates uncertain artist credits, missing genres and possible copies. Saved corrections take priority over automatic suggestions, with Undo available. Original audio files are not retagged, and possible duplicates are never automatically deleted.

Catalogue coverage is imperfect. Repost channels, ambiguous titles and unusual recordings can still need review.

**Smart collections** live in Library and fill themselves from your music. Start with the built-in collections or combine rules for artists, genres, favorites, listening history and duration. **Activity & checks** gathers background progress and quick actions for library maintenance.

[Library guide](https://hynekro.github.io/resonance/guide.html#library) · [How evidence and corrections work](docs/LIBRARY-UNDERSTANDING.md)

</details>

<details>
<summary><strong>Playback with care</strong> — loudness leveling, listening edits and EQ</summary>

Existing loudness measurements still work. Android uses its system decoder for new waveforms and silence detection. New Android tracks play without an automatic loudness adjustment. Windows measures supported mono and stereo songs of known length up to 20 minutes and 128 MiB with the built-in decoder. For larger files, long mixes or multichannel audio, set RESONANCE_ANALYSIS_FFMPEG to the absolute path of a separately installed FFmpeg executable before launching the player. Windows retrieves missing playlist covers at download time and retries during startup and rescans. Manual listening edits remain available.

[Sound guide](https://hynekro.github.io/resonance/guide.html#sound)

</details>

<details>
<summary><strong>Dynamic Lyrics</strong> — timed lines and a luminous text sweep</summary>

The Lyrics button becomes available in Visualizer when a song has timed lyrics. Actual word timings drive word fills; line-only timing gets an approximate phrase sweep. Plain lyrics remain readable in Behind the sound. Save a per-song offset or import a supported timed lyric file when needed.

Lyrics and timing depend on the recording and source. No recognition model is downloaded; the app does not transcribe songs.

[Lyrics guide](https://hynekro.github.io/resonance/guide.html#lyrics) · [Timing details](docs/LYRICS.md)

</details>

<details>
<summary><strong>Playlist imports</strong> — match local files or review online recordings</summary>

In Library, add a music folder and choose **Import playlist**. Pick a CSV, TSV, M3U or M3U8 export or paste one artist – title per line. Review the matches and choose **Create playlist**. The first occurrence of each match stays in order. Missing and ambiguous songs are listed for review. Saved provider IDs can match older tracks, including Video ID columns from YouTube Takeout. For local matching, use an export with titles or previously saved IDs.

Open **Library → Add music**, choose an online playlist, select a destination and review the recordings. Download only material you are allowed to save under the source’s terms and applicable law. Playlist checks contact the selected services. The audio files remain on your device. The player saves available M4A or WebM audio streams without conversion. It skips recordings that only provide combined video and audio. Android Compact prefers streams up to 128 kb/s when available. FLAC conversion and fixed-rate Opus conversion are unavailable. Existing files are unchanged. See [playlist engine sources and build instructions](docs/PLAYLIST-BUILD.md).

</details>

<details>
<summary><strong>Live audio and Sona</strong> — a scene beyond your library</summary>

Windows desktop-audio mode reacts to other apps, with an optional microphone input. Capture drives the visuals and is not recorded or uploaded. Android uses system consent and can receive audio only from apps that permit capture.

Sona is the default optional companion, with additional appearances. Windows can keep the companion above other windows with compact playback controls.

[Live audio and companion guide](https://hynekro.github.io/resonance/guide.html#desktop-audio)

</details>

**[Read the complete feature guide →](https://hynekro.github.io/resonance/guide.html)** It includes controls, platform differences, installation help and what goes online.

## Updates and privacy

Both apps check GitHub for updates. Windows installs when you choose **Restart & update**; Android requires its system installer confirmation. Your library and settings are preserved. Windows automatically removes obsolete completed update files while retaining one rollback backup.

Local playback and sound measurements stay on the device. Online artwork, lyric and metadata lookups send song/artist search terms to providers. Playlist checks and downloads contact the selected services. Update checks contact GitHub. **Transfer settings** moves shared preferences, playlist links and supported song customizations through a small file you export and import yourself. It does not move music or listening history, and there is no automatic PC-to-phone library sync. Keep exported files private: they contain your preferences and song/playlist details.

When reporting an issue, remove personal paths, names and playlist links from screenshots or diagnostics. Never upload library databases, cookies or credentials. See [privacy and help](https://hynekro.github.io/resonance/guide.html#privacy).

## Support Resonance

What would you play on a drive through Afterglow? Share a song title and your favorite visualizer in [GitHub Discussions](https://github.com/HyneKro/resonance/discussions). English and French are both welcome. Please keep music files, private playlists and personal details off the public forum.

- [Suggest a visual world](https://github.com/HyneKro/resonance/discussions/categories/ideas) or [ask for help](https://github.com/HyneKro/resonance/discussions/categories/q-a).
- [Report a bug](https://github.com/HyneKro/resonance/issues/new?template=bug_report.yml) with the platform, app version and steps that reproduce it.
- [See the roadmap](https://hynekro.github.io/resonance/#roadmap) and [vote on what comes next](https://github.com/HyneKro/resonance/discussions/2).
- [Support Resonance on Ko-fi](https://hynekro.github.io/resonance/#support) with an optional one-time or monthly tip. All player features are free.

## For contributors and curious minds

Use **Node 24**. A fresh checkout starts with an empty library:

```sh
npm ci
npm start
```

`npm run dev` starts the browser version; `npm test` runs the regression suite. Optional local configuration belongs in ignored `config.json`; begin with `config.example.json`.

- [Documentation index](docs/README.md) — feature internals and design notes.
- [Android development](android/README.md) — native build, tests and device checks.
- [Sharing and updates](docs/SHARING.md) — packaging, publishing and retention.
- [Website maintenance](download-page/README.md) — automatic release links and public demo assets.

Automated tests and browser previews do not guarantee physical-device performance. Version-specific validation and limitations are recorded in the [release notes](docs/release-notes/).

The [ISC license](LICENSE) covers original Resonance code. [Licensing and component notices](docs/LICENSING.md) explain the separate treatment of artwork, Sona, branding and dependencies. Current builds use a procedural sky. Keep personal music, databases, credentials, signing keys and used portable folders private.
