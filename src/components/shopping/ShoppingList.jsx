import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import ShoppingCategory from './ShoppingCategory';
import { 
  groupIngredientsByCategory, 
  getShoppingListStats,
  exportShoppingListAsText,
  extractIngredientsFromRecipes,
  consolidateIngredients
} from '../../utils/shoppingListUtils';

const ShoppingList = () => {
  const { state, dispatch } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({ item: '', amount: '', unit: '', category: 'other' });

  const shoppingItems = state.shoppingList.items || [];
  const groupedItems = groupIngredientsByCategory(shoppingItems);
  const stats = getShoppingListStats(shoppingItems);

  const handleGenerateFromRecipes = () => {
    if (state.recipes.length === 0) {
      alert('No recipes available. Generate some recipes first!');
      return;
    }

    dispatch({
      type: 'GENERATE_SHOPPING_LIST_FROM_RECIPES',
      payload: {
        recipes: state.recipes,
        extractIngredientsFromRecipes,
        consolidateIngredients
      }
    });
  };

  const handleGenerateFromMealPlan = () => {
    if (!state.mealPlan.meals || Object.keys(state.mealPlan.meals).length === 0) {
      alert('No meal plan available. Create a meal plan first!');
      return;
    }

    const { extractIngredientsFromMealPlan } = require('../../utils/shoppingListUtils');
    
    dispatch({
      type: 'GENERATE_SHOPPING_LIST_FROM_MEAL_PLAN',
      payload: {
        extractIngredientsFromMealPlan,
        consolidateIngredients
      }
    });
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItem.item.trim()) return;

    dispatch({
      type: 'ADD_SHOPPING_ITEM',
      payload: {
        ...newItem,
        item: newItem.item.trim()
      }
    });

    setNewItem({ item: '', amount: '', unit: '', category: 'other' });
    setShowAddForm(false);
  };

  const handleClearCompleted = () => {
    const uncheckedItems = shoppingItems.filter(item => !item.checked);
    dispatch({
      type: 'GENERATE_SHOPPING_LIST',
      payload: {
        ingredients: uncheckedItems,
        consolidateIngredients: null // Skip consolidation since items are already processed
      }
    });
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear the entire shopping list?')) {
      dispatch({ type: 'CLEAR_SHOPPING_LIST' });
    }
  };

  const handleExport = () => {
    const exportText = exportShoppingListAsText(shoppingItems);
    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shopping-list-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleToggleItem = (itemId) => {
    dispatch({ type: 'TOGGLE_SHOPPING_ITEM', payload: itemId });
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <span className="mr-3">🛒</span>
              Shopping List
            </h1>
            <p className="text-gray-600 mt-2">
              Organize your grocery shopping with smart categorization
            </p>
          </div>
          
          {/* Stats Badge */}
          {stats.total > 0 && (
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.completionPercentage}%</div>
              <div className="text-sm text-blue-700">Complete</div>
              <div className="text-xs text-gray-600 mt-1">
                {stats.checked} of {stats.total} items
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleGenerateFromRecipes}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <span className="mr-2">📝</span>
            From Recipes ({state.recipes.length})
          </button>
          
          <button
            onClick={handleGenerateFromMealPlan}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <span className="mr-2">📅</span>
            From Meal Plan
          </button>
          
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <span className="mr-2">➕</span>
            Add Item
          </button>

          {stats.total > 0 && (
            <>
              <button
                onClick={handleExport}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
              >
                <span className="mr-2">📤</span>
                Export
              </button>

              {stats.checked > 0 && (
                <button
                  onClick={handleClearCompleted}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
                >
                  <span className="mr-2">✓</span>
                  Clear Completed
                </button>
              )}

              <button
                onClick={handleClearAll}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
              >
                <span className="mr-2">🗑️</span>
                Clear All
              </button>
            </>
          )}
        </div>
      </div>

      {/* Add Item Form */}
      {showAddForm && (
        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
          <h3 className="text-lg font-semibold mb-4">Add New Item</h3>
          <form onSubmit={handleAddItem} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Item name"
              value={newItem.item}
              onChange={(e) => setNewItem({ ...newItem, item: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            <input
              type="text"
              placeholder="Amount"
              value={newItem.amount}
              onChange={(e) => setNewItem({ ...newItem, amount: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="text"
              placeholder="Unit"
              value={newItem.unit}
              onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="flex space-x-2">
              <select
                value={newItem.category}
                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                className="flex-grow px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="produce">🥬 Produce</option>
                <option value="dairy">🥛 Dairy</option>
                <option value="meat-seafood">🥩 Meat & Seafood</option>
                <option value="pantry">🥫 Pantry</option>
                <option value="bakery">🍞 Bakery</option>
                <option value="frozen">🧊 Frozen</option>
                <option value="other">📦 Other</option>
              </select>
              <button
                type="submit"
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Add
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Shopping List Content */}
      {stats.total === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🛒</div>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">Your shopping list is empty</h3>
          <p className="text-gray-500 mb-6">
            Generate a shopping list from your recipes or meal plan, or add items manually.
          </p>
          <div className="space-x-3">
            <button
              onClick={handleGenerateFromRecipes}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors"
            >
              Generate from Recipes
            </button>
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded-lg transition-colors"
            >
              Add Items Manually
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Overall Progress */}
          <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-800">Shopping Progress</h3>
              <div className="text-sm text-gray-600">
                {stats.categories} categories • {stats.total} items
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className={`h-3 rounded-full transition-all duration-500 ${
                  stats.completionPercentage === 100 ? 'bg-green-500' : 'bg-blue-500'
                }`}
                style={{ width: `${stats.completionPercentage}%` }}
              />
            </div>
          </div>

          {/* Categories */}
          {Object.entries(groupedItems).map(([category, items]) => (
            <ShoppingCategory
              key={category}
              category={category}
              items={items}
              onToggleItem={handleToggleItem}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ShoppingList;