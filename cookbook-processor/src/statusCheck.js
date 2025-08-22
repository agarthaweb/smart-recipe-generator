import VectorStore from './vectorStore.js';

/**
 * Quick status check for cookbook integration
 */
class StatusCheck {
  constructor() {
    this.vectorStore = new VectorStore();
  }

  async checkEverything() {
    console.log('\n🔍 COOKBOOK INTEGRATION STATUS CHECK');
    console.log('='.repeat(60));
    
    let allGood = true;

    // 1. Check ChromaDB
    console.log('1. ChromaDB Connection...');
    try {
      await this.vectorStore.initialize();
      const stats = await this.vectorStore.getStats();
      console.log(`   ✅ Connected to ChromaDB`);
      console.log(`   📊 Database has ${stats.totalChunks} recipe chunks`);
      
      if (stats.totalChunks === 0) {
        console.log('   ⚠️  Database is empty - no recipes processed yet');
        allGood = false;
      } else if (stats.totalChunks < 10) {
        console.log('   ⚠️  Only sample data found - try processing real cookbooks');
      }
    } catch (error) {
      console.log(`   ❌ ChromaDB connection failed: ${error.message}`);
      allGood = false;
    }

    // 2. Check if cookbook API server is running
    console.log('\n2. Cookbook API Server...');
    try {
      const response = await fetch('http://localhost:3001/health');
      if (response.ok) {
        const data = await response.json();
        console.log('   ✅ Cookbook API server is running');
        console.log(`   📊 Status: ${data.status}, Vector store: ${data.vectorStore}`);
      } else {
        throw new Error(`Server responded with status: ${response.status}`);
      }
    } catch (error) {
      console.log('   ❌ Cookbook API server not running');
      console.log('   💡 Start with: npm run server');
      allGood = false;
    }

    // 3. Test recipe search
    console.log('\n3. Recipe Search Functionality...');
    try {
      const results = await this.vectorStore.searchSimilar('chicken recipe', 3);
      console.log(`   ✅ Search working - found ${results.length} results`);
      
      if (results.length > 0) {
        console.log('   📋 Sample results:');
        results.slice(0, 2).forEach((result, index) => {
          console.log(`      ${index + 1}. ${result.metadata.title || 'Untitled'} (${(result.similarity * 100).toFixed(1)}%)`);
        });
      }
    } catch (error) {
      console.log(`   ❌ Search failed: ${error.message}`);
      allGood = false;
    }

    // 4. React App Integration Check
    console.log('\n4. React App Integration...');
    try {
      const response = await fetch('http://localhost:5174');
      if (response.ok) {
        console.log('   ✅ React app is running on http://localhost:5174');
      } else {
        console.log('   ✅ React app is running (different port)');
      }
    } catch (error) {
      console.log('   ⚠️  React app not detected - start with: npm run dev');
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    if (allGood) {
      console.log('🎉 EVERYTHING IS WORKING!');
      console.log('\n✅ Your recipe generator should be using cookbook data');
      console.log('💡 Look for "✅ Using cookbook context" in browser console');
    } else {
      console.log('⚠️  ISSUES FOUND - See above for details');
    }
    console.log('='.repeat(60));

    return allGood;
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const checker = new StatusCheck();
  await checker.checkEverything();
}

export default StatusCheck;