import React from 'react';
import { useApp } from '../../contexts/AppContext';

const RecipeCard = ({ recipe, showFavoriteButton = true, compact = false }) => {
  const { state, dispatch } = useApp();
  
  if (!recipe) return null;

  const isFavorite = state.favoriteRecipes.some(r => r.id === recipe.id);
  
  const handleFavoriteToggle = () => {
    dispatch({ type: 'TOGGLE_FAVORITE_RECIPE', payload: recipe.id });
  };

  const getDifficultyColor = (difficulty) => {
    const colors = {
      easy: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      hard: 'bg-red-100 text-red-800'
    };
    return colors[difficulty?.toLowerCase()] || colors.medium;
  };

  const formatIngredients = (ingredients) => {
    if (!ingredients || !Array.isArray(ingredients)) return [];
    return ingredients.map(ingredient => {
      if (typeof ingredient === 'string') {
        return { item: ingredient, amount: '', category: 'other' };
      }
      return ingredient;
    });
  };

  const formattedIngredients = formatIngredients(recipe.ingredients);

  if (compact) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-gray-800 text-lg">{recipe.name}</h3>
          {showFavoriteButton && (
            <button
              onClick={handleFavoriteToggle}
              className={`text-xl transition-colors ${
                isFavorite ? 'text-red-500 hover:text-red-600' : 'text-gray-300 hover:text-red-400'
              }`}
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              {isFavorite ? '❤️' : '🤍'}
            </button>
          )}
        </div>
        
        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
          <span className="flex items-center">
            <span className="mr-1">⏱️</span>
            {recipe.cookingTime}
          </span>
          <span className="flex items-center">
            <span className="mr-1">👥</span>
            {recipe.servings} servings
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(recipe.difficulty)}`}>
            {recipe.difficulty?.charAt(0).toUpperCase() + recipe.difficulty?.slice(1)}
          </span>
          {recipe.tags && recipe.tags.length > 0 && (
            <div className="flex space-x-1">
              {recipe.tags.slice(0, 2).map((tag, index) => (
                <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-4 text-white">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold mb-2">{recipe.name}</h2>
            <div className="flex items-center space-x-4 text-primary-100">
              <span className="flex items-center">
                <span className="mr-1">⏱️</span>
                {recipe.cookingTime}
              </span>
              <span className="flex items-center">
                <span className="mr-1">👥</span>
                {recipe.servings} servings
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium bg-white/10 text-white`}>
                {recipe.difficulty?.charAt(0).toUpperCase() + recipe.difficulty?.slice(1)}
              </span>
            </div>
          </div>
          {showFavoriteButton && (
            <button
              onClick={handleFavoriteToggle}
              className={`text-2xl transition-colors ${
                isFavorite ? 'text-red-200 hover:text-white' : 'text-white/60 hover:text-red-200'
              }`}
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              {isFavorite ? '❤️' : '🤍'}
            </button>
          )}
        </div>
      </div>

      <div className="p-6">
        {/* Tags */}
        {recipe.tags && recipe.tags.length > 0 && (
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              {recipe.tags.map((tag, index) => (
                <span key={index} className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Ingredients */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
            <span className="mr-2">🛒</span>
            Ingredients
          </h3>
          <div className="grid md:grid-cols-2 gap-2">
            {formattedIngredients.map((ingredient, index) => (
              <div key={index} className="flex items-center p-2 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-700">
                  {ingredient.amount && `${ingredient.amount} `}
                  {ingredient.item}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Instructions */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
            <span className="mr-2">👨‍🍳</span>
            Instructions
          </h3>
          <ol className="space-y-3">
            {recipe.instructions && recipe.instructions.map((step, index) => (
              <li key={index} className="flex">
                <span className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-sm font-medium mr-3 mt-0.5">
                  {index + 1}
                </span>
                <span className="text-gray-700 leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Nutrition Info */}
        {recipe.nutrition && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
              <span className="mr-2">📊</span>
              Nutrition (per serving)
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{recipe.nutrition.calories}</div>
                <div className="text-sm text-green-700">Calories</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{recipe.nutrition.protein}</div>
                <div className="text-sm text-blue-700">Protein</div>
              </div>
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">{recipe.nutrition.carbs}</div>
                <div className="text-sm text-yellow-700">Carbs</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{recipe.nutrition.fat}</div>
                <div className="text-sm text-purple-700">Fat</div>
              </div>
            </div>
          </div>
        )}

        {/* Tips */}
        {recipe.tips && (
          <div className="mb-4 bg-amber-50 border border-amber-200 rounded-lg p-4">
            <h4 className="font-semibold text-amber-800 mb-2 flex items-center">
              <span className="mr-2">💡</span>
              Chef's Tips
            </h4>
            <p className="text-amber-700 text-sm">{recipe.tips}</p>
          </div>
        )}

        {/* Cookbook Context (Debug Info) */}
        {recipe.cookbookInspired && recipe.cookbookContext && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-800 mb-2 flex items-center">
              <span className="mr-2">📚</span>
              Cookbook Inspiration
            </h4>
            <div className="text-blue-700 text-sm space-y-2">
              <p>
                <strong>Sources:</strong> {recipe.cookbookContext.sources ? recipe.cookbookContext.sources.join(', ') : 'Sample cookbooks'}
              </p>
              <p>
                <strong>Relevant Recipes:</strong> {recipe.cookbookContext.relevantRecipes} similar recipes found
              </p>
              {recipe.cookbookContext.techniques && recipe.cookbookContext.techniques.length > 0 && (
                <p>
                  <strong>Cooking Techniques:</strong> {recipe.cookbookContext.techniques.join(', ')}
                </p>
              )}
              {recipe.cookbookContext.flavors && recipe.cookbookContext.flavors.length > 0 && (
                <p>
                  <strong>Flavor Profiles:</strong> {recipe.cookbookContext.flavors.join(', ')}
                </p>
              )}
              <p className="text-xs text-blue-600 italic mt-2">
                This recipe was enhanced with knowledge from your cookbook collection
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipeCard;