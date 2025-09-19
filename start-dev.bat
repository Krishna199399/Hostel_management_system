@echo off
echo Starting Hostel Manager Development Environment...
echo.

REM Start backend server
echo Starting Backend Server...
start "Backend Server" cmd /k "cd server && npm run dev"

REM Wait a moment for backend to start
timeout /t 3 /nobreak > nul

REM Start frontend server
echo Starting Frontend Server...
start "Frontend Server" cmd /k "npm start"

echo.
echo Both servers are starting...
echo Frontend will be available at: http://localhost:4028
echo Backend API will be available at: http://localhost:5000
echo.
echo Press any key to exit this window (servers will continue running)
pause > nul
