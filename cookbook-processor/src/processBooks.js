import fs from 'fs-extra';
import path from 'path';
import FinalProcessor from './finalProcessor.js';
import SafePDFProcessor from './safePdfProcessor.js';
import VectorStore from './vectorStore.js';
import dotenv from 'dotenv';

dotenv.config();

class CookbookProcessor {
  constructor() {
    this.pdfProcessor = new FinalProcessor();
    this.safePdfProcessor = new SafePDFProcessor();
    this.vectorStore = new VectorStore();
    this.cookbookPath = process.env.COOKBOOK_PATH || './cookbooks';
    this.chunkSize = parseInt(process.env.CHUNK_SIZE) || 1000;
    this.chunkOverlap = parseInt(process.env.CHUNK_OVERLAP) || 200;
    this.processedCount = 0;
    this.totalRecipes = 0;
    this.totalChunks = 0;
  }

  /**
   * Main processing function
   */
  async processAllCookbooks() {
    console.log('\n🍳 Starting cookbook processing...\n');
    
    try {
      // Initialize vector store
      await this.vectorStore.initialize();
      
      // Get all PDF files
      const pdfFiles = await this.findPDFFiles();
      console.log(`Found ${pdfFiles.length} PDF files to process\n`);
      
      if (pdfFiles.length === 0) {
        console.log('No PDF files found. Please add cookbook PDFs to the cookbooks/ directory.');
        return;
      }

      // Process each PDF
      for (const pdfFile of pdfFiles) {
        await this.processSingleCookbook(pdfFile);
      }

      // Print summary
      await this.printSummary();
      
    } catch (error) {
      console.error('Error processing cookbooks:', error);
      process.exit(1);
    }
  }

  /**
   * Find all PDF files in the cookbook directory
   */
  async findPDFFiles() {
    try {
      const files = await fs.readdir(this.cookbookPath);
      const pdfFiles = files
        .filter(file => path.extname(file).toLowerCase() === '.pdf')
        .map(file => path.join(this.cookbookPath, file));
      
      return pdfFiles;
    } catch (error) {
      console.error(`Error reading cookbook directory ${this.cookbookPath}:`, error);
      return [];
    }
  }

  /**
   * Process a single cookbook PDF
   */
  async processSingleCookbook(filePath) {
    const fileName = path.basename(filePath);
    console.log(`📖 Processing: ${fileName}`);
    
    try {
      // Extract text from PDF using safe processor
      console.log('  └─ Extracting text from PDF...');
      const pdfData = await this.safePdfProcessor.extractTextFromPDF(filePath);
      
      // Clean text
      console.log('  └─ Cleaning and processing text...');
      const cleanedText = this.pdfProcessor.cleanText(pdfData.text);
      
      // Extract recipes
      console.log('  └─ Extracting recipes...');
      const recipes = this.pdfProcessor.extractRecipeSections(cleanedText, fileName);
      
      console.log(`  └─ Found ${recipes.length} potential recipes`);
      
      if (recipes.length === 0) {
        console.log(`  └─ ⚠️  No recipes found in ${fileName}\n`);
        return;
      }

      // Create chunks and add to vector store
      console.log('  └─ Creating vector embeddings...');
      let allChunks = [];
      
      for (const recipe of recipes) {
        const chunks = this.pdfProcessor.createChunks(recipe, this.chunkSize, this.chunkOverlap);
        allChunks.push(...chunks);
      }

      // Add to vector store
      if (allChunks.length > 0) {
        await this.vectorStore.addRecipeChunks(allChunks);
        this.totalChunks += allChunks.length;
      }

      this.processedCount++;
      this.totalRecipes += recipes.length;
      
      console.log(`  └─ ✅ Added ${allChunks.length} chunks to vector store\n`);
      
    } catch (error) {
      console.error(`  └─ ❌ Error processing ${fileName}:`, error.message);
      console.log('');
    }
  }

  /**
   * Print processing summary
   */
  async printSummary() {
    console.log('\n' + '='.repeat(50));
    console.log('📊 PROCESSING SUMMARY');
    console.log('='.repeat(50));
    console.log(`📚 Cookbooks processed: ${this.processedCount}`);
    console.log(`🍳 Recipes extracted: ${this.totalRecipes}`);
    console.log(`📝 Vector chunks created: ${this.totalChunks}`);
    
    const stats = await this.vectorStore.getStats();
    console.log(`🔍 Vector store: ${stats.totalChunks} total chunks`);
    console.log(`🤖 Embedding model: ${stats.embeddingModel}`);
    console.log('='.repeat(50));
    
    if (this.totalRecipes > 0) {
      console.log('\n✅ Processing complete! Your cookbook knowledge is now available.');
      console.log('\n💡 Next steps:');
      console.log('   1. Start the API server: npm run server');
      console.log('   2. Update your React app to use cookbook context');
      console.log('   3. Test recipe generation with cookbook knowledge');
    }
  }

  /**
   * Test the vector store with sample queries
   */
  async testVectorStore() {
    console.log('\n🧪 Testing vector store with sample queries...\n');
    
    const testQueries = [
      'chicken pasta recipe',
      'chocolate dessert',
      'vegetarian dinner',
      'quick breakfast ideas',
      'Italian cuisine'
    ];

    for (const query of testQueries) {
      console.log(`Query: "${query}"`);
      try {
        const results = await this.vectorStore.searchSimilar(query, 3);
        
        if (results.length > 0) {
          results.forEach((result, index) => {
            console.log(`  ${index + 1}. ${result.metadata.title || 'Untitled'} (similarity: ${(result.similarity * 100).toFixed(1)}%)`);
            console.log(`     Source: ${result.metadata.source}`);
          });
        } else {
          console.log('  No results found');
        }
        console.log('');
      } catch (error) {
        console.error(`  Error: ${error.message}\n`);
      }
    }
  }
}

// Run the processor if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const processor = new CookbookProcessor();
  
  // Parse command line arguments
  const args = process.argv.slice(2);
  
  if (args.includes('--test')) {
    // Just test the vector store
    await processor.vectorStore.initialize();
    await processor.testVectorStore();
  } else if (args.includes('--clear')) {
    // Clear the vector store
    await processor.vectorStore.initialize();
    await processor.vectorStore.clearCollection();
    console.log('✅ Vector store cleared');
  } else {
    // Full processing
    await processor.processAllCookbooks();
    
    // Optional testing
    if (args.includes('--with-test')) {
      await processor.testVectorStore();
    }
  }
}

export default CookbookProcessor;