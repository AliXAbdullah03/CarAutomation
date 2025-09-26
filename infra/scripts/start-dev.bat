@echo off
echo Starting development environment...

echo.
echo Starting MongoDB...
start "MongoDB" cmd /k "mongod --dbpath ./data/db"

echo.
echo Waiting for MongoDB to start...
timeout /t 5 /nobreak > nul

echo.
echo Starting FastAPI backend...
cd ..\api-backend
start "FastAPI Backend" cmd /k "python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

echo.
echo Starting Next.js frontend...
cd ..\app-frontend
start "Next.js Frontend" cmd /k "npm run dev"

echo.
echo All services are starting...
echo MongoDB: http://localhost:27017
echo FastAPI: http://localhost:8000
echo Next.js: http://localhost:3000
echo.
echo Press any key to exit...
pause > nul
