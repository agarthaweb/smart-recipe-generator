import VectorStore from './vectorStore.js';

/**
 * Manual training with sample cookbook data to demonstrate the process
 */
class ManualTraining {
  constructor() {
    this.vectorStore = new VectorStore();
  }

  /**
   * Create comprehensive sample cookbook data
   */
  getSampleCookbookData() {
    return [
      {
        title: "Classic Margherita Pizza",
        source: "Italian Cookbook Collection",
        category: "main",
        servings: 4,
        cookTime: "25 minutes",
        ingredients: [
          { item: "pizza dough", amount: "1 lb", unit: "lb" },
          { item: "san marzano tomatoes", amount: "1 cup", unit: "cup" },
          { item: "fresh mozzarella", amount: "8 oz", unit: "oz" },
          { item: "fresh basil", amount: "1/4 cup", unit: "cup" },
          { item: "extra virgin olive oil", amount: "2 tbsp", unit: "tbsp" },
          { item: "garlic", amount: "2 cloves", unit: "cloves" },
          { item: "sea salt", amount: "1 tsp", unit: "tsp" }
        ],
        instructions: [
          "Preheat your oven to 500°F (260°C) with a pizza stone inside",
          "Roll out pizza dough on a floured surface to 12-inch circle",
          "Crush tomatoes with garlic, salt, and olive oil for sauce",
          "Spread thin layer of sauce on dough, leaving 1-inch border",
          "Add torn mozzarella pieces evenly across surface",
          "Slide pizza onto hot stone and bake for 10-12 minutes until edges are golden",
          "Remove from oven and immediately top with fresh basil leaves",
          "Drizzle with olive oil and serve immediately"
        ],
        tags: ["italian", "pizza", "vegetarian", "traditional", "wood-fired"],
        techniques: ["kneading", "rolling", "baking", "high-heat cooking"],
        flavors: ["savory", "fresh", "herby", "tangy", "rich"]
      },
      {
        title: "Coq au Vin",
        source: "French Cooking Classics",
        category: "main",
        servings: 6,
        cookTime: "2 hours 30 minutes",
        ingredients: [
          { item: "whole chicken", amount: "3 lbs", unit: "lbs" },
          { item: "burgundy wine", amount: "2 cups", unit: "cups" },
          { item: "pearl onions", amount: "12", unit: "pieces" },
          { item: "mushrooms", amount: "8 oz", unit: "oz" },
          { item: "bacon", amount: "4 strips", unit: "strips" },
          { item: "carrots", amount: "2 large", unit: "pieces" },
          { item: "fresh thyme", amount: "2 sprigs", unit: "sprigs" },
          { item: "bay leaves", amount: "2", unit: "leaves" },
          { item: "butter", amount: "3 tbsp", unit: "tbsp" },
          { item: "flour", amount: "2 tbsp", unit: "tbsp" }
        ],
        instructions: [
          "Cut chicken into 8 pieces and season with salt and pepper",
          "Cook bacon in Dutch oven until crispy, remove and set aside",
          "Brown chicken pieces in bacon fat until golden on all sides",
          "Add pearl onions and mushrooms, cook until lightly browned",
          "Pour in wine and add herbs, bring to simmer",
          "Cover and braise in 325°F oven for 1.5 hours",
          "Make roux with butter and flour, whisk into cooking liquid",
          "Simmer until sauce thickens, about 10 minutes",
          "Garnish with bacon and fresh herbs before serving"
        ],
        tags: ["french", "braised", "wine", "comfort-food", "classic"],
        techniques: ["braising", "browning", "deglazing", "roux", "slow-cooking"],
        flavors: ["rich", "wine-forward", "savory", "herbaceous", "umami"]
      },
      {
        title: "Thai Green Curry with Chicken",
        source: "Authentic Thai Cookbook",
        category: "main", 
        servings: 4,
        cookTime: "45 minutes",
        ingredients: [
          { item: "chicken thighs", amount: "1.5 lbs", unit: "lbs" },
          { item: "green curry paste", amount: "3 tbsp", unit: "tbsp" },
          { item: "coconut milk", amount: "14 oz", unit: "oz" },
          { item: "thai basil", amount: "1 cup", unit: "cup" },
          { item: "thai eggplant", amount: "8 small", unit: "pieces" },
          { item: "fish sauce", amount: "2 tbsp", unit: "tbsp" },
          { item: "palm sugar", amount: "1 tbsp", unit: "tbsp" },
          { item: "lime leaves", amount: "4", unit: "leaves" },
          { item: "thai chilies", amount: "2", unit: "pieces" },
          { item: "galangal", amount: "1 inch", unit: "piece" }
        ],
        instructions: [
          "Cut chicken into bite-sized pieces",
          "Heat thick coconut milk in wok until oil separates",
          "Fry curry paste in coconut oil for 2 minutes until fragrant", 
          "Add chicken and cook until no longer pink",
          "Pour in remaining coconut milk and bring to simmer",
          "Add eggplant, lime leaves, and galangal",
          "Season with fish sauce and palm sugar to taste",
          "Simmer until eggplant is tender, about 15 minutes",
          "Stir in thai basil and chilies just before serving",
          "Serve over jasmine rice"
        ],
        tags: ["thai", "curry", "spicy", "coconut", "authentic"],
        techniques: ["stir-frying", "simmering", "balancing flavors", "wok cooking"],
        flavors: ["spicy", "creamy", "aromatic", "sweet", "salty", "herbaceous"]
      },
      {
        title: "Classic Beef Bourguignon", 
        source: "Mastering French Cooking",
        category: "main",
        servings: 8,
        cookTime: "3 hours",
        ingredients: [
          { item: "beef chuck roast", amount: "3 lbs", unit: "lbs" },
          { item: "red wine", amount: "3 cups", unit: "cups" },
          { item: "carrots", amount: "4 large", unit: "pieces" },
          { item: "onions", amount: "2 large", unit: "pieces" },
          { item: "mushrooms", amount: "1 lb", unit: "lb" },
          { item: "tomato paste", amount: "2 tbsp", unit: "tbsp" },
          { item: "beef stock", amount: "2 cups", unit: "cups" },
          { item: "fresh thyme", amount: "3 sprigs", unit: "sprigs" },
          { item: "bay leaves", amount: "2", unit: "leaves" },
          { item: "pearl onions", amount: "16", unit: "pieces" }
        ],
        instructions: [
          "Cut beef into 2-inch cubes and pat dry",
          "Brown beef in batches in heavy Dutch oven",
          "Remove beef and sauté onions and carrots until softened",
          "Add tomato paste and cook for 1 minute",
          "Deglaze with red wine, scraping up browned bits",
          "Return beef to pot with herbs and stock",
          "Cover and braise in 325°F oven for 2 hours",
          "Add mushrooms and pearl onions, cook 30 minutes more",
          "Adjust seasoning and serve with crusty bread"
        ],
        tags: ["french", "braised", "wine", "beef", "slow-cooked"],
        techniques: ["braising", "browning", "deglazing", "slow-cooking", "layering flavors"],
        flavors: ["rich", "wine-forward", "savory", "deep", "complex"]
      },
      {
        title: "Chocolate Chip Cookies",
        source: "American Baking Classics", 
        category: "dessert",
        servings: 24,
        cookTime: "25 minutes",
        ingredients: [
          { item: "all-purpose flour", amount: "2.25 cups", unit: "cups" },
          { item: "butter", amount: "1 cup", unit: "cup" },
          { item: "brown sugar", amount: "3/4 cup", unit: "cup" },
          { item: "white sugar", amount: "3/4 cup", unit: "cup" },
          { item: "eggs", amount: "2 large", unit: "pieces" },
          { item: "vanilla extract", amount: "2 tsp", unit: "tsp" },
          { item: "baking soda", amount: "1 tsp", unit: "tsp" },
          { item: "salt", amount: "1 tsp", unit: "tsp" },
          { item: "chocolate chips", amount: "2 cups", unit: "cups" }
        ],
        instructions: [
          "Preheat oven to 375°F (190°C)",
          "Cream butter with both sugars until light and fluffy",
          "Beat in eggs one at a time, then vanilla",
          "In separate bowl, whisk flour, baking soda, and salt",
          "Gradually mix dry ingredients into wet ingredients",
          "Fold in chocolate chips until evenly distributed",
          "Drop rounded tablespoons of dough onto ungreased baking sheets",
          "Bake for 9-11 minutes until golden brown around edges",
          "Cool on baking sheet for 5 minutes before transferring"
        ],
        tags: ["american", "dessert", "baked", "sweet", "classic"],
        techniques: ["creaming", "folding", "baking", "temperature control"],
        flavors: ["sweet", "buttery", "chocolate", "vanilla", "crispy"]
      }
    ];
  }

