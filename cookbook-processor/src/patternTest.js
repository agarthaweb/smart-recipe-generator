import SafePDFProcessor from './safePdfProcessor.js';

async function patternTest() {
    const safePdfProcessor = new SafePDFProcessor();
    
    try {
        const pdfData = await safePdfProcessor.extractTextFromPDF('./cookbooks/Cooking - 200 Recipes for Italian Dishes.pdf');
        const text = pdfData.text;
        
        console.log('Testing different patterns...\n');
        
        // Test exact patterns from the debug output
        const patterns = [
            /No\.\s*\d+\.\s+[^\n]+/g,
            /\nNo\.\s*\d+\.\s+[^\n]+\n/g,
            /No\.\s*(\d+)\.\s+([^\n]+)/g
        ];
        
        patterns.forEach((pattern, index) => {
            const matches = text.match(pattern);
            console.log(`Pattern ${index + 1}: Found ${matches ? matches.length : 0} matches`);
            if (matches) {
                console.log('First 5 matches:');
                matches.slice(0, 5).forEach((match, i) => {
                    console.log(`  ${i + 1}. "${match.trim()}"`);
                });
            }
            console.log('');
        });
        
        // Test the most specific pattern
        const targetPattern = /No\.\s*(\d+)\.\s+([^\n]+)\n([\s\S]*?)(?=No\.\s*\d+\.|$)/g;
        const targetMatches = [...text.matchAll(targetPattern)];
        
        console.log(`Target pattern: Found ${targetMatches.length} recipe sections\n`);
        
        targetMatches.slice(0, 3).forEach((match, index) => {
            console.log(`Recipe ${index + 1}:`);
            console.log(`  Number: ${match[1]}`);
            console.log(`  Title: "${match[2].trim()}"`);
            console.log(`  Content length: ${match[3].length}`);
            console.log(`  Content starts: "${match[3].substring(0, 200)}..."`);
            console.log('');
        });
        
    } catch (error) {
        console.error('Error:', error);
    }
}

patternTest();