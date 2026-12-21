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
Write-Host 'Ağ erişimi kapalıyken yerel uygulama, tam ekran, menüden ayrı sayaç, duraklatma, sürdürme, mola, geri taşıma, kayıt ve gizleme doğrulandı.'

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
Invoke-StudoraCheck $remove @('/VERYSILENT','/SUPPRESSMSGBOXES','/NORESTART')
if (Test-Path $app) { throw 'Kaldırma testi başarısız.' }
Write-Host 'Kaldırma doğrulandı.'
$hash = (Get-FileHash $setup -Algorithm SHA256).Hash
Write-Host "Studora-Setup.exe SHA256 $hash"
if ($env:GITHUB_STEP_SUMMARY) {
    "Windows x64 kurulum ve uygulama testleri geçti. SHA256 $hash" >> $env:GITHUB_STEP_SUMMARY
}
