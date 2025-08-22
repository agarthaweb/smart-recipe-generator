# 📚 Cookbook Knowledge Integration Setup

This guide will help you integrate your cookbook collection with the Smart Recipe Generator to create personalized, cookbook-inspired AI recipes.

## 🎯 What This Does

- **Extracts knowledge** from your PDF cookbooks
- **Creates a searchable database** of recipes and techniques  
- **Enhances AI generation** with cookbook-inspired context
- **Provides authentic recipes** based on your favorite cookbooks

## 🚀 Quick Setup

### Step 1: Install Prerequisites

```bash
# Install Python and pip (if not already installed)
# On macOS with Homebrew:
brew install python

# Install Chroma vector database
pip install chromadb
```

### Step 2: Set Up Cookbook Processor

```bash
# Navigate to cookbook processor
cd cookbook-processor

# Install Node.js dependencies
npm install

# Copy environment configuration
cp .env.example .env
```

### Step 3: Configure Environment (Optional)

Edit `.env` file for better embeddings:
```bash
# For better quality embeddings (optional but recommended)
OPENAI_API_KEY=your_openai_api_key_here

# Default settings (usually fine)
CHROMA_HOST=localhost
CHROMA_PORT=8000
COOKBOOK_PATH=./cookbooks
CHUNK_SIZE=1000
CHUNK_OVERLAP=200
PORT=3001
```

### Step 4: Add Your Cookbooks

```bash
# Create cookbooks directory if it doesn't exist
mkdir -p cookbooks

# Download your cookbooks from Google Drive to this folder
# OR copy them from your local drive
# The processor works with PDF files
```

**Download your cookbooks to:** `cookbook-processor/cookbooks/`

### Step 5: Start Vector Database

```bash
# In a new terminal window, start Chroma
chroma run --host localhost --port 8000

# Keep this running - it's your vector database server
```

### Step 6: Process Your Cookbooks

```bash
# Back in the cookbook-processor directory
npm run process

# This will:
# - Extract text from all PDFs
# - Parse recipes and cooking knowledge
# - Create vector embeddings
# - Store in searchable database
```

### Step 7: Start Cookbook API

```bash
# Start the cookbook API server
npm run server

# This provides cookbook context to your React app
```

### Step 8: Test Your Setup

```bash
# Test the cookbook database
npm run process -- --test

# You should see search results from your cookbooks
```

## 🧪 Testing the Integration

1. **Start all services:**
   - Chroma database: `chroma run --host localhost --port 8000`
   - Cookbook API: `npm run server` (in cookbook-processor/)
   - React app: `npm run dev` (in main directory)

2. **Generate a recipe** in your React app

3. **Look for these indicators:**
   - Console message: "✅ Using cookbook context for recipe generation"
   - Recipe contains `"cookbookInspired": true` in the JSON
   - Recipe references cookbook techniques and flavors

## 📊 What Gets Extracted

The system automatically extracts:

### Recipe Components
- **Recipe titles** and names
- **Ingredients** with quantities and units
- **Cooking instructions** step-by-step
- **Metadata**: servings, cooking time, difficulty
- **Categories**: appetizer, main, dessert, etc.

### Cooking Knowledge
- **Techniques**: sauté, roast, braise, etc.
- **Flavor profiles**: spicy, sweet, umami, etc.
- **Cuisine styles**: Italian, Mexican, Asian, etc.
- **Dietary tags**: vegetarian, gluten-free, etc.

### Contextual Understanding
- **Similar recipes** for inspiration
- **Cooking methods** commonly used
- **Ingredient combinations** that work well
- **Authentic preparations** from your cookbooks

## 🔧 Troubleshooting

### "No recipes found in PDFs"
- **Check PDF quality**: Text-based PDFs work better than scanned images
- **Try different files**: Some PDFs may have complex formatting
- **Manual extraction**: Consider converting scanned PDFs to text first

### "Chroma connection failed"
```bash
# Make sure Chroma is running
chroma run --host localhost --port 8000

# Check if port 8000 is available
lsof -i :8000
```

### "Poor recipe extraction"
- **Use high-quality PDFs**: Text-based cookbooks work best
- **Standard cookbook format**: Traditional recipe layouts are detected better
- **Multiple sources**: Add more cookbooks for better coverage

### "API errors during processing"
- **OpenAI rate limits**: Add delays between API calls if using OpenAI embeddings
- **Local embeddings**: Use local embeddings (lower quality but no API limits)
- **Memory issues**: Process one cookbook at a time for large files

## 📈 Advanced Configuration

### Custom Embedding Models

For better results, you can use different embedding models:

```javascript
// In vectorStore.js, replace generateOpenAIEmbeddings with:
async generateHuggingFaceEmbeddings(texts) {
  // Use Hugging Face transformers
  // Better for cooking-specific content
}
```

### Recipe Quality Filters

Adjust recipe validation in `pdfProcessor.js`:

```javascript
isValidRecipe(recipe) {
  return (
    recipe.title &&
    recipe.title.length > 5 &&
    recipe.ingredients.length > 3 &&  // Require more ingredients
    recipe.instructions.length > 2 && // Require more steps
    recipe.fullText.length > 200      // Require more content
  );
}
```

### Custom Recipe Patterns

Add cookbook-specific parsing patterns:

```javascript
// In pdfProcessor.js, add to extractRecipeSections:
const customPatterns = [
  /Recipe #\d+:/g,          // "Recipe #1:"
  /\*\*([^*]+)\*\*/g,       // "**Recipe Name**"
  /^[A-Z\s]{10,50}$/gm      // ALL CAPS TITLES
];
```

## 🎨 UI Enhancements

### Show Cookbook Context

Add to your recipe display component:

```jsx
{recipe.cookbookInspired && (
  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-4">
    <h4 className="font-semibold text-amber-800 mb-2">
      📚 Inspired by Your Cookbooks
    </h4>
    <p className="text-amber-700 text-sm">
      This recipe draws inspiration from {recipe.cookbookContext.relevantRecipes} 
      similar recipes in your collection, using techniques like{' '}
      {recipe.cookbookContext.techniques.join(', ')}.
    </p>
  </div>
)}
```

### Cookbook Search Feature

Add cookbook recipe search to your app:

```jsx
import { cookbookApi } from '../services/cookbookApi';

const CookbookSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = async () => {
    const searchResults = await cookbookApi.searchRecipes(query);
    setResults(searchResults);
  };

  return (
    <div>
      <input 
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search your cookbook collection..."
      />
      <button onClick={handleSearch}>Search</button>
      
      {results.map(result => (
        <div key={result.id}>
          <h3>{result.metadata.title}</h3>
          <p>From: {result.metadata.source}</p>
          <p>Similarity: {(result.similarity * 100).toFixed(1)}%</p>
        </div>
      ))}
    </div>
  );
};
```

## 🚀 Next Steps

Once your cookbook knowledge is integrated:

1. **Generate recipes** and notice the cookbook-inspired improvements
2. **Add more cookbooks** to expand the knowledge base
3. **Fine-tune extraction** for your specific cookbook styles
4. **Build custom features** using the cookbook API endpoints

Your AI recipes will now be informed by your actual cookbook collection, creating more authentic and personalized results! 🍳✨