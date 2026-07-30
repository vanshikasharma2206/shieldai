@echo off
echo.
echo  ShieldAI - Quick Start (Windows)
echo ====================================
echo.

REM Check for .env
if not exist backend\.env (
    echo  Creating .env from template...
    copy backend\.env.example backend\.env
    echo  IMPORTANT: Edit backend\.env and add your ANTHROPIC_API_KEY
    echo.
    pause
)

REM Start backend in new window
echo  Starting backend on http://localhost:8000 ...
start "ShieldAI Backend" cmd /k "cd backend && pip install -r requirements.txt && python main.py"

REM Wait 3 seconds
timeout /t 3 /nobreak > nul

REM Start frontend in new window  
echo  Starting frontend on http://localhost:5173 ...
start "ShieldAI Frontend" cmd /k "cd frontend && npm install && npm run dev"

echo.
echo  ShieldAI starting...
echo  Open: http://localhost:5173
echo.
pause
