import React from 'react';
import { useApp } from '../../contexts/AppContext';
import MealSlot from './MealSlot';

const WeeklyCalendar = ({ weekStart, onRecipeSelect, onRecipeRemove }) => {
  const { state } = useApp();
  
  const mealTypes = ['breakfast', 'lunch', 'dinner'];
  
  // Generate array of dates for the week
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return date;
  });

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  const formatDate = (date) => {
    return `${dayNames[date.getDay()]}, ${monthNames[date.getMonth()]} ${date.getDate()}`;
  };

  const getDateKey = (date) => {
    return date.toISOString().split('T')[0];
  };

  const getMealForSlot = (date, mealType) => {
    const dateKey = getDateKey(date);
    return state.mealPlan.meals[dateKey]?.[mealType] || null;
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isPastDate = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    return compareDate < today;
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Calendar Header */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-4 text-white">
        <h2 className="text-xl font-bold">Weekly Meal Plan</h2>
        <p className="text-primary-100 text-sm">
          {formatDate(weekDays[0])} - {formatDate(weekDays[6])}
        </p>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Day Headers */}
          <div className="grid grid-cols-8 border-b border-gray-200">
            <div className="p-4 bg-gray-50 font-medium text-gray-700 text-center">
              Meal Type
            </div>
            {weekDays.map((date, index) => (
              <div 
                key={index}
                className={`p-4 text-center border-l border-gray-200 ${
                  isToday(date) 
                    ? 'bg-primary-50 text-primary-700 font-semibold' 
                    : isPastDate(date)
                      ? 'bg-gray-50 text-gray-500'
                      : 'bg-white text-gray-700'
                }`}
              >
                <div className="text-sm font-medium">
                  {dayNames[date.getDay()]}
                </div>
                <div className={`text-lg ${isToday(date) ? 'font-bold' : ''}`}>
                  {date.getDate()}
                </div>
                <div className="text-xs text-gray-500">
                  {monthNames[date.getMonth()]}
                </div>
              </div>
            ))}
          </div>

          {/* Meal Rows */}
          {mealTypes.map((mealType) => (
            <div key={mealType} className="grid grid-cols-8 border-b border-gray-200 last:border-b-0">
              {/* Meal Type Label */}
              <div className="p-4 bg-gray-50 border-r border-gray-200 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl mb-1">
                    {mealType === 'breakfast' && '🍳'}
                    {mealType === 'lunch' && '🥗'}
                    {mealType === 'dinner' && '🍽️'}
                  </div>
                  <div className="text-sm font-medium text-gray-700 capitalize">
                    {mealType}
                  </div>
                </div>
              </div>

              {/* Meal Slots for Each Day */}
              {weekDays.map((date, dayIndex) => (
                <div 
                  key={dayIndex}
                  className={`p-2 border-l border-gray-200 ${
                    isPastDate(date) ? 'bg-gray-25 opacity-60' : ''
                  }`}
                >
                  <MealSlot
                    date={date}
                    mealType={mealType}
                    recipe={getMealForSlot(date, mealType)}
                    onRecipeSelect={onRecipeSelect}
                    onRecipeRemove={onRecipeRemove}
                    className={`h-[140px] ${
                      isPastDate(date) ? 'pointer-events-none' : ''
                    }`}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Calendar Footer with Stats */}
      <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-lg font-semibold text-primary-600">
              {Object.values(state.mealPlan.meals).reduce((total, dayMeals) => {
                return total + Object.values(dayMeals).filter(meal => meal !== null).length;
              }, 0)}
            </div>
            <div className="text-sm text-gray-600">Planned Meals</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-green-600">
              {Math.round(
                Object.values(state.mealPlan.meals).reduce((total, dayMeals) => {
                  return total + Object.values(dayMeals).reduce((dayTotal, meal) => {
                    return dayTotal + (meal?.nutrition?.calories || 0);
                  }, 0);
                }, 0) / 7
              )}
            </div>
            <div className="text-sm text-gray-600">Avg Daily Calories</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-blue-600">
              {weekDays.filter(date => {
                const dateKey = getDateKey(date);
                const dayMeals = state.mealPlan.meals[dateKey];
                return dayMeals && Object.values(dayMeals).some(meal => meal !== null);
              }).length}
            </div>
            <div className="text-sm text-gray-600">Days Planned</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-purple-600">
              {new Set(
                Object.values(state.mealPlan.meals)
                  .flatMap(dayMeals => Object.values(dayMeals))
                  .filter(meal => meal !== null)
                  .map(meal => meal.id)
              ).size}
            </div>
            <div className="text-sm text-gray-600">Unique Recipes</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyCalendar;