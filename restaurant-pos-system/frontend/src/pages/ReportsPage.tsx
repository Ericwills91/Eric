import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import LoadingSpinner from '../components/LoadingSpinner';

const ReportsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const [activeReport, setActiveReport] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<any>(null);

  const reports = [
    { id: 'dashboard', name: 'Dashboard Overview' },
    { id: 'sales', name: 'Sales Report' },
    { id: 'tables', name: 'Table Performance' },
    { id: 'inventory', name: 'Inventory Report' },
  ];

  const fetchReportData = async (reportType: string) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data - in real app, this would come from API
      const mockData = {
        dashboard: {
          todayRevenue: 1250.50,
          todayOrders: 45,
          activeOrders: 8,
          tableStatus: {
            available: 12,
            occupied: 6,
            reserved: 2,
            cleaning: 1
          },
          lowStockCount: 3
        },
        sales: {
          summary: {
            totalRevenue: 8750.25,
            totalOrders: 320,
            averageOrderValue: 27.34
          },
          topSellingItems: [
            { name: 'Margherita Pizza', quantity: 45, revenue: 675.00 },
            { name: 'Caesar Salad', quantity: 38, revenue: 380.00 },
            { name: 'Chicken Burger', quantity: 32, revenue: 480.00 }
          ],
          categorySales: {
            'main-course': { quantity: 180, revenue: 4500.00 },
            'starters': { quantity: 95, revenue: 1425.00 },
            'drinks': { quantity: 200, revenue: 800.00 }
          }
        },
        tables: [
          { tableNumber: 1, orders: 12, revenue: 450.00, averageTime: 25 },
          { tableNumber: 2, orders: 15, revenue: 680.00, averageTime: 30 },
          { tableNumber: 3, orders: 8, revenue: 320.00, averageTime: 20 }
        ],
        inventory: {
          summary: {
            totalItems: 45,
            lowStockItems: 3,
            totalValue: 2500.00
          },
          lowStockItems: [
            { name: 'Tomatoes', currentStock: 5, minimumStock: 10 },
            { name: 'Cheese', currentStock: 2, minimumStock: 8 },
            { name: 'Bread', currentStock: 3, minimumStock: 12 }
          ]
        }
      };
      
      setReportData(mockData[reportType as keyof typeof mockData]);
    } catch (error) {
      console.error('Failed to fetch report data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData(activeReport);
  }, [activeReport]);

  const renderDashboardReport = () => {
    if (!reportData) return null;
    
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500">Today's Revenue</h3>
          <p className="text-2xl font-bold text-green-600">${reportData.todayRevenue}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500">Today's Orders</h3>
          <p className="text-2xl font-bold text-blue-600">{reportData.todayOrders}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500">Active Orders</h3>
          <p className="text-2xl font-bold text-orange-600">{reportData.activeOrders}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500">Low Stock Items</h3>
          <p className="text-2xl font-bold text-red-600">{reportData.lowStockCount}</p>
        </div>
        
        <div className="md:col-span-2 lg:col-span-4 bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4">Table Status</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{reportData.tableStatus.available}</div>
              <div className="text-sm text-gray-500">Available</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{reportData.tableStatus.occupied}</div>
              <div className="text-sm text-gray-500">Occupied</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{reportData.tableStatus.reserved}</div>
              <div className="text-sm text-gray-500">Reserved</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{reportData.tableStatus.cleaning}</div>
              <div className="text-sm text-gray-500">Cleaning</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderSalesReport = () => {
    if (!reportData) return null;
    
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-sm font-medium text-gray-500">Total Revenue</h3>
            <p className="text-2xl font-bold text-green-600">${reportData.summary.totalRevenue}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-sm font-medium text-gray-500">Total Orders</h3>
            <p className="text-2xl font-bold text-blue-600">{reportData.summary.totalOrders}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-sm font-medium text-gray-500">Average Order Value</h3>
            <p className="text-2xl font-bold text-purple-600">${reportData.summary.averageOrderValue}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold mb-4">Top Selling Items</h3>
            <div className="space-y-3">
              {reportData.topSellingItems.map((item: any, index: number) => (
                <div key={index} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-green-600">${item.revenue}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold mb-4">Sales by Category</h3>
            <div className="space-y-3">
              {Object.entries(reportData.categorySales).map(([category, data]: [string, any]) => (
                <div key={category} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium capitalize">{category.replace('-', ' ')}</p>
                    <p className="text-sm text-gray-500">Qty: {data.quantity}</p>
                  </div>
                  <p className="font-semibold text-blue-600">${data.revenue}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTableReport = () => {
    if (!reportData) return null;
    
    return (
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4">Table Performance</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Table
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Orders
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Revenue
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg Time (min)
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {reportData.map((table: any, index: number) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      Table {table.tableNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {table.orders}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      ${table.revenue}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {table.averageTime}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderInventoryReport = () => {
    if (!reportData) return null;
    
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-sm font-medium text-gray-500">Total Items</h3>
            <p className="text-2xl font-bold text-blue-600">{reportData.summary.totalItems}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-sm font-medium text-gray-500">Low Stock Items</h3>
            <p className="text-2xl font-bold text-red-600">{reportData.summary.lowStockItems}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-sm font-medium text-gray-500">Total Value</h3>
            <p className="text-2xl font-bold text-green-600">${reportData.summary.totalValue}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4">Low Stock Alert</h3>
            <div className="space-y-3">
              {reportData.lowStockItems.map((item: any, index: number) => (
                <div key={index} className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                  <div>
                    <p className="font-medium text-red-800">{item.name}</p>
                    <p className="text-sm text-red-600">
                      Current: {item.currentStock} | Min: {item.minimumStock}
                    </p>
                  </div>
                  <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                    Low Stock
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
              <p className="text-gray-600">View detailed reports and analytics</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Report Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            {reports.map((report) => (
              <button
                key={report.id}
                onClick={() => setActiveReport(report.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeReport === report.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {report.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Report Content */}
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div>
            {activeReport === 'dashboard' && renderDashboardReport()}
            {activeReport === 'sales' && renderSalesReport()}
            {activeReport === 'tables' && renderTableReport()}
            {activeReport === 'inventory' && renderInventoryReport()}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;