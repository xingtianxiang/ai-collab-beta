# Update only known distribution files. Never copy, import or replace account state.
$manifest = Get-Content -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot 'appearance.json') -Raw | ConvertFrom-Json
$archive = Join-Path (Split-Path -Parent $PSScriptRoot) 'appearance.zip'
if ((Get-RuntimeDigest $archive) -ne $manifest.archive) { throw 'Appearance archive checksum mismatch' }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead($archive)
try {
 $updates = @()
 foreach ($entry in $zip.Entries) {
  $relative = $entry.FullName
  $hashes = $manifest.changes.PSObject.Properties[$relative].Value
  if (!$hashes -or $relative -match '(^/|\\|:|\.\.|^state/|^projects/)') {throw 'Invalid appearance entry'}
  $file = $root
  foreach ($segment in $relative.Split('/')) {
   $file = Join-Path $file $segment
   Assert-LocalDirectory $file
  }
  $current = Get-RuntimeDigest $file
  if ($current -eq $hashes[1]) {continue}
  if ($current -ne $hashes[0] -and $current -ne $hashes[2]) {throw "Local change preserved: $relative"}
  $updates += [pscustomobject]@{file=$file;entry=$entry;hashes=$hashes}
 }
 foreach ($update in $updates) {
  $tmp = $update.file + '.' + [Guid]::NewGuid().ToString('N') + '.tmp'
  [IO.Compression.ZipFileExtensions]::ExtractToFile($update.entry,$tmp)
  try {
   if ((Get-RuntimeDigest $tmp) -ne $update.hashes[1]) {throw 'Appearance checksum mismatch'}
   $actual = Get-RuntimeDigest $update.file
   if ($actual -eq $update.hashes[1]) {continue}
   if ($actual -ne $update.hashes[0] -and $actual -ne $update.hashes[2]) {throw 'Local changes preserved'}
   [IO.File]::Replace($tmp,$update.file,[NullString]::Value)
  } finally {
   if ([IO.File]::Exists($tmp)) {[IO.File]::Delete($tmp)}
  }
 }
} finally {$zip.Dispose()}