  /**
   * Process sample data and explain each step
   */
  async trainWithExplanation() {
    console.log('\n🎓 VECTOR DATABASE TRAINING EXPLAINED');
    console.log('='.repeat(70));
    
    // Step 1: Initialize
    console.log('\n📝 STEP 1: Initialize Vector Database');
    console.log('Setting up ChromaDB connection and creating collection...');
    
    await this.vectorStore.initialize();
    console.log('✅ Vector database ready!');
    
    // Step 2: Get sample data
    console.log('\n📚 STEP 2: Load Recipe Data');
    const recipes = this.getSampleCookbookData();
    console.log(`Loading ${recipes.length} sample recipes from various cookbooks:`);
    
    recipes.forEach((recipe, index) => {
      console.log(`   ${index + 1}. "${recipe.title}" from ${recipe.source}`);
    });
    
    // Step 3: Process each recipe
    console.log('\n⚙️ STEP 3: Process Each Recipe');
    console.log('Converting recipes into searchable chunks...\n');
    
    let totalChunks = 0;
    
    for (let i = 0; i < recipes.length; i++) {
      const recipe = recipes[i];
      console.log(`📖 Processing Recipe ${i + 1}: "${recipe.title}"`);
      
      // Create the full text representation
      const fullText = this.createRecipeText(recipe);
      console.log(`   📄 Created full text (${fullText.length} characters)`);
      
      // Create chunks
      const chunks = this.createChunks(recipe, fullText);
      console.log(`   ✂️  Split into ${chunks.length} searchable chunks`);
      
      // Show what a chunk looks like
      if (i === 0) {
        console.log('   🔍 Example chunk:');
        console.log('   ' + '-'.repeat(50));
        console.log('   ' + chunks[0].text.substring(0, 200) + '...');
        console.log('   ' + '-'.repeat(50));
      }
      
      totalChunks += chunks.length;
      
      // Convert to vectors and store
      console.log('   🧠 Converting to mathematical vectors...');
      await this.vectorStore.addRecipeChunks(chunks);
      console.log('   💾 Stored in vector database\n');
      
      // Small delay for readability
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    // Step 4: Explain what just happened
    console.log('🎯 STEP 4: What Just Happened?');
    console.log('='.repeat(50));
    console.log(`✅ Processed ${recipes.length} recipes into ${totalChunks} searchable chunks`);
    console.log('✅ Each chunk is now a mathematical vector (384 numbers)');
    console.log('✅ Similar recipes will have similar vector values');
    console.log('✅ ChromaDB can now find recipes by meaning, not just keywords\n');
    
    // Step 5: Test the system
    console.log('🧪 STEP 5: Test the Vector Search');
    console.log('Let\'s see how it finds similar recipes...\n');
    
    const testQueries = [
      'chicken recipe with wine',
      'italian pizza with cheese', 
      'sweet dessert with chocolate',
      'french braised meat dish',
      'spicy thai curry'
    ];
    
    for (const query of testQueries) {
      console.log(`🔍 Searching for: "${query}"`);
      
      const results = await this.vectorStore.searchSimilar(query, 2);
      
      if (results.length > 0) {
        results.forEach((result, index) => {
          const similarity = (result.similarity * 100).toFixed(1);
          console.log(`   ${index + 1}. "${result.metadata.title}" (${similarity}% match)`);
          console.log(`      Source: ${result.metadata.source}`);
          console.log(`      Why: Contains "${result.text.substring(0, 80)}..."\n`);
        });
      }
    }
    
    // Final explanation
    console.log('🎉 TRAINING COMPLETE!');
    console.log('='.repeat(50));
    console.log('🧠 Your AI can now:');
    console.log('   • Find recipes by ingredients (semantic search)');
    console.log('   • Understand cooking techniques and flavors');
    console.log('   • Suggest recipes based on cuisine preferences');
    console.log('   • Generate new recipes inspired by your collection');
    console.log('\n💡 When you generate recipes in the React app, it will:');
    console.log('   1. Search this vector database for similar recipes');
    console.log('   2. Extract cooking techniques and flavor profiles');
    console.log('   3. Use this context to create better, cookbook-inspired recipes');
    
    return true;
  }

  /**
   * Create full text representation of a recipe
   */
  createRecipeText(recipe) {
    const ingredientsList = recipe.ingredients
      .map(ing => `${ing.amount} ${ing.item}`)
      .join('\n');
    
    const instructionsList = recipe.instructions
      .map((step, index) => `${index + 1}. ${step}`)
      .join('\n');
    
    return `${recipe.title}

Source: ${recipe.source}
Category: ${recipe.category}
Servings: ${recipe.servings}
Cooking Time: ${recipe.cookTime}

Ingredients:
${ingredientsList}

Instructions:
${instructionsList}

Cooking Techniques: ${recipe.techniques.join(', ')}
Flavor Profile: ${recipe.flavors.join(', ')}
Tags: ${recipe.tags.join(', ')}`;
  }

  /**
   * Create searchable chunks from recipe
   */
  createChunks(recipe, fullText, chunkSize = 1000, overlap = 200) {
    const chunks = [];
    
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
          ingredients: recipe.ingredients.map(ing => ing.item),
          tags: recipe.tags,
          techniques: recipe.techniques,
          flavors: recipe.flavors,
          servings: recipe.servings,
          cookTime: recipe.cookTime,
          category: recipe.category
        }
      });
    }
    
    return chunks;
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const trainer = new ManualTraining();
  await trainer.trainWithExplanation();
}

export default ManualTraining;