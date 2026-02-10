@echo off
title VoiceKeeper Backend
cd /d "%~dp0backend"

:: Create venv if it doesn't exist
if not exist "venv\Scripts\activate.bat" goto :setup
goto :run

:setup
echo [1/3] Creating virtual environment...
python -m venv venv
call venv\Scripts\activate.bat
echo [2/3] Installing dependencies - this may take a few minutes...
pip install -r requirements.txt
if errorlevel 1 goto :installfailed
goto :start

:installfailed
echo.
echo ======================================
echo   Install failed! See errors above.
echo ======================================
echo.
pause
exit /b 1

:run
call venv\Scripts\activate.bat
echo Virtual environment activated.
goto :start

:start
echo.
echo [3/3] Starting FastAPI server on http://localhost:8000
echo        API docs at http://localhost:8000/docs
echo        Press Ctrl+C to stop.
echo.
uvicorn app.main:app --reload --port 8000
pause
