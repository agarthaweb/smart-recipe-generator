import React from 'react';
import IngredientItem from './IngredientItem';
import { getCategoryInfo } from '../../utils/shoppingListUtils';

const ShoppingCategory = ({ category, items, onToggleItem }) => {
  const categoryInfo = getCategoryInfo(category);
  const totalItems = items.length;
  const checkedItems = items.filter(item => item.checked).length;
  const completionPercentage = totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0;

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="mb-8">
      {/* Category Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <span className="text-2xl mr-3">{categoryInfo.icon}</span>
          <div>
            <h3 className="text-xl font-semibold text-gray-800">
              {categoryInfo.name}
            </h3>
            <div className="text-sm text-gray-500">
              {checkedItems} of {totalItems} items completed
            </div>
          </div>
        </div>
        
        {/* Progress Badge */}
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${categoryInfo.color}`}>
          {completionPercentage}%
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
        <div 
          className={`h-2 rounded-full transition-all duration-300 ${
            completionPercentage === 100 ? 'bg-green-500' : 'bg-blue-500'
          }`}
          style={{ width: `${completionPercentage}%` }}
        />
      </div>

      {/* Items List */}
      <div className="space-y-2">
        {items.map(item => (
          <IngredientItem
            key={item.id}
            item={item}
            onToggle={onToggleItem}
          />
        ))}
      </div>
    </div>
  );
};

export default ShoppingCategory;