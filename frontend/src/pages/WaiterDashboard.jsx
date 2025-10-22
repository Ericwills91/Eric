import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../redux/slices/authSlice';
import { getOrders, updateOrderStatus, getOrderStats, addNewOrder, updateOrderInList } from '../redux/slices/orderSlice';
import { getTables } from '../redux/slices/tableSlice';
import { toggleTheme } from '../redux/slices/themeSlice';
import socketService from '../utils/socket';
import toast from 'react-hot-toast';
import {
  FiLogOut,
  FiSun,
  FiMoon,
  FiRefreshCw,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiShoppingBag,
  FiAlertCircle,
  FiUsers,
} from 'react-icons/fi';
import { motion } from 'framer-motion';

function WaiterDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { user } = useSelector((state) => state.auth);
  const { orders, stats } = useSelector((state) => state.orders);
  const { tables } = useSelector((state) => state.tables);
  const { mode } = useSelector((state) => state.theme);

  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    loadData();

    // Join waiter dashboard room
    socketService.joinRoom('waiter-dashboard');

    // Listen for real-time updates
    socketService.on('order-created', (order) => {
      dispatch(addNewOrder(order));
      toast.success(`New order from Table ${order.tableNumber}! 🔔`);
      playNotificationSound();
    });

    socketService.on('order-status-updated', (data) => {
      loadData();
    });

    socketService.on('assistance-requested', (data) => {
      toast(`Table ${data.tableNumber} needs assistance! 🔔`, {
        icon: '🆘',
        duration: 5000,
      });
      playNotificationSound();
    });

    socketService.on('bill-requested', (data) => {
      toast(`Table ${data.tableNumber} requested the bill! 💰`, {
        icon: '💵',
        duration: 5000,
      });
      playNotificationSound();
    });

    return () => {
      socketService.leaveRoom('waiter-dashboard');
    };
  }, [dispatch]);

  const loadData = () => {
    dispatch(getOrders());
    dispatch(getTables());
    dispatch(getOrderStats());
  };

  const playNotificationSound = () => {
    // Simple beep using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await dispatch(updateOrderStatus({ id: orderId, status: newStatus })).unwrap();
      
      const order = orders.find(o => o._id === orderId);
      socketService.emit('update-order-status', {
        orderId,
        status: newStatus,
        orderNumber: order?.orderNumber,
        tableNumber: order?.tableNumber,
      });
      
      toast.success(`Order status updated to ${newStatus}`);
      setSelectedOrder(null);
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const getStatusColor = (status) => {
    const colors = {
      received: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      cooking: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      ready: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      served: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
      completed: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getTableStatus = (tableNumber) => {
    const activeOrder = orders.find(
      o => o.tableNumber === tableNumber && !['completed', 'cancelled'].includes(o.status)
    );
    return activeOrder ? 'occupied' : 'available';
  };

  const filteredOrders = statusFilter === 'all'
    ? orders
    : orders.filter(order => order.status === statusFilter);

  const activeOrders = orders.filter(o => !['completed', 'cancelled'].includes(o.status));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      {/* Header */}
      <header className="bg-white dark:bg-dark-800 shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Waiter Dashboard
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Welcome, {user?.name}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={loadData}
                className="p-2 rounded-lg bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600"
              >
                <FiRefreshCw className="text-xl" />
              </button>
              <button
                onClick={() => dispatch(toggleTheme())}
                className="p-2 rounded-lg bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600"
              >
                {mode === 'light' ? <FiMoon className="text-xl" /> : <FiSun className="text-xl" />}
              </button>
              <button
                onClick={handleLogout}
                className="btn btn-danger flex items-center gap-2"
              >
                <FiLogOut /> Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Active Orders</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {activeOrders.length}
                </p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <FiShoppingBag className="text-2xl text-blue-600 dark:text-blue-300" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Today's Orders</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stats?.totalOrders || 0}
                </p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                <FiCheckCircle className="text-2xl text-green-600 dark:text-green-300" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Today's Revenue</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  ${stats?.totalRevenue?.toFixed(2) || '0.00'}
                </p>
              </div>
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                <FiDollarSign className="text-2xl text-yellow-600 dark:text-yellow-300" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Occupied Tables</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {tables.filter(t => t.status === 'occupied').length}
                </p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <FiUsers className="text-2xl text-purple-600 dark:text-purple-300" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Status Filter */}
        <div className="mb-6 flex gap-2 flex-wrap">
          {['all', 'received', 'cooking', 'ready', 'served', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
                statusFilter === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-white dark:bg-dark-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Orders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOrders.map((order) => (
            <motion.div
              key={order._id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card hover:shadow-xl cursor-pointer"
              onClick={() => setSelectedOrder(order)}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Table {order.tableNumber}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {order.orderNumber}
                  </p>
                </div>
                <span className={`badge ${getStatusColor(order.status)} capitalize`}>
                  {order.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                {order.items.slice(0, 3).map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300">
                      {item.quantity}x {item.name}
                    </span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
                {order.items.length > 3 && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    +{order.items.length - 3} more items
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t dark:border-dark-700">
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                  <FiClock className="mr-1" />
                  {new Date(order.createdAt).toLocaleTimeString()}
                </div>
                <div className="text-lg font-bold text-primary-600 dark:text-primary-400">
                  ${order.total.toFixed(2)}
                </div>
              </div>

              {(order.assistanceRequested || order.billRequested) && (
                <div className="mt-3 pt-3 border-t dark:border-dark-700">
                  {order.assistanceRequested && (
                    <div className="flex items-center text-yellow-600 dark:text-yellow-400 text-sm mb-2">
                      <FiAlertCircle className="mr-2" />
                      Assistance requested
                    </div>
                  )}
                  {order.billRequested && (
                    <div className="flex items-center text-green-600 dark:text-green-400 text-sm">
                      <FiDollarSign className="mr-2" />
                      Bill requested
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-12">
            <FiShoppingBag className="text-6xl text-gray-300 dark:text-dark-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No orders found</p>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-dark-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b dark:border-dark-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Order Details - Table {selectedOrder.tableNumber}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {selectedOrder.orderNumber}
              </p>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-3">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between p-3 bg-gray-50 dark:bg-dark-700 rounded-lg">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {item.quantity}x {item.name}
                      </p>
                      {item.specialInstructions && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          Note: {item.specialInstructions}
                        </p>
                      )}
                    </div>
                    <p className="font-bold text-gray-900 dark:text-white">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t dark:border-dark-700 pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-semibold">${selectedOrder.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax:</span>
                  <span className="font-semibold">${selectedOrder.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold border-t dark:border-dark-700 pt-2">
                  <span>Total:</span>
                  <span className="text-primary-600 dark:text-primary-400">
                    ${selectedOrder.total.toFixed(2)}
                  </span>
                </div>
              </div>

              {selectedOrder.status !== 'completed' && (
                <div className="border-t dark:border-dark-700 pt-4">
                  <p className="font-semibold mb-3">Update Status:</p>
                  <div className="grid grid-cols-2 gap-3">
                    {selectedOrder.status !== 'served' && (
                      <button
                        onClick={() => handleStatusUpdate(selectedOrder._id, 'served')}
                        className="btn btn-success"
                      >
                        Mark as Served
                      </button>
                    )}
                    <button
                      onClick={() => handleStatusUpdate(selectedOrder._id, 'completed')}
                      className="btn btn-primary"
                    >
                      Complete Order
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t dark:border-dark-700">
              <button
                onClick={() => setSelectedOrder(null)}
                className="btn btn-secondary w-full"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default WaiterDashboard;
