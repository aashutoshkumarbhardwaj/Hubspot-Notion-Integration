#!/bin/bash
# Quick Start Script for Pipeline AI Integration Manager
# Run this script to set up and start all services

set -e

echo "🚀 Pipeline AI Integration Manager - Quick Start"
echo "================================================"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
echo -e "${BLUE}Checking prerequisites...${NC}"

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 not found. Please install Python 3.11+"
    exit 1
fi
echo -e "${GREEN}✓ Python 3 found${NC}"

# Check Node
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 14+"
    exit 1
fi
echo -e "${GREEN}✓ Node.js found${NC}"

# Check Redis
if ! command -v redis-server &> /dev/null; then
    echo "⚠️  Redis not found. Install with: brew install redis"
    echo "   Then start with: redis-server"
fi

echo ""
echo -e "${BLUE}Setting up Backend...${NC}"

# Backend setup
cd backend

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo -e "${GREEN}✓ Virtual environment created${NC}"
fi

# Activate virtual environment
source venv/bin/activate

# Install/upgrade dependencies
pip install -q -r requirements.txt
echo -e "${GREEN}✓ Backend dependencies installed${NC}"

cd ..

echo ""
echo -e "${BLUE}Setting up Frontend...${NC}"

# Frontend setup
cd frontend

if [ ! -d "node_modules" ]; then
    npm install -q
    echo -e "${GREEN}✓ Frontend dependencies installed${NC}"
else
    echo -e "${GREEN}✓ Frontend dependencies already installed${NC}"
fi

cd ..

echo ""
echo -e "${BLUE}Configuration Required${NC}"
echo "====================="
echo ""
echo "Set HubSpot OAuth credentials:"
echo ""
echo "export HUBSPOT_CLIENT_ID=\"your_client_id\""
echo "export HUBSPOT_CLIENT_SECRET=\"your_client_secret\""
echo "export HUBSPOT_REDIRECT_URI=\"http://localhost:8000/oauth2callback/hubspot\""
echo ""

echo -e "${YELLOW}To start the application:${NC}"
echo ""
echo "Terminal 1 (Backend):"
echo "  cd backend"
echo "  source venv/bin/activate"
echo "  uvicorn main:app --reload"
echo ""
echo "Terminal 2 (Frontend):"
echo "  cd frontend"
echo "  npm start"
echo ""
echo "Terminal 3 (Redis):"
echo "  redis-server"
echo ""
echo -e "${GREEN}✓ Setup complete!${NC}"
echo ""
echo "Once services are running:"
echo "  - Frontend: http://localhost:3000"
echo "  - Backend:  http://localhost:8000"
echo "  - Redis:    localhost:6379"
