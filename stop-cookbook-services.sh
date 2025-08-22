#!/bin/bash

echo "🛑 Stopping Cookbook Services"
echo "============================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Stop ChromaDB
if [ -f ".chroma.pid" ]; then
    CHROMA_PID=$(cat .chroma.pid)
    echo -e "${YELLOW}Stopping ChromaDB (PID: $CHROMA_PID)...${NC}"
    kill $CHROMA_PID 2>/dev/null
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ ChromaDB stopped${NC}"
    else
        echo -e "${YELLOW}⚠️ ChromaDB may have already stopped${NC}"
    fi
    rm .chroma.pid
fi

# Stop Cookbook API
if [ -f ".cookbook-api.pid" ]; then
    API_PID=$(cat .cookbook-api.pid)
    echo -e "${YELLOW}Stopping Cookbook API (PID: $API_PID)...${NC}"
    kill $API_PID 2>/dev/null
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Cookbook API stopped${NC}"
    else
        echo -e "${YELLOW}⚠️ Cookbook API may have already stopped${NC}"
    fi
    rm .cookbook-api.pid
fi

# Clean up any remaining processes
echo -e "${YELLOW}Cleaning up any remaining processes...${NC}"
pkill -f "chroma run" 2>/dev/null
pkill -f "cookbook-processor" 2>/dev/null

echo ""
echo -e "${GREEN}🎉 All cookbook services stopped${NC}"