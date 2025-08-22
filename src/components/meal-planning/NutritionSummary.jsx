import React from 'react';
import { useApp } from '../../contexts/AppContext';

const NutritionSummary = ({ weekStart }) => {
  const { state } = useApp();

  // Generate array of dates for the week
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return date;
  });

  const getDateKey = (date) => {
    return date.toISOString().split('T')[0];
  };

  // Calculate nutrition totals for the week
  const calculateWeeklyNutrition = () => {
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let mealCount = 0;

    weekDays.forEach(date => {
      const dateKey = getDateKey(date);
      const dayMeals = state.mealPlan.meals[dateKey] || {};
      
      Object.values(dayMeals).forEach(meal => {
        if (meal && meal.nutrition) {
          totalCalories += meal.nutrition.calories || 0;
          // Extract numeric values from strings like "25g"
          totalProtein += parseFloat(meal.nutrition.protein) || 0;
          totalCarbs += parseFloat(meal.nutrition.carbs) || 0;
          totalFat += parseFloat(meal.nutrition.fat) || 0;
          mealCount++;
        }
      });
    });

    return {
      totalCalories: Math.round(totalCalories),
      totalProtein: Math.round(totalProtein),
      totalCarbs: Math.round(totalCarbs),
      totalFat: Math.round(totalFat),
      avgCaloriesPerDay: Math.round(totalCalories / 7),
      avgProteinPerDay: Math.round(totalProtein / 7),
      avgCarbsPerDay: Math.round(totalCarbs / 7),
      avgFatPerDay: Math.round(totalFat / 7),
      mealCount
    };
  };

  // Calculate daily nutrition for each day
  const getDailyNutrition = (date) => {
    const dateKey = getDateKey(date);
    const dayMeals = state.mealPlan.meals[dateKey] || {};
    
    let calories = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;

    Object.values(dayMeals).forEach(meal => {
      if (meal && meal.nutrition) {
        calories += meal.nutrition.calories || 0;
        protein += parseFloat(meal.nutrition.protein) || 0;
        carbs += parseFloat(meal.nutrition.carbs) || 0;
        fat += parseFloat(meal.nutrition.fat) || 0;
      }
    });

    return {
      calories: Math.round(calories),
      protein: Math.round(protein),
      carbs: Math.round(carbs),
      fat: Math.round(fat)
    };
  };

  const weeklyNutrition = calculateWeeklyNutrition();
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Recommended daily values for comparison
  const dailyRecommended = {
    calories: 2000,
    protein: 50,
    carbs: 250,
    fat: 65
  };

  const getProgressColor = (current, recommended) => {
    const percentage = (current / recommended) * 100;
    if (percentage < 50) return 'bg-red-500';
    if (percentage < 80) return 'bg-yellow-500';
    if (percentage <= 120) return 'bg-green-500';
    return 'bg-orange-500';
  };

  const getProgressPercentage = (current, recommended) => {
    return Math.min((current / recommended) * 100, 100);
  };

  if (weeklyNutrition.mealCount === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="text-4xl mb-4">📊</div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          No Nutrition Data
        </h3>
        <p className="text-gray-600">
          Plan some meals to see your weekly nutrition summary
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-blue-500 px-6 py-4 text-white">
        <h2 className="text-xl font-bold">Weekly Nutrition Summary</h2>
        <p className="text-green-100 text-sm">
          {weeklyNutrition.mealCount} meals planned
        </p>
      </div>

      <div className="p-6">
        {/* Weekly Totals */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Weekly Totals</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {weeklyNutrition.totalCalories.toLocaleString()}
              </div>
              <div className="text-sm text-green-700 font-medium">Total Calories</div>
              <div className="text-xs text-green-600 mt-1">
                {weeklyNutrition.avgCaloriesPerDay}/day avg
              </div>
            </div>
            
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {weeklyNutrition.totalProtein}g
              </div>
              <div className="text-sm text-blue-700 font-medium">Total Protein</div>
              <div className="text-xs text-blue-600 mt-1">
                {weeklyNutrition.avgProteinPerDay}g/day avg
              </div>
            </div>
            
            <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {weeklyNutrition.totalCarbs}g
              </div>
              <div className="text-sm text-yellow-700 font-medium">Total Carbs</div>
              <div className="text-xs text-yellow-600 mt-1">
                {weeklyNutrition.avgCarbsPerDay}g/day avg
              </div>
            </div>
            
            <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {weeklyNutrition.totalFat}g
              </div>
              <div className="text-sm text-purple-700 font-medium">Total Fat</div>
              <div className="text-xs text-purple-600 mt-1">
                {weeklyNutrition.avgFatPerDay}g/day avg
              </div>
            </div>
          </div>
        </div>

        {/* Daily Average vs Recommended */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Daily Average vs Recommended
          </h3>
          <div className="space-y-4">
            {/* Calories */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Calories</span>
                <span className="text-sm text-gray-600">
                  {weeklyNutrition.avgCaloriesPerDay} / {dailyRecommended.calories}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full ${getProgressColor(weeklyNutrition.avgCaloriesPerDay, dailyRecommended.calories)}`}
                  style={{
                    width: `${getProgressPercentage(weeklyNutrition.avgCaloriesPerDay, dailyRecommended.calories)}%`
                  }}
                ></div>
              </div>
            </div>

            {/* Protein */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Protein</span>
                <span className="text-sm text-gray-600">
                  {weeklyNutrition.avgProteinPerDay}g / {dailyRecommended.protein}g
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full ${getProgressColor(weeklyNutrition.avgProteinPerDay, dailyRecommended.protein)}`}
                  style={{
                    width: `${getProgressPercentage(weeklyNutrition.avgProteinPerDay, dailyRecommended.protein)}%`
                  }}
                ></div>
              </div>
            </div>

            {/* Carbs */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Carbohydrates</span>
                <span className="text-sm text-gray-600">
                  {weeklyNutrition.avgCarbsPerDay}g / {dailyRecommended.carbs}g
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full ${getProgressColor(weeklyNutrition.avgCarbsPerDay, dailyRecommended.carbs)}`}
                  style={{
                    width: `${getProgressPercentage(weeklyNutrition.avgCarbsPerDay, dailyRecommended.carbs)}%`
                  }}
                ></div>
              </div>
            </div>

            {/* Fat */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Fat</span>
                <span className="text-sm text-gray-600">
                  {weeklyNutrition.avgFatPerDay}g / {dailyRecommended.fat}g
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full ${getProgressColor(weeklyNutrition.avgFatPerDay, dailyRecommended.fat)}`}
                  style={{
                    width: `${getProgressPercentage(weeklyNutrition.avgFatPerDay, dailyRecommended.fat)}%`
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Breakdown */}
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Daily Breakdown</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Day</th>
                  <th className="text-center py-2 px-3 text-sm font-medium text-gray-700">Calories</th>
                  <th className="text-center py-2 px-3 text-sm font-medium text-gray-700">Protein</th>
                  <th className="text-center py-2 px-3 text-sm font-medium text-gray-700">Carbs</th>
                  <th className="text-center py-2 px-3 text-sm font-medium text-gray-700">Fat</th>
                </tr>
              </thead>
              <tbody>
                {weekDays.map((date, index) => {
                  const dailyNutrition = getDailyNutrition(date);
                  const isToday = date.toDateString() === new Date().toDateString();
                  
                  return (
                    <tr 
                      key={index}
                      className={`border-b border-gray-100 ${isToday ? 'bg-primary-50' : ''}`}
                    >
                      <td className="py-3 px-3">
                        <div className={`font-medium ${isToday ? 'text-primary-700' : 'text-gray-800'}`}>
                          {dayNames[index]}
                        </div>
                        <div className="text-xs text-gray-500">
                          {date.getMonth() + 1}/{date.getDate()}
                        </div>
                      </td>
                      <td className="text-center py-3 px-3 text-sm">
                        {dailyNutrition.calories || '-'}
                      </td>
                      <td className="text-center py-3 px-3 text-sm">
                        {dailyNutrition.protein ? `${dailyNutrition.protein}g` : '-'}
                      </td>
                      <td className="text-center py-3 px-3 text-sm">
                        {dailyNutrition.carbs ? `${dailyNutrition.carbs}g` : '-'}
                      </td>
                      <td className="text-center py-3 px-3 text-sm">
                        {dailyNutrition.fat ? `${dailyNutrition.fat}g` : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Nutrition Tips */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-4">
          <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
            <span className="mr-2">💡</span>
            Nutrition Tips
          </h4>
          <div className="text-sm text-gray-700 space-y-1">
            {weeklyNutrition.avgCaloriesPerDay < dailyRecommended.calories * 0.8 && (
              <p>• Consider adding more calorie-dense foods to meet your daily energy needs</p>
            )}
            {weeklyNutrition.avgProteinPerDay < dailyRecommended.protein * 0.8 && (
              <p>• Try to include more protein sources like lean meats, beans, or dairy</p>
            )}
            {weeklyNutrition.avgCaloriesPerDay > dailyRecommended.calories * 1.2 && (
              <p>• Consider lighter options or smaller portions to balance calorie intake</p>
            )}
            <p>• Aim for a variety of colorful vegetables and fruits throughout the week</p>
            <p>• Stay hydrated and consider your activity level when planning meals</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NutritionSummary;