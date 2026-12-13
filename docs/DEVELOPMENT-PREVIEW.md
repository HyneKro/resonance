# Listening stats and queue search

Windows 1.26.3-dev.6 and Android 0.26.3-dev.6 are test builds.

## Try it

1. Open Library and choose Listening stats. The chart uses listening time saved on this device for songs still available in the library. Each recording contributes to the full artist credit and its first genre. The list ranks songs, artists and genres by listening time. Choose a row to play it, or play up to 25 of your most listened-to songs.
2. In Library or Queue, combine words in any order. Search without accents, put a phrase in double quotes, or narrow it with artist:, title:, album: or genre:. For example, try `artist:"Maya Vale" light` with an artist from your own library.
3. Open Queue and search for a song farther down the list. Windows offers Play next on matching upcoming songs. Find playing clears the queue search. Android searches Up next and History separately and shows 60 rows at a time.
4. On Android, choose Favorites or a collection, then use Sort & filter to choose a genre. The choices now work together. On Windows, check that a saved playlist plays in its saved order under the default sort.
5. Play part of a long mix, switch songs and look for the resume time in Library. A mix within 15 seconds of the end starts again from the beginning.

## Installation

An existing channel-aware development build can use Settings → App updates → Check for updates. Ordinary installations continue to receive approved releases only.

For a first Windows test, extract the ZIP into its own folder and launch Resonance.exe. It starts with an empty portable library. Keep the data folder in that test installation private.

On Android, this signed ARM64 APK updates the existing Resonance installation in place. Keep your data by installing over the app. Do not uninstall. Android asks you to confirm installation. To switch back, install a later approved release with a higher version code.

The statistics use existing local counters. They do not reconstruct past dates, combine devices or include desktop audio capture. A play count is credited after a listening threshold, so a short listen can add time without adding a play.
