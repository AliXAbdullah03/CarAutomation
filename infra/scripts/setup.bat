@echo off
echo Setting up automation project...

echo.
echo Installing Python dependencies...
cd ..\api-backend
pip install -r requirements.txt

echo.
echo Installing Node.js dependencies...
cd ..\app-frontend
npm install

echo.
echo Creating environment files...
cd ..\infra
copy env.example ..\api-backend\.env
copy env.example ..\app-frontend\.env.local

echo.
echo Creating data directories...
if not exist "data\db" mkdir data\db

echo.
echo Setup complete!
echo.
echo To start development:
echo 1. Run scripts\start-dev.bat
echo 2. Or manually start each service
echo.
echo Press any key to exit...
pause > nul
