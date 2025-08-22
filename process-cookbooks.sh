#!/bin/bash

echo "📚 Processing Cookbook Collection"
echo "================================"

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

# Check if cookbooks directory exists and has PDFs
if [ ! -d "cookbook-processor/cookbooks" ]; then
    echo -e "${RED}❌ Cookbooks directory not found${NC}"
    exit 1
fi

PDF_COUNT=$(find cookbook-processor/cookbooks -name "*.pdf" | wc -l)
if [ $PDF_COUNT -eq 0 ]; then
    echo -e "${RED}❌ No PDF files found in cookbook-processor/cookbooks/${NC}"
    echo ""
    echo "Please add your cookbook PDFs to the cookbooks directory:"
    echo "  cookbook-processor/cookbooks/"
    echo ""
    echo "Then run this script again."
    exit 1
fi

echo -e "${GREEN}Found $PDF_COUNT PDF cookbook(s) to process${NC}"
echo ""

# Check if services are running
echo -e "${YELLOW}Checking if services are running...${NC}"
curl -s http://localhost:8000/ > /dev/null
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ ChromaDB not running. Start services first:${NC}"
    echo "  ./start-cookbook-services.sh"
    exit 1
fi

curl -s http://localhost:3001/health > /dev/null
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Services are running${NC}"
else
    echo -e "${YELLOW}⚠️ Cookbook API not running, but ChromaDB is available${NC}"
fi

echo ""
echo -e "${BLUE}Starting cookbook processing...${NC}"
echo ""

# Change to cookbook processor directory
cd cookbook-processor

# Process cookbooks with test
npm run process -- --with-test

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}🎉 Cookbook processing complete!${NC}"
    echo ""
    echo "Your cookbook knowledge is now available for recipe generation."
    echo ""
    echo "Next steps:"
    echo "1. Make sure your React app is running: npm run dev"
    echo "2. Generate a recipe and look for cookbook-inspired results"
    echo "3. Check the browser console for: '✅ Using cookbook context'"
    echo ""
    echo "API endpoints available:"
    echo "  📊 Stats: http://localhost:3001/api/stats"
    echo "  🔍 Search: POST http://localhost:3001/api/search"
    echo "  ❤️ Health: http://localhost:3001/health"
else
    echo ""
    echo -e "${RED}❌ Processing failed. Check the output above for errors.${NC}"
    echo ""
    echo "Common issues:"
    echo "- PDF files may be scanned images (not text-based)"
    echo "- Some PDFs may have complex formatting"
    echo "- Memory issues with very large files"
    echo ""
    echo "Try processing individual files or check the logs."
fi