#Requires -Version 7.2
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if ($env:GITHUB_ACTIONS -ne 'true' -or $env:RUNNER_ENVIRONMENT -ne 'github-hosted') {
    throw 'Bu test kurulum ve kaldırma yapar. Geçici GitHub Actions Windows makinesinde çalıştır.'
}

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
Invoke-StudoraCheck $setup @('--silent','--installto',"`"$dir`"") 180
$app = Join-Path $dir 'current/Studora.exe'
$remove = Join-Path $dir 'Update.exe'
if (!(Test-Path $app) -or !(Test-Path $remove)) { throw "Kurulum dosyaları eksik." }
foreach ($folder in @('Programs','DesktopDirectory')) {
    $shortcut = Join-Path ([Environment]::GetFolderPath($folder)) 'Studora.lnk'
    if (!(Test-Path $shortcut)) { throw "Kısayol eksik: $folder" }
    $target = (New-Object -ComObject WScript.Shell).CreateShortcut($shortcut).TargetPath
    if ($target -ne $app) { throw "Kısayol hedefi hatalı: $folder" }
}
Write-Host 'Kurulum ve iki kısayol doğrulandı.'
$env:STUDORA_STRESS = '1'
try {
    Invoke-StudoraCheck $app @('--self-test') 330
} finally {
    Remove-Item Env:STUDORA_STRESS
    Get-Content "$env:TEMP/Studora-Desktop-Checks.txt" -ErrorAction SilentlyContinue
}
# Compare the compiled interface with Windows' own definition, including on workers without Explorer.
$sdkHeader = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\Include\*\um\ShObjIdl_core.h" |
    Sort-Object FullName -Descending | Select-Object -First 1
if (!$sdkHeader -or (Get-Content $sdkHeader.FullName -Raw) -notmatch 'MIDL_INTERFACE\("([0-9a-f-]{36})"\)\s*ITaskbarList3\s*:\s*public\s+ITaskbarList2') {
    throw 'Windows SDK görev çubuğu arayüz tanımı bulunamadı.'
}
$sdkIid = $Matches[1]
if (!(Select-String -Path "$env:TEMP/Studora-Desktop-Checks.txt" -SimpleMatch "ITaskbarList3 IID $sdkIid" -Quiet)) {
    throw 'Derlenen ITaskbarList3 tanımı Windows SDK ile eşleşmiyor.'
}
Write-Host "Windows SDK ile ITaskbarList3 doğrulandı. $sdkIid"
Write-Host 'Ağ erişimi kapalıyken yerel uygulama, tam ekran, menüden ayrı sayaç, iki sayaç tipi, süre ilerlemesi, taşıma, orantılı boyutlandırma, duraklatma, sürdürme, mola, geri taşıma, kayıt ve gizleme doğrulandı.'

# Repeat a real desktop launch outside the diagnostic profile. The second launch
# must restore the first window without leaving another desktop process running.
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class WindowCheck {
    [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hwnd);
    [DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr hwnd, int command);
}
'@
function Wait-UntilStudora([scriptblock]$Condition, [string]$ErrorText) {
    $until = [DateTime]::UtcNow.AddSeconds(25)
    do {
        if (& $Condition) { return }
        Start-Sleep -Milliseconds 250
    } while ([DateTime]::UtcNow -lt $until)
    throw $ErrorText
}
function Get-StudoraProcess {
    Get-Process -Name Studora -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $app }
}
function Close-StudoraWindow($TargetProcess) {
    $TargetProcess.Refresh()
    $processHandle = $TargetProcess.Handle
    Write-Host "Kapatılıyor: $($TargetProcess.Id) $($TargetProcess.MainWindowTitle)"
    if (!$TargetProcess.CloseMainWindow()) { throw 'Pencereye kapatma isteği gönderilemedi.' }
    if (!$TargetProcess.WaitForExit(20000)) {
        $TargetProcess.Refresh()
        Write-Host "Durum: $($TargetProcess.MainWindowTitle) yanıt veriyor: $($TargetProcess.Responding)"
        Get-Process -Name Studora,WerFault -ErrorAction SilentlyContinue | Format-Table Id,MainWindowTitle,Responding
        Get-WinEvent -FilterHashtable @{LogName='Application'; StartTime=(Get-Date).AddMinutes(-2); ProviderName='.NET Runtime'} -ErrorAction SilentlyContinue |
            Where-Object Message -match 'Studora.exe' | Select-Object -First 1 -ExpandProperty Message
        throw 'Pencere 20 saniyede kapanmadı.'
    }
    if ($TargetProcess.ExitCode -ne 0) { throw "Çıkış kodu: $($TargetProcess.ExitCode)" }
    Write-Host 'Uygulama başarıyla kapandı.'
}
$desktopShortcut = Join-Path ([Environment]::GetFolderPath('DesktopDirectory')) 'Studora.lnk'
Start-Process -FilePath $desktopShortcut
Wait-UntilStudora { @(Get-StudoraProcess | Where-Object { $_.MainWindowTitle -like 'Studora*' -and $_.MainWindowHandle -ne [IntPtr]::Zero }).Count -eq 1 } 'Başlangıç penceresi bulunamadı.'
Close-StudoraWindow (Get-StudoraProcess)
Start-Process -FilePath $desktopShortcut
Wait-UntilStudora { @(Get-StudoraProcess | Where-Object { $_.MainWindowTitle -eq 'Studora' -and $_.MainWindowHandle -ne [IntPtr]::Zero }).Count -eq 1 } 'Ana pencere açılamadı.'
$first = Get-StudoraProcess
$hwnd = $first.MainWindowHandle
[void][WindowCheck]::ShowWindowAsync($hwnd, 6)
Wait-UntilStudora { [WindowCheck]::IsIconic($hwnd) } 'Pencere simge durumuna küçültülemedi.'
Start-Process -FilePath $desktopShortcut
Wait-UntilStudora {
    $list = @(Get-StudoraProcess)
    $list.Count -eq 1 -and $list[0].Id -eq $first.Id -and $list[0].MainWindowHandle -eq $hwnd -and ![WindowCheck]::IsIconic($hwnd)
} 'Kısayol ikinci açılışta mevcut pencereyi geri getirmedi.'
Close-StudoraWindow $first
Write-Host 'Masaüstü kısayolu, tek pencere, geri yükleme ve normal çıkış doğrulandı.'
Invoke-StudoraCheck $remove @('--silent','uninstall')
Wait-UntilStudora { !(Test-Path $app) } 'Kaldırma testi başarısız.'
Write-Host 'Kaldırma doğrulandı.'
$hash = (Get-FileHash $setup -Algorithm SHA256).Hash
Write-Host "Studora-Setup.exe SHA256 $hash"
if ($env:GITHUB_STEP_SUMMARY) {
    "Windows x64 kurulum ve uygulama testleri geçti. SHA256 $hash" >> $env:GITHUB_STEP_SUMMARY
}

# Rehearse download, checksum rejection, next-launch upgrade and restart
# without connecting to the production channel or touching a real profile.
$fixture = Join-Path $env:RUNNER_TEMP ('Test-' + [Guid]::NewGuid().ToString('N'))
$fixtureSetup = (Get-ChildItem ./fixture/releases/*-Setup.exe).FullName
Invoke-StudoraCheck $fixtureSetup @('--silent', '--installto', "`"$fixture`"") 180
$app = Join-Path $fixture 'current/Studora.exe'
$local = Join-Path $env:RUNNER_TEMP 'StudoraTestFeed'
New-Item $local -ItemType Directory -Force | Out-Null
Copy-Item ./out/*-full.nupkg $local
$fixtureFeed = Get-Content ./out/releases.win.json -Raw | ConvertFrom-Json
$fixtureFeed.Assets = @($fixtureFeed.Assets | Where-Object Type -eq 'Full')
$feedPath = Join-Path $local 'releases.win.json'
$correctHash = $fixtureFeed.Assets[0].SHA256
$fixtureFeed.Assets[0].SHA256 = '0' * 64
$fixtureFeed | ConvertTo-Json -Depth 12 | Set-Content $feedPath -Encoding utf8NoBOM
$bad = Start-Process $app -ArgumentList '--stage-fixture' -PassThru -Wait
if ($bad.ExitCode -ne 73 -or (Get-Content "$env:TEMP/StudoraFixture.log" -Raw) -notmatch 'ChecksumFailedException') {
    Get-Content "$env:TEMP/StudoraFixture.log" -ErrorAction SilentlyContinue
    throw 'Bozuk paketin reddedilmesi doğrulanamadı.'
}
Write-Host 'Yanlış SHA-256 değeri reddedildi.'
$fixtureFeed.Assets[0].SHA256 = $correctHash
$fixtureFeed | ConvertTo-Json -Depth 12 | Set-Content $feedPath -Encoding utf8NoBOM
try { Invoke-StudoraCheck $app @('--stage-fixture') } catch {
    Get-Content "$env:TEMP/StudoraFixture.log" -ErrorAction SilentlyContinue
    throw
}
if ((Get-Item $app).VersionInfo.ProductVersion -notlike '3.0.0*') { throw 'Açık sürüm indirirken değişti.' }
$marker = Join-Path $env:LOCALAPPDATA 'Studora/WebView2/Studora-test-marker'
New-Item -ItemType File -Path $marker -Force | Out-Null
Start-Process $app
Wait-UntilStudora {
    (Test-Path $app) -and (Get-Item $app).VersionInfo.ProductVersion -eq $fixtureFeed.Assets[0].Version -and
        @(Get-StudoraProcess | Where-Object MainWindowTitle -eq 'Studora').Count -eq 1
} 'Sonraki açılışta güncelleme doğrulanamadı.'
if (!(Test-Path $marker)) { throw 'Kullanıcı verisi klasörü korunamadı.' }
Close-StudoraWindow (Get-StudoraProcess)
Invoke-StudoraCheck (Join-Path $fixture 'Update.exe') @('--silent','uninstall')
Write-Host "Güncelleme doğrulandı. 3.0.0 -> $($fixtureFeed.Assets[0].Version). Profil dizini korundu."
