[Setup]
AppId=Studora.Desktop.Windows
AppName=Studora
AppVersion=2.0.0
AppPublisher=Studora
AppPublisherURL=https://studora.com.tr/
DefaultDirName={localappdata}\Programs\Studora
DisableProgramGroupPage=yes
DisableDirPage=auto
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
WizardStyle=modern
SetupIconFile=Studora.ico
UninstallDisplayIcon={app}\Studora.exe
OutputDir=out
OutputBaseFilename=Studora-Setup
VersionInfoDescription=Studora Windows Kurulumu
VersionInfoProductName=Studora
VersionInfoVersion=2.0.0.0
Compression=lzma2
SolidCompression=no
CloseApplications=yes
RestartApplications=no
UsePreviousTasks=yes

[Languages]
Name: "tr"; MessagesFile: "compiler:Languages\Turkish.isl"

[Tasks]
Name: "desktopicon"; Description: "Masaüstüne Studora kısayolu ekle"; GroupDescription: "Kısayollar"

[Files]
Source: "ui\*"; DestDir: "{app}\ui"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "bin\Release\net48\Studora.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "bin\Release\net48\Studora.exe.config"; DestDir: "{app}"; Flags: ignoreversion skipifsourcedoesntexist
Source: "bin\Release\net48\*.dll"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "MicrosoftEdgeWebview2Setup.exe"; DestDir: "{tmp}"; Flags: deleteafterinstall; Check: NeedsRuntime

[Icons]
Name: "{userprograms}\Studora"; Filename: "{app}\Studora.exe"; AppUserModelID: "Studora.Desktop.Windows"
Name: "{userdesktop}\Studora"; Filename: "{app}\Studora.exe"; Tasks: desktopicon; AppUserModelID: "Studora.Desktop.Windows"

[Run]
Filename: "{tmp}\MicrosoftEdgeWebview2Setup.exe"; Parameters: "/silent /install"; StatusMsg: "Microsoft Edge WebView2 yükleniyor…"; Flags: waituntilterminated; Check: NeedsRuntime
Filename: "{app}\Studora.exe"; Description: "Studora'yı aç"; Flags: nowait postinstall skipifsilent

[Code]
function NeedsRuntime: Boolean;
var
  Version: String;
  Key: String;
begin
  Key := 'Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';
  Result := not ((RegQueryStringValue(HKLM32, Key, 'pv', Version) and (Version <> '') and (Version <> '0.0.0.0')) or
    (RegQueryStringValue(HKCU, Key, 'pv', Version) and (Version <> '') and (Version <> '0.0.0.0')));
end;

function InitializeSetup(): Boolean;
begin
  Result := IsDotNetInstalled(net48, 0);
  if not Result then
    SuppressibleMsgBox('Studora için .NET Framework 4.8 veya daha yeni bir sürüm gerekiyor. Windows Update üzerinden yükleyip tekrar dene.', mbError, MB_OK, IDOK);
end;
