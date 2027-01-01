@echo off
setlocal
rem Preview-only checkouts omit the original assets. Full checkouts keep their own runtime.
if not exist "%~dp0assets\" if exist "%~dp0desktop-preview\START-REPUBLIC.cmd" "%~dp0desktop-preview\START-REPUBLIC.cmd" %*
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Federalis requires Node.js 22 or newer on this computer.
  pause
  exit /b 1
)
node "%~dp0tools\runtime-profile\desktop.cjs" %*
set "REPUBLIC_EXIT=%ERRORLEVEL%"
if not "%REPUBLIC_EXIT%"=="0" pause
exit /b %REPUBLIC_EXIT%
