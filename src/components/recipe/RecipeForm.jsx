import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { generateRecipe } from '../../services/claudeApi';

const RecipeForm = () => {
  const { state, dispatch } = useApp();
  const [formData, setFormData] = useState({
    ingredients: '',
    dietaryRestrictions: [],
    cuisineType: '',
    cookingTime: '',
    servings: 4,
    difficulty: 'medium'
  });

  const dietaryOptions = [
    'vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'keto', 
    'paleo', 'low-carb', 'nut-free', 'soy-free', 'pescatarian'
  ];

  const cuisineOptions = [
    'Italian', 'Mexican', 'Asian', 'Mediterranean', 'Indian', 
    'French', 'American', 'Thai', 'Japanese', 'Middle Eastern'
  ];

  const timeOptions = [
    { value: '', label: 'Any time' },
    { value: '15 minutes', label: 'Quick (15 min)' },
    { value: '30 minutes', label: 'Medium (30 min)' },
    { value: '1 hour', label: 'Long (1 hour)' },
    { value: '2+ hours', label: 'Extended (2+ hours)' }
  ];

  const difficultyOptions = [
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDietaryChange = (restriction) => {
    setFormData(prev => ({
      ...prev,
      dietaryRestrictions: prev.dietaryRestrictions.includes(restriction)
        ? prev.dietaryRestrictions.filter(r => r !== restriction)
        : [...prev.dietaryRestrictions, restriction]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.ingredients.trim()) {
      dispatch({ type: 'SET_ERROR', payload: 'Please enter some ingredients' });
      return;
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });

    try {
      const ingredients = formData.ingredients
        .split(',')
        .map(ingredient => ingredient.trim())
        .filter(ingredient => ingredient.length > 0);

      const preferences = {
        dietaryRestrictions: formData.dietaryRestrictions,
        cuisineType: formData.cuisineType,
        cookingTime: formData.cookingTime,
        servings: parseInt(formData.servings),
        difficulty: formData.difficulty
      };

      const recipe = await generateRecipe(ingredients, preferences);
      dispatch({ type: 'ADD_RECIPE', payload: recipe });
      dispatch({ type: 'SET_LOADING', payload: false });
      
      // Clear form after successful generation
      setFormData({
        ingredients: '',
        dietaryRestrictions: [],
        cuisineType: '',
        cookingTime: '',
        servings: 4,
        difficulty: 'medium'
      });
      
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        🥘 Generate a Recipe
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Ingredients Input */}
        <div>
          <label htmlFor="ingredients" className="block text-sm font-medium text-gray-700 mb-2">
            Ingredients (comma separated) *
          </label>
          <textarea
            id="ingredients"
            name="ingredients"
            value={formData.ingredients}
            onChange={handleInputChange}
            placeholder="e.g., chicken breast, tomatoes, onions, garlic, rice"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            rows={3}
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Enter the ingredients you have available, separated by commas
          </p>
        </div>

        {/* Dietary Restrictions */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Dietary Restrictions
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {dietaryOptions.map(option => (
              <label key={option} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.dietaryRestrictions.includes(option)}
                  onChange={() => handleDietaryChange(option)}
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-sm text-gray-700 capitalize">{option}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Two-column layout for remaining options */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Cuisine Type */}
          <div>
            <label htmlFor="cuisineType" className="block text-sm font-medium text-gray-700 mb-2">
              Cuisine Type
            </label>
            <select
              id="cuisineType"
              name="cuisineType"
              value={formData.cuisineType}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Any cuisine</option>
              {cuisineOptions.map(cuisine => (
                <option key={cuisine} value={cuisine}>{cuisine}</option>
              ))}
            </select>
          </div>

          {/* Cooking Time */}
          <div>
            <label htmlFor="cookingTime" className="block text-sm font-medium text-gray-700 mb-2">
              Cooking Time
            </label>
            <select
              id="cookingTime"
              name="cookingTime"
              value={formData.cookingTime}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {timeOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>

          {/* Servings */}
          <div>
            <label htmlFor="servings" className="block text-sm font-medium text-gray-700 mb-2">
              Servings
            </label>
            <input
              type="number"
              id="servings"
              name="servings"
              value={formData.servings}
              onChange={handleInputChange}
              min="1"
              max="12"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Difficulty */}
          <div>
            <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-2">
              Difficulty Level
            </label>
            <select
              id="difficulty"
              name="difficulty"
              value={formData.difficulty}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {difficultyOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Error Display */}
        {state.ui.error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-sm">
              <span className="font-medium">Error:</span> {state.ui.error}
            </p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={state.ui.isLoading}
          className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
        >
          {state.ui.isLoading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Generating Recipe...</span>
            </>
          ) : (
            <>
              <span>🎯</span>
              <span>Generate Recipe</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default RecipeForm;