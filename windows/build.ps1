#Requires -Version 7.2
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
python ./bundle.py
if ($LASTEXITCODE -ne 0) { throw "Uygulama dosyaları birleştirilemedi." }

# Render the existing website icon at Windows shell sizes.
Add-Type -AssemblyName System.Drawing
$logo = [System.Drawing.Image]::FromFile((Resolve-Path '../client/icon-512.png').Path)
$sizes = @(16, 24, 32, 48, 64, 96, 128, 256)
$frames = [Collections.Generic.List[byte[]]]::new()
$icon = [IO.BinaryWriter]::new([IO.File]::Create((Join-Path $PWD 'Studora.ico')))
try {
    $icon.Write([uint16]0)
    $icon.Write([uint16]1)
    $icon.Write([uint16]$sizes.Count)
    $offset = 6 + 16 * $sizes.Count
    foreach ($n in $sizes) {
        $bmp = [System.Drawing.Bitmap]::new($logo, $n, $n)
        $buf = [IO.MemoryStream]::new()
        $bmp.Save($buf, [System.Drawing.Imaging.ImageFormat]::Png)
        $bytes = $buf.ToArray()
        $bmp.Dispose()
        $buf.Dispose()
        $icon.Write([byte]($n % 256))
        $icon.Write([byte]($n % 256))
        $icon.Write([uint16]0)
        $icon.Write([uint16]1)
        $icon.Write([uint16]32)
        $icon.Write([int]$bytes.Length)
        $icon.Write([int]$offset)
        $offset += $bytes.Length
        $frames.Add($bytes)
    }
    foreach ($frame in $frames) { $icon.Write([byte[]]$frame) }
} finally {
    $icon.Dispose()
    $logo.Dispose()
}

$version = $env:STUDORA_VERSION
if (!$version) { $version = '3.0.5' }
if ($version -notmatch '^3\.0\.[1-9][0-9]{0,4}$') { throw "Geçersiz sürüm: $version" }
$tools = Join-Path $PSScriptRoot 'tools'
dotnet tool install vpk --tool-path $tools --version 1.2.161
if ($LASTEXITCODE) { throw "Velopack kurulamadı." }

function New-StudoraPackage([string]$Number, [string]$Folder, [bool]$Fixture) {
    $payload = Join-Path $PSScriptRoot "$Folder/app"
    $releases = Join-Path $PSScriptRoot "$Folder/releases"
    $properties = @("-p:Version=$Number")
    if ($Fixture) { $properties += '-p:DefineConstants=UPDATE_FIXTURE' }
    dotnet build ./Studora.csproj -c Release --nologo -o $payload @properties
    if ($LASTEXITCODE) { throw "Studora derlenemedi." }
    if (!(Get-ChildItem -Path $payload -Recurse -File -Filter WebView2Loader.dll |
        Where-Object { $_.FullName -notmatch 'win-(x86|arm64)' })) { throw 'WebView2Loader x64 bulunamadı.' }
    if (!$Fixture) {
        Copy-Item -Recurse -Path ./ui -Destination (Join-Path $payload 'ui')
    }
    & "$tools/vpk.exe" pack --packId Studora.Windows --packVersion $Number --packTitle Studora --packAuthors Studora `
        --packDir $payload --mainExe Studora.exe --icon ./Studora.ico --framework 'net48,webview2' --noPortable `
        --aumid Studora.Desktop.Windows --shortcuts 'Desktop,StartMenuRoot' --channel win --outputDir $releases
    if ($LASTEXITCODE) { throw "Windows paketi üretilemedi." }
}

# Test-only installation with the previous version and a local update source.
# None of its files or compile options enter the production package.
if ($env:GITHUB_ACTIONS -eq 'true') { New-StudoraPackage '3.0.0' 'fixture' $true }
New-StudoraPackage $version 'build' $false
New-Item ./out -ItemType Directory -Force | Out-Null
$setup = @(Get-ChildItem ./build/releases/*-Setup.exe)
if ($setup.Count -ne 1) { throw 'Kurulum dosyası bulunamadı.' }
Copy-Item $setup[0].FullName ./out/Studora-Setup.exe
$feed = Get-Content ./build/releases/releases.win.json -Raw | ConvertFrom-Json
$feed.Assets = @($feed.Assets | Where-Object { $_.Version -eq $version -and $_.Type -in @('Full','Delta') })
if (@($feed.Assets | Where-Object Type -eq 'Full').Count -ne 1) { throw 'Tam paket bulunamadı.' }
foreach ($asset in $feed.Assets) {
    if ($asset.PackageId -ne 'Studora.Windows' -or $asset.FileName -cnotmatch "^Studora\.Windows-$([regex]::Escape($version))-(full|delta)\.nupkg$") {
        throw "Beklenmeyen paket adı: $($asset.FileName)"
    }
    $package = Get-Item (Join-Path './build/releases' $asset.FileName)
    if ($package.Length -ne $asset.Size -or (Get-FileHash $package.FullName -Algorithm SHA256).Hash -ne $asset.SHA256) {
        throw 'Paket boyutu veya SHA-256 hatalı.'
    }
    Copy-Item $package.FullName ./out/
}
$feed | ConvertTo-Json -Depth 12 | Set-Content ./out/releases.win.json -Encoding utf8NoBOM
Get-ChildItem ./out | Format-Table Name,Length
