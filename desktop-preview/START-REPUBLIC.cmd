@echo off
setlocal
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Republic needs Node.js 22 or newer, which is not installed on this computer.
  echo Download the LTS version from https://nodejs.org , install it, then double-click this file again.
  echo Your saved careers are not affected.
  pause
  exit /b 1
)
node "%~dp0tools\runtime-profile\desktop.cjs" %*
set "REPUBLIC_EXIT=%ERRORLEVEL%"
if not "%REPUBLIC_EXIT%"=="0" pause
exit /b %REPUBLIC_EXIT%
