import SafePDFProcessor from './safePdfProcessor.js';
import TargetedProcessor from './targetedProcessor.js';

async function testProcessor() {
    const safePdfProcessor = new SafePDFProcessor();
    const targetedProcessor = new TargetedProcessor();
    
    try {
        console.log('Testing targeted processor on Italian cookbook...\n');
        
        // Extract text
        const pdfData = await safePdfProcessor.extractTextFromPDF('./cookbooks/Cooking - 200 Recipes for Italian Dishes.pdf');
        
        // Clean text
        const cleanedText = targetedProcessor.cleanText(pdfData.text);
        
        // Extract recipes
        const recipes = targetedProcessor.extractRecipeSections(cleanedText, pdfData.fileName);
        
        console.log(`\n✅ Found ${recipes.length} recipes!\n`);
        
        // Show first few recipes
        recipes.slice(0, 5).forEach((recipe, index) => {
            console.log(`Recipe ${index + 1}:`);
            console.log(`  Title: ${recipe.title}`);
            console.log(`  Type: ${recipe.type}`);
            console.log(`  Ingredients: ${recipe.ingredients.length}`);
            console.log(`  Instructions: ${recipe.instructions.length}`);
            console.log(`  Category: ${recipe.category || 'None'}`);
            console.log(`  Content length: ${recipe.fullText.length}`);
            
            if (recipe.ingredients.length > 0) {
                console.log(`  Sample ingredients: ${recipe.ingredients.slice(0, 3).map(ing => ing.raw).join(', ')}`);
            }
            
            if (recipe.instructions.length > 0) {
                console.log(`  First instruction: ${recipe.instructions[0].substring(0, 100)}...`);
            }
            console.log('');
        });
        
        // Test chunking
        if (recipes.length > 0) {
            console.log('Testing chunk creation...');
            const chunks = targetedProcessor.createChunks(recipes[0], 1000, 200);
            console.log(`Created ${chunks.length} chunks for first recipe`);
            console.log(`Sample chunk text: ${chunks[0].text.substring(0, 200)}...`);
        }
        
    } catch (error) {
        console.error('Error:', error);
    }
}

testProcessor();