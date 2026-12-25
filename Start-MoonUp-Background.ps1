$ErrorActionPreference = "SilentlyContinue"
$RepoDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$PyExe = Join-Path $RepoDir ".venv\Scripts\python.exe"
$LogOut = Join-Path $RepoDir "data\moonup_server.log"
$LogErr = Join-Path $RepoDir "data\moonup_server_err.log"

if (-not (Test-Path $PyExe)) { exit 1 }

# Skip if already responding on 127.0.0.1:8000
try {
    $null = Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/health" -TimeoutSec 2 -ErrorAction Stop
    exit 0
} catch {
    # Not running yet; start silently in background
}

New-Item -ItemType Directory -Path (Join-Path $RepoDir "data") -Force | Out-Null
Start-Process -FilePath $PyExe `
    -ArgumentList "-m", "uvicorn", "backend.main:app", "--host", "127.0.0.1", "--port", "8000" `
    -WorkingDirectory $RepoDir `
    -WindowStyle Hidden `
    -RedirectStandardOutput $LogOut `
    -RedirectStandardError $LogErr
