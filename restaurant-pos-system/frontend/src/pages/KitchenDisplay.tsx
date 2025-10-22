import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchActiveOrders, updateOrderStatus } from '../store/slices/orderSlice';
import { useKitchenSocket } from '../hooks/useSocket';
import LoadingSpinner from '../components/LoadingSpinner';

const KitchenDisplay: React.FC = () => {
  const dispatch = useAppDispatch();
  const { activeOrders, loading } = useAppSelector((state) => state.order);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useKitchenSocket();

  useEffect(() => {
    dispatch(fetchActiveOrders());
  }, [dispatch]);

  const handleStatusUpdate = async (orderId: string, status: string) => {
    try {
      await dispatch(updateOrderStatus({ id: orderId, status })).unwrap();
    } catch (error) {
      console.error('Failed to update order status:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'preparing':
        return 'bg-orange-100 text-orange-800';
      case 'ready':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (order: any) => {
    const now = new Date();
    const orderTime = new Date(order.createdAt);
    const minutesElapsed = (now.getTime() - orderTime.getTime()) / (1000 * 60);
    
    if (minutesElapsed > 30) return 'border-l-red-500 bg-red-50';
    if (minutesElapsed > 15) return 'border-l-orange-500 bg-orange-50';
    return 'border-l-green-500 bg-green-50';
  };

  const filteredOrders = selectedCategory
    ? activeOrders.filter(order => 
        order.items.some((item: any) => 
          typeof item.menuItem === 'object' && item.menuItem.category === selectedCategory
        )
      )
    : activeOrders;

  const categories = Array.from(new Set(
    activeOrders.flatMap(order => 
      order.items.map((item: any) => 
        typeof item.menuItem === 'object' ? item.menuItem.category : null
      ).filter(Boolean)
    )
  ));

  if (loading) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Kitchen Display</h1>
              <p className="text-gray-600">Order preparation queue</p>
            </div>
            <div className="text-sm text-gray-500">
              {filteredOrders.length} orders in queue
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                !selectedCategory
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              All Orders
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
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

        {/* Orders Grid */}
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm">
            <p className="text-gray-500">No orders in queue</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredOrders.map((order) => (
              <div
                key={order._id}
                className={`bg-white rounded-lg shadow-sm border-l-4 p-6 ${getPriorityColor(order)}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Order #{order.orderNumber}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Table {typeof order.table === 'object' ? order.table.tableNumber : 'Unknown'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(order.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </div>

                <div className="space-y-3">
                  {order.items.map((item: any, index: number) => (
                    <div key={index} className="border-b pb-2 last:border-b-0">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">
                            {typeof item.menuItem === 'object' ? item.menuItem.name : 'Unknown Item'}
                          </h4>
                          <p className="text-sm text-gray-600">
                            Qty: {item.quantity}
                          </p>
                          {item.specialInstructions && (
                            <p className="text-sm text-orange-600 italic">
                              Note: {item.specialInstructions}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            item.status === 'ready' 
                              ? 'bg-green-100 text-green-800' 
                              : item.status === 'preparing'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {order.kitchenNotes && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-sm text-yellow-800">
                      <strong>Kitchen Notes:</strong> {order.kitchenNotes}
                    </p>
                  </div>
                )}

                <div className="mt-4 flex space-x-2">
                  {order.status === 'confirmed' && (
                    <button
                      onClick={() => handleStatusUpdate(order._id, 'preparing')}
                      className="flex-1 bg-orange-600 text-white py-2 px-4 rounded hover:bg-orange-700 transition-colors"
                    >
                      Start Cooking
                    </button>
                  )}
                  {order.status === 'preparing' && (
                    <button
                      onClick={() => handleStatusUpdate(order._id, 'ready')}
                      className="flex-1 bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 transition-colors"
                    >
                      Mark Ready
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default KitchenDisplay;