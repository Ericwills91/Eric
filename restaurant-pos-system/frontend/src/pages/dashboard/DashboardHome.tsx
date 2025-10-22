import React, { useEffect, useState } from 'react';
import {
  ShoppingBagIcon,
  TableCellsIcon,
  UsersIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { useAppSelector, useAuth } from '../../hooks';
import { formatCurrency, formatDateTime } from '../../utils';

const DashboardHome: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    activeTables: 0,
    pendingOrders: 0,
    lowStockItems: 0,
  });

  // Mock data - in real app, this would come from API
  useEffect(() => {
    // Simulate API call
    setStats({
      totalOrders: 45,
      totalRevenue: 2850.50,
      activeTables: 12,
      pendingOrders: 8,
      lowStockItems: 3,
    });
  }, []);

  const statCards = [
    {
      title: 'Total Orders Today',
      value: stats.totalOrders,
      icon: ShoppingBagIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      change: '+12%',
      changeType: 'positive',
    },
    {
      title: 'Revenue Today',
      value: formatCurrency(stats.totalRevenue),
      icon: CurrencyDollarIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      change: '+8%',
      changeType: 'positive',
    },
    {
      title: 'Active Tables',
      value: stats.activeTables,
      icon: TableCellsIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      change: '75%',
      changeType: 'neutral',
    },
    {
      title: 'Pending Orders',
      value: stats.pendingOrders,
      icon: ChartBarIcon,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      change: '-5%',
      changeType: 'positive',
    },
  ];

  const recentOrders = [
    {
      id: 'ORD-20241022-0001',
      table: 'Table 5',
      items: 3,
      total: 45.50,
      status: 'preparing',
      time: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    },
    {
      id: 'ORD-20241022-0002',
      table: 'Table 2',
      items: 2,
      total: 32.00,
      status: 'ready',
      time: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    },
    {
      id: 'ORD-20241022-0003',
      table: 'Table 8',
      items: 5,
      total: 78.25,
      status: 'confirmed',
      time: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'confirmed':
        return 'text-blue-600 bg-blue-100';
      case 'preparing':
        return 'text-orange-600 bg-orange-100';
      case 'ready':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Here's what's happening at your restaurant today.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.bgColor} dark:bg-opacity-20`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {stat.title}
                </p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
            </div>
            <div className="mt-4">
              <span className={`text-sm font-medium ${
                stat.changeType === 'positive' ? 'text-green-600' : 
                stat.changeType === 'negative' ? 'text-red-600' : 'text-gray-600'
              }`}>
                {stat.change}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">
                from yesterday
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Recent Orders
            </h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {order.id}
                      </h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {order.table} • {order.items} items • {formatCurrency(order.total)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {formatDateTime(order.time)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Alerts & Notifications
            </h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {stats.lowStockItems > 0 && (
                <div className="flex items-start p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 mt-0.5 mr-3" />
                  <div>
                    <h3 className="font-medium text-yellow-800 dark:text-yellow-200">
                      Low Stock Alert
                    </h3>
                    <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                      {stats.lowStockItems} items are running low on stock
                    </p>
                  </div>
                </div>
              )}

              {stats.pendingOrders > 5 && (
                <div className="flex items-start p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <ExclamationTriangleIcon className="h-5 w-5 text-red-600 mt-0.5 mr-3" />
                  <div>
                    <h3 className="font-medium text-red-800 dark:text-red-200">
                      High Order Volume
                    </h3>
                    <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                      {stats.pendingOrders} orders are pending - kitchen may need assistance
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="h-5 w-5 bg-green-600 rounded-full mt-0.5 mr-3 flex items-center justify-center">
                  <div className="h-2 w-2 bg-white rounded-full"></div>
                </div>
                <div>
                  <h3 className="font-medium text-green-800 dark:text-green-200">
                    System Status
                  </h3>
                  <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                    All systems operational
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex flex-col items-center p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors">
            <ShoppingBagIcon className="h-8 w-8 text-primary-600 mb-2" />
            <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
              New Order
            </span>
          </button>
          
          <button className="flex flex-col items-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors">
            <TableCellsIcon className="h-8 w-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-green-700 dark:text-green-300">
              Manage Tables
            </span>
          </button>
          
          <button className="flex flex-col items-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
            <UsersIcon className="h-8 w-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
              Staff Management
            </span>
          </button>
          
          <button className="flex flex-col items-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors">
            <ChartBarIcon className="h-8 w-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
              View Reports
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;