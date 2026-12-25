$ErrorActionPreference = "SilentlyContinue"
$RepoDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BgScript = Join-Path $RepoDir "Start-MoonUp-Background.ps1"
$Url = "http://127.0.0.1:8000"

# Ensure backend server is running
& $BgScript

# Wait up to 15 seconds for /api/health
$ready = $false
for ($i = 0; $i -lt 30; $i++) {
    try {
        $h = Invoke-RestMethod -Uri "$Url/api/health" -TimeoutSec 2 -ErrorAction Stop
        if ($h.status -eq "ok") {
            $ready = $true
            break
        }
    } catch {
        Start-Sleep -Milliseconds 500
    }
}

# Launch in standalone App Mode (Brave -> Edge -> Default Browser fallback)
$Brave = "C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe"
$Edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

if (Test-Path $Brave) {
    Start-Process -FilePath $Brave -ArgumentList "--app=$Url"
} elseif (Test-Path $Edge) {
    Start-Process -FilePath $Edge -ArgumentList "--app=$Url"
} else {
    Start-Process $Url
}
