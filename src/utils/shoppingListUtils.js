/**
 * Shopping List Utilities
 * Handles ingredient extraction, consolidation, and categorization
 */

/**
 * Extract all ingredients from a meal plan
 */
export const extractIngredientsFromMealPlan = (mealPlan) => {
  const ingredients = [];
  
  if (!mealPlan || !mealPlan.meals) {
    return ingredients;
  }

  // Iterate through all meals in the meal plan
  Object.values(mealPlan.meals).forEach(dayMeals => {
    if (dayMeals && typeof dayMeals === 'object') {
      Object.values(dayMeals).forEach(meal => {
        if (meal && meal.ingredients && Array.isArray(meal.ingredients)) {
          ingredients.push(...meal.ingredients);
        }
      });
    }
  });

  return ingredients;
};

/**
 * Extract ingredients from a single recipe
 */
export const extractIngredientsFromRecipe = (recipe) => {
  if (!recipe || !recipe.ingredients) {
    return [];
  }

  return recipe.ingredients.map(ingredient => {
    // Handle both string and object formats
    if (typeof ingredient === 'string') {
      return {
        item: ingredient,
        amount: '1',
        unit: '',
        category: categorizeIngredient(ingredient)
      };
    }
    
    return {
      item: ingredient.item || ingredient.name || 'Unknown ingredient',
      amount: ingredient.amount || '1',
      unit: ingredient.unit || '',
      category: ingredient.category || categorizeIngredient(ingredient.item || ingredient.name)
    };
  });
};

/**
 * Extract ingredients from multiple recipes
 */
export const extractIngredientsFromRecipes = (recipes) => {
  const allIngredients = [];
  
  recipes.forEach(recipe => {
    const recipeIngredients = extractIngredientsFromRecipe(recipe);
    allIngredients.push(...recipeIngredients);
  });
  
  return allIngredients;
};

/**
 * Consolidate duplicate ingredients and sum quantities
 */
export const consolidateIngredients = (ingredients) => {
  const consolidated = {};
  const consolidatedList = [];

  ingredients.forEach(ingredient => {
    const itemName = ingredient.item.toLowerCase().trim();
    const key = `${itemName}_${ingredient.unit}`.toLowerCase();
    
    if (consolidated[key]) {
      // Add to existing ingredient
      const existingAmount = parseFloat(consolidated[key].amount) || 0;
      const newAmount = parseFloat(ingredient.amount) || 0;
      consolidated[key].amount = (existingAmount + newAmount).toString();
    } else {
      // Create new ingredient entry
      consolidated[key] = {
        id: generateShoppingItemId(),
        item: ingredient.item,
        amount: ingredient.amount || '1',
        unit: ingredient.unit || '',
        category: ingredient.category || categorizeIngredient(ingredient.item),
        checked: false,
        notes: ''
      };
    }
  });

  // Convert to array and sort by category
  Object.values(consolidated).forEach(item => {
    consolidatedList.push(item);
  });

  return sortIngredientsByCategory(consolidatedList);
};

/**
 * Categorize ingredients into shopping categories
 */
export const categorizeIngredient = (ingredientName) => {
  if (!ingredientName || typeof ingredientName !== 'string') {
    return 'other';
  }

  const ingredient = ingredientName.toLowerCase().trim();
  
  // Produce
  const produce = [
    'apple', 'banana', 'orange', 'lemon', 'lime', 'grape', 'strawberry', 'blueberry',
    'tomato', 'onion', 'garlic', 'carrot', 'potato', 'celery', 'bell pepper', 'mushroom',
    'lettuce', 'spinach', 'broccoli', 'cauliflower', 'cucumber', 'zucchini', 'eggplant',
    'avocado', 'corn', 'peas', 'green bean', 'asparagus', 'cabbage', 'kale', 'basil',
    'parsley', 'cilantro', 'mint', 'rosemary', 'thyme', 'oregano', 'ginger', 'jalapeño',
    'scallion', 'shallot', 'leek', 'radish', 'beet', 'turnip', 'sweet potato'
  ];

  // Dairy
  const dairy = [
    'milk', 'cream', 'butter', 'cheese', 'cheddar', 'mozzarella', 'parmesan', 'yogurt',
    'sour cream', 'cottage cheese', 'cream cheese', 'ricotta', 'feta', 'goat cheese',
    'swiss cheese', 'blue cheese', 'brie', 'camembert', 'heavy cream', 'half and half',
    'buttermilk', 'whipped cream'
  ];

  // Meat & Seafood
  const meatSeafood = [
    'chicken', 'beef', 'pork', 'lamb', 'turkey', 'duck', 'bacon', 'sausage', 'ham',
    'ground beef', 'ground chicken', 'ground turkey', 'steak', 'roast', 'chop',
    'salmon', 'tuna', 'cod', 'shrimp', 'crab', 'lobster', 'scallop', 'fish', 'seafood'
  ];

  // Pantry/Dry Goods
  const pantry = [
    'flour', 'sugar', 'brown sugar', 'salt', 'pepper', 'olive oil', 'vegetable oil',
    'vinegar', 'baking soda', 'baking powder', 'vanilla', 'cinnamon', 'paprika',
    'cumin', 'chili powder', 'garlic powder', 'onion powder', 'cayenne',
    'rice', 'pasta', 'bread', 'cereal', 'oats', 'quinoa', 'barley', 'beans',
    'lentil', 'chickpea', 'kidney bean', 'black bean', 'pinto bean',
    'canned tomato', 'tomato sauce', 'tomato paste', 'broth', 'stock',
    'soy sauce', 'hot sauce', 'ketchup', 'mustard', 'mayonnaise',
    'honey', 'maple syrup', 'jam', 'peanut butter', 'almond butter'
  ];

  // Frozen
  const frozen = [
    'frozen', 'ice cream', 'frozen vegetable', 'frozen fruit', 'frozen pizza',
    'frozen dinner', 'ice', 'popsicle', 'frozen berry', 'frozen pea'
  ];

  // Bakery
  const bakery = [
    'bread', 'roll', 'baguette', 'croissant', 'muffin', 'bagel', 'donut',
    'cake', 'pie', 'cookie', 'pastry', 'tortilla', 'pita', 'naan'
  ];

  // Check each category
  if (produce.some(item => ingredient.includes(item))) return 'produce';
  if (dairy.some(item => ingredient.includes(item))) return 'dairy';
  if (meatSeafood.some(item => ingredient.includes(item))) return 'meat-seafood';
  if (frozen.some(item => ingredient.includes(item))) return 'frozen';
  if (bakery.some(item => ingredient.includes(item))) return 'bakery';
  if (pantry.some(item => ingredient.includes(item))) return 'pantry';

  return 'other';
};

