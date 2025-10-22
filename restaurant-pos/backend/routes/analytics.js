const express = require('express');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Table = require('../models/Table');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/analytics/dashboard
// @desc    Get dashboard analytics
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    // Today's statistics
    const todayOrders = await Order.countDocuments({
      createdAt: { $gte: startOfDay, $lt: endOfDay }
    });

    const todayRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfDay, $lt: endOfDay },
          paymentStatus: 'paid'
        }
      },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    const activeOrders = await Order.countDocuments({
      status: { $in: ['pending', 'confirmed', 'preparing', 'ready'] }
    });

    const averageOrderValue = todayOrders > 0 && todayRevenue[0] ? 
      (todayRevenue[0].total / todayOrders).toFixed(2) : 0;

    // Table occupancy
    const totalTables = await Table.countDocuments({ isActive: true });
    const occupiedTables = await Table.countDocuments({ 
      status: { $in: ['occupied', 'reserved'] },
      isActive: true 
    });
    const occupancyRate = totalTables > 0 ? 
      ((occupiedTables / totalTables) * 100).toFixed(1) : 0;

    // Recent orders
    const recentOrders = await Order.find({
      createdAt: { $gte: startOfDay, $lt: endOfDay }
    })
    .populate('table', 'tableNumber')
    .populate('items.menuItem', 'name')
    .sort({ createdAt: -1 })
    .limit(10);

    res.json({
      todayStats: {
        orders: todayOrders,
        revenue: todayRevenue[0]?.total || 0,
        averageOrderValue: parseFloat(averageOrderValue),
        activeOrders
      },
      tableStats: {
        totalTables,
        occupiedTables,
        occupancyRate: parseFloat(occupancyRate)
      },
      recentOrders
    });
  } catch (error) {
    console.error('Get dashboard analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/sales
// @desc    Get sales analytics
// @access  Private (Admin/Manager)
router.get('/sales', auth, authorize('admin'), async (req, res) => {
  try {
    const { period = 'week', startDate, endDate } = req.query;
    
    let dateFilter = {};
    const now = new Date();

    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    } else {
      switch (period) {
        case 'today':
          const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          dateFilter = { createdAt: { $gte: startOfDay } };
          break;
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          dateFilter = { createdAt: { $gte: weekAgo } };
          break;
        case 'month':
          const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          dateFilter = { createdAt: { $gte: monthAgo } };
          break;
        case 'year':
          const yearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
          dateFilter = { createdAt: { $gte: yearAgo } };
          break;
      }
    }

    // Sales by day
    const salesByDay = await Order.aggregate([
      { 
        $match: { 
          ...dateFilter,
          paymentStatus: 'paid' 
        } 
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          totalSales: { $sum: '$total' },
          orderCount: { $sum: 1 },
          averageOrder: { $avg: '$total' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Sales by hour (for today only)
    const salesByHour = period === 'today' ? await Order.aggregate([
      { 
        $match: { 
          ...dateFilter,
          paymentStatus: 'paid' 
        } 
      },
      {
        $group: {
          _id: { $hour: '$createdAt' },
          totalSales: { $sum: '$total' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]) : [];

    // Payment method breakdown
    const paymentMethods = await Order.aggregate([
      { 
        $match: { 
          ...dateFilter,
          paymentStatus: 'paid' 
        } 
      },
      {
        $group: {
          _id: '$paymentMethod',
          count: { $sum: 1 },
          total: { $sum: '$total' }
        }
      }
    ]);

    // Total statistics
    const totalStats = await Order.aggregate([
      { 
        $match: { 
          ...dateFilter,
          paymentStatus: 'paid' 
        } 
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          totalOrders: { $sum: 1 },
          averageOrderValue: { $avg: '$total' },
          totalTax: { $sum: '$tax' }
        }
      }
    ]);

    res.json({
      period,
      dateRange: dateFilter,
      salesByDay,
      salesByHour,
      paymentMethods,
      summary: totalStats[0] || {
        totalRevenue: 0,
        totalOrders: 0,
        averageOrderValue: 0,
        totalTax: 0
      }
    });
  } catch (error) {
    console.error('Get sales analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/menu
// @desc    Get menu item analytics
// @access  Private (Admin/Manager)
router.get('/menu', auth, authorize('admin'), async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    
    let dateFilter = {};
    const now = new Date();

    switch (period) {
      case 'today':
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        dateFilter = { createdAt: { $gte: startOfDay } };
        break;
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        dateFilter = { createdAt: { $gte: weekAgo } };
        break;
      case 'month':
        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        dateFilter = { createdAt: { $gte: monthAgo } };
        break;
    }

    // Top selling items
    const topSellingItems = await Order.aggregate([
      { $match: dateFilter },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.menuItem',
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          orderCount: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'menuitems',
          localField: '_id',
          foreignField: '_id',
          as: 'menuItem'
        }
      },
      { $unwind: '$menuItem' },
      {
        $project: {
          name: '$menuItem.name',
          category: '$menuItem.category',
          price: '$menuItem.price',
          totalQuantity: 1,
          totalRevenue: 1,
          orderCount: 1
        }
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: 20 }
    ]);

    // Category performance
    const categoryPerformance = await Order.aggregate([
      { $match: dateFilter },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'menuitems',
          localField: 'items.menuItem',
          foreignField: '_id',
          as: 'menuItem'
        }
      },
      { $unwind: '$menuItem' },
      {
        $group: {
          _id: '$menuItem.category',
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          uniqueItems: { $addToSet: '$items.menuItem' },
          orderCount: { $sum: 1 }
        }
      },
      {
        $project: {
          category: '$_id',
          totalQuantity: 1,
          totalRevenue: 1,
          uniqueItemCount: { $size: '$uniqueItems' },
          orderCount: 1,
          averageOrderValue: { $divide: ['$totalRevenue', '$orderCount'] }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);

    // Low performing items
    const lowPerformingItems = await Order.aggregate([
      { $match: dateFilter },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.menuItem',
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        }
      },
      {
        $lookup: {
          from: 'menuitems',
          localField: '_id',
          foreignField: '_id',
          as: 'menuItem'
        }
      },
      { $unwind: '$menuItem' },
      {
        $project: {
          name: '$menuItem.name',
          category: '$menuItem.category',
          price: '$menuItem.price',
          totalQuantity: 1,
          totalRevenue: 1
        }
      },
      { $sort: { totalQuantity: 1 } },
      { $limit: 10 }
    ]);

    res.json({
      period,
      topSellingItems,
      categoryPerformance,
      lowPerformingItems
    });
  } catch (error) {
    console.error('Get menu analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/tables
// @desc    Get table analytics
// @access  Private (Admin/Manager)
router.get('/tables', auth, authorize('admin'), async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    
    let dateFilter = {};
    const now = new Date();

    switch (period) {
      case 'today':
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        dateFilter = { createdAt: { $gte: startOfDay } };
        break;
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        dateFilter = { createdAt: { $gte: weekAgo } };
        break;
      case 'month':
        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        dateFilter = { createdAt: { $gte: monthAgo } };
        break;
    }

    // Table performance
    const tablePerformance = await Order.aggregate([
      { $match: dateFilter },
      {
        $lookup: {
          from: 'tables',
          localField: 'table',
          foreignField: '_id',
          as: 'tableInfo'
        }
      },
      { $unwind: '$tableInfo' },
      {
        $group: {
          _id: '$table',
          tableNumber: { $first: '$tableInfo.tableNumber' },
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          averageOrderValue: { $avg: '$total' },
          totalCustomers: { $sum: '$customerCount' }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);

    // Current table status
    const tableStatus = await Table.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Average service time
    const serviceTimeStats = await Order.aggregate([
      { 
        $match: { 
          ...dateFilter,
          status: 'served',
          'timestamps.served': { $exists: true }
        } 
      },
      {
        $project: {
          serviceTime: {
            $divide: [
              { $subtract: ['$timestamps.served', '$timestamps.ordered'] },
              1000 * 60 // Convert to minutes
            ]
          }
        }
      },
      {
        $group: {
          _id: null,
          averageServiceTime: { $avg: '$serviceTime' },
          minServiceTime: { $min: '$serviceTime' },
          maxServiceTime: { $max: '$serviceTime' }
        }
      }
    ]);

    res.json({
      period,
      tablePerformance,
      tableStatus,
      serviceTimeStats: serviceTimeStats[0] || {
        averageServiceTime: 0,
        minServiceTime: 0,
        maxServiceTime: 0
      }
    });
  } catch (error) {
    console.error('Get table analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/export
// @desc    Export analytics data
// @access  Private (Admin only)
router.get('/export', auth, authorize('admin'), async (req, res) => {
  try {
    const { type, period = 'month', format = 'json' } = req.query;
    
    let dateFilter = {};
    const now = new Date();

    switch (period) {
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        dateFilter = { createdAt: { $gte: weekAgo } };
        break;
      case 'month':
        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        dateFilter = { createdAt: { $gte: monthAgo } };
        break;
      case 'year':
        const yearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        dateFilter = { createdAt: { $gte: yearAgo } };
        break;
    }

    let data = {};

    switch (type) {
      case 'sales':
        data = await Order.find({
          ...dateFilter,
          paymentStatus: 'paid'
        })
        .populate('table', 'tableNumber')
        .populate('items.menuItem', 'name category price')
        .select('orderNumber total tax subtotal paymentMethod createdAt customerCount');
        break;

      case 'menu':
        data = await Order.aggregate([
          { $match: dateFilter },
          { $unwind: '$items' },
          {
            $group: {
              _id: '$items.menuItem',
              totalQuantity: { $sum: '$items.quantity' },
              totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
            }
          },
          {
            $lookup: {
              from: 'menuitems',
              localField: '_id',
              foreignField: '_id',
              as: 'menuItem'
            }
          },
          { $unwind: '$menuItem' },
          { $sort: { totalQuantity: -1 } }
        ]);
        break;

      case 'tables':
        data = await Order.aggregate([
          { $match: dateFilter },
          {
            $lookup: {
              from: 'tables',
              localField: 'table',
              foreignField: '_id',
              as: 'tableInfo'
            }
          },
          { $unwind: '$tableInfo' },
          {
            $group: {
              _id: '$table',
              tableNumber: { $first: '$tableInfo.tableNumber' },
              totalOrders: { $sum: 1 },
              totalRevenue: { $sum: '$total' }
            }
          },
          { $sort: { totalRevenue: -1 } }
        ]);
        break;

      default:
        return res.status(400).json({ message: 'Invalid export type' });
    }

    if (format === 'csv') {
      // Convert to CSV format
      const csv = convertToCSV(data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${type}-${period}-${Date.now()}.csv`);
      return res.send(csv);
    }

    res.json({
      type,
      period,
      exportDate: new Date(),
      data
    });
  } catch (error) {
    console.error('Export analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to convert JSON to CSV
function convertToCSV(data) {
  if (!data || data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const csvHeaders = headers.join(',');
  
  const csvRows = data.map(row => {
    return headers.map(header => {
      const value = row[header];
      return typeof value === 'string' ? `"${value}"` : value;
    }).join(',');
  });
  
  return [csvHeaders, ...csvRows].join('\n');
}

module.exports = router;