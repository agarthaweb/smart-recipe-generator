import SafePDFProcessor from './safePdfProcessor.js';

async function debugCookbook() {
    const safePdfProcessor = new SafePDFProcessor();
    
    try {
        console.log('Analyzing cookbook structure...\n');
        
        const pdfData = await safePdfProcessor.extractTextFromPDF('./cookbooks/Cooking - 200 Recipes for Italian Dishes.pdf');
        
        // Find all instances of "Ingredients:"
        const text = pdfData.text;
        const ingredientsPattern = /Ingredients?:\s*[\s\S]{0,800}(?=\n[A-Z]|$)/gi;
        const matches = text.match(ingredientsPattern);
        
        if (matches) {
            console.log(`Found ${matches.length} "Ingredients:" sections:\n`);
            
            matches.slice(0, 5).forEach((match, index) => {
                console.log(`--- Ingredients Section ${index + 1} ---`);
                
                // Try to find the title before this ingredients section
                const ingredientsIndex = text.indexOf(match);
                const beforeText = text.substring(Math.max(0, ingredientsIndex - 200), ingredientsIndex);
                const lines = beforeText.split('\n').filter(line => line.trim().length > 0);
                
                // Look for potential title in the last few lines before "Ingredients:"
                const potentialTitle = lines[lines.length - 1];
                console.log(`Potential title: "${potentialTitle}"`);
                console.log(`Ingredients section: ${match.substring(0, 300)}...`);
                console.log('');
            });
        }
        
        // Also look for numbered patterns
        const numberedPattern = /\n\s*(?:No\.\s*)?\d+\.?\s+([^\n]{10,80})\n/gi;
        const numberedMatches = [...text.matchAll(numberedPattern)];
        
        if (numberedMatches.length > 0) {
            console.log(`\nFound ${numberedMatches.length} numbered items:\n`);
            numberedMatches.slice(0, 10).forEach((match, index) => {
                console.log(`${index + 1}. "${match[1].trim()}"`);
            });
        }
        
    } catch (error) {
        console.error('Error:', error);
    }
}

debugCookbook();