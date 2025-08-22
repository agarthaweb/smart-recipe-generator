#!/bin/bash

echo "🍳 Smart Recipe Generator - Cookbook Setup"
echo "========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if virtual environment exists
if [ ! -d "cookbook-env" ]; then
    echo -e "${YELLOW}Creating Python virtual environment...${NC}"
    python3 -m venv cookbook-env
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Virtual environment created${NC}"
    else
        echo -e "${RED}❌ Failed to create virtual environment${NC}"
        exit 1
    fi
fi

# Activate virtual environment
echo -e "${YELLOW}Activating virtual environment...${NC}"
source cookbook-env/bin/activate

# Install chromadb
echo -e "${YELLOW}Installing ChromaDB...${NC}"
pip install chromadb
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ ChromaDB installed${NC}"
else
    echo -e "${RED}❌ Failed to install ChromaDB${NC}"
    exit 1
fi

# Set up cookbook processor
echo -e "${YELLOW}Setting up cookbook processor...${NC}"
cd cookbook-processor

# Install npm dependencies
if [ ! -d "node_modules" ]; then
    npm install
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Node.js dependencies installed${NC}"
    else
        echo -e "${RED}❌ Failed to install Node.js dependencies${NC}"
        exit 1
    fi
fi

# Copy environment file
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo -e "${GREEN}✅ Environment file created${NC}"
fi

# Create cookbooks directory
mkdir -p cookbooks
echo -e "${GREEN}✅ Cookbooks directory ready${NC}"

cd ..

echo ""
echo -e "${GREEN}🎉 Setup complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Add your PDF cookbooks to: cookbook-processor/cookbooks/"
echo "2. Run: ./start-cookbook-services.sh"
echo "3. In another terminal, run: ./process-cookbooks.sh"
echo ""
echo "To manually start services:"
echo "  source cookbook-env/bin/activate"
echo "  chroma run --host localhost --port 8000"