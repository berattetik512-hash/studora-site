# Invoked only by the read-only Windows validation job, after test.ps1.
# Build the unmodified production updater as 3.0.0. It has no local feed override.
$root = 'https://github.com/berattetik512-hash/studora-site/releases/latest/download'
$feed = Invoke-RestMethod "$root/releases.win.json" -MaximumRetryCount 3
$target = $feed.Assets | Where-Object Type -eq Full
if ($target.PackageId -ne 'Studora.Windows' -or $target.Version -notmatch '^3\.0\.[1-9][0-9]*$' -or
    $target.FileName -ne "Studora.Windows-$($target.Version)-full.nupkg") { throw 'Yayın bilgisi geçersiz.' }
$folder = Join-Path $PSScriptRoot 'build/public-test'
dotnet build ./Studora.csproj --nologo -c Release -o $folder -p:Version=3.0.0
if ($LASTEXITCODE) { throw 'Test sürümü derlenemedi.' }
Copy-Item ./ui (Join-Path $folder 'ui') -Recurse
& ./tools/vpk.exe pack --packId Studora.Windows --packVersion 3.0.0 --packTitle Studora --packAuthors Studora `
    --packDir $folder --mainExe Studora.exe --icon ./Studora.ico --framework 'net48,webview2' --noPortable `
    --aumid Studora.Desktop.Windows --shortcuts 'Desktop,StartMenuRoot' --channel win --outputDir ./build/probe
if ($LASTEXITCODE) { throw 'Test paketi oluşturulamadı.' }
$dir = Join-Path $env:RUNNER_TEMP ('Studora-public-' + [Guid]::NewGuid().ToString('N'))
Invoke-StudoraCheck (Get-ChildItem ./build/probe/*-Setup.exe).FullName @('--silent','--installto',"`"$dir`"") 180
$app = Join-Path $dir 'current/Studora.exe'
$download = Join-Path "$dir/packages" $target.FileName
$process = Start-Process -FilePath $app -PassThru
$limit = [DateTime]::UtcNow.AddMinutes(3)
while (!(Test-Path $download) -and [DateTime]::UtcNow -lt $limit -and !$process.HasExited) {
    Start-Sleep -Seconds 1
}
if (!(Test-Path $download) -or (Get-FileHash $download).Hash -ne $target.SHA256) {
    throw 'Masaüstü istemcisi geçerli güncellemeyi herkese açık kaynaktan indiremedi.'
}
Write-Host "İstemci güncellemeyi canlı GitHub Releases kanalından indirdi. $($target.FileName)"
# A second shortcut click must not trigger a restart while a session is open.
$again = Start-Process $app -PassThru
if (!$again.WaitForExit(12000) -or $again.ExitCode -ne 0 -or $process.HasExited -or
    (Get-Item $app).VersionInfo.ProductVersion -ne '3.0.0') { throw 'İkinci açılış uygulamayı değiştirdi.' }
Write-Host 'İkinci açılış çalışan süreci kesmedi.'
Close-StudoraWindow $process
Start-Process $app
Wait-UntilStudora {
    (Test-Path $app) -and (Get-Item $app).VersionInfo.ProductVersion -eq $target.Version -and
        @(Get-StudoraProcess | Where-Object MainWindowTitle -eq 'Studora').Count -eq 1
} 'İndirilen sürüm yeniden başlatmada açılmadı.'
Close-StudoraWindow (Get-StudoraProcess)
Invoke-StudoraCheck (Join-Path $dir 'Update.exe') @('--silent','uninstall')
Write-Host "Canlı güncelleme doğrulandı. 3.0.0 -> $($target.Version)"
