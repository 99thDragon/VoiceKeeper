@echo off
title VoiceKeeper Launcher
echo Starting VoiceKeeper...
echo.

:: Start backend in a new window
start "VoiceKeeper Backend" cmd /k "%~dp0start-backend.bat"

:: Wait a moment for backend to begin loading
timeout /t 3 /nobreak >nul

:: Start frontend in a new window
start "VoiceKeeper Frontend" cmd /k "%~dp0start-frontend.bat"

echo.
echo Both servers launching in separate windows.
echo   Backend:  http://localhost:8000
echo   Frontend: http://localhost:3000
echo.
echo You can close this window.
pause
