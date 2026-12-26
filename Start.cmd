@echo off
setlocal
cd /d "%~dp0"
where.exe node >nul 2>&1
if errorlevel 1 (
 echo Node.js 22.13 or newer is required. Install a current Node.js LTS version first.
 pause
 exit /b 1
)
if not defined TP_PORT set "TP_PORT=4388"
node server\start.js --open
if errorlevel 1 pause
