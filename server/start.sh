#!/bin/bash

# Kochi Metro Railway Station AI Backend - Start Script

echo "🚄 Kochi Metro Railway Station AI Backend"
echo "=========================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ and try again."
    exit 1
fi

# Check if Python is installed
if ! command -v python &> /dev/null; then
    echo "❌ Python is not installed. Please install Python 3.8+ and try again."
    exit 1
fi

# Install Node.js dependencies
echo "📦 Installing Node.js dependencies..."
npm install

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "🐍 Creating Python virtual environment..."
    python -m venv venv
fi

# Activate virtual environment and install Python dependencies
echo "🐍 Installing Python dependencies..."
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    # Windows
    source venv/Scripts/activate
else
    # Linux/Mac
    source venv/bin/activate
fi

pip install -r requirements.txt

# Create uploads directory if it doesn't exist
mkdir -p uploads

# Start MongoDB (if not already running)
echo "📊 Checking MongoDB connection..."
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB is not running. Please start MongoDB manually."
    echo "   You can install MongoDB from: https://www.mongodb.com/try/download/community"
fi

# Start AI service in background
echo "🤖 Starting Python AI service..."
python ai_service.py &
AI_PID=$!

# Wait a moment for AI service to start
sleep 3

# Start Node.js server
echo "🚀 Starting Node.js server..."
npm start

# Cleanup on exit
trap "kill $AI_PID" EXIT