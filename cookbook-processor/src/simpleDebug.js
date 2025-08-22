import VectorStore from './vectorStore.js';

/**
 * Simple debugging without PDF processing
 */
class SimpleDebug {
  constructor() {
    this.vectorStore = new VectorStore();
  }

  /**
   * Test just the vector database connection
   */
  async testVectorStoreOnly() {
    console.log('\n🔗 Testing Vector Database Connection Only');
    console.log('='.repeat(60));
    
    try {
      await this.vectorStore.initialize();
      console.log('✅ ChromaDB connection successful');
      
      // Get stats
      const stats = await this.vectorStore.getStats();
      console.log('\n📊 Database Statistics:');
      console.log(`   Collection: ${stats.collectionName}`);
      console.log(`   Total chunks: ${stats.totalChunks}`);
      console.log(`   Embedding model: ${stats.embeddingModel}`);
      
      // Test embedding generation
      console.log('\n🧪 Testing embedding generation...');
      const testTexts = ['chicken recipe', 'pasta dish'];
      const embeddings = await this.vectorStore.generateEmbeddings(testTexts);
      console.log(`✅ Generated embeddings: ${embeddings.length} vectors of length ${embeddings[0].length}`);
      
      return true;
    } catch (error) {
      console.error('❌ Vector database test failed:', error.message);
      console.log('\n💡 Troubleshooting:');
      console.log('   1. Make sure ChromaDB server is running:');
      console.log('      chroma run --host localhost --port 8000');
      console.log('   2. Check if port 8000 is available');
      console.log('   3. Verify virtual environment is activated');
      return false;
    }
  }

  /**
   * Test adding sample data without PDF processing
   */
  async testSampleData() {
    console.log('\n📝 Testing Sample Data Storage');
    console.log('='.repeat(60));
    
    try {
      await this.vectorStore.initialize();
      
      // Create sample recipe chunks
      const sampleChunks = [
        {
          id: 'test_recipe_1',
          text: 'Classic Margherita Pizza\n\nIngredients:\n- 2 cups flour\n- 1 cup mozzarella cheese\n- 1/2 cup tomato sauce\n\nInstructions:\n1. Make pizza dough\n2. Add sauce and cheese\n3. Bake at 450°F for 12 minutes',
          metadata: {
            title: 'Classic Margherita Pizza',
            source: 'test_cookbook',
            chunkIndex: 0,
            ingredients: ['flour', 'mozzarella cheese', 'tomato sauce'],
            tags: ['italian', 'pizza', 'vegetarian'],
            servings: 4,
            cookTime: '30 minutes',
            category: 'main'
          }
        },
        {
          id: 'test_recipe_2',
          text: 'Chocolate Chip Cookies\n\nIngredients:\n- 2 cups flour\n- 1 cup butter\n- 1/2 cup sugar\n- 1 cup chocolate chips\n\nInstructions:\n1. Cream butter and sugar\n2. Add flour and chocolate chips\n3. Bake at 375°F for 10 minutes',
          metadata: {
            title: 'Chocolate Chip Cookies',
            source: 'test_cookbook',
            chunkIndex: 0,
            ingredients: ['flour', 'butter', 'sugar', 'chocolate chips'],
            tags: ['dessert', 'baked', 'sweet'],
            servings: 24,
            cookTime: '25 minutes',
            category: 'dessert'
          }
        }
      ];
      
      // Add sample data
      console.log('Adding sample recipe chunks...');
      await this.vectorStore.addRecipeChunks(sampleChunks);
      console.log(`✅ Added ${sampleChunks.length} sample recipes to database`);
      
      // Test search
      console.log('\n🔍 Testing search with sample data...');
      const searchQueries = ['pizza recipe', 'chocolate dessert', 'italian food'];
      
      for (const query of searchQueries) {
        console.log(`\nSearching for: "${query}"`);
        const results = await this.vectorStore.searchSimilar(query, 2);
        
        if (results.length > 0) {
          results.forEach((result, index) => {
            console.log(`  ${index + 1}. ${result.metadata.title} (${(result.similarity * 100).toFixed(1)}%)`);
            console.log(`     Tags: ${result.metadata.tags.join(', ')}`);
          });
        } else {
          console.log('  No results found');
        }
      }
      
      console.log('\n✅ Sample data test complete!');
      return true;
      
    } catch (error) {
      console.error('❌ Sample data test failed:', error.message);
      return false;
    }
  }

  /**
   * Clear test data
   */
  async clearTestData() {
    console.log('\n🧹 Clearing Test Data');
    console.log('='.repeat(60));
    
    try {
      await this.vectorStore.initialize();
      await this.vectorStore.clearCollection();
      console.log('✅ Test data cleared');
      return true;
    } catch (error) {
      console.error('❌ Failed to clear test data:', error.message);
      return false;
    }
  }
}

// CLI interface
if (import.meta.url === `file://${process.argv[1]}`) {
  const debug = new SimpleDebug();
  const args = process.argv.slice(2);
  const command = args[0];
  
  try {
    switch (command) {
      case 'connection':
        await debug.testVectorStoreOnly();
        break;
        
      case 'sample':
        await debug.testSampleData();
        break;
        
      case 'clear':
        await debug.clearTestData();
        break;
        
      default:
        console.log('🔧 Simple Cookbook Debug Tools (PDF-free)');
        console.log('Available commands:');
        console.log('  connection  - Test ChromaDB connection only');
        console.log('  sample      - Test with sample recipe data');
        console.log('  clear       - Clear all test data');
        console.log('');
        console.log('Examples:');
        console.log('  node src/simpleDebug.js connection');
        console.log('  node src/simpleDebug.js sample');
    }
  } catch (error) {
    console.error('Debug command failed:', error);
    process.exit(1);
  }
}

export default SimpleDebug;