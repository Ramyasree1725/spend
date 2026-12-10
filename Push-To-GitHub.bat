@echo off
cd /d "%~dp0"
echo Pushing SmartSpend AI to https://github.com/Ramyasree1725/spend.git ...
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Git is not installed on this PC. Install Git from https://git-scm.com/downloads first.
  pause
  exit /b 1
)

if not exist ".git" (
  git init
)

git branch -M main
git remote remove origin >nul 2>nul
git remote add origin https://github.com/Ramyasree1725/spend.git

git add .
git commit -m "Add SmartSpend AI full-stack MERN, Python ML, tests, Docker, and standalone web app"

echo.
echo Pushing to GitHub (sign in if a GitHub login window appears)...
git push -u origin main
if errorlevel 1 (
  echo.
  echo Initial push rejected - trying pull with --allow-unrelated-histories and pushing again...
  git pull origin main --allow-unrelated-histories --no-edit
  git push -u origin main
)

echo.
echo Done! Press any key to close.
pause
