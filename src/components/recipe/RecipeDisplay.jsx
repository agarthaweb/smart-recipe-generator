import React from 'react';
import { useApp } from '../../contexts/AppContext';
import RecipeCard from './RecipeCard';

const RecipeDisplay = () => {
  const { state } = useApp();
  const { currentRecipe, recentRecipes, favoriteRecipes } = state;

  if (!currentRecipe && recentRecipes.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="text-6xl mb-4">🍽️</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          No recipes yet
        </h3>
        <p className="text-gray-500">
          Generate your first recipe using the form above to see it displayed here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Current/Latest Recipe */}
      {currentRecipe && (
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
            <span className="mr-2">✨</span>
            Latest Recipe
          </h2>
          <RecipeCard recipe={currentRecipe} />
        </div>
      )}

      {/* Recent Recipes */}
      {recentRecipes.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
            <span className="mr-2">🕐</span>
            Recent Recipes
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentRecipes.slice(0, 6).map((recipe) => (
              <RecipeCard 
                key={recipe.id} 
                recipe={recipe} 
                compact={true}
              />
            ))}
          </div>
        </div>
      )}

      {/* Favorite Recipes */}
      {favoriteRecipes.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
            <span className="mr-2">❤️</span>
            Favorite Recipes ({favoriteRecipes.length})
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favoriteRecipes.slice(0, 6).map((recipe) => (
              <RecipeCard 
                key={recipe.id} 
                recipe={recipe} 
                compact={true}
              />
            ))}
          </div>
          {favoriteRecipes.length > 6 && (
            <div className="text-center mt-4">
              <button className="text-primary-600 hover:text-primary-700 font-medium">
                View all {favoriteRecipes.length} favorites →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Recipe Stats */}
      {(recentRecipes.length > 0 || favoriteRecipes.length > 0) && (
        <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            📈 Your Recipe Journey
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary-600">
                {state.recipes.length}
              </div>
              <div className="text-sm text-gray-600">Total Recipes</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {favoriteRecipes.length}
              </div>
              <div className="text-sm text-gray-600">Favorites</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {state.recipes.filter(r => r.difficulty === 'easy').length}
              </div>
              <div className="text-sm text-gray-600">Easy Recipes</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {recentRecipes.length}
              </div>
              <div className="text-sm text-gray-600">Recent</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecipeDisplay;