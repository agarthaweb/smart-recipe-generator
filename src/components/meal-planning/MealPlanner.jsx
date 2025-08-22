import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import WeeklyCalendar from './WeeklyCalendar';
import DraggableRecipeCard from './DraggableRecipeCard';
import LoadingSpinner from '../common/LoadingSpinner';

const MealPlanner = () => {
  const { state, dispatch } = useApp();
  const [currentWeek, setCurrentWeek] = useState(() => {
    // Start with current week (Sunday)
    const now = new Date();
    const sunday = new Date(now);
    sunday.setDate(now.getDate() - now.getDay());
    sunday.setHours(0, 0, 0, 0);
    return sunday;
  });
  const [selectedFilter, setSelectedFilter] = useState('all');

  // Week navigation
  const goToPreviousWeek = () => {
    const previousWeek = new Date(currentWeek);
    previousWeek.setDate(currentWeek.getDate() - 7);
    setCurrentWeek(previousWeek);
  };

  const goToNextWeek = () => {
    const nextWeek = new Date(currentWeek);
    nextWeek.setDate(currentWeek.getDate() + 7);
    setCurrentWeek(nextWeek);
  };

  const goToCurrentWeek = () => {
    const now = new Date();
    const sunday = new Date(now);
    sunday.setDate(now.getDate() - now.getDay());
    sunday.setHours(0, 0, 0, 0);
    setCurrentWeek(sunday);
  };

  // Recipe management
  const handleRecipeSelect = (date, mealType, recipe) => {
    dispatch({
      type: 'ADD_MEAL_TO_PLAN',
      payload: { date, mealType, recipe }
    });
  };

  const handleRecipeRemove = (date, mealType) => {
    dispatch({
      type: 'REMOVE_MEAL_FROM_PLAN',
      payload: { date, mealType }
    });
  };

  // Filter recipes
  const getFilteredRecipes = () => {
    switch (selectedFilter) {
      case 'favorites':
        return state.favoriteRecipes;
      case 'recent':
        return state.recentRecipes.slice(0, 10);
      case 'easy':
        return state.recipes.filter(r => r.difficulty === 'easy');
      case 'quick':
        return state.recipes.filter(r => 
          r.cookingTime && (
            r.cookingTime.includes('15') || 
            r.cookingTime.includes('30') ||
            r.cookingTime.toLowerCase().includes('quick')
          )
        );
      default:
        return state.recipes;
    }
  };

  const filteredRecipes = getFilteredRecipes();

  // Week display helpers
  const formatWeekRange = (weekStart) => {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    if (weekStart.getMonth() === weekEnd.getMonth()) {
      return `${monthNames[weekStart.getMonth()]} ${weekStart.getDate()} - ${weekEnd.getDate()}, ${weekStart.getFullYear()}`;
    } else {
      return `${monthNames[weekStart.getMonth()]} ${weekStart.getDate()} - ${monthNames[weekEnd.getMonth()]} ${weekEnd.getDate()}, ${weekStart.getFullYear()}`;
    }
  };

  const isCurrentWeek = () => {
    const now = new Date();
    const currentSunday = new Date(now);
    currentSunday.setDate(now.getDate() - now.getDay());
    currentSunday.setHours(0, 0, 0, 0);
    return currentWeek.getTime() === currentSunday.getTime();
  };

  if (state.recipes.length === 0) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="text-6xl mb-4">📅</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            No Recipes for Meal Planning
          </h2>
          <p className="text-gray-600 mb-6">
            You need to generate some recipes first before you can start meal planning.
            Create a few recipes and they'll appear here for you to drag and drop into your weekly plan.
          </p>
          <button
            onClick={() => dispatch({ type: 'SET_CURRENT_PAGE', payload: 'generate' })}
            className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Generate Your First Recipe
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          📅 Meal Planning
        </h1>
        <p className="text-gray-600">
          Drag and drop recipes to plan your weekly meals
        </p>
      </div>

      {/* Week Navigation */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between">
          <button
            onClick={goToPreviousWeek}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <span>←</span>
            <span>Previous Week</span>
          </button>

          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-800">
              {formatWeekRange(currentWeek)}
            </h2>
            {!isCurrentWeek() && (
              <button
                onClick={goToCurrentWeek}
                className="text-sm text-primary-600 hover:text-primary-700 mt-1"
              >
                Go to current week
              </button>
            )}
          </div>

          <button
            onClick={goToNextWeek}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <span>Next Week</span>
            <span>→</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid lg:grid-cols-4 gap-6">
        {/* Recipe Library */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-lg p-6 sticky top-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Recipe Library
            </h3>

            {/* Recipe Filters */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter Recipes
              </label>
              <select
                value={selectedFilter}
                onChange={(e) => setSelectedFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
              >
                <option value="all">All Recipes ({state.recipes.length})</option>
                <option value="favorites">Favorites ({state.favoriteRecipes.length})</option>
                <option value="recent">Recent ({Math.min(state.recentRecipes.length, 10)})</option>
                <option value="easy">Easy Recipes</option>
                <option value="quick">Quick Meals</option>
              </select>
            </div>

            {/* Recipe Cards */}
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {filteredRecipes.length > 0 ? (
                filteredRecipes.map((recipe) => (
                  <DraggableRecipeCard
                    key={recipe.id}
                    recipe={recipe}
                  />
                ))
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <div className="text-3xl mb-2">📭</div>
                  <p className="text-sm">No recipes match this filter</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Weekly Calendar */}
        <div className="lg:col-span-3">
          <WeeklyCalendar
            weekStart={currentWeek}
            onRecipeSelect={handleRecipeSelect}
            onRecipeRemove={handleRecipeRemove}
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          🚀 Quick Actions
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <div className="text-2xl mb-2">🎲</div>
            <div className="font-medium text-gray-800">Auto-Fill Week</div>
            <div className="text-sm text-gray-600">Randomly assign recipes to empty slots</div>
          </button>
          
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <div className="text-2xl mb-2">🛒</div>
            <div className="font-medium text-gray-800">Generate Shopping List</div>
            <div className="text-sm text-gray-600">Create list from planned meals</div>
          </button>
          
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <div className="text-2xl mb-2">📊</div>
            <div className="font-medium text-gray-800">Nutrition Summary</div>
            <div className="text-sm text-gray-600">View weekly nutrition breakdown</div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default MealPlanner;