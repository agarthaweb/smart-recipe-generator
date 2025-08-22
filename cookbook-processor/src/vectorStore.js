import { ChromaClient } from 'chromadb';
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

class VectorStore {
  constructor() {
    this.client = new ChromaClient({
      path: 'http://localhost:8000'
    });
    
    // Initialize OpenAI for embeddings (optional - can use local embeddings instead)
    this.openai = process.env.OPENAI_API_KEY ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    }) : null;
    
    this.collectionName = 'cookbook-recipes';
    this.collection = null;
  }

  /**
   * Initialize the vector store and create collection
   */
  async initialize() {
    try {
      // Try to get existing collection or create new one
      try {
        this.collection = await this.client.getCollection({
          name: this.collectionName
        });
        console.log(`Connected to existing collection: ${this.collectionName}`);
      } catch (error) {
        this.collection = await this.client.createCollection({
          name: this.collectionName,
          metadata: {
            description: 'Cookbook recipes and cooking knowledge',
            created: new Date().toISOString()
          }
        });
        console.log(`Created new collection: ${this.collectionName}`);
      }
      
      return true;
    } catch (error) {
      console.error('Failed to initialize vector store:', error);
      throw error;
    }
  }

  /**
   * Generate embeddings for text
   */
  async generateEmbeddings(texts) {
    if (this.openai) {
      return await this.generateOpenAIEmbeddings(texts);
    } else {
      return await this.generateLocalEmbeddings(texts);
    }
  }

  /**
   * Generate embeddings using OpenAI
   */
  async generateOpenAIEmbeddings(texts) {
    try {
      const response = await this.openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: texts,
        encoding_format: 'float'
      });
      
      return response.data.map(item => item.embedding);
    } catch (error) {
      console.error('Error generating OpenAI embeddings:', error);
      throw error;
    }
  }

  /**
   * Generate embeddings locally (basic implementation)
   * In production, you'd use a proper local embedding model
   */
  async generateLocalEmbeddings(texts) {
    console.log('Using basic local embeddings (consider upgrading to proper model)');
    
    // This is a very basic implementation - in production use sentence-transformers or similar
    return texts.map(text => {
      const words = text.toLowerCase().split(/\s+/);
      const embedding = new Array(384).fill(0); // Standard embedding size
      
      // Simple hash-based embedding (not recommended for production)
      for (let i = 0; i < words.length; i++) {
        const word = words[i];
        for (let j = 0; j < word.length; j++) {
          const charCode = word.charCodeAt(j);
          embedding[charCode % 384] += 1 / (i + 1); // Position weighting
        }
      }
      
      // Normalize
      const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
      return embedding.map(val => magnitude > 0 ? val / magnitude : 0);
    });
  }

  /**
   * Add recipe chunks to vector store
   */
  async addRecipeChunks(chunks) {
    if (!this.collection) {
      throw new Error('Vector store not initialized');
    }

    const texts = chunks.map(chunk => chunk.text);
    const embeddings = await this.generateEmbeddings(texts);
    
    const ids = chunks.map(chunk => chunk.id);
    const metadatas = chunks.map(chunk => ({
      title: chunk.metadata.title || '',
      source: chunk.metadata.source || '',
      category: chunk.metadata.category || '',
      chunkIndex: chunk.metadata.chunkIndex || 0,
      servings: chunk.metadata.servings || 0,
      cookTime: chunk.metadata.cookTime || '',
      // Convert arrays and objects to strings for Chroma storage
      ingredients: JSON.stringify(chunk.metadata.ingredients || []),
      tags: JSON.stringify(chunk.metadata.tags || []),
      techniques: JSON.stringify(chunk.metadata.techniques || []),
      flavors: JSON.stringify(chunk.metadata.flavors || [])
    }));

    try {
      await this.collection.add({
        ids: ids,
        embeddings: embeddings,
        metadatas: metadatas,
        documents: texts
      });
      
      console.log(`Added ${chunks.length} recipe chunks to vector store`);
      return true;
    } catch (error) {
      console.error('Error adding chunks to vector store:', error);
      throw error;
    }
  }

  /**
   * Search for similar recipes/content
   */
  async searchSimilar(query, nResults = 5, filters = {}) {
    if (!this.collection) {
      throw new Error('Vector store not initialized');
    }

    try {
      const queryEmbedding = await this.generateEmbeddings([query]);
      
      const results = await this.collection.query({
        queryEmbeddings: queryEmbedding,
        nResults: nResults,
        where: this.buildWhereClause(filters),
        include: ['documents', 'metadatas', 'distances']
      });

      return this.formatSearchResults(results);
    } catch (error) {
      console.error('Error searching vector store:', error);
      throw error;
    }
  }

  /**
   * Build where clause for filtering
   */
  buildWhereClause(filters) {
    const where = {};
    
    if (filters.source) {
      where.source = filters.source;
    }
    
    if (filters.category) {
      where.category = filters.category;
    }
    
    if (filters.servings) {
      where.servings = filters.servings;
    }
    
    return Object.keys(where).length > 0 ? where : undefined;
  }

  /**
   * Format search results for consumption
   */
  formatSearchResults(results) {
    const formatted = [];
    
    for (let i = 0; i < results.documents[0].length; i++) {
      const metadata = results.metadatas[0][i];
      
      formatted.push({
        id: results.ids[0][i],
        text: results.documents[0][i],
        distance: results.distances[0][i],
        similarity: 1 - results.distances[0][i], // Convert distance to similarity
        metadata: {
          ...metadata,
          // Parse JSON strings back to arrays
          ingredients: JSON.parse(metadata.ingredients || '[]'),
          tags: JSON.parse(metadata.tags || '[]'),
          techniques: JSON.parse(metadata.techniques || '[]'),
          flavors: JSON.parse(metadata.flavors || '[]')
        }
      });
    }
    
    return formatted;
  }

  /**
   * Get collection statistics
   */
  async getStats() {
    if (!this.collection) {
      return { error: 'Vector store not initialized' };
    }

    try {
      const count = await this.collection.count();
      
      return {
        collectionName: this.collectionName,
        totalChunks: count,
        embeddingModel: this.openai ? 'OpenAI text-embedding-3-small' : 'Local embeddings'
      };
    } catch (error) {
      console.error('Error getting stats:', error);
      return { error: error.message };
    }
  }

  /**
   * Clear all data from collection
   */
  async clearCollection() {
    if (!this.collection) {
      throw new Error('Vector store not initialized');
    }

    try {
      await this.client.deleteCollection({ name: this.collectionName });
      console.log(`Cleared collection: ${this.collectionName}`);
      
      // Recreate empty collection
      await this.initialize();
      return true;
    } catch (error) {
      console.error('Error clearing collection:', error);
      throw error;
    }
  }

  /**
   * Find recipes by ingredients
   */
  async findRecipesByIngredients(ingredients, nResults = 10) {
    const query = `Recipe using ingredients: ${ingredients.join(', ')}`;
    return await this.searchSimilar(query, nResults);
  }

  /**
   * Find recipes by cooking method or cuisine
   */
  async findRecipesByStyle(style, nResults = 10) {
    const query = `${style} cooking recipe`;
    return await this.searchSimilar(query, nResults);
  }

  /**
   * Get recipe suggestions for meal planning
   */
  async getMealPlanSuggestions(mealType, preferences = {}, nResults = 5) {
    let query = `${mealType} recipe`;
    
    if (preferences.ingredients && preferences.ingredients.length > 0) {
      query += ` with ${preferences.ingredients.join(', ')}`;
    }
    
    if (preferences.cuisine) {
      query += ` ${preferences.cuisine} style`;
    }
    
    if (preferences.dietary) {
      query += ` ${preferences.dietary.join(' ')}`;
    }

    return await this.searchSimilar(query, nResults, {
      category: mealType.toLowerCase()
    });
  }
}

export default VectorStore;