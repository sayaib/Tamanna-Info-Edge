@echo off
setlocal

set "APP_ROOT=%~dp0"
set "APP_URL=http://localhost:3000"
set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"

if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%LocalAppData%\Google\Chrome\Application\chrome.exe"

where npm.cmd >nul 2>&1
if errorlevel 1 (
  echo Node.js and npm are required. Install Node.js, then run this file again.
  pause
  exit /b 1
)

if not exist "%APP_ROOT%backend\node_modules" (
  echo Backend dependencies are missing. Run npm install in the backend folder first.
  pause
  exit /b 1
)

if not exist "%APP_ROOT%frontend\node_modules" (
  echo Frontend dependencies are missing. Run npm install in the frontend folder first.
  pause
  exit /b 1
)

echo Starting Tamanna Info Edge...
start "Tamanna Info Edge Backend" /min cmd /c "cd /d \"%APP_ROOT%backend\" && npm.cmd start"
start "Tamanna Info Edge Frontend" /min cmd /c "cd /d \"%APP_ROOT%frontend\" && npm.cmd run dev -- --host 127.0.0.1"

echo Waiting for the application to start...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$deadline = (Get-Date).AddSeconds(45); while ((Get-Date) -lt $deadline) { if (Test-NetConnection -ComputerName localhost -Port 3000 -InformationLevel Quiet) { exit 0 }; Start-Sleep -Seconds 1 }; exit 1"

if errorlevel 1 (
  echo The application did not start on port 3000 within 45 seconds.
  pause
  exit /b 1
)

if exist "%CHROME%" (
  start "Tamanna Info Edge" "%CHROME%" --app="%APP_URL%"
) else (
  echo Google Chrome was not found. Opening the application in your default browser.
  start "Tamanna Info Edge" "%APP_URL%"
)

endlocal
