import natural from 'natural';

class TargetedProcessor {
  constructor() {
    this.tokenizer = new natural.WordTokenizer();
  }

  /**
   * Clean and normalize text
   */
  cleanText(text) {
    return text
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, '\n')
      .replace(/[^\w\s\n.,;:()\-\/°'"]/g, '')
      .trim();
  }

  /**
   * Extract recipes using precise patterns from the Italian cookbook format
   */
  extractRecipeSections(text, fileName) {
    const recipes = [];
    
    // Use the working pattern from pattern test
    const recipePattern = /No\.\s*(\d+)\.\s+([^\n]+)\n([\s\S]*?)(?=No\.\s*\d+\.|$)/g;
    const recipeMatches = [...text.matchAll(recipePattern)];
    
    console.log(`  └─ Found ${recipeMatches.length} numbered recipe headers`);
    
    for (const match of recipeMatches) {
      const recipeNumber = match[1];
      const title = match[2].trim();
      const content = match[3].trim();
      
      // Skip very large content (likely index or multiple recipes) and very small content
      if (content.length > 50 && content.length < 5000 && this.looksLikeRecipeContent(content)) {
        const recipe = this.parseRecipeContent(title, content, fileName, recipeNumber);
        if (recipe) {
          recipes.push(recipe);
        }
      }
    }
    
    // If no good recipes found, create content chunks
    if (recipes.length === 0) {
      console.log(`  └─ No good recipes found, creating content chunks`);
      const contentChunks = this.createContentChunks(text, fileName);
      recipes.push(...contentChunks.slice(0, 10)); // Limit to 10 chunks
    }
    
    return recipes;
  }

  /**
   * Check if content looks like a recipe
   */
  looksLikeRecipeContent(content) {
    const lowerContent = content.toLowerCase();
    
    // Must contain "ingredients" or common cooking terms
    const requiredTerms = ['ingredients:', 'ingredients', 'butter', 'flour', 'salt', 'pepper', 'oil'];
    const hasRequiredTerm = requiredTerms.some(term => lowerContent.includes(term));
    
    if (!hasRequiredTerm) return false;
    
    // Count cooking-related terms
    const cookingTerms = [
      'butter', 'flour', 'salt', 'pepper', 'oil', 'onion', 'garlic', 'sugar', 'milk', 'cream',
      'egg', 'meat', 'chicken', 'beef', 'pork', 'fish', 'tomato', 'potato', 'cook', 'bake',
      'fry', 'boil', 'simmer', 'heat', 'add', 'mix', 'stir', 'serve', 'prepare', 'sauce',
      'dish', 'recipe', 'ounce', 'pound', 'cup', 'tablespoon', 'teaspoon'
    ];
    
    const termCount = cookingTerms.filter(term => lowerContent.includes(term)).length;
    return termCount >= 3;
  }

  /**
   * Parse recipe content into structured data
   */
  parseRecipeContent(title, content, fileName, recipeNumber) {
    const ingredients = this.extractIngredients(content);
    const instructions = this.extractInstructions(content);
    const metadata = this.extractMetadata(content);
    
    return {
      title: `${recipeNumber}. ${title}`,
      ingredients,
      instructions,
      servings: metadata.servings,
      cookTime: metadata.cookTime,
      prepTime: metadata.prepTime,
      category: metadata.category,
      source: fileName,
      fullText: content,
      tags: this.extractTags(content),
      type: 'numbered_recipe'
    };
  }

  /**
   * Extract ingredients with Italian cookbook format
   */
  extractIngredients(content) {
    const ingredients = [];
    const lines = content.split('\n');
    
    let inIngredientSection = false;
    let ingredientText = '';
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      const lowerLine = trimmedLine.toLowerCase();
      
      // Look for "Ingredients:" line
      if (lowerLine.startsWith('ingredients:')) {
        inIngredientSection = true;
        // Extract ingredients from the same line if present
        const sameLineIngredients = trimmedLine.substring(12).trim();
        if (sameLineIngredients) {
          ingredientText += sameLineIngredients + ' ';
        }
        continue;
      }
      
      // If we found ingredients section, keep collecting until we hit instructions
      if (inIngredientSection) {
        if (this.isInstructionStart(lowerLine)) {
          inIngredientSection = false;
          break;
        }
        ingredientText += ' ' + trimmedLine;
      }
    }
    
    // Parse collected ingredient text
    if (ingredientText.trim()) {
      const ingredientItems = this.parseIngredientText(ingredientText);
      ingredients.push(...ingredientItems);
    }
    
    return ingredients;
  }

