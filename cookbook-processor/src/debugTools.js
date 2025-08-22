import VectorStore from './vectorStore.js';
import PDFProcessor from './pdfProcessor.js';
import SafePDFProcessor from './safePdfProcessor.js';
import fs from 'fs-extra';
import path from 'path';

/**
 * Debugging and inspection tools for the cookbook processing pipeline
 */
class DebugTools {
  constructor() {
    this.vectorStore = new VectorStore();
    this.pdfProcessor = new PDFProcessor();
    this.safePdfProcessor = new SafePDFProcessor();
  }

  /**
   * Test PDF extraction on a single file
   */
  async testSinglePDF(filePath) {
    console.log(`\n🔍 Testing PDF extraction: ${path.basename(filePath)}`);
    console.log('='.repeat(60));
    
    try {
      // 1. Extract raw text
      console.log('1. Extracting raw text...');
      const pdfData = await this.safePdfProcessor.extractTextFromPDF(filePath);
      console.log(`   ✅ Extracted ${pdfData.text.length} characters from ${pdfData.pages} pages`);
      
      // Show first 500 chars
      console.log('   📄 Sample text (first 500 chars):');
      console.log('   ' + '-'.repeat(50));
      console.log('   ' + pdfData.text.substring(0, 500).replace(/\n/g, '\\n'));
      console.log('   ' + '-'.repeat(50));
      
      // 2. Clean text
      console.log('\n2. Cleaning text...');
      const cleanedText = this.pdfProcessor.cleanText(pdfData.text);
      console.log(`   ✅ Cleaned text: ${cleanedText.length} characters`);
      
      // 3. Extract recipes
      console.log('\n3. Extracting recipes...');
      const recipes = this.pdfProcessor.extractRecipeSections(cleanedText, path.basename(filePath, '.pdf'));
      console.log(`   ✅ Found ${recipes.length} potential recipes`);
      
      // Show recipe details
      recipes.forEach((recipe, index) => {
        console.log(`\n   📝 Recipe ${index + 1}: "${recipe.title}"`);
        console.log(`      Ingredients: ${recipe.ingredients.length}`);
        console.log(`      Instructions: ${recipe.instructions.length}`);
        console.log(`      Tags: ${recipe.tags.join(', ')}`);
        console.log(`      Category: ${recipe.category || 'Unknown'}`);
        console.log(`      Servings: ${recipe.servings || 'Unknown'}`);
        console.log(`      Cook Time: ${recipe.cookTime || 'Unknown'}`);
        
        // Show first few ingredients
        if (recipe.ingredients.length > 0) {
          console.log('      Sample ingredients:');
          recipe.ingredients.slice(0, 3).forEach(ing => {
            console.log(`        • ${ing.raw}`);
          });
        }
        
        // Show first instruction
        if (recipe.instructions.length > 0) {
          console.log(`      First instruction: ${recipe.instructions[0].substring(0, 100)}...`);
        }
      });
      
      // 4. Create chunks
      console.log('\n4. Creating vector chunks...');
      let totalChunks = 0;
      recipes.forEach(recipe => {
        const chunks = this.pdfProcessor.createChunks(recipe, 1000, 200);
        totalChunks += chunks.length;
        console.log(`   Recipe "${recipe.title}": ${chunks.length} chunks`);
      });
      console.log(`   ✅ Total chunks created: ${totalChunks}`);
      
      return { pdfData, cleanedText, recipes, totalChunks };
      
    } catch (error) {
      console.error(`   ❌ Error processing ${filePath}:`, error.message);
      throw error;
    }
  }

