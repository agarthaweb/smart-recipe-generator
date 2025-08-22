import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';

const IngredientItem = ({ item }) => {
  const { dispatch } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [editValues, setEditValues] = useState({
    amount: item.amount || '',
    item: item.item || '',
    notes: item.notes || ''
  });

  const handleToggleChecked = () => {
    dispatch({ 
      type: 'TOGGLE_SHOPPING_ITEM', 
      payload: item.id 
    });
  };

  const handleRemove = () => {
    dispatch({ 
      type: 'REMOVE_SHOPPING_ITEM', 
      payload: item.id 
    });
  };

  const handleEdit = () => {
    if (isEditing) {
      // Save changes
      dispatch({
        type: 'UPDATE_SHOPPING_ITEM',
        payload: {
          id: item.id,
          updates: editValues
        }
      });
    }
    setIsEditing(!isEditing);
  };

  const handleInputChange = (field, value) => {
    setEditValues(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className={`flex items-center p-3 bg-white rounded-lg border transition-all duration-200 ${
      item.checked 
        ? 'opacity-60 bg-gray-50 border-gray-200' 
        : 'hover:shadow-md border-gray-100 hover:border-gray-200'
    }`}>
      {/* Checkbox */}
      <button
        onClick={handleToggleChecked}
        className={`flex-shrink-0 w-5 h-5 rounded border-2 mr-3 transition-colors ${
          item.checked
            ? 'bg-green-500 border-green-500 text-white'
            : 'border-gray-300 hover:border-green-400'
        }`}
      >
        {item.checked && (
          <svg className="w-3 h-3 mx-auto mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        )}
      </button>

      {/* Item Content */}
      <div className={`flex-grow ${item.checked ? 'line-through text-gray-500' : 'text-gray-800'}`}>
        {isEditing ? (
          <div className="space-y-2">
            <div className="flex space-x-2">
              <input
                type="text"
                value={editValues.amount}
                onChange={(e) => handleInputChange('amount', e.target.value)}
                className="w-20 px-2 py-1 text-sm border border-gray-300 rounded"
                placeholder="Amount"
              />
              <input
                type="text"
                value={editValues.item}
                onChange={(e) => handleInputChange('item', e.target.value)}
                className="flex-grow px-2 py-1 text-sm border border-gray-300 rounded"
                placeholder="Item name"
              />
            </div>
            <input
              type="text"
              value={editValues.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded"
              placeholder="Notes (optional)"
            />
          </div>
        ) : (
          <div>
            <div className="flex items-center">
              <span className="font-medium">
                {item.amount && `${item.amount} ${item.unit || ''} `}
                {item.item}
              </span>
            </div>
            {item.notes && (
              <div className="text-sm text-gray-500 mt-1">
                {item.notes}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-1 ml-3">
        <button
          onClick={handleEdit}
          className={`p-1.5 rounded transition-colors ${
            isEditing
              ? 'bg-green-100 text-green-600 hover:bg-green-200'
              : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'
          }`}
          title={isEditing ? 'Save changes' : 'Edit item'}
        >
          {isEditing ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          )}
        </button>

        <button
          onClick={handleRemove}
          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
          title="Remove item"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default IngredientItem;