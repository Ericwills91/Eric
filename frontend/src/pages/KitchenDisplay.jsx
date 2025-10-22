import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../redux/slices/authSlice';
import { getOrders, addNewOrder, updateOrderInList } from '../redux/slices/orderSlice';
import { toggleTheme } from '../redux/slices/themeSlice';
import socketService from '../utils/socket';
import api from '../utils/api';
import toast from 'react-hot-toast';
import {
  FiLogOut,
  FiSun,
  FiMoon,
  FiRefreshCw,
  FiClock,
  FiChefHat,
  FiCheckCircle,
} from 'react-icons/fi';
import { motion } from 'framer-motion';

function KitchenDisplay() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { user } = useSelector((state) => state.auth);
  const { orders } = useSelector((state) => state.orders);
  const { mode } = useSelector((state) => state.theme);

  const [selectedItems, setSelectedItems] = useState(new Set());

  useEffect(() => {
    loadOrders();

    // Join kitchen room
    socketService.joinRoom('kitchen');

    // Listen for new orders
    socketService.on('order-created', (order) => {
      dispatch(addNewOrder(order));
      toast.success(`New order from Table ${order.tableNumber}! 🔔`);
      playKitchenAlert();
    });

    socketService.on('order-status-updated', (data) => {
      loadOrders();
    });

    socketService.on('item-status-updated', (data) => {
      loadOrders();
    });

    // Auto-refresh every 10 seconds
    const interval = setInterval(loadOrders, 10000);

    return () => {
      socketService.leaveRoom('kitchen');
      clearInterval(interval);
    };
  }, [dispatch]);

  const loadOrders = () => {
    dispatch(getOrders({ status: ['received', 'cooking', 'ready'] }));
  };

  const playKitchenAlert = () => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 1000;
    oscillator.type = 'square';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
    
    setTimeout(() => {
      const osc2 = audioContext.createOscillator();
      const gain2 = audioContext.createGain();
      osc2.connect(gain2);
      gain2.connect(audioContext.destination);
      osc2.frequency.value = 1200;
      osc2.type = 'square';
      gain2.gain.setValueAtTime(0.3, audioContext.currentTime);
      osc2.start(audioContext.currentTime);
      osc2.stop(audioContext.currentTime + 0.2);
    }, 300);
  };

  const updateItemStatus = async (orderId, itemId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/items/${itemId}/status`, { status: newStatus });
      
      const order = orders.find(o => o._id === orderId);
      socketService.emit('update-item-status', {
        orderId,
        itemId,
        status: newStatus,
        orderNumber: order?.orderNumber,
        tableNumber: order?.tableNumber,
      });
      
      toast.success(`Item status updated to ${newStatus}`);
      loadOrders();
    } catch (error) {
      toast.error('Failed to update item status');
    }
  };

  const toggleItemSelection = (key) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(key)) {
      newSelected.delete(key);
    } else {
      newSelected.add(key);
    }
    setSelectedItems(newSelected);
  };

  const markSelectedAsReady = () => {
    selectedItems.forEach((key) => {
      const [orderId, itemId] = key.split('_');
      updateItemStatus(orderId, itemId, 'ready');
    });
    setSelectedItems(new Set());
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const getItemStatusColor = (status) => {
    const colors = {
      pending: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      cooking: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      ready: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getTimeSinceOrder = (createdAt) => {
    const minutes = Math.floor((new Date() - new Date(createdAt)) / 60000);
    if (minutes < 1) return 'Just now';
    return `${minutes} min ago`;
  };

  const getPriorityLevel = (createdAt) => {
    const minutes = Math.floor((new Date() - new Date(createdAt)) / 60000);
    if (minutes >= 20) return 'urgent';
    if (minutes >= 10) return 'medium';
    return 'normal';
  };

  // Group items from all orders by status
  const allOrderItems = orders.flatMap(order =>
    order.items.map(item => ({
      ...item,
      orderId: order._id,
      orderNumber: order.orderNumber,
      tableNumber: order.tableNumber,
      createdAt: order.createdAt,
    }))
  );

  const pendingItems = allOrderItems.filter(item => item.status === 'pending');
  const cookingItems = allOrderItems.filter(item => item.status === 'cooking');
  const readyItems = allOrderItems.filter(item => item.status === 'ready');

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 shadow-md sticky top-0 z-40 border-b-4 border-yellow-500">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <FiChefHat className="text-4xl text-yellow-500" />
              <div>
                <h1 className="text-3xl font-bold">Kitchen Display System</h1>
                <p className="text-sm text-gray-400">
                  {user?.name} • {new Date().toLocaleTimeString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {selectedItems.size > 0 && (
                <button
                  onClick={markSelectedAsReady}
                  className="btn bg-green-600 text-white hover:bg-green-700 flex items-center gap-2"
                >
                  <FiCheckCircle /> Mark {selectedItems.size} Ready
                </button>
              )}
              <button
                onClick={loadOrders}
                className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600"
              >
                <FiRefreshCw className="text-xl" />
              </button>
              <button
                onClick={() => dispatch(toggleTheme())}
                className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600"
              >
                {mode === 'light' ? <FiMoon className="text-xl" /> : <FiSun className="text-xl" />}
              </button>
              <button
                onClick={handleLogout}
                className="btn bg-red-600 text-white hover:bg-red-700 flex items-center gap-2"
              >
                <FiLogOut /> Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pending/New Orders Column */}
          <div>
            <div className="bg-red-600 text-white px-4 py-3 rounded-t-lg flex items-center justify-between">
              <h2 className="text-xl font-bold">🔴 NEW ({pendingItems.length})</h2>
              <FiClock className="text-2xl" />
            </div>
            <div className="bg-gray-800 rounded-b-lg p-4 min-h-[600px] space-y-4">
              {pendingItems.map((item) => {
                const key = `${item.orderId}_${item._id}`;
                const priority = getPriorityLevel(item.createdAt);
                
                return (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`p-4 rounded-lg cursor-pointer transition-all ${
                      selectedItems.has(key)
                        ? 'bg-blue-600 ring-2 ring-blue-400'
                        : priority === 'urgent'
                        ? 'bg-red-900 border-2 border-red-500 animate-pulse-slow'
                        : priority === 'medium'
                        ? 'bg-yellow-900 border-2 border-yellow-500'
                        : 'bg-gray-700'
                    }`}
                    onClick={() => toggleItemSelection(key)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="bg-white text-gray-900 px-2 py-1 rounded font-bold text-sm">
                            Table {item.tableNumber}
                          </span>
                          {priority === 'urgent' && (
                            <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-bold animate-pulse">
                              URGENT
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400">{item.orderNumber}</p>
                      </div>
                      <span className="text-sm text-gray-300">
                        {getTimeSinceOrder(item.createdAt)}
                      </span>
                    </div>

                    <div className="mb-3">
                      <div className="flex items-baseline gap-2 mb-2">
                        <span className="text-3xl font-bold">{item.quantity}x</span>
                        <h3 className="text-xl font-semibold">{item.name}</h3>
                      </div>
                      {item.specialInstructions && (
                        <div className="bg-yellow-500 text-gray-900 px-3 py-2 rounded mt-2">
                          <p className="font-semibold text-sm">⚠️ {item.specialInstructions}</p>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updateItemStatus(item.orderId, item._id, 'cooking');
                      }}
                      className="w-full btn bg-yellow-600 hover:bg-yellow-700 text-white"
                    >
                      Start Cooking
                    </button>
                  </motion.div>
                );
              })}
              
              {pendingItems.length === 0 && (
                <div className="text-center text-gray-500 py-12">
                  <p className="text-xl">No pending orders</p>
                </div>
              )}
            </div>
          </div>

          {/* Cooking Column */}
          <div>
            <div className="bg-yellow-600 text-white px-4 py-3 rounded-t-lg flex items-center justify-between">
              <h2 className="text-xl font-bold">🟡 COOKING ({cookingItems.length})</h2>
              <FiChefHat className="text-2xl" />
            </div>
            <div className="bg-gray-800 rounded-b-lg p-4 min-h-[600px] space-y-4">
              {cookingItems.map((item) => {
                const key = `${item.orderId}_${item._id}`;
                const priority = getPriorityLevel(item.createdAt);
                
                return (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`p-4 rounded-lg cursor-pointer transition-all ${
                      selectedItems.has(key)
                        ? 'bg-blue-600 ring-2 ring-blue-400'
                        : priority === 'urgent'
                        ? 'bg-red-900 border-2 border-red-500'
                        : 'bg-gray-700'
                    }`}
                    onClick={() => toggleItemSelection(key)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span className="bg-white text-gray-900 px-2 py-1 rounded font-bold text-sm">
                          Table {item.tableNumber}
                        </span>
                        <p className="text-xs text-gray-400 mt-1">{item.orderNumber}</p>
                      </div>
                      <span className="text-sm text-gray-300">
                        {getTimeSinceOrder(item.createdAt)}
                      </span>
                    </div>

                    <div className="mb-3">
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold">{item.quantity}x</span>
                        <h3 className="text-xl font-semibold">{item.name}</h3>
                      </div>
                      {item.specialInstructions && (
                        <div className="bg-yellow-500 text-gray-900 px-3 py-2 rounded mt-2">
                          <p className="font-semibold text-sm">⚠️ {item.specialInstructions}</p>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updateItemStatus(item.orderId, item._id, 'ready');
                      }}
                      className="w-full btn bg-green-600 hover:bg-green-700 text-white"
                    >
                      Mark Ready
                    </button>
                  </motion.div>
                );
              })}
              
              {cookingItems.length === 0 && (
                <div className="text-center text-gray-500 py-12">
                  <p className="text-xl">No items cooking</p>
                </div>
              )}
            </div>
          </div>

          {/* Ready Column */}
          <div>
            <div className="bg-green-600 text-white px-4 py-3 rounded-t-lg flex items-center justify-between">
              <h2 className="text-xl font-bold">🟢 READY ({readyItems.length})</h2>
              <FiCheckCircle className="text-2xl" />
            </div>
            <div className="bg-gray-800 rounded-b-lg p-4 min-h-[600px] space-y-4">
              {readyItems.map((item) => {
                const key = `${item.orderId}_${item._id}`;
                
                return (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 bg-gray-700 rounded-lg"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span className="bg-white text-gray-900 px-2 py-1 rounded font-bold text-sm">
                          Table {item.tableNumber}
                        </span>
                        <p className="text-xs text-gray-400 mt-1">{item.orderNumber}</p>
                      </div>
                      <span className="text-sm text-green-400 font-bold">✓ READY</span>
                    </div>

                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold">{item.quantity}x</span>
                      <h3 className="text-xl font-semibold">{item.name}</h3>
                    </div>
                  </motion.div>
                );
              })}
              
              {readyItems.length === 0 && (
                <div className="text-center text-gray-500 py-12">
                  <p className="text-xl">No items ready</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default KitchenDisplay;
