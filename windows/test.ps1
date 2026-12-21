#Requires -Version 7.2
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

function Invoke-StudoraCheck([string]$Exe, [string[]]$Options, [int]$Seconds = 90) {
    $run = Start-Process -FilePath $Exe -ArgumentList $Options -PassThru
    if (!$run.WaitForExit(1000 * $Seconds)) {
        $run.Kill()
        throw "Süre aşıldı: $Exe"
    }
    if ($run.ExitCode -ne 0) { throw "$Exe çıkış kodu: $($run.ExitCode)" }
}

# New temporary folder on a clean, disposable Windows worker.
$dir = Join-Path $env:RUNNER_TEMP ('Studora-' + [Guid]::NewGuid().ToString('N'))
$setup = (Resolve-Path ./out/Studora-Setup.exe).Path
Invoke-StudoraCheck $setup @('/VERYSILENT','/SUPPRESSMSGBOXES','/NORESTART','/TASKS=desktopicon',"/DIR=`"$dir`"") 180
$app = Join-Path $dir 'Studora.exe'
$remove = Join-Path $dir 'unins000.exe'
if (!(Test-Path $app) -or !(Test-Path $remove)) { throw "Kurulum dosyaları eksik." }
foreach ($folder in @('Programs','DesktopDirectory')) {
    $shortcut = Join-Path ([Environment]::GetFolderPath($folder)) 'Studora.lnk'
    if (!(Test-Path $shortcut)) { throw "Kısayol eksik: $folder" }
    $target = (New-Object -ComObject WScript.Shell).CreateShortcut($shortcut).TargetPath
    if ($target -ne $app) { throw "Kısayol hedefi hatalı: $folder" }
}
Write-Host 'Kurulum ve iki kısayol doğrulandı.'
Invoke-StudoraCheck $app @('--self-test')
Write-Host 'WebView2, giriş ekranı, bağlantı kısıtları, mini sayaç, gizleme ve tam ekran testleri geçti.'
Invoke-StudoraCheck $remove @('/VERYSILENT','/SUPPRESSMSGBOXES','/NORESTART')
if (Test-Path $app) { throw 'Kaldırma testi başarısız.' }
Write-Host 'Kaldırma doğrulandı.'
$hash = (Get-FileHash $setup -Algorithm SHA256).Hash
Write-Host "Studora-Setup.exe SHA256 $hash"
if ($env:GITHUB_STEP_SUMMARY) {
    "Windows x64 kurulum ve uygulama testleri geçti. SHA256 $hash" >> $env:GITHUB_STEP_SUMMARY
}
