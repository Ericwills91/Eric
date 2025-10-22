import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store';
import { fetchMenuItems, setFilters } from '../../store/slices/menuSlice';
import { fetchTable } from '../../store/slices/tableSlice';
import { setTableSession, setCustomerCount } from '../../store/slices/cartSlice';
import toast from 'react-hot-toast';
import MenuGrid from '../../components/customer/MenuGrid';
import CategoryFilter from '../../components/customer/CategoryFilter';
import Cart from '../../components/customer/Cart';
import OrderStatus from '../../components/customer/OrderStatus';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import socketService from '../../services/socketService';

const CustomerInterface: React.FC = () => {
  const { tableNumber } = useParams<{ tableNumber: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { items: menuItems, isLoading: menuLoading, categories } = useAppSelector((state) => state.menu);
  const { currentTable, isLoading: tableLoading } = useAppSelector((state) => state.tables);
  const { items: cartItems, total, tableNumber: cartTableNumber } = useAppSelector((state) => state.cart);

  const [showCart, setShowCart] = useState(false);
  const [showOrderStatus, setShowOrderStatus] = useState(false);
  const [isValidSession, setIsValidSession] = useState(false);

  const sessionId = searchParams.get('session');

  useEffect(() => {
    if (!tableNumber || !sessionId) {
      toast.error('Invalid table or session');
      navigate('/table-selection');
      return;
    }

    // Fetch table information
    dispatch(fetchTable(tableNumber));

    // Set table session in cart
    dispatch(setTableSession({ tableNumber, sessionId }));

    // Join table room for real-time updates
    socketService.joinTable(tableNumber);

    // Fetch menu items
    dispatch(fetchMenuItems({ available: true }));
  }, [dispatch, tableNumber, sessionId, navigate]);

  useEffect(() => {
    // Validate session when table data is loaded
    if (currentTable && sessionId) {
      const isValid = currentTable.currentSession.sessionId === sessionId && 
                     currentTable.status === 'occupied';
      
      setIsValidSession(isValid);
      
      if (!isValid) {
        toast.error('Invalid or expired session');
        navigate('/table-selection');
        return;
      }

      // Set customer count from table session
      if (currentTable.currentSession.customerCount) {
        dispatch(setCustomerCount(currentTable.currentSession.customerCount));
      }
    }
  }, [currentTable, sessionId, navigate, dispatch]);

  const handleCategoryFilter = (category: string | null) => {
    dispatch(setFilters({ category }));
    dispatch(fetchMenuItems({ category: category || undefined, available: true }));
  };

  const handleSearch = (search: string) => {
    dispatch(setFilters({ search }));
    dispatch(fetchMenuItems({ search: search || undefined, available: true }));
  };

  const handleRequestAssistance = (type: 'waiter' | 'bill' | 'complaint' | 'other', message?: string) => {
    if (!tableNumber) return;

    socketService.requestAssistance({
      tableNumber,
      requestType: type,
      message,
    });

    toast.success('Assistance request sent!');
  };

  if (tableLoading || menuLoading || !isValidSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Restaurant Info */}
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
              </div>
              <div className="ml-3">
                <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Restaurant Name
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Table {tableNumber} • {currentTable?.currentSession.customerCount} guests
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-4">
              {/* Order Status */}
              <button
                onClick={() => setShowOrderStatus(true)}
                className="p-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </button>

              {/* Assistance */}
              <div className="relative group">
                <button className="p-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M12 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="py-1">
                    <button
                      onClick={() => handleRequestAssistance('waiter')}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Call Waiter
                    </button>
                    <button
                      onClick={() => handleRequestAssistance('bill')}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Request Bill
                    </button>
                    <button
                      onClick={() => handleRequestAssistance('other', 'Need assistance')}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Other Help
                    </button>
                  </div>
                </div>
              </div>

              {/* Cart */}
              <button
                onClick={() => setShowCart(true)}
                className="relative p-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.293 2.293A1 1 0 004 16h16M7 13v4a2 2 0 002 2h6a2 2 0 002-2v-4" />
                </svg>
                {cartItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Menu Section */}
          <div className="flex-1">
            {/* Search and Filters */}
            <div className="mb-6">
              <div className="flex flex-col sm:flex-row gap-4 mb-4">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Search menu items..."
                    className="input"
                    onChange={(e) => handleSearch(e.target.value)}
                  />
                </div>
              </div>
              
              <CategoryFilter
                categories={categories}
                onCategorySelect={handleCategoryFilter}
              />
            </div>

            {/* Menu Grid */}
            <MenuGrid menuItems={menuItems} />
          </div>

          {/* Cart Summary (Desktop) */}
          <div className="hidden lg:block w-80">
            <div className="sticky top-6">
              <Cart />
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowCart(false)} />
          <div className="absolute right-0 top-0 h-full w-full max-w-sm bg-white dark:bg-gray-800 shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Your Order</h2>
              <button
                onClick={() => setShowCart(false)}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4">
              <Cart onClose={() => setShowCart(false)} />
            </div>
          </div>
        </div>
      )}

      {/* Order Status Modal */}
      {showOrderStatus && (
        <OrderStatus
          tableNumber={tableNumber!}
          sessionId={sessionId!}
          onClose={() => setShowOrderStatus(false)}
        />
      )}

      {/* Floating Cart Button (Mobile) */}
      {cartItems.length > 0 && (
        <div className="fixed bottom-4 right-4 lg:hidden">
          <button
            onClick={() => setShowCart(true)}
            className="bg-primary-600 hover:bg-primary-700 text-white rounded-full p-4 shadow-lg flex items-center space-x-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.293 2.293A1 1 0 004 16h16M7 13v4a2 2 0 002 2h6a2 2 0 002-2v-4" />
            </svg>
            <span className="font-medium">${total.toFixed(2)}</span>
            <span className="bg-white text-primary-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
              {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

export default CustomerInterface;