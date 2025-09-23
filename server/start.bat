@echo off
REM Kochi Metro Railway Station AI Backend - Windows Start Script

echo 🚄 Kochi Metro Railway Station AI Backend
echo ==========================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 16+ and try again.
    pause
    exit /b 1
)

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python is not installed. Please install Python 3.8+ and try again.
    pause
    exit /b 1
)

REM Install Node.js dependencies
echo 📦 Installing Node.js dependencies...
call npm install

REM Check if virtual environment exists
if not exist "venv" (
    echo 🐍 Creating Python virtual environment...
    python -m venv venv
)

REM Activate virtual environment and install Python dependencies
echo 🐍 Installing Python dependencies...
call venv\Scripts\activate.bat
pip install -r requirements.txt

REM Create uploads directory if it doesn't exist
if not exist "uploads" mkdir uploads

REM Check MongoDB
echo 📊 Checking MongoDB connection...
echo ⚠️  Please ensure MongoDB is running on your system.
echo    You can install MongoDB from: https://www.mongodb.com/try/download/community

REM Start AI service in background
echo 🤖 Starting Python AI service...
start /b python ai_service.py

REM Wait a moment for AI service to start
timeout /t 3 /nobreak >nul

REM Start Node.js server
echo 🚀 Starting Node.js server...
npm start

pause