const COOKBOOK_API_URL = 'http://localhost:3001/api';

class CookbookApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'CookbookApiError';
    this.status = status;
  }
}

export const cookbookApi = {
  /**
   * Check if cookbook API is available
   */
  async isAvailable() {
    try {
      const response = await fetch(`${COOKBOOK_API_URL.replace('/api', '')}/health`);
      const data = await response.json();
      return data.status === 'healthy' && data.vectorStore === 'connected';
    } catch (error) {
      return false;
    }
  },

  /**
   * Get cookbook database statistics
   */
  async getStats() {
    try {
      const response = await fetch(`${COOKBOOK_API_URL}/stats`);
      
      if (!response.ok) {
        throw new CookbookApiError(`Failed to get stats: ${response.status}`, response.status);
      }
      
      return await response.json();
    } catch (error) {
      if (error instanceof CookbookApiError) {
        throw error;
      }
      throw new CookbookApiError('Failed to connect to cookbook API', 500);
    }
  },

  /**
   * Search for recipes using semantic search
   */
  async searchRecipes(query, nResults = 5, filters = {}) {
    try {
      const response = await fetch(`${COOKBOOK_API_URL}/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query,
          nResults,
          filters
        })
      });

      if (!response.ok) {
        throw new CookbookApiError(`Search failed: ${response.status}`, response.status);
      }

      const data = await response.json();
      return data.results;
    } catch (error) {
      if (error instanceof CookbookApiError) {
        throw error;
      }
      throw new CookbookApiError('Failed to search recipes', 500);
    }
  },

  /**
   * Find recipes by ingredients
   */
  async findRecipesByIngredients(ingredients, nResults = 10) {
    try {
      const response = await fetch(`${COOKBOOK_API_URL}/recipes/by-ingredients`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ingredients,
          nResults
        })
      });

      if (!response.ok) {
        throw new CookbookApiError(`Ingredient search failed: ${response.status}`, response.status);
      }

      const data = await response.json();
      return data.results;
    } catch (error) {
      if (error instanceof CookbookApiError) {
        throw error;
      }
      throw new CookbookApiError('Failed to find recipes by ingredients', 500);
    }
  },

  /**
   * Find recipes by cooking style or cuisine
   */
  async findRecipesByStyle(style, nResults = 10) {
    try {
      const response = await fetch(`${COOKBOOK_API_URL}/recipes/by-style`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          style,
          nResults
        })
      });

      if (!response.ok) {
        throw new CookbookApiError(`Style search failed: ${response.status}`, response.status);
      }

      const data = await response.json();
      return data.results;
    } catch (error) {
      if (error instanceof CookbookApiError) {
        throw error;
      }
      throw new CookbookApiError('Failed to find recipes by style', 500);
    }
  },

  /**
   * Get meal plan suggestions
   */
  async getMealPlanSuggestions(mealType, preferences = {}, nResults = 5) {
    try {
      const response = await fetch(`${COOKBOOK_API_URL}/meal-plan/suggestions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mealType,
          preferences,
          nResults
        })
      });

      if (!response.ok) {
        throw new CookbookApiError(`Meal plan suggestions failed: ${response.status}`, response.status);
      }

      const data = await response.json();
      return data.results;
    } catch (error) {
      if (error instanceof CookbookApiError) {
        throw error;
      }
      throw new CookbookApiError('Failed to get meal plan suggestions', 500);
    }
  },

  /**
   * Get cookbook context for recipe generation
   */
  async getRecipeGenerationContext(ingredients, preferences = {}) {
    try {
      const response = await fetch(`${COOKBOOK_API_URL}/context/recipe-generation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ingredients,
          preferences
        })
      });

      if (!response.ok) {
        throw new CookbookApiError(`Context generation failed: ${response.status}`, response.status);
      }

      const data = await response.json();
      return data.context;
    } catch (error) {
      if (error instanceof CookbookApiError) {
        throw error;
      }
      throw new CookbookApiError('Failed to get recipe generation context', 500);
    }
  }
};

/**
 * Enhanced recipe generation with cookbook context
 */
export const generateRecipeWithCookbookContext = async (ingredients, preferences = {}) => {
  const API_KEY = import.meta.env.VITE_CLAUDE_API_KEY;
  const CLAUDE_API_URL = '/api/anthropic/v1/messages';

  if (!API_KEY) {
    throw new Error('Claude API key is not configured');
  }

  try {
    // Check if cookbook API is available
    const cookbookAvailable = await cookbookApi.isAvailable();
    let cookbookContext = null;

    if (cookbookAvailable) {
      try {
        // Get cookbook context
        cookbookContext = await cookbookApi.getRecipeGenerationContext(ingredients, preferences);
        console.log('✅ Using cookbook context for recipe generation');
      } catch (error) {
        console.warn('⚠️ Cookbook context unavailable, using standard generation:', error.message);
      }
    } else {
      console.warn('⚠️ Cookbook API not available, using standard generation');
    }

    // Build enhanced prompt with cookbook context
    let prompt = `Create a detailed recipe using these ingredients: ${ingredients.join(', ')}.

Requirements:
- Dietary restrictions: ${preferences.dietaryRestrictions?.length > 0 ? preferences.dietaryRestrictions.join(', ') : 'None'}
- Cuisine type: ${preferences.cuisineType || 'Any'}
- Cooking time: ${preferences.cookingTime || 'No preference'}
- Servings: ${preferences.servings || 4}
- Difficulty level: ${preferences.difficulty || 'medium'}`;

    // Add cookbook context if available
    if (cookbookContext && cookbookContext.relevantRecipes.length > 0) {
      prompt += `\n\nCOOKBOOK INSPIRATION:
I found ${cookbookContext.relevantRecipes.length} similar recipes in your cookbook collection:

${cookbookContext.relevantRecipes.map(recipe => 
  `• "${recipe.title}" from ${recipe.source} (${(recipe.similarity * 100).toFixed(0)}% match)`
).join('\n')}

Key cooking techniques from these recipes: ${cookbookContext.cookingTechniques.join(', ')}
Common flavor profiles: ${cookbookContext.flavorProfiles.join(', ')}

Please draw inspiration from these cookbook examples while creating your recipe. Use similar cooking techniques and flavor combinations where appropriate.`;
    }

    prompt += `\n\nPlease provide:
1. Recipe name
2. Total cooking time
3. Difficulty level
4. Complete ingredients list with measurements
5. Step-by-step cooking instructions
6. Nutritional information (approximate calories, protein, carbs, fat per serving)
7. Tips or variations

Format the response as JSON with this structure:
{
  "name": "Recipe Name",
  "cookingTime": "30 minutes",
  "difficulty": "medium",
  "servings": 4,
  "ingredients": [
    {"item": "ingredient name", "amount": "1 cup", "category": "produce"}
  ],
  "instructions": [
    "Step 1 description",
    "Step 2 description"
  ],
  "nutrition": {
    "calories": 350,
    "protein": "25g",
    "carbs": "40g",
    "fat": "12g"
  },
  "tags": ["quick", "healthy"],
  "tips": "Optional cooking tips",
  "cookbookInspired": ${cookbookContext ? 'true' : 'false'}
}`;

    // Call Claude API
    const response = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 2500,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
    }

    const data = await response.json();
    const recipeText = data.content[0].text;
    
    // Extract JSON from the response
    const jsonMatch = recipeText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid response format from Claude API');
    }

    const recipe = JSON.parse(jsonMatch[0]);
    
    // Add cookbook context metadata
    if (cookbookContext) {
      recipe.cookbookContext = {
        relevantRecipes: cookbookContext.relevantRecipes.length,
        sources: [...new Set(cookbookContext.relevantRecipes.map(r => r.source))],
        techniques: cookbookContext.cookingTechniques,
        flavors: cookbookContext.flavorProfiles
      };
    }

    return recipe;

  } catch (error) {
    if (error.name === 'SyntaxError') {
      throw new Error('Failed to parse recipe response');
    }
    throw new Error(error.message || 'Network error occurred while generating recipe');
  }
};

export default cookbookApi;