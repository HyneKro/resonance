$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$gradle = Get-Content -LiteralPath (Join-Path $projectRoot 'app/build.gradle') -Raw
if ($gradle -notmatch "versionName '([0-9A-Za-z.-]+)'") { throw 'Android version unavailable.' }
$destination = Join-Path $projectRoot ('releases/Resonance-Android-'+$Matches[1]+'-source.zip')
$files = @('.gitignore','README.md','build.gradle','gradle.properties','settings.gradle','gradlew','gradlew.bat','tools/build.ps1','tools/setup-sdk.ps1','tools/package-source.ps1') | ForEach-Object { Get-Item -LiteralPath (Join-Path $projectRoot $_) }
foreach ($directory in @('app/src','web','shared','gradle')) {
    $files += Get-ChildItem -LiteralPath (Join-Path $projectRoot $directory) -Recurse -File
}
$files += Get-Item -LiteralPath (Join-Path $projectRoot 'app/build.gradle')
New-Item -ItemType Directory -Force -Path (Split-Path $destination -Parent) | Out-Null
Add-Type -AssemblyName System.IO.Compression.FileSystem
# FileMode.Create replaces only this named generated source archive.
$stream = [IO.File]::Open($destination,[IO.FileMode]::Create)
$zip = [IO.Compression.ZipArchive]::new($stream,[IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($file in $files) {
        $relative = [IO.Path]::GetRelativePath($projectRoot,$file.FullName).Replace('\','/')
        if ($relative.StartsWith('../')) { throw 'Source file is outside the Android project.' }
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$file.FullName,'Resonance-Android/android/'+$relative,[IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
    $root=Split-Path $projectRoot -Parent
    foreach($part in @('scripts/playlist-bundle.mjs','scripts/playlist-inputs.json','scripts/playlist-build.py','scripts/playlist-launcher.c','docs/PLAYLIST-BUILD.md','docs/LICENSING.md','LICENSE')){
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,(Join-Path $root $part),'Resonance-Android/'+$part,[IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
} finally { $zip.Dispose(); $stream.Dispose() }
Get-Item -LiteralPath $destination | Select-Object Name,Length