  /**
   * Check if line starts instructions section
   */
  isInstructionStart(line) {
    const instructionStarters = [
      'prepare', 'put', 'add', 'mix', 'cook', 'bake', 'fry', 'boil', 'take', 'cut', 'chop',
      'heat', 'serve', 'place', 'pour', 'stir', 'season'
    ];
    
    return instructionStarters.some(starter => line.startsWith(starter));
  }

  /**
   * Parse ingredient text into individual ingredients
   */
  parseIngredientText(text) {
    const ingredients = [];
    
    // Split by common separators
    const items = text.split(/,|;/).map(item => item.trim()).filter(item => item.length > 2);
    
    for (const item of items) {
      if (item.length > 2) {
        ingredients.push({
          raw: item,
          ingredient: this.extractIngredientName(item),
          amount: this.extractAmount(item),
          unit: this.extractUnit(item)
        });
      }
    }
    
    return ingredients;
  }

  /**
   * Extract ingredient name from text
   */
  extractIngredientName(text) {
    // Remove measurements and return the ingredient name
    return text
      .replace(/^\d+\s*(ounces?|pounds?|cups?|tablespoons?|teaspoons?|lbs?|oz|tsp|tbsp)\s+/, '')
      .replace(/^\w+\s+(ounces?|pounds?|cups?|tablespoons?|teaspoons?)\s+/, '')
      .trim();
  }

  /**
   * Extract cooking instructions
   */
  extractInstructions(content) {
    const instructions = [];
    const lines = content.split('\n');
    
    let inInstructionSection = false;
    let currentInstruction = '';
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      const lowerLine = trimmedLine.toLowerCase();
      
      // Skip ingredients section
      if (lowerLine.startsWith('ingredients:')) {
        continue;
      }
      
      // If line starts with instruction word, it's an instruction
      if (this.isInstructionStart(lowerLine) || inInstructionSection) {
        inInstructionSection = true;
        
        // If line ends with a period, it's end of instruction
        if (trimmedLine.endsWith('.') || trimmedLine.endsWith('!')) {
          currentInstruction += ' ' + trimmedLine;
          if (currentInstruction.trim().length > 10) {
            instructions.push(currentInstruction.trim());
          }
          currentInstruction = '';
        } else {
          currentInstruction += ' ' + trimmedLine;
        }
      }
    }
    
    // Add final instruction if exists
    if (currentInstruction.trim().length > 10) {
      instructions.push(currentInstruction.trim());
    }
    
