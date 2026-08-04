@echo off
title Parkinson's AI Full-Stack Setup
echo ==========================================================
echo      🧠 Parkinson's Disease Detection AI Setup Launcher
echo ==========================================================
echo Running PowerShell installation script with bypassed execution policy...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup.ps1"
pause
