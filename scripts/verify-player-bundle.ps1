param(
 [Parameter(Mandatory=$true)][string]$WindowsZip,
 [Parameter(Mandatory=$true)][string]$AndroidApk
)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$inputs=Get-Content (Join-Path $root 'scripts/playlist-inputs.json') -Raw | ConvertFrom-Json
function Get-BundledHash($entry) {
 $stream=$entry.Open()
 try { return (Get-FileHash -InputStream $stream -Algorithm SHA256).Hash }
 finally { $stream.Dispose() }
}
function Read-BundledText($entry) {
 $reader=[IO.StreamReader]::new($entry.Open())
 try { return $reader.ReadToEnd() }
 finally { $reader.Dispose() }
}
Add-Type -AssemblyName System.IO.Compression.FileSystem
foreach($file in @($WindowsZip,$AndroidApk)){
 $abs=(Resolve-Path -LiteralPath $file).Path
 $item=Get-Item -LiteralPath $abs
 "$($item.Name) $($item.Length) $((Get-FileHash -LiteralPath $abs).Hash)"
 $archive=[IO.Compression.ZipFile]::OpenRead($abs)
 try{
  $pc=$file -eq $WindowsZip
  $prefix=''
  if($pc){
   $top=@($archive.Entries|Where-Object {$_.FullName.Replace('\','/').EndsWith('/resonance-update.json')})
   if($top.Count -ne 1){throw 'No unique Windows manifest'}
   $prefix=$top[0].FullName.Replace('\','/').Replace('resonance-update.json','')
  }
  $entries=@{}
  foreach($entry in $archive.Entries){
   $key=$entry.FullName.Replace('\','/')
   if(!$key.StartsWith($prefix) -or $key -match '(?i)(/companions/|companion-picker|yt[-_]?dlp\.exe|youtubedl|ffprobe\.exe|ffmpeg\.exe|libff(mpeg|probe)|res/raw/ytdlp|\.keystore|\.sqlite|\.jks|(^|/)\.\./|\.private/)'){throw "Unexpected file $key"}
   $relative=$key.Substring($prefix.Length)
   if($entries.ContainsKey($relative)){throw "Duplicate $key"}
   $entries[$relative]=$entry
  }
  $web=if($pc){'resources/app/public/'}else{'assets/web/'}
  foreach($required in @('sona-motions.webp','licenses/Resonance-ISC.txt','companion-appearances.js','playlist-import.js','constellation-sky-texture.js')){
   $entry=$entries[$web+$required]
   if(!$entry){throw "Missing $required"}
   $src=Join-Path $root "public/$required"
   if($required.EndsWith('.webp')){
    if((Get-BundledHash $entry) -ne (Get-FileHash -LiteralPath $src).Hash){throw 'Sona sheet mismatch'}
   }elseif((Read-BundledText $entry).Replace("`r`n","`n") -cne (Get-Content -Raw -Encoding UTF8 -LiteralPath $src).Replace("`r`n","`n")){
    throw "Source mismatch for $required"
   }
  }
  $names=if($pc){@('resources/app/public/licenses/Desktop-libraries.txt','resources/app/public/licenses/ffmpeg-2b68d2b.tar.gz','LICENSES.chromium.html','ffmpeg.dll','LICENSE','resources/app/tools/python/python.exe','resources/app/tools/python/LICENSE.txt','resources/app/tools/python/python314.zip')}
  else{@('assets/web/licenses/Android-libraries.txt','assets/web/licenses/Apache-2.0.txt','assets/playlist/checks.json','assets/playlist/roots.crt','assets/playlist/stdlib.zip','lib/arm64-v8a/libplaylist.so','lib/arm64-v8a/libpython3.14.so','lib/arm64-v8a/librespy__ssl.so','lib/arm64-v8a/librespy__posixsubprocess.so','lib/arm64-v8a/libqjs.so')}
  foreach($n in $names){if(!$entries[$n].Length){throw "Missing $n"}}
  $tools=if($pc){'resources/app/tools/'}else{'assets/playlist/'}
  foreach($component in @('yt-dlp','node.exe')){
   if(!$pc -and $component -eq 'node.exe'){continue}
   $expected=($inputs|Where-Object {$_.name -ceq $component}).sha256
   if(!$expected -or (Get-BundledHash $entries[$tools+$component]) -ne $expected){throw "Unexpected $component build"}
  }
  $licenses=Read-BundledText $entries[$web+'licenses/Playlist-libraries.txt']
  foreach($id in @('yt-dlp 2026.12.12','CPython 3.14.11','Meriyah | ISC','Astring | MIT',$(if($pc){'Node.js 24.16.0'}else{'QuickJS 2026-06-04'}))){
   if(!$licenses.Contains($id)){throw "Missing license entry $id"}
  }
  if(!$pc){
   $checks=Read-BundledText $entries['assets/playlist/checks.json'] | ConvertFrom-Json
   foreach($c in $checks.psobject.Properties){if((Get-BundledHash $entries['assets/playlist/'+$c.Name]) -ne $c.Value){throw "Invalid Android asset $($c.Name)"}}
  }
  "Audited $($entries.Count) entries"
 }finally{$archive.Dispose()}
}
