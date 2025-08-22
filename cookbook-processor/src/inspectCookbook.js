import SafePDFProcessor from './safePdfProcessor.js';

const processor = new SafePDFProcessor();

async function inspectCookbook() {
    try {
        const result = await processor.extractTextFromPDF('./cookbooks/Cooking - 200 Recipes for Italian Dishes.pdf');
        
        console.log('Total text length:', result.text.length);
        console.log('First 500 characters:');
        console.log(result.text.substring(0, 500));
        console.log('\n--- SEARCHING FOR RECIPE PATTERNS ---');
        
        // Look for patterns that might indicate recipes
        const patterns = ['Ingredients:', 'INGREDIENTS', 'Method:', 'DIRECTIONS', 'Recipe', 'RECIPE', 'To make', 'TO MAKE'];
        
        for (let pattern of patterns) {
            const index = result.text.indexOf(pattern);
            if (index !== -1) {
                console.log(`Found "${pattern}" at position ${index}`);
                console.log('Context:');
                console.log(result.text.substring(Math.max(0, index-100), index+400));
                console.log('\n--- END CONTEXT ---\n');
                break;
            }
        }
        
        // Look for numbered items that might be recipes
        const numberPattern = /\n\s*\d+\.\s*[A-Z][^.\n]{10,60}/g;
        const matches = result.text.match(numberPattern);
        if (matches) {
            console.log('Found numbered recipe-like items:');
            console.log(matches.slice(0, 5));
        }
        
    } catch (error) {
        console.error('Error:', error);
    }
}

inspectCookbook();