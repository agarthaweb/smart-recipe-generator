import React from 'react';
import { useApp } from '../../contexts/AppContext';

const MealSlot = ({ 
  date, 
  mealType, 
  recipe, 
  onRecipeSelect, 
  onRecipeRemove,
  className = '' 
}) => {
  const { state } = useApp();
  
  const mealTypeConfig = {
    breakfast: { icon: '🍳', label: 'Breakfast', color: 'bg-orange-50 border-orange-200' },
    lunch: { icon: '🥗', label: 'Lunch', color: 'bg-green-50 border-green-200' },
    dinner: { icon: '🍽️', label: 'Dinner', color: 'bg-blue-50 border-blue-200' },
    snack: { icon: '🍎', label: 'Snack', color: 'bg-purple-50 border-purple-200' }
  };

  const config = mealTypeConfig[mealType] || mealTypeConfig.breakfast;

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const recipeId = e.dataTransfer.getData('text/plain');
    const droppedRecipe = state.recipes.find(r => r.id === recipeId);
    
    if (droppedRecipe && onRecipeSelect) {
      onRecipeSelect(date, mealType, droppedRecipe);
    }
  };

  const handleRecipeClick = () => {
    if (recipe) {
      // Show recipe details or open in modal (future enhancement)
      console.log('Recipe clicked:', recipe.name);
    }
  };

  const handleRemoveClick = (e) => {
    e.stopPropagation();
    if (onRecipeRemove) {
      onRecipeRemove(date, mealType);
    }
  };

  return (
    <div
      className={`
        min-h-[120px] border-2 border-dashed rounded-lg p-3 transition-all duration-200
        ${recipe ? 'border-solid bg-white shadow-sm hover:shadow-md' : config.color}
        ${className}
      `}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleRecipeClick}
    >
      {/* Meal Type Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="text-lg">{config.icon}</span>
          <span className="text-sm font-medium text-gray-700">{config.label}</span>
        </div>
        {recipe && (
          <button
            onClick={handleRemoveClick}
            className="text-gray-400 hover:text-red-500 transition-colors text-sm"
            title="Remove meal"
          >
            ✕
          </button>
        )}
      </div>

      {/* Recipe Content or Empty State */}
      {recipe ? (
        <div className="cursor-pointer">
          <h4 className="font-semibold text-gray-800 text-sm mb-1 line-clamp-2">
            {recipe.name}
          </h4>
          
          <div className="flex items-center space-x-3 text-xs text-gray-600 mb-2">
            <span className="flex items-center">
              <span className="mr-1">⏱️</span>
              {recipe.cookingTime}
            </span>
            <span className="flex items-center">
              <span className="mr-1">👥</span>
              {recipe.servings}
            </span>
          </div>

          {/* Recipe Tags */}
          {recipe.tags && recipe.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {recipe.tags.slice(0, 2).map((tag, index) => (
                <span 
                  key={index}
                  className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs"
                >
                  {tag}
                </span>
              ))}
              {recipe.tags.length > 2 && (
                <span className="text-xs text-gray-500">
                  +{recipe.tags.length - 2} more
                </span>
              )}
            </div>
          )}

          {/* Nutrition Preview */}
          {recipe.nutrition && (
            <div className="mt-2 pt-2 border-t border-gray-100">
              <div className="grid grid-cols-2 gap-1 text-xs">
                <span className="text-gray-600">
                  {recipe.nutrition.calories} cal
                </span>
                <span className="text-gray-600">
                  {recipe.nutrition.protein} protein
                </span>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-gray-400 text-center">
          <div className="text-2xl mb-2">📋</div>
          <div className="text-xs">
            Drop a recipe here or
            <br />
            click to select
          </div>
        </div>
      )}
    </div>
  );
};

export default MealSlot;