@echo off
setlocal
cd /d "%~dp0"
echo.
echo ==========================================
echo   Day 1 - Signup Page
echo ==========================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node.js LTS from https://nodejs.org/
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Reinstall Node.js LTS and reopen this window.
  pause
  exit /b 1
)
if not exist "node_modules" (
  echo Installing project dependencies...
  call npm install
  if errorlevel 1 (
    echo Dependency installation failed.
    pause
    exit /b 1
  )
)
echo.
echo Starting local website...
echo When Vite starts, open http://localhost:5173/ in Chrome.
echo Keep this window open while using the website.
echo.
call npm run dev
pause
