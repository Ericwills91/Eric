import React, { useState, useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  Bars3Icon,
  XMarkIcon,
  ShoppingCartIcon,
  ClipboardDocumentListIcon,
  ListBulletIcon,
  HandRaisedIcon,
  CreditCardIcon,
} from '@heroicons/react/24/outline';
import { useAppSelector, useAppDispatch } from '../../hooks';
import { toggleTheme } from '../../store/slices/themeSlice';

interface CustomerLayoutProps {
  children: React.ReactNode;
}

const CustomerLayout: React.FC<CustomerLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { tableId } = useParams<{ tableId: string }>();
  const dispatch = useAppDispatch();
  
  const { itemCount, total } = useAppSelector((state) => state.cart);
  const { currentTable } = useAppSelector((state) => state.tables);
  const { isDark } = useAppSelector((state) => state.theme);

  const navigation = [
    { name: 'Menu', href: `/customer/${tableId}/menu`, icon: ClipboardDocumentListIcon },
    { name: 'Cart', href: `/customer/${tableId}/cart`, icon: ShoppingCartIcon, badge: itemCount },
    { name: 'Orders', href: `/customer/${tableId}/orders`, icon: ListBulletIcon },
  ];

  const handleAssistance = () => {
    // This will be implemented with socket functionality
    console.log('Request assistance');
  };

  const handleBillRequest = () => {
    // This will be implemented with socket functionality
    console.log('Request bill');
  };

  const handleThemeToggle = () => {
    dispatch(toggleTheme());
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-lg transform ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex items-center justify-between h-16 px-6 bg-primary-600">
          <div className="text-white">
            <h1 className="text-lg font-bold">Table {currentTable?.tableNumber}</h1>
            <p className="text-sm text-primary-200">{currentTable?.location}</p>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white hover:text-gray-200"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <nav className="mt-8">
          <div className="px-4 space-y-2">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                      : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <div className="flex items-center">
                    <item.icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </div>
                  {item.badge && item.badge > 0 && (
                    <span className="bg-primary-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Action buttons */}
        <div className="absolute bottom-0 left-0 right-0 p-4 space-y-3 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleAssistance}
            className="w-full flex items-center justify-center px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
          >
            <HandRaisedIcon className="h-5 w-5 mr-2" />
            Need Help?
          </button>
          
          <button
            onClick={handleBillRequest}
            className="w-full flex items-center justify-center px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            <CreditCardIcon className="h-5 w-5 mr-2" />
            Request Bill
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        {/* Top bar */}
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300"
              >
                <Bars3Icon className="h-6 w-6" />
              </button>
              <h2 className="ml-4 lg:ml-0 text-xl font-semibold text-gray-900 dark:text-white">
                {navigation.find(item => item.href === location.pathname)?.name || 'Menu'}
              </h2>
            </div>

            <div className="flex items-center space-x-4">
              {/* Cart summary */}
              {itemCount > 0 && (
                <Link
                  to={`/customer/${tableId}/cart`}
                  className="flex items-center space-x-2 bg-primary-100 text-primary-700 px-3 py-2 rounded-lg hover:bg-primary-200 transition-colors"
                >
                  <ShoppingCartIcon className="h-5 w-5" />
                  <span className="font-medium">{itemCount} items</span>
                  <span className="font-bold">${total.toFixed(2)}</span>
                </Link>
              )}

              {/* Theme toggle */}
              <button
                onClick={handleThemeToggle}
                className="text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300 p-2 rounded-lg"
              >
                {isDark ? '☀️' : '🌙'}
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900">
          <div className="p-4 lg:p-6">
            {children}
          </div>
        </main>
      </div>

      {/* Sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default CustomerLayout;