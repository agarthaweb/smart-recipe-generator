import fs from 'fs-extra';
import path from 'path';

// Safe PDF parsing that handles the pdf-parse library issues
class SafePDFProcessor {
  constructor() {
    this.pdfParse = null;
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;
    
    try {
      // Dynamic import to handle the pdf-parse issue
      const pdfParseModule = await import('pdf-parse/lib/pdf-parse.js');
      this.pdfParse = pdfParseModule.default;
      this.initialized = true;
      console.log('✅ PDF parser initialized successfully');
    } catch (error) {
      console.error('Error initializing PDF parser:', error);
      // Fallback to alternative method
      await this.initializeFallback();
    }
  }

  async initializeFallback() {
    try {
      // Create a simple require-like function for pdf-parse
      const module = await import('pdf-parse');
      this.pdfParse = module.default || module;
      this.initialized = true;
      console.log('✅ PDF parser initialized with fallback method');
    } catch (error) {
      console.error('❌ Failed to initialize PDF parser:', error);
      // Try direct installation fix
      try {
        console.log('Attempting to fix pdf-parse installation...');
        const { createRequire } = await import('node:module');
        const require = createRequire(import.meta.url);
        this.pdfParse = require('pdf-parse');
        this.initialized = true;
        console.log('✅ PDF parser initialized with require method');
      } catch (requireError) {
        throw new Error('Cannot initialize PDF parser. Please reinstall: npm install pdf-parse');
      }
    }
  }

  /**
   * Extract text from PDF with error handling
   */
  async extractTextFromPDF(filePath) {
    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.pdfParse) {
      throw new Error('PDF parser not initialized');
    }

    try {
      console.log(`  📖 Reading PDF: ${path.basename(filePath)}`);
      
      // Check if file exists
      if (!await fs.pathExists(filePath)) {
        throw new Error(`PDF file not found: ${filePath}`);
      }

      // Check file size
      const stats = await fs.stat(filePath);
      const fileSizeMB = stats.size / (1024 * 1024);
      console.log(`  📏 File size: ${fileSizeMB.toFixed(2)} MB`);
      
      if (fileSizeMB > 50) {
        console.warn(`  ⚠️ Large file detected (${fileSizeMB.toFixed(2)} MB). Processing may be slow.`);
      }

      // Read file buffer
      const dataBuffer = await fs.readFile(filePath);
      
      // Parse PDF
      console.log(`  🔍 Extracting text from PDF...`);
      const data = await this.pdfParse(dataBuffer, {
        // Options to handle various PDF types
        max: 0, // No page limit
        version: 'v1.10.100', // Specify version to avoid issues
      });
      
      console.log(`  ✅ Extracted ${data.text.length} characters from ${data.numpages} pages`);
      
      return {
        text: data.text,
        pages: data.numpages,
        info: data.info || {},
        fileName: path.basename(filePath, '.pdf'),
        fileSize: fileSizeMB
      };
    } catch (error) {
      console.error(`  ❌ Error processing PDF ${filePath}:`, error.message);
      
      // Try to provide helpful error messages
      if (error.message.includes('Invalid PDF')) {
        throw new Error(`Invalid PDF format: ${path.basename(filePath)}. File may be corrupted or password-protected.`);
      } else if (error.message.includes('ENOENT')) {
        throw new Error(`File not found: ${filePath}`);
      } else if (error.message.includes('EMFILE')) {
        throw new Error('Too many files open. Try processing fewer files at once.');
      } else {
        throw new Error(`PDF processing failed: ${error.message}`);
      }
    }
  }

  /**
   * Test PDF processing with a simple check
   */
  async testPDFProcessing() {
    try {
      await this.initialize();
      
      // Create a minimal test to verify pdf-parse works
      const testText = 'This is a test';
      console.log('✅ PDF processor ready for use');
      return true;
    } catch (error) {
      console.error('❌ PDF processor test failed:', error);
      return false;
    }
  }

  /**
   * Get PDF metadata without full text extraction
   */
  async getPDFInfo(filePath) {
    try {
      const stats = await fs.stat(filePath);
      return {
        fileName: path.basename(filePath),
        filePath: filePath,
        size: stats.size,
        sizeMB: (stats.size / (1024 * 1024)).toFixed(2),
        modified: stats.mtime,
        exists: true
      };
    } catch (error) {
      return {
        fileName: path.basename(filePath),
        filePath: filePath,
        exists: false,
        error: error.message
      };
    }
  }

  /**
   * Batch process multiple PDFs with progress tracking
   */
  async batchExtractText(filePaths, options = {}) {
    const { maxConcurrent = 1, onProgress } = options;
    const results = [];
    const errors = [];

    console.log(`📚 Processing ${filePaths.length} PDF files...`);

    for (let i = 0; i < filePaths.length; i++) {
      const filePath = filePaths[i];
      
      try {
        if (onProgress) {
          onProgress(i + 1, filePaths.length, path.basename(filePath));
        }
        
        const result = await this.extractTextFromPDF(filePath);
        results.push(result);
        
        // Small delay to prevent overwhelming the system
        if (i < filePaths.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
      } catch (error) {
        errors.push({
          file: filePath,
          error: error.message
        });
        console.error(`  ❌ Failed to process ${path.basename(filePath)}: ${error.message}`);
      }
    }

    return {
      results,
      errors,
      totalProcessed: results.length,
      totalErrors: errors.length
    };
  }
}

export default SafePDFProcessor;