    return instructions;
  }

  /**
   * Extract metadata
   */
  extractMetadata(content) {
    const lowerContent = content.toLowerCase();
    
    return {
      servings: this.extractServings(lowerContent),
      cookTime: this.extractCookTime(lowerContent),
      category: this.extractCategory(lowerContent)
    };
  }

  /**
   * Extract serving information
   */
  extractServings(text) {
    const servingMatch = text.match(/serves?\s+(\d+)/);
    return servingMatch ? parseInt(servingMatch[1]) : null;
  }

  /**
   * Extract cooking time
   */
  extractCookTime(text) {
    const timeMatch = text.match(/(\d+)\s*(minutes?|mins?|hours?|hrs?)/);
    return timeMatch ? `${timeMatch[1]} ${timeMatch[2]}` : null;
  }

  /**
   * Extract category
   */
  extractCategory(text) {
    if (text.includes('sauce')) return 'sauce';
    if (text.includes('soup')) return 'soup';
    if (text.includes('salad')) return 'salad';
    if (text.includes('pasta')) return 'pasta';
    if (text.includes('meat')) return 'main';
    if (text.includes('fish')) return 'main';
    if (text.includes('dessert') || text.includes('sweet')) return 'dessert';
    return null;
  }

  /**
   * Extract amount from ingredient
   */
  extractAmount(text) {
    const amountMatch = text.match(/(\d+(?:\.\d+)?|\w+)\s*(ounces?|pounds?|cups?|tablespoons?|teaspoons?|lbs?|oz|tsp|tbsp)/);
    return amountMatch ? amountMatch[1] : null;
  }

  /**
   * Extract unit from ingredient
   */
  extractUnit(text) {
    const unitMatch = text.match(/\d+(?:\.\d+)?\s*(ounces?|pounds?|cups?|tablespoons?|teaspoons?|lbs?|oz|tsp|tbsp)/);
    return unitMatch ? unitMatch[1] : null;
  }

  /**
   * Extract tags
   */
  extractTags(content) {
    const tags = [];
    const lowerContent = content.toLowerCase();
    
    // Italian cuisine tags
    if (lowerContent.includes('italian')) tags.push('italian');
    if (lowerContent.includes('pasta')) tags.push('pasta');
    if (lowerContent.includes('sauce')) tags.push('sauce');
    
    // Cooking method tags
    const methodTags = ['baked', 'grilled', 'fried', 'roasted', 'steamed', 'sauteed', 'boiled'];
    tags.push(...methodTags.filter(tag => lowerContent.includes(tag)));
    
    return tags;
  }

  /**
   * Create content chunks when no recipes found
   */
  createContentChunks(text, fileName) {
    const chunks = [];
    const chunkSize = 1500;
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
    
    let currentChunk = '';
    let chunkCount = 0;
    
    for (const sentence of sentences) {
      if (currentChunk.length + sentence.length > chunkSize && currentChunk.length > 500) {
        chunks.push({
          title: `${fileName} - Content ${chunkCount + 1}`,
          ingredients: [],
          instructions: [currentChunk.trim()],
          servings: null,
          cookTime: null,
          prepTime: null,
          category: null,
          source: fileName,
          fullText: currentChunk.trim(),
          tags: [],
          type: 'content'
        });
        
        chunkCount++;
        currentChunk = sentence;
      } else {
        currentChunk += ' ' + sentence;
      }
    }
    
    // Add final chunk
    if (currentChunk.trim().length > 500) {
      chunks.push({
        title: `${fileName} - Content ${chunkCount + 1}`,
        ingredients: [],
        instructions: [currentChunk.trim()],
        servings: null,
        cookTime: null,
        prepTime: null,
        category: null,
        source: fileName,
        fullText: currentChunk.trim(),
        tags: [],
        type: 'content'
      });
    }
    
    return chunks;
  }

  /**
   * Validate recipe
   */
  isValidRecipe(recipe) {
    return (
      recipe.title &&
      recipe.title.length > 3 &&
      recipe.fullText.length > 50 &&
      (recipe.ingredients.length > 0 || recipe.instructions.length > 0)
    );
  }

  /**
   * Create vector chunks
   */
  createChunks(recipe, chunkSize = 1000, overlap = 200) {
    const chunks = [];
    let fullText = recipe.title + '\n\n';
    
    if (recipe.ingredients.length > 0) {
      fullText += 'Ingredients:\n' + recipe.ingredients.map(ing => ing.raw).join(', ') + '\n\n';
    }
    
    if (recipe.instructions.length > 0) {
      fullText += 'Instructions:\n' + recipe.instructions.join(' ') + '\n\n';
    } else {
      fullText += recipe.fullText + '\n\n';
    }
    
    fullText += `Source: ${recipe.source}`;
    
    // Create chunks
    if (fullText.length <= chunkSize) {
      chunks.push({
        id: `${recipe.source}_${recipe.title.replace(/[^a-zA-Z0-9]/g, '_')}_chunk_0`,
        text: fullText,
        metadata: {
          title: recipe.title,
          source: recipe.source,
          chunkIndex: 0,
          ingredients: recipe.ingredients.map(ing => ing.ingredient || ing.raw),
          tags: recipe.tags,
          servings: recipe.servings,
          cookTime: recipe.cookTime,
          category: recipe.category,
          type: recipe.type
        }
      });
    } else {
      for (let i = 0; i < fullText.length; i += chunkSize - overlap) {
        chunks.push({
          id: `${recipe.source}_${recipe.title.replace(/[^a-zA-Z0-9]/g, '_')}_chunk_${chunks.length}`,
          text: fullText.slice(i, i + chunkSize),
          metadata: {
            title: recipe.title,
            source: recipe.source,
            chunkIndex: chunks.length,
            ingredients: recipe.ingredients.map(ing => ing.ingredient || ing.raw),
            tags: recipe.tags,
            servings: recipe.servings,
            cookTime: recipe.cookTime,
            category: recipe.category,
            type: recipe.type
          }
        });
      }
    }
    
    return chunks;
  }
}

export default TargetedProcessor;