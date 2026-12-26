@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "TARGET=%~1"
if "%TARGET%"=="" set "TARGET=template"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js не найден. Скачай его с https://nodejs.org и запусти снова.
  echo.
  pause
  exit /b 2
)
node lint\lint.mjs "%TARGET%"
echo.
pause
