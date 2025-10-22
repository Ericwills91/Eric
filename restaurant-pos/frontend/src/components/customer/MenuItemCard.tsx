import React, { useState } from 'react';
import { MenuItem } from '../../types';
import { useAppDispatch } from '../../store';
import { addToCart } from '../../store/slices/cartSlice';
import toast from 'react-hot-toast';
import MenuItemModal from './MenuItemModal';

interface MenuItemCardProps {
  menuItem: MenuItem;
}

const MenuItemCard: React.FC<MenuItemCardProps> = ({ menuItem }) => {
  const dispatch = useAppDispatch();
  const [showModal, setShowModal] = useState(false);

  const handleQuickAdd = () => {
    if (!menuItem.isAvailable) {
      toast.error('This item is currently unavailable');
      return;
    }

    dispatch(addToCart({
      menuItem,
      quantity: 1,
      modifiers: [],
    }));

    toast.success(`${menuItem.name} added to cart`);
  };

  const handleCustomize = () => {
    if (!menuItem.isAvailable) {
      toast.error('This item is currently unavailable');
      return;
    }
    setShowModal(true);
  };

  const getSpicyLevelIndicator = (level: number) => {
    if (level === 0) return null;
    return (
      <div className="flex items-center">
        {Array.from({ length: level }, (_, i) => (
          <span key={i} className="text-red-500 text-sm">🌶️</span>
        ))}
      </div>
    );
  };

  const getDietaryBadges = (dietary: string[]) => {
    const badgeColors: { [key: string]: string } = {
      vegetarian: 'bg-green-100 text-green-800',
      vegan: 'bg-green-100 text-green-800',
      'gluten-free': 'bg-blue-100 text-blue-800',
      'dairy-free': 'bg-purple-100 text-purple-800',
      keto: 'bg-orange-100 text-orange-800',
      'low-carb': 'bg-yellow-100 text-yellow-800',
    };

    return dietary.slice(0, 2).map((diet) => (
      <span
        key={diet}
        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
          badgeColors[diet] || 'bg-gray-100 text-gray-800'
        }`}
      >
        {diet}
      </span>
    ));
  };

  const displayPrice = menuItem.discountedPrice || menuItem.price;
  const hasDiscount = menuItem.discountPercentage > 0;

  return (
    <>
      <div className={`card overflow-hidden transition-all duration-200 hover:shadow-lg ${
        !menuItem.isAvailable ? 'opacity-60' : ''
      }`}>
        {/* Image */}
        <div className="relative h-48 bg-gray-200 dark:bg-gray-700">
          {menuItem.image ? (
            <img
              src={menuItem.image}
              alt={menuItem.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg
                className="w-12 h-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
          )}
          
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {menuItem.isSpecial && (
              <span className="badge bg-red-100 text-red-800">Special</span>
            )}
            {hasDiscount && (
              <span className="badge bg-green-100 text-green-800">
                {menuItem.discountPercentage}% OFF
              </span>
            )}
            {!menuItem.isAvailable && (
              <span className="badge bg-gray-100 text-gray-800">Unavailable</span>
            )}
          </div>

          {/* Rating */}
          {menuItem.ratings.count > 0 && (
            <div className="absolute top-2 right-2 bg-white dark:bg-gray-800 rounded-full px-2 py-1 flex items-center">
              <svg className="w-4 h-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {menuItem.ratings.average.toFixed(1)}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Header */}
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-1">
              {menuItem.name}
            </h3>
            <div className="flex items-center space-x-1 ml-2">
              {getSpicyLevelIndicator(menuItem.spicyLevel)}
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
            {menuItem.description}
          </p>

          {/* Dietary badges */}
          {menuItem.dietary.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {getDietaryBadges(menuItem.dietary)}
            </div>
          )}

          {/* Price and prep time */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                ${displayPrice.toFixed(2)}
              </span>
              {hasDiscount && (
                <span className="text-sm text-gray-500 line-through">
                  ${menuItem.price.toFixed(2)}
                </span>
              )}
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {menuItem.preparationTime} min
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex space-x-2">
            <button
              onClick={handleQuickAdd}
              disabled={!menuItem.isAvailable}
              className="flex-1 btn btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Quick Add
            </button>
            <button
              onClick={handleCustomize}
              disabled={!menuItem.isAvailable}
              className="flex-1 btn btn-secondary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Customize
            </button>
          </div>

          {/* Additional info */}
          {menuItem.calories && (
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 text-center">
              {menuItem.calories} calories
            </div>
          )}
        </div>
      </div>

      {/* Customization Modal */}
      {showModal && (
        <MenuItemModal
          menuItem={menuItem}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
};

export default MenuItemCard;