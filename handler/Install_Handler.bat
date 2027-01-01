@echo off
title Web to External Play - Windows Handler Setup
echo ============================================================
echo   Web to External Play - Protocol Handler Setup
echo ============================================================
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0register_protocol.ps1"
if errorlevel 1 (
    echo.
    echo [ERROR] Registration failed. See the error message above.
)
echo.
pause
