@echo off
setlocal
cd /d "%~dp0"
where.exe node >nul 2>&1
if errorlevel 1 (
 echo This project requires Node.js 22.13 or newer.
 pause
 exit /b 1
)
node scripts\install.js
if errorlevel 1 (
 pause
 exit /b 1
)
call "%USERPROFILE%\Desktop\Project\GIFT Young Builder\Start.cmd"
