@echo off
echo Restarting Hostel Management System...

echo.
echo Stopping existing Node.js processes...
taskkill /f /im node.exe 2>nul

echo.
echo Waiting 3 seconds...
timeout /t 3 /nobreak >nul

echo.
echo Starting development servers...
echo Frontend: http://localhost:4028
echo Backend: http://localhost:5002

start "Frontend Server" cmd /c "npm start"
timeout /t 2 /nobreak >nul
start "Backend Server" cmd /c "npm run dev --prefix server"

echo.
echo Development servers are starting...
echo Check the opened terminal windows for startup status.
pause