  /**
   * Inspect the vector database
   */
  async inspectDatabase() {
    console.log('\n🔍 Inspecting Vector Database');
    console.log('='.repeat(60));
    
    try {
      await this.vectorStore.initialize();
      
      // Get stats
      const stats = await this.vectorStore.getStats();
      console.log('📊 Database Statistics:');
      console.log(`   Collection: ${stats.collectionName}`);
      console.log(`   Total chunks: ${stats.totalChunks}`);
      console.log(`   Embedding model: ${stats.embeddingModel}`);
      
      if (stats.totalChunks === 0) {
        console.log('\n⚠️  Database is empty. Run processing first with: npm run process');
        return stats;
      }
      
      // Test search functionality
      console.log('\n🔍 Testing search functionality...');
      const testQueries = [
        'chicken recipe',
        'pasta dish', 
        'chocolate dessert',
        'vegetarian meal',
        'quick breakfast'
      ];
      
      for (const query of testQueries) {
        try {
          const results = await this.vectorStore.searchSimilar(query, 3);
          console.log(`\n   Query: "${query}"`);
          
          if (results.length > 0) {
            results.forEach((result, index) => {
              console.log(`     ${index + 1}. ${result.metadata.title || 'Untitled'}`);
              console.log(`        Similarity: ${(result.similarity * 100).toFixed(1)}%`);
              console.log(`        Source: ${result.metadata.source}`);
              console.log(`        Text preview: ${result.text.substring(0, 100)}...`);
            });
          } else {
            console.log('     No results found');
          }
        } catch (error) {
          console.log(`     Error: ${error.message}`);
        }
      }
      
      return stats;
      
    } catch (error) {
      console.error('❌ Error inspecting database:', error.message);
      throw error;
    }
  }

  /**
   * Test the complete pipeline with a single file
   */
  async testCompletePipeline(filePath) {
    console.log(`\n🔄 Testing Complete Pipeline: ${path.basename(filePath)}`);
    console.log('='.repeat(60));
    
    try {
      // 1. Initialize vector store
      console.log('1. Initializing vector store...');
      await this.vectorStore.initialize();
      
      // 2. Process PDF
      const results = await this.testSinglePDF(filePath);
      
      // 3. Add to vector store
      console.log('\n5. Adding to vector store...');
      let totalAdded = 0;
      for (const recipe of results.recipes) {
        const chunks = this.pdfProcessor.createChunks(recipe, 1000, 200);
        if (chunks.length > 0) {
          await this.vectorStore.addRecipeChunks(chunks);
          totalAdded += chunks.length;
        }
      }
      console.log(`   ✅ Added ${totalAdded} chunks to vector store`);
      
      // 4. Test search with recipe content
      console.log('\n6. Testing search with actual recipe content...');
      if (results.recipes.length > 0) {
        const firstRecipe = results.recipes[0];
        if (firstRecipe.ingredients.length > 0) {
          const ingredient = firstRecipe.ingredients[0].ingredient || firstRecipe.ingredients[0].raw;
          console.log(`   Searching for recipes with: "${ingredient}"`);
          
          const searchResults = await this.vectorStore.searchSimilar(ingredient, 3);
          searchResults.forEach((result, index) => {
            console.log(`     ${index + 1}. ${result.metadata.title} (${(result.similarity * 100).toFixed(1)}%)`);
          });
        }
      }
      
      console.log('\n✅ Pipeline test complete!');
      return true;
      
    } catch (error) {
      console.error('❌ Pipeline test failed:', error.message);
      throw error;
    }
  }

  /**
   * List all available cookbook files
   */
  async listCookbooks() {
    const cookbookPath = process.env.COOKBOOK_PATH || './cookbooks';
    console.log(`\n📚 Available Cookbooks in ${cookbookPath}`);
    console.log('='.repeat(60));
    
    try {
      const files = await fs.readdir(cookbookPath);
      const pdfFiles = files.filter(file => path.extname(file).toLowerCase() === '.pdf');
      
      if (pdfFiles.length === 0) {
        console.log('No PDF files found in cookbooks directory.');
        return [];
      }
      
      pdfFiles.forEach((file, index) => {
        const fullPath = path.join(cookbookPath, file);
        const stats = fs.statSync(fullPath);
        const sizeMB = (stats.size / (1024 * 1024)).toFixed(1);
        console.log(`${index + 1}. ${file}`);
        console.log(`   Size: ${sizeMB} MB`);
        console.log(`   Modified: ${stats.mtime.toLocaleDateString()}`);
        console.log('');
      });
      
      return pdfFiles;
      
    } catch (error) {
      console.error('Error listing cookbooks:', error);
      return [];
    }
  }

  /**
   * Check ChromaDB connection
   */
  async checkConnection() {
    console.log('\n🔗 Checking ChromaDB Connection');
    console.log('='.repeat(60));
    
    try {
      await this.vectorStore.initialize();
      console.log('✅ ChromaDB connection successful');
      return true;
    } catch (error) {
      console.error('❌ ChromaDB connection failed:', error.message);
      console.log('\n💡 Troubleshooting:');
      console.log('   1. Make sure ChromaDB server is running:');
      console.log('      chroma run --host localhost --port 8000');
      console.log('   2. Check if port 8000 is available');
      console.log('   3. Verify virtual environment is activated');
      return false;
    }
  }

