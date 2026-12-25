@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ========================================================
echo   MoonUp + Pear - Local Windows Launcher (127.0.0.1:8000)
echo ========================================================
echo.

where python >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not on PATH. Install Python 3.11+ and retry.
    pause
    exit /b 1
)

if not exist ".venv\Scripts\python.exe" (
    echo [MoonUp] Creating Python virtual environment in .venv...
    python -m venv .venv
    if errorlevel 1 (
        echo [ERROR] Failed to create .venv
        pause
        exit /b 1
    )
)

echo [MoonUp] Ensuring backend dependencies are installed...
".venv\Scripts\python.exe" -m pip install --quiet -r requirements.txt
if errorlevel 1 (
    echo [ERROR] Failed to install Python dependencies from requirements.txt
    pause
    exit /b 1
)

if not exist "frontend\dist\index.html" (
    echo [MoonUp] frontend\dist not found. Attempting frontend build...
    where npm >nul 2>&1
    if errorlevel 1 (
        echo [WARN] npm not found; API will still start, but UI needs frontend\dist.
    ) else (
        pushd frontend
        call npm install
        call npm run build
        popd
    )
)

echo [MoonUp] Starting FastAPI server at http://127.0.0.1:8000 ...
echo [MoonUp] Close this window or press Ctrl+C to stop MoonUp.
echo.

start "" cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:8000"
".venv\Scripts\python.exe" -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
set EXIT_CODE=%errorlevel%
if not "%EXIT_CODE%"=="0" (
    echo.
    echo [ERROR] MoonUp server exited with code %EXIT_CODE%.
    pause
)
exit /b %EXIT_CODE%
