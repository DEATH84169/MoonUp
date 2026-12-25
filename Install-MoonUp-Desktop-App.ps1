$RepoDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$Shell = New-Object -ComObject WScript.Shell

# 1. Desktop App Shortcut: Start MoonUp.lnk
$DesktopLink = Join-Path ([Environment]::GetFolderPath("Desktop")) "Start MoonUp.lnk"
$AppScript = Join-Path $RepoDir "Launch-MoonUp-DesktopApp.ps1"
$sc = $Shell.CreateShortcut($DesktopLink)
$sc.TargetPath = "powershell.exe"
$sc.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$AppScript`""
$sc.WorkingDirectory = $RepoDir
$sc.Description = "Open MoonUp Investment Intelligence App (http://127.0.0.1:8000)"
$Brave = "C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe"
if (Test-Path $Brave) { $sc.IconLocation = "$Brave,0" }
$sc.Save()

# 2. Windows Startup Auto-Start Shortcut (keeps http://127.0.0.1:8000 always ready at login)
$StartupDir = [Environment]::GetFolderPath("Startup")
$StartupLink = Join-Path $StartupDir "MoonUp-Local-Server.lnk"
$BgScript = Join-Path $RepoDir "Start-MoonUp-Background.ps1"
$sc2 = $Shell.CreateShortcut($StartupLink)
$sc2.TargetPath = "powershell.exe"
$sc2.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$BgScript`""
$sc2.WorkingDirectory = $RepoDir
$sc2.Description = "Keep MoonUp local server running on http://127.0.0.1:8000"
$sc2.Save()

Write-Output "Created Desktop App shortcut: $DesktopLink"
Write-Output "Created Startup auto-run shortcut: $StartupLink"