  /**
   * Performance benchmark
   */
  async benchmark(filePath) {
    console.log(`\n⚡ Performance Benchmark: ${path.basename(filePath)}`);
    console.log('='.repeat(60));
    
    const startTime = Date.now();
    
    try {
      const startExtract = Date.now();
      const pdfData = await this.safePdfProcessor.extractTextFromPDF(filePath);
      const extractTime = Date.now() - startExtract;
      
      const startClean = Date.now();
      const cleanedText = this.pdfProcessor.cleanText(pdfData.text);
      const cleanTime = Date.now() - startClean;
      
      const startRecipes = Date.now();
      const recipes = this.pdfProcessor.extractRecipeSections(cleanedText, path.basename(filePath, '.pdf'));
      const recipeTime = Date.now() - startRecipes;
      
      const startChunks = Date.now();
      let totalChunks = 0;
      recipes.forEach(recipe => {
        const chunks = this.pdfProcessor.createChunks(recipe, 1000, 200);
        totalChunks += chunks.length;
      });
      const chunkTime = Date.now() - startChunks;
      
      const totalTime = Date.now() - startTime;
      
      console.log('⏱️  Performance Results:');
      console.log(`   PDF extraction: ${extractTime}ms`);
      console.log(`   Text cleaning: ${cleanTime}ms`);
      console.log(`   Recipe extraction: ${recipeTime}ms`);
      console.log(`   Chunk creation: ${chunkTime}ms`);
      console.log(`   Total processing: ${totalTime}ms`);
      console.log('');
      console.log('📊 Processing Stats:');
      console.log(`   Characters extracted: ${pdfData.text.length.toLocaleString()}`);
      console.log(`   Pages processed: ${pdfData.pages}`);
      console.log(`   Recipes found: ${recipes.length}`);
      console.log(`   Chunks created: ${totalChunks}`);
      console.log(`   Avg time per recipe: ${recipes.length > 0 ? Math.round(totalTime / recipes.length) : 0}ms`);
      
    } catch (error) {
      console.error('❌ Benchmark failed:', error.message);
      throw error;
    }
  }
}

// CLI interface
if (import.meta.url === `file://${process.argv[1]}`) {
  const debug = new DebugTools();
  const args = process.argv.slice(2);
  const command = args[0];
  
  try {
    switch (command) {
      case 'list':
        await debug.listCookbooks();
        break;
        
      case 'connection':
        await debug.checkConnection();
        break;
        
      case 'inspect':
        await debug.inspectDatabase();
        break;
        
      case 'test-pdf':
        if (!args[1]) {
          console.log('Usage: node debugTools.js test-pdf <filename>');
          process.exit(1);
        }
        const filePath = path.join(process.env.COOKBOOK_PATH || './cookbooks', args[1]);
        await debug.testSinglePDF(filePath);
        break;
        
      case 'pipeline':
        if (!args[1]) {
          console.log('Usage: node debugTools.js pipeline <filename>');
          process.exit(1);
        }
        const pipelineFile = path.join(process.env.COOKBOOK_PATH || './cookbooks', args[1]);
        await debug.testCompletePipeline(pipelineFile);
        break;
        
      case 'benchmark':
        if (!args[1]) {
          console.log('Usage: node debugTools.js benchmark <filename>');
          process.exit(1);
        }
        const benchmarkFile = path.join(process.env.COOKBOOK_PATH || './cookbooks', args[1]);
        await debug.benchmark(benchmarkFile);
        break;
        
      default:
        console.log('🔧 Cookbook Processor Debug Tools');
        console.log('Available commands:');
        console.log('  list              - List all PDF files in cookbook directory');
        console.log('  connection        - Test ChromaDB connection');
        console.log('  inspect          - Inspect vector database contents');
        console.log('  test-pdf <file>   - Test PDF processing on single file');
        console.log('  pipeline <file>   - Test complete pipeline on single file');
        console.log('  benchmark <file>  - Run performance benchmark');
        console.log('');
        console.log('Examples:');
        console.log('  node src/debugTools.js list');
        console.log('  node src/debugTools.js test-pdf "cookbook.pdf"');
        console.log('  node src/debugTools.js inspect');
    }
  } catch (error) {
    console.error('Debug command failed:', error);
    process.exit(1);
  }
}

export default DebugTools;