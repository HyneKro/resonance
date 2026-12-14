param(
 [Parameter(Mandatory=$true)][string]$WindowsZip,
 [Parameter(Mandatory=$true)][string]$AndroidApk
)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
Push-Location $root
try {
 $pc=$WindowsZip
 $apk=$AndroidApk
 Add-Type -AssemblyName System.IO.Compression.FileSystem
foreach($file in @($pc,$apk)){
 $abs=(Resolve-Path $file).Path
 $item=Get-Item $abs
 "$($item.Name) $($item.Length) $((Get-FileHash $abs).Hash)"
 $archive=[IO.Compression.ZipFile]::OpenRead($abs)
 try{
  $entries=$archive.Entries.FullName.Replace('\','/')
  $suspect=$entries|Where-Object {$_ -match '(?i)(/companions/|companion-picker|/tools/|yt[-_]?dlp|youtubedl|ffprobe\.exe|ffmpeg\.exe|node\.exe|/lib[^/]*\.so$|\.keystore|\.sqlite|\.jks|(^|/)\.\./|\.private/)'}
  if($suspect){throw ($suspect -join ',')}
  $web=if($file -eq $pc){'resources/app/public/'}else{'assets/web/'}
  foreach($required in @('sona-motions.webp','licenses/Resonance-ISC.txt','companion-appearances.js','playlist-import.js','constellation-sky-texture.js')){
    $entry=@($archive.Entries|Where-Object {$_.FullName.Replace('\','/').EndsWith($web+$required)})
    if($entry.Count -ne 1){throw "Missing or ambiguous $required"}
    $stream=$entry[0].Open()
    try{
      if($required.EndsWith('.webp')){
        if((Get-FileHash -InputStream $stream).Hash -ne (Get-FileHash "public/$required").Hash){throw "Unexpected content for $required"}
      }else{
        $expected=(Get-Content -Raw -Encoding UTF8 -LiteralPath "public/$required").Replace("`r`n","`n")
        $actual=[IO.StreamReader]::new($stream).ReadToEnd().Replace("`r`n","`n")
        if($actual -cne $expected){throw "Unexpected content for $required"}
      }}finally{$stream.Dispose()}
  }
  $names=if($file -eq $pc){@('Desktop-libraries.txt','ffmpeg-2b68d2b.tar.gz','LICENSES.chromium.html','ffmpeg.dll','/LICENSE')}else{@('Android-libraries.txt','Apache-2.0.txt')}
  foreach($n in $names){if(!($entries|Where-Object {$_.EndsWith($n)})){throw "Missing $n"}}
  "Audited $($entries.Length) entries"
 }finally{$archive.Dispose()}
 }
} finally { Pop-Location }
