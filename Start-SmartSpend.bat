@echo off
title SmartSpend AI - Full-Stack Launcher
echo Starting SmartSpend AI...
echo.
if not exist "%~dp0frontend\node_modules" (
  echo Opening standalone SmartSpend-AI.html in your browser for instant preview...
  start "" "%~dp0SmartSpend-AI.html"
  exit /b
)
start "SmartSpend AI - ML Service" cmd /k "cd /d %~dp0ai-service && python app.py"
start "SmartSpend AI - Backend" cmd /k "cd /d %~dp0backend && npm start"
start "SmartSpend AI - Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"
timeout /t 4 >nul
start "" "http://localhost:5173"
