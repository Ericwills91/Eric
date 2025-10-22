import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getMenuItems } from '../redux/slices/menuSlice';
import { getTableByQR } from '../redux/slices/tableSlice';
import { addToCart, removeFromCart, updateQuantity, clearCart } from '../redux/slices/cartSlice';
import { createOrder } from '../redux/slices/orderSlice';
import { toggleTheme } from '../redux/slices/themeSlice';
import socketService from '../utils/socket';
import toast from 'react-hot-toast';
import {
  FiShoppingCart,
  FiSun,
  FiMoon,
  FiPlus,
  FiMinus,
  FiX,
  FiCheck,
  FiAlertCircle,
  FiDollarSign,
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

function CustomerTablet() {
  const { qrCode } = useParams();
  const dispatch = useDispatch();
  
  const { menuItems, selectedCategory, categories } = useSelector((state) => state.menu);
  const { currentTable } = useSelector((state) => state.tables);
  const { items: cartItems, total } = useSelector((state) => state.cart);
  const { currentOrder } = useSelector((state) => state.orders);
  const { mode } = useSelector((state) => state.theme);

  const [showCart, setShowCart] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    // Get table info by QR code
    dispatch(getTableByQR(qrCode));
    // Get menu items
    dispatch(getMenuItems({ isAvailable: true }));

    // Join table room for real-time updates
    socketService.joinRoom(`table-${qrCode}`);

    // Listen for order updates
    socketService.on('order-confirmed', (order) => {
      toast.success('Order confirmed! 🎉');
      setOrderPlaced(true);
    });

    socketService.on('order-status-updated', (data) => {
      toast.success(`Order status: ${data.status}`);
    });

    return () => {
      socketService.leaveRoom(`table-${qrCode}`);
    };
  }, [dispatch, qrCode]);

  const filteredMenu = activeCategory === 'All'
    ? menuItems
    : menuItems.filter(item => item.category === activeCategory);

  const handleAddToCart = (item) => {
    dispatch(addToCart({
      menuItem: item._id,
      name: item.name,
      price: item.price,
      quantity: 1,
      specialInstructions: '',
      modifiers: [],
    }));
    toast.success(`${item.name} added to cart!`);
  };

  const handleQuantityChange = (index, newQuantity) => {
    if (newQuantity === 0) {
      dispatch(removeFromCart(index));
    } else {
      dispatch(updateQuantity({ index, quantity: newQuantity }));
    }
  };

  const handlePlaceOrder = async () => {
    if (!currentTable || cartItems.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    const orderData = {
      tableId: currentTable._id,
      items: cartItems,
      customerNotes: '',
    };

    try {
      const result = await dispatch(createOrder(orderData)).unwrap();
      
      // Emit socket event
      socketService.emit('new-order', result);
      
      dispatch(clearCart());
      setShowCart(false);
      setOrderPlaced(true);
      toast.success('Order placed successfully! 🎉');
    } catch (error) {
      toast.error(error || 'Failed to place order');
    }
  };

  const requestAssistance = () => {
    if (currentOrder) {
      socketService.emit('request-assistance', {
        tableNumber: currentTable.tableNumber,
        orderId: currentOrder._id,
      });
      toast.success('Waiter has been notified! 🔔');
    }
  };

  const requestBill = () => {
    if (currentOrder) {
      socketService.emit('request-bill', {
        tableNumber: currentTable.tableNumber,
        orderId: currentOrder._id,
      });
      toast.success('Bill requested! 💰');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      {/* Header */}
      <header className="bg-white dark:bg-dark-800 shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Welcome to Our Restaurant
              </h1>
              {currentTable && (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Table {currentTable.tableNumber}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => dispatch(toggleTheme())}
                className="p-2 rounded-lg bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600"
              >
                {mode === 'light' ? <FiMoon className="text-xl" /> : <FiSun className="text-xl" />}
              </button>
              <button
                onClick={() => setShowCart(true)}
                className="relative p-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700"
              >
                <FiShoppingCart className="text-xl" />
                {cartItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartItems.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Categories */}
      <div className="bg-white dark:bg-dark-800 shadow-sm sticky top-[72px] z-30">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveCategory('All')}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                activeCategory === 'All'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              All Items
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  activeCategory === category
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Items Grid */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMenu.map((item) => (
            <motion.div
              key={item._id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="card hover:shadow-xl cursor-pointer group"
            >
              <div className="relative h-48 mb-4 rounded-lg overflow-hidden bg-gray-200 dark:bg-dark-700">
                <img
                  src={`https://via.placeholder.com/400x300/FF6B6B/FFFFFF?text=${encodeURIComponent(item.name)}`}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                {item.discount > 0 && (
                  <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-lg text-sm font-bold">
                    {item.discount}% OFF
                  </div>
                )}
              </div>
              
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {item.name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                  {item.description || 'Delicious dish prepared with fresh ingredients'}
                </p>
                
                <div className="flex items-center gap-2 mb-3">
                  {item.isVegetarian && (
                    <span className="badge badge-success text-xs">🌱 Veg</span>
                  )}
                  {item.spicyLevel > 0 && (
                    <span className="badge badge-warning text-xs">
                      🌶️ Spicy {item.spicyLevel}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                    ${item.price.toFixed(2)}
                  </div>
                  <button
                    onClick={() => handleAddToCart(item)}
                    className="btn btn-primary flex items-center gap-2"
                  >
                    <FiPlus /> Add
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3">
        <button
          onClick={requestAssistance}
          className="btn bg-yellow-500 text-white hover:bg-yellow-600 shadow-lg"
        >
          <FiAlertCircle className="mr-2" /> Call Waiter
        </button>
        {orderPlaced && (
          <button
            onClick={requestBill}
            className="btn bg-green-500 text-white hover:bg-green-600 shadow-lg"
          >
            <FiDollarSign className="mr-2" /> Request Bill
          </button>
        )}
      </div>

      {/* Cart Modal */}
      <AnimatePresence>
        {showCart && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 z-50"
              onClick={() => setShowCart(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-white dark:bg-dark-800 shadow-2xl z-50 flex flex-col"
            >
              {/* Cart Header */}
              <div className="p-6 border-b dark:border-dark-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Your Cart ({cartItems.length})
                  </h2>
                  <button
                    onClick={() => setShowCart(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg"
                  >
                    <FiX className="text-2xl" />
                  </button>
                </div>
              </div>

              {/* Cart Items */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cartItems.length === 0 ? (
                  <div className="text-center py-12">
                    <FiShoppingCart className="text-6xl text-gray-300 dark:text-dark-600 mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">Your cart is empty</p>
                  </div>
                ) : (
                  cartItems.map((item, index) => (
                    <div key={index} className="flex gap-4 p-4 bg-gray-50 dark:bg-dark-700 rounded-lg">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                          {item.name}
                        </h3>
                        <p className="text-primary-600 dark:text-primary-400 font-bold">
                          ${item.price.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleQuantityChange(index, item.quantity - 1)}
                          className="p-1 bg-gray-200 dark:bg-dark-600 rounded-lg hover:bg-gray-300 dark:hover:bg-dark-500"
                        >
                          <FiMinus />
                        </button>
                        <span className="w-8 text-center font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(index, item.quantity + 1)}
                          className="p-1 bg-gray-200 dark:bg-dark-600 rounded-lg hover:bg-gray-300 dark:hover:bg-dark-500"
                        >
                          <FiPlus />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Cart Footer */}
              {cartItems.length > 0 && (
                <div className="p-6 border-t dark:border-dark-700 space-y-4">
                  <div className="flex justify-between text-lg">
                    <span className="font-medium">Subtotal:</span>
                    <span className="font-bold">${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg">
                    <span className="font-medium">Tax (10%):</span>
                    <span className="font-bold">${(total * 0.1).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-2xl border-t dark:border-dark-700 pt-4">
                    <span className="font-bold">Total:</span>
                    <span className="font-bold text-primary-600 dark:text-primary-400">
                      ${(total * 1.1).toFixed(2)}
                    </span>
                  </div>
                  <button
                    onClick={handlePlaceOrder}
                    className="btn btn-primary w-full py-4 text-lg"
                  >
                    <FiCheck className="mr-2" /> Place Order
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CustomerTablet;
