import fs from 'fs-extra';
import path from 'path';
import natural from 'natural';

class ImprovedPDFProcessor {
  constructor() {
    this.tokenizer = new natural.WordTokenizer();
    this.stemmer = natural.PorterStemmer;
  }

  /**
   * Clean and normalize text
   */
  cleanText(text) {
    return text
      .replace(/\s+/g, ' ') // Multiple spaces to single space
      .replace(/\n+/g, '\n') // Multiple newlines to single newline  
      .replace(/[^\w\s\n.,;:()\-\/°'"]/g, '') // Remove special chars except common punctuation
      .trim();
  }

  /**
   * Extract recipe-like sections from text with improved detection
   */
  extractRecipeSections(text, fileName) {
    const recipes = [];
    
    // More flexible approach - look for various recipe patterns
    const recipeChunks = this.findRecipeChunks(text);
    
    console.log(`  └─ Found ${recipeChunks.length} potential recipe chunks`);
    
    for (const chunk of recipeChunks) {
      const recipe = this.parseRecipeChunk(chunk, fileName);
      if (recipe && this.isValidRecipe(recipe)) {
        recipes.push(recipe);
      }
    }
    
    // If no structured recipes found, create chunks from the whole text
    if (recipes.length === 0) {
      console.log(`  └─ No structured recipes found, creating content chunks`);
      const contentChunks = this.createContentChunks(text, fileName);
      recipes.push(...contentChunks);
    }
    
    return recipes;
  }

  /**
   * Find recipe-like chunks in the text
   */
  findRecipeChunks(text) {
    const chunks = [];
    
    // Method 1: Look for "No. X. Recipe Name" pattern followed by ingredients
    const numberedRecipePattern = /\n\s*No\.\s*(\d+)\.?\s+([^\n.]{8,80})\n([\s\S]*?)(?=\n\s*No\.\s*\d+\.|\n\s*Chapter|\n\s*CHAPTER|$)/gi;
    let match;
    while ((match = numberedRecipePattern.exec(text)) !== null) {
      const title = match[2].trim();
      const content = match[3].trim();
      
      // Only include if content looks recipe-like and has reasonable length
      if (content.length > 50 && this.looksLikeRecipeContent(content)) {
        chunks.push({
          title: `${match[1]}. ${title}`,
          content: content,
          type: 'numbered'
        });
      }
    }
    
    // Method 2: Look for other numbered patterns (alternative format)
    const altNumberPattern = /\n\s*(\d+)\.?\s+([A-Z][^\n]{8,80})\n([\s\S]*?)(?=\n\s*\d+\.?\s+[A-Z]|\n\s*Chapter|\n\s*CHAPTER|$)/gi;
    while ((match = altNumberPattern.exec(text)) !== null) {
      const title = match[2].trim();
      const content = match[3].trim();
      
      if (content.length > 50 && this.looksLikeRecipeContent(content) && !title.includes('Chapter') && !title.includes('Page')) {
        // Check if we already have this (avoid duplicates from method 1)
        const existingTitles = chunks.map(c => c.title.toLowerCase());
        if (!existingTitles.includes(title.toLowerCase())) {
          chunks.push({
            title: `${match[1]}. ${title}`,
            content: content,
            type: 'numbered_alt'
          });
        }
      }
    }
    
    // Method 3: Look for standalone "Ingredients:" sections that might have been missed
    const ingredientPattern = /Ingredients?:\s*([\s\S]*?)(?=\n\s*(?:No\.\s*)?\d+\.|\n[A-Z]{3,}|\n\s*Ingredients?:|\n\s*Chapter|$)/gi;
    while ((match = ingredientPattern.exec(text)) !== null) {
      const content = match[1].trim();
      if (content.length > 50) {
        // Try to find title in preceding text
        const ingredientsIndex = text.indexOf(match[0]);
        const beforeText = text.substring(Math.max(0, ingredientsIndex - 200), ingredientsIndex);
        const lines = beforeText.split('\n').filter(line => line.trim().length > 0);
        const potentialTitle = lines[lines.length - 1]?.trim() || 'Untitled Recipe';
        
        // Check if we already have this recipe
        const existingTitles = chunks.map(c => c.title.toLowerCase());
        if (!existingTitles.includes(potentialTitle.toLowerCase()) && potentialTitle.length > 8) {
          chunks.push({
            title: potentialTitle,
            content: `Ingredients: ${content}`,
            type: 'ingredients_only'
          });
        }
      }
    }
    
    return chunks;
  }

  /**
   * Check if content looks like a recipe (contains cooking-related terms)
   */
  looksLikeRecipeContent(content) {
    const lowerContent = content.toLowerCase();
    const cookingTerms = [
      'butter', 'flour', 'salt', 'pepper', 'oil', 'onion', 'garlic', 'sugar', 'milk', 'cream',
      'egg', 'meat', 'chicken', 'beef', 'pork', 'fish', 'tomato', 'potato', 'ingredients',
      'cup', 'cups', 'tablespoon', 'teaspoon', 'pound', 'ounce', 'cook', 'bake', 'fry',
      'boil', 'simmer', 'heat', 'add', 'mix', 'stir', 'serve', 'prepare', 'chop', 'dice'
    ];
    
    const termCount = cookingTerms.filter(term => lowerContent.includes(term)).length;
    return termCount >= 3; // Must have at least 3 cooking-related terms
  }

  /**
   * Create content chunks when no structured recipes are found
   */
  createContentChunks(text, fileName) {
    const chunks = [];
    const chunkSize = 1500;
    const overlap = 300;
    
    // Split text into meaningful chunks
    const paragraphs = text.split('\n\n').filter(p => p.trim().length > 100);
    
    let currentChunk = '';
    let chunkCount = 0;
    
    for (const paragraph of paragraphs) {
      if (currentChunk.length + paragraph.length > chunkSize && currentChunk.length > 500) {
        // Create a chunk
        chunks.push({
          title: `${fileName} - Content Chunk ${chunkCount + 1}`,
          ingredients: [],
          instructions: [currentChunk.trim()],
          servings: null,
          cookTime: null,
          prepTime: null,
          category: this.detectCategory(currentChunk),
          source: fileName,
          fullText: currentChunk.trim(),
          tags: this.extractTags(currentChunk),
          type: 'content'
        });
        
        chunkCount++;
        // Keep last part for overlap
        currentChunk = currentChunk.slice(-overlap) + '\n\n' + paragraph;
      } else {
        currentChunk += '\n\n' + paragraph;
      }
    }
    
    // Add final chunk
    if (currentChunk.trim().length > 500) {
      chunks.push({
        title: `${fileName} - Content Chunk ${chunkCount + 1}`,
        ingredients: [],
        instructions: [currentChunk.trim()],
        servings: null,
        cookTime: null,
        prepTime: null,
        category: this.detectCategory(currentChunk),
        source: fileName,
        fullText: currentChunk.trim(),
        tags: this.extractTags(currentChunk),
        type: 'content'
      });
    }
    
    return chunks;
  }

  /**
   * Parse a recipe chunk into structured data
   */
  parseRecipeChunk(chunk, fileName) {
    const { title, content, type } = chunk;
    
    // Extract ingredients
    const ingredients = this.extractIngredients(content);
    
    // Extract instructions
    const instructions = this.extractInstructions(content);
    
    // Extract metadata
    const metadata = this.extractMetadata(content);
    
    return {
      title: title || 'Untitled Recipe',
      ingredients,
      instructions,
      servings: metadata.servings,
      cookTime: metadata.cookTime,
      prepTime: metadata.prepTime,
      category: metadata.category,
      source: fileName,
      fullText: content,
      tags: this.extractTags(content),
      type: type
    };
  }

  /**
   * Extract title from content when not clearly separated
   */
  extractTitleFromContent(content) {
    const lines = content.split('\n').filter(line => line.trim().length > 0);
    for (const line of lines.slice(0, 3)) {
      if (line.length > 8 && line.length < 80 && /^[A-Z]/.test(line.trim())) {
        return line.trim();
      }
    }
    return content.substring(0, 50) + '...';
  }

  /**
   * Extract ingredients using flexible patterns
   */
  extractIngredients(text) {
    const ingredients = [];
    const lines = text.split('\n');
    
    let inIngredientSection = false;
    const ingredientKeywords = ['ingredients', 'you will need', 'shopping list', 'what you need'];
    const stopKeywords = ['directions', 'instructions', 'method', 'preparation', 'to make', 'how to'];
    
    for (const line of lines) {
      const lowerLine = line.toLowerCase().trim();
      
      // Check if we're entering ingredient section
      if (ingredientKeywords.some(keyword => lowerLine.includes(keyword))) {
        inIngredientSection = true;
        continue;
      }
      
      // Check if we're leaving ingredient section
      if (stopKeywords.some(keyword => lowerLine.includes(keyword))) {
        inIngredientSection = false;
        continue;
      }
      
      // Extract ingredient if in section or matches pattern
      if (inIngredientSection || this.looksLikeIngredient(line)) {
        const ingredient = this.parseIngredientLine(line);
        if (ingredient) {
          ingredients.push(ingredient);
        }
      }
    }
    
    return ingredients;
  }

  /**
   * More flexible ingredient detection
   */
  looksLikeIngredient(line) {
    const trimmed = line.trim().toLowerCase();
    
    // Skip very short or very long lines
    if (trimmed.length < 3 || trimmed.length > 150) return false;
    
    // Common ingredient patterns (more flexible)
    const patterns = [
      /\d+\s*(cup|cups|tablespoon|tablespoons|teaspoon|teaspoons|pound|pounds|ounce|ounces|lb|lbs|oz|tsp|tbsp|c\.|t\.|T\.)/,
      /\d+\/\d+\s*(cup|cups|tablespoon|tablespoons|teaspoon|teaspoons)/,
      /(a|an|one|two|three|four|five|six|seven|eight|nine|ten)\s*(cup|cups|tablespoon|tablespoons|teaspoon|teaspoons)/,
      /^\s*[-•*]\s*\d/,
      /butter|flour|salt|pepper|oil|onion|garlic|sugar|milk|cream|cheese|egg|meat|chicken|beef|pork|fish|tomato|potato/
    ];
    
    return patterns.some(pattern => pattern.test(trimmed));
  }

  /**
   * Parse ingredient line
   */
  parseIngredientLine(line) {
    const trimmed = line.trim();
    if (trimmed.length < 3) return null;
    
    // Basic parsing - can be improved
    return {
      raw: trimmed,
      ingredient: trimmed.replace(/^\d+\s*/, '').replace(/^[-•*]\s*/, ''),
      amount: this.extractAmount(trimmed),
      unit: this.extractUnit(trimmed)
    };
  }

  /**
   * Extract cooking instructions
   */
  extractInstructions(text) {
    const instructions = [];
    const lines = text.split('\n').filter(line => line.trim().length > 10);
    
    let inInstructionSection = false;
    const instructionKeywords = ['directions', 'instructions', 'method', 'preparation', 'to make', 'how to'];
    
    for (const line of lines) {
      const lowerLine = line.toLowerCase().trim();
      
      // Check if we're entering instruction section
      if (instructionKeywords.some(keyword => lowerLine.includes(keyword))) {
        inInstructionSection = true;
        if (!lowerLine.includes(':')) {
          instructions.push(line.trim());
        }
        continue;
      }
      
      // If in instruction section, add meaningful lines
      if (inInstructionSection && line.trim().length > 20) {
        instructions.push(line.trim());
      }
    }
    
    // If no instruction section found, treat longer lines as potential instructions
    if (instructions.length === 0) {
      const longLines = lines.filter(line => line.length > 50 && !this.looksLikeIngredient(line));
      instructions.push(...longLines.slice(0, 10));
    }
    
    return instructions;
  }

  /**
   * Extract metadata from text
   */
  extractMetadata(text) {
    const metadata = {};
    const lowerText = text.toLowerCase();
    
    // Extract servings
    const servingsMatch = lowerText.match(/serves?\s+(\d+)/);
    metadata.servings = servingsMatch ? parseInt(servingsMatch[1]) : null;
    
    // Extract cooking time
    const cookTimeMatch = lowerText.match(/cook(?:ing)?\s+time[:\s]+(\d+)\s*(minutes?|mins?|hours?|hrs?)/);
    metadata.cookTime = cookTimeMatch ? `${cookTimeMatch[1]} ${cookTimeMatch[2]}` : null;
    
    // Extract category
    const categories = ['appetizer', 'main', 'dessert', 'soup', 'salad', 'bread', 'sauce'];
    metadata.category = categories.find(cat => lowerText.includes(cat)) || null;
    
    return metadata;
  }

  /**
   * Extract amount from ingredient line
   */
  extractAmount(line) {
    const amountMatch = line.match(/^\s*(\d+(?:\.\d+)?|\d+\/\d+)/);
    return amountMatch ? amountMatch[1] : null;
  }

  /**
   * Extract unit from ingredient line
   */
  extractUnit(line) {
    const unitMatch = line.match(/\d+\s*(cup|cups|tablespoon|tablespoons|teaspoon|teaspoons|pound|pounds|ounce|ounces|lb|lbs|oz|tsp|tbsp|c\.|t\.|T\.)/);
    return unitMatch ? unitMatch[1] : null;
  }

  /**
   * Detect category from content
   */
  detectCategory(text) {
    const lowerText = text.toLowerCase();
    const categories = {
      'appetizer': ['appetizer', 'starter', 'hors'],
      'main': ['main', 'entree', 'dinner', 'lunch'],
      'dessert': ['dessert', 'sweet', 'cake', 'pie', 'pudding'],
      'soup': ['soup', 'broth', 'bisque'],
      'salad': ['salad', 'greens'],
      'bread': ['bread', 'baking', 'yeast'],
      'sauce': ['sauce', 'dressing', 'marinade']
    };
    
    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.some(keyword => lowerText.includes(keyword))) {
        return category;
      }
    }
    
    return null;
  }

