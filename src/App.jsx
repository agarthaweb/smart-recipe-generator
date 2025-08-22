import React, { useState } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { testApiConnection } from './services/claudeApi';
import RecipeForm from './components/recipe/RecipeForm';
import RecipeDisplay from './components/recipe/RecipeDisplay';
import LoadingSpinner from './components/common/LoadingSpinner';
import MealPlanner from './components/meal-planning/MealPlanner';
import NutritionSummary from './components/meal-planning/NutritionSummary';
import ShoppingList from './components/shopping/ShoppingList';

function AppContent() {
  const { state, dispatch } = useApp();
  const [apiStatus, setApiStatus] = useState(null);
  const [currentView, setCurrentView] = useState('home'); // 'home', 'generate', 'recipes', 'meal-plan', 'nutrition', 'shopping'

  const handleTestApi = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });
    
    try {
      const result = await testApiConnection();
      setApiStatus(result);
      dispatch({ type: 'SET_LOADING', payload: false });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      setApiStatus({ success: false, message: error.message });
    }
  };

  const renderContent = () => {
    if (currentView === 'generate') {
      return (
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <button
              onClick={() => setCurrentView('home')}
              className="text-primary-600 hover:text-primary-700 font-medium mb-4 flex items-center"
            >
              ← Back to Home
            </button>
          </div>
          <div className="grid lg:grid-cols-2 gap-8">
            <RecipeForm />
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Generated Recipe
              </h2>
              {state.ui.isLoading ? (
                <div className="bg-white rounded-lg shadow-lg p-8">
                  <LoadingSpinner 
                    size="large" 
                    text="Generating your recipe..." 
                  />
                </div>
              ) : (
                <RecipeDisplay />
              )}
            </div>
          </div>
        </div>
      );
    }

    if (currentView === 'recipes') {
      return (
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <button
              onClick={() => setCurrentView('home')}
              className="text-primary-600 hover:text-primary-700 font-medium mb-4 flex items-center"
            >
              ← Back to Home
            </button>
            <h1 className="text-3xl font-bold text-gray-800">Your Recipe Collection</h1>
          </div>
          <RecipeDisplay />
        </div>
      );
    }

    if (currentView === 'meal-plan') {
      return (
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <button
              onClick={() => setCurrentView('home')}
              className="text-primary-600 hover:text-primary-700 font-medium mb-4 flex items-center"
            >
              ← Back to Home
            </button>
          </div>
          <MealPlanner />
        </div>
      );
    }

    if (currentView === 'nutrition') {
      const currentWeek = (() => {
        const now = new Date();
        const sunday = new Date(now);
        sunday.setDate(now.getDate() - now.getDay());
        sunday.setHours(0, 0, 0, 0);
        return sunday;
      })();

      return (
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <button
              onClick={() => setCurrentView('home')}
              className="text-primary-600 hover:text-primary-700 font-medium mb-4 flex items-center"
            >
              ← Back to Home
            </button>
            <h1 className="text-3xl font-bold text-gray-800">Nutrition Overview</h1>
          </div>
          <NutritionSummary weekStart={currentWeek} />
        </div>
      );
    }

    if (currentView === 'shopping') {
      return (
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <button
              onClick={() => setCurrentView('home')}
              className="text-primary-600 hover:text-primary-700 font-medium mb-4 flex items-center"
            >
              ← Back to Home
            </button>
          </div>
          <ShoppingList />
        </div>
      );
    }

    // Home view
    return (
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            🍳 Smart Recipe Generator
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            AI-powered recipes, meal planning, and shopping lists
          </p>
        </header>

        {/* Main Action Buttons */}
        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6 mb-8">
          <button
            onClick={() => setCurrentView('generate')}
            className="bg-primary-600 hover:bg-primary-700 text-white rounded-lg p-8 text-left transition-colors shadow-lg hover:shadow-xl"
          >
            <div className="text-4xl mb-4">🎯</div>
            <h2 className="text-2xl font-bold mb-2">Generate Recipe</h2>
            <p className="text-primary-100">
              Enter ingredients and preferences to create a personalized recipe with AI
            </p>
          </button>

          <button
            onClick={() => setCurrentView('recipes')}
            className="bg-secondary-600 hover:bg-secondary-700 text-white rounded-lg p-8 text-left transition-colors shadow-lg hover:shadow-xl"
          >
            <div className="text-4xl mb-4">📚</div>
            <h2 className="text-2xl font-bold mb-2">My Recipes</h2>
            <p className="text-secondary-100">
              View, organize, and manage your collection of generated recipes
            </p>
            {state.recipes.length > 0 && (
              <div className="mt-4 text-sm bg-secondary-500 rounded-full px-3 py-1 inline-block">
                {state.recipes.length} recipe{state.recipes.length !== 1 ? 's' : ''}
              </div>
            )}
          </button>
        </div>

        {/* Meal Planning Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <button
            onClick={() => setCurrentView('meal-plan')}
            className="bg-green-600 hover:bg-green-700 text-white rounded-lg p-8 text-left transition-colors shadow-lg hover:shadow-xl"
          >
            <div className="text-4xl mb-4">📅</div>
            <h2 className="text-2xl font-bold mb-2">Meal Planning</h2>
            <p className="text-green-100">
              Drag and drop recipes to plan your weekly meals with our interactive calendar
            </p>
            {Object.keys(state.mealPlan.meals).length > 0 && (
              <div className="mt-4 text-sm bg-green-500 rounded-full px-3 py-1 inline-block">
                {Object.values(state.mealPlan.meals).reduce((total, dayMeals) => {
                  return total + Object.values(dayMeals).filter(meal => meal !== null).length;
                }, 0)} meals planned
              </div>
            )}
          </button>

          <button
            onClick={() => setCurrentView('nutrition')}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg p-8 text-left transition-colors shadow-lg hover:shadow-xl"
          >
            <div className="text-4xl mb-4">📊</div>
            <h2 className="text-2xl font-bold mb-2">Nutrition Overview</h2>
            <p className="text-blue-100">
              Track your weekly nutrition goals and see detailed breakdown of your planned meals
            </p>
            {Object.keys(state.mealPlan.meals).length > 0 && (
              <div className="mt-4 text-sm bg-blue-500 rounded-full px-3 py-1 inline-block">
                Weekly tracking available
              </div>
            )}
          </button>

          <button
            onClick={() => setCurrentView('shopping')}
            className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg p-8 text-left transition-colors shadow-lg hover:shadow-xl"
          >
            <div className="text-4xl mb-4">🛒</div>
            <h2 className="text-2xl font-bold mb-2">Shopping List</h2>
            <p className="text-purple-100">
              Generate organized shopping lists from your recipes and meal plans
            </p>
            {state.shoppingList.items.length > 0 && (
              <div className="mt-4 text-sm bg-purple-500 rounded-full px-3 py-1 inline-block">
                {state.shoppingList.items.length} item{state.shoppingList.items.length !== 1 ? 's' : ''}
              </div>
            )}
          </button>
        </div>

        {/* API Connection Test */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            🔧 System Status
          </h2>
          <p className="text-gray-600 mb-6">
            Test the connection to our AI recipe generator to ensure everything is working properly.
          </p>
          
          <button
            onClick={handleTestApi}
            disabled={state.ui.isLoading}
            className="bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 
                       text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            {state.ui.isLoading ? 'Testing Connection...' : 'Test AI Connection'}
          </button>

          {apiStatus && (
            <div className={`mt-4 p-4 rounded-lg ${
              apiStatus.success 
                ? 'bg-green-50 border border-green-200 text-green-800'
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}>
              <div className="flex items-center">
                <span className="mr-2">
                  {apiStatus.success ? '✅' : '❌'}
                </span>
                <span className="font-medium">
                  {apiStatus.success ? 'Connection Successful!' : 'Connection Failed'}
                </span>
              </div>
              <p className="mt-2 text-sm">{apiStatus.message}</p>
            </div>
          )}

          {state.ui.error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800">
                <span className="font-medium">Error:</span> {state.ui.error}
              </p>
            </div>
          )}
        </div>

        {/* Feature Overview */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="text-3xl mb-3">🥘</div>
            <h3 className="font-semibold text-gray-800 mb-2">Recipe Generation</h3>
            <p className="text-sm text-gray-600">
              AI-powered recipe creation with custom preferences and nutritional info
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="text-3xl mb-3">📅</div>
            <h3 className="font-semibold text-gray-800 mb-2">Meal Planning</h3>
            <p className="text-sm text-gray-600">
              Drag-and-drop weekly meal planning with nutrition tracking
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="text-3xl mb-3">🛒</div>
            <h3 className="font-semibold text-gray-800 mb-2">Shopping Lists</h3>
            <p className="text-sm text-gray-600">
              Auto-generate organized shopping lists from recipes and meal plans
            </p>
          </div>
        </div>

        {/* Development Progress */}
        <div className="text-center">
          <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6">
            <h3 className="font-semibold text-gray-800 mb-4">🚀 Development Progress</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span>Phase 1: Foundation Setup</span>
                <span className="text-green-600 font-medium">✅ Complete</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Phase 2: Recipe Generation</span>
                <span className="text-green-600 font-medium">✅ Complete</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Phase 3: Meal Planning</span>
                <span className="text-green-600 font-medium">✅ Complete</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Phase 4: Shopping Lists</span>
                <span className="text-green-600 font-medium">✅ Complete</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {renderContent()}
      </div>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
