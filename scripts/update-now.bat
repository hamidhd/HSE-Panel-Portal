@echo off
chcp 65001 >nul
title Danial Steel HSE Portal - Update from GitHub
echo.
echo ============================================================
echo   Updating Danial Steel HSE Portal from GitHub to IIS...
echo ============================================================
echo.

set "SCRIPT_DIR=%~dp0"
set "DEPLOY_PATH=C:\inetpub\wwwroot\danial-hse-portal"
set "BRANCH=main"

powershell -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT_DIR%update-windows.ps1" -DeployPath "%DEPLOY_PATH%" -Branch "%BRANCH%" -Force

echo.
if %ERRORLEVEL% EQU 0 (
  echo [OK] Update finished successfully!
) else (
  echo [ERROR] Update failed. Check logs\update.log for details.
)
echo.
pause
