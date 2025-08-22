import React, { createContext, useContext, useReducer, useEffect } from 'react';

const AppContext = createContext();

const initialState = {
  // Recipe Management
  recipes: [],
  currentRecipe: null,
  favoriteRecipes: [],
  recentRecipes: [],
  
  // Meal Planning
  mealPlan: {
    currentWeek: new Date(),
    meals: {}
  },
  
  // Shopping List
  shoppingList: {
    items: [],
    categories: ['produce', 'dairy', 'meat', 'pantry', 'other'],
    checkedItems: []
  },
  
  // User Preferences
  userProfile: {
    dietaryRestrictions: [],
    cuisinePreferences: [],
    cookingSkillLevel: 'medium',
    householdSize: 4,
    budget: 'medium'
  },
  
  // UI State
  ui: {
    isLoading: false,
    error: null,
    currentPage: 'home',
    theme: 'light',
    sidebarOpen: false
  }
};

const appReducer = (state, action) => {
  switch (action.type) {
    // Recipe Actions
    case 'SET_RECIPES':
      return {
        ...state,
        recipes: action.payload
      };
    
    case 'ADD_RECIPE':
      const newRecipe = {
        id: Date.now().toString(),
        ...action.payload,
        createdAt: new Date().toISOString()
      };
      return {
        ...state,
        recipes: [...state.recipes, newRecipe],
        currentRecipe: newRecipe
      };
    
    case 'SET_CURRENT_RECIPE':
      return {
        ...state,
        currentRecipe: action.payload,
        recentRecipes: [
          action.payload,
          ...state.recentRecipes.filter(r => r.id !== action.payload.id).slice(0, 9)
        ]
      };
    
    case 'TOGGLE_FAVORITE_RECIPE':
      const recipeId = action.payload;
      const isFavorite = state.favoriteRecipes.some(r => r.id === recipeId);
      const recipe = state.recipes.find(r => r.id === recipeId) || state.currentRecipe;
      
      return {
        ...state,
        favoriteRecipes: isFavorite
          ? state.favoriteRecipes.filter(r => r.id !== recipeId)
          : [...state.favoriteRecipes, recipe]
      };
    
    // Meal Planning Actions
    case 'SET_MEAL_PLAN':
      return {
        ...state,
        mealPlan: {
          ...state.mealPlan,
          meals: action.payload
        }
      };
    
    case 'ADD_MEAL_TO_PLAN':
      const { date, mealType, recipe: mealRecipe } = action.payload;
      const dateKey = date.toISOString().split('T')[0];
      
      return {
        ...state,
        mealPlan: {
          ...state.mealPlan,
          meals: {
            ...state.mealPlan.meals,
            [dateKey]: {
              ...state.mealPlan.meals[dateKey],
              [mealType]: mealRecipe
            }
          }
        }
      };
    
    case 'REMOVE_MEAL_FROM_PLAN':
      const { date: removeDate, mealType: removeMealType } = action.payload;
      const removeDateKey = removeDate.toISOString().split('T')[0];
      
      return {
        ...state,
        mealPlan: {
          ...state.mealPlan,
          meals: {
            ...state.mealPlan.meals,
            [removeDateKey]: {
              ...state.mealPlan.meals[removeDateKey],
              [removeMealType]: null
            }
          }
        }
      };
    
    // Shopping List Actions
    case 'GENERATE_SHOPPING_LIST':
      const { consolidateIngredients } = action.payload;
      const consolidatedItems = consolidateIngredients ? consolidateIngredients(action.payload.ingredients) : action.payload.ingredients;
      
      return {
        ...state,
        shoppingList: {
          ...state.shoppingList,
          items: consolidatedItems
        }
      };

    case 'GENERATE_SHOPPING_LIST_FROM_MEAL_PLAN':
      const { extractIngredientsFromMealPlan, consolidateIngredients: consolidate } = action.payload;
      const mealPlanIngredients = extractIngredientsFromMealPlan(state.mealPlan);
      const consolidatedMealIngredients = consolidate(mealPlanIngredients);
      
      return {
        ...state,
        shoppingList: {
          ...state.shoppingList,
          items: consolidatedMealIngredients
        }
      };

    case 'GENERATE_SHOPPING_LIST_FROM_RECIPES':
      const { recipes, extractIngredientsFromRecipes, consolidateIngredients: consolidateRecipes } = action.payload;
      const recipeIngredients = extractIngredientsFromRecipes(recipes);
      const consolidatedRecipeIngredients = consolidateRecipes(recipeIngredients);
      
      return {
        ...state,
        shoppingList: {
          ...state.shoppingList,
          items: consolidatedRecipeIngredients
        }
      };
    
    case 'TOGGLE_SHOPPING_ITEM':
      const itemId = action.payload;
      return {
        ...state,
        shoppingList: {
          ...state.shoppingList,
          items: state.shoppingList.items.map(item =>
            item.id === itemId ? { ...item, checked: !item.checked } : item
          )
        }
      };
    
    case 'ADD_SHOPPING_ITEM':
      const newItem = {
        id: Date.now() + Math.random(),
        ...action.payload,
        checked: false
      };
      return {
        ...state,
        shoppingList: {
          ...state.shoppingList,
          items: [...state.shoppingList.items, newItem]
        }
      };
    
    case 'REMOVE_SHOPPING_ITEM':
      return {
        ...state,
        shoppingList: {
          ...state.shoppingList,
          items: state.shoppingList.items.filter(item => item.id !== action.payload)
        }
      };

    case 'CLEAR_SHOPPING_LIST':
      return {
        ...state,
        shoppingList: {
          ...state.shoppingList,
          items: []
        }
      };

    case 'UPDATE_SHOPPING_ITEM':
      return {
        ...state,
        shoppingList: {
          ...state.shoppingList,
          items: state.shoppingList.items.map(item =>
            item.id === action.payload.id ? { ...item, ...action.payload.updates } : item
          )
        }
      };
    
    // User Profile Actions
    case 'UPDATE_USER_PROFILE':
      return {
        ...state,
        userProfile: {
          ...state.userProfile,
          ...action.payload
        }
      };
    
    // UI Actions
    case 'SET_LOADING':
      return {
        ...state,
        ui: {
          ...state.ui,
          isLoading: action.payload
        }
      };
    
    case 'SET_ERROR':
      return {
        ...state,
        ui: {
          ...state.ui,
          error: action.payload,
          isLoading: false
        }
      };
    
    case 'CLEAR_ERROR':
      return {
        ...state,
        ui: {
          ...state.ui,
          error: null
        }
      };
    
    case 'SET_CURRENT_PAGE':
      return {
        ...state,
        ui: {
          ...state.ui,
          currentPage: action.payload
        }
      };
    
    case 'TOGGLE_THEME':
      return {
        ...state,
        ui: {
          ...state.ui,
          theme: state.ui.theme === 'light' ? 'dark' : 'light'
        }
      };
    
    case 'TOGGLE_SIDEBAR':
      return {
        ...state,
        ui: {
          ...state.ui,
          sidebarOpen: !state.ui.sidebarOpen
        }
      };
    
    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load persisted data on app start
  useEffect(() => {
    const loadPersistedData = () => {
      try {
        const savedRecipes = localStorage.getItem('smart-recipe-recipes');
        const savedFavorites = localStorage.getItem('smart-recipe-favorites');
        const savedProfile = localStorage.getItem('smart-recipe-profile');
        const savedMealPlan = localStorage.getItem('smart-recipe-meal-plan');
        
        if (savedRecipes) {
          dispatch({ type: 'SET_RECIPES', payload: JSON.parse(savedRecipes) });
        }
        
        if (savedFavorites) {
          const favorites = JSON.parse(savedFavorites);
          dispatch({ type: 'SET_RECIPES', payload: [...state.recipes, ...favorites] });
          favorites.forEach(recipe => {
            dispatch({ type: 'TOGGLE_FAVORITE_RECIPE', payload: recipe.id });
          });
        }
        
        if (savedProfile) {
          dispatch({ type: 'UPDATE_USER_PROFILE', payload: JSON.parse(savedProfile) });
        }
        
        if (savedMealPlan) {
          dispatch({ type: 'SET_MEAL_PLAN', payload: JSON.parse(savedMealPlan) });
        }
      } catch (error) {
        console.error('Error loading persisted data:', error);
      }
    };

    loadPersistedData();
  }, []);

  // Persist data changes
  useEffect(() => {
    localStorage.setItem('smart-recipe-recipes', JSON.stringify(state.recipes));
  }, [state.recipes]);

  useEffect(() => {
    localStorage.setItem('smart-recipe-favorites', JSON.stringify(state.favoriteRecipes));
  }, [state.favoriteRecipes]);

  useEffect(() => {
    localStorage.setItem('smart-recipe-profile', JSON.stringify(state.userProfile));
  }, [state.userProfile]);

  useEffect(() => {
    localStorage.setItem('smart-recipe-meal-plan', JSON.stringify(state.mealPlan.meals));
  }, [state.mealPlan.meals]);

  const value = {
    state,
    dispatch
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;