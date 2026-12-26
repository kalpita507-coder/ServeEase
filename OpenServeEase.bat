@echo off
title ServeEase - starting...
cd /d "%~dp0"

echo ============================================
echo   ServeEase - Local Service Booking Platform
echo ============================================
echo.

if not exist "node_modules\" (
  echo First time setup: installing packages, please wait...
  call npm install
  echo.
)

echo Starting the website server...
echo Keep the black server window OPEN while using the website.
echo Close that window to stop the website.
echo.

start "ServeEase Server (keep open)" npm run dev

echo Waiting for server to start...
timeout /t 5 /nobreak >nul

echo Opening http://localhost:5173 in your browser...
start http://localhost:5173

echo.
echo Done! If the browser did not open, type this address manually:
echo http://localhost:5173
echo.
pause
