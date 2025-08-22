import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import VectorStore from './vectorStore.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize vector store
const vectorStore = new VectorStore();
let isInitialized = false;

// Initialize on startup
async function initializeServer() {
  try {
    await vectorStore.initialize();
    isInitialized = true;
    console.log('✅ Vector store initialized');
  } catch (error) {
    console.error('❌ Failed to initialize vector store:', error);
  }
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    vectorStore: isInitialized ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// Get vector store statistics
app.get('/api/stats', async (req, res) => {
  try {
    if (!isInitialized) {
      return res.status(503).json({ error: 'Vector store not initialized' });
    }
    
    const stats = await vectorStore.getStats();
    res.json(stats);
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// Search for recipes similar to query
app.post('/api/search', async (req, res) => {
  try {
    if (!isInitialized) {
      return res.status(503).json({ error: 'Vector store not initialized' });
    }

    const { query, nResults = 5, filters = {} } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const results = await vectorStore.searchSimilar(query, nResults, filters);
    res.json({ results });
  } catch (error) {
    console.error('Error searching:', error);
    res.status(500).json({ error: error.message });
  }
});

// Find recipes by ingredients
app.post('/api/recipes/by-ingredients', async (req, res) => {
  try {
    if (!isInitialized) {
      return res.status(503).json({ error: 'Vector store not initialized' });
    }

    const { ingredients, nResults = 10 } = req.body;
    
    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ error: 'Ingredients array is required' });
    }

    const results = await vectorStore.findRecipesByIngredients(ingredients, nResults);
    res.json({ results });
  } catch (error) {
    console.error('Error finding recipes by ingredients:', error);
    res.status(500).json({ error: error.message });
  }
});

// Find recipes by cooking style/cuisine
app.post('/api/recipes/by-style', async (req, res) => {
  try {
    if (!isInitialized) {
      return res.status(503).json({ error: 'Vector store not initialized' });
    }

    const { style, nResults = 10 } = req.body;
    
    if (!style) {
      return res.status(400).json({ error: 'Style is required' });
    }

    const results = await vectorStore.findRecipesByStyle(style, nResults);
    res.json({ results });
  } catch (error) {
    console.error('Error finding recipes by style:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get meal plan suggestions
app.post('/api/meal-plan/suggestions', async (req, res) => {
  try {
    if (!isInitialized) {
      return res.status(503).json({ error: 'Vector store not initialized' });
    }

    const { mealType, preferences = {}, nResults = 5 } = req.body;
    
    if (!mealType) {
      return res.status(400).json({ error: 'Meal type is required' });
    }

    const results = await vectorStore.getMealPlanSuggestions(mealType, preferences, nResults);
    res.json({ results });
  } catch (error) {
    console.error('Error getting meal plan suggestions:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get cookbook context for recipe generation
app.post('/api/context/recipe-generation', async (req, res) => {
  try {
    if (!isInitialized) {
      return res.status(503).json({ error: 'Vector store not initialized' });
    }

    const { ingredients, preferences = {} } = req.body;
    
    if (!ingredients || !Array.isArray(ingredients)) {
      return res.status(400).json({ error: 'Ingredients array is required' });
    }

    // Build search query
    let query = `Recipe using ${ingredients.join(', ')}`;
    
    if (preferences.cuisineType) {
      query += ` ${preferences.cuisineType} cuisine`;
    }
    
    if (preferences.dietaryRestrictions && preferences.dietaryRestrictions.length > 0) {
      query += ` ${preferences.dietaryRestrictions.join(' ')}`;
    }

    // Get relevant cookbook context
    const results = await vectorStore.searchSimilar(query, 8);
    
    // Format context for Claude API
    const context = {
      query,
      relevantRecipes: results.map(result => ({
        title: result.metadata.title,
        source: result.metadata.source,
        ingredients: result.metadata.ingredients,
        tags: result.metadata.tags,
        similarity: result.similarity,
        excerpt: result.text.substring(0, 300) + '...'
      })),
      cookingTechniques: extractCookingTechniques(results),
      flavorProfiles: extractFlavorProfiles(results)
    };

    res.json({ context });
  } catch (error) {
    console.error('Error getting recipe generation context:', error);
    res.status(500).json({ error: error.message });
  }
});

// Helper function to extract cooking techniques from results
function extractCookingTechniques(results) {
  const techniques = new Set();
  
  results.forEach(result => {
    const text = result.text.toLowerCase();
    const commonTechniques = [
      'sauté', 'roast', 'grill', 'bake', 'steam', 'braise', 'fry', 'poach',
      'broil', 'simmer', 'boil', 'whisk', 'fold', 'caramelize', 'reduce'
    ];
    
    commonTechniques.forEach(technique => {
      if (text.includes(technique)) {
        techniques.add(technique);
      }
    });
  });
  
  return Array.from(techniques).slice(0, 5);
}

// Helper function to extract flavor profiles from results
function extractFlavorProfiles(results) {
  const flavors = new Set();
  
  results.forEach(result => {
    const text = result.text.toLowerCase();
    const flavorWords = [
      'spicy', 'sweet', 'savory', 'umami', 'tangy', 'creamy', 'crispy',
      'fresh', 'herb', 'garlic', 'onion', 'lemon', 'rich', 'smoky'
    ];
    
    flavorWords.forEach(flavor => {
      if (text.includes(flavor)) {
        flavors.add(flavor);
      }
    });
  });
  
  return Array.from(flavors).slice(0, 6);
}

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(port, async () => {
  console.log(`\n🚀 Cookbook API Server running on port ${port}`);
  console.log(`   Health check: http://localhost:${port}/health`);
  console.log(`   API docs: http://localhost:${port}/api/stats\n`);
  
  await initializeServer();
});

export default app;