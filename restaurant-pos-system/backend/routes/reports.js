const express = require('express');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Table = require('../models/Table');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get sales report
// @route   GET /api/reports/sales
// @access  Private (Admin/Manager)
router.get('/sales', protect, authorize('admin', 'waiter'), async (req, res) => {
  try {
    const { startDate, endDate, period = 'daily' } = req.query;

    let start = new Date();
    let end = new Date();

    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);
    } else {
      // Default to today
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    }

    const orders = await Order.find({
      createdAt: { $gte: start, $lte: end },
      status: { $in: ['served', 'paid'] }
    });

    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Group by period
    let groupBy = {};
    if (period === 'hourly') {
      groupBy = {
        year: { $year: '$createdAt' },
        month: { $month: '$createdAt' },
        day: { $dayOfMonth: '$createdAt' },
        hour: { $hour: '$createdAt' }
      };
    } else if (period === 'daily') {
      groupBy = {
        year: { $year: '$createdAt' },
        month: { $month: '$createdAt' },
        day: { $dayOfMonth: '$createdAt' }
      };
    } else if (period === 'monthly') {
      groupBy = {
        year: { $year: '$createdAt' },
        month: { $month: '$createdAt' }
      };
    }

    const salesByPeriod = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          status: { $in: ['served', 'paid'] }
        }
      },
      {
        $group: {
          _id: groupBy,
          totalRevenue: { $sum: '$total' },
          totalOrders: { $sum: 1 },
          averageOrderValue: { $avg: '$total' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1, '_id.hour': 1 } }
    ]);

    res.json({
      summary: {
        totalRevenue,
        totalOrders,
        averageOrderValue,
        period: `${start.toISOString().split('T')[0]} to ${end.toISOString().split('T')[0]}`
      },
      salesByPeriod
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error generating sales report', 
      error: error.message 
    });
  }
});

// @desc    Get popular items report
// @route   GET /api/reports/popular-items
// @access  Private (Admin/Manager)
router.get('/popular-items', protect, authorize('admin', 'waiter'), async (req, res) => {
  try {
    const { startDate, endDate, limit = 10 } = req.query;

    let start = new Date();
    let end = new Date();

    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);
    } else {
      // Default to last 30 days
      start.setDate(start.getDate() - 30);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    }

    const popularItems = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          status: { $in: ['served', 'paid'] }
        }
      },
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
      { $limit: parseInt(limit) }
    ]);

    res.json(popularItems);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error generating popular items report', 
      error: error.message 
    });
  }
});

// @desc    Get table performance report
// @route   GET /api/reports/table-performance
// @access  Private (Admin/Manager)
router.get('/table-performance', protect, authorize('admin', 'waiter'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let start = new Date();
    let end = new Date();

    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);
    } else {
      // Default to last 7 days
      start.setDate(start.getDate() - 7);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    }

    const tablePerformance = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          status: { $in: ['served', 'paid'] }
        }
      },
      {
        $group: {
          _id: '$table',
          tableNumber: { $first: '$tableNumber' },
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          averageOrderValue: { $avg: '$total' }
        }
      },
      {
        $lookup: {
          from: 'tables',
          localField: '_id',
          foreignField: '_id',
          as: 'table'
        }
      },
      { $unwind: '$table' },
      {
        $project: {
          tableNumber: '$table.tableNumber',
          location: '$table.location',
          capacity: '$table.capacity',
          totalOrders: 1,
          totalRevenue: 1,
          averageOrderValue: 1,
          revenuePerSeat: { $divide: ['$totalRevenue', '$table.capacity'] }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);

    res.json(tablePerformance);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error generating table performance report', 
      error: error.message 
    });
  }
});

// @desc    Get daily summary
// @route   GET /api/reports/daily-summary
// @access  Private (Admin/Manager)
router.get('/daily-summary', protect, authorize('admin', 'waiter'), async (req, res) => {
  try {
    const { date } = req.query;
    
    let targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Orders summary
    const orders = await Order.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });

    const completedOrders = orders.filter(order => 
      ['served', 'paid'].includes(order.status)
    );

    const totalRevenue = completedOrders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = completedOrders.length;
    const pendingOrders = orders.filter(order => 
      ['pending', 'confirmed', 'preparing', 'ready'].includes(order.status)
    ).length;

    // Table occupancy
    const tables = await Table.find({ isActive: true });
    const occupiedTables = tables.filter(table => table.status === 'occupied').length;
    const occupancyRate = tables.length > 0 ? (occupiedTables / tables.length) * 100 : 0;

    // Peak hours
    const ordersByHour = {};
    orders.forEach(order => {
      const hour = order.createdAt.getHours();
      ordersByHour[hour] = (ordersByHour[hour] || 0) + 1;
    });

    const peakHour = Object.keys(ordersByHour).reduce((a, b) => 
      ordersByHour[a] > ordersByHour[b] ? a : b, 0
    );

    res.json({
      date: targetDate.toISOString().split('T')[0],
      revenue: {
        total: totalRevenue,
        orderCount: totalOrders,
        averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0
      },
      orders: {
        completed: totalOrders,
        pending: pendingOrders,
        total: orders.length
      },
      tables: {
        total: tables.length,
        occupied: occupiedTables,
        occupancyRate: Math.round(occupancyRate)
      },
      peakHour: parseInt(peakHour),
      ordersByHour
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error generating daily summary', 
      error: error.message 
    });
  }
});

module.exports = router;