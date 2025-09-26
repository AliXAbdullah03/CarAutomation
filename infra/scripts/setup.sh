#!/bin/bash

echo "Setting up automation project..."

echo ""
echo "Installing Python dependencies..."
cd ../api-backend
pip install -r requirements.txt

echo ""
echo "Installing Node.js dependencies..."
cd ../app-frontend
npm install

echo ""
echo "Creating environment files..."
cd ../infra
cp env.example ../api-backend/.env
cp env.example ../app-frontend/.env.local

echo ""
echo "Creating data directories..."
mkdir -p data/db

echo ""
echo "Making scripts executable..."
chmod +x start-dev.sh

echo ""
echo "Setup complete!"
echo ""
echo "To start development:"
echo "1. Run ./scripts/start-dev.sh"
echo "2. Or manually start each service"
