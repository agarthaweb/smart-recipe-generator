# 📚 Cookbook Knowledge Processor

A system to extract recipes and cooking knowledge from PDF cookbooks and create a searchable vector database for AI-powered recipe generation.

## 🏗️ Architecture

```
PDF Cookbooks → Text Extraction → Recipe Parsing → Vector Embeddings → Searchable Database
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd cookbook-processor
npm install
```

### 2. Install Chroma Vector Database

```bash
# Install Chroma
pip install chromadb

# Start Chroma server (in a separate terminal)
chroma run --host localhost --port 8000
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI API key (optional - for better embeddings):
```
OPENAI_API_KEY=your_openai_api_key_here
```

### 4. Add Your Cookbooks

Place your PDF cookbooks in the `cookbooks/` directory:
```bash
mkdir -p cookbooks
# Copy your PDF cookbooks here
```

### 5. Process Cookbooks

```bash
# Process all PDFs and create vector database
npm run process

# Or with testing
npm run process -- --with-test
```

### 6. Start API Server

```bash
npm run server
```

## 📖 Usage

### Processing Commands

```bash
# Process all cookbooks
npm run process

# Process and test with sample queries
npm run process -- --with-test

# Clear vector database
npm run process -- --clear

# Test existing vector database
npm run process -- --test
```

### API Endpoints

The server provides these endpoints:

- `GET /health` - Health check
- `GET /api/stats` - Vector store statistics
- `POST /api/search` - Search for similar recipes
- `POST /api/recipes/by-ingredients` - Find recipes by ingredients
- `POST /api/recipes/by-style` - Find recipes by cooking style
- `POST /api/meal-plan/suggestions` - Get meal planning suggestions
- `POST /api/context/recipe-generation` - Get cookbook context for AI generation

### Example API Usage

```javascript
// Search for recipes
const response = await fetch('http://localhost:3001/api/search', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: 'chicken pasta recipe',
    nResults: 5
  })
});

// Find recipes by ingredients
const response = await fetch('http://localhost:3001/api/recipes/by-ingredients', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    ingredients: ['chicken', 'pasta', 'tomatoes'],
    nResults: 10
  })
});
```

## 🧠 How It Works

### 1. PDF Processing (`pdfProcessor.js`)
- Extracts text from PDF files
- Identifies recipe sections using NLP patterns
- Parses ingredients, instructions, and metadata
- Creates structured recipe objects

### 2. Vector Storage (`vectorStore.js`)
- Converts recipe text to vector embeddings
- Stores in Chroma vector database
- Enables semantic search and similarity matching
- Supports filtering by metadata

### 3. Recipe Search & Context
- Semantic search finds relevant recipes
- Extracts cooking techniques and flavor profiles
- Provides context for AI recipe generation
- Enables personalized recommendations

## 🔧 Configuration

### Environment Variables

```bash
# OpenAI API Key (optional - for better embeddings)
OPENAI_API_KEY=your_key_here

# Chroma Database
CHROMA_HOST=localhost
CHROMA_PORT=8000

# Processing Settings
COOKBOOK_PATH=./cookbooks
CHUNK_SIZE=1000
CHUNK_OVERLAP=200

# Server
PORT=3001
```

### Embedding Options

1. **OpenAI Embeddings** (Recommended)
   - High quality semantic understanding
   - Requires API key and internet connection
   - Small cost per embedding

2. **Local Embeddings** (Basic)
   - No external dependencies
   - Lower quality but free
   - Good for testing

## 📊 Features

### Recipe Extraction
- ✅ Automatic recipe detection in PDFs
- ✅ Ingredient parsing with quantities
- ✅ Instruction extraction
- ✅ Metadata extraction (servings, time, etc.)
- ✅ Tag and category classification

### Vector Search
- ✅ Semantic similarity search
- ✅ Ingredient-based matching
- ✅ Cuisine and style filtering
- ✅ Meal type suggestions
- ✅ Context generation for AI

### API Integration
- ✅ RESTful API endpoints
- ✅ CORS enabled for frontend
- ✅ Error handling and validation
- ✅ Health monitoring

## 🔗 Integration with React App

Update your React app's Claude API service to include cookbook context:

```javascript
// In src/services/claudeApi.js
export const generateRecipeWithContext = async (ingredients, preferences = {}) => {
  // 1. Get cookbook context
  const contextResponse = await fetch('http://localhost:3001/api/context/recipe-generation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ingredients, preferences })
  });
  
  const { context } = await contextResponse.json();
  
  // 2. Include context in Claude prompt
  const enhancedPrompt = `${originalPrompt}

COOKBOOK CONTEXT:
Based on ${context.relevantRecipes.length} similar recipes from your cookbook collection:

Relevant Recipes:
${context.relevantRecipes.map(r => `- ${r.title} (${r.source})`).join('\n')}

Cooking Techniques: ${context.cookingTechniques.join(', ')}
Flavor Profiles: ${context.flavorProfiles.join(', ')}

Please create a recipe that draws inspiration from these cookbook examples while following the user's requirements.`;

  // 3. Send to Claude with enhanced context
  return await generateRecipe(enhancedPrompt);
};
```

## 🚧 Troubleshooting

### Common Issues

1. **Chroma not running**
   ```bash
   # Start Chroma in separate terminal
   chroma run --host localhost --port 8000
   ```

2. **No recipes found in PDFs**
   - Check PDF text quality (scanned vs text-based)
   - Adjust recipe detection patterns
   - Try different PDF files

3. **Poor search results**
   - Add more cookbooks for better coverage
   - Use OpenAI embeddings instead of local
   - Adjust chunk size and overlap

4. **Memory issues with large PDFs**
   - Process PDFs one at a time
   - Reduce chunk size
   - Split large cookbooks into sections

## 📈 Future Enhancements

- [ ] OCR support for scanned PDFs
- [ ] Image extraction and analysis
- [ ] Recipe nutrition analysis
- [ ] Automatic recipe categorization
- [ ] Duplicate recipe detection
- [ ] Recipe rating and personalization
- [ ] Multi-language support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add your improvements
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details