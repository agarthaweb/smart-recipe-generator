import fs from 'fs-extra';
import path from 'path';
import pdf from 'pdf-parse';
import natural from 'natural';
import nlp from 'compromise';

class PDFProcessor {
  constructor() {
    this.tokenizer = new natural.WordTokenizer();
    this.stemmer = natural.PorterStemmer;
  }

  /**
   * Extract text from PDF file
   */
  async extractTextFromPDF(filePath) {
    try {
      const dataBuffer = await fs.readFile(filePath);
      const data = await pdf(dataBuffer);
      
      return {
        text: data.text,
        pages: data.numpages,
        info: data.info,
        fileName: path.basename(filePath, '.pdf')
      };
    } catch (error) {
      console.error(`Error processing PDF ${filePath}:`, error);
      throw error;
    }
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
   * Extract recipe-like sections from text
   */
  extractRecipeSections(text, fileName) {
    const recipes = [];
    
    // Split text into potential recipe sections
    // Look for patterns like "Recipe Name" followed by ingredients and instructions
    const sections = this.splitIntoSections(text);
    
    for (const section of sections) {
      const recipe = this.parseRecipeSection(section, fileName);
      if (recipe && this.isValidRecipe(recipe)) {
        recipes.push(recipe);
      }
    }
    
    return recipes;
  }

  /**
   * Split text into logical sections
   */
  splitIntoSections(text) {
    const sections = [];
    
    // Split by common recipe delimiters
    const delimiters = [
      /\n\s*\n\s*([A-Z][^.\n]{10,60})\s*\n/g, // Title-like lines
      /\n\s*(RECIPE|Recipe|INGREDIENTS|Ingredients|DIRECTIONS|Directions|METHOD|Method)\s*\n/g,
      /\n\s*\d+\.\s*([A-Z][^.\n]{10,60})\s*\n/g // Numbered recipes
    ];
    
    let currentSections = [text];
    
    for (const delimiter of delimiters) {
      const newSections = [];
      for (const section of currentSections) {
        const parts = section.split(delimiter);
        newSections.push(...parts.filter(part => part.trim().length > 100));
      }
      currentSections = newSections;
    }
    
    return currentSections.filter(section => section.trim().length > 200);
  }

  /**
   * Parse a text section into recipe components
   */
  parseRecipeSection(text, fileName) {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    if (lines.length < 5) return null;
    
    // Extract title (usually first meaningful line)
    const title = this.extractTitle(lines);
    
    // Extract ingredients
    const ingredients = this.extractIngredients(text);
    
    // Extract instructions
    const instructions = this.extractInstructions(text);
    
    // Extract metadata
    const metadata = this.extractMetadata(text);
    
    return {
      title: title || 'Untitled Recipe',
      ingredients,
      instructions,
      servings: metadata.servings,
      cookTime: metadata.cookTime,
      prepTime: metadata.prepTime,
      category: metadata.category,
      source: fileName,
      fullText: text.substring(0, 2000), // First 2000 chars for context
      tags: this.extractTags(text)
    };
  }

  /**
   * Extract recipe title from lines
   */
  extractTitle(lines) {
    for (const line of lines.slice(0, 5)) {
      // Look for title-like patterns
      if (line.length > 10 && line.length < 80 && 
          /^[A-Z]/.test(line) && 
          !/^\d/.test(line) &&
          !this.isIngredientLine(line)) {
        return line;
      }
    }
    return null;
  }

  /**
   * Extract ingredients using NLP and patterns
   */
  extractIngredients(text) {
    const ingredients = [];
    const lines = text.split('\n');
    
    let inIngredientSection = false;
    const ingredientKeywords = ['ingredients', 'you will need', 'shopping list'];
    const instructionKeywords = ['directions', 'instructions', 'method', 'preparation'];
    
    for (const line of lines) {
      const lowerLine = line.toLowerCase().trim();
      
      // Check if we're entering ingredient section
      if (ingredientKeywords.some(keyword => lowerLine.includes(keyword))) {
        inIngredientSection = true;
        continue;
      }
      
      // Check if we're leaving ingredient section
      if (instructionKeywords.some(keyword => lowerLine.includes(keyword))) {
        inIngredientSection = false;
        continue;
      }
      
      // Extract ingredient if in section or matches pattern
      if (inIngredientSection || this.isIngredientLine(line)) {
        const ingredient = this.parseIngredientLine(line);
        if (ingredient) {
          ingredients.push(ingredient);
        }
      }
    }
    
    return ingredients;
  }

  /**
   * Check if line looks like an ingredient
   */
  isIngredientLine(line) {
    const trimmed = line.trim();
    
    // Common ingredient patterns
    const patterns = [
      /^\d+\s*(cup|cups|tablespoon|tablespoons|teaspoon|teaspoons|pound|pounds|ounce|ounces|lb|lbs|oz|tsp|tbsp|c\.|t\.|T\.)/,
      /^\d+\/\d+\s*(cup|cups|tablespoon|tablespoons|teaspoon|teaspoons)/,
      /^(a|an|one|two|three|four|five|six|seven|eight|nine|ten)\s*(cup|cups|tablespoon|tablespoons|teaspoon|teaspoons)/,
      /^\d+\s*-\s*\d+\s*(cup|cups|tablespoon|tablespoons|teaspoon|teaspoons)/,
      /^•\s*\d+/,
      /^-\s*\d+/,
      /^\*\s*\d+/
    ];
    
    return patterns.some(pattern => pattern.test(trimmed.toLowerCase()));
  }

  /**
   * Parse individual ingredient line
   */
  parseIngredientLine(line) {
    const trimmed = line.trim().replace(/^[•\-\*]\s*/, '');
    
    if (trimmed.length < 5 || trimmed.length > 200) return null;
    
    // Use NLP to extract quantity, unit, and ingredient
    const doc = nlp(trimmed);
    
    return {
      raw: trimmed,
      ingredient: this.extractIngredientName(trimmed),
      quantity: this.extractQuantity(trimmed),
      unit: this.extractUnit(trimmed)
    };
  }

  /**
   * Extract ingredient name from line
   */
  extractIngredientName(line) {
    // Remove quantities and units, keep the ingredient name
    const cleaned = line
      .replace(/^\d+(?:\/\d+)?\s*/, '') // Remove fractions
      .replace(/^(?:cup|cups|tablespoon|tablespoons|teaspoon|teaspoons|pound|pounds|ounce|ounces|lb|lbs|oz|tsp|tbsp|c\.|t\.|T\.)\s*/, '')
      .replace(/,?\s*(?:chopped|diced|sliced|minced|crushed|ground|fresh|dried|large|small|medium).*$/, '')
      .trim();
    
    return cleaned || line.trim();
  }

  /**
   * Extract quantity from ingredient line
   */
  extractQuantity(line) {
    const quantityMatch = line.match(/^\d+(?:\/\d+)?(?:\s*-\s*\d+(?:\/\d+)?)?/);
    return quantityMatch ? quantityMatch[0] : null;
  }

  /**
   * Extract unit from ingredient line
   */
  extractUnit(line) {
    const unitMatch = line.match(/\b(cup|cups|tablespoon|tablespoons|teaspoon|teaspoons|pound|pounds|ounce|ounces|lb|lbs|oz|tsp|tbsp|c\.|t\.|T\.)\b/i);
    return unitMatch ? unitMatch[1] : null;
  }

  /**
   * Extract cooking instructions
   */
  extractInstructions(text) {
    const instructions = [];
    const lines = text.split('\n');
    
    let inInstructionSection = false;
    const instructionKeywords = ['directions', 'instructions', 'method', 'preparation', 'steps'];
    
    for (const line of lines) {
      const lowerLine = line.toLowerCase().trim();
      
      // Check if we're entering instruction section
      if (instructionKeywords.some(keyword => lowerLine.includes(keyword))) {
        inInstructionSection = true;
        continue;
      }
      
      // Extract instruction if in section or matches pattern
      if (inInstructionSection && line.trim().length > 20) {
        const instruction = line.trim().replace(/^\d+\.\s*/, '').replace(/^[•\-\*]\s*/, '');
        if (instruction.length > 10) {
          instructions.push(instruction);
        }
      }
    }
    
    return instructions;
  }

  /**
   * Extract metadata (cooking time, servings, etc.)
   */
  extractMetadata(text) {
    const metadata = {};
    
    // Extract servings
    const servingsMatch = text.match(/(?:serves?|servings?|portions?|people)\s*:?\s*(\d+)/i);
    metadata.servings = servingsMatch ? parseInt(servingsMatch[1]) : null;
    
    // Extract cooking time
    const cookTimeMatch = text.match(/(?:cook|cooking|bake|baking)\s*(?:time)?\s*:?\s*(\d+)\s*(minutes?|mins?|hours?|hrs?)/i);
    metadata.cookTime = cookTimeMatch ? `${cookTimeMatch[1]} ${cookTimeMatch[2]}` : null;
    
    // Extract prep time
    const prepTimeMatch = text.match(/(?:prep|preparation)\s*(?:time)?\s*:?\s*(\d+)\s*(minutes?|mins?|hours?|hrs?)/i);
    metadata.prepTime = prepTimeMatch ? `${prepTimeMatch[1]} ${prepTimeMatch[2]}` : null;
    
    // Extract category
    const categories = ['appetizer', 'main', 'dessert', 'side', 'soup', 'salad', 'breakfast', 'lunch', 'dinner'];
    const lowerText = text.toLowerCase();
    metadata.category = categories.find(cat => lowerText.includes(cat)) || null;
    
    return metadata;
  }

  /**
   * Extract tags/keywords from recipe
   */
  extractTags(text) {
    const tags = [];
    const lowerText = text.toLowerCase();
    
    // Dietary tags
    const dietaryTags = ['vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'keto', 'paleo', 'low-carb'];
    tags.push(...dietaryTags.filter(tag => lowerText.includes(tag.replace('-', ' '))));
    
    // Cooking method tags
    const methodTags = ['baked', 'grilled', 'fried', 'roasted', 'steamed', 'sautéed'];
    tags.push(...methodTags.filter(tag => lowerText.includes(tag)));
    
    // Cuisine tags
    const cuisineTags = ['italian', 'mexican', 'asian', 'indian', 'french', 'american', 'thai', 'chinese'];
    tags.push(...cuisineTags.filter(tag => lowerText.includes(tag)));
    
    return [...new Set(tags)]; // Remove duplicates
  }

  /**
   * Validate if extracted data looks like a real recipe
   */
  isValidRecipe(recipe) {
    return (
      recipe.title &&
      recipe.title.length > 5 &&
      recipe.title.length < 100 &&
      (recipe.ingredients.length > 2 || recipe.instructions.length > 1) &&
      recipe.fullText.length > 100
    );
  }

  /**
   * Create text chunks for vector storage
   */
  createChunks(recipe, chunkSize = 1000, overlap = 200) {
    const chunks = [];
    const fullText = `${recipe.title}\n\nIngredients:\n${recipe.ingredients.map(ing => ing.raw).join('\n')}\n\nInstructions:\n${recipe.instructions.join('\n')}\n\nSource: ${recipe.source}`;
    
    // Split into overlapping chunks
    for (let i = 0; i < fullText.length; i += chunkSize - overlap) {
      const chunk = fullText.slice(i, i + chunkSize);
      
      chunks.push({
        id: `${recipe.source}_${recipe.title.replace(/\s/g, '_')}_chunk_${chunks.length}`,
        text: chunk,
        metadata: {
          title: recipe.title,
          source: recipe.source,
          chunkIndex: chunks.length,
          ingredients: recipe.ingredients.map(ing => ing.ingredient),
          tags: recipe.tags,
          servings: recipe.servings,
          cookTime: recipe.cookTime,
          category: recipe.category
        }
      });
    }
    
    return chunks;
  }
}

export default PDFProcessor;