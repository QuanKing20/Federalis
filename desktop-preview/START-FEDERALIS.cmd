@echo off
setlocal
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Federalis requires Node.js 22 or newer on this computer.
  pause
  exit /b 1
)
node "%~dp0tools\runtime-profile\desktop.cjs" %*
set "FEDERALIS_EXIT=%ERRORLEVEL%"
if not "%FEDERALIS_EXIT%"=="0" pause
exit /b %FEDERALIS_EXIT%
