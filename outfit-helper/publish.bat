@echo off
setlocal
cd /d "%~dp0"
echo Starting publish...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\publish.ps1" > "%~dp0publish.log" 2>&1
type "%~dp0publish.log"
echo.
echo Done. See publish.log for details.
pause
