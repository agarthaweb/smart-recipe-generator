import SafePDFProcessor from './safePdfProcessor.js';
import ImprovedPDFProcessor from './improvedPdfProcessor.js';

async function testProcessor() {
    const safePdfProcessor = new SafePDFProcessor();
    const improvedProcessor = new ImprovedPDFProcessor();
    
    try {
        console.log('Testing improved processor on single cookbook...\n');
        
        // Extract text
        const pdfData = await safePdfProcessor.extractTextFromPDF('./cookbooks/Cooking - 200 Recipes for Italian Dishes.pdf');
        
        // Clean text
        const cleanedText = improvedProcessor.cleanText(pdfData.text);
        
        // Extract recipes
        const recipes = improvedProcessor.extractRecipeSections(cleanedText, pdfData.fileName);
        
        console.log(`\nFound ${recipes.length} recipes/content chunks\n`);
        
        // Show first few recipes
        recipes.slice(0, 3).forEach((recipe, index) => {
            console.log(`Recipe ${index + 1}:`);
            console.log(`  Title: ${recipe.title}`);
            console.log(`  Type: ${recipe.type || 'recipe'}`);
            console.log(`  Ingredients: ${recipe.ingredients.length}`);
            console.log(`  Instructions: ${recipe.instructions.length}`);
            console.log(`  Content length: ${recipe.fullText.length}`);
            console.log(`  First 200 chars: ${recipe.fullText.substring(0, 200)}...`);
            console.log('');
        });
        
        // Test chunking
        if (recipes.length > 0) {
            console.log('Testing chunk creation...');
            const chunks = improvedProcessor.createChunks(recipes[0], 1000, 200);
            console.log(`Created ${chunks.length} chunks for first recipe`);
            console.log(`First chunk: ${chunks[0].text.substring(0, 200)}...`);
        }
        
    } catch (error) {
        console.error('Error:', error);
    }
}

testProcessor();