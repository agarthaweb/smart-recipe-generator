#!/bin/bash

echo "🚀 Starting Cookbook Services"
echo "============================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if virtual environment exists
if [ ! -d "cookbook-env" ]; then
    echo -e "${RED}❌ Virtual environment not found. Run ./setup-cookbook.sh first${NC}"
    exit 1
fi

# Activate virtual environment
echo -e "${YELLOW}Activating virtual environment...${NC}"
source cookbook-env/bin/activate

echo -e "${BLUE}Starting services in background...${NC}"
echo ""

# Start Chroma DB
echo -e "${YELLOW}Starting ChromaDB server...${NC}"
nohup chroma run --host localhost --port 8000 > chroma.log 2>&1 &
CHROMA_PID=$!
echo -e "${GREEN}✅ ChromaDB started (PID: $CHROMA_PID)${NC}"

# Wait a moment for Chroma to start
sleep 3

# Start Cookbook API
echo -e "${YELLOW}Starting Cookbook API server...${NC}"
cd cookbook-processor
nohup npm run server > cookbook-api.log 2>&1 &
API_PID=$!
echo -e "${GREEN}✅ Cookbook API started (PID: $API_PID)${NC}"

cd ..

# Save PIDs for stopping later
echo "$CHROMA_PID" > .chroma.pid
echo "$API_PID" > .cookbook-api.pid

echo ""
echo -e "${GREEN}🎉 All services started!${NC}"
echo ""
echo "Services running:"
echo "  📊 ChromaDB: http://localhost:8000"
echo "  📚 Cookbook API: http://localhost:3001"
echo "  📋 Health check: http://localhost:3001/health"
echo ""
echo "Logs:"
echo "  ChromaDB: tail -f chroma.log"
echo "  Cookbook API: tail -f cookbook-processor/cookbook-api.log"
echo ""
echo "To stop services: ./stop-cookbook-services.sh"
echo "To process cookbooks: ./process-cookbooks.sh"