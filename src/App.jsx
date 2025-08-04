import React, { useState } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { testApiConnection } from './services/claudeApi';

function AppContent() {
  const { state, dispatch } = useApp();
  const [apiStatus, setApiStatus] = useState(null);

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            🍳 Smart Recipe Generator
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            AI-powered recipes, meal planning, and shopping lists
          </p>
        </header>

        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Welcome to Your Smart Kitchen Assistant
            </h2>
            <p className="text-gray-600 mb-6">
              Generate personalized recipes using AI, plan your meals for the week, 
              and create smart shopping lists. Let's start by testing the connection 
              to our AI recipe generator.
            </p>
            
            <button
              onClick={handleTestApi}
              disabled={state.ui.isLoading}
              className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 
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

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-3xl mb-3">🥘</div>
              <h3 className="font-semibold text-gray-800 mb-2">Recipe Generation</h3>
              <p className="text-sm text-gray-600">
                Enter ingredients and get AI-generated recipes with nutritional info
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-3xl mb-3">📅</div>
              <h3 className="font-semibold text-gray-800 mb-2">Meal Planning</h3>
              <p className="text-sm text-gray-600">
                Plan your week with drag-and-drop meal scheduling
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-3xl mb-3">🛒</div>
              <h3 className="font-semibold text-gray-800 mb-2">Shopping Lists</h3>
              <p className="text-sm text-gray-600">
                Auto-generate organized shopping lists from your meal plans
              </p>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              Phase 1 Complete: Foundation Setup ✅
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Next: Recipe Generation Core (Phase 2)
            </p>
          </div>
        </div>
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
