import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchActiveOrders, updateOrderStatus, updatePaymentStatus } from '../store/slices/orderSlice';
import { fetchTables } from '../store/slices/tableSlice';
import { useWaiterSocket } from '../hooks/useSocket';
import LoadingSpinner from '../components/LoadingSpinner';

const WaiterDashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const { activeOrders, loading: ordersLoading } = useAppSelector((state) => state.order);
  const { tables, loading: tablesLoading } = useAppSelector((state) => state.table);
  const { user } = useAppSelector((state) => state.auth);

  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [showOrderModal, setShowOrderModal] = useState(false);

  useWaiterSocket();

  useEffect(() => {
    dispatch(fetchActiveOrders());
    dispatch(fetchTables());
  }, [dispatch]);

  const handleStatusUpdate = async (orderId: string, status: string) => {
    try {
      await dispatch(updateOrderStatus({ id: orderId, status })).unwrap();
    } catch (error) {
      console.error('Failed to update order status:', error);
    }
  };

  const handlePaymentUpdate = async (orderId: string, paymentStatus: string, paymentMethod: string) => {
    try {
      await dispatch(updatePaymentStatus({ id: orderId, paymentStatus, paymentMethod })).unwrap();
    } catch (error) {
      console.error('Failed to update payment status:', error);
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
      case 'served':
        return 'bg-purple-100 text-purple-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTableStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800';
      case 'occupied':
        return 'bg-red-100 text-red-800';
      case 'reserved':
        return 'bg-yellow-100 text-yellow-800';
      case 'cleaning':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (ordersLoading || tablesLoading) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Waiter Dashboard</h1>
              <p className="text-gray-600">Welcome back, {user?.name}</p>
            </div>
            <div className="text-sm text-gray-500">
              {activeOrders.length} active orders
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Active Orders */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Active Orders</h2>
            {activeOrders.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                <p className="text-gray-500">No active orders</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeOrders.map((order) => (
                  <div
                    key={order._id}
                    className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => {
                      setSelectedOrder(order);
                      setShowOrderModal(true);
                    }}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          Order #{order.orderNumber}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Table {typeof order.table === 'object' ? order.table.tableNumber : 'Unknown'}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                        <span className="text-lg font-bold text-gray-900">${order.total.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {order.items.slice(0, 3).map((item, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            {item.quantity}x {typeof item.menuItem === 'object' ? item.menuItem.name : 'Unknown Item'}
                          </span>
                          <span className="text-gray-900">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                      {order.items.length > 3 && (
                        <p className="text-sm text-gray-500">+{order.items.length - 3} more items</p>
                      )}
                    </div>

                    <div className="mt-4 flex space-x-2">
                      {order.status === 'pending' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusUpdate(order._id, 'confirmed');
                          }}
                          className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                        >
                          Confirm
                        </button>
                      )}
                      {order.status === 'confirmed' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusUpdate(order._id, 'preparing');
                          }}
                          className="px-3 py-1 bg-orange-600 text-white text-sm rounded hover:bg-orange-700"
                        >
                          Start Preparing
                        </button>
                      )}
                      {order.status === 'ready' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusUpdate(order._id, 'served');
                          }}
                          className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                        >
                          Mark Served
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Table Status */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Table Status</h2>
            <div className="grid grid-cols-2 gap-4">
              {tables.map((table) => (
                <div
                  key={table._id}
                  className="bg-white rounded-lg shadow-sm border p-4 text-center"
                >
                  <div className="text-2xl font-bold text-gray-900 mb-2">
                    {table.tableNumber}
                  </div>
                  <div className="text-sm text-gray-600 mb-2">
                    Capacity: {table.capacity}
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTableStatusColor(table.status)}`}>
                    {table.status.charAt(0).toUpperCase() + table.status.slice(1)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Order Detail Modal */}
      {showOrderModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Order #{selectedOrder.orderNumber}</h2>
                <button
                  onClick={() => setShowOrderModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-96">
              <div className="space-y-4">
                {selectedOrder.items.map((item: any, index: number) => (
                  <div key={index} className="flex justify-between items-start border-b pb-4">
                    <div className="flex-1">
                      <h3 className="font-medium">{typeof item.menuItem === 'object' ? item.menuItem.name : 'Unknown Item'}</h3>
                      <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                      {item.specialInstructions && (
                        <p className="text-sm text-gray-500 italic">Note: {item.specialInstructions}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t">
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total:</span>
                  <span>${selectedOrder.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="p-6 border-t bg-gray-50">
              <div className="flex space-x-4">
                {selectedOrder.status === 'pending' && (
                  <button
                    onClick={() => {
                      handleStatusUpdate(selectedOrder._id, 'confirmed');
                      setShowOrderModal(false);
                    }}
                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
                  >
                    Confirm Order
                  </button>
                )}
                {selectedOrder.status === 'ready' && (
                  <button
                    onClick={() => {
                      handleStatusUpdate(selectedOrder._id, 'served');
                      setShowOrderModal(false);
                    }}
                    className="flex-1 bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700"
                  >
                    Mark Served
                  </button>
                )}
                {selectedOrder.paymentStatus === 'pending' && (
                  <button
                    onClick={() => {
                      handlePaymentUpdate(selectedOrder._id, 'paid', 'cash');
                      setShowOrderModal(false);
                    }}
                    className="flex-1 bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700"
                  >
                    Mark Paid
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WaiterDashboard;