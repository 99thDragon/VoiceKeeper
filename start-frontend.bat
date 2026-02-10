@echo off
title VoiceKeeper Frontend
cd /d "%~dp0frontend"

:: Install dependencies if needed
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
)

echo.
echo Starting Next.js on http://localhost:3000
echo Press Ctrl+C to stop.
echo.
npm run dev
pause
