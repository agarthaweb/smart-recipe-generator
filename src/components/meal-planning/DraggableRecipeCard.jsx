import React from 'react';
import { useApp } from '../../contexts/AppContext';

const DraggableRecipeCard = ({ recipe, className = '' }) => {
  const { state, dispatch } = useApp();
  
  if (!recipe) return null;

  const isFavorite = state.favoriteRecipes.some(r => r.id === recipe.id);

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', recipe.id);
    e.dataTransfer.effectAllowed = 'copy';
    
    // Add visual feedback during drag
    setTimeout(() => {
      e.target.classList.add('opacity-50');
    }, 0);
  };

  const handleDragEnd = (e) => {
    e.target.classList.remove('opacity-50');
  };

  const handleFavoriteToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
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

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`
        bg-white border border-gray-200 rounded-lg p-4 cursor-grab active:cursor-grabbing
        hover:shadow-md transition-all duration-200 hover:-translate-y-1
        ${className}
      `}
    >
      {/* Recipe Header */}
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 flex-1 mr-2">
          {recipe.name}
        </h3>
        <button
          onClick={handleFavoriteToggle}
          className={`text-lg transition-colors flex-shrink-0 ${
            isFavorite ? 'text-red-500 hover:text-red-600' : 'text-gray-300 hover:text-red-400'
          }`}
          title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          {isFavorite ? '❤️' : '🤍'}
        </button>
      </div>

      {/* Recipe Info */}
      <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
        <div className="flex items-center space-x-2">
          <span className="flex items-center">
            <span className="mr-1">⏱️</span>
            {recipe.cookingTime}
          </span>
          <span className="flex items-center">
            <span className="mr-1">👥</span>
            {recipe.servings}
          </span>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(recipe.difficulty)}`}>
          {recipe.difficulty?.charAt(0).toUpperCase() + recipe.difficulty?.slice(1)}
        </span>
      </div>

      {/* Recipe Tags */}
      {recipe.tags && recipe.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {recipe.tags.slice(0, 3).map((tag, index) => (
            <span 
              key={index}
              className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs"
            >
              {tag}
            </span>
          ))}
          {recipe.tags.length > 3 && (
            <span className="text-xs text-gray-500">
              +{recipe.tags.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Nutrition Info */}
      {recipe.nutrition && (
        <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50 rounded-lg p-2">
          <div className="text-center">
            <div className="font-semibold text-green-600">{recipe.nutrition.calories}</div>
            <div className="text-gray-600">calories</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-blue-600">{recipe.nutrition.protein}</div>
            <div className="text-gray-600">protein</div>
          </div>
        </div>
      )}

      {/* Drag Indicator */}
      <div className="mt-3 pt-2 border-t border-gray-100 text-center">
        <div className="text-xs text-gray-400 flex items-center justify-center space-x-1">
          <span>⋮⋮</span>
          <span>Drag to meal plan</span>
          <span>⋮⋮</span>
        </div>
      </div>
    </div>
  );
};

export default DraggableRecipeCard;