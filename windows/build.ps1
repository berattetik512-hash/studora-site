#Requires -Version 7.2
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
python ./bundle.py
if ($LASTEXITCODE -ne 0) { throw "Uygulama dosyaları birleştirilemedi." }

# Render the existing website icon at Windows shell sizes.
Add-Type -AssemblyName System.Drawing
$logo = [System.Drawing.Image]::FromFile((Resolve-Path '../icon-512.png').Path)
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

dotnet build ./Studora.csproj -c Release --nologo
if ($LASTEXITCODE -ne 0) { throw 'Studora derlenemedi.' }
if (!(Get-ChildItem ./bin/Release/net48/ -Recurse -File -Filter WebView2Loader.dll |
      Where-Object { $_.FullName -notmatch 'win-(x86|arm64)' })) {
    throw 'WebView2Loader x64 bulunamadı.'
}

# Only ship Microsoft's signed Evergreen bootstrapper, used on PCs missing the runtime.
$bootstrap = Join-Path $PWD 'MicrosoftEdgeWebview2Setup.exe'
Invoke-WebRequest 'https://go.microsoft.com/fwlink/p/?LinkId=2124703' -OutFile $bootstrap -MaximumRetryCount 2
$sig = Get-AuthenticodeSignature $bootstrap
if ($sig.Status -ne 'Valid' -or $sig.SignerCertificate.Subject -notmatch 'CN=Microsoft Corporation,') {
    throw 'WebView2 yükleyicisinin Microsoft imzası doğrulanamadı.'
}
$compiler = Join-Path ${env:ProgramFiles(x86)} 'Inno Setup 6\ISCC.exe'
if (!(Test-Path $compiler)) { $compiler = (Get-Command ISCC.exe).Source }
& $compiler /Qp ./installer.iss
if ($LASTEXITCODE -ne 0) { throw 'Kurulum paketi oluşturulamadı.' }
(Get-FileHash ./out/Studora-Setup.exe -Algorithm SHA256).Hash
