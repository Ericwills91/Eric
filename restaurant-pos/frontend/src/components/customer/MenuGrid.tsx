import React from 'react';
import { MenuItem } from '../../types';
import MenuItemCard from './MenuItemCard';

interface MenuGridProps {
  menuItems: MenuItem[];
}

const MenuGrid: React.FC<MenuGridProps> = ({ menuItems }) => {
  if (menuItems.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500 dark:text-gray-400">
          <svg
            className="mx-auto h-12 w-12 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.009-5.824-2.563M15 9.34c-.665-.86-1.457-1.34-2.328-1.34s-1.663.48-2.328 1.34A4.001 4.001 0 0112 13a4.001 4.001 0 011.672-3.66z"
            />
          </svg>
          <h3 className="text-lg font-medium mb-2">No menu items found</h3>
          <p className="text-sm">Try adjusting your search or category filter</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {menuItems.map((item) => (
        <MenuItemCard key={item._id} menuItem={item} />
      ))}
    </div>
  );
};

export default MenuGrid;