import fs from 'fs-extra';
import path from 'path';
import SafePDFProcessor from './safePdfProcessor.js';
import VectorStore from './vectorStore.js';
import dotenv from 'dotenv';

dotenv.config();

async function testSetup() {
  console.log('🧪 Testing Cookbook Processor Setup');
  console.log('===================================\n');

  let allTestsPassed = true;

  // Test 1: Vector Store Connection
  console.log('1. Testing Vector Store Connection...');
  try {
    const vectorStore = new VectorStore();
    await vectorStore.initialize();
    const stats = await vectorStore.getStats();
    console.log('   ✅ Vector store connected successfully');
    console.log(`   📊 Collection: ${stats.collectionName}`);
    console.log(`   🔢 Total chunks: ${stats.totalChunks}`);
  } catch (error) {
    console.log('   ❌ Vector store connection failed:', error.message);
    allTestsPassed = false;
  }

  // Test 2: PDF Processor
  console.log('\n2. Testing PDF Processor...');
  try {
    const pdfProcessor = new SafePDFProcessor();
    const testResult = await pdfProcessor.testPDFProcessing();
    if (testResult) {
      console.log('   ✅ PDF processor initialized successfully');
    } else {
      console.log('   ❌ PDF processor test failed');
      allTestsPassed = false;
    }
  } catch (error) {
    console.log('   ❌ PDF processor error:', error.message);
    allTestsPassed = false;
  }

  // Test 3: Cookbook Directory
  console.log('\n3. Checking Cookbook Directory...');
  const cookbookPath = './cookbooks';
  try {
    const exists = await fs.pathExists(cookbookPath);
    if (!exists) {
      await fs.ensureDir(cookbookPath);
      console.log('   ✅ Created cookbooks directory');
    } else {
      console.log('   ✅ Cookbooks directory exists');
    }

    const files = await fs.readdir(cookbookPath);
    const pdfFiles = files.filter(file => path.extname(file).toLowerCase() === '.pdf');
    
    if (pdfFiles.length === 0) {
      console.log('   ⚠️  No PDF files found in cookbooks directory');
      console.log('   📝 Add your cookbook PDFs to: ' + path.resolve(cookbookPath));
    } else {
      console.log(`   ✅ Found ${pdfFiles.length} PDF file(s):`);
      pdfFiles.forEach(file => {
        console.log(`       📕 ${file}`);
      });
    }
  } catch (error) {
    console.log('   ❌ Error checking cookbook directory:', error.message);
    allTestsPassed = false;
  }

  // Test 4: Environment Configuration
  console.log('\n4. Checking Environment Configuration...');
  const requiredEnvVars = {
    'CHROMA_HOST': process.env.CHROMA_HOST || 'localhost',
    'CHROMA_PORT': process.env.CHROMA_PORT || '8000',
    'PORT': process.env.PORT || '3001'
  };

  Object.entries(requiredEnvVars).forEach(([key, value]) => {
    console.log(`   ${key}: ${value}`);
  });

  if (process.env.OPENAI_API_KEY) {
    console.log('   ✅ OpenAI API key configured (better embeddings)');
  } else {
    console.log('   ⚠️  OpenAI API key not set (will use basic local embeddings)');
  }

  // Test 5: Dependencies
  console.log('\n5. Testing Node.js Dependencies...');
  const dependencies = [
    'chromadb',
    'pdf-parse',
    'express',
    'cors',
    'dotenv',
    'fs-extra',
    'natural'
  ];

  for (const dep of dependencies) {
    try {
      await import(dep);
      console.log(`   ✅ ${dep}`);
    } catch (error) {
      console.log(`   ❌ ${dep} - ${error.message}`);
      allTestsPassed = false;
    }
  }

  // Summary
  console.log('\n' + '='.repeat(40));
  if (allTestsPassed) {
    console.log('🎉 All tests passed! Your setup is ready.');
    console.log('\nNext steps:');
    console.log('1. Add PDF cookbooks to: ./cookbooks/');
    console.log('2. Run: npm run process');
    console.log('3. Start API server: npm run server');
  } else {
    console.log('❌ Some tests failed. Please check the errors above.');
    console.log('\nCommon fixes:');
    console.log('- Make sure Chroma is running: chroma run --host localhost --port 8000');
    console.log('- Check Node.js version compatibility');
    console.log('- Try: npm install to reinstall dependencies');
  }
  console.log('='.repeat(40));

  return allTestsPassed;
}

// Run tests if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  testSetup().catch(console.error);
}

export default testSetup;