  /**
   * Extract tags/keywords from text
   */
  extractTags(text) {
    const tags = [];
    const lowerText = text.toLowerCase();
    
    // Dietary tags
    const dietaryTags = ['vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'keto', 'paleo', 'low-carb'];
    tags.push(...dietaryTags.filter(tag => lowerText.includes(tag.replace('-', ' '))));
    
    // Cooking method tags
    const methodTags = ['baked', 'grilled', 'fried', 'roasted', 'steamed', 'sauteed', 'boiled'];
    tags.push(...methodTags.filter(tag => lowerText.includes(tag)));
    
    // Cuisine tags
    const cuisineTags = ['italian', 'mexican', 'asian', 'indian', 'french', 'american', 'thai', 'chinese'];
    tags.push(...cuisineTags.filter(tag => lowerText.includes(tag)));
    
    return [...new Set(tags)]; // Remove duplicates
  }

  /**
   * More lenient recipe validation
   */
  isValidRecipe(recipe) {
    return (
      recipe.title &&
      recipe.title.length > 3 &&
      recipe.title.length < 200 &&
      recipe.fullText.length > 50 && // Much more lenient
      (recipe.ingredients.length > 0 || recipe.instructions.length > 0 || recipe.fullText.length > 200)
    );
  }

  /**
   * Create text chunks for vector storage
   */
  createChunks(recipe, chunkSize = 1000, overlap = 200) {
    const chunks = [];
    let fullText = '';
    
    // Build full text
    if (recipe.title) {
      fullText += `${recipe.title}\n\n`;
    }
    
    if (recipe.ingredients.length > 0) {
      fullText += `Ingredients:\n${recipe.ingredients.map(ing => ing.raw).join('\n')}\n\n`;
    }
    
    if (recipe.instructions.length > 0) {
      fullText += `Instructions:\n${recipe.instructions.join('\n')}\n\n`;
    } else {
      fullText += recipe.fullText;
    }
    
    fullText += `\nSource: ${recipe.source}`;
    
    // Split into overlapping chunks
    if (fullText.length <= chunkSize) {
      // Single chunk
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
          type: recipe.type || 'recipe'
        }
      });
    } else {
      // Multiple chunks
      for (let i = 0; i < fullText.length; i += chunkSize - overlap) {
        const chunk = fullText.slice(i, i + chunkSize);
        
        chunks.push({
          id: `${recipe.source}_${recipe.title.replace(/[^a-zA-Z0-9]/g, '_')}_chunk_${chunks.length}`,
          text: chunk,
          metadata: {
            title: recipe.title,
            source: recipe.source,
            chunkIndex: chunks.length,
            ingredients: recipe.ingredients.map(ing => ing.ingredient || ing.raw),
            tags: recipe.tags,
            servings: recipe.servings,
            cookTime: recipe.cookTime,
            category: recipe.category,
            type: recipe.type || 'recipe'
          }
        });
      }
    }
    
    return chunks;
  }
}

export default ImprovedPDFProcessor;