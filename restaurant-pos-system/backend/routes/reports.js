const express = require('express');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Table = require('../models/Table');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/reports/sales
// @desc    Get sales reports
// @access  Private
router.get('/sales', auth, async (req, res) => {
  try {
    const { period = 'today', startDate, endDate } = req.query;
    
    let dateFilter = {};
    const now = new Date();
    
    switch (period) {
      case 'today':
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        dateFilter = { createdAt: { $gte: today } };
        break;
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        dateFilter = { createdAt: { $gte: weekAgo } };
        break;
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        dateFilter = { createdAt: { $gte: monthAgo } };
        break;
      case 'custom':
        if (startDate && endDate) {
          dateFilter = {
            createdAt: {
              $gte: new Date(startDate),
              $lte: new Date(endDate)
            }
          };
        }
        break;
    }

    // Get completed orders
    const orders = await Order.find({
      ...dateFilter,
      status: 'completed',
      paymentStatus: 'paid'
    }).populate('items.menuItem', 'name category price');

    // Calculate totals
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Top selling items
    const itemSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        const key = item.menuItem._id.toString();
        if (!itemSales[key]) {
          itemSales[key] = {
            name: item.menuItem.name,
            category: item.menuItem.category,
            quantity: 0,
            revenue: 0
          };
        }
        itemSales[key].quantity += item.quantity;
        itemSales[key].revenue += item.price * item.quantity;
      });
    });

    const topSellingItems = Object.values(itemSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);

    // Sales by category
    const categorySales = {};
    Object.values(itemSales).forEach(item => {
      if (!categorySales[item.category]) {
        categorySales[item.category] = {
          quantity: 0,
          revenue: 0
        };
      }
      categorySales[item.category].quantity += item.quantity;
      categorySales[item.category].revenue += item.revenue;
    });

    // Hourly sales
    const hourlySales = {};
    orders.forEach(order => {
      const hour = order.createdAt.getHours();
      if (!hourlySales[hour]) {
        hourlySales[hour] = { orders: 0, revenue: 0 };
      }
      hourlySales[hour].orders += 1;
      hourlySales[hour].revenue += order.total;
    });

    res.json({
      success: true,
      data: {
        summary: {
          totalRevenue,
          totalOrders,
          averageOrderValue
        },
        topSellingItems,
        categorySales,
        hourlySales: Object.entries(hourlySales).map(([hour, data]) => ({
          hour: parseInt(hour),
          ...data
        }))
      }
    });
  } catch (error) {
    console.error('Get sales report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/reports/table-performance
// @desc    Get table performance report
// @access  Private
router.get('/table-performance', auth, async (req, res) => {
  try {
    const { period = 'today' } = req.query;
    
    let dateFilter = {};
    const now = new Date();
    
    switch (period) {
      case 'today':
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        dateFilter = { createdAt: { $gte: today } };
        break;
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        dateFilter = { createdAt: { $gte: weekAgo } };
        break;
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        dateFilter = { createdAt: { $gte: monthAgo } };
        break;
    }

    const orders = await Order.find({
      ...dateFilter,
      status: 'completed'
    }).populate('table', 'tableNumber capacity');

    // Table performance
    const tablePerformance = {};
    orders.forEach(order => {
      const tableId = order.table._id.toString();
      if (!tablePerformance[tableId]) {
        tablePerformance[tableId] = {
          tableNumber: order.table.tableNumber,
          capacity: order.table.capacity,
          orders: 0,
          revenue: 0,
          averageOrderValue: 0,
          totalTime: 0
        };
      }
      tablePerformance[tableId].orders += 1;
      tablePerformance[tableId].revenue += order.total;
      if (order.actualTime) {
        tablePerformance[tableId].totalTime += order.actualTime;
      }
    });

    // Calculate averages
    Object.values(tablePerformance).forEach(table => {
      table.averageOrderValue = table.orders > 0 ? table.revenue / table.orders : 0;
      table.averageTime = table.orders > 0 ? table.totalTime / table.orders : 0;
    });

    const tableStats = Object.values(tablePerformance)
      .sort((a, b) => b.revenue - a.revenue);

    res.json({
      success: true,
      data: tableStats
    });
  } catch (error) {
    console.error('Get table performance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/reports/inventory
// @desc    Get inventory report
// @access  Private
router.get('/inventory', auth, async (req, res) => {
  try {
    const InventoryItem = require('../models/InventoryItem');
    
    const inventoryItems = await InventoryItem.find({ isActive: true });
    
    const lowStockItems = inventoryItems.filter(item => item.isLowStock);
    const totalValue = inventoryItems.reduce((sum, item) => 
      sum + (item.currentStock * item.costPerUnit), 0
    );

    const categoryBreakdown = {};
    inventoryItems.forEach(item => {
      if (!categoryBreakdown[item.category]) {
        categoryBreakdown[item.category] = {
          count: 0,
          totalValue: 0,
          lowStockCount: 0
        };
      }
      categoryBreakdown[item.category].count += 1;
      categoryBreakdown[item.category].totalValue += item.currentStock * item.costPerUnit;
      if (item.isLowStock) {
        categoryBreakdown[item.category].lowStockCount += 1;
      }
    });

    res.json({
      success: true,
      data: {
        summary: {
          totalItems: inventoryItems.length,
          lowStockItems: lowStockItems.length,
          totalValue
        },
        lowStockItems,
        categoryBreakdown
      }
    });
  } catch (error) {
    console.error('Get inventory report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/reports/dashboard
// @desc    Get dashboard summary
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Today's stats
    const todayOrders = await Order.find({
      createdAt: { $gte: today },
      status: 'completed',
      paymentStatus: 'paid'
    });
    
    const todayRevenue = todayOrders.reduce((sum, order) => sum + order.total, 0);
    
    // Active orders
    const activeOrders = await Order.find({
      status: { $in: ['pending', 'confirmed', 'preparing', 'ready'] }
    }).populate('table', 'tableNumber');
    
    // Table status
    const tables = await Table.find({ isActive: true });
    const tableStatus = {
      available: tables.filter(t => t.status === 'available').length,
      occupied: tables.filter(t => t.status === 'occupied').length,
      reserved: tables.filter(t => t.status === 'reserved').length,
      cleaning: tables.filter(t => t.status === 'cleaning').length
    };
    
    // Low stock items
    const InventoryItem = require('../models/InventoryItem');
    const lowStockCount = await InventoryItem.countDocuments({
      isLowStock: true,
      isActive: true
    });

    res.json({
      success: true,
      data: {
        todayRevenue,
        todayOrders: todayOrders.length,
        activeOrders: activeOrders.length,
        tableStatus,
        lowStockCount,
        activeOrdersList: activeOrders
      }
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;