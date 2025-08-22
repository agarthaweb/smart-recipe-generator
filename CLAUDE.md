# Smart Recipe Generator - Project Documentation

## 📋 Project Overview

**Smart Recipe Generator** is a React-based AI-powered application that generates personalized recipes using Claude AI, with advanced cookbook knowledge integration via vector embeddings. The project combines modern web development with machine learning to create cookbook-inspired recipes.

### Current Status: **Phase 4 - Shopping List Generator (85% Complete)**

## 🏗️ Architecture Overview

### **Frontend Stack**
- **React 18**: Functional components with hooks
- **Vite**: Build tool and dev server (runs on http://localhost:5174)
- **Tailwind CSS**: Utility-first styling
- **React Context + useReducer**: Global state management
- **localStorage**: Data persistence

### **Backend Stack**
- **Node.js**: Cookbook API server (runs on http://localhost:3001)
- **Express**: REST API framework  
- **ChromaDB**: Vector database (runs on http://localhost:8000)
- **Python**: PDF processing and vector embeddings
- **Claude 3.5 Sonnet**: Recipe generation AI

## 📁 Project Structure

```
smart-recipe-gen/
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   └── LoadingSpinner.jsx
│   │   ├── recipe/
│   │   │   ├── RecipeForm.jsx          # Recipe generation form
│   │   │   ├── RecipeCard.jsx          # Recipe display with cookbook context
│   │   │   └── RecipeDisplay.jsx       # Recipe collection manager
│   │   ├── meal-planning/
│   │   │   ├── MealPlanner.jsx         # Drag-and-drop meal planning
│   │   │   ├── WeeklyCalendar.jsx      # Calendar grid
│   │   │   ├── MealSlot.jsx           # Individual meal slots
│   │   │   ├── NutritionSummary.jsx   # Nutritional tracking
│   │   │   └── DraggableRecipeCard.jsx # Draggable recipe cards
│   │   ├── shopping/                   # ✅ NEW - Shopping list features
│   │   │   ├── ShoppingList.jsx       # Main shopping interface
│   │   │   ├── ShoppingCategory.jsx   # Categorized ingredient groups
│   │   │   └── IngredientItem.jsx     # Individual items with checkboxes
│   │   └── social/                     # Placeholder for future features
│   ├── contexts/
│   │   └── AppContext.jsx              # Global state management
│   ├── services/
│   │   ├── claudeApi.js               # Claude API integration
│   │   └── cookbookApi.js             # Cookbook knowledge API client
│   ├── utils/
│   │   └── shoppingListUtils.js       # ✅ NEW - Shopping list utilities
│   ├── hooks/                          # Placeholder for custom hooks
│   ├── pages/                          # Placeholder for route components
│   └── App.jsx                         # Main application component
├── cookbook-processor/                 # Python + Node.js microservice
│   ├── src/
│   │   ├── server.js                  # Express API server
│   │   ├── vectorStore.js             # ChromaDB integration
│   │   ├── pdfProcessor.js            # PDF text extraction
│   │   ├── safePdfProcessor.js        # Safe PDF handling
│   │   ├── processBooks.js            # Cookbook processing pipeline
│   │   ├── debugTools.js              # Debugging utilities
│   │   ├── simpleDebug.js             # Basic vector DB testing
│   │   ├── statusCheck.js             # System status verification
│   │   └── manualTraining.js          # Educational training demo
│   ├── cookbooks/                     # PDF cookbook storage (48+ files)
│   ├── cookbook-env/                  # Python virtual environment
│   └── chroma/                        # ChromaDB data directory
├── .env                               # Environment variables
├── README.md                          # Project documentation
├── STUDY_GUIDE.md                     # React learning guide
├── claude_changelog.md                # Development history
└── COOKBOOK_SETUP.md                  # Vector DB setup guide
```

## 🔧 System Architecture

### **Recipe Generation Flow**

1. **User Input** → RecipeForm collects ingredients & preferences
2. **Cookbook Context** → cookbookApi.js searches vector database for similar recipes
3. **AI Enhancement** → Claude API receives cookbook context + user input
4. **Recipe Display** → RecipeCard shows generated recipe + cookbook inspiration

### **Vector Database Pipeline**

1. **PDF Processing** → Extract text from cookbook PDFs
2. **Recipe Parsing** → Find and structure individual recipes  
3. **Text Chunking** → Break recipes into searchable segments
4. **Vector Embeddings** → Convert text to 384-dimensional vectors
5. **ChromaDB Storage** → Store vectors with rich metadata
6. **Semantic Search** → Find similar recipes by meaning, not keywords

## 🌟 Key Features Implemented

### ✅ **Phase 1 & 2: Core Recipe Generation**
- **Recipe Form**: Ingredients, dietary restrictions, cuisine preferences
- **Claude AI Integration**: Recipe generation with comprehensive error handling
- **Recipe Display**: Formatted cards with ingredients, instructions, nutrition
- **Recipe Management**: Save, view, and favorite recipes
- **Cookbook Context**: AI recipes enhanced with cookbook knowledge

### ✅ **Phase 3: Meal Planning System** 
- **Weekly Calendar**: Drag-and-drop interface for meal planning
- **Meal Slots**: Breakfast, lunch, dinner organization
- **Nutrition Tracking**: Calorie and nutrient summaries
- **Recipe Integration**: Add generated recipes to meal plans

### ✅ **Phase 4: Shopping List Generator (85% Complete)**
- **Ingredient Extraction**: From recipes and meal plans
- **Smart Consolidation**: Combine duplicate ingredients
- **Category Organization**: Produce, dairy, meat, pantry, etc.
- **Interactive Interface**: Check off items, edit quantities
- **Export Functionality**: Download as text file

### ✅ **Advanced Features**
- **Vector Database**: 5 sample recipes trained for cookbook context
- **Semantic Search**: Find recipes by meaning and ingredients
- **Cookbook Inspiration**: Shows which recipes influenced AI generation
- **API Health Monitoring**: Status checks and error handling

## 🗃️ Database & State Management

### **React State (AppContext.jsx)**
```javascript
{
  recipes: [],              // Generated and saved recipes
  currentRecipe: null,      // Currently displayed recipe
  favoriteRecipes: [],      // User's favorite recipes
  mealPlan: {              // Weekly meal planning
    currentWeek: Date,
    meals: {}              // { date: { breakfast: recipe, lunch: recipe, dinner: recipe } }
  },
  shoppingList: {          // Shopping list management
    items: [],             // Array of shopping items with categories
    categories: [...],     // Available categories
    checkedItems: []       // Completed items tracking
  },
  userProfile: {...},      // User preferences and settings
  ui: {                    // UI state management
    isLoading: false,
    error: null,
    currentPage: 'home'
  }
}
```

### **Vector Database (ChromaDB)**
- **Collection**: `cookbook-recipes`
- **Sample Data**: 5 high-quality recipes (Italian, French, Thai, American cuisines)
- **Embeddings**: 384-dimensional local embeddings (upgradeable to OpenAI)
- **Metadata**: Title, source, ingredients, techniques, flavors, cooking times

## 🚀 Running the Application

### **Prerequisites**
- Node.js v20.19.4
- Python 3.13.5  
- npm v10.8.2

### **Environment Setup**
```bash
# Main React app
npm install
cp .env.example .env  # Add VITE_CLAUDE_API_KEY

# Cookbook processor
cd cookbook-processor
npm install
source cookbook-env/bin/activate
pip install chromadb
```

### **Development Servers**
```bash
# Terminal 1: ChromaDB Vector Database
cd cookbook-processor
source cookbook-env/bin/activate
chroma run --host localhost --port 8000

# Terminal 2: Cookbook API Server  
cd cookbook-processor
source cookbook-env/bin/activate
npm run server  # Runs on http://localhost:3001

# Terminal 3: React Development Server
npm run dev     # Runs on http://localhost:5174
```

## 🧪 Testing & Debugging

### **Health Checks**
```bash
cd cookbook-processor
source cookbook-env/bin/activate

# Test all systems
node src/statusCheck.js

# Test vector database only
node src/simpleDebug.js connection

# Test with sample data
node src/simpleDebug.js sample
```

### **Expected Console Messages**
- ✅ `"✅ Using cookbook context for recipe generation"` (Cookbook integration working)
- ⚠️ `"⚠️ Cookbook API not available"` (Cookbook server down)

## 📊 Current Implementation Status

### **Completed Components**

| Component | Status | Description |
|-----------|---------|-------------|
| RecipeForm.jsx | ✅ | Ingredient input, preferences, validation |
| RecipeCard.jsx | ✅ | Recipe display + cookbook inspiration section |
| RecipeDisplay.jsx | ✅ | Recipe collection management |
| MealPlanner.jsx | ✅ | Drag-and-drop weekly planning |
| WeeklyCalendar.jsx | ✅ | Calendar grid interface |
| ShoppingList.jsx | ✅ | Shopping list management |
| ShoppingCategory.jsx | ✅ | Categorized ingredient display |
| IngredientItem.jsx | ✅ | Interactive shopping items |
| AppContext.jsx | ✅ | Global state with shopping list actions |
| claudeApi.js | ✅ | AI recipe generation with cookbook context |
| cookbookApi.js | ✅ | Cookbook knowledge integration |
| vectorStore.js | ✅ | ChromaDB vector operations |
| shoppingListUtils.js | ✅ | Ingredient processing utilities |

### **Partially Complete**
- **App.jsx**: Shopping list navigation (90% - needs button addition)
- **PDF Processing**: Works but has pdf-parse library issues
- **Cookbook Collection**: Only 5 sample recipes (could process 48+ PDFs)

## 🔍 Key Technical Details

### **API Integration**
- **Claude API**: Direct browser calls with CORS proxy via Vite
- **Authentication**: API key stored in `VITE_CLAUDE_API_KEY`
- **Error Handling**: Custom `ClaudeApiError` class with status codes
- **Fallback**: Graceful degradation when cookbook context unavailable

### **Vector Embeddings**
- **Model**: Local 384-dimensional embeddings (basic but functional)
- **Upgrade Path**: OpenAI text-embedding-3-small (higher quality)
- **Search**: Cosine similarity with configurable result count
- **Metadata**: Rich recipe data (ingredients, techniques, flavors)

### **Shopping List Features**
- **Categorization**: 7 categories with smart auto-detection
- **Consolidation**: Combines duplicate ingredients by name+unit
- **Interaction**: Check/uncheck, edit quantities, add notes
- **Export**: Plain text download with completion statistics

## 🚧 Next Development Priorities

### **Immediate Tasks**
1. **Complete Phase 4**: Add shopping list button to App.jsx navigation (5 minutes)
2. **Process Real Cookbooks**: Fix pdf-parse issues and process 48+ cookbook PDFs
3. **Testing**: Comprehensive testing of shopping list generation from recipes/meal plans

### **Phase 5: User Features (Next)**
- Recipe rating system (1-5 stars)
- Enhanced recipe search and filtering  
- User preference profiles
- Recipe history and recently viewed

### **Phase 6: Social Features**
- Recipe sharing functionality
- Popular recipes section
- Community features

## 🐛 Known Issues

1. **PDF Processing**: `pdf-parse` library has installation issues - needs alternative
2. **Vector Quality**: Basic local embeddings - would benefit from OpenAI upgrade
3. **Mobile Responsiveness**: Needs testing and optimization
4. **Error Boundaries**: Could use React error boundary implementation

## 🔐 Environment Variables

```env
# Required
VITE_CLAUDE_API_KEY=sk-ant-api03-...

# Optional (Cookbook processor)
OPENAI_API_KEY=sk-...  # For better embeddings
CHROMA_HOST=localhost
CHROMA_PORT=8000
COOKBOOK_PATH=./cookbooks
PORT=3001
```

## 📈 Performance & Scalability

### **Current Performance**
- **Recipe Generation**: ~3-5 seconds with cookbook context
- **Vector Search**: ~200ms for 5 sample recipes  
- **UI Response**: Immediate with optimistic updates
- **Database**: 10 vector chunks stored, room for thousands

### **Scalability Considerations**
- **Vector Database**: Can handle thousands of recipes
- **API Rate Limits**: Claude API has usage limits
- **Client Storage**: localStorage works for hundreds of recipes
- **Search Performance**: Scales linearly with cookbook size

## 🎯 Success Metrics

### **Achieved**
- ✅ Fully functional AI recipe generation
- ✅ Working cookbook knowledge integration  
- ✅ Interactive meal planning with drag-and-drop
- ✅ Smart shopping list generation and management
- ✅ Professional, responsive UI design
- ✅ Robust error handling and debugging tools

### **Quality Indicators**
- Vector database operational with semantic search
- Recipe cards display cookbook inspiration sources
- Shopping lists auto-categorize and consolidate ingredients
- Meal planning integrates with recipe generation
- All major features accessible via clean navigation

---

## 🔄 For Future Claude Sessions

**Quick Start Checklist:**
1. Review this CLAUDE.md for complete project understanding
2. Check `npm run dev` (React) and cookbook API server status  
3. Look at browser console for cookbook integration status
4. Reference claude_changelog.md for detailed development history
5. Check TodoList in code comments for current task status

**Current Working Directory:** `/Users/kjurgelevicius/Desktop/local-projects/react-projects/smart-recipe-gen/`

**Key Files to Reference:**
- `src/App.jsx` - Main navigation and view routing
- `src/contexts/AppContext.jsx` - Global state management
- `src/services/claudeApi.js` - AI integration with cookbook context
- `cookbook-processor/src/server.js` - Cookbook API endpoints
- `src/utils/shoppingListUtils.js` - Shopping list functionality

This documentation should provide complete context for continuing development in future sessions.