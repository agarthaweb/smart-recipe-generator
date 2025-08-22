import SafePDFProcessor from './safePdfProcessor.js';
import FinalProcessor from './finalProcessor.js';

async function testProcessor() {
    const safePdfProcessor = new SafePDFProcessor();
    const finalProcessor = new FinalProcessor();
    
    try {
        console.log('Testing final processor on Italian cookbook...\n');
        
        const pdfData = await safePdfProcessor.extractTextFromPDF('./cookbooks/Cooking - 200 Recipes for Italian Dishes.pdf');
        const cleanedText = finalProcessor.cleanText(pdfData.text);
        const recipes = finalProcessor.extractRecipeSections(cleanedText, pdfData.fileName);
        
        console.log(`\n✅ Successfully extracted ${recipes.length} recipes/sections!\n`);
        
        // Show first few recipes
        recipes.slice(0, 5).forEach((recipe, index) => {
            console.log(`${index + 1}. ${recipe.title}`);
            console.log(`   Type: ${recipe.type}`);
            console.log(`   Ingredients: ${recipe.ingredients.length}`);
            console.log(`   Instructions: ${recipe.instructions.length}`);
            console.log(`   Category: ${recipe.category || 'None'}`);
            console.log(`   Tags: ${recipe.tags.join(', ') || 'None'}`);
            
            if (recipe.ingredients.length > 0) {
                console.log(`   Sample ingredient: ${recipe.ingredients[0].raw}`);
            }
            
            if (recipe.instructions.length > 0) {
                console.log(`   First instruction: ${recipe.instructions[0].substring(0, 80)}...`);
            }
            console.log('');
        });
        
        if (recipes.length > 0) {
            console.log('Testing chunk creation for first recipe...');
            const chunks = finalProcessor.createChunks(recipes[0], 800, 150);
            console.log(`Created ${chunks.length} chunks`);
            console.log(`First chunk: ${chunks[0].text.substring(0, 200)}...`);
            console.log(`Chunk metadata:`, chunks[0].metadata);
        }
        
    } catch (error) {
        console.error('Error:', error);
    }
}

testProcessor();