#!/bin/bash

echo "Starting development environment..."

echo ""
echo "Starting MongoDB..."
mongod --dbpath ./data/db &
MONGO_PID=$!

echo ""
echo "Waiting for MongoDB to start..."
sleep 5

echo ""
echo "Starting FastAPI backend..."
cd ../api-backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &
API_PID=$!

echo ""
echo "Starting Next.js frontend..."
cd ../app-frontend
npm run dev &
FRONTEND_PID=$!

echo ""
echo "All services are starting..."
echo "MongoDB: http://localhost:27017"
echo "FastAPI: http://localhost:8000"
echo "Next.js: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop all services..."

# Function to cleanup processes
cleanup() {
    echo ""
    echo "Stopping all services..."
    kill $MONGO_PID $API_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

# Trap Ctrl+C
trap cleanup SIGINT

# Wait for user to stop
wait
