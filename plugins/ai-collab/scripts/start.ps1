param([switch]$Hook)
$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
if (-not [Environment]::Is64BitOperatingSystem -or !$env:LOCALAPPDATA) { throw 'Windows x64 required' }
$base = Join-Path $env:LOCALAPPDATA 'AI-Collab Codex'
$root = Join-Path $base '0.4.0-beta.1'
$expected='0800167468E39C7B344F17CA32F090C6AB9852A8EF22E456454D9D3568A003F6'
if ($Hook -and !(Test-Path -LiteralPath "$root\state\codex-plugin-hooks.json" -PathType Leaf)) {exit 0}
function Assert-LocalDirectory([string]$dir) {
 if([IO.File]::GetAttributes($dir) -band [IO.FileAttributes]::ReparsePoint){throw 'Unexpected link in runtime directory'}
}
function Get-RuntimeDigest([string]$file) {
 $sha=[Security.Cryptography.SHA256]::Create()
 $stream=[IO.File]::OpenRead($file)
 try {return [BitConverter]::ToString($sha.ComputeHash($stream)).Replace('-','')}
 finally {$stream.Dispose(); $sha.Dispose()}
}
if (!(Test-Path -LiteralPath $root)) {
 $archive = Join-Path (Split-Path -Parent $PSScriptRoot) 'engine.zip'
 if ((Get-RuntimeDigest $archive) -ne $expected){throw 'Runtime archive checksum mismatch'}
 [void][IO.Directory]::CreateDirectory($base)
 Assert-LocalDirectory $base
 $staging=Join-Path $base ([Guid]::NewGuid().ToString('N'))
 Add-Type -AssemblyName System.IO.Compression.FileSystem
 [IO.Compression.ZipFile]::ExtractToDirectory($archive,$staging)
 [IO.File]::WriteAllText("$staging\.engine-sha256",$expected)
 try{[IO.Directory]::Move($staging,$root)}catch{if(!(Test-Path -LiteralPath $root)){throw}}
}
Assert-LocalDirectory $base
Assert-LocalDirectory $root
Assert-LocalDirectory "$root\runtime"
if([IO.File]::ReadAllText("$root\.engine-sha256") -ne $expected){throw 'Invalid runtime directory'}
$node = Join-Path $root 'runtime\node.exe'
if ((Get-RuntimeDigest $node) -ne 'BA93F9A70BD86FCE3EBBB39EC758501458453467AA92A34A0A3602D1E3FC2B9C'){throw 'Runtime checksum mismatch'}
$env:NODE_OPTIONS=$null
$env:NODE_PATH=$null
$env:PATH=(Join-Path $root 'runtime')+';'+$env:PATH
$env:AI_COLLAB_PLUGIN_ENGINE=$root
if (!$Hook) { . (Join-Path $PSScriptRoot 'appearance.ps1') }
[Console]::InputEncoding=New-Object System.Text.UTF8Encoding($false)
[Console]::OutputEncoding=New-Object System.Text.UTF8Encoding($false)
$OutputEncoding=[Console]::OutputEncoding
if($Hook){& $node "$PSScriptRoot\hook.mjs"}else{& $node "$PSScriptRoot\server.mjs"}
exit $LASTEXITCODE
