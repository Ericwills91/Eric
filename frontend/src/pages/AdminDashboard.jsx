import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../redux/slices/authSlice';
import { getMenuItems, createMenuItem, updateMenuItem, deleteMenuItem } from '../redux/slices/menuSlice';
import { getOrders, getOrderStats, updateOrderStatus } from '../redux/slices/orderSlice';
import { getTables, createTable } from '../redux/slices/tableSlice';
import { toggleTheme } from '../redux/slices/themeSlice';
import toast from 'react-hot-toast';
import {
  FiLogOut,
  FiSun,
  FiMoon,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiDollarSign,
  FiShoppingBag,
  FiTrendingUp,
  FiUsers,
  FiSettings,
  FiBarChart2,
  FiMenu as FiMenuIcon,
} from 'react-icons/fi';
import { motion } from 'framer-motion';

function AdminDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { user } = useSelector((state) => state.auth);
  const { menuItems, categories } = useSelector((state) => state.menu);
  const { orders, stats } = useSelector((state) => state.orders);
  const { tables } = useSelector((state) => state.tables);
  const { mode } = useSelector((state) => state.theme);

  const [activeTab, setActiveTab] = useState('overview');
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showTableModal, setShowTableModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  const [menuFormData, setMenuFormData] = useState({
    name: '',
    description: '',
    category: 'Main Course',
    price: '',
    preparationTime: 15,
    isVegetarian: false,
    spicyLevel: 0,
    inventoryCount: 100,
  });

  const [tableFormData, setTableFormData] = useState({
    tableNumber: '',
    capacity: 4,
    location: 'indoor',
  });

  useEffect(() => {
    loadAllData();
  }, [dispatch]);

  const loadAllData = () => {
    dispatch(getMenuItems());
    dispatch(getOrders());
    dispatch(getTables());
    dispatch(getOrderStats());
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleMenuSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingItem) {
        await dispatch(updateMenuItem({ id: editingItem._id, data: menuFormData })).unwrap();
        toast.success('Menu item updated successfully!');
      } else {
        await dispatch(createMenuItem(menuFormData)).unwrap();
        toast.success('Menu item created successfully!');
      }
      
      resetMenuForm();
      setShowMenuModal(false);
    } catch (error) {
      toast.error(error || 'Failed to save menu item');
    }
  };

  const handleDeleteMenuItem = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await dispatch(deleteMenuItem(id)).unwrap();
        toast.success('Menu item deleted successfully!');
      } catch (error) {
        toast.error('Failed to delete menu item');
      }
    }
  };

  const handleTableSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await dispatch(createTable(tableFormData)).unwrap();
      toast.success('Table created successfully!');
      setTableFormData({ tableNumber: '', capacity: 4, location: 'indoor' });
      setShowTableModal(false);
    } catch (error) {
      toast.error(error || 'Failed to create table');
    }
  };

  const resetMenuForm = () => {
    setMenuFormData({
      name: '',
      description: '',
      category: 'Main Course',
      price: '',
      preparationTime: 15,
      isVegetarian: false,
      spicyLevel: 0,
      inventoryCount: 100,
    });
    setEditingItem(null);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setMenuFormData({
      name: item.name,
      description: item.description || '',
      category: item.category,
      price: item.price,
      preparationTime: item.preparationTime,
      isVegetarian: item.isVegetarian,
      spicyLevel: item.spicyLevel,
      inventoryCount: item.inventoryCount,
    });
    setShowMenuModal(true);
  };

  // Calculate analytics
  const todayOrders = orders.filter(order => {
    const orderDate = new Date(order.createdAt).toDateString();
    const today = new Date().toDateString();
    return orderDate === today;
  });

  const completedOrders = todayOrders.filter(o => o.status === 'completed');
  const totalRevenue = completedOrders.reduce((sum, order) => sum + order.total, 0);
  const averageOrderValue = completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0;

  // Top selling items
  const itemSales = {};
  completedOrders.forEach(order => {
    order.items.forEach(item => {
      if (!itemSales[item.name]) {
        itemSales[item.name] = { quantity: 0, revenue: 0 };
      }
      itemSales[item.name].quantity += item.quantity;
      itemSales[item.name].revenue += item.price * item.quantity;
    });
  });

  const topItems = Object.entries(itemSales)
    .sort((a, b) => b[1].quantity - a[1].quantity)
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      {/* Header */}
      <header className="bg-white dark:bg-dark-800 shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Admin Dashboard
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Welcome, {user?.name}
              </p>
            </div>
            <div className="flex items-center gap-3">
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
        {/* Navigation Tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {[
            { id: 'overview', label: 'Overview', icon: FiBarChart2 },
            { id: 'menu', label: 'Menu Management', icon: FiMenuIcon },
            { id: 'orders', label: 'Orders', icon: FiShoppingBag },
            { id: 'tables', label: 'Tables', icon: FiUsers },
            { id: 'analytics', label: 'Analytics', icon: FiTrendingUp },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-white dark:bg-dark-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700'
                }`}
              >
                <Icon /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Today's Orders</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                      {todayOrders.length}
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
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Revenue</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                      ${totalRevenue.toFixed(2)}
                    </p>
                  </div>
                  <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                    <FiDollarSign className="text-2xl text-green-600 dark:text-green-300" />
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
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Avg Order Value</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                      ${averageOrderValue.toFixed(2)}
                    </p>
                  </div>
                  <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                    <FiTrendingUp className="text-2xl text-yellow-600 dark:text-yellow-300" />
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
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Tables</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                      {tables.length}
                    </p>
                  </div>
                  <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                    <FiUsers className="text-2xl text-purple-600 dark:text-purple-300" />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => setShowMenuModal(true)}
                  className="btn btn-primary flex items-center justify-center gap-2 py-4"
                >
                  <FiPlus /> Add Menu Item
                </button>
                <button
                  onClick={() => setShowTableModal(true)}
                  className="btn btn-primary flex items-center justify-center gap-2 py-4"
                >
                  <FiPlus /> Add Table
                </button>
                <button
                  onClick={() => setActiveTab('analytics')}
                  className="btn btn-secondary flex items-center justify-center gap-2 py-4"
                >
                  <FiBarChart2 /> View Analytics
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Menu Management Tab */}
        {activeTab === 'menu' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Menu Items ({menuItems.length})
              </h2>
              <button
                onClick={() => setShowMenuModal(true)}
                className="btn btn-primary flex items-center gap-2"
              >
                <FiPlus /> Add Item
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {menuItems.map((item) => (
                <motion.div
                  key={item._id}
                  layout
                  className="card hover:shadow-xl"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        {item.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{item.category}</p>
                    </div>
                    <span className={`badge ${item.isAvailable ? 'badge-success' : 'badge-danger'}`}>
                      {item.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                    {item.description || 'No description'}
                  </p>

                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                      ${item.price.toFixed(2)}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Stock: {item.inventoryCount}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(item)}
                      className="btn btn-secondary flex-1 flex items-center justify-center gap-2"
                    >
                      <FiEdit /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteMenuItem(item._id, item.name)}
                      className="btn btn-danger flex-1 flex items-center justify-center gap-2"
                    >
                      <FiTrash2 /> Delete
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Recent Orders ({orders.length})
            </h2>

            <div className="space-y-4">
              {orders.slice(0, 20).map((order) => (
                <div key={order._id} className="card">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                          {order.orderNumber}
                        </h3>
                        <span className="badge badge-primary">Table {order.tableNumber}</span>
                        <span className={`badge ${
                          order.status === 'completed' ? 'badge-success' :
                          order.status === 'cooking' ? 'badge-warning' :
                          'badge-info'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {order.items.length} items • {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                        ${order.total.toFixed(2)}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {order.paymentStatus}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tables Tab */}
        {activeTab === 'tables' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Tables ({tables.length})
              </h2>
              <button
                onClick={() => setShowTableModal(true)}
                className="btn btn-primary flex items-center gap-2"
              >
                <FiPlus /> Add Table
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {tables.map((table) => (
                <div key={table._id} className="card">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                      {table.tableNumber}
                    </div>
                    <span className={`badge mb-3 ${
                      table.status === 'available' ? 'badge-success' :
                      table.status === 'occupied' ? 'badge-danger' :
                      'badge-warning'
                    }`}>
                      {table.status}
                    </span>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      <p>Capacity: {table.capacity} people</p>
                      <p className="capitalize">{table.location}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Analytics & Reports
            </h2>

            <div className="card">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Top Selling Items
              </h3>
              <div className="space-y-3">
                {topItems.map(([name, data], index) => (
                  <div key={name} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-dark-700 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold text-gray-400">#{index + 1}</span>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {data.quantity} orders
                        </p>
                      </div>
                    </div>
                    <p className="text-xl font-bold text-green-600 dark:text-green-400">
                      ${data.revenue.toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Order Status Distribution
                </h3>
                <div className="space-y-2">
                  {['received', 'cooking', 'ready', 'served', 'completed'].map(status => {
                    const count = orders.filter(o => o.status === status).length;
                    const percentage = orders.length > 0 ? (count / orders.length * 100).toFixed(1) : 0;
                    return (
                      <div key={status}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="capitalize text-gray-700 dark:text-gray-300">{status}</span>
                          <span className="font-semibold text-gray-900 dark:text-white">{count} ({percentage}%)</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-dark-700 rounded-full h-2">
                          <div
                            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Revenue Summary
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Total Orders Today:</span>
                    <span className="font-bold text-gray-900 dark:text-white">{todayOrders.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Completed Orders:</span>
                    <span className="font-bold text-gray-900 dark:text-white">{completedOrders.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Total Revenue:</span>
                    <span className="font-bold text-green-600 dark:text-green-400">
                      ${totalRevenue.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Average Order:</span>
                    <span className="font-bold text-gray-900 dark:text-white">
                      ${averageOrderValue.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Menu Item Modal */}
      {showMenuModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          onClick={() => {
            setShowMenuModal(false);
            resetMenuForm();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-dark-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b dark:border-dark-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
              </h2>
            </div>

            <form onSubmit={handleMenuSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={menuFormData.name}
                    onChange={(e) => setMenuFormData({ ...menuFormData, name: e.target.value })}
                    className="input"
                    placeholder="Item name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category *
                  </label>
                  <select
                    value={menuFormData.category}
                    onChange={(e) => setMenuFormData({ ...menuFormData, category: e.target.value })}
                    className="input"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Price ($) *
                  </label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="0"
                    value={menuFormData.price}
                    onChange={(e) => setMenuFormData({ ...menuFormData, price: e.target.value })}
                    className="input"
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Prep Time (min)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={menuFormData.preparationTime}
                    onChange={(e) => setMenuFormData({ ...menuFormData, preparationTime: parseInt(e.target.value) })}
                    className="input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Spicy Level (0-5)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    value={menuFormData.spicyLevel}
                    onChange={(e) => setMenuFormData({ ...menuFormData, spicyLevel: parseInt(e.target.value) })}
                    className="input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Inventory Count
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={menuFormData.inventoryCount}
                    onChange={(e) => setMenuFormData({ ...menuFormData, inventoryCount: parseInt(e.target.value) })}
                    className="input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  value={menuFormData.description}
                  onChange={(e) => setMenuFormData({ ...menuFormData, description: e.target.value })}
                  className="input"
                  rows="3"
                  placeholder="Item description"
                />
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={menuFormData.isVegetarian}
                    onChange={(e) => setMenuFormData({ ...menuFormData, isVegetarian: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Vegetarian</span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn btn-primary flex-1">
                  {editingItem ? 'Update Item' : 'Add Item'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMenuModal(false);
                    resetMenuForm();
                  }}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Table Modal */}
      {showTableModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          onClick={() => setShowTableModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-dark-800 rounded-xl shadow-2xl max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b dark:border-dark-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Add New Table</h2>
            </div>

            <form onSubmit={handleTableSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Table Number *
                </label>
                <input
                  type="text"
                  required
                  value={tableFormData.tableNumber}
                  onChange={(e) => setTableFormData({ ...tableFormData, tableNumber: e.target.value })}
                  className="input"
                  placeholder="e.g., 1, A1, VIP-1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Capacity *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="20"
                  value={tableFormData.capacity}
                  onChange={(e) => setTableFormData({ ...tableFormData, capacity: parseInt(e.target.value) })}
                  className="input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Location *
                </label>
                <select
                  value={tableFormData.location}
                  onChange={(e) => setTableFormData({ ...tableFormData, location: e.target.value })}
                  className="input"
                >
                  <option value="indoor">Indoor</option>
                  <option value="outdoor">Outdoor</option>
                  <option value="bar">Bar</option>
                  <option value="private">Private</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn btn-primary flex-1">
                  Create Table
                </button>
                <button
                  type="button"
                  onClick={() => setShowTableModal(false)}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