/**
 * Get category display information
 */
export const getCategoryInfo = (category) => {
  const categoryMap = {
    'produce': { name: 'Produce', icon: '🥬', color: 'bg-green-100 text-green-800' },
    'dairy': { name: 'Dairy', icon: '🥛', color: 'bg-blue-100 text-blue-800' },
    'meat-seafood': { name: 'Meat & Seafood', icon: '🥩', color: 'bg-red-100 text-red-800' },
    'pantry': { name: 'Pantry', icon: '🥫', color: 'bg-yellow-100 text-yellow-800' },
    'frozen': { name: 'Frozen', icon: '🧊', color: 'bg-cyan-100 text-cyan-800' },
    'bakery': { name: 'Bakery', icon: '🍞', color: 'bg-orange-100 text-orange-800' },
    'other': { name: 'Other', icon: '📦', color: 'bg-gray-100 text-gray-800' }
  };

  return categoryMap[category] || categoryMap['other'];
};

/**
 * Sort ingredients by category for better shopping organization
 */
export const sortIngredientsByCategory = (ingredients) => {
  const categoryOrder = ['produce', 'meat-seafood', 'dairy', 'pantry', 'bakery', 'frozen', 'other'];
  
  return ingredients.sort((a, b) => {
    const aIndex = categoryOrder.indexOf(a.category);
    const bIndex = categoryOrder.indexOf(b.category);
    
    // Sort by category first
    if (aIndex !== bIndex) {
      return aIndex - bIndex;
    }
    
    // Then sort alphabetically within category
    return a.item.localeCompare(b.item);
  });
};

/**
 * Group ingredients by category
 */
export const groupIngredientsByCategory = (ingredients) => {
  const grouped = {};
  
  ingredients.forEach(ingredient => {
    const category = ingredient.category || 'other';
    if (!grouped[category]) {
      grouped[category] = [];
    }
    grouped[category].push(ingredient);
  });

  return grouped;
};

/**
 * Generate unique ID for shopping items
 */
export const generateShoppingItemId = () => {
  return `shopping_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Calculate shopping list statistics
 */
export const getShoppingListStats = (ingredients) => {
  const total = ingredients.length;
  const checked = ingredients.filter(item => item.checked).length;
  const remaining = total - checked;
  const categories = new Set(ingredients.map(item => item.category)).size;

  return {
    total,
    checked,
    remaining,
    categories,
    completionPercentage: total > 0 ? Math.round((checked / total) * 100) : 0
  };
};

/**
 * Export shopping list as text
 */
export const exportShoppingListAsText = (ingredients) => {
  const grouped = groupIngredientsByCategory(ingredients);
  let text = 'Shopping List\n=============\n\n';

  Object.entries(grouped).forEach(([category, items]) => {
    const categoryInfo = getCategoryInfo(category);
    text += `${categoryInfo.icon} ${categoryInfo.name}\n`;
    text += '-'.repeat(categoryInfo.name.length + 3) + '\n';
    
    items.forEach(item => {
      const status = item.checked ? '✓' : '☐';
      text += `${status} ${item.amount} ${item.unit} ${item.item}\n`;
    });
    text += '\n';
  });

  const stats = getShoppingListStats(ingredients);
  text += `Total items: ${stats.total}\n`;
  text += `Completed: ${stats.checked} (${stats.completionPercentage}%)\n`;
  text += `Generated: ${new Date().toLocaleDateString()}\n`;

  return text;
};

/**
 * Parse quantity string and extract numeric value
 */
export const parseQuantity = (quantityStr) => {
  if (!quantityStr || typeof quantityStr !== 'string') {
    return 1;
  }

  // Handle fractions like "1/2", "3/4", etc.
  const fractionMatch = quantityStr.match(/^(\d+)\/(\d+)$/);
  if (fractionMatch) {
    return parseFloat(fractionMatch[1]) / parseFloat(fractionMatch[2]);
  }

  // Handle mixed numbers like "1 1/2"
  const mixedMatch = quantityStr.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixedMatch) {
    const whole = parseFloat(mixedMatch[1]);
    const fraction = parseFloat(mixedMatch[2]) / parseFloat(mixedMatch[3]);
    return whole + fraction;
  }

  // Handle regular numbers
  const number = parseFloat(quantityStr);
  return isNaN(number) ? 1 : number;
};

/**
 * Format quantity for display
 */
export const formatQuantity = (amount, unit = '') => {
  if (!amount) return '';
  
  const numAmount = parseFloat(amount);
  if (isNaN(numAmount)) return amount;
  
  // Format to remove unnecessary decimals
  const formatted = numAmount % 1 === 0 ? numAmount.toString() : numAmount.toFixed(2).replace(/\.?0+$/, '');
  
  return unit ? `${formatted} ${unit}` : formatted;
};