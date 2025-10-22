import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchMenuItems, createMenuItem, updateMenuItem, deleteMenuItem, toggleMenuItemAvailability } from '../store/slices/menuSlice';
import { fetchTables, createTable, updateTable, deleteTable } from '../store/slices/tableSlice';
import { fetchInventoryItems, createInventoryItem, updateInventoryItem, deleteInventoryItem } from '../store/slices/inventorySlice';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminDashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const { items: menuItems, loading: menuLoading } = useAppSelector((state) => state.menu);
  const { tables, loading: tablesLoading } = useAppSelector((state) => state.table);
  const { items: inventoryItems, lowStockItems, loading: inventoryLoading } = useAppSelector((state) => state.inventory);

  const [activeTab, setActiveTab] = useState('menu');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'menu' | 'table' | 'inventory'>('menu');
  const [editingItem, setEditingItem] = useState<any>(null);

  useEffect(() => {
    dispatch(fetchMenuItems());
    dispatch(fetchTables());
    dispatch(fetchInventoryItems());
  }, [dispatch]);

  const handleCreateItem = async (data: any) => {
    try {
      if (modalType === 'menu') {
        await dispatch(createMenuItem(data)).unwrap();
      } else if (modalType === 'table') {
        await dispatch(createTable(data)).unwrap();
      } else if (modalType === 'inventory') {
        await dispatch(createInventoryItem(data)).unwrap();
      }
      setShowModal(false);
      setEditingItem(null);
    } catch (error) {
      console.error('Failed to create item:', error);
    }
  };

  const handleUpdateItem = async (id: string, data: any) => {
    try {
      if (modalType === 'menu') {
        await dispatch(updateMenuItem({ id, data })).unwrap();
      } else if (modalType === 'table') {
        await dispatch(updateTable({ id, data })).unwrap();
      } else if (modalType === 'inventory') {
        await dispatch(updateInventoryItem({ id, data })).unwrap();
      }
      setShowModal(false);
      setEditingItem(null);
    } catch (error) {
      console.error('Failed to update item:', error);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        if (modalType === 'menu') {
          await dispatch(deleteMenuItem(id)).unwrap();
        } else if (modalType === 'table') {
          await dispatch(deleteTable(id)).unwrap();
        } else if (modalType === 'inventory') {
          await dispatch(deleteInventoryItem(id)).unwrap();
        }
      } catch (error) {
        console.error('Failed to delete item:', error);
      }
    }
  };

  const tabs = [
    { id: 'menu', name: 'Menu Management', count: menuItems.length },
    { id: 'tables', name: 'Table Management', count: tables.length },
    { id: 'inventory', name: 'Inventory Management', count: inventoryItems.length },
  ];

  if (menuLoading || tablesLoading || inventoryLoading) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600">Manage your restaurant system</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.name} ({tab.count})
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow-sm">
          {activeTab === 'menu' && (
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Menu Items</h2>
                <button
                  onClick={() => {
                    setModalType('menu');
                    setEditingItem(null);
                    setShowModal(true);
                  }}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
                >
                  Add Menu Item
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {menuItems.map((item) => (
                  <div key={item._id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold">{item.name}</h3>
                      <span className="text-lg font-bold text-primary-600">${item.price}</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        item.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {item.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setModalType('menu');
                            setEditingItem(item);
                            setShowModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => dispatch(toggleMenuItemAvailability(item._id))}
                          className="text-yellow-600 hover:text-yellow-800"
                        >
                          Toggle
                        </button>
                        <button
                          onClick={() => handleDeleteItem(item._id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'tables' && (
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Tables</h2>
                <button
                  onClick={() => {
                    setModalType('table');
                    setEditingItem(null);
                    setShowModal(true);
                  }}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
                >
                  Add Table
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {tables.map((table) => (
                  <div key={table._id} className="border rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-gray-900 mb-2">
                      Table {table.tableNumber}
                    </div>
                    <div className="text-sm text-gray-600 mb-2">
                      Capacity: {table.capacity}
                    </div>
                    <div className="text-sm text-gray-600 mb-4">
                      Status: {table.status}
                    </div>
                    <div className="flex justify-center space-x-2">
                      <button
                        onClick={() => {
                          setModalType('table');
                          setEditingItem(table);
                          setShowModal(true);
                        }}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteItem(table._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Inventory Items</h2>
                <button
                  onClick={() => {
                    setModalType('inventory');
                    setEditingItem(null);
                    setShowModal(true);
                  }}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
                >
                  Add Inventory Item
                </button>
              </div>
              
              {lowStockItems.length > 0 && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <h3 className="font-semibold text-red-800 mb-2">Low Stock Alert</h3>
                  <div className="text-sm text-red-700">
                    {lowStockItems.length} items are running low on stock
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {inventoryItems.map((item) => (
                  <div key={item._id} className={`border rounded-lg p-4 ${
                    item.isLowStock ? 'border-red-300 bg-red-50' : ''
                  }`}>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold">{item.name}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        item.isLowStock ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {item.isLowStock ? 'Low Stock' : 'In Stock'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      Current: {item.currentStock} {item.unit}
                    </p>
                    <p className="text-sm text-gray-600 mb-2">
                      Min: {item.minimumStock} {item.unit}
                    </p>
                    <div className="flex justify-center space-x-2">
                      <button
                        onClick={() => {
                          setModalType('inventory');
                          setEditingItem(item);
                          setShowModal(true);
                        }}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal placeholder - would need to be implemented */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">
              {editingItem ? 'Edit' : 'Add'} {modalType === 'menu' ? 'Menu Item' : modalType === 'table' ? 'Table' : 'Inventory Item'}
            </h3>
            <p className="text-gray-600 mb-4">
              Modal form would be implemented here for creating/editing items.
            </p>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;