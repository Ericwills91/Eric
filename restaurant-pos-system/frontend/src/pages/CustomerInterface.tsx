import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchMenuItems, fetchCategories, setSelectedCategory } from '../store/slices/menuSlice';
import { fetchTable } from '../store/slices/tableSlice';
import { createOrder, clearCart } from '../store/slices/orderSlice';
import { addToCart, removeFromCart, updateQuantity, clearCart as clearCartAction } from '../store/slices/cartSlice';
import { useTableSocket } from '../hooks/useSocket';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const CustomerInterface: React.FC = () => {
  const { tableId } = useParams<{ tableId: string }>();
  const dispatch = useAppDispatch();
  const { items: menuItems, categories, selectedCategory, loading: menuLoading } = useAppSelector((state) => state.menu);
  const { currentTable, loading: tableLoading } = useAppSelector((state) => state.table);
  const { items: cartItems, total, itemCount } = useAppSelector((state) => state.cart);
  const { loading: orderLoading } = useAppSelector((state) => state.order);

  const [showCart, setShowCart] = useState(false);
  const [customerNotes, setCustomerNotes] = useState('');

  useTableSocket(tableId || '');

  useEffect(() => {
    if (tableId) {
      dispatch(fetchTable(tableId));
      dispatch(fetchMenuItems());
      dispatch(fetchCategories());
    }
  }, [dispatch, tableId]);

  const filteredMenuItems = selectedCategory
    ? menuItems.filter(item => item.category === selectedCategory && item.isAvailable)
    : menuItems.filter(item => item.isAvailable);

  const handleAddToCart = (menuItem: any) => {
    dispatch(addToCart({
      menuItem,
      quantity: 1,
      modifiers: [],
      specialInstructions: '',
    }));
    toast.success(`${menuItem.name} added to cart`);
  };

  const handleRemoveFromCart = (index: number) => {
    dispatch(removeFromCart(index));
    toast.success('Item removed from cart');
  };

  const handleUpdateQuantity = (index: number, quantity: number) => {
    dispatch(updateQuantity({ index, quantity }));
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    if (!tableId) {
      toast.error('Table not found');
      return;
    }

    const orderData = {
      table: tableId,
      items: cartItems.map(item => ({
        menuItem: item.menuItem._id,
        quantity: item.quantity,
        modifiers: item.modifiers,
        specialInstructions: item.specialInstructions,
      })),
      customerNotes,
    };

    try {
      await dispatch(createOrder(orderData)).unwrap();
      dispatch(clearCartAction());
      setCustomerNotes('');
      setShowCart(false);
      toast.success('Order placed successfully!');
    } catch (error) {
      toast.error('Failed to place order');
    }
  };

  if (tableLoading || menuLoading) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  if (!currentTable) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Table not found</h2>
          <p className="text-gray-600">Please check your table number</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Table {currentTable.tableNumber}
              </h1>
              <p className="text-gray-600">Welcome! Browse our menu and place your order</p>
            </div>
            <button
              onClick={() => setShowCart(true)}
              className="relative bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
            >
              Cart ({itemCount})
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => dispatch(setSelectedCategory(null))}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                !selectedCategory
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => dispatch(setSelectedCategory(category))}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1).replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMenuItems.map((item) => (
            <div key={item._id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
                  <span className="text-lg font-bold text-primary-600">${item.price}</span>
                </div>
                {item.description && (
                  <p className="text-gray-600 text-sm mb-4">{item.description}</p>
                )}
                <div className="flex flex-wrap gap-1 mb-4">
                  {item.isVegetarian && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Vegetarian</span>
                  )}
                  {item.isVegan && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Vegan</span>
                  )}
                  {item.isSpicy && (
                    <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">Spicy</span>
                  )}
                </div>
                <button
                  onClick={() => handleAddToCart(item)}
                  className="w-full bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredMenuItems.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No items available in this category</p>
          </div>
        )}
      </div>

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Your Order</h2>
                <button
                  onClick={() => setShowCart(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-96">
              {cartItems.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Your cart is empty</p>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item, index) => (
                    <div key={index} className="flex items-center justify-between border-b pb-4">
                      <div className="flex-1">
                        <h3 className="font-medium">{item.menuItem.name}</h3>
                        <p className="text-sm text-gray-600">${item.price} x {item.quantity}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleUpdateQuantity(index, item.quantity - 1)}
                          className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                        >
                          -
                        </button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <button
                          onClick={() => handleUpdateQuantity(index, item.quantity + 1)}
                          className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                        >
                          +
                        </button>
                        <button
                          onClick={() => handleRemoveFromCart(index)}
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="p-6 border-t bg-gray-50">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-semibold">Total: ${total.toFixed(2)}</span>
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Special Instructions
                  </label>
                  <textarea
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    rows={3}
                    placeholder="Any special requests or notes..."
                  />
                </div>

                <button
                  onClick={handlePlaceOrder}
                  disabled={orderLoading}
                  className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {orderLoading ? <LoadingSpinner size="sm" /> : 'Place Order'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerInterface;