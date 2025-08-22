import natural from 'natural';

class FinalProcessor {
  constructor() {
    this.tokenizer = new natural.WordTokenizer();
  }

  cleanText(text) {
    return text
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, '\n')
      .trim();
  }

  extractRecipeSections(text, fileName) {
    const recipes = [];
    
    // Use the exact pattern that worked in our test
    const recipePattern = /No\.\s*(\d+)\.\s+([^\n]+)\n([\s\S]*?)(?=No\.\s*\d+\.|$)/g;
    let match;
    
    while ((match = recipePattern.exec(text)) !== null) {
      const recipeNumber = match[1];
      const title = match[2].trim();
      const content = match[3].trim();
      
      console.log(`    Found recipe ${recipeNumber}: "${title}" (${content.length} chars)`);
      
      // Skip very large content (likely index) and very small content
      if (content.length > 50 && content.length < 5000 && this.looksLikeRecipeContent(content)) {
        const recipe = this.parseRecipeContent(title, content, fileName, recipeNumber);
        if (recipe) {
          recipes.push(recipe);
          console.log(`    ✓ Added recipe ${recipeNumber}`);
        }
      } else {
        console.log(`    ✗ Skipped recipe ${recipeNumber} (length: ${content.length}, looks like recipe: ${this.looksLikeRecipeContent(content)})`);
      }
    }
    
    console.log(`  └─ Successfully processed ${recipes.length} recipes`);
    
    // If no good recipes found, create content chunks from meaningful sections
    if (recipes.length === 0) {
      console.log(`  └─ No recipes found, creating content chunks`);
      return this.createContentChunks(text, fileName);
    }
    
    return recipes;
  }

  looksLikeRecipeContent(content) {
    const lowerContent = content.toLowerCase();
    
    // Must have cooking/recipe indicators
    const requiredTerms = ['ingredients', 'butter', 'flour', 'salt', 'pepper', 'oil', 'cook', 'add', 'mix'];
    const hasRequired = requiredTerms.some(term => lowerContent.includes(term));
    
    if (!hasRequired) return false;
    
    // Count cooking terms
    const cookingTerms = [
      'butter', 'flour', 'salt', 'pepper', 'oil', 'onion', 'garlic', 'sugar', 'milk', 'cream',
      'egg', 'meat', 'chicken', 'beef', 'pork', 'fish', 'tomato', 'potato', 'cook', 'bake',
      'fry', 'boil', 'simmer', 'heat', 'add', 'mix', 'stir', 'serve', 'prepare', 'sauce',
      'ounce', 'pound', 'cup', 'tablespoon', 'teaspoon', 'ingredients'
    ];
    
    const termCount = cookingTerms.filter(term => lowerContent.includes(term)).length;
    return termCount >= 3;
  }

  parseRecipeContent(title, content, fileName, recipeNumber) {
    const ingredients = this.extractIngredients(content);
    const instructions = this.extractInstructions(content);
    
    return {
      title: `${recipeNumber}. ${title}`,
      ingredients,
      instructions,
      servings: null,
      cookTime: null,
      prepTime: null,
      category: this.extractCategory(content),
      source: fileName,
      fullText: content,
      tags: this.extractTags(content),
      type: 'numbered_recipe'
    };
  }

  extractIngredients(content) {
    const ingredients = [];
    
    // Look for "Ingredients:" line
    const ingredientsMatch = content.match(/Ingredients:\s*([^\n]*(?:\n(?!.*(?:prepare|put|add|mix|cook|bake|fry|boil|take|cut|chop|heat|serve|place|pour|stir|season))[^\n]*)*)/i);
    
    if (ingredientsMatch) {
      const ingredientText = ingredientsMatch[1].trim();
      
      // Split by commas or semicolons
      const items = ingredientText.split(/[,;]/).map(item => item.trim()).filter(item => item.length > 2);
      
      for (const item of items) {
        if (item.length > 2) {
          ingredients.push({
            raw: item,
            ingredient: this.cleanIngredientName(item),
            amount: this.extractAmount(item),
            unit: this.extractUnit(item)
          });
        }
      }
    }
    
    return ingredients;
  }

  cleanIngredientName(text) {
    return text
      .replace(/^\w+\s+(ounces?|pounds?|cups?|tablespoons?|teaspoons?|lbs?|oz|tsp|tbsp)\s+/i, '')
      .replace(/^\d+\s*(ounces?|pounds?|cups?|tablespoons?|teaspoons?|lbs?|oz|tsp|tbsp)\s+/i, '')
      .trim();
  }

  extractAmount(text) {
    const amountMatch = text.match(/(\d+(?:\.\d+)?|\w+)\s*(ounces?|pounds?|cups?|tablespoons?|teaspoons?|lbs?|oz|tsp|tbsp)/i);
    return amountMatch ? amountMatch[1] : null;
  }

  extractUnit(text) {
    const unitMatch = text.match(/\d+(?:\.\d+)?\s*(ounces?|pounds?|cups?|tablespoons?|teaspoons?|lbs?|oz|tsp|tbsp)/i);
    return unitMatch ? unitMatch[1] : null;
  }

  extractInstructions(content) {
    const instructions = [];
    const lines = content.split('\n').filter(line => line.trim().length > 10);
    
    let collectingInstructions = false;
    let currentInstruction = '';
    
    for (const line of lines) {
      const trimmed = line.trim();
      const lower = trimmed.toLowerCase();
      
      // Skip ingredients line
      if (lower.startsWith('ingredients:')) {
        continue;
      }
      
      // Check if this line starts instructions
      const instructionStarters = ['prepare', 'put', 'add', 'mix', 'cook', 'bake', 'fry', 'boil', 'take', 'cut', 'chop', 'heat', 'serve', 'place', 'pour', 'stir', 'season', 'melt', 'remove', 'reduce'];
      
      if (instructionStarters.some(starter => lower.startsWith(starter)) || collectingInstructions) {
        collectingInstructions = true;
        
        if (trimmed.endsWith('.') || trimmed.endsWith('!')) {
          currentInstruction += ' ' + trimmed;
          if (currentInstruction.trim().length > 15) {
            instructions.push(currentInstruction.trim());
          }
          currentInstruction = '';
        } else {
          currentInstruction += ' ' + trimmed;
        }
      }
    }
    
    // Add final instruction
    if (currentInstruction.trim().length > 15) {
      instructions.push(currentInstruction.trim());
    }
    
    return instructions;
  }

  extractCategory(content) {
    const lower = content.toLowerCase();
    if (lower.includes('sauce')) return 'sauce';
    if (lower.includes('soup')) return 'soup';
    if (lower.includes('pasta')) return 'pasta';
    if (lower.includes('fish')) return 'seafood';
    if (lower.includes('meat')) return 'meat';
    return null;
  }

  extractTags(content) {
    const tags = [];
    const lower = content.toLowerCase();
    
    if (lower.includes('italian')) tags.push('italian');
    if (lower.includes('sauce')) tags.push('sauce');
    if (lower.includes('pasta')) tags.push('pasta');
    if (lower.includes('fried')) tags.push('fried');
    if (lower.includes('baked')) tags.push('baked');
    
    return tags;
  }

  createContentChunks(text, fileName) {
    const chunks = [];
    const chunkSize = 1500;
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
    
    let currentChunk = '';
    let chunkCount = 0;
    
    for (const sentence of sentences) {
      if (currentChunk.length + sentence.length > chunkSize && currentChunk.length > 500) {
        chunks.push({
          title: `${fileName} - Section ${chunkCount + 1}`,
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
        currentChunk += sentence + '. ';
      }
    }
    
    // Add final chunk
    if (currentChunk.trim().length > 500) {
      chunks.push({
        title: `${fileName} - Section ${chunkCount + 1}`,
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
    
    return chunks.slice(0, 20); // Limit to 20 chunks per book
  }

  isValidRecipe(recipe) {
    return (
      recipe.title &&
      recipe.title.length > 3 &&
      recipe.fullText.length > 50 &&
      (recipe.ingredients.length > 0 || recipe.instructions.length > 0)
    );
  }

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

export default FinalProcessor;