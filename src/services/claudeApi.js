const CLAUDE_API_URL = '/api/anthropic/v1/messages';
const API_KEY = import.meta.env.VITE_CLAUDE_API_KEY;

class ClaudeApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ClaudeApiError';
    this.status = status;
  }
}

export const generateRecipe = async (ingredients, preferences = {}) => {
  // Try to use cookbook context first
  try {
    const { generateRecipeWithCookbookContext } = await import('./cookbookApi.js');
    return await generateRecipeWithCookbookContext(ingredients, preferences);
  } catch (error) {
    console.warn('Falling back to standard recipe generation:', error.message);
    // Fall back to standard generation
    return await generateRecipeStandard(ingredients, preferences);
  }
};

export const generateRecipeStandard = async (ingredients, preferences = {}) => {
  if (!API_KEY) {
    throw new ClaudeApiError('Claude API key is not configured', 401);
  }

  const {
    dietaryRestrictions = [],
    cuisineType = '',
    cookingTime = '',
    servings = 4,
    difficulty = 'medium'
  } = preferences;

  const prompt = `Create a detailed recipe using these ingredients: ${ingredients.join(', ')}.

Requirements:
- Dietary restrictions: ${dietaryRestrictions.length > 0 ? dietaryRestrictions.join(', ') : 'None'}
- Cuisine type: ${cuisineType || 'Any'}
- Cooking time: ${cookingTime || 'No preference'}
- Servings: ${servings}
- Difficulty level: ${difficulty}

Please provide:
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
  "tips": "Optional cooking tips"
}`;

  try {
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
        max_tokens: 2000,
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
      throw new ClaudeApiError(
        errorData.error?.message || `API request failed with status ${response.status}`,
        response.status
      );
    }

    const data = await response.json();
    const recipeText = data.content[0].text;
    
    // Extract JSON from the response
    const jsonMatch = recipeText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new ClaudeApiError('Invalid response format from Claude API', 422);
    }

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    if (error instanceof ClaudeApiError) {
      throw error;
    }
    
    if (error instanceof SyntaxError) {
      throw new ClaudeApiError('Failed to parse recipe response', 422);
    }
    
    throw new ClaudeApiError('Network error occurred while generating recipe', 500);
  }
};

export const generateMealPlan = async (preferences = {}) => {
  if (!API_KEY) {
    throw new ClaudeApiError('Claude API key is not configured', 401);
  }

  const {
    days = 7,
    mealsPerDay = 3,
    dietaryRestrictions = [],
    cuisinePreferences = [],
    budget = 'medium'
  } = preferences;

  const prompt = `Create a ${days}-day meal plan with ${mealsPerDay} meals per day.

Requirements:
- Dietary restrictions: ${dietaryRestrictions.length > 0 ? dietaryRestrictions.join(', ') : 'None'}
- Cuisine preferences: ${cuisinePreferences.length > 0 ? cuisinePreferences.join(', ') : 'Varied'}
- Budget level: ${budget}

For each meal, provide:
- Recipe name
- Brief description
- Estimated cooking time
- Main ingredients (3-5 key items)

Format as JSON:
{
  "weekPlan": [
    {
      "day": 1,
      "meals": [
        {
          "type": "breakfast",
          "name": "Recipe Name",
          "description": "Brief description",
          "cookingTime": "15 minutes",
          "keyIngredients": ["ingredient1", "ingredient2"]
        }
      ]
    }
  ]
}`;

  try {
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
        max_tokens: 3000,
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
      throw new ClaudeApiError(
        errorData.error?.message || `API request failed with status ${response.status}`,
        response.status
      );
    }

    const data = await response.json();
    const planText = data.content[0].text;
    
    const jsonMatch = planText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new ClaudeApiError('Invalid response format from Claude API', 422);
    }

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    if (error instanceof ClaudeApiError) {
      throw error;
    }
    
    if (error instanceof SyntaxError) {
      throw new ClaudeApiError('Failed to parse meal plan response', 422);
    }
    
    throw new ClaudeApiError('Network error occurred while generating meal plan', 500);
  }
};

export const testApiConnection = async () => {
  if (!API_KEY) {
    throw new ClaudeApiError('Claude API key is not configured', 401);
  }

  try {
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
        max_tokens: 100,
        messages: [
          {
            role: 'user',
            content: 'Hello, this is a test connection. Please respond with "API connection successful".'
          }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ClaudeApiError(
        errorData.error?.message || `API test failed with status ${response.status}`,
        response.status
      );
    }

    const data = await response.json();
    return {
      success: true,
      message: data.content[0].text
    };
  } catch (error) {
    if (error instanceof ClaudeApiError) {
      throw error;
    }
    
    throw new ClaudeApiError('Network error during API test', 500);
  }